const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  productCode: { type: String, unique: true, required: true },
  productType: { type: String, enum: ['vehicle', 'spare_part'], required: true },
  vendorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  vendorName: { type: String, required: true },
  name: { type: String, required: true },
  brand: String,
  model: String,
  category: { type: String, required: true },
  sku: String,
  vehicleType: String,
  compatibility: [String],
  specs: mongoose.Schema.Types.Mixed,
  mrp: Number,
  sellingPrice: { type: Number, required: true },
  stock: { type: Number, default: 0 },
  warranty: String,
  description: String,
  images: [String],
  approvalStatus: {
    type: String,
    enum: ['Draft', 'Submitted', 'Pending Approval', 'Under Review', 'Changes Required', 'Resubmitted', 'Approved', 'Rejected', 'Suspended', 'Deactivated'],
    default: 'Pending Approval'
  },
  adminRemarks: { type: String, default: '' },
  isActive: { type: Boolean, default: true },
  approvalHistory: [{
    status: String,
    actor: String,
    note: String,
    at: { type: Date, default: Date.now }
  }]
}, { timestamps: true });

module.exports = mongoose.model('Product', productSchema);
