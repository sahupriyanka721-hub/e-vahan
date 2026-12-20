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

  global.EVahanVendorFinance = { renderDashboard, applyPreset, resetFilters };
})(window);
