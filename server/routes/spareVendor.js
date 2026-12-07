const express = require('express');
const Product = require('../models/Product');
const User = require('../models/User');
const { CustomerRequest } = require('../models/PlatformModules').Order
  ? { CustomerRequest: require('../models/CustomerRequest') }
  : { CustomerRequest: require('../models/CustomerRequest') };
const { Order, CommissionRule, ReviewModeration, NotificationLog } = require('../models/PlatformModules');
const { SupportTicket } = require('../models/CategoryAndTicket');
const { PaymentTransaction, Settlement, AuditLog } = require('../models/FinanceAndAudit');
const { requireAuth, requireApprovedPartner } = require('../middleware/auth');

const router = express.Router();
router.use(requireAuth, requireApprovedPartner);

// Full isolated dashboard bootstrap for Vehicle Vendor & Spare Parts Vendor
router.get('/dashboard', async (req, res) => {
  try {
    const uid = req.user._id;
    const bizName = req.user.businessInfo?.businessName || req.user.name;
    const roleAudience = req.user.role === 'vehicle_vendor' ? 'Vehicle Vendors' : 'Spare Parts Vendors';
    const [products, orders, requests, payments, settlements, reviews, tickets, notifications, commissions] = await Promise.all([
      Product.find({ vendorId: uid }).sort({ createdAt: -1 }),
      Order.find({ vendorId: uid }).sort({ createdAt: -1 }),
      CustomerRequest.find({ assignedToId: uid }).sort({ createdAt: -1 }),
      PaymentTransaction.find({ $or: [{ partnerName: bizName }, { partnerName: req.user.name }] }).sort({ createdAt: -1 }),
      Settlement.find({ $or: [{ partnerId: uid }, { partnerName: bizName }] }).sort({ createdAt: -1 }),
      ReviewModeration.find({ $or: [{ targetName: bizName }, { targetName: req.user.name }] }).sort({ createdAt: -1 }),
      SupportTicket.find({ $or: [{ userId: uid }, { raisedBy: bizName }, { raisedBy: req.user.name }] }).sort({ createdAt: -1 }),
      NotificationLog.find({ audience: { $in: ['All Vendors', roleAudience, bizName, req.user.name] } }).sort({ createdAt: -1 }).limit(30),
      CommissionRule.find({ status: 'Active' })
    ]);
    res.json({ products, orders, requests, payments, settlements, reviews, tickets, notifications, commissions });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// List vendor's own products
router.get('/products', async (req, res) => {
  const products = await Product.find({ vendorId: req.user._id }).sort({ createdAt: -1 });
  res.json({ products });
});

// Submit new vehicle or spare part -> Draft or Pending Approval (NEVER auto-Approved)
router.post('/products', async (req, res) => {
  try {
    const productType = req.user.role === 'vehicle_vendor' ? 'vehicle' : 'spare_part';
    const requestedStatus = req.body.approvalStatus === 'Draft' ? 'Draft' : 'Pending Approval';
    const doc = await Product.create({
      ...req.body,
      productCode: `${productType === 'vehicle' ? 'VP' : 'SPP'}-${Date.now().toString().slice(-5)}`,
      productType,
      vendorId: req.user._id,
      vendorName: req.user.businessInfo?.businessName || req.user.name,
      approvalStatus: requestedStatus,
      approvalHistory: [{ status: requestedStatus, actor: req.user.name, note: requestedStatus === 'Draft' ? 'Saved as draft' : 'Submitted by vendor for Admin approval' }]
    });
    res.status(201).json({ message: `Product ${requestedStatus === 'Draft' ? 'saved as draft' : 'submitted for Admin approval'}`, product: doc });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Edit vendor's own product -> resets approvalStatus to Pending Approval (unless Draft)
router.put('/products/:id', async (req, res) => {
  try {
    const prod = await Product.findOne({ _id: req.params.id, vendorId: req.user._id });
    if (!prod) return res.status(404).json({ error: 'Product not found' });
    const allowed = ['name', 'brand', 'model', 'category', 'sku', 'vehicleType', 'compatibility', 'specs', 'mrp', 'sellingPrice', 'stock', 'warranty', 'description', 'images'];
    allowed.forEach((k) => {
      if (req.body[k] !== undefined) prod[k] = req.body[k];
    });
    const nextStatus = req.body.approvalStatus === 'Draft' ? 'Draft' : 'Pending Approval';
    prod.approvalStatus = nextStatus;
    prod.approvalHistory.push({
      status: nextStatus,
      actor: req.user.name,
      note: 'Edited by vendor — awaiting Admin approval'
    });
    await prod.save();
    res.json({ message: 'Product updated and submitted for Admin approval', product: prod });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Duplicate vendor's own product as Draft
router.post('/products/:id/duplicate', async (req, res) => {
  try {
    const orig = await Product.findOne({ _id: req.params.id, vendorId: req.user._id });
    if (!orig) return res.status(404).json({ error: 'Product not found' });
    const obj = orig.toObject();
    delete obj._id;
    delete obj.createdAt;
    delete obj.updatedAt;
    obj.productCode = `${orig.productType === 'vehicle' ? 'VP' : 'SPP'}-${Date.now().toString().slice(-5)}`;
    obj.name = `${orig.name} (Copy)`;
    obj.sku = orig.sku ? `${orig.sku}-COPY` : obj.productCode;
    obj.approvalStatus = 'Draft';
    obj.approvalHistory = [{ status: 'Draft', actor: req.user.name, note: `Duplicated from ${orig.productCode}` }];
    const copy = await Product.create(obj);
    res.status(201).json({ message: 'Product duplicated as Draft', product: copy });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update stock quantity safely
router.patch('/products/:id/stock', async (req, res) => {
  try {
    const stock = Math.max(0, Number(req.body.stock ?? 0));
    const prod = await Product.findOneAndUpdate(
      { _id: req.params.id, vendorId: req.user._id },
      { stock },
      { new: true }
    );
    if (!prod) return res.status(404).json({ error: 'Product not found' });
    res.json({ message: 'Stock updated', product: prod });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Toggle active/inactive listing status
router.patch('/products/:id/status', async (req, res) => {
  try {
    const prod = await Product.findOne({ _id: req.params.id, vendorId: req.user._id });
    if (!prod) return res.status(404).json({ error: 'Product not found' });
    prod.isActive = typeof req.body.isActive === 'boolean' ? req.body.isActive : !prod.isActive;
    await prod.save();
    res.json({ message: `Listing ${prod.isActive ? 'activated' : 'deactivated'}`, product: prod });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete vendor's own product
router.delete('/products/:id', async (req, res) => {
  try {
    const deleted = await Product.findOneAndDelete({ _id: req.params.id, vendorId: req.user._id });
    if (!deleted) return res.status(404).json({ error: 'Product not found' });
    res.json({ message: 'Product deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update vendor's own order status (never allows faking paymentStatus)
router.patch('/orders/:orderId/status', async (req, res) => {
  try {
    const allowedStatuses = ['New Order', 'Processing', 'Ready for Dispatch', 'Dispatched', 'Shipped', 'Out for Delivery', 'Delivered', 'Cancelled', 'Return Approved'];
    const { status, trackingInfo } = req.body;
    if (status && !allowedStatuses.includes(status)) {
      return res.status(400).json({ error: 'Invalid order status' });
    }
    const order = await Order.findOne({ orderId: req.params.orderId, vendorId: req.user._id });
    if (!order) return res.status(404).json({ error: 'Order not found' });
    if (status) order.status = status;
    if (trackingInfo) order.trackingInfo = trackingInfo;
    await order.save();
    res.json({ message: 'Order updated', order });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// List requests assigned to this vendor by Admin (Test Drives, Quotations, Orders, Enquiries)
router.get('/requests', async (req, res) => {
  try {
    const requests = await CustomerRequest.find({ assignedToId: req.user._id }).sort({ createdAt: -1 });
    res.json({ requests });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update status of a vendor-assigned request (Accept, Reject, In Progress, Completed, Reschedule)
router.patch('/requests/:requestId/status', async (req, res) => {
  try {
    const { status, note } = req.body;
    const doc = await CustomerRequest.findOne({ requestId: req.params.requestId, assignedToId: req.user._id });
    if (!doc) return res.status(404).json({ error: 'Assigned request not found' });
    if (status) doc.status = status;
    doc.history.push({ actor: `${req.user.name} (Vendor)`, action: `Status updated to ${status || doc.status}${note ? ' — ' + note : ''}` });
    await doc.save();
    res.json({ message: 'Request updated', request: doc });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Prepare & submit server-validated EV Quotation breakdown
router.post('/requests/:requestId/quotation', async (req, res) => {
  try {
    const doc = await CustomerRequest.findOne({ requestId: req.params.requestId, assignedToId: req.user._id });
    if (!doc) return res.status(404).json({ error: 'Assigned quotation request not found' });
    const base = Math.max(0, Number(req.body.vehiclePrice || 0));
    const tax = Math.max(0, Number(req.body.tax || 0));
    const discount = Math.max(0, Number(req.body.discount || 0));
    const registration = Math.max(0, Number(req.body.registration || 0));
    const insurance = Math.max(0, Number(req.body.insurance || 0));
    const delivery = Math.max(0, Number(req.body.delivery || 0));
    const accessories = Math.max(0, Number(req.body.accessories || 0));
    const total = Math.max(0, base + tax + registration + insurance + delivery + accessories - discount);
    const summary = `Quotation Prepared: ₹${total.toLocaleString('en-IN')} (Base ₹${base}, Tax ₹${tax}, Reg ₹${registration}, Ins ₹${insurance}, Del ₹${delivery}, Acc ₹${accessories}, Disc -₹${discount})${req.body.validityDate ? ` • Valid till ${req.body.validityDate}` : ''}${req.body.remarks ? ` • ${req.body.remarks}` : ''}`;
    doc.status = 'Customer Approval Pending';
    doc.internalNotes = summary;
    doc.history.push({ actor: `${req.user.name} (Vendor)`, action: summary });
    await doc.save();
    res.json({ message: 'Quotation sent to customer', total, request: doc });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Vendor Support Tickets
router.post('/tickets', async (req, res) => {
  try {
    const { subject, category, description, priority } = req.body;
    if (!subject) return res.status(400).json({ error: 'Subject is required' });
    const ticket = await SupportTicket.create({
      ticketId: 'TKT-' + Date.now().toString().slice(-5),
      userId: req.user._id,
      raisedBy: req.user.businessInfo?.businessName || req.user.name,
      role: req.user.role === 'vehicle_vendor' ? 'Vehicle Vendor' : 'Spare Vendor',
      subject,
      category: category || 'Other',
      priority: priority || 'Medium',
      status: 'Open',
      thread: [{ from: req.user.name, text: description || subject }]
    });
    res.status(201).json({ message: 'Support ticket created', ticket });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/tickets/:ticketId/reply', async (req, res) => {
  try {
    const ticket = await SupportTicket.findOne({ ticketId: req.params.ticketId, userId: req.user._id });
    if (!ticket) return res.status(404).json({ error: 'Ticket not found' });
    ticket.thread.push({ from: req.user.name, text: req.body.text || '' });
    await ticket.save();
    res.json({ message: 'Reply added', ticket });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update safe vendor profile fields (never allows altering approvalStatus, role, isActive, or code)
router.put('/profile', async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    if (req.body.name) user.name = req.body.name;
    if (req.body.phone) user.phone = req.body.phone;
    user.businessInfo = {
      ...(user.businessInfo || {}),
      businessName: req.body.businessName ?? user.businessInfo?.businessName,
      address: req.body.address ?? user.businessInfo?.address,
      city: req.body.city ?? user.businessInfo?.city,
      state: req.body.state ?? user.businessInfo?.state,
      pin: req.body.pin ?? user.businessInfo?.pin,
      description: req.body.description ?? user.businessInfo?.description
    };
    await user.save();
    await AuditLog.create({
      actorId: user._id, actorName: user.name, actorRole: user.role,
      module: 'Vendor Profile', action: 'Updated Profile', recordId: user.code || String(user._id),
      details: 'Updated contact / business profile details'
    });
    res.json({ message: 'Profile updated', user: { id: user._id, name: user.name, email: user.email, phone: user.phone, code: user.code, role: user.role, businessInfo: user.businessInfo } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
