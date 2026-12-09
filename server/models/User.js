const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  code: { type: String, unique: true },
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  phone: { type: String, required: true, trim: true },
  passwordHash: { type: String, required: true },
  role: {
    type: String,
    enum: [
      'customer',
      'vehicle_vendor',
      'spare_vendor',
      'service_partner',
      'technician',
      'Super Admin',
      'Operations Admin',
      'Vendor Management Admin',
      'Product Approval Admin',
      'Service Management Admin',
      'Customer Support Admin',
      'Finance Admin',
      'Content Management Admin'
    ],
    default: 'customer'
  },
  approvalStatus: {
    type: String,
    enum: [
      'Draft', 'Submitted', 'Pending Verification', 'Under Review',
      'Documents Required', 'Resubmission Required', 'Approved', 'Rejected', 'Suspended', 'Deactivated'
    ],
    default: 'Pending Verification'
  },
  rejectionReason: { type: String, default: '' },
  isActive: { type: Boolean, default: true },
  profilePhoto: { type: String, default: '' },
  businessInfo: {
    businessName: String,
    businessType: String,
    registrationNo: String,
    gstNumber: String,
    panNumber: String,
    experienceYears: Number,
    technicianCount: Number,
    address: String,
    city: String,
    state: String,
    primaryPin: String,
    additionalPins: [String],
    radiusKm: { type: Number, default: 15 },
    areasCovered: String,
    homeService: { type: Boolean, default: true },
    workshopService: { type: Boolean, default: true },
    emergencyService: { type: Boolean, default: false },
    pickupService: { type: Boolean, default: false },
    workingHours: String,
    mapUrl: String,
    description: String,
    serviceCategories: [String]
  },
  bankDetails: {
    accountHolder: String,
    bankName: String,
    maskedAccount: String,
    ifsc: String,
    upiId: String
  },
  documents: [{
    key: String,
    name: String,
    fileUrl: String,
    expiryDate: String,
    status: { type: String, default: 'Pending Review' },
    remarks: String
  }]
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
