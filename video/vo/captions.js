// Builds word-by-word Bangla karaoke captions and burns them into the film.
//
// Timings are real, not estimated: each VO clip was transcribed with Scribe,
// which returns a start/end for every spoken word (vo/words.json). Those are
// clip-relative, so each line is offset by its cue in lines.json.
//
// Every line becomes one ASS event per word-group, using \k karaoke tags so the
// spoken word lights up while the rest of the line stays readable — children
// can follow the sentence instead of chasing a single word.
//
//   node video/vo/captions.js            # write the .ass and burn it in
//   node video/vo/captions.js --check    # just write the .ass and report
const { spawn, spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const VO = __dirname;
const LINES = path.join(VO, 'lines.json');
const WORDS = path.join(VO, 'words.json');
const ASS = path.join(VO, 'captions.ass');
const VIDEO = process.env.VIDEO || 'E:/savetheworld-bd/shuddho-batash-bangla.mp4';
const OUT = process.env.OUT || 'E:/savetheworld-bd/shuddho-batash-bangla-subbed.mp4';

// A font that actually has Bengali conjuncts. Falls back politely if missing.
const FONT = process.env.SUB_FONT || 'Nirmala UI';
const MAX_WORDS_PER_CARD = 7;

const toSeconds = (tc) => {
  if (typeof tc === 'number') return tc;
  const [m, s] = tc.split(':');
  return Number(m) * 60 + Number(s);
};

// ASS wants H:MM:SS.cc
const stamp = (sec) => {
  const s = Math.max(0, sec);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const rest = s - h * 3600 - m * 60;
  return `${h}:${String(m).padStart(2, '0')}:${rest.toFixed(2).padStart(5, '0')}`;
};

// The delivery tags fed to the TTS ([warmly], [deep voice]) are not spoken, but
// Scribe still emits them as tokens. Drop anything inside brackets — including
// tags it split across two tokens, like "[childlike" + "voice]".
function spokenOnly(words) {
  const out = [];
  let inTag = false;
  for (const w of words) {
    const text = w.text;
    if (!inTag && text.startsWith('[')) {
      if (!text.endsWith(']')) inTag = true;
      continue;
    }
    if (inTag) {
      if (text.endsWith(']')) inTag = false;
      continue;
    }
    if (!text.trim()) continue;
    out.push(w);
  }
  return out;
}

// Break a line into cards short enough to read, preferring to break after
// sentence-ending punctuation so a card is a complete thought.
function toCards(words) {
  const cards = [];
  let cur = [];
  for (const w of words) {
    cur.push(w);
    const ends = /[।!?]$/.test(w.text.replace(/[”"']$/, ''));
    if (ends || cur.length >= MAX_WORDS_PER_CARD) {
      cards.push(cur);
      cur = [];
    }
  }
  if (cur.length) cards.push(cur);
  return cards;
}

function header() {
  return `[Script Info]
ScriptType: v4.00+
PlayResX: 1920
PlayResY: 1080
WrapStyle: 2
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Karaoke,${FONT},64,&H00FFFFFF,&H0040E0FF,&H00202020,&H90000000,0,0,0,0,100,100,0,0,1,4,3,2,120,120,70,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
`;
}

function main() {
  const { lines } = JSON.parse(fs.readFileSync(LINES, 'utf8'));
  const words = JSON.parse(fs.readFileSync(WORDS, 'utf8'));
  const check = process.argv.includes('--check');

  const events = [];
  const report = [];

  for (const l of lines) {
    const raw = words[l.id];
    if (!raw) { report.push(`  ${l.id}  NO TIMINGS`); continue; }
    const spoken = spokenOnly(raw);
    if (!spoken.length) { report.push(`  ${l.id}  no spoken words`); continue; }

    const cue = toSeconds(l.at);
    const cards = toCards(spoken);

    for (const card of cards) {
      const start = cue + card[0].start;
      const end = cue + card[card.length - 1].end;
      // \k is in centiseconds and runs from the card's start, so the lead-in
      // before the first word has to be absorbed by the first syllable.
      let text = '';
      let cursor = card[0].start;
      for (const w of card) {
        const gap = Math.max(0, w.start - cursor);
        const dur = Math.max(0.06, w.end - w.start);
        if (gap > 0.01) text += `{\\k${Math.round(gap * 100)}} `;
        text += `{\\k${Math.round(dur * 100)}}${w.text} `;
        cursor = w.end;
      }
      // Hold the finished card a beat, but never past the next one — two
      // overlapping events would stack as two lines on screen.
      events.push({ start, end: end + 0.35, text: text.trim() });
    }
    report.push(`  ${l.id} ${l.speaker.padEnd(14)} ${String(spoken.length).padStart(3)} words  `
      + `${cards.length} card(s)  ${stamp(cue)} -> ${stamp(cue + spoken[spoken.length - 1].end)}`);
  }

  events.sort((a, b) => a.start - b.start);
  let trimmed = 0;
  for (let i = 0; i < events.length - 1; i++) {
    if (events[i].end > events[i + 1].start - 0.01) {
      events[i].end = events[i + 1].start - 0.01;
      trimmed++;
    }
  }

  const body = events
    .map((e) => `Dialogue: 0,${stamp(e.start)},${stamp(e.end)},Karaoke,,0,0,0,,${e.text}`)
    .join('\n');
  fs.writeFileSync(ASS, header() + body + '\n', 'utf8');
  console.log(report.join('\n'));
  console.log(`\n${events.length} caption cards (${trimmed} trimmed to avoid overlap) -> ${ASS}`);
  return check ? null : events.length;
}

const n = main();
if (n) {
  // ffmpeg's subtitles filter needs the path escaped for the filter parser.
  const esc = ASS.replace(/\\/g, '/').replace(/:/g, '\\:');
  const args = ['-hide_banner', '-loglevel', 'error', '-y', '-i', VIDEO,
    '-vf', `subtitles='${esc}':fontsdir='C\\:/Windows/Fonts'`,
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p',
    '-c:a', 'copy', '-movflags', '+faststart', OUT];
  console.log(`\nburning captions onto ${path.basename(VIDEO)}...`);
  const p = spawn('ffmpeg', args, { stdio: ['ignore', 'inherit', 'inherit'] });
  p.on('close', (c) => {
    if (c !== 0) { console.error(`ffmpeg exited ${c}`); process.exit(1); }
    console.log(`wrote ${OUT} (${(fs.statSync(OUT).size / 1048576).toFixed(1)} MB)`);
  });
}
