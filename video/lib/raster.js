// SVG -> PNG via sharp's librsvg, plus the composite step that lays the
// character cutouts over the painted scene.
const sharp = require('./sharp');

const W = 1920;
const H = 1080;

function document(inner, defs = '', w = W, h = H) {
  return Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" ` +
    `width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">` +
    (defs ? `<defs>${defs}</defs>` : '') + inner + `</svg>`
  );
}

const rasterize = (svg, w = W, h = H) =>
  sharp(svg, { density: 96 }).resize(w, h).png({ compressionLevel: 1 }).toBuffer();

module.exports = { W, H, document, rasterize, sharp };
