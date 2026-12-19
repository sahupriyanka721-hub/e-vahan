class BaseFinanceAdapter {
  constructor(partnerCode, integrationType = 'MANUAL', config = {}) {
    this.partnerCode = partnerCode;
    this.integrationType = integrationType;
    this.config = config;
    this.capabilities = {
      authenticate: false,
      getLoanProducts: false,
      checkEligibility: false,
      getOffers: false,
      createLead: false,
      uploadDocuments: false,
      getKYCStatus: false,
      getApplicationStatus: false,
      acceptOffer: false,
      getKFS: false,
      getAgreementStatus: false,
      getDisbursementStatus: false,
      verifyWebhook: false
    };
  }

  async authenticate() { return { ok: false, status: 'UNSUPPORTED_CAPABILITY', partnerCode: this.partnerCode }; }
  async getLoanProducts() { return []; }
  async checkEligibility() { return { ok: false, status: 'UNSUPPORTED_CAPABILITY', partnerCode: this.partnerCode }; }
  async getOffers() { return []; }
  async createLead(payload) { return { ok: false, status: 'UNSUPPORTED_CAPABILITY', partnerCode: this.partnerCode, payload }; }
  async uploadDocuments() { return { ok: false, status: 'UNSUPPORTED_CAPABILITY', partnerCode: this.partnerCode }; }
  async getKYCStatus(appId) { return { ok: false, appId, status: 'UNSUPPORTED_CAPABILITY', partnerCode: this.partnerCode }; }
  async getApplicationStatus(appId) { return { ok: false, appId, status: 'UNSUPPORTED_CAPABILITY', partnerCode: this.partnerCode }; }
  async acceptOffer() { return { ok: false, status: 'UNSUPPORTED_CAPABILITY', partnerCode: this.partnerCode }; }
  async getKFS() { return { ok: false, status: 'UNSUPPORTED_CAPABILITY', partnerCode: this.partnerCode }; }
  async getAgreementStatus(appId) { return { ok: false, appId, status: 'UNSUPPORTED_CAPABILITY', partnerCode: this.partnerCode }; }
  async getDisbursementStatus(appId) { return { ok: false, appId, status: 'UNSUPPORTED_CAPABILITY', partnerCode: this.partnerCode }; }
  verifyWebhook() { return false; }
}

module.exports = BaseFinanceAdapter;
