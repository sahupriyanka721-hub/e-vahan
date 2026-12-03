const mongoose = require('mongoose');

const customerRequestSchema = new mongoose.Schema({
  requestId: { type: String, unique: true, required: true },
  type: {
    type: String,
    enum: [
      'Vehicle Enquiry', 'Vehicle Quotation Request', 'Test Drive Request', 'Vehicle Purchase Request',
      'Spare Parts Enquiry', 'Spare Parts Purchase Request', 'Service Booking Request',
      'Repair Request', 'General Customer Enquiry', 'Complaint / Support Request'
    ],
    required: true
  },
  customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  customerName: { type: String, required: true },
  customerPhone: String,
  customerEmail: String,
  city: String,
  pin: { type: String, required: true },
  vehicleType: String,
  brand: String,
  model: String,
  details: String,
  priority: { type: String, enum: ['Low', 'Normal', 'High', 'Urgent'], default: 'Normal' },
  status: {
    type: String,
    enum: [
      'New', 'Under Review', 'Pending Information', 'Ready for Assignment',
      'Assigned', 'Accepted by Vendor', 'Rejected by Vendor', 'Reassignment Required',
      'In Progress', 'Customer Approval Pending', 'Completed', 'Cancelled', 'Closed', 'Disputed'
    ],
    default: 'New'
  },
  assignedToId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  assignedToName: { type: String, default: '' },
  assignedType: { type: String, default: '' },
  assignedByAdmin: { type: String, default: '' },
  internalNotes: { type: String, default: '' },
  history: [{
    ts: { type: Date, default: Date.now },
    actor: String,
    action: String
  }]
}, { timestamps: true });

module.exports = mongoose.model('CustomerRequest', customerRequestSchema);
