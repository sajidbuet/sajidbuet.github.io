/* Interactive hero figures. Each one listens for "show" and "hide" on its panel,
   so nothing runs while it is out of sight. */
{
  const $ = (s, r = document) => r.querySelector(s);
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const DPR = Math.min(devicePixelRatio || 1, 2);
  const loop = fn => { let id = 0; const f = t => { id = requestAnimationFrame(f); fn(t); }; return { on() { if (!id) id = requestAnimationFrame(f); }, off() { cancelAnimationFrame(id); id = 0; } }; };
  const watch = (panel, on, off) => { panel.addEventListener('show', on); panel.addEventListener('hide', off); };

  /* 1. Light at the edge of a topological lattice.
     Qi-Wu-Zhang model, two amplitudes per site, open boundary, mass m = -1
     (Chern number of magnitude 1). A steady source on the edge at energy E
     inside the gap, with weak loss: i dpsi/dt = (H - i g) psi + s exp(-iEt). */
  const edge = $('#p-edge');
  if (edge) {
    const cv = $('canvas', edge), g = cv.getContext('2d');
    const NX = 46, NY = 25, N = NX * NY, M = -1, E = 0.45, LOSS = 0.006, DT = 0.3;
    const src = 3 * NX + 0;                    // on the left edge, near the top
    let solid = new Uint8Array(N).fill(1), t = 0, W, H, cell, ox, oy;
    let y = new Float64Array(4 * N);           // Re a, Im a, Re b, Im b per site
    const k = [0, 1, 2, 3].map(() => new Float64Array(4 * N)), tmp = new Float64Array(4 * N);

    // d = -i H p - g p - i s.  Hopping +x: (sz + i sx)/2, hopping +y: (sz + i sy)/2.
    function deriv(p, time, d) {
      for (let j = 0, n = 0; j < NY; j++) for (let i = 0; i < NX; i++, n++) {
        const q = 4 * n;
        if (!solid[n]) { d[q] = d[q + 1] = d[q + 2] = d[q + 3] = 0; continue; }
        let ar = M * p[q], ai = M * p[q + 1], br = -M * p[q + 2], bi = -M * p[q + 3], o;
        if (i > 0 && solid[n - 1]) { o = q - 4; ar += (p[o] - p[o + 3]) / 2; ai += (p[o + 1] + p[o + 2]) / 2; br += (-p[o + 2] - p[o + 1]) / 2; bi += (-p[o + 3] + p[o]) / 2; }
        if (i < NX - 1 && solid[n + 1]) { o = q + 4; ar += (p[o] + p[o + 3]) / 2; ai += (p[o + 1] - p[o + 2]) / 2; br += (-p[o + 2] + p[o + 1]) / 2; bi += (-p[o + 3] - p[o]) / 2; }
        if (j > 0 && solid[n - NX]) { o = q - 4 * NX; ar += (p[o] + p[o + 2]) / 2; ai += (p[o + 1] + p[o + 3]) / 2; br += (-p[o + 2] - p[o]) / 2; bi += (-p[o + 3] - p[o + 1]) / 2; }
        if (j < NY - 1 && solid[n + NX]) { o = q + 4 * NX; ar += (p[o] - p[o + 2]) / 2; ai += (p[o + 1] - p[o + 3]) / 2; br += (-p[o + 2] + p[o]) / 2; bi += (-p[o + 3] + p[o + 1]) / 2; }
        if (n === src) { ar += 0.5 * Math.cos(E * time); ai -= 0.5 * Math.sin(E * time); }
        d[q] = ai - LOSS * p[q]; d[q + 1] = -ar - LOSS * p[q + 1]; d[q + 2] = bi - LOSS * p[q + 2]; d[q + 3] = -br - LOSS * p[q + 3];
      }
    }
    function step() {
      const L = 4 * N, c = [0, DT / 2, DT / 2, DT];
      deriv(y, t, k[0]);
      for (let s = 1; s < 4; s++) { for (let i = 0; i < L; i++) tmp[i] = y[i] + c[s] * k[s - 1][i]; deriv(tmp, t + c[s], k[s]); }
      for (let i = 0; i < L; i++) y[i] += DT / 6 * (k[0][i] + 2 * k[1][i] + 2 * k[2][i] + k[3][i]);
      t += DT;
    }
    function size() {
      W = cv.clientWidth; H = cv.clientHeight; cv.width = W * DPR; cv.height = H * DPR;
      cell = Math.min(W * 0.94 / NX, H * 0.9 / NY); ox = (W - cell * NX) / 2; oy = (H - cell * NY) / 2;
    }
    function draw() {
      const css = getComputedStyle(document.documentElement), pos = css.getPropertyValue('--field-pos'), neg = css.getPropertyValue('--field-neg');
      g.setTransform(DPR, 0, 0, DPR, 0, 0); g.clearRect(0, 0, W, H);
      g.fillStyle = css.getPropertyValue('--lattice'); g.beginPath();
      for (let n = 0; n < N; n++) if (solid[n]) { const x = ox + (n % NX + 0.5) * cell, z = oy + ((n / NX | 0) + 0.5) * cell; g.moveTo(x + cell * 0.2, z); g.arc(x, z, cell * 0.2, 0, 7); }
      g.fill();
      for (let n = 0; n < N; n++) {
        if (!solid[n]) continue;
        const q = 4 * n, amp = Math.sqrt(y[q] ** 2 + y[q + 1] ** 2 + y[q + 2] ** 2 + y[q + 3] ** 2);
        if (amp < 0.03) continue;
        const v = (y[q] + y[q + 2]) / amp, a = Math.min(1, amp * 1.5);
        g.fillStyle = `rgb(${v > 0 ? pos : neg} / ${(a * (0.35 + 0.65 * Math.min(1, Math.abs(v) * 1.2))).toFixed(3)})`;
        g.beginPath(); g.arc(ox + (n % NX + 0.5) * cell, oy + ((n / NX | 0) + 0.5) * cell, cell * (0.2 + 0.32 * Math.min(1, a * 1.3)), 0, 7); g.fill();
      }
    }
    const run = loop(() => { for (let i = 0; i < 4; i++) step(); draw(); });
    const refresh = () => { if (still) { for (let i = 0; i < 900; i++) step(); } draw(); };
    const cut = (i, j, r) => { for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) { const x = i + a, z = j + b, n = z * NX + x; if (x < 0 || z < 0 || x >= NX || z >= NY || Math.hypot(x, z - 3) < 4) continue; solid[n] = 0; y.fill(0, 4 * n, 4 * n + 4); } };
    let down = false, next = 0;
    const at = e => { const b = cv.getBoundingClientRect(); cut(Math.floor((e.clientX - b.left - ox) / cell), Math.floor((e.clientY - b.top - oy) / cell), 1); if (still) draw(); };
    cv.addEventListener('pointerdown', e => { down = true; cv.setPointerCapture(e.pointerId); at(e); });
    cv.addEventListener('pointermove', e => { if (down) at(e); });
    for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, () => { if (down && still) refresh(); down = false; });
    const notches = [[23, 2, 3], [40, 1, 3], [13, 1, 2], [32, 3, 4]];
    $('#notch').addEventListener('click', () => { cut(...notches[next++ % notches.length]); if (still) refresh(); });
    $('#mend').addEventListener('click', () => { solid.fill(1); next = 0; if (still) refresh(); });
    cut(23, 2, 3); next = 1;
    let warm = false;                          // the first steps are computed when the panel first opens
    new ResizeObserver(() => { if (!edge.hidden) { size(); draw(); } }).observe(cv);
    watch(edge, () => { if (!warm) { warm = true; for (let i = 0; i < 260; i++) step(); } size(); if (still) refresh(); else { draw(); run.on(); } }, run.off);
    window.edgeModel = { NX, NY, step, cut, amp: (i, j) => Math.hypot(...y.subarray(4 * (j * NX + i), 4 * (j * NX + i) + 4)) };
  }

  /* 2. Light trapping in a thin silicon cell with a perfect front coating and back
     mirror. Flat: light crosses twice, A = 1 - exp(-2ad). Textured: directions are
     random inside, so A = a / (a + 1/(4 n^2 d)) (Yablonovitch limit, Tiedje's form).
     a (1/cm) and n of silicon at 300 K: Green, tabulated by PVEducation. Photon
     numbers follow a 5778 K black body between 400 and 1100 nm. Every absorbed photon
     leaves one electron and one hole. The electron goes up to the front contact and on
     through the wire and lamp; the hole goes down to the back contact, more slowly.
     No pair recombines inside the silicon, so the current follows the share absorbed.
     The silicon is drawn taller as it gets thicker, on a logarithmic scale.
     A photon is drawn as a wave packet, a wave inside an envelope that rises and falls.
     Ripples are in proportion to the wavelength. In silicon the packet is slower and
     shorter by SLOW; the true factor is n, 3.5 to 5.6, too small to see here. */
  const sun = $('#p-solar');
  if (sun) {
    const cv = $('canvas', sun), g = cv.getContext('2d'), thick = $('#thick'), out = $('#caught'), tOut = $('#thick-out');
    const SI = [[400, 9.52e4, 5.587], [450, 2.55e4, 4.676], [500, 1.11e4, 4.293], [550, 6.39e3, 4.077], [600, 4.14e3, 3.939], [650, 2.81e3, 3.844], [700, 1.9e3, 3.774], [750, 1.3e3, 3.723], [800, 850, 3.681], [850, 535, 3.65], [900, 306, 3.62], [950, 157, 3.592], [1000, 64, 3.57], [1050, 16.3, 3.554], [1100, 3.5, 3.541]];
    const light = SI.map(([l]) => l ** -4 / (Math.exp(14387769 / (l * 5778)) - 1)), total = light.reduce((a, b) => a + b);
    const absorb = (k, um, tex) => { const [, a, n] = SI[k], d = um * 1e-4; return tex ? a / (a + 1 / (4 * n * n * d)) : 1 - Math.exp(-2 * a * d); };
    const share = (um, tex) => SI.reduce((s, _, k) => s + light[k] * absorb(k, um, tex), 0) / total;
    const RGB = ['142 92 255', '84 120 255', '60 214 230', '120 235 90', '255 196 64', '255 104 60', '244 60 56', '214 48 56', '190 44 56', '172 42 56', '156 40 54', '142 38 52', '130 36 50', '120 34 48', '112 32 46'];
    const GLOW = RGB.map((c, k) => `rgb(${c.split(' ').map(v => Math.round(+v + (255 - v) * (k < 7 ? 0.2 : 0.4))).join(' ')})`);      // a little lighter, to show on the dark silicon
    const SLOW = 1.5, LONG = 68, FADE = 200;            // packet length in air and the distance over which escaped light fades, in px
    let um = 2, tex = false, size1 = 1, W = 0, H, x0, x1, y0, y1, dx, dy, fingers = [], teeth, ph = [], hits = [], free = [], holes = [], wire = [], drawnUm = um, shown = SI.map((_, k) => absorb(k, um, tex)), last = 0, due = 0;
    const pick = () => { let r = Math.random() * total, k = 0; while (k < 14 && (r -= light[k]) > 0) k++; return k; };
    const scatter = () => { const c = Math.sqrt(Math.random()), a = Math.random() * 2 * Math.PI; return [Math.sqrt(1 - c * c) * Math.cos(a), Math.max(c, 0.04)]; };
    const spawn = x => { for (const f of fingers) if (Math.abs(x - f) < 5) x = f + (x < f ? -5 : 5); ph.push({ k: pick(), x, y: -Math.random() * 40, dx: 0, dy: 1, left: Infinity, t: 0, out: 0, trail: [] }); const p = ph[ph.length - 1]; p.trail.push([x, p.y - LONG, -LONG], [x, p.y, 0]); };
    function size() {
      W = cv.clientWidth; H = cv.clientHeight; cv.width = W * DPR; cv.height = H * DPR;
      x0 = Math.max(34, W * 0.06); x1 = W * 0.5; dx = W * 0.045; dy = H * 0.085; y1 = H * 0.86; ph = []; hits = []; free = []; holes = []; wire = []; size1 = W < 560 ? 0.72 : 1;
      const pitch = (x1 - x0) / 5; fingers = [0, 1, 2, 3, 4].map(i => x0 + (i + 0.5) * pitch); teeth = 5 * (pitch > 50 ? 4 : 2);
      y0 = surface(); drawnUm = um;
    }
    const surface = () => { const lo = Math.max(48, H * 0.16), hi = H * (H < 400 ? 0.46 : 0.52); return y1 - lo - (hi - lo) * Math.log10(um) / 2; };
    // A new thickness moves the surface; light already inside keeps its place in the silicon
    function regrow() {
      const old = y1 - y0, now = y1 - surface(), f = now / old; y0 = y1 - now;
      for (const p of ph) { for (const q of p.trail) q[1] = q[1] > y1 - old - 0.01 && p.left < Infinity ? y1 - (y1 - q[1]) * f : Math.min(q[1], y0 - 1); if (p.left < Infinity) { p.y = y1 - (y1 - p.y) * f; p.left *= f * drawnUm / um; } else p.y = Math.min(p.y, y0 - 1); }
      for (const e of [...hits, ...free, ...holes]) e.y = y1 - (y1 - e.y) * f;
      drawnUm = um;
    }
    // The front of one photon moves on by s, in pixels of air. The silicon is y1 - y0 pixels high.
    function move(p, s) {
      while (s > 0 && !p.gone) {
        const inside = p.left < Infinity, edge = p.dy > 0 ? (inside ? y1 : y0) : (inside ? y0 : -LONG - 10), slow = inside ? SLOW : 1;
        // travel is measured in the plane of the picture; the free path is counted along the ray in depth
        const toEdge = Math.abs((edge - p.y) / p.dy), go = Math.min(s / slow, toEdge, p.left);
        p.x += p.dx * go; p.y += p.dy * go; s -= go * slow; p.t += go * slow; if (inside) p.left -= go; else if (p.dy < 0 && (p.out += go) > FADE) p.gone = true;
        if (inside && p.x < x0 + 4) { p.x = 2 * (x0 + 4) - p.x; p.dx = Math.abs(p.dx); } if (inside && p.x > x1 - 4) { p.x = 2 * (x1 - 4) - p.x; p.dx = -Math.abs(p.dx); }
        p.trail.push([p.x, p.y, p.t]); while (p.trail.length > 2 && p.trail[1][2] < p.t - LONG) p.trail.shift();
        if (inside && p.left <= 1e-6) { p.gone = true; hits.push({ x: p.x, y: p.y, k: p.k, t: 1 }); free.push({ x: p.x, y: p.y }); holes.push({ x: p.x, y: p.y, t: 1 }); }
        else if (go === toEdge && !p.gone) {
          if (!inside && p.dy > 0) { p.left = -Math.log(Math.random()) / (SI[p.k][1] * um * 1e-4) * (y1 - y0); if (tex) [p.dx, p.dy] = scatter(); }
          else if (!inside) p.gone = true;
          else if (p.dy > 0) p.dy = -p.dy;
          else if (!tex || Math.random() < 1 / SI[p.k][2] ** 2) { p.left = Infinity; if (tex) { const [a, c] = scatter(); p.dx = a * 0.6; p.dy = -c; } }
          else [p.dx, p.dy] = scatter();
        }
      }
    }
    function advance(dt) {
      for (due += dt * 12; due > 1; due--) if (ph.length < 60) spawn(x0 + 8 + Math.random() * (x1 - x0 - 16));
      for (const p of ph) move(p, dt * 330);
      ph = ph.filter(p => !p.gone); for (const h of hits) h.t -= dt * 2.2; hits = hits.filter(h => h.t > 0);
      for (const e of free) { const f = fingers.reduce((a, b) => Math.abs(b - e.x) < Math.abs(a - e.x) ? b : a), s = Math.min(1, dt * 130 / Math.max(e.y - y0, 1)); e.x += (f - e.x) * s; e.y -= dt * 130; }
      // At the front contact the electron joins the wire; `at` is how far it has come along it
      free = free.filter(e => e.y > y0 - 2 || (wire.push({ x: e.x, at: 0 }), false));
      for (const e of wire) e.at += dt * 120; wire = wire.filter(e => !e.done);
      for (const h of holes) { if (h.y < y1 - 5) h.y = Math.min(y1 - 5, h.y + dt * 85); else h.t -= dt * 3; } holes = holes.filter(h => h.t > 0);
      SI.forEach((_, k) => { shown[k] += (absorb(k, um, tex) - shown[k]) * Math.min(1, dt * 7); });
    }
    // The packet lies along the path its front has taken, so it bends where the light turned
    function packet(p) {
      const long = LONG * size1, wave = SI[p.k][0] * 0.02 * size1; let i = p.trail.length - 1; g.beginPath();
      for (let d = 0; d <= long; d += 1.2) {
        while (i > 1 && p.trail[i - 1][2] > p.t - d) i--;
        const [ax, ay, at] = p.trail[i - 1], [bx, by, bt] = p.trail[i], f = bt > at ? (p.t - d - at) / (bt - at) : 1, l = Math.hypot(bx - ax, by - ay) || 1;
        const a = 9.5 * size1 * Math.sin(Math.PI * d / long) ** 1.6 * Math.sin(2 * Math.PI * (d - long / 2) / wave + Math.PI / 2), x = ax + (bx - ax) * f - (by - ay) / l * a, y = ay + (by - ay) * f + (bx - ax) / l * a;
        d ? g.lineTo(x, y) : g.moveTo(x, y);
      }
      g.globalAlpha = Math.max(0, 1 - p.out / FADE); g.lineWidth = 4; g.strokeStyle = 'rgb(5 22 45 / 0.45)'; g.stroke(); g.lineWidth = 2; g.strokeStyle = GLOW[p.k]; g.stroke(); g.globalAlpha = 1;
    }
    function draw() {
      if (!W) return;
      g.setTransform(DPR, 0, 0, DPR, 0, 0); g.clearRect(0, 0, W, H);
      const face = (c, ...q) => { g.fillStyle = c; g.beginPath(); q.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); };
      const top = (x, z, up = 0) => [x + dx * z, y0 - dy * z - up];       // a point on the upper face, z from the front (0) to the back (1)
      const small = W < 560, s = share(um, tex), mid = (x0 + x1) / 2, ry = H * 0.12, sum = (x1 - x0) / teeth, junction = y0 + Math.max(19, (y1 - y0) * 0.17);
      const write = (say, x, y, c = '#fff', al = 'left') => { g.textAlign = al; g.lineWidth = 4; g.lineJoin = 'round'; g.strokeStyle = 'rgb(5 22 45 / 0.6)'; g.strokeText(say, x, y); g.fillStyle = c; g.fillText(say, x, y); };
      g.font = `400 ${small ? 14 : 15}px "Libertinus Sans", sans-serif`;
      // The sun, half in the picture
      const glow = g.createRadialGradient(mid, 0, ry * 0.6, mid, 0, ry * 3); glow.addColorStop(0, 'rgb(255 206 68 / 0.5)'); glow.addColorStop(1, 'rgb(255 206 68 / 0)'); g.fillStyle = glow; g.fillRect(0, 0, x1 + dx * 2, ry * 3);
      g.fillStyle = '#ffce44'; g.beginPath(); g.arc(mid, 0, ry, 0, 7); g.fill();
      g.strokeStyle = '#ffce44'; g.lineWidth = 3; g.lineCap = 'round'; for (let i = 1; i < 8; i++) { const c = Math.cos(i * Math.PI / 8), d = Math.sin(i * Math.PI / 8); g.beginPath(); g.moveTo(mid + c * ry * 1.2, d * ry * 1.2); g.lineTo(mid + c * ry * 1.45, d * ry * 1.45); g.stroke(); }
      // The cell: upper face, right side, then the cut through it with its two layers
      face('#2766b8', top(x0, 0), top(x0, 1), top(x1, 1), top(x1, 0));
      if (tex) for (let i = 0; i < teeth; i++) { const a = x0 + i * sum, m = a + sum / 2; face('#4486d6', top(a, 0), top(a, 1), top(m, 1, 11), top(m, 0, 11)); face('#1b4d92', top(m, 0, 11), top(m, 1, 11), top(a + sum, 1), top(a + sum, 0)); }
      face('#142d50', [x1, y0], [x1 + dx, y0 - dy], [x1 + dx, y1 - dy], [x1, y1]);
      face('#9aa8ba', [x1, y1], [x1 + dx, y1 - dy], [x1 + dx, y1 - dy + 7], [x1, y1 + 7]);
      const edge = [[x0, y0]]; for (let i = 0; tex && i < teeth; i++) edge.push([x0 + (i + 0.5) * sum, y0 - 11], [x0 + (i + 1) * sum, y0]);
      face('#2f6aa6', ...edge, [x1, y0], [x1, junction], [x0, junction]);
      face('#1b3b66', [x0, junction], [x1, junction], [x1, y1], [x0, y1]);
      g.strokeStyle = '#74def2'; g.lineWidth = 1.5; g.setLineDash([5, 4]); g.beginPath(); g.moveTo(x0, junction); g.lineTo(x1, junction); g.stroke(); g.setLineDash([]);
      g.beginPath(); edge.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.lineTo(x1, y0); g.stroke();
      g.fillStyle = '#d5dde8'; g.fillRect(x0, y1, x1 - x0, 7);
      // Metal lines on the upper face: five fingers and the bar that joins them
      const up = tex ? 13 : 3; for (const f of fingers) { face('#c3cedb', top(f - 2.5, 0, up), top(f - 2.5, 1, up), top(f + 2.5, 1, up), top(f + 2.5, 0, up)); }
      face('#eef2f7', top(x0 + 3, 0.4, up), top(x0 + 3, 0.62, up), top(x1 - 3, 0.62, up), top(x1 - 3, 0.4, up));
      g.lineCap = g.lineJoin = 'round'; for (const p of ph) packet(p);
      for (const h of hits) { g.fillStyle = `rgb(255 220 120 / ${h.t.toFixed(2)})`; g.beginPath(); g.arc(h.x, h.y, 2 + 5 * h.t, 0, 7); g.fill(); }
      // Electrons are filled and carry a minus; holes are rings with a plus
      const cr = small ? 3.6 : 4.6, sign = (x, y, plus) => { g.beginPath(); g.moveTo(x - cr * 0.5, y); g.lineTo(x + cr * 0.5, y); if (plus) { g.moveTo(x, y - cr * 0.5); g.lineTo(x, y + cr * 0.5); } g.stroke(); };
      const electron = (x, y) => { g.fillStyle = '#8fe6ff'; g.beginPath(); g.arc(x, y, cr, 0, 7); g.fill(); g.strokeStyle = '#05162d'; g.lineWidth = 1.4; g.stroke(); sign(x, y); };
      const hole = (x, y) => { g.fillStyle = '#1b3b66'; g.beginPath(); g.arc(x, y, cr, 0, 7); g.fill(); g.strokeStyle = '#ffb27a'; g.lineWidth = 1.4; g.stroke(); sign(x, y, true); };
      for (const h of holes) { g.globalAlpha = Math.max(0, h.t); hole(h.x, h.y); } g.globalAlpha = 1;
      for (const e of free) electron(e.x, e.y);
      g.fillStyle = '#eef2f7'; for (const f of fingers) g.fillRect(f - 2.5, y0 - up, 5, up);
      // The wire: electrons go along a finger and the bar, leave the cell, pass the lamp and return at the back
      const lx = W * 0.59, [bx, by] = top(x1 - 4, 0.51, up), wy = y1 + 3.5, ly = (by + wy) / 2, lr = Math.min(19, (wy - by) * 0.24), way = [[bx, by], [lx, by], [lx, wy], [x1, wy]];
      g.strokeStyle = '#d98e4a'; g.lineWidth = 2.5; g.lineJoin = 'round'; g.beginPath(); way.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke();
      for (const e of wire) {
        const all = [top(e.x, 0, up), top(e.x, 0.51, up), ...way, [(x0 + x1) / 2, wy]]; let d = e.at, i = 1, l;
        for (; i < all.length && d > (l = Math.hypot(all[i][0] - all[i - 1][0], all[i][1] - all[i - 1][1])); i++) d -= l;
        if (i === all.length) e.done = true; else if (l) electron(all[i - 1][0] + (all[i][0] - all[i - 1][0]) * d / l, all[i - 1][1] + (all[i][1] - all[i - 1][1]) * d / l);
      }
      const lit = Math.max(0.08, Math.min(1, (s - 0.25) / 0.65)), halo = g.createRadialGradient(lx, ly, lr * 0.5, lx, ly, lr * 2.6); halo.addColorStop(0, `rgb(255 214 90 / ${(0.75 * lit).toFixed(2)})`); halo.addColorStop(1, 'rgb(255 214 90 / 0)'); g.fillStyle = halo; g.beginPath(); g.arc(lx, ly, lr * 2.6, 0, 7); g.fill();
      g.fillStyle = '#05162d'; g.beginPath(); g.arc(lx, ly, lr, 0, 7); g.fill(); g.fillStyle = `rgb(255 214 90 / ${lit.toFixed(2)})`; g.fill(); g.strokeStyle = '#eef2f7'; g.lineWidth = 2; g.stroke();
      g.strokeStyle = lit > 0.45 ? '#7a4a00' : '#ffe9a8'; g.beginPath(); g.moveTo(lx, ly - lr); for (let i = 0; i < 5; i++) g.lineTo(lx + (i % 2 ? -1 : 1) * lr * 0.4, ly + (i - 2) * lr * 0.26); g.lineTo(lx, ly + lr); g.stroke();
      // Names, and the thickness as on an engineering drawing
      write(small ? 'n-type' : 'n-type silicon', x0 + 8, junction - 5); write(small ? 'p-type' : 'p-type silicon', x0 + 8, y1 - 9);
      write(small ? 'Front contact' : 'Front contact (metal lines)', x0 + dx, y0 - dy - up - 8, '#cfdcec'); write('Back contact', x0, y1 + 23, '#cfdcec');
      const kx = W * 0.63 - g.measureText('Electron').width - g.measureText('Hole').width - 4 * cr - 24; electron(kx, y1 + 18); write('Electron', kx + cr + 5, y1 + 23, '#cfdcec'); const hx = kx + cr * 2 + g.measureText('Electron').width + 18; hole(hx, y1 + 18); write('Hole', hx + cr + 5, y1 + 23, '#cfdcec');
      const mx = x0 - 10; g.strokeStyle = '#cfdcec'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(mx, y0); g.lineTo(mx, y1); for (const [y, d] of [[y0, 6], [y1, -6]]) { g.moveTo(mx - 4, y + d); g.lineTo(mx, y); g.lineTo(mx + 4, y + d); } g.stroke();
      g.save(); g.translate(mx - 8, (y0 + y1) / 2); g.rotate(-Math.PI / 2); write(tOut.textContent, 0, 0, '#fff', 'center'); g.restore();
      // Right: how much of each colour is absorbed
      const gx = W * 0.66, gw = W * 0.29, bw = gw / 15, y2 = H * 0.24;
      g.fillStyle = '#fff'; g.textAlign = 'left'; g.fillText('Absorbed', gx, y2 - 14);
      SI.forEach((_, k) => { const x = gx + k * bw, h = y1 - y2; g.fillStyle = 'rgb(255 255 255 / 0.1)'; g.fillRect(x, y2, bw - 2, h); g.fillStyle = `rgb(${RGB[k]})`; g.fillRect(x, y1 - h * shown[k], bw - 2, h * shown[k]); });
      g.fillStyle = '#cfdcec'; g.fillText('Blue', gx, y1 + 23); g.textAlign = 'right'; g.fillText('Infrared', gx + gw, y1 + 23);
    }
    const run = loop(t => { const dt = Math.min(0.05, (t - (last || t)) / 1000); last = t; advance(dt); draw(); });
    const settle = () => { if (still) { ph = []; hits = []; free = []; holes = []; wire = []; for (let i = 0; i < 170; i++) advance(0.03); draw(); } };
    const set = () => { um = 10 ** +thick.value; if (W) regrow(); tOut.textContent = `${um < 10 ? um.toFixed(1) : Math.round(um)} \u00b5m`; thick.setAttribute('aria-valuetext', tOut.textContent.replace('\u00b5m', 'micrometres')); out.textContent = Math.round(100 * share(um, tex)) + '%'; settle(); };
    thick.addEventListener('input', set);
    sun.addEventListener('change', e => { if (e.target.name === 'face') { tex = e.target.value === 'textured'; set(); } });
    cv.addEventListener('pointerdown', e => { const x = e.clientX - cv.getBoundingClientRect().left; if (x < x1 + dx) for (let i = 0; i < 8; i++) spawn(Math.max(x0 + 8, Math.min(x1 - 8, x + (Math.random() - 0.5) * 50))); });
    set(); new ResizeObserver(() => { if (!sun.hidden) { size(); set(); draw(); } }).observe(cv);
    watch(sun, () => { size(); set(); draw(); if (!still) run.on(); }, () => { run.off(); last = 0; });
    // For checking the drawn photons against the formula
    window.solarModel = { absorb, share, trial: (k, d, t, n) => { const keep = [um, tex]; um = d; tex = t; let hit = 0; for (let i = 0; i < n; i++) { const p = { k, x: (x0 + x1) / 2, y: y0 - 1, dx: 0, dy: 1, left: Infinity, t: 0, out: 0, trail: [] }, h = hits.length; move(p, 1e7); hit += hits.length - h; } [um, tex] = keep; hits = []; free = []; holes = []; return hit / n; } };
  }

  /* 3. Phased array: isotropic elements half a wavelength apart, each delayed so
     that the waves add up towards the chosen angle. */
  const arr = $('#p-array');
  if (arr) {
    const cv = $('canvas', arr), g = cv.getContext('2d'), range = $('#aim'), out = $('#aim-out');
    let w, h, S = 0, n = 8, angle = +range.value, shown = angle, phase = 0, tables, img, W, H;
    const LAMBDA = 26;                          // CSS pixels
    function size() {
      W = cv.clientWidth; H = cv.clientHeight; if (!W || !H) return;
      S = Math.min(0.6, 520 / W); w = Math.round(W * S); h = Math.round(H * S);
      cv.width = w; cv.height = h; img = g.createImageData(w, h); build();
    }
    const elem = i => W / 2 + (i - (n - 1) / 2) * LAMBDA / 2;
    function build() {
      tables = Array.from({ length: n }, (_, i) => {
        const re = new Float32Array(w * h), im = new Float32Array(w * h), x0 = elem(i), y0 = H - 26;
        for (let r = 0, k = 0; r < h; r++) for (let c = 0; c < w; c++, k++) {
          const d = Math.hypot((c + 0.5) / S - x0, (r + 0.5) / S - y0), a = 1 / Math.sqrt(Math.max(d, 6)), p = 2 * Math.PI * d / LAMBDA;
          re[k] = a * Math.cos(p); im[k] = a * Math.sin(p);
        }
        return [re, im];
      });
    }
    function draw() {
      if (!S) return;
      const px = new Uint32Array(img.data.buffer), L = w * h, sum = new Float32Array(L), s = Math.sin(shown * Math.PI / 180);
      for (let i = 0; i < n; i++) {
        const p = Math.PI * (i - (n - 1) / 2) * s - phase, c = Math.cos(p), q = Math.sin(p), [re, im] = tables[i];
        for (let k = 0; k < L; k++) sum[k] += re[k] * c - im[k] * q;
      }
      const gain = 11 / n, top = (H - 26) * S;
      for (let r = 0, k = 0; r < h; r++) for (let c = 0; c < w; c++, k++) {
        const v = r > top ? 0 : sum[k] * gain, a = Math.min(1, Math.abs(v));
        px[k] = (Math.round(a * 235) << 24 | (v > 0 ? 0xf2de74 : 0x5c60ec)) >>> 0;   // ABGR
      }
      g.putImageData(img, 0, 0);
      const bar = $('.elements', arr);
      if (bar.childElementCount !== n) bar.innerHTML = '<i></i>'.repeat(n);
      bar.style.width = n * LAMBDA / 2 + 'px';
    }
    const label = () => { const d = Math.round(angle); out.textContent = d === 0 ? 'straight ahead' : `${Math.abs(d)}\u00b0 ${d < 0 ? 'left' : 'right'}`; range.setAttribute('aria-valuetext', out.textContent); };
    const run = loop(() => { shown += (angle - shown) * 0.14; phase += 0.09; draw(); });
    const aim = a => { angle = Math.max(-60, Math.min(60, a)); range.value = Math.round(angle); label(); if (still) { shown = angle; draw(); } };
    range.addEventListener('input', () => aim(+range.value));
    cv.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' || e.buttons) { const b = cv.getBoundingClientRect(); aim(Math.atan2(e.clientX - b.left - W / 2, Math.max(20, H - 26 - (e.clientY - b.top))) * 180 / Math.PI); } });
    cv.addEventListener('pointerdown', e => { const b = cv.getBoundingClientRect(); aim(Math.atan2(e.clientX - b.left - W / 2, Math.max(20, H - 26 - (e.clientY - b.top))) * 180 / Math.PI); });
    arr.addEventListener('change', e => { if (e.target.name === 'count') { n = +e.target.value; build(); draw(); } });
    new ResizeObserver(() => { if (!arr.hidden) { size(); draw(); } }).observe(cv); label();
    window.beam = { aim, W: () => W, H: () => H, S: () => S, LAMBDA, field: (a, r) => { let re = 0, im = 0; const s = Math.sin(angle * Math.PI / 180), X = W / 2 + r * Math.sin(a), Y = H - 26 - r * Math.cos(a); for (let i = 0; i < n; i++) { const d = Math.hypot(X - elem(i), Y - (H - 26)), p = 2 * Math.PI * d / LAMBDA + Math.PI * (i - (n - 1) / 2) * s; re += Math.cos(p); im += Math.sin(p); } return Math.hypot(re, im) / n; } };
    watch(arr, () => { if (!S || W !== cv.clientWidth || H !== cv.clientHeight) size(); draw(); if (!still) run.on(); }, run.off);
  }

  /* 4. Full adder from the book: two half adders and an OR gate. */
  const book = $('#p-books');
  if (book) {
    const b = [...book.querySelectorAll('[data-in]')], v = { a: 1, b: 1, c: 0 };
    const draw = () => {
      const x = v.a ^ v.b, s = x ^ v.c, p = v.a & v.b, q = x & v.c, o = p | q, net = { ...v, x, s, p, q, o };
      for (const e of book.querySelectorAll('[data-net]')) e.classList.toggle('hot', !!net[e.dataset.net]);
      for (const e of b) { e.setAttribute('aria-pressed', !!v[e.dataset.in]); $('b', e).textContent = v[e.dataset.in]; }
      $('#sum').textContent = `${v.a} + ${v.b} + ${v.c} = ${o}${s} in binary`;
    };
    for (const e of b) e.addEventListener('click', () => { v[e.dataset.in] ^= 1; draw(); });
    draw();
  }

  /* 5. The cover of the quantum computing book, drawn by qc-cover.js (the author's
     cover film): one photon, two paths, and a chance sin^2(phase/2) of detector 1. */
  const qc = $('#p-quantum');
  if (qc && window.QCCover) {
    const F = window.QCCover, box = $('.qc-cover', qc), range = $('#phase'), out = $('#phase-out'), say = $('#qc-say'), bars = [...qc.querySelectorAll('.det')];
    let deg = 90, n = [0, 0], job = 0;
    const paint = (t, hit, stream) => { box.innerHTML = F.frame(t, hit, deg, F.name(deg), stream); };
    function tally(text) {
      const p = [1 - F.p1(deg), F.p1(deg)], all = n[0] + n[1];
      bars.forEach((b, i) => { $('i', b).style.width = all ? 100 * n[i] / all + '%' : 0; $('u', b).style.left = 100 * p[i] + '%'; $('b', b).textContent = n[i]; });
      if (text) say.textContent = text;
    }
    const chance = () => `The mark shows the predicted chance: ${Math.round(100 * F.p1(deg))}% for detector 1.`;
    function film(hit) {                       // one photon, from the wire to the click
      const me = ++job; let t = 1.5, before = performance.now(), drawn = 0;
      const end = () => { n[hit]++; tally(`Detector ${hit} clicked. ${chance()}`); };
      if (still) { paint(F.END, hit); return end(); }
      say.textContent = 'The photon takes both paths at once.';
      let counted = false;
      requestAnimationFrame(function tick(now) {
        if (me !== job) return;
        t = F.next(t, now - before); before = now;
        if (now - drawn > 30 || t >= F.END) { drawn = now; paint(t, hit); }
        if (!counted && t > 7.95) { counted = true; end(); }
        if (t < F.END) requestAnimationFrame(tick);
      });
    }
    const draw1 = () => +(Math.random() < F.p1(deg));
    $('#one').addEventListener('click', () => film(draw1()));
    $('#hundred').addEventListener('click', () => {
      const me = ++job, all = Array.from({ length: 100 }, draw1); n = [0, 0]; tally('Sending 100 photons, one at a time.');
      const done = () => { paint(6.1, 0); tally(`${n[1]} of 100 reached detector 1. ${chance()}`); };
      if (still) { for (const k of all) n[k]++; return done(); }
      F.many(all, { alive: () => me === job, arrive: (k, d) => { n[d] += k; tally(); }, paint: (t, s) => paint(t, 0, s), done });
    });
    range.addEventListener('input', () => { job++; deg = +range.value; n = [0, 0]; out.textContent = F.name(deg); range.setAttribute('aria-valuetext', `${deg} degrees`); paint(6.1, 0); tally(chance()); });
    out.textContent = F.name(deg); paint(F.END, 1); tally(chance());
    watch(qc, () => { if (!still) film(draw1()); }, () => { job++; paint(F.END, 1); });
    window.qcDemo = { counts: () => n };
  }

  /* 6. MAVILERA: its animated logo and the design editor of its front page. On a wide
     screen they stand side by side, so the editor starts sooner. States,
     words and timing are the author's (MAVILERA, Apache License 2.0): in each step a
     wire grows to its port, or the part slides in, and then the edited drawing shows. */
  const mav = $('#p-mavilera');
  if (mav) {
    const STEPS = [["Start","The path for jalr is missing: the target adder has no input.","2 errors",{}],["Step 1 of 5","Add a multiplexer in front of the adder.","5 errors · 1 warning",{"add":"M86,62L110,74V118L86,130Z"}],["Step 2 of 5","Wire the PC to input 0.","4 errors · 1 warning",{"wire":"M82,0V54H80V86H86"}],["Step 3 of 5","Wire the register value to input 1.","3 errors · 1 warning",{"wire":"M66,106H86"}],["Step 4 of 5","Wire the output to the adder.","2 errors",{"wire":"M110,96H132"}],["Step 5 of 5","Connect the select signal. The checks find no problems.","No problems",{"wire":"M98,144V124"}]];
    const wide = matchMedia('(min-width: 60.01rem)'), STEP = 1900, NS = 'http://www.w3.org/2000/svg', box = $('.edit', mav), pics = [...box.children], bar = $('.step', mav);
    const make = (n, a, to) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); to.append(e); return e; };
    let t0 = 0, at = -1, intro = 0;
    const show = (k, pic) => { pics.forEach((e, i) => e.classList.toggle('on', i === pic)); const [w, say, checks] = STEPS[k]; $('b', bar).textContent = w; $('span', bar).textContent = say; $('i', bar).textContent = STEPS[pic][2]; $('i', bar).classList.toggle('ok', pic === 5); };
    const clear = () => $('svg', box)?.remove();
    function frame(t) {
      mav.classList.toggle('opening', t < 0);
      const k = Math.max(0, Math.min(5, Math.floor(t / STEP))), d = STEPS[k][3], f = (t / STEP - k) / 0.62;
      if (k !== at) { clear(); at = k; show(k, d.wire || d.add ? k - 1 : k); if (d.wire || d.add) { const s = make('svg', { viewBox: '-26 -138 548 306' }, box); make('path', { d: d.wire || d.add, class: d.add ? 'part' : 'wire' }, s); if (d.wire) make('circle', { r: 5 }, s); } }
      const s = $('svg', box); if (!s) return;
      if (f >= 1) { clear(); return show(k, k); }
      const e = 1 - (1 - f) ** 2, path = s.firstChild;
      if (d.wire) { const l = path.getTotalLength(), q = path.getPointAtLength(l * e); path.style.strokeDasharray = `${l * e} ${l}`; s.lastChild.setAttribute('cx', q.x); s.lastChild.setAttribute('cy', q.y); }
      else path.setAttribute('transform', `translate(${(1 - e) * 330} ${(1 - e) * -20})`);
    }
    const run = loop(now => { t0 ||= now; const t = now - t0 - intro; frame(t); if (t > 6 * STEP) run.off(); });
    const start = skip => { run.off(); at = -1; t0 = 0; intro = skip ? 0 : wide.matches ? 800 : 2700; run.on(); };
    show(5, 5);
    $('.pic', mav).addEventListener('click', () => { if (!still) start(true); });
    watch(mav, () => { if (!still) start(false); }, () => { run.off(); clear(); at = -1; show(5, 5); mav.classList.remove('opening'); });
  }

  /* 7. SIMILERA: the board of its front page. Patterns and timing from the author's
     site/build of SIMILERA (Apache License 2.0). Bit i lights LD i; switches invert. */
  const lab = $('#p-similera');
  if (lab) {
    const all = q => [...lab.querySelectorAll(q)], leds = [], say = $('#board-say'), digits = all('.digit'), buttons = all('.btnp');
    for (const e of all('.led')) leds[+e.dataset.i] = e;
    const MODES = {
      C: ['BTNC: centre out', 110, 0x0180, n => 1 << 7 - n % 8 | 1 << 8 + n % 8], L: ['BTNL: run left', 80, 0x0007, n => { const v = 7 << n % 16; return v | v >> 16; }],
      R: ['BTNR: run right', 80, 0xE000, n => { const v = 7 << 15 - n % 16; return v | v >> 16; }], U: ['BTNU: binary count', 140, 0x00A5, n => n],
      D: ['BTND: fill and empty', 70, 0x00FF, n => { const k = n % 32; return k <= 16 ? (1 << k) - 1 : 0xFFFF ^ (1 << k - 16) - 1; }] };
    let mode = 'C', sws = 0, step = 0, timer = 0, on = false;
    const paint = () => { const v = (still ? MODES[mode][2] : MODES[mode][3](step)) ^ sws; leds.forEach((e, i) => e.classList.toggle('lit', !!(v >> i & 1))); };
    const run = () => { clearInterval(timer); step = 0; paint(); if (on && !still) timer = setInterval(() => { step = step + 1 & 0xFFFF; paint(); }, MODES[mode][1]); };
    const press = e => { mode = e.dataset.b; for (const x of buttons) x.setAttribute('aria-pressed', x === e); run(); };
    const wire = (e, act) => { const go = () => { lab.classList.add('tried'); act(e); }; e.addEventListener('click', go); e.addEventListener('keydown', v => { if (v.key === 'Enter' || v.key === ' ') { v.preventDefault(); go(); } }); };
    for (const e of buttons) wire(e, () => { press(e); say.textContent = MODES[mode][0]; });
    for (const e of all('.sw')) wire(e, () => { const up = e.getAttribute('aria-checked') !== 'true'; e.setAttribute('aria-checked', up); sws ^= 1 << e.dataset.i; say.textContent = `${e.getAttribute('aria-label')} ${up ? 'on' : 'off'}`; paint(); });
    press(buttons.find(e => e.dataset.b === 'C'));
    watch(lab, () => {
      on = true; run();
      if (!still) for (const d of digits) { d.classList.add('wait'); setTimeout(() => d.classList.remove('wait'), 250 + 160 * d.dataset.i); }   // the name appears digit by digit
    }, () => { on = false; clearInterval(timer); });
  }

  /* 8. The two books: drag or use the arrow keys to turn them. A click plays the cover
     again. When a book comes into view it turns once from its page edges to its spine. */
  for (const b of document.querySelectorAll('.book3d')) {
    const REST = 30; let a = REST, drag = null, t0 = 0;
    const set = x => { a = Math.max(-50, Math.min(60, x)); b.style.setProperty('--turn', a.toFixed(1) + 'deg'); b.setAttribute('aria-valuenow', Math.round(a)); b.setAttribute('aria-valuetext', a > 12 ? 'spine showing' : a < -12 ? 'page edges showing' : 'front cover'); };
    const turn = loop(now => { t0 ||= now; const f = Math.min(1, (now - t0) / 1500), e = 1 - (1 - f) ** 3; set(-38 + (REST + 38) * e); if (f === 1) turn.off(); });
    b.addEventListener('pointerdown', e => { turn.off(); drag = { x: e.clientX, a, moved: false }; b.setPointerCapture(e.pointerId); });
    b.addEventListener('pointermove', e => { if (!drag) return; const d = e.clientX - drag.x; if (Math.abs(d) > 4) drag.moved = true; if (drag.moved) set(drag.a + d * 0.45); });
    b.addEventListener('pointerup', () => { if (drag && !drag.moved) (b.querySelector('img.plays') || $('#one', b.closest('.panel')))?.click(); drag = null; });
    b.addEventListener('pointercancel', () => { drag = null; });
    b.addEventListener('keydown', e => { const d = { ArrowLeft: -10, ArrowRight: 10 }[e.key]; if (d) { e.preventDefault(); turn.off(); set(a + d); } });
    set(REST);
    watch(b.closest('.panel'), () => { if (!still) { t0 = 0; turn.on(); } }, () => { turn.off(); set(REST); });
  }

  /* 9. The hexaflake patch antenna. Level 0 is a hexagon; each level replaces every
     hexagon with seven of a third the size: one in the middle, six at its corners.
     So per level: 7 times the hexagons, 7/9 of the metal, 7/3 of the edge. */
  /* Radiation patterns of levels 0 to 2, simulated at about 1.58 GHz in the MSc thesis
     (BUET, 2011). Directivity in tenths of a dB, read off Figs 8.2, 8.5 and 8.8 every
     5 degrees from straight up to straight down, at phi = 0, 90, 180 and 270 degrees.
     Between these four cuts the surface is interpolated. The thesis has no level 3. */
  const PATTERN = [
      ['-394 -374 -384 -195 18 32 38 42 43 42 39 33 27 20 14 7 -1 -9 -16 -24 -30 -36 -42 -48 -54 -59 -63 -64 -62 -60 -59 -61 -70 -83 -112 -364 -387', '-394 -374 -384 -195 18 32 38 42 43 42 39 33 27 20 14 7 -1 -9 -16 -24 -30 -36 -42 -48 -54 -59 -63 -64 -62 -60 -59 -61 -70 -83 -112 -364 -387', '-394 -374 -384 -195 18 31 38 42 42 40 38 32 26 20 12 5 -3 -9 -17 -24 -30 -36 -42 -47 -53 -57 -61 -62 -62 -60 -60 -63 -71 -88 -119 -189 -387', '-394 -374 -384 -195 18 31 38 42 42 40 38 32 26 20 12 5 -3 -9 -17 -24 -30 -36 -42 -47 -53 -57 -61 -62 -62 -60 -60 -63 -71 -88 -119 -189 -387'],
      ['-132 -133 -84 -48 -25 -9 2 9 13 14 14 14 11 8 4 -1 -4 -10 -15 -20 -25 -31 -37 -43 -50 -57 -64 -72 -80 -90 -101 -114 -131 -155 -190 -262 -324', '-132 -97 -57 -28 -9 4 14 20 22 24 25 24 20 17 14 10 6 0 -5 -11 -14 -21 -26 -32 -38 -46 -53 -62 -70 -80 -93 -106 -123 -148 -183 -240 -324', '-132 -81 -45 -21 -3 8 16 21 24 24 24 22 19 16 11 6 2 -2 -7 -13 -18 -23 -28 -33 -39 -44 -52 -58 -67 -75 -86 -98 -115 -135 -167 -217 -324', '-132 -100 -58 -30 -11 3 13 18 21 22 22 22 19 16 14 10 5 1 -4 -10 -15 -20 -25 -31 -39 -47 -53 -61 -69 -78 -90 -101 -118 -138 -167 -217 -324'],
      ['-105 -148 -119 -76 -47 -26 -13 -4 2 5 7 6 4 2 -1 -5 -10 -14 -20 -25 -31 -36 -42 -49 -56 -64 -71 -79 -88 -100 -112 -127 -147 -177 -230 -263 -243', '-105 -95 -72 -51 -34 -21 -11 -7 -2 0 0 0 -2 -4 -8 -11 -15 -19 -23 -28 -34 -39 -42 -47 -54 -60 -67 -75 -83 -91 -101 -113 -126 -142 -166 -195 -243', '-105 -63 -34 -14 1 11 17 22 24 24 24 22 19 15 11 6 2 -3 -8 -13 -19 -25 -30 -36 -41 -48 -54 -62 -69 -77 -87 -96 -110 -127 -149 -182 -243', '-105 -89 -65 -44 -28 -16 -8 -2 2 4 4 3 1 -1 -5 -9 -14 -18 -23 -28 -34 -40 -46 -53 -60 -68 -76 -86 -96 -108 -123 -140 -159 -187 -222 -246 -243']].map(l => l.map(c => c.split(' ').map(v => v / 10)));
  const flake = $('#flake');
  if (flake) {
    const panel = flake.closest('.panel'), say = $('#flake-say'), S3 = Math.sqrt(3) / 2, dirs = [[1, 0], [0.5, S3], [-0.5, S3], [-1, 0], [-0.5, -S3], [0.5, -S3]];
    const hexes = (n, x = 0, y = 0, r = 84) => n ? [[0, 0], ...dirs].flatMap(([a, b]) => hexes(n - 1, x + a * r * 2 / 3, y + b * r * 2 / 3, r / 3)) : [[x, y, r]];
    const outline = n => hexes(n).map(([x, y, r]) => 'M' + dirs.map(([a, b]) => `${(x + a * r).toFixed(2)} ${(y + b * r).toFixed(2)}`).join('L') + 'Z').join('');
    let level = -1, timers = [];
    // The pattern as a surface: distance from the patch and colour both give the directivity, from -30 dB to the highest peak of the three
    const image = $('#lobe'), box = $('#lobe-on'), key = $('#lobe-key'), LOW = -30, HIGH = Math.max(...PATTERN.flat(2)), drawn = [];
    const STOPS = [[40, 90, 200], [40, 190, 210], [120, 215, 90], [255, 214, 70], [245, 70, 50]];
    const tint = (v, light) => { const s = Math.max(0, Math.min(0.9999, (v - 0.3) / 0.7)) * 4, i = Math.floor(s); return `rgb(${STOPS[i].map((c, k) => Math.round((c + (STOPS[i + 1][k] - c) * (s - i)) * light)).join(' ')})`; };
    const reach = (n, t, p) => {                       // t = polar angle in steps of 5 degrees, p = azimuth in quarter turns
      const q = Math.floor(p) % 4, f = (1 - Math.cos(Math.PI * (p % 1))) / 2, at = c => { const i = Math.min(35, Math.floor(t)); return c[i] + (c[i + 1] - c[i]) * (t - i); }, a = at(PATTERN[n][q]), b = at(PATTERN[n][(q + 1) % 4]);
      return Math.max(0, (a + (b - a) * f - LOW) / (HIGH - LOW));
    };
    function lobe(n) {
      if (drawn[n]) return drawn[n];
      const cv = document.createElement('canvas'), k = 3, R = 94, N = 64, M = 72; /* M steps from top to bottom, N around */ cv.width = cv.height = 200 * k; const g = cv.getContext('2d'); g.scale(k, k); g.lineJoin = 'round';
      // The view of the board: turned 25 degrees, seen from 37 degrees above
      const pts = Array.from({ length: M + 1 }, (_, t) => Array.from({ length: N }, (_, j) => { const r = reach(n, t * 36 / M, j * 4 / N), a = t * Math.PI / M, p = j * 2 * Math.PI / N, x = r * Math.sin(a) * Math.cos(p), y = r * Math.sin(a) * Math.sin(p), z = r * Math.cos(a); return [0.906 * x - 0.423 * y, 0.254 * x + 0.544 * y + 0.8 * z, -0.338 * x - 0.725 * y + 0.6 * z, r]; }));
      const faces = [];
      for (let t = 0; t < M; t++) for (let j = 0; j < N; j++) {
        const q = [pts[t][j], pts[t + 1][j], pts[t + 1][(j + 1) % N], pts[t][(j + 1) % N]], u = [0, 1, 2].map(i => q[2][i] - q[0][i]), v = [0, 1, 2].map(i => q[3][i] - q[1][i]);
        const m = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...m) || 1;
        faces.push([q, (q[0][2] + q[1][2] + q[2][2] + q[3][2]) / 4, 0.62 + 0.38 * Math.abs((-0.35 * m[0] + 0.6 * m[1] + 0.72 * m[2]) / l), (q[0][3] + q[2][3]) / 2, [t % 6 === 0 && t && [0, 3], (t + 1) % 6 === 0 && t + 1 < M && [1, 2], j % 4 === 0 && [0, 1], (j + 1) % 4 === 0 && [3, 2]]]);
      }
      faces.sort((a, b) => a[1] - b[1]);
      for (const [q, , light, r, lines] of faces) { g.beginPath(); q.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](100 + R * x, 100 - R * y)); g.closePath(); g.fillStyle = g.strokeStyle = tint(r, light); g.lineWidth = 0.6; g.fill(); g.stroke();
        g.strokeStyle = 'rgb(5 22 45 / 0.55)'; g.lineWidth = 0.5; g.beginPath(); for (const e of lines) if (e) { g.moveTo(100 + R * q[e[0]][0], 100 - R * q[e[0]][1]); g.lineTo(100 + R * q[e[1]][0], 100 - R * q[e[1]][1]); } g.stroke(); }
      return drawn[n] = cv.toDataURL();
    }
    const overlay = () => {
      const on = box.checked && level < 3; if (on) image.setAttribute('href', lobe(level));
      image.classList.toggle('off', !on); key.classList.toggle('off', !on);
      $('#lobe-note').textContent = level === 3 && box.checked ? 'Simulated for levels 0 to 2 only' : '';
    };
    box.addEventListener('change', () => { stop(); overlay(); });
    const set = n => {
      if (n === level) return; level = n;
      const old = [...flake.children], p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', outline(n)); flake.append(p);
      if (still) old.forEach(o => o.remove()); else { p.animate([{ opacity: 0 }, { opacity: 1 }], 350); old.forEach(o => { o.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 350, fill: 'forwards' }).finished.then(() => o.remove(), () => {}); }); }
      $(`[name=level][value="${n}"]`, panel).checked = true;
      say.textContent = n ? `${7 ** n} hexagons, ${Math.round(100 * (7 / 9) ** n)}% of the metal, ${((7 / 3) ** n).toFixed(1)} times the edge.` + (n === 2 ? ' Our paper simulates this one: bands near 0.52, 0.80 and 1.8 GHz.' : '') : 'One solid hexagon, the starting shape.';
      overlay();
    };
    const stop = () => { timers.forEach(clearTimeout); timers = []; };
    panel.addEventListener('change', e => { if (e.target.name === 'level') { stop(); set(+e.target.value); } });
    $('.patch svg', panel).addEventListener('click', () => { stop(); set((level + 1) % 4); });
    set(2);
    watch(panel, () => { stop(); if (!still) { set(0); timers = [setTimeout(set, 1300, 1), setTimeout(set, 2600, 2)]; } }, () => { stop(); set(2); });
    window.hexaflake = hexes; window.lobes = { PATTERN, reach, lobe };
  }
}
