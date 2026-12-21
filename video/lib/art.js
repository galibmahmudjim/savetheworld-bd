// Flat vector primitives for the film. Everything is drawn with the same heavy
// dark outline the character art uses, so the painted scenery and the cutouts
// read as one picture.
const { lerp, rng, fmt: f } = require('./util');

const INK = '#2B2118';
const S = (w = 5) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;

const PALETTE = {
  grassLight: '#8CCB4E', grass: '#6FB038', grassDark: '#4E8A28', grassDeep: '#3C6E20',
  leaf: '#3E8E3C', leafDark: '#2C6A2E', leafLight: '#5CAE46',
  trunk: '#8A5A36', trunkDark: '#6A4225',
  wall: '#DCA868', wallDark: '#BC8749', roof: '#9FAEB8', roofDark: '#7C8C98',
  waterClean: '#43B3DC', waterCleanDark: '#2A8CB8', waterCleanLight: '#86D6F0',
  waterFoul: '#6E7A52', waterFoulDark: '#4C553A', waterFoulLight: '#8B966B',
  marigold: '#FF9E1B', marigoldDeep: '#F2740C',
  clay: '#C06A3E', jute: '#C9A368', juteDark: '#A8824B',
};

/* ---------------------------------------------------------------- sky ----- */

// mood: 'day' | 'golden' | 'foul' | 'sunset'
function sky(mood, W, H) {
  const stops = {
    day: [['#9FDCF2', 0], ['#CFEEF9', 0.55], ['#F2FAFD', 1]],
    golden: [['#FFC978', 0], ['#FFE2A8', 0.5], ['#FFF4DC', 1]],
    foul: [['#8C9070', 0], ['#A9A888', 0.5], ['#C6BFA0', 1]],
    sunset: [['#6B4E96', 0], ['#E0734F', 0.42], ['#FFA85C', 0.68], ['#FFD79A', 1]],
  }[mood];
  const id = `sky_${mood}`;
  return {
    defs: `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="${-H * 0.55}" x2="0" y2="${H}">` +
      stops.map(([c, o]) => `<stop offset="${o}" stop-color="${c}"/>`).join('') +
      `</linearGradient>`,
    body: `<rect x="0" y="0" width="${W}" height="${H}" fill="url(#${id})"/>`,
  };
}

function sun(x, y, r, color = '#FFE9A8', glow = '#FFD873', pulse = 0) {
  const rr = r * (1 + pulse * 0.03);
  return `<g>
    <circle cx="${f(x)}" cy="${f(y)}" r="${f(rr * 2.5)}" fill="${glow}" opacity="0.16"/>
    <circle cx="${f(x)}" cy="${f(y)}" r="${f(rr * 1.7)}" fill="${glow}" opacity="0.22"/>
    <circle cx="${f(x)}" cy="${f(y)}" r="${f(rr)}" fill="${color}"/>
  </g>`;
}

function cloud(x, y, s = 1, op = 0.9, tint = '#FFFFFF') {
  const p = [[0, 0, 46], [44, -16, 36], [84, 2, 30], [-38, 6, 30], [20, 14, 34]];
  return `<g transform="translate(${f(x)},${f(y)}) scale(${f(s)})" opacity="${op}">
    ${p.map(([cx, cy, r]) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${tint}"/>`).join('')}
    <rect x="-62" y="0" width="160" height="30" rx="15" fill="${tint}"/>
  </g>`;
}

// Soft rolling hills on the horizon.
function hills(W, baseY, color, amp = 60, seed = 7, op = 1) {
  const r = rng(seed);
  let d = `M -50 ${baseY + 400} L -50 ${baseY}`;
  for (let x = -50; x <= W + 100; x += 120) {
    d += ` Q ${x + 60} ${f(baseY - amp * (0.5 + r()))} ${x + 120} ${f(baseY - amp * 0.2 * r())}`;
  }
  d += ` L ${W + 100} ${baseY + 400} Z`;
  return `<path d="${d}" fill="${color}" opacity="${op}"/>`;
}

/* --------------------------------------------------------------- flora ---- */

function mangoTree(x, y, s = 1, sway = 0, withFruit = true) {
  const sw = sway;
  const blob = (cx, cy, rx, ry, fill, k = 1) =>
    `<ellipse cx="${f(cx + sw * k)}" cy="${f(cy)}" rx="${rx}" ry="${ry}" fill="${fill}" ${S(6)}/>`;
  const mango = (cx, cy, k) => `<g transform="translate(${f(cx + sw * k)},${cy})">
      <ellipse cx="0" cy="0" rx="13" ry="17" fill="#F5B32C" ${S(4)}/>
      <path d="M 0 -17 q 3 -10 10 -13" fill="none" ${S(4)}/></g>`;
  return `<g transform="translate(${f(x)},${f(y)}) scale(${f(s)})">
    <path d="M -26 0 q 6 -150 -4 -232 q -2 -22 16 -24 q 20 -2 18 24 q -8 84 -2 232 Z"
          fill="${PALETTE.trunk}" ${S(6)}/>
    <path d="M -10 -150 q -54 -26 -82 -74" fill="none" stroke="${PALETTE.trunkDark}" stroke-width="16" stroke-linecap="round"/>
    <path d="M 8 -176 q 52 -28 78 -70" fill="none" stroke="${PALETTE.trunkDark}" stroke-width="15" stroke-linecap="round"/>
    ${blob(-118, -268, 96, 74, PALETTE.leafDark, 1.1)}
    ${blob(112, -282, 100, 76, PALETTE.leafDark, 1.1)}
    ${blob(-46, -356, 118, 88, PALETTE.leaf, 1.3)}
    ${blob(74, -346, 110, 84, PALETTE.leaf, 1.3)}
    ${blob(10, -424, 126, 86, PALETTE.leafLight, 1.5)}
    ${blob(-96, -330, 62, 48, PALETTE.leafLight, 1.2)}
    ${withFruit ? mango(-120, -212, 1.0) + mango(96, -222, 1.0) + mango(-24, -196, 0.9) + mango(148, -286, 1.2) : ''}
  </g>`;
}

function marigold(x, y, s = 1, nod = 0) {
  return `<g transform="translate(${f(x)},${f(y)}) scale(${f(s)}) rotate(${f(nod)})">
    <path d="M 0 0 q -4 -24 2 -40" fill="none" stroke="${PALETTE.grassDeep}" stroke-width="5" stroke-linecap="round"/>
    <circle cx="2" cy="-46" r="15" fill="${PALETTE.marigoldDeep}" ${S(3.5)}/>
    <circle cx="2" cy="-46" r="8" fill="#FFC95B"/>
  </g>`;
}

function grassTuft(x, y, s = 1, color = PALETTE.grassDark, sway = 0) {
  return `<g transform="translate(${f(x)},${f(y)}) scale(${f(s)})">
    ${[-14, -5, 5, 14].map((o, i) => `<path d="M ${o} 0 q ${f(o * 0.4 + sway * (1 + i * 0.2))} -18 ${f(o * 1.5 + sway * 2)} -30"
      fill="none" stroke="${color}" stroke-width="5" stroke-linecap="round"/>`).join('')}
  </g>`;
}

function waterLily(x, y, s = 1, bloom = 1, bob = 0) {
  const petals = 8;
  return `<g transform="translate(${f(x)},${f(y + bob)}) scale(${f(s)})">
    <path d="M -40 6 a 40 22 0 1 0 80 0 a 40 22 0 1 0 -80 0" fill="#4FA23E" ${S(4)}/>
    <path d="M 0 6 L 34 -2" stroke="${PALETTE.leafDark}" stroke-width="4"/>
    <g opacity="${f(bloom)}" transform="scale(${f(0.4 + 0.6 * bloom)})">
      ${Array.from({ length: petals }, (_, i) => {
    const a = (i / petals) * 360;
    return `<ellipse cx="0" cy="-16" rx="8" ry="18" fill="${i % 2 ? '#FFFFFF' : '#FFD2E2'}"
                 ${S(3)} transform="rotate(${f(a)}) translate(0,-4)"/>`;
  }).join('')}
      <circle cx="0" cy="0" r="7" fill="#FFD24A" ${S(3)}/>
    </g>
  </g>`;
}

/* --------------------------------------------------------------- built ---- */

function mudHouse(x, y, s = 1) {
  return `<g transform="translate(${f(x)},${f(y)}) scale(${f(s)})">
    <path d="M -150 0 L -150 -150 L 150 -150 L 150 0 Z" fill="${PALETTE.wall}" ${S(6)}/>
    <path d="M -150 -150 L 150 -150 L 150 -120 L -150 -120 Z" fill="${PALETTE.wallDark}" opacity="0.5" stroke="none"/>
    <path d="M -186 -150 L 0 -238 L 186 -150 Z" fill="${PALETTE.roof}" ${S(6)}/>
    ${[-120, -72, -24, 24, 72, 120].map((o) =>
    `<path d="M ${o} -152 L ${f(o * 0.42)} -236" stroke="${PALETTE.roofDark}" stroke-width="4"/>`).join('')}
    <rect x="-42" y="-104" width="84" height="104" rx="4" fill="${PALETTE.trunkDark}" ${S(5)}/>
    <rect x="62" y="-112" width="56" height="48" rx="4" fill="#7FB9CE" ${S(5)}/>
    <path d="M 90 -112 L 90 -64 M 62 -88 L 118 -88" stroke="${INK}" stroke-width="4"/>
    <ellipse cx="-104" cy="-12" rx="30" ry="34" fill="${PALETTE.clay}" ${S(5)}/>
    <ellipse cx="-104" cy="-42" rx="16" ry="9" fill="#9C5330" ${S(4)}/>
  </g>`;
}

function juteBasket(x, y, s = 1, fill = 0) {
  return `<g transform="translate(${f(x)},${f(y)}) scale(${f(s)})">
    <path d="M -46 0 L -36 -58 L 36 -58 L 46 0 Z" fill="${PALETTE.jute}" ${S(5)}/>
    <path d="M -41 -30 L 41 -30" stroke="${PALETTE.juteDark}" stroke-width="5"/>
    ${[-20, 0, 20].map((o) => `<path d="M ${o} -58 L ${f(o * 1.2)} 0" stroke="${PALETTE.juteDark}" stroke-width="3"/>`).join('')}
    <ellipse cx="0" cy="-58" rx="38" ry="9" fill="${PALETTE.juteDark}" ${S(5)}/>
    ${fill > 0 ? `<g opacity="${f(fill)}">
      <ellipse cx="-12" cy="-64" rx="13" ry="9" fill="#BFE3F2" ${S(3.5)}/>
      <ellipse cx="14" cy="-68" rx="12" ry="8" fill="#F2C94C" ${S(3.5)}/></g>` : ''}
  </g>`;
}

function bin(x, y, s = 1) {
  return `<g transform="translate(${f(x)},${f(y)}) scale(${f(s)})">
    <path d="M -40 0 L -32 -76 L 32 -76 L 40 0 Z" fill="#3FA463" ${S(5)}/>
    <rect x="-46" y="-90" width="92" height="16" rx="7" fill="#2F8A50" ${S(5)}/>
    <rect x="-10" y="-102" width="20" height="14" rx="5" fill="#2F8A50" ${S(4)}/>
    <path d="M -14 -60 q 14 10 0 20 M 14 -60 q -14 10 0 20" fill="none" stroke="#DFF5E6" stroke-width="5" stroke-linecap="round"/>
  </g>`;
}

// Woven floor mat (patti) seen in perspective, with a border and weave.
function mat(x, y, w, h) {
  const bl = x - w / 2, br = x + w / 2;
  const tl = x - w / 2 * 0.70, tr = x + w / 2 * 0.70;
  const ty = y - h;
  const shell = `M ${f(bl)} ${f(y)} L ${f(tl)} ${f(ty)} L ${f(tr)} ${f(ty)} L ${f(br)} ${f(y)} Z`;
  let weave = '';
  for (let i = 1; i < 7; i++) {
    const k = i / 7;
    weave += `<path d="M ${f(lerp(bl, tl, k))} ${f(lerp(y, ty, k))} L ${f(lerp(br, tr, k))} ${f(lerp(y, ty, k))}"
      stroke="#C2A066" stroke-width="2.5" opacity="0.7"/>`;
  }
  for (let i = 1; i < 11; i++) {
    const k = i / 11;
    weave += `<path d="M ${f(lerp(bl, br, k))} ${f(y)} L ${f(lerp(tl, tr, k))} ${f(ty)}"
      stroke="#C2A066" stroke-width="2.5" opacity="0.55"/>`;
  }
  return `<g>
    <path d="${shell}" fill="#DCC48D" ${S(5)}/>
    ${weave}
    <path d="${shell}" fill="none" stroke="#9C7F45" stroke-width="9"/>
    <path d="${shell}" fill="none" ${S(5)}/>
  </g>`;
}

module.exports = {
  INK, S, PALETTE, sky, sun, cloud, hills,
  mangoTree, marigold, grassTuft, waterLily,
  mudHouse, juteBasket, bin, mat,
};
