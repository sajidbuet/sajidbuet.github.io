// Page logic: reads the controls, asks RingDip (model.js) for every number, and draws.
(function () {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const css = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  const state = {};  // the inputs of RingDip.chain; while broadband is ticked, pump_GHz keeps the slider's value
  let result = null; // the last RingDip.chain output, as shown

  // ---------- Controls ----------
  // A logarithmic slider counts hundredths of a decade; its value is rounded to 3 figures,
  // so that 1 and 10 GHz sit exactly on a step.
  const linear = (min, max, step) => ({ min, max, slider: { min, max, step }, toValue: Number, toSlider: (v) => v });
  const log = (min, max) => ({
    min, max,
    slider: { min: Math.floor(100 * Math.log10(min)), max: Math.ceil(100 * Math.log10(max)), step: 1 },
    toValue: (s) => clamp(Number((10 ** (s / 100)).toPrecision(3)), min, max),
    toSlider: (v) => 100 * Math.log10(v),
  });
  const box = (min, max) => ({ min, max });
  const CONTROLS = {
    r:         { id: "r",       ...linear(0.9, 0.999, 0.001) },
    a:         { id: "a",       ...linear(0.9, 0.999, 0.001) },
    pump_GHz:  { id: "pump",    ...log(0.5, 200) },
    rp:        { id: "rp",      ...log(0.25, 10) },
    T:         { id: "T",       ...linear(0, 1, 0.01) },
    eta:       { id: "eta",     ...linear(0, 1, 0.01) },
    lambda0_um: { id: "lambda0", ...box(1.26, 1.65) },
    R_um:      { id: "R",       ...box(5, 200) },
    ng:        { id: "ng",      ...box(1.5, 4.5) },
  };
  function clamp(v, min, max) { return Math.min(max, Math.max(min, v)); }

  for (const [name, c] of Object.entries(CONTROLS)) {
    c.box = $(c.slider ? c.id + "-box" : c.id);
    Object.assign(c.box, { min: c.min, max: c.max, autocomplete: "off" });
    if (c.slider) {
      c.range = $(c.id);
      Object.assign(c.range, c.slider);
      c.range.addEventListener("input", () => { set(name, c.toValue(c.range.value), c.range); schedule(); });
    }
    // While typing, a value outside the range is not used, and the page says so; on leaving the
    // box it is replaced by the nearest allowed value, and the page says that too.
    const typed = () => (c.box.value.trim() === "" ? NaN : Number(c.box.value));
    c.box.addEventListener("input", () => {
      const v = typed();
      if (v >= c.min && v <= c.max) { set(name, v, c.box); schedule(); }
      else if (Number.isFinite(v)) say(`Allowed: ${c.min} to ${c.max}. The page still shows ${state[name]}.`);
    });
    // A browser set to English drops a typed comma, which would turn 12,5 into 125.
    c.box.addEventListener("beforeinput", (event) => {
      if (!event.data || !event.data.includes(",")) return;
      event.preventDefault();
      if (event.data === ",") document.execCommand("insertText", false, ".");
      else say("Not pasted: write the number with a decimal point and no commas.");
    });
    c.box.addEventListener("change", () => {
      const v = typed();
      const used = Number.isFinite(v) ? clamp(v, c.min, c.max) : state[name];
      set(name, used);
      if (used !== v) say(`Allowed: ${c.min} to ${c.max}. Set to ${used}.`);
      schedule();
    });
  }
  $("broadband").addEventListener("change", schedule);

  // A message about a rejected value takes the place of the line under the title until the next change.
  const lead = $("lead").textContent;
  function say(message) {
    $("lead").textContent = message || lead;
    $("lead").className = message ? "range" : "";
  }

  // Stores a value and shows it, except in the element the user is working in.
  function set(name, value, source) {
    const c = CONTROLS[name];
    state[name] = value;
    say("");
    if (source !== c.box) c.box.value = value;
    if (c.range && source !== c.range) c.range.value = c.toSlider(value);
  }

  function reset() {
    for (const name of Object.keys(CONTROLS)) set(name, RingDip.DEFAULTS[name]);
    $("broadband").checked = RingDip.DEFAULTS.pump_GHz === null;
    render();
  }

  // At most one calculation per frame, however fast the slider moves.
  let waiting = false;
  function schedule() {
    if (waiting) return;
    waiting = true;
    requestAnimationFrame(() => { waiting = false; render(); });
  }

  const inputs = () => ({ ...state, pump_GHz: $("broadband").checked ? null : state.pump_GHz });

  // ---------- Numbers ----------
  const NONE = "\u2013";
  const figures = (x, n) => Number(x.toPrecision(n)).toLocaleString("en-GB", { maximumSignificantDigits: n, minimumSignificantDigits: n });
  // Probabilities: four decimals, or powers of ten where four decimals would read as nothing.
  const probability = (p) => (p === 0 || p >= 0.001 ? p.toFixed(4)
    : p.toExponential(2).replace(/e-(\d+)$/, (_, n) => " \u00d7 10\u207b" + [...n].map((d) => "\u2070\u00b9\u00b2\u00b3\u2074\u2075\u2076\u2077\u2078\u2079"[d]).join("")));
  // B to 3 figures, or more where rounding would put it on the other side of a limit (0.1 or 30).
  function bandwidth(B) {
    let n = 3;
    while (n < 15 && [0.1, 30].some((limit) => Math.sign(Number(B.toPrecision(n)) - limit) !== Math.sign(B - limit))) n++;
    return figures(B, n);
  }
  const show = (id, text) => { $("out-" + id).textContent = text; };
  // The dip at the default settings, drawn for comparison once any setting differs: the delay
  // axis follows the dip width, so without it a narrower dip would look the same.
  const reference = RingDip.chain(RingDip.DEFAULTS, RingDip.DEFAULT_GRID, 250);
  const atDefaults = (x) => Object.keys(CONTROLS).every((name) => x[name] === RingDip.DEFAULTS[name]);

  const fixed = (x, n) => (x === null ? NONE : x.toFixed(n));

  function render() {
    const x = inputs();
    const now = result = { x, ...RingDip.chain(x) };
    const { ring } = now, broad = x.pump_GHz === null;
    const flat = x.T === 0 || x.T === 1; // V = 0: there is no dip to measure

    show("linewidth-GHz", figures(ring.linewidth_GHz, 3) + " GHz");
    show("linewidth-pm", figures(ring.linewidth_pm, 3) + " pm");
    show("lifetime", figures(ring.lifetime_ps, 3) + " ps");
    show("F", figures(ring.F, 3));
    show("Q", figures(ring.Q, 3));
    show("FSR", figures(ring.FSR_nm, 4) + " nm");
    show("extinction", ring.critical ? "critical coupling" : ring.extinction_dB.toFixed(1) + " dB");
    show("p_esc", ring.p_esc.toFixed(3));

    CONTROLS.pump_GHz.box.disabled = CONTROLS.pump_GHz.range.disabled = broad;
    show("B", broad ? "broadband" : bandwidth(now.B));
    show("pulse", broad ? NONE : figures(RingDip.pulseDuration_ps(x.pump_GHz), 3) + " ps");
    show("P", fixed(now.P, 3));
    show("K", fixed(now.K, 3));
    $("pump-message").textContent = [
      now.regime === "narrow" ? "Pump narrower than the checked range (B < 0.1)." : "",
      now.regime === "broadband" && !broad ? "B is above 30: computed as broadband." : "",
      now.beyondOneResonance ? "Pump is not much narrower than the ring's free spectral range; the single-resonance model may not hold." : "",
    ].filter(Boolean).join(" ");

    show("eta-dB", x.eta === 0 ? "(no light)" : `(${(10 * Math.log10(x.eta)).toFixed(1).replace("-", "\u2212").replace("\u22120.0", "0.0")} dB)`);
    show("V", fixed(now.V, 3));
    show("fwhm", now.P === null || now.fwhm_ps === null ? NONE : flat ? "no dip" : figures(now.fwhm_ps, 3) + " ps");
    show("p0", now.P === null ? NONE : now.noCounts ? "no counts" : probability(now.p0));
    show("far", now.P === null ? NONE : now.noCounts ? "no counts" : probability(now.far));
    $("limit").textContent = (now.P === null ? "Purity: no result for this pump.\n" : `Purity alone allows V = P = ${now.P.toFixed(3)}.\n`) +
      `This coupler alone allows V = 2RT/(T\u00b2 + R\u00b2) = ${now.V_coupler.toFixed(3)}.`;
    $("download").disabled = now.curve === null || now.noCounts;

    drawRing(x, ring);
    drawDip(now, flat);
  }

  // ---------- Drawing ----------
  function plot(id, margin) {
    const canvas = $(id), width = canvas.clientWidth, height = canvas.clientHeight;
    const scale = window.devicePixelRatio || 1, rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    const g = canvas.getContext("2d");
    g.scale(scale, scale);
    const box = { left: margin.left * rem, right: width - margin.right * rem, top: margin.top * rem, bottom: height - margin.bottom * rem };
    const font = (size, weight = 400) => { g.font = `${weight} ${size * rem}px system-ui, "Segoe UI", sans-serif`; };
    const line = (x1, y1, x2, y2) => { g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); };
    const text = (s, x, y, align = "center", baseline = "middle", color = "--ink") => {
      g.fillStyle = css(color); g.textAlign = align; g.textBaseline = baseline; g.fillText(s, x, y);
    };
    // Text that stays readable where a line passes behind it.
    const clearText = (s, x, y, align, baseline, color) => {
      g.save(); g.strokeStyle = css("--surface"); g.lineWidth = 0.4 * rem; g.lineJoin = "round";
      g.textAlign = align; g.textBaseline = baseline; g.strokeText(s, x, y); g.restore();
      text(s, x, y, align, baseline, color);
    };
    return { g, rem, font, line, text, clearText, ...box };
  }

  // Round tick values inside [-limit, limit] or [from, to]: steps of 1, 2 or 5 times a power of ten.
  function ticks(from, to, wanted) {
    const raw = (to - from) / wanted, power = 10 ** Math.floor(Math.log10(raw));
    const step = [1, 2, 5, 10].map((k) => k * power).find((s) => s >= raw * 0.999);
    const out = [];
    for (let k = Math.ceil(from / step - 1e-9); k * step <= to + 1e-9 * step; k++) out.push(k * step);
    return { values: out, digits: Math.max(0, -Math.floor(Math.log10(step) + 1e-9)) };
  }
  const label = (v, digits) => v.toFixed(digits).replace("-", "\u2212");

  // Transmission over one free spectral range. The phase is taken as linear in wavelength,
  // which is what a constant group index means to first order.
  function drawRing(x, ring) {
    const p = plot("ring-plot", { left: 3, right: 0.6, top: 0.5, bottom: 2.9 }), { g } = p;
    const X = (phi) => p.left + (p.right - p.left) * (phi / (2 * Math.PI) + 0.5);
    const Y = (t) => p.bottom - (p.bottom - p.top) * t / 1.05;
    p.font(0.85); g.lineWidth = 1; g.strokeStyle = css("--rule");
    for (const t of [0, 0.5, 1]) { p.line(p.left, Y(t), p.right, Y(t)); p.text(t.toFixed(1), p.left - 0.4 * p.rem, Y(t), "right", "middle", "--ink-soft"); }
    const centre = 1e3 * x.lambda0_um, half = ring.FSR_nm / 2;
    const digits = Math.max(1, 1 - Math.floor(Math.log10(ring.FSR_nm)));
    for (const [side, align] of [[-1, "left"], [0, "center"], [1, "right"]]) {
      const at = X(side * Math.PI);
      p.line(at, p.bottom, at, p.bottom + 0.25 * p.rem);
      p.text((centre + side * half).toFixed(digits), at, p.bottom + 0.35 * p.rem, align, "top", "--ink-soft");
    }
    p.text("Transmission against wavelength (nm)", (p.right + 0.6 * p.rem) / 2, p.bottom + 1.55 * p.rem, "center", "top");
    // Points crowd towards the resonance, so that a line narrower than a pixel keeps its depth.
    g.strokeStyle = css("--series"); g.lineWidth = 0.13 * p.rem; g.lineJoin = "round";
    g.beginPath();
    for (let n = -400; n <= 400; n++) {
      const phi = Math.PI * (n / 400) ** 5, at = [X(phi), Y(RingDip.ringTransmission(phi, x.r, x.a))];
      if (n === -400) g.moveTo(...at); else g.lineTo(...at);
    }
    g.stroke();
  }

  function drawDip(now, flat) {
    const { x, far, curve } = now;
    const p = plot("dip-plot", { left: 4.2, right: 1.6, top: 1.9, bottom: 3.3 }), { g } = p;
    // The vertical scale follows T but not eta, so that loss is seen to lower the curve.
    const full = RingDip.coincidence(x.T, 0, 1);
    const yMax = full <= 0.55 ? 0.6 : full <= 0.75 ? 0.8 : 1.1;
    const Y = (v) => p.bottom - (p.bottom - p.top) * v / yMax;
    p.font(1); g.lineWidth = 1; g.strokeStyle = css("--rule");
    for (let i = 0; i / 5 <= yMax; i++) { p.line(p.left, Y(i / 5), p.right, Y(i / 5)); p.text((i / 5).toFixed(1), p.left - 0.5 * p.rem, Y(i / 5), "right", "middle", "--ink-soft"); }
    p.text("Relative delay (ps)", (p.left + p.right) / 2, p.bottom + 1.8 * p.rem, "center", "top");
    g.save(); g.translate(0.8 * p.rem, (p.top + p.bottom) / 2); g.rotate(-Math.PI / 2);
    p.text("Coincidence probability p_cc", 0, 0); g.restore();

    const middle = [(p.left + p.right) / 2, (p.top + p.bottom) / 2];
    if (curve === null) {
      p.font(1.5, 600);
      p.text("No dip shown", middle[0], middle[1] - p.rem);
      p.font(1.2);
      p.text("pump narrower than the checked range", middle[0], middle[1] + p.rem);
      return;
    }

    const X = (ps) => p.left + (p.right - p.left) * (ps / now.axis_ps + 1) / 2;
    const { values, digits } = ticks(-now.axis_ps, now.axis_ps, 7);
    for (const ps of values) { p.line(X(ps), p.bottom, X(ps), p.bottom + 0.3 * p.rem); p.text(label(ps, digits), X(ps), p.bottom + 0.45 * p.rem, "center", "top", "--ink-soft"); }
    if (now.noCounts) { p.font(1.8, 600); p.text("No counts", ...middle); return; }

    // Level far from the dip
    g.strokeStyle = css("--ink-soft"); g.lineWidth = 0.08 * p.rem; g.setLineDash([0.4 * p.rem, 0.3 * p.rem]);
    p.line(p.left, Y(far), p.right, Y(far));
    g.setLineDash([]);

    // A dip, mirrored about zero delay. Beyond its last point it stays at that level.
    const dip = ({ delay_ps, p_cc }) => {
      g.save(); g.beginPath(); g.rect(p.left, 0, p.right - p.left, p.bottom + p.rem); g.clip();
      g.lineJoin = "round"; g.beginPath();
      const last = p_cc.length - 1, end = Math.max(now.axis_ps, delay_ps[last]);
      g.moveTo(X(-end), Y(p_cc[last]));
      for (let n = -last; n <= last; n++) g.lineTo(X(Math.sign(n) * delay_ps[Math.abs(n)]), Y(p_cc[Math.abs(n)]));
      g.lineTo(X(end), Y(p_cc[last]));
      g.stroke(); g.restore();
    };
    if (!atDefaults(x)) {
      g.strokeStyle = css("--reference"); g.lineWidth = 0.13 * p.rem; g.setLineDash([0.55 * p.rem, 0.3 * p.rem]);
      dip(reference.curve);
      const y = 0.75 * p.rem, name = `default settings, ${figures(reference.fwhm_ps, 3)} ps`;
      p.text(name, p.right, y, "right", "middle", "--ink-soft");
      const end = p.right - g.measureText(name).width - 0.5 * p.rem;
      p.line(end - 2.3 * p.rem, y, end, y);
      g.setLineDash([]);
    }
    g.strokeStyle = css("--series"); g.lineWidth = 0.18 * p.rem;
    dip(curve);
    p.clearText("level far from the dip", p.left + 0.4 * p.rem, Y(far) - 0.25 * p.rem, "left", "bottom", "--ink-soft");

    // Full width at half depth. The axis scales with it, so the plot has to state it.
    if (flat || now.fwhm_ps === null) return;
    const half = (far + now.p0) / 2, from = X(-now.fwhm_ps / 2), to = X(now.fwhm_ps / 2), arrow = 0.35 * p.rem;
    g.strokeStyle = css("--ink"); g.lineWidth = 0.1 * p.rem;
    p.line(from, Y(half), to, Y(half));
    for (const [tip, way] of [[from, 1], [to, -1]]) { p.line(tip, Y(half), tip + way * arrow, Y(half) - arrow); p.line(tip, Y(half), tip + way * arrow, Y(half) + arrow); }
    if (Y(now.p0) - Y(far) < 5.5 * p.rem) { // shallow on screen: the label goes above the curve
      p.clearText(`${figures(now.fwhm_ps, 3)} ps at half depth`, p.right - 0.4 * p.rem, Y(far) - 0.25 * p.rem, "right", "bottom");
      return;
    }
    p.font(1.15, 600);
    p.clearText(figures(now.fwhm_ps, 3) + " ps", to + 0.7 * p.rem, Y(half) - 0.1 * p.rem, "left", "bottom");
    p.font(1);
    const at = to + 0.7 * p.rem, fits = at + g.measureText("full width at half depth").width <= p.right + 1.6 * p.rem;
    (fits ? ["full width at half depth"] : ["full width", "at half depth"]).forEach((s, n) =>
      p.clearText(s, at, Y(half) + (0.1 + 1.2 * n) * p.rem, "left", "top"));
  }

  // ---------- Checks ----------
  function runChecks() {
    const cases = RING_DIP_CHECKS.map((c) => {
      try { return { ...RingDip.evaluateCheck(c), basis: c.basis }; }
      catch (err) { return { id: c.id, basis: c.basis, pass: false, entries: [{ q: "error", value: "", got: String(err), pass: false }] }; }
    });
    const failed = cases.filter((c) => !c.pass);
    const good = failed.length === 0 && cases.length > 0;
    $("checks-summary").textContent = cases.length === 0 ? "\u2717 No checks found" : good
      ? `\u2713 All ${cases.length} checks pass`
      : `\u2717 ${failed.length} of ${cases.length} checks fail`;
    $("checks-summary").className = good ? "" : "fail";
    const mark = (c) => (c.pass ? "\u2713" : "\u2717");
    $("checks-chips").replaceChildren(...cases.map((c) => element("span", `${mark(c)} ${c.id}`, c.pass ? "pass" : "fail")));
    $("checks").querySelector("tbody").replaceChildren(...[...failed, ...cases.filter((c) => c.pass)].map((c) => {
      const row = element("tr");
      row.dataset.id = c.id;
      row.dataset.pass = c.pass;
      const list = (f) => { const td = element("td"); td.append(...c.entries.map((e) => element("div", f(e), e.pass ? "" : "wrong"))); return td; };
      const verdict = element("td"); verdict.append(element("span", mark(c) + (c.pass ? " pass" : " fail"), c.pass ? "pass" : "fail"));
      row.append(element("td", c.id), verdict, list((e) => QUANTITY[e.q] + ("tau" in e ? ` at \u03c4 = ${e.tau}/\u03b3` : "")),
        list((e) => String(e.value)), list((e) => obtained(e)), list(allowed), element("td", c.basis));
      return row;
    }));
    $("checks").showModal();
    $("checks").scrollTop = 0;
  }
  const QUANTITY = {
    T_ring: "transmission", FSR_nm: "FSR (nm)", F: "finesse", Q: "Q", linewidth_pm: "linewidth (pm)", linewidth_GHz: "linewidth (GHz)",
    lifetime_ps: "lifetime (ps)", p_esc: "escape probability", extinction_dB: "extinction (dB)", p_cc: "p_cc", p_cc_0: "p_cc, zero delay",
    p_cc_far: "p_cc, far", V: "V", no_counts: "no counts", P: "P", M: "M", fwhm_gamma: "width (1/\u03b3)", B: "B", fwhm_ps: "width (ps)", error: "error",
  };
  function obtained(e) {
    if (typeof e.got !== "number") return String(e.got);
    if (e.got !== 0 && Math.abs(e.got) < 1e-4) return e.got.toExponential(1);
    return String(Number(e.got.toPrecision(6)));
  }
  const allowed = (e) => (e.tol === undefined ? "exact" : e.rel ? `${Number((100 * e.tol).toPrecision(3))}%` : String(e.tol));
  function element(tag, text = "", className = "") {
    const el = document.createElement(tag);
    el.textContent = text;
    if (className) el.className = className;
    return el;
  }

  // ---------- CSV ----------
  // First line: every input. Then the column names and the calculated points of the curve.
  function csv({ x, curve }) {
    const pump = x.pump_GHz === null ? "pump_bandwidth=broadband" : `pump_bandwidth_GHz=${x.pump_GHz}`;
    const head = `# Ring to Dip; r=${x.r}; a=${x.a}; ${pump}; r_p=${x.rp}; r_i=1; T=${x.T}; eta=${x.eta}; ` +
      `lambda0_um=${x.lambda0_um}; R_um=${x.R_um}; n_g=${x.ng}`;
    const rows = [];
    for (let n = 1 - curve.p_cc.length; n < curve.p_cc.length; n++)
      rows.push(`${Number((Math.sign(n) * curve.delay_ps[Math.abs(n)]).toPrecision(8))},${Number(curve.p_cc[Math.abs(n)].toPrecision(8))}`);
    return [head, "delay_ps,p_cc", ...rows, ""].join("\r\n");
  }
  function download() {
    const link = element("a");
    link.href = URL.createObjectURL(new Blob([csv(result)], { type: "text/csv" }));
    link.download = "ring-to-dip.csv";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }

  $("reset").addEventListener("click", reset);
  $("run-checks").addEventListener("click", runChecks);
  $("show-assumptions").addEventListener("click", () => $("assumptions").showModal());
  $("download").addEventListener("click", download);
  window.addEventListener("resize", schedule);
  reset();
})();
