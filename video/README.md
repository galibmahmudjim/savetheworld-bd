# শুদ্ধ বাতাস — animated short

A ~5:54 silent animated film built from `script_story.txt`. No audio, no subtitles;
the only on-screen text is the opening title and the closing message the script
itself calls for (`পর্দায় লেখা`).

Output: `shuddho-batash.mp4` (1920×1080, 30 fps, H.264).

## Source art

The three supplied JPEGs are character art on white. Two of them are **named after
the wrong character** — the build maps them by content, and the files themselves are
left untouched:

| File | Actually contains |
|---|---|
| `shuddho.jpeg` | শুদ্ধ |
| `dipti.jpeg` | **জঞ্জাল** |
| `jangjal.jpeg` | **দীপ্তি** |

Everything else — দাদি, the children, the elder, the mother, the village, the river —
is drawn as vector art in `lib/`, in the same heavy-outline style as the character art
so the painted scenery and the photographic cutouts read as one picture.

## How it works

1. **`lib/cutout.js`** keys the white out of the three JPEGs. A plain luma key would
   punch holes in শুদ্ধ's white shirt and socks, so it flood fills inward from the
   image border instead: the black ink outlines stop the fill at the silhouette. It
   also erases the painted pinwheel from দীপ্তি's hand so the film can draw a vector
   one on the same hub that actually spins.
2. **`film.js`** paints each scene as a world far wider than the frame (the courtyard
   is 3600×1600, the river 4400×1600) and moves a camera over it. The camera is just
   the SVG `viewBox`, so pans, push-ins and the closing rise cost nothing and stay
   perfectly smooth.
3. **`render.js`** splits the film into 4-second chunks, runs a pool of worker
   processes, and pipes raw frames straight into one ffmpeg per chunk — which avoids
   writing ~16 GB of intermediate PNGs.
4. **`assemble.js`** joins the seven scenes with transitions and encodes the final file.

## Rebuilding

```sh
node lib/cutout.js    # only needed if the source art changes
node render.js        # ~10 min on 9 workers
node assemble.js
```

Environment knobs: `FPS` (default 30), `POOL` (worker count), `OUT_DIR`
(scratch location for chunks and scene files), `FINAL` (output path).

`lib/testframe.js` renders a single still if you only want to check the art.

## Scene list

| # | Scene | Length | What happens |
|---|---|---|---|
| 1 | `01-title` | 18s | Village at golden hour, title card, slow push in |
| 2 | `02-dadi` | 56s | দাদি tells the story; pan across the courtyard, reaction shot, camera lifts into the story world |
| 3 | `03-jangjal` | 76s | The choked river; জঞ্জাল assembles out of the heap, rises, stalks downstream |
| 4 | `04-heroes` | 56s | শুদ্ধ and দীপ্তি slide in; the pinwheel spins up and begins to glow |
| 5 | `05-whirlwind` | 78s | The whirlwind; litter arcs into the baskets, জঞ্জাল shrinks, his mask flies off, the water clears and lilies open |
| 6 | `06-return` | 44s | Back in the courtyard; applause, the bottle goes in the jute basket, the children clean up |
| 7 | `07-sunset` | 32s | Camera rises over the clean village at sunset; closing message |

Transitions are configured at the top of `assemble.js`. Scene timing is the `dur`
field on each entry in `SCENES` in `film.js`; camera moves are the keyframe arrays
next to them, as `{ at, x, y, zoom }`.
