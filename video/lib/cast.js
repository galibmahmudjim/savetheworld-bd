// The three supplied cutouts, pre-scaled once and held as data URIs so they can
// be embedded straight into each frame's SVG. That way the moving viewBox
// carries the characters along with the scenery for free, and they can be
// rotated, flipped and faded with ordinary SVG transforms.
const path = require('path');
const sharp = require('./sharp');
const { fmt: f } = require('./util');

const DIR = path.join(__dirname, '..', 'build', 'cutouts');
const WORK_HEIGHT = 900; // plenty for the largest on-screen size we ever use

const cast = {};

async function load() {
  for (const name of ['shuddho', 'dipti', 'jangjal']) {
    const img = sharp(path.join(DIR, `${name}.png`));
    const meta = await img.metadata();
    const buf = await img.resize({ height: WORK_HEIGHT }).png({ compressionLevel: 9 }).toBuffer();
    const scaled = await sharp(buf).metadata();
    cast[name] = {
      uri: `data:image/png;base64,${buf.toString('base64')}`,
      w: scaled.width,
      h: scaled.height,
      aspect: meta.width / meta.height,
    };
  }
  return cast;
}

// Place a character by the point their feet stand on, sized by height in world
// units. `flip` mirrors them, `lean` tips them about their feet.
function place(name, x, footY, height, opts = {}) {
  const c = cast[name];
  if (!c) throw new Error(`cast member not loaded: ${name}`);
  const { flip = false, lean = 0, opacity = 1, bob = 0, scaleX = 1 } = opts;
  const w = height * c.aspect;
  const tf = [
    `translate(${f(x)},${f(footY + bob)})`,
    `rotate(${f(lean)})`,
    `scale(${f((flip ? -1 : 1) * scaleX)},1)`,
  ].join(' ');
  return `<g transform="${tf}" opacity="${f(opacity)}">
    <image x="${f(-w / 2)}" y="${f(-height)}" width="${f(w)}" height="${f(height)}"
           xlink:href="${c.uri}" preserveAspectRatio="none"/>
  </g>`;
}

module.exports = { load, place, cast, WORK_HEIGHT };

// Dipti's pinwheel was cut out of the artwork; these are the anchor numbers for
// dropping the vector replacement back exactly where it was.
const PINWHEEL = { fx: 0.8390, fy: 0.0971, fr: 0.1233, vectorReach: 112 };

function pinwheelAnchor(x, footY, height, opts = {}) {
  const { flip = false, bob = 0 } = opts;
  const c = cast.dipti;
  const w = height * c.aspect;
  const dx = (PINWHEEL.fx - 0.5) * w * (flip ? -1 : 1);
  return {
    x: x + dx,
    y: footY + bob - height * (1 - PINWHEEL.fy),
    scale: (PINWHEEL.fr * height) / PINWHEEL.vectorReach,
  };
}

module.exports.pinwheelAnchor = pinwheelAnchor;
module.exports.PINWHEEL = PINWHEEL;
