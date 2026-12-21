// Orchestrates the render: splits every scene into chunks, keeps a pool of
// worker processes busy, then stitches the chunks into one scene file each.
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const os = require('os');
const { SCENES } = require('./film');

const FPS = Number(process.env.FPS || 30);
const POOL = Number(process.env.POOL || Math.max(2, Math.min(9, os.cpus().length - 1)));
const CHUNK_SECONDS = 4;

const OUT = process.env.OUT_DIR
  || 'E:/Temp/claude/e--savetheworld-bd/a312f23b-e65a-41b8-ab58-7968593bbbcb/scratchpad/render';
const CHUNKS = path.join(OUT, 'chunks');
const SCENE_DIR = path.join(OUT, 'scenes');

const run = (cmd, args) => new Promise((res, rej) => {
  const p = spawn(cmd, args, { stdio: ['ignore', 'inherit', 'inherit'] });
  p.on('error', rej);
  p.on('close', (c) => (c === 0 ? res() : rej(new Error(`${cmd} exited ${c}`))));
});

async function main() {
  fs.mkdirSync(CHUNKS, { recursive: true });
  fs.mkdirSync(SCENE_DIR, { recursive: true });

  // Build the full task list up front so the pool can stay saturated across
  // scenes of very different lengths.
  // ONLY=03-jangjal re-renders just those scenes and leaves the rest of the
  // scene files alone, so a change to one shot does not cost a full render.
  const only = (process.env.ONLY || '').split(',').map((s) => s.trim()).filter(Boolean);
  const wanted = (scene) => !only.length || only.includes(scene.id);

  const tasks = [];
  SCENES.forEach((scene, si) => {
    if (!wanted(scene)) return;
    const total = Math.round(scene.dur * FPS);
    for (let start = 0, ci = 0; start < total; start += CHUNK_SECONDS * FPS, ci++) {
      const end = Math.min(total, start + CHUNK_SECONDS * FPS);
      tasks.push({
        si, ci, start, end,
        out: path.join(CHUNKS, `${scene.id}_${String(ci).padStart(4, '0')}.mp4`),
      });
    }
  });

  const totalFrames = tasks.reduce((n, t) => n + (t.end - t.start), 0);
  console.log(`rendering ${totalFrames} frames @${FPS}fps in ${tasks.length} chunks across ${POOL} workers`);

  const t0 = Date.now();
  let done = 0;
  let cursor = 0;
  const failures = [];

  async function worker() {
    while (cursor < tasks.length) {
      const task = tasks[cursor++];
      try {
        await run(process.execPath, [
          path.join(__dirname, 'worker.js'),
          String(task.si), String(task.start), String(task.end), String(FPS), task.out,
        ]);
      } catch (e) {
        failures.push(`${SCENES[task.si].id} chunk ${task.ci}: ${e.message}`);
      }
      done++;
      const pct = ((done / tasks.length) * 100).toFixed(1);
      const elapsed = (Date.now() - t0) / 1000;
      const eta = elapsed / done * (tasks.length - done);
      process.stdout.write(`  ${pct}%  (${done}/${tasks.length} chunks, ${elapsed.toFixed(0)}s elapsed, ~${eta.toFixed(0)}s left)\n`);
    }
  }

  await Promise.all(Array.from({ length: POOL }, worker));
  if (failures.length) {
    console.error('FAILED chunks:\n' + failures.join('\n'));
    process.exit(1);
  }

  // Join each scene's chunks without re-encoding.
  for (const scene of SCENES) {
    if (!wanted(scene)) continue;
    const list = fs.readdirSync(CHUNKS)
      .filter((f) => f.startsWith(scene.id + '_'))
      .sort()
      .map((f) => `file '${path.join(CHUNKS, f).replace(/\\/g, '/')}'`)
      .join('\n');
    const listFile = path.join(CHUNKS, `${scene.id}.txt`);
    fs.writeFileSync(listFile, list);
    await run('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y',
      '-f', 'concat', '-safe', '0', '-i', listFile,
      '-c', 'copy', path.join(SCENE_DIR, `${scene.id}.mp4`)]);
    console.log(`  joined ${scene.id}`);
  }

  console.log(`done in ${((Date.now() - t0) / 60000).toFixed(1)} min -> ${SCENE_DIR}`);
}

main().catch((e) => { console.error(e); process.exit(1); });
