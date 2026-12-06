const express = require('express');
const User = require('../models/User');
const Product = require('../models/Product');
const CustomerRequest = require('../models/CustomerRequest');
const ServiceBooking = require('../models/ServiceBooking');
const { PaymentTransaction, Settlement, AuditLog } = require('../models/FinanceAndAudit');
const { ServiceCategoryNode, SupportTicket } = require('../models/CategoryAndTicket');
const { requireAuth, requireAdmin } = require('../middleware/auth');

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
      tickets
    ] = await Promise.all([
      User.countDocuments({ role: 'customer' }),
      User.find({ role: 'customer' }).select('-passwordHash').sort({ createdAt: -1 }),
      User.find({ role: { $in: ['vehicle_vendor', 'spare_vendor', 'service_partner'] } }).select('-passwordHash'),
      Product.find().sort({ createdAt: -1 }),
      CustomerRequest.find().sort({ createdAt: -1 }),
      ServiceBooking.find().sort({ createdAt: -1 }),
      PaymentTransaction.find().sort({ createdAt: -1 }),
      Settlement.find().sort({ createdAt: -1 }),
      AuditLog.find().sort({ createdAt: -1 }).limit(50),
      ServiceCategoryNode.find().sort({ displayOrder: 1, createdAt: -1 }),
      SupportTicket.find().sort({ createdAt: -1 })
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
      tickets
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

module.exports = router;
