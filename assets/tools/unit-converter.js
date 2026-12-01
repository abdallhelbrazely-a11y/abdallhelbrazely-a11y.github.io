(function () {
  const $ = (s) => document.querySelector(s);
  const UNITS = {
    length: { name: 'الطول', base: 'متر', units: { 'ملليمتر': 0.001, 'سنتيمتر': 0.01, 'متر': 1, 'كيلومتر': 1000, 'بوصة': 0.0254, 'قدم': 0.3048, 'ياردة': 0.9144, 'ميل': 1609.344 } },
    weight: { name: 'الوزن', base: 'كيلوجرام', units: { 'ملليجرام': 1e-6, 'جرام': 0.001, 'كيلوجرام': 1, 'طن': 1000, 'أونصة': 0.0283495, 'باوند': 0.453592 } },
    area: { name: 'المساحة', base: 'متر مربع', units: { 'سنتيمتر مربع': 0.0001, 'متر مربع': 1, 'كيلومتر مربع': 1e6, 'هكتار': 10000, 'فدان': 4200.83, 'قدم مربع': 0.092903, 'قيراط': 175 } },
    volume: { name: 'الحجم', base: 'لتر', units: { 'ملليلتر': 0.001, 'لتر': 1, 'متر مكعب': 1000, 'جالون أمريكي': 3.78541, 'كوب': 0.24 } },
    temp: { name: 'درجة الحرارة', special: true, units: { 'مئوية': 1, 'فهرنهايت': 1, 'كلفن': 1 } },
    data: { name: 'حجم البيانات', base: 'ميجابايت', units: { 'بايت': 1 / 1048576, 'كيلوبايت': 1 / 1024, 'ميجابايت': 1, 'جيجابايت': 1024, 'تيرابايت': 1048576 } },
    time: { name: 'الوقت', base: 'ثانية', units: { 'ثانية': 1, 'دقيقة': 60, 'ساعة': 3600, 'يوم': 86400, 'أسبوع': 604800, 'شهر (30 يوم)': 2592000, 'سنة': 31536000 } },
  };

  const catEl = $('#uc-cat'), fromEl = $('#uc-from'), toEl = $('#uc-to'), valEl = $('#uc-value'), out = $('#uc-result');

  function fillSelects() {
    const cat = UNITS[catEl.value];
    const names = Object.keys(cat.units);
    [fromEl, toEl].forEach((sel) => {
      sel.innerHTML = names.map((n) => `<option value="${n}">${n}</option>`).join('');
    });
    fromEl.selectedIndex = 0;
    toEl.selectedIndex = Math.min(1, names.length - 1);
    convert();
  }

  function convert() {
    const cat = UNITS[catEl.value];
    const v = parseFloat(valEl.value);
    if (!Number.isFinite(v)) { out.innerHTML = ''; return; }
    let res;
    if (cat.special) {
      const from = fromEl.value, to = toEl.value;
      let c = from === 'مئوية' ? v : from === 'فهرنهايت' ? ((v - 32) * 5) / 9 : v - 273.15;
      res = to === 'مئوية' ? c : to === 'فهرنهايت' ? (c * 9) / 5 + 32 : c + 273.15;
    } else {
      res = (v * cat.units[fromEl.value]) / cat.units[toEl.value];
    }
    const pretty = Math.abs(res) >= 1e9 || (Math.abs(res) < 0.0001 && res !== 0) ? res.toExponential(4) : parseFloat(res.toFixed(6)).toLocaleString('en-US');
    out.innerHTML = `<div class="stat" style="grid-column:1/-1"><b>${pretty}</b><span>${valEl.value || 0} ${fromEl.value} = ${pretty} ${toEl.value}</span></div>`;
  }

  catEl.addEventListener('change', fillSelects);
  [fromEl, toEl, valEl].forEach((el) => el.addEventListener('input', convert));
  fillSelects();
})();
