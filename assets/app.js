/* أدواتك — shared browser helpers */
(function () {
  'use strict';

  window.AK = {
    $: (sel, root) => (root || document).querySelector(sel),
    $$: (sel, root) => Array.from((root || document).querySelectorAll(sel)),

    fmtBytes(n) {
      if (!n && n !== 0) return '—';
      const u = ['بايت', 'كيلوبايت', 'ميجابايت', 'جيجابايت'];
      let i = 0, v = n;
      while (v >= 1024 && i < u.length - 1) { v /= 1024; i++; }
      return `${v.toFixed(v < 10 && i > 0 ? 1 : 0)} ${u[i]}`;
    },

    toast(msg) {
      let el = document.querySelector('.toast');
      if (!el) { el = document.createElement('div'); el.className = 'toast'; document.body.appendChild(el); }
      el.textContent = msg;
      el.classList.add('show');
      clearTimeout(el._t);
      el._t = setTimeout(() => el.classList.remove('show'), 2200);
    },

    async copy(text) {
      try {
        await navigator.clipboard.writeText(text);
        this.toast('اتنسخ ✓');
      } catch (e) {
        const ta = document.createElement('textarea');
        ta.value = text; document.body.appendChild(ta); ta.select();
        document.execCommand('copy'); ta.remove();
        this.toast('اتنسخ ✓');
      }
    },

    download(blobOrUrl, filename) {
      const url = typeof blobOrUrl === 'string' ? blobOrUrl : URL.createObjectURL(blobOrUrl);
      const a = document.createElement('a');
      a.href = url; a.download = filename;
      document.body.appendChild(a); a.click(); a.remove();
      if (typeof blobOrUrl !== 'string') setTimeout(() => URL.revokeObjectURL(url), 4000);
    },

    baseName(name) {
      return (name || 'file').replace(/\.[^.]+$/, '').replace(/[^\p{L}\p{N}_-]+/gu, '-').slice(0, 40) || 'file';
    },

    readFile(file) {
      return new Promise((res, rej) => {
        const r = new FileReader();
        r.onload = () => res(r.result);
        r.onerror = () => rej(r.error);
        r.readAsArrayBuffer(file);
      });
    },

    readText(file) {
      return new Promise((res, rej) => {
        const r = new FileReader();
        r.onload = () => res(r.result);
        r.onerror = () => rej(r.error);
        r.readAsText(file);
      });
    },

    readDataURL(file) {
      return new Promise((res, rej) => {
        const r = new FileReader();
        r.onload = () => res(r.result);
        r.onerror = () => rej(r.error);
        r.readAsDataURL(file);
      });
    },

    loadImage(src) {
      return new Promise((res, rej) => {
        const img = new Image();
        img.onload = () => res(img);
        img.onerror = () => rej(new Error('مش قادر أقرا الصورة'));
        img.src = src;
      });
    },

    canvasToBlob(canvas, type, quality) {
      return new Promise((res) => canvas.toBlob(res, type, quality));
    },

    fileList(container, items) {
      // items: [{name, meta, url, downloadName}]
      container.innerHTML = '';
      const ul = document.createElement('ul');
      ul.className = 'file-list';
      items.forEach((it) => {
        const li = document.createElement('li');
        const name = document.createElement('span');
        name.className = 'name'; name.textContent = it.name;
        const meta = document.createElement('span');
        meta.className = 'meta'; meta.textContent = it.meta || '';
        const a = document.createElement('a');
        a.className = 'btn small'; a.href = it.url; a.download = it.downloadName || it.name;
        a.textContent = 'تحميل';
        li.append(name, meta, a);
        ul.appendChild(li);
      });
      container.appendChild(ul);
    },
  };


  // ---- custom file inputs (drop zones) ----
  function enhanceFileInputs() {
    AK.$$('input[type="file"]').forEach(function (input) {
      if (input.dataset.enhanced) return;
      input.dataset.enhanced = '1';
      const outer = input.closest('label.field');
      if (outer) {
        const div = document.createElement('div');
        div.className = 'field';
        while (outer.firstChild) div.appendChild(outer.firstChild);
        outer.replaceWith(div);
      }
      input.classList.add('sr-only');
      const label = document.createElement('label');
      label.className = 'drop';
      label.setAttribute('for', input.id || '');
      label.innerHTML = '<svg class="ico" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 16V4M7 9l5-5 5 5"/><path d="M4 16v3a2 2 0 002 2h12a2 2 0 002-2v-3"/></svg>' +
        '<strong>' + (input.multiple ? 'اختار الملفات' : 'اختار الملف') + '</strong><span>أو اسحب ' + (input.multiple ? 'الملفات' : 'الملف') + ' هنا</span><em class="drop-files"></em>';
      input.parentNode.insertBefore(label, input);
      input.parentNode.insertBefore(input, label.nextSibling);

      function show() {
        const files = Array.from(input.files || []);
        const em = label.querySelector('.drop-files');
        if (!files.length) { em.textContent = ''; label.classList.remove('has-files'); return; }
        label.classList.add('has-files');
        em.textContent = files.length === 1 ? files[0].name : files.length + ' ملفات: ' + files.slice(0, 3).map((f) => f.name).join('، ') + (files.length > 3 ? '…' : '');
      }
      input.addEventListener('change', show);
      ['dragenter', 'dragover'].forEach((ev) => label.addEventListener(ev, (e) => { e.preventDefault(); label.classList.add('drag'); }));
      ['dragleave', 'drop'].forEach((ev) => label.addEventListener(ev, (e) => { e.preventDefault(); label.classList.remove('drag'); }));
      label.addEventListener('drop', (e) => {
        if (!e.dataTransfer || !e.dataTransfer.files.length) return;
        const dt = new DataTransfer();
        Array.from(e.dataTransfer.files).forEach((f) => dt.items.add(f));
        input.files = dt.files;
        input.dispatchEvent(new Event('change', { bubbles: true }));
        show();
      });
      show();
    });
  }

  // homepage search
  document.addEventListener('DOMContentLoaded', function () {
    enhanceFileInputs();
    const input = document.getElementById('tool-search');
    if (!input) return;
    const sections = AK.$$('.cat-section');
    const count = document.getElementById('search-count');
    const none = document.getElementById('no-results');

    function filter(q) {
      q = (q || '').trim().toLowerCase();
      let shown = 0;
      sections.forEach((sec) => {
        let visible = 0;
        AK.$$('.tool-card', sec).forEach((card) => {
          const hay = (card.textContent + ' ' + card.getAttribute('href')).toLowerCase();
          const hit = !q || hay.includes(q);
          card.style.display = hit ? '' : 'none';
          if (hit) visible++;
        });
        sec.style.display = visible ? '' : 'none';
        shown += visible;
      });
      if (count) count.textContent = q ? `${shown} نتيجة` : '';
      if (none) none.hidden = shown !== 0;
    }

    input.addEventListener('input', (e) => filter(e.target.value));
    AK.$$('.chip').forEach((b) =>
      b.addEventListener('click', () => {
        input.value = b.dataset.q || b.textContent;
        filter(input.value);
        input.focus();
      })
    );
    const params = new URLSearchParams(location.search);
    if (params.get('q')) { input.value = params.get('q'); filter(input.value); }
  });
})();
