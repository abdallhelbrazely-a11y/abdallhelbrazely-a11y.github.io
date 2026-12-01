(function () {
  const $ = (s) => document.querySelector(s);
  const out = $('#uu-out');
  let list = [];

  function gen() {
    const n = Math.min(1000, Math.max(1, parseInt($('#uu-count').value, 10) || 1));
    const upper = $('#uu-upper').checked;
    const nodash = $('#uu-nodash').checked;
    list = [];
    for (let i = 0; i < n; i++) {
      let id = crypto.randomUUID();
      if (nodash) id = id.replace(/-/g, '');
      if (upper) id = id.toUpperCase();
      list.push(id);
    }
    out.textContent = list.join('\n');
  }

  $('#uu-run').addEventListener('click', gen);
  $('#uu-copy').addEventListener('click', () => AK.copy(list.join('\n')));
  gen();
})();
