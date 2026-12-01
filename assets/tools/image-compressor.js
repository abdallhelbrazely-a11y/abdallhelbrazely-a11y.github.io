(function () {
  const $ = (s) => document.querySelector(s);
  const filesEl = $('#ic-files');
  const result = $('#ic-result');
  const totalBox = $('#ic-total');
  let outFiles = [];

  $('#ic-q').addEventListener('input', (e) => ($('#ic-q-val').textContent = e.target.value + '%'));

  async function compressOne(file) {
    const url = URL.createObjectURL(file);
    const img = await AK.loadImage(url);
    URL.revokeObjectURL(url);
    const maxW = parseInt($('#ic-maxw').value || '0', 10);
    let w = img.naturalWidth, h = img.naturalHeight;
    if (maxW > 0 && w > maxW) { h = Math.round((h * maxW) / w); w = maxW; }
    const canvas = document.createElement('canvas');
    canvas.width = w; canvas.height = h;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingQuality = 'high';
    const type = $('#ic-format').value;
    if (type === 'image/jpeg') { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, h); }
    ctx.drawImage(img, 0, 0, w, h);
    const q = parseInt($('#ic-q').value, 10) / 100;
    const blob = await AK.canvasToBlob(canvas, type, type === 'image/png' ? undefined : q);
    return { blob, w, h, name: file.name };
  }

  $('#ic-run').addEventListener('click', async () => {
    const files = Array.from(filesEl.files || []);
    if (!files.length) { AK.toast('اختار صور الأول'); return; }
    $('#ic-run').disabled = true;
    result.innerHTML = '<p class="hint">بضغط الصور…</p>';
    outFiles = [];
    let before = 0, after = 0;
    const items = [];
    try {
      for (const f of files) {
        const { blob, w, h, name } = await compressOne(f);
        before += f.size; after += blob.size;
        const ext = blob.type === 'image/png' ? 'png' : blob.type === 'image/webp' ? 'webp' : 'jpg';
        const outName = `${AK.baseName(name)}-min.${ext}`;
        outFiles.push({ url: URL.createObjectURL(blob), name: outName });
        const pct = Math.round((1 - blob.size / f.size) * 100);
        items.push({
          name: outName,
          meta: `${AK.fmtBytes(f.size)} → ${AK.fmtBytes(blob.size)} (${pct > 0 ? '-' + pct + '%' : '+' + Math.abs(pct) + '%'}) · ${w}×${h}`,
          url: URL.createObjectURL(blob),
          downloadName: outName,
        });
      }
      AK.fileList(result, items);
      const saved = Math.max(0, before - after);
      totalBox.hidden = false;
      totalBox.innerHTML = `<div class="stat"><b>${AK.fmtBytes(before)}</b><span>قبل</span></div><div class="stat"><b>${AK.fmtBytes(after)}</b><span>بعد</span></div><div class="stat"><b>${Math.round((saved / before) * 100)}%</b><span>توفير</span></div>`;
      $('#ic-all').hidden = outFiles.length < 2;
    } catch (e) {
      result.innerHTML = `<p class="err">حصل خطأ: ${e.message}</p>`;
    }
    $('#ic-run').disabled = false;
  });

  $('#ic-all').addEventListener('click', async () => {
    for (const f of outFiles) {
      AK.download(f.url, f.name);
      await new Promise((r) => setTimeout(r, 350));
    }
    AK.toast('بدأ تحميل الملفات');
  });
})();
