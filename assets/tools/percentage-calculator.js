(function () {
  const $ = (s) => document.querySelector(s);
  const num = (el) => (el.value === '' ? NaN : parseFloat(el.value));
  const fmt = (n) => (Number.isFinite(n) ? (Math.round(n * 100) / 100).toLocaleString('en-US') : '—');

  function run() {
    const a1 = num($('#pc-a1')), b1 = num($('#pc-b1'));
    $('#pc-r1').textContent = Number.isFinite(a1) && Number.isFinite(b1) ? `${fmt(a1)}% من ${fmt(b1)} = ${fmt((a1 / 100) * b1)}` : '—';

    const a2 = num($('#pc-a2')), b2 = num($('#pc-b2'));
    $('#pc-r2').textContent = Number.isFinite(a2) && Number.isFinite(b2) && b2 !== 0 ? `${fmt(a2)} = ${fmt((a2 / b2) * 100)}% من ${fmt(b2)}` : '—';

    const a3 = num($('#pc-a3')), b3 = num($('#pc-b3'));
    if (Number.isFinite(a3) && Number.isFinite(b3) && a3 !== 0) {
      const ch = ((b3 - a3) / a3) * 100;
      const word = ch > 0 ? 'زيادة' : ch < 0 ? 'خفض' : 'مفيش تغيير';
      $('#pc-r3').textContent = `${word} ${fmt(Math.abs(ch))}% (${fmt(a3)} → ${fmt(b3)})`;
    } else {
      $('#pc-r3').textContent = '—';
    }
  }

  ['#pc-a1', '#pc-b1', '#pc-a2', '#pc-b2', '#pc-a3', '#pc-b3'].forEach((s) =>
    $(s).addEventListener('input', run)
  );
  run();
})();
