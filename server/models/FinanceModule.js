const mongoose = require('mongoose');

const financePartnerSchema = new mongoose.Schema({
  partnerCode: { type: String, unique: true, required: true, uppercase: true },
  name: { type: String, required: true },
  partnerType: { type: String, enum: ['Bank', 'NBFC', 'Fintech Lender', 'EV Finance Specialist', 'EV Finance', 'Aggregator'], default: 'NBFC' },
  integrationType: { type: String, enum: ['DIRECT_API', 'SECURE_REDIRECT', 'MANUAL'], default: 'MANUAL' },
  apiCredentialRef: { type: String, default: '' },
  apiBaseUrl: { type: String, default: '' },
  webhookConfig: { endpoint: String, secretRef: String, active: { type: Boolean, default: false } },
  categories: [String],
  locations: String,
  loanProducts: String,
  minLoan: { type: Number, default: 25000 },
  maxLoan: { type: Number, default: 2500000 },
  interestModel: { type: String, enum: ['Reducing Balance', 'Flat Rate', 'Both'], default: 'Reducing Balance' },
  minTenureMonths: { type: Number, default: 6 },
  maxTenureMonths: { type: Number, default: 60 },
  schemeEligibility: { type: String, default: '' },
  commissionStructure: { type: { type: String, default: 'Percentage' }, value: Number, gstPct: { type: Number, default: 18 }, tdsPct: { type: Number, default: 5 }, clawbackDays: { type: Number, default: 90 } },
  rateRange: String,
  isActive: { type: Boolean, default: false },
  status: { type: String, default: 'Pending Verification' }
}, { timestamps: true, collection: 'finance_partners' });

const financeProductSchema = new mongoose.Schema({
  productCode: { type: String, unique: true, required: true },
  partnerCode: String,
  name: { type: String, required: true },
  vehicleCategory: String,
  rateType: { type: String, enum: ['Reducing Balance', 'Flat'], default: 'Reducing Balance' },
  indicativeRate: Number,
  minAmount: Number,
  maxAmount: Number,
  maxTenureMonths: Number,
  isActive: { type: Boolean, default: true }
}, { timestamps: true, collection: 'finance_products' });

const financeSchemeSchema = new mongoose.Schema({
  schemeCode: { type: String, unique: true, required: true },
  partnerCode: String,
  name: { type: String, required: true },
  interestRate: Number,
  startDate: String,
  endDate: String,
  status: { type: String, default: 'Active' }
}, { timestamps: true, collection: 'finance_schemes' });

const financeApplicationSchema = new mongoose.Schema({
  appId: { type: String, unique: true, required: true },
  customerName: { type: String, required: true },
  mobile: { type: String, required: true },
  email: String,
  city: String,
  pinCode: String,
  employmentType: String,
  vehicleCategory: String,
  vehicleBrand: String,
  vehicleModel: String,
  vehiclePrice: Number,
  downPayment: Number,
  loanAmount: Number,
  tenureMonths: Number,
  status: { type: String, default: 'Submitted' }
}, { timestamps: true, collection: 'finance_applications' });

const financeLenderSubmissionSchema = new mongoose.Schema({
  subId: { type: String, unique: true, required: true },
  appId: { type: String, required: true },
  partnerCode: String,
  partnerName: String,
  status: { type: String, default: 'Sent to Lender' }
}, { timestamps: true, collection: 'finance_lender_submissions' });

const financeOfferSchema = new mongoose.Schema({
  appId: { type: String, required: true },
  partnerCode: String,
  partnerName: String,
  eligibleAmount: Number,
  indicativeRate: Number,
  apr: Number,
  emi: Number,
  tenureMonths: Number,
  processingFee: Number,
  kfsAvailable: { type: Boolean, default: false },
  status: { type: String, default: 'Offer Available' }
}, { timestamps: true, collection: 'finance_offers' });

const financeConsentSchema = new mongoose.Schema({
  appId: { type: String, required: true },
  partnerCode: String,
  purpose: { type: String, required: true },
  consentedAt: { type: Date, default: Date.now },
  ipAddress: String
}, { timestamps: true, collection: 'finance_consents' });

const financeDocumentSchema = new mongoose.Schema({
  appId: { type: String, required: true },
  docType: String,
  refCode: String,
  status: { type: String, default: 'Submitted to Lender' }
}, { timestamps: true, collection: 'finance_documents' });

const financeKycLogSchema = new mongoose.Schema({
  appId: { type: String, required: true },
  checkType: String,
  refId: String,
  status: { type: String, default: 'Pending' }
}, { timestamps: true, collection: 'finance_kyc_logs' });

const FINANCE_APP_STATUSES = [
  'New Lead', 'Consent Pending', 'Submitted', 'KYC Pending', 'Under Review',
  'Additional Documents Required', 'Approved', 'Rejected', 'Offer Available',
  'Offer Selected', 'Agreement Pending', 'Disbursement Pending', 'Disbursed',
  'Cancelled', 'Expired'
];

const financeStatusHistorySchema = new mongoose.Schema({
  appId: { type: String, required: true },
  status: { type: String, enum: FINANCE_APP_STATUSES, required: true },
  lenderRef: String,
  updatedBy: String,
  note: String,
  actor: String
}, { timestamps: true, collection: 'finance_status_history' });

const financeDisbursementSchema = new mongoose.Schema({
  disbId: { type: String, unique: true, required: true },
  appId: { type: String, required: true },
  partnerCode: String,
  sanctionedAmount: Number,
  disbursedAmount: Number,
  utrRef: String,
  status: { type: String, default: 'Pending' }
}, { timestamps: true, collection: 'finance_disbursements' });

const financeCommissionSchema = new mongoose.Schema({
  commId: { type: String, unique: true, required: true },
  appId: String,
  partnerCode: String,
  grossAmount: Number,
  gstAmount: Number,
  tdsAmount: Number,
  clawbackAmount: { type: Number, default: 0 },
  netPayable: Number,
  invoiceStatus: { type: String, enum: ['Not Invoiced', 'Draft', 'Sent', 'Paid', 'Disputed'], default: 'Not Invoiced' },
  invoiceNo: String,
  paymentReceivedAmount: { type: Number, default: 0 },
  paymentReceivedDate: Date,
  paymentRef: String
}, { timestamps: true, collection: 'finance_commissions' });

const financeWebhookEventSchema = new mongoose.Schema({
  eventId: { type: String, unique: true, required: true },
  partnerCode: String,
  eventType: String,
  signatureVerified: { type: Boolean, default: false },
  payloadSummary: mongoose.Schema.Types.Mixed
}, { timestamps: true, collection: 'finance_webhook_events' });

const financeAuditLogSchema = new mongoose.Schema({
  actorId: String,
  actorRole: String,
  action: String,
  entityId: String,
  details: String
}, { timestamps: true, collection: 'finance_audit_logs' });

const financeCompanyVendorSchema = new mongoose.Schema({
  financeCompanyId: { type: String, required: true, index: true },
  vendorId: { type: String, required: true, index: true },
  isEnabled: { type: Boolean, default: true, index: true },
  assignedBy: String
}, { timestamps: true, collection: 'finance_company_vendors' });
financeCompanyVendorSchema.index({ financeCompanyId: 1, vendorId: 1 }, { unique: true });

const financeEligibilityRuleSchema = new mongoose.Schema({
  financeCompanyId: { type: String, required: true, index: true },
  productId: String,
  minMonthlyIncome: { type: Number, default: 0, min: 0 },
  minAge: { type: Number, default: 21 },
  maxAge: { type: Number, default: 65 },
  vehicleCategories: [String],
  locations: [String],
  isActive: { type: Boolean, default: true }
}, { timestamps: true, collection: 'finance_eligibility_rules' });

const vehicleLoanApplicantSchema = new mongoose.Schema({
  appId: { type: String, required: true, unique: true, index: true },
  customerId: { type: String, index: true },
  fullName: { type: String, required: true },
  mobile: { type: String, required: true },
  email: String,
  address: String,
  city: String,
  state: String,
  pinCode: String,
  employmentType: String,
  monthlyIncome: { type: Number, min: 0 }
}, { timestamps: true, collection: 'vehicle_loan_applicants' });

const vehicleLoanAssignmentSchema = new mongoose.Schema({
  appId: { type: String, required: true, index: true },
  financeCompanyId: { type: String, required: true, index: true },
  loanProductId: String,
  assignedVendorId: { type: String, required: true, index: true },
  assignedBy: String,
  assignmentDate: Date,
  submissionDate: Date,
  lenderReference: String,
  submissionMethod: { type: String, enum: ['Direct API', 'Partner Portal', 'Manual Submission', 'Manual Submission with Reference Number'], default: 'Manual Submission with Reference Number' },
  currentStatus: { type: String, index: true },
  remarks: String,
  isActive: { type: Boolean, default: true, index: true }
}, { timestamps: true, collection: 'vehicle_loan_assignments' });

const financeNotificationSchema = new mongoose.Schema({
  recipientRole: { type: String, required: true, index: true },
  recipientId: { type: String, required: true, index: true },
  applicationId: { type: String, index: true },
  eventType: { type: String, required: true },
  title: { type: String, required: true },
  message: String,
  isRead: { type: Boolean, default: false, index: true }
}, { timestamps: true, collection: 'finance_notifications' });

module.exports = {
  FinancePartner: mongoose.model('FinancePartner', financePartnerSchema),
  FinanceProduct: mongoose.model('FinanceProduct', financeProductSchema),
  FinanceScheme: mongoose.model('FinanceScheme', financeSchemeSchema),
  FinanceApplication: mongoose.model('FinanceApplication', financeApplicationSchema),
  FinanceLenderSubmission: mongoose.model('FinanceLenderSubmission', financeLenderSubmissionSchema),
  FinanceOffer: mongoose.model('FinanceOffer', financeOfferSchema),
  FinanceConsent: mongoose.model('FinanceConsent', financeConsentSchema),
  FinanceDocument: mongoose.model('FinanceDocument', financeDocumentSchema),
  FinanceKycLog: mongoose.model('FinanceKycLog', financeKycLogSchema),
  FinanceStatusHistory: mongoose.model('FinanceStatusHistory', financeStatusHistorySchema),
  FinanceDisbursement: mongoose.model('FinanceDisbursement', financeDisbursementSchema),
  FinanceCommission: mongoose.model('FinanceCommission', financeCommissionSchema),
  FinanceWebhookEvent: mongoose.model('FinanceWebhookEvent', financeWebhookEventSchema),
  FinanceAuditLog: mongoose.model('FinanceAuditLog', financeAuditLogSchema),
  FinanceCompanyVendor: mongoose.model('FinanceCompanyVendor', financeCompanyVendorSchema),
  FinanceEligibilityRule: mongoose.model('FinanceEligibilityRule', financeEligibilityRuleSchema),
  VehicleLoanApplicant: mongoose.model('VehicleLoanApplicant', vehicleLoanApplicantSchema),
  VehicleLoanAssignment: mongoose.model('VehicleLoanAssignment', vehicleLoanAssignmentSchema),
  FinanceNotification: mongoose.model('FinanceNotification', financeNotificationSchema)
};
