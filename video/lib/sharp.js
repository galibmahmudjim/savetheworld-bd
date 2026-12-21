// pnpm keeps the workspace isolated, so sharp only resolves from frontend/.
// The video tooling lives outside that package; point require at it explicitly.
const { createRequire } = require('module');
const path = require('path');
const frontendRequire = createRequire(path.join('E:/savetheworld-bd/frontend', 'noop.js'));
module.exports = frontendRequire('sharp');
