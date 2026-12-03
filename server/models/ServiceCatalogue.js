const mongoose = require('mongoose');

const serviceCatalogueSchema = new mongoose.Schema({
  partnerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true },
  category: { type: String, required: true },
  vehicleType: String,
  compatibleBrands: String,
  compatibleModels: String,
  durationMins: Number,
  workshopPrice: Number,
  homePrice: Number,
  inspectionCharge: Number,
  warranty: String,
  description: String,
  adminApprovalStatus: { type: String, enum: ['Pending Admin Approval', 'Approved', 'Rejected'], default: 'Pending Admin Approval' },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.model('ServiceCatalogue', serviceCatalogueSchema);
