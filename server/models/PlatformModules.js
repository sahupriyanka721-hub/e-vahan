const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  orderId: { type: String, unique: true, required: true },
  orderType: { type: String, enum: ['Vehicle', 'Spare Part'], required: true },
  customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  customerName: { type: String, required: true },
  customerPhone: String,
  vendorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  vendorName: { type: String, default: 'Unassigned' },
  itemName: { type: String, required: true },
  variant: String,
  quantity: { type: Number, default: 1 },
  grossAmount: { type: Number, default: 0 },
  discount: { type: Number, default: 0 },
  tax: { type: Number, default: 0 },
  finalAmount: { type: Number, default: 0 },
  paymentStatus: { type: String, default: 'Pending' },
  deliveryAddress: String,
  status: { type: String, default: 'New' },
  notes: String
}, { timestamps: true });

const commissionRuleSchema = new mongoose.Schema({
  ruleId: { type: String, unique: true, required: true },
  scope: { type: String, enum: ['Vehicle Sales', 'Spare Parts Sales', 'Service Booking', 'Category-Based', 'Vendor-Specific'], required: true },
  targetName: { type: String, default: 'All' },
  rateType: { type: String, enum: ['Percentage', 'Fixed'], default: 'Percentage' },
  rateValue: { type: Number, required: true },
  effectiveDate: String,
  status: { type: String, enum: ['Active', 'Inactive'], default: 'Active' }
}, { timestamps: true });

const couponSchema = new mongoose.Schema({
  code: { type: String, unique: true, uppercase: true, required: true },
  offerType: { type: String, enum: ['Coupon', 'Flash Sale'], default: 'Coupon' },
  title: { type: String, default: '' },
  category: { type: String, default: 'All' },
  discountType: { type: String, enum: ['Percentage', 'Flat'], default: 'Percentage' },
  discountValue: { type: Number, required: true },
  minOrderValue: { type: Number, default: 0 },
  maxDiscount: { type: Number, default: 0 },
  startDate: String,
  endDate: String,
  usageLimit: { type: Number, default: 100 },
  usedCount: { type: Number, default: 0 },
  status: { type: String, enum: ['Active', 'Inactive'], default: 'Active' }
}, { timestamps: true });

const locationPinSchema = new mongoose.Schema({
  pin: { type: String, unique: true, required: true },
  city: { type: String, required: true },
  district: String,
  state: { type: String, required: true },
  deliveryAvailable: { type: Boolean, default: true },
  homeServiceAvailable: { type: Boolean, default: true },
  assignedVendors: { type: String, default: '' },
  assignedPartners: { type: String, default: '' },
  status: { type: String, enum: ['Active', 'Inactive'], default: 'Active' }
}, { timestamps: true });

const reviewSchema = new mongoose.Schema({
  reviewId: { type: String, unique: true, required: true },
  targetType: { type: String, default: 'Vehicle Product' },
  targetName: { type: String, required: true },
  customerName: { type: String, required: true },
  rating: { type: Number, min: 1, max: 5, default: 5 },
  comment: String,
  reported: { type: Boolean, default: false },
  moderationReason: String,
  status: { type: String, enum: ['Published', 'Hidden', 'Flagged'], default: 'Published' }
}, { timestamps: true });

const complaintSchema = new mongoose.Schema({
  complaintId: { type: String, unique: true, required: true },
  raisedBy: { type: String, required: true },
  role: { type: String, default: 'Customer' },
  relatedOrder: String,
  category: { type: String, default: 'Other' },
  description: String,
  assignedAdmin: { type: String, default: 'Support Admin' },
  priority: { type: String, enum: ['Low', 'Medium', 'High', 'Urgent'], default: 'Medium' },
  internalNotes: String,
  resolution: String,
  status: { type: String, enum: ['Open', 'Under Review', 'Escalated', 'Resolved', 'Closed'], default: 'Open' }
}, { timestamps: true });

const notificationLogSchema = new mongoose.Schema({
  notifId: { type: String, unique: true, required: true },
  audience: { type: String, required: true },
  type: { type: String, default: 'Platform Announcement' },
  channel: { type: String, default: 'In-App' },
  title: { type: String, required: true },
  message: { type: String, required: true },
  sentBy: { type: String, default: 'Admin' },
  status: { type: String, default: 'Delivered' }
}, { timestamps: true });

const cmsPageSchema = new mongoose.Schema({
  slug: { type: String, unique: true, required: true },
  title: { type: String, required: true },
  section: { type: String, default: 'General' },
  content: { type: String, default: '' },
  seoTitle: String,
  seoDescription: String,
  status: { type: String, enum: ['Published', 'Draft'], default: 'Published' }
}, { timestamps: true });

const systemSettingSchema = new mongoose.Schema({
  key: { type: String, unique: true, required: true },
  value: mongoose.Schema.Types.Mixed,
  updatedBy: String
}, { timestamps: true });

module.exports = {
  Order: mongoose.model('Order', orderSchema),
  CommissionRule: mongoose.model('CommissionRule', commissionRuleSchema),
  Coupon: mongoose.model('Coupon', couponSchema),
  LocationPin: mongoose.model('LocationPin', locationPinSchema),
  ReviewModeration: mongoose.model('ReviewModeration', reviewSchema),
  Complaint: mongoose.model('Complaint', complaintSchema),
  NotificationLog: mongoose.model('NotificationLog', notificationLogSchema),
  CmsPage: mongoose.model('CmsPage', cmsPageSchema),
  SystemSetting: mongoose.model('SystemSetting', systemSettingSchema)
};
