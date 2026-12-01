(function () {
  const $ = (s) => document.querySelector(s);
  const input = $('#b64-in');
  const output = $('#b64-out');
  const msg = $('#b64-msg');

  function toB64(str, urlSafe) {
    const bytes = new TextEncoder().encode(str);
    let bin = '';
    bytes.forEach((b) => (bin += String.fromCharCode(b)));
    let b64 = btoa(bin);
    if (urlSafe) b64 = b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    return b64;
  }

  function fromB64(str, urlSafe) {
    let s = str.trim().replace(/\s/g, '');
    if (urlSafe || /[-_]/.test(s)) s = s.replace(/-/g, '+').replace(/_/g, '/');
    while (s.length % 4) s += '=';
    const bin = atob(s);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  }

  document.querySelectorAll('[data-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const urlSafe = $('#b64-urlsafe').checked;
      const text = input.value;
      if (!text) { msg.textContent = 'اكتب حاجة الأول.'; msg.className = 'hint'; return; }
      try {
        output.value = btn.dataset.mode === 'enc' ? toB64(text, urlSafe) : fromB64(text, urlSafe);
        msg.textContent = 'تم ✓';
        msg.className = 'ok';
      } catch (e) {
        msg.textContent = 'النص ده مش Base64 صالح.';
        msg.className = 'err';
        output.value = '';
      }
    });
  });

  $('#b64-copy').addEventListener('click', () => AK.copy(output.value));
  $('#b64-clear').addEventListener('click', () => { input.value = ''; output.value = ''; msg.textContent = ''; input.focus(); });
})();
