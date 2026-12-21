// Lays the generated voice clips onto the finished picture at their cue times.
//
// Expects one file per line in vo/clips/ (NN.mp3), named by the `file` field in
// lines.json. Each clip is delayed to its cue and the whole set mixed into one
// track, so a clip that runs long or short only shifts its own tail — the
// picture is never re-cut.
//
//   node video/vo/mux.js            # build the mixed track and mux it in
//   node video/vo/mux.js --check    # just report which clips exist and their length
const { spawn, spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const VO = __dirname;
const MANIFEST = path.join(VO, 'lines.json');
const VIDEO = process.env.VIDEO || 'E:/savetheworld-bd/shuddho-batash.mp4';
const OUT = process.env.OUT || 'E:/savetheworld-bd/shuddho-batash-bangla.mp4';
const MUSIC = process.env.MUSIC || ''; // optional background bed, mixed in low

const toSeconds = (tc) => {
  const [m, s] = tc.split(':');
  return Number(m) * 60 + Number(s);
};

const probe = (file) => {
  const r = spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration',
    '-of', 'csv=p=0', file], { encoding: 'utf8' });
  return r.status === 0 ? Number(r.stdout.trim()) : null;
};

const run = (cmd, args) => new Promise((res, rej) => {
  const p = spawn(cmd, args, { stdio: ['ignore', 'inherit', 'inherit'] });
  p.on('error', rej);
  p.on('close', (c) => (c === 0 ? res() : rej(new Error(`${cmd} exited ${c}`))));
});

async function main() {
  const { lines } = JSON.parse(fs.readFileSync(MANIFEST, 'utf8'));
  const check = process.argv.includes('--check');

  const present = [];
  const missing = [];
  for (const l of lines) {
    const fp = path.join(VO, l.file);
    if (!fs.existsSync(fp)) { missing.push(l); continue; }
    const dur = probe(fp);
    present.push({ ...l, path: fp, actual: dur });
    const over = dur - l.target_seconds;
    const flag = over > 1.2 ? `  OVER by ${over.toFixed(1)}s` : over < -2 ? `  short ${(-over).toFixed(1)}s` : '';
    console.log(`  ${l.id} ${l.at}  ${l.speaker.padEnd(14)} ${dur.toFixed(1)}s / ${l.target_seconds}s${flag}`);
  }
  if (missing.length) {
    console.log(`\nmissing ${missing.length} clip(s): ${missing.map((m) => m.id).join(', ')}`);
  }
  if (check) return;
  if (!present.length) throw new Error('no clips found in vo/clips/ — generate them first');

  const videoDur = probe(VIDEO);
  const args = ['-hide_banner', '-loglevel', 'error', '-y', '-i', VIDEO];
  present.forEach((l) => args.push('-i', l.path));
  if (MUSIC) args.push('-stream_loop', '-1', '-i', MUSIC);

  // Delay each clip to its cue, then sum them. `normalize=0` keeps a line from
  // being ducked just because another one overlaps it.
  const parts = present.map((l, i) =>
    `[${i + 1}:a]aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo,` +
    `adelay=${Math.round(toSeconds(l.at) * 1000)}|${Math.round(toSeconds(l.at) * 1000)}[a${i}]`);
  let filter = parts.join(';');
  const labels = present.map((_, i) => `[a${i}]`).join('');
  filter += `;${labels}amix=inputs=${present.length}:normalize=0:dropout_transition=0[vox]`;

  let last = '[vox]';
  if (MUSIC) {
    const mi = present.length + 1;
    filter += `;[${mi}:a]aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo,`
      + `volume=0.14,atrim=0:${videoDur},asetpts=N/SR/TB[bed]`;
    // Duck the bed under dialogue rather than fighting it.
    filter += `;[bed][vox]sidechaincompress=threshold=0.05:ratio=8:attack=20:release=400[ducked]`;
    filter += `;[ducked][vox]amix=inputs=2:normalize=0[mixed]`;
    last = '[mixed]';
  }
  filter += `;${last}alimiter=limit=0.95,apad,atrim=0:${videoDur}[aout]`;

  args.push('-filter_complex', filter,
    '-map', '0:v', '-map', '[aout]',
    '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000',
    '-shortest', '-movflags', '+faststart', OUT);

  console.log(`\nmuxing ${present.length} clips onto ${path.basename(VIDEO)}...`);
  await run('ffmpeg', args);
  console.log(`wrote ${OUT} (${(fs.statSync(OUT).size / 1048576).toFixed(1)} MB)`);
}

main().catch((e) => { console.error(e.message); process.exit(1); });
