(function () {
  const $ = (s) => document.querySelector(s);
  const filesEl = $('#cv-files');
  const result = $('#cv-result');
  let outs = [];

  $('#cv-q').addEventListener('input', (e) => ($('#cv-q-val').textContent = e.target.value + '%'));

  $('#cv-run').addEventListener('click', async () => {
    const files = Array.from(filesEl.files || []);
    if (!files.length) { AK.toast('اختار صور الأول'); return; }
    const type = $('#cv-format').value;
    const q = parseInt($('#cv-q').value, 10) / 100;
    const ext = type === 'image/png' ? 'png' : type === 'image/webp' ? 'webp' : 'jpg';
    outs = [];
    const items = [];
    result.innerHTML = '<p class="hint">بيتحوّل…</p>';
    try {
      for (const f of files) {
        const url = URL.createObjectURL(f);
        const img = await AK.loadImage(url);
        URL.revokeObjectURL(url);
        const canvas = document.createElement('canvas');
        canvas.width = img.naturalWidth; canvas.height = img.naturalHeight;
        const ctx = canvas.getContext('2d');
        if (type === 'image/jpeg') { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, canvas.width, canvas.height); }
        ctx.drawImage(img, 0, 0);
        const blob = await AK.canvasToBlob(canvas, type, type === 'image/png' ? undefined : q);
        const outName = `${AK.baseName(f.name)}.${ext}`;
        const objUrl = URL.createObjectURL(blob);
        outs.push({ url: objUrl, name: outName });
        items.push({ name: outName, meta: `${AK.fmtBytes(f.size)} → ${AK.fmtBytes(blob.size)}`, url: objUrl, downloadName: outName });
      }
      AK.fileList(result, items);
      $('#cv-all').hidden = outs.length < 2;
    } catch (e) {
      result.innerHTML = `<p class="err">حصل خطأ: ${e.message}</p>`;
    }
  });

  $('#cv-all').addEventListener('click', async () => {
    for (const f of outs) { AK.download(f.url, f.name); await new Promise((r) => setTimeout(r, 350)); }
    AK.toast('بدأ تحميل الملفات');
  });
})();
