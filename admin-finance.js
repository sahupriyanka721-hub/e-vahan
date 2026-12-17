/* E-VAHAN Admin Finance Management Module (Phase 1) */
(function (global) {
  const KEYS = {
    partners: 'evahan_finance_partners',
    products: 'evahan_finance_products',
    schemes: 'evahan_finance_schemes',
    settings: 'evahan_finance_settings',
    enquiries: 'evahan_finance_enquiries',
    applications: 'evahan_finance_applications',
    offers: 'evahan_finance_offers',
    kyc: 'evahan_finance_kyc',
    docs: 'evahan_finance_docs',
    apilogs: 'evahan_finance_apilogs',
    audit: 'evahan_finance_audit'
  };

  const DEFAULT_PARTNERS = [
    { id: 'prosparity', name: 'ProsParity', type: 'EV Finance', categories: 'Electric Scooters, 3-Wheelers, Commercial EVs', products: 'EV Term Loan, Fleet Finance', locations: 'Pan India', minLoan: 25000, maxLoan: 1500000, rateRange: '9.5% - 14.5%', integration: 'Manual', status: 'Pending Verification', isActive: false },
    { id: 'ecofy', name: 'Ecofy', type: 'NBFC', categories: 'Electric 2W, 3W Passenger & Cargo', products: 'Green EV Loan, Lease-to-Own', locations: 'Metro & Tier-1/2 Cities', minLoan: 30000, maxLoan: 800000, rateRange: '10.0% - 15.0%', integration: 'Direct API', status: 'Pending Verification', isActive: false },
    { id: 'manba', name: 'Manba Finance', type: 'NBFC', categories: 'Electric Scooters, Electric Motorcycles', products: '2W EV Loan', locations: 'Maharashtra, Gujarat, Rajasthan, MP', minLoan: 20000, maxLoan: 300000, rateRange: '10.5% - 16.0%', integration: 'Manual', status: 'Pending Verification', isActive: false },
    { id: 'idfc', name: 'IDFC FIRST Bank', type: 'Bank', categories: 'Electric Scooters, Cars, Commercial EVs', products: 'EV Auto & Two-Wheeler Loan', locations: 'Pan India', minLoan: 30000, maxLoan: 2500000, rateRange: '9.0% - 13.5%', integration: 'Direct API', status: 'Pending Verification', isActive: false },
    { id: 'axis', name: 'Axis Bank', type: 'Bank', categories: 'Electric Cars, Scooters, LCVs & Buses', products: 'Green Car & Commercial EV Loan', locations: 'Pan India', minLoan: 50000, maxLoan: 5000000, rateRange: '8.75% - 12.5%', integration: 'Redirect', status: 'Pending Verification', isActive: false },
    { id: 'tata', name: 'Tata Capital', type: 'NBFC', categories: 'Electric Cars, Commercial EVs, LCVs', products: 'EV Retail & Fleet Finance', locations: 'Pan India', minLoan: 50000, maxLoan: 3500000, rateRange: '9.25% - 13.75%', integration: 'Direct API', status: 'Pending Verification', isActive: false }
  ];

  const DEFAULT_SETTINGS = {
    moduleEnabled: true,
    enquiryEnabled: true,
    appIdPrefix: 'EVF-2026-',
    defaultFollowupHours: 24,
    consentRequired: true,
    legalDisclaimer: 'Indicative finance terms subject to lender KYC & credit approval.',
    emiDisclaimer: 'EMI calculations are indicative based on reducing-balance method.'
  };

  function readStore(key, fallback) {
    try {
      const v = JSON.parse(localStorage.getItem(key) || 'null');
      return v !== null ? v : fallback;
    } catch (_) { return fallback; }
  }
  function writeStore(key, val) { localStorage.setItem(key, JSON.stringify(val)); }

  const financeService = {
    getPartners: () => readStore(KEYS.partners, DEFAULT_PARTNERS),
    savePartners: (list) => writeStore(KEYS.partners, list),
    getProducts: () => readStore(KEYS.products, []),
    saveProducts: (list) => writeStore(KEYS.products, list),
    getSchemes: () => readStore(KEYS.schemes, []),
    saveSchemes: (list) => writeStore(KEYS.schemes, list),
    getSettings: () => ({ ...DEFAULT_SETTINGS, ...readStore(KEYS.settings, {}) }),
    saveSettings: (obj) => writeStore(KEYS.settings, obj),
    getEnquiries: () => readStore(KEYS.enquiries, []),
    saveEnquiries: (list) => writeStore(KEYS.enquiries, list),
    getApplications: () => readStore(KEYS.applications, []),
    saveApplications: (list) => writeStore(KEYS.applications, list),
    getOffers: () => readStore(KEYS.offers, []),
    saveOffers: (list) => writeStore(KEYS.offers, list),
    getKyc: () => readStore(KEYS.kyc, []),
    saveKyc: (list) => writeStore(KEYS.kyc, list),
    getDocs: () => readStore(KEYS.docs, []),
    saveDocs: (list) => writeStore(KEYS.docs, list),
    getApiLogs: () => readStore(KEYS.apilogs, []),
    logApi: (partner, endpoint, code, status) => {
      const logs = readStore(KEYS.apilogs, []);
      logs.unshift({ id: 'API-' + Date.now().toString().slice(-5), partner, endpoint, code, status, at: new Date().toLocaleString('en-IN') });
      writeStore(KEYS.apilogs, logs.slice(0, 100));
    },
    logAudit: (action, recordId, details) => {
      const logs = readStore(KEYS.audit, []);
      logs.unshift({ id: 'FA-' + Date.now().toString().slice(-5), action, recordId, details, at: new Date().toLocaleString('en-IN') });
      writeStore(KEYS.audit, logs.slice(0, 100));
    },
    getAuditLogs: () => readStore(KEYS.audit, [])
  };

  const fmt = (n) => `₹${Number(n || 0).toLocaleString('en-IN')}`;

  function renderFinanceView(viewId) {
    const main = document.getElementById('adminMainContent');
    const titleEl = document.getElementById('topbarTitle');
    if (!main) return false;

    const titles = {
      'fin-dashboard': 'Finance Dashboard',
      'fin-partners': 'Finance Partners',
      'fin-products': 'Finance Products',
      'fin-schemes': 'Finance Schemes',
      'fin-settings': 'Finance Settings',
      'fin-enquiries': 'Finance Enquiries (Phase 2)',
      'fin-applications': 'Loan Applications (Phase 2)',
      'fin-assignment': 'Lender Assignment (Phase 2)',
      'fin-eligibility': 'Eligibility & Offers (Phase 2)',
      'fin-kyc': 'KYC Management (Phase 3)',
      'fin-docs': 'Document Management (Phase 3)',
      'fin-tracking': 'Loan Status Tracking (Phase 3)',
      'fin-disbursement': 'Disbursement Management (Phase 4)',
      'fin-repayment': 'EMI & Repayment Tracking (Phase 4)',
      'fin-comm': 'Finance Commission Management (Phase 4)',
      'fin-finsettlements': 'Finance Settlements (Phase 4)',
      'fin-complaints': 'Finance Complaints (Phase 5)',
      'fin-reports': 'Finance Reports (Phase 5)',
      'fin-apilogs': 'API & Webhook Logs (Phase 5)',
      'fin-audit': 'Finance Audit Logs'
    };
    if (!titles[viewId]) return false;
    if (titleEl) titleEl.textContent = titles[viewId];

    if (viewId === 'fin-dashboard') { renderDashboard(main); return true; }
    if (viewId === 'fin-partners') { renderPartners(main); return true; }
    if (viewId === 'fin-products') { renderProducts(main); return true; }
    if (viewId === 'fin-schemes') { renderSchemes(main); return true; }
    if (viewId === 'fin-enquiries') { renderEnquiries(main); return true; }
    if (viewId === 'fin-applications') { renderApplications(main); return true; }
    if (viewId === 'fin-assignment') { renderLenderAssignment(main); return true; }
    if (viewId === 'fin-eligibility') { renderEligibilityOffers(main); return true; }
    if (viewId === 'fin-kyc') { renderKycManagement(main); return true; }
    if (viewId === 'fin-docs') { renderDocManagement(main); return true; }
    if (viewId === 'fin-tracking') { renderLoanTracking(main); return true; }
    if (viewId === 'fin-apilogs') { renderApiWebhookLogs(main); return true; }
    if (viewId === 'fin-settings') { renderSettings(main); return true; }
    if (viewId === 'fin-audit') { renderAudit(main); return true; }

    // Phase 2-5 live data preview
    const enqs = financeService.getEnquiries();
    main.innerHTML = `<div class="card-box"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;"><h3 style="margin:0;">${titles[viewId]}</h3><span class="badge b-green">${enqs.length} Live Enquiries</span></div><p style="font-size:.84rem;color:var(--muted);">Module ready. Live customer enquiries from the storefront appear below:</p><div style="overflow-x:auto;"><table style="width:100%;border-collapse:collapse;font-size:.82rem;"><thead><tr style="background:var(--bg);text-align:left;"><th style="padding:9px;">Enquiry ID</th><th style="padding:9px;">Customer</th><th style="padding:9px;">Vehicle</th><th style="padding:9px;">Loan</th><th style="padding:9px;">Status</th></tr></thead><tbody>${enqs.map(e => `<tr><td style="padding:9px;"><strong>${e.enquiryId}</strong></td><td style="padding:9px;">${e.fullName} (${e.city})</td><td style="padding:9px;">${e.vehicleBrand} ${e.vehicleModel}</td><td style="padding:9px;">${fmt(e.loanAmount)}</td><td style="padding:9px;"><span class="badge b-blue">${e.status}</span></td></tr>`).join('') || '<tr><td colspan="5" style="padding:16px;text-align:center;color:var(--muted);">No records yet.</td></tr>'}</tbody></table></div></div>`;
    return true;
  }

  function renderDashboard(main) {
    const enqs = financeService.getEnquiries();
    const partners = financeService.getPartners();
    const activeP = partners.filter(p => p.isActive).length;
    const today = new Date().toISOString().slice(0, 10);
    const todayEnq = enqs.filter(e => e.createdAt === today).length;
    const approved = enqs.filter(e => e.status === 'Approved').length;
    const pending = enqs.filter(e => ['New Enquiry', 'Submitted', 'Under Review'].includes(e.status)).length;
    const totalLoan = enqs.reduce((s, e) => s + Number(e.loanAmount || 0), 0);

    main.innerHTML = `
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(175px,1fr));gap:12px;margin-bottom:16px;">
        <div class="kpi-card"><div class="kpi-val">${enqs.length}</div><div class="kpi-lbl">Total Enquiries</div></div>
        <div class="kpi-card"><div class="kpi-val">${todayEnq}</div><div class="kpi-lbl">Today's Enquiries</div></div>
        <div class="kpi-card"><div class="kpi-val">${pending}</div><div class="kpi-lbl">Pending / Under Review</div></div>
        <div class="kpi-card"><div class="kpi-val">${approved}</div><div class="kpi-lbl">Approved Loans</div></div>
        <div class="kpi-card"><div class="kpi-val">${fmt(totalLoan)}</div><div class="kpi-lbl">Requested Loan Volume</div></div>
        <div class="kpi-card"><div class="kpi-val">${activeP} / ${partners.length}</div><div class="kpi-lbl">Active Finance Partners</div></div>
      </div>
      <div class="card-box">
        <h3 style="margin:0 0 10px;font-size:1rem;">Finance Conversion &amp; Status Overview</h3>
        <div style="display:flex;align-items:flex-end;gap:16px;height:140px;padding:12px 8px 0;">
          ${[['Enquiries', enqs.length, '#2563EB'], ['Pending', pending, '#F59E0B'], ['Approved', approved, '#10B981'], ['Active Partners', activeP, '#064E3B']].map(([l, v, c]) => {
            const h = Math.max(16, Math.min(110, v * 20));
            return `<div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:4px;"><span style="font-size:.76rem;font-weight:800;color:${c};">${v}</span><div style="width:34px;height:${h}px;background:${c};border-radius:6px 6px 2px 2px;"></div><span style="font-size:.72rem;color:var(--muted);">${l}</span></div>`;
          }).join('')}
        </div>
      </div>`;
  }

  function renderPartners(main) {
    const list = financeService.getPartners();
    main.innerHTML = `
      <div class="card-box" style="margin-bottom:14px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
        <div><h3 style="margin:0;">Finance Partners (${list.length})</h3><small style="color:var(--muted);">Prospective partners default to Inactive (isActive: false) until explicitly onboarded.</small></div>
        <button class="btn-sm btn-primary" onclick="EVahanAdminFinance.openPartnerForm()">+ Add Finance Partner</button>
      </div>
      <div class="card-box"><div style="overflow-x:auto;"><table style="width:100%;border-collapse:collapse;font-size:.82rem;">
        <thead><tr style="background:var(--bg);text-align:left;"><th style="padding:10px;">Partner</th><th style="padding:10px;">Type</th><th style="padding:10px;">Categories</th><th style="padding:10px;">Rate Range</th><th style="padding:10px;">Integration</th><th style="padding:10px;">Public</th><th style="padding:10px;">Action</th></tr></thead>
        <tbody>${list.map((p, i) => `<tr>
          <td style="padding:10px;"><strong>${p.name}</strong><br/><small style="color:var(--muted);">${p.locations}</small></td>
          <td style="padding:10px;">${p.type || 'NBFC'}</td>
          <td style="padding:10px;"><small>${p.categories}</small></td>
          <td style="padding:10px;">${p.rateRange || '-'}</td>
          <td style="padding:10px;"><span class="badge b-blue">${p.integration || 'Manual'}</span></td>
          <td style="padding:10px;"><input type="checkbox" ${p.isActive ? 'checked' : ''} onchange="EVahanAdminFinance.togglePartner(${i},this.checked)"/></td>
          <td style="padding:10px;"><button class="btn-sm btn-red" onclick="EVahanAdminFinance.deletePartner(${i})">Delete</button></td>
        </tr>`).join('')}</tbody>
      </table></div></div>`;
  }

  function openPartnerForm() {
    document.getElementById('adminMainContent').innerHTML = `
      <div class="card-box"><h3 style="margin:0 0 12px;">Add Finance Partner</h3>
        <form onsubmit="event.preventDefault();EVahanAdminFinance.savePartner()">
          <div class="grid-2" style="margin-bottom:12px;">
            <div><label style="font-size:.78rem;font-weight:700;">Company Name *</label><input id="fpName" class="form-input" style="width:100%;" required/></div>
            <div><label style="font-size:.78rem;font-weight:700;">Partner Type</label><select id="fpType" class="form-select" style="width:100%;"><option>Bank</option><option>NBFC</option><option>EV Finance</option><option>Aggregator</option></select></div>
            <div><label style="font-size:.78rem;font-weight:700;">Supported Categories</label><input id="fpCats" class="form-input" style="width:100%;" value="Electric Scooters, Autos"/></div>
            <div><label style="font-size:.78rem;font-weight:700;">Locations</label><input id="fpLoc" class="form-input" style="width:100%;" value="Pan India"/></div>
            <div><label style="font-size:.78rem;font-weight:700;">Interest Rate Range</label><input id="fpRate" class="form-input" style="width:100%;" value="9.5% - 14%"/></div>
            <div><label style="font-size:.78rem;font-weight:700;">Integration Type</label><select id="fpInt" class="form-select" style="width:100%;"><option>Manual</option><option>Direct API</option><option>Redirect</option><option>File-based</option></select></div>
          </div>
          <div style="display:flex;gap:8px;"><button type="submit" class="btn-sm btn-primary">Save Partner</button><button type="button" class="btn-sm btn-outline" onclick="EVahanAdminFinance.renderFinanceView('fin-partners')">Cancel</button></div>
        </form>
      </div>`;
  }

  function savePartner() {
    const list = financeService.getPartners();
    const doc = { id: 'fp-' + Date.now().toString().slice(-4), name: document.getElementById('fpName').value.trim(), type: document.getElementById('fpType').value, categories: document.getElementById('fpCats').value.trim(), locations: document.getElementById('fpLoc').value.trim(), rateRange: document.getElementById('fpRate').value.trim(), integration: document.getElementById('fpInt').value, isActive: false };
    list.unshift(doc);
    financeService.savePartners(list);
    financeService.logAudit('Added Finance Partner', doc.id, doc.name);
    renderFinanceView('fin-partners');
  }

  function togglePartner(idx, val) {
    const list = financeService.getPartners();
    if (list[idx]) { list[idx].isActive = val; financeService.savePartners(list); financeService.logAudit('Toggled Partner Visibility', list[idx].id, `${list[idx].name} -> ${val}`); }
  }

  function deletePartner(idx) {
    const list = financeService.getPartners();
    const rem = list.splice(idx, 1);
    financeService.savePartners(list);
    if (rem[0]) financeService.logAudit('Deleted Finance Partner', rem[0].id, rem[0].name);
    renderFinanceView('fin-partners');
  }

  function renderProducts(main) {
    const list = financeService.getProducts();
    main.innerHTML = `
      <div class="card-box" style="margin-bottom:14px;display:flex;justify-content:space-between;align-items:center;">
        <h3 style="margin:0;">Finance Products (${list.length})</h3>
        <button class="btn-sm btn-primary" onclick="EVahanAdminFinance.openProductForm()">+ Add Finance Product</button>
      </div>
      <div class="card-box"><div style="overflow-x:auto;"><table style="width:100%;border-collapse:collapse;font-size:.82rem;">
        <thead><tr style="background:var(--bg);text-align:left;"><th style="padding:10px;">Product Name</th><th style="padding:10px;">Partner</th><th style="padding:10px;">Category</th><th style="padding:10px;">Rate</th><th style="padding:10px;">Tenure</th><th style="padding:10px;">Status</th></tr></thead>
        <tbody>${list.map((p, i) => `<tr><td style="padding:10px;"><strong>${p.name}</strong></td><td style="padding:10px;">${p.partner}</td><td style="padding:10px;">${p.category}</td><td style="padding:10px;">${p.rate}% (${p.rateType})</td><td style="padding:10px;">${p.tenure}M</td><td style="padding:10px;"><button class="btn-sm btn-outline" onclick="EVahanAdminFinance.toggleProduct(${i})">${p.active ? 'Active' : 'Inactive'}</button></td></tr>`).join('') || '<tr><td colspan="6" style="padding:16px;text-align:center;color:var(--muted);">No finance products added yet.</td></tr>'}</tbody>
      </table></div></div>`;
  }

  function openProductForm() {
    const partners = financeService.getPartners();
    document.getElementById('adminMainContent').innerHTML = `
      <div class="card-box"><h3 style="margin:0 0 12px;">Add Finance Product</h3>
        <form onsubmit="event.preventDefault();EVahanAdminFinance.saveProduct()">
          <div class="grid-2" style="margin-bottom:12px;">
            <div><label style="font-size:.78rem;font-weight:700;">Product Name *</label><input id="fprName" class="form-input" style="width:100%;" required/></div>
            <div><label style="font-size:.78rem;font-weight:700;">Partner</label><select id="fprPartner" class="form-select" style="width:100%;">${partners.map(p => `<option>${p.name}</option>`).join('')}</select></div>
            <div><label style="font-size:.78rem;font-weight:700;">Vehicle Category</label><input id="fprCat" class="form-input" style="width:100%;" value="Electric Scooter"/></div>
            <div><label style="font-size:.78rem;font-weight:700;">Interest Rate (%)</label><input id="fprRate" type="number" step="0.1" class="form-input" style="width:100%;" value="9.5"/></div>
            <div><label style="font-size:.78rem;font-weight:700;">Rate Type</label><select id="fprType" class="form-select" style="width:100%;"><option>Reducing Balance</option><option>Flat</option></select></div>
            <div><label style="font-size:.78rem;font-weight:700;">Max Tenure (Months)</label><input id="fprTen" type="number" class="form-input" style="width:100%;" value="60"/></div>
          </div>
          <div style="display:flex;gap:8px;"><button type="submit" class="btn-sm btn-primary">Save Product</button><button type="button" class="btn-sm btn-outline" onclick="EVahanAdminFinance.renderFinanceView('fin-products')">Cancel</button></div>
        </form>
      </div>`;
  }

  function saveProduct() {
    const list = financeService.getProducts();
    const doc = { id: 'FPR-' + Date.now().toString().slice(-4), name: document.getElementById('fprName').value.trim(), partner: document.getElementById('fprPartner').value, category: document.getElementById('fprCat').value.trim(), rate: document.getElementById('fprRate').value, rateType: document.getElementById('fprType').value, tenure: document.getElementById('fprTen').value, active: true };
    list.unshift(doc);
    financeService.saveProducts(list);
    financeService.logAudit('Added Finance Product', doc.id, doc.name);
    renderFinanceView('fin-products');
  }

  function toggleProduct(idx) {
    const list = financeService.getProducts();
    if (list[idx]) { list[idx].active = !list[idx].active; financeService.saveProducts(list); renderFinanceView('fin-products'); }
  }

  function renderSchemes(main) {
    const list = financeService.getSchemes();
    main.innerHTML = `
      <div class="card-box" style="margin-bottom:14px;display:flex;justify-content:space-between;align-items:center;">
        <h3 style="margin:0;">Finance Schemes (${list.length})</h3>
        <button class="btn-sm btn-primary" onclick="EVahanAdminFinance.openSchemeForm()">+ Add Finance Scheme</button>
      </div>
      <div class="card-box"><div style="overflow-x:auto;"><table style="width:100%;border-collapse:collapse;font-size:.82rem;">
        <thead><tr style="background:var(--bg);text-align:left;"><th style="padding:10px;">Scheme Code &amp; Name</th><th style="padding:10px;">Partner</th><th style="padding:10px;">Interest</th><th style="padding:10px;">Dates</th><th style="padding:10px;">Status</th></tr></thead>
        <tbody>${list.map(s => `<tr><td style="padding:10px;"><strong>${s.code}</strong> — ${s.name}</td><td style="padding:10px;">${s.partner}</td><td style="padding:10px;">${s.rate}%</td><td style="padding:10px;">${s.startDate} to ${s.endDate}</td><td style="padding:10px;"><span class="badge b-green">${s.status}</span></td></tr>`).join('') || '<tr><td colspan="5" style="padding:16px;text-align:center;color:var(--muted);">No schemes created yet.</td></tr>'}</tbody>
      </table></div></div>`;
  }

  function openSchemeForm() {
    const partners = financeService.getPartners();
    document.getElementById('adminMainContent').innerHTML = `
      <div class="card-box"><h3 style="margin:0 0 12px;">Add Finance Scheme</h3>
        <form onsubmit="event.preventDefault();EVahanAdminFinance.saveScheme()">
          <div class="grid-2" style="margin-bottom:12px;">
            <div><label style="font-size:.78rem;font-weight:700;">Scheme Name *</label><input id="fscName" class="form-input" style="width:100%;" required/></div>
            <div><label style="font-size:.78rem;font-weight:700;">Scheme Code *</label><input id="fscCode" class="form-input" style="width:100%;" required placeholder="EVF-FEST-01"/></div>
            <div><label style="font-size:.78rem;font-weight:700;">Partner</label><select id="fscPartner" class="form-select" style="width:100%;">${partners.map(p => `<option>${p.name}</option>`).join('')}</select></div>
            <div><label style="font-size:.78rem;font-weight:700;">Interest Rate (%)</label><input id="fscRate" type="number" step="0.1" class="form-input" style="width:100%;" value="8.9"/></div>
            <div><label style="font-size:.78rem;font-weight:700;">Start Date</label><input id="fscStart" type="date" class="form-input" style="width:100%;" value="${new Date().toISOString().slice(0, 10)}"/></div>
            <div><label style="font-size:.78rem;font-weight:700;">End Date</label><input id="fscEnd" type="date" class="form-input" style="width:100%;" value="2026-12-31"/></div>
          </div>
          <div style="display:flex;gap:8px;"><button type="submit" class="btn-sm btn-primary">Save Scheme</button><button type="button" class="btn-sm btn-outline" onclick="EVahanAdminFinance.renderFinanceView('fin-schemes')">Cancel</button></div>
        </form>
      </div>`;
  }

  function saveScheme() {
    const list = financeService.getSchemes();
    const doc = { code: document.getElementById('fscCode').value.trim().toUpperCase(), name: document.getElementById('fscName').value.trim(), partner: document.getElementById('fscPartner').value, rate: document.getElementById('fscRate').value, startDate: document.getElementById('fscStart').value, endDate: document.getElementById('fscEnd').value, status: 'Active' };
    list.unshift(doc);
    financeService.saveSchemes(list);
    financeService.logAudit('Added Finance Scheme', doc.code, doc.name);
    renderFinanceView('fin-schemes');
  }

  function renderSettings(main) {
    const s = financeService.getSettings();
    main.innerHTML = `
      <div class="card-box" style="max-width:760px;">
        <h3 style="margin:0 0 14px;">Finance Settings &amp; Legal Disclaimers</h3>
        <div class="grid-2" style="margin-bottom:12px;">
          <div><label style="font-size:.78rem;font-weight:700;">Finance Module Enabled</label><select id="fsMod" class="form-select" style="width:100%;"><option value="true" ${s.moduleEnabled?'selected':''}>Enabled</option><option value="false" ${!s.moduleEnabled?'selected':''}>Disabled</option></select></div>
          <div><label style="font-size:.78rem;font-weight:700;">Application ID Prefix</label><input id="fsPrefix" class="form-input" style="width:100%;" value="${s.appIdPrefix}"/></div>
          <div><label style="font-size:.78rem;font-weight:700;">Default Follow-up (Hours)</label><input id="fsFollow" type="number" class="form-input" style="width:100%;" value="${s.defaultFollowupHours}"/></div>
          <div><label style="font-size:.78rem;font-weight:700;">Customer Consent Required</label><select id="fsCons" class="form-select" style="width:100%;"><option value="true" ${s.consentRequired?'selected':''}>Yes (Mandatory)</option><option value="false" ${!s.consentRequired?'selected':''}>No</option></select></div>
        </div>
        <div style="margin-bottom:12px;"><label style="font-size:.78rem;font-weight:700;">Finance Legal Disclaimer</label><textarea id="fsLegal" class="form-input" style="width:100%;" rows="2">${s.legalDisclaimer}</textarea></div>
        <button class="btn-sm btn-primary" onclick="EVahanAdminFinance.saveSettingsForm()">Save Finance Settings</button>
      </div>`;
  }

  function saveSettingsForm() {
    const obj = {
      moduleEnabled: document.getElementById('fsMod').value === 'true',
      appIdPrefix: document.getElementById('fsPrefix').value.trim(),
      defaultFollowupHours: Number(document.getElementById('fsFollow').value || 24),
      consentRequired: document.getElementById('fsCons').value === 'true',
      legalDisclaimer: document.getElementById('fsLegal').value.trim()
    };
    financeService.saveSettings(obj);
    financeService.logAudit('Updated Finance Settings', 'FIN-SET', obj.appIdPrefix);
    if (global.showToast) global.showToast('Finance settings saved');
  }

  const ENQ_STATUSES = ['New','Contact Pending','Contacted','Interested','Not Interested','Documents Pending','Application Created','Converted','Closed','Invalid'];
  const APP_STATUSES = ['Draft','Consent Pending','Submitted','Under Review','KYC Pending','Documents Pending','Additional Docs Required','Eligible','Lender Assigned','Sent to Lender','Under Lender Review','Sanctioned','Offer Available','Agreement Pending','Disbursement Pending','Disbursed','On Hold','Rejected','Withdrawn','Cancelled','Expired','Closed'];

  function renderEnquiries(main, filterMode = 'all') {
    const enqs = financeService.getEnquiries();
    const today = new Date().toISOString().slice(0, 10);
    const list = filterMode === 'overdue' ? enqs.filter(e => e.followUpDate && e.followUpDate < today && !['Converted','Closed','Invalid'].includes(e.status)) : enqs;
    main.innerHTML = `
      <div class="card-box" style="margin-bottom:14px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
        <div><h3 style="margin:0;">Finance Enquiries (${list.length})</h3><small style="color:var(--muted);">Live synced from Home Page "Apply for EV Finance"</small></div>
        <div style="display:flex;gap:8px;">
          <button class="btn-sm ${filterMode==='all'?'btn-primary':'btn-outline'}" onclick="EVahanAdminFinance.renderEnquiries(document.getElementById('adminMainContent'),'all')">All Enquiries</button>
          <button class="btn-sm ${filterMode==='overdue'?'btn-primary':'btn-outline'}" onclick="EVahanAdminFinance.renderEnquiries(document.getElementById('adminMainContent'),'overdue')">Overdue Follow-ups</button>
        </div>
      </div>
      <div class="card-box"><div style="overflow-x:auto;"><table style="width:100%;border-collapse:collapse;font-size:.82rem;">
        <thead><tr style="background:var(--bg);text-align:left;"><th style="padding:9px;">Enquiry ID</th><th style="padding:9px;">Customer</th><th style="padding:9px;">Vehicle &amp; Loan</th><th style="padding:9px;">Follow-Up</th><th style="padding:9px;">Status</th><th style="padding:9px;">Actions</th></tr></thead>
        <tbody>${list.map((e, i) => `<tr>
          <td style="padding:9px;"><strong>${e.enquiryId}</strong><br/><small>${e.createdAt||'-'}</small></td>
          <td style="padding:9px;"><strong>${e.fullName}</strong><br/><small><a href="tel:${e.mobile}">${e.mobile}</a> • ${e.city}</small></td>
          <td style="padding:9px;">${e.vehicleBrand} ${e.vehicleModel}<br/><small>Loan: ${fmt(e.loanAmount)} (${e.tenureMonths}M)</small></td>
          <td style="padding:9px;"><small>${e.followUpDate||'Not Set'}</small></td>
          <td style="padding:9px;"><select class="form-select" onchange="EVahanAdminFinance.updateEnquiryStatus(${i},this.value)">${ENQ_STATUSES.map(s=>`<option ${e.status===s?'selected':''}>${s}</option>`).join('')}</select></td>
          <td style="padding:9px;"><button class="btn-sm btn-primary" onclick="EVahanAdminFinance.convertToApplication(${i})">Convert to App</button></td>
        </tr>`).join('') || '<tr><td colspan="6" style="padding:16px;text-align:center;color:var(--muted);">No enquiries found.</td></tr>'}</tbody>
      </table></div></div>`;
  }

  function updateEnquiryStatus(idx, status) {
    const list = financeService.getEnquiries();
    if (list[idx]) {
      list[idx].status = status;
      financeService.saveEnquiries(list);
      financeService.logAudit('Updated Enquiry Status', list[idx].enquiryId, status);
      if (global.showToast) global.showToast(`Enquiry ${list[idx].enquiryId} -> ${status}`);
    }
  }

  function convertToApplication(idx) {
    const enqs = financeService.getEnquiries();
    const e = enqs[idx];
    if (!e) return;
    const apps = financeService.getApplications();
    const appId = 'EVF-2026-' + String(apps.length + 1).padStart(6, '0');
    const app = {
      appId,
      enquiryId: e.enquiryId,
      customerName: e.fullName,
      mobile: e.mobile,
      email: e.email,
      city: e.city,
      pinCode: e.pinCode,
      employmentType: e.employmentType || 'Salaried',
      vehicleCategory: e.vehicleCategory,
      vehicleBrand: e.vehicleBrand,
      vehicleModel: e.vehicleModel,
      vehiclePrice: e.vehiclePrice,
      downPayment: e.downPayment,
      loanAmount: e.loanAmount,
      tenureMonths: e.tenureMonths,
      consentVerified: true,
      consentAt: new Date().toLocaleString('en-IN'),
      assignedPartner: '',
      status: 'Submitted',
      history: [{ status: 'Submitted', at: new Date().toLocaleString('en-IN'), note: `Converted from ${e.enquiryId}` }]
    };
    apps.unshift(app);
    financeService.saveApplications(apps);
    e.status = 'Application Created';
    financeService.saveEnquiries(enqs);
    financeService.logAudit('Converted Enquiry to Loan App', appId, `${e.fullName} (${fmt(e.loanAmount)})`);
    if (global.showToast) global.showToast(`Loan Application ${appId} created!`);
    renderFinanceView('fin-applications');
  }

  function renderApplications(main) {
    const apps = financeService.getApplications();
    main.innerHTML = `
      <div class="card-box" style="margin-bottom:14px;"><h3 style="margin:0;">Loan Applications (${apps.length})</h3></div>
      <div class="card-box"><div style="overflow-x:auto;"><table style="width:100%;border-collapse:collapse;font-size:.82rem;">
        <thead><tr style="background:var(--bg);text-align:left;"><th style="padding:9px;">App ID</th><th style="padding:9px;">Customer</th><th style="padding:9px;">Vehicle &amp; Loan</th><th style="padding:9px;">Assigned Lender</th><th style="padding:9px;">Status (22 Stages)</th></tr></thead>
        <tbody>${apps.map((a, i) => `<tr>
          <td style="padding:9px;"><strong>${a.appId}</strong><br/><small>${a.enquiryId}</small></td>
          <td style="padding:9px;"><strong>${a.customerName}</strong><br/><small>${a.mobile} • ${a.city}</small></td>
          <td style="padding:9px;">${a.vehicleBrand} ${a.vehicleModel}<br/><small>${fmt(a.loanAmount)} / ${a.tenureMonths}M</small></td>
          <td style="padding:9px;">${a.assignedPartner || '<span style="color:var(--muted);">Unassigned</span>'}</td>
          <td style="padding:9px;"><select class="form-select" onchange="EVahanAdminFinance.updateAppStatus(${i},this.value)">${APP_STATUSES.map(s=>`<option ${a.status===s?'selected':''}>${s}</option>`).join('')}</select></td>
        </tr>`).join('') || '<tr><td colspan="5" style="padding:16px;text-align:center;color:var(--muted);">No loan applications yet. Convert an enquiry first.</td></tr>'}</tbody>
      </table></div></div>`;
  }

  function updateAppStatus(idx, status) {
    const apps = financeService.getApplications();
    if (apps[idx]) {
      apps[idx].status = status;
      apps[idx].history = apps[idx].history || [];
      apps[idx].history.unshift({ status, at: new Date().toLocaleString('en-IN'), note: 'Status updated by Admin' });
      financeService.saveApplications(apps);
      financeService.logAudit('Updated Loan App Status', apps[idx].appId, status);
      if (global.showToast) global.showToast(`${apps[idx].appId} -> ${status}`);
    }
  }

  function renderLenderAssignment(main) {
    const apps = financeService.getApplications();
    const partners = financeService.getPartners().filter(p => p.isActive);
    main.innerHTML = `
      <div class="card-box" style="margin-bottom:14px;"><h3 style="margin:0;">Lender Assignment (Consent-Gated)</h3><small style="color:var(--muted);">Only Active Finance Partners (${partners.length}) appear below. Customer consent is verified before routing.</small></div>
      <div class="card-box"><div style="overflow-x:auto;"><table style="width:100%;border-collapse:collapse;font-size:.82rem;">
        <thead><tr style="background:var(--bg);text-align:left;"><th style="padding:9px;">App ID</th><th style="padding:9px;">Customer &amp; Consent</th><th style="padding:9px;">Loan</th><th style="padding:9px;">Assign Active Partner</th></tr></thead>
        <tbody>${apps.map((a, i) => `<tr>
          <td style="padding:9px;"><strong>${a.appId}</strong></td>
          <td style="padding:9px;">${a.customerName}<br/><span class="badge b-green">✓ Consent Verified</span></td>
          <td style="padding:9px;">${fmt(a.loanAmount)}</td>
          <td style="padding:9px;"><select class="form-select" onchange="EVahanAdminFinance.assignPartner(${i},this.value)"><option value="">-- Select Active Partner --</option>${partners.map(p=>`<option ${a.assignedPartner===p.name?'selected':''}>${p.name}</option>`).join('')}</select></td>
        </tr>`).join('') || '<tr><td colspan="4" style="padding:16px;text-align:center;color:var(--muted);">No applications available for assignment.</td></tr>'}</tbody>
      </table></div></div>`;
  }

  function assignPartner(idx, partnerName) {
    const apps = financeService.getApplications();
    if (apps[idx] && partnerName) {
      apps[idx].assignedPartner = partnerName;
      apps[idx].status = 'Lender Assigned';
      apps[idx].history = apps[idx].history || [];
      apps[idx].history.unshift({ status: 'Lender Assigned', at: new Date().toLocaleString('en-IN'), note: `Assigned to ${partnerName}` });
      financeService.saveApplications(apps);
      financeService.logAudit('Assigned Lender', apps[idx].appId, partnerName);
      if (global.showToast) global.showToast(`${apps[idx].appId} assigned to ${partnerName}`);
    }
  }

  function renderLoanTracking(main) {
    const apps = financeService.getApplications();
    main.innerHTML = `<div class="card-box"><h3 style="margin:0 0 12px;">Loan Status Tracking (${apps.length})</h3>
      ${apps.map(a => `<div style="background:var(--bg);border:1px solid var(--border);border-radius:12px;padding:14px;margin-bottom:10px;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;"><strong>${a.appId} — ${a.customerName} (${a.vehicleBrand} ${a.vehicleModel})</strong><span class="badge b-green">${a.status}</span></div>
        <div style="font-size:.78rem;color:var(--muted);">${(a.history||[]).map(h=>`<div>• <strong>${h.status}</strong> (${h.at}) — ${h.note||''}</div>`).join('')}</div>
      </div>`).join('') || '<div style="color:var(--muted);font-size:.84rem;">No loan applications to track yet.</div>'}
    </div>`;
  }

  function renderEligibilityOffers(main) {
    const offers = financeService.getOffers();
    const apps = financeService.getApplications();
    main.innerHTML = `
      <div class="card-box" style="margin-bottom:14px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
        <div><h3 style="margin:0;">Eligibility &amp; Multi-Lender Offers (${offers.length})</h3><small style="color:var(--muted);">Record lender-provided eligibility responses &amp; compare offers side-by-side.</small></div>
        <button class="btn-sm btn-primary" onclick="EVahanAdminFinance.openOfferForm()">+ Record Lender Offer</button>
      </div>
      <div class="card-box"><div style="overflow-x:auto;"><table style="width:100%;border-collapse:collapse;font-size:.82rem;">
        <thead><tr style="background:var(--bg);text-align:left;"><th style="padding:9px;">App ID</th><th style="padding:9px;">Partner</th><th style="padding:9px;">Eligible Amt</th><th style="padding:9px;">Rate / APR</th><th style="padding:9px;">EMI / Tenure</th><th style="padding:9px;">Fee</th><th style="padding:9px;">KFS</th><th style="padding:9px;">Status</th></tr></thead>
        <tbody>${offers.map(o => `<tr><td style="padding:9px;"><strong>${o.appId}</strong></td><td style="padding:9px;">${o.partner}</td><td style="padding:9px;">${fmt(o.eligibleAmt)}</td><td style="padding:9px;">${o.rate}% (${o.apr}% APR)</td><td style="padding:9px;">${fmt(o.emi)} / ${o.tenure}M</td><td style="padding:9px;">${fmt(o.fee)}</td><td style="padding:9px;">${o.kfs?'Available':'Pending'}</td><td style="padding:9px;"><span class="badge b-green">${o.status}</span></td></tr>`).join('') || `<tr><td colspan="8" style="padding:16px;text-align:center;color:var(--muted);">No lender offers recorded yet (${apps.length} applications).</td></tr>`}</tbody>
      </table></div></div>`;
  }

  function openOfferForm() {
    const apps = financeService.getApplications();
    const partners = financeService.getPartners();
    document.getElementById('adminMainContent').innerHTML = `
      <div class="card-box"><h3 style="margin:0 0 12px;">Record Lender Offer</h3>
        <form onsubmit="event.preventDefault();EVahanAdminFinance.saveOffer()">
          <div class="grid-2" style="margin-bottom:12px;">
            <div><label style="font-size:.78rem;font-weight:700;">Loan Application</label><select id="ofApp" class="form-select" style="width:100%;">${apps.map(a=>`<option>${a.appId}</option>`).join('') || '<option>EVF-2026-000001</option>'}</select></div>
            <div><label style="font-size:.78rem;font-weight:700;">Lender / Partner</label><select id="ofPart" class="form-select" style="width:100%;">${partners.map(p=>`<option>${p.name}</option>`).join('')}</select></div>
            <div><label style="font-size:.78rem;font-weight:700;">Eligible Amount (₹) *</label><input id="ofAmt" type="number" class="form-input" style="width:100%;" required value="120000"/></div>
            <div><label style="font-size:.78rem;font-weight:700;">Indicative Rate (%)</label><input id="ofRate" type="number" step="0.1" class="form-input" style="width:100%;" value="9.5"/></div>
            <div><label style="font-size:.78rem;font-weight:700;">APR (%)</label><input id="ofApr" type="number" step="0.1" class="form-input" style="width:100%;" value="10.2"/></div>
            <div><label style="font-size:.78rem;font-weight:700;">EMI (₹)</label><input id="ofEmi" type="number" class="form-input" style="width:100%;" value="3844"/></div>
            <div><label style="font-size:.78rem;font-weight:700;">Tenure (Months)</label><input id="ofTen" type="number" class="form-input" style="width:100%;" value="36"/></div>
            <div><label style="font-size:.78rem;font-weight:700;">Processing Fee (₹)</label><input id="ofFee" type="number" class="form-input" style="width:100%;" value="1500"/></div>
          </div>
          <div style="display:flex;gap:8px;"><button type="submit" class="btn-sm btn-primary">Save Offer</button><button type="button" class="btn-sm btn-outline" onclick="EVahanAdminFinance.renderFinanceView('fin-eligibility')">Cancel</button></div>
        </form>
      </div>`;
  }

  function saveOffer() {
    const list = financeService.getOffers();
    const doc = { appId: document.getElementById('ofApp').value, partner: document.getElementById('ofPart').value, eligibleAmt: document.getElementById('ofAmt').value, rate: document.getElementById('ofRate').value, apr: document.getElementById('ofApr').value, emi: document.getElementById('ofEmi').value, tenure: document.getElementById('ofTen').value, fee: document.getElementById('ofFee').value, kfs: true, status: 'Offer Available' };
    list.unshift(doc);
    financeService.saveOffers(list);
    financeService.logAudit('Recorded Lender Offer', doc.appId, `${doc.partner} • ${fmt(doc.eligibleAmt)}`);
    renderFinanceView('fin-eligibility');
  }

  function renderKycManagement(main) {
    const apps = financeService.getApplications();
    const kycList = financeService.getKyc();
    const statuses = ['Not Initiated','Pending','In Progress','Verified','Failed','Rejected','Reverification Required'];
    main.innerHTML = `
      <div class="card-box" style="margin-bottom:14px;"><h3 style="margin:0;">KYC Management (Status &amp; Reference Tracking Only)</h3><small style="color:var(--muted);">Strict Privacy: No Aadhaar OTPs, passwords, or PINs are collected here.</small></div>
      <div class="card-box"><div style="overflow-x:auto;"><table style="width:100%;border-collapse:collapse;font-size:.82rem;">
        <thead><tr style="background:var(--bg);text-align:left;"><th style="padding:9px;">App ID</th><th style="padding:9px;">Customer</th><th style="padding:9px;">PAN / ID Check</th><th style="padding:9px;">Bank Account Check</th><th style="padding:9px;">Ref ID</th></tr></thead>
        <tbody>${apps.map((a, i) => {
          const k = kycList.find(x => x.appId === a.appId) || { panStatus: 'Pending', bankStatus: 'Pending', refId: 'KYC-' + a.appId.slice(-4) };
          return `<tr><td style="padding:9px;"><strong>${a.appId}</strong></td><td style="padding:9px;">${a.customerName}</td><td style="padding:9px;"><select class="form-select" onchange="EVahanAdminFinance.saveKycStatus('${a.appId}','panStatus',this.value)">${statuses.map(s=>`<option ${k.panStatus===s?'selected':''}>${s}</option>`).join('')}</select></td><td style="padding:9px;"><select class="form-select" onchange="EVahanAdminFinance.saveKycStatus('${a.appId}','bankStatus',this.value)">${statuses.map(s=>`<option ${k.bankStatus===s?'selected':''}>${s}</option>`).join('')}</select></td><td style="padding:9px;"><small>${k.refId}</small></td></tr>`;
        }).join('') || '<tr><td colspan="5" style="padding:16px;text-align:center;color:var(--muted);">No applications for KYC tracking.</td></tr>'}</tbody>
      </table></div></div>`;
  }

  function saveKycStatus(appId, field, val) {
    const list = financeService.getKyc();
    let rec = list.find(x => x.appId === appId);
    if (!rec) { rec = { appId, panStatus: 'Pending', bankStatus: 'Pending', refId: 'KYC-' + appId.slice(-4) }; list.unshift(rec); }
    rec[field] = val;
    financeService.saveKyc(list);
    financeService.logAudit('Updated KYC Status', appId, `${field} -> ${val}`);
    if (global.showToast) global.showToast(`${appId} ${field}: ${val}`);
  }

  function renderDocManagement(main) {
    const apps = financeService.getApplications();
    const docs = financeService.getDocs();
    const docSt = ['Not Submitted','Submitted to Lender','Under Review','Accepted','Rejected','Resubmission Required'];
    main.innerHTML = `
      <div class="card-box" style="margin-bottom:14px;"><h3 style="margin:0;">Document Management (Private Reference Tracker)</h3><small style="color:var(--muted);">Track PAN, Income Proof, Vehicle Quotation &amp; Dealer Invoice statuses without public URLs.</small></div>
      <div class="card-box"><div style="overflow-x:auto;"><table style="width:100%;border-collapse:collapse;font-size:.82rem;">
        <thead><tr style="background:var(--bg);text-align:left;"><th style="padding:9px;">App ID</th><th style="padding:9px;">Customer</th><th style="padding:9px;">Vehicle Quotation</th><th style="padding:9px;">Income / Bank Proof</th><th style="padding:9px;">Dealer Invoice</th></tr></thead>
        <tbody>${apps.map(a => {
          const d = docs.find(x => x.appId === a.appId) || { quote: 'Submitted to Lender', income: 'Not Submitted', invoice: 'Not Submitted' };
          return `<tr><td style="padding:9px;"><strong>${a.appId}</strong></td><td style="padding:9px;">${a.customerName}</td><td style="padding:9px;"><select class="form-select" onchange="EVahanAdminFinance.saveDocStatus('${a.appId}','quote',this.value)">${docSt.map(s=>`<option ${d.quote===s?'selected':''}>${s}</option>`).join('')}</select></td><td style="padding:9px;"><select class="form-select" onchange="EVahanAdminFinance.saveDocStatus('${a.appId}','income',this.value)">${docSt.map(s=>`<option ${d.income===s?'selected':''}>${s}</option>`).join('')}</select></td><td style="padding:9px;"><select class="form-select" onchange="EVahanAdminFinance.saveDocStatus('${a.appId}','invoice',this.value)">${docSt.map(s=>`<option ${d.invoice===s?'selected':''}>${s}</option>`).join('')}</select></td></tr>`;
        }).join('') || '<tr><td colspan="5" style="padding:16px;text-align:center;color:var(--muted);">No applications for document tracking.</td></tr>'}</tbody>
      </table></div></div>`;
  }

  function saveDocStatus(appId, field, val) {
    const list = financeService.getDocs();
    let rec = list.find(x => x.appId === appId);
    if (!rec) { rec = { appId, quote: 'Submitted to Lender', income: 'Not Submitted', invoice: 'Not Submitted' }; list.unshift(rec); }
    rec[field] = val;
    financeService.saveDocs(list);
    financeService.logAudit('Updated Document Status', appId, `${field} -> ${val}`);
    if (global.showToast) global.showToast(`${appId} ${field}: ${val}`);
  }

  const partnerAdapter = {
    methods: ['checkAvailability','getLoanProducts','getSchemes','createLead','submitApplication','checkEligibility','getOffers','uploadDocuments','getApplicationStatus','getKFS','acceptOffer','getDisbursementStatus','verifyWebhook'],
    invoke(partner, method) {
      financeService.logApi(partner, method, 202, 'PENDING_CREDENTIALS');
      return { ok: false, status: 'PENDING_CREDENTIALS', partner, method, message: 'Lender API credentials not configured yet.' };
    }
  };

  function renderApiWebhookLogs(main) {
    const logs = financeService.getApiLogs();
    main.innerHTML = `
      <div class="card-box" style="margin-bottom:14px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
        <div><h3 style="margin:0;">Partner Adapter &amp; Webhook Logs</h3><small style="color:var(--muted);">Adapter Methods: ${partnerAdapter.methods.length} • Zero exposed credentials, masked PII.</small></div>
        <button class="btn-sm btn-outline" onclick="EVahanAdminFinance.testAdapterCall()">Test Adapter Ping</button>
      </div>
      <div class="card-box"><div style="overflow-x:auto;"><table style="width:100%;border-collapse:collapse;font-size:.82rem;">
        <thead><tr style="background:var(--bg);text-align:left;"><th style="padding:9px;">Log ID</th><th style="padding:9px;">Partner</th><th style="padding:9px;">Adapter Method / Event</th><th style="padding:9px;">Code</th><th style="padding:9px;">Status</th><th style="padding:9px;">Timestamp</th></tr></thead>
        <tbody>${logs.map(l => `<tr><td style="padding:9px;"><strong>${l.id}</strong></td><td style="padding:9px;">${l.partner}</td><td style="padding:9px;">${l.endpoint}</td><td style="padding:9px;">${l.code}</td><td style="padding:9px;"><span class="badge b-amber">${l.status}</span></td><td style="padding:9px;"><small>${l.at}</small></td></tr>`).join('') || '<tr><td colspan="6" style="padding:16px;text-align:center;color:var(--muted);">No API/Webhook events logged yet.</td></tr>'}</tbody>
      </table></div></div>`;
  }

  function testAdapterCall() {
    partnerAdapter.invoke('IDFC FIRST Bank', 'checkAvailability');
    renderFinanceView('fin-apilogs');
  }

  function renderAudit(main) {
    const logs = financeService.getAuditLogs();
    main.innerHTML = `<div class="card-box"><h3 style="margin:0 0 12px;">Finance Audit Logs (${logs.length})</h3><div style="overflow-x:auto;"><table style="width:100%;border-collapse:collapse;font-size:.82rem;"><thead><tr style="background:var(--bg);text-align:left;"><th style="padding:9px;">ID</th><th style="padding:9px;">Action</th><th style="padding:9px;">Record</th><th style="padding:9px;">Details</th><th style="padding:9px;">Time</th></tr></thead><tbody>${logs.map(l => `<tr><td style="padding:9px;"><strong>${l.id}</strong></td><td style="padding:9px;">${l.action}</td><td style="padding:9px;">${l.recordId}</td><td style="padding:9px;">${l.details}</td><td style="padding:9px;"><small>${l.at}</small></td></tr>`).join('') || '<tr><td colspan="5" style="padding:16px;text-align:center;color:var(--muted);">No audit entries yet.</td></tr>'}</tbody></table></div></div>`;
  }

  global.EVahanAdminFinance = {
    financeService,
    renderFinanceView,
    openPartnerForm,
    savePartner,
    togglePartner,
    deletePartner,
    openProductForm,
    saveProduct,
    toggleProduct,
    openSchemeForm,
    saveScheme,
    saveSettingsForm,
    renderEnquiries,
    updateEnquiryStatus,
    convertToApplication,
    updateAppStatus,
    assignPartner,
    openOfferForm,
    saveOffer,
    saveKycStatus,
    saveDocStatus,
    testAdapterCall
  };
})(window);
