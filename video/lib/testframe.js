// Scratch harness: render one frame of a scene to a PNG so the art can be
// eyeballed without encoding the whole film.
const fs = require('fs');
const path = require('path');
const { document, rasterize, W, H } = require('./raster');
const A = require('./art');
const F = require('./figures');

const out = process.argv[3] || 'E:/Temp/claude/e--savetheworld-bd/a312f23b-e65a-41b8-ab58-7968593bbbcb/scratchpad/preview/test.png';

const sky = A.sky('golden', W, H);
const parts = [];
parts.push(sky.body);
parts.push(A.sun(1560, 190, 86, '#FFF0C0', '#FFD873'));
parts.push(A.cloud(320, 170, 1.0, 0.85));
parts.push(A.cloud(1120, 120, 0.7, 0.7));
parts.push(A.hills(W, 620, '#8FBF72', 70, 11, 0.85));
parts.push(A.hills(W, 700, '#6FAB38', 50, 5, 1));
parts.push(`<rect x="0" y="690" width="${W}" height="${H - 690}" fill="#7FBD44"/>`);
parts.push(A.mudHouse(360, 760, 0.95));
parts.push(A.mangoTree(1330, 780, 1.05, 6));
parts.push(A.marigold(150, 880, 1.2));
parts.push(A.marigold(205, 900, 1.0));
parts.push(A.marigold(1800, 905, 1.2));
parts.push(A.grassTuft(640, 900, 1.3));
parts.push(A.grassTuft(1700, 960, 1.5));
parts.push(A.mat(980, 1010, 1180, 260));
parts.push(F.dadi(1180, 880, 1.0, 0.45, -2));
parts.push(F.elder(560, 830, 0.8));
parts.push(F.motherWithBaby(760, 880, 0.85));
parts.push(F.childBack(420, 960, 0.95, '#E8734A', 0, 0));
parts.push(F.childBack(640, 985, 1.0, '#4FA9D8', 0, 1));
parts.push(F.childBack(870, 1000, 1.05, '#F2C94C', 0, 2));
parts.push(F.juteBasket ? '' : '');
parts.push(A.juteBasket(1700, 1010, 1.0, 0.6));
parts.push(F.pinwheel(260, 700, 0.8, 24, 0));

(async () => {
  const buf = await rasterize(document(parts.join(''), sky.defs));
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, buf);
  console.log('wrote', out);
})();
