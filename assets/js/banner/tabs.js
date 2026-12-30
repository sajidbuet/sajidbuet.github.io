/* Hero selector. It steps on by itself until the visitor takes over: choosing an
   item, using a figure or pressing Pause stops it for good. Pointing at or
   focusing the figure only holds it. The line on the active item is the timer. */
{
  const hero = document.querySelector('.tabbed'), hold = document.querySelector('#hold');
  const bar = hero.querySelector('.picker'), tabs = [...bar.querySelectorAll('[role=tab]')];
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const panelOf = t => document.getElementById(t.getAttribute('aria-controls'));
  let auto = !still, current = tabs[0], visible = false;

  // Pictures wait until their panel is chosen, pointed at or next. Of the light and the dark
  // version only the visible one is fetched, because the images are also lazy.
  const ready = new Set(), fill = t => {
    if (ready.has(t)) return false; ready.add(t);
    for (const e of panelOf(t).querySelectorAll('[data-srcset]')) e.srcset = e.dataset.srcset;
    for (const e of panelOf(t).querySelectorAll('[data-src]')) e.src = e.dataset.src;
    return true;
  };
  for (const t of tabs) for (const n of ['pointerenter', 'focus']) t.addEventListener(n, () => fill(t), { once: true });
  const tell = (t, what) => panelOf(t).dispatchEvent(new Event(what));
  function select(tab, focus) {
    if (tab !== current) {
      tell(current, 'hide');
      for (const t of tabs) { const on = t === tab; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; panelOf(t).hidden = !on; }
      current = tab;
      const fresh = fill(tab); if (auto) fill(step(tab, 1));
      for (const i of panelOf(tab).querySelectorAll('img.plays')) if (!fresh || i.dataset.motion) replay(i);   // a picture just loaded plays by itself
      if (visible) tell(tab, 'show');
    }
    if (focus) tab.focus();
  }
  function setAuto(on) { auto = on; hero.classList.toggle('auto', on); hold.textContent = on ? hold.dataset.pause : hold.dataset.play; }
  // On a phone the strip comes first, so bring the chosen figure into view
  function reveal() {
    const r = hero.querySelector('.panels').getBoundingClientRect();
    if (r.top + 300 > innerHeight) scrollTo({ top: scrollY + bar.getBoundingClientRect().top - 68, behavior: still ? 'auto' : 'smooth' });
  }
  const step = (t, n) => tabs[(tabs.indexOf(t) + n + tabs.length) % tabs.length];

  bar.addEventListener('click', e => { const t = e.target.closest('[role=tab]'); if (t) { setAuto(false); select(t); reveal(); } });
  bar.addEventListener('keydown', e => {
    const t = { ArrowRight: step(current, 1), ArrowLeft: step(current, -1), Home: tabs[0], End: tabs.at(-1) }[e.key];
    if (t && e.target.closest('[role=tab]')) { e.preventDefault(); setAuto(false); select(t, true); reveal(); }
  });
  bar.addEventListener('animationend', () => { if (auto) select(step(current, 1)); });
  const replay = i => { if (!still) i.src = (i.dataset.motion || i.src.split('#')[0]) + '#' + Date.now(); };
  for (const i of hero.querySelectorAll('img.plays')) i.addEventListener('click', () => replay(i));
  hold.addEventListener('click', () => setAuto(!auto));
  for (const n of ['pointerdown', 'input']) hero.querySelector('.panels').addEventListener(n, () => setAuto(false));
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting === visible) return;
    visible = e.isIntersecting; hero.classList.toggle('away', !visible); tell(current, visible ? 'show' : 'hide');
  }, { threshold: 0.25 }).observe(hero.querySelector('.panels'));
  fill(current);
  hold.hidden = still;
  setAuto(auto);
}
