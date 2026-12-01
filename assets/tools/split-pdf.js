(function () {
  const $ = (s) => document.querySelector(s);
  const fileEl = $('#sp-file');
  const result = $('#sp-result');
  let srcDoc = null;

  function parseRange(str, max) {
    const out = [];
    (str || '').split(',').forEach((part) => {
      part = part.trim();
      if (!part) return;
      const m = part.match(/^(\d+)\s*-\s*(\d+)$/);
      if (m) {
        let a = parseInt(m[1], 10), b = parseInt(m[2], 10);
        if (a > b) [a, b] = [b, a];
        for (let i = a; i <= b; i++) if (i >= 1 && i <= max) out.push(i - 1);
      } else if (/^\d+$/.test(part)) {
        const n = parseInt(part, 10);
        if (n >= 1 && n <= max) out.push(n - 1);
      }
    });
    return [...new Set(out)];
  }

  fileEl.addEventListener('change', async () => {
    result.innerHTML = '';
    const f = fileEl.files[0];
    if (!f) return;
    if (!window.PDFLib) { $('#sp-info').textContent = 'مكتبة PDF مش محمّلة. أعد تحميل الصفحة.'; return; }
    try {
      const bytes = new Uint8Array(await AK.readFile(f));
      srcDoc = await window.PDFLib.PDFDocument.load(bytes);
      const n = srcDoc.getPageCount();
      $('#sp-info').textContent = `الملف: ${f.name} — عدد الصفحات: ${n} — الحجم: ${AK.fmtBytes(f.size)}`;
      $('#sp-range').value = n > 1 ? `1-${n}` : '1';
    } catch (e) {
      $('#sp-info').textContent = 'مش قادر أقرا الملف. لو محمي بكلمة سر، شيل الحماية الأول.';
    }
  });

  async function build(indices, name, metaLabel) {
    const { PDFDocument } = window.PDFLib;
    const out = await PDFDocument.create();
    const pages = await out.copyPages(srcDoc, indices);
    pages.forEach((p) => out.addPage(p));
    const data = await out.save();
    const blob = new Blob([data], { type: 'application/pdf' });
    return { name, meta: `${metaLabel} · ${AK.fmtBytes(blob.size)}`, url: URL.createObjectURL(blob), downloadName: name };
  }

  $('#sp-run').addEventListener('click', async () => {
    if (!srcDoc) { AK.toast('اختار ملف PDF الأول'); return; }
    const max = srcDoc.getPageCount();
    const idx = parseRange($('#sp-range').value, max);
    if (!idx.length) { result.innerHTML = '<p class="err">مفيش صفحات صالحة في النطاق ده.</p>'; return; }
    try {
      const item = await build(idx, 'pages-extracted.pdf', `${idx.length} صفحة`);
      AK.fileList(result, [item]);
      AK.toast('جاهز ✓');
    } catch (e) {
      result.innerHTML = `<p class="err">حصل خطأ: ${e.message}</p>`;
    }
  });

  $('#sp-all').addEventListener('click', async () => {
    if (!srcDoc) { AK.toast('اختار ملف PDF الأول'); return; }
    const max = srcDoc.getPageCount();
    if (max > 30) { AK.toast('الملف كبير — الحد الأقصى 30 صفحة للتقسيم الكامل'); return; }
    result.innerHTML = '<p class="hint">بيقسّم…</p>';
    const items = [];
    for (let i = 0; i < max; i++) {
      items.push(await build([i], `page-${i + 1}.pdf`, `صفحة ${i + 1}`));
    }
    AK.fileList(result, items);
    AK.toast('جاهز ✓');
  });
})();
