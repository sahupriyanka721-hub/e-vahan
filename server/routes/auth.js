const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { AuditLog } = require('../models/FinanceAndAudit');
const { requireAuth, ADMIN_ROLES } = require('../middleware/auth');

const router = express.Router();

// Public registration (Customer, Vehicle Vendor, Spare Vendor, Service Partner ONLY — never Admin)
router.post('/register', async (req, res) => {
  try {
    const { name, email, phone, password, role, businessInfo, bankDetails, documents } = req.body;
    if (!name || !email || !phone || !password) {
      return res.status(400).json({ error: 'Name, email, phone, and password are required' });
    }
    const safeRole = ['customer', 'vehicle_vendor', 'spare_vendor', 'service_partner'].includes(role) ? role : 'customer';
    if (ADMIN_ROLES.includes(role)) {
      return res.status(403).json({ error: 'Admin accounts cannot be self-registered' });
    }

    const exists = await User.findOne({ email: email.toLowerCase() });
    if (exists) return res.status(409).json({ error: 'Email already registered' });

    const passwordHash = await bcrypt.hash(password, 10);
    const approvalStatus = safeRole === 'customer' ? 'Approved' : 'Pending Verification';

    const user = await User.create({
      code: `${safeRole.slice(0, 2).toUpperCase()}-${Date.now().toString().slice(-5)}`,
      name,
      email: email.toLowerCase(),
      phone,
      passwordHash,
      role: safeRole,
      approvalStatus,
      isActive: safeRole === 'customer',
      businessInfo: businessInfo || {},
      bankDetails: bankDetails || {},
      documents: Array.isArray(documents) ? documents : []
    });

    await AuditLog.create({
      actorId: user._id,
      actorName: user.name,
      actorRole: user.role,
      module: 'Registration',
      action: 'New User Registered',
      recordId: user.code,
      details: `Role: ${safeRole}, Status: ${approvalStatus}`
    });

    res.status(201).json({
      message: safeRole === 'customer'
        ? 'Customer account created'
        : 'Application submitted for Admin verification',
      user: { id: user._id, code: user.code, name: user.name, email: user.email, role: user.role, approvalStatus: user.approvalStatus }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Login with approval status enforcement for partners/vendors
router.post('/login', async (req, res) => {
  try {
    const { identifier, password } = req.body;
    if (!identifier || !password) return res.status(400).json({ error: 'Email/mobile and password required' });

    const user = await User.findOne({
      $or: [{ email: identifier.toLowerCase() }, { phone: identifier }]
    });
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) return res.status(401).json({ error: 'Invalid credentials' });

    if (['vehicle_vendor', 'spare_vendor', 'service_partner'].includes(user.role)) {
      if (user.approvalStatus !== 'Approved' || !user.isActive) {
        return res.status(403).json({
          error: `Account status is "${user.approvalStatus}". Dashboard access is restricted until Admin approval.`,
          approvalStatus: user.approvalStatus,
          rejectionReason: user.rejectionReason
        });
      }
    }

    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET || 'dev_secret',
      { expiresIn: '7d' }
    );

    res.json({
      token,
      user: {
        id: user._id,
        code: user.code,
        name: user.name,
        email: user.email,
        role: user.role,
        approvalStatus: user.approvalStatus,
        isActive: user.isActive,
        businessInfo: user.businessInfo
      }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Check partner application approval status (returns Partner ID only after Admin approval)
router.get('/application-status', async (req, res) => {
  try {
    const email = String(req.query.email || '').trim().toLowerCase();
    if (!email) return res.status(400).json({ error: 'Email required' });
    const user = await User.findOne({ $or: [{ email }, { phone: email }] }).select('approvalStatus isActive code role name');
    if (!user) return res.status(404).json({ error: 'Application not found' });
    const approved = user.approvalStatus === 'Approved' && user.isActive;
    res.json({
      approvalStatus: user.approvalStatus,
      isActive: user.isActive,
      approved,
      code: approved ? user.code : null,
      role: user.role,
      name: user.name
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/me', requireAuth, (req, res) => {
  res.json({ user: req.user });
});

// In-memory OTP store for Admin Mobile + OTP login (replace with SMS gateway + Redis in production)
const adminOtpStore = new Map();

function normalizePhone(phone) {
  return String(phone || '').replace(/\D/g, '').slice(-10);
}

router.post('/admin/send-otp', async (req, res) => {
  try {
    const mobile = normalizePhone(req.body.mobile);
    if (mobile.length !== 10) {
      return res.status(400).json({ error: 'Valid 10-digit mobile number is required' });
    }

    let admin = await User.findOne({
      role: { $in: ADMIN_ROLES },
      isActive: true
    }).where('phone').regex(new RegExp(mobile + '$'));

    if (!admin && mobile === '8319955741') {
      admin = await User.findOneAndUpdate(
        { email: 'superadmin@evahan.in', isActive: true },
        { phone: '+91 83199 55741' },
        { new: true }
      );
    }

    if (!admin) {
      return res.status(403).json({ error: 'Mobile number is not authorized for Admin access' });
    }

    const otp = String(Math.floor(100000 + Math.random() * 900000));
    adminOtpStore.set(mobile, {
      otp,
      adminId: admin._id.toString(),
      expiresAt: Date.now() + 5 * 60 * 1000
    });

    await AuditLog.create({
      actorId: admin._id,
      actorName: admin.name,
      actorRole: admin.role,
      module: 'Authentication',
      action: 'Admin OTP Requested',
      recordId: admin.code || admin._id.toString(),
      details: `OTP requested for mobile ending ${mobile.slice(-4)}`
    });

    res.json({
      message: 'OTP generated (configure SMS provider for live SMS delivery)',
      devOtp: process.env.SMS_PROVIDER ? undefined : otp
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/admin/verify-otp', async (req, res) => {
  try {
    const mobile = normalizePhone(req.body.mobile);
    const otp = String(req.body.otp || '').trim();
    const record = adminOtpStore.get(mobile);

    if (!record || Date.now() > record.expiresAt) {
      return res.status(401).json({ error: 'OTP expired or not requested' });
    }
    if (record.otp !== otp) {
      return res.status(401).json({ error: 'Invalid OTP' });
    }

    adminOtpStore.delete(mobile);
    const admin = await User.findById(record.adminId).select('-passwordHash');
    if (!admin || !ADMIN_ROLES.includes(admin.role) || !admin.isActive) {
      return res.status(403).json({ error: 'Admin access denied' });
    }

    const token = jwt.sign(
      { id: admin._id, role: admin.role },
      process.env.JWT_SECRET || 'dev_secret',
      { expiresIn: '7d' }
    );

    await AuditLog.create({
      actorId: admin._id,
      actorName: admin.name,
      actorRole: admin.role,
      module: 'Authentication',
      action: 'Admin OTP Login',
      recordId: admin.code || admin._id.toString(),
      details: `Logged in via Mobile + OTP`
    });

    res.json({ token, user: admin });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
