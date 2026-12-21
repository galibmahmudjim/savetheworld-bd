// "শুদ্ধ বাতাস" — the shot-by-shot build of the film.
//
// Each scene paints a world much wider than the frame and then moves a camera
// across it. The camera is just the SVG viewBox, so pans, pushes and rises cost
// nothing and stay perfectly smooth.
const A = require('./lib/art');
const SC = require('./lib/scenery');
const F = require('./lib/figures');
const { place, pinwheelAnchor, cast } = require('./lib/cast');
const { clamp, lerp, span, ease, rng, wobble, fmt: f } = require('./lib/util');

const FRAME_W = 1920;
const FRAME_H = 1080;

/* ============================================================== plates ==== */

// The painted background plates. The renderer crops each one to the camera and
// composites the vector layer over it, so the plate supplies the sky and the
// distant scenery while the code still draws everything that moves — the water,
// the litter, the characters and the effects.
//
// Padding must match video/plates/build.js: the camera looks well past the
// edges of the world, so the plate is edge-extended before it is cropped.
const PLATE = {
  pad: { left: 800, top: 800 },
  'courtyard-golden': { file: 'courtyard-golden-pad.png', w: 3600, h: 1600 },
  'courtyard-sunset': { file: 'courtyard-sunset-pad.png', w: 3600, h: 1600 },
  'river-foul': { file: 'river-foul-pad.png', w: 4400, h: 1600 },
};

// PLATES=1 turns the painted plates on. They are off by default because the
// set is not finished: scene 5 needs a painted CLEAN river (the vector water
// heals to a flat cyan slab that fights the painting, and the plate's own
// waterline sits ~130px above RV.farBank, which doubles the bank line), and the
// courtyard's vector দাদি, children and elder are far too simple to sit in
// front of a painted village. Both need image generations that were cut off by
// the daily limit. The river shots with the photographic cutouts already look
// right, so this stays wired up and ready.
const USE_PLATES = process.env.PLATES === '1';

/* ========================================================== camera ======== */

// zoom 1 => the frame covers exactly 1920x1080 world units.
function viewBox({ x, y, zoom }) {
  const w = FRAME_W / zoom;
  const h = FRAME_H / zoom;
  return `${f(x - w / 2)} ${f(y - h / 2)} ${f(w)} ${f(h)}`;
}

// Interpolate a camera along keyframes: [{ at, x, y, zoom, ease }]
function track(keys, t) {
  if (t <= keys[0].at) return keys[0];
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i], b = keys[i + 1];
    if (t >= a.at && t <= b.at) {
      const k = (ease[b.ease || 'inOut'])(span(t, a.at, b.at));
      return { x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), zoom: lerp(a.zoom, b.zoom, k) };
    }
  }
  return keys[keys.length - 1];
}

/* ===================================================== courtyard world ==== */

const CY = {
  W: 3600, H: 1600,
  ground: 1010,      // where the grass starts
  treeLine: 960,
  house: { x: 700, y: 1030 },
  mango: { x: 2260, y: 1120 },
  dadi: { x: 2330, y: 1250 },
  mat: { x: 1680, y: 1430, w: 1260, h: 210 },
  kids: [
    { x: 1200, y: 1308, s: 0.92, c: '#E8734A', hair: 0 },
    { x: 1448, y: 1330, s: 0.98, c: '#4FA9D8', hair: 1 },
    { x: 1716, y: 1344, s: 1.02, c: '#F2C94C', hair: 2 },
    { x: 1990, y: 1328, s: 0.97, c: '#8E6BC4', hair: 0 },
  ],
  elder: { x: 980, y: 1180 },
  mother: { x: 1180, y: 1240 },
  basket: { x: 2900, y: 1230 },
  pot: { x: 2660, y: 1215 },
};

// Litter lying around the courtyard before the story takes effect.
const CY_LITTER = (() => {
  const r = rng(1234);
  return Array.from({ length: 16 }, () => ({
    kind: F.TRASH_KINDS[Math.floor(r() * F.TRASH_KINDS.length)],
    x: 600 + r() * 2700,
    y: CY.ground + 200 + r() * 330,
    rot: r() * 360,
    s: 0.55 + r() * 0.4,
  }));
})();

// mood: 'golden' | 'sunset'; cleaned 0..1 removes the litter; cheer bounces the
// crowd; gesture raises Dadi's hand.
function courtyard(t, o = {}) {
  const {
    mood = 'golden', cleaned = 0, cheer = 0, gesture = 0,
    dadiBottle = 0, basketFill = 0, boyWalk = -1, kidsUp = 0, potPinwheel = 0,
  } = o;
  const sky = A.sky(mood, CY.W, CY.H);
  const vig = SC.vignette(FRAME_W, FRAME_H, 0.3);
  const breeze = wobble(t, 0.5, 9);
  const out = [];

  // With a plate behind, everything from the sky down to the mango tree comes
  // from the painting instead; only what moves is still drawn here.
  if (!USE_PLATES) {
  out.push(`<rect x="-400" y="-900" width="${CY.W + 800}" height="${CY.H + 1200}" fill="url(#sky_${mood})"/>`);
  out.push(A.sun(mood === 'sunset' ? 3050 : 2950, mood === 'sunset' ? 760 : 250,
    mood === 'sunset' ? 130 : 92,
    mood === 'sunset' ? '#FFD08A' : '#FFF0C0', '#FFD873', Math.sin(t * 0.7)));

  // Drifting clouds, slowest layer.
  for (const [cx, cy, cs, co] of [[400, 240, 1.1, 0.8], [1500, 170, 0.8, 0.62],
  [2500, 300, 0.95, 0.5], [3300, 200, 0.7, 0.55]]) {
    out.push(A.cloud((cx + t * 5) % (CY.W + 500) - 250, cy, cs, co,
      mood === 'sunset' ? '#FFE6C9' : '#FFFFFF'));
  }

  // A distant river, only seen once the camera rises in the last scene.
  out.push(`<rect x="-500" y="880" width="${CY.W + 1000}" height="96" fill="#7FC4DF"/>`);
  for (let i = 0; i < 5; i++) {
    out.push(`<path d="M ${f(-120 + ((t * 14 + i * 300) % 600))} ${f(898 + i * 16)} q 70 -8 140 0 t 140 0 t 140 0 t 140 0 t 140 0 t 140 0 t 140 0 t 140 0 t 140 0 t 140 0 t 140 0 t 140 0 t 140 0 t 140 0 t 140 0 t 140 0 t 140 0 t 140 0 t 140 0 t 140 0 t 140 0 t 140 0 t 140 0 t 140 0 t 140 0 t 140 0 t 140 0"
      fill="none" stroke="#C9ECF7" stroke-width="5" opacity="0.5"/>`);
  }
  out.push(SC.treeLine(CY.W, CY.treeLine, '#3C6E20', 3, 1.1, 1));
  out.push(SC.bambooFence(2680, CY.ground + 6, 900, 1.0));
  out.push(SC.bambooFence(-40, CY.ground + 6, 420, 1.0));
  out.push(`<rect x="-500" y="${CY.ground}" width="${CY.W + 1000}" height="${CY.H - CY.ground + 500}" fill="#7FBD44"/>`);
  out.push(`<ellipse cx="1800" cy="${CY.ground + 330}" rx="1800" ry="300" fill="#8FCB50" opacity="0.6"/>`);

  // Midground planting.
  out.push(SC.bush(300, CY.ground + 40, 1.1, '#4E8A28', breeze * 0.3));
  out.push(SC.bush(1620, CY.ground + 20, 0.85, '#4E8A28', breeze * 0.25));
  out.push(SC.bush(3380, CY.ground + 60, 1.2, '#4E8A28', breeze * 0.35));
  out.push(SC.bananaPlant(3150, CY.ground + 110, 1.05, breeze * 0.5));
  out.push(SC.bananaPlant(140, CY.ground + 150, 0.9, breeze * 0.4));

  out.push(SC.shadow(CY.house.x, CY.house.y + 12, 230, 40, 0.16));
  out.push(A.mudHouse(CY.house.x, CY.house.y, 1.05));

  // The mango tree Dadi sits under, with light coming through the canopy.
  out.push(SC.shadow(CY.mango.x, CY.mango.y + 10, 240, 44, 0.2));
  out.push(A.mangoTree(CY.mango.x, CY.mango.y, 1.15, breeze));
  }
  // Light through the canopy is an effect, so it stays over the plate too.
  out.push(SC.godRays(CY.mango.x + 60, CY.mango.y - 520, t, mood === 'sunset' ? 0.5 : 1, 6));

  // The clay pot by Dadi's stool, with the handmade pinwheel in it at the end.
  out.push(SC.shadow(CY.pot.x, CY.pot.y + 8, 46, 12, 0.18));
  out.push(`<g transform="translate(${CY.pot.x},${CY.pot.y})">
    <ellipse cx="0" cy="-36" rx="40" ry="44" fill="#C06A3E" ${A.S(5)}/>
    <ellipse cx="0" cy="-74" rx="22" ry="11" fill="#9C5330" ${A.S(4)}/></g>`);
  if (potPinwheel > 0) {
    out.push(F.pinwheel(CY.pot.x + 6, CY.pot.y - 190, 0.62, t * 190 * potPinwheel, 0));
  }

  // Villagers at the back, children in front with their backs to us.
  out.push(SC.shadow(CY.elder.x, CY.elder.y + 6, 60, 16, 0.18));
  out.push(F.elder(CY.elder.x, CY.elder.y, 1.0, wobble(t, 0.8, 2.5)));
  out.push(SC.shadow(CY.mother.x, CY.mother.y + 6, 76, 18, 0.18));
  out.push(F.motherWithBaby(CY.mother.x, CY.mother.y, 1.0, wobble(t, 1.1, 4)));

  out.push(SC.shadow(CY.basket.x, CY.basket.y + 4, 60, 16, 0.2));
  out.push(A.juteBasket(CY.basket.x, CY.basket.y, 1.15, basketFill));

  out.push(A.mat(CY.mat.x, CY.mat.y, CY.mat.w, CY.mat.h));

  // Dadi, with her storytelling hand and (late in the film) a bottle in it.
  out.push(SC.shadow(CY.dadi.x, CY.dadi.y + 40, 90, 22, 0.2));
  out.push(F.dadi(CY.dadi.x, CY.dadi.y, 1.15, gesture, wobble(t, 0.6, 1.2)));
  if (dadiBottle > 0) {
    const ga = -20 - gesture * 70;
    const rad = ga * Math.PI / 180;
    const hx = CY.dadi.x + 1.15 * (54 + (90 - 54) * Math.cos(rad) - (-18 + 74) * Math.sin(rad));
    const hy = CY.dadi.y + 1.15 * (-74 + (90 - 54) * Math.sin(rad) + (-18 + 74) * Math.cos(rad));
    out.push(F.trash('bottle', hx, hy - 26, 1.25, 8, dadiBottle));
  }

  CY.kids.forEach((k, i) => {
    const hop = kidsUp * Math.max(0, Math.sin(t * 6 + i * 1.7)) * 40;
    out.push(F.childBack(k.x, k.y, k.s, k.c,
      wobble(t + i, 1.6, 4 + cheer * 16, i) - hop, k.hair));
  });

  // The little boy who carries the bottle to the basket.
  if (boyWalk >= 0) {
    const bx = lerp(CY.mat.x - 300, CY.basket.x - 120, ease.inOut(boyWalk));
    const hop = Math.abs(Math.sin(boyWalk * 22)) * 14;
    out.push(SC.shadow(bx, CY.ground + 360, 44, 12, 0.18));
    out.push(F.childStanding(bx, CY.ground + 360, 1.15, '#E8734A',
      boyWalk > 0.82 ? 0.8 : 0.25, hop));
  }

  // Children scattering to pick up litter at the end.
  if (kidsUp > 0) {
    const r = rng(77);
    for (let i = 0; i < 4; i++) {
      const px = 900 + r() * 2000;
      const ph = r() * 6;
      const hop = Math.abs(Math.sin(t * 5 + ph)) * 26 * kidsUp;
      out.push(SC.shadow(px, CY.ground + 300 + i * 50, 40, 11, 0.16 * kidsUp));
      out.push(`<g opacity="${f(kidsUp)}">${F.childStanding(px, CY.ground + 300 + i * 50,
        1.0 + i * 0.05, ['#4FA9D8', '#F2C94C', '#8E6BC4', '#54B87E'][i],
        0.5 + 0.5 * Math.sin(t * 4 + ph), hop, i % 2 === 0)}</g>`);
    }
  }

  // Litter on the ground, cleared away as `cleaned` rises.
  CY_LITTER.forEach((L, i) => {
    const gone = clamp((cleaned * 20 - i) / 3);
    if (gone >= 1) return;
    out.push(SC.shadow(L.x, L.y + 22 * L.s, 30 * L.s, 8 * L.s, 0.15 * (1 - gone)));
    out.push(F.trash(L.kind, L.x, L.y, L.s, L.rot, 1 - gone));
  });

  out.push(A.marigold(560, CY.ground + 180, 1.5, wobble(t, 1.2, 4)));
  out.push(A.marigold(620, CY.ground + 210, 1.3, wobble(t, 1.1, 4, 1)));
  out.push(A.marigold(2520, CY.ground + 250, 1.6, wobble(t, 1.3, 5, 2)));
  out.push(A.marigold(3260, CY.ground + 200, 1.4, wobble(t, 1.0, 4, 3)));
  out.push(A.grassTuft(880, CY.ground + 300, 1.8, '#4E8A28', breeze * 0.5));
  out.push(A.grassTuft(3020, CY.ground + 340, 2.0, '#4E8A28', breeze * 0.6));
  out.push(SC.foregroundGrass(CY.W, CY.H + 30, '#4C8426', 1.15, breeze, 0.9));

  return { defs: sky.defs + vig.defs, world: out.join(''), overlay: vig.body };
}

/* ========================================================= river world ==== */

const RV = {
  W: 4400, H: 1600,
  farBank: 820,    // Jangjal's side — the top edge of the water
  nearBank: 1180,  // the heroes' side
  heroFoot: 1360,
  jangjal: { x: 1280, foot: 792 },
  heroes: { shuddho: 2980, dipti: 3380 },
  bins: [{ x: 2360, y: 1360 }, { x: 3860, y: 1360 }],
};

// Every piece of litter in the river scene, with where it ends up once the
// whirlwind takes hold.
const RIVER_TRASH = (() => {
  const r = rng(2024);
  const items = [];
  for (let i = 0; i < 82; i++) {
    const inWater = r() < 0.45;
    const x = 120 + r() * (RV.W - 400);
    const y = inWater
      ? RV.farBank + 40 + r() * (RV.nearBank - RV.farBank - 70)
      : (r() < 0.5 ? RV.farBank - 10 - r() * 90 : RV.nearBank + 60 + r() * 380);
    // Trash piles thickest where Jangjal forms.
    const nearMonster = Math.abs(x - RV.jangjal.x) < 700;
    const target = RV.bins.reduce((best, b) =>
      Math.abs(b.x - x) < Math.abs(best.x - x) ? b : best);
    items.push({
      kind: F.TRASH_KINDS[Math.floor(r() * F.TRASH_KINDS.length)],
      x, y, inWater,
      rot: r() * 360,
      s: (inWater ? 0.6 : 0.75) + r() * 0.5 + (nearMonster ? 0.2 : 0),
      bobPh: r() * 7,
      delay: r(),           // staggers the fly-away
      arc: 180 + r() * 420, // how high it loops on the way to the bin
      spin: (r() < 0.5 ? -1 : 1) * (360 + r() * 720),
      target,
    });
  }
  return items;
})();

// foul 1 = the choked river, 0 = clear water. vacuum 0..1 flies the litter away.
function riverside(t, o = {}) {
  const {
    foul = 1, vacuum = 0, whirl = 0, lilies = 0, sunBreak = 0,
    jangjalScale = 0, jangjalX = RV.jangjal.x, jangjalLean = 0, jangjalOp = 1,
    maskFly = -1, heroes = null, pinSpin = 0, pinGlow = 0, sparklePower = 0,
  } = o;
  const mood = foul > 0.5 ? 'foul' : 'day';
  const skyFoul = A.sky('foul', RV.W, RV.H);
  const skyDay = A.sky('day', RV.W, RV.H);
  const vig = SC.vignette(FRAME_W, FRAME_H, 0.32);
  const breeze = wobble(t, 0.6, 8);
  const out = [];

  // Cross-fade the two skies rather than switching, so the world heals visibly.
  // Behind a plate the sky and the far treeline are painted, but the water and
  // the banks below stay vector so they can still heal as `foul` falls.
  if (!USE_PLATES) {
    out.push(`<rect x="-400" y="-900" width="${RV.W + 800}" height="${RV.H + 1200}" fill="url(#sky_day)"/>`);
    out.push(`<rect x="-400" y="-900" width="${RV.W + 800}" height="${RV.H + 1200}" fill="url(#sky_foul)" opacity="${f(foul)}"/>`);
    out.push(A.sun(3200, 300, 96, '#FFF4CF', '#FFE08A', Math.sin(t * 0.8)));
    for (const [cx, cy, cs, co] of [[600, 220, 1.0, 0.7], [1900, 150, 0.8, 0.55], [3400, 260, 0.9, 0.6]]) {
      out.push(A.cloud((cx + t * 6) % (RV.W + 500) - 250, cy, cs,
        co * (1 - foul * 0.4), foul > 0.5 ? '#D8D6BC' : '#FFFFFF'));
    }
    out.push(SC.treeLine(RV.W, RV.farBank - 120, foul > 0.5 ? '#5E6B3E' : '#3C6E20', 5, 1.0, 1));
  }

  // The sun breaking through is an effect, so it plays over the plate as well.
  if (sunBreak > 0) out.push(SC.godRays(3200, 300, t, sunBreak * 0.9, 7));

  // Far bank: muddy and littered while foul, green once healed.
  out.push(SC.foulBank(RV.W, RV.farBank - 80, t, foul));
  const farEdge = `q 220 -34 460 -6 t 480 -14 t 500 10 t 600 -8 t 700 4 t 620 -8 t 640 6 t 660 -4 t 680 6`;
  out.push(`<path d="M -400 ${RV.farBank + 260} L -400 ${RV.farBank - 66} ${farEdge} L ${RV.W + 400} ${RV.farBank + 260} Z"
    fill="#6FB038" opacity="${f(1 - foul)}"/>`);

  out.push(SC.river(RV.W, RV.farBank, RV.nearBank - RV.farBank, foul, t, t * 20));

  if (lilies > 0) {
    const r = rng(8);
    for (let i = 0; i < 11; i++) {
      const lx = 260 + r() * (RV.W - 600);
      const ly = RV.farBank + 70 + r() * (RV.nearBank - RV.farBank - 120);
      const k = clamp((lilies * 13 - i) / 2.5);
      if (k <= 0) continue;
      out.push(A.waterLily(lx, ly, 0.9 + r() * 0.5, k, wobble(t + i, 1.3, 5, i)));
    }
  }

  // Near bank, where the heroes stand and the collection baskets wait.
  const nearEdge = `q 300 -30 620 -8 t 640 -16 t 660 12 t 700 -10 t 800 6 t 660 -8 t 640 10 t 680 -6 t 700 8`;
  const nearPath = `M -400 ${RV.H + 400} L -400 ${RV.nearBank} ${nearEdge} L ${RV.W + 400} ${RV.H + 400} Z`;
  out.push(`<path d="${nearPath}" fill="${foul > 0.5 ? '#86864F' : '#7FBD44'}" ${A.S(5)}/>`);
  out.push(`<path d="${nearPath}" fill="#7FBD44" opacity="${f(1 - foul)}" stroke="none"/>`);

  for (const b of RV.bins) {
    out.push(SC.shadow(b.x, b.y + 4, 60, 16, 0.2));
  }
  out.push(A.juteBasket(RV.bins[0].x, RV.bins[0].y, 1.3, clamp(vacuum * 1.4)));
  out.push(A.bin(RV.bins[1].x, RV.bins[1].y, 1.3));

  // Jangjal, built from the trash heap and later swept away.
  if (jangjalScale > 0.01 && jangjalOp > 0.01) {
    const h = 980 * jangjalScale;
    const stomp = jangjalScale > 0.9 ? Math.abs(Math.sin(t * 2.2)) * 18 : 0;
    out.push(SC.shadow(jangjalX, RV.jangjal.foot + 6, 190 * jangjalScale,
      44 * jangjalScale, 0.22 * jangjalOp));
    out.push(place('jangjal', jangjalX, RV.jangjal.foot - stomp, h, {
      lean: jangjalLean + wobble(t, 1.4, 1.6),
      opacity: jangjalOp,
    }));
  }

  // The red sack-mask knocked off at the end, looping into the bin.
  if (maskFly >= 0) {
    const k = ease.inOut(maskFly);
    const sx = jangjalX, sy = RV.jangjal.foot - 900 * Math.max(jangjalScale, 0.18);
    const tx = RV.bins[0].x, ty = RV.bins[0].y - 70;
    const mx = lerp(sx, tx, k);
    const my = lerp(sy, ty, k) - Math.sin(k * Math.PI) * 300;
    out.push(F.jangjalMask(mx, my, 1.1 * (1 - k * 0.45), maskFly * 720, clamp(1 - (maskFly - 0.85) / 0.15)));
  }

  // Litter: either lying where it fell, or arcing into a basket.
  RIVER_TRASH.forEach((L) => {
    const k = clamp((vacuum * 1.9 - L.delay * 0.9));
    const bob = L.inWater ? wobble(t + L.bobPh, 1.4, 6, L.bobPh) : 0;
    if (k <= 0) {
      out.push(F.trash(L.kind, L.x, L.y + bob, L.s, L.rot + (L.inWater ? wobble(t, 1, 5, L.bobPh) : 0)));
      return;
    }
    if (k >= 1) return;
    const e = ease.inOut(k);
    const x = lerp(L.x, L.target.x, e);
    const y = lerp(L.y, L.target.y - 70, e) - Math.sin(e * Math.PI) * L.arc;
    out.push(F.trash(L.kind, x, y, L.s * (1 - e * 0.35), L.rot + L.spin * e, 1 - Math.pow(e, 4)));
  });

  if (whirl > 0) {
    const src = heroes ? pinwheelAnchor(heroes.diptiX, RV.heroFoot, heroes.h) : { x: 3380, y: 700 };
    out.push(SC.whirlwind(src.x, src.y, t, whirl, 0.55 + whirl * 0.62));
  }

  // The heroes themselves.
  if (heroes) {
    const { shuddhoX, diptiX, h, hop = 0, leanIn = 0, op = 1 } = heroes;
    out.push(SC.shadow(shuddhoX, RV.heroFoot + 4, 120, 28, 0.2 * op));
    out.push(place('shuddho', shuddhoX, RV.heroFoot, h, {
      bob: -hop + wobble(t, 1.5, 4), lean: leanIn, opacity: op,
    }));
    out.push(SC.shadow(diptiX, RV.heroFoot + 4, 100, 24, 0.2 * op));
    out.push(place('dipti', diptiX, RV.heroFoot, h, {
      bob: -hop + wobble(t + 1, 1.5, 4), lean: -leanIn, opacity: op,
    }));
    const p = pinwheelAnchor(diptiX, RV.heroFoot, h, { bob: -hop + wobble(t + 1, 1.5, 4) });
    out.push(F.pinwheel(p.x, p.y, p.scale, t * (40 + pinSpin * 900), pinGlow));
  }

  if (sparklePower > 0) {
    out.push(SC.sparkles(31, RV.W / 2, (RV.farBank + RV.nearBank) / 2, RV.W / 2.1, t, 60, sparklePower));
  }
  if (foul > 0.25) out.push(SC.stink(13, RV.W, RV.farBank, t, foul));

  out.push(SC.foregroundGrass(RV.W, RV.H - 40, foul > 0.5 ? '#5A6134' : '#38691F',
    1.35, breeze, 0.95));

  return {
    defs: skyFoul.defs + skyDay.defs + vig.defs,
    world: out.join(''),
    overlay: vig.body,
  };
}

/* ============================================================ titles ====== */

const FONT = `font-family="Nirmala UI, Kalpurush, Noto Sans Bengali, sans-serif"`;

function titleCard(k, scale = 1) {
  if (k <= 0) return '';
  const y = FRAME_H / 2;
  return `<g opacity="${f(k)}" transform="translate(${FRAME_W / 2},${y}) scale(${f(scale)})">
    <rect x="-640" y="-180" width="1280" height="318" rx="34" fill="#17210E" opacity="0.17"/>
    <text x="0" y="-26" text-anchor="middle" ${FONT} font-size="150" font-weight="700"
      fill="#FFFFFF" stroke="#2B2118" stroke-width="10" paint-order="stroke">শুদ্ধ বাতাস</text>
    <text x="0" y="74" text-anchor="middle" ${FONT} font-size="54" fill="#FFE9A8"
      stroke="#2B2118" stroke-width="6" paint-order="stroke">একটি পরিবেশ-বন্ধু গল্প</text>
  </g>`;
}

function endCard(k) {
  if (k <= 0) return '';
  return `<g opacity="${f(k)}" transform="translate(${FRAME_W / 2},${FRAME_H / 2})">
    <rect x="-780" y="-158" width="1560" height="286" rx="30" fill="#17210E" opacity="0.20"/>
    <text x="0" y="-30" text-anchor="middle" ${FONT} font-size="78" font-weight="700"
      fill="#FFFFFF" stroke="#2B2118" stroke-width="8" paint-order="stroke">বাংলাদেশকে পরিষ্কার রাখুন।</text>
    <text x="0" y="68" text-anchor="middle" ${FONT} font-size="68" font-weight="700"
      fill="#FFE9A8" stroke="#2B2118" stroke-width="8" paint-order="stroke">একবার ব্যবহারযোগ্য প্লাস্টিককে না বলুন।</text>
  </g>`;
}

/* ============================================================= scenes ===== */

const SCENES = [

  /* 1 ----------------------------------------------- title over the village */
  {
    id: '01-title', dur: 18, plate: 'courtyard-golden',
    draw(t) {
      const s = courtyard(t, { mood: 'golden', potPinwheel: 0.5 });
      const cam = track([
        { at: 0, x: 1620, y: 900, zoom: 0.76 },
        { at: 18, x: 2180, y: 980, zoom: 0.90 },
      ], t);
      const k = Math.min(span(t, 2.2, 4.4), 1 - span(t, 14.2, 16.6));
      return {
        defs: s.defs, world: s.world, cam,
        screen: s.overlay + titleCard(k, lerp(0.95, 1, span(t, 2.2, 6)))
          + SC.fadeToBlack(FRAME_W, FRAME_H, 1 - span(t, 0, 1.6)),
      };
    },
  },

  /* 2 ------------------------------------------- Dadi tells the story ----- */
  {
    id: '02-dadi', dur: 56, plate: 'courtyard-golden',
    draw(t) {
      // She lifts her hand on the two big story beats.
      const gesture = Math.max(
        Math.sin(clamp(span(t, 17, 24)) * Math.PI) * 0.9,
        Math.sin(clamp(span(t, 31, 39)) * Math.PI) * 1.0);
      const s = courtyard(t, { mood: 'golden', gesture, cheer: span(t, 40, 46) * 0.35 });
      const cam = track([
        { at: 0, x: 880, y: 1010, zoom: 0.84 },
        { at: 14, x: 1640, y: 1040, zoom: 0.90 },
        { at: 30, x: 2340, y: 1130, zoom: 1.24 },
        { at: 40, x: 2310, y: 1110, zoom: 1.28 },
        { at: 49, x: 1640, y: 1250, zoom: 1.34 },
        { at: 56, x: 1900, y: 500, zoom: 0.84, ease: 'in' },
      ], t);
      return {
        defs: s.defs, world: s.world, cam,
        screen: s.overlay
          + SC.wash(FRAME_W, FRAME_H, '#FFFFFF', span(t, 53.5, 56) * 0.95),
      };
    },
  },

  /* 3 ------------------------------------ the foul river and Jangjal ------ */
  {
    id: '03-jangjal', dur: 76, plate: 'river-foul',
    draw(t) {
      // He assembles out of the heap, then stalks downstream.
      const rise = span(t, 25, 33);
      const scale = rise <= 0 ? 0 : 0.06 + ease.elastic(rise) * 0.94;
      const walk = span(t, 46, 64);
      const x = lerp(RV.jangjal.x, RV.jangjal.x + 780, ease.inOut(walk));
      const s = riverside(t, {
        foul: 1 - span(t, 68, 76) * 0.12,
        jangjalScale: scale,
        jangjalX: x,
        jangjalLean: Math.sin(t * 2.2) * 2.4 * (walk > 0 && walk < 1 ? 1 : 0.3),
      });
      const cam = track([
        { at: 0, x: 620, y: 900, zoom: 0.84 },
        { at: 16, x: 1240, y: 920, zoom: 0.90 },
        { at: 24, x: 1280, y: 980, zoom: 1.10 },
        { at: 33, x: 1280, y: 430, zoom: 0.72 },
        { at: 44, x: 1310, y: 300, zoom: 0.94 },
        // He stands 980 tall with his feet at y=792, so the top of his mask is
        // at y=-188. These two used to sit at y=600/780, putting the top of
        // frame at -58 and +180 and slicing his head off for the whole walk.
        // Keeping the top of frame near -270 leaves him about 80px of headroom.
        { at: 62, x: 2100, y: 380, zoom: 0.82 },
        { at: 76, x: 2560, y: 430, zoom: 0.78 },
      ], t);
      // Ground-shake as he lands and as he stomps.
      const shake = (rise > 0.75 && rise < 1 ? 1 : 0) * 10
        + (walk > 0 && walk < 1 ? Math.max(0, Math.sin(t * 2.2 * Math.PI)) * 4 : 0);
      cam.x += Math.sin(t * 41) * shake;
      cam.y += Math.cos(t * 37) * shake;
      return {
        defs: s.defs, world: s.world, cam,
        screen: s.overlay
          + SC.wash(FRAME_W, FRAME_H, '#FFFFFF', 1 - span(t, 0, 2.6))
          + SC.wash(FRAME_W, FRAME_H, '#6E7A52', 0.1),
      };
    },
  },

  /* 4 --------------------------------------- Shuddho and Dipti arrive ----- */
  {
    id: '04-heroes', dur: 56, plate: 'river-foul',
    draw(t) {
      const inS = ease.out(span(t, 0.5, 6));
      const inD = ease.out(span(t, 1.8, 7.6));
      const pinSpin = ease.inOut(span(t, 20, 40));
      const pinGlow = span(t, 24, 44);
      const s = riverside(t, {
        foul: 0.88 - span(t, 38, 56) * 0.16,
        jangjalScale: 1, jangjalX: RV.jangjal.x + 780,
        jangjalLean: Math.sin(t * 1.3) * 2,
        heroes: {
          shuddhoX: lerp(RV.W + 420, RV.heroes.shuddho, inS),
          diptiX: lerp(RV.W + 700, RV.heroes.dipti, inD),
          h: 625, hop: 0,
        },
        pinSpin, pinGlow,
        sparklePower: pinGlow * 0.55,
      });
      const cam = track([
        { at: 0, x: 3300, y: 1060, zoom: 0.90 },
        { at: 9, x: 3180, y: 1060, zoom: 0.94 },
        { at: 19, x: 3010, y: 1070, zoom: 1.16 },
        { at: 30, x: 3400, y: 1020, zoom: 1.20 },
        { at: 42, x: 3180, y: 1020, zoom: 0.96 },
        { at: 56, x: 3160, y: 1000, zoom: 1.04 },
      ], t);
      return {
        defs: s.defs, world: s.world, cam,
        screen: s.overlay + SC.wash(FRAME_W, FRAME_H, '#FFE9A8', pinGlow * 0.14),
      };
    },
  },

  /* 5 ------------------------------------------------- the whirlwind ------ */
  {
    id: '05-whirlwind', dur: 78, plate: 'river-foul',
    draw(t) {
      const whirl = Math.min(span(t, 0, 6), 1 - span(t, 62, 70));
      const vacuum = ease.inOut(span(t, 6, 48));
      const foul = lerp(0.72, 0, ease.inOut(span(t, 10, 50)));
      const shrink = span(t, 16, 50);
      const maskFly = t >= 48 && t <= 56 ? span(t, 48, 56) : -1;
      const gone = span(t, 50, 56);
      const hi5 = span(t, 64, 70);
      const s = riverside(t, {
        foul, vacuum, whirl,
        lilies: span(t, 34, 56),
        sunBreak: span(t, 50, 62),
        jangjalScale: lerp(1, 0.16, ease.inOut(shrink)),
        jangjalX: RV.jangjal.x + 780 - ease.out(shrink) * 260,
        jangjalLean: Math.sin(t * 3.4) * (3 + shrink * 7),
        jangjalOp: 1 - gone,
        maskFly,
        heroes: {
          shuddhoX: lerp(RV.heroes.shuddho, RV.heroes.dipti - 330, ease.out(hi5)),
          diptiX: RV.heroes.dipti,
          h: 625,
          hop: Math.sin(hi5 * Math.PI) * 90,
          leanIn: Math.sin(hi5 * Math.PI) * 9,
        },
        pinSpin: 1, pinGlow: Math.min(1, span(t, 0, 4) * 1.2) * (1 - span(t, 64, 74)),
        sparklePower: Math.min(1, span(t, 2, 10)) * (1 - span(t, 70, 78) * 0.5),
      });
      const cam = track([
        { at: 0, x: 3200, y: 1000, zoom: 1.02 },
        { at: 8, x: 2500, y: 800, zoom: 0.70 },
        { at: 26, x: 1960, y: 780, zoom: 0.70 },
        { at: 44, x: 1920, y: 820, zoom: 0.82 },
        { at: 56, x: 2320, y: 900, zoom: 0.78 },
        { at: 66, x: 3180, y: 1040, zoom: 1.08 },
        { at: 78, x: 3180, y: 1000, zoom: 1.00 },
      ], t);
      const burst = Math.max(0, Math.sin(span(t, 2, 7) * Math.PI)) * 6;
      cam.x += Math.sin(t * 33) * burst;
      return {
        defs: s.defs, world: s.world, cam,
        screen: s.overlay
          + SC.wash(FRAME_W, FRAME_H, '#FFF6D8', Math.max(0, Math.sin(span(t, 2, 9) * Math.PI)) * 0.4)
          + SC.wash(FRAME_W, FRAME_H, '#FFFFFF', span(t, 75, 78) * 0.9),
      };
    },
  },

  /* 6 ------------------------------------------ back in the courtyard ----- */
  {
    id: '06-return', dur: 44, plate: 'courtyard-golden',
    draw(t) {
      const boyWalk = t >= 22 && t <= 34 ? span(t, 22, 34) : -1;
      const s = courtyard(t, {
        mood: 'golden',
        cheer: Math.min(span(t, 1, 5), 1) * (1 - span(t, 20, 26) * 0.6),
        gesture: Math.sin(clamp(span(t, 12, 22)) * Math.PI) * 0.95,
        dadiBottle: span(t, 13, 16) * (1 - span(t, 23, 25)),
        basketFill: span(t, 32, 36),
        boyWalk,
        kidsUp: span(t, 34, 40),
        cleaned: span(t, 34, 44),
        potPinwheel: 0.4,
      });
      const cam = track([
        { at: 0, x: 1900, y: 540, zoom: 0.84 },
        { at: 8, x: 1800, y: 1000, zoom: 0.96 },
        { at: 18, x: 2300, y: 1020, zoom: 1.26 },
        { at: 30, x: 2560, y: 1120, zoom: 1.06 },
        { at: 44, x: 1900, y: 1040, zoom: 0.88 },
      ], t);
      return {
        defs: s.defs, world: s.world, cam,
        screen: s.overlay + SC.wash(FRAME_W, FRAME_H, '#FFFFFF', 1 - span(t, 0, 2.8)),
      };
    },
  },

  /* 7 ------------------------------------------- sunset rise and end card - */
  {
    id: '07-sunset', dur: 32, plate: 'courtyard-sunset',
    draw(t) {
      const s = courtyard(t, {
        mood: 'sunset', cleaned: 1, potPinwheel: 1,
        kidsUp: 1 - span(t, 6, 12), cheer: 0.2,
      });
      const cam = track([
        { at: 0, x: 2300, y: 1080, zoom: 1.10 },
        { at: 13, x: 2500, y: 700, zoom: 0.86 },
        { at: 32, x: 2700, y: 330, zoom: 0.70 },
      ], t);
      const k = Math.min(span(t, 13, 16.5), 1 - span(t, 27.5, 30));
      return {
        defs: s.defs, world: s.world, cam,
        screen: s.overlay
          + SC.sparkles(55, FRAME_W / 2, FRAME_H * 0.62, 900, t, 22, 0.35, '#FFE9B8')
          + endCard(k)
          + SC.fadeToBlack(FRAME_W, FRAME_H, span(t, 28, 32)),
      };
    },
  },
];

/* ============================================================ assembly ==== */

// One frame: the world drawn under a moving viewBox, with screen-space overlays
// (vignette, titles, fades) painted on top in fixed 1920x1080 coordinates.
function frameSVG(scene, t) {
  const r = scene.draw(t);
  return Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" ` +
    `width="${FRAME_W}" height="${FRAME_H}" viewBox="0 0 ${FRAME_W} ${FRAME_H}">` +
    `<defs>${r.defs}</defs>` +
    `<svg x="0" y="0" width="${FRAME_W}" height="${FRAME_H}" viewBox="${viewBox(r.cam)}" ` +
    `preserveAspectRatio="xMidYMid slice">${r.world}</svg>` +
    (r.screen || '') +
    `</svg>`
  );
}

// The same frame, but with the camera handed back so the renderer can crop the
// matching piece of the background plate and composite this layer over it.
// With a plate the vector layer is transparent wherever the painting shows.
function frameParts(scene, t) {
  const r = scene.draw(t);
  const svg = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" ` +
    `width="${FRAME_W}" height="${FRAME_H}" viewBox="0 0 ${FRAME_W} ${FRAME_H}">` +
    `<defs>${r.defs}</defs>` +
    `<svg x="0" y="0" width="${FRAME_W}" height="${FRAME_H}" viewBox="${viewBox(r.cam)}" ` +
    `preserveAspectRatio="xMidYMid slice">${r.world}</svg>` +
    (r.screen || '') +
    `</svg>`
  );
  return { svg, cam: r.cam };
}

// Where to cut the padded plate for a given camera, in plate pixels. The plate
// is stored at world scale, so this is just the viewBox shifted by the padding.
function plateCrop(plateName, cam) {
  const p = PLATE[plateName];
  if (!p) return null;
  const w = FRAME_W / cam.zoom;
  const h = FRAME_H / cam.zoom;
  return {
    file: p.file,
    left: Math.round(cam.x - w / 2 + PLATE.pad.left),
    top: Math.round(cam.y - h / 2 + PLATE.pad.top),
    width: Math.round(w),
    height: Math.round(h),
  };
}

const TOTAL = SCENES.reduce((n, s) => n + s.dur, 0);

module.exports = {
  SCENES, frameSVG, frameParts, plateCrop, PLATE, USE_PLATES,
  FRAME_W, FRAME_H, TOTAL, CY, RV,
};
