const BaseFinanceAdapter = require('./baseAdapter');

class DirectApiFinanceAdapter extends BaseFinanceAdapter {
  constructor(partnerCode, config = {}) {
    super(partnerCode, 'DIRECT_API', config);
    this.capabilities = {
      ...this.capabilities,
      authenticate: true,
      getLoanProducts: true,
      checkEligibility: true,
      getOffers: true,
      createLead: true,
      uploadDocuments: true,
      getKYCStatus: true,
      getApplicationStatus: true,
      acceptOffer: true,
      getKFS: true,
      getAgreementStatus: true,
      getDisbursementStatus: true,
      verifyWebhook: true
    };
  }

  _requireCredential() {
    const envKey = this.config.apiCredentialRef || `${String(this.partnerCode || 'PARTNER').toUpperCase()}_API_KEY`;
    const secret = process.env[envKey];
    if (!secret) {
      throw new Error(`Not configured: missing process.env.${envKey} for ${this.partnerCode}`);
    }
    return secret;
  }

  async authenticate() {
    this._requireCredential();
    return { ok: false, status: 'PENDING_LIVE_ENDPOINT', partnerCode: this.partnerCode };
  }

  async createLead(payload) {
    this._requireCredential();
    return { ok: false, status: 'PENDING_LIVE_ENDPOINT', partnerCode: this.partnerCode, payload };
  }
}

module.exports = DirectApiFinanceAdapter;
