/* E-VAHAN Reusable Reducing-Balance EMI Engine & Dashboard */
(function (global) {
  function calculateReducingBalanceEmi({ vehiclePrice = 150000, downPayment = 30000, annualRate = 9.5, tenureMonths = 36, interestMode = 'reducing', processingFee = 0, otherCharges = 0 }) {
    const price = Math.max(0, Number(vehiclePrice) || 0);
    const down = Math.min(price, Math.max(0, Number(downPayment) || 0));
    const principal = Math.max(0, price - down) + Math.max(0, Number(otherCharges) || 0);
    const months = Math.max(1, Math.round(Number(tenureMonths) || 12));
    const rate = Math.max(0, Number(annualRate) || 0);
    const monthlyRate = rate / 12 / 100;

    let emi = 0;
    if (principal > 0) {
      if (interestMode === 'flat') {
        const totalIntFlat = principal * (rate / 100) * (months / 12);
        emi = (principal + totalIntFlat) / months;
      } else if (monthlyRate === 0) {
        emi = principal / months;
      } else {
        const factor = Math.pow(1 + monthlyRate, months);
        emi = (principal * monthlyRate * factor) / (factor - 1);
      }
    }

    const totalRepayment = emi * months;
    const totalInterest = Math.max(0, totalRepayment - principal);
    const totalInitialPayment = down + Math.max(0, Number(processingFee) || 0);

    return {
      vehiclePrice: price,
      downPayment: down,
      principal,
      annualRate: rate,
      tenureMonths: months,
      interestMode,
      emi: Math.round(emi),
      totalInterest: Math.round(totalInterest),
      totalRepayment: Math.round(totalRepayment),
      totalInitialPayment: Math.round(totalInitialPayment)
    };
  }

  const fmtINR = (n) => `₹${Number(n || 0).toLocaleString('en-IN')}`;

  function renderDoughnutSvg(principal, interest) {
    const total = Math.max(1, principal + interest);
    const pPct = Math.round((principal / total) * 100);
    const iPct = 100 - pPct;
    const r = 52;
    const c = 2 * Math.PI * r;
    const pDash = (pPct / 100) * c;
    return `
      <div style="display:flex;align-items:center;gap:18px;flex-wrap:wrap;justify-content:center;padding:10px 0;">
        <svg width="136" height="136" viewBox="0 0 136 136" style="transform:rotate(-90deg);">
          <circle cx="68" cy="68" r="${r}" fill="none" stroke="#16A34A" stroke-width="18"></circle>
          <circle cx="68" cy="68" r="${r}" fill="none" stroke="#F97316" stroke-width="18" stroke-dasharray="${pDash} ${c}" stroke-linecap="round"></circle>
        </svg>
        <div style="display:flex;flex-direction:column;gap:8px;font-size:.82rem;">
          <div style="display:flex;align-items:center;gap:8px;"><span style="width:12px;height:12px;border-radius:3px;background:#F97316;display:inline-block;"></span><span>Principal: <strong>${fmtINR(principal)}</strong> (${pPct}%)</span></div>
          <div style="display:flex;align-items:center;gap:8px;"><span style="width:12px;height:12px;border-radius:3px;background:#16A34A;display:inline-block;"></span><span>Interest: <strong>${fmtINR(interest)}</strong> (${iPct}%)</span></div>
        </div>
      </div>`;
  }

  function updateEmiDashboard() {
    const priceEl = document.getElementById('emiAdvPrice');
    const downEl = document.getElementById('emiAdvDown');
    const downRange = document.getElementById('emiAdvDownRange');
    const rateEl = document.getElementById('emiAdvRate');
    const rateRange = document.getElementById('emiAdvRateRange');
    const tenureEl = document.getElementById('emiAdvTenure');
    if (!priceEl || !downEl || !rateEl || !tenureEl) return;

    const price = Math.max(0, Number(priceEl.value) || 0);
    if (downRange) downRange.max = String(price);
    let down = Math.min(price, Math.max(0, Number(downEl.value) || 0));
    downEl.value = down;
    if (downRange) downRange.value = down;

    const mode = document.getElementById('emiAdvMode')?.value || 'reducing';
    const procFee = Number(document.getElementById('emiAdvProcFee')?.value || 0);
    const otherFee = Number(document.getElementById('emiAdvOtherFee')?.value || 0);
    const res = calculateReducingBalanceEmi({
      vehiclePrice: price,
      downPayment: down,
      annualRate: Number(rateEl.value) || 0,
      tenureMonths: Number(tenureEl.value) || 36,
      interestMode: mode,
      processingFee: procFee,
      otherCharges: otherFee
    });

    document.getElementById('emiAdvLoanAmt').textContent = fmtINR(res.principal);
    document.getElementById('emiAdvMonthly').textContent = fmtINR(res.emi);
    document.getElementById('emiAdvOutPrincipal').textContent = fmtINR(res.principal);
    document.getElementById('emiAdvOutInterest').textContent = fmtINR(res.totalInterest);
    document.getElementById('emiAdvOutTotal').textContent = fmtINR(res.totalRepayment);
    document.getElementById('emiAdvOutDown').textContent = fmtINR(res.downPayment);
    document.getElementById('emiAdvOutTenure').textContent = `${res.tenureMonths} Months`;
    const initEl = document.getElementById('emiAdvOutInitial'); if (initEl) initEl.textContent = fmtINR(res.totalInitialPayment);
    const aprEl = document.getElementById('emiAdvOutApr');
    if (aprEl) {
      const years = Math.max(1 / 12, res.tenureMonths / 12);
      const feeRatio = res.principal > 0 ? ((procFee / res.principal) / years) * 100 : 0;
      const effApr = (res.annualRate + feeRatio).toFixed(2);
      aprEl.textContent = `${effApr}% p.a.`;
    }
    const schedBody = document.getElementById('emiAdvScheduleBody');
    if (schedBody) {
      let bal = res.principal;
      const rM = (res.annualRate / 12) / 100;
      const rows = [];
      for (let m = 1; m <= res.tenureMonths; m++) {
        const opening = bal;
        const interest = mode === 'flat'
          ? Math.round(res.totalInterest / res.tenureMonths)
          : Math.round(opening * rM);
        const principalPart = m === res.tenureMonths ? Math.max(0, Math.round(opening)) : Math.max(0, Math.round(res.emi - interest));
        const closing = Math.max(0, Math.round(opening - principalPart));
        rows.push(`<tr style="border-bottom:1px solid #F1F5F9;"><td style="padding:5px 8px;text-align:left;">M${m}</td><td style="padding:5px 8px;">${fmtINR(opening)}</td><td style="padding:5px 8px;">${fmtINR(principalPart)}</td><td style="padding:5px 8px;">${fmtINR(interest)}</td><td style="padding:5px 8px;font-weight:700;">${fmtINR(res.emi)}</td><td style="padding:5px 8px;">${fmtINR(closing)}</td></tr>`);
        bal = closing;
      }
      schedBody.innerHTML = rows.join('');
    }
    const dpBox = document.getElementById('emiDpCompare');
    if (dpBox) {
      dpBox.innerHTML = [10, 20, 30].map(pct => {
        const dpAmt = Math.round(price * (pct / 100));
        const cmp = calculateReducingBalanceEmi({ vehiclePrice: price, downPayment: dpAmt, annualRate: res.annualRate, tenureMonths: res.tenureMonths, interestMode: mode, otherCharges: otherFee });
        return `<div style="background:var(--bg);border:1px solid var(--border);border-radius:8px;padding:7px;text-align:center;cursor:pointer;" onclick="document.getElementById('emiAdvDown').value=${dpAmt};EVahanEmiEngine.updateEmiDashboard()"><div style="color:var(--muted);font-size:.68rem;">${pct}% Down</div><strong>${fmtINR(cmp.emi)}/mo</strong></div>`;
      }).join('');
    }
    document.getElementById('emiAdvChart').innerHTML = renderDoughnutSvg(res.principal, res.totalInterest);

    document.querySelectorAll('.emi-tenure-pill').forEach(btn => {
      const active = Number(btn.dataset.months) === res.tenureMonths;
      btn.style.background = active ? 'var(--primary)' : 'var(--bg)';
      btn.style.color = active ? '#fff' : 'var(--text)';
      btn.style.borderColor = active ? 'var(--primary)' : 'var(--border)';
    });
  }

  function setEmiPrice(val) {
    const el = document.getElementById('emiAdvPrice');
    if (el) { el.value = val; updateEmiDashboard(); }
  }

  function setEmiTenure(months) {
    const el = document.getElementById('emiAdvTenure');
    if (el) { el.value = months; updateEmiDashboard(); }
  }

  function resetEmiDashboard() {
    const p = document.getElementById('emiAdvPrice'); if (p) p.value = 150000;
    const d = document.getElementById('emiAdvDown'); if (d) d.value = 30000;
    const dr = document.getElementById('emiAdvDownRange'); if (dr) { dr.max = '150000'; dr.value = 30000; }
    const r = document.getElementById('emiAdvRate'); if (r) r.value = 9.5;
    const rr = document.getElementById('emiAdvRateRange'); if (rr) rr.value = 9.5;
    const t = document.getElementById('emiAdvTenure'); if (t) t.value = 36;
    updateEmiDashboard();
  }

  function getEmiSummaryText() {
    const res = calculateReducingBalanceEmi({
      vehiclePrice: document.getElementById('emiAdvPrice')?.value,
      downPayment: document.getElementById('emiAdvDown')?.value,
      annualRate: document.getElementById('emiAdvRate')?.value,
      tenureMonths: document.getElementById('emiAdvTenure')?.value
    });
    return [
      'E-VAHAN EV Loan EMI Summary',
      '---------------------------',
      `Vehicle Price: ${fmtINR(res.vehiclePrice)}`,
      `Down Payment: ${fmtINR(res.downPayment)}`,
      `Loan Principal: ${fmtINR(res.principal)}`,
      `Annual Interest Rate: ${res.annualRate}%`,
      `Loan Tenure: ${res.tenureMonths} Months`,
      `Estimated Monthly EMI: ${fmtINR(res.emi)} / month`,
      `Total Interest Payable: ${fmtINR(res.totalInterest)}`,
      `Total Repayment Amount: ${fmtINR(res.totalRepayment)}`
    ].join('\n');
  }

  function downloadEmiDetails() {
    const res = calculateReducingBalanceEmi({
      vehiclePrice: document.getElementById('emiAdvPrice')?.value,
      downPayment: document.getElementById('emiAdvDown')?.value,
      annualRate: document.getElementById('emiAdvRate')?.value,
      tenureMonths: document.getElementById('emiAdvTenure')?.value
    });
    const docId = 'EV-EMI-2026-' + Math.floor(1000 + Math.random() * 8999);
    const nowStr = new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
    const yearsStr = (res.tenureMonths / 12).toFixed(res.tenureMonths % 12 === 0 ? 0 : 1);
    const tot = Math.max(1, res.principal + res.totalInterest);
    const pPct = ((res.principal / tot) * 100).toFixed(1);
    const iPct = ((res.totalInterest / tot) * 100).toFixed(1);

    // Year-wise reducing-balance amortization schedule
    const r = res.annualRate / 12 / 100;
    const rawEmi = r === 0 ? (res.principal / res.tenureMonths) : (res.principal * r * Math.pow(1 + r, res.tenureMonths)) / (Math.pow(1 + r, res.tenureMonths) - 1);
    let bal = res.principal;
    const schedRows = [];
    let sumPrin = 0, sumInt = 0, sumPaid = 0;
    for (let mStart = 1, yr = 1; mStart <= res.tenureMonths; mStart += 12, yr++) {
      const mEnd = Math.min(res.tenureMonths, mStart + 11);
      const openBal = bal;
      let yrPrin = 0, yrInt = 0, yrPaid = 0;
      for (let m = mStart; m <= mEnd; m++) {
        const interest = bal * r;
        const principal = Math.min(bal, rawEmi - interest);
        bal = Math.max(0, bal - principal);
        yrPrin += principal;
        yrInt += interest;
        yrPaid += principal + interest;
      }
      sumPrin += yrPrin; sumInt += yrInt; sumPaid += yrPaid;
      schedRows.push(`<tr><td>Year ${yr} (M${mStart}–${mEnd})</td><td class="r">${fmtINR(Math.round(openBal))}</td><td class="r">${fmtINR(Math.round(yrPrin))}</td><td class="r">${fmtINR(Math.round(yrInt))}</td><td class="r"><strong>${fmtINR(Math.round(yrPaid))}</strong></td><td class="r">${fmtINR(Math.round(bal))}</td></tr>`);
    }

    const html = `<!DOCTYPE html><html><head><meta charset="UTF-8"/><title>E-VAHAN-EMI-Summary-${docId}</title>
    <style>
      @page { size: A4; margin: 12mm; }
      * { box-sizing: border-box; font-family: 'Inter', Arial, sans-serif; }
      body { margin: 0; color: #0f172a; background: #fff; font-size: 11px; line-height: 1.4; }
      .wrap { max-width: 780px; margin: 0 auto; page-break-inside: avoid; }
      .hdr { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 3px solid #10B981; padding-bottom: 10px; margin-bottom: 12px; }
      .badge { background: #064E3B; color: #fff; padding: 4px 10px; border-radius: 5px; font-size: 10px; font-weight: 800; letter-spacing: .05em; display: inline-block; }
      .strip { background: #ECFDF5; border: 1px solid #A7F3D0; border-radius: 10px; padding: 10px 14px; display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; }
      h3 { font-size: 11.5px; color: #064E3B; margin: 10px 0 5px; text-transform: uppercase; letter-spacing: .03em; }
      table { width: 100%; border-collapse: collapse; margin-bottom: 10px; font-size: 10.5px; }
      th, td { border: 1px solid #cbd5e1; padding: 5px 8px; text-align: left; }
      th { background: #F8FAF8; color: #334155; font-weight: 700; }
      .r { text-align: right; }
      .hl-dark { background: #064E3B; color: #fff; font-weight: 800; }
      .hl-mint { background: #ECFDF5; color: #064E3B; font-weight: 700; }
      .foot { display: grid; grid-template-columns: 1fr 2fr 1fr; gap: 10px; border-top: 1px dashed #cbd5e1; padding-top: 8px; margin-top: 10px; font-size: 9.5px; color: #475569; align-items: center; }
    </style></head><body><div class="wrap">
      <div class="hdr">
        <div style="display:flex;align-items:center;gap:10px;">
          <svg width="34" height="34" viewBox="0 0 36 36" fill="none"><rect width="36" height="36" rx="8" fill="#064E3B"/><path d="M9 23h12l4-8h3M12 25a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Zm13 0a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z" stroke="#B7F34A" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
          <div><div style="font-size:17px;font-weight:800;color:#064E3B;">E-VAHAN</div><div style="font-size:10px;color:#475569;">Electric Vehicle Mobility Marketplace • EV Finance Planner</div></div>
        </div>
        <div style="text-align:right;">
          <span class="badge">EV LOAN EMI SUMMARY</span>
          <div style="font-weight:700;margin-top:4px;">Doc ID: ${docId}</div>
          <div style="font-size:9.5px;color:#64748b;">Generated: ${nowStr}</div>
        </div>
      </div>

      <div class="strip">
        <div><div style="font-size:9.5px;font-weight:700;color:#064E3B;">ESTIMATED MONTHLY EMI</div><div style="font-size:20px;font-weight:800;color:#10B981;">${fmtINR(res.emi)} <span style="font-size:11px;color:#064E3B;">/ month</span></div></div>
        <div style="text-align:right;"><div style="font-size:9.5px;font-weight:700;color:#064E3B;">LOAN SUMMARY</div><div style="font-weight:700;">Reducing Balance Method • ${res.tenureMonths} Monthly Installments (${yearsStr} Years)</div></div>
      </div>

      <h3>1. Loan &amp; Vehicle Details</h3>
      <table>
        <tr><th>Vehicle Price</th><td><strong>${fmtINR(res.vehiclePrice)}</strong></td><th>Down Payment (Margin Money)</th><td><strong>${fmtINR(res.downPayment)}</strong></td></tr>
        <tr><th>Loan Principal Amount</th><td><strong>${fmtINR(res.principal)}</strong></td><th>Annual Interest Rate</th><td><strong>${res.annualRate}% p.a.</strong></td></tr>
        <tr><th>Loan Tenure</th><td><strong>${res.tenureMonths} Months (${yearsStr} Years)</strong></td><th>Number of Installments</th><td><strong>${res.tenureMonths} EMIs</strong></td></tr>
        <tr><th>Estimated Monthly EMI</th><td><strong>${fmtINR(res.emi)}</strong></td><th>Interest Calculation Type</th><td><strong>Reducing Balance</strong></td></tr>
      </table>

      <h3>2. Cost &amp; Repayment Breakdown</h3>
      <table>
        <tr><td>Loan Principal Amount (${pPct}%)</td><td class="r"><strong>${fmtINR(res.principal)}</strong></td></tr>
        <tr><td>Total Interest Payable (${iPct}%)</td><td class="r"><strong>${fmtINR(res.totalInterest)}</strong></td></tr>
        <tr><td>Total Initial Payment (Down Payment)</td><td class="r"><strong>${fmtINR(res.downPayment)}</strong></td></tr>
        <tr class="hl-dark"><td>Total Loan Repayment (Principal + Interest)</td><td class="r">${fmtINR(res.totalRepayment)}</td></tr>
        <tr class="hl-mint"><td>Total Initial Outlay (Down Payment)</td><td class="r">${fmtINR(res.downPayment)}</td></tr>
      </table>

      <h3>3. Year-Wise Amortization &amp; Repayment Schedule</h3>
      <table>
        <thead><tr><th>Year</th><th class="r">Opening Balance</th><th class="r">Principal Repaid</th><th class="r">Interest Paid</th><th class="r">Total Paid (EMI)</th><th class="r">Closing Balance</th></tr></thead>
        <tbody>${schedRows.join('')}</tbody>
        <tfoot><tr class="hl-dark"><td>GRAND TOTAL</td><td class="r">-</td><td class="r">${fmtINR(Math.round(sumPrin))}</td><td class="r">${fmtINR(Math.round(sumInt))}</td><td class="r">${fmtINR(Math.round(sumPaid))}</td><td class="r">₹0</td></tr></tfoot>
      </table>

      <div class="foot">
        <div><strong>Verify Estimate</strong><br/>e-vahan.pages.dev</div>
        <div style="text-align:center;">Indicative computer-generated EMI estimate for planning purposes only. Final terms subject to lender approval.</div>
        <div style="text-align:right;"><strong>E-VAHAN EV Finance Desk</strong><br/>Authorized Mobility Financing</div>
      </div>
    </div><script>window.onload=function(){window.print();};</script></body></html>`;

    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([html], { type: 'text/html' }));
    a.download = `E-VAHAN-EMI-Summary-${docId}.html`;
    document.body.appendChild(a);
    a.click();
    a.remove();

    const win = window.open('', '_blank', 'width=900,height=700');
    if (win) { win.document.open(); win.document.write(html); win.document.close(); }
  }

  async function shareEmiDetails() {
    const text = getEmiSummaryText();
    if (navigator.share) {
      try { await navigator.share({ title: 'E-VAHAN EV Loan EMI', text }); return; } catch (_) {}
    }
    if (navigator.clipboard) {
      await navigator.clipboard.writeText(text).catch(() => {});
    }
    alert('EMI Details copied to clipboard!');
  }

  function shareEmiWhatsApp() {
    const text = getEmiSummaryText() + '\n\n*Indicative EMI only. Final APR & KFS issued by lender.*';
    window.open('https://wa.me/?text=' + encodeURIComponent(text), '_blank');
  }

  function applyForFinance() {
    const price = Number(document.getElementById('emiAdvPrice')?.value || 150000);
    const down = Number(document.getElementById('emiAdvDown')?.value || 30000);
    const tenure = Number(document.getElementById('emiAdvTenure')?.value || 36);
    if (global.EVahanFinance?.prefillFromEmi) {
      global.EVahanFinance.prefillFromEmi(price, down, Math.max(0, price - down), tenure);
    } else if (global.CustomerApp?.openQuotationPage) {
      global.CustomerApp.openQuotationPage();
    }
  }

  function scrollToEmiSection() {
    const el = document.getElementById('emi-calculator-section');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  document.addEventListener('DOMContentLoaded', updateEmiDashboard);

  global.EVahanEmiEngine = {
    calculateReducingBalanceEmi,
    updateEmiDashboard,
    setEmiPrice,
    setEmiTenure,
    resetEmiDashboard,
    downloadEmiDetails,
    shareEmiDetails,
    shareEmiWhatsApp,
    applyForFinance,
    scrollToEmiSection
  };
})(window);
