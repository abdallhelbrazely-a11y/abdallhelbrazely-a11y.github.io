(function () {
  const $ = (s) => document.querySelector(s);
  const canvas = $('#qr-canvas');
  const msg = $('#qr-msg');

  function draw() {
    msg.hidden = true;
    const text = $('#qr-text').value.trim();
    if (!text) { msg.hidden = false; msg.textContent = 'اكتب نص أو رابط الأول.'; return; }
    if (!window.qrcode) { msg.hidden = false; msg.textContent = 'مكتبة QR مش محمّلة. أعد تحميل الصفحة.'; return; }
    const size = Math.min(2000, Math.max(128, parseInt($('#qr-size').value, 10) || 512));
    const ec = $('#qr-ec').value;
    const margin = Math.min(10, Math.max(0, parseInt($('#qr-margin').value, 10) || 0));
    try {
      const qr = window.qrcode(0, ec);
      qr.addData(text);
      qr.make();
      const count = qr.getModuleCount();
      const cell = Math.floor(size / (count + margin * 2));
      const px = cell * (count + margin * 2);
      canvas.width = px;
      canvas.height = px;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, px, px);
      ctx.fillStyle = '#000';
      for (let r = 0; r < count; r++) {
        for (let c = 0; c < count; c++) {
          if (qr.isDark(r, c)) ctx.fillRect((c + margin) * cell, (r + margin) * cell, cell, cell);
        }
      }
      canvas.style.maxWidth = '320px';
      AK.toast('الرمز جاهز ✓');
    } catch (e) {
      msg.hidden = false;
      msg.textContent = 'النص طويل أوي للرمز. جرّب نص أقصر أو مستوى تصحيح أقل.';
    }
  }

  $('#qr-run').addEventListener('click', draw);
  $('#qr-text').addEventListener('input', () => { clearTimeout(window._qrd); window._qrd = setTimeout(draw, 350); });
  $('#qr-size').addEventListener('change', draw);
  $('#qr-ec').addEventListener('change', draw);
  $('#qr-margin').addEventListener('change', draw);

  $('#qr-dl').addEventListener('click', () => {
    canvas.toBlob((blob) => {
      if (!blob) { AK.toast('اعمل الرمز الأول'); return; }
      AK.download(blob, 'qrcode.png');
    }, 'image/png');
  });

  draw();
})();
