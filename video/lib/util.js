// Timing, easing and deterministic randomness shared by every scene.
const clamp = (v, lo = 0, hi = 1) => (v < lo ? lo : v > hi ? hi : v);
const lerp = (a, b, t) => a + (b - a) * t;

// Normalised progress through a window, clamped at both ends.
const span = (t, start, end) => clamp((t - start) / (end - start));

const ease = {
  linear: (t) => t,
  in: (t) => t * t * t,
  out: (t) => 1 - Math.pow(1 - t, 3),
  inOut: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  // Soft overshoot, for things that pop into frame.
  back: (t) => { const c = 1.70158, d = c + 1; return 1 + d * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); },
  elastic: (t) => (t === 0 || t === 1) ? t
    : Math.pow(2, -9 * t) * Math.sin((t * 10 - 0.75) * ((2 * Math.PI) / 3)) + 1,
};

// Mulberry32 — same seed, same scene, every render.
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let z = Math.imul(a ^ (a >>> 15), 1 | a);
    z = (z + Math.imul(z ^ (z >>> 7), 61 | z)) ^ z;
    return ((z ^ (z >>> 14)) >>> 0) / 4294967296;
  };
}

// Continuous wobble — layered sines so motion never looks metronomic.
const wobble = (t, speed = 1, amp = 1, phase = 0) =>
  amp * (Math.sin(t * speed + phase) * 0.7 + Math.sin(t * speed * 1.7 + phase * 2.1) * 0.3);

const fmt = (n) => (Math.round(n * 100) / 100);

module.exports = { clamp, lerp, span, ease, rng, wobble, fmt };
