const BaseFinanceAdapter = require('./baseAdapter');

class ManualFinanceAdapter extends BaseFinanceAdapter {
  constructor(partnerCode) {
    super(partnerCode, 'MANUAL');
  }
  async checkAvailability() {
    return { ok: true, mode: 'MANUAL', partnerCode: this.partnerCode, message: 'Manual onboarding queue active' };
  }
}

module.exports = ManualFinanceAdapter;
