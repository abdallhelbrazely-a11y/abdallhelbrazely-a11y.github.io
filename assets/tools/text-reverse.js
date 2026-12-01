(function () {
  const $ = (s) => document.querySelector(s);
  const input = $('#tr-input');
  const output = $('#tr-out');

  const modes = {
    chars: (s) => [...s].reverse().join(''),
    words: (s) => s.split(/(\s+)/).reverse().join(''),
    lines: (s) => s.split(/\r\n|\r|\n/).reverse().join('\n'),
    each: (s) => s.split(/\r\n|\r|\n/).map((l) => [...l].reverse().join('')).join('\n'),
  };

  document.querySelectorAll('[data-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const fn = modes[btn.dataset.mode];
      if (!fn) return;
      output.value = fn(input.value);
      AK.toast('تم');
    });
  });

  $('#tr-copy').addEventListener('click', () => AK.copy(output.value));
})();
