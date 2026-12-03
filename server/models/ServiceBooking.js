const mongoose = require('mongoose');

const serviceBookingSchema = new mongoose.Schema({
  bookingId: { type: String, unique: true, required: true },
  requestId: { type: String },
  customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  customerName: { type: String, required: true },
  phone: String,
  address: String,
  pin: { type: String, required: true },
  vehicleType: { type: String, enum: ['Electric Scooter', 'Electric Auto'], required: true },
  brand: String,
  model: String,
  regNo: String,
  serviceName: { type: String, required: true },
  serviceCategory: String,
  problem: String,
  preferredDate: String,
  timeSlot: String,
  serviceType: { type: String, enum: ['Home Service', 'Workshop Service', 'Emergency Service'], default: 'Home Service' },
  distanceKm: { type: Number, default: 0 },
  partnerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  partnerName: { type: String, default: '' },
  technicianId: { type: mongoose.Schema.Types.ObjectId, ref: 'Technician' },
  technicianName: { type: String, default: '' },
  paymentStatus: { type: String, default: 'Pending' },
  status: {
    type: String,
    enum: [
      'New Request', 'Pending Acceptance', 'Accepted', 'Technician Assigned', 'Confirmed',
      'Technician On The Way', 'Reached Customer Location', 'Service In Progress',
      'Estimate Submitted', 'Customer Approval Pending', 'Additional Work Approved',
      'Service Completed', 'Payment Pending', 'Closed', 'Rejected', 'Cancelled', 'Rescheduled', 'Disputed'
    ],
    default: 'New Request'
  },
  workNotes: { type: String, default: '' },
  completionPhotos: [String],
  estimate: {
    estimateId: String,
    labour: Number,
    parts: [{ name: String, qty: Number, price: Number }],
    additional: Number,
    gst: Number,
    discount: Number,
    total: Number,
    eta: String,
    remarks: String,
    status: String,
    revisions: { type: Number, default: 1 }
  },
  history: [{
    ts: { type: Date, default: Date.now },
    actor: String,
    action: String
  }]
}, { timestamps: true });

module.exports = mongoose.model('ServiceBooking', serviceBookingSchema);
