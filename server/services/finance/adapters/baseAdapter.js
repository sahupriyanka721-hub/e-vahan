class BaseFinanceAdapter {
  constructor(partnerCode, integrationType = 'MANUAL') {
    this.partnerCode = partnerCode;
    this.integrationType = integrationType;
  }
  async checkAvailability() { return { ok: false, status: 'PENDING_CREDENTIALS', partnerCode: this.partnerCode }; }
  async getLoanProducts() { return []; }
  async checkEligibility() { return { ok: false, status: 'PENDING_CREDENTIALS' }; }
  async getOffers() { return []; }
  async createLead(payload) { return { ok: true, mode: this.integrationType, refId: `LEAD-${Date.now()}`, payload }; }
  async uploadDocuments() { return { ok: false, status: 'PENDING_CREDENTIALS' }; }
  async getApplicationStatus(appId) { return { appId, status: 'Under Review' }; }
  async acceptOffer() { return { ok: false, status: 'PENDING_CREDENTIALS' }; }
  async getKFS() { return { ok: false, status: 'PENDING_CREDENTIALS' }; }
  async getDisbursementStatus(appId) { return { appId, status: 'Not Initiated' }; }
  verifyWebhook() { return false; }
}

module.exports = BaseFinanceAdapter;
