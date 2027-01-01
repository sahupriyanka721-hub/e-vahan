/* E-VAHAN EV Finance Marketplace, Partner Showcase, Application Form & Tracking */
(function (global) {
  const PARTNERS_KEY = 'evahan_finance_partners';
  const ENQUIRIES_KEY = 'evahan_finance_enquiries';
  const ALL_VEHICLE_CATEGORIES = [
    'Electric Scooter',
    'Electric Motorcycle',
    'Electric Rickshaw',
    'Electric Auto',
    'Electric Cargo Loader',
    'Electric Car',
    'Electric Commercial Vehicles',
    'Electric LCV',
    'Electric Bus'
  ];

  function partnerSupportsCategory(partner, category) {
    if (!category) return true;
    const target = String(category).trim().toLowerCase().replace(/s$/, '');
    const list = Array.isArray(partner.supportedVehicleCategories) && partner.supportedVehicleCategories.length
      ? partner.supportedVehicleCategories
      : String(partner.categories || '').split(',').map(s => s.trim()).filter(Boolean);
    return list.some(c => {
      const norm = String(c).trim().toLowerCase().replace(/s$/, '');
      return norm === target || norm.includes(target) || target.includes(norm);
    });
  }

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

  function prefillFromEmi(price, down, loan, tenure, rate) {
    const pEl = document.getElementById('finVehPrice');
    const dEl = document.getElementById('finDownPay');
    const lEl = document.getElementById('finLoanAmt');
    const tEl = document.getElementById('finTenure');
    if (pEl) pEl.value = price;
    if (dEl) dEl.value = down;
    if (lEl) lEl.value = loan;
    if (tEl) tEl.value = tenure;
    window._evFinSelectedVeh = { ...(window._evFinSelectedVeh || {}), price, downPayment: down, loanAmount: loan, tenureMonths: tenure, interestRate: rate || 10.5 };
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

  function close8StepWizard() {
    document.getElementById('evFinWizardModal')?.remove();
    document.body.style.overflow = '';
  }

  function getWizCatalog() {
    let list = [];
    try { list = JSON.parse(localStorage.getItem('evahan_vehicles') || '[]'); } catch (_) {}
    if (!Array.isArray(list) || !list.length) {
      list = [
        { category: 'Electric Scooter', brand: 'Ather', name: '450X', exShowroom: 145000 },
        { category: 'Electric Scooter', brand: 'Ola Electric', name: 'S1 Pro', exShowroom: 135000 },
        { category: 'Electric Scooter', brand: 'TVS', name: 'iQube', exShowroom: 125000 },
        { category: 'Electric Scooter', brand: 'Bajaj', name: 'Chetak', exShowroom: 130000 },
        { category: 'Electric Auto', brand: 'Mahindra', name: 'Treo Passenger', exShowroom: 295000 },
        { category: 'Electric Cargo Loader', brand: 'Mahindra', name: 'Treo Zor Cargo', exShowroom: 315000 },
        { category: 'Electric Cargo Loader', brand: 'Piaggio', name: 'Ape E-Xtra FX', exShowroom: 345000 }
      ];
    }
    return list;
  }

  function updateWizBrandOptions(preBrand = '', preModel = '') {
    const cat = document.getElementById('fwCat')?.value || '';
    const brandSel = document.getElementById('fwBrand');
    if (!brandSel) return;
    const catNorm = cat.toLowerCase().replace(/s$/, '');
    const items = getWizCatalog().filter(v => !catNorm || String(v.category || '').toLowerCase().includes(catNorm));
    const brands = Array.from(new Set(items.map(v => v.brand).filter(Boolean)));
    brandSel.innerHTML = '<option value="">Select Brand</option>' + brands.map(b => `<option value="${b}" ${preBrand && b.toLowerCase()===preBrand.toLowerCase()?'selected':''}>${b}</option>`).join('') + '<option value="Other">Other</option>';
    updateWizModelOptions(preModel);
  }

  function updateWizModelOptions(preModel = '') {
    const cat = document.getElementById('fwCat')?.value || '';
    const brand = document.getElementById('fwBrand')?.value || '';
    const modSel = document.getElementById('fwModel');
    if (!modSel) return;
    const catNorm = cat.toLowerCase().replace(/s$/, '');
    const items = getWizCatalog().filter(v => (!catNorm || String(v.category || '').toLowerCase().includes(catNorm)) && (!brand || String(v.brand || '').toLowerCase() === brand.toLowerCase()));
    modSel.innerHTML = '<option value="">Select Model</option>' + items.map(m => `<option value="${m.name}" data-price="${m.exShowroom || m.price || 150000}" ${preModel && m.name.toLowerCase().includes(preModel.toLowerCase())?'selected':''}>${m.name}</option>`).join('') + '<option value="Other">Other</option>';
  }

  function onWizModelChange() {
    const modSel = document.getElementById('fwModel');
    const opt = modSel?.options[modSel.selectedIndex];
    const p = Number(opt?.dataset?.price || 0);
    const priceEl = document.getElementById('fwPrice');
    if (p > 0 && priceEl) priceEl.value = p;
  }

  function open8StepWizard(veh = {}) {
    if (!veh || !veh.price) veh = window._evFinSelectedVeh || veh || {};
    close8StepWizard();
    document.body.style.overflow = 'hidden';
    const activePartners = getPartners().filter(p => p.isActive);
    const liveEmiPrice = Number(document.getElementById('emiAdvPrice')?.value || 0);
    const liveEmiDown = Number(document.getElementById('emiAdvDown')?.value || 0);
    const liveEmiRate = Number(document.getElementById('emiAdvRate')?.value || 0);
    const liveEmiTenure = Number(document.getElementById('emiAdvTenure')?.value || 0);
    const price = liveEmiPrice > 0 ? liveEmiPrice : Number(veh.price || 150000);
    const down = liveEmiDown > 0 ? liveEmiDown : (veh.downPayment !== undefined ? Number(veh.downPayment) : Math.round(price * 0.2));
    const loan = Math.max(0, price - down);
    const initTenure = liveEmiTenure > 0 ? liveEmiTenure : Number(veh.tenureMonths || veh.tenure || 36);
    const initRate = liveEmiRate > 0 ? liveEmiRate : Number(veh.interestRate || veh.rate || 10.5);
    const stepLabels = ['Vehicle Details','Personal Details','Family Details','Income & Employment','Finance Requirements','Finance Partner Selection','KYC & Documents','Customer Consent','Review & Submit'];
    const modal = document.createElement('div');
    modal.id = 'evFinWizardModal';
    modal.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;overflow-y:auto;background:#F8FAFC;z-index:9999;';
    modal.innerHTML = `
      <div style="position:sticky;top:0;z-index:20;background:#FFFFFF;border-bottom:1px solid #E2E8F0;padding:12px 5%;display:flex;justify-content:space-between;align-items:center;gap:12px;">
        <div style="display:flex;align-items:center;gap:12px;">
          <button type="button" class="btn-outline-sm" onclick="EVahanFinance.close8StepWizard()">&larr; Back to Vehicle</button>
          <strong style="color:#064E3B;font-size:1.05rem;">E-VAHAN Finance</strong>
        </div>
        <button type="button" class="btn-outline-sm" onclick="EVahanFinance.close8StepWizard()">Save &amp; Exit</button>
      </div>

      <div style="max-width:960px;margin:28px auto;padding:28px 32px;background:#FFFFFF;border-radius:16px;border:1px solid #E2E8F0;box-shadow:0 6px 24px rgba(15,23,42,.05);">
        <div style="margin-bottom:18px;">
          <h2 style="margin:0 0 4px;color:#0F172A;font-size:1.35rem;">EV Finance Application</h2>
          <div id="fwStepLbl" style="font-size:.82rem;color:var(--muted);font-weight:600;">Step 1 of 9: Vehicle Details</div>
        </div>

        <div id="fwStepper" style="display:flex;gap:10px;overflow-x:auto;-webkit-overflow-scrolling:touch;padding-bottom:6px;margin-bottom:18px;">
          ${stepLabels.map((lbl, i) => `<div class="fw-dot-wrap" data-step="${i+1}" style="flex:1;min-width:74px;text-align:center;">
            <div class="fw-dot" style="width:28px;height:28px;border-radius:50%;margin:0 auto 4px;display:flex;align-items:center;justify-content:center;font-size:.76rem;font-weight:800;background:${i===0?'#10B981':'#E2E8F0'};color:${i===0?'#fff':'#475569'};">${i+1}</div>
            <div style="font-size:.66rem;color:#475569;font-weight:600;line-height:1.15;">${lbl}</div>
          </div>`).join('')}
        </div>

        <div style="background:#F1F5F9;border-radius:12px;padding:12px 16px;margin-bottom:20px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;font-size:.82rem;">
          <div><strong>${veh.brand||'EV'} ${veh.model||'Electric Vehicle'}</strong> <span style="color:var(--muted);">(${veh.category||'EV'})</span></div>
          <div id="fwSummaryBar">Ex-Showroom: <strong>₹${price.toLocaleString('en-IN')}</strong> • Down: <strong>₹${down.toLocaleString('en-IN')}</strong> • Loan: <strong style="color:#064E3B;">₹${loan.toLocaleString('en-IN')}</strong></div>
        </div>

        <div class="fw-step" data-step="1">
          <div class="form-row cols-2">
            <div class="form-group"><label class="form-label">Category</label><select id="fwCat" class="form-select" onchange="EVahanFinance.updateWizBrandOptions()">${ALL_VEHICLE_CATEGORIES.map(c => `<option value="${c}" ${String(veh.category||'Electric Scooter').toLowerCase().includes(c.toLowerCase().replace(/s$/,''))?'selected':''}>${c}</option>`).join('')}</select></div>
            <div class="form-group"><label class="form-label">Brand</label><select id="fwBrand" class="form-select" onchange="EVahanFinance.updateWizModelOptions()"><option value="">Select Brand</option></select></div>
            <div class="form-group"><label class="form-label">Model</label><select id="fwModel" class="form-select" onchange="EVahanFinance.onWizModelChange()"><option value="">Select Model</option></select></div>
            <div class="form-group"><label class="form-label">Vehicle Price (₹)</label><input id="fwPrice" type="number" class="form-input" value="${price}"/></div>
          </div>
        </div>
        <div class="fw-step" data-step="2" style="display:none;">
          <div class="form-row cols-2">
            <div class="form-group"><label class="form-label">Full Name *</label><input id="fwName" class="form-input" required/></div>
            <div class="form-group"><label class="form-label">Date of Birth</label><input id="fwDob" type="date" class="form-input"/></div>
            <div class="form-group"><label class="form-label">Mobile Number *</label><input id="fwMob" class="form-input" required/></div>
            <div class="form-group"><label class="form-label">Email *</label><input id="fwEmail" type="email" class="form-input" required/></div>
            <div class="form-group" style="grid-column:1/-1;"><label class="form-label">Full Address *</label><textarea id="fwAddress" rows="2" class="form-input" placeholder="House/Flat No., Street, Area, Landmark" required></textarea></div>
            <div class="form-group"><label class="form-label">City *</label><input id="fwCity" class="form-input" oninput="EVahanFinance.onCityInput(this.value)" required/></div>
            <div class="form-group"><label class="form-label">PIN Code *</label><input id="fwPin" maxlength="6" list="fwPinList" class="form-input" required/><datalist id="fwPinList"></datalist><small id="fwPinHint" style="font-size:.7rem;color:#6B7280;"></small></div>
          </div>
        </div>
        <div class="fw-step" data-step="3" style="display:none;">
          <div class="form-row cols-2">
            <div class="form-group"><label class="form-label">Marital Status</label><select id="fwMarital" class="form-select" onchange="document.getElementById('fwSpouseWrap').style.display=this.value==='Married'?'block':'none'"><option>Single</option><option>Married</option><option>Widowed</option><option>Divorced</option></select></div>
            <div class="form-group"><label class="form-label">Father's Name *</label><input id="fwFather" class="form-input" required/></div>
            <div class="form-group"><label class="form-label">Mother's Name *</label><input id="fwMother" class="form-input" required/></div>
            <div id="fwSpouseWrap" class="form-group" style="display:none;"><label class="form-label">Spouse Name</label><input id="fwSpouse" class="form-input"/></div>
          </div>
        </div>
        <div class="fw-step" data-step="4" style="display:none;">
          <div class="form-row cols-2">
            <div class="form-group"><label class="form-label">Employment Type</label><select id="fwEmp" class="form-select"><option>Salaried</option><option>Self-Employed</option><option>Business Owner</option></select></div>
            <div class="form-group"><label class="form-label">Monthly Income (₹)</label><input id="fwInc" type="number" class="form-input" value="45000"/></div>
            <div class="form-group"><label class="form-label">Existing Monthly EMIs (₹)</label><input id="fwExEmi" type="number" class="form-input" value="0"/></div>
            <div class="form-group"><label class="form-label">Work/Business Duration (Yrs)</label><input id="fwDur" type="number" class="form-input" value="3"/></div>
          </div>
        </div>
        <div class="fw-step" data-step="5" style="display:none;">
          <div class="form-row cols-2">
            <div class="form-group">
              <label class="form-label">Loan Basis</label>
              <select id="fwLoanBasis" class="form-select" onchange="EVahanFinance.updateStep5Calc()">
                <option value="ex_showroom" selected>Ex-Showroom Price</option>
                <option value="on_road">On-Road Price (incl. RTO &amp; Insurance)</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">Down Payment (₹) *</label>
              <input id="fwDown" type="number" min="0" class="form-input" value="${down}" oninput="EVahanFinance.updateStep5Calc()"/>
            </div>
            <div class="form-group">
              <label class="form-label">Required Loan Amount (₹)</label>
              <input id="fwReqLoan" type="text" class="form-input" readonly style="background:#f8fafc;font-weight:700;color:#064E3B;" value="₹${Math.max(0, price - down).toLocaleString('en-IN')}"/>
            </div>
            <div class="form-group">
              <label class="form-label">Preferred Tenure (Months)</label>
              <select id="fwTen" class="form-select" onchange="EVahanFinance.updateStep5Calc()">
                <option value="12">12 Months</option>
                <option value="24">24 Months</option>
                <option value="36" selected>36 Months</option>
                <option value="48">48 Months</option>
                <option value="60">60 Months</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">Estimated Interest Rate (% p.a. indicative)</label>
              <input id="fwRate" type="number" step="0.1" min="0" max="36" class="form-input" value="10.5" oninput="EVahanFinance.updateStep5Calc()"/>
            </div>
            <div class="form-group">
              <label class="form-label">Existing Running Loans / Monthly EMI (₹)</label>
              <input id="fwExistingLoanEmi" type="number" min="0" class="form-input" value="0" placeholder="0 if no active loan"/>
            </div>
            <div class="form-group">
              <label class="form-label">Co-Applicant</label>
              <select id="fwCo" class="form-select" onchange="EVahanFinance.toggleCoApplicant(this.value)">
                <option value="No" selected>No</option>
                <option value="Yes">Yes</option>
              </select>
            </div>
          </div>
          <div id="fwCoWrap" style="display:none;margin-top:10px;padding:12px;background:#f8fafc;border:1px solid var(--border);border-radius:10px;">
            <div style="font-size:.82rem;font-weight:700;color:#064E3B;margin-bottom:8px;">Co-Applicant Details</div>
            <div class="form-row cols-2">
              <div class="form-group"><label class="form-label">Co-Applicant Full Name *</label><input id="fwCoName" class="form-input"/></div>
              <div class="form-group"><label class="form-label">Relationship *</label><select id="fwCoRel" class="form-select"><option>Spouse</option><option>Parent</option><option>Sibling</option><option>Other</option></select></div>
              <div class="form-group"><label class="form-label">Co-Applicant Mobile Number *</label><input id="fwCoMob" maxlength="10" class="form-input" placeholder="10-digit mobile"/></div>
              <div class="form-group"><label class="form-label">Co-Applicant Monthly Income (₹) *</label><input id="fwCoInc" type="number" min="0" class="form-input" placeholder="e.g. 30000"/></div>
            </div>
          </div>
          <div style="margin-top:12px;background:#ECFDF5;border:1px solid #10B981;border-radius:12px;padding:12px 16px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
            <div>
              <div style="font-size:.74rem;color:#065F46;font-weight:600;">Approx. Monthly EMI</div>
              <div id="fwEmiPreview" style="font-size:1.2rem;font-weight:800;color:#064E3B;">₹0 / mo</div>
            </div>
            <div style="text-align:right;">
              <div style="font-size:.74rem;color:#065F46;font-weight:600;">Total Payable Amount</div>
              <div id="fwTotalPayPreview" style="font-size:1rem;font-weight:700;color:#064E3B;">₹0</div>
            </div>
          </div>
        </div>
        <div class="fw-step" data-step="6" style="display:none;">
          <div style="margin-bottom:10px;font-size:.86rem;font-weight:700;">Select Active Finance Partner(s)</div>
          <div id="fwPartnersGrid" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:10px;margin-bottom:14px;"></div>
        </div>
        <div class="fw-step" data-step="8" style="display:none;">
          <div style="margin-bottom:10px;font-size:.86rem;font-weight:700;">Explicit Customer Consent (Per Selected Lender)</div>
          <div id="fwConsentList" style="display:flex;flex-direction:column;gap:10px;background:#FFFBEB;border:1px solid #FDE68A;border-radius:12px;padding:14px;"></div>
        </div>
        <div class="fw-step" data-step="7" style="display:none;">
          <div style="font-size:.84rem;font-weight:700;margin-bottom:6px;">KYC &amp; Documents (Lender-Controlled Status &amp; Reference Only)</div>
          <div style="font-size:.76rem;color:var(--muted);margin-bottom:12px;">E-VAHAN never collects Aadhaar OTPs, passwords, or PINs. KYC verification is conducted directly by the regulated lender.</div>
          <div class="form-row cols-2" style="margin-bottom:10px;">
            <div class="form-group"><label class="form-label">PAN Number</label><input id="fwPanNo" maxlength="10" class="form-input" placeholder="ABCDE1234F" style="text-transform:uppercase;" oninput="this.value=this.value.toUpperCase().replace(/[^A-Z0-9]/g,'')"/></div>
            <div class="form-group"><label class="form-label">Upload PAN Card (JPG/PNG/PDF, max 5MB)</label><input id="fwPanFile" type="file" accept=".jpg,.jpeg,.png,.pdf" class="form-input" onchange="EVahanFinance.handleKycFile(this,'fwPanFileInfo')"/><small id="fwPanFileInfo" style="font-size:.72rem;color:#064E3B;"></small></div>
            <div class="form-group"><label class="form-label">Aadhaar Number</label><input id="fwAadhaarNo" maxlength="14" class="form-input" placeholder="XXXX XXXX XXXX" oninput="const d=this.value.replace(/\D/g,'').slice(0,12);this.value=d.replace(/(\d{4})(?=\d)/g,'$1 ')"/></div>
            <div class="form-group"><label class="form-label">Upload Aadhaar Card (JPG/PNG/PDF, max 5MB)</label><input id="fwAadhaarFile" type="file" accept=".jpg,.jpeg,.png,.pdf" class="form-input" onchange="EVahanFinance.handleKycFile(this,'fwAadhaarFileInfo')"/><small id="fwAadhaarFileInfo" style="font-size:.72rem;color:#064E3B;"></small></div>
          </div>
          <label style="display:block;font-size:.82rem;"><input type="checkbox" checked/> Income / Bank Statement Ready</label>
        </div>
        <div class="fw-step" data-step="9" style="display:none;">
          <div id="fwReviewBox" style="background:var(--bg);border:1px solid var(--border);border-radius:12px;padding:14px;font-size:.84rem;">Ready to review and submit your EV Finance Application.</div>
          <div id="fwConfirmBox" style="display:none;background:#ECFDF5;border:1px solid #10B981;border-radius:12px;padding:18px;text-align:center;"></div>
        </div>

        <div id="fwNavBtns" style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-top:22px;padding-top:16px;border-top:1px solid #E2E8F0;">
          <button type="button" id="fwBackBtn" class="btn-outline-sm" style="display:none;min-height:44px;flex:1;min-width:120px;justify-content:center;" onclick="EVahanFinance.wizStep(-1)">&larr; Back</button>
          <button type="button" id="fwNextBtn" class="btn-primary-sm" style="background:#10B981;min-height:44px;flex:1;min-width:140px;justify-content:center;" onclick="EVahanFinance.wizStep(1)">Save &amp; Continue</button>
        </div>
      </div>`;
    document.body.appendChild(modal);
    modal._step = 1;
    const tenEl = document.getElementById('fwTen');
    if (tenEl && [12,24,36,48,60].includes(initTenure)) tenEl.value = String(initTenure);
    const rateEl = document.getElementById('fwRate');
    if (rateEl) rateEl.value = String(initRate);
    updateStep5Calc();
    updateWizBrandOptions(veh.brand || '', veh.model || '');
  }

  function wizStep(delta) {
    const modal = document.getElementById('evFinWizardModal');
    if (!modal) return;
    const titles = ['','Vehicle Details','Personal Details','Family Details','Income & Employment','Finance Requirements','Finance Partner Selection','KYC & Documents','Customer Consent','Application Review & Submission'];
    let cur = modal._step || 1;
    if (cur === 9 && delta > 0) {
      const appId = 'EVF-2026-' + String(Math.floor(100000 + Math.random() * 899999));
      const price = Number(document.getElementById('fwPrice').value || 0);
      const down = Number(document.getElementById('fwDown').value || 0);
      const loan = Math.max(0, price - down);
      const name = document.getElementById('fwName').value.trim() || 'Customer';
      const brand = document.getElementById('fwBrand').value.trim();
      const model = document.getElementById('fwModel').value.trim();
      const city = document.getElementById('fwCity').value.trim() || 'India';
      const familyDetails = {
        maritalStatus: document.getElementById('fwMarital')?.value || 'Single',
        fatherName: document.getElementById('fwFather')?.value.trim() || '',
        motherName: document.getElementById('fwMother')?.value.trim() || '',
        spouseName: document.getElementById('fwSpouse')?.value.trim() || ''
      };
      const address = document.getElementById('fwAddress')?.value.trim() || '';
      const loanBasis = document.getElementById('fwLoanBasis')?.value || 'ex_showroom';
      const basePrice = loanBasis === 'on_road' ? Math.round(price * 1.12) : price;
      const requiredLoanAmount = Math.max(0, basePrice - down);
      const interestRate = Number(document.getElementById('fwRate')?.value || 10.5);
      const tenureMonths = Number(document.getElementById('fwTen')?.value || 36);
      const r = interestRate / 12 / 100;
      const estimatedEmi = requiredLoanAmount <= 0 ? 0 : (r === 0 ? Math.round(requiredLoanAmount / tenureMonths) : Math.round(requiredLoanAmount * r * Math.pow(1 + r, tenureMonths) / (Math.pow(1 + r, tenureMonths) - 1)));
      const existingEmi = Number(document.getElementById('fwExistingLoanEmi')?.value || 0);
      const coApp = document.getElementById('fwCo')?.value === 'Yes';
      const coApplicantDetails = coApp ? {
        fullName: document.getElementById('fwCoName')?.value.trim() || '',
        relationship: document.getElementById('fwCoRel')?.value || 'Spouse',
        mobile: document.getElementById('fwCoMob')?.value.trim() || '',
        monthlyIncome: Number(document.getElementById('fwCoInc')?.value || 0)
      } : null;
      const enq = { enquiryId: appId, fullName: name, mobile: document.getElementById('fwMob').value.trim(), email: document.getElementById('fwEmail').value.trim(), address, city, pinCode: document.getElementById('fwPin').value.trim(), vehicleCategory: document.getElementById('fwCat').value, vehicleBrand: brand, vehicleModel: model, vehiclePrice: price, loanBasis, downPayment: down, loanAmount: requiredLoanAmount, requiredLoanAmount, interestRate, estimatedEmi, existingEmi, tenureMonths, employmentType: document.getElementById('fwEmp').value, familyDetails, coApplicantDetails, status: 'Submitted', createdAt: new Date().toISOString().slice(0,10) };
      try { const eList = JSON.parse(localStorage.getItem(ENQUIRIES_KEY)||'[]'); eList.unshift(enq); localStorage.setItem(ENQUIRIES_KEY, JSON.stringify(eList)); } catch(_){}
      try { const aList = JSON.parse(localStorage.getItem('evahan_finance_applications')||'[]'); aList.unshift({ appId, enquiryId: appId, customerName: name, mobile: enq.mobile, email: enq.email, address, city, pinCode: enq.pinCode, vehicleBrand: brand, vehicleModel: model, loanAmount: loan, tenureMonths: enq.tenureMonths, familyDetails, status: 'Submitted', history: [{ status: 'Submitted', at: new Date().toLocaleString('en-IN'), note: 'Submitted via 9-step Wizard' }] }); localStorage.setItem('evahan_finance_applications', JSON.stringify(aList)); } catch(_){}
      const revBox = document.getElementById('fwReviewBox'); if (revBox) revBox.style.display = 'none';
      const confBox = document.getElementById('fwConfirmBox');
      if (confBox) {
        confBox.style.display = 'block';
        confBox.innerHTML = `<h3 style="color:#064E3B;margin:0 0 6px;">✅ Application Submitted!</h3><div style="font-size:.9rem;">Tracking ID: <strong>${appId}</strong></div><div style="font-size:.82rem;color:var(--muted);margin:6px 0 12px;">${brand} ${model} • Loan: ₹${loan.toLocaleString('en-IN')}</div><button type="button" class="btn-primary-sm" onclick="document.getElementById('evFinWizardModal')?.remove();document.getElementById('finTrackInput').value='${appId}';EVahanFinance.trackFinanceEnquiry();EVahanFinance.scrollToSection('finance-tracking-section');">Track Application Status</button>`;
      }
      document.getElementById('fwNavBtns').style.display = 'none';
      return;
    }
    cur = Math.max(1, Math.min(9, cur + delta));
    modal._step = cur;
    if (cur === 6) {
      const selCat = document.getElementById('fwCat')?.value || 'Electric Scooter';
      const grid = document.getElementById('fwPartnersGrid');
      if (grid) {
        const matching = getPartners().filter(p => p.isActive && partnerSupportsCategory(p, selCat));
        grid.innerHTML = matching.length
          ? matching.map(p => `<label style="display:flex;align-items:flex-start;gap:10px;padding:12px;border:1.5px solid #10B981;background:#ECFDF5;border-radius:12px;cursor:pointer;font-size:.82rem;"><input type="checkbox" class="fw-part" value="${p.name}" checked style="margin-top:3px;"/><div><strong>${p.name}</strong><div style="font-size:.74rem;color:var(--muted);">${Array.isArray(p.supportedVehicleCategories) && p.supportedVehicleCategories.length ? p.supportedVehicleCategories.join(', ') : (p.categories || '')}</div></div></label>`).join('')
          : `<div style="grid-column:1/-1;font-size:.84rem;color:var(--muted);padding:14px;background:var(--bg);border-radius:10px;text-align:center;">No active finance partners currently support <strong>${selCat}</strong>. Submit your enquiry and our team will assist you.</div>`;
      }
    }
    modal.querySelectorAll('.fw-step').forEach(el => { el.style.display = Number(el.dataset.step) === cur ? 'block' : 'none'; });
    document.getElementById('fwStepLbl').textContent = `Step ${cur} of 9: ${titles[cur]}`;
    modal.querySelectorAll('.fw-dot-wrap').forEach(w => {
      const s = Number(w.dataset.step);
      const dot = w.querySelector('.fw-dot');
      if (dot) { dot.style.background = s <= cur ? '#10B981' : '#E2E8F0'; dot.style.color = s <= cur ? '#fff' : '#475569'; }
    });
    if (cur === 8) {
      const cBox = document.getElementById('fwConsentList');
      if (cBox) {
        const selected = Array.from(document.querySelectorAll('.fw-part:checked')).map(cb => cb.value);
        const ts = new Date().toLocaleString('en-IN');
        cBox.innerHTML = selected.length
          ? selected.map(name => `<label style="display:flex;align-items:flex-start;gap:8px;font-size:.82rem;cursor:pointer;"><input type="checkbox" class="fw-cons-item" value="${name}" checked style="margin-top:3px;"/><span><strong>${name}:</strong> I explicitly authorize E-VAHAN to share my loan application details with <strong>${name}</strong> for EV loan processing. <span style="color:#64748B;font-size:.72rem;">(Timestamp: ${ts})</span></span></label>`).join('')
          : `<label style="display:flex;align-items:flex-start;gap:8px;font-size:.82rem;cursor:pointer;"><input id="fwCons" type="checkbox" checked style="margin-top:3px;"/><span><strong>General Finance Consent:</strong> I authorize E-VAHAN to process my EV finance enquiry. <span style="color:#64748B;font-size:.72rem;">(Timestamp: ${ts})</span></span></label>`;
      }
    }
    if (cur === 9) {
      const rev = document.getElementById('fwReviewBox');
      if (rev) {
        const g = (id) => document.getElementById(id)?.value?.trim() || '—';
        const price = Number(document.getElementById('fwPrice')?.value || 0);
        const down = Number(document.getElementById('fwDown')?.value || 0);
        const loan = Math.max(0, price - down);
        const rawAad = (document.getElementById('fwAadhaarNo')?.value || '').replace(/\D/g, '');
        const maskedAad = rawAad.length >= 4 ? `XXXX XXXX ${rawAad.slice(-4)}` : '—';
        const panFile = document.getElementById('fwPanFile')?.files?.[0]?.name || 'Not Uploaded';
        const aadFile = document.getElementById('fwAadhaarFile')?.files?.[0]?.name || 'Not Uploaded';
        const selParts = Array.from(document.querySelectorAll('.fw-part:checked')).map(c => c.value).join(', ') || 'None selected';
        const card = (num, title, rows) => `
          <div style="background:#fff;border:1px solid #E5E7EB;border-radius:12px;padding:14px;">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;padding-bottom:6px;border-bottom:1px solid #F3F4F6;">
              <strong style="color:#064E3B;font-size:.84rem;">${num}. ${title}</strong>
              <button type="button" class="btn-outline-sm" style="padding:3px 10px;font-size:.72rem;" onclick="EVahanFinance.goToWizStep(${num})">Edit</button>
            </div>
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:6px;font-size:.78rem;">
              ${rows.map(([k, v]) => `<div><span style="color:#6B7280;">${k}:</span> <strong>${v}</strong></div>`).join('')}
            </div>
          </div>`;
        rev.innerHTML = `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:12px;">
          ${card(1, 'Vehicle Details', [['Category', g('fwCat')], ['Brand', g('fwBrand')], ['Model', g('fwModel')], ['Vehicle Price', `₹${price.toLocaleString('en-IN')}`]])}
          ${card(2, 'Personal Details', [['Full Name', g('fwName')], ['DOB', g('fwDob')], ['Mobile', g('fwMob')], ['Email', g('fwEmail')], ['Address', g('fwAddress')], ['City / PIN', `${g('fwCity')} - ${g('fwPin')}`]])}
          ${card(3, 'Family Details', [['Marital Status', g('fwMarital')], ["Father's Name", g('fwFather')], ["Mother's Name", g('fwMother')]])}
          ${card(4, 'Income & Employment', [['Employment Type', g('fwEmp')], ['Monthly Income', `₹${Number(document.getElementById('fwInc')?.value||0).toLocaleString('en-IN')}`], ['Existing EMIs', `₹${Number(document.getElementById('fwExEmi')?.value||0).toLocaleString('en-IN')}`], ['Duration', `${g('fwDur')} Yrs`]])}
          ${card(5, 'Finance Requirements', [['Loan Basis', g('fwLoanBasis') === 'on_road' ? 'On-Road Price' : 'Ex-Showroom Price'], ['Down Payment', `₹${down.toLocaleString('en-IN')}`], ['Requested Loan', g('fwReqLoan')], ['Tenure', `${g('fwTen')} Months`], ['Interest Rate', `${g('fwRate')}% p.a.`], ['Approx. EMI', document.getElementById('fwEmiPreview')?.textContent || '—'], ['Existing Loan EMI', `₹${Number(document.getElementById('fwExistingLoanEmi')?.value||0).toLocaleString('en-IN')}`], ['Co-Applicant', g('fwCo')]])}
          ${card(6, 'Finance Partner Selection', [['Selected Lender(s)', selParts]])}
          ${card(7, 'KYC & Documents', [['PAN Number', g('fwPanNo')], ['PAN File', panFile], ['Masked Aadhaar', maskedAad], ['Aadhaar File', aadFile]])}
          ${card(8, 'Customer Consent', [['Consent Status', 'Explicit Consent Granted ✓'], ['Timestamp', new Date().toLocaleString('en-IN')]])}
        </div>`;
      }
    }
    const backBtn = document.getElementById('fwBackBtn');
    if (backBtn) backBtn.style.display = modal._step === 1 ? 'none' : 'inline-flex';
    const nb = document.getElementById('fwNextBtn');
    if (nb) nb.textContent = cur === 9 ? 'Submit Application' : 'Save & Continue';
  }

  function submitQuickGrievance() {
    const appId = document.getElementById('finGrievAppId')?.value?.trim() || 'GENERAL';
    try {
      const list = JSON.parse(localStorage.getItem('evahan_finance_complaints') || '[]');
      list.unshift({ id: 'FCMP-' + Date.now().toString().slice(-4), category: `App ${appId} Support`, escalation: 'E-VAHAN Finance Desk', status: 'Open' });
      localStorage.setItem('evahan_finance_complaints', JSON.stringify(list));
    } catch (_) {}
    const msg = document.getElementById('finGrievMsg');
    if (msg) msg.textContent = `✓ Grievance logged for ${appId} in Admin Finance Complaints.`;
  }

  function checkQuickEligibility() {
    const inc = Number(document.getElementById('qeInc')?.value || 0);
    const price = Number(document.getElementById('qePrice')?.value || 0);
    const down = Number(document.getElementById('qeDown')?.value || 0);
    const ten = Number(document.getElementById('qeTen')?.value || 36);
    const out = document.getElementById('qeResult');
    if (!out) return;
    if (inc <= 0 || price <= 0) {
      out.innerHTML = '<span style="color:#b91c1c;">Enter valid monthly income and vehicle price.</span>';
      return;
    }
    const requested = Math.max(0, price - down);
    // Conservative 45% FOIR at ~11% p.a. indicative factor
    const maxMonthlyEmi = Math.round(inc * 0.45);
    const r = 0.11 / 12;
    const maxLoanByIncome = Math.round(maxMonthlyEmi * ((Math.pow(1 + r, ten) - 1) / (r * Math.pow(1 + r, ten))));
    const minElig = Math.min(requested, Math.round(maxLoanByIncome * 0.75));
    const maxElig = Math.min(requested, maxLoanByIncome);
    out.innerHTML = `<div style="color:#064E3B;font-weight:800;">Indicative Eligible Range: ₹${minElig.toLocaleString('en-IN')} – ₹${maxElig.toLocaleString('en-IN')}</div><div style="font-size:.72rem;color:#64748B;margin-top:2px;">*Indicative estimate only. Not a confirmed lender offer.</div>`;
  }

  let _cityPinTimer = null;
  function onCityInput(val) {
    clearTimeout(_cityPinTimer);
    const city = String(val || '').trim();
    const hint = document.getElementById('fwPinHint');
    if (city.length < 3) { if (hint) hint.textContent = ''; return; }
    _cityPinTimer = setTimeout(async () => {
      if (hint) hint.textContent = 'Fetching PIN code...';
      try {
        const res = await fetch(`https://api.postalpincode.in/postoffice/${encodeURIComponent(city)}`);
        const data = await res.json();
        const offices = data?.[0]?.Status === 'Success' ? (data[0].PostOffice || []) : [];
        if (offices.length) {
          const pinEl = document.getElementById('fwPin');
          const listEl = document.getElementById('fwPinList');
          const seen = new Set();
          const unique = offices.filter(o => o.Pincode && !seen.has(o.Pincode) && seen.add(o.Pincode));
          if (pinEl && unique[0]) pinEl.value = unique[0].Pincode;
          if (listEl) listEl.innerHTML = unique.slice(0, 15).map(o => `<option value="${o.Pincode}">${o.Name} (${o.District || city})</option>`).join('');
        }
      } catch (_) {}
      if (hint) hint.textContent = '';
    }, 500);
  }

  function goToWizStep(targetStep) {
    const modal = document.getElementById('evFinWizardModal');
    if (!modal) return;
    const cur = modal._step || 1;
    wizStep(targetStep - cur);
  }

  function handleKycFile(input, infoId) {
    const file = input.files?.[0];
    const info = document.getElementById(infoId);
    if (!file) { if (info) info.textContent = ''; return; }
    const allowed = ['application/pdf', 'image/jpeg', 'image/png'];
    if (!allowed.includes(file.type) || file.size > 5 * 1024 * 1024) {
      alert('Invalid file. Allowed: JPG, PNG, PDF up to 5MB.');
      input.value = '';
      if (info) info.textContent = '';
      return;
    }
    const objUrl = URL.createObjectURL(file);
    if (info) info.innerHTML = `✓ ${file.name} (${Math.round(file.size / 1024)} KB) <button type="button" class="btn-outline-sm" style="padding:2px 8px;font-size:.72rem;margin-left:6px;" onclick="window.open('${objUrl}','_blank')">View</button>`;
  }

  function updateStep5Calc() {
    const price = Number(document.getElementById('fwPrice')?.value || 150000);
    const basis = document.getElementById('fwLoanBasis')?.value || 'ex_showroom';
    const basePrice = basis === 'on_road' ? Math.round(price * 1.12) : price;
    const down = Math.max(0, Number(document.getElementById('fwDown')?.value || 0));
    const reqLoan = Math.max(0, basePrice - down);
    const reqEl = document.getElementById('fwReqLoan');
    if (reqEl) reqEl.value = '₹' + reqLoan.toLocaleString('en-IN');
    const ten = Math.max(1, Number(document.getElementById('fwTen')?.value || 36));
    const rate = Math.max(0, Number(document.getElementById('fwRate')?.value || 10.5));
    const r = rate / 12 / 100;
    const emi = reqLoan <= 0 ? 0 : (r === 0 ? Math.round(reqLoan / ten) : Math.round(reqLoan * r * Math.pow(1 + r, ten) / (Math.pow(1 + r, ten) - 1)));
    const emiEl = document.getElementById('fwEmiPreview');
    const totEl = document.getElementById('fwTotalPayPreview');
    if (emiEl) emiEl.textContent = '₹' + emi.toLocaleString('en-IN') + ' / mo';
    if (totEl) totEl.textContent = '₹' + (emi * ten).toLocaleString('en-IN');
    const sumBar = document.getElementById('fwSummaryBar');
    if (sumBar) {
      sumBar.innerHTML = `Ex-Showroom: <strong>₹${price.toLocaleString('en-IN')}</strong> • Down: <strong>₹${down.toLocaleString('en-IN')}</strong> • Loan: <strong style="color:#064E3B;">₹${reqLoan.toLocaleString('en-IN')}</strong>`;
    }
  }

  function toggleCoApplicant(val) {
    const wrap = document.getElementById('fwCoWrap');
    if (wrap) wrap.style.display = val === 'Yes' ? 'block' : 'none';
  }

  global.EVahanFinance = {
    getPartners,
    renderFinancePartners,
    scrollToSection,
    scrollToApplication,
    prefillFromEmi,
    updateFinLoanAmt,
    submitFinanceEnquiry,
    trackFinanceEnquiry,
    open8StepWizard,
    updateWizBrandOptions,
    updateWizModelOptions,
    onWizModelChange,
    close8StepWizard,
    wizStep,
    goToWizStep,
    onCityInput,
    handleKycFile,
    updateStep5Calc,
    toggleCoApplicant,
    submitQuickGrievance,
    checkQuickEligibility
  };
})(window);
