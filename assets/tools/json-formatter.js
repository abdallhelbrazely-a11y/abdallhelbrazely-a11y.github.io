(function () {
  const $ = (s) => document.querySelector(s);
  const input = $('#js-in');
  const output = $('#js-out');
  const msg = $('#js-msg');

  function indentValue() {
    const v = $('#js-indent').value;
    return v === 'tab' ? '\t' : parseInt(v, 10);
  }

  function errorPosition(text, err) {
    const m = String(err.message).match(/position (\d+)/);
    if (!m) return '';
    const pos = parseInt(m[1], 10);
    const before = text.slice(0, pos);
    const line = before.split('\n').length;
    const col = pos - before.lastIndexOf('\n');
    return ` (سطر ${line}، عمود ${col})`;
  }

  function sortKeys(obj) {
    if (Array.isArray(obj)) return obj.map(sortKeys);
    if (obj && typeof obj === 'object') {
      return Object.keys(obj).sort().reduce((acc, k) => { acc[k] = sortKeys(obj[k]); return acc; }, {});
    }
    return obj;
  }

  function act(mode) {
    const text = input.value.trim();
    if (!text) { msg.textContent = 'الصق JSON الأول.'; msg.className = 'hint'; return; }
    let parsed;
    try {
      parsed = JSON.parse(text);
    } catch (e) {
      msg.textContent = 'خطأ في JSON' + errorPosition(text, e) + ': ' + e.message;
      msg.className = 'err';
      output.value = '';
      return;
    }
    msg.textContent = '✓ JSON صحيح';
    msg.className = 'ok';
    if (mode === 'validate') { output.value = ''; return; }
    if (mode === 'minify') { output.value = JSON.stringify(parsed); return; }
    if (mode === 'sort') { output.value = JSON.stringify(sortKeys(parsed), null, indentValue()); return; }
    output.value = JSON.stringify(parsed, null, indentValue());
  }

  document.querySelectorAll('[data-mode]').forEach((b) => b.addEventListener('click', () => act(b.dataset.mode)));
  $('#js-copy').addEventListener('click', () => AK.copy(output.value));
  $('#js-clear').addEventListener('click', () => { input.value = ''; output.value = ''; msg.textContent = ''; input.focus(); });
  $('#js-dl').addEventListener('click', () => {
    if (!output.value) { AK.toast('مفيش ناتج'); return; }
    AK.download(new Blob([output.value], { type: 'application/json' }), 'data.json');
  });
})();
