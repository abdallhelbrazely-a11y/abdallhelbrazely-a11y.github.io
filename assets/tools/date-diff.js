(function () {
  const $ = (s) => document.querySelector(s);
  const out = $('#dd-result');
  const MS = 86400000;
  const fmt = (n) => n.toLocaleString('en-US');

  function today() {
    const d = new Date();
    return d.toISOString().slice(0, 10);
  }
  $('#dd-from').value = today();
  const next = new Date(Date.now() + 30 * MS);
  $('#dd-to').value = next.toISOString().slice(0, 10);

  function businessDays(a, b) {
    let count = 0;
    const d = new Date(a);
    while (d < b) {
      const wd = d.getDay();
      if (wd !== 5 && wd !== 6) count++;
      d.setDate(d.getDate() + 1);
    }
    return count;
  }

  function calc() {
    const f = $('#dd-from').value, t = $('#dd-to').value;
    if (!f || !t) { out.hidden = true; return; }
    const a = new Date(f + 'T00:00:00'), b = new Date(t + 'T00:00:00');
    const sign = b >= a ? 1 : -1;
    const [start, end] = sign === 1 ? [a, b] : [b, a];
    const days = Math.round((end - start) / MS);

    let years = end.getFullYear() - start.getFullYear();
    let months = end.getMonth() - start.getMonth();
    let dd = end.getDate() - start.getDate();
    if (dd < 0) { months--; dd += new Date(end.getFullYear(), end.getMonth(), 0).getDate(); }
    if (months < 0) { years--; months += 12; }

    out.hidden = false;
    out.innerHTML = `
      <div class="stat"><b>${fmt(days)}</b><span>يوم</span></div>
      <div class="stat"><b>${fmt(Math.floor(days / 7))} + ${days % 7}</b><span>أسبوع + يوم</span></div>
      <div class="stat"><b>${years}س ${months}ش ${dd}ي</b><span>سنوات وشهور وأيام</span></div>
      <div class="stat"><b>${fmt(Math.floor(days / 30.44))}</b><span>شهر تقريبي</span></div>
      <div class="stat"><b>${fmt(businessDays(start, end))}</b><span>يوم عمل</span></div>
      <div class="stat"><b>${fmt(days * 24)}</b><span>ساعة</span></div>`;
  }

  $('#dd-run').addEventListener('click', calc);
  $('#dd-from').addEventListener('change', calc);
  $('#dd-to').addEventListener('change', calc);
  calc();
})();
