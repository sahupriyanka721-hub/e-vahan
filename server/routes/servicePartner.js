const express = require('express');
const ServiceBooking = require('../models/ServiceBooking');
const Technician = require('../models/Technician');
const ServiceCatalogue = require('../models/ServiceCatalogue');
const { requireAuth, requireApprovedPartner } = require('../middleware/auth');

const router = express.Router();

router.use(requireAuth, requireApprovedPartner);

// Get bookings assigned to this Service Partner (or unassigned in their PIN if Admin allows)
router.get('/bookings', async (req, res) => {
  try {
    const bookings = await ServiceBooking.find({
      $or: [{ partnerId: req.user._id }, { partnerId: { $exists: false } }, { partnerId: null }]
    }).sort({ createdAt: -1 });
    res.json({ bookings });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Atomic transactional accept — prevents two partners from claiming the same booking simultaneously
router.post('/bookings/:bookingId/accept', async (req, res) => {
  try {
    const booking = await ServiceBooking.findOneAndUpdate(
      { bookingId: req.params.bookingId, status: { $in: ['New Request', 'Pending Acceptance'] } },
      {
        status: 'Accepted',
        partnerId: req.user._id,
        partnerName: req.user.businessInfo?.businessName || req.user.name,
        $push: {
          history: {
            actor: req.user.businessInfo?.businessName || req.user.name,
            action: 'Accepted booking (atomic assignment lock)'
          }
        }
      },
      { new: true }
    );

    if (!booking) {
      return res.status(409).json({ error: 'Booking already accepted or unavailable' });
    }
    res.json({ message: 'Booking accepted', booking });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Assign technician with double-booking conflict check
router.post('/bookings/:bookingId/assign-technician', async (req, res) => {
  try {
    const { technicianId } = req.body;
    const booking = await ServiceBooking.findOne({ bookingId: req.params.bookingId });
    if (!booking) return res.status(404).json({ error: 'Booking not found' });

    const tech = await Technician.findOne({ _id: technicianId, partnerId: req.user._id, isActive: true });
    if (!tech) return res.status(404).json({ error: 'Active technician not found' });

    const conflict = await ServiceBooking.findOne({
      bookingId: { $ne: booking.bookingId },
      technicianId: tech._id,
      preferredDate: booking.preferredDate,
      timeSlot: booking.timeSlot,
      status: { $nin: ['Cancelled', 'Rejected', 'Closed'] }
    });
    if (conflict) {
      return res.status(409).json({ error: `Technician ${tech.name} is already booked in slot ${booking.timeSlot}` });
    }

    booking.technicianId = tech._id;
    booking.technicianName = tech.name;
    booking.status = 'Technician Assigned';
    booking.history.push({ actor: req.user.name, action: `Assigned technician ${tech.name}` });
    await booking.save();

    res.json({ message: 'Technician assigned', booking });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Submit / update estimate
router.post('/bookings/:bookingId/estimate', async (req, res) => {
  try {
    const { labour, parts = [], additional = 0, gst = 0, discount = 0, eta, remarks } = req.body;
    const booking = await ServiceBooking.findOne({ bookingId: req.params.bookingId });
    if (!booking) return res.status(404).json({ error: 'Booking not found' });

    const partsAmt = parts.reduce((a, p) => a + (Number(p.price) || 0) * (Number(p.qty) || 1), 0);
    const total = Math.max(0, (Number(labour) || 0) + partsAmt + (Number(additional) || 0) - (Number(discount) || 0)) + (Number(gst) || 0);
    const revisions = (booking.estimate?.revisions || 0) + 1;

    booking.estimate = {
      estimateId: booking.estimate?.estimateId || `EST-${Date.now().toString().slice(-4)}`,
      labour, parts, additional, gst, discount, total, eta, remarks,
      status: 'Customer Approval Pending',
      revisions
    };
    booking.status = 'Customer Approval Pending';
    booking.history.push({ actor: req.user.name, action: `Submitted Estimate (Rev ${revisions}) INR ${total}` });
    await booking.save();

    res.json({ message: 'Estimate submitted for customer approval', booking });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Technicians CRUD
router.get('/technicians', async (req, res) => {
  const technicians = await Technician.find({ partnerId: req.user._id });
  res.json({ technicians });
});

router.post('/technicians', async (req, res) => {
  try {
    const tech = await Technician.create({ ...req.body, partnerId: req.user._id });
    res.status(201).json({ technician: tech });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Service Catalogue CRUD (new offerings go to Admin for approval)
router.get('/catalogue', async (req, res) => {
  const services = await ServiceCatalogue.find({ partnerId: req.user._id });
  res.json({ services });
});

router.post('/catalogue', async (req, res) => {
  try {
    const svc = await ServiceCatalogue.create({
      ...req.body,
      partnerId: req.user._id,
      adminApprovalStatus: 'Pending Admin Approval'
    });
    res.status(201).json({ service: svc });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
