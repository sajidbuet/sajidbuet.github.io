/* Everything the pages need, except the figures on the front page (js/banner/).
   Texts come from the templates through @params. */
import * as T from '@params';

const root = document.documentElement;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const digits = n => T.bn ? String(n).replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[d]) : String(n);
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Light and dark. The key and the event are HugoBlox's, so a visitor's earlier
   choice holds and scripts such as Mermaid can follow. */
const KEY = 'wc-color-theme', dark = () => root.classList.contains('dark');
const paint = on => {
  window.hbb[on ? 'setDarkTheme' : 'setLightTheme']();
  document.dispatchEvent(new CustomEvent('hbThemeChange', { detail: { isDarkTheme: () => on } }));
};
for (const b of $$('.theme-toggle')) b.addEventListener('click', () => {
  const on = !dark(); paint(on);
  try { localStorage.setItem(KEY, on ? 'dark' : 'light'); } catch {}
});
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', e => {
  let kept = null; try { kept = localStorage.getItem(KEY); } catch {}
  if (!kept && window.hbb.defaultTheme === 'system') paint(e.matches);
});

/* The bookcase: a book opens its details under the case. A click with a key held, or
   without this script, goes to the book's own page. */
const slots = $$('.slot');
if (slots.length) {
  const about = s => document.getElementById('about-' + s.dataset.book);
  const point = s => { const a = s.getBoundingClientRect(), p = about(s); p.style.setProperty('--at', a.left + a.width / 2 - p.getBoundingClientRect().left + 'px'); };
  const show = (slot, move) => {
    for (const s of slots) { s.setAttribute('aria-expanded', s === slot); about(s).hidden = s !== slot; }
    history.replaceState(null, '', slot ? '#' + slot.dataset.book : location.pathname + location.search);
    if (slot) { point(slot); if (move) about(slot).scrollIntoView({ block: 'nearest', behavior: still ? 'auto' : 'smooth' }); }
  };
  const isOpen = s => s.getAttribute('aria-expanded') === 'true';
  for (const s of slots) {
    s.setAttribute('role', 'button'); s.setAttribute('aria-expanded', false); s.setAttribute('aria-controls', 'about-' + s.dataset.book);
    s.addEventListener('click', e => { if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return; e.preventDefault(); show(isOpen(s) ? null : s, true); });
    s.addEventListener('keydown', e => { if (e.key === ' ') { e.preventDefault(); s.click(); } });
    $('.shut', about(s)).addEventListener('click', () => { show(null); s.focus(); });
  }
  const asked = () => { const s = slots.find(x => '#' + x.dataset.book === location.hash); if (s) show(s, true); };
  asked(); addEventListener('hashchange', asked);
  addEventListener('resize', () => { const s = slots.find(isOpen); if (s) point(s); });
}

/* Menu on small screens */
const menu = $('#menu'), nav = $('#nav');
if (menu) {
  const open = menu.getAttribute('aria-label');
  const set = on => { nav.classList.toggle('open', on); menu.setAttribute('aria-expanded', on); menu.setAttribute('aria-label', on ? menu.dataset.close : open); };
  menu.addEventListener('click', () => set(!nav.classList.contains('open')));
  nav.addEventListener('click', e => { if (e.target.closest('a')) set(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { set(false); menu.focus(); } });
  document.addEventListener('click', e => { if (!e.target.closest('.top')) set(false); });
}

/* Front page: the lab's logo takes the department's place in the bar once the large
   one has scrolled under it */
const brand = $('.brand'), big = $('.hero .logo');
if (brand && big) new IntersectionObserver(([e]) => brand.classList.toggle('past', !e.isIntersecting && e.boundingClientRect.top < 68), { rootMargin: '-68px 0px 0px 0px' }).observe(big);

/* Publications: filter by type, area and text */
const list = $('#publist');
if (list) {
  const pubs = $$('.pub', list), q = $('#q');
  const text = new Map(pubs.map(p => [p, p.textContent.toLowerCase()]));
  const apply = () => {
    const type = $('[name=type]:checked').value, area = $('[name=area]:checked').value, words = q.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    let n = 0;
    for (const p of pubs) {
      const ok = (!type || p.dataset.type === type) && (!area || p.dataset.tags.split(' ').includes(area)) && words.every(w => text.get(p).includes(w));
      p.hidden = !ok; n += ok;
    }
    for (const y of $$('.year', list)) y.hidden = !$('.pub:not([hidden])', y);
    $('#count').textContent = n ? T.count.replace('%n', digits(n)).replace('%t', digits(pubs.length)) : T.none;
  };
  const form = $('.filters');
  form.addEventListener('input', apply);
  form.addEventListener('submit', e => e.preventDefault());
  if (q.value || $('[name=type]:checked').value || $('[name=area]:checked').value) apply();   // kept by the browser on going back
}

/* Copy buttons, on citations and on code */
const copy = async (b, e) => {
  const label = b.textContent;
  try { await navigator.clipboard.writeText(e.textContent.trim()); b.textContent = T.copied; }
  catch { const d = e.closest('details'); if (d) d.open = true; getSelection().selectAllChildren(e); b.textContent = T.select; }
  setTimeout(() => { b.textContent = label; }, 2500);
};
for (const b of $$('[data-copy]')) b.addEventListener('click', () => copy(b, document.getElementById(b.dataset.copy)));
for (const pre of $$('.prose pre')) {
  if (pre.matches('.mermaid') || pre.closest('.code')) continue;
  const box = document.createElement('div'), b = document.createElement('button');
  box.className = 'code'; b.type = 'button'; b.textContent = T.copy;
  const outer = pre.closest('.highlight') || pre;
  outer.replaceWith(box); box.append(outer, b);
  b.addEventListener('click', () => copy(b, $('code', pre) || pre));
}

/* A link to something inside a closed <details> opens it */
const reveal = () => { const t = location.hash.length > 1 && document.getElementById(decodeURIComponent(location.hash.slice(1))), d = t && t.closest('details'); if (d && !d.open) { d.open = true; t.scrollIntoView(); } };
reveal(); addEventListener('hashchange', reveal);

/* Section list: folded on small screens, and it marks the section being read */
const small = matchMedia('(max-width: 60rem)');
for (const d of $$('.toc-box')) {
  const fold = () => { d.open = !small.matches; }; fold(); d.dataset.ready = '';
  small.addEventListener('change', fold);
  d.addEventListener('click', e => { if (small.matches && e.target.closest('a')) d.open = false; });
}
const toc = $$('.toc a[href^="#"]').map(a => [a, document.getElementById(decodeURIComponent(a.hash.slice(1)))]).filter(x => x[1]);
if (toc.length) {
  let queued = false, now = -1;
  const mark = () => {
    queued = false; let k = 0;
    toc.forEach(([, h], i) => { if (h.getBoundingClientRect().top < 160) k = i; });
    if (innerHeight + scrollY >= root.scrollHeight - 4 && toc.at(-1)[1].getBoundingClientRect().top < innerHeight) k = toc.length - 1;
    if (k === now) return; now = k;
    toc.forEach(([a], i) => a.classList.toggle('on', i === k));
    const box = toc[k][0].closest('.stick');
    if (box && box.scrollHeight > box.clientHeight) { const a = toc[k][0]; if (a.offsetTop < box.scrollTop + 40 || a.offsetTop > box.scrollTop + box.clientHeight - 60) box.scrollTop = a.offsetTop - box.clientHeight / 2; }
  };
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(mark); } }, { passive: true }); mark();
}

/* Wide tables scroll on their own, and can be scrolled with the keyboard */
for (const t of $$('.prose table')) {
  const box = document.createElement('div'); box.className = 'wide-table'; t.replaceWith(box); box.append(t);
  const check = () => { if (box.scrollWidth > box.clientWidth + 1) { box.tabIndex = 0; box.setAttribute('role', 'region'); box.setAttribute('aria-label', t.caption?.textContent || ($('th', t)?.textContent ?? '').trim() || 'Table'); } else { box.removeAttribute('tabindex'); box.removeAttribute('role'); box.removeAttribute('aria-label'); } };
  new ResizeObserver(check).observe(box);
}

/* Research letters: play while the pointer or focus is on an area, then finish the
   cycle. Touch screens have no mouse-over, so there each letter plays once when it
   scrolls in. */
if (!still) for (const li of $$('.areas > *')) {
  const start = () => li.classList.add('play');
  li.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') start(); });
  li.addEventListener('focusin', e => { if (e.target.matches(':focus-visible')) start(); });
  li.addEventListener('animationiteration', e => { if (getComputedStyle(e.target).animationDelay === '0s' && !li.matches(':hover, :has(:focus-visible)')) li.classList.remove('play'); });
  if (matchMedia('(hover: none)').matches) new IntersectionObserver(([e], o) => { if (e.isIntersecting) { start(); o.disconnect(); } }, { threshold: 0.8 }).observe(li);
}

/* Search. Pagefind is fetched when the box is first opened. */
const box = $('#search-dialog');
if (box) {
  const q = $('#search-q'), out = $('#search-list'), say = $('.search-say', box);
  let engine = null, turn = 0;
  const load = () => engine ??= import(window.hbb.assetPaths.pagefind).then(async p => { await p.init(); return p; }).catch(e => { engine = null; throw e; });
  const run = async () => {
    const mine = ++turn, text = q.value.trim();
    if (!text) { out.replaceChildren(); say.textContent = ''; return; }
    try {
      const p = await load(), r = await p.search(text), hits = await Promise.all(r.results.slice(0, 10).map(x => x.data()));
      if (mine !== turn) return;
      out.replaceChildren(...hits.map(h => {
        const li = document.createElement('li'), a = document.createElement('a'), t = document.createElement('b'), s = document.createElement('span');
        a.href = h.url; t.textContent = h.meta.title; s.innerHTML = h.excerpt;   // excerpts are Pagefind's own, escaped text with <mark>
        a.append(t, s); li.append(a); return li;
      }));
      say.textContent = hits.length ? '' : T.noResults;
    } catch { if (mine === turn) { out.replaceChildren(); say.textContent = T.searchFailed; } }
  };
  const open = text => { if (!box.open) box.showModal(); load().catch(() => {}); if (text) q.value = text; q.focus(); q.select(); if (q.value) run(); };
  document.addEventListener('click', e => { const t = e.target.closest('[data-search-toggle]'); if (t) { e.preventDefault(); open(t.dataset.searchQuery); } });
  addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); open(); } });
  let wait = 0; q.addEventListener('input', () => { clearTimeout(wait); wait = setTimeout(run, 150); });
  q.addEventListener('keydown', e => { if (e.key === 'Escape') { e.preventDefault(); box.close(); } });   // otherwise the first press only empties the field
  box.addEventListener('click', e => { if (e.target === box || e.target.closest('#search-list a')) box.close(); });
  box.addEventListener('keydown', e => {
    const links = $$('a', out), k = links.indexOf(document.activeElement);
    if (e.key === 'ArrowDown' && links.length) { e.preventDefault(); links[(k + 1) % links.length].focus(); }
    else if (e.key === 'ArrowUp' && links.length) { e.preventDefault(); k <= 0 ? q.focus() : links[k - 1].focus(); }
    else if (e.key === 'Enter' && document.activeElement === q) { e.preventDefault(); links[0]?.click(); }
  });
}
