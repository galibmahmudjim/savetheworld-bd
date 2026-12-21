// Prepares the AI-painted background plates for the renderer.
//
// Each plate is scaled to its world's exact size and then padded, because the
// camera routinely looks past the edges of the world — Jangjal's head reaches
// world y = -188, and the closing rise in scene 7 puts the top of frame at
// about y = -441.
//
// The padding is mirrored, not edge-replicated: replicating a row of varied
// cloud upward smears it into vertical streaks that are obvious on screen,
// whereas a reflection carries real cloud detail. The camera never rises far
// enough to reach the point where the reflection would pull the treeline back
// in upside down (that would need the top of frame above y = -688).
//
//   node video/plates/build.js
const path = require('path');
const sharp = require('../lib/sharp');

const DIR = __dirname;

// Must match PLATE in film.js.
const PAD = { left: 800, top: 800, right: 800, bottom: 400 };

const PLATES = [
  { src: 'courtyard-golden.png', out: 'courtyard-golden-pad.png', w: 3600, h: 1600 },
  { src: 'courtyard-sunset.png', out: 'courtyard-sunset-pad.png', w: 3600, h: 1600 },
  { src: 'river-foul.png', out: 'river-foul-pad.png', w: 4400, h: 1600 },
];

(async () => {
  for (const p of PLATES) {
    const img = sharp(path.join(DIR, p.src));
    const meta = await img.metadata();
    const buf = await img
      .resize(p.w, p.h, { fit: 'fill' })
      .extend({ ...PAD, extendWith: 'mirror' })
      .png({ compressionLevel: 6 })
      .toBuffer();
    await sharp(buf).toFile(path.join(DIR, p.out));
    console.log(`${p.src} ${meta.width}x${meta.height} -> ${p.out} `
      + `${p.w + PAD.left + PAD.right}x${p.h + PAD.top + PAD.bottom}`);
  }
})().catch((e) => { console.error(e.message); process.exit(1); });
