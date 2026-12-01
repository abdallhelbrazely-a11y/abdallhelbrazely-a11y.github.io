(function () {
  const $ = (s) => document.querySelector(s);
  const input = $('#cc-input');
  const output = $('#cc-out');

  const smallWords = new Set(['a', 'an', 'and', 'as', 'at', 'but', 'by', 'for', 'in', 'of', 'on', 'or', 'the', 'to', 'vs', 'via']);

  function titleCase(s, smart) {
    return s.toLowerCase().replace(/\S+/g, (w, i) => {
      if (smart && i > 0 && smallWords.has(w)) return w;
      return w.charAt(0).toUpperCase() + w.slice(1);
    });
  }

  const modes = {
    upper: (s) => s.toUpperCase(),
    lower: (s) => s.toLowerCase(),
    title: (s) => titleCase(s, true),
    sentence: (s) => s.toLowerCase().replace(/(^\s*|[.!?؟]\s+)(\p{L})/gu, (m, p, c) => p + c.toUpperCase()),
    capitalize: (s) => s.replace(/\S+/g, (w) => w.charAt(0).toUpperCase() + w.slice(1)),
    toggle: (s) => s.replace(/\p{L}/gu, (c) => (c === c.toUpperCase() ? c.toLowerCase() : c.toUpperCase())),
  };

  document.querySelectorAll('[data-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const fn = modes[btn.dataset.mode];
      if (!fn) return;
      output.value = fn(input.value);
      AK.toast('تم التحويل');
    });
  });

  $('#cc-copy').addEventListener('click', () => AK.copy(output.value));
  $('#cc-clear').addEventListener('click', () => { input.value = ''; output.value = ''; input.focus(); });
})();
