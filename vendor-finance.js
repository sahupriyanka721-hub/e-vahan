/* E-VAHAN Vehicle Vendor Finance Module */
(function (global) {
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
      </div>`;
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

  global.EVahanVendorFinance = { renderDashboard, renderApplications, openApplicationDetail, renderBanks, openBankProfile, applyPreset, resetFilters };
})(window);
