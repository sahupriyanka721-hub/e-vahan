const mongoose = require('mongoose');

const technicianSchema = new mongoose.Schema({
  partnerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true },
  mobile: { type: String, required: true },
  email: String,
  experienceYears: Number,
  specialization: String,
  certifications: String,
  assignedCategories: [String],
  workingDays: String,
  workingHours: String,
  pinCoverage: [String],
  isActive: { type: Boolean, default: true },
  completedJobs: { type: Number, default: 0 },
  rating: { type: Number, default: 5.0 }
}, { timestamps: true });

module.exports = mongoose.model('Technician', technicianSchema);
