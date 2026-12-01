(function () {
  const $ = (s) => document.querySelector(s);
  const out = $('#ag-result');

  function hijri(d) {
    try {
      return new Intl.DateTimeFormat('ar-EG-u-ca-islamic-umalqura', { day: 'numeric', month: 'long', year: 'numeric' }).format(d);
    } catch (e) {
      return '—';
    }
  }

  function calc() {
    const val = $('#ag-date').value;
    if (!val) { out.innerHTML = '<p class="err">اختار تاريخ الميلاد.</p>'; return; }
    const birth = new Date(val + 'T00:00:00');
    const now = new Date();
    if (birth > now) { out.innerHTML = '<p class="err">التاريخ في المستقبل — اكتب تاريخ ميلاد صحيح.</p>'; return; }

    let years = now.getFullYear() - birth.getFullYear();
    let months = now.getMonth() - birth.getMonth();
    let days = now.getDate() - birth.getDate();
    if (days < 0) {
      months--;
      const prevMonth = new Date(now.getFullYear(), now.getMonth(), 0).getDate();
      days += prevMonth;
    }
    if (months < 0) { years--; months += 12; }

    const MS = 86400000;
    const totalDays = Math.floor((now - birth) / MS);
    const totalWeeks = Math.floor(totalDays / 7);
    const totalMonths = years * 12 + months;

    let next = new Date(now.getFullYear(), birth.getMonth(), birth.getDate());
    if (next < new Date(now.getFullYear(), now.getMonth(), now.getDate())) next = new Date(now.getFullYear() + 1, birth.getMonth(), birth.getDate());
    const daysToNext = Math.round((next - new Date(now.getFullYear(), now.getMonth(), now.getDate())) / MS);
    const weekday = new Intl.DateTimeFormat('ar-EG', { weekday: 'long' }).format(birth);

    out.innerHTML = `<div class="stats">
      <div class="stat"><b>${years}</b><span>سنة</span></div>
      <div class="stat"><b>${months}</b><span>شهر</span></div>
      <div class="stat"><b>${days}</b><span>يوم</span></div>
      <div class="stat"><b>${totalDays.toLocaleString('en-US')}</b><span>إجمالي الأيام</span></div>
      <div class="stat"><b>${totalWeeks.toLocaleString('en-US')}</b><span>أسبوع</span></div>
      <div class="stat"><b>${totalMonths.toLocaleString('en-US')}</b><span>شهر كامل</span></div>
      <div class="stat"><b>${daysToNext}</b><span>يوم على عيد الميلاد</span></div>
      <div class="stat"><b>${years + (daysToNext === 0 ? 0 : 1)}</b><span>هتبقى</span></div>
    </div>
    <p class="hint" style="margin-top:.8rem">اتولدت يوم <b>${weekday}</b> — التاريخ الهجري: <b>${hijri(birth)}</b> — النهارده بالهجري: <b>${hijri(now)}</b>.</p>`;
    out.hidden = false;
  }

  $('#ag-run').addEventListener('click', calc);
  $('#ag-date').addEventListener('change', calc);
})();
