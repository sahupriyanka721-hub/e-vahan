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
      User.find({ role: { $in: ['vehicle_vendor', 'spare_vendor', 'service_partner'] } }).select('-passwordHash').sort({ createdAt: -1 }),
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
      details: `Request ${requestDoc.requestId} (${requestDoc.type}) for Customer ${requestDoc.customerName} (${requestDoc.customerPhone || '-'}, PIN ${requestDoc.pin}) → Assigned to ${requestDoc.assignedToName} (${targetVendor.code || targetVendor.role})`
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
    if (vendor.approvalStatus === 'Approved' && !vendor.code) {
      const prefix = vendor.role === 'vehicle_vendor' ? 'VV' : (vendor.role === 'spare_vendor' ? 'SV' : 'SP');
      vendor.code = `${prefix}-${Date.now().toString().slice(-5)}`;
    }
    await vendor.save();

    const sectionModule = vendor.role === 'vehicle_vendor'
      ? 'Vehicle Vendor Onboarding'
      : vendor.role === 'spare_vendor'
        ? 'Spare Vendor Onboarding'
        : 'Service Partner Management';
    const biz = vendor.businessInfo?.businessName || vendor.name;
    await AuditLog.create({
      actorId: req.user._id,
      actorName: req.user.name,
      actorRole: req.user.role,
      module: sectionModule,
      action: `Updated Partner Status → ${vendor.approvalStatus}`,
      recordId: vendor.code || vendor._id.toString(),
      details: `Partner: ${biz} | Owner: ${vendor.name} | ID: ${vendor.code || 'Pending'} | Email: ${vendor.email} | Mobile: ${vendor.phone || '-'} | Status: ${vendor.approvalStatus} (Active: ${vendor.isActive})${rejectionReason ? ' | Remarks: ' + rejectionReason : ''}`
    });

    await NotificationLog.create({
      notifId: 'NTF-' + Date.now().toString().slice(-6),
      audience: biz,
      type: 'Partner Approval',
      channel: 'In-App',
      title: `Account Status: ${vendor.approvalStatus}`,
      message: `Admin (${req.user.name}) updated ${biz} (${vendor.code || 'Pending'}) to ${vendor.approvalStatus}.${rejectionReason ? ' Remarks: ' + rejectionReason : ''}`,
      sentBy: req.user.name,
      status: 'Delivered'
    }).catch(() => {});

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
      details: `Product: ${product.name} (${product.productType}) | Code: ${product.productCode} | SKU: ${product.sku || '-'} | Vendor: ${product.vendorName} | Price: INR ${product.sellingPrice} | Status: ${product.approvalStatus}${adminRemarks ? ' | Remarks: ' + adminRemarks : ''}`
    });

    await NotificationLog.create({
      notifId: 'NTF-' + Date.now().toString().slice(-6),
      audience: product.vendorName,
      type: 'Product Approval',
      channel: 'In-App',
      title: `Product ${product.approvalStatus}: ${product.name}`,
      message: `Admin (${req.user.name}) marked ${product.name} (${product.productCode}) as ${product.approvalStatus}.${adminRemarks ? ' Remarks: ' + adminRemarks : ''}`,
      sentBy: req.user.name,
      status: 'Delivered'
    }).catch(() => {});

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
    await AuditLog.create({ actorId: req.user._id, actorName: req.user.name, actorRole: req.user.role, module: 'Offers & Coupons', action: `Created ${doc.offerType || 'Coupon'}`, recordId: doc.code, details: `${doc.discountValue} ${doc.discountType} (${doc.startDate || '-'} to ${doc.endDate || '-'})` });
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
    const { name, email, phone, password, role, profilePhoto } = req.body;
    if (!ADMIN_ROLES.includes(role)) return res.status(400).json({ error: 'Invalid admin role' });
    const passwordHash = await bcrypt.hash(password || 'Admin@123', 10);
    const code = 'ADM-' + Date.now().toString().slice(-5);
    const user = await User.create({ code, name, email, phone, passwordHash, role, profilePhoto: profilePhoto || '', approvalStatus: 'Approved', isActive: true });
    await AuditLog.create({ actorId: req.user._id, actorName: req.user.name, actorRole: req.user.role, module: 'Admin Users', action: 'Created Admin User', recordId: code, details: `${name} (${role})` });
    res.status(201).json({ adminUser: { _id: user._id, code: user.code, name: user.name, email: user.email, phone: user.phone, role: user.role, profilePhoto: user.profilePhoto, isActive: user.isActive } });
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

// Seed Realistic Sample Data into Database for Testing (Super Admin Only)
router.post('/seed-demo', requireRole('Super Admin'), async (req, res) => {
  try {
    const hash = await bcrypt.hash('EVahan@2026', 10);
    const ensureUser = async (query, doc) => (await User.findOne(query)) || User.create({ ...doc, passwordHash: hash });

    const cust1 = await ensureUser({ email: 'rohan.patil@gmail.com' }, { code: 'CUST-201', name: 'Rohan Patil', email: 'rohan.patil@gmail.com', phone: '+91 98230 11420', role: 'customer', approvalStatus: 'Approved', isActive: true, businessInfo: { city: 'Pune', address: 'Kothrud, Pune - 411038' } });
    const cust2 = await ensureUser({ email: 'sneha.k@gmail.com' }, { code: 'CUST-202', name: 'Sneha Kulkarni', email: 'sneha.k@gmail.com', phone: '+91 97654 22190', role: 'customer', approvalStatus: 'Approved', isActive: true, businessInfo: { city: 'Mumbai', address: 'Andheri West, Mumbai - 400053' } });
    const vv = await ensureUser({ email: 'sales@greenwheelev.in' }, { code: 'VV-101', name: 'Sandeep Patil', email: 'sales@greenwheelev.in', phone: '+91 98230 55110', role: 'vehicle_vendor', approvalStatus: 'Approved', isActive: true, businessInfo: { businessName: 'GreenWheel EV Dealership', city: 'Pune', primaryPin: '411001' } });
    const sv = await ensureUser({ email: 'orders@speedparts.in' }, { code: 'SV-201', name: 'Arjun Mehta', email: 'orders@speedparts.in', phone: '+91 98201 33445', role: 'spare_vendor', approvalStatus: 'Approved', isActive: true, businessInfo: { businessName: 'SpeedParts Pvt. Ltd.', city: 'Pune', primaryPin: '411001' } });
    const sp = await ensureUser({ email: 'partner@voltcare-ev.in' }, { code: 'SP-1001', name: 'Vikram Deshmukh', email: 'partner@voltcare-ev.in', phone: '+91 98220 44110', role: 'service_partner', approvalStatus: 'Approved', isActive: true, businessInfo: { businessName: 'VoltCare EV Service Hub', city: 'Pune', primaryPin: '411001', homeService: true, workshopService: true } });

    const safeInsert = async (Model, uniqueField, docs) => {
      for (const d of docs) {
        const exists = await Model.findOne({ [uniqueField]: d[uniqueField] });
        if (!exists) await Model.create(d);
      }
    };

    await safeInsert(Product, 'productCode', [
      { productCode: 'VP-501', productType: 'vehicle', vendorId: vv._id, vendorName: 'GreenWheel EV Dealership', name: 'Ather 450X Apex', brand: 'Ather', model: '450X Apex', category: 'Electric Scooter', sellingPrice: 189000, stock: 8, approvalStatus: 'Pending Approval', isActive: true },
      { productCode: 'VP-502', productType: 'vehicle', vendorId: vv._id, vendorName: 'GreenWheel EV Dealership', name: 'Mahindra Treo Zor Cargo', brand: 'Mahindra', model: 'Treo Zor', category: 'Electric Auto', sellingPrice: 315000, stock: 5, approvalStatus: 'Approved', isActive: true },
      { productCode: 'SPP-701', productType: 'spare_part', vendorId: sv._id, vendorName: 'SpeedParts Pvt. Ltd.', sku: 'SP-BAT-60V30', name: '60V 30Ah LiFePO4 Battery', category: 'Batteries', compatibility: ['Ola S1', 'Universal 60V'], mrp: 21000, sellingPrice: 18500, stock: 18, approvalStatus: 'Approved', isActive: true },
      { productCode: 'SPP-702', productType: 'spare_part', vendorId: sv._id, vendorName: 'SpeedParts Pvt. Ltd.', sku: 'SP-CTRL-72V', name: '72V 100A Sine-Wave Controller', category: 'Controllers', compatibility: ['Electric Auto'], mrp: 6500, sellingPrice: 5900, stock: 9, approvalStatus: 'Pending Approval', isActive: true }
    ]);

    await safeInsert(CustomerRequest, 'requestId', [
      { requestId: 'REQ-9101', type: 'Test Drive Request', customerId: cust1._id, customerName: 'Rohan Patil', customerPhone: '+91 98230 11420', customerEmail: 'rohan.patil@gmail.com', city: 'Pune', pin: '411038', vehicleType: 'Electric Scooter', brand: 'Ather', model: '450X Apex', details: 'Weekend test drive at Kothrud', priority: 'High', status: 'New', history: [{ actor: 'Customer', action: 'Submitted Test Drive Request' }] },
      { requestId: 'REQ-9102', type: 'Vehicle Quotation Request', customerId: cust2._id, customerName: 'Sneha Kulkarni', customerPhone: '+91 97654 22190', customerEmail: 'sneha.k@gmail.com', city: 'Mumbai', pin: '400053', vehicleType: 'Electric Auto', brand: 'Mahindra', model: 'Treo Zor', details: 'Fleet quotation for 3 cargo autos', priority: 'Normal', status: 'Assigned', assignedToId: vv._id, assignedToName: 'GreenWheel EV Dealership', assignedType: 'vehicle_vendor', history: [{ actor: 'Admin', action: 'Assigned to GreenWheel EV Dealership' }] },
      { requestId: 'REQ-9103', type: 'Service Booking Request', customerId: cust1._id, customerName: 'Rohan Patil', customerPhone: '+91 98230 11420', city: 'Pune', pin: '411038', vehicleType: 'Electric Scooter', brand: 'Ola', model: 'S1 Pro', details: 'Doorstep 24-point servicing', priority: 'Normal', status: 'Ready for Assignment', history: [{ actor: 'Customer', action: 'Booked doorstep service' }] }
    ]);

    await safeInsert(Order, 'orderId', [
      { orderId: 'ORD-5001', orderType: 'Vehicle', customerId: cust2._id, customerName: 'Sneha Kulkarni', customerPhone: '+91 97654 22190', vendorId: vv._id, vendorName: 'GreenWheel EV Dealership', itemName: 'Mahindra Treo Zor Cargo', variant: 'Standard', quantity: 1, grossAmount: 315000, tax: 15750, finalAmount: 330750, paymentStatus: 'Successful', shippingAddress: 'Andheri West, Mumbai - 400053', status: 'Confirmed' },
      { orderId: 'ORD-5002', orderType: 'Spare Part', customerId: cust1._id, customerName: 'Rohan Patil', customerPhone: '+91 98230 11420', vendorId: sv._id, vendorName: 'SpeedParts Pvt. Ltd.', itemName: '60V 30Ah LiFePO4 Battery', variant: 'OEM', quantity: 1, grossAmount: 18500, finalAmount: 18500, paymentStatus: 'Successful', shippingAddress: 'Kothrud, Pune - 411038', status: 'Shipped' },
      { orderId: 'ORD-5003', orderType: 'Vehicle', customerId: cust1._id, customerName: 'Rohan Patil', customerPhone: '+91 98230 11420', vendorId: vv._id, vendorName: 'GreenWheel EV Dealership', itemName: 'Ather 450X Apex', variant: '3.7 kWh Pro', quantity: 1, grossAmount: 189000, tax: 9450, finalAmount: 198450, paymentStatus: 'Paid', shippingAddress: 'Kothrud, Pune - 411038', status: 'Delivered' },
      { orderId: 'ORD-5004', orderType: 'Spare Part', customerId: cust2._id, customerName: 'Sneha Kulkarni', customerPhone: '+91 97654 22190', vendorId: sv._id, vendorName: 'SpeedParts Pvt. Ltd.', itemName: '72V 100A Sine-Wave Controller', variant: 'Pro', quantity: 2, grossAmount: 11800, finalAmount: 11800, paymentStatus: 'Paid', shippingAddress: 'Andheri West, Mumbai - 400053', status: 'Delivered' }
    ]);

    await safeInsert(ServiceBooking, 'bookingId', [
      { bookingId: 'BK-2026-901', requestId: 'REQ-9103', customerId: cust1._id, customerName: 'Rohan Patil', phone: '+91 98230 11420', address: 'Kothrud, Pune', pin: '411038', vehicleType: 'Electric Scooter', brand: 'Ola', model: 'S1 Pro', regNo: 'MH12EV9090', serviceName: '24-Point Doorstep Servicing', serviceCategory: 'General Servicing', problem: 'Brake noise', preferredDate: '2026-12-08', timeSlot: '10:00 AM', serviceType: 'Home Service', partnerId: sp._id, partnerName: 'VoltCare EV Service Hub', status: 'Assigned' },
      { bookingId: 'BK-2026-902', requestId: 'REQ-9104', customerId: cust2._id, customerName: 'Sneha Kulkarni', phone: '+91 97654 22190', address: 'Andheri West, Mumbai', pin: '400053', vehicleType: 'Electric Scooter', brand: 'Ather', model: '450X', regNo: 'MH02EV4421', serviceName: 'Battery Health & BMS Calibration', serviceCategory: 'Battery Diagnostics', problem: 'Range check & calibration', preferredDate: '2026-12-07', timeSlot: '02:00 PM', serviceType: 'Workshop Service', partnerId: sp._id, partnerName: 'VoltCare EV Service Hub', estimate: { total: 2400 }, status: 'Service Completed' }
    ]);

    await safeInsert(PaymentTransaction, 'txnId', [
      { txnId: 'TXN-99501', refId: 'ORD-5001', paymentType: 'Vehicle Purchase Payment', customerName: 'Sneha Kulkarni', partnerName: 'GreenWheel EV Dealership', grossAmount: 330750, taxAmount: 15750, commissionAmount: 14883, gatewayFee: 1200, netPayable: 314667, method: 'NetBanking', gateway: 'Razorpay', gatewayVerified: true, status: 'Successful' },
      { txnId: 'TXN-99502', refId: 'ORD-5002', paymentType: 'Spare Parts Payment', customerName: 'Rohan Patil', partnerName: 'SpeedParts Pvt. Ltd.', grossAmount: 18500, taxAmount: 0, commissionAmount: 1850, gatewayFee: 370, netPayable: 16280, method: 'UPI', gateway: 'Razorpay', gatewayVerified: true, status: 'Successful' },
      { txnId: 'TXN-99503', refId: 'BK-2026-902', paymentType: 'Service Booking Payment', customerName: 'Sneha Kulkarni', partnerName: 'VoltCare EV Service Hub', grossAmount: 2400, taxAmount: 360, commissionAmount: 360, gatewayFee: 48, netPayable: 1992, method: 'UPI', gateway: 'Razorpay', gatewayVerified: true, status: 'Successful' },
      { txnId: 'TXN-99504', refId: 'ORD-5003', paymentType: 'Vehicle Purchase Payment', customerName: 'Rohan Patil', partnerName: 'GreenWheel EV Dealership', grossAmount: 198450, taxAmount: 9450, commissionAmount: 8930, gatewayFee: 900, netPayable: 188620, method: 'Card', gateway: 'Razorpay', gatewayVerified: true, status: 'Successful' }
    ]);

    await safeInsert(Settlement, 'settlementId', [
      { settlementId: 'STL-2026-51', partnerId: sv._id, partnerName: 'SpeedParts Pvt. Ltd.', bankMasked: 'ICICI ••••4412', amount: 16280, status: 'Pending' },
      { settlementId: 'STL-2026-52', partnerId: vv._id, partnerName: 'GreenWheel EV Dealership', bankMasked: 'HDFC ••••8821', amount: 188620, utrReference: 'UTR2026120801', status: 'Paid' }
    ]);

    await safeInsert(CommissionRule, 'ruleId', [
      { ruleId: 'COM-101', scope: 'Vehicle Sales', targetName: 'All', rateType: 'Percentage', rateValue: 4.5, effectiveDate: '2026-12-01', status: 'Active' },
      { ruleId: 'COM-102', scope: 'Spare Parts Sales', targetName: 'All', rateType: 'Percentage', rateValue: 10, effectiveDate: '2026-12-01', status: 'Active' },
      { ruleId: 'COM-103', scope: 'Service Booking', targetName: 'All', rateType: 'Percentage', rateValue: 15, effectiveDate: '2026-12-01', status: 'Active' }
    ]);

    await safeInsert(Coupon, 'code', [
      { code: 'EVGREEN500', offerType: 'Coupon', title: 'EV Spare Parts Welcome Offer', category: 'Spare Parts', discountType: 'Flat', discountValue: 500, minOrderValue: 5000, startDate: '2026-12-01', endDate: '2026-12-31', usageLimit: 200, usedCount: 12, status: 'Active' },
      { code: 'FLASH1000', offerType: 'Flash Sale', title: 'Weekend EV Flash Sale', category: 'Vehicle', discountType: 'Flat', discountValue: 1000, minOrderValue: 50000, startDate: '2026-12-09', endDate: '2026-12-16', usageLimit: 50, usedCount: 8, status: 'Active' }
    ]);

    await safeInsert(Settlement, 'settlementId', [
      { settlementId: 'VSTL-2026-101', settlementType: 'vehicle_vendor', partnerId: vv._id, partnerName: 'GreenWheel EV Dealership', bankMasked: 'XXXXXX4421', grossSales: 165000, commissionDeducted: 8250, refundAdjustments: 0, activeHolds: 0, ordersCount: 1, orderIds: ['ORD-5001'], amount: 156750, status: 'Pending', timeline: [{ status: 'Pending', actor: 'System', remarks: 'Generated from delivered vehicle orders' }] },
      { settlementId: 'SSTL-2026-201', settlementType: 'spare_vendor', partnerId: sv._id, partnerName: 'SpeedParts Pvt. Ltd.', bankMasked: 'XXXXXX8810', grossSales: 18500, commissionDeducted: 1480, refundAdjustments: 0, activeHolds: 0, ordersCount: 1, orderIds: ['ORD-5002'], amount: 17020, status: 'Pending', timeline: [{ status: 'Pending', actor: 'System', remarks: 'Generated from delivered spare parts orders' }] },
      { settlementId: 'STM-2026-301', settlementType: 'service_partner', partnerId: sp._id, partnerName: 'VoltCare EV Service Hub', bankMasked: 'XXXXXX3392', grossSales: 2499, commissionDeducted: 250, refundAdjustments: 0, activeHolds: 0, ordersCount: 1, orderIds: ['BK-2026-901'], amount: 2179, status: 'Pending', timeline: [{ status: 'Pending', actor: 'System', remarks: 'Generated from completed service bookings' }] }
    ]);

    await safeInsert(LocationPin, 'pin', [
      { pin: '411001', city: 'Pune', district: 'Pune', state: 'Maharashtra', deliveryAvailable: true, homeServiceAvailable: true, assignedVendors: 'GreenWheel EV Dealership', assignedPartners: 'VoltCare EV Service Hub', status: 'Active' },
      { pin: '411038', city: 'Pune', district: 'Pune', state: 'Maharashtra', deliveryAvailable: true, homeServiceAvailable: true, assignedVendors: 'GreenWheel EV Dealership', assignedPartners: 'VoltCare EV Service Hub', status: 'Active' }
    ]);

    await safeInsert(ReviewModeration, 'reviewId', [
      { reviewId: 'REV-101', targetType: 'Vehicle Product', targetName: 'Mahindra Treo Zor Cargo', customerName: 'Sneha Kulkarni', rating: 5, comment: 'Excellent payload and battery backup for city delivery.', reported: false, status: 'Published' }
    ]);

    await safeInsert(Complaint, 'complaintId', [
      { complaintId: 'CMP-101', raisedBy: 'Rohan Patil', role: 'Customer', relatedOrder: 'ORD-5002', category: 'Order Delay', description: 'Courier tracking not updated for 12 hours.', assignedAdmin: 'Customer Support Admin', priority: 'Medium', status: 'Open' }
    ]);

    await safeInsert(SupportTicket, 'ticketId', [
      { ticketId: 'TKT-501', raisedBy: 'SpeedParts Pvt. Ltd.', role: 'Spare Vendor', subject: 'Approve 72V Controller SKU', category: 'Product Approval', priority: 'Medium', assignedAgent: 'Product Approval Admin', status: 'Open', thread: [{ from: 'SpeedParts Pvt. Ltd.', text: 'Uploaded compatibility sheet for 72V controller.' }] }
    ]);

    await safeInsert(CmsPage, 'slug', [
      { slug: 'about-us', title: 'About E-VAHAN Mobility', section: 'General', content: 'India EV Mobility Marketplace connecting customers with verified EV dealers, spare parts suppliers, and service hubs.', seoTitle: 'About E-VAHAN', status: 'Published' }
    ]);

    await AuditLog.create({ actorId: req.user._id, actorName: req.user.name, actorRole: req.user.role, module: 'System', action: 'Loaded Sample Test Data', recordId: 'DEMO-SEED', details: 'Populated sample test records across modules' });
    res.json({ ok: true, message: 'Sample test data loaded into database' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete User / Vendor / Service Partner / Customer
router.delete('/vendors/:id', async (req, res) => {
  try {
    const u = await User.findByIdAndDelete(req.params.id);
    if (!u) return res.status(404).json({ error: 'User not found' });
    await AuditLog.create({ actorId: req.user._id, actorName: req.user.name, actorRole: req.user.role, module: 'User Management', action: 'Deleted User', recordId: u.code || req.params.id, details: `${u.name} (${u.role})` });
    res.json({ ok: true });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// Delete Product
router.delete('/products/:id', async (req, res) => {
  try {
    const p = await Product.findByIdAndDelete(req.params.id);
    await AuditLog.create({ actorId: req.user._id, actorName: req.user.name, actorRole: req.user.role, module: 'Product Management', action: 'Deleted Product', recordId: p?.productCode || req.params.id, details: p?.name || '' });
    res.json({ ok: true });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// Delete Support Ticket
router.delete('/tickets/:id', async (req, res) => {
  try {
    await SupportTicket.findByIdAndDelete(req.params.id);
    res.json({ ok: true });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// Dynamic Filtered Reports & Analytics
router.get('/reports/:reportType', async (req, res) => {
  try {
    const { reportType } = req.params;
    const {
      range = 'all', startDate = '', endDate = '', city = '', pin = '', search = '',
      vendor = '', category = '', brand = '', orderStatus = '', paymentStatus = '',
      vehicleType = '', brandModel = '', partner = '', serviceType = '',
      primaryCat = '', subCategory = '', serviceStatus = '',
      customerStatus = '', customerType = '', source = '', hasActivity = '',
      moduleType = '', commissionType = '', settlementStatus = ''
    } = req.query;

    if (reportType === 'commission' && !['Super Admin', 'Finance Admin'].includes(req.user?.role)) {
      return res.status(403).json({ error: 'Access denied: Super Admin or Finance Admin required for Commission Report' });
    }

    const now = new Date();
    let dateFrom = null;
    let dateTo = null;
    if (range === 'today') {
      dateFrom = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    } else if (range === '7d') {
      dateFrom = new Date(now.getTime() - 7 * 86400000);
    } else if (range === '30d') {
      dateFrom = new Date(now.getTime() - 30 * 86400000);
    } else if (range === 'month') {
      dateFrom = new Date(now.getFullYear(), now.getMonth(), 1);
    } else if (range === 'custom') {
      if (startDate) dateFrom = new Date(startDate);
      if (endDate) { dateTo = new Date(endDate); dateTo.setHours(23, 59, 59, 999); }
    }

    const inDateRange = (d) => {
      if (!dateFrom && !dateTo) return true;
      const dt = new Date(d);
      if (Number.isNaN(dt.getTime())) return true;
      if (dateFrom && dt < dateFrom) return false;
      if (dateTo && dt > dateTo) return false;
      return true;
    };
    const matchText = (hay, needle) => !needle || String(hay || '').toLowerCase().includes(String(needle).toLowerCase());

    if (reportType === 'spare-sales' || reportType === 'vehicle-sales') {
      const targetOrderType = reportType === 'spare-sales' ? 'Spare Part' : 'Vehicle';
      const [orders, products] = await Promise.all([
        Order.find({ orderType: targetOrderType }).sort({ createdAt: -1 }),
        Product.find({ productType: reportType === 'spare-sales' ? 'spare_part' : 'vehicle' })
      ]);
      const prodByName = new Map(products.map(p => [String(p.name || '').toLowerCase(), p]));
      const rows = orders.filter(o => {
        if (!inDateRange(o.createdAt)) return false;
        const prod = prodByName.get(String(o.itemName || '').toLowerCase());
        const addr = o.shippingAddress || '';
        if (city && !matchText(addr, city)) return false;
        if (pin && !matchText(addr, pin)) return false;
        if (vendor && !matchText(o.vendorName, vendor)) return false;
        if (orderStatus && o.status !== orderStatus) return false;
        if (paymentStatus && o.paymentStatus !== paymentStatus) return false;
        if (reportType === 'spare-sales') {
          if (category && !matchText(prod?.category || o.itemName, category)) return false;
          if (brand && !matchText(prod?.brand || o.itemName, brand)) return false;
        } else {
          if (vehicleType && !matchText(prod?.category || prod?.vehicleType || o.itemName, vehicleType)) return false;
          if (brandModel && !matchText(`${prod?.brand || ''} ${prod?.model || ''} ${o.itemName || ''}`, brandModel)) return false;
        }
        if (search && !matchText(`${o.orderId} ${o.customerName} ${o.vendorName} ${o.itemName} ${addr}`, search)) return false;
        return true;
      });
      const totalRev = rows.filter(r => r.status !== 'Cancelled').reduce((s, r) => s + Number(r.finalAmount || 0), 0);
      const delivered = rows.filter(r => r.status === 'Delivered').length;
      const cancelled = rows.filter(r => r.status === 'Cancelled').length;
      const statusCounts = {};
      rows.forEach(r => { statusCounts[r.status || 'New'] = (statusCounts[r.status || 'New'] || 0) + 1; });
      return res.json({
        summary: {
          totalOrders: rows.length,
          totalRevenue: totalRev,
          deliveredOrders: delivered,
          cancelledOrders: cancelled
        },
        chart: Object.entries(statusCounts).map(([label, value]) => ({ label, value })),
        rows: rows.map(o => ({
          id: o.orderId,
          date: (o.createdAt || '').toISOString().slice(0, 10),
          customer: o.customerName,
          vendor: o.vendorName || 'Unassigned',
          item: o.itemName,
          qty: o.quantity || 1,
          amount: o.finalAmount || 0,
          paymentStatus: o.paymentStatus || 'Pending',
          status: o.status || 'New',
          location: o.shippingAddress || '-'
        }))
      });
    }

    if (reportType === 'service') {
      const [bookings, catNodes] = await Promise.all([
        ServiceBooking.find().sort({ createdAt: -1 }),
        ServiceCategoryNode.find()
      ]);
      const rows = bookings.filter(b => {
        if (!inDateRange(b.createdAt)) return false;
        if (city && !matchText(b.address, city)) return false;
        if (pin && !matchText(b.pin, pin)) return false;
        if (partner && !matchText(b.partnerName, partner)) return false;
        if (serviceType && !matchText(b.serviceType, serviceType)) return false;
        if (primaryCat && !matchText(b.serviceName, primaryCat)) return false;
        if (category && !matchText(b.serviceName, category)) return false;
        if (subCategory && !matchText(b.serviceName, subCategory)) return false;
        if (serviceStatus && !matchText(b.status, serviceStatus)) return false;
        if (search && !matchText(`${b.bookingId} ${b.customerName} ${b.partnerName} ${b.serviceName} ${b.brand} ${b.model} ${b.pin}`, search)) return false;
        return true;
      });
      const completed = rows.filter(r => (r.status || '').includes('Completed')).length;
      const cancelled = rows.filter(r => (r.status || '').includes('Cancelled')).length;
      const estTotal = rows.reduce((s, r) => s + Number(r.estimate?.total || 0), 0);
      const statusCounts = {};
      rows.forEach(r => { statusCounts[r.status || 'New'] = (statusCounts[r.status || 'New'] || 0) + 1; });
      return res.json({
        summary: {
          totalBookings: rows.length,
          completedJobs: completed,
          cancelledJobs: cancelled,
          serviceRevenue: estTotal
        },
        chart: Object.entries(statusCounts).map(([label, value]) => ({ label, value })),
        categories: catNodes,
        rows: rows.map(b => ({
          id: b.bookingId,
          date: b.preferredDate || (b.createdAt || '').toISOString().slice(0, 10),
          customer: b.customerName,
          phone: b.phone || '-',
          partner: b.partnerName || 'Unassigned',
          service: b.serviceName,
          serviceType: b.serviceType || 'Home Service',
          pin: b.pin || '-',
          amount: b.estimate?.total || 0,
          status: b.status || 'New Request'
        }))
      });
    }

    if (reportType === 'customer-growth') {
      const [customers, orders, reqs] = await Promise.all([
        User.find({ role: 'customer' }).select('-passwordHash').sort({ createdAt: -1 }),
        Order.find(),
        CustomerRequest.find()
      ]);
      const enriched = customers.map(c => {
        const ordCount = orders.filter(o => String(o.customerId || '') === String(c._id) || o.customerName === c.name).length;
        const reqCount = reqs.filter(r => String(r.customerId || '') === String(c._id) || r.customerEmail === c.email || r.customerName === c.name).length;
        const totalActivity = ordCount + reqCount;
        const custStatus = c.isActive === false ? 'Blocked' : 'Active';
        const custType = totalActivity > 1 ? 'Repeat' : 'New';
        const regSource = c.businessInfo?.source || 'Web Marketplace';
        const cCity = c.businessInfo?.city || reqs.find(r => r.customerName === c.name)?.city || '-';
        const cPin = c.businessInfo?.pin || reqs.find(r => r.customerName === c.name)?.pin || '-';
        return {
          id: c.code || c._id.toString().slice(-6).toUpperCase(),
          name: c.name,
          email: c.email,
          phone: c.phone || '-',
          city: cCity,
          pin: cPin,
          custStatus,
          custType,
          source: regSource,
          ordersCount: ordCount,
          requestsCount: reqCount,
          hasActivity: totalActivity > 0 ? 'Yes' : 'No',
          createdAt: c.createdAt,
          date: (c.createdAt || '').toISOString().slice(0, 10)
        };
      });
      const rows = enriched.filter(c => {
        if (!inDateRange(c.createdAt)) return false;
        if (city && !matchText(c.city, city)) return false;
        if (pin && !matchText(c.pin, pin)) return false;
        if (customerStatus && c.custStatus !== customerStatus) return false;
        if (customerType && c.custType !== customerType) return false;
        if (source && !matchText(c.source, source)) return false;
        if (hasActivity && c.hasActivity !== hasActivity) return false;
        if (search && !matchText(`${c.id} ${c.name} ${c.email} ${c.phone} ${c.city}`, search)) return false;
        return true;
      });
      const activeCount = rows.filter(r => r.custStatus === 'Active').length;
      const repeatCount = rows.filter(r => r.custType === 'Repeat').length;
      const withActivity = rows.filter(r => r.hasActivity === 'Yes').length;
      return res.json({
        summary: {
          totalCustomers: rows.length,
          activeCustomers: activeCount,
          repeatCustomers: repeatCount,
          customersWithActivity: withActivity
        },
        chart: [
          { label: 'Active', value: activeCount },
          { label: 'Blocked', value: rows.length - activeCount },
          { label: 'Repeat', value: repeatCount },
          { label: 'With Orders/Reqs', value: withActivity }
        ],
        rows
      });
    }

    if (reportType === 'commission') {
      const [payments, settlements, rules, orders, bookings] = await Promise.all([
        PaymentTransaction.find().sort({ createdAt: -1 }),
        Settlement.find(),
        CommissionRule.find(),
        Order.find(),
        ServiceBooking.find()
      ]);
      const ordMap = new Map(orders.map(o => [o.orderId, o]));
      const bkMap = new Map(bookings.map(b => [b.bookingId, b]));
      const stlByPartner = new Map(settlements.map(s => [String(s.partnerName || '').toLowerCase(), s]));

      const allRows = payments.map(p => {
        const refOrd = ordMap.get(p.refId);
        const refBk = bkMap.get(p.refId);
        const modType = (p.paymentType || '').toLowerCase().includes('service') || refBk
          ? 'Service Booking'
          : (refOrd?.orderType === 'Spare Part' || (p.paymentType || '').toLowerCase().includes('spare'))
            ? 'Spare Parts Order'
            : 'Vehicle Order';
        const matchRule = rules.find(r =>
          (r.targetName && r.targetName === p.partnerName) ||
          (modType === 'Vehicle Order' && r.scope === 'Vehicle Sales') ||
          (modType === 'Spare Parts Order' && r.scope === 'Spare Parts Sales') ||
          (modType === 'Service Booking' && r.scope === 'Service Booking')
        );
        const commType = matchRule?.rateType || 'Percentage';
        const gross = Number(p.grossAmount || 0);
        const commAmt = Number(p.commissionAmount || 0);
        const rateText = matchRule
          ? (matchRule.rateType === 'Fixed' ? `₹${matchRule.rateValue} Fixed` : `${matchRule.rateValue}%`)
          : (gross > 0 ? `${Math.round((commAmt / gross) * 1000) / 10}%` : 'Standard');
        const stl = stlByPartner.get(String(p.partnerName || '').toLowerCase());
        const stlStatus = p.status === 'Refunded'
          ? 'Refund Adjusted'
          : stl?.status === 'Paid'
            ? 'Settled/Paid'
            : p.status === 'Successful'
              ? 'Earned'
              : 'Pending';
        const loc = refOrd?.shippingAddress || (refBk ? `${refBk.address || ''} ${refBk.pin || ''}`.trim() : '-');
        return {
          txnId: p.txnId,
          refId: p.refId || '-',
          date: (p.createdAt || '').toISOString().slice(0, 10),
          createdAt: p.createdAt,
          moduleType: modType,
          partner: p.partnerName || '-',
          category: refBk?.serviceName || refOrd?.orderType || modType,
          grossAmount: gross,
          appliedRule: rateText,
          commissionType: commType,
          commissionAmount: commAmt,
          taxGst: Number(p.taxAmount || 0),
          netPayable: Number(p.netPayable || Math.max(0, gross - commAmt)),
          settlementStatus: stlStatus,
          location: loc || '-'
        };
      });

      const rows = allRows.filter(r => {
        if (!inDateRange(r.createdAt)) return false;
        if (city && !matchText(r.location, city)) return false;
        if (pin && !matchText(r.location, pin)) return false;
        if (moduleType && r.moduleType !== moduleType) return false;
        if (vendor && !matchText(r.partner, vendor)) return false;
        if (category && !matchText(r.category, category)) return false;
        if (commissionType && r.commissionType !== commissionType) return false;
        if (settlementStatus && r.settlementStatus !== settlementStatus) return false;
        if (search && !matchText(`${r.txnId} ${r.refId} ${r.partner} ${r.category}`, search)) return false;
        return true;
      });

      const totalComm = rows.reduce((s, r) => s + r.commissionAmount, 0);
      const pendingComm = rows.filter(r => r.settlementStatus === 'Pending' || r.settlementStatus === 'Earned').reduce((s, r) => s + r.commissionAmount, 0);
      const settledComm = rows.filter(r => r.settlementStatus === 'Settled/Paid').reduce((s, r) => s + r.commissionAmount, 0);
      const vehComm = rows.filter(r => r.moduleType === 'Vehicle Order').reduce((s, r) => s + r.commissionAmount, 0);
      const spareComm = rows.filter(r => r.moduleType === 'Spare Parts Order').reduce((s, r) => s + r.commissionAmount, 0);
      const svcComm = rows.filter(r => r.moduleType === 'Service Booking').reduce((s, r) => s + r.commissionAmount, 0);

      return res.json({
        summary: {
          totalCommissionEarned: totalComm,
          pendingCommission: pendingComm,
          settledCommission: settledComm,
          vehicleCommission: vehComm,
          sparePartsCommission: spareComm,
          serviceCommission: svcComm
        },
        chart: [
          { label: 'Vehicle Order', value: vehComm },
          { label: 'Spare Parts', value: spareComm },
          { label: 'Service Booking', value: svcComm }
        ],
        rows
      });
    }

    res.status(400).json({ error: 'Invalid report type' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Vehicle Vendor Payment Settlement (Finance Admin / Super Admin)
router.get('/vehicle-settlements', requireRole('Finance Admin'), async (req, res) => {
  try {
    const { vendor = '', status = '', range = 'all', startDate = '', endDate = '', city = '', pin = '', search = '' } = req.query;
    const [vehVendors, vehOrders, rules, existingSettlements] = await Promise.all([
      User.find({ role: 'vehicle_vendor' }).select('-passwordHash'),
      Order.find({ orderType: 'Vehicle' }).sort({ createdAt: -1 }),
      CommissionRule.find({ status: 'Active' }),
      Settlement.find({ settlementType: 'vehicle_vendor' }).sort({ createdAt: -1 })
    ]);

    const vehRule = rules.find(r => (r.scope || '').toLowerCase().includes('vehicle'));
    const commRate = vehRule ? Number(vehRule.rateValue || 5) : 5;
    const isFixedComm = vehRule?.rateType === 'Fixed';

    const vendorMap = new Map();
    vehVendors.forEach(v => {
      vendorMap.set(String(v._id), v);
      if (v.businessInfo?.businessName) vendorMap.set(v.businessInfo.businessName.toLowerCase(), v);
      if (v.name) vendorMap.set(v.name.toLowerCase(), v);
    });

    const stlById = new Map(existingSettlements.map(s => [s.settlementId, s]));
    const groupedOrders = new Map();
    vehOrders.forEach(o => {
      const key = String(o.vendorId || o.vendorName || 'Unassigned');
      if (!groupedOrders.has(key)) groupedOrders.set(key, []);
      groupedOrders.get(key).push(o);
    });

    // Ensure every existing vehicle_vendor settlement is included, plus live computed ones
    const rowsMap = new Map();
    existingSettlements.forEach(s => {
      const v = vendorMap.get(String(s.partnerId)) || vendorMap.get(String(s.partnerName || '').toLowerCase()) || {};
      const bankVerified = v.approvalStatus === 'Approved' && Boolean(v.bankDetails?.maskedAccount);
      const vOrders = (s.orderIds?.length ? vehOrders.filter(o => s.orderIds.includes(o.orderId)) : (groupedOrders.get(String(s.partnerId)) || []));
      const breakdown = vOrders.map(o => {
        const gross = Number(o.finalAmount || 0);
        const comm = isFixedComm ? commRate : Math.round((gross * commRate) / 100);
        const adj = ['Cancelled', 'Refunded'].includes(o.status) ? gross : 0;
        return {
          orderId: o.orderId,
          itemName: o.itemName,
          customerName: o.customerName,
          date: (o.createdAt || '').toISOString().slice(0, 10),
          grossAmount: gross,
          commissionRate: isFixedComm ? `₹${commRate}` : `${commRate}%`,
          commissionAmount: comm,
          adjustment: adj,
          netContribution: Math.max(0, gross - comm - adj),
          status: o.status
        };
      });
      rowsMap.set(s.settlementId, {
        _id: s._id,
        settlementId: s.settlementId,
        partnerId: s.partnerId || v._id || '',
        vendorName: v.name || s.partnerName || '-',
        businessName: v.businessInfo?.businessName || s.partnerName || '-',
        city: v.businessInfo?.city || '-',
        pin: v.businessInfo?.primaryPin || '-',
        ordersCount: s.ordersCount || breakdown.length,
        grossSales: Number(s.grossSales || 0),
        commissionDeducted: Number(s.commissionDeducted || 0),
        refundAdjustments: Number(s.refundAdjustments || 0),
        activeHolds: Number(s.activeHolds || 0),
        netPayable: Number(s.amount || 0),
        bankStatus: bankVerified ? 'Verified' : 'Unverified',
        bankDetails: {
          accountHolder: v.bankDetails?.accountHolder || v.name || '-',
          bankName: v.bankDetails?.bankName || '-',
          maskedAccount: v.bankDetails?.maskedAccount || s.bankMasked || 'Not Provided',
          ifsc: v.bankDetails?.ifsc || '-',
          upiId: v.bankDetails?.upiId || '-'
        },
        status: s.status || 'Pending',
        requestedDate: (s.createdAt || new Date()).toISOString().slice(0, 10),
        paymentMode: s.paymentMode || '',
        utrReference: s.utrReference || '',
        paymentDate: s.paymentDate || '',
        paymentProof: s.paymentProof || '',
        adminRemarks: s.adminRemarks || '',
        timeline: s.timeline || [],
        ordersBreakdown: breakdown
      });
    });

    // Add computed settlements for vendors with Vehicle Orders not yet in Settlement collection
    let idx = 1;
    groupedOrders.forEach((vOrders, key) => {
      const v = vendorMap.get(key) || vendorMap.get(key.toLowerCase()) || {};
      const stlId = `VSTL-${String(v.code || key).replace(/[^A-Z0-9]/gi, '').slice(-6).toUpperCase()}-${idx++}`;
      const alreadyHas = Array.from(rowsMap.values()).some(r => String(r.partnerId) === String(v._id) || r.businessName.toLowerCase() === String(vOrders[0]?.vendorName || '').toLowerCase());
      if (alreadyHas) return;

      let gross = 0, comm = 0, refunds = 0;
      const breakdown = vOrders.map(o => {
        const g = Number(o.finalAmount || 0);
        const isRefund = ['Cancelled', 'Refunded'].includes(o.status);
        const c = isRefund ? 0 : (isFixedComm ? commRate : Math.round((g * commRate) / 100));
        const adj = isRefund ? g : 0;
        if (!isRefund) gross += g;
        comm += c;
        refunds += adj;
        return {
          orderId: o.orderId,
          itemName: o.itemName,
          customerName: o.customerName,
          date: (o.createdAt || '').toISOString().slice(0, 10),
          grossAmount: g,
          commissionRate: isFixedComm ? `₹${commRate}` : `${commRate}%`,
          commissionAmount: c,
          adjustment: adj,
          netContribution: Math.max(0, g - c - adj),
          status: o.status
        };
      });
      const netPayable = Math.max(0, gross - comm - refunds);
      const bankVerified = v.approvalStatus === 'Approved' && Boolean(v.bankDetails?.maskedAccount);
      rowsMap.set(stlId, {
        settlementId: stlId,
        partnerId: v._id || '',
        vendorName: v.name || vOrders[0]?.vendorName || 'Unassigned',
        businessName: v.businessInfo?.businessName || vOrders[0]?.vendorName || 'Unassigned',
        city: v.businessInfo?.city || '-',
        pin: v.businessInfo?.primaryPin || '-',
        ordersCount: breakdown.length,
        grossSales: gross,
        commissionDeducted: comm,
        refundAdjustments: refunds,
        activeHolds: 0,
        netPayable,
        bankStatus: bankVerified ? 'Verified' : 'Unverified',
        bankDetails: {
          accountHolder: v.bankDetails?.accountHolder || v.name || '-',
          bankName: v.bankDetails?.bankName || '-',
          maskedAccount: v.bankDetails?.maskedAccount || 'Not Provided',
          ifsc: v.bankDetails?.ifsc || '-',
          upiId: v.bankDetails?.upiId || '-'
        },
        status: 'Pending',
        requestedDate: new Date().toISOString().slice(0, 10),
        paymentMode: '',
        utrReference: '',
        paymentDate: '',
        paymentProof: '',
        adminRemarks: '',
        timeline: [],
        ordersBreakdown: breakdown
      });
    });

    const now = new Date();
    const inRange = (dStr) => {
      if (!range || range === 'all') return true;
      const d = new Date(dStr);
      if (isNaN(d.getTime())) return true;
      if (range === 'today') return d.toDateString() === now.toDateString();
      if (range === '7d') return (now - d) <= 7 * 86400000;
      if (range === '30d') return (now - d) <= 30 * 86400000;
      if (range === 'month') return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
      if (range === 'custom') {
        if (startDate && d < new Date(startDate)) return false;
        if (endDate && d > new Date(endDate + 'T23:59:59')) return false;
      }
      return true;
    };

    const matchTxt = (a, b) => String(a || '').toLowerCase().includes(String(b || '').trim().toLowerCase());
    const rows = Array.from(rowsMap.values()).filter(r => {
      if (!inRange(r.paymentDate || r.requestedDate)) return false;
      if (vendor && !matchTxt(`${r.vendorName} ${r.businessName}`, vendor)) return false;
      if (status && r.status !== status) return false;
      if (city && !matchTxt(r.city, city)) return false;
      if (pin && !matchTxt(r.pin, pin)) return false;
      if (search && !matchTxt(`${r.settlementId} ${r.utrReference} ${r.businessName} ${r.ordersBreakdown.map(o => o.orderId).join(' ')}`, search)) return false;
      return true;
    });

    const sum = (arr, k) => arr.reduce((s, x) => s + Number(x[k] || 0), 0);
    const pendingRows = rows.filter(r => ['Pending', 'Under Review', 'On Hold'].includes(r.status));
    res.json({
      summary: {
        pendingAmount: sum(pendingRows, 'netPayable'),
        pendingCount: pendingRows.length,
        approvedAmount: sum(rows.filter(r => r.status === 'Approved'), 'netPayable'),
        processingAmount: sum(rows.filter(r => r.status === 'Processing'), 'netPayable'),
        paidAmount: sum(rows.filter(r => r.status === 'Paid'), 'netPayable'),
        totalCommissionDeducted: sum(rows, 'commissionDeducted'),
        totalRefundAdjustments: sum(rows, 'refundAdjustments')
      },
      vendors: vehVendors.map(v => ({ _id: v._id, name: v.businessInfo?.businessName || v.name })),
      rows
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.patch('/vehicle-settlements/:id/status', requireRole('Finance Admin'), async (req, res) => {
  try {
    const { status, paymentMode, utrReference, paymentDate, paymentProof, adminRemarks, activeHolds, snapshot } = req.body;
    const validStatuses = ['Pending', 'Under Review', 'Approved', 'Processing', 'Paid', 'Rejected', 'On Hold'];
    if (!validStatuses.includes(status)) return res.status(400).json({ error: 'Invalid settlement status' });

    let doc = await Settlement.findOne({ settlementId: req.params.id });
    const partnerId = doc?.partnerId || snapshot?.partnerId || null;
    const vendor = partnerId ? await User.findById(partnerId) : null;
    const bankVerified = vendor ? (vendor.approvalStatus === 'Approved' && Boolean(vendor.bankDetails?.maskedAccount)) : (snapshot?.bankStatus === 'Verified');

    if (['Approved', 'Paid'].includes(status) && !bankVerified) {
      return res.status(400).json({ error: 'Cannot approve or pay settlement: Vehicle Vendor Bank Account / KYC is Unverified.' });
    }
    if (status === 'Paid') {
      if (!paymentMode || !utrReference || !paymentDate || !paymentProof) {
        return res.status(400).json({ error: 'Marking Paid requires Payment Mode, UTR Reference, Payment Date, and Payment Proof upload.' });
      }
    }

    const oldStatus = doc?.status || 'Pending';
    const holds = activeHolds !== undefined ? Number(activeHolds || 0) : Number(doc?.activeHolds ?? snapshot?.activeHolds ?? 0);
    const gross = Number(doc?.grossSales ?? snapshot?.grossSales ?? 0);
    const comm = Number(doc?.commissionDeducted ?? snapshot?.commissionDeducted ?? 0);
    const refunds = Number(doc?.refundAdjustments ?? snapshot?.refundAdjustments ?? 0);
    const netPayable = Math.max(0, gross - comm - refunds - holds);

    const timelineEntry = { status, actor: req.user.name, remarks: adminRemarks || `Status changed from ${oldStatus} to ${status}`, at: new Date() };
    if (!doc) {
      doc = await Settlement.create({
        settlementId: req.params.id,
        settlementType: 'vehicle_vendor',
        partnerId: partnerId || undefined,
        partnerName: snapshot?.businessName || snapshot?.vendorName || 'Vehicle Vendor',
        bankMasked: snapshot?.bankDetails?.maskedAccount || '',
        grossSales: gross,
        commissionDeducted: comm,
        refundAdjustments: refunds,
        activeHolds: holds,
        ordersCount: snapshot?.ordersCount || 0,
        orderIds: (snapshot?.ordersBreakdown || []).map(o => o.orderId),
        amount: netPayable,
        paymentMode: paymentMode || '',
        utrReference: utrReference || '',
        paymentDate: paymentDate || '',
        paymentProof: paymentProof || '',
        adminRemarks: adminRemarks || '',
        status,
        timeline: [timelineEntry]
      });
    } else {
      doc.status = status;
      doc.activeHolds = holds;
      doc.amount = netPayable;
      if (paymentMode) doc.paymentMode = paymentMode;
      if (utrReference) doc.utrReference = utrReference;
      if (paymentDate) doc.paymentDate = paymentDate;
      if (paymentProof) doc.paymentProof = paymentProof;
      if (adminRemarks !== undefined) doc.adminRemarks = adminRemarks;
      doc.timeline.push(timelineEntry);
      await doc.save();
    }

    await AuditLog.create({
      actorId: req.user._id,
      actorName: req.user.name,
      actorRole: req.user.role,
      module: 'Vehicle Vendor Settlement',
      action: `Status ${oldStatus} -> ${status}`,
      recordId: doc.settlementId,
      details: `Net Payable: ₹${netPayable} | UTR: ${doc.utrReference || '-'} | Remarks: ${adminRemarks || '-'}`
    });

    res.json({ settlement: doc });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Spare Parts Vendor Payment Settlement (Finance Admin / Super Admin)
router.get('/spare-settlements', requireRole('Finance Admin'), async (req, res) => {
  try {
    const { vendor = '', status = '', range = 'all', startDate = '', endDate = '', category = '', city = '', pin = '', search = '' } = req.query;
    const [spareVendors, spareOrders, spareProducts, rules, existingSettlements] = await Promise.all([
      User.find({ role: 'spare_vendor' }).select('-passwordHash'),
      Order.find({ orderType: 'Spare Part' }).sort({ createdAt: -1 }),
      Product.find({ productType: 'spare_part' }),
      CommissionRule.find({ status: 'Active' }),
      Settlement.find({ settlementType: 'spare_vendor' }).sort({ createdAt: -1 })
    ]);

    const spareRule = rules.find(r => (r.scope || '').toLowerCase().includes('spare'));
    const commRate = spareRule ? Number(spareRule.rateValue || 8) : 8;
    const isFixedComm = spareRule?.rateType === 'Fixed';

    const prodByName = new Map(spareProducts.map(p => [String(p.name || '').toLowerCase(), p]));
    const vendorMap = new Map();
    spareVendors.forEach(v => {
      vendorMap.set(String(v._id), v);
      if (v.businessInfo?.businessName) vendorMap.set(v.businessInfo.businessName.toLowerCase(), v);
      if (v.name) vendorMap.set(v.name.toLowerCase(), v);
    });

    const groupedOrders = new Map();
    spareOrders.forEach(o => {
      const key = String(o.vendorId || o.vendorName || 'Unassigned');
      if (!groupedOrders.has(key)) groupedOrders.set(key, []);
      groupedOrders.get(key).push(o);
    });

    const buildBreakdown = (vOrders) => vOrders.map(o => {
      const gross = Number(o.finalAmount || 0);
      const isReturn = ['Cancelled', 'Returned', 'Refunded', 'Return Requested', 'Return Approved'].includes(o.status);
      const comm = isReturn ? 0 : (isFixedComm ? commRate : Math.round((gross * commRate) / 100));
      const adj = isReturn ? gross : 0;
      const prod = prodByName.get(String(o.itemName || '').toLowerCase());
      return {
        orderId: o.orderId,
        itemName: o.itemName,
        sku: prod?.sku || prod?.productCode || '-',
        category: prod?.category || 'Spare Parts',
        qty: o.quantity || 1,
        customerName: o.customerName,
        date: (o.createdAt || '').toISOString().slice(0, 10),
        grossAmount: gross,
        commissionRate: isFixedComm ? `₹${commRate}` : `${commRate}%`,
        commissionAmount: comm,
        adjustment: adj,
        netContribution: Math.max(0, gross - comm - adj),
        status: o.status
      };
    });

    const rowsMap = new Map();
    existingSettlements.forEach(s => {
      const v = vendorMap.get(String(s.partnerId)) || vendorMap.get(String(s.partnerName || '').toLowerCase()) || {};
      const bankVerified = v.approvalStatus === 'Approved' && Boolean(v.bankDetails?.maskedAccount);
      const vOrders = s.orderIds?.length ? spareOrders.filter(o => s.orderIds.includes(o.orderId)) : (groupedOrders.get(String(s.partnerId)) || []);
      const breakdown = buildBreakdown(vOrders);
      rowsMap.set(s.settlementId, {
        _id: s._id,
        settlementId: s.settlementId,
        partnerId: s.partnerId || v._id || '',
        vendorName: v.name || s.partnerName || '-',
        businessName: v.businessInfo?.businessName || s.partnerName || '-',
        city: v.businessInfo?.city || '-',
        pin: v.businessInfo?.primaryPin || '-',
        ordersCount: s.ordersCount || breakdown.length,
        grossSales: Number(s.grossSales || 0),
        commissionDeducted: Number(s.commissionDeducted || 0),
        refundAdjustments: Number(s.refundAdjustments || 0),
        activeHolds: Number(s.activeHolds || 0),
        netPayable: Number(s.amount || 0),
        bankStatus: bankVerified ? 'Verified' : 'Unverified',
        bankDetails: {
          accountHolder: v.bankDetails?.accountHolder || v.name || '-',
          bankName: v.bankDetails?.bankName || '-',
          maskedAccount: v.bankDetails?.maskedAccount || s.bankMasked || 'Not Provided',
          ifsc: v.bankDetails?.ifsc || '-',
          upiId: v.bankDetails?.upiId || '-'
        },
        status: s.status || 'Pending',
        requestedDate: (s.createdAt || new Date()).toISOString().slice(0, 10),
        paymentMode: s.paymentMode || '',
        utrReference: s.utrReference || '',
        paymentDate: s.paymentDate || '',
        paymentProof: s.paymentProof || '',
        adminRemarks: s.adminRemarks || '',
        timeline: s.timeline || [],
        ordersBreakdown: breakdown
      });
    });

    let idx = 1;
    groupedOrders.forEach((vOrders, key) => {
      const v = vendorMap.get(key) || vendorMap.get(key.toLowerCase()) || {};
      const stlId = `SSTL-${String(v.code || key).replace(/[^A-Z0-9]/gi, '').slice(-6).toUpperCase()}-${idx++}`;
      const alreadyHas = Array.from(rowsMap.values()).some(r => String(r.partnerId) === String(v._id) || r.businessName.toLowerCase() === String(vOrders[0]?.vendorName || '').toLowerCase());
      if (alreadyHas) return;

      const breakdown = buildBreakdown(vOrders);
      const gross = breakdown.filter(b => b.adjustment === 0).reduce((s, b) => s + b.grossAmount, 0);
      const comm = breakdown.reduce((s, b) => s + b.commissionAmount, 0);
      const refunds = breakdown.reduce((s, b) => s + b.adjustment, 0);
      const netPayable = Math.max(0, gross - comm - refunds);
      const bankVerified = v.approvalStatus === 'Approved' && Boolean(v.bankDetails?.maskedAccount);
      rowsMap.set(stlId, {
        settlementId: stlId,
        partnerId: v._id || '',
        vendorName: v.name || vOrders[0]?.vendorName || 'Unassigned',
        businessName: v.businessInfo?.businessName || vOrders[0]?.vendorName || 'Unassigned',
        city: v.businessInfo?.city || '-',
        pin: v.businessInfo?.primaryPin || '-',
        ordersCount: breakdown.length,
        grossSales: gross,
        commissionDeducted: comm,
        refundAdjustments: refunds,
        activeHolds: 0,
        netPayable,
        bankStatus: bankVerified ? 'Verified' : 'Unverified',
        bankDetails: {
          accountHolder: v.bankDetails?.accountHolder || v.name || '-',
          bankName: v.bankDetails?.bankName || '-',
          maskedAccount: v.bankDetails?.maskedAccount || 'Not Provided',
          ifsc: v.bankDetails?.ifsc || '-',
          upiId: v.bankDetails?.upiId || '-'
        },
        status: 'Pending',
        requestedDate: new Date().toISOString().slice(0, 10),
        paymentMode: '',
        utrReference: '',
        paymentDate: '',
        paymentProof: '',
        adminRemarks: '',
        timeline: [],
        ordersBreakdown: breakdown
      });
    });

    const now = new Date();
    const inRange = (dStr) => {
      if (!range || range === 'all') return true;
      const d = new Date(dStr);
      if (isNaN(d.getTime())) return true;
      if (range === 'today') return d.toDateString() === now.toDateString();
      if (range === '7d') return (now - d) <= 7 * 86400000;
      if (range === '30d') return (now - d) <= 30 * 86400000;
      if (range === 'month') return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
      if (range === 'custom') {
        if (startDate && d < new Date(startDate)) return false;
        if (endDate && d > new Date(endDate + 'T23:59:59')) return false;
      }
      return true;
    };

    const matchTxt = (a, b) => String(a || '').toLowerCase().includes(String(b || '').trim().toLowerCase());
    const rows = Array.from(rowsMap.values()).filter(r => {
      if (!inRange(r.paymentDate || r.requestedDate)) return false;
      if (vendor && !matchTxt(`${r.vendorName} ${r.businessName}`, vendor)) return false;
      if (status && r.status !== status) return false;
      if (category && !r.ordersBreakdown.some(o => matchTxt(`${o.category} ${o.itemName}`, category))) return false;
      if (city && !matchTxt(r.city, city)) return false;
      if (pin && !matchTxt(r.pin, pin)) return false;
      if (search && !matchTxt(`${r.settlementId} ${r.utrReference} ${r.businessName} ${r.ordersBreakdown.map(o => o.orderId).join(' ')}`, search)) return false;
      return true;
    });

    const sum = (arr, k) => arr.reduce((s, x) => s + Number(x[k] || 0), 0);
    const pendingRows = rows.filter(r => ['Pending', 'Under Review', 'On Hold'].includes(r.status));
    res.json({
      summary: {
        pendingAmount: sum(pendingRows, 'netPayable'),
        pendingCount: pendingRows.length,
        approvedAmount: sum(rows.filter(r => r.status === 'Approved'), 'netPayable'),
        processingAmount: sum(rows.filter(r => r.status === 'Processing'), 'netPayable'),
        paidAmount: sum(rows.filter(r => r.status === 'Paid'), 'netPayable'),
        totalCommissionDeducted: sum(rows, 'commissionDeducted'),
        totalRefundAdjustments: sum(rows, 'refundAdjustments')
      },
      rows
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.patch('/spare-settlements/:id/status', requireRole('Finance Admin'), async (req, res) => {
  try {
    const { status, paymentMode, utrReference, paymentDate, paymentProof, adminRemarks, activeHolds, snapshot } = req.body;
    const validStatuses = ['Pending', 'Under Review', 'Approved', 'Processing', 'Paid', 'Rejected', 'On Hold'];
    if (!validStatuses.includes(status)) return res.status(400).json({ error: 'Invalid settlement status' });

    let doc = await Settlement.findOne({ settlementId: req.params.id });
    const partnerId = doc?.partnerId || snapshot?.partnerId || null;
    const vendor = partnerId ? await User.findById(partnerId) : null;
    const bankVerified = vendor ? (vendor.approvalStatus === 'Approved' && Boolean(vendor.bankDetails?.maskedAccount)) : (snapshot?.bankStatus === 'Verified');

    if (['Approved', 'Paid'].includes(status) && !bankVerified) {
      return res.status(400).json({ error: 'Cannot approve or pay settlement: Spare Parts Vendor Bank Account / KYC is Unverified.' });
    }
    if (status === 'Paid' && (!paymentMode || !utrReference || !paymentDate || !paymentProof)) {
      return res.status(400).json({ error: 'Marking Paid requires Payment Mode, UTR Reference, Payment Date, and Payment Proof upload.' });
    }

    const oldStatus = doc?.status || 'Pending';
    const holds = activeHolds !== undefined ? Number(activeHolds || 0) : Number(doc?.activeHolds ?? snapshot?.activeHolds ?? 0);
    const gross = Number(doc?.grossSales ?? snapshot?.grossSales ?? 0);
    const comm = Number(doc?.commissionDeducted ?? snapshot?.commissionDeducted ?? 0);
    const refunds = Number(doc?.refundAdjustments ?? snapshot?.refundAdjustments ?? 0);
    const netPayable = Math.max(0, gross - comm - refunds - holds);

    const timelineEntry = { status, actor: req.user.name, remarks: adminRemarks || `Status changed from ${oldStatus} to ${status}`, at: new Date() };
    if (!doc) {
      doc = await Settlement.create({
        settlementId: req.params.id,
        settlementType: 'spare_vendor',
        partnerId: partnerId || undefined,
        partnerName: snapshot?.businessName || snapshot?.vendorName || 'Spare Parts Vendor',
        bankMasked: snapshot?.bankDetails?.maskedAccount || '',
        grossSales: gross,
        commissionDeducted: comm,
        refundAdjustments: refunds,
        activeHolds: holds,
        ordersCount: snapshot?.ordersCount || 0,
        orderIds: (snapshot?.ordersBreakdown || []).map(o => o.orderId),
        amount: netPayable,
        paymentMode: paymentMode || '',
        utrReference: utrReference || '',
        paymentDate: paymentDate || '',
        paymentProof: paymentProof || '',
        adminRemarks: adminRemarks || '',
        status,
        timeline: [timelineEntry]
      });
    } else {
      doc.status = status;
      doc.activeHolds = holds;
      doc.amount = netPayable;
      if (paymentMode) doc.paymentMode = paymentMode;
      if (utrReference) doc.utrReference = utrReference;
      if (paymentDate) doc.paymentDate = paymentDate;
      if (paymentProof) doc.paymentProof = paymentProof;
      if (adminRemarks !== undefined) doc.adminRemarks = adminRemarks;
      doc.timeline.push(timelineEntry);
      await doc.save();
    }

    await AuditLog.create({
      actorId: req.user._id,
      actorName: req.user.name,
      actorRole: req.user.role,
      module: 'Spare Parts Vendor Settlement',
      action: `Status ${oldStatus} -> ${status}`,
      recordId: doc.settlementId,
      details: `Net Payable: ₹${netPayable} | UTR: ${doc.utrReference || '-'} | Remarks: ${adminRemarks || '-'}`
    });

    res.json({ settlement: doc });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Service Partner Payment Statement & Settlement (Finance Admin / Super Admin)
router.get('/service-settlements', requireRole('Finance Admin'), async (req, res) => {
  try {
    const { search = '', range = 'all', startDate = '', endDate = '', status = '', category = '' } = req.query;
    const [partners, bookings, rules, existingSettlements] = await Promise.all([
      User.find({ role: 'service_partner' }).select('-passwordHash'),
      ServiceBooking.find().sort({ createdAt: -1 }),
      CommissionRule.find({ status: 'Active' }),
      Settlement.find({ settlementType: 'service_partner' }).sort({ createdAt: -1 })
    ]);

    const svcRule = rules.find(r => (r.scope || '').toLowerCase().includes('service'));
    const commPct = svcRule ? Number(svcRule.rateValue || 10) : 10;

    const partnerMap = new Map();
    partners.forEach(p => {
      partnerMap.set(String(p._id), p);
      if (p.businessInfo?.businessName) partnerMap.set(p.businessInfo.businessName.toLowerCase(), p);
      if (p.name) partnerMap.set(p.name.toLowerCase(), p);
    });

    const groupedBookings = new Map();
    bookings.forEach(b => {
      const key = String(b.partnerId || b.partnerName || 'Unassigned');
      if (!groupedBookings.has(key)) groupedBookings.set(key, []);
      groupedBookings.get(key).push(b);
    });

    const buildJobs = (list) => list.map(b => {
      const amt = Number(b.estimate?.total || 499);
      return {
        bookingId: b.bookingId,
        vehicleType: `${b.brand || ''} ${b.model || ''}`.trim() || 'EV',
        serviceName: b.serviceName || 'EV Service',
        serviceType: b.serviceType || 'Repair & Maintenance',
        date: b.preferredDate || (b.createdAt || '').toISOString().slice(0, 10),
        amount: amt,
        status: b.status
      };
    });

    const calcLedger = (gross, holds = 0) => {
      const platformFee = Math.round((gross * commPct) / 100);
      const gstOnFee = Math.round(platformFee * 0.18);
      const tdsDeducted = Math.round(gross * 0.01);
      const totalDeductions = platformFee + gstOnFee + tdsDeducted + Number(holds || 0);
      const netPayable = Math.max(0, gross - totalDeductions);
      return { platformFee, gstOnFee, tdsDeducted, totalDeductions, netPayable };
    };

    const rowsMap = new Map();
    existingSettlements.forEach(s => {
      const p = partnerMap.get(String(s.partnerId)) || partnerMap.get(String(s.partnerName || '').toLowerCase()) || {};
      const bankVerified = p.approvalStatus === 'Approved' && Boolean(p.bankDetails?.maskedAccount);
      const list = s.orderIds?.length ? bookings.filter(b => s.orderIds.includes(b.bookingId)) : (groupedBookings.get(String(s.partnerId)) || []);
      const jobsBreakdown = buildJobs(list);
      const gross = Number(s.grossSales || jobsBreakdown.reduce((a, b) => a + b.amount, 0));
      const ledger = calcLedger(gross, s.activeHolds || 0);
      rowsMap.set(s.settlementId, {
        _id: s._id,
        statementId: s.settlementId,
        partnerId: s.partnerId || p._id || '',
        partnerCode: p.code || 'EVP-1000',
        partnerName: p.name || s.partnerName || '-',
        businessName: p.businessInfo?.businessName || s.partnerName || '-',
        city: p.businessInfo?.city || '-',
        gstin: p.businessInfo?.gstNumber || '-',
        pan: p.businessInfo?.panNumber || '-',
        bankStatus: bankVerified ? 'Verified' : 'Unverified',
        bankDetails: {
          accountHolder: p.bankDetails?.accountHolder || p.name || '-',
          bankName: p.bankDetails?.bankName || '-',
          maskedAccount: p.bankDetails?.maskedAccount || s.bankMasked || 'Not Provided',
          ifsc: p.bankDetails?.ifsc || '-',
          upiId: p.bankDetails?.upiId || '-'
        },
        jobsCount: s.ordersCount || jobsBreakdown.length,
        grossAmount: gross,
        commPct,
        ...ledger,
        activeHolds: Number(s.activeHolds || 0),
        status: s.status || 'Pending',
        periodDate: (s.createdAt || new Date()).toISOString().slice(0, 10),
        paymentMode: s.paymentMode || '',
        utrReference: s.utrReference || '',
        paymentDate: s.paymentDate || '',
        adminRemarks: s.adminRemarks || '',
        timeline: s.timeline || [],
        jobsBreakdown
      });
    });

    let idx = 1;
    groupedBookings.forEach((list, key) => {
      const p = partnerMap.get(key) || partnerMap.get(key.toLowerCase()) || {};
      const stmId = `STM-2026-${String(idx++).padStart(3, '0')}`;
      const alreadyHas = Array.from(rowsMap.values()).some(r => String(r.partnerId) === String(p._id) || r.businessName.toLowerCase() === String(list[0]?.partnerName || '').toLowerCase());
      if (alreadyHas) return;
      const jobsBreakdown = buildJobs(list);
      const gross = jobsBreakdown.reduce((a, b) => a + b.amount, 0);
      const ledger = calcLedger(gross, 0);
      const bankVerified = p.approvalStatus === 'Approved' && Boolean(p.bankDetails?.maskedAccount);
      rowsMap.set(stmId, {
        statementId: stmId,
        partnerId: p._id || '',
        partnerCode: p.code || 'EVP-1000',
        partnerName: p.name || list[0]?.partnerName || 'Unassigned',
        businessName: p.businessInfo?.businessName || list[0]?.partnerName || 'Unassigned',
        city: p.businessInfo?.city || '-',
        gstin: p.businessInfo?.gstNumber || '-',
        pan: p.businessInfo?.panNumber || '-',
        bankStatus: bankVerified ? 'Verified' : 'Unverified',
        bankDetails: {
          accountHolder: p.bankDetails?.accountHolder || p.name || '-',
          bankName: p.bankDetails?.bankName || '-',
          maskedAccount: p.bankDetails?.maskedAccount || 'Not Provided',
          ifsc: p.bankDetails?.ifsc || '-',
          upiId: p.bankDetails?.upiId || '-'
        },
        jobsCount: jobsBreakdown.length,
        grossAmount: gross,
        commPct,
        ...ledger,
        activeHolds: 0,
        status: 'Pending',
        periodDate: new Date().toISOString().slice(0, 10),
        paymentMode: '',
        utrReference: '',
        paymentDate: '',
        adminRemarks: '',
        timeline: [],
        jobsBreakdown
      });
    });

    const now = new Date();
    const inRange = (dStr) => {
      if (!range || range === 'all') return true;
      const d = new Date(dStr);
      if (isNaN(d.getTime())) return true;
      if (range === 'week') return (now - d) <= 7 * 86400000;
      if (range === 'month') return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
      if (range === 'last_month') {
        const lm = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        return d.getMonth() === lm.getMonth() && d.getFullYear() === lm.getFullYear();
      }
      if (range === 'custom') {
        if (startDate && d < new Date(startDate)) return false;
        if (endDate && d > new Date(endDate + 'T23:59:59')) return false;
      }
      return true;
    };

    const matchTxt = (a, b) => String(a || '').toLowerCase().includes(String(b || '').trim().toLowerCase());
    const rows = Array.from(rowsMap.values()).filter(r => {
      if (!inRange(r.paymentDate || r.periodDate)) return false;
      if (status && r.status !== status) return false;
      if (category && !r.jobsBreakdown.some(j => matchTxt(`${j.serviceType} ${j.serviceName}`, category))) return false;
      if (search && !matchTxt(`${r.statementId} ${r.partnerCode} ${r.partnerName} ${r.businessName} ${r.utrReference}`, search)) return false;
      return true;
    });

    const sum = (arr, k) => arr.reduce((s, x) => s + Number(x[k] || 0), 0);
    const pendingRows = rows.filter(r => ['Pending', 'On Hold', 'Under Review'].includes(r.status));
    res.json({
      summary: {
        totalGrossEarnings: sum(rows, 'grossAmount'),
        totalDeductions: sum(rows, 'totalDeductions'),
        netPayableAmount: sum(rows, 'netPayable'),
        pendingCount: pendingRows.length
      },
      rows
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.patch('/service-settlements/:id/status', requireRole('Finance Admin'), async (req, res) => {
  try {
    const { status, paymentMode, utrReference, paymentDate, adminRemarks, activeHolds, snapshot } = req.body;
    const validStatuses = ['Pending', 'Under Review', 'Approved', 'Processing', 'Paid', 'Rejected', 'On Hold'];
    if (!validStatuses.includes(status)) return res.status(400).json({ error: 'Invalid status' });

    let doc = await Settlement.findOne({ settlementId: req.params.id });
    const partnerId = doc?.partnerId || snapshot?.partnerId || null;
    const partner = partnerId ? await User.findById(partnerId) : null;
    const bankVerified = partner ? (partner.approvalStatus === 'Approved' && Boolean(partner.bankDetails?.maskedAccount)) : (snapshot?.bankStatus === 'Verified');

    if (['Approved', 'Paid'].includes(status) && !bankVerified) {
      return res.status(400).json({ error: 'Cannot approve or pay: Service Partner Bank Account / KYC is Unverified.' });
    }
    if (status === 'Paid' && (!paymentMode || !utrReference || !paymentDate)) {
      return res.status(400).json({ error: 'Marking Paid requires Payment Mode, UTR Reference, and Payment Date.' });
    }

    const oldStatus = doc?.status || 'Pending';
    const holds = activeHolds !== undefined ? Number(activeHolds || 0) : Number(doc?.activeHolds ?? snapshot?.activeHolds ?? 0);
    const gross = Number(doc?.grossSales ?? snapshot?.grossAmount ?? 0);
    const totalDed = Number(snapshot?.totalDeductions ?? (doc?.commissionDeducted || 0)) + holds;
    const netPayable = Math.max(0, gross - totalDed);
    const timelineEntry = { status, actor: req.user.name, remarks: adminRemarks || `Status changed from ${oldStatus} to ${status}`, at: new Date() };

    if (!doc) {
      doc = await Settlement.create({
        settlementId: req.params.id,
        settlementType: 'service_partner',
        partnerId: partnerId || undefined,
        partnerName: snapshot?.businessName || snapshot?.partnerName || 'Service Partner',
        bankMasked: snapshot?.bankDetails?.maskedAccount || '',
        grossSales: gross,
        commissionDeducted: Number(snapshot?.platformFee || 0),
        activeHolds: holds,
        ordersCount: snapshot?.jobsCount || 0,
        orderIds: (snapshot?.jobsBreakdown || []).map(j => j.bookingId),
        amount: netPayable,
        paymentMode: paymentMode || '',
        utrReference: utrReference || '',
        paymentDate: paymentDate || '',
        adminRemarks: adminRemarks || '',
        status,
        timeline: [timelineEntry]
      });
    } else {
      doc.status = status;
      doc.activeHolds = holds;
      doc.amount = netPayable;
      if (paymentMode) doc.paymentMode = paymentMode;
      if (utrReference) doc.utrReference = utrReference;
      if (paymentDate) doc.paymentDate = paymentDate;
      if (adminRemarks !== undefined) doc.adminRemarks = adminRemarks;
      doc.timeline.push(timelineEntry);
      await doc.save();
    }

    await AuditLog.create({
      actorId: req.user._id,
      actorName: req.user.name,
      actorRole: req.user.role,
      module: 'Service Partner Settlement',
      action: `Status ${oldStatus} -> ${status}`,
      recordId: doc.settlementId,
      details: `Net Payable: ₹${netPayable} | UTR: ${doc.utrReference || '-'} | Remarks: ${adminRemarks || '-'}`
    });

    res.json({ settlement: doc });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
