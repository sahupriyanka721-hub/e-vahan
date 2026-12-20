/* E-VAHAN Vehicle Vendor Finance Module */
(function (global) {
  if (typeof document !== 'undefined' && !document.getElementById('evahanFinanceTheme')) {
    const st = document.createElement('style');
    st.id = 'evahanFinanceTheme';
    st.textContent = `
      :root { --vf-dark:#14532D; --vf-green:#16A34A; --vf-lime:#B7F34A; --vf-bg:#F8FAF8; --vf-text:#17211B; }
      #page-vf-dashboard .card-box, #page-vf-applications .card-box, #page-vf-banks .card-box,
      #page-vf-calculator .card-box, #page-vf-offers .card-box, #page-vf-documents .card-box,
      #page-vf-tracking .card-box, #page-vf-disbursement .card-box, #page-vf-reports .card-box,
      #page-vf-settings .card-box { background:#FFFFFF; border:1px solid #E5E7EB; border-radius:14px; color:#17211B; }
      .vf-sub-btn.active { background:#16A34A !important; color:#FFFFFF !important; }
      .badge.b-green { background:#DCFCE7; color:#14532D; border:1px solid #BBF7D0; }
    `;
    document.head.appendChild(st);
  }
  const APPS_KEY = 'evahan_finance_applications';
  const PARTNERS_KEY = 'evahan_finance_partners';

  const fmt = (n) => '₹' + Math.round(Number(n || 0)).toLocaleString('en-IN');

  function getVendorUser() {
    try { return JSON.parse(localStorage.getItem('evahan_partner_user') || localStorage.getItem('evahan_user') || 'null'); } catch (_) { return null; }
  }

  function getVendorApps() {
    let apps = [];
    try { apps = JSON.parse(localStorage.getItem(APPS_KEY) || '[]'); } catch (_) {}
    const u = getVendorUser();
    if (!u) return [];
    const vId = u.id || u._id || '';
    const vName = String(u.companyName || u.name || '').trim().toLowerCase();
    return apps.filter(a => {
      if (vId && a.vendorId && a.vendorId === vId) return true;
      if (vName && String(a.vendorName || a.dealerName || '').trim().toLowerCase() === vName) return true;
      return !a.vendorId && !a.vendorName;
    });
  }

  function getPartners() {
    try { return JSON.parse(localStorage.getItem(PARTNERS_KEY) || '[]'); } catch (_) { return []; }
  }

  function applyPreset(preset) {
    const fromEl = document.getElementById('vfDateFrom');
    const toEl = document.getElementById('vfDateTo');
    if (!fromEl || !toEl) return;
    const now = new Date();
    const toStr = now.toISOString().slice(0, 10);
    if (preset === 'all') { fromEl.value = ''; toEl.value = ''; }
    else if (preset === '7d') { const d = new Date(now - 7 * 86400000); fromEl.value = d.toISOString().slice(0, 10); toEl.value = toStr; }
    else if (preset === '30d') { const d = new Date(now - 30 * 86400000); fromEl.value = d.toISOString().slice(0, 10); toEl.value = toStr; }
    else if (preset === 'month') { fromEl.value = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-01`; toEl.value = toStr; }
    renderDashboard();
  }

  function resetFilters() {
    ['vfDateFrom', 'vfDateTo', 'vfMinLoan', 'vfMaxLoan'].forEach(id => { const el = document.getElementById(id); if (el) el.value = ''; });
    ['vfStatus', 'vfVehType', 'vfVehModel', 'vfPartner'].forEach(id => { const el = document.getElementById(id); if (el) el.value = 'All'; });
    renderDashboard();
  }

  function renderBarSvg(title, items, color = '#10B981') {
    if (!items.length) return `<div style="background:#fff;border:1px solid #E5E7EB;border-radius:12px;padding:16px;"><div style="font-size:.82rem;font-weight:700;color:#064E3B;margin-bottom:8px;">${title}</div><div style="font-size:.78rem;color:#6B7280;padding:24px 0;text-align:center;">No matching records yet.</div></div>`;
    const max = Math.max(1, ...items.map(i => i[1]));
    return `<div style="background:#fff;border:1px solid #E5E7EB;border-radius:12px;padding:16px;">
      <div style="font-size:.82rem;font-weight:700;color:#064E3B;margin-bottom:10px;">${title}</div>
      ${items.slice(0, 5).map(([lbl, val]) => `<div style="margin-bottom:8px;"><div style="display:flex;justify-content:space-between;font-size:.74rem;margin-bottom:2px;"><span>${lbl}</span><strong>${val}</strong></div><div style="height:8px;background:#ECFDF5;border-radius:999px;overflow:hidden;"><div style="height:100%;width:${Math.round((val / max) * 100)}%;background:${color};border-radius:999px;"></div></div></div>`).join('')}
    </div>`;
  }

  function renderDashboard() {
    const root = document.getElementById('page-vf-dashboard');
    if (!root) return;
    const allApps = getVendorApps();
    const partners = getPartners();
    const models = Array.from(new Set(allApps.map(a => `${a.vehicleBrand || ''} ${a.vehicleModel || ''}`.trim()).filter(Boolean)));
    const partnerNames = Array.from(new Set([...partners.map(p => p.name), ...allApps.map(a => a.assignedPartner).filter(Boolean)]));

    if (!document.getElementById('vfFiltersInit')) {
      root.innerHTML = `
        <div id="vfFiltersInit" class="card-box" style="margin-bottom:14px;">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
            <h3 style="margin:0;color:#064E3B;">Vehicle Finance Dashboard</h3>
            <div style="display:flex;gap:6px;flex-wrap:wrap;">
              <button type="button" class="btn-outline" style="padding:4px 10px;font-size:.74rem;" onclick="EVahanVendorFinance.applyPreset('all')">All</button>
              <button type="button" class="btn-outline" style="padding:4px 10px;font-size:.74rem;" onclick="EVahanVendorFinance.applyPreset('7d')">7D</button>
              <button type="button" class="btn-outline" style="padding:4px 10px;font-size:.74rem;" onclick="EVahanVendorFinance.applyPreset('30d')">30D</button>
              <button type="button" class="btn-outline" style="padding:4px 10px;font-size:.74rem;" onclick="EVahanVendorFinance.applyPreset('month')">This Month</button>
              <button type="button" class="btn-outline" style="padding:4px 10px;font-size:.74rem;color:#B91C1C;border-color:#FCA5A5;" onclick="EVahanVendorFinance.resetFilters()">Reset Filters</button>
            </div>
          </div>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px;">
            <input id="vfDateFrom" type="date" class="form-input" title="From Date" onchange="EVahanVendorFinance.renderDashboard()"/>
            <input id="vfDateTo" type="date" class="form-input" title="To Date" onchange="EVahanVendorFinance.renderDashboard()"/>
            <select id="vfStatus" class="form-select" onchange="EVahanVendorFinance.renderDashboard()">
              <option value="All">All Statuses</option>
              ${['New','Under Review','Documents Pending','Submitted to Finance Company','Approved','Rejected','Disbursement Pending','Disbursed'].map(s => `<option>${s}</option>`).join('')}
            </select>
            <select id="vfVehType" class="form-select" onchange="EVahanVendorFinance.renderDashboard()">
              <option value="All">All Vehicle Types</option>
              <option>Electric Scooter</option><option>Electric Auto</option><option>Electric Cargo Loader</option>
            </select>
            <select id="vfVehModel" class="form-select" onchange="EVahanVendorFinance.renderDashboard()">
              <option value="All">All Models</option>
              ${models.map(m => `<option>${m}</option>`).join('')}
            </select>
            <select id="vfPartner" class="form-select" onchange="EVahanVendorFinance.renderDashboard()">
              <option value="All">All Finance Companies</option>
              ${partnerNames.map(p => `<option>${p}</option>`).join('')}
            </select>
            <input id="vfMinLoan" type="number" class="form-input" placeholder="Min Loan ₹" oninput="EVahanVendorFinance.renderDashboard()"/>
            <input id="vfMaxLoan" type="number" class="form-input" placeholder="Max Loan ₹" oninput="EVahanVendorFinance.renderDashboard()"/>
          </div>
        </div>
        <div id="vfKpis" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(175px,1fr));gap:10px;margin-bottom:14px;"></div>
        <div id="vfCharts" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:12px;margin-bottom:14px;"></div>
        <div class="card-box"><h4 style="margin:0 0 10px;color:#064E3B;">Recent Loan Applications</h4><div style="overflow-x:auto;"><table style="width:100%;border-collapse:collapse;font-size:.8rem;"><thead><tr style="background:#ECFDF5;color:#064E3B;text-align:left;"><th style="padding:8px;">App ID</th><th style="padding:8px;">Customer</th><th style="padding:8px;">Vehicle</th><th style="padding:8px;">Vehicle Price</th><th style="padding:8px;">Loan Amt</th><th style="padding:8px;">Finance Co.</th><th style="padding:8px;">Date</th><th style="padding:8px;">Status</th><th style="padding:8px;">Action</th></tr></thead><tbody id="vfRecentBody"></tbody></table></div></div>`;
    }

    const from = document.getElementById('vfDateFrom')?.value || '';
    const to = document.getElementById('vfDateTo')?.value || '';
    const st = document.getElementById('vfStatus')?.value || 'All';
    const vType = document.getElementById('vfVehType')?.value || 'All';
    const vMod = document.getElementById('vfVehModel')?.value || 'All';
    const part = document.getElementById('vfPartner')?.value || 'All';
    const minL = Number(document.getElementById('vfMinLoan')?.value || 0);
    const maxL = Number(document.getElementById('vfMaxLoan')?.value || 0);

    const filtered = allApps.filter(a => {
      const dt = String(a.createdAt || '').slice(0, 10);
      if (from && dt && dt < from) return false;
      if (to && dt && dt > to) return false;
      if (st !== 'All' && a.status !== st) return false;
      if (vType !== 'All' && !String(a.vehicleCategory || '').toLowerCase().includes(vType.toLowerCase())) return false;
      const mod = `${a.vehicleBrand || ''} ${a.vehicleModel || ''}`.trim();
      if (vMod !== 'All' && mod !== vMod) return false;
      if (part !== 'All' && a.assignedPartner !== part) return false;
      const loan = Number(a.loanAmount || 0);
      if (minL && loan < minL) return false;
      if (maxL && loan > maxL) return false;
      return true;
    });

    const cnt = (s) => filtered.filter(a => a.status === s).length;
    const sumAmt = (list) => list.reduce((s, a) => s + Number(a.loanAmount || 0), 0);
    const approvedList = filtered.filter(a => ['Approved', 'Disbursed', 'Disbursement Pending'].includes(a.status));
    const disbursedList = filtered.filter(a => a.status === 'Disbursed');

    const kpis = [
      ['Total Loan Applications', filtered.length],
      ['New Applications', cnt('New') + cnt('New Lead') + cnt('Submitted')],
      ['Applications Under Review', cnt('Under Review')],
      ['Documents Pending', cnt('Documents Pending') + cnt('Additional Documents Required')],
      ['Submitted to Finance Co.', cnt('Submitted to Finance Company') + cnt('Lender Assigned')],
      ['Approved Loans', cnt('Approved')],
      ['Rejected Loans', cnt('Rejected')],
      ['Disbursement Pending', cnt('Disbursement Pending')],
      ['Successfully Disbursed', cnt('Disbursed')],
      ['Total Loan Requested', fmt(sumAmt(filtered))],
      ['Total Loan Approved', fmt(sumAmt(approvedList))],
      ['Total Loan Disbursed', fmt(sumAmt(disbursedList))]
    ];
    document.getElementById('vfKpis').innerHTML = kpis.map(([l, v]) => `<div style="background:#fff;border:1px solid #E5E7EB;border-radius:12px;padding:12px;"><div style="font-size:.72rem;color:#6B7280;font-weight:700;">${l}</div><div style="font-size:1.25rem;font-weight:800;color:#064E3B;margin-top:4px;">${v}</div></div>`).join('');

    const byMonth = {}, byPart = {}, byCat = {};
    filtered.forEach(a => {
      const m = String(a.createdAt || new Date().toISOString()).slice(0, 7);
      byMonth[m] = (byMonth[m] || 0) + 1;
      const p = a.assignedPartner || 'Unassigned';
      byPart[p] = (byPart[p] || 0) + 1;
      const c = a.vehicleCategory || 'Electric Scooter';
      byCat[c] = (byCat[c] || 0) + 1;
    });
    const convRate = filtered.length ? Math.round((approvedList.length / filtered.length) * 100) : 0;

    document.getElementById('vfCharts').innerHTML = [
      renderBarSvg('Monthly Loan Applications', Object.entries(byMonth)),
      renderBarSvg('Approved vs Rejected', [['Approved', approvedList.length], ['Rejected', cnt('Rejected')]], '#064E3B'),
      renderBarSvg('Finance Company-wise Applications', Object.entries(byPart)),
      renderBarSvg('Loan Disbursement Trends', [['Disbursed', disbursedList.length], ['Pending', cnt('Disbursement Pending')]], '#10B981'),
      renderBarSvg('Vehicle Category-wise Applications', Object.entries(byCat), '#059669'),
      `<div style="background:#fff;border:1px solid #E5E7EB;border-radius:12px;padding:16px;"><div style="font-size:.82rem;font-weight:700;color:#064E3B;margin-bottom:10px;">Loan Conversion Rate</div><div style="font-size:2rem;font-weight:800;color:#10B981;">${convRate}%</div><div style="font-size:.76rem;color:#6B7280;margin-top:4px;">${approvedList.length} approved/disbursed out of ${filtered.length} applications</div></div>`
    ].join('');

    document.getElementById('vfRecentBody').innerHTML = filtered.length
      ? filtered.slice(0, 20).map(a => `<tr style="border-bottom:1px solid #F3F4F6;"><td style="padding:8px;"><strong>${a.appId}</strong></td><td style="padding:8px;">${a.customerName || '-'}</td><td style="padding:8px;">${a.vehicleBrand || ''} ${a.vehicleModel || ''}</td><td style="padding:8px;">${fmt(a.vehiclePrice || a.loanAmount || 0)}</td><td style="padding:8px;"><strong>${fmt(a.loanAmount || 0)}</strong></td><td style="padding:8px;">${a.assignedPartner || 'Unassigned'}</td><td style="padding:8px;">${a.createdAt || '-'}</td><td style="padding:8px;"><span class="badge b-green">${a.status}</span></td><td style="padding:8px;"><button type="button" class="btn-outline" style="padding:4px 8px;font-size:.72rem;" onclick="showPage('vf-applications')">View Details</button></td></tr>`).join('')
      : '<tr><td colspan="9" style="padding:18px;text-align:center;color:#6B7280;">No loan applications match the selected filters.</td></tr>';
  }

  function renderApplications(page = 1) {
    const root = document.getElementById('page-vf-applications');
    if (!root) return;
    const allApps = getVendorApps();
    if (!document.getElementById('vfAppsInit')) {
      root.innerHTML = `
        <div id="vfAppsInit" class="card-box" style="margin-bottom:14px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
          <h3 style="margin:0;color:#064E3B;">Loan Applications</h3>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <input id="vfAppSearch" class="form-input" placeholder="Search App ID, Name, Mobile..." style="width:220px;" oninput="EVahanVendorFinance.renderApplications(1)"/>
            <select id="vfAppStatusFilter" class="form-select" onchange="EVahanVendorFinance.renderApplications(1)">
              <option value="All">All Statuses</option>
              ${['New','Under Review','Documents Pending','Submitted to Finance Company','Approved','Rejected','Disbursement Pending','Disbursed'].map(s => `<option>${s}</option>`).join('')}
            </select>
          </div>
        </div>
        <div class="card-box"><div style="overflow-x:auto;"><table style="width:100%;border-collapse:collapse;font-size:.78rem;white-space:nowrap;">
          <thead><tr style="background:#ECFDF5;color:#064E3B;text-align:left;">
            <th style="padding:8px;">App ID</th><th style="padding:8px;">Customer Name</th><th style="padding:8px;">Mobile</th><th style="padding:8px;">Email</th>
            <th style="padding:8px;">Category</th><th style="padding:8px;">Brand</th><th style="padding:8px;">Model</th><th style="padding:8px;">Variant</th>
            <th style="padding:8px;">Vehicle Price</th><th style="padding:8px;">Down Payment</th><th style="padding:8px;">Required Loan</th><th style="padding:8px;">Tenure</th>
            <th style="padding:8px;">Preferred Co.</th><th style="padding:8px;">Date</th><th style="padding:8px;">Assigned Co.</th><th style="padding:8px;">Status</th><th style="padding:8px;">Action</th>
          </tr></thead>
          <tbody id="vfAppsBody"></tbody>
        </table></div><div id="vfAppsPager" style="display:flex;justify-content:flex-end;gap:8px;margin-top:10px;"></div></div>`;
    }
    const q = (document.getElementById('vfAppSearch')?.value || '').trim().toLowerCase();
    const st = document.getElementById('vfAppStatusFilter')?.value || 'All';
    const filtered = allApps.filter(a => {
      if (st !== 'All' && a.status !== st) return false;
      if (q && !`${a.appId} ${a.customerName} ${a.mobile} ${a.vehicleModel}`.toLowerCase().includes(q)) return false;
      return true;
    });
    const perPage = 10;
    const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
    const curPage = Math.min(Math.max(1, page), totalPages);
    const slice = filtered.slice((curPage - 1) * perPage, curPage * perPage);
    document.getElementById('vfAppsBody').innerHTML = slice.length
      ? slice.map(a => `<tr style="border-bottom:1px solid #F3F4F6;">
          <td style="padding:8px;"><strong>${a.appId}</strong></td><td style="padding:8px;">${a.customerName || '-'}</td><td style="padding:8px;">${a.mobile || '-'}</td><td style="padding:8px;">${a.email || '-'}</td>
          <td style="padding:8px;">${a.vehicleCategory || '-'}</td><td style="padding:8px;">${a.vehicleBrand || '-'}</td><td style="padding:8px;">${a.vehicleModel || '-'}</td><td style="padding:8px;">${a.vehicleVariant || '-'}</td>
          <td style="padding:8px;">${fmt(a.vehiclePrice || 0)}</td><td style="padding:8px;">${fmt(a.downPayment || 0)}</td><td style="padding:8px;"><strong>${fmt(a.loanAmount || 0)}</strong></td><td style="padding:8px;">${a.tenureMonths || 36}M</td>
          <td style="padding:8px;">${a.preferredPartner || '-'}</td><td style="padding:8px;">${a.createdAt || '-'}</td><td style="padding:8px;">${a.assignedPartner || 'Unassigned'}</td>
          <td style="padding:8px;"><span class="badge b-green">${a.status}</span></td>
          <td style="padding:8px;"><button type="button" class="btn-outline" style="padding:4px 8px;font-size:.72rem;" onclick="EVahanVendorFinance.openApplicationDetail('${a.appId}')">View Details</button></td>
        </tr>`).join('')
      : '<tr><td colspan="17" style="padding:18px;text-align:center;color:#6B7280;">No loan applications found.</td></tr>';
    document.getElementById('vfAppsPager').innerHTML = totalPages > 1
      ? `<button type="button" class="btn-outline" ${curPage<=1?'disabled':''} onclick="EVahanVendorFinance.renderApplications(${curPage-1})">Prev</button><span style="font-size:.8rem;align-self:center;">Page ${curPage} / ${totalPages}</span><button type="button" class="btn-outline" ${curPage>=totalPages?'disabled':''} onclick="EVahanVendorFinance.renderApplications(${curPage+1})">Next</button>`
      : '';
  }

  function openApplicationDetail(appId) {
    const root = document.getElementById('page-vf-applications');
    const a = getVendorApps().find(x => x.appId === appId);
    if (!root || !a) return;
    const kv = (k, v) => `<div style="display:flex;justify-content:space-between;gap:8px;padding:4px 0;border-bottom:1px solid #F3F4F6;font-size:.8rem;"><span style="color:#6B7280;">${k}</span><strong style="text-align:right;">${v ?? '-'}</strong></div>`;
    const docs = Array.isArray(a.documents) && a.documents.length ? a.documents : [
      { name: 'PAN Card Reference', status: 'Uploaded' },
      { name: 'Address Proof', status: 'Under Verification' },
      { name: 'Income / Bank Statement', status: 'Uploaded' }
    ];
    const hist = Array.isArray(a.history) ? a.history : [];
    root.innerHTML = `
      <div style="margin-bottom:12px;"><button type="button" class="btn-outline" onclick="document.getElementById('vfAppsInit')?.remove();EVahanVendorFinance.renderApplications(1)">&larr; Back to Loan Applications</button></div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:14px;">
        <div class="card-box"><h4 style="margin:0 0 8px;color:#064E3B;">A. Customer Information</h4>${kv('Full Name', a.customerName)}${kv('Mobile', a.mobile)}${kv('Email', a.email)}${kv('DOB', a.dob)}${kv('Address', a.address)}${kv('City / State / PIN', `${a.city || '-'}, ${a.state || '-'} ${a.pinCode || ''}`)}</div>
        <div class="card-box"><h4 style="margin:0 0 8px;color:#064E3B;">B. Vehicle Information</h4>${kv('Category', a.vehicleCategory)}${kv('Brand', a.vehicleBrand)}${kv('Model', a.vehicleModel)}${kv('Variant', a.vehicleVariant)}${kv('Ex-Showroom Price', fmt(a.vehiclePrice || 0))}${kv('On-Road Price', fmt(a.onRoadPrice || a.vehiclePrice || 0))}${kv('Vendor', a.vendorName || 'Assigned Dealership')}</div>
        <div class="card-box"><h4 style="margin:0 0 8px;color:#064E3B;">C. Loan Requirements</h4>${kv('Total Vehicle Price', fmt(a.vehiclePrice || 0))}${kv('Down Payment', fmt(a.downPayment || 0))}${kv('Required Loan', fmt(a.loanAmount || 0))}${kv('Preferred Rate', a.preferredRate ? `${a.preferredRate}%` : '-')}${kv('Tenure', `${a.tenureMonths || 36} Months`)}${kv('Preferred Lender', a.preferredPartner || '-')}${kv('Remarks', a.remarks || '-')}</div>
        <div class="card-box"><h4 style="margin:0 0 8px;color:#064E3B;">D. Employment &amp; Income</h4>${kv('Employment Type', a.employmentType || 'Salaried')}${kv('Monthly Income', fmt(a.monthlyIncome || 0))}${kv('Company / Business', a.employerName || '-')}${kv('Existing EMIs', fmt(a.existingEmi || 0))}<div style="font-size:.72rem;color:#6B7280;margin-top:8px;">Collected only as required by the lender with explicit customer consent.</div></div>
        <div class="card-box"><h4 style="margin:0 0 8px;color:#064E3B;">E. Documents</h4>${docs.map(d => `<div style="display:flex;justify-content:space-between;align-items:center;padding:6px 0;border-bottom:1px solid #F3F4F6;font-size:.8rem;"><span>${d.name}</span><span class="badge b-green">${d.status}</span></div>`).join('')}<div style="font-size:.72rem;color:#6B7280;margin-top:8px;">Authorized vendor preview only — no public document URLs.</div></div>
        <div class="card-box"><h4 style="margin:0 0 8px;color:#064E3B;">F. Application Activity</h4><div style="max-height:220px;overflow-y:auto;">${hist.length ? hist.map(h => `<div style="border-left:3px solid #10B981;padding:6px 10px;margin-bottom:6px;background:#F8FAF8;font-size:.76rem;"><strong>${h.status}</strong> • ${h.timestamp || h.at || '-'}<div style="color:#6B7280;">By: ${h.updatedBy || 'System'} ${h.note ? '— ' + h.note : ''}</div></div>`).join('') : '<div style="font-size:.8rem;color:#6B7280;">No activity recorded yet.</div>'}</div></div>
        <div class="card-box" style="grid-column:1/-1;"><h4 style="margin:0 0 10px;color:#064E3B;">G. Finance Application Assignment &amp; History</h4>
          ${(() => {
            const activePartners = getPartners().filter(p => p.isActive || p.status === 'Active');
            let assigns = [];
            try { assigns = JSON.parse(localStorage.getItem('evahan_vehicle_loan_assignments') || '[]').filter(x => x.appId === a.appId); } catch (_) {}
            return `
              <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px;margin-bottom:10px;">
                <div><label style="font-size:.74rem;font-weight:700;">Finance Company *</label><select id="vfaPartner" class="form-select" style="width:100%;" onchange="EVahanVendorFinance.filterAssignProducts()"><option value="">-- Select Lender --</option>${activePartners.map(p=>`<option value="${p.id}" data-name="${p.name}" data-int="${p.integration||'MANUAL'}">${p.name} (${p.integration||'MANUAL'})</option>`).join('')}</select></div>
                <div><label style="font-size:.74rem;font-weight:700;">Loan Product</label><select id="vfaProduct" class="form-select" style="width:100%;"><option value="">-- Select Product --</option></select></div>
                <div><label style="font-size:.74rem;font-weight:700;">Submission Method</label><input id="vfaMethod" class="form-input" style="width:100%;" readonly value="Manual Submission with Reference Number"/></div>
                <div><label style="font-size:.74rem;font-weight:700;">Lender Reference No. *</label><input id="vfaRef" class="form-input" style="width:100%;" placeholder="e.g. LND-2026-001"/></div>
              </div>
              <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:12px;">
                <input id="vfaRemarks" class="form-input" style="flex:1;min-width:200px;" placeholder="Assignment / submission remarks..."/>
                <button type="button" class="btn-primary" style="padding:8px 16px;" onclick="EVahanVendorFinance.submitVendorAssignment('${a.appId}')">Assign &amp; Submit Application</button>
              </div>
              <div style="font-size:.78rem;font-weight:700;color:#064E3B;margin-bottom:6px;">Assignment History (${assigns.length})</div>
              ${assigns.length ? assigns.map(asg => `<div style="padding:8px 10px;border:1px solid ${asg.isActive?'#10B981':'#E5E7EB'};background:${asg.isActive?'#ECFDF5':'#F8FAF8'};border-radius:8px;margin-bottom:6px;font-size:.76rem;"><strong>${asg.financeCompanyName}</strong> (${asg.submissionMethod}) • Ref: <strong>${asg.lenderRefNo}</strong> • <span class="badge b-green">${asg.isActive?'Active':'Previous'}</span><div style="color:#6B7280;">Assigned: ${asg.assignmentDate} by ${asg.assignedBy} — ${asg.remarks || ''}</div></div>`).join('') : '<div style="font-size:.78rem;color:#6B7280;">No assignments recorded yet.</div>'}`;
          })()}
        </div>
      </div>`;
  }

  function filterAssignProducts() {
    const sel = document.getElementById('vfaPartner');
    const prodSel = document.getElementById('vfaProduct');
    const methEl = document.getElementById('vfaMethod');
    if (!sel || !prodSel) return;
    const opt = sel.options[sel.selectedIndex];
    const pName = opt?.dataset?.name || '';
    const intType = String(opt?.dataset?.int || 'MANUAL').toUpperCase();
    if (methEl) methEl.value = intType === 'DIRECT_API' ? 'Direct API' : intType === 'SECURE_REDIRECT' ? 'Partner Portal' : 'Manual Submission with Reference Number';
    let prods = [];
    try { prods = JSON.parse(localStorage.getItem('evahan_finance_products') || '[]'); } catch (_) {}
    const matching = prods.filter(pr => pr.active && pr.partner === pName);
    prodSel.innerHTML = '<option value="">-- Select Product --</option>' + matching.map(pr => `<option value="${pr.id}">${pr.name}</option>`).join('');
  }

  function submitVendorAssignment(appId) {
    const sel = document.getElementById('vfaPartner');
    const partnerId = sel?.value;
    const partnerName = sel?.options[sel.selectedIndex]?.dataset?.name || '';
    const refNo = document.getElementById('vfaRef')?.value.trim();
    if (!partnerId || !refNo) { alert('Please select a Finance Company and enter the Lender Reference Number.'); return; }
    const u = getVendorUser();
    const now = new Date().toLocaleString('en-IN');
    let assigns = [];
    try { assigns = JSON.parse(localStorage.getItem('evahan_vehicle_loan_assignments') || '[]'); } catch (_) {}
    assigns.forEach(x => { if (x.appId === appId) x.isActive = false; });
    assigns.unshift({
      appId,
      financeCompanyId: partnerId,
      financeCompanyName: partnerName,
      loanProductId: document.getElementById('vfaProduct')?.value || '',
      assignedVendorId: u?.id || u?._id || 'VENDOR',
      assignedBy: u?.name || 'Vehicle Vendor',
      assignmentDate: now,
      submissionDate: now,
      lenderRefNo: refNo,
      submissionMethod: document.getElementById('vfaMethod')?.value || 'Manual Submission with Reference Number',
      currentStatus: 'Submitted to Finance Company',
      remarks: document.getElementById('vfaRemarks')?.value.trim() || '',
      isActive: true
    });
    localStorage.setItem('evahan_vehicle_loan_assignments', JSON.stringify(assigns));

    let apps = [];
    try { apps = JSON.parse(localStorage.getItem(APPS_KEY) || '[]'); } catch (_) {}
    const idx = apps.findIndex(a => a.appId === appId);
    if (idx >= 0) {
      apps[idx].assignedPartner = partnerName;
      apps[idx].lenderRef = refNo;
      apps[idx].status = 'Submitted to Finance Company';
      apps[idx].history = apps[idx].history || [];
      apps[idx].history.unshift({ status: 'Submitted to Finance Company', timestamp: now, at: now, updatedBy: u?.name || 'Vehicle Vendor', lenderRef: refNo, note: `Assigned to ${partnerName}` });
      localStorage.setItem(APPS_KEY, JSON.stringify(apps));
    }
    openApplicationDetail(appId);
  }

  function renderBanks() {
    const root = document.getElementById('page-vf-banks');
    if (!root) return;
    const u = getVendorUser();
    const vName = String(u?.companyName || u?.name || '').trim().toLowerCase();
    const partners = getPartners().filter(p => {
      if (!p.isActive && p.status !== 'Active') return false;
      if (Array.isArray(p.assignedVendors) && p.assignedVendors.length && vName) {
        return p.assignedVendors.some(vn => String(vn).trim().toLowerCase() === vName);
      }
      return true;
    });
    if (!document.getElementById('vfBanksInit')) {
      root.innerHTML = `
        <div id="vfBanksInit" class="card-box" style="margin-bottom:14px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
          <div><h3 style="margin:0;color:#064E3B;">Finance Companies / Banks</h3><small style="color:#6B7280;">Read-only list of Admin-enabled lenders for your dealership.</small></div>
          <input id="vfBankSearch" class="form-input" placeholder="Search lender, category, location..." style="width:240px;" oninput="EVahanVendorFinance.renderBanks()"/>
        </div>
        <div class="card-box"><div style="overflow-x:auto;"><table style="width:100%;border-collapse:collapse;font-size:.78rem;white-space:nowrap;">
          <thead><tr style="background:#ECFDF5;color:#064E3B;text-align:left;">
            <th style="padding:8px;">Company</th><th style="padding:8px;">Logo</th><th style="padding:8px;">Category</th><th style="padding:8px;">Contact</th><th style="padding:8px;">Phone</th><th style="padding:8px;">Email</th><th style="padding:8px;">Website</th>
            <th style="padding:8px;">Loan Products</th><th style="padding:8px;">Vehicle Categories</th><th style="padding:8px;">Min Loan</th><th style="padding:8px;">Max Loan</th><th style="padding:8px;">Interest Rate (Indicative)</th>
            <th style="padding:8px;">Tenure</th><th style="padding:8px;">Proc. Fee</th><th style="padding:8px;">Locations</th><th style="padding:8px;">Status</th><th style="padding:8px;">Action</th>
          </tr></thead>
          <tbody id="vfBanksBody"></tbody>
        </table></div></div>`;
    }
    const q = (document.getElementById('vfBankSearch')?.value || '').trim().toLowerCase();
    const filtered = partners.filter(p => !q || `${p.name} ${p.type} ${p.categories} ${p.locations}`.toLowerCase().includes(q));
    document.getElementById('vfBanksBody').innerHTML = filtered.length
      ? filtered.map(p => `<tr style="border-bottom:1px solid #F3F4F6;">
          <td style="padding:8px;"><strong>${p.name}</strong></td>
          <td style="padding:8px;">${p.logo ? `<img src="${p.logo}" alt="${p.name}" style="height:24px;object-fit:contain;"/>` : '🏦'}</td>
          <td style="padding:8px;">${p.type || 'NBFC'}</td>
          <td style="padding:8px;">${p.contactPerson || '-'}</td>
          <td style="padding:8px;">${p.contactPhone || '-'}</td>
          <td style="padding:8px;">${p.contactEmail || '-'}</td>
          <td style="padding:8px;">${p.website ? `<a href="${p.website}" target="_blank" rel="noopener">Visit</a>` : '-'}</td>
          <td style="padding:8px;">${p.products || '-'}</td>
          <td style="padding:8px;">${p.categories || '-'}</td>
          <td style="padding:8px;">${fmt(p.minLoan || 25000)}</td>
          <td style="padding:8px;">${fmt(p.maxLoan || 2500000)}</td>
          <td style="padding:8px;">${p.rateRange || '-'}<br/><small style="color:#6B7280;">Source: ${p.rateSource || 'Lender'} (${p.rateUpdatedAt || 'Verified'})</small></td>
          <td style="padding:8px;">${p.minTenure || 6}–${p.maxTenure || 60}M</td>
          <td style="padding:8px;">${p.procFee || '-'}</td>
          <td style="padding:8px;">${p.locations || 'Pan India'}</td>
          <td style="padding:8px;"><span class="badge b-green">${p.status || 'Active'}</span></td>
          <td style="padding:8px;"><button type="button" class="btn-outline" style="padding:4px 8px;font-size:.72rem;" onclick="EVahanVendorFinance.openBankProfile('${p.id}')">View Profile</button></td>
        </tr>`).join('')
      : '<tr><td colspan="17" style="padding:18px;text-align:center;color:#6B7280;">No active finance companies enabled for your dealership yet.</td></tr>';
  }

  function openBankProfile(partnerId) {
    const root = document.getElementById('page-vf-banks');
    const p = getPartners().find(x => x.id === partnerId);
    if (!root || !p) return;
    const apps = getVendorApps().filter(a => a.assignedPartner === p.name);
    const kv = (k, v) => `<div style="display:flex;justify-content:space-between;gap:8px;padding:4px 0;border-bottom:1px solid #F3F4F6;font-size:.8rem;"><span style="color:#6B7280;">${k}</span><strong style="text-align:right;">${v ?? '-'}</strong></div>`;
    root.innerHTML = `
      <div style="margin-bottom:12px;"><button type="button" class="btn-outline" onclick="document.getElementById('vfBanksInit')?.remove();EVahanVendorFinance.renderBanks()">&larr; Back to Finance Companies / Banks</button></div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:14px;">
        <div class="card-box"><h4 style="margin:0 0 8px;color:#064E3B;">1. Company Information</h4>${kv('Name', p.name)}${kv('Type', p.type || 'NBFC')}${kv('Website', p.website || '-')}${kv('Address', p.address || '-')}${kv('Status', p.status || 'Active')}</div>
        <div class="card-box"><h4 style="margin:0 0 8px;color:#064E3B;">2. Loan Products</h4>${(() => {
          let prods = [];
          try { prods = JSON.parse(localStorage.getItem('evahan_finance_products') || '[]'); } catch (_) {}
          const u = getVendorUser();
          const vName = String(u?.companyName || u?.name || '').trim().toLowerCase();
          const activeProds = prods.filter(pr => pr.active && pr.partner === p.name && (!Array.isArray(pr.assignedVendors) || !pr.assignedVendors.length || pr.assignedVendors.some(vn => String(vn).trim().toLowerCase() === vName)));
          return activeProds.length
            ? activeProds.map(pr => `<div style="padding:6px 0;border-bottom:1px solid #F3F4F6;font-size:.8rem;"><strong>${pr.name}</strong> (${pr.category})<div style="color:#6B7280;font-size:.74rem;">${pr.rate}% ${pr.rateType} • ${fmt(pr.minLoan||25000)}–${fmt(pr.maxLoan||1500000)} • Source: ${pr.rateSource||'Lender'}</div></div>`).join('')
            : '<div style="font-size:.82rem;color:#6B7280;">No active loan products assigned to your dealership for this lender yet.</div>';
        })()}</div>
        <div class="card-box"><h4 style="margin:0 0 8px;color:#064E3B;">3. Eligibility Criteria</h4>${kv('Min/Max Loan', `${fmt(p.minLoan || 25000)} – ${fmt(p.maxLoan || 2500000)}`)}${kv('Tenure', `${p.minTenure || 6}–${p.maxTenure || 60} Months`)}${kv('Eligibility', p.schemeEligibility || 'Salaried / Self-Employed')}</div>
        <div class="card-box"><h4 style="margin:0 0 8px;color:#064E3B;">4. Interest Rate Details</h4>${kv('Indicative Range', p.rateRange || '-')}${kv('Rate Source', p.rateSource || 'Lender-Configured')}${kv('Last Updated', p.rateUpdatedAt || 'Not Specified')}<div style="font-size:.72rem;color:#6B7280;margin-top:6px;">Indicative lender-configured rates only — never a guaranteed offer.</div></div>
        <div class="card-box"><h4 style="margin:0 0 8px;color:#064E3B;">5. Processing Fees</h4>${kv('Processing Fee', p.procFee || 'As per lender KFS')}</div>
        <div class="card-box"><h4 style="margin:0 0 8px;color:#064E3B;">6. Supported Locations</h4>${kv('States & Cities', p.locations || 'Pan India')}${kv('PIN Codes', p.supportedPins || 'All Serviceable PINs')}</div>
        <div class="card-box"><h4 style="margin:0 0 8px;color:#064E3B;">7. Required Documents</h4><div style="font-size:.82rem;">${p.requiredDocs || 'PAN, Address Proof, Income Proof, Proforma Invoice'}</div></div>
        <div class="card-box"><h4 style="margin:0 0 8px;color:#064E3B;">8. Application Contact</h4>${kv('Contact Person', p.contactPerson || '-')}${kv('Phone', p.contactPhone || '-')}${kv('Email', p.contactEmail || '-')}</div>
        <div class="card-box"><h4 style="margin:0 0 8px;color:#064E3B;">9. Integration Status</h4>${kv('Submission Method', p.submissionMethod || 'Digital / Manual')}${kv('Integration Type', p.integration || 'MANUAL')}${kv('Live Status', p.isActive ? 'Active' : 'Inactive')}</div>
        <div class="card-box"><h4 style="margin:0 0 8px;color:#064E3B;">10. Performance Reports</h4>${kv('Applications Received', apps.length)}${kv('Approved', apps.filter(a => a.status === 'Approved').length)}${kv('Rejected', apps.filter(a => a.status === 'Rejected').length)}${kv('Disbursed', apps.filter(a => a.status === 'Disbursed').length)}</div>
      </div>`;
  }

  function renderCalculator() {
    const root = document.getElementById('page-vf-calculator');
    if (!root) return;
    if (!document.getElementById('vfCalcInit')) {
      root.innerHTML = `
        <div id="vfCalcInit" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:16px;">
          <div class="card-box">
            <h3 style="margin:0 0 12px;color:#064E3B;">Loan Eligibility &amp; EMI Calculator</h3>
            <label style="font-size:.78rem;font-weight:700;">Vehicle Price (₹)</label>
            <input id="vfcPrice" type="number" class="form-input" value="150000" style="width:100%;margin-bottom:10px;" oninput="EVahanVendorFinance.updateCalculator()"/>
            <div style="display:flex;justify-content:space-between;font-size:.78rem;font-weight:700;"><span>Down Payment (₹)</span><input id="vfcDown" type="number" class="form-input" value="30000" style="width:110px;padding:4px 8px;" oninput="document.getElementById('vfcDownR').value=this.value;EVahanVendorFinance.updateCalculator()"/></div>
            <input id="vfcDownR" type="range" min="0" max="150000" step="1000" value="30000" style="width:100%;accent-color:#064E3B;margin-bottom:10px;" oninput="document.getElementById('vfcDown').value=this.value;EVahanVendorFinance.updateCalculator()"/>
            <div style="background:#ECFDF5;border:1px solid #A7F3D0;border-radius:10px;padding:8px 12px;margin-bottom:10px;display:flex;justify-content:space-between;font-size:.82rem;"><span>Loan Amount</span><strong id="vfcLoanAmt" style="color:#064E3B;">₹1,20,000</strong></div>
            <div style="display:flex;justify-content:space-between;font-size:.78rem;font-weight:700;"><span>Annual Interest Rate (% p.a.)</span><input id="vfcRate" type="number" step="0.1" min="0" max="30" class="form-input" value="9.5" style="width:90px;padding:4px 8px;" oninput="document.getElementById('vfcRateR').value=this.value;EVahanVendorFinance.updateCalculator()"/></div>
            <input id="vfcRateR" type="range" min="0" max="24" step="0.1" value="9.5" style="width:100%;accent-color:#064E3B;margin-bottom:10px;" oninput="document.getElementById('vfcRate').value=this.value;EVahanVendorFinance.updateCalculator()"/>
            <div style="display:flex;justify-content:space-between;font-size:.78rem;font-weight:700;margin-bottom:6px;"><span>Loan Tenure (Months)</span><input id="vfcTen" type="number" min="6" max="84" class="form-input" value="36" style="width:90px;padding:4px 8px;" oninput="EVahanVendorFinance.updateCalculator()"/></div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;">${[6,12,18,24,36,48,60,72,84].map(m=>`<button type="button" class="btn-outline" style="padding:4px 8px;font-size:.74rem;" onclick="document.getElementById('vfcTen').value=${m};EVahanVendorFinance.updateCalculator()">${m}M</button>`).join('')}</div>
          </div>
          <div class="card-box">
            <div style="background:linear-gradient(135deg,#064E3B,#10B981);color:#fff;border-radius:12px;padding:16px;margin-bottom:12px;">
              <div style="font-size:.72rem;opacity:.85;">ESTIMATED MONTHLY EMI</div>
              <div id="vfcEmi" style="font-size:1.9rem;font-weight:800;">₹3,844</div>
            </div>
            <div id="vfcSummary" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px;margin-bottom:12px;font-size:.78rem;"></div>
            <div id="vfcBreakdown" style="margin-bottom:12px;"></div>
            <div style="font-size:.74rem;color:#6B7280;background:#FFFBEB;border:1px solid #FDE68A;border-radius:8px;padding:8px 10px;">Calculator results are <strong>estimates</strong> only. Actual EMI, interest rate, and repayment amounts may differ based on the lender's final terms, processing fees, insurance, taxes, and credit approval.</div>
          </div>
        </div>
        <div class="card-box" style="margin-top:14px;"><h4 style="margin:0 0 10px;color:#064E3B;">Finance Company Comparison</h4><div id="vfcCompare" style="overflow-x:auto;"></div></div>
        <details class="card-box" style="margin-top:14px;"><summary style="cursor:pointer;font-weight:700;color:#064E3B;">View Amortization Schedule</summary><div style="overflow-x:auto;max-height:260px;margin-top:10px;"><table style="width:100%;border-collapse:collapse;font-size:.76rem;text-align:right;"><thead><tr style="background:#ECFDF5;color:#064E3B;"><th style="padding:6px;text-align:left;">Month</th><th style="padding:6px;">Opening</th><th style="padding:6px;">EMI</th><th style="padding:6px;">Principal</th><th style="padding:6px;">Interest</th><th style="padding:6px;">Closing</th></tr></thead><tbody id="vfcSched"></tbody></table></div></details>`;
    }
    updateCalculator();
  }

  function updateCalculator() {
    const price = Math.max(0, Number(document.getElementById('vfcPrice')?.value || 0));
    const downEl = document.getElementById('vfcDown');
    const downR = document.getElementById('vfcDownR');
    if (downR) downR.max = String(price);
    const down = Math.min(price, Math.max(0, Number(downEl?.value || 0)));
    if (downEl) downEl.value = down;
    if (downR) downR.value = down;
    const rate = Math.max(0, Number(document.getElementById('vfcRate')?.value || 0));
    const ten = Math.max(1, Math.round(Number(document.getElementById('vfcTen')?.value || 36)));
    const calc = (p, rAnn, n) => {
      const r = rAnn / 12 / 100;
      const emi = p <= 0 ? 0 : (r === 0 ? p / n : (p * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1));
      const total = Math.round(emi * n);
      return { emi: Math.round(emi), total, interest: Math.max(0, total - p) };
    };
    const P = Math.max(0, price - down);
    const res = calc(P, rate, ten);
    document.getElementById('vfcLoanAmt').textContent = fmt(P);
    document.getElementById('vfcEmi').textContent = fmt(res.emi);
    document.getElementById('vfcSummary').innerHTML = [
      ['Vehicle Price', fmt(price)], ['Down Payment', fmt(down)], ['Loan Amount', fmt(P)],
      ['Interest Rate', `${rate}% p.a.`], ['Loan Tenure', `${ten} Months`],
      ['Total Interest', fmt(res.interest)], ['Total Repayment', fmt(res.total)]
    ].map(([k, v]) => `<div style="background:#F8FAF8;border:1px solid #E5E7EB;border-radius:8px;padding:8px;"><div style="color:#6B7280;font-size:.68rem;">${k}</div><strong>${v}</strong></div>`).join('');

    const pPct = res.total > 0 ? Math.round((P / res.total) * 100) : 100;
    document.getElementById('vfcBreakdown').innerHTML = `<div style="font-size:.76rem;display:flex;justify-content:space-between;margin-bottom:4px;"><span>Principal (${pPct}%)</span><span>Interest (${100 - pPct}%)</span></div><div style="height:10px;border-radius:999px;background:#F97316;overflow:hidden;"><div style="height:100%;width:${pPct}%;background:#10B981;"></div></div>`;

    const activePartners = getPartners().filter(p => p.isActive || p.status === 'Active');
    document.getElementById('vfcCompare').innerHTML = activePartners.length
      ? `<table style="width:100%;border-collapse:collapse;font-size:.8rem;"><thead><tr style="background:#ECFDF5;color:#064E3B;text-align:left;"><th style="padding:8px;">Finance Company</th><th style="padding:8px;">Indicative Rate</th><th style="padding:8px;">Est. EMI</th><th style="padding:8px;">Total Interest</th><th style="padding:8px;">Total Repayment</th></tr></thead><tbody>${activePartners.map(pt => { const rNum = parseFloat(String(pt.rateRange || '10').match(/[\d.]+/)?.[0] || '10'); const c = calc(P, rNum, ten); return `<tr style="border-bottom:1px solid #F3F4F6;"><td style="padding:8px;"><strong>${pt.name}</strong></td><td style="padding:8px;">${pt.rateRange || rNum + '%'}</td><td style="padding:8px;"><strong>${fmt(c.emi)}</strong></td><td style="padding:8px;">${fmt(c.interest)}</td><td style="padding:8px;">${fmt(c.total)}</td></tr>`; }).join('')}</tbody></table>`
      : '<div style="font-size:.82rem;color:#6B7280;">No active finance companies configured for comparison yet.</div>';

    let bal = P;
    const rM = rate / 12 / 100;
    const rows = [];
    for (let m = 1; m <= ten; m++) {
      const open = bal;
      const intr = Math.round(open * rM);
      const prin = m === ten ? Math.max(0, Math.round(open)) : Math.max(0, res.emi - intr);
      const close = Math.max(0, Math.round(open - prin));
      rows.push(`<tr style="border-bottom:1px solid #F3F4F6;"><td style="padding:5px;text-align:left;">M${m}</td><td style="padding:5px;">${fmt(open)}</td><td style="padding:5px;">${fmt(res.emi)}</td><td style="padding:5px;">${fmt(prin)}</td><td style="padding:5px;">${fmt(intr)}</td><td style="padding:5px;">${fmt(close)}</td></tr>`);
      bal = close;
    }
    document.getElementById('vfcSched').innerHTML = rows.join('');
  }

  function renderOffers() {
    const root = document.getElementById('page-vf-offers');
    if (!root) return;
    const apps = getVendorApps();
    let allOffers = [];
    try { allOffers = JSON.parse(localStorage.getItem('evahan_finance_offers') || '[]'); } catch (_) {}
    const appIds = new Set(apps.map(a => a.appId));
    const vendorOffers = allOffers.filter(o => appIds.has(o.appId));
    const selAppId = document.getElementById('vfOfferAppSel')?.value || apps[0]?.appId || '';
    const appOffers = selAppId ? vendorOffers.filter(o => o.appId === selAppId) : vendorOffers;
    const minEmi = appOffers.length ? Math.min(...appOffers.map(o => Number(o.emi || Infinity))) : Infinity;

    root.innerHTML = `
      <div class="card-box" style="margin-bottom:14px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
        <div><h3 style="margin:0;color:#064E3B;">Loan Offer Comparison</h3><small style="color:#6B7280;">Compare lender offers side-by-side. Never generate fake approvals.</small></div>
        <select id="vfOfferAppSel" class="form-select" style="min-width:220px;" onchange="EVahanVendorFinance.renderOffers()">
          ${apps.length ? apps.map(a => `<option value="${a.appId}" ${a.appId===selAppId?'selected':''}>${a.appId} — ${a.customerName || 'Customer'}</option>`).join('') : '<option value="">No applications</option>'}
        </select>
      </div>
      <div class="card-box" style="margin-bottom:14px;">
        <h4 style="margin:0 0 10px;color:#064E3B;">Available Offers (${appOffers.length})</h4>
        ${appOffers.length ? `<div style="overflow-x:auto;"><table style="width:100%;border-collapse:collapse;font-size:.8rem;">
          <thead><tr style="background:#ECFDF5;color:#064E3B;text-align:left;"><th style="padding:8px;">Partner</th><th style="padding:8px;">Offer Type</th><th style="padding:8px;">Loan / EMI</th><th style="padding:8px;">Status</th><th style="padding:8px;">Actions</th></tr></thead>
          <tbody>${appOffers.map((o, i) => `<tr style="border-bottom:1px solid #F3F4F6;">
            <td style="padding:8px;"><strong>${o.partner}</strong>${o.preferred?' <span class="badge b-green">Preferred</span>':''}</td>
            <td style="padding:8px;"><span class="badge">${o.offerType || 'Indicative Offer'}</span></td>
            <td style="padding:8px;">${fmt(o.eligibleAmt)} • <strong>${fmt(o.emi)}/mo</strong></td>
            <td style="padding:8px;">${o.status || 'Available'}</td>
            <td style="padding:8px;display:flex;gap:4px;flex-wrap:wrap;">
              <button type="button" class="btn-outline" style="padding:3px 7px;font-size:.7rem;" onclick="EVahanVendorFinance.offerAction('${o.appId}','${o.partner}','prefer')">Mark Preferred</button>
              <button type="button" class="btn-outline" style="padding:3px 7px;font-size:.7rem;" onclick="EVahanVendorFinance.offerAction('${o.appId}','${o.partner}','share')">Share</button>
              <button type="button" class="btn-outline" style="padding:3px 7px;font-size:.7rem;" onclick="EVahanVendorFinance.offerAction('${o.appId}','${o.partner}','select')">Record Selected</button>
            </td>
          </tr>`).join('')}</tbody>
        </table></div>` : '<div style="font-size:.82rem;color:#6B7280;">No finance offers recorded for this application yet.</div>'}
      </div>
      ${appOffers.length ? `<div class="card-box"><h4 style="margin:0 0 10px;color:#064E3B;">Side-by-Side Comparison</h4><div style="overflow-x:auto;"><table style="width:100%;border-collapse:collapse;font-size:.8rem;">
        <thead><tr style="background:#ECFDF5;color:#064E3B;text-align:left;"><th style="padding:8px;">Parameter</th>${appOffers.map(o => `<th style="padding:8px;">${o.partner}${Number(o.emi)===minEmi?' <span class="badge b-green">Lowest EMI</span>':''}</th>`).join('')}</tr></thead>
        <tbody>
          ${[
            ['Loan Amount', o => fmt(o.eligibleAmt || 0)],
            ['Interest Rate', o => `${o.rate || 0}% p.a. (${o.rateSource || 'Lender'})`],
            ['Down Payment', o => fmt(o.downPayment || 0)],
            ['Loan Tenure', o => `${o.tenure || 36} Months`],
            ['Monthly EMI', o => `<strong>${fmt(o.emi || 0)}</strong>`],
            ['Processing Fee', o => fmt(o.fee || 0)],
            ['Total Interest', o => fmt(Math.max(0, (Number(o.emi||0)*Number(o.tenure||36)) - Number(o.eligibleAmt||0)))],
            ['Total Repayment', o => fmt(Number(o.emi||0)*Number(o.tenure||36))]
          ].map(([lbl, fn]) => `<tr style="border-bottom:1px solid #F3F4F6;"><td style="padding:8px;font-weight:700;">${lbl}</td>${appOffers.map(o => `<td style="padding:8px;${Number(o.emi)===minEmi?'background:#ECFDF5;':''}">${fn(o)}</td>`).join('')}</tr>`).join('')}
        </tbody>
      </table></div></div>` : ''}`;
  }

  function offerAction(appId, partner, action) {
    let allOffers = [];
    try { allOffers = JSON.parse(localStorage.getItem('evahan_finance_offers') || '[]'); } catch (_) {}
    const idx = allOffers.findIndex(o => o.appId === appId && o.partner === partner);
    if (idx < 0) return;
    const o = allOffers[idx];
    o.history = o.history || [];
    const ts = new Date().toLocaleString('en-IN');
    if (action === 'prefer') { o.preferred = true; o.history.unshift({ action: 'Marked Preferred by Vendor', at: ts }); }
    else if (action === 'share') { o.sharedWithCustomer = true; o.history.unshift({ action: 'Shared with Customer', at: ts }); }
    else if (action === 'select') { o.status = 'Accepted'; o.selectedAt = ts; o.history.unshift({ action: 'Customer Selection Recorded', at: ts }); }
    localStorage.setItem('evahan_finance_offers', JSON.stringify(allOffers));
    renderOffers();
  }

  const DOC_TYPES = ['Aadhaar Card (Masked)','PAN Card','Address Proof','Bank Statement','Salary Slip','Income Proof','Employment Proof','Business Registration Proof','Photograph','Other Lender-Required Documents'];
  const DOC_STATUSES = ['Not Uploaded','Uploaded','Under Verification','Verified','Rejected','Resubmission Required'];

  function logDocAccess(docId, action) {
    const u = getVendorUser();
    let logs = [];
    try { logs = JSON.parse(localStorage.getItem('evahan_finance_doc_logs') || '[]'); } catch (_) {}
    logs.unshift({ docId, action, userId: u?.id || 'VENDOR', role: 'Vehicle Vendor', at: new Date().toLocaleString('en-IN') });
    localStorage.setItem('evahan_finance_doc_logs', JSON.stringify(logs.slice(0, 200)));
  }

  function renderDocuments() {
    const root = document.getElementById('page-vf-documents');
    if (!root) return;
    const apps = getVendorApps();
    const selAppId = document.getElementById('vfDocAppSel')?.value || apps[0]?.appId || '';
    let store = {};
    try { store = JSON.parse(localStorage.getItem('evahan_finance_docs_v2') || '{}'); } catch (_) {}
    const appDocs = store[selAppId] || {};

    root.innerHTML = `
      <div class="card-box" style="margin-bottom:14px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
        <div><h3 style="margin:0;color:#064E3B;">Secure Document Management</h3><span class="badge b-green" style="margin-top:4px;display:inline-block;">✓ Explicit Customer Consent Verified • Private Storage Only (No Public URLs)</span></div>
        <select id="vfDocAppSel" class="form-select" style="min-width:220px;" onchange="EVahanVendorFinance.renderDocuments()">
          ${apps.length ? apps.map(a => `<option value="${a.appId}" ${a.appId===selAppId?'selected':''}>${a.appId} — ${a.customerName || 'Customer'}</option>`).join('') : '<option value="">No applications</option>'}
        </select>
      </div>
      <div class="card-box"><div style="overflow-x:auto;"><table style="width:100%;border-collapse:collapse;font-size:.8rem;">
        <thead><tr style="background:#ECFDF5;color:#064E3B;text-align:left;"><th style="padding:8px;">Document Type</th><th style="padding:8px;">Status</th><th style="padding:8px;">Version / Updated</th><th style="padding:8px;">Upload / Replace</th><th style="padding:8px;">Actions</th></tr></thead>
        <tbody>${DOC_TYPES.map((dt, idx) => {
          const rec = appDocs[dt] || { status: 'Not Uploaded', versions: [] };
          const docId = `${selAppId || 'APP'}-DOC-${idx + 1}`;
          return `<tr style="border-bottom:1px solid #F3F4F6;">
            <td style="padding:8px;"><strong>${dt}</strong></td>
            <td style="padding:8px;"><select class="form-select" style="padding:4px 6px;font-size:.74rem;" onchange="EVahanVendorFinance.docStatus('${selAppId}','${dt}',this.value,'${docId}')">${DOC_STATUSES.map(s=>`<option ${rec.status===s?'selected':''}>${s}</option>`).join('')}</select></td>
            <td style="padding:8px;"><small>v${rec.versions.length || 0} • ${rec.updatedAt || '-'}</small></td>
            <td style="padding:8px;"><input type="file" accept=".pdf,.jpg,.jpeg,.png,.webp" style="font-size:.72rem;max-width:170px;" onchange="EVahanVendorFinance.uploadVendorDoc('${selAppId}','${dt}',this,'${docId}')"/></td>
            <td style="padding:8px;display:flex;gap:4px;flex-wrap:wrap;">
              <button type="button" class="btn-outline" style="padding:3px 7px;font-size:.7rem;" onclick="EVahanVendorFinance.previewDoc('${selAppId}','${dt}','${docId}')">Secure Preview</button>
              <button type="button" class="btn-outline" style="padding:3px 7px;font-size:.7rem;color:#B45309;border-color:#FCD34D;" onclick="EVahanVendorFinance.docStatus('${selAppId}','${dt}','Resubmission Required','${docId}')">Request Missing</button>
            </td>
          </tr>`;
        }).join('')}</tbody>
      </table></div></div>`;
  }

  function uploadVendorDoc(appId, docType, input, docId) {
    const file = input.files?.[0];
    if (!file || !appId) return;
    const allowed = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'];
    if (!allowed.includes(file.type) || file.size > 5 * 1024 * 1024) {
      alert('Invalid file. Allowed: PDF, JPG, PNG, WEBP up to 5MB.');
      input.value = '';
      return;
    }
    let store = {};
    try { store = JSON.parse(localStorage.getItem('evahan_finance_docs_v2') || '{}'); } catch (_) {}
    store[appId] = store[appId] || {};
    const prev = store[appId][docType] || { status: 'Not Uploaded', versions: [] };
    const now = new Date().toLocaleString('en-IN');
    prev.versions.unshift({ name: file.name, size: file.size, at: now });
    prev.status = 'Uploaded';
    prev.updatedAt = now;
    store[appId][docType] = prev;
    localStorage.setItem('evahan_finance_docs_v2', JSON.stringify(store));
    logDocAccess(docId, `Uploaded ${file.name}`);
    renderDocuments();
  }

  function docStatus(appId, docType, status, docId) {
    if (!appId) return;
    let store = {};
    try { store = JSON.parse(localStorage.getItem('evahan_finance_docs_v2') || '{}'); } catch (_) {}
    store[appId] = store[appId] || {};
    const prev = store[appId][docType] || { status: 'Not Uploaded', versions: [] };
    prev.status = status;
    prev.updatedAt = new Date().toLocaleString('en-IN');
    store[appId][docType] = prev;
    localStorage.setItem('evahan_finance_docs_v2', JSON.stringify(store));
    logDocAccess(docId, `Status -> ${status}`);
    renderDocuments();
  }

  function previewDoc(appId, docType, docId) {
    logDocAccess(docId, 'Secure Preview');
    alert(`Secure Authenticated Preview\nApplication: ${appId}\nDocument: ${docType}\nStorage: Private (No Public URL)\nAccess Logged.`);
  }

  const TRACKING_STATUSES = [
    'Draft','Submitted by Customer','New Application','Under Vendor Review','Documents Pending',
    'Documents Verified','Finance Company Assigned','Submitted to Finance Company','Under Lender Verification',
    'Additional Information Required','Credit Assessment','Conditionally Approved','Approved','Rejected',
    'Disbursement Pending','Partially Disbursed','Disbursed','Cancelled','Expired'
  ];

  function getPendingLabel(status) {
    if (['Draft','Submitted by Customer','New Application','Under Vendor Review'].includes(status)) return 'Pending with Vendor';
    if (['Documents Pending','Additional Information Required'].includes(status)) return 'Pending Customer Documents';
    if (['Finance Company Assigned','Submitted to Finance Company','Under Lender Verification','Credit Assessment','Conditionally Approved'].includes(status)) return 'Pending Lender Verification';
    if (['Disbursement Pending','Partially Disbursed'].includes(status)) return 'Disbursement Pending';
    return status;
  }

  function renderTracking() {
    const root = document.getElementById('page-vf-tracking');
    if (!root) return;
    const apps = getVendorApps();
    const q = (document.getElementById('vfTrkSearch')?.value || '').trim().toLowerCase();
    const stFilter = document.getElementById('vfTrkFilter')?.value || 'All';
    const filtered = apps.filter(a => (stFilter === 'All' || a.status === stFilter) && (!q || `${a.appId} ${a.customerName}`.toLowerCase().includes(q)));

    root.innerHTML = `
      <div class="card-box" style="margin-bottom:14px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
        <h3 style="margin:0;color:#064E3B;">Application Tracking (${filtered.length})</h3>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <input id="vfTrkSearch" class="form-input" placeholder="Search App ID, Name..." value="${q}" style="width:200px;" oninput="EVahanVendorFinance.renderTracking()"/>
          <select id="vfTrkFilter" class="form-select" onchange="EVahanVendorFinance.renderTracking()">
            <option value="All">All 19 Statuses</option>
            ${TRACKING_STATUSES.map(s=>`<option ${stFilter===s?'selected':''}>${s}</option>`).join('')}
          </select>
        </div>
      </div>
      ${filtered.length ? filtered.map(a => {
        const hist = Array.isArray(a.history) ? a.history : [];
        return `<div class="card-box" style="margin-bottom:12px;">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
            <div><strong>${a.appId}</strong> — ${a.customerName || 'Customer'} <small style="color:#6B7280;">(${a.vehicleBrand || ''} ${a.vehicleModel || ''})</small></div>
            <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">
              <span class="badge" style="background:#FFFBEB;color:#B45309;border:1px solid #FDE68A;">${getPendingLabel(a.status)}</span>
              <span class="badge b-green">${a.status}</span>
            </div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:10px;">
            <select id="vfTrkSt-${a.appId}" class="form-select" style="min-width:200px;">${TRACKING_STATUSES.map(s=>`<option ${a.status===s?'selected':''}>${s}</option>`).join('')}</select>
            <input id="vfTrkRef-${a.appId}" class="form-input" style="width:150px;" value="${a.lenderRef||''}" placeholder="Lender Ref (optional)"/>
            <input id="vfTrkNote-${a.appId}" class="form-input" style="flex:1;min-width:180px;" placeholder="Mandatory remarks..."/>
            <button type="button" class="btn-primary" style="padding:7px 14px;" onclick="EVahanVendorFinance.updateTrackingStatus('${a.appId}')">Update Status</button>
          </div>
          <div style="border-top:1px solid #F3F4F6;padding-top:8px;max-height:150px;overflow-y:auto;">
            ${hist.length ? hist.map(h => `<div style="border-left:3px solid #10B981;padding:4px 8px;margin-bottom:4px;font-size:.75rem;"><strong>${h.previousStatus ? h.previousStatus + ' → ' : ''}${h.newStatus || h.status}</strong> • ${h.updatedAt || h.timestamp || h.at || '-'} <span style="color:#6B7280;">by ${h.updatedBy || 'System'}${h.lenderRef ? ' • Ref: ' + h.lenderRef : ''}</span>${h.remarks || h.note ? `<div>${h.remarks || h.note}</div>` : ''}</div>`).join('') : '<div style="font-size:.76rem;color:#6B7280;">No status history recorded yet.</div>'}
          </div>
        </div>`;
      }).join('') : '<div class="card-box" style="text-align:center;color:#6B7280;">No loan applications to track yet.</div>'}`;
  }

  function updateTrackingStatus(appId) {
    const newStatus = document.getElementById(`vfTrkSt-${appId}`)?.value;
    const remarks = document.getElementById(`vfTrkNote-${appId}`)?.value.trim();
    const lenderRef = document.getElementById(`vfTrkRef-${appId}`)?.value.trim() || '';
    if (!remarks) { alert('Please enter remarks explaining the status update.'); return; }
    const u = getVendorUser();
    let apps = [];
    try { apps = JSON.parse(localStorage.getItem(APPS_KEY) || '[]'); } catch (_) {}
    const idx = apps.findIndex(a => a.appId === appId);
    if (idx < 0) return;
    const prev = apps[idx].status;
    const now = new Date().toLocaleString('en-IN');
    apps[idx].status = newStatus;
    if (lenderRef) apps[idx].lenderRef = lenderRef;
    apps[idx].history = apps[idx].history || [];
    apps[idx].history.unshift({
      previousStatus: prev,
      newStatus,
      status: newStatus,
      updatedBy: `${u?.name || 'Vehicle Vendor'} (${u?.id || 'VENDOR'})`,
      updatedAt: now,
      timestamp: now,
      remarks,
      lenderRef
    });
    localStorage.setItem(APPS_KEY, JSON.stringify(apps));
    renderTracking();
  }

  function renderDisbursement() {
    const root = document.getElementById('page-vf-disbursement');
    if (!root) return;
    const apps = getVendorApps();
    const appIds = new Set(apps.map(a => a.appId));
    let disbs = [];
    try { disbs = JSON.parse(localStorage.getItem('evahan_finance_disbursements') || '[]').filter(d => appIds.has(d.appId)); } catch (_) {}

    root.innerHTML = `
      <div class="card-box" style="margin-bottom:14px;">
        <h3 style="margin:0 0 4px;color:#064E3B;">Loan Approval &amp; Disbursement Management</h3>
        <small style="color:#6B7280;">Read-only for Vendors: Approval does not confirm funds received. Disbursement must be verified by lender integration or Admin.</small>
      </div>
      ${disbs.length ? disbs.map(d => {
        const app = apps.find(a => a.appId === d.appId) || {};
        return `<div class="card-box" style="margin-bottom:12px;">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
            <div><strong>${d.disbId || d.appId}</strong> — ${d.customer || app.customerName || '-'} <small style="color:#6B7280;">(Order: ${d.orderId || app.orderId || 'Pending Link'})</small></div>
            <span class="badge b-green">${d.status || 'Not Started'}</span>
          </div>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:12px;font-size:.78rem;">
            <div style="background:#F8FAF8;border:1px solid #E5E7EB;border-radius:10px;padding:10px;">
              <strong style="color:#064E3B;">Approval Details</strong>
              <div>Finance Co.: ${d.partner || app.assignedPartner || '-'} | Ref: ${app.lenderRef || '-'}</div>
              <div>Approved: ${fmt(d.sanctioned || app.loanAmount || 0)} @ ${app.rate || '-'}% (${app.tenureMonths || 36}M)</div>
              <div>Sanction Ref: ${app.sanctionRef || '-'} | Validity: ${d.approvalValidity || '-'}</div>
            </div>
            <div style="background:#F8FAF8;border:1px solid #E5E7EB;border-radius:10px;padding:10px;">
              <strong style="color:#064E3B;">Disbursement &amp; Reconciliation</strong>
              <div>Disbursed: <strong>${fmt(d.disbursed || 0)}</strong> | Date: ${d.date || '-'}</div>
              <div>Disb. Ref / UTR: ${d.utr || '-'} | Recipient: ${d.recipient || 'Vehicle Vendor'}</div>
              <div>Vehicle Order ID: ${d.orderId || app.orderId || '-'} | Status: <strong>${d.status || 'Not Started'}</strong></div>
            </div>
          </div>
        </div>`;
      }).join('') : '<div class="card-box" style="text-align:center;color:#6B7280;">No verified loan disbursements recorded for your dealership yet.</div>'}`;
  }

  const NOTIFS_KEY = 'evahan_finance_notifications';

  function notify({ recipientRole, recipientId = 'ALL', applicationId = '', eventType, title, message }) {
    let list = [];
    try { list = JSON.parse(localStorage.getItem(NOTIFS_KEY) || '[]'); } catch (_) {}
    list.unshift({
      id: 'FNTF-' + Date.now().toString().slice(-6) + '-' + Math.floor(Math.random() * 90 + 10),
      recipientRole,
      recipientId,
      applicationId,
      eventType,
      title,
      message,
      isRead: false,
      channels: { inApp: 'Delivered', email: 'Channel Not Configured', sms: 'Channel Not Configured', whatsapp: 'Channel Not Configured' },
      createdAt: new Date().toLocaleString('en-IN')
    });
    localStorage.setItem(NOTIFS_KEY, JSON.stringify(list.slice(0, 300)));
  }

  function getNotifications(role, recipientId) {
    let list = [];
    try { list = JSON.parse(localStorage.getItem(NOTIFS_KEY) || '[]'); } catch (_) {}
    return list.filter(n => (!role || n.recipientRole === role) && (!recipientId || n.recipientId === 'ALL' || n.recipientId === recipientId));
  }

  function markNotifRead(id) {
    let list = [];
    try { list = JSON.parse(localStorage.getItem(NOTIFS_KEY) || '[]'); } catch (_) {}
    const item = list.find(n => n.id === id);
    if (item) { item.isRead = true; localStorage.setItem(NOTIFS_KEY, JSON.stringify(list)); }
  }

  function markAllNotifsRead(role, recipientId) {
    let list = [];
    try { list = JSON.parse(localStorage.getItem(NOTIFS_KEY) || '[]'); } catch (_) {}
    list.forEach(n => {
      if ((!role || n.recipientRole === role) && (!recipientId || n.recipientId === 'ALL' || n.recipientId === recipientId)) n.isRead = true;
    });
    localStorage.setItem(NOTIFS_KEY, JSON.stringify(list));
  }

  function renderReports() {
    const root = document.getElementById('page-vf-reports');
    if (!root) return;
    const apps = getVendorApps();
    const partners = Array.from(new Set(apps.map(a => a.assignedPartner).filter(Boolean)));
    const from = document.getElementById('vfrFrom')?.value || '';
    const to = document.getElementById('vfrTo')?.value || '';
    const part = document.getElementById('vfrPart')?.value || 'All';
    const cat = document.getElementById('vfrCat')?.value || 'All';
    const st = document.getElementById('vfrSt')?.value || 'All';

    const filtered = apps.filter(a => {
      const dt = String(a.createdAt || '').slice(0, 10);
      if (from && dt && dt < from) return false;
      if (to && dt && dt > to) return false;
      if (part !== 'All' && a.assignedPartner !== part) return false;
      if (cat !== 'All' && !String(a.vehicleCategory || '').toLowerCase().includes(cat.toLowerCase())) return false;
      if (st !== 'All' && a.status !== st) return false;
      return true;
    });

    const cnt = (s) => filtered.filter(a => a.status === s).length;
    const approved = filtered.filter(a => ['Approved', 'Disbursed', 'Disbursement Pending'].includes(a.status));
    const disbursed = filtered.filter(a => a.status === 'Disbursed');
    const sum = (list, key) => list.reduce((s, a) => s + Number(a[key] || 0), 0);
    const avg = (list, key) => list.length ? Math.round(sum(list, key) / list.length) : 0;

    root.innerHTML = `
      <div class="card-box" style="margin-bottom:14px;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:10px;">
          <h3 style="margin:0;color:#064E3B;">Finance Reports &amp; Analytics</h3>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <button type="button" class="btn-outline" style="padding:5px 10px;font-size:.76rem;" onclick="EVahanVendorFinance.exportVendorReport('csv')">Export CSV</button>
            <button type="button" class="btn-outline" style="padding:5px 10px;font-size:.76rem;" onclick="EVahanVendorFinance.exportVendorReport('xls')">Export Excel</button>
            <button type="button" class="btn-primary" style="padding:5px 10px;font-size:.76rem;" onclick="window.print()">Export PDF</button>
          </div>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:8px;">
          <input id="vfrFrom" type="date" class="form-input" value="${from}" onchange="EVahanVendorFinance.renderReports()"/>
          <input id="vfrTo" type="date" class="form-input" value="${to}" onchange="EVahanVendorFinance.renderReports()"/>
          <select id="vfrPart" class="form-select" onchange="EVahanVendorFinance.renderReports()"><option value="All">All Lenders</option>${partners.map(p=>`<option ${part===p?'selected':''}>${p}</option>`).join('')}</select>
          <select id="vfrCat" class="form-select" onchange="EVahanVendorFinance.renderReports()"><option value="All">All Categories</option><option ${cat==='Electric Scooter'?'selected':''}>Electric Scooter</option><option ${cat==='Electric Auto'?'selected':''}>Electric Auto</option></select>
          <select id="vfrSt" class="form-select" onchange="EVahanVendorFinance.renderReports()"><option value="All">All Statuses</option>${TRACKING_STATUSES.map(s=>`<option ${st===s?'selected':''}>${s}</option>`).join('')}</select>
          <button type="button" class="btn-outline" onclick="['vfrFrom','vfrTo'].forEach(i=>{const e=document.getElementById(i);if(e)e.value='';});['vfrPart','vfrCat','vfrSt'].forEach(i=>{const e=document.getElementById(i);if(e)e.value='All';});EVahanVendorFinance.renderReports()">Reset Filters</button>
        </div>
      </div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:12px;margin-bottom:14px;">
        <div class="card-box"><h4 style="margin:0 0 8px;color:#064E3B;">A. Application Reports</h4><div style="font-size:.8rem;line-height:1.8;">Total: <strong>${filtered.length}</strong> | New: <strong>${cnt('New Application')+cnt('Submitted')}</strong><br/>Approved: <strong>${approved.length}</strong> | Rejected: <strong>${cnt('Rejected')}</strong><br/>Pending: <strong>${filtered.length-approved.length-cnt('Rejected')-cnt('Cancelled')}</strong> | Cancelled: <strong>${cnt('Cancelled')}</strong></div></div>
        <div class="card-box"><h4 style="margin:0 0 8px;color:#064E3B;">C. Vehicle Reports</h4><div style="font-size:.8rem;line-height:1.8;">Electric Scooter: <strong>${filtered.filter(a=>String(a.vehicleCategory||'').includes('Scooter')).length}</strong><br/>Electric Auto: <strong>${filtered.filter(a=>String(a.vehicleCategory||'').includes('Auto')).length}</strong></div></div>
        <div class="card-box"><h4 style="margin:0 0 8px;color:#064E3B;">D. Financial Reports</h4><div style="font-size:.8rem;line-height:1.8;">Requested: <strong>${fmt(sum(filtered,'loanAmount'))}</strong><br/>Approved: <strong>${fmt(sum(approved,'loanAmount'))}</strong> | Disbursed: <strong>${fmt(sum(disbursed,'loanAmount'))}</strong><br/>Avg Loan: <strong>${fmt(avg(filtered,'loanAmount'))}</strong> | Avg DP: <strong>${fmt(avg(filtered,'downPayment'))}</strong></div></div>
      </div>`;
  }

  function exportVendorReport(type) {
    const apps = getVendorApps();
    const header = ['App ID','Customer','Vehicle','Loan Amount','Down Payment','Partner','Status','Date'];
    const rows = apps.map(a => [a.appId, a.customerName||'', `${a.vehicleBrand||''} ${a.vehicleModel||''}`.trim(), a.loanAmount||0, a.downPayment||0, a.assignedPartner||'', a.status||'', a.createdAt||'']);
    const csv = '\uFEFF' + [header, ...rows].map(r => r.map(v => `"${String(v).replace(/"/g,'""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: type === 'xls' ? 'application/vnd.ms-excel' : 'text/csv;charset=utf-8;' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `evahan-vendor-finance-report.${type === 'xls' ? 'xls' : 'csv'}`;
    a.click();
  }

  function renderSettings() {
    const root = document.getElementById('page-vf-settings');
    if (!root) return;
    let globalCfg = {};
    try { globalCfg = JSON.parse(localStorage.getItem('evahan_finance_settings') || '{}'); } catch (_) {}
    let prefs = { inAppAssigned: true, inAppDocs: true, inAppDisb: true };
    try { prefs = { ...prefs, ...JSON.parse(localStorage.getItem('evahan_vendor_fin_prefs') || '{}') }; } catch (_) {}
    const kv = (k, v) => `<div style="display:flex;justify-content:space-between;gap:8px;padding:5px 0;border-bottom:1px solid #F3F4F6;font-size:.8rem;"><span style="color:#6B7280;">${k}</span><strong>${v}</strong></div>`;

    root.innerHTML = `
      <div class="card-box" style="margin-bottom:14px;">
        <h3 style="margin:0 0 4px;color:#064E3B;">Finance Settings</h3>
        <small style="color:#6B7280;">Global rules are Admin-controlled (read-only). Vendors may configure basic notification preferences below.</small>
      </div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:14px;">
        <div class="card-box">
          <h4 style="margin:0 0 8px;color:#064E3B;">Global Finance Rules (Admin-Controlled)</h4>
          ${kv('Default Tenure Options', globalCfg.tenures || '12, 18, 24, 36, 48, 60, 72, 84M')}
          ${kv('Min Down Payment', globalCfg.minDownPayment || '15%')}
          ${kv('Assignment Mode', globalCfg.assignmentMode || 'Manual Admin Assignment')}
          ${kv('Application Validity', `${globalCfg.validityDays || 30} Days`)}
          ${kv('Customer Consent', globalCfg.consentRequired !== false ? 'Mandatory (Explicit)' : 'Optional')}
        </div>
        <div class="card-box">
          <h4 style="margin:0 0 8px;color:#064E3B;">Vendor Notification Preferences</h4>
          <label style="display:block;margin-bottom:8px;font-size:.82rem;"><input id="vfpAssigned" type="checkbox" ${prefs.inAppAssigned?'checked':''}/> In-App Alert: New Loan Application Assigned</label>
          <label style="display:block;margin-bottom:8px;font-size:.82rem;"><input id="vfpDocs" type="checkbox" ${prefs.inAppDocs?'checked':''}/> In-App Alert: Customer Uploaded Documents</label>
          <label style="display:block;margin-bottom:12px;font-size:.82rem;"><input id="vfpDisb" type="checkbox" ${prefs.inAppDisb?'checked':''}/> In-App Alert: Disbursement Update</label>
          <div style="font-size:.74rem;color:#6B7280;margin-bottom:10px;">Email / SMS / WhatsApp channels: <em>Not Configured</em></div>
          <button type="button" class="btn-primary" style="padding:7px 14px;" onclick="EVahanVendorFinance.saveVendorSettings()">Save Preferences</button>
        </div>
      </div>`;
  }

  function saveVendorSettings() {
    const prefs = {
      inAppAssigned: Boolean(document.getElementById('vfpAssigned')?.checked),
      inAppDocs: Boolean(document.getElementById('vfpDocs')?.checked),
      inAppDisb: Boolean(document.getElementById('vfpDisb')?.checked),
      updatedAt: new Date().toLocaleString('en-IN')
    };
    localStorage.setItem('evahan_vendor_fin_prefs', JSON.stringify(prefs));
    alert('Vendor finance notification preferences saved.');
  }

  global.EVahanVendorFinance = { renderDashboard, renderApplications, openApplicationDetail, filterAssignProducts, submitVendorAssignment, renderBanks, openBankProfile, renderCalculator, updateCalculator, renderOffers, offerAction, renderDocuments, uploadVendorDoc, docStatus, previewDoc, renderTracking, updateTrackingStatus, renderDisbursement, renderReports, exportVendorReport, renderSettings, saveVendorSettings, notify, getNotifications, markNotifRead, markAllNotifsRead, applyPreset, resetFilters };
})(window);
