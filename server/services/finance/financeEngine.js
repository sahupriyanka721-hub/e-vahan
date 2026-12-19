const ManualFinanceAdapter = require('./adapters/manualAdapter');
const DirectApiFinanceAdapter = require('./adapters/directApiAdapter');
const SecureRedirectFinanceAdapter = require('./adapters/secureRedirectAdapter');
const { FinancePartner } = require('../../models/FinanceModule');

class FinanceEngine {
  calculateEmi({ vehiclePrice = 0, downPayment = 0, annualRate = 9.5, tenureMonths = 36, interestMode = 'reducing' }) {
    const price = Math.max(0, Number(vehiclePrice) || 0);
    const down = Math.min(price, Math.max(0, Number(downPayment) || 0));
    const principal = Math.max(0, price - down);
    const months = Math.max(1, Math.round(Number(tenureMonths) || 12));
    const rate = Math.max(0, Number(annualRate) || 0);
    const r = rate / 12 / 100;

    let emi = 0;
    if (principal > 0) {
      if (interestMode === 'flat') {
        emi = (principal + principal * (rate / 100) * (months / 12)) / months;
      } else if (r === 0) {
        emi = principal / months;
      } else {
        const f = Math.pow(1 + r, months);
        emi = (principal * r * f) / (f - 1);
      }
    }
    const totalRepayment = Math.round(emi * months);
    const totalInterest = Math.max(0, totalRepayment - principal);
    return { vehiclePrice: price, downPayment: down, principal, annualRate: rate, tenureMonths: months, interestMode, emi: Math.round(emi), totalInterest, totalRepayment };
  }

  getAdapter(partnerCode, integrationType = 'MANUAL', config = {}) {
    const type = String(integrationType || 'MANUAL').toUpperCase();
    if (type === 'DIRECT_API') return new DirectApiFinanceAdapter(partnerCode, config);
    if (type === 'SECURE_REDIRECT') return new SecureRedirectFinanceAdapter(partnerCode, config);
    return new ManualFinanceAdapter(partnerCode, config);
  }

  async ensureProspectivePartners() {
    const defaults = [
      { partnerCode: 'PROSPARITY', name: 'ProsParity', partnerType: 'EV Finance', integrationType: 'MANUAL', categories: ['Electric Scooter', 'Electric Passenger Auto'], locations: 'Bhopal Pilot & Pan India', rateRange: '9.5% - 14.5%', isActive: false },
      { partnerCode: 'ECOFY', name: 'Ecofy', partnerType: 'NBFC', integrationType: 'MANUAL', categories: ['Electric Scooter', 'Electric Cargo Auto'], locations: 'Bhopal Pilot & Metro', rateRange: '10.0% - 15.0%', isActive: false },
      { partnerCode: 'MANBA', name: 'Manba Finance', partnerType: 'NBFC', integrationType: 'MANUAL', categories: ['Electric Scooter'], locations: 'MP, Maharashtra, Gujarat', rateRange: '10.5% - 16.0%', isActive: false }
    ];
    for (const d of defaults) {
      await FinancePartner.updateOne({ partnerCode: d.partnerCode }, { $setOnInsert: d }, { upsert: true });
    }
  }
}

module.exports = new FinanceEngine();
