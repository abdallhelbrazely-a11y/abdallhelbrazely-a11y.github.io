(function () {
  const $ = (s) => document.querySelector(s);
  const input = $('#ue-in');
  const output = $('#ue-out');
  const msg = $('#ue-msg');

  document.querySelectorAll('[data-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const text = input.value;
      if (!text) { msg.textContent = 'الصق رابط أو نص الأول.'; msg.className = 'hint'; return; }
      try {
        let res;
        if (btn.dataset.mode === 'enc') res = encodeURI(text);
        else if (btn.dataset.mode === 'encComp') res = encodeURIComponent(text);
        else res = decodeURIComponent(text.replace(/\+/g, ' '));
        output.value = res;
        msg.textContent = 'تم ✓';
        msg.className = 'ok';
      } catch (e) {
        msg.textContent = 'النص فيه ترميز غير صالح.';
        msg.className = 'err';
        output.value = '';
      }
    });
  });

  $('#ue-copy').addEventListener('click', () => AK.copy(output.value));
})();
