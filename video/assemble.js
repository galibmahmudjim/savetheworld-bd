// Joins the seven rendered scenes with transitions and writes the final file.
// Where the story cuts between worlds the scenes already wash to white, so
// those joins dissolve; the joins inside one place slide, which is what carries
// the eye across the cut.
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const { SCENES } = require('./film');

const FPS = Number(process.env.FPS || 30);
const RENDER = process.env.OUT_DIR
  || 'E:/Temp/claude/e--savetheworld-bd/a312f23b-e65a-41b8-ab58-7968593bbbcb/scratchpad/render';
const SCENE_DIR = path.join(RENDER, 'scenes');
const FINAL = process.env.FINAL || 'E:/savetheworld-bd/shuddho-batash.mp4';

// One entry per join, in order.
const TRANSITIONS = [
  { kind: 'smoothleft', dur: 1.0 }, // village wide -> Dadi's telling
  { kind: 'fade', dur: 1.2 },       // into the story world (both ends wash white)
  { kind: 'slideleft', dur: 0.9 },  // across the river to the heroes
  { kind: 'fade', dur: 0.5 },       // same bank, continuous action
  { kind: 'fade', dur: 1.2 },       // back out of the story world
  { kind: 'fade', dur: 1.0 },       // into the sunset
];

const run = (cmd, args) => new Promise((res, rej) => {
  const p = spawn(cmd, args, { stdio: ['ignore', 'inherit', 'inherit'] });
  p.on('error', rej);
  p.on('close', (c) => (c === 0 ? res() : rej(new Error(`${cmd} exited ${c}`))));
});

async function main() {
  const files = SCENES.map((s) => path.join(SCENE_DIR, `${s.id}.mp4`));
  for (const fp of files) {
    if (!fs.existsSync(fp)) throw new Error(`missing scene render: ${fp}`);
  }

  const args = ['-hide_banner', '-loglevel', 'error', '-y'];
  files.forEach((fp) => args.push('-i', fp));

  // Normalise every input to one timebase before chaining the transitions.
  const steps = SCENES.map((_, i) => `[${i}:v]fps=${FPS},settb=1/${FPS},format=yuv420p[v${i}]`);

  let chain = '';
  let prev = 'v0';
  let offset = 0;
  SCENES.forEach((scene, i) => {
    if (i === 0) { offset = scene.dur; return; }
    const tr = TRANSITIONS[i - 1];
    offset -= tr.dur;
    const label = i === SCENES.length - 1 ? 'vout' : `x${i}`;
    chain += `[${prev}][v${i}]xfade=transition=${tr.kind}:duration=${tr.dur}:offset=${offset.toFixed(3)}[${label}];`;
    prev = label;
    offset += scene.dur;
  });

  const filter = steps.join(';') + ';' + chain.replace(/;$/, '');
  args.push('-filter_complex', filter, '-map', '[vout]', '-an',
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '18',
    '-pix_fmt', 'yuv420p', '-movflags', '+faststart', FINAL);

  const totalDur = SCENES.reduce((n, s) => n + s.dur, 0)
    - TRANSITIONS.reduce((n, t) => n + t.dur, 0);
  console.log(`assembling ${SCENES.length} scenes -> ${(totalDur / 60).toFixed(2)} min`);

  await run('ffmpeg', args);
  const kb = fs.statSync(FINAL).size / 1024 / 1024;
  console.log(`wrote ${FINAL} (${kb.toFixed(1)} MB)`);
}

main().catch((e) => { console.error(e); process.exit(1); });
