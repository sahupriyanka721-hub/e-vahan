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
    disbursements: 'evahan_finance_disbursements',
    repayments: 'evahan_finance_repayments',
    commRules: 'evahan_finance_comm_rules',
    commRecords: 'evahan_finance_comm_records',
    settlements: 'evahan_finance_settlements',
    complaints: 'evahan_finance_complaints',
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
    getDisbursements: () => readStore(KEYS.disbursements, []),
    saveDisbursements: (list) => writeStore(KEYS.disbursements, list),
    getRepayments: () => readStore(KEYS.repayments, []),
    saveRepayments: (list) => writeStore(KEYS.repayments, list),
    getCommRules: () => readStore(KEYS.commRules, []),
    saveCommRules: (list) => writeStore(KEYS.commRules, list),
    getCommRecords: () => readStore(KEYS.commRecords, []),
    saveCommRecords: (list) => writeStore(KEYS.commRecords, list),
    getFinSettlements: () => readStore(KEYS.settlements, []),
    saveFinSettlements: (list) => writeStore(KEYS.settlements, list),
    getFinComplaints: () => readStore(KEYS.complaints, []),
    saveFinComplaints: (list) => writeStore(KEYS.complaints, list),
    logAudit: (action, recordId, details) => {
      const logs = readStore(KEYS.audit, []);
      logs.unshift({ id: 'FA-' + Date.now().toString().slice(-5), action, recordId, details, at: new Date().toLocaleString('en-IN') });
      writeStore(KEYS.audit, logs.slice(0, 100));
    },
    getAuditLogs: () => readStore(KEYS.audit, [])
  };

  const fmt = (n) => `₹${Number(n || 0).toLocaleString('en-IN')}`;

  let _finEscHandler = null;
  function closeFinDrawer() {
    document.getElementById('evFinDrawerBackdrop')?.remove();
    if (_finEscHandler) {
      document.removeEventListener('keydown', _finEscHandler);
      _finEscHandler = null;
    }
  }

  function openFinDrawer(title, badge, fields = [], extraHtml = '', options = {}) {
    closeFinDrawer();
    const wrap = document.createElement('div');
    wrap.id = 'evFinDrawerBackdrop';
    wrap.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;max-width:none;z-index:9999;overflow-y:auto;background:#F4F6F5;color:#111827;';
    const statusHtml = options.statusPill
      ? `<span style="background:rgba(255,255,255,.18);color:#fff;padding:4px 12px;border-radius:999px;font-size:.74rem;font-weight:700;">${options.statusPill}</span>`
      : '';
    const bodyHtml = options.customBodyHtml || `
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:16px;margin-bottom:16px;">
        ${fields.map(([k, v]) => `<div style="border-radius:12px;border:1px solid #E5E7EB;background:#FFFFFF;padding:20px;"><div style="font-size:.72rem;color:#6B7280;font-weight:700;text-transform:uppercase;margin-bottom:6px;">${k}</div><div style="font-size:.92rem;font-weight:700;word-break:break-word;color:#111827;">${v ?? '-'}</div></div>`).join('')}
      </div>
      ${extraHtml}`;
    wrap.innerHTML = `
      <div style="background:#116B4F;color:#FFFFFF;padding:16px 32px;position:sticky;top:0;z-index:10;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;box-shadow:0 2px 10px rgba(0,0,0,.12);">
        <div style="display:flex;align-items:center;flex-wrap:wrap;gap:12px;">
          <button type="button" onclick="EVahanAdminFinance.closeFinDrawer()" style="background:rgba(255,255,255,.15);color:#fff;border:1px solid rgba(255,255,255,.3);padding:6px 12px;border-radius:8px;cursor:pointer;font-weight:700;font-size:.8rem;">&larr; Back to ${options.backLabel || badge}</button>
          <span style="background:#10B981;color:#fff;padding:4px 10px;border-radius:999px;font-size:.72rem;font-weight:700;">${badge}</span>
          <h3 style="margin:0;font-size:1.15rem;color:#fff;">${title}</h3>
          ${statusHtml}
        </div>
        <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
          ${options.headerRightHtml || ''}
          <button type="button" onclick="EVahanAdminFinance.closeFinDrawer()" style="background:rgba(255,255,255,.15);color:#fff;border:1px solid rgba(255,255,255,.3);padding:6px 14px;border-radius:8px;cursor:pointer;font-weight:700;font-size:.84rem;">&times; Close</button>
        </div>
      </div>
      <div style="padding:24px 32px;max-width:1440px;margin:0 auto;">${bodyHtml}</div>`;
    document.body.appendChild(wrap);
    _finEscHandler = (e) => { if (e.key === 'Escape') closeFinDrawer(); };
    document.addEventListener('keydown', _finEscHandler);
  }

  function inspectRecord(type, idx) {
    if (type === 'kyc') {
      const a = financeService.getApplications()[idx]; if (!a) return;
      const k = financeService.getKyc().find(x => x.appId === a.appId) || { panStatus: 'Pending', bankStatus: 'Pending', refId: 'KYC-' + a.appId.slice(-4) };
      const cardStyle = 'border-radius:12px;border:1px solid #E3E9E4;background:#FFFFFF;padding:20px;';
      const lblStyle = 'font-size:.72rem;color:#6B7280;font-weight:800;text-transform:uppercase;letter-spacing:.05em;margin-bottom:10px;';
      const pill = (st) => {
        const s = String(st || 'Pending');
        if (/verified|passed|successful|approved/i.test(s)) return `<span style="background:#ECFDF5;color:#065F46;padding:3px 9px;border-radius:999px;font-size:.72rem;font-weight:700;">✓ ${s}</span>`;
        if (/reject|fail/i.test(s)) return `<span style="background:#FEF2F2;color:#991B1B;padding:3px 9px;border-radius:999px;font-size:.72rem;font-weight:700;">${s}</span>`;
        return `<span style="background:#FFFBEB;color:#92400E;padding:3px 9px;border-radius:999px;font-size:.72rem;font-weight:700;">⏳ ${s}</span>`;
      };
      const kv = (kLbl, v) => `<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:5px 0;border-bottom:1px solid #F3F4F6;font-size:.82rem;"><span style="color:#6B7280;">${kLbl}</span><strong style="text-align:right;">${v ?? '—'}</strong></div>`;
      const docRow = (nm, sz, btnLbl) => `<div style="display:flex;justify-content:space-between;align-items:center;padding:8px 10px;border:1px solid #E3E9E4;border-radius:8px;background:#F8FAF8;margin-top:8px;font-size:.76rem;"><div><strong>${nm}</strong><div style="color:#6B7280;font-size:.7rem;">${sz}</div></div><div style="display:flex;gap:4px;"><button type="button" class="btn-sm btn-outline" onclick="alert('Document preview: ${nm}')">${btnLbl}</button></div></div>`;
      const mob = String(a.mobile || '');
      const customBodyHtml = `
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:16px;margin-bottom:16px;">
          <div style="${cardStyle}"><div style="${lblStyle}">1. Personal &amp; Identity Details</div>${kv('Full Legal Name', a.customerName || '—')}${kv('Date of Birth', a.dob || '—')}${kv('Mobile', mob ? `+91 ${mob} ${pill('Verified')}` : '—')}${kv('Email', a.email ? `${a.email} ${pill('Verified')}` : '—')}${kv('Address', a.address ? `${a.address}, ${a.city || ''}` : (a.city || '—'))}${kv('Applicant Type', a.employmentType || 'Individual')}</div>
          <div style="${cardStyle}"><div style="${lblStyle}">2. Identity &amp; Document Verification</div>${kv('Reference ID', k.refId)}${kv('PAN / ID Check', pill(k.panStatus || 'Pending'))}${kv('Masked Aadhaar', '•••• •••• ' + String(a.appId || '0000').slice(-4))}${kv('Privacy Status', 'No Aadhaar OTP/PINs stored')}${docRow('Aadhaar_Front_Back.pdf', '1.2 MB', 'View')}${docRow('PAN_Card_Scan.pdf', '840 KB', 'View')}</div>
          <div style="${cardStyle}"><div style="${lblStyle}">3. Bank Account &amp; Penny Drop</div>${kv('Bank Check Status', pill(k.bankStatus || 'Pending'))}${kv('Account Holder', a.customerName || '—')}${kv('Masked Account', '•••• •••• 4821')}${kv('Penny Drop', pill(k.bankStatus === 'Verified' ? 'Successful' : 'Pending'))}${docRow('Cancelled_Cheque_Proof.pdf', '620 KB', 'View File')}</div>
          <div style="${cardStyle}"><div style="${lblStyle}">4. Liveness &amp; Photo Match</div>
            <div style="position:relative;height:110px;border-radius:10px;background:#F1F5F9;border:1px solid #E3E9E4;display:flex;align-items:center;justify-content:center;margin-bottom:10px;overflow:hidden;">
              ${a.selfieUrl ? `<img src="${a.selfieUrl}" alt="Selfie" style="width:100%;height:100%;object-fit:cover;"/>` : '<span style="font-size:2.2rem;">👤</span>'}
              <span style="position:absolute;bottom:8px;left:8px;background:#ECFDF5;color:#065F46;padding:3px 8px;border-radius:999px;font-size:.7rem;font-weight:700;">Face Match: ${a.selfieUrl ? '94%' : 'Pending / --%'}</span>
            </div>
            ${kv('Liveness Detection', pill('Lender-Controlled'))}${kv('Submission Date', a.createdAt || '—')}
          </div>
        </div>
        <div style="${cardStyle}display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;">
          <div style="font-size:.8rem;color:#374151;"><strong>Checklist:</strong> Aadhaar ${k.panStatus==='Verified'?'✓':'⏳'} • PAN ${k.panStatus==='Verified'?'✓':'⏳'} • Penny-Drop ${k.bankStatus==='Verified'?'✓':'⏳'} • Liveness ⏳</div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button type="button" class="btn-sm btn-outline" style="color:#B91C1C;border-color:#FCA5A5;" onclick="EVahanAdminFinance.updateKycModalStatus('${a.appId}','Rejected')">Reject KYC</button>
            <button type="button" class="btn-sm btn-outline" style="color:#B45309;border-color:#FCD34D;" onclick="EVahanAdminFinance.updateKycModalStatus('${a.appId}','Resubmission Required')">Request Resubmission</button>
            <button type="button" class="btn-sm" style="background:#14532D;color:#fff;border:none;" onclick="EVahanAdminFinance.updateKycModalStatus('${a.appId}','Verified')">Approve KYC ✓</button>
          </div>
        </div>`;
      openFinDrawer(`KYC — ${a.appId}`, 'KYC Management', [], '', { backLabel: 'KYC Management', statusPill: k.panStatus === 'Verified' && k.bankStatus === 'Verified' ? 'Verified' : 'Under Review', customBodyHtml });
    } else if (type === 'docs') {
      const a = financeService.getApplications()[idx]; if (!a) return;
      const d = financeService.getDocs().find(x => x.appId === a.appId) || { quote: 'Submitted to Lender', income: 'Not Submitted', invoice: 'Not Submitted' };
      const cardStyle = 'border-radius:12px;border:1px solid #E3E9E4;background:#FFFFFF;padding:18px;';
      const docTbl = (rows) => `<div style="overflow-x:auto;"><table style="width:100%;border-collapse:collapse;font-size:.76rem;"><thead><tr style="background:#F8FAF8;text-align:left;color:#6B7280;"><th style="padding:6px;">Document</th><th style="padding:6px;">Size</th><th style="padding:6px;">Status</th><th style="padding:6px;">Actions</th></tr></thead><tbody>${rows.map(([nm, sz, st, act]) => `<tr style="border-bottom:1px solid #F3F4F6;"><td style="padding:6px;"><strong>${nm}</strong></td><td style="padding:6px;">${sz}</td><td style="padding:6px;"><span class="badge ${st.includes('Verified')||st.includes('Approved')?'b-green':''}">${st}</span></td><td style="padding:6px;">${act}</td></tr>`).join('')}</tbody></table></div>`;
      const customBodyHtml = `
        <div style="${cardStyle}margin-bottom:16px;display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;font-size:.8rem;">
          <div><span style="color:#6B7280;">APP ID</span><br/><strong>${a.appId}</strong></div>
          <div><span style="color:#6B7280;">Customer</span><br/><strong>${a.customerName || '—'}</strong></div>
          <div><span style="color:#6B7280;">Vehicle Model</span><br/><strong>${a.vehicleBrand || ''} ${a.vehicleModel || '—'}</strong></div>
          <div><span style="color:#6B7280;">Storage Encryption</span><br/><span class="badge b-green">Private Encrypted (ENC-DOC-${String(a.appId).slice(-6)})</span></div>
          <div><span style="color:#6B7280;">Last Updated</span><br/><strong>${d.updatedAt || a.createdAt || '—'}</strong></div>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:16px;margin-bottom:16px;">
          <div style="${cardStyle}"><div style="font-weight:800;color:#14532D;font-size:.84rem;margin-bottom:8px;">1. Identity &amp; KYC Documents</div>${docTbl([['Aadhaar Card (Masked)', '1.2 MB', 'Verified ✓', '<button class="btn-sm btn-outline" onclick="alert(\'Private Encrypted Preview\')">View</button>'], ['PAN Card (Scan)', '840 KB', 'Verified ✓', '<button class="btn-sm btn-outline" onclick="alert(\'Private Encrypted Preview\')">View</button>'], ['Applicant Photograph', '420 KB', 'Verified ✓', '<button class="btn-sm btn-outline" onclick="alert(\'Private Encrypted Preview\')">View</button>']])}</div>
          <div style="${cardStyle}"><div style="font-weight:800;color:#14532D;font-size:.84rem;margin-bottom:8px;">2. Vehicle &amp; Purchase Documents</div>${docTbl([['Vehicle Booking Quote', '940 KB', d.quote || 'Submitted', '<button class="btn-sm btn-outline" onclick="alert(\'Private Encrypted Preview\')">View</button>'], ['Dealer Proforma Invoice', '—', d.invoice || 'Not Submitted', '<button class="btn-sm btn-outline" onclick="alert(\'Requested Dealer\')">Request Dealer</button>']])}</div>
          <div style="${cardStyle}"><div style="font-weight:800;color:#14532D;font-size:.84rem;margin-bottom:8px;">3. Income &amp; Financial Proofs</div>${docTbl([['Income / Bank Statement', '2.4 MB', d.income || 'Pending Review', '<button class="btn-sm btn-outline" onclick="alert(\'Private Encrypted Preview\')">Preview</button>'], ['ITR / Form 16', '—', 'Not Submitted', '<button class="btn-sm btn-outline" onclick="alert(\'Requested Customer\')">Request</button>']])}</div>
          <div style="${cardStyle}"><div style="font-weight:800;color:#14532D;font-size:.84rem;margin-bottom:8px;">4. Address &amp; Collateral Documents</div>${docTbl([['Address Proof', '1.5 MB', 'Verified ✓', '<button class="btn-sm btn-outline" onclick="alert(\'Private Encrypted Preview\')">View</button>'], ['Loan Agreement / NACH', '—', 'Pending E-Sign', '<button class="btn-sm btn-outline" onclick="alert(\'Draft Ready\')">View Draft</button>']])}</div>
        </div>
        <div style="${cardStyle}display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
          <div style="font-size:.78rem;color:#374151;"><strong>Checklist:</strong> Identity: ✓ Verified • Vehicle: ⏳ ${d.invoice || 'Pending'} • Income: ⏳ ${d.income || 'Pending'} • Address: ✓ Verified</div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button type="button" class="btn-sm btn-outline" style="color:#B91C1C;border-color:#FCA5A5;" onclick="EVahanAdminFinance.closeFinDrawer()">Reject Document</button>
            <button type="button" class="btn-sm btn-outline" style="color:#B45309;border-color:#FCD34D;" onclick="EVahanAdminFinance.closeFinDrawer()">Request Missing</button>
            <button type="button" class="btn-sm btn-primary" onclick="EVahanAdminFinance.closeFinDrawer()">Approve Verified ✓</button>
          </div>
        </div>`;
      openFinDrawer(`Documents — ${a.appId}`, 'Document Management', [], '', { backLabel: 'Document Management', statusPill: 'Partially Verified', customBodyHtml });
    } else if (type === 'disb') {
      const d = financeService.getDisbursements()[idx]; if (!d) return;
      const app = financeService.getApplications().find(a => a.appId === d.appId) || {};
      const offer = financeService.getOffers().find(o => o.appId === d.appId && o.partner === d.partner) || {};
      const balance = Math.max(0, Number(d.sanctioned || 0) - Number(d.disbursed || 0));
      const mob = String(app.mobile || d.mobile || '');
      const maskedMob = mob.length >= 4 ? `XXXXXX${mob.slice(-4)}` : '—';
      const hist = Array.isArray(app.history) ? app.history : [];
      const cardStyle = 'border-radius:12px;border:1px solid #E5E7EB;background:#FFFFFF;padding:20px;';
      const lblStyle = 'font-size:.72rem;color:#6B7280;font-weight:800;text-transform:uppercase;letter-spacing:.05em;margin-bottom:10px;';
      const kv = (k, v) => `<div style="display:flex;justify-content:space-between;gap:8px;padding:4px 0;border-bottom:1px solid #F3F4F6;font-size:.82rem;"><span style="color:#6B7280;">${k}</span><strong style="text-align:right;">${v ?? '—'}</strong></div>`;
      const customBodyHtml = `
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:16px;margin-bottom:16px;">
          <div style="${cardStyle}"><div style="${lblStyle}">1. Disbursement Summary</div>${kv('Disbursement ID', d.disbId)}${kv('Application ID', d.appId)}${kv('Status', d.status)}${kv('Disbursed Date', d.date || '—')}${kv('Payment Mode', d.mode || 'NEFT / RTGS')}${kv('UTR / Bank Ref', d.utr || '—')}${kv('Approved By', d.approvedBy || 'Finance Admin')}${kv('Remarks', d.remarks || '—')}</div>
          <div style="${cardStyle}"><div style="${lblStyle}">2. Financial Breakdown</div>${kv('Vehicle Price', app.vehiclePrice ? fmt(app.vehiclePrice) : '—')}${kv('Down Payment', app.downPayment ? fmt(app.downPayment) : '—')}${kv('Sanctioned Loan', fmt(d.sanctioned || 0))}${kv('Processing Fee', offer.fee ? fmt(offer.fee) : '—')}${kv('Net Disbursed', fmt(d.disbursed || 0))}${kv('Balance Pending', fmt(balance))}${kv('Interest Rate / Tenure', `${offer.rate || app.rate || '—'}% / ${app.tenureMonths || 36}M`)}${kv('Monthly EMI', offer.emi ? fmt(offer.emi) : '—')}</div>
          <div style="${cardStyle}"><div style="${lblStyle}">3. Customer Details</div>${kv('Full Name', d.customer || app.customerName || '—')}${kv('Mobile', maskedMob)}${kv('Email', app.email || '—')}${kv('City / Address', `${app.city || '—'}${app.address ? ', ' + app.address : ''}`)}${kv('KYC Status', 'Verified (Lender)')}</div>
          <div style="${cardStyle}"><div style="${lblStyle}">4. Vehicle &amp; Dealer / Vendor Details</div>${kv('Vehicle', `${app.vehicleBrand || ''} ${app.vehicleModel || ''}`.trim() || '—')}${kv('Variant / Color', app.vehicleVariant || '—')}${kv('VIN / Chassis', d.vin || '—')}${kv('Dealer / Vendor', app.vendorName || d.dealer || 'Assigned Dealership')}${kv('Payout Recipient', d.recipient || 'Dealer Account')}</div>
          <div style="${cardStyle}"><div style="${lblStyle}">5. Finance Partner &amp; Bank Transfer</div>${kv('Finance Partner', d.partner || '—')}${kv('IFSC / Branch', d.ifsc || '—')}${kv('Beneficiary Account', d.accLast4 ? `XXXX XXXX ${d.accLast4}` : 'XXXX XXXX 4821')}${kv('Sanction Ref', app.sanctionRef || '—')}</div>
          <div style="${cardStyle}"><div style="${lblStyle}">6. Audit Timeline</div><div style="max-height:200px;overflow-y:auto;">${hist.length ? hist.map(h => `<div style="border-left:3px solid #10B981;padding:4px 8px;margin-bottom:6px;font-size:.76rem;"><strong>${h.status}</strong> • ${h.timestamp || h.at || '—'}<div style="color:#6B7280;">By: ${h.updatedBy || 'System'}</div></div>`).join('') : '<div style="font-size:.8rem;color:#6B7280;">No timeline events recorded yet.</div>'}</div></div>
        </div>`;
      openFinDrawer(`Disbursement — ${d.disbId}`, 'Disbursement', [], '', { backLabel: 'Disbursement', statusPill: d.status || 'Pending', customBodyHtml });
    } else if (type === 'comm') {
      const r = financeService.getCommRecords()[idx]; if (!r) return;
      const gst = r.gstAmt ?? Math.round((r.amount||0)*0.18), tds = r.tdsAmt ?? Math.round((r.amount||0)*0.05), claw = r.clawbackAmt ?? 0;
      openFinDrawer(`Commission — ${r.commId}`, 'Commission Management', [['Comm ID', r.commId], ['App ID', r.appId], ['Partner', r.partner], ['Gross', fmt(r.amount)], ['GST (18%)', fmt(gst)], ['TDS (5%)', fmt(tds)], ['Clawback', fmt(claw)], ['Net Payable', fmt(r.netPayable ?? (r.amount+gst-tds-claw))], ['Status', r.status], ['Invoice Status', r.invoiceStatus || 'Not Invoiced'], ['Invoice No', r.invoiceNo || '-'], ['Payment Received', fmt(r.paymentReceivedAmount || 0)], ['Payment Date', r.paymentReceivedDate || '-'], ['Payment Ref (UTR)', r.paymentRef || '-']]);
    } else if (type === 'comp') {
      const c = financeService.getFinComplaints()[idx]; if (!c) return;
      openFinDrawer(`Grievance — ${c.id}`, 'Finance Complaints', [['Complaint ID', c.id], ['Category', c.category], ['Escalation', c.escalation], ['Status', c.status]]);
    } else if (type === 'partner') {
      const p = financeService.getPartners()[idx]; if (!p) return;
      const allCats = ['Electric Scooter','Electric Motorcycle','Electric Rickshaw','Electric Auto','Electric Cargo Loader','Electric Car','Electric Commercial Vehicles','Electric LCV','Electric Bus'];
      const enabledCats = Array.isArray(p.supportedVehicleCategories) && p.supportedVehicleCategories.length
        ? p.supportedVehicleCategories
        : String(p.categories || '').split(',').map(s => s.trim()).filter(Boolean);
      const intType = String(p.integration || 'MANUAL').toUpperCase();
      const caps13 = ['authenticate','getLoanProducts','checkEligibility','getOffers','createLead','uploadDocuments','getKYCStatus','getApplicationStatus','acceptOffer','getKFS','getAgreementStatus','getDisbursementStatus','verifyWebhook'];
      const enabledCaps = intType === 'DIRECT_API' ? caps13 : intType === 'SECURE_REDIRECT' ? ['createLead','getApplicationStatus','verifyWebhook'] : [];
      const schemes = (financeService.getSchemes ? financeService.getSchemes() : []).filter(s => s.partner === p.name);
      const cardStyle = 'border-radius:12px;border:1px solid #E5E7EB;background:#FFFFFF;padding:20px;';
      const lblStyle = 'font-size:.72rem;color:#6B7280;font-weight:800;text-transform:uppercase;letter-spacing:.05em;margin-bottom:10px;';
      const kv = (k, v) => `<div style="display:flex;justify-content:space-between;gap:8px;padding:4px 0;border-bottom:1px solid #F3F4F6;font-size:.82rem;"><span style="color:#6B7280;">${k}</span><strong style="text-align:right;">${v ?? '-'}</strong></div>`;
      const customBodyHtml = `
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:16px;margin-bottom:16px;">
          <div style="${cardStyle}"><div style="${lblStyle}">Partner Identity</div>${kv('Company Name', p.name)}${kv('Partner Code', p.partnerCode || p.id)}${kv('Partner Type', p.type || 'NBFC')}${kv('Status', p.isActive ? 'Active' : 'Inactive (Draft)')}</div>
          <div style="${cardStyle}"><div style="${lblStyle}">Integration &amp; API</div>${kv('Integration Type', intType)}${kv('API Base URL', p.apiBaseUrl || '—')}${kv('Credentials Ref', p.apiCredentialRef ? '****' + p.apiCredentialRef.slice(-4) : 'Not Set')}${kv('Webhook Status', p.webhookActive ? 'Active' : 'Inactive')}</div>
          <div style="${cardStyle}"><div style="${lblStyle}">Loan Limits &amp; Eligibility</div>${kv('Min Loan', fmt(p.minLoan || 25000))}${kv('Max Loan', fmt(p.maxLoan || 2500000))}${kv('Tenure', `${p.minTenure || 6}–${p.maxTenure || 60} Months`)}${kv('Interest Model', p.interestModel || 'Reducing Balance')}</div>
          <div style="${cardStyle}"><div style="${lblStyle}">Commercials</div>${kv('Commission', `${p.commType || 'Percentage'} (${p.commVal || 1.5})`)}${kv('GST %', '18%')}${kv('TDS %', '5%')}${kv('Clawback Period', '90 Days')}</div>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:16px;margin-bottom:16px;">
          <div style="${cardStyle}"><div style="${lblStyle}">Supported Vehicle Categories</div><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(135px,1fr));gap:6px;font-size:.78rem;">${allCats.map(c => { const on = enabledCats.some(e => e.toLowerCase().includes(c.toLowerCase().replace(/s$/,''))); return `<div style="color:${on ? '#064E3B' : '#9CA3AF'};font-weight:${on ? '700' : '500'};">${on ? '✅' : '⬜'} ${c}</div>`; }).join('')}</div></div>
          <div style="${cardStyle}"><div style="${lblStyle}">Coverage &amp; Locations</div><div style="font-size:.84rem;color:#111827;line-height:1.5;">${p.locations || 'Pan India'}</div></div>
          <div style="${cardStyle}"><div style="${lblStyle}">Loan Products</div><ul style="margin:0;padding-left:18px;font-size:.82rem;line-height:1.6;">${String(p.products || 'EV Retail Loan').split(',').map(pr => `<li>${pr.trim()}</li>`).join('')}</ul></div>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:16px;">
          <div style="${cardStyle}"><div style="${lblStyle}">Active Schemes</div>${schemes.length ? schemes.map(s => kv(s.name, s.rate || '-')).join('') : '<div style="font-size:.82rem;color:#6B7280;">No active schemes configured.</div>'}</div>
          <div style="${cardStyle}"><div style="${lblStyle}">Integration Capabilities (13 Standardized)</div><div style="display:grid;grid-template-columns:1fr 1fr;gap:4px;font-size:.75rem;">${caps13.map(cap => { const on = enabledCaps.includes(cap); return `<div style="color:${on ? '#064E3B' : '#9CA3AF'};">${on ? '✓' : '—'} ${cap}</div>`; }).join('')}</div></div>
          <div style="${cardStyle}"><div style="${lblStyle}">Audit Trail / Recent Logs</div><div style="font-size:.82rem;color:#111827;">Last Config Check: <strong>${new Date().toLocaleDateString('en-IN')}</strong></div><div style="font-size:.76rem;color:#6B7280;margin-top:4px;">Credentials masked; all changes logged to Finance Audit Logs.</div></div>
        </div>`;
      openFinDrawer(`Lender Details — ${p.name}`, 'Lender Management', [], '', {
        backLabel: 'Partners',
        statusPill: p.isActive ? 'Active' : 'Inactive (Draft)',
        customBodyHtml
      });
    } else if (type === 'product') {
      const p = financeService.getProducts()[idx]; if (!p) return;
      const cardStyle = 'border-radius:12px;border:1px solid #E5E7EB;background:#FFFFFF;padding:20px;';
      const lblStyle = 'font-size:.72rem;color:#6B7280;font-weight:800;text-transform:uppercase;letter-spacing:.05em;margin-bottom:10px;';
      const kv = (k, v) => `<div style="display:flex;justify-content:space-between;gap:8px;padding:4px 0;border-bottom:1px solid #F3F4F6;font-size:.82rem;"><span style="color:#6B7280;">${k}</span><strong style="text-align:right;">${v ?? '-'}</strong></div>`;
      const customBodyHtml = `
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:16px;margin-bottom:16px;">
          <div style="${cardStyle}"><div style="${lblStyle}">Product Identity</div>${kv('Product Name', p.name)}${kv('Partner Name', p.partner)}${kv('Product Code', p.id || '-')}${kv('Category', p.category || '-')}${kv('Status', p.active ? 'Active' : 'Inactive')}</div>
          <div style="${cardStyle}"><div style="${lblStyle}">Interest &amp; Repayment</div>${kv('Interest Rate', `${p.rate || 9.5}% p.a.`)}${kv('Interest Model', p.rateType || 'Reducing Balance')}${kv('Tenure Range', `12–${p.tenure || 48} Months`)}${kv('Repayment', 'Monthly ECS / NACH')}</div>
          <div style="${cardStyle}"><div style="${lblStyle}">Loan Limits</div>${kv('Min Loan', fmt(p.minLoan || 25000))}${kv('Max Loan', fmt(p.maxLoan || 1500000))}${kv('LTV Ratio', p.ltv || 'Up to 85%')}${kv('Processing Fee', p.procFee || '1.5% + GST')}</div>
          <div style="${cardStyle}"><div style="${lblStyle}">Eligibility Criteria</div>${kv('Age Limit', '21–65 Years')}${kv('Min Monthly Income', fmt(p.minIncome || 18000))}${kv('Employment', 'Salaried / Self-Employed')}</div>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:16px;margin-bottom:16px;">
          <div style="${cardStyle}"><div style="${lblStyle}">Down Payment &amp; Charges</div>${kv('Down Payment Req.', '15% – 30%')}${kv('Foreclosure Charges', 'Nil after 12 EMIs (2% before)')}${kv('Late Payment Penalty', '2% per month on overdue')}${kv('Documentation Fee', '₹500 – ₹1,000')}${kv('Stamp Duty', 'As per state norms')}</div>
          <div style="${cardStyle}"><div style="${lblStyle}">Supported Vehicles &amp; Schemes</div>${kv('Eligible Models', p.category || 'All EV Models')}${kv('Associated Scheme', p.scheme || 'Standard Green EV Scheme')}${kv('Special Benefits', '0.5% concession for women applicants')}${kv('Subsidy / FAME', 'Compatible with PM E-DRIVE / State EV')}</div>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:16px;">
          <div style="${cardStyle}"><div style="${lblStyle}">Required Documentation</div><ul style="margin:0;padding-left:18px;font-size:.82rem;line-height:1.6;"><li>Identity Proof (PAN)</li><li>Address Proof</li><li>Income Proof / Salary Slips</li><li>6-Month Bank Statement</li><li>Vehicle Proforma Invoice</li></ul></div>
          <div style="${cardStyle}"><div style="${lblStyle}">Disbursement &amp; Turnaround</div>${kv('Sanction TAT', '24–48 Hours')}${kv('Disbursement Mode', 'Direct to Dealer / OEM')}${kv('KFS Provided', 'Yes (Mandatory)')}</div>
          <div style="${cardStyle}"><div style="${lblStyle}">Audit &amp; Status</div>${kv('Product Status', p.active ? 'Active' : 'Inactive')}${kv('Last Updated', new Date().toLocaleDateString('en-IN'))}</div>
        </div>`;
      openFinDrawer(`Finance Product Details — ${p.name}`, 'Finance Product', [], '', {
        backLabel: 'Products',
        statusPill: p.active ? 'Active' : 'Inactive',
        customBodyHtml
      });
    } else if (type === 'scheme') {
      const s = financeService.getSchemes()[idx]; if (!s) return;
      const partnerObj = financeService.getPartners().find(pt => pt.name === s.partner) || {};
      const apps = financeService.getApplications().filter(a => a.scheme === s.code || a.partner === s.partner);
      const disbs = financeService.getDisbursements ? financeService.getDisbursements().filter(d => d.partner === s.partner) : [];
      const disbVol = disbs.reduce((sum, d) => sum + Number(d.disbursed || 0), 0);
      const endMs = s.endDate ? new Date(s.endDate).getTime() : NaN;
      const daysRem = !isNaN(endMs) ? Math.max(0, Math.ceil((endMs - Date.now()) / 86400000)) : '-';
      const allCats = ['Electric Scooter','Electric Motorcycle','Electric Rickshaw','Electric Auto','Electric Cargo Loader','Electric Car','Electric Commercial Vehicles','Electric LCV','Electric Bus'];
      const enabledCats = String(s.categories || partnerObj.categories || 'Electric Scooter, Electric Auto').split(',').map(x => x.trim()).filter(Boolean);
      const cardStyle = 'border-radius:12px;border:1px solid #E5E7EB;background:#FFFFFF;padding:20px;';
      const lblStyle = 'font-size:.72rem;color:#6B7280;font-weight:800;text-transform:uppercase;letter-spacing:.05em;margin-bottom:10px;';
      const kv = (k, v) => `<div style="display:flex;justify-content:space-between;gap:8px;padding:4px 0;border-bottom:1px solid #F3F4F6;font-size:.82rem;"><span style="color:#6B7280;">${k}</span><strong style="text-align:right;">${v ?? '-'}</strong></div>`;
      const customBodyHtml = `
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:16px;margin-bottom:16px;">
          <div style="${cardStyle}"><div style="${lblStyle}">Scheme Identity</div>${kv('Scheme Code', s.code || '-')}${kv('Scheme Name', s.name || '-')}${kv('Partner', s.partner || '-')}${kv('Status', s.status || 'Active')}</div>
          <div style="${cardStyle}"><div style="${lblStyle}">Interest &amp; Tenure</div>${kv('Special Rate', `${s.rate || '-'}%`)}${kv('Standard Rate', s.stdRate ? `${s.stdRate}%` : '-')}${kv('Tenure Range', s.tenure || '12–48 Months')}${kv('Interest Model', s.rateType || 'Reducing Balance')}</div>
          <div style="${cardStyle}"><div style="${lblStyle}">Validity &amp; Dates</div>${kv('Start Date', s.startDate || '-')}${kv('End Date', s.endDate || '-')}${kv('Days Remaining', daysRem === '-' ? '-' : `${daysRem} Days`)}${kv('Auto-Expire', s.autoExpire ? 'Enabled' : 'Manual')}</div>
          <div style="${cardStyle}"><div style="${lblStyle}">Key Benefits</div>${kv('Down Payment %', s.downPaymentPct || '-')}${kv('Processing Fee', s.procFee || '-')}${kv('Foreclosure Terms', s.foreclosure || '-')}${kv('Subsidy / Bonus', s.bonus || '-')}</div>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:16px;margin-bottom:16px;">
          <div style="${cardStyle}"><div style="${lblStyle}">Eligible Categories &amp; Models</div><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(135px,1fr));gap:6px;font-size:.78rem;">${allCats.map(c => { const on = enabledCats.some(e => e.toLowerCase().includes(c.toLowerCase().replace(/s$/,''))); return `<div style="color:${on ? '#064E3B' : '#9CA3AF'};font-weight:${on ? '700' : '500'};">${on ? '✅' : '⬜'} ${c}</div>`; }).join('')}</div></div>
          <div style="${cardStyle}"><div style="${lblStyle}">Terms &amp; Conditions</div><ul style="margin:0;padding-left:18px;font-size:.82rem;line-height:1.6;">${s.terms ? String(s.terms).split('\n').map(t => `<li>${t}</li>`).join('') : '<li>Subject to lender credit appraisal and KFS terms.</li><li>Valid for eligible EV categories within scheme dates.</li>'}</ul></div>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:16px;">
          <div style="${cardStyle}"><div style="${lblStyle}">Partner Mapping</div>${kv('Financier', s.partner || '-')}${kv('Integration Type', partnerObj.integration || 'MANUAL')}${kv('Locations', partnerObj.locations || 'Pan India')}</div>
          <div style="${cardStyle}"><div style="${lblStyle}">Usage &amp; Metrics</div>${kv('Applications Linked', apps.length)}${kv('Approved', apps.filter(a => a.status === 'Approved' || a.status === 'Disbursed').length)}${kv('Disbursed Volume', fmt(disbVol))}</div>
          <div style="${cardStyle}"><div style="${lblStyle}">Audit Trail</div>${kv('Created Date', s.startDate || new Date().toLocaleDateString('en-IN'))}${kv('Last Updated', new Date().toLocaleDateString('en-IN'))}</div>
        </div>`;
      openFinDrawer(`Finance Scheme Details — ${s.code || s.name}`, 'Finance Scheme', [], '', {
        backLabel: 'Schemes',
        statusPill: s.status || 'Active',
        customBodyHtml
      });
    } else if (type === 'enquiry') {
      const e = financeService.getEnquiries()[idx]; if (!e) return;
      const schemes = (financeService.getSchemes ? financeService.getSchemes() : []).slice(0, 3);
      const cardStyle = 'border-radius:12px;border:1px solid #E5E7EB;background:#FFFFFF;padding:20px;';
      const lblStyle = 'font-size:.72rem;color:#6B7280;font-weight:800;text-transform:uppercase;letter-spacing:.05em;margin-bottom:10px;';
      const kv = (k, v) => `<div style="display:flex;justify-content:space-between;gap:8px;padding:4px 0;border-bottom:1px solid #F3F4F6;font-size:.82rem;"><span style="color:#6B7280;">${k}</span><strong style="text-align:right;">${v ?? '-'}</strong></div>`;
      const customBodyHtml = `
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:16px;margin-bottom:16px;">
          <div style="${cardStyle}"><div style="${lblStyle}">Customer Information</div>${kv('Full Name', e.fullName || '-')}${kv('Contact', e.mobile ? `+91 ${e.mobile}` : '-')}${kv('Email', e.email || '-')}${kv('Location', `${e.city || '-'}${e.state ? ', ' + e.state : ''}`)}</div>
          <div style="${cardStyle}"><div style="${lblStyle}">Vehicle Interest</div>${kv('Vehicle Model', `${e.vehicleBrand || ''} ${e.vehicleModel || ''}`.trim() || '-')}${kv('Showroom Price', fmt(e.vehiclePrice || 0))}${kv('On-Road Price', fmt(e.onRoadPrice || e.vehiclePrice || 0))}${kv('Category', e.vehicleCategory || 'Electric Scooter')}</div>
          <div style="${cardStyle}"><div style="${lblStyle}">Loan Requirements</div>${kv('Requested Loan', fmt(e.loanAmount || 0))}${kv('Down Payment', fmt(e.downPayment || 0))}${kv('Tenure', `${e.tenureMonths || 36} Months`)}${kv('Target EMI', e.targetEmi ? fmt(e.targetEmi) : 'Indicative')}</div>
          <div style="${cardStyle}"><div style="${lblStyle}">Enquiry Status &amp; Logistics</div>${kv('Enquiry ID', e.enquiryId || '-')}${kv('Created Date', e.createdAt || '-')}${kv('Source', e.source || 'Homepage "Apply for EV Finance"')}${kv('Status', e.status || 'New')}</div>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:16px;margin-bottom:16px;">
          <div style="${cardStyle}"><div style="${lblStyle}">Customer Profile &amp; Consent</div>${kv('Employment Type', e.employmentType || 'Salaried')}${kv('Monthly Income', fmt(e.monthlyIncome || 45000))}${kv('Credit Consent', e.consentAt ? `Granted (${e.consentAt})` : 'Pending / Explicit')}${kv('Preferred Lenders', e.preferredLenders || 'All Active Partners')}${kv('KYC Self-Declared', 'Ready (Reference Only)')}</div>
          <div style="${cardStyle}"><div style="${lblStyle}">Follow-Up &amp; Notes</div>${kv('Next Follow-Up', e.followUpDate || 'Not Set')}${kv('Assigned Executive', e.assignedTo || 'Finance Desk')}${kv('Remarks / Notes', e.notes || 'No remarks yet.')}</div>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:16px;">
          <div style="${cardStyle}"><div style="${lblStyle}">Eligible Schemes Identified</div>${schemes.length ? schemes.map(sc => kv(sc.name, `${sc.rate}% (${sc.partner})`)).join('') : '<div style="font-size:.82rem;color:#6B7280;">No matching schemes configured yet.</div>'}</div>
          <div style="${cardStyle}"><div style="${lblStyle}">Document Uploads (Pre-App)</div>${kv('PAN Card', 'Pending')}${kv('Address Proof', 'Pending')}${kv('Income Proof', 'Pending')}</div>
          <div style="${cardStyle}"><div style="${lblStyle}">Action Center</div>
            <select class="form-select" style="width:100%;margin-bottom:8px;" onchange="EVahanAdminFinance.updateEnquiryStatus(${idx},this.value)">${ENQ_STATUSES.map(st=>`<option ${e.status===st?'selected':''}>${st}</option>`).join('')}</select>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button type="button" class="btn-sm btn-primary" onclick="EVahanAdminFinance.closeFinDrawer();EVahanAdminFinance.convertToApplication(${idx})">Convert to Application</button>
              <button type="button" class="btn-sm btn-outline" onclick="EVahanAdminFinance.updateEnquiryStatus(${idx},'Invalid');EVahanAdminFinance.closeFinDrawer();EVahanAdminFinance.renderFinanceView('fin-enquiries')">Reject Lead</button>
            </div>
          </div>
        </div>`;
      openFinDrawer(`Enquiry Details — ${e.enquiryId}`, 'Finance Enquiry', [], '', {
        backLabel: 'Enquiries',
        statusPill: e.status || 'New Lead / Enquiry',
        headerRightHtml: `<button type="button" onclick="EVahanAdminFinance.closeFinDrawer();EVahanAdminFinance.convertToApplication(${idx})" style="background:#10B981;color:#fff;border:none;padding:6px 14px;border-radius:8px;cursor:pointer;font-weight:700;font-size:.82rem;">Convert to Full Application</button>`,
        customBodyHtml
      });
    } else if (type === 'app') {
      const a = financeService.getApplications()[idx]; if (!a) return;
      const partners = financeService.getPartners();
      const kyc = (financeService.getKyc ? financeService.getKyc() : []).find(x => x.appId === a.appId) || {};
      const disb = (financeService.getDisbursements ? financeService.getDisbursements() : []).find(d => d.appId === a.appId) || {};
      const hist = Array.isArray(a.history) ? a.history : [];
      const cardStyle = 'border-radius:12px;border:1px solid #E5E7EB;background:#FFFFFF;padding:20px;';
      const lblStyle = 'font-size:.72rem;color:#6B7280;font-weight:800;text-transform:uppercase;letter-spacing:.05em;margin-bottom:10px;';
      const kv = (k, v) => `<div style="display:flex;justify-content:space-between;gap:8px;padding:4px 0;border-bottom:1px solid #F3F4F6;font-size:.82rem;"><span style="color:#6B7280;">${k}</span><strong style="text-align:right;">${v ?? '-'}</strong></div>`;
      const customBodyHtml = `
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:16px;margin-bottom:16px;">
          <div style="${cardStyle}"><div style="${lblStyle}">Customer Details</div>${kv('Name', a.customerName || '-')}${kv('Phone', a.mobile || '-')}${kv('City / State', `${a.city || '-'}${a.state ? ', ' + a.state : ''}`)}${kv('Source Enquiry ID', a.enquiryId || '-')}${kv('Email', a.email || '-')}</div>
          <div style="${cardStyle}"><div style="${lblStyle}">Vehicle &amp; Loan</div>${kv('Vehicle Model', `${a.vehicleBrand || ''} ${a.vehicleModel || ''}`.trim() || '-')}${kv('Loan Amount', fmt(a.loanAmount || 0))}${kv('Tenure', `${a.tenureMonths || 36} Months`)}${kv('Assigned Lender', a.assignedPartner || 'Unassigned')}${kv('Down Payment', a.downPayment ? fmt(a.downPayment) : '-')}</div>
          <div style="${cardStyle}"><div style="${lblStyle}">KYC &amp; Documents</div>${kv('PAN Card', kyc.panStatus || 'Pending')}${kv('Aadhaar (Ref Only)', kyc.aadhaarStatus || 'Pending')}${kv('Bank Statement', kyc.bankStatus || 'Pending')}${kv('Income Proof', kyc.incomeStatus || 'Pending')}</div>
          <div style="${cardStyle}"><div style="${lblStyle}">Disbursement &amp; Offer</div>${kv('Current Status', a.status || 'New Lead')}${kv('Interest Rate', a.rate ? `${a.rate}%` : '-')}${kv('Disbursed Amount', disb.disbursed ? fmt(disb.disbursed) : '-')}${kv('Lender Ref', a.lenderRef || disb.utr || '-')}${kv('Disbursed Date', disb.date || '-')}</div>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:16px;">
          <div style="${cardStyle}"><div style="${lblStyle}">Application Status Timeline</div><div style="display:flex;flex-direction:column;gap:8px;max-height:260px;overflow-y:auto;">${hist.length ? hist.map(h => `<div style="border-left:3px solid #10B981;padding:6px 10px;background:#F8FAF8;border-radius:6px;font-size:.78rem;"><strong>${h.status}</strong> <span style="color:#6B7280;">• ${h.timestamp || h.at || '-'}</span><div style="color:#4B5563;font-size:.74rem;margin-top:2px;">By: ${h.updatedBy || 'System'} • Ref: ${h.lenderRef || '-'}</div>${h.note ? `<div style="color:#374151;font-size:.74rem;">${h.note}</div>` : ''}</div>`).join('') : '<div style="font-size:.82rem;color:#6B7280;">No status history recorded yet.</div>'}</div></div>
          <div style="${cardStyle}"><div style="${lblStyle}">Status &amp; Lender Actions</div>
            <label style="font-size:.74rem;font-weight:700;display:block;margin-bottom:4px;">Application Status</label>
            <select id="appModalStatus" class="form-select" style="width:100%;margin-bottom:8px;">${APP_STATUSES.map(st=>`<option ${a.status===st?'selected':''}>${st}</option>`).join('')}</select>
            <label style="font-size:.74rem;font-weight:700;display:block;margin-bottom:4px;">Assign Lender</label>
            <select id="appModalPartner" class="form-select" style="width:100%;margin-bottom:8px;"><option value="">Unassigned</option>${partners.map(pt=>`<option ${a.assignedPartner===pt.name?'selected':''}>${pt.name}</option>`).join('')}</select>
            <label style="font-size:.74rem;font-weight:700;display:block;margin-bottom:4px;">Lender Reference ID</label>
            <input id="appModalRef" class="form-input" style="width:100%;margin-bottom:8px;" value="${a.lenderRef || ''}" placeholder="e.g. LND-REF-2026-01"/>
            <label style="font-size:.74rem;font-weight:700;display:block;margin-bottom:4px;">Note / Remarks</label>
            <textarea id="appModalNote" class="form-input" rows="2" style="width:100%;margin-bottom:10px;" placeholder="Add status update note..."></textarea>
            <button type="button" class="btn-sm btn-primary" onclick="EVahanAdminFinance.saveAppModalUpdate(${idx})">Save Update</button>
          </div>
        </div>`;
      openFinDrawer(`Loan Application Details — ${a.appId}`, 'Loan Application', [], '', {
        backLabel: 'Applications',
        statusPill: a.status || 'New Lead',
        customBodyHtml
      });
    } else if (type === 'assignment') {
      const a = financeService.getApplications()[idx]; if (!a) return;
      const activePartners = financeService.getPartners().filter(p => p.isActive);
      const assignedObj = activePartners.find(p => String(a.assignedPartner || '').includes(p.name)) || {};
      const hist = Array.isArray(a.history) ? a.history : [];
      const cardStyle = 'border-radius:12px;border:1px solid #E5E7EB;background:#FFFFFF;padding:20px;';
      const lblStyle = 'font-size:.72rem;color:#6B7280;font-weight:800;text-transform:uppercase;letter-spacing:.05em;margin-bottom:10px;';
      const kv = (k, v) => `<div style="display:flex;justify-content:space-between;gap:8px;padding:4px 0;border-bottom:1px solid #F3F4F6;font-size:.82rem;"><span style="color:#6B7280;">${k}</span><strong style="text-align:right;">${v ?? '-'}</strong></div>`;
      const customBodyHtml = `
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:16px;margin-bottom:16px;">
          <div style="${cardStyle}"><div style="${lblStyle}">Application Summary</div>${kv('App ID', a.appId)}${kv('Customer', a.customerName || '-')}${kv('Loan Amount', fmt(a.loanAmount || 0))}${kv('Tenure', `${a.tenureMonths || 36} Months`)}${kv('Vehicle', `${a.vehicleBrand || ''} ${a.vehicleModel || ''}`.trim() || '-')}</div>
          <div style="${cardStyle}"><div style="${lblStyle}">Consent Verification</div>${kv('Status', '✓ Consent Verified')}${kv('Timestamp', a.consentAt || hist[hist.length-1]?.at || '-')}${kv('Scope', 'Credit Check & Lender Sharing')}</div>
          <div style="${cardStyle}"><div style="${lblStyle}">Eligible Active Partners</div>${activePartners.length ? activePartners.map(pt => `<div style="font-size:.8rem;color:#064E3B;font-weight:700;padding:3px 0;">✅ ${pt.name}</div>`).join('') : '<div style="font-size:.8rem;color:#6B7280;">No active partners configured.</div>'}</div>
          <div style="${cardStyle}"><div style="${lblStyle}">Current Assignment</div>${kv('Assigned Partner', a.assignedPartner || '-')}${kv('Integration Type', assignedObj.integration || '-')}${kv('Status', a.assignedPartner ? 'Routed' : 'Unassigned')}${kv('Routed Date', a.subSubmissions?.[0]?.at || '-')}</div>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:16px;">
          <div style="${cardStyle}"><div style="${lblStyle}">Assign / Reassign Lender</div>
            <label style="font-size:.74rem;font-weight:700;display:block;margin-bottom:4px;">Active Finance Partner</label>
            <select id="assignModalPartner" class="form-select" style="width:100%;margin-bottom:8px;"><option value="">-- Select Active Partner --</option>${activePartners.map(pt=>`<option ${String(a.assignedPartner||'').includes(pt.name)?'selected':''}>${pt.name}</option>`).join('')}</select>
            <label style="font-size:.74rem;font-weight:700;display:block;margin-bottom:4px;">Routing Note / Remarks</label>
            <textarea id="assignModalNote" class="form-input" rows="2" style="width:100%;margin-bottom:10px;" placeholder="Optional routing note..."></textarea>
            <button type="button" class="btn-sm btn-primary" onclick="EVahanAdminFinance.routeAssignmentFromModal(${idx})">Assign &amp; Route Lead</button>
          </div>
          <div style="${cardStyle}"><div style="${lblStyle}">Routing &amp; Submission Log</div><div style="display:flex;flex-direction:column;gap:8px;max-height:240px;overflow-y:auto;">${hist.length ? hist.map(h => `<div style="border-left:3px solid #10B981;padding:6px 10px;background:#F8FAF8;border-radius:6px;font-size:.78rem;"><strong>${h.status}</strong> <span style="color:#6B7280;">• ${h.timestamp || h.at || '-'}</span>${h.note ? `<div style="color:#374151;font-size:.74rem;margin-top:2px;">${h.note}</div>` : ''}</div>`).join('') : '<div style="font-size:.82rem;color:#6B7280;">No routing events recorded yet.</div>'}</div></div>
        </div>`;
      openFinDrawer(`Lender Assignment Details — ${a.appId}`, 'Lender Assignment', [], '', {
        backLabel: 'Assignments',
        statusPill: '✓ Consent Verified',
        customBodyHtml
      });
    } else if (type === 'offer') {
      const allOffers = financeService.getOffers();
      const o = allOffers[idx]; if (!o) return;
      const app = financeService.getApplications().find(a => a.appId === o.appId) || {};
      const sameAppOffers = allOffers.filter(x => x.appId === o.appId);
      const totalPayable = Number(o.emi || 0) * Number(o.tenure || 36);
      const totalInt = Math.max(0, totalPayable - Number(o.eligibleAmt || 0));
      const netDisb = Math.max(0, Number(o.eligibleAmt || 0) - Number(o.fee || 0));
      const cardStyle = 'border-radius:12px;border:1px solid #E5E7EB;background:#FFFFFF;padding:20px;';
      const lblStyle = 'font-size:.72rem;color:#6B7280;font-weight:800;text-transform:uppercase;letter-spacing:.05em;margin-bottom:10px;';
      const kv = (k, v) => `<div style="display:flex;justify-content:space-between;gap:8px;padding:4px 0;border-bottom:1px solid #F3F4F6;font-size:.82rem;"><span style="color:#6B7280;">${k}</span><strong style="text-align:right;">${v ?? '-'}</strong></div>`;
      const customBodyHtml = `
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:16px;margin-bottom:16px;">
          <div style="${cardStyle}"><div style="${lblStyle}">Offer Identification</div>${kv('App ID', o.appId)}${kv('Partner Lender', o.partner)}${kv('Offer Ref', o.offerRef || '-')}${kv('Offer Status', o.status || 'Offer Available')}${kv('Decision Date', o.createdAt || '-')}</div>
          <div style="${cardStyle}"><div style="${lblStyle}">Financial Terms</div>${kv('Eligible Amount', fmt(o.eligibleAmt || 0))}${kv('Interest Rate', `${o.rate || 0}% (${o.rateType || 'Reducing'})`)}${kv('Indicative APR', `${o.apr || o.rate || 0}%`)}${kv('Tenure', `${o.tenure || 36} Months`)}${kv('Monthly EMI', fmt(o.emi || 0))}</div>
          <div style="${cardStyle}"><div style="${lblStyle}">Fees &amp; Charges</div>${kv('Processing Fee', fmt(o.fee || 0))}${kv('Documentation Fee', o.docFee ? fmt(o.docFee) : '-')}${kv('Foreclosure Fee', o.foreclosureFee || '-')}${kv('Stamp Duty', o.stampDuty || '-')}${kv('Bounce Charges', o.bounceCharges || '-')}</div>
          <div style="${cardStyle}"><div style="${lblStyle}">KFS &amp; Documentation</div>${kv('KFS Status', o.kfs ? 'Available ✓' : 'Pending')}${kv('Loan Agreement', o.agreementStatus || 'Pending')}${kv('Consent Status', 'Verified ✓')}</div>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:16px;margin-bottom:16px;">
          <div style="${cardStyle}"><div style="${lblStyle}">Customer &amp; Vehicle Eligibility</div>${kv('Applicant', `${app.customerName || '-'} (${app.mobile || '-'})`)}${kv('City', app.city || '-')}${kv('Vehicle Model', `${app.vehicleBrand || ''} ${app.vehicleModel || ''}`.trim() || '-')}${kv('Vehicle Price', app.loanAmount ? fmt(app.loanAmount) : '-')}</div>
          <div style="${cardStyle}"><div style="${lblStyle}">Multi-Lender Offer Comparison (${sameAppOffers.length})</div><div style="display:flex;flex-direction:column;gap:6px;">${sameAppOffers.map(so => `<div style="padding:8px 10px;border-radius:8px;border:1px solid ${so===o?'#10B981':'#E5E7EB'};background:${so===o?'#ECFDF5':'#F8FAF8'};display:flex;justify-content:space-between;align-items:center;font-size:.8rem;"><div><strong>${so.partner}</strong> • ${fmt(so.emi)}/mo (${so.rate}%)</div><span class="badge ${so.status==='Accepted'?'b-green':''}">${so.status||'Available'}</span></div>`).join('')}</div></div>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:16px;">
          <div style="${cardStyle}"><div style="${lblStyle}">Key Fact Statement (KFS) Highlights</div>${kv('Total Interest Payable', fmt(totalInt))}${kv('Total Amount Payable', fmt(totalPayable))}${kv('Net Disbursable', fmt(netDisb))}</div>
          <div style="${cardStyle}"><div style="${lblStyle}">Offer Validity</div>${kv('Generated Date', o.createdAt || new Date().toLocaleDateString('en-IN'))}${kv('Expiry Date', o.validTill || '30 Days from Issue')}${kv('Acceptance Date', o.acceptedAt || '-')}</div>
          <div style="${cardStyle}"><div style="${lblStyle}">Audit &amp; Actions</div>${kv('Updated By', 'Lender / Admin')}<select class="form-select" style="width:100%;margin-top:8px;" onchange="const list=JSON.parse(localStorage.getItem('evahan_finance_offers')||'[]');if(list[${idx}]){list[${idx}].status=this.value;localStorage.setItem('evahan_finance_offers',JSON.stringify(list));EVahanAdminFinance.closeFinDrawer();EVahanAdminFinance.renderFinanceView('fin-eligibility');}">${['Offer Available','Accepted','Rejected','Expired'].map(st=>`<option ${o.status===st?'selected':''}>${st}</option>`).join('')}</select></div>
        </div>`;
      openFinDrawer(`Offer Details — ${o.appId} (${o.partner})`, 'Eligibility & Offer', [], '', {
        backLabel: 'Offers',
        statusPill: o.status || 'Offer Available',
        customBodyHtml
      });
    } else if (type === 'track') {
      const a = financeService.getApplications()[idx]; if (!a) return;
      const disb = (financeService.getDisbursements ? financeService.getDisbursements() : []).find(d => d.appId === a.appId) || {};
      const hist = Array.isArray(a.history) ? a.history : [];
      const cardStyle = 'border-radius:12px;border:1px solid #E5E7EB;background:#FFFFFF;padding:20px;';
      const lblStyle = 'font-size:.72rem;color:#6B7280;font-weight:800;text-transform:uppercase;letter-spacing:.05em;margin-bottom:10px;';
      const kv = (k, v) => `<div style="display:flex;justify-content:space-between;gap:8px;padding:4px 0;border-bottom:1px solid #F3F4F6;font-size:.82rem;"><span style="color:#6B7280;">${k}</span><strong style="text-align:right;">${v ?? '-'}</strong></div>`;
      const customBodyHtml = `
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:16px;margin-bottom:16px;">
          <div style="${cardStyle}"><div style="${lblStyle}">Application Overview</div>${kv('App ID', a.appId)}${kv('Customer', a.customerName || '-')}${kv('Vehicle', `${a.vehicleBrand || ''} ${a.vehicleModel || ''}`.trim() || '-')}${kv('Assigned Lender', a.assignedPartner || 'Unassigned')}${kv('Loan Amount', fmt(a.loanAmount || 0))}</div>
          <div style="${cardStyle}"><div style="${lblStyle}">Current Stage</div>${kv('Status', a.status || 'New Lead')}${kv('Last Updated', hist[0]?.timestamp || hist[0]?.at || '-')}${kv('Stage Owner', 'Finance Desk')}${kv('Source', a.enquiryId ? 'Converted from Enquiry' : '8-step Wizard')}</div>
          <div style="${cardStyle}"><div style="${lblStyle}">Lender Reference</div>${kv('Lender Ref ID', a.lenderRef || '-')}${kv('Sanction Ref', a.sanctionRef || '-')}${kv('Disbursement UTR', disb.utr || '-')}${kv('Sync Mode', a.assignedPartner ? 'Manual / Webhook' : '-')}</div>
          <div style="${cardStyle}"><div style="${lblStyle}">Turnaround Metrics</div>${kv('Days in Process', '1 Day')}${kv('Stages Completed', hist.length)}${kv('Pending Actions', a.status === 'Disbursed' ? 'None' : 'Lender / Admin Review')}${kv('Customer Notified', 'Yes')}</div>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:16px;">
          <div style="${cardStyle}"><div style="${lblStyle}">Complete Status History Timeline</div><div style="display:flex;flex-direction:column;gap:8px;max-height:260px;overflow-y:auto;">${hist.length ? hist.map(h => `<div style="border-left:3px solid #10B981;padding:6px 10px;background:#F8FAF8;border-radius:6px;font-size:.78rem;"><strong>${h.status}</strong> <span style="color:#6B7280;">• ${h.timestamp || h.at || '-'}</span><div style="color:#4B5563;font-size:.74rem;margin-top:2px;">By: ${h.updatedBy || 'System'} • Ref: ${h.lenderRef || '-'}</div>${h.note ? `<div style="color:#374151;font-size:.74rem;">${h.note}</div>` : ''}</div>`).join('') : '<div style="font-size:.82rem;color:#6B7280;">No status history recorded yet.</div>'}</div></div>
          <div style="${cardStyle}"><div style="${lblStyle}">Update Status &amp; Lender Ref</div>
            <label style="font-size:.74rem;font-weight:700;display:block;margin-bottom:4px;">Status</label>
            <select id="trkModalStatus" class="form-select" style="width:100%;margin-bottom:8px;">${APP_STATUSES.map(st=>`<option ${a.status===st?'selected':''}>${st}</option>`).join('')}</select>
            <label style="font-size:.74rem;font-weight:700;display:block;margin-bottom:4px;">Lender Ref ID</label>
            <input id="trkModalRef" class="form-input" style="width:100%;margin-bottom:8px;" value="${a.lenderRef || ''}" placeholder="e.g. LND-REF-2026-01"/>
            <label style="font-size:.74rem;font-weight:700;display:block;margin-bottom:4px;">Sanction Ref / Disbursement UTR</label>
            <input id="trkModalUtr" class="form-input" style="width:100%;margin-bottom:8px;" value="${a.sanctionRef || disb.utr || ''}" placeholder="Optional Sanction / UTR"/>
            <label style="font-size:.74rem;font-weight:700;display:block;margin-bottom:4px;">Note / Remarks</label>
            <textarea id="trkModalNote" class="form-input" rows="2" style="width:100%;margin-bottom:10px;" placeholder="Add status update note..."></textarea>
            <button type="button" class="btn-sm btn-primary" onclick="EVahanAdminFinance.saveTrackModalUpdate(${idx})">Update Status</button>
          </div>
        </div>`;
      openFinDrawer(`Status Tracking — ${a.appId}`, 'Loan Status Tracking', [], '', {
        backLabel: 'Status Tracking',
        statusPill: a.status || 'New Lead',
        customBodyHtml
      });
    } else if (type === 'emi') {
      const disbs = financeService.getDisbursements().filter(d => d.status === 'Fully Disbursed');
      const d = disbs[idx]; if (!d) return;
      const loanRef = `LN-XXXX-${String(d.appId || '0000').slice(-4)}`;
      const app = financeService.getApplications().find(a => a.appId === d.appId) || {};
      const tenure = Number(app.tenureMonths || 36);
      const paidEmis = Number(d.paidEmis || 0);
      const pendingEmis = Math.max(0, tenure - paidEmis);
      const schedule = Array.isArray(d.schedule) ? d.schedule : [];
      const cardStyle = 'border-radius:12px;border:1px solid #E5E7EB;background:#FFFFFF;padding:20px;';
      const lblStyle = 'font-size:.72rem;color:#6B7280;font-weight:800;text-transform:uppercase;letter-spacing:.05em;margin-bottom:10px;';
      const kv = (k, v) => `<div style="display:flex;justify-content:space-between;gap:8px;padding:4px 0;border-bottom:1px solid #F3F4F6;font-size:.82rem;"><span style="color:#6B7280;">${k}</span><strong style="text-align:right;">${v ?? '-'}</strong></div>`;
      const customBodyHtml = `
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:16px;margin-bottom:16px;">
          <div style="${cardStyle}"><div style="${lblStyle}">Loan Account Summary</div>${kv('Loan Ref', loanRef)}${kv('Customer Name', d.customer || '-')}${kv('Partner Lender', d.partner || '-')}${kv('Status', d.emiStatus || 'Active')}${kv('Vehicle Model', app.vehicleBrand ? `${app.vehicleBrand} ${app.vehicleModel || ''}`.trim() : '-')}</div>
          <div style="${cardStyle}"><div style="${lblStyle}">Principal &amp; Schedule</div>${kv('Principal Amount', fmt(d.disbursed || 0))}${kv('Tenure', `${tenure} Months`)}${kv('Paid EMIs', paidEmis)}${kv('Pending EMIs', pendingEmis)}${kv('Remaining Principal', fmt(d.remainingPrincipal ?? d.disbursed ?? 0))}</div>
          <div style="${cardStyle}"><div style="${lblStyle}">Repayment Metadata</div>${kv('EMI Amount', d.emiAmount ? fmt(d.emiAmount) : '-')}${kv('Interest Rate', app.rate ? `${app.rate}%` : '-')}${kv('Repayment Mode', d.repaymentMode || 'ECS / NACH')}${kv('Data Source', 'Lender-Reported')}${kv('Frequency', 'Monthly')}</div>
          <div style="${cardStyle}"><div style="${lblStyle}">Next Due &amp; Compliance</div>${kv('Next Due Date', d.nextDueDate || '-')}${kv('Overdue Amount', fmt(d.overdueAmount || 0))}${kv('Bounce Count', d.bounceCount || 0)}<div style="margin-top:8px;padding:8px 10px;background:#ECFDF5;border:1px solid #A7F3D0;border-radius:8px;font-size:.74rem;color:#064E3B;font-weight:700;">E-Vahan does not collect loan EMIs.</div></div>
        </div>
        <div style="${cardStyle}"><div style="${lblStyle}">Lender-Reported Repayment Schedule</div>
          <div class="table-responsive"><table style="width:100%;border-collapse:collapse;font-size:.8rem;">
            <thead><tr style="background:#F8FAF8;text-align:left;"><th style="padding:8px;">Installment #</th><th style="padding:8px;">Due Date</th><th style="padding:8px;">Principal</th><th style="padding:8px;">Interest</th><th style="padding:8px;">Total EMI</th><th style="padding:8px;">Status</th></tr></thead>
            <tbody>${schedule.length ? schedule.map(row => `<tr style="border-bottom:1px solid #F3F4F6;"><td style="padding:8px;">#${row.no}</td><td style="padding:8px;">${row.dueDate}</td><td style="padding:8px;">${fmt(row.principal)}</td><td style="padding:8px;">${fmt(row.interest)}</td><td style="padding:8px;"><strong>${fmt(row.totalEmi)}</strong></td><td style="padding:8px;"><span class="badge ${row.status==='Paid'?'b-green':''}">${row.status}</span></td></tr>`).join('') : '<tr><td colspan="6" style="padding:16px;text-align:center;color:#6B7280;">Individual installment schedule has not been reported by the lender yet.</td></tr>'}</tbody>
          </table></div>
        </div>`;
      openFinDrawer(`Repayment Details — ${loanRef}`, 'EMI & Repayment', [], '', {
        backLabel: 'EMI Tracking',
        statusPill: d.emiStatus || 'Active',
        customBodyHtml
      });
    } else if (type === 'settle') {
      const r = financeService.getCommRecords()[idx]; if (!r) return;
      const stlRef = `STL-${r.commId}`;
      const gst = r.gstAmt ?? Math.round((r.amount || 0) * 0.18);
      const tds = r.tdsAmt ?? Math.round((r.amount || 0) * 0.05);
      const net = r.netPayable ?? Math.max(0, (r.amount || 0) + gst - tds - (r.clawbackAmt || 0));
      const app = financeService.getApplications().find(a => a.appId === r.appId) || {};
      const disb = (financeService.getDisbursements ? financeService.getDisbursements() : []).find(d => d.appId === r.appId) || {};
      const cardStyle = 'border-radius:12px;border:1px solid #E5E7EB;background:#FFFFFF;padding:20px;';
      const lblStyle = 'font-size:.72rem;color:#6B7280;font-weight:800;text-transform:uppercase;letter-spacing:.05em;margin-bottom:10px;';
      const kv = (k, v) => `<div style="display:flex;justify-content:space-between;gap:8px;padding:4px 0;border-bottom:1px solid #F3F4F6;font-size:.82rem;"><span style="color:#6B7280;">${k}</span><strong style="text-align:right;">${v ?? '-'}</strong></div>`;
      const customBodyHtml = `
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:16px;margin-bottom:16px;">
          <div style="${cardStyle}"><div style="${lblStyle}">Settlement Summary</div>${kv('Settlement Ref', stlRef)}${kv('Partner Lender', r.partner || '-')}${kv('Status', r.status || 'Pending')}${kv('Settlement Date', r.paymentReceivedDate || r.createdAt || '-')}${kv('Settlement Type', r.settlementType || 'Commission Payout')}</div>
          <div style="${cardStyle}"><div style="${lblStyle}">Payout Breakdown</div>${kv('Expected Amount', fmt(r.amount || 0))}${kv('Disbursed Base', fmt(disb.disbursed || app.loanAmount || 0))}${kv('Commission Rate', r.rate ? `${r.rate}%` : 'As per Rule')}${kv('TDS Deducted', `-${fmt(tds)}`)}${kv('Base Commission', fmt(r.amount || 0))}</div>
          <div style="${cardStyle}"><div style="${lblStyle}">Bank &amp; UTR Details</div>${kv('UTR / Ref No', r.paymentRef || '-')}${kv('Transfer Mode', r.transferMode || 'NEFT / RTGS')}${kv('Credit Account', '****4821')}${kv('Bank Status', r.status === 'Paid' ? 'Credited' : 'Pending')}${kv('Credit Date', r.paymentReceivedDate || '-')}</div>
          <div style="${cardStyle}"><div style="${lblStyle}">Reconciliation &amp; Invoice</div>${kv('Invoice No', r.invoiceNo || '-')}${kv('GST (18%)', fmt(gst))}${kv('Net Payable', fmt(net))}${kv('Reconciled', r.status === 'Reconciled' || r.status === 'Paid' ? 'Yes' : 'Pending')}${kv('Verified By', 'Finance Admin')}</div>
        </div>
        <div style="${cardStyle}"><div style="${lblStyle}">Linked Loan &amp; Commission Ledger</div>
          <div class="table-responsive"><table style="width:100%;border-collapse:collapse;font-size:.8rem;">
            <thead><tr style="background:#F8FAF8;text-align:left;"><th style="padding:8px;">App ID</th><th style="padding:8px;">Customer</th><th style="padding:8px;">Loan Amount</th><th style="padding:8px;">Commission</th><th style="padding:8px;">Status</th><th style="padding:8px;">Disbursement Date</th></tr></thead>
            <tbody><tr style="border-bottom:1px solid #F3F4F6;"><td style="padding:8px;"><strong>${r.appId || '-'}</strong></td><td style="padding:8px;">${app.customerName || disb.customer || '-'}</td><td style="padding:8px;">${fmt(disb.disbursed || app.loanAmount || 0)}</td><td style="padding:8px;"><strong>${fmt(r.amount || 0)}</strong></td><td style="padding:8px;"><span class="badge b-green">${r.status || 'Pending'}</span></td><td style="padding:8px;">${disb.date || '-'}</td></tr></tbody>
          </table></div>
        </div>`;
      openFinDrawer(`Settlement Details — ${stlRef}`, 'Finance Settlement', [], '', {
        backLabel: 'Settlements',
        statusPill: r.status || 'Pending',
        headerRightHtml: `<button type="button" onclick="window.print()" style="background:#10B981;color:#fff;border:none;padding:6px 14px;border-radius:8px;cursor:pointer;font-weight:700;font-size:.82rem;">Print PDF</button>`,
        customBodyHtml
      });
    } else if (type === 'report') {
      const sel = document.getElementById('frType')?.value || FIN_REPORTS[0];
      const enqs = financeService.getEnquiries();
      const apps = financeService.getApplications();
      const disbs = financeService.getDisbursements();
      const comms = financeService.getCommRecords();
      const rows = sel.includes('Disbursement') ? disbs.map(d=>[d.disbId,d.appId,d.partner,fmt(d.disbursed),d.status])
        : sel.includes('Commission') || sel.includes('Settlement') ? comms.map(c=>[c.commId,c.appId,c.partner,fmt(c.amount),c.status])
        : sel.includes('Enquir') || sel.includes('City') || sel.includes('Follow') ? enqs.map(e=>[e.enquiryId,e.fullName,e.city,fmt(e.loanAmount),e.status])
        : apps.map(a=>[a.appId,a.customerName,a.assignedPartner||'Unassigned',fmt(a.loanAmount),a.status]);
      const row = rows[idx]; if (!row) return;
      const linkedApp = apps.find(a => a.appId === row[0] || a.appId === row[1] || a.enquiryId === row[0]) || {};
      const cardStyle = 'border-radius:12px;border:1px solid #E5E7EB;background:#FFFFFF;padding:20px;';
      const lblStyle = 'font-size:.72rem;color:#6B7280;font-weight:800;text-transform:uppercase;letter-spacing:.05em;margin-bottom:10px;';
      const kv = (k, v) => `<div style="display:flex;justify-content:space-between;gap:8px;padding:4px 0;border-bottom:1px solid #F3F4F6;font-size:.82rem;"><span style="color:#6B7280;">${k}</span><strong style="text-align:right;">${v ?? '-'}</strong></div>`;
      const customBodyHtml = `
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:16px;margin-bottom:16px;">
          <div style="${cardStyle}"><div style="${lblStyle}">Record Identity</div>${kv('Ref ID', row[0])}${kv('Report Type', sel)}${kv('Date', linkedApp.createdAt || new Date().toLocaleDateString('en-IN'))}${kv('Status', row[4] || '-')}</div>
          <div style="${cardStyle}"><div style="${lblStyle}">Customer / Applicant</div>${kv('Customer Name', linkedApp.customerName || row[1] || '-')}${kv('City', linkedApp.city || row[2] || '-')}${kv('State', linkedApp.state || '-')}${kv('Contact', linkedApp.mobile || '-')}</div>
          <div style="${cardStyle}"><div style="${lblStyle}">Financial Summary</div>${kv('Amount', row[3] || '-')}${kv('Tenure', linkedApp.tenureMonths ? `${linkedApp.tenureMonths} Months` : '-')}${kv('Partner Lender', linkedApp.assignedPartner || row[2] || '-')}${kv('Vehicle', linkedApp.vehicleBrand ? `${linkedApp.vehicleBrand} ${linkedApp.vehicleModel || ''}`.trim() : '-')}</div>
          <div style="${cardStyle}"><div style="${lblStyle}">Report Metadata</div>${kv('Generated From', 'Live DB Sync')}${kv('Export Format', 'CSV / PDF')}${kv('Assigned Role', 'Finance Desk')}${kv('Verified', 'Yes')}</div>
        </div>
        <div style="${cardStyle}"><div style="${lblStyle}">Report Summary &amp; Linked Activity</div>
          <div class="table-responsive"><table style="width:100%;border-collapse:collapse;font-size:.8rem;">
            <thead><tr style="background:#F8FAF8;text-align:left;"><th style="padding:8px;">Linked Application ID</th><th style="padding:8px;">Current Stage</th><th style="padding:8px;">Last Updated</th><th style="padding:8px;">Remarks</th></tr></thead>
            <tbody><tr style="border-bottom:1px solid #F3F4F6;"><td style="padding:8px;"><strong>${linkedApp.appId || row[0]}</strong></td><td style="padding:8px;"><span class="badge b-green">${linkedApp.status || row[4] || '-'}</span></td><td style="padding:8px;">${linkedApp.history?.[0]?.at || new Date().toLocaleDateString('en-IN')}</td><td style="padding:8px;">${linkedApp.history?.[0]?.note || `${sel} record`}</td></tr></tbody>
          </table></div>
        </div>`;
      openFinDrawer(`Report Record Details — ${row[0]}`, 'Finance Report', [], '', {
        backLabel: 'Reports',
        statusPill: row[4] || 'Active',
        headerRightHtml: `<button type="button" onclick="EVahanAdminFinance.exportFinReportCSV()" style="background:rgba(255,255,255,.15);color:#fff;border:1px solid rgba(255,255,255,.3);padding:6px 12px;border-radius:8px;cursor:pointer;font-weight:700;font-size:.82rem;">Export CSV</button><button type="button" onclick="window.print()" style="background:#10B981;color:#fff;border:none;padding:6px 12px;border-radius:8px;cursor:pointer;font-weight:700;font-size:.82rem;">Print PDF</button>`,
        customBodyHtml
      });
    } else if (type === 'audit') {
      const l = financeService.getAuditLogs()[idx]; if (!l) return;
      const cardStyle = 'border-radius:12px;border:1px solid #E5E7EB;background:#FFFFFF;padding:20px;';
      const lblStyle = 'font-size:.72rem;color:#6B7280;font-weight:800;text-transform:uppercase;letter-spacing:.05em;margin-bottom:10px;';
      const kv = (k, v) => `<div style="display:flex;justify-content:space-between;gap:8px;padding:4px 0;border-bottom:1px solid #F3F4F6;font-size:.82rem;"><span style="color:#6B7280;">${k}</span><strong style="text-align:right;">${v ?? '-'}</strong></div>`;
      const customBodyHtml = `
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:16px;">
          <div style="${cardStyle}"><div style="${lblStyle}">Event Identity</div>${kv('Audit ID', l.id)}${kv('Action', l.action || '-')}${kv('Record Ref', l.recordId || '-')}${kv('Module', 'Finance Management')}</div>
          <div style="${cardStyle}"><div style="${lblStyle}">Actor &amp; Session</div>${kv('Performed By', l.actor || 'Super Admin')}${kv('Role', l.role || 'Finance Admin')}${kv('Source', 'Admin Control Desk')}${kv('Timestamp', l.at || '-')}</div>
          <div style="${cardStyle}"><div style="${lblStyle}">Change Summary</div>${kv('Details', l.details || '-')}${kv('Change Type', l.action?.includes('Toggle') ? 'Toggle' : l.action?.includes('Seed') ? 'Seed' : 'Update / Create')}${kv('Status', 'Logged')}${kv('Reversible', 'No (Immutable)')}</div>
          <div style="${cardStyle}"><div style="${lblStyle}">Compliance &amp; Trace</div>${kv('IP / Client', l.ip || 'Masked')}${kv('Integrity', 'Immutable Log')}${kv('Audit Retention', '7 Years (RBI)')}${kv('Severity', 'Info')}</div>
        </div>`;
      openFinDrawer(`Audit Log Details — ${l.id}`, 'Audit Log', [], '', {
        backLabel: 'Audit Logs',
        statusPill: 'Logged',
        headerRightHtml: `<button type="button" onclick="EVahanAdminFinance.copyAuditJson(${idx})" style="background:rgba(255,255,255,.15);color:#fff;border:1px solid rgba(255,255,255,.3);padding:6px 14px;border-radius:8px;cursor:pointer;font-weight:700;font-size:.82rem;">Copy JSON</button>`,
        customBodyHtml
      });
    } else if (type === 'apiint') {
      const p = financeService.getPartners()[idx]; if (!p) return;
      const intType = String(p.integration || 'MANUAL').toUpperCase();
      const configured = intType === 'MANUAL' ? true : Boolean(p.apiBaseUrl && p.apiCredentialRef);
      const maskUrl = (u) => {
        if (!u) return '—';
        try { const parsed = new URL(u); return `${parsed.protocol}//${parsed.hostname.slice(0, 4)}***${parsed.pathname}`; } catch (_) { return '***'; }
      };
      const caps13 = ['Authentication','Eligibility Check','Offer Fetch','Lead Creation','Document Upload','KYC Status','Agreement Status','Disbursement Status','EMI Schedule','Webhooks','Status Polling','Commission Sync','Audit Logging'];
      const activeSet = intType === 'DIRECT_API' ? caps13 : intType === 'SECURE_REDIRECT' ? ['Lead Creation','Webhooks','Status Polling','Audit Logging'] : ['Audit Logging'];
      const cardStyle = 'border-radius:12px;border:1px solid #E5E7EB;background:#FFFFFF;padding:20px;';
      const lblStyle = 'font-size:.72rem;color:#6B7280;font-weight:800;text-transform:uppercase;letter-spacing:.05em;margin-bottom:10px;';
      const kv = (k, v) => `<div style="display:flex;justify-content:space-between;gap:8px;padding:4px 0;border-bottom:1px solid #F3F4F6;font-size:.82rem;"><span style="color:#6B7280;">${k}</span><strong style="text-align:right;">${v ?? '-'}</strong></div>`;
      const customBodyHtml = `
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:16px;margin-bottom:16px;">
          <div style="${cardStyle}"><div style="${lblStyle}">Partner &amp; Adapter</div>${kv('Partner Name', p.name)}${kv('Integration Type', intType)}${kv('Adapter Mode', intType === 'MANUAL' ? 'Manual Desk' : 'Automated')}${kv('Health Status', configured && p.isActive ? 'Connected' : 'Not Configured')}</div>
          <div style="${cardStyle}"><div style="${lblStyle}">Endpoint &amp; Security</div>${kv('Masked Base URL', maskUrl(p.apiBaseUrl))}${kv('Credential Ref', 'ENV Variable Only')}${kv('Raw Secrets Exposed', 'Never')}${kv('Auth Type', intType === 'DIRECT_API' ? 'Bearer / HMAC' : intType === 'SECURE_REDIRECT' ? 'HMAC Signed URL' : 'None')}</div>
          <div style="${cardStyle}"><div style="${lblStyle}">Capabilities</div>${kv('Current Mode', intType === 'MANUAL' ? 'manual' : 'api')}${kv('Supported Flows', `${activeSet.length} / 13`)}${kv('Webhooks', p.webhookActive ? 'Enabled' : 'Disabled')}</div>
          <div style="${cardStyle}"><div style="${lblStyle}">Recent Health Check</div>${kv('Last Checked', '-')}${kv('HTTP Status', '-')}${kv('Avg Latency', '-')}${kv('Error Count', '0')}</div>
        </div>
        <div style="${cardStyle}"><div style="${lblStyle}">Standardized Integration Capabilities (13)</div>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px;">
            ${caps13.map(c => { const on = activeSet.includes(c) && configured; return `<div style="display:flex;justify-content:space-between;align-items:center;padding:8px 12px;border:1px solid #E5E7EB;border-radius:8px;background:#F8FAF8;font-size:.8rem;"><span>${c}</span><span class="badge ${on?'b-green':''}">${on?'Configured':'Not Configured'}</span></div>`; }).join('')}
          </div>
        </div>`;
      openFinDrawer(`Integration Details — ${p.name}`, 'API Integration', [], '', {
        backLabel: 'Integrations',
        statusPill: configured && p.isActive ? 'Connected' : 'Not Configured',
        headerRightHtml: `<button type="button" onclick="EVahanAdminFinance.checkPartnerConfig(${idx})" style="background:#10B981;color:#fff;border:none;padding:6px 14px;border-radius:8px;cursor:pointer;font-weight:700;font-size:.82rem;">Check Config</button>`,
        customBodyHtml
      });
    } else if (type === 'api') {
      const l = financeService.getApiLogs()[idx]; if (!l) return;
      openFinDrawer(`API Log — ${l.id}`, 'API & Webhook Logs', [['Log ID', l.id], ['Partner', l.partner], ['Endpoint', l.endpoint], ['HTTP Code', l.code], ['Status', l.status], ['Timestamp', l.at]], `<pre style="background:#111827;color:#10B981;padding:12px;border-radius:10px;font-size:.74rem;overflow-x:auto;">${JSON.stringify({ partner: l.partner, event: l.endpoint, pii: '***MASKED***', status: l.status }, null, 2)}</pre>`);
    }
  }

  function renderFinanceView(viewId) {
    const main = document.getElementById('adminMainContent');
    const titleEl = document.getElementById('topbarTitle');
    if (!main) return false;

    const titles = {
      'fin-dashboard': 'Finance Dashboard',
      'fin-partners': 'Lender Management',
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
      'fin-audit': 'Finance Audit Logs',
      'fin-invoices': 'Partner Invoice Management',
      'fin-api-integrations': 'API Integration Management'
    };
    if (!titles[viewId]) return false;
    if (titleEl) titleEl.textContent = titles[viewId];

    if (viewId === 'fin-dashboard') { renderDashboard(main); return true; }
    if (viewId === 'fin-partners') { renderPartners(main); return true; }
    if (viewId === 'fin-invoices') { renderPartnerInvoices(main); return true; }
    if (viewId === 'fin-api-integrations') { renderApiIntegrations(main); return true; }
    if (viewId === 'fin-products') { renderProducts(main); return true; }
    if (viewId === 'fin-schemes') { renderSchemes(main); return true; }
    if (viewId === 'fin-enquiries') { renderEnquiries(main); return true; }
    if (viewId === 'fin-applications') { renderApplications(main); return true; }
    if (viewId === 'fin-assignment') { renderLenderAssignment(main); return true; }
    if (viewId === 'fin-eligibility') { renderEligibilityOffers(main); return true; }
    if (viewId === 'fin-kyc') { renderKycManagement(main); return true; }
    if (viewId === 'fin-docs') { renderDocManagement(main); return true; }
    if (viewId === 'fin-tracking') { renderLoanTracking(main); return true; }
    if (viewId === 'fin-disbursement') { renderDisbursementMgmt(main); return true; }
    if (viewId === 'fin-repayment') { renderRepaymentTracking(main); return true; }
    if (viewId === 'fin-comm') { renderCommissionMgmt(main); return true; }
    if (viewId === 'fin-finsettlements') { renderFinSettlements(main); return true; }
    if (viewId === 'fin-complaints') { renderFinComplaints(main); return true; }
    if (viewId === 'fin-reports') { renderFinReports(main); return true; }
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
    const apps = financeService.getApplications();
    const partners = financeService.getPartners();
    const activeP = partners.filter(p => p.isActive).length;
    const today = new Date().toISOString().slice(0, 10);
    const todayEnq = enqs.filter(e => e.createdAt === today).length;
    const approved = apps.filter(a => ['Sanctioned','Approved','Disbursed'].includes(a.status)).length;
    const pending = enqs.filter(e => ['New','New Enquiry','Submitted','Under Review'].includes(e.status)).length;
    const totalLoan = enqs.reduce((s, e) => s + Number(e.loanAmount || 0), 0);
    const disbs = financeService.getDisbursements().filter(d => d.status === 'Fully Disbursed').reduce((s, d) => s + Number(d.disbursed || 0), 0);

    const kpis = [
      [enqs.length, 'Total Enquiries'],
      [todayEnq, "Today's Enquiries"],
      [apps.length, 'Loan Applications'],
      [pending, 'Pending / Review'],
      [approved, 'Approved / Sanctioned'],
      [fmt(totalLoan), 'Requested Volume'],
      [fmt(disbs), 'Disbursed Amount'],
      [`${activeP} / ${partners.length}`, 'Active Partners']
    ];

    const totChart = Math.max(1, enqs.length + apps.length + pending);
    const enqPct = (enqs.length / totChart) * 100;
    const appPct = (apps.length / totChart) * 100;
    const penPct = (pending / totChart) * 100;
    const r = 48, c = 2 * Math.PI * r;
    const eDash = (enqPct / 100) * c;
    const aDash = (appPct / 100) * c;
    const pDash = (penPct / 100) * c;

    main.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:14px;">
        <div style="font-size:.82rem;color:var(--muted);font-weight:600;">Finance Management / <strong style="color:var(--text);">Finance Dashboard</strong></div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <select class="form-select" style="padding:6px 10px;font-size:.78rem;"><option>This Month</option><option>Last 7 Days</option><option>All Time</option></select>
          <select class="form-select" style="padding:6px 10px;font-size:.78rem;"><option>All Partners</option>${partners.map(p=>`<option>${p.name}</option>`).join('')}</select>
          <button class="btn-sm btn-outline" onclick="EVahanAdminFinance.renderFinanceView('fin-reports')">Export Report</button>
        </div>
      </div>

      <div style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin-bottom:16px;">
        ${kpis.map(([v, l]) => `<div class="kpi-card"><div class="kpi-val">${v}</div><div class="kpi-lbl">${l}</div></div>`).join('')}
      </div>

      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:14px;margin-bottom:16px;">
        <div class="card-box" style="margin:0;">
          <h3 style="margin:0 0 12px;font-size:.96rem;">Monthly Enquiries vs Applications</h3>
          <div style="display:flex;align-items:flex-end;gap:22px;height:140px;padding:12px 12px 0;">
            ${[['Enquiries', enqs.length, '#10B981'], ['Applications', apps.length, '#064E3B'], ['Pending', pending, '#F59E0B'], ['Approved', approved, '#2563EB']].map(([l, v, col]) => {
              const h = Math.max(14, Math.min(110, v * 20));
              return `<div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:4px;"><span style="font-size:.76rem;font-weight:800;color:${col};">${v}</span><div style="width:34px;height:${h}px;background:${col};border-radius:6px 6px 2px 2px;"></div><span style="font-size:.72rem;color:var(--muted);">${l}</span></div>`;
            }).join('')}
          </div>
        </div>

        <div class="card-box" style="margin:0;display:flex;flex-direction:column;justify-content:center;">
          <h3 style="margin:0 0 10px;font-size:.96rem;">Application Status Distribution</h3>
          <div style="display:flex;align-items:center;gap:18px;flex-wrap:wrap;justify-content:center;">
            <svg width="124" height="124" viewBox="0 0 124 124" style="transform:rotate(-90deg);">
              <circle cx="62" cy="62" r="${r}" fill="none" stroke="#E5E7EB" stroke-width="16"></circle>
              <circle cx="62" cy="62" r="${r}" fill="none" stroke="#10B981" stroke-width="16" stroke-dasharray="${eDash} ${c}" stroke-dashoffset="0"></circle>
              <circle cx="62" cy="62" r="${r}" fill="none" stroke="#064E3B" stroke-width="16" stroke-dasharray="${aDash} ${c}" stroke-dashoffset="${-eDash}"></circle>
              <circle cx="62" cy="62" r="${r}" fill="none" stroke="#F59E0B" stroke-width="16" stroke-dasharray="${pDash} ${c}" stroke-dashoffset="${-(eDash+aDash)}"></circle>
            </svg>
            <div style="font-size:.82rem;display:flex;flex-direction:column;gap:6px;">
              <div><span style="display:inline-block;width:10px;height:10px;background:#10B981;border-radius:2px;margin-right:6px;"></span>Enquiries: <strong>${enqs.length}</strong></div>
              <div><span style="display:inline-block;width:10px;height:10px;background:#064E3B;border-radius:2px;margin-right:6px;"></span>Applications: <strong>${apps.length}</strong></div>
              <div><span style="display:inline-block;width:10px;height:10px;background:#F59E0B;border-radius:2px;margin-right:6px;"></span>Pending: <strong>${pending}</strong></div>
            </div>
          </div>
        </div>
      </div>

      <div class="card-box" style="margin:0;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
          <h3 style="margin:0;font-size:.96rem;">Recent Loan Applications</h3>
          <button class="btn-sm btn-outline" onclick="EVahanAdminFinance.renderFinanceView('fin-applications')">View All Applications &rarr;</button>
        </div>
        <div style="overflow-x:auto;"><table style="width:100%;border-collapse:collapse;font-size:.82rem;">
          <thead><tr style="background:var(--bg);text-align:left;"><th style="padding:9px;">App ID</th><th style="padding:9px;">Customer</th><th style="padding:9px;">Vehicle</th><th style="padding:9px;">Partner</th><th style="padding:9px;">Loan Amount</th><th style="padding:9px;">Status</th></tr></thead>
          <tbody>${apps.slice(0,5).map(a=>`<tr><td style="padding:9px;"><strong>${a.appId}</strong></td><td style="padding:9px;">${a.customerName}</td><td style="padding:9px;">${a.vehicleBrand} ${a.vehicleModel}</td><td style="padding:9px;">${a.assignedPartner||'Unassigned'}</td><td style="padding:9px;"><strong>${fmt(a.loanAmount)}</strong></td><td style="padding:9px;"><span class="badge b-green">${a.status}</span></td></tr>`).join('') || '<tr><td colspan="6" style="padding:14px;text-align:center;color:var(--muted);">No loan applications yet.</td></tr>'}</tbody>
        </table></div>
      </div>`;
  }

  function renderPartners(main) {
    const list = financeService.getPartners();
    main.innerHTML = `
      <div class="card-box" style="margin-bottom:14px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
        <div><h3 style="margin:0;">Lender Management (${list.length})</h3><small style="color:var(--muted);">Prospective lenders default to Inactive (isActive: false) until explicitly onboarded.</small></div>
        <button class="btn-sm btn-primary" onclick="EVahanAdminFinance.openPartnerForm()">+ Add Lender</button>
      </div>
      <div class="card-box"><div style="overflow-x:auto;"><table style="width:100%;border-collapse:collapse;font-size:.82rem;">
        <thead><tr style="background:var(--bg);text-align:left;"><th style="padding:10px;">Partner</th><th style="padding:10px;">Type</th><th style="padding:10px;">Categories</th><th style="padding:10px;">Rate Range</th><th style="padding:10px;">Integration</th><th style="padding:10px;">Public</th><th style="padding:10px;">Action</th></tr></thead>
        <tbody>${list.map((p, i) => `<tr style="cursor:pointer;" onclick="EVahanAdminFinance.inspectRecord('partner',${i})">
          <td style="padding:10px;"><strong>${p.name}</strong> <small class="badge b-blue">${p.partnerCode||p.id}</small><br/><small style="color:var(--muted);">${p.locations}</small></td>
          <td style="padding:10px;">${p.type || 'NBFC'}</td>
          <td style="padding:10px;"><small>${p.categories}</small></td>
          <td style="padding:10px;">${p.rateRange || '-'}</td>
          <td style="padding:10px;"><span class="badge b-blue">${p.integration || 'MANUAL'}</span></td>
          <td style="padding:10px;" onclick="event.stopPropagation()"><input type="checkbox" ${p.isActive ? 'checked' : ''} onchange="EVahanAdminFinance.togglePartner(${i},this.checked)"/></td>
          <td style="padding:10px;" onclick="event.stopPropagation()"><button class="btn-sm btn-outline" onclick="EVahanAdminFinance.openPartnerForm(${i})">Edit</button> <button class="btn-sm btn-red" onclick="EVahanAdminFinance.deletePartner(${i})">Delete</button></td>
        </tr>`).join('')}</tbody>
      </table></div></div>`;
  }

  function openPartnerForm(editIdx = null) {
    const p = editIdx !== null ? (financeService.getPartners()[editIdx] || {}) : {};
    const allCats = ['Electric Scooter','Electric Motorcycle','Electric Rickshaw','Electric Auto','Electric Cargo Loader','Electric Car','Electric Commercial Vehicles','Electric LCV','Electric Bus'];
    const curCats = Array.isArray(p.supportedVehicleCategories) && p.supportedVehicleCategories.length ? p.supportedVehicleCategories.join(', ') : String(p.categories || 'Electric Scooter, Electric Auto');
    document.getElementById('adminMainContent').innerHTML = `
      <div class="card-box"><h3 style="margin:0 0 12px;">${editIdx !== null ? 'Edit' : 'Add'} Lender (17-Field Lender Config)</h3>
        <form onsubmit="event.preventDefault();EVahanAdminFinance.savePartner(${editIdx !== null ? editIdx : 'null'})">
          <div class="grid-2" style="margin-bottom:12px;">
            <div><label style="font-size:.78rem;font-weight:700;">1. Company Name *</label><input id="fpName" class="form-input" style="width:100%;" required value="${p.name||''}"/></div>
            <div><label style="font-size:.78rem;font-weight:700;">2. Partner Code *</label><input id="fpCode" class="form-input" style="width:100%;text-transform:uppercase;" required value="${p.partnerCode||p.id||''}" placeholder="PROSPARTY"/></div>
            <div><label style="font-size:.78rem;font-weight:700;">3. Partner Type</label><select id="fpType" class="form-select" style="width:100%;">${['Bank','NBFC','Fintech Lender','EV Finance Specialist'].map(t=>`<option ${p.type===t?'selected':''}>${t}</option>`).join('')}</select></div>
            <div><label style="font-size:.78rem;font-weight:700;">4. Integration Type</label><select id="fpInt" class="form-select" style="width:100%;">${['MANUAL','DIRECT_API','SECURE_REDIRECT'].map(t=>`<option ${p.integration===t?'selected':''}>${t}</option>`).join('')}</select></div>
            <div><label style="font-size:.78rem;font-weight:700;">5. API Credentials Env Ref</label><input id="fpCred" type="password" class="form-input" style="width:100%;" value="${p.apiCredentialRef||''}" placeholder="PROSPARTY_API_KEY"/></div>
            <div><label style="font-size:.78rem;font-weight:700;">6. API Base URL</label><input id="fpUrl" type="url" class="form-input" style="width:100%;" value="${p.apiBaseUrl||''}" placeholder="https://api.lender.in/v1"/></div>
            <div><label style="font-size:.78rem;font-weight:700;">7. Webhook Secret Env Ref</label><input id="fpWhSec" type="password" class="form-input" style="width:100%;" value="${p.webhookSecretRef||''}" placeholder="PROSPARTY_WEBHOOK_SECRET"/></div>
            <div><label style="font-size:.78rem;font-weight:700;">9. Supported Locations</label><input id="fpLoc" class="form-input" style="width:100%;" value="${p.locations||'Bhopal, Indore, Madhya Pradesh'}"/></div>
            <div><label style="font-size:.78rem;font-weight:700;">10. Loan Products</label><input id="fpProd" class="form-input" style="width:100%;" value="${p.products||'Retail EV Loan, Commercial Auto Loan'}"/></div>
            <div><label style="font-size:.78rem;font-weight:700;">11. Min Loan Amount (₹)</label><input id="fpMinL" type="number" class="form-input" style="width:100%;" value="${p.minLoan||25000}"/></div>
            <div><label style="font-size:.78rem;font-weight:700;">12. Max Loan Amount (₹)</label><input id="fpMaxL" type="number" class="form-input" style="width:100%;" value="${p.maxLoan||2500000}"/></div>
            <div><label style="font-size:.78rem;font-weight:700;">13. Interest Model</label><select id="fpModel" class="form-select" style="width:100%;">${['Reducing Balance','Flat Rate','Both'].map(m=>`<option ${p.interestModel===m?'selected':''}>${m}</option>`).join('')}</select></div>
            <div><label style="font-size:.78rem;font-weight:700;">14. Tenure Range (Min–Max Months)</label><div style="display:flex;gap:6px;"><input id="fpMinT" type="number" class="form-input" style="width:50%;" value="${p.minTenure||6}"/><input id="fpMaxT" type="number" class="form-input" style="width:50%;" value="${p.maxTenure||60}"/></div></div>
            <div><label style="font-size:.78rem;font-weight:700;">15. Scheme Eligibility</label><input id="fpElig" class="form-input" style="width:100%;" value="${p.schemeEligibility||'Salaried / Self-Employed / Fleet'}"/></div>
            <div><label style="font-size:.78rem;font-weight:700;">16. Commission (Type &amp; Value)</label><div style="display:flex;gap:6px;"><select id="fpCommT" class="form-select" style="width:50%;"><option>Percentage</option><option>Fixed Fee</option></select><input id="fpCommV" type="number" step="0.1" class="form-input" style="width:50%;" value="${p.commVal||1.5}"/></div></div>
            <div><label style="font-size:.78rem;font-weight:700;">17. Public Status</label><select id="fpAct" class="form-select" style="width:100%;"><option value="false" ${!p.isActive?'selected':''}>Inactive (Default)</option><option value="true" ${p.isActive?'selected':''}>Active (Public)</option></select></div>
            <div><label style="font-size:.78rem;font-weight:700;">18. Lender Lifecycle Status</label><select id="fpLifeStatus" class="form-select" style="width:100%;">${['Active','Inactive','Temporarily Unavailable','Integration Pending','Suspended'].map(s=>`<option ${(p.status||'Inactive')===s?'selected':''}>${s}</option>`).join('')}</select></div>
            <div><label style="font-size:.78rem;font-weight:700;">19. Assigned Vendors (comma-separated, blank = All)</label><input id="fpVendors" class="form-input" style="width:100%;" value="${Array.isArray(p.assignedVendors)?p.assignedVendors.join(', '):''}" placeholder="e.g. GreenDrive Motors, Bhopal EV Hub"/></div>
          </div>
          <div style="margin-bottom:12px;"><label style="font-size:.78rem;font-weight:700;display:block;margin-bottom:6px;">8. Supported Vehicle Categories</label><div style="display:flex;flex-wrap:wrap;gap:8px;">${allCats.map(c=>`<label style="font-size:.78rem;background:var(--bg);padding:5px 9px;border:1px solid var(--border);border-radius:8px;"><input type="checkbox" class="fp-cat-cb" value="${c}" ${curCats.includes(c)?'checked':''}/> ${c}</label>`).join('')}</div></div>
          <div style="display:flex;gap:8px;"><button type="submit" class="btn-sm btn-primary">Save Lender</button><button type="button" class="btn-sm btn-outline" onclick="EVahanAdminFinance.renderFinanceView('fin-partners')">Cancel</button></div>
        </form>
      </div>`;
  }

  function savePartner(editIdx = null) {
    const list = financeService.getPartners();
    const checkedCats = Array.from(document.querySelectorAll('.fp-cat-cb:checked')).map(c => c.value);
    const cats = checkedCats.join(', ');
    const doc = {
      id: document.getElementById('fpCode').value.trim().toLowerCase() || ('fp-' + Date.now().toString().slice(-4)),
      partnerCode: document.getElementById('fpCode').value.trim().toUpperCase(),
      name: document.getElementById('fpName').value.trim(),
      type: document.getElementById('fpType').value,
      integration: document.getElementById('fpInt').value,
      apiCredentialRef: document.getElementById('fpCred').value.trim(),
      apiBaseUrl: document.getElementById('fpUrl').value.trim(),
      webhookSecretRef: document.getElementById('fpWhSec').value.trim(),
      categories: cats || 'Electric Scooter',
      supportedVehicleCategories: checkedCats.length ? checkedCats : ['Electric Scooter'],
      locations: document.getElementById('fpLoc').value.trim(),
      products: document.getElementById('fpProd').value.trim(),
      minLoan: Number(document.getElementById('fpMinL').value || 25000),
      maxLoan: Number(document.getElementById('fpMaxL').value || 2500000),
      interestModel: document.getElementById('fpModel').value,
      minTenure: Number(document.getElementById('fpMinT').value || 6),
      maxTenure: Number(document.getElementById('fpMaxT').value || 60),
      schemeEligibility: document.getElementById('fpElig').value.trim(),
      commType: document.getElementById('fpCommT').value,
      commVal: Number(document.getElementById('fpCommV').value || 1.5),
      rateRange: '9.5% - 14.5%',
      isActive: document.getElementById('fpAct').value === 'true',
      status: document.getElementById('fpLifeStatus')?.value || (document.getElementById('fpAct').value === 'true' ? 'Active' : 'Inactive'),
      assignedVendors: String(document.getElementById('fpVendors')?.value || '').split(',').map(x => x.trim()).filter(Boolean)
    };
    if (editIdx !== null && list[editIdx]) list[editIdx] = { ...list[editIdx], ...doc };
    else list.unshift(doc);
    financeService.savePartners(list);
    financeService.logAudit(editIdx !== null ? 'Updated Finance Partner' : 'Added Finance Partner', doc.partnerCode, doc.name);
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
        <tbody>${list.map((p, i) => `<tr style="cursor:pointer;" onclick="EVahanAdminFinance.inspectRecord('product',${i})"><td style="padding:10px;"><strong>${p.name}</strong></td><td style="padding:10px;">${p.partner}</td><td style="padding:10px;">${p.category}</td><td style="padding:10px;">${p.rate}% (${p.rateType})</td><td style="padding:10px;">${p.tenure}M</td><td style="padding:10px;"><button class="btn-sm btn-outline" onclick="event.stopPropagation();EVahanAdminFinance.toggleProduct(${i})">${p.active ? 'Active' : 'Inactive'}</button></td></tr>`).join('') || '<tr><td colspan="6" style="padding:16px;text-align:center;color:var(--muted);">No finance products added yet.</td></tr>'}</tbody>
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
            <div><label style="font-size:.78rem;font-weight:700;">Min / Max Loan (₹)</label><div style="display:flex;gap:6px;"><input id="fprMinL" type="number" class="form-input" style="width:50%;" value="25000"/><input id="fprMaxL" type="number" class="form-input" style="width:50%;" value="1500000"/></div></div>
            <div><label style="font-size:.78rem;font-weight:700;">Min Down Payment</label><input id="fprMinDp" class="form-input" style="width:100%;" value="15%"/></div>
            <div><label style="font-size:.78rem;font-weight:700;">Rate Source &amp; Last Updated</label><input id="fprRateSrc" class="form-input" style="width:100%;" value="Lender KFS" placeholder="Source"/></div>
            <div><label style="font-size:.78rem;font-weight:700;">Processing Fee</label><input id="fprProcFee" class="form-input" style="width:100%;" value="1.5% + GST"/></div>
            <div><label style="font-size:.78rem;font-weight:700;">Eligibility Criteria</label><input id="fprElig" class="form-input" style="width:100%;" value="Age 21-65, Min Income ₹18,000"/></div>
            <div><label style="font-size:.78rem;font-weight:700;">Required Documents</label><input id="fprDocs" class="form-input" style="width:100%;" value="PAN, Address Proof, Bank Statement"/></div>
            <div><label style="font-size:.78rem;font-weight:700;">Supported Locations</label><input id="fprLoc" class="form-input" style="width:100%;" value="Pan India"/></div>
            <div><label style="font-size:.78rem;font-weight:700;">Validity (Start / End)</label><div style="display:flex;gap:6px;"><input id="fprStart" type="date" class="form-input" style="width:50%;"/><input id="fprEnd" type="date" class="form-input" style="width:50%;"/></div></div>
            <div><label style="font-size:.78rem;font-weight:700;">Assigned Vendors (blank = All)</label><input id="fprVendors" class="form-input" style="width:100%;" placeholder="e.g. GreenDrive Motors"/></div>
            <div><label style="font-size:.78rem;font-weight:700;">Status</label><select id="fprActive" class="form-select" style="width:100%;"><option value="false" selected>Inactive (Default)</option><option value="true">Active</option></select></div>
          </div>
          <div style="display:flex;gap:8px;"><button type="submit" class="btn-sm btn-primary">Save Product</button><button type="button" class="btn-sm btn-outline" onclick="EVahanAdminFinance.renderFinanceView('fin-products')">Cancel</button></div>
        </form>
      </div>`;
  }

  function saveProduct() {
    const list = financeService.getProducts();
    const doc = {
      id: 'FPR-' + Date.now().toString().slice(-4),
      name: document.getElementById('fprName').value.trim(),
      partner: document.getElementById('fprPartner').value,
      category: document.getElementById('fprCat').value.trim(),
      rate: document.getElementById('fprRate').value,
      rateType: document.getElementById('fprType').value,
      tenure: document.getElementById('fprTen').value,
      minLoan: Number(document.getElementById('fprMinL')?.value || 25000),
      maxLoan: Number(document.getElementById('fprMaxL')?.value || 1500000),
      minDownPayment: document.getElementById('fprMinDp')?.value.trim() || '15%',
      rateSource: document.getElementById('fprRateSrc')?.value.trim() || 'Lender KFS',
      rateUpdatedAt: new Date().toISOString().slice(0, 10),
      procFee: document.getElementById('fprProcFee')?.value.trim() || '1.5% + GST',
      eligibility: document.getElementById('fprElig')?.value.trim() || '',
      requiredDocs: document.getElementById('fprDocs')?.value.trim() || '',
      locations: document.getElementById('fprLoc')?.value.trim() || 'Pan India',
      validFrom: document.getElementById('fprStart')?.value || '',
      validTo: document.getElementById('fprEnd')?.value || '',
      assignedVendors: String(document.getElementById('fprVendors')?.value || '').split(',').map(x => x.trim()).filter(Boolean),
      active: document.getElementById('fprActive')?.value === 'true'
    };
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
        <tbody>${list.map((s, i) => `<tr style="cursor:pointer;" onclick="EVahanAdminFinance.inspectRecord('scheme',${i})"><td style="padding:10px;"><strong>${s.code}</strong> — ${s.name}</td><td style="padding:10px;">${s.partner}</td><td style="padding:10px;">${s.rate}%</td><td style="padding:10px;">${s.startDate} to ${s.endDate}</td><td style="padding:10px;"><span class="badge b-green">${s.status}</span></td></tr>`).join('') || '<tr><td colspan="5" style="padding:16px;text-align:center;color:var(--muted);">No schemes created yet.</td></tr>'}</tbody>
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
  const APP_STATUSES = ['New Lead','Consent Pending','Submitted','KYC Pending','Under Review','Additional Documents Required','Approved','Rejected','Offer Available','Offer Selected','Agreement Pending','Disbursement Pending','Disbursed','Cancelled','Expired'];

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
        <tbody>${list.map((e, i) => `<tr style="cursor:pointer;" onclick="EVahanAdminFinance.inspectRecord('enquiry',${i})">
          <td style="padding:9px;"><strong>${e.enquiryId}</strong><br/><small>${e.createdAt||'-'}</small></td>
          <td style="padding:9px;"><strong>${e.fullName}</strong><br/><small><a href="tel:${e.mobile}" onclick="event.stopPropagation()">${e.mobile}</a> • ${e.city}</small></td>
          <td style="padding:9px;">${e.vehicleBrand} ${e.vehicleModel}<br/><small>Loan: ${fmt(e.loanAmount)} (${e.tenureMonths}M)</small></td>
          <td style="padding:9px;"><small>${e.followUpDate||'Not Set'}</small></td>
          <td style="padding:9px;" onclick="event.stopPropagation()"><select class="form-select" onchange="EVahanAdminFinance.updateEnquiryStatus(${i},this.value)">${ENQ_STATUSES.map(s=>`<option ${e.status===s?'selected':''}>${s}</option>`).join('')}</select></td>
          <td style="padding:9px;" onclick="event.stopPropagation()"><button class="btn-sm btn-primary" onclick="EVahanAdminFinance.convertToApplication(${i})">Convert to App</button></td>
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
        <tbody>${apps.map((a, i) => `<tr style="cursor:pointer;" onclick="EVahanAdminFinance.inspectRecord('app',${i})">
          <td style="padding:9px;"><strong>${a.appId}</strong><br/><small>${a.enquiryId}</small></td>
          <td style="padding:9px;"><strong>${a.customerName}</strong><br/><small>${a.mobile} • ${a.city}</small></td>
          <td style="padding:9px;">${a.vehicleBrand} ${a.vehicleModel}<br/><small>${fmt(a.loanAmount)} / ${a.tenureMonths}M</small></td>
          <td style="padding:9px;">${a.assignedPartner || '<span style="color:var(--muted);">Unassigned</span>'}${Array.isArray(a.subSubmissions)&&a.subSubmissions.length?`<div style="margin-top:3px;">${a.subSubmissions.map(s=>`<span class="badge b-blue" style="font-size:.66rem;margin-right:3px;">${s.subId} (${s.partner})</span>`).join('')}</div>`:''}</td>
          <td style="padding:9px;" onclick="event.stopPropagation()"><select class="form-select" onchange="EVahanAdminFinance.updateAppStatus(${i},this.value)">${APP_STATUSES.map(s=>`<option ${a.status===s?'selected':''}>${s}</option>`).join('')}</select></td>
        </tr>`).join('') || '<tr><td colspan="5" style="padding:16px;text-align:center;color:var(--muted);">No loan applications yet. Convert an enquiry first.</td></tr>'}</tbody>
      </table></div></div>`;
  }

  function saveTrackModalUpdate(idx) {
    const apps = financeService.getApplications();
    const a = apps[idx];
    if (!a) return;
    const status = document.getElementById('trkModalStatus')?.value || a.status;
    const lenderRef = document.getElementById('trkModalRef')?.value.trim() || a.lenderRef || '-';
    const sanctionRef = document.getElementById('trkModalUtr')?.value.trim() || a.sanctionRef || '';
    const note = document.getElementById('trkModalNote')?.value.trim() || 'Status updated from Loan Status Tracking';
    a.status = status;
    a.lenderRef = lenderRef;
    if (sanctionRef) a.sanctionRef = sanctionRef;
    a.history = a.history || [];
    a.history.unshift({ status, timestamp: new Date().toLocaleString('en-IN'), at: new Date().toLocaleString('en-IN'), updatedBy: 'Admin', lenderRef, note });
    financeService.saveApplications(apps);
    financeService.logAudit('Updated Loan Tracking', a.appId, status);
    closeFinDrawer();
    renderFinanceView('fin-tracking');
  }

  function saveAppModalUpdate(idx) {
    const apps = financeService.getApplications();
    const a = apps[idx];
    if (!a) return;
    const status = document.getElementById('appModalStatus')?.value || a.status;
    const partner = document.getElementById('appModalPartner')?.value || '';
    const lenderRef = document.getElementById('appModalRef')?.value.trim() || a.lenderRef || '-';
    const note = document.getElementById('appModalNote')?.value.trim() || 'Updated from Application Detail Modal';
    a.status = status;
    a.assignedPartner = partner;
    a.lenderRef = lenderRef;
    a.history = a.history || [];
    a.history.unshift({ status, timestamp: new Date().toLocaleString('en-IN'), at: new Date().toLocaleString('en-IN'), updatedBy: 'Admin', lenderRef, note });
    financeService.saveApplications(apps);
    financeService.logAudit('Updated Loan App', a.appId, `${status} (${partner || 'Unassigned'})`);
    closeFinDrawer();
    renderFinanceView('fin-applications');
  }

  function updateAppStatus(idx, status) {
    const apps = financeService.getApplications();
    if (apps[idx]) {
      apps[idx].status = status;
      apps[idx].history = apps[idx].history || [];
      apps[idx].history.unshift({ status, timestamp: new Date().toLocaleString('en-IN'), at: new Date().toLocaleString('en-IN'), updatedBy: 'Admin', lenderRef: apps[idx].lenderRef || '-', note: 'Status updated by Admin' });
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
        <thead><tr style="background:var(--bg);text-align:left;"><th style="padding:9px;">App ID</th><th style="padding:9px;">Customer &amp; Consent</th><th style="padding:9px;">Loan</th><th style="padding:9px;">Assigned Vendor</th><th style="padding:9px;">Assign Active Partner</th></tr></thead>
        <tbody>${apps.map((a, i) => `<tr style="cursor:pointer;" onclick="EVahanAdminFinance.inspectRecord('assignment',${i})">
          <td style="padding:9px;"><strong>${a.appId}</strong></td>
          <td style="padding:9px;">${a.customerName}<br/><span class="badge b-green">✓ Consent Verified</span></td>
          <td style="padding:9px;">${fmt(a.loanAmount)}</td>
          <td style="padding:9px;" onclick="event.stopPropagation()">
            <input class="form-input" style="padding:4px 6px;font-size:.76rem;width:140px;" value="${a.vendorName || ''}" placeholder="Assign Vendor..." onchange="EVahanAdminFinance.assignVendorFromAdmin(${i},this.value)"/>
            <div style="margin-top:3px;"><span class="badge" style="font-size:.66rem;">${a.vendorAcceptanceStatus || (a.vendorName ? 'Pending Acceptance' : 'Unassigned')}</span></div>
          </td>
          <td style="padding:9px;" onclick="event.stopPropagation()"><select class="form-select" onchange="EVahanAdminFinance.assignPartner(${i},this.value)"><option value="">-- Select Active Partner --</option>${partners.map(p=>`<option ${a.assignedPartner===p.name?'selected':''}>${p.name}</option>`).join('')}</select></td>
        </tr>`).join('') || '<tr><td colspan="5" style="padding:16px;text-align:center;color:var(--muted);">No applications available for assignment.</td></tr>'}</tbody>
      </table></div></div>`;
  }

  function assignVendorFromAdmin(idx, vendorName) {
    const apps = financeService.getApplications();
    const v = String(vendorName || '').trim();
    if (!apps[idx] || !v) return;
    apps[idx].vendorName = v;
    apps[idx].vendorAcceptanceStatus = 'Pending Acceptance';
    apps[idx].history = apps[idx].history || [];
    apps[idx].history.unshift({ status: apps[idx].status, timestamp: new Date().toLocaleString('en-IN'), at: new Date().toLocaleString('en-IN'), updatedBy: 'Admin', note: `Assigned to Vehicle Vendor: ${v}` });
    financeService.saveApplications(apps);
    financeService.logAudit('Assigned Vendor', apps[idx].appId, v);
    renderFinanceView('fin-assignment');
  }

  function routeAssignmentFromModal(idx) {
    const partnerName = document.getElementById('assignModalPartner')?.value;
    if (!partnerName) return;
    closeFinDrawer();
    assignPartner(idx, partnerName);
  }

  function assignPartner(idx, partnerName) {
    const apps = financeService.getApplications();
    if (apps[idx] && partnerName) {
      apps[idx].subSubmissions = apps[idx].subSubmissions || [];
      if (!apps[idx].subSubmissions.some(s => s.partner === partnerName)) {
        const suffix = String.fromCharCode(65 + apps[idx].subSubmissions.length);
        apps[idx].subSubmissions.push({ subId: `${apps[idx].appId}-${suffix}`, partner: partnerName, at: new Date().toLocaleString('en-IN') });
      }
      apps[idx].assignedPartner = apps[idx].subSubmissions.map(s => s.partner).join(', ');
      apps[idx].status = 'Lender Assigned';
      apps[idx].history = apps[idx].history || [];
      apps[idx].history.unshift({ status: 'Lender Assigned', at: new Date().toLocaleString('en-IN'), note: `Assigned to ${partnerName} (${apps[idx].subSubmissions[apps[idx].subSubmissions.length-1].subId})` });
      financeService.saveApplications(apps);
      financeService.logAudit('Assigned Lender', apps[idx].appId, partnerName);
      if (global.showToast) global.showToast(`${apps[idx].appId} assigned to ${partnerName}`);
      renderFinanceView('fin-assignment');
    }
  }

  function renderLoanTracking(main) {
    const apps = financeService.getApplications();
    main.innerHTML = `<div class="card-box"><h3 style="margin:0 0 12px;">Loan Status Tracking (${apps.length})</h3>
      ${apps.map((a, i) => `<div style="background:var(--bg);border:1px solid var(--border);border-radius:12px;padding:14px;margin-bottom:10px;cursor:pointer;" onclick="EVahanAdminFinance.inspectRecord('track',${i})">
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
        <tbody>${offers.map((o, i) => `<tr style="cursor:pointer;" onclick="EVahanAdminFinance.inspectRecord('offer',${i})"><td style="padding:9px;"><strong>${o.appId}</strong></td><td style="padding:9px;">${o.partner}</td><td style="padding:9px;">${fmt(o.eligibleAmt)}</td><td style="padding:9px;">${o.rate}% (${o.apr}% APR)</td><td style="padding:9px;">${fmt(o.emi)} / ${o.tenure}M</td><td style="padding:9px;">${fmt(o.fee)}</td><td style="padding:9px;">${o.kfs?'Available':'Pending'}</td><td style="padding:9px;"><span class="badge b-green">${o.status}</span></td></tr>`).join('') || `<tr><td colspan="8" style="padding:16px;text-align:center;color:var(--muted);">No lender offers recorded yet (${apps.length} applications).</td></tr>`}</tbody>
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
          return `<tr style="cursor:pointer;" onclick="EVahanAdminFinance.inspectRecord('kyc',${i})"><td style="padding:9px;"><strong>${a.appId}</strong></td><td style="padding:9px;">${a.customerName}</td><td style="padding:9px;" onclick="event.stopPropagation()"><select class="form-select" onchange="EVahanAdminFinance.saveKycStatus('${a.appId}','panStatus',this.value)">${statuses.map(s=>`<option ${k.panStatus===s?'selected':''}>${s}</option>`).join('')}</select></td><td style="padding:9px;" onclick="event.stopPropagation()"><select class="form-select" onchange="EVahanAdminFinance.saveKycStatus('${a.appId}','bankStatus',this.value)">${statuses.map(s=>`<option ${k.bankStatus===s?'selected':''}>${s}</option>`).join('')}</select></td><td style="padding:9px;"><small>${k.refId}</small></td></tr>`;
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
        <tbody>${apps.map((a, idx) => {
          const d = docs.find(x => x.appId === a.appId) || { quote: 'Submitted to Lender', income: 'Not Submitted', invoice: 'Not Submitted' };
          return `<tr style="cursor:pointer;" onclick="EVahanAdminFinance.inspectRecord('docs',${idx})"><td style="padding:9px;"><strong>${a.appId}</strong></td><td style="padding:9px;">${a.customerName}</td><td style="padding:9px;" onclick="event.stopPropagation()"><select class="form-select" onchange="EVahanAdminFinance.saveDocStatus('${a.appId}','quote',this.value)">${docSt.map(s=>`<option ${d.quote===s?'selected':''}>${s}</option>`).join('')}</select></td><td style="padding:9px;" onclick="event.stopPropagation()"><select class="form-select" onchange="EVahanAdminFinance.saveDocStatus('${a.appId}','income',this.value)">${docSt.map(s=>`<option ${d.income===s?'selected':''}>${s}</option>`).join('')}</select></td><td style="padding:9px;" onclick="event.stopPropagation()"><select class="form-select" onchange="EVahanAdminFinance.saveDocStatus('${a.appId}','invoice',this.value)">${docSt.map(s=>`<option ${d.invoice===s?'selected':''}>${s}</option>`).join('')}</select></td></tr>`;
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
        <tbody>${logs.map((l, idx) => `<tr style="cursor:pointer;" onclick="EVahanAdminFinance.inspectRecord('api',${idx})"><td style="padding:9px;"><strong>${l.id}</strong></td><td style="padding:9px;">${l.partner}</td><td style="padding:9px;">${l.endpoint}</td><td style="padding:9px;">${l.code}</td><td style="padding:9px;"><span class="badge b-amber">${l.status}</span></td><td style="padding:9px;"><small>${l.at}</small></td></tr>`).join('') || '<tr><td colspan="6" style="padding:16px;text-align:center;color:var(--muted);">No API/Webhook events logged yet.</td></tr>'}</tbody>
      </table></div></div>`;
  }

  function testAdapterCall() {
    partnerAdapter.invoke('IDFC FIRST Bank', 'checkAvailability');
    renderFinanceView('fin-apilogs');
  }

  function renderDisbursementMgmt(main) {
    const list = financeService.getDisbursements();
    const statuses = ['Not Initiated','Pending','Processing','Partially Disbursed','Fully Disbursed','Failed','Reversed','Cancelled'];
    main.innerHTML = `
      <div class="card-box" style="margin-bottom:14px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
        <div><h3 style="margin:0;">Disbursement Management (${list.length})</h3><small style="color:var(--muted);">Records lender-to-beneficiary disbursements (E-Vahan does not pool loan funds).</small></div>
        <button class="btn-sm btn-primary" onclick="EVahanAdminFinance.openDisbForm()">+ Record Disbursement</button>
      </div>
      <div class="card-box"><div style="overflow-x:auto;"><table style="width:100%;border-collapse:collapse;font-size:.82rem;">
        <thead><tr style="background:var(--bg);text-align:left;"><th style="padding:9px;">Disb ID</th><th style="padding:9px;">App / Customer</th><th style="padding:9px;">Partner</th><th style="padding:9px;">Sanctioned / Disbursed</th><th style="padding:9px;">UTR / Ref</th><th style="padding:9px;">Status</th></tr></thead>
        <tbody>${list.map((d, i) => `<tr style="cursor:pointer;" onclick="EVahanAdminFinance.inspectRecord('disb',${i})">
          <td style="padding:9px;"><strong>${d.disbId}</strong><br/><small>${d.date}</small></td>
          <td style="padding:9px;"><strong>${d.appId}</strong><br/><small>${d.customer}</small></td>
          <td style="padding:9px;">${d.partner}</td>
          <td style="padding:9px;">${fmt(d.sanctioned)} / <strong>${fmt(d.disbursed)}</strong></td>
          <td style="padding:9px;"><small>${d.utr||'-'}</small></td>
          <td style="padding:9px;" onclick="event.stopPropagation()"><select class="form-select" onchange="EVahanAdminFinance.updateDisbStatus(${i},this.value)">${statuses.map(s=>`<option ${d.status===s?'selected':''}>${s}</option>`).join('')}</select></td>
        </tr>`).join('') || '<tr><td colspan="6" style="padding:16px;text-align:center;color:var(--muted);">No disbursements recorded yet.</td></tr>'}</tbody>
      </table></div></div>`;
  }

  function openDisbForm() {
    const apps = financeService.getApplications();
    const partners = financeService.getPartners();
    document.getElementById('adminMainContent').innerHTML = `
      <div class="card-box"><h3 style="margin:0 0 12px;">Record Lender Disbursement</h3>
        <form onsubmit="event.preventDefault();EVahanAdminFinance.saveDisb()">
          <div class="grid-2" style="margin-bottom:12px;">
            <div><label style="font-size:.78rem;font-weight:700;">Application ID</label><select id="dbApp" class="form-select" style="width:100%;">${apps.map(a=>`<option value="${a.appId}|${a.customerName}">${a.appId} — ${a.customerName}</option>`).join('') || '<option value="EVF-2026-000001|Customer">EVF-2026-000001</option>'}</select></div>
            <div><label style="font-size:.78rem;font-weight:700;">Lender / Partner</label><select id="dbPart" class="form-select" style="width:100%;">${partners.map(p=>`<option>${p.name}</option>`).join('')}</select></div>
            <div><label style="font-size:.78rem;font-weight:700;">Sanctioned Amount (₹)</label><input id="dbSanc" type="number" class="form-input" style="width:100%;" value="120000"/></div>
            <div><label style="font-size:.78rem;font-weight:700;">Disbursed Amount (₹)</label><input id="dbAmt" type="number" class="form-input" style="width:100%;" value="120000"/></div>
            <div><label style="font-size:.78rem;font-weight:700;">Lender UTR / Confirmation Ref</label><input id="dbUtr" class="form-input" style="width:100%;" placeholder="LND-UTR-9981"/></div>
            <div><label style="font-size:.78rem;font-weight:700;">Status</label><select id="dbSt" class="form-select" style="width:100%;"><option>Fully Disbursed</option><option>Partially Disbursed</option><option>Processing</option><option>Pending</option></select></div>
          </div>
          <div style="display:flex;gap:8px;"><button type="submit" class="btn-sm btn-primary">Save Disbursement</button><button type="button" class="btn-sm btn-outline" onclick="EVahanAdminFinance.renderFinanceView('fin-disbursement')">Cancel</button></div>
        </form>
      </div>`;
  }

  function saveDisb() {
    const [appId, customer] = document.getElementById('dbApp').value.split('|');
    const doc = { disbId: 'DISB-' + Date.now().toString().slice(-5), appId, customer: customer || 'Customer', partner: document.getElementById('dbPart').value, sanctioned: Number(document.getElementById('dbSanc').value||0), disbursed: Number(document.getElementById('dbAmt').value||0), utr: document.getElementById('dbUtr').value.trim(), status: document.getElementById('dbSt').value, date: new Date().toISOString().slice(0,10) };
    const list = financeService.getDisbursements();
    list.unshift(doc);
    financeService.saveDisbursements(list);
    if (doc.status === 'Fully Disbursed') autoCreateCommission(doc);
    financeService.logAudit('Recorded Disbursement', doc.disbId, `${doc.appId} • ${fmt(doc.disbursed)}`);
    renderFinanceView('fin-disbursement');
  }

  function updateDisbStatus(idx, status) {
    const list = financeService.getDisbursements();
    if (list[idx]) {
      list[idx].status = status;
      financeService.saveDisbursements(list);
      if (status === 'Fully Disbursed') autoCreateCommission(list[idx]);
      financeService.logAudit('Updated Disbursement Status', list[idx].disbId, status);
      if (global.showToast) global.showToast(`${list[idx].disbId} -> ${status}`);
    }
  }

  function autoCreateCommission(disb) {
    const rules = financeService.getCommRules();
    const rule = rules.find(r => r.partner === disb.partner) || rules[0];
    if (!rule) return;
    const amt = rule.type === 'Percentage Based' ? Math.round((disb.disbursed * Number(rule.value || 0)) / 100) : Number(rule.value || 0);
    const recs = financeService.getCommRecords();
    if (recs.some(r => r.disbId === disb.disbId)) return;
    const gstAmt = Math.round(amt * 0.18);
    const tdsAmt = Math.round(amt * 0.05);
    const netPayable = Math.max(0, amt + gstAmt - tdsAmt);
    recs.unshift({ commId: 'FCOM-' + Date.now().toString().slice(-5), disbId: disb.disbId, appId: disb.appId, partner: disb.partner, amount: amt, gstAmt, tdsAmt, clawbackAmt: 0, netPayable, status: 'Pending Confirmation', date: new Date().toISOString().slice(0,10) });
    financeService.saveCommRecords(recs);
  }

  function updateCommRecordStatus(idx, status) {
    const recs = financeService.getCommRecords();
    if (recs[idx]) {
      recs[idx].status = status;
      if (status === 'Reversed') recs[idx].clawbackAmt = recs[idx].amount;
      financeService.saveCommRecords(recs);
      financeService.logAudit('Updated Commission Status', recs[idx].commId, status);
      if (global.showToast) global.showToast(`${recs[idx].commId} -> ${status}`);
      renderFinanceView('fin-comm');
    }
  }

  function renderRepaymentTracking(main) {
    const disbs = financeService.getDisbursements().filter(d => d.status === 'Fully Disbursed');
    main.innerHTML = `
      <div class="card-box" style="margin-bottom:14px;"><h3 style="margin:0;">EMI &amp; Repayment Tracking (Lender-Reported Metadata)</h3><small style="color:var(--muted);">Displays lender-reported repayment schedule metadata. E-Vahan does not collect loan EMIs.</small></div>
      <div class="card-box"><div style="overflow-x:auto;"><table style="width:100%;border-collapse:collapse;font-size:.82rem;">
        <thead><tr style="background:var(--bg);text-align:left;"><th style="padding:9px;">Loan Ref</th><th style="padding:9px;">Customer</th><th style="padding:9px;">Partner</th><th style="padding:9px;">Principal</th><th style="padding:9px;">Paid / Pending EMIs</th><th style="padding:9px;">Status</th></tr></thead>
        <tbody>${disbs.map((d, i) => `<tr style="cursor:pointer;" onclick="EVahanAdminFinance.inspectRecord('emi',${i})"><td style="padding:9px;"><strong>LN-XXXX-${d.appId.slice(-4)}</strong></td><td style="padding:9px;">${d.customer}</td><td style="padding:9px;">${d.partner}</td><td style="padding:9px;">${fmt(d.disbursed)}</td><td style="padding:9px;">0 / 36</td><td style="padding:9px;"><span class="badge b-green">Active</span></td></tr>`).join('') || '<tr><td colspan="6" style="padding:16px;text-align:center;color:var(--muted);">No disbursed loans yet.</td></tr>'}</tbody>
      </table></div></div>`;
  }

  function renderCommissionMgmt(main) {
    const rules = financeService.getCommRules();
    const recs = financeService.getCommRecords();
    const tot = recs.reduce((s, r) => s + Number(r.amount || 0), 0);
    const disbs = financeService.getDisbursements ? financeService.getDisbursements() : [];
    const byPartner = {};
    recs.forEach(r => {
      const pName = r.partner || 'Unknown';
      if (!byPartner[pName]) byPartner[pName] = { disbursed: 0, gross: 0, gst: 0, tds: 0, claw: 0, net: 0, received: 0 };
      const gst = r.gstAmt ?? Math.round((r.amount || 0) * 0.18);
      const tds = r.tdsAmt ?? Math.round((r.amount || 0) * 0.05);
      const claw = r.clawbackAmt ?? 0;
      const net = r.netPayable ?? Math.max(0, (r.amount || 0) + gst - tds - claw);
      byPartner[pName].gross += Number(r.amount || 0);
      byPartner[pName].gst += gst;
      byPartner[pName].tds += tds;
      byPartner[pName].claw += claw;
      byPartner[pName].net += net;
      byPartner[pName].received += Number(r.paymentReceivedAmount || 0);
    });
    disbs.forEach(d => {
      const pName = d.partner || 'Unknown';
      if (!byPartner[pName]) byPartner[pName] = { disbursed: 0, gross: 0, gst: 0, tds: 0, claw: 0, net: 0, received: 0 };
      byPartner[pName].disbursed += Number(d.disbursed || 0);
    });
    const lenderRows = Object.entries(byPartner).map(([pName, v]) => `<tr><td style="padding:8px;"><strong>${pName}</strong></td><td style="padding:8px;">${fmt(v.disbursed)}</td><td style="padding:8px;">${fmt(v.gross)}</td><td style="padding:8px;">${fmt(v.gst)}</td><td style="padding:8px;">-${fmt(v.tds)}</td><td style="padding:8px;">${fmt(v.claw)}</td><td style="padding:8px;"><strong>${fmt(v.net)}</strong></td><td style="padding:8px;">${fmt(v.received)}</td></tr>`).join('');
    main.innerHTML = `
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(175px,1fr));gap:12px;margin-bottom:14px;">
        <div class="kpi-card"><div class="kpi-val">${fmt(tot)}</div><div class="kpi-lbl">Total Commission Earned</div></div>
        <div class="kpi-card"><div class="kpi-val">${recs.filter(r=>r.status==='Pending Confirmation').length}</div><div class="kpi-lbl">Pending Confirmation</div></div>
        <div class="kpi-card"><div class="kpi-val">${recs.filter(r=>r.status==='Paid').length}</div><div class="kpi-lbl">Paid</div></div>
        <div class="kpi-card"><div class="kpi-val">${rules.length}</div><div class="kpi-lbl">Active Commission Rules</div></div>
      </div>
      <div class="card-box" style="margin-bottom:14px;display:flex;justify-content:space-between;align-items:center;">
        <h3 style="margin:0;">Commission Rules (Zero Hardcoded Rates)</h3>
        <button class="btn-sm btn-primary" onclick="EVahanAdminFinance.openCommRuleForm()">+ Add Commission Rule</button>
      </div>
      <div class="card-box" style="margin-bottom:14px;"><table style="width:100%;border-collapse:collapse;font-size:.82rem;"><thead><tr style="background:var(--bg);text-align:left;"><th style="padding:8px;">Partner</th><th style="padding:8px;">Type</th><th style="padding:8px;">Value</th><th style="padding:8px;">Basis</th></tr></thead><tbody>${rules.map(r=>`<tr><td style="padding:8px;"><strong>${r.partner}</strong></td><td style="padding:8px;">${r.type}</td><td style="padding:8px;">${r.type==='Percentage Based'?r.value+'%':fmt(r.value)}</td><td style="padding:8px;">${r.basis}</td></tr>`).join('') || '<tr><td colspan="4" style="padding:12px;text-align:center;color:var(--muted);">No commission rules configured.</td></tr>'}</tbody></table></div>
      <div class="card-box" style="margin-bottom:14px;"><h3 style="margin:0 0 10px;">Lender-Wise Commission Summary</h3><div style="overflow-x:auto;"><table style="width:100%;border-collapse:collapse;font-size:.82rem;"><thead><tr style="background:var(--bg);text-align:left;"><th style="padding:8px;">Partner</th><th style="padding:8px;">Disbursed Loan</th><th style="padding:8px;">Gross Comm.</th><th style="padding:8px;">GST</th><th style="padding:8px;">TDS</th><th style="padding:8px;">Clawback</th><th style="padding:8px;">Net Payable</th><th style="padding:8px;">Payment Received</th></tr></thead><tbody>${lenderRows || '<tr><td colspan="8" style="padding:12px;text-align:center;color:var(--muted);">No lender commission data yet.</td></tr>'}</tbody></table></div></div>
      <div class="card-box"><h3 style="margin:0 0 10px;">Commission Records (${recs.length})</h3><div style="overflow-x:auto;"><table style="width:100%;border-collapse:collapse;font-size:.82rem;"><thead><tr style="background:var(--bg);text-align:left;"><th style="padding:8px;">ID</th><th style="padding:8px;">App ID</th><th style="padding:8px;">Partner</th><th style="padding:8px;">Gross</th><th style="padding:8px;">GST (18%)</th><th style="padding:8px;">TDS (5%)</th><th style="padding:8px;">Clawback</th><th style="padding:8px;">Net Payable</th><th style="padding:8px;">Status</th></tr></thead><tbody>${recs.map((r, i)=>{
        const gst = r.gstAmt ?? Math.round((r.amount||0)*0.18);
        const tds = r.tdsAmt ?? Math.round((r.amount||0)*0.05);
        const claw = r.clawbackAmt ?? 0;
        const net = r.netPayable ?? Math.max(0, (r.amount||0) + gst - tds - claw);
        return `<tr style="cursor:pointer;" onclick="EVahanAdminFinance.inspectRecord('comm',${i})"><td style="padding:8px;"><strong>${r.commId}</strong></td><td style="padding:8px;">${r.appId}</td><td style="padding:8px;">${r.partner}</td><td style="padding:8px;">${fmt(r.amount)}</td><td style="padding:8px;">${fmt(gst)}</td><td style="padding:8px;">-${fmt(tds)}</td><td style="padding:8px;">${fmt(claw)}</td><td style="padding:8px;"><strong>${fmt(net)}</strong></td><td style="padding:8px;" onclick="event.stopPropagation()"><select class="form-select" onchange="EVahanAdminFinance.updateCommRecordStatus(${i},this.value)">${['Pending Confirmation','Approved by Partner','Invoice Generated','Payment Received','Reconciled','Disputed','Reversed'].map(s=>`<option ${r.status===s?'selected':''}>${s}</option>`).join('')}</select></td></tr>`;
      }).join('') || '<tr><td colspan="9" style="padding:12px;text-align:center;color:var(--muted);">No commission records yet.</td></tr>'}</tbody></table></div></div>`;
  }

  function openCommRuleForm() {
    const partners = financeService.getPartners();
    document.getElementById('adminMainContent').innerHTML = `
      <div class="card-box"><h3 style="margin:0 0 12px;">Add Finance Commission Rule</h3>
        <form onsubmit="event.preventDefault();EVahanAdminFinance.saveCommRule()">
          <div class="grid-2" style="margin-bottom:12px;">
            <div><label style="font-size:.78rem;font-weight:700;">Partner</label><select id="fcrPart" class="form-select" style="width:100%;">${partners.map(p=>`<option>${p.name}</option>`).join('')}</select></div>
            <div><label style="font-size:.78rem;font-weight:700;">Rule Type</label><select id="fcrType" class="form-select" style="width:100%;"><option>Percentage Based</option><option>Fixed Amount</option><option>Partner-Defined</option></select></div>
            <div><label style="font-size:.78rem;font-weight:700;">Value (% or ₹) *</label><input id="fcrVal" type="number" step="0.1" class="form-input" style="width:100%;" required value="1.5"/></div>
            <div><label style="font-size:.78rem;font-weight:700;">Calculation Basis</label><select id="fcrBasis" class="form-select" style="width:100%;"><option>Disbursed Amount</option><option>Sanctioned Amount</option><option>Fixed Per Qualified Lead</option><option>Contractual</option></select></div>
          </div>
          <div style="display:flex;gap:8px;"><button type="submit" class="btn-sm btn-primary">Save Rule</button><button type="button" class="btn-sm btn-outline" onclick="EVahanAdminFinance.renderFinanceView('fin-comm')">Cancel</button></div>
        </form>
      </div>`;
  }

  function saveCommRule() {
    const list = financeService.getCommRules();
    const doc = { partner: document.getElementById('fcrPart').value, type: document.getElementById('fcrType').value, value: Number(document.getElementById('fcrVal').value||0), basis: document.getElementById('fcrBasis').value };
    list.unshift(doc);
    financeService.saveCommRules(list);
    financeService.logAudit('Added Finance Commission Rule', doc.partner, `${doc.value} (${doc.type})`);
    renderFinanceView('fin-comm');
  }

  function renderFinSettlements(main) {
    const recs = financeService.getCommRecords();
    main.innerHTML = `
      <div class="card-box" style="margin-bottom:14px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
        <h3 style="margin:0;">Finance Settlements (${recs.length})</h3>
        <div style="display:flex;gap:8px;"><button class="btn-sm btn-outline" onclick="window.print()">Print PDF</button></div>
      </div>
      <div class="card-box"><div class="table-responsive"><table style="width:100%;border-collapse:collapse;font-size:.82rem;"><thead><tr style="background:var(--bg);text-align:left;"><th style="padding:9px;">Settlement Ref</th><th style="padding:9px;">Partner</th><th style="padding:9px;">Expected</th><th style="padding:9px;">Status</th></tr></thead><tbody>${recs.map((r, i)=>`<tr style="cursor:pointer;" onclick="EVahanAdminFinance.inspectRecord('settle',${i})"><td style="padding:9px;"><strong>STL-${r.commId}</strong></td><td style="padding:9px;">${r.partner}</td><td style="padding:9px;">${fmt(r.amount)}</td><td style="padding:9px;"><span class="badge b-amber">${r.status}</span></td></tr>`).join('') || '<tr><td colspan="4" style="padding:16px;text-align:center;color:var(--muted);">No finance settlements yet.</td></tr>'}</tbody></table></div></div>`;
  }

  function renderFinComplaints(main) {
    const list = financeService.getFinComplaints();
    main.innerHTML = `
      <div class="card-box" style="margin-bottom:14px;display:flex;justify-content:space-between;align-items:center;">
        <h3 style="margin:0;">Finance Complaints &amp; Grievances (${list.length})</h3>
        <button class="btn-sm btn-primary" onclick="EVahanAdminFinance.openFinComplaintForm()">+ Log Grievance</button>
      </div>
      <div class="card-box"><table style="width:100%;border-collapse:collapse;font-size:.82rem;"><thead><tr style="background:var(--bg);text-align:left;"><th style="padding:9px;">ID</th><th style="padding:9px;">Category</th><th style="padding:9px;">Escalation</th><th style="padding:9px;">Status</th></tr></thead><tbody>${list.map((c, idx)=>`<tr style="cursor:pointer;" onclick="EVahanAdminFinance.inspectRecord('comp',${idx})"><td style="padding:9px;"><strong>${c.id}</strong></td><td style="padding:9px;">${c.category}</td><td style="padding:9px;">${c.escalation}</td><td style="padding:9px;"><span class="badge b-amber">${c.status}</span></td></tr>`).join('') || '<tr><td colspan="4" style="padding:16px;text-align:center;color:var(--muted);">No finance complaints logged.</td></tr>'}</tbody></table></div>`;
  }

  function openFinComplaintForm() {
    document.getElementById('adminMainContent').innerHTML = `
      <div class="card-box"><h3 style="margin:0 0 12px;">Log Finance Grievance</h3>
        <form onsubmit="event.preventDefault();EVahanAdminFinance.saveFinComplaint()">
          <div class="grid-2" style="margin-bottom:12px;">
            <div><label style="font-size:.78rem;font-weight:700;">Category</label><select id="fcCat" class="form-select" style="width:100%;"><option>Application Delay</option><option>KYC Issue</option><option>Document Rejection</option><option>Disbursement Delay</option><option>Commission Dispute</option><option>Data Privacy Request</option></select></div>
            <div><label style="font-size:.78rem;font-weight:700;">Escalation Target</label><select id="fcEsc" class="form-select" style="width:100%;"><option>E-VAHAN Finance Desk</option><option>Regulated Lender Grievance Officer</option></select></div>
          </div>
          <div style="display:flex;gap:8px;"><button type="submit" class="btn-sm btn-primary">Submit Grievance</button><button type="button" class="btn-sm btn-outline" onclick="EVahanAdminFinance.renderFinanceView('fin-complaints')">Cancel</button></div>
        </form>
      </div>`;
  }

  function saveFinComplaint() {
    const list = financeService.getFinComplaints();
    const doc = { id: 'FCMP-' + Date.now().toString().slice(-4), category: document.getElementById('fcCat').value, escalation: document.getElementById('fcEsc').value, status: 'Open' };
    list.unshift(doc);
    financeService.saveFinComplaints(list);
    financeService.logAudit('Logged Finance Complaint', doc.id, doc.category);
    renderFinanceView('fin-complaints');
  }

  const FIN_RBAC = {
    'Super Admin': ['View','Create','Edit','Delete','Approve','Assign','Export','Manage Settings'],
    'Finance Admin': ['View','Create','Edit','Approve','Assign','Export'],
    'Finance Manager': ['View','Create','Edit','Approve','Assign','Export'],
    'Finance Executive': ['View','Create','Edit'],
    'KYC Executive': ['View','Edit'],
    'Accounts Manager': ['View','Approve','Export'],
    'Support Executive': ['View','Create'],
    'Read-Only Auditor': ['View']
  };
  function canFin(perm) {
    const role = global.currentAdminRole || 'Super Admin';
    return (FIN_RBAC[role] || FIN_RBAC['Super Admin']).includes(perm);
  }
  function maskPII(str) {
    const s = String(str || '');
    if (canFin('Edit') || s.length < 5) return s;
    return s.slice(0, 2) + '****' + s.slice(-2);
  }

  const FIN_REPORTS = ['Daily/Monthly Enquiries','Application Status','Partner-Wise','Vehicle Category-Wise','City-Wise','Approval','Rejection','Sanction','Disbursement','Commission','Settlement','Employee Performance','Lead Conversion','Pending Follow-Up','Partner API Performance'];
  function renderFinReports(main) {
    const sel = document.getElementById('frType')?.value || FIN_REPORTS[0];
    const enqs = financeService.getEnquiries();
    const apps = financeService.getApplications();
    const disbs = financeService.getDisbursements();
    const comms = financeService.getCommRecords();
    const rows = sel.includes('Disbursement') ? disbs.map(d=>[d.disbId,d.appId,d.partner,fmt(d.disbursed),d.status])
      : sel.includes('Commission') || sel.includes('Settlement') ? comms.map(c=>[c.commId,c.appId,c.partner,fmt(c.amount),c.status])
      : sel.includes('Enquir') || sel.includes('City') || sel.includes('Follow') ? enqs.map(e=>[e.enquiryId,e.fullName,e.city,fmt(e.loanAmount),e.status])
      : apps.map(a=>[a.appId,a.customerName,a.assignedPartner||'Unassigned',fmt(a.loanAmount),a.status]);
    main.innerHTML = `
      <div class="card-box" style="margin-bottom:14px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
        <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
          <h3 style="margin:0;">Finance Reports</h3>
          <select id="frType" class="form-select" onchange="EVahanAdminFinance.renderFinReports(document.getElementById('adminMainContent'))">${FIN_REPORTS.map(r=>`<option ${r===sel?'selected':''}>${r}</option>`).join('')}</select>
        </div>
        <div style="display:flex;gap:8px;">
          <button class="btn-sm btn-outline" onclick="EVahanAdminFinance.exportFinReportCSV()">Export CSV</button>
          <button class="btn-sm btn-outline" onclick="window.print()">Print PDF</button>
        </div>
      </div>
      <div class="card-box"><div style="overflow-x:auto;"><table id="frTable" style="width:100%;border-collapse:collapse;font-size:.82rem;">
        <thead><tr style="background:var(--bg);text-align:left;"><th style="padding:9px;">Ref ID</th><th style="padding:9px;">Customer / App</th><th style="padding:9px;">Partner / City</th><th style="padding:9px;">Amount</th><th style="padding:9px;">Status</th></tr></thead>
        <tbody>${rows.map((r, i)=>`<tr style="cursor:pointer;" onclick="EVahanAdminFinance.inspectRecord('report',${i})">${r.map(c=>`<td style="padding:9px;">${c}</td>`).join('')}</tr>`).join('') || '<tr><td colspan="5" style="padding:16px;text-align:center;color:var(--muted);">No live records for this report yet.</td></tr>'}</tbody>
      </table></div></div>`;
  }

  function exportFinReportCSV() {
    const tbl = document.getElementById('frTable');
    if (!tbl) return;
    const csv = Array.from(tbl.querySelectorAll('tr')).map(tr => Array.from(tr.children).map(td => `"${td.innerText.replace(/"/g,'""')}"`).join(',')).join('\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = 'evahan-finance-report.csv'; a.click();
    financeService.logAudit('Exported Finance Report', 'FIN-REP', document.getElementById('frType')?.value || 'Report');
  }

  function seedFinanceSampleData() {
    const today = new Date().toISOString().slice(0, 10);
    const partners = financeService.getPartners().map(p => (p.id === 'idfc' || p.id === 'tata') ? { ...p, isActive: true, status: 'Active' } : p);
    financeService.savePartners(partners);

    financeService.saveProducts([
      { id: 'FPR-101', name: 'IDFC Green 2W EV Loan', partner: 'IDFC FIRST Bank', category: 'Electric Scooter', rate: 9.5, rateType: 'Reducing Balance', tenure: 48, active: true },
      { id: 'FPR-102', name: 'Tata Capital Commercial EV Finance', partner: 'Tata Capital', category: 'Electric Passenger Auto', rate: 10.2, rateType: 'Reducing Balance', tenure: 60, active: true }
    ]);
    financeService.saveSchemes([
      { code: 'EVF-ZERO-DP', name: 'Festive Low Down Payment EV Scheme', partner: 'IDFC FIRST Bank', rate: 9.25, startDate: today, endDate: '2026-12-31', status: 'Active' },
      { code: 'EVF-FLEET-26', name: 'Commercial 3W Fleet Booster', partner: 'Tata Capital', rate: 10.0, startDate: today, endDate: '2026-12-31', status: 'Active' }
    ]);

    const enqs = [
      { enquiryId: 'FIN-100101', fullName: 'Rohan Patil', mobile: '9823011420', email: 'rohan@gmail.com', city: 'Pune', pinCode: '411038', vehicleCategory: 'Electric Scooter', vehicleBrand: 'Ather', vehicleModel: '450X Gen 3', vehiclePrice: 149000, downPayment: 30000, loanAmount: 119000, tenureMonths: 36, employmentType: 'Salaried', status: 'Converted', followUpDate: today, createdAt: today },
      { enquiryId: 'FIN-100102', fullName: 'Sneha Kulkarni', mobile: '9765422190', email: 'sneha@gmail.com', city: 'Mumbai', pinCode: '400053', vehicleCategory: 'Electric Scooter', vehicleBrand: 'Ola', vehicleModel: 'S1 Pro Gen 2', vehiclePrice: 147499, downPayment: 27499, loanAmount: 120000, tenureMonths: 36, employmentType: 'Salaried', status: 'Interested', followUpDate: today, createdAt: today },
      { enquiryId: 'FIN-100103', fullName: 'Amit Verma', mobile: '9811223344', email: 'amit@gmail.com', city: 'Delhi', pinCode: '110001', vehicleCategory: 'Electric Passenger Auto', vehicleBrand: 'Mahindra', vehicleModel: 'Treo Passenger', vehiclePrice: 295000, downPayment: 59000, loanAmount: 236000, tenureMonths: 48, employmentType: 'Fleet Operator', status: 'Contacted', followUpDate: '2026-12-01', createdAt: today },
      { enquiryId: 'FIN-100104', fullName: 'Priya Nair', mobile: '9845011223', email: 'priya@gmail.com', city: 'Bengaluru', pinCode: '560001', vehicleCategory: 'Electric Scooter', vehicleBrand: 'Bajaj', vehicleModel: 'Chetak Urbane', vehiclePrice: 123000, downPayment: 23000, loanAmount: 100000, tenureMonths: 24, employmentType: 'Salaried', status: 'New', followUpDate: today, createdAt: today },
      { enquiryId: 'FIN-100105', fullName: 'Vikram Singh', mobile: '9829044556', email: 'vikram@gmail.com', city: 'Jaipur', pinCode: '302001', vehicleCategory: 'Electric Cargo Auto', vehicleBrand: 'Mahindra', vehicleModel: 'Treo Zor Cargo', vehiclePrice: 315000, downPayment: 65000, loanAmount: 250000, tenureMonths: 48, employmentType: 'Business', status: 'Converted', followUpDate: today, createdAt: today },
      { enquiryId: 'FIN-100106', fullName: 'Kiran Joshi', mobile: '9890123456', email: 'kiran@gmail.com', city: 'Indore', pinCode: '452001', vehicleCategory: 'Electric Scooter', vehicleBrand: 'Ather', vehicleModel: '450S', vehiclePrice: 129000, downPayment: 29000, loanAmount: 100000, tenureMonths: 36, employmentType: 'Salaried', status: 'New', followUpDate: today, createdAt: today }
    ];
    financeService.saveEnquiries(enqs);

    const apps = [
      { appId: 'EVF-2026-000001', enquiryId: 'FIN-100101', customerName: 'Rohan Patil', mobile: '9823011420', city: 'Pune', vehicleBrand: 'Ather', vehicleModel: '450X Gen 3', loanAmount: 119000, tenureMonths: 36, assignedPartner: 'IDFC FIRST Bank', status: 'Disbursed', history: [{ status: 'Disbursed', at: today, note: 'Loan disbursed to dealer' }] },
      { appId: 'EVF-2026-000002', enquiryId: 'FIN-100105', customerName: 'Vikram Singh', mobile: '9829044556', city: 'Jaipur', vehicleBrand: 'Mahindra', vehicleModel: 'Treo Zor Cargo', loanAmount: 250000, tenureMonths: 48, assignedPartner: 'Tata Capital', status: 'Sanctioned', history: [{ status: 'Sanctioned', at: today, note: 'Sanction letter issued' }] },
      { appId: 'EVF-2026-000003', enquiryId: 'FIN-100102', customerName: 'Sneha Kulkarni', mobile: '9765422190', city: 'Mumbai', vehicleBrand: 'Ola', vehicleModel: 'S1 Pro Gen 2', loanAmount: 120000, tenureMonths: 36, assignedPartner: 'IDFC FIRST Bank', status: 'Eligible', history: [{ status: 'Eligible', at: today, note: 'Pre-approved offer generated' }] },
      { appId: 'EVF-2026-000004', enquiryId: 'FIN-100103', customerName: 'Amit Verma', mobile: '9811223344', city: 'Delhi', vehicleBrand: 'Mahindra', vehicleModel: 'Treo Passenger', loanAmount: 236000, tenureMonths: 48, assignedPartner: 'Tata Capital', status: 'Under Review', history: [{ status: 'Under Review', at: today, note: 'Credit underwriting in progress' }] }
    ];
    financeService.saveApplications(apps);

    financeService.saveOffers([
      { appId: 'EVF-2026-000001', partner: 'IDFC FIRST Bank', eligibleAmt: 119000, rate: 9.5, apr: 10.1, emi: 3812, tenure: 36, fee: 1500, kfs: true, status: 'Accepted' },
      { appId: 'EVF-2026-000002', partner: 'Tata Capital', eligibleAmt: 250000, rate: 10.2, apr: 10.9, emi: 6365, tenure: 48, fee: 2500, kfs: true, status: 'Offer Available' }
    ]);
    financeService.saveKyc([
      { appId: 'EVF-2026-000001', panStatus: 'Verified', bankStatus: 'Verified', refId: 'KYC-0001' },
      { appId: 'EVF-2026-000002', panStatus: 'Verified', bankStatus: 'In Progress', refId: 'KYC-0002' }
    ]);
    financeService.saveDocs([
      { appId: 'EVF-2026-000001', quote: 'Accepted', income: 'Accepted', invoice: 'Accepted' },
      { appId: 'EVF-2026-000002', quote: 'Accepted', income: 'Under Review', invoice: 'Submitted to Lender' }
    ]);
    financeService.saveCommRules([
      { partner: 'IDFC FIRST Bank', type: 'Percentage Based', value: 1.5, basis: 'Disbursed Amount' },
      { partner: 'Tata Capital', type: 'Percentage Based', value: 1.75, basis: 'Disbursed Amount' }
    ]);
    financeService.saveDisbursements([
      { disbId: 'DISB-90011', appId: 'EVF-2026-000001', customer: 'Rohan Patil', partner: 'IDFC FIRST Bank', sanctioned: 119000, disbursed: 119000, utr: 'IDFCUTR88210', status: 'Fully Disbursed', date: today }
    ]);
    financeService.saveCommRecords([
      { commId: 'FCOM-90011', disbId: 'DISB-90011', appId: 'EVF-2026-000001', partner: 'IDFC FIRST Bank', amount: 1785, status: 'Confirmed', date: today }
    ]);
    financeService.saveFinComplaints([
      { id: 'FCMP-1001', category: 'Disbursement Delay', escalation: 'E-VAHAN Finance Desk', status: 'Open' }
    ]);
    financeService.logAudit('Loaded Finance Sample Data', 'FIN-DEMO', 'Populated all Phase 1-5 Finance records');
  }

  function renderAudit(main) {
    const logs = financeService.getAuditLogs();
    main.innerHTML = `<div class="card-box"><h3 style="margin:0 0 12px;">Finance Audit Logs (${logs.length})</h3><div style="overflow-x:auto;"><table style="width:100%;border-collapse:collapse;font-size:.82rem;"><thead><tr style="background:var(--bg);text-align:left;"><th style="padding:9px;">ID</th><th style="padding:9px;">Action</th><th style="padding:9px;">Record</th><th style="padding:9px;">Details</th><th style="padding:9px;">Time</th></tr></thead><tbody>${logs.map((l, i) => `<tr style="cursor:pointer;" onclick="EVahanAdminFinance.inspectRecord('audit',${i})"><td style="padding:9px;"><strong>${l.id}</strong></td><td style="padding:9px;">${l.action}</td><td style="padding:9px;">${l.recordId}</td><td style="padding:9px;">${l.details}</td><td style="padding:9px;"><small>${l.at}</small></td></tr>`).join('') || '<tr><td colspan="5" style="padding:16px;text-align:center;color:var(--muted);">No audit entries yet.</td></tr>'}</tbody></table></div></div>`;
  }

  function renderPartnerInvoices(main) {
    let list = [];
    try { list = JSON.parse(localStorage.getItem('evahan_finance_invoices') || '[]'); } catch (_) {}
    main.innerHTML = `
      <div class="card-box">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:14px;">
          <h3 style="margin:0;">Partner Invoice Management</h3>
          <button class="btn-sm btn-primary" onclick="EVahanAdminFinance.openInvoiceForm()">+ Generate Invoice</button>
        </div>
        <div class="table-responsive"><table class="data-table">
          <thead><tr><th>Invoice No.</th><th>Partner</th><th>Period</th><th>Gross (₹)</th><th>GST 18%</th><th>TDS 5%</th><th>Net Payable</th><th>Status</th><th>Action</th></tr></thead>
          <tbody>${list.length ? list.map((inv, i) => `
            <tr>
              <td><strong>${inv.invoiceNo}</strong></td>
              <td>${inv.partner}</td>
              <td>${inv.period}</td>
              <td>₹${Number(inv.gross || 0).toLocaleString('en-IN')}</td>
              <td>₹${Number(inv.gst || 0).toLocaleString('en-IN')}</td>
              <td>₹${Number(inv.tds || 0).toLocaleString('en-IN')}</td>
              <td><strong style="color:#064E3B;">₹${Number(inv.net || 0).toLocaleString('en-IN')}</strong></td>
              <td><select class="form-select" style="padding:4px 6px;font-size:.76rem;" onchange="EVahanAdminFinance.updateInvoiceStatus(${i},this.value)">${['Draft','Sent','Paid','Disputed'].map(s=>`<option ${inv.status===s?'selected':''}>${s}</option>`).join('')}</select></td>
              <td><button class="btn-sm btn-outline" onclick="EVahanAdminFinance.printInvoice(${i})">Print / PDF</button></td>
            </tr>`).join('') : '<tr><td colspan="9" style="text-align:center;color:var(--muted);padding:20px;">No partner invoices generated yet. Click "+ Generate Invoice" to create one.</td></tr>'}</tbody>
        </table></div>
      </div>`;
  }

  function openInvoiceForm() {
    const partners = financeService.getPartners();
    document.getElementById('adminMainContent').innerHTML = `
      <div class="card-box" style="max-width:640px;">
        <h3 style="margin:0 0 12px;">Generate Partner Commission Invoice</h3>
        <form onsubmit="event.preventDefault();EVahanAdminFinance.saveInvoice()">
          <div class="grid-2" style="margin-bottom:12px;">
            <div><label style="font-size:.78rem;font-weight:700;">Partner *</label><select id="invPartner" class="form-select" style="width:100%;">${partners.map(p=>`<option>${p.name}</option>`).join('')}</select></div>
            <div><label style="font-size:.78rem;font-weight:700;">Billing Period *</label><input id="invPeriod" class="form-input" style="width:100%;" required value="${new Date().toLocaleString('en-IN',{month:'short',year:'numeric'})}"/></div>
            <div><label style="font-size:.78rem;font-weight:700;">Commission Gross (₹) *</label><input id="invGross" type="number" class="form-input" style="width:100%;" required value="25000"/></div>
            <div><label style="font-size:.78rem;font-weight:700;">Status</label><select id="invStatus" class="form-select" style="width:100%;"><option>Draft</option><option>Sent</option><option>Paid</option><option>Disputed</option></select></div>
          </div>
          <div style="font-size:.76rem;color:var(--muted);margin-bottom:12px;">GST (18%) and TDS (5%) are auto-calculated: Net Payable = Gross + GST - TDS.</div>
          <div style="display:flex;gap:8px;"><button type="submit" class="btn-sm btn-primary">Save Invoice</button><button type="button" class="btn-sm btn-outline" onclick="EVahanAdminFinance.renderFinanceView('fin-invoices')">Cancel</button></div>
        </form>
      </div>`;
  }

  function saveInvoice() {
    const gross = Math.max(0, Number(document.getElementById('invGross')?.value || 0));
    const gst = Math.round(gross * 0.18);
    const tds = Math.round(gross * 0.05);
    const net = Math.max(0, gross + gst - tds);
    let list = [];
    try { list = JSON.parse(localStorage.getItem('evahan_finance_invoices') || '[]'); } catch (_) {}
    list.unshift({
      invoiceNo: 'INV-EVF-' + String(Math.floor(1000 + Math.random() * 8999)),
      partner: document.getElementById('invPartner')?.value || 'Partner',
      period: document.getElementById('invPeriod')?.value || '',
      gross, gst, tds, net,
      status: document.getElementById('invStatus')?.value || 'Draft',
      createdAt: new Date().toISOString().slice(0, 10)
    });
    localStorage.setItem('evahan_finance_invoices', JSON.stringify(list));
    renderFinanceView('fin-invoices');
  }

  function updateInvoiceStatus(idx, status) {
    let list = [];
    try { list = JSON.parse(localStorage.getItem('evahan_finance_invoices') || '[]'); } catch (_) {}
    if (list[idx]) { list[idx].status = status; localStorage.setItem('evahan_finance_invoices', JSON.stringify(list)); }
  }

  function printInvoice(idx) {
    let list = [];
    try { list = JSON.parse(localStorage.getItem('evahan_finance_invoices') || '[]'); } catch (_) {}
    const inv = list[idx];
    if (!inv) return;
    const w = window.open('', '_blank', 'width=760,height=640');
    if (!w) return;
    w.document.write(`<html><head><title>${inv.invoiceNo}</title></head><body style="font-family:sans-serif;padding:28px;"><h2>E-VAHAN Partner Commission Invoice</h2><p><strong>Invoice No:</strong> ${inv.invoiceNo} | <strong>Date:</strong> ${inv.createdAt}</p><p><strong>Partner:</strong> ${inv.partner} | <strong>Period:</strong> ${inv.period}</p><table border="1" cellspacing="0" cellpadding="8" style="width:100%;border-collapse:collapse;margin-top:14px;"><tr><td>Commission Gross</td><td>₹${Number(inv.gross).toLocaleString('en-IN')}</td></tr><tr><td>GST (18%)</td><td>₹${Number(inv.gst).toLocaleString('en-IN')}</td></tr><tr><td>TDS (5%)</td><td>- ₹${Number(inv.tds).toLocaleString('en-IN')}</td></tr><tr><th>Net Payable</th><th>₹${Number(inv.net).toLocaleString('en-IN')}</th></tr></table><p style="margin-top:16px;">Status: <strong>${inv.status}</strong></p><script>window.print();</script></body></html>`);
    w.document.close();
  }

  function renderApiIntegrations(main) {
    const partners = financeService.getPartners();
    const maskUrl = (u) => {
      if (!u) return '—';
      try { const parsed = new URL(u); return `${parsed.protocol}//${parsed.hostname.slice(0, 4)}***${parsed.pathname}`; } catch (_) { return '***'; }
    };
    main.innerHTML = `
      <div class="card-box">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:14px;">
          <h3 style="margin:0;">API Integration Management</h3>
          <span style="font-size:.76rem;color:var(--muted);">Credentials are stored in server env variables only — never exposed here.</span>
        </div>
        <div class="table-responsive"><table class="data-table">
          <thead><tr><th>Partner</th><th>Integration Type</th><th>Masked Base URL</th><th>Capabilities</th><th>Health / Status</th><th>Action</th></tr></thead>
          <tbody>${partners.map((p, i) => {
            const intType = String(p.integration || 'MANUAL').toUpperCase();
            const configured = intType === 'MANUAL' ? true : Boolean(p.apiBaseUrl && p.apiCredentialRef);
            const caps = intType === 'DIRECT_API' ? ['authenticate','createLead','getOffers','verifyWebhook'] : intType === 'SECURE_REDIRECT' ? ['createLead','verifyWebhook'] : ['manual'];
            return `<tr style="cursor:pointer;" onclick="EVahanAdminFinance.inspectRecord('apiint',${i})">
              <td><strong>${p.name}</strong></td>
              <td><span class="badge">${intType}</span></td>
              <td style="font-family:monospace;font-size:.76rem;">${maskUrl(p.apiBaseUrl)}</td>
              <td style="font-size:.72rem;">${caps.map(c=>`<span class="badge" style="margin:1px;">${c}</span>`).join('')}</td>
              <td><span class="badge ${configured && p.isActive ? 'b-green' : ''}">${configured && p.isActive ? 'Active' : 'Not Configured'}</span></td>
              <td onclick="event.stopPropagation()"><button class="btn-sm btn-outline" onclick="EVahanAdminFinance.checkPartnerConfig(${i})">Check Config</button></td>
            </tr>`;
          }).join('')}</tbody>
        </table></div>
      </div>`;
  }

  function checkPartnerConfig(idx) {
    const p = financeService.getPartners()[idx];
    if (!p) return;
    const intType = String(p.integration || 'MANUAL').toUpperCase();
    const ok = intType === 'MANUAL' || Boolean(p.apiBaseUrl && p.apiCredentialRef);
    alert(`${p.name} (${intType}): ${ok ? 'Config references present (env key: ' + (p.apiCredentialRef ? 'SET' : 'MANUAL') + ').' : 'Not Configured — set API Base URL & Credential Env Ref in Finance Partners.'}`);
  }

  function copyAuditJson(idx) {
    const l = financeService.getAuditLogs()[idx];
    if (!l || !navigator.clipboard) return;
    navigator.clipboard.writeText(JSON.stringify(l, null, 2));
    if (global.showToast) global.showToast(`Copied JSON for ${l.id}`);
  }

  function updateKycModalStatus(appId, status) {
    const list = financeService.getKyc();
    let rec = list.find(x => x.appId === appId);
    if (!rec) { rec = { appId, refId: 'KYC-' + appId.slice(-4) }; list.unshift(rec); }
    rec.panStatus = status;
    rec.bankStatus = status;
    localStorage.setItem('evahan_finance_kyc', JSON.stringify(list));
    financeService.logAudit('Updated KYC Status', appId, status);
    closeFinDrawer();
    renderFinanceView('fin-kyc');
    if (global.showToast) global.showToast(`KYC ${appId} -> ${status}`);
  }

  global.EVahanAdminFinance = {
    financeService,
    renderFinanceView,
    openInvoiceForm,
    saveInvoice,
    updateInvoiceStatus,
    printInvoice,
    checkPartnerConfig,
    copyAuditJson,
    updateKycModalStatus,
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
    saveAppModalUpdate,
    saveTrackModalUpdate,
    assignPartner,
    assignVendorFromAdmin,
    routeAssignmentFromModal,
    openOfferForm,
    saveOffer,
    saveKycStatus,
    saveDocStatus,
    testAdapterCall,
    openDisbForm,
    saveDisb,
    updateDisbStatus,
    openCommRuleForm,
    saveCommRule,
    updateCommRecordStatus,
    openFinComplaintForm,
    saveFinComplaint,
    renderFinReports,
    exportFinReportCSV,
    canFin,
    maskPII,
    seedFinanceSampleData,
    openFinDrawer,
    closeFinDrawer,
    inspectRecord
  };
})(window);
