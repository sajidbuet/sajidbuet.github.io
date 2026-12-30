/* Hero figure: a plane wave passing through an ideal flat lens.
   Scalar 2D field by the angular-spectrum method: transform the field just
   behind the lens once, then propagate each column by exp(i kz z) and
   transform back. Lengths are in micrometres. The wavelength is drawn 2.5x
   longer than 1.55 um so that the wavefronts are visible at screen size. */
{
  const fig = document.querySelector('.field');
  const plot = fig.querySelector('.field-plot');
  const [wave, over] = plot.querySelectorAll('canvas');
  const range = fig.querySelector('input');
  const out = fig.querySelector('output');
  const axis = fig.querySelector('.axis');
  const root = document.documentElement;

  const K = 2 * Math.PI / (1.55 * 2.5);
  const N = 1024, DY = 0.5;            // 512 um window, well clear of the aperture
  const THUMB = 24, FMIN = 70, FMAX = 200;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Radix-2 FFT, in place. sign = -1 forward, +1 inverse (unscaled).
  const cos = new Float64Array(N / 2), sin = new Float64Array(N / 2), rev = new Uint16Array(N);
  for (let i = 0; i < N / 2; i++) { cos[i] = Math.cos(2 * Math.PI * i / N); sin[i] = Math.sin(2 * Math.PI * i / N); }
  for (let i = 0, bits = Math.log2(N); i < N; i++) { let r = 0; for (let b = 0; b < bits; b++) if (i >> b & 1) r |= 1 << (bits - 1 - b); rev[i] = r; }
  function fft(re, im, sign) {
    for (let i = 0; i < N; i++) { const j = rev[i]; if (j > i) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
    for (let len = 2; len <= N; len <<= 1) {
      const h = len >> 1, st = N / len;
      for (let i = 0; i < N; i += len) for (let k = 0; k < h; k++) {
        const c = cos[k * st], s = sign * sin[k * st], a = i + k, b = a + h;
        const x = re[b] * c - im[b] * s, y = re[b] * s + im[b] * c;
        re[b] = re[a] - x; im[b] = im[a] - y; re[a] += x; im[a] += y;
      }
    }
  }

  let W = 0, H = 0, w = 0, h = 0, z0 = -30, z1 = 235, aperture = 80;
  let R, I, img, lut, f = +range.value, phase = 0, front = Infinity, raf = 0;
  const xOf = z => (z - z0) / (z1 - z0) * W;
  const yscale = () => (z1 - z0) / W;  // um per CSS pixel, equal on both axes

  function compute() {
    R = new Float32Array(w * h); I = new Float32Array(w * h);
    const re = new Float64Array(N), im = new Float64Array(N), a = new Float64Array(N), b = new Float64Array(N);
    const edge = y => Math.exp(-Math.pow(Math.abs(y) / (aperture * 0.97), 14));
    for (let i = 0; i < N; i++) {
      const y = (i - N / 2) * DY, p = -K * (Math.hypot(y, f) - f), e = edge(y);
      re[i] = e * Math.cos(p); im[i] = e * Math.sin(p);
    }
    fft(re, im, -1);
    const um = yscale() * W / w, gain = 0.62, before = Float64Array.from({ length: h }, (_, r) => edge((r - h / 2) * um) * gain);
    for (let c = 0; c < w; c++) {
      const z = z0 + c * um;
      if (z < 0) {
        const cr = Math.cos(K * z), ci = Math.sin(K * z);
        for (let r = 0; r < h; r++) { const e = before[r], k = r * w + c; R[k] = cr * e; I[k] = ci * e; }
        continue;
      }
      for (let i = 0; i < N; i++) {
        const ky = 2 * Math.PI * (i < N / 2 ? i : i - N) / (N * DY), q = K * K - ky * ky;
        if (q <= 0) { a[i] = b[i] = 0; continue; }
        const p = Math.sqrt(q) * z, pc = Math.cos(p), ps = Math.sin(p);
        a[i] = (re[i] * pc - im[i] * ps) / N; b[i] = (re[i] * ps + im[i] * pc) / N;
      }
      fft(a, b, 1);
      for (let r = 0; r < h; r++) {
        const s = (r - h / 2) * um / DY + N / 2, j = s | 0, t = s - j;
        if (j < 0 || j >= N - 1) continue;
        const x = a[j] + (a[j + 1] - a[j]) * t, y = b[j] + (b[j + 1] - b[j]) * t;
        const m = x * x + y * y, g = m > 1e-12 ? gain * Math.pow(m, -0.21) : 0;  // compress the bright focus
        const k = r * w + c; R[k] = x * g; I[k] = y * g;
      }
    }
  }

  function colours() {
    const css = getComputedStyle(root), rgb = n => css.getPropertyValue(n).trim().split(/\s+/).map(Number);
    const pos = rgb('--field-pos'), neg = rgb('--field-neg');
    lut = new Uint32Array(513);
    for (let i = 0; i < 513; i++) {
      const v = (i - 256) / 256, c = v > 0 ? pos : neg, al = Math.round(255 * Math.min(1, Math.abs(v)));
      lut[i] = (al << 24 | c[2] << 16 | c[1] << 8 | c[0]) >>> 0;
    }
  }

  function paint() {
    const px = new Uint32Array(img.data.buffer), c = Math.cos(phase), s = Math.sin(phase);
    const fade = new Float32Array(w), um = yscale() * W / w;
    for (let x = 0; x < w; x++) {
      const z = z0 + x * um;
      fade[x] = Math.min(1, Math.max(0, (x / w) / 0.09)) * Math.min(1, Math.max(0, (front - z) / 25));
    }
    for (let k = 0, r = 0; r < h; r++) for (let x = 0; x < w; x++, k++) {
      let v = (R[k] * c + I[k] * s) * fade[x];
      v = v > 1 ? 1 : v < -1 ? -1 : v;
      px[k] = lut[256 + v * 256 | 0];
    }
    wave.getContext('2d').putImageData(img, 0, 0);
  }

  // Pillars of the flat lens: width follows the phase each one has to add.
  function lens() {
    const d = Math.min(devicePixelRatio || 1, 2), g = over.getContext('2d'), css = getComputedStyle(root);
    over.width = W * d; over.height = H * d; g.scale(d, d);
    const um = yscale(), pitch = Math.max(5, 2.6 / um), n = Math.floor(aperture / um / pitch), x = xOf(0);
    g.fillStyle = css.getPropertyValue('--ink');
    for (let i = -n; i <= n; i++) {
      const y = i * pitch * um, p = K * (Math.hypot(y, f) - f), t = 1 - (p / (2 * Math.PI)) % 1;
      const t2 = pitch * (0.22 + 0.6 * t);
      g.fillRect(x - 7, H / 2 + i * pitch - t2 / 2, 14, t2);
    }
    g.strokeStyle = css.getPropertyValue('--red'); g.lineWidth = 1.5; g.setLineDash([2, 5]);
    g.beginPath(); g.moveTo(xOf(f), H / 2 + 14); g.lineTo(xOf(f), H); g.stroke();
  }

  function layout() {
    W = plot.clientWidth; H = plot.clientHeight;
    if (!W || !H) return;
    [z0, z1] = W < 560 ? [-22, 218] : [-30, 235];
    aperture = Math.min(80, H * yscale() / 2 * 0.94);
    const s = Math.min(900 / W, W < 560 ? 1.25 : 1);
    w = Math.round(W * s); h = Math.round(H * s);
    wave.width = w; wave.height = h; img = wave.getContext('2d').createImageData(w, h);
    range.style.left = xOf(FMIN) - THUMB / 2 + 'px';
    range.style.width = xOf(FMAX) - xOf(FMIN) + THUMB + 'px';
    for (const t of axis.querySelectorAll('i')) t.style.left = xOf(+t.dataset.z) + 'px';
    compute(); colours(); lens(); paint();
  }

  // One entrance: the wave crosses the lens once, slows and stops. After that
  // it moves only while the focus is being changed.
  let t0 = 0, last = 0, until = 0;
  function tick(t) {
    if (t - last < 30) { raf = requestAnimationFrame(tick); return; }   // 30 pictures a second are enough
    const dt = Math.min(0.05, (t - last) / 1000 || 0); last = t;
    if (t0) { const u = (t - t0) / 2200; front = u >= 1 ? Infinity : z0 + (z1 + 30 - z0) * u; }
    const left = Math.max(0, until - t) / 1200;
    phase += dt * 2 * Math.PI * 0.9 * Math.min(1, left);
    paint();
    if (left > 0) raf = requestAnimationFrame(tick); else { raf = 0; t0 = 0; front = Infinity; paint(); }
  }
  function run(ms) { if (still) return paint(); until = performance.now() + ms; if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } }

  let queued = false;
  range.addEventListener('input', () => {
    f = +range.value; out.textContent = bannerNum(f) + ' \u00b5m';
    range.setAttribute('aria-valuetext', `${bannerNum(f)} ${bannerText('micrometres')}`);
    if (queued) return; queued = true;
    requestAnimationFrame(() => { queued = false; compute(); lens(); run(1200); });
  });
  new ResizeObserver(() => { if (plot.clientWidth !== W || plot.clientHeight !== H) layout(); }).observe(plot);
  new MutationObserver(() => { if (W) { colours(); lens(); paint(); } }).observe(root, { attributes: true, attributeFilter: ['class'] });
  // On a slow device the lens is drawn once, without the entrance
  const began = performance.now(); layout();
  if (!still && performance.now() - began < 90) { front = z0; paint(); t0 = performance.now(); run(4200); }
}
