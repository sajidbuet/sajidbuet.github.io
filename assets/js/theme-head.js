/* Runs before the first paint. Keeps HugoBlox's window.hbb and its stored key,
   so that scripts which follow the theme (Mermaid, Plotly) go on working. */
(() => {
  const root = document.documentElement, base = (root.dataset.hbbRelurl || '/').replace(/\/?$/, '/');
  const set = (dark) => { root.classList.toggle('dark', dark); root.style.colorScheme = dark ? 'dark' : 'light'; };
  const hbb = window.hbb = {
    defaultTheme: root.dataset.wcThemeDefault || 'system',
    relBase: base,
    assetPaths: { pagefind: base + 'pagefind/pagefind.js' },
    setDarkTheme: () => set(true),
    setLightTheme: () => set(false),
  };
  let kept = null;
  try { kept = localStorage.getItem('wc-color-theme'); } catch {}
  const want = kept || hbb.defaultTheme;
  root.classList.add('js');
  set(want === 'dark' || (want !== 'light' && matchMedia('(prefers-color-scheme: dark)').matches));
})();
