(function () {
  const $ = (s) => document.querySelector(s);
  const out = $('#pw-out');

  $('#pw-len').addEventListener('input', (e) => {
    $('#pw-len-val').textContent = e.target.value;
    gen();
  });

  function charset() {
    let cs = '';
    if ($('#pw-lower').checked) cs += 'abcdefghijkmnopqrstuvwxyz';
    if ($('#pw-upper').checked) cs += 'ABCDEFGHJKLMNPQRSTUVWXYZ';
    if ($('#pw-digit').checked) cs += '23456789';
    if ($('#pw-sym').checked) cs += '!@#$%^&*()-_=+[]{};:,.?';
    if (!$('#pw-noamb').checked) {
      if ($('#pw-lower').checked) cs += 'll';
      if ($('#pw-upper').checked) cs += 'IO';
      if ($('#pw-digit').checked) cs += '01';
    }
    return cs;
  }

  function gen() {
    const len = parseInt($('#pw-len').value, 10);
    const cs = charset();
    if (!cs) { out.textContent = 'اختار نوع حرف واحد على الأقل'; $('#pw-strength').textContent = ''; return; }
    const arr = new Uint32Array(len);
    crypto.getRandomValues(arr);
    let pw = '';
    for (let i = 0; i < len; i++) pw += cs[arr[i] % cs.length];
    out.textContent = pw;
    const entropy = Math.round(len * Math.log2(cs.length));
    const label = entropy >= 100 ? 'قوية جدًا' : entropy >= 70 ? 'قوية' : entropy >= 50 ? 'متوسطة' : 'ضعيفة';
    $('#pw-strength').textContent = `قوة تقريبية: ${label} (${entropy} بت إنتروبيا، من ${cs.length} حرف متاح)`;
  }

  $('#pw-run').addEventListener('click', gen);
  ['#pw-upper', '#pw-lower', '#pw-digit', '#pw-sym', '#pw-noamb'].forEach((s) => $(s).addEventListener('change', gen));
  $('#pw-copy').addEventListener('click', () => AK.copy(out.textContent));
  gen();
})();
