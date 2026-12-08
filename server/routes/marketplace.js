const express = require('express');
const Product = require('../models/Product');
const User = require('../models/User');
const CustomerRequest = require('../models/CustomerRequest');
const ServiceBooking = require('../models/ServiceBooking');
const ServiceCatalogue = require('../models/ServiceCatalogue');
const { SupportTicket } = require('../models/CategoryAndTicket');
const { Order, NotificationLog } = require('../models/PlatformModules');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

// Public Customer Panel: ONLY Approved + Active vehicles & spare parts from Approved + Active vendors
router.get('/products', async (req, res) => {
  try {
    const { type } = req.query;
    const approvedVendors = await User.find({
      role: { $in: ['vehicle_vendor', 'spare_vendor'] },
      approvalStatus: 'Approved',
      isActive: true
    }).select('_id');
    const vendorIds = approvedVendors.map(v => v._id);

    const filter = {
      approvalStatus: 'Approved',
      isActive: true,
      vendorId: { $in: vendorIds }
    };
    if (type) filter.productType = type;

    const products = await Product.find(filter).sort({ createdAt: -1 });
    res.json({ products });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Eligible Service Partners for a PIN code
router.get('/service-partners', async (req, res) => {
  try {
    const { pin } = req.query;
    const partners = await User.find({
      role: 'service_partner',
      approvalStatus: 'Approved',
      isActive: true
    }).select('code name businessInfo');

    const filtered = pin
      ? partners.filter(p => {
          const pins = [p.businessInfo?.primaryPin, ...(p.businessInfo?.additionalPins || [])];
          return pins.includes(pin);
        })
      : partners;

    const services = await ServiceCatalogue.find({
      adminApprovalStatus: 'Approved',
      isActive: true
    });

    res.json({ partners: filtered, services });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Customer submits ANY request -> recorded first in Central Admin Request Inbox
router.post('/requests', async (req, res) => {
  try {
    const { type, customerName, customerPhone, customerEmail, city, pin, vehicleType, brand, model, details } = req.body;
    if (!type || !customerName || !pin) {
      return res.status(400).json({ error: 'type, customerName, and pin are required' });
    }
    const requestId = `REQ-${Date.now().toString().slice(-6)}`;
    const doc = await CustomerRequest.create({
      requestId,
      type,
      customerName,
      customerPhone,
      customerEmail,
      city,
      pin,
      vehicleType,
      brand,
      model,
      details,
      status: 'New',
      history: [{ actor: 'Customer Panel', action: 'Submitted to Central Admin Request Inbox' }]
    });
    res.status(201).json({ message: 'Request received by Admin Panel', request: doc });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Customer places a Spare Part or Vehicle Order -> creates real Order in MongoDB & routes to vendor
router.post('/orders', async (req, res) => {
  try {
    const {
      orderType = 'Spare Part',
      customerName = 'Customer',
      customerPhone = '',
      itemName,
      sku = '',
      quantity = 1,
      grossAmount = 0,
      finalAmount = 0,
      shippingAddress = '',
      city = '',
      pin = '',
      vendorId = '',
      vendorName = ''
    } = req.body;
    if (!itemName) return res.status(400).json({ error: 'itemName is required' });

    let resolvedVendorId = vendorId || null;
    let resolvedVendorName = vendorName || 'Unassigned';
    if (!resolvedVendorId) {
      const prod = await Product.findOne({
        $or: [
          ...(sku ? [{ sku }] : []),
          { name: itemName }
        ]
      });
      if (prod && prod.vendorId) {
        resolvedVendorId = prod.vendorId;
        resolvedVendorName = prod.vendorName || resolvedVendorName;
      } else if (vendorName) {
        const vUser = await User.findOne({
          $or: [{ 'businessInfo.businessName': vendorName }, { name: vendorName }],
          role: { $in: ['spare_vendor', 'vehicle_vendor'] }
        });
        if (vUser) {
          resolvedVendorId = vUser._id;
          resolvedVendorName = vUser.businessInfo?.businessName || vUser.name;
        }
      }
    }

    const orderId = (orderType === 'Vehicle' ? 'VO-' : 'SO-') + Date.now().toString().slice(-6);
    const orderDoc = await Order.create({
      orderId,
      orderType,
      customerName,
      vendorId: resolvedVendorId,
      vendorName: resolvedVendorName,
      itemName,
      quantity: Number(quantity) || 1,
      grossAmount: Number(grossAmount || finalAmount) || 0,
      finalAmount: Number(finalAmount || grossAmount) || 0,
      paymentStatus: 'Pending',
      status: 'New Order',
      shippingAddress: [shippingAddress, city, pin].filter(Boolean).join(', ')
    });

    await CustomerRequest.create({
      requestId: `REQ-${Date.now().toString().slice(-6)}`,
      type: orderType === 'Vehicle' ? 'Vehicle Purchase Request' : 'Spare Parts Purchase Request',
      customerName,
      customerPhone,
      city: city || '-',
      pin: pin || '000000',
      brand: itemName,
      details: `Order ${orderId} • Qty ${quantity} • ₹${Number(finalAmount || grossAmount || 0).toLocaleString('en-IN')}`,
      assignedToId: resolvedVendorId,
      assignedToName: resolvedVendorName === 'Unassigned' ? '' : resolvedVendorName,
      status: resolvedVendorId ? 'Assigned' : 'New',
      history: [{ actor: 'Customer Panel', action: `Placed Order ${orderId}` }]
    });

    res.status(201).json({ message: 'Order created', order: orderDoc });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Customer books EV service -> creates Central Request + Service Booking (awaiting Admin assignment unless assigned)
router.post('/service-bookings', async (req, res) => {
  try {
    const {
      customerName, phone, address, pin, vehicleType, brand, model, regNo,
      serviceName, serviceCategory, problem, preferredDate, timeSlot, serviceType
    } = req.body;

    if (!customerName || !pin || !vehicleType || !serviceName) {
      return res.status(400).json({ error: 'customerName, pin, vehicleType, and serviceName are required' });
    }

    const requestId = `REQ-${Date.now().toString().slice(-6)}`;
    const bookingId = `BK-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 899)}`;

    const centralReq = await CustomerRequest.create({
      requestId,
      type: 'Service Booking Request',
      customerName,
      customerPhone: phone,
      pin,
      vehicleType,
      brand,
      model,
      details: `${serviceName} (${serviceType || 'Home Service'}, ${preferredDate} ${timeSlot})`,
      status: 'New',
      history: [{ actor: 'Customer Panel', action: 'Service booking submitted to Central Admin Inbox' }]
    });

    const booking = await ServiceBooking.create({
      bookingId,
      requestId,
      customerName,
      phone,
      address,
      pin,
      vehicleType,
      brand,
      model,
      regNo,
      serviceName,
      serviceCategory: serviceCategory || serviceName,
      problem,
      preferredDate,
      timeSlot,
      serviceType: serviceType || 'Home Service',
      status: 'New Request',
      history: [{ actor: 'Customer Panel', action: 'Booking created and queued for Admin/Partner' }]
    });

    res.status(201).json({ message: 'Service booking created', booking, centralRequest: centralReq });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Customer raises Support Ticket -> saved in MongoDB
router.post('/tickets', async (req, res) => {
  try {
    const { raisedBy, role, subject, category, priority } = req.body;
    if (!subject) return res.status(400).json({ error: 'Subject is required' });
    const tkt = await SupportTicket.create({
      ticketId: `TKT-${Date.now().toString().slice(-4)}`,
      raisedBy: raisedBy || 'Customer',
      role: role || 'Customer',
      subject,
      category: category || 'General',
      priority: priority || 'Medium',
      status: 'Open',
      thread: [{ from: raisedBy || 'Customer', text: subject }]
    });
    res.status(201).json({ ticket: tkt });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Authenticated Customer's real records from MongoDB
router.get('/my-data', requireAuth, async (req, res) => {
  try {
    const [requests, bookings, tickets] = await Promise.all([
      CustomerRequest.find({
        $or: [{ customerId: req.user._id }, { customerEmail: req.user.email }, { customerPhone: req.user.phone }]
      }).sort({ createdAt: -1 }),
      ServiceBooking.find({
        $or: [{ customerId: req.user._id }, { phone: req.user.phone }]
      }).sort({ createdAt: -1 }),
      SupportTicket.find({ userId: req.user._id }).sort({ createdAt: -1 })
    ]);
    res.json({ requests, bookings, tickets });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Customer Accepts or Rejects a Vendor-Prepared Quotation / Request
router.patch('/requests/:requestId/customer-decision', requireAuth, async (req, res) => {
  try {
    const { decision, note } = req.body;
    const doc = await CustomerRequest.findOne({ requestId: req.params.requestId });
    if (!doc) return res.status(404).json({ error: 'Request not found' });
    const isRejected = decision === 'Rejected';
    doc.status = isRejected ? 'Cancelled' : 'Completed';
    const decisionText = `${isRejected ? 'Rejected' : 'Accepted'} Quotation${note ? ' — ' + note : ''}`;
    doc.internalNotes = `${doc.internalNotes ? doc.internalNotes + ' | ' : ''}[Customer ${isRejected ? 'Rejected' : 'Accepted'}]`;
    doc.history.push({
      actor: `${req.user.name} (Customer)`,
      action: decisionText
    });
    await doc.save();

    if (doc.assignedToName) {
      await NotificationLog.create({
        notifId: 'NTF-' + Date.now().toString().slice(-6),
        audience: doc.assignedToName,
        type: 'Quotation Decision',
        channel: 'In-App',
        title: `Quotation ${isRejected ? 'Rejected' : 'Accepted'} by ${req.user.name}`,
        message: `Customer ${req.user.name} ${isRejected ? 'rejected' : 'accepted'} quotation ${doc.requestId} (${doc.brand || ''} ${doc.model || ''}).`,
        sentBy: req.user.name,
        status: 'Delivered'
      }).catch(() => {});
    }

    res.json({ message: `Quotation ${isRejected ? 'rejected' : 'accepted'}`, request: doc });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
