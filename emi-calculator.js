/* E-VAHAN Reusable Reducing-Balance EMI Engine & Dashboard */
(function (global) {
  function calculateReducingBalanceEmi({ vehiclePrice = 150000, downPayment = 30000, annualRate = 9.5, tenureMonths = 36 }) {
    const price = Math.max(0, Number(vehiclePrice) || 0);
    const down = Math.min(price, Math.max(0, Number(downPayment) || 0));
    const principal = Math.max(0, price - down);
    const months = Math.max(1, Math.round(Number(tenureMonths) || 12));
    const rate = Math.max(0, Number(annualRate) || 0);
    const monthlyRate = rate / 12 / 100;

    let emi = 0;
    if (principal > 0) {
      if (monthlyRate === 0) {
        emi = principal / months;
      } else {
        const factor = Math.pow(1 + monthlyRate, months);
        emi = (principal * monthlyRate * factor) / (factor - 1);
      }
    }

    const totalRepayment = emi * months;
    const totalInterest = Math.max(0, totalRepayment - principal);
    const totalInitialPayment = down;

    return {
      vehiclePrice: price,
      downPayment: down,
      principal,
      annualRate: rate,
      tenureMonths: months,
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

    const res = calculateReducingBalanceEmi({
      vehiclePrice: price,
      downPayment: down,
      annualRate: Number(rateEl.value) || 0,
      tenureMonths: Number(tenureEl.value) || 36
    });

    document.getElementById('emiAdvLoanAmt').textContent = fmtINR(res.principal);
    document.getElementById('emiAdvMonthly').textContent = fmtINR(res.emi);
    document.getElementById('emiAdvOutPrincipal').textContent = fmtINR(res.principal);
    document.getElementById('emiAdvOutInterest').textContent = fmtINR(res.totalInterest);
    document.getElementById('emiAdvOutTotal').textContent = fmtINR(res.totalRepayment);
    document.getElementById('emiAdvOutDown').textContent = fmtINR(res.downPayment);
    document.getElementById('emiAdvOutTenure').textContent = `${res.tenureMonths} Months`;
    const initEl = document.getElementById('emiAdvOutInitial'); if (initEl) initEl.textContent = fmtINR(res.totalInitialPayment);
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
    document.getElementById('emiAdvPrice').value = 150000;
    document.getElementById('emiAdvDown').value = 30000;
    document.getElementById('emiAdvRate').value = 9.5;
    document.getElementById('emiAdvRateRange').value = 9.5;
    document.getElementById('emiAdvTenure').value = 36;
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
    const text = getEmiSummaryText();
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type: 'text/plain' }));
    a.download = 'evahan-emi-details.txt';
    a.click();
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
    applyForFinance,
    scrollToEmiSection
  };
})(window);
