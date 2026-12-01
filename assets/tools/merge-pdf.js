(function () {
  const $ = (s) => document.querySelector(s);
  const filesEl = $('#mg-files');
  const result = $('#mg-result');

  $('#mg-run').addEventListener('click', async () => {
    const files = Array.from(filesEl.files || []);
    if (files.length < 2) { AK.toast('اختار ملفين على الأقل'); return; }
    if (!window.PDFLib) { result.innerHTML = '<p class="err">مكتبة PDF مش محمّلة. أعد تحميل الصفحة.</p>'; return; }
    const btn = $('#mg-run');
    btn.disabled = true;
    result.innerHTML = '<p class="hint">بيدمج…</p>';
    try {
      const { PDFDocument } = window.PDFLib;
      const out = await PDFDocument.create();
      let pages = 0;
      for (const f of files) {
        const bytes = new Uint8Array(await AK.readFile(f));
        const src = await PDFDocument.load(bytes, { ignoreEncryption: false });
        const copied = await out.copyPages(src, src.getPageIndices());
        copied.forEach((p) => out.addPage(p));
        pages += copied.length;
      }
      out.setProducer('Adawatak');
      const data = await out.save();
      const blob = new Blob([data], { type: 'application/pdf' });
      const name = 'merged.pdf';
      AK.fileList(result, [{ name, meta: `${files.length} ملف · ${pages} صفحة · ${AK.fmtBytes(blob.size)}`, url: URL.createObjectURL(blob), downloadName: name }]);
      AK.toast('تم الدمج ✓');
    } catch (e) {
      result.innerHTML = `<p class="err">مش قادر أدمج الملفات: ${e.message}</p>`;
    }
    btn.disabled = false;
  });
})();
