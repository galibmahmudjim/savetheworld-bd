// Builds the full soundtrack — dialogue, music, ambience and spot effects —
// and muxes it onto the finished picture.
//
// Dialogue comes from vo/lines.json (see mux.js, which does dialogue alone).
// Everything else comes from vo/audio.json: music beds and ambience get trimmed,
// faded and laid at their cue, spot effects are delayed to the frame they hit.
// Music and ambience are side-chained to the dialogue so a line never has to
// fight the score; effects are left un-ducked so they still punch.
//
//   node video/vo/score.js            # build the full mix and mux it in
//   node video/vo/score.js --check    # report every cue and its source file
const { spawn, spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const VO = __dirname;
const LINES = path.join(VO, 'lines.json');
const AUDIO = path.join(VO, 'audio.json');
const VIDEO = process.env.VIDEO || 'E:/savetheworld-bd/shuddho-batash.mp4';
const OUT = process.env.OUT || 'E:/savetheworld-bd/shuddho-batash-bangla.mp4';

// Dialogue sits at unity; the rest is trimmed to sit under it.
const VOX_GAIN = Number(process.env.VOX_GAIN || 1.0);

const toSeconds = (tc) => {
  if (typeof tc === 'number') return tc;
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

const ms = (sec) => Math.round(sec * 1000);
const STD = 'aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo';

function main() {
  const { lines } = JSON.parse(fs.readFileSync(LINES, 'utf8'));
  const score = JSON.parse(fs.readFileSync(AUDIO, 'utf8'));
  const check = process.argv.includes('--check');
  const videoDur = probe(VIDEO);
  if (!videoDur) throw new Error(`cannot probe ${VIDEO}`);

  // ---- collect every cue, resolving its file and length -------------------
  const missing = [];
  const resolve = (rel) => {
    const fp = path.join(VO, rel);
    if (!fs.existsSync(fp)) { missing.push(rel); return null; }
    return fp;
  };

  const vox = [];
  for (const l of lines) {
    const fp = resolve(l.file);
    if (fp) vox.push({ ...l, path: fp, at: toSeconds(l.at), dur: probe(fp) });
  }

  const beds = [];
  for (const kind of ['music', 'ambience']) {
    for (const b of score[kind] || []) {
      const fp = resolve(b.file);
      if (!fp) continue;
      const srcDur = probe(fp);
      const span = b.out - b.at;
      beds.push({
        ...b, kind, path: fp, srcDur, span,
        // A short source under a long cue has to loop to fill it.
        loops: b.loop ? Math.ceil(span / srcDur) : 1,
      });
    }
  }

  const hits = [];
  for (const s of score.sfx || []) {
    const fp = resolve(s.file);
    if (fp) hits.push({ ...s, path: fp, dur: probe(fp) });
  }

  if (check || missing.length) {
    const row = (a, b, c, d) => console.log(`  ${String(a).padEnd(18)} ${String(b).padStart(7)}  ${String(c).padEnd(22)} ${d || ''}`);
    console.log('\ndialogue');
    vox.forEach((v) => row(v.id + ' ' + v.speaker, v.at.toFixed(1), path.basename(v.path), `${v.dur.toFixed(1)}s`));
    console.log('\nmusic / ambience');
    beds.forEach((b) => row(b.id, b.at.toFixed(1), path.basename(b.path),
      `${b.span.toFixed(1)}s from ${b.srcDur.toFixed(0)}s${b.loop ? ` x${b.loops} looped` : ''} @ ${b.gain}`));
    console.log('\nspot effects');
    hits.forEach((h) => row(h.id, h.at.toFixed(1), path.basename(h.path), `${h.dur.toFixed(1)}s @ ${h.gain}`));
    if (missing.length) {
      console.log(`\nmissing ${missing.length} file(s):`);
      missing.forEach((m) => console.log(`  ${m}`));
      throw new Error('generate the missing clips before mixing');
    }
    if (check) return null;
  }

  // ---- build the graph ----------------------------------------------------
  const args = ['-hide_banner', '-loglevel', 'error', '-y', '-i', VIDEO];
  const parts = [];
  let idx = 1; // input 0 is the picture

  // Dialogue: delay each line to its cue.
  const voxLabels = [];
  vox.forEach((v, i) => {
    args.push('-i', v.path);
    parts.push(`[${idx}:a]${STD},adelay=${ms(v.at)}|${ms(v.at)}[d${i}]`);
    voxLabels.push(`[d${i}]`);
    idx++;
  });

  // Music and ambience: loop to fill the cue, trim to it, fade both ends,
  // then lay it at its start time.
  const bedLabels = [];
  beds.forEach((b, i) => {
    if (b.loops > 1) args.push('-stream_loop', '-1');
    args.push('-i', b.path);
    const fi = b.fade_in || 0;
    const fo = b.fade_out || 0;
    let f = `[${idx}:a]${STD},atrim=0:${b.span.toFixed(3)},asetpts=N/SR/TB`;
    if (fi) f += `,afade=t=in:st=0:d=${fi}`;
    if (fo) f += `,afade=t=out:st=${(b.span - fo).toFixed(3)}:d=${fo}`;
    f += `,volume=${b.gain},adelay=${ms(b.at)}|${ms(b.at)}[b${i}]`;
    parts.push(f);
    bedLabels.push(`[b${i}]`);
    idx++;
  });

  // Spot effects: straight to their frame, no ducking.
  const hitLabels = [];
  hits.forEach((h, i) => {
    args.push('-i', h.path);
    parts.push(`[${idx}:a]${STD},volume=${h.gain},adelay=${ms(h.at)}|${ms(h.at)}[s${i}]`);
    hitLabels.push(`[s${i}]`);
    idx++;
  });

  let filter = parts.join(';');

  // Sum each family. normalize=0 keeps one cue from ducking another just by
  // overlapping it.
  filter += `;${voxLabels.join('')}amix=inputs=${voxLabels.length}:normalize=0:dropout_transition=0[voxraw]`;
  // Pad the dialogue bus out to the full runtime before splitting it. The
  // side-chain copies feed sidechaincompress, which stops as soon as EITHER of
  // its inputs ends — without this the beds and effects would be cut off at the
  // last line of dialogue, taking the sunset cue and end card with them.
  filter += `;[voxraw]volume=${VOX_GAIN},apad,atrim=0:${videoDur},asetpts=N/SR/TB,asplit=3[vox][sc1][sc2]`;
  filter += `;${bedLabels.join('')}amix=inputs=${bedLabels.length}:normalize=0:dropout_transition=0[bedraw]`;
  filter += `;${hitLabels.join('')}amix=inputs=${hitLabels.length}:normalize=0:dropout_transition=0[hits]`;

  // Duck the beds under dialogue rather than letting them fight it. The beds
  // are summed first so one compressor covers music and ambience together.
  filter += `;[bedraw][sc1]sidechaincompress=threshold=0.04:ratio=9:attack=25:release=500[bedduck]`;
  // A touch of the same on the effects bus, so a long wind bed still gives way.
  filter += `;[hits][sc2]sidechaincompress=threshold=0.08:ratio=4:attack=15:release=350[hitduck]`;

  filter += `;[vox][bedduck][hitduck]amix=inputs=3:normalize=0:dropout_transition=0[pre]`;
  filter += `;[pre]alimiter=limit=0.95,apad,atrim=0:${videoDur}[aout]`;

  args.push('-filter_complex', filter,
    '-map', '0:v', '-map', '[aout]',
    '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000',
    '-shortest', '-movflags', '+faststart', OUT);

  console.log(`\nmixing ${vox.length} lines + ${beds.length} beds + ${hits.length} effects `
    + `onto ${path.basename(VIDEO)}...`);
  return args;
}

(async () => {
  const args = main();
  if (!args) return;
  await run('ffmpeg', args);
  console.log(`wrote ${OUT} (${(fs.statSync(OUT).size / 1048576).toFixed(1)} MB)`);
})().catch((e) => { console.error(e.message); process.exit(1); });
