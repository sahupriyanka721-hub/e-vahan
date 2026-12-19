const crypto = require('crypto');
const BaseFinanceAdapter = require('./baseAdapter');

class SecureRedirectFinanceAdapter extends BaseFinanceAdapter {
  constructor(partnerCode, config = {}) {
    super(partnerCode, 'SECURE_REDIRECT', config);
    this.capabilities = {
      ...this.capabilities,
      createLead: true,
      getApplicationStatus: true,
      verifyWebhook: true
    };
  }

  buildRedirectUrl(applicationId, returnUrl = '') {
    const baseUrl = this.config.apiBaseUrl;
    if (!baseUrl) {
      throw new Error(`Not configured: missing apiBaseUrl for ${this.partnerCode}`);
    }
    const envKey = this.config.webhookSecretRef || `${String(this.partnerCode || 'PARTNER').toUpperCase()}_REDIRECT_SECRET`;
    const secret = process.env[envKey];
    if (!secret) {
      throw new Error(`Not configured: missing process.env.${envKey} for ${this.partnerCode}`);
    }
    const ts = Date.now();
    const payload = `${this.partnerCode}:${applicationId}:${ts}`;
    const sig = crypto.createHmac('sha256', secret).update(payload).digest('hex');
    const url = new URL(baseUrl);
    url.searchParams.set('partner', this.partnerCode);
    url.searchParams.set('appId', applicationId);
    url.searchParams.set('ts', String(ts));
    url.searchParams.set('sig', sig);
    if (returnUrl) url.searchParams.set('returnUrl', returnUrl);
    return url.toString();
  }
}

module.exports = SecureRedirectFinanceAdapter;
