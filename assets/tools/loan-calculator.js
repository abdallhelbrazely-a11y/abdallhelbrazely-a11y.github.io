(function () {
  const $ = (s) => document.querySelector(s);
  const out = $('#ln-result');
  const fmt = (n) => Math.round(n).toLocaleString('en-US');

  function calc() {
    const P = parseFloat($('#ln-amount').value);
    const annual = parseFloat($('#ln-rate').value);
    const n = parseInt($('#ln-months').value, 10);
    if (!(P > 0) || !(n > 0) || !(annual >= 0)) { out.hidden = true; return; }
    const r = annual / 100 / 12;
    const monthly = r === 0 ? P / n : (P * r) / (1 - Math.pow(1 + r, -n));
    const total = monthly * n;
    const interest = total - P;
    out.hidden = false;
    out.innerHTML = `
      <div class="stat"><b>${fmt(monthly)}</b><span>القسط الشهري</span></div>
      <div class="stat"><b>${fmt(total)}</b><span>إجمالي المدفوع</span></div>
      <div class="stat"><b>${fmt(interest)}</b><span>إجمالي الفوايد</span></div>
      <div class="stat"><b>${((interest / P) * 100).toFixed(1)}%</b><span>نسبة الفوايد للمبلغ</span></div>`;
  }

  $('#ln-run').addEventListener('click', calc);
  ['#ln-amount', '#ln-rate', '#ln-months'].forEach((s) => $(s).addEventListener('input', calc));
  calc();
})();
