// Ring to Dip: the physics, as pure functions with no DOM access.
// Equation labels (E1, E2, E2b, E3t, E4, E5, E6) refer to DEMO-SPEC.md section 3.
// Classic script: defines one global, RingDip, and exports it under Node.

const RingDip = (function () {
  "use strict";

  const LIGHT_SPEED = 299792458; // m/s, exact

  // E1. Power transmission of an all-pass ring at round-trip phase phi (rad).
  function ringTransmission(phi, r, a) {
    const cosPhi = Math.cos(phi);
    return (a * a - 2 * r * a * cosPhi + r * r) /
           (1 - 2 * r * a * cosPhi + (r * a) * (r * a));
  }

  // E1. Free spectral range in nm; wavelength and ring radius in um.
  function freeSpectralRange_nm(lambda0_um, radius_um, ng) {
    const length_um = 2 * Math.PI * radius_um;
    return 1e3 * lambda0_um * lambda0_um / (ng * length_um);
  }

  // E2b. Chance that a photon made in the ring leaves through the bus waveguide.
  function escapeProbability(r, a) {
    const out = 1 - r * r;
    const lost = 1 - a * a;
    return out / (out + lost);
  }

  // E1 and E2. Everything the ring panel shows.
  // extinction_dB is null at critical coupling (r = a), where it would be infinite.
  function ringProperties({ r, a, lambda0_um, R_um, ng }) {
    const length_um = 2 * Math.PI * R_um;
    const F = Math.PI * Math.sqrt(r * a) / (1 - r * a);
    const Q = F * ng * length_um / lambda0_um;
    const linewidth_Hz = LIGHT_SPEED / (lambda0_um * 1e-6 * Q);
    const critical = r === a;
    const field = (a - r) / (1 - r * a);
    return {
      FSR_nm: freeSpectralRange_nm(lambda0_um, R_um, ng),
      F,
      Q,
      linewidth_pm: 1e6 * lambda0_um / Q,
      linewidth_GHz: linewidth_Hz / 1e9,
      lifetime_ps: 1e12 / (2 * Math.PI * linewidth_Hz),
      critical,
      extinction_dB: critical ? null : -10 * Math.log10(field * field),
      p_esc: escapeProbability(r, a),
    };
  }

  // E6. Probability of one photon at each coupler output, per pair of heralded photons.
  // T: coupler power transmission. overlap: M(tau). eta: power transmission per photon.
  function coincidence(T, overlap, eta) {
    const R = 1 - T;
    return eta * eta * (T * T + R * R - 2 * R * T * overlap);
  }

  // E6. Dip visibility from the formula, never from a plotted curve.
  function visibility(T, P) {
    const R = 1 - T;
    return 2 * R * T * P / (T * T + R * R);
  }

  // With eta = 0 no photon arrives, so there is no curve to show (V is still defined).
  function noCounts(eta) {
    return eta === 0;
  }

  // ---------- Heralded photon in the time domain (E3t, E4, E5) ----------
  // Units: signal linewidth gamma_s = 1, so every time below is in 1/gamma.
  // rp, ri: pump and idler linewidths. B: pump intensity FWHM in linewidths; null = broadband.
  // Matrices are Float64Array, row-major; rows are t_s, columns are t_i.

  // Time steps. The smallest grid that passes P1-P10 and K1-K3 is 301, with K1 at the edge of its
  // tolerance; 1000 leaves a margin (logs/05-grid-scan.txt). Provisional until the presenting
  // laptop has been timed.
  const DEFAULT_GRID = 1000;

  // The grid covers the pump pulse and a tail in which the slowest-decaying amplitude
  // falls to exp(-TAIL), so its square falls to exp(-2 TAIL).
  const TAIL = 8;
  const PULSE_HALF_SPAN = 3.5; // in 1/sigma
  const PULSE_LEAD = 2.5;      // extra run-up, in 1/sigma, before the first grid point
  const FINE_STEPS = 40;       // sub-steps per shortest time constant in the recursions

  // E3t. H(m) sampled on a uniform grid: { N, dt, t0, ri, H }.
  function wavepacket(rp, ri, B, N = DEFAULT_GRID) {
    const c = (1 + ri) / 2;
    const tail = TAIL / Math.min(0.5, ri / 2, rp);
    const H = new Float64Array(N);

    if (B === null) {
      const dt = tail / N, t0 = dt / 2;
      // [exp(-rp m) - exp(-c m)]/(c - rp), with the slower decay taken out as a factor
      const slow = Math.min(rp, c), gap = Math.abs(c - rp);
      for (let n = 0; n < N; n++) {
        const m = t0 + n * dt;
        H[n] = Math.exp(-slow * m) * (gap === 0 ? m : -Math.expm1(-gap * m) / gap);
      }
      return { N, dt, t0, ri, H };
    }

    const sigma = B / (2 * Math.sqrt(Math.LN2)); // B is an intensity FWHM, sigma is not
    const t0 = -PULSE_HALF_SPAN / sigma;
    const dt = (2 * PULSE_HALF_SPAN / sigma + tail) / N;
    const sub = Math.max(1, Math.ceil(dt * FINE_STEPS * Math.max(sigma, rp, c)));
    const h = dt / sub;
    const lead = Math.ceil(PULSE_LEAD / sigma / dt) * sub; // fine steps before t0
    const pump = (t) => Math.exp(-sigma * sigma * t * t / 2);
    const decayE = Math.exp(-rp * h / 2), decayH = Math.exp(-c * h);
    let p = pump(t0 - lead * h), E = 0, S = 0, sum = 0;
    // One-step trapezoid recursions: y(t + h) = y(t) d + (h/2)[source(t) d + source(t + h)]
    for (let step = -lead; step <= (N - 1) * sub; step++) {
      if (step > -lead) {
        const pNext = pump(t0 + step * h);
        E = E * decayE + 0.5 * h * (p * decayE + pNext);
        const SNext = E * E;
        sum = sum * decayH + 0.5 * h * (S * decayH + SNext);
        p = pNext;
        S = SNext;
      }
      if (step >= 0 && step % sub === 0) H[step / sub] = sum;
    }
    return { N, dt, t0, ri, H };
  }

  // E3t. psi(t_s, t_i) = H(earlier time) x decay over the time difference.
  function psiMatrix({ N, dt, ri, H }) {
    const signal = new Float64Array(N), idler = new Float64Array(N);
    for (let d = 0; d < N; d++) {
      signal[d] = Math.exp(-d * dt / 2);
      idler[d] = Math.exp(-ri * d * dt / 2);
    }
    const psi = new Float64Array(N * N);
    for (let s = 0; s < N; s++)
      for (let i = 0; i < N; i++)
        psi[s * N + i] = s >= i ? H[i] * signal[s - i] : H[s] * idler[i - s];
    return psi;
  }

  // E5. rho = psi psi^T with unit trace, by the direct matrix product. psi is N x K.
  function reducedStateDirect(psi, N, K) {
    const rho = new Float64Array(N * N);
    let trace = 0;
    for (let i = 0; i < N; i++) {
      for (let j = 0; j <= i; j++) {
        let sum = 0;
        for (let k = 0; k < K; k++) sum += psi[i * K + k] * psi[j * K + k];
        rho[i * N + j] = rho[j * N + i] = sum;
      }
      trace += rho[i * N + i];
    }
    for (let n = 0; n < rho.length; n++) rho[n] /= trace;
    return rho;
  }

  // E5. The same rho in N^2 operations, by running sums. test/model.test.js holds it to the
  // direct product. With d = exp(-dt/2) and a = exp(-ri dt/2), for i <= j the sum over t_i = k
  // splits into three parts, each advanced by a one-step decay:
  //   k <= i      d^(j-i) A[i],         A[i] = sum of H[k]^2 d^(2(i-k))
  //   i < k <= j  H[i] between,         between = sum of a^(k-i) d^(j-k) H[k]
  //   k > j       H[i] H[j] a^(j-i) G,  G[j] = sum of a^(2(k-j))
  // Every term is positive and every factor is at most 1: no cancellation, no overflow.
  function reducedState({ N, dt, ri, H }) {
    const d = Math.exp(-dt / 2), d2 = Math.exp(-dt), a2 = Math.exp(-ri * dt);
    const dPow = new Float64Array(N), aPow = new Float64Array(N), HG = new Float64Array(N);
    for (let n = 0; n < N; n++) {
      dPow[n] = Math.exp(-n * dt / 2);
      aPow[n] = Math.exp(-ri * n * dt / 2);
    }
    for (let j = N - 1, G = 0; j >= 0; j--) {
      HG[j] = H[j] * G;
      G = a2 * (1 + G);
    }
    const rho = new Float64Array(N * N);
    let A = 0, trace = 0;
    for (let i = 0; i < N; i++) {
      const Hi = H[i], row = i * N;
      let between = 0;
      A = d2 * A + Hi * Hi;
      rho[row + i] = A + Hi * HG[i];
      trace += rho[row + i];
      for (let j = i + 1; j < N; j++) {
        const decay = aPow[j - i];
        between = d * between + decay * H[j];
        rho[row + j] = dPow[j - i] * A + Hi * (between + decay * HG[j]);
      }
    }
    for (let i = 0; i < N; i++) {
      rho[i * N + i] /= trace;
      for (let j = i + 1; j < N; j++) rho[j * N + i] = rho[i * N + j] /= trace;
    }
    return rho;
  }

  // E4. P = Tr[rho^2] for a real symmetric rho of unit trace.
  function purityOf(rho) {
    let sum = 0;
    for (let n = 0; n < rho.length; n++) sum += rho[n] * rho[n];
    return sum;
  }

  // One heralded photon: its state on the grid and its purity.
  function photon(rp, ri, B, N = DEFAULT_GRID) {
    const packet = wavepacket(rp, ri, B, N);
    const rho = reducedState(packet);
    return { N, dt: packet.dt, rho, P: purityOf(rho) };
  }

  function purity(rp, ri, B, N = DEFAULT_GRID) {
    return photon(rp, ri, B, N).P;
  }

  // E5. M at a delay of k grid steps, k >= 0. Beyond the grid the photons do not overlap.
  function overlapAtLag({ N, rho }, k) {
    let diagonal = 0, below = 0; // rho is symmetric, so half of it is enough
    for (let i = 0; i + k < N; i++) {
      const early = i * N, late = (i + k) * N + k;
      for (let j = 0; j < i; j++) below += rho[late + j] * rho[early + j];
      diagonal += rho[late + i] * rho[early + i];
    }
    return diagonal + 2 * below;
  }

  // E5. M(tau), linear between grid delays. M is even in tau.
  function overlapAt(state, tau) {
    const x = Math.abs(tau) / state.dt;
    const k = Math.floor(x), part = x - k;
    const here = overlapAtLag(state, k);
    return part === 0 ? here : here + part * (overlapAtLag(state, k + 1) - here);
  }

  // E5. M on about `points` grid delays from 0 to tauMax or just beyond.
  function overlapCurve(state, tauMax, points = 200) {
    const last = Math.ceil(tauMax / state.dt);
    const stride = Math.max(1, Math.round(last / points));
    const count = Math.ceil(last / stride) + 1;
    const tau = new Float64Array(count), M = new Float64Array(count);
    for (let n = 0; n < count; n++) {
      tau[n] = n * stride * state.dt;
      M[n] = overlapAtLag(state, n * stride);
    }
    return { tau, M };
  }

  // Full width of the dip at half its depth, in 1/gamma, from M on the grid's own delays.
  // It searches outwards over the whole grid, so no delay range has to be guessed.
  // Returns null if M does not fall to M(0)/2 before the grid ends.
  function dipFWHM(state) {
    const half = overlapAtLag(state, 0) / 2;
    const stride = Math.max(1, Math.round(state.N / 100));
    let lo = 0, hi = stride;
    while (hi < state.N && overlapAtLag(state, hi) > half) { lo = hi; hi += stride; }
    if (hi >= state.N) return null;
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      if (overlapAtLag(state, mid) > half) lo = mid; else hi = mid;
    }
    const above = overlapAtLag(state, lo), under = overlapAtLag(state, hi);
    return 2 * state.dt * (lo + (above - half) / (above - under));
  }

  // ---------- The whole chain, from the controls to the dip ----------

  // The page's default state. The ring constants are also those of the G checks (as C4).
  const DEFAULTS = Object.freeze({
    r: 0.995, a: 0.997, pump_GHz: 10, rp: 1, T: 0.5, eta: 1,
    lambda0_um: 1.55, R_um: 10, ng: 4.2,
  });

  // Limits on B, the pump bandwidth in linewidths (section 4).
  const B_MIN = 0.1; // below: outside the checked range, so no purity and no dip
  const B_MAX = 30;  // above: computed as broadband

  // Pump pulse duration (intensity FWHM) in ps, for a transform-limited Gaussian pulse.
  function pulseDuration_ps(pump_GHz) {
    return 1e3 * 0.4413 / pump_GHz;
  }

  // Inputs: r, a, pump_GHz (null = broadband), rp, T, eta, and the ring constants. r_i is 1.
  // regime: "narrow" (B below 0.1: P, K, V, fwhm_ps, p0 and curve are null), "finite" or "broadband".
  // beyondOneResonance: B is above F/5, so the pump may reach neighbouring resonances.
  // curve: { delay_ps, p_cc } from zero delay outwards; the dip is even in delay.
  function chain(inputs, N = DEFAULT_GRID, points = 120) {
    const { pump_GHz, rp, T, eta } = inputs;
    const ring = ringProperties(inputs);
    const B = pump_GHz === null ? Infinity : pump_GHz / ring.linewidth_GHz;
    const regime = B < B_MIN ? "narrow" : B > B_MAX ? "broadband" : "finite";
    const out = {
      ring, B, regime,
      beyondOneResonance: B > ring.F / 5,
      noCounts: noCounts(eta),
      far: coincidence(T, 0, eta),
      V_coupler: visibility(T, 1), // the most this coupler allows
      P: null, K: null, V: null, fwhm_ps: null, p0: null, axis_ps: null, curve: null,
    };
    if (regime === "narrow") return out;

    const state = photon(rp, 1, regime === "broadband" ? null : B, N);
    const width = dipFWHM(state);
    const axis = Math.max(3 * width, 6);
    const { tau, M } = overlapCurve(state, axis, points);
    out.P = state.P;
    out.K = 1 / state.P;
    out.V = visibility(T, state.P);
    out.p0 = coincidence(T, state.P, eta);
    out.fwhm_ps = width === null ? null : width * ring.lifetime_ps;
    out.axis_ps = axis * ring.lifetime_ps;
    out.curve = {
      delay_ps: tau.map((t) => t * ring.lifetime_ps),
      p_cc: M.map((m) => coincidence(T, m, eta)),
    };
    return out;
  }

  // ---------- Running a case from checks.js ----------

  // D6: a pure photon with amplitude exp(-(s t)^2 / 2), for the same overlap code.
  function gaussianPhoton(s) {
    const N = DEFAULT_GRID, dt = 16 / s / N;
    const f = Float64Array.from({ length: N }, (_, n) => Math.exp(-0.5 * (s * ((n + 0.5) * dt - 8 / s)) ** 2));
    return { N, dt, rho: reducedStateDirect(f, N, 1) };
  }

  // For each group, every quantity that a case can ask for.
  const quantities = {
    ring(x) {
      const out = "R_um" in x ? { FSR_nm: freeSpectralRange_nm(x.lambda0_um, x.R_um, x.ng) } : {};
      if ("phi" in x) out.T_ring = ringTransmission(x.phi, x.r, x.a);
      if ("R_um" in x && "r" in x) Object.assign(out, ringProperties(x));
      return out;
    },
    coupler: (x) => ({ p_cc: coincidence(x.T, x.M, x.eta) }),
    visibility: (x) => ({
      p_cc_0: coincidence(x.T, x.P, x.eta),
      p_cc_far: coincidence(x.T, 0, x.eta),
      V: visibility(x.T, x.P),
      no_counts: noCounts(x.eta),
    }),
    purity: (x) => ({ P: purity(x.rp, x.ri, x.B) }),
    shape(x) {
      const state = "gaussianSigma" in x ? gaussianPhoton(x.gaussianSigma) : photon(x.rp, x.ri, x.B);
      return { M: (tau) => overlapAt(state, tau), fwhm_gamma: dipFWHM(state) };
    },
    chain: (x) => chain({ ...DEFAULTS, ...x }),
  };

  // Used by both the page's button and node --test.
  // Returns { id, pass, entries: [{ q, tau, value, tol, rel, got, pass }] }.
  // An entry without a stated tolerance, or without a finite result, does not pass.
  function evaluateCheck(check) {
    const all = quantities[check.group](check.inputs);
    const entries = check.expected.map((e) => {
      const got = "tau" in e ? all[e.q](e.tau) : all[e.q];
      const pass = typeof e.value === "boolean" ? got === e.value
        : Number.isFinite(got) && Number.isFinite(e.tol) &&
          Math.abs(got - e.value) <= (e.rel ? e.tol * Math.abs(e.value) : e.tol);
      return { ...e, got, pass };
    });
    return { id: check.id, pass: entries.every((e) => e.pass), entries };
  }

  return {
    ringTransmission, freeSpectralRange_nm, escapeProbability, ringProperties,
    coincidence, visibility, noCounts, pulseDuration_ps,
    DEFAULTS, chain, evaluateCheck, gaussianPhoton, DEFAULT_GRID, wavepacket, psiMatrix, reducedStateDirect, reducedState, purityOf, photon, purity,
    overlapAtLag, overlapAt, overlapCurve, dipFWHM,
  };
})();

if (typeof module !== "undefined") module.exports = RingDip;
