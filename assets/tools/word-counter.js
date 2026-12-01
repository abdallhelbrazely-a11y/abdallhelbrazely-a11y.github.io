(function () {
  const $ = (s) => document.querySelector(s);
  const input = $('#wc-input');
  const out = {
    words: $('#wc-words'), chars: $('#wc-chars'), charsNs: $('#wc-chars-ns'),
    sentences: $('#wc-sentences'), lines: $('#wc-lines'), paras: $('#wc-paras'),
    read: $('#wc-read'), speak: $('#wc-speak'),
  };
  function count(text) {
    const t = text || '';
    const words = t.trim() ? t.trim().split(/\s+/).filter(Boolean).length : 0;
    const chars = [...t].length;
    const charsNs = [...t.replace(/\s/g, '')].length;
    const sentences = t.trim() ? (t.match(/[.!?؟…]+/g) || []).length || 1 : 0;
    const lines = t === '' ? 0 : t.split(/\r\n|\r|\n/).length;
    const paras = t.trim() ? t.trim().split(/\n\s*\n/).filter((p) => p.trim()).length : 0;
    return { words, chars, charsNs, sentences, lines, paras };
  }
  function mins(words, wpm) {
    const m = words / wpm;
    if (!words) return '0 د';
    if (m < 1) return Math.max(1, Math.round(m * 60)) + ' ث';
    return (m < 10 ? m.toFixed(1) : Math.round(m)) + ' د';
  }
  function render() {
    const c = count(input.value);
    out.words.textContent = c.words;
    out.chars.textContent = c.chars;
    out.charsNs.textContent = c.charsNs;
    out.sentences.textContent = c.sentences;
    out.lines.textContent = c.lines;
    out.paras.textContent = c.paras;
    out.read.textContent = mins(c.words, 200);
    out.speak.textContent = mins(c.words, 130);
  }
  input.addEventListener('input', render);
  $('#wc-copy').addEventListener('click', () => AK.copy(input.value));
  $('#wc-clear').addEventListener('click', () => { input.value = ''; render(); input.focus(); });
  render();
})();
