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
    const { name, email, phone, password, role, businessInfo, bankDetails } = req.body;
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
      bankDetails: bankDetails || {}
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
        businessInfo: user.businessInfo
      }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/me', requireAuth, (req, res) => {
  res.json({ user: req.user });
});

module.exports = router;
