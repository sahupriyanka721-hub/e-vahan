const mongoose = require('mongoose');

const serviceCategoryNodeSchema = new mongoose.Schema({
  level: { type: String, enum: ['primary', 'category', 'subcategory', 'brand'], required: true },
  name: { type: String, required: true },
  icon: { type: String, default: '⚡' },
  displayOrder: { type: Number, default: 1 },
  parentPrimary: { type: String, default: '' },
  parentCategory: { type: String, default: '' },
  parentSubCategory: { type: String, default: '' },
  description: { type: String, default: '' },
  basePrice: { type: Number, default: 599 },
  estimatedTime: { type: String, default: '60 mins' },
  status: { type: String, enum: ['Active', 'Inactive'], default: 'Active' }
}, { timestamps: true });

const supportTicketSchema = new mongoose.Schema({
  ticketId: { type: String, unique: true, required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  raisedBy: { type: String, required: true },
  role: { type: String, default: 'Customer' },
  subject: { type: String, required: true },
  category: { type: String, default: 'General' },
  priority: { type: String, enum: ['Low', 'Medium', 'High', 'Urgent'], default: 'Medium' },
  assignedAgent: { type: String, default: 'Support Admin' },
  status: { type: String, enum: ['Open', 'In Progress', 'Resolved', 'Closed'], default: 'Open' },
  thread: [{
    from: String,
    text: String,
    at: { type: Date, default: Date.now }
  }],
  internalNotes: { type: String, default: '' }
}, { timestamps: true });

module.exports = {
  ServiceCategoryNode: mongoose.model('ServiceCategoryNode', serviceCategoryNodeSchema),
  SupportTicket: mongoose.model('SupportTicket', supportTicketSchema)
};
