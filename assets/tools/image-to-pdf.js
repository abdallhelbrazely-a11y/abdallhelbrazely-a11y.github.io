(function () {
  const $ = (s) => document.querySelector(s);
  const filesEl = $('#ip-files');
  const result = $('#ip-result');

  const SIZES = { a4: [595.28, 841.89], letter: [612, 792] };
  const MM = 2.83465;

  async function imgToJpegBytes(file) {
    const url = URL.createObjectURL(file);
    const img = await AK.loadImage(url);
    URL.revokeObjectURL(url);
    const canvas = document.createElement('canvas');
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0);
    const blob = await AK.canvasToBlob(canvas, 'image/jpeg', 0.9);
    return { bytes: new Uint8Array(await blob.arrayBuffer()), w: img.naturalWidth, h: img.naturalHeight };
  }

  $('#ip-run').addEventListener('click', async () => {
    const files = Array.from(filesEl.files || []);
    if (!files.length) { AK.toast('اختار صور الأول'); return; }
    if (!window.PDFLib) { result.innerHTML = '<p class="err">مكتبة PDF مش محمّلة. أعد تحميل الصفحة.</p>'; return; }
    const btn = $('#ip-run');
    btn.disabled = true;
    result.innerHTML = '<p class="hint">بيعمل الملف…</p>';
    try {
      const { PDFDocument } = window.PDFLib;
      const doc = await PDFDocument.create();
      const sizeKey = $('#ip-size').value;
      const margin = Math.max(0, parseFloat($('#ip-margin').value || '0')) * MM;

      for (const f of files) {
        const { bytes, w, h } = await imgToJpegBytes(f);
        const img = await doc.embedJpg(bytes);
        let pw, ph;
        if (sizeKey === 'fit') {
          pw = w * 0.75; ph = h * 0.75;
          const page = doc.addPage([pw, ph]);
          page.drawImage(img, { x: 0, y: 0, width: pw, height: ph });
        } else {
          [pw, ph] = SIZES[sizeKey];
          const page = doc.addPage([pw, ph]);
          const cw = pw - margin * 2, ch = ph - margin * 2;
          const scale = Math.min(cw / w, ch / h);
          const dw = w * scale, dh = h * scale;
          page.drawImage(img, { x: (pw - dw) / 2, y: (ph - dh) / 2, width: dw, height: dh });
        }
      }
      doc.setTitle('صور إلى PDF — أدواتك');
      doc.setProducer('Adawatak');
      const out = await doc.save();
      const blob = new Blob([out], { type: 'application/pdf' });
      const name = `images-${new Date().toISOString().slice(0, 10)}.pdf`;
      AK.fileList(result, [{ name, meta: `${files.length} صفحة · ${AK.fmtBytes(blob.size)}`, url: URL.createObjectURL(blob), downloadName: name }]);
      AK.toast('الملف جاهز ✓');
    } catch (e) {
      result.innerHTML = `<p class="err">حصل خطأ: ${e.message}</p>`;
    }
    btn.disabled = false;
  });
})();
