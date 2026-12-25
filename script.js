(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const theme = $('meta[name=theme-color]');

  /* ---- breakfast: page colour follows the section, dishes open large ---- */
  const secs = $$('.sec');
  if (secs.length) {
    const tabs = $$('.tabs a'), tint = { raspberry: '#8E1238', saffron: '#F2B32C', mint: '#A9DCC0' };
    let cur = null;
    const mark = () => {
      const line = innerHeight * .4;
      let s = secs[0];
      for (const x of secs) if (x.getBoundingClientRect().top <= line) s = x;
      if (s === cur) return;
      cur = s; document.body.dataset.c = s.dataset.c; theme.content = tint[s.dataset.c];
      tabs.forEach(t => {
        const on = t.hash === '#' + s.id;
        on ? t.setAttribute('aria-current', 'true') : t.removeAttribute('aria-current');
        if (on) { const n = t.parentNode; n.scrollTo({ left: t.offsetLeft - (n.clientWidth - t.offsetWidth) / 2, behavior: 'smooth' }); }
      });
    };
    addEventListener('scroll', mark, { passive: true }); mark();

    const sheet = $('#sheet');
    const open = d => {
      $('img', sheet).src = $('img', d).src;
      const b = $('.body', sheet); b.replaceChildren(...[...$('.txt', d).children].map(n => n.cloneNode(true)));
      $('h3', b).id = 'sheet-t'; sheet.showModal(); sheet.scrollTop = 0;
    };
    $$('.pic').forEach(p => p.addEventListener('click', () => open(p.closest('.dish'))));
    $('.x', sheet).addEventListener('click', () => sheet.close());
    sheet.addEventListener('click', e => { if (e.target === sheet) sheet.close(); });
  }

  /* ---- drinks: the glass fills with whichever drink is chosen ---- */
  const list = $('#list');
  if (list) {
    const rows = $$('button', list), show = $('.show'), glass = $('.vessel', show), layers = $$('.liq i', glass), tag = $('.tag', show), price = $('#p');
    let now = 0, lockY = null;
    const pour = i => {
      if (i === now) return;
      now = i;
      rows.forEach((r, k) => r.setAttribute('aria-pressed', k === i));
      const r = rows[i], L = r.dataset.l.split(',').map(x => x.split(' ')), x = r.dataset.x.split(' ');
      layers.forEach((el, k) => { const [c, h] = L[k] || [L[L.length - 1][0], 0]; el.style.background = c; el.style.height = h + '%'; });
      glass.style.setProperty('--top', L.reduce((s, l) => s + +l[1], 0) + '%');
      glass.classList.toggle('ice', x.includes('ice')); glass.classList.toggle('mint', x.includes('mint'));
      price.textContent = r.querySelector('b').firstChild.data;
      tag.classList.remove('hit'); void tag.offsetWidth; tag.classList.add('hit');
    };
    const wide = matchMedia('(min-width:900px)');
    rows.forEach((r, i) => {
      r.addEventListener('click', () => { lockY = scrollY; pour(i); });
      r.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') pour(i); });
    });
    addEventListener('scroll', () => {
      if (wide.matches) return;
      if (lockY !== null) { if (Math.abs(scrollY - lockY) < 50) return; lockY = null; }
      const box = list.getBoundingClientRect(), top = show.getBoundingClientRect().bottom, end = scrollY + box.bottom - innerHeight;
      const line = top + Math.min(1, Math.max(0, scrollY / Math.max(end, 1))) * (innerHeight - top - 40) + 20;
      let best = 0, d = 1e9;
      rows.forEach((r, i) => { const b = r.getBoundingClientRect(), q = Math.abs(b.top + b.height / 2 - line); if (q < d) { d = q; best = i; } });
      pour(best);
    }, { passive: true });
  }
})();
