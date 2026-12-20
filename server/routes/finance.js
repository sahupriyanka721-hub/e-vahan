const express = require('express');
const crypto = require('crypto');
const { requireAuth, requireRole } = require('../middleware/auth');
const financeEngine = require('../services/finance/financeEngine');

const _rateHits = new Map();
function financeRateLimit(max = 120, windowMs = 60000) {
  return (req, res, next) => {
    const key = `${req.ip}:${req.path}`;
    const now = Date.now();
    const rec = _rateHits.get(key) || { count: 0, resetAt: now + windowMs };
    if (now > rec.resetAt) { rec.count = 0; rec.resetAt = now + windowMs; }
    rec.count += 1;
    _rateHits.set(key, rec);
    if (rec.count > max) return res.status(429).json({ error: 'Too many requests. Please try again later.' });
    next();
  };
}
const {
  FinancePartner,
  FinanceScheme,
  FinanceApplication,
  FinanceOffer,
  FinanceConsent,
  FinanceDocument,
  FinanceStatusHistory,
  FinanceCommission,
  FinanceWebhookEvent,
  FinanceAuditLog
} = require('../models/FinanceModule');

const router = express.Router();

router.post('/calculate-emi', (req, res) => {
  res.json(financeEngine.calculateEmi(req.body || {}));
});

router.get('/partners', async (req, res) => {
  try {
    await financeEngine.ensureProspectivePartners();
    const partners = await FinancePartner.find({ isActive: true }).select('-__v -apiCredentialRef -webhookConfig.secretRef');
    res.json({ partners });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.post('/partners', requireAuth, requireRole('Finance Admin'), async (req, res) => {
  try {
    const doc = await FinancePartner.create({ ...req.body, isActive: Boolean(req.body.isActive) });
    await FinanceAuditLog.create({ actorId: req.user._id, actorRole: req.user.role, action: 'Created Finance Partner', entityId: doc.partnerCode, details: doc.name });
    const safe = doc.toObject(); delete safe.apiCredentialRef;
    res.status(201).json({ partner: safe });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.put('/partners/:code', requireAuth, requireRole('Finance Admin'), async (req, res) => {
  try {
    const doc = await FinancePartner.findOneAndUpdate({ partnerCode: req.params.code.toUpperCase() }, req.body, { new: true }).select('-apiCredentialRef -webhookConfig.secretRef');
    await FinanceAuditLog.create({ actorId: req.user._id, actorRole: req.user.role, action: 'Updated Finance Partner', entityId: req.params.code, details: doc?.name || '' });
    res.json({ partner: doc });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.get('/schemes', async (req, res) => {
  try {
    const schemes = await FinanceScheme.find({ status: 'Active' });
    res.json({ schemes });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.post('/applications', async (req, res) => {
  try {
    const idempKey = req.headers['x-idempotency-key'] || req.body?.idempotencyKey;
    if (idempKey) {
      const dup = await FinanceApplication.findOne({ $or: [{ idempotencyKey: idempKey }, { appId: idempKey }] });
      if (dup) return res.json({ application: dup, duplicate: true });
    }
    const appId = 'EVF-2026-' + String(Math.floor(100000 + Math.random() * 899999));
    const doc = await FinanceApplication.create({ ...req.body, appId, status: 'Submitted' });
    await FinanceStatusHistory.create({ appId, status: 'Submitted', note: 'Application submitted by customer', actor: req.body.customerName || 'Customer' });
    res.status(201).json({ application: doc });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

async function enforceAppAccess(req, res, app) {
  const role = req.user?.role || '';
  if (role === 'Super Admin' || role === 'Finance Admin') return true;
  const uid = String(req.user?._id || '');
  const isOwner = role === 'Vehicle Vendor'
    ? String(app.vendorId || '') === uid
    : (String(app.customerId || '') === uid || (req.user?.mobile && app.mobile === req.user.mobile));
  if (!isOwner) {
    await FinanceAuditLog.create({ actorId: uid, actorRole: role, action: 'UNAUTHORIZED_ACCESS_ATTEMPT', entityId: app.appId, details: `Blocked ${role} access to ${app.appId}` });
    res.status(403).json({ error: 'Forbidden: you do not have access to this application' });
    return false;
  }
  return true;
}

router.get('/applications/:id', requireAuth, async (req, res) => {
  try {
    const app = await FinanceApplication.findOne({ appId: req.params.id });
    if (!app) return res.status(404).json({ error: 'Application not found' });
    if (!(await enforceAppAccess(req, res, app))) return;
    res.json({ application: app });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.post('/applications/:id/consent', async (req, res) => {
  try {
    const consent = await FinanceConsent.create({ appId: req.params.id, partnerCode: req.body.partnerCode, purpose: req.body.purpose || 'Loan Processing', ipAddress: req.ip });
    res.status(201).json({ consent });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.get('/applications/:id/offers', requireAuth, async (req, res) => {
  try {
    const app = await FinanceApplication.findOne({ appId: req.params.id });
    if (!app) return res.status(404).json({ error: 'Application not found' });
    if (!(await enforceAppAccess(req, res, app))) return;
    const offers = await FinanceOffer.find({ appId: req.params.id });
    res.json({ offers });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.post('/applications/:id/select-offer', requireAuth, async (req, res) => {
  try {
    const app = await FinanceApplication.findOne({ appId: req.params.id });
    if (!app) return res.status(404).json({ error: 'Application not found' });
    if (!(await enforceAppAccess(req, res, app))) return;
    const offer = await FinanceOffer.findByIdAndUpdate(req.body.offerId, { status: 'Accepted' }, { new: true });
    await FinanceApplication.updateOne({ appId: req.params.id }, { status: 'Offer Accepted' });
    await FinanceStatusHistory.create({ appId: req.params.id, status: 'Offer Accepted', note: `Selected offer ${req.body.offerId}` });
    res.json({ offer });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.post('/applications/:id/documents', requireAuth, async (req, res) => {
  try {
    const app = await FinanceApplication.findOne({ appId: req.params.id });
    if (!app) return res.status(404).json({ error: 'Application not found' });
    if (!(await enforceAppAccess(req, res, app))) return;
    const doc = await FinanceDocument.create({ appId: req.params.id, docType: req.body.docType, refCode: req.body.refCode, status: 'Submitted to Lender' });
    res.status(201).json({ document: doc });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.get('/applications/:id/status', requireAuth, async (req, res) => {
  try {
    const appCheck = await FinanceApplication.findOne({ appId: req.params.id });
    if (!appCheck) return res.status(404).json({ error: 'Application not found' });
    if (!(await enforceAppAccess(req, res, appCheck))) return;
    const [app, history] = await Promise.all([
      FinanceApplication.findOne({ appId: req.params.id }),
      FinanceStatusHistory.find({ appId: req.params.id }).sort({ createdAt: -1 })
    ]);
    if (!app) return res.status(404).json({ error: 'Application not found' });
    res.json({ appId: app.appId, status: app.status, history });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.post('/webhooks/:partnerCode', async (req, res) => {
  try {
    const eventId = req.headers['x-idempotency-key'] || req.headers['x-event-id'] || req.body?.idempotencyKey || `EVT-${Date.now()}`;
    const existing = await FinanceWebhookEvent.findOne({ eventId });
    if (existing) return res.json({ ok: true, duplicate: true });

    const secret = process.env[`FINANCE_${req.params.partnerCode.toUpperCase()}_WEBHOOK_SECRET`] || '';
    const sig = req.headers['x-webhook-signature'] || req.headers['x-signature'] || '';
    const verified = Boolean(secret && sig && crypto.createHmac('sha256', secret).update(JSON.stringify(req.body || {})).digest('hex') === sig);
    if (secret && !verified) return res.status(401).json({ error: 'Invalid or missing X-Webhook-Signature' });

    const evt = await FinanceWebhookEvent.create({ eventId, partnerCode: req.params.partnerCode, eventType: req.body?.eventType || 'STATUS_UPDATE', signatureVerified: verified, payloadSummary: req.body });
    res.status(202).json({ ok: true, event: evt });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// Admin Protected Routes
router.patch('/admin/partners/:code', requireAuth, requireRole('Finance Admin'), async (req, res) => {
  try {
    const partner = await FinancePartner.findOneAndUpdate({ partnerCode: req.params.code }, req.body, { new: true });
    await FinanceAuditLog.create({ actorId: req.user._id, actorRole: req.user.role, action: 'Updated Finance Partner', entityId: req.params.code, details: JSON.stringify(req.body) });
    res.json({ partner });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.get('/commissions', requireAuth, requireRole('Finance Admin'), async (req, res) => {
  try {
    const commissions = await FinanceCommission.find().sort({ createdAt: -1 });
    res.json({ commissions });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
