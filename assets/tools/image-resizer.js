(function () {
  const $ = (s) => document.querySelector(s);
  const fileEl = $('#ir-file');
  const result = $('#ir-result');
  const canvas = $('#ir-preview');
  let img = null;

  $('#ir-q').addEventListener('input', (e) => ($('#ir-q-val').textContent = e.target.value + '%'));

  fileEl.addEventListener('change', async () => {
    const f = fileEl.files[0];
    result.innerHTML = '';
    if (!f) return;
    const url = URL.createObjectURL(f);
    img = await AK.loadImage(url);
    URL.revokeObjectURL(url);
    $('#ir-w').value = img.naturalWidth;
    $('#ir-h').value = img.naturalHeight;
  });

  // keep ratio
  let last = { w: 0, h: 0 };
  $('#ir-w').addEventListener('input', () => {
    if (!img || !$('#ir-ratio').checked) return;
    const w = parseInt($('#ir-w').value, 10);
    if (!w) return;
    $('#ir-h').value = Math.round((w * img.naturalHeight) / img.naturalWidth);
  });
  $('#ir-h').addEventListener('input', () => {
    if (!img || !$('#ir-ratio').checked) return;
    const h = parseInt($('#ir-h').value, 10);
    if (!h) return;
    $('#ir-w').value = Math.round((h * img.naturalWidth) / img.naturalHeight);
  });

  $('#ir-run').addEventListener('click', async () => {
    if (!img) { AK.toast('اختار صورة الأول'); return; }
    const w = Math.max(1, parseInt($('#ir-w').value, 10) || 1);
    const h = Math.max(1, parseInt($('#ir-h').value, 10) || 1);
    const type = $('#ir-format').value;
    canvas.width = w; canvas.height = h;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingQuality = 'high';
    if (type === 'image/jpeg') { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, h); }
    ctx.drawImage(img, 0, 0, w, h);
    canvas.hidden = false;
    const q = parseInt($('#ir-q').value, 10) / 100;
    const blob = await AK.canvasToBlob(canvas, type, type === 'image/png' ? undefined : q);
    const ext = type === 'image/png' ? 'png' : type === 'image/webp' ? 'webp' : 'jpg';
    const outName = `${AK.baseName(fileEl.files[0].name)}-${w}x${h}.${ext}`;
    AK.fileList(result, [{ name: outName, meta: `${w}×${h} · ${AK.fmtBytes(blob.size)}`, url: URL.createObjectURL(blob), downloadName: outName }]);
  });
})();
