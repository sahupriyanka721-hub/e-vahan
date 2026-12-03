const mongoose = require('mongoose');

const paymentTransactionSchema = new mongoose.Schema({
  txnId: { type: String, unique: true, required: true },
  refId: String,
  paymentType: String,
  customerName: String,
  partnerName: String,
  grossAmount: Number,
  taxAmount: Number,
  commissionAmount: Number,
  gatewayFee: Number,
  netPayable: Number,
  method: String,
  gateway: String,
  gatewayVerified: { type: Boolean, default: false },
  status: { type: String, enum: ['Initiated', 'Pending', 'Successful', 'Failed', 'Refunded'], default: 'Pending' }
}, { timestamps: true });

const settlementSchema = new mongoose.Schema({
  settlementId: { type: String, unique: true, required: true },
  partnerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  partnerName: String,
  bankMasked: String,
  amount: Number,
  utrReference: { type: String, default: '' },
  status: { type: String, enum: ['Pending', 'Under Review', 'Approved', 'Processing', 'Paid', 'Rejected', 'On Hold'], default: 'Pending' }
}, { timestamps: true });

const auditLogSchema = new mongoose.Schema({
  actorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  actorName: String,
  actorRole: String,
  module: String,
  action: String,
  recordId: String,
  details: String
}, { timestamps: true });

module.exports = {
  PaymentTransaction: mongoose.model('PaymentTransaction', paymentTransactionSchema),
  Settlement: mongoose.model('Settlement', settlementSchema),
  AuditLog: mongoose.model('AuditLog', auditLogSchema)
};
