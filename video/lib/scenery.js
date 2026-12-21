// Depth, weather and effects. These are the layers that keep a flat vector
// frame from looking like clip art: contact shadows, a near/far plant stack,
// the river in its two states, and the light wash over everything.
const { INK, S, PALETTE } = require('./art');
const { lerp, rng, wobble, fmt: f } = require('./util');

/* -------------------------------------------------------------- grounding - */

// Every standing thing gets one of these or it floats.
const shadow = (x, y, rx, ry = rx * 0.26, op = 0.18) =>
  `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rx)}" ry="${f(ry)}" fill="#2B3A14" opacity="${f(op)}"/>`;

/* ----------------------------------------------------------------- plants - */

function bush(x, y, s = 1, color = PALETTE.grassDark, sway = 0) {
  const lobes = [[-52, -14, 44, 36], [0, -34, 52, 44], [52, -12, 42, 34], [-22, -8, 36, 30], [26, -6, 34, 28]];
  return `<g transform="translate(${f(x + sway)},${f(y)}) scale(${f(s)})">
    ${lobes.map(([cx, cy, rx, ry]) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${color}" ${S(5)}/>`).join('')}
  </g>`;
}

function bananaPlant(x, y, s = 1, sway = 0) {
  const leaf = (rot, len, w, fill) => `<g transform="rotate(${f(rot + sway * 0.5)})">
      <path d="M 0 0 q ${f(len * 0.45)} ${f(-w)} ${f(len)} ${f(-w * 0.5)}
               q ${f(-len * 0.4)} ${f(w * 1.25)} ${f(-len)} ${f(w * 0.5)} Z" fill="${fill}" ${S(5)}/>
      <path d="M 0 0 q ${f(len * 0.5)} ${f(-w * 0.35)} ${f(len)} ${f(-w * 0.5)}" fill="none"
            stroke="${PALETTE.leafDark}" stroke-width="3.5"/></g>`;
  return `<g transform="translate(${f(x)},${f(y)}) scale(${f(s)})">
    <path d="M -13 0 q 5 -90 -2 -150 l 30 0 q -7 60 -2 150 Z" fill="#6E9B4E" ${S(5)}/>
    <g transform="translate(0,-146)">
      ${leaf(-156, 180, 56, PALETTE.leafDark)}${leaf(-24, 186, 58, PALETTE.leafDark)}
      ${leaf(-120, 200, 62, PALETTE.leaf)}${leaf(-60, 196, 60, PALETTE.leaf)}
      ${leaf(-96, 176, 54, PALETTE.leafLight)}
    </g>
  </g>`;
}

// Distant treeline: a soft band that sells "village" without drawing detail.
function treeLine(W, baseY, color, seed = 3, s = 1, op = 1) {
  const r = rng(seed);
  let out = `<rect x="-400" y="${f(baseY)}" width="${W + 800}" height="420" fill="${color}" opacity="${f(op)}"/>`;
  for (let x = -400; x < W + 400; x += 74 * s) {
    const h = (56 + r() * 64) * s;
    const w = (46 + r() * 34) * s;
    out += `<ellipse cx="${f(x)}" cy="${f(baseY - h * 0.3)}" rx="${f(w)}" ry="${f(h)}" fill="${color}" opacity="${f(op)}"/>`;
  }
  return out;
}

// Dark out-of-focus blades across the very bottom edge, for foreground depth.
function foregroundGrass(W, y, color = '#2F5A1C', s = 1, sway = 0, op = 0.9) {
  const r = rng(21);
  let out = `<path d="M -300 ${f(y + 300)} L -300 ${f(y + 30)} q 400 -22 820 -4 t 900 -12 t 900 8 t 900 -6 t 900 4 t 900 -6 L ${W + 340} ${f(y + 300)} Z" fill="${color}" opacity="${f(op * 0.95)}"/>`;
  for (let x = -260; x < W + 300; x += 23) {
    if (r() < 0.12) continue; // leave gaps so it frames rather than fences
    const h = (30 + r() * 46) * s;
    const b = (r() - 0.5) * 50 + sway * 2;
    out += `<path d="M ${f(x)} ${f(y + 160)} Q ${f(x + b * 0.4)} ${f(y - h * 0.4)} ${f(x + b)} ${f(y - h)}"
      fill="none" stroke="${color}" stroke-width="${f(5.5 * s)}" stroke-linecap="round" opacity="${f(op)}"/>`;
  }
  return out;
}

function bambooFence(x, y, w, s = 1) {
  let out = '';
  for (let i = 0; i <= w; i += 30 * s) {
    out += `<path d="M ${f(x + i)} ${f(y)} L ${f(x + i)} ${f(y - 84 * s)}" stroke="#C2A05C"
      stroke-width="${f(10 * s)}" stroke-linecap="round"/>
      <path d="M ${f(x + i)} ${f(y)} L ${f(x + i)} ${f(y - 84 * s)}" fill="none" stroke="${INK}" stroke-width="2.5"/>`;
  }
  out += `<path d="M ${f(x)} ${f(y - 58 * s)} L ${f(x + w)} ${f(y - 58 * s)}" stroke="#A8864A" stroke-width="${f(8 * s)}"/>`;
  return out;
}

/* ------------------------------------------------------------------ river - */

// `foul` 0 = clear blue water, 1 = the choked grey-green river.
function river(W, topY, H, foul = 0, t = 0, scroll = 0) {
  const mix = (a, b) => {
    const p = (c) => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
    const [r1, g1, b1] = p(a), [r2, g2, b2] = p(b);
    return `rgb(${Math.round(lerp(r1, r2, foul))},${Math.round(lerp(g1, g2, foul))},${Math.round(lerp(b1, b2, foul))})`;
  };
  const base = mix(PALETTE.waterClean, PALETTE.waterFoul);
  const dark = mix(PALETTE.waterCleanDark, PALETTE.waterFoulDark);
  const light = mix(PALETTE.waterCleanLight, PALETTE.waterFoulLight);
  let out = `<rect x="-400" y="${f(topY)}" width="${W + 800}" height="${f(H)}" fill="${base}"/>`;
  // Horizontal wave bands, drifting so the surface is never still.
  for (let i = 0; i < 9; i++) {
    const y = topY + 36 + i * (H / 9);
    const ph = i * 1.3;
    const dx = Math.sin(t * 0.6 + ph) * 46 + scroll * (0.3 + i * 0.07);
    const op = (1 - foul * 0.45) * (0.5 - i * 0.03);
    out += `<path d="M ${f(-120 + (dx % 240))} ${f(y)} q 60 -12 120 0 t 120 0 t 120 0 t 120 0 t 120 0 t 120 0
      t 120 0 t 120 0 t 120 0 t 120 0 t 120 0 t 120 0 t 120 0 t 120 0 t 120 0 t 120 0"
      fill="none" stroke="${i % 2 ? light : dark}" stroke-width="${f(7 - i * 0.3)}"
      stroke-linecap="round" opacity="${f(Math.max(0.08, op))}"/>`;
  }
  // Sun glitter only survives on clean water.
  if (foul < 0.6) {
    const r = rng(42);
    for (let i = 0; i < 26; i++) {
      const gx = r() * W;
      const gy = topY + 30 + r() * (H * 0.72);
      const tw = 0.4 + 0.6 * Math.abs(Math.sin(t * 2 + i));
      out += `<ellipse cx="${f(gx)}" cy="${f(gy)}" rx="${f(10 + r() * 16)}" ry="2.6" fill="#FFFFFF"
        opacity="${f((1 - foul / 0.6) * 0.5 * tw)}"/>`;
    }
  }
  return out;
}

// Muddy bank with litter half-buried in it.
function foulBank(W, y, t = 0, op = 1) {
  if (op <= 0.01) return '';
  const edge = `q 220 -34 460 -6 t 480 -14 t 500 10 t 600 -8 t 560 6 t 580 -10 t 600 8 t 600 -6`;
  return `<g opacity="${f(op)}"><path d="M -400 ${f(y + 320)} L -400 ${f(y)} ${edge}
    L ${W + 400} ${f(y + 320)} Z" fill="#7A6A4A" ${S(5)}/>
    <path d="M -400 ${f(y + 14)} ${edge}" fill="none" stroke="#8E7C58" stroke-width="12"/></g>`;
}

/* ---------------------------------------------------------------- effects - */

// The whirlwind from Dipti's pinwheel: nested arcs that spin and open out.
function whirlwind(cx, cy, t, power = 1, reach = 1) {
  if (power <= 0) return '';
  let out = '';
  for (let i = 0; i < 7; i++) {
    const r = (90 + i * 128) * reach;
    const rot = (t * (150 - i * 9)) % 360;
    const op = power * (0.92 - i * 0.085);
    out += `<g transform="translate(${f(cx)},${f(cy)}) rotate(${f(rot)})">
      <path d="M ${f(-r)} 0 a ${f(r)} ${f(r * 0.42)} 0 0 1 ${f(r * 1.7)} ${f(-r * 0.18)}"
        fill="none" stroke="#FFE27A" stroke-width="${f(22 - i * 1.7)}" stroke-linecap="round" opacity="${f(op)}"/>
      <path d="M ${f(r)} 0 a ${f(r)} ${f(r * 0.42)} 0 0 1 ${f(-r * 1.7)} ${f(r * 0.18)}"
        fill="none" stroke="#FFFFFF" stroke-width="${f(13 - i * 1.1)}" stroke-linecap="round" opacity="${f(op * 0.8)}"/>
    </g>`;
  }
  return out;
}

function sparkles(seed, cx, cy, spread, t, count = 26, power = 1, color = '#FFF2B8') {
  if (power <= 0) return '';
  const r = rng(seed);
  let out = '';
  for (let i = 0; i < count; i++) {
    const a = r() * Math.PI * 2;
    const rad = (0.25 + r() * 0.75) * spread;
    const sp = 0.5 + r();
    const life = (t * sp + r() * 3) % 3 / 3;
    const x = cx + Math.cos(a + t * 0.5) * rad;
    const y = cy + Math.sin(a + t * 0.5) * rad * 0.6 - life * 120;
    const k = Math.sin(life * Math.PI) * power;
    if (k <= 0.02) continue;
    const s = 5 + r() * 9;
    out += `<path d="M ${f(x)} ${f(y - s)} L ${f(x + s * 0.3)} ${f(y - s * 0.3)} L ${f(x + s)} ${f(y)}
      L ${f(x + s * 0.3)} ${f(y + s * 0.3)} L ${f(x)} ${f(y + s)} L ${f(x - s * 0.3)} ${f(y + s * 0.3)}
      L ${f(x - s)} ${f(y)} L ${f(x - s * 0.3)} ${f(y - s * 0.3)} Z" fill="${color}" opacity="${f(k * 0.9)}"/>`;
  }
  return out;
}

// Warm haze drifting over the foul river.
function stink(seed, W, topY, t, power = 1) {
  if (power <= 0) return '';
  const r = rng(seed);
  let out = '';
  for (let i = 0; i < 14; i++) {
    const bx = r() * W;
    const sp = 0.3 + r() * 0.5;
    const rise = ((t * sp * 40) + r() * 400) % 420;
    const x = bx + wobble(t + i, 0.7, 40, i);
    const y = topY - rise;
    out += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(26 + rise * 0.14)}" ry="${f(18 + rise * 0.1)}"
      fill="#A9B07E" opacity="${f(power * 0.3 * (1 - rise / 420))}"/>`;
  }
  return out;
}

/* ------------------------------------------------------------------ grade - */

const vignette = (W, H, strength = 0.35) => ({
  defs: `<radialGradient id="vig" cx="0.5" cy="0.5" r="0.75">
    <stop offset="0.55" stop-color="#000000" stop-opacity="0"/>
    <stop offset="1" stop-color="#000000" stop-opacity="${f(strength)}"/></radialGradient>`,
  body: `<rect x="0" y="0" width="${W}" height="${H}" fill="url(#vig)"/>`,
});

// A tint pulled across the frame — warms the village, sours the polluted river.
const wash = (W, H, color, op) =>
  op > 0 ? `<rect x="0" y="0" width="${W}" height="${H}" fill="${color}" opacity="${f(op)}"/>` : '';

const fadeToBlack = (W, H, k) =>
  k > 0 ? `<rect x="0" y="0" width="${W}" height="${H}" fill="#000000" opacity="${f(k)}"/>` : '';

// Shafts of light through the mango canopy.
function godRays(x, y, t, power = 1, count = 6) {
  if (power <= 0) return '';
  let out = '';
  for (let i = 0; i < count; i++) {
    const a = -72 + i * 15 + Math.sin(t * 0.3 + i) * 1.6;
    out += `<path d="M 0 0 L ${f(1500 * Math.cos((a - 2.4) * Math.PI / 180))} ${f(1500 * Math.sin((a - 2.4) * Math.PI / 180))}
      L ${f(1500 * Math.cos((a + 2.4) * Math.PI / 180))} ${f(1500 * Math.sin((a + 2.4) * Math.PI / 180))} Z"
      fill="#FFF0B8" opacity="${f(power * (0.1 + 0.05 * Math.sin(t * 0.6 + i)))}"
      transform="translate(${f(x)},${f(y)})"/>`;
  }
  return out;
}

module.exports = {
  shadow, bush, bananaPlant, treeLine, foregroundGrass, bambooFence,
  river, foulBank, whirlwind, sparkles, stink,
  vignette, wash, fadeToBlack, godRays,
};
