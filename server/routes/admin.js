const express = require('express');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Product = require('../models/Product');
const CustomerRequest = require('../models/CustomerRequest');
const ServiceBooking = require('../models/ServiceBooking');
const { PaymentTransaction, Settlement, AuditLog } = require('../models/FinanceAndAudit');
const { ServiceCategoryNode, SupportTicket } = require('../models/CategoryAndTicket');
const {
  Order, CommissionRule, Coupon, LocationPin, ReviewModeration,
  Complaint, NotificationLog, CmsPage, SystemSetting
} = require('../models/PlatformModules');
const { requireAuth, requireRole, requireAdmin, ADMIN_ROLES } = require('../middleware/auth');

const router = express.Router();

// All admin routes require authenticated Admin role
router.use(requireAuth, requireAdmin);

// Dashboard overview counts from MongoDB
router.get('/dashboard', async (req, res) => {
  try {
    const [
      totalCustomers,
      customers,
      vendors,
      products,
      requests,
      bookings,
      payments,
      settlements,
      auditLogs,
      categories,
      tickets,
      adminUsers,
      orders,
      commissions,
      coupons,
      locations,
      reviews,
      complaints,
      notifications,
      cmsPages,
      settings
    ] = await Promise.all([
      User.countDocuments({ role: 'customer' }),
      User.find({ role: 'customer' }).select('-passwordHash').sort({ createdAt: -1 }),
      User.find({ role: { $in: ['vehicle_vendor', 'spare_vendor', 'service_partner'] } }).select('-passwordHash'),
      Product.find().sort({ createdAt: -1 }),
      CustomerRequest.find().sort({ createdAt: -1 }),
      ServiceBooking.find().sort({ createdAt: -1 }),
      PaymentTransaction.find().sort({ createdAt: -1 }),
      Settlement.find().sort({ createdAt: -1 }),
      AuditLog.find().sort({ createdAt: -1 }).limit(100),
      ServiceCategoryNode.find().sort({ displayOrder: 1, createdAt: -1 }),
      SupportTicket.find().sort({ createdAt: -1 }),
      User.find({ role: { $in: ADMIN_ROLES } }).select('-passwordHash').sort({ createdAt: -1 }),
      Order.find().sort({ createdAt: -1 }),
      CommissionRule.find().sort({ createdAt: -1 }),
      Coupon.find().sort({ createdAt: -1 }),
      LocationPin.find().sort({ pin: 1 }),
      ReviewModeration.find().sort({ createdAt: -1 }),
      Complaint.find().sort({ createdAt: -1 }),
      NotificationLog.find().sort({ createdAt: -1 }).limit(50),
      CmsPage.find().sort({ updatedAt: -1 }),
      SystemSetting.find()
    ]);

    res.json({
      totalCustomers,
      customers,
      vendors,
      products,
      requests,
      bookings,
      payments,
      settlements,
      auditLogs,
      categories,
      tickets,
      adminUsers,
      orders,
      commissions,
      coupons,
      locations,
      reviews,
      complaints,
      notifications,
      cmsPages,
      settings
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Central Request Assignment (Manual Admin Control)
router.patch('/requests/:requestId/assign', async (req, res) => {
  try {
    const { vendorId, priority, notes } = req.body;
    const requestDoc = await CustomerRequest.findOne({ requestId: req.params.requestId });
    if (!requestDoc) return res.status(404).json({ error: 'Request not found' });

    const targetVendor = await User.findById(vendorId);
    if (!targetVendor || targetVendor.approvalStatus !== 'Approved' || !targetVendor.isActive) {
      return res.status(400).json({ error: 'Target vendor/partner must be Approved and Active' });
    }

    requestDoc.assignedToId = targetVendor._id;
    requestDoc.assignedToName = targetVendor.businessInfo?.businessName || targetVendor.name;
    requestDoc.assignedType = targetVendor.role;
    requestDoc.assignedByAdmin = req.user.name;
    if (priority) requestDoc.priority = priority;
    if (notes) requestDoc.internalNotes = notes;
    requestDoc.status = 'Assigned';
    requestDoc.history.push({
      actor: `${req.user.name} (${req.user.role})`,
      action: `Assigned to ${requestDoc.assignedToName}`
    });
    await requestDoc.save();

    if (requestDoc.type === 'Service Booking Request') {
      await ServiceBooking.findOneAndUpdate(
        { requestId: requestDoc.requestId },
        {
          partnerId: targetVendor._id,
          partnerName: requestDoc.assignedToName,
          $push: { history: { actor: req.user.name, action: `Assigned by Admin to ${requestDoc.assignedToName}` } }
        }
      );
    }

    await AuditLog.create({
      actorId: req.user._id,
      actorName: req.user.name,
      actorRole: req.user.role,
      module: 'Central Assignment',
      action: 'Assigned Request',
      recordId: requestDoc.requestId,
      details: `Assigned to ${requestDoc.assignedToName}`
    });

    res.json({ message: 'Request assigned', request: requestDoc });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Approve / Reject / Suspend Vendor or Service Partner
router.patch('/vendors/:id/status', async (req, res) => {
  try {
    const { approvalStatus, isActive, rejectionReason } = req.body;
    const vendor = await User.findById(req.params.id);
    if (!vendor) return res.status(404).json({ error: 'Vendor/Partner not found' });

    if (approvalStatus) vendor.approvalStatus = approvalStatus;
    if (typeof isActive === 'boolean') vendor.isActive = isActive;
    if (rejectionReason !== undefined) vendor.rejectionReason = rejectionReason;
    await vendor.save();

    await AuditLog.create({
      actorId: req.user._id,
      actorName: req.user.name,
      actorRole: req.user.role,
      module: 'Vendor Management',
      action: `Updated Partner Status → ${vendor.approvalStatus}`,
      recordId: vendor.code || vendor._id.toString(),
      details: `${vendor.businessInfo?.businessName || vendor.name} active=${vendor.isActive}`
    });

    res.json({ message: 'Vendor status updated', vendor });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Mandatory Product Approval (Vehicle & Spare Parts)
router.patch('/products/:id/approval', async (req, res) => {
  try {
    const { approvalStatus, adminRemarks, isActive } = req.body;
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ error: 'Product not found' });

    if (approvalStatus) product.approvalStatus = approvalStatus;
    if (adminRemarks !== undefined) product.adminRemarks = adminRemarks;
    if (typeof isActive === 'boolean') product.isActive = isActive;
    product.approvalHistory.push({
      status: product.approvalStatus,
      actor: `${req.user.name} (${req.user.role})`,
      note: adminRemarks || ''
    });
    await product.save();

    await AuditLog.create({
      actorId: req.user._id,
      actorName: req.user.name,
      actorRole: req.user.role,
      module: 'Product Approval',
      action: `${product.approvalStatus} Product`,
      recordId: product.productCode,
      details: `${product.name} (${product.productType})`
    });

    res.json({ message: 'Product approval updated', product });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Approve & Pay Settlement
router.patch('/settlements/:settlementId/pay', async (req, res) => {
  try {
    const { utrReference } = req.body;
    const stl = await Settlement.findOne({ settlementId: req.params.settlementId });
    if (!stl) return res.status(404).json({ error: 'Settlement not found' });

    stl.status = 'Paid';
    stl.utrReference = utrReference || `UTR${Date.now()}`;
    await stl.save();

    await AuditLog.create({
      actorId: req.user._id,
      actorName: req.user.name,
      actorRole: req.user.role,
      module: 'Settlements',
      action: 'Marked Settlement Paid',
      recordId: stl.settlementId,
      details: `UTR: ${stl.utrReference}, Amount: INR ${stl.amount}`
    });

    res.json({ message: 'Settlement marked Paid', settlement: stl });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Service Categories CRUD (Primary, Category, SubCategory)
router.post('/categories', async (req, res) => {
  try {
    const doc = await ServiceCategoryNode.create(req.body);
    res.status(201).json({ category: doc });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.patch('/categories/:id', async (req, res) => {
  try {
    const doc = await ServiceCategoryNode.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!doc) return res.status(404).json({ error: 'Category not found' });
    res.json({ category: doc });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/categories/:id', async (req, res) => {
  try {
    await ServiceCategoryNode.findByIdAndDelete(req.params.id);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Service Request Status Update
router.patch('/service-bookings/:id', async (req, res) => {
  try {
    const booking = await ServiceBooking.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!booking) return res.status(404).json({ error: 'Booking not found' });
    res.json({ booking });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Support Tickets Reply & Status Update
router.patch('/tickets/:id', async (req, res) => {
  try {
    const { replyText, status, internalNotes } = req.body;
    const tkt = await SupportTicket.findById(req.params.id);
    if (!tkt) return res.status(404).json({ error: 'Ticket not found' });
    if (replyText) tkt.thread.push({ from: req.user.name || 'Admin Support', text: replyText });
    if (status) tkt.status = status;
    if (internalNotes !== undefined) tkt.internalNotes = internalNotes;
    await tkt.save();
    res.json({ ticket: tkt });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update Central Request Status / Priority / Notes
router.patch('/requests/:requestId/status', async (req, res) => {
  try {
    const { status, priority, internalNotes, reason } = req.body;
    const doc = await CustomerRequest.findOne({ requestId: req.params.requestId });
    if (!doc) return res.status(404).json({ error: 'Request not found' });
    if (status) doc.status = status;
    if (priority) doc.priority = priority;
    if (internalNotes !== undefined) doc.internalNotes = internalNotes;
    doc.history.push({ actor: `${req.user.name} (${req.user.role})`, action: `Updated status to ${doc.status}${reason ? ': ' + reason : ''}` });
    await doc.save();
    await AuditLog.create({ actorId: req.user._id, actorName: req.user.name, actorRole: req.user.role, module: 'Customer Requests', action: `Updated Request → ${doc.status}`, recordId: doc.requestId, details: reason || internalNotes || '' });
    res.json({ request: doc });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// Orders Management (Vehicle & Spare Parts)
router.patch('/orders/:id', async (req, res) => {
  try {
    const doc = await Order.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!doc) return res.status(404).json({ error: 'Order not found' });
    await AuditLog.create({ actorId: req.user._id, actorName: req.user.name, actorRole: req.user.role, module: 'Order Management', action: `Order ${doc.status}`, recordId: doc.orderId, details: `${doc.itemName} (${doc.vendorName})` });
    res.json({ order: doc });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// Commission Rules CRUD (Finance / Super Admin)
router.post('/commissions', requireRole('Finance Admin'), async (req, res) => {
  try {
    const doc = await CommissionRule.create({ ...req.body, ruleId: req.body.ruleId || 'COM-' + Date.now().toString().slice(-5) });
    await AuditLog.create({ actorId: req.user._id, actorName: req.user.name, actorRole: req.user.role, module: 'Commission', action: 'Created Rule', recordId: doc.ruleId, details: `${doc.scope}: ${doc.rateValue} (${doc.rateType})` });
    res.status(201).json({ commission: doc });
  } catch (err) { res.status(500).json({ error: err.message }); }
});
router.patch('/commissions/:id', requireRole('Finance Admin'), async (req, res) => {
  try {
    const doc = await CommissionRule.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json({ commission: doc });
  } catch (err) { res.status(500).json({ error: err.message }); }
});
router.delete('/commissions/:id', requireRole('Finance Admin'), async (req, res) => {
  try { await CommissionRule.findByIdAndDelete(req.params.id); res.json({ ok: true }); } catch (err) { res.status(500).json({ error: err.message }); }
});

// Coupons CRUD
router.post('/coupons', async (req, res) => {
  try {
    const doc = await Coupon.create(req.body);
    await AuditLog.create({ actorId: req.user._id, actorName: req.user.name, actorRole: req.user.role, module: 'Offers & Coupons', action: 'Created Coupon', recordId: doc.code, details: `${doc.discountValue} ${doc.discountType}` });
    res.status(201).json({ coupon: doc });
  } catch (err) { res.status(500).json({ error: err.message }); }
});
router.patch('/coupons/:id', async (req, res) => {
  try { const doc = await Coupon.findByIdAndUpdate(req.params.id, req.body, { new: true }); res.json({ coupon: doc }); } catch (err) { res.status(500).json({ error: err.message }); }
});
router.delete('/coupons/:id', async (req, res) => {
  try { await Coupon.findByIdAndDelete(req.params.id); res.json({ ok: true }); } catch (err) { res.status(500).json({ error: err.message }); }
});

// Locations & PIN Codes CRUD
router.post('/locations', async (req, res) => {
  try {
    const doc = await LocationPin.create(req.body);
    await AuditLog.create({ actorId: req.user._id, actorName: req.user.name, actorRole: req.user.role, module: 'Location & PIN', action: 'Added PIN', recordId: doc.pin, details: `${doc.city}, ${doc.state}` });
    res.status(201).json({ location: doc });
  } catch (err) { res.status(500).json({ error: err.message }); }
});
router.patch('/locations/:id', async (req, res) => {
  try { const doc = await LocationPin.findByIdAndUpdate(req.params.id, req.body, { new: true }); res.json({ location: doc }); } catch (err) { res.status(500).json({ error: err.message }); }
});
router.delete('/locations/:id', async (req, res) => {
  try { await LocationPin.findByIdAndDelete(req.params.id); res.json({ ok: true }); } catch (err) { res.status(500).json({ error: err.message }); }
});

// Reviews Moderation
router.patch('/reviews/:id', async (req, res) => {
  try {
    const doc = await ReviewModeration.findByIdAndUpdate(req.params.id, req.body, { new: true });
    await AuditLog.create({ actorId: req.user._id, actorName: req.user.name, actorRole: req.user.role, module: 'Reviews', action: `Review ${doc?.status}`, recordId: doc?.reviewId || req.params.id, details: req.body.moderationReason || '' });
    res.json({ review: doc });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// Complaints & Disputes
router.post('/complaints', async (req, res) => {
  try {
    const doc = await Complaint.create({ ...req.body, complaintId: req.body.complaintId || 'CMP-' + Date.now().toString().slice(-5) });
    res.status(201).json({ complaint: doc });
  } catch (err) { res.status(500).json({ error: err.message }); }
});
router.patch('/complaints/:id', async (req, res) => {
  try {
    const doc = await Complaint.findByIdAndUpdate(req.params.id, req.body, { new: true });
    await AuditLog.create({ actorId: req.user._id, actorName: req.user.name, actorRole: req.user.role, module: 'Complaints', action: `Complaint ${doc?.status}`, recordId: doc?.complaintId || req.params.id, details: req.body.resolution || req.body.internalNotes || '' });
    res.json({ complaint: doc });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// Notifications Broadcast
router.post('/notifications', async (req, res) => {
  try {
    const doc = await NotificationLog.create({ ...req.body, notifId: 'NTF-' + Date.now().toString().slice(-5), sentBy: req.user.name });
    await AuditLog.create({ actorId: req.user._id, actorName: req.user.name, actorRole: req.user.role, module: 'Notifications', action: 'Sent Notification', recordId: doc.notifId, details: `${doc.audience}: ${doc.title}` });
    res.status(201).json({ notification: doc });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// CMS Pages
router.post('/cms', requireRole('Content Management Admin'), async (req, res) => {
  try {
    const doc = await CmsPage.findOneAndUpdate({ slug: req.body.slug }, req.body, { upsert: true, new: true });
    await AuditLog.create({ actorId: req.user._id, actorName: req.user.name, actorRole: req.user.role, module: 'CMS', action: 'Updated Content', recordId: doc.slug, details: doc.title });
    res.status(201).json({ cms: doc });
  } catch (err) { res.status(500).json({ error: err.message }); }
});
router.delete('/cms/:id', requireRole('Content Management Admin'), async (req, res) => {
  try { await CmsPage.findByIdAndDelete(req.params.id); res.json({ ok: true }); } catch (err) { res.status(500).json({ error: err.message }); }
});

// System Settings (Super Admin Only)
router.post('/settings', requireRole('Super Admin'), async (req, res) => {
  try {
    const { key, value } = req.body;
    const doc = await SystemSetting.findOneAndUpdate({ key }, { key, value, updatedBy: req.user.name }, { upsert: true, new: true });
    await AuditLog.create({ actorId: req.user._id, actorName: req.user.name, actorRole: req.user.role, module: 'System Settings', action: 'Updated Setting', recordId: key, details: String(value) });
    res.json({ setting: doc });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// Admin Users & Role Management (Super Admin Only)
router.post('/admin-users', requireRole('Super Admin'), async (req, res) => {
  try {
    const { name, email, phone, password, role } = req.body;
    if (!ADMIN_ROLES.includes(role)) return res.status(400).json({ error: 'Invalid admin role' });
    const passwordHash = await bcrypt.hash(password || 'Admin@123', 10);
    const code = 'ADM-' + Date.now().toString().slice(-5);
    const user = await User.create({ code, name, email, phone, passwordHash, role, approvalStatus: 'Approved', isActive: true });
    await AuditLog.create({ actorId: req.user._id, actorName: req.user.name, actorRole: req.user.role, module: 'Admin Users', action: 'Created Admin User', recordId: code, details: `${name} (${role})` });
    res.status(201).json({ adminUser: { _id: user._id, code: user.code, name: user.name, email: user.email, phone: user.phone, role: user.role, isActive: user.isActive } });
  } catch (err) { res.status(500).json({ error: err.message }); }
});
router.patch('/admin-users/:id', requireRole('Super Admin'), async (req, res) => {
  try {
    const update = { ...req.body };
    if (update.password) { update.passwordHash = await bcrypt.hash(update.password, 10); delete update.password; }
    const user = await User.findByIdAndUpdate(req.params.id, update, { new: true }).select('-passwordHash');
    await AuditLog.create({ actorId: req.user._id, actorName: req.user.name, actorRole: req.user.role, module: 'Admin Users', action: 'Updated Admin User', recordId: user?.code || req.params.id, details: `${user?.name} (${user?.role}) active=${user?.isActive}` });
    res.json({ adminUser: user });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
