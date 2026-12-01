(function () {
  const $ = (s) => document.querySelector(s);
  const input = $('#tc-input');
  const output = $('#tc-out');

  const AR_DIGITS = '٠١٢٣٤٥٦٧٨٩';
  const EN_DIGITS = '0123456789';

  function clean(text, opts) {
    let t = text;
    if (opts.html) t = t.replace(/<[^>]*>/g, '');
    if (opts.urls) t = t.replace(/https?:\/\/\S+|www\.\S+/gi, '');
    if (opts.tashkeel) t = t.replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED]/g, '');
    if (opts.tatweel) t = t.replace(/\u0640+/g, '');
    if (opts.ar2en) t = t.replace(/[٠-٩]/g, (d) => EN_DIGITS[AR_DIGITS.indexOf(d)]);
    if (opts.en2ar) t = t.replace(/[0-9]/g, (d) => AR_DIGITS[EN_DIGITS.indexOf(d)]);
    if (opts.quotes) t = t.replace(/[“”„‟]/g, '"').replace(/[‘’‚‛]/g, "'");
    if (opts.spaces) t = t.replace(/[ \t\u00a0]+/g, ' ');
    if (opts.punct) t = t.replace(/\s+([،,.!?؟:;؛])/g, '$1');
    let lines = t.split(/\r\n|\r|\n/);
    if (opts.trim) lines = lines.map((l) => l.trim());
    if (opts.empty) lines = lines.filter((l) => l.trim() !== '');
    return lines.join('\n');
  }

  $('#tc-run').addEventListener('click', () => {
    const opts = {};
    document.querySelectorAll('#tc-opts input:checked').forEach((c) => (opts[c.value] = true));
    if (!Object.keys(opts).length) { AK.toast('اختار عملية واحدة على الأقل'); return; }
    const before = input.value.length;
    output.value = clean(input.value, opts);
    const after = output.value.length;
    AK.toast(`تم — وفّرت ${Math.max(0, before - after)} حرف`);
  });

  $('#tc-copy').addEventListener('click', () => AK.copy(output.value));
  $('#tc-dl').addEventListener('click', () => {
    if (!output.value) { AK.toast('مفيش ناتج بعد'); return; }
    AK.download(new Blob([output.value], { type: 'text/plain;charset=utf-8' }), 'cleaned-text.txt');
  });
})();
