/* E-VAHAN EV Finance Marketplace, Partner Showcase, Application Form & Tracking */
(function (global) {
  const PARTNERS_KEY = 'evahan_finance_partners';
  const ENQUIRIES_KEY = 'evahan_finance_enquiries';

  const DEFAULT_PARTNERS = [
    { id: 'prosparity', name: 'ProsParity', categories: 'Electric Scooters, 3-Wheelers, Commercial EVs', products: 'EV Term Loan, Fleet Finance', locations: 'Pan India', isActive: false },
    { id: 'ecofy', name: 'Ecofy', categories: 'Electric 2W, 3W Passenger & Cargo', products: 'Green EV Loan, Lease-to-Own', locations: 'Metro & Tier-1/2 Cities', isActive: false },
    { id: 'manba', name: 'Manba Finance', categories: 'Electric Scooters, Electric Motorcycles', products: '2W EV Loan', locations: 'Maharashtra, Gujarat, Rajasthan, MP', isActive: false },
    { id: 'idfc', name: 'IDFC FIRST Bank', categories: 'Electric Scooters, Cars, Commercial EVs', products: 'EV Auto & Two-Wheeler Loan', locations: 'Pan India', isActive: false },
    { id: 'axis', name: 'Axis Bank', categories: 'Electric Cars, Scooters, LCVs & Buses', products: 'Green Car & Commercial EV Loan', locations: 'Pan India', isActive: false },
    { id: 'tata', name: 'Tata Capital', categories: 'Electric Cars, Commercial EVs, LCVs', products: 'EV Retail & Fleet Finance', locations: 'Pan India', isActive: false }
  ];

  function getPartners() {
    try {
      const saved = JSON.parse(localStorage.getItem(PARTNERS_KEY) || 'null');
      if (Array.isArray(saved) && saved.length) return saved;
    } catch (_) {}
    return DEFAULT_PARTNERS;
  }

  function renderFinancePartners() {
    const el = document.getElementById('financePartnersGrid');
    if (!el) return;
    const active = getPartners().filter(p => p.isActive);
    if (!active.length) {
      el.innerHTML = `<div style="grid-column:1/-1;background:var(--bg);border:1px dashed var(--border);border-radius:14px;padding:24px;text-align:center;color:var(--muted);font-size:.92rem;font-weight:600;">Finance partnerships are being expanded. Submit your enquiry and our team will assist you.</div>`;
      return;
    }
    el.innerHTML = active.map(p => `
      <div class="quick-card" style="display:flex;flex-direction:column;justify-content:space-between;gap:10px;">
        <div>
          <div style="display:flex;align-items:center;gap:10px;margin-bottom:8px;">
            <div style="width:40px;height:40px;border-radius:10px;background:var(--primary);color:#fff;display:flex;align-items:center;justify-content:center;font-weight:800;">${p.name.slice(0,2).toUpperCase()}</div>
            <div><strong style="font-size:.98rem;">${p.name}</strong><div style="font-size:.74rem;color:var(--secondary);font-weight:700;">Participating Finance Partner</div></div>
          </div>
          <div style="font-size:.8rem;color:var(--muted);margin-bottom:4px;"><strong>Categories:</strong> ${p.categories}</div>
          <div style="font-size:.8rem;color:var(--muted);margin-bottom:4px;"><strong>Products:</strong> ${p.products}</div>
          <div style="font-size:.8rem;color:var(--muted);"><strong>Locations:</strong> ${p.locations}</div>
        </div>
        <button type="button" class="btn-primary-sm" onclick="EVahanFinance.scrollToApplication('${p.name}')">Apply Now</button>
      </div>`).join('');
  }

  function scrollToSection(id) {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function scrollToApplication(partnerName = '') {
    scrollToSection('finance-application-section');
    const note = document.getElementById('finPrefPartner');
    if (note && partnerName) note.value = partnerName;
  }

  function prefillFromEmi(price, down, loan, tenure) {
    const pEl = document.getElementById('finVehPrice');
    const dEl = document.getElementById('finDownPay');
    const lEl = document.getElementById('finLoanAmt');
    const tEl = document.getElementById('finTenure');
    if (pEl) pEl.value = price;
    if (dEl) dEl.value = down;
    if (lEl) lEl.value = loan;
    if (tEl) tEl.value = tenure;
    scrollToSection('finance-application-section');
  }

  function updateFinLoanAmt() {
    const p = Math.max(0, Number(document.getElementById('finVehPrice')?.value || 0));
    const d = Math.min(p, Math.max(0, Number(document.getElementById('finDownPay')?.value || 0)));
    const lEl = document.getElementById('finLoanAmt');
    if (lEl) lEl.value = Math.max(0, p - d);
  }

  async function submitFinanceEnquiry(e) {
    e.preventDefault();
    if (!document.getElementById('finConsent')?.checked) {
      alert('Please provide consent to share your enquiry details with finance partners.');
      return;
    }
    const enqId = 'FIN-' + Date.now().toString().slice(-6);
    const payload = {
      enquiryId: enqId,
      vehicleCategory: document.getElementById('finVehCat').value,
      vehicleBrand: document.getElementById('finVehBrand').value.trim(),
      vehicleModel: document.getElementById('finVehModel').value.trim(),
      vehiclePrice: Number(document.getElementById('finVehPrice').value || 0),
      sellerDealer: document.getElementById('finDealer').value.trim(),
      fullName: document.getElementById('finName').value.trim(),
      mobile: document.getElementById('finMobile').value.trim(),
      email: document.getElementById('finEmail').value.trim(),
      pinCode: document.getElementById('finPin').value.trim(),
      state: document.getElementById('finState').value.trim(),
      city: document.getElementById('finCity').value.trim(),
      downPayment: Number(document.getElementById('finDownPay').value || 0),
      loanAmount: Number(document.getElementById('finLoanAmt').value || 0),
      tenureMonths: Number(document.getElementById('finTenure').value || 36),
      employmentType: document.getElementById('finEmpType').value,
      status: 'Submitted',
      createdAt: new Date().toISOString().slice(0, 10)
    };

    try {
      const list = JSON.parse(localStorage.getItem(ENQUIRIES_KEY) || '[]');
      list.unshift(payload);
      localStorage.setItem(ENQUIRIES_KEY, JSON.stringify(list));
    } catch (_) {}

    if (global.EVahanAPI?.token) {
      await global.EVahanAPI.request('/customer/requests', {
        method: 'POST',
        body: JSON.stringify({
          type: 'EV Finance Enquiry',
          brand: payload.vehicleBrand,
          model: payload.vehicleModel,
          city: payload.city,
          pin: payload.pinCode,
          details: `${enqId} | Loan ₹${payload.loanAmount} for ${payload.tenureMonths}M | ${payload.employmentType}`
        })
      }).catch(() => {});
    }

    const resBox = document.getElementById('finSubmitResult');
    if (resBox) {
      resBox.style.display = 'block';
      resBox.innerHTML = `<strong>Enquiry Submitted!</strong> Reference Number: <span class="badge b-green">${enqId}</span> — <button type="button" class="btn-outline-sm" style="margin-left:8px;padding:4px 10px;" onclick="document.getElementById('finTrackInput').value='${enqId}';EVahanFinance.trackFinanceEnquiry();EVahanFinance.scrollToSection('finance-tracking-section');">Track Application</button>`;
    }
    e.target.reset();
  }

  function trackFinanceEnquiry() {
    const id = (document.getElementById('finTrackInput')?.value || '').trim().toUpperCase();
    const out = document.getElementById('finTrackResult');
    if (!out) return;
    if (!id) { out.innerHTML = '<div style="color:var(--muted);font-size:.84rem;">Please enter an Enquiry ID (e.g. FIN-123456).</div>'; return; }
    let found = null;
    try {
      const list = JSON.parse(localStorage.getItem(ENQUIRIES_KEY) || '[]');
      found = list.find(x => x.enquiryId === id);
    } catch (_) {}
    if (!found) {
      out.innerHTML = `<div style="padding:12px;background:#fef2f2;border:1px solid #fecaca;border-radius:10px;color:#991b1b;font-size:.84rem;">No finance enquiry found for <strong>${id}</strong>.</div>`;
      return;
    }
    out.innerHTML = `<div style="background:var(--bg);border:1px solid var(--border);border-radius:12px;padding:16px;">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
        <strong>${found.enquiryId} — ${found.vehicleBrand} ${found.vehicleModel}</strong>
        <span style="background:#dcfce7;color:#14532d;padding:4px 10px;border-radius:999px;font-size:.76rem;font-weight:700;">${found.status}</span>
      </div>
      <div style="font-size:.82rem;color:var(--muted);">Applicant: <strong>${found.fullName}</strong> (${found.city}, ${found.pinCode}) • Loan: <strong>₹${Number(found.loanAmount||0).toLocaleString('en-IN')}</strong> for <strong>${found.tenureMonths} Months</strong> • Submitted: ${found.createdAt}</div>
    </div>`;
  }

  document.addEventListener('DOMContentLoaded', renderFinancePartners);

  global.EVahanFinance = {
    getPartners,
    renderFinancePartners,
    scrollToSection,
    scrollToApplication,
    prefillFromEmi,
    updateFinLoanAmt,
    submitFinanceEnquiry,
    trackFinanceEnquiry
  };
})(window);
