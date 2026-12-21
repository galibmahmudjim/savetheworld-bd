// Renders one contiguous chunk of one scene and pipes the frames straight into
// its own ffmpeg. Keeping the pixels in a pipe avoids writing ~16GB of PNGs.
//
// When the scene names a background plate, each frame is the plate cropped to
// the camera with the vector layer composited over it. The plate is decoded to
// raw pixels once per worker — re-decoding a 17MB PNG every frame would dwarf
// the cost of drawing the frame itself.
const { spawn } = require('child_process');
const path = require('path');
const { load } = require('./lib/cast');
const { sharp } = require('./lib/raster');
const {
  SCENES, frameSVG, frameParts, plateCrop, PLATE, USE_PLATES, FRAME_W, FRAME_H,
} = require('./film');

const [, , sceneIdx, startFrame, endFrame, fps, outPath] = process.argv;
const scene = SCENES[Number(sceneIdx)];
const from = Number(startFrame);
const to = Number(endFrame);
const FPS = Number(fps);
const PLATE_DIR = path.join(__dirname, 'plates');

(async () => {
  await load();

  // Decode the plate once; every frame is a crop out of this buffer.
  let plate = null;
  if (USE_PLATES && scene.plate) {
    const file = path.join(PLATE_DIR, PLATE[scene.plate].file);
    const { data, info } = await sharp(file).raw().toBuffer({ resolveWithObject: true });
    plate = { data, w: info.width, h: info.height, channels: info.channels };
  }

  const ff = spawn('ffmpeg', [
    '-hide_banner', '-loglevel', 'error', '-y',
    '-f', 'rawvideo', '-pix_fmt', 'rgb24',
    '-s', `${FRAME_W}x${FRAME_H}`, '-r', String(FPS),
    '-i', 'pipe:0',
    '-an',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '17',
    '-pix_fmt', 'yuv420p',
    // Every chunk starts on a keyframe so the chunks concat cleanly.
    '-g', String(FPS), '-keyint_min', String(FPS), '-sc_threshold', '0',
    outPath,
  ], { stdio: ['pipe', 'inherit', 'inherit'] });

  let failed = null;
  ff.on('error', (e) => { failed = e; });
  // One persistent handler: attaching per-write leaks listeners on the socket.
  ff.stdin.on('error', (e) => { failed = e; });

  const write = (buf) => new Promise((res) => {
    if (ff.stdin.write(buf)) return res();
    ff.stdin.once('drain', res);
  });

  let clamped = 0;

  for (let i = from; i < to; i++) {
    if (failed) throw failed;
    const t = i / FPS;
    let raw;

    if (plate) {
      const { svg, cam } = frameParts(scene, t);
      const c = plateCrop(scene.plate, cam);
      // The padding is sized so this never bites; clamp anyway rather than
      // letting an out-of-range extract kill the render.
      const left = Math.max(0, Math.min(c.left, plate.w - c.width));
      const top = Math.max(0, Math.min(c.top, plate.h - c.height));
      if (left !== c.left || top !== c.top) clamped++;

      raw = await sharp(plate.data, {
        raw: { width: plate.w, height: plate.h, channels: plate.channels },
      })
        .extract({ left, top, width: c.width, height: c.height })
        .resize(FRAME_W, FRAME_H, { fit: 'fill' })
        .composite([{ input: svg, top: 0, left: 0 }])
        .flatten({ background: '#000000' })
        .removeAlpha()
        .raw()
        .toBuffer();
    } else {
      raw = await sharp(frameSVG(scene, t), { density: 96 })
        .resize(FRAME_W, FRAME_H)
        .flatten({ background: '#000000' })
        .removeAlpha()
        .raw()
        .toBuffer();
    }
    await write(raw);
  }

  if (clamped) {
    console.error(`worker scene=${sceneIdx} ${from}-${to}: ${clamped} frame(s) `
      + `clamped to the plate edge — widen PAD in video/plates/build.js`);
  }

  ff.stdin.end();
  await new Promise((res, rej) => {
    ff.on('close', (code) => (code === 0 ? res() : rej(new Error(`ffmpeg exited ${code}`))));
  });
  process.exit(0);
})().catch((e) => {
  console.error(`worker scene=${sceneIdx} ${from}-${to} failed:`, e.message);
  process.exit(1);
});
