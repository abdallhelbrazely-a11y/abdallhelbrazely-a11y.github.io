(function () {
  const $ = (s) => document.querySelector(s);
  const input = $('#lt-input');
  const output = $('#lt-out');

  function run() {
    const opts = {};
    document.querySelectorAll('#lt-opts input:checked').forEach((c) => (opts[c.value] = true));
    let lines = input.value.split(/\r\n|\r|\n/);
    const inCount = lines.length;
    if (opts.trim) lines = lines.map((l) => l.trim());
    if (opts.empty) lines = lines.filter((l) => l !== '');

    let removed = 0;
    if (opts.dedupe) {
      const seen = new Set();
      lines = lines.filter((l) => {
        const k = opts.ci ? l.toLowerCase() : l;
        if (seen.has(k)) { removed++; return false; }
        seen.add(k);
        return true;
      });
    }
    if (opts.sortAsc) lines.sort((a, b) => a.localeCompare(b, 'ar'));
    if (opts.sortDesc) lines.sort((a, b) => b.localeCompare(a, 'ar'));
    if (opts.shuffle) {
      for (let i = lines.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [lines[i], lines[j]] = [lines[j], lines[i]];
      }
    }
    if (opts.reverse) lines.reverse();
    const removedTotal = Math.max(removed, inCount - lines.length);
    if (opts.number) lines = lines.map((l, i) => `${i + 1}. ${l}`);

    output.value = lines.join('\n');
    $('#lt-in').textContent = inCount;
    $('#lt-out-n').textContent = lines.length;
    $('#lt-removed').textContent = removedTotal;
  }

  $('#lt-run').addEventListener('click', run);
  $('#lt-copy').addEventListener('click', () => AK.copy(output.value));
  $('#lt-dl').addEventListener('click', () => {
    if (!output.value) { AK.toast('مفيش ناتج بعد'); return; }
    AK.download(new Blob([output.value], { type: 'text/plain;charset=utf-8' }), 'lines.txt');
  });
  run();
})();
