// Turn the white-background character art into transparent cutouts.
// A luma key would punch holes in Shuddho's white shirt and socks, so instead we
// flood fill inward from the image border: the black ink outlines stop the fill
// at the character's silhouette, and the soft grey contact shadow gets eaten too.
const path = require('path');
const sharp = require('./sharp');

const SRC = 'E:/savetheworld-bd';
const OUT = path.join(__dirname, '..', 'build', 'cutouts');

// File names in the repo have Dipti and Jangjal swapped; map by actual content.
const CHARACTERS = [
  { name: 'shuddho', file: 'shuddho.jpeg' },
  { name: 'jangjal', file: 'dipti.jpeg' },
  // Dipti's pinwheel is painted into the art, so it can never turn. Punch it
  // out here and the film draws a vector copy over the hub that really spins.
  // Coordinates are fractions of the keyed-and-trimmed image.
  { name: 'dipti', file: 'jangjal.jpeg', erase: { x: 0.8390, y: 0.0971, r: 0.1290 } },
];

const isBackground = (r, g, b) => {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  return min > 188 && max - min < 26; // near-white or the light grey shadow
};

async function cut({ name, file, erase }) {
  const img = sharp(path.join(SRC, file)).ensureAlpha();
  const { data, info } = await img.raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h, channels: ch } = info;

  const bg = new Uint8Array(w * h);
  const stack = [];
  for (let x = 0; x < w; x++) { stack.push(x, x + (h - 1) * w); }
  for (let y = 0; y < h; y++) { stack.push(y * w, w - 1 + y * w); }

  while (stack.length) {
    const p = stack.pop();
    if (bg[p]) continue;
    const o = p * ch;
    if (!isBackground(data[o], data[o + 1], data[o + 2])) continue;
    bg[p] = 1;
    const x = p % w, y = (p - x) / w;
    if (x > 0) stack.push(p - 1);
    if (x < w - 1) stack.push(p + 1);
    if (y > 0) stack.push(p - w);
    if (y < h - 1) stack.push(p + w);
  }

  // Soften the cut by one pixel so no white fringe survives the alpha edge.
  for (let p = 0; p < w * h; p++) {
    const o = p * ch;
    if (bg[p]) { data[o + 3] = 0; continue; }
    const x = p % w, y = (p - x) / w;
    let near = 0;
    if (x > 0 && bg[p - 1]) near++;
    if (x < w - 1 && bg[p + 1]) near++;
    if (y > 0 && bg[p - w]) near++;
    if (y < h - 1 && bg[p + w]) near++;
    if (near) data[o + 3] = 150;
  }

  const trimmedPng = await sharp(data, { raw: { width: w, height: h, channels: ch } })
    .png().trim({ threshold: 1 }).toBuffer();

  let finalPng = trimmedPng;
  if (erase) {
    const { data: td, info: tinfo } = await sharp(trimmedPng).ensureAlpha()
      .raw().toBuffer({ resolveWithObject: true });
    const cx = erase.x * tinfo.width;
    const cy = erase.y * tinfo.height;
    const rad = erase.r * tinfo.height;
    for (let y = Math.max(0, Math.floor(cy - rad)); y < Math.min(tinfo.height, cy + rad); y++) {
      for (let x = Math.max(0, Math.floor(cx - rad)); x < Math.min(tinfo.width, cx + rad); x++) {
        if (Math.hypot(x - cx, y - cy) <= rad) td[(y * tinfo.width + x) * tinfo.channels + 3] = 0;
      }
    }
    finalPng = await sharp(td, { raw: { width: tinfo.width, height: tinfo.height, channels: tinfo.channels } })
      .png().toBuffer();
  }

  const ti = await sharp(finalPng).metadata();
  const trimmed = finalPng;
  await sharp(trimmed).toFile(path.join(OUT, `${name}.png`));
  const opaque = await sharp(trimmed).raw().toBuffer();
  let count = 0;
  for (let i = 3; i < opaque.length; i += 4) if (opaque[i] > 10) count++;
  console.log(`${name}: ${ti.width}x${ti.height}  opaque ${(100 * count / (ti.width * ti.height)).toFixed(1)}%`);
}

(async () => {
  await require('fs/promises').mkdir(OUT, { recursive: true });
  for (const c of CHARACTERS) await cut(c);
})();
