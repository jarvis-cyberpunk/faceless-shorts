# Chalkboard: "why does…" explainers drawn live in chalk on a school chalkboard, 9:16

A stick of chalk draws the whole explainer on a green chalkboard in a wooden frame while you watch. Every outline
draws itself stroke by stroke with the chalk on its tip (the stick takes the colour it is drawing). Lines are grainy
and dusty with a soft glow, like real chalk on slate. Words are hand-written, and a felt duster wipes the board
between scenes. The chalk is heard only as a faint dry scratch, well under the voice. Calm and friendly: the classroom
"let me show you on the board" explainer. All code: canvas 2D, our own drawings, one OFL font (Kalam Bold, which also
has Devanagari).

**Two looks** (`"theme"` in script.json, or `?theme=` to compare):
- **`hatch` (the default):** white chalk outlines with a dusty glow, colour hatched in diagonal chalk strokes, liquids
  stippled solid. It matches the reference clip.
- **`real`:** solid chalk colour rubbed in, a finger-blended darker side, a light highlight and every detail line
  (finished illustrations in chalk).

The same shots.js works in both looks: only the fills change.

Example to study and copy: `example/` = **WHY HOT TEA GOES COLD SO FAST** (41 s, 13 lines, 8 boards).
1. A teapot pours tea into a clay cup.
2. Inside the tea: tiny bits jiggle faster when hotter (a thermometer rises).
3. The fastest jump out as steam, taking HEAT away.
4. The cup leaks heat into the air and into your hands.
5. Blowing pushes the warm wet air away: MORE STEAM!
6. A saucer cools faster (more surface, more steam).
7. A lid drops on: HEAT STAYS IN.
8. "drink it now": TEA WAITS FOR NO ONE.

About 67 sound cues.

Best for: "why does X happen", school science, how something works in steps, body and food facts, simple maths,
history or money explainers, "back to school" topics. Not for dark true crime (use Night File) or stories that need
acting characters (Comic, Shadow Puppet). For a clean, bright office look use Whiteboard.

## 1. The look (do not break these)
- **Drawn live, never pasted.** Everything on the board appears by being drawn. `sk(parts, ...)` draws a drawing
  between `t0` and `t0 + dur`, with the chalk on its tip. Only things that are already drawn may move (the lid drops,
  bits jiggle, steam curls).
- **Chalk, not ink.** Everything a board draws passes through `chalkPass()`. It gets the chalk grain, which is stuck to
  the world so it doesn't crawl when the camera moves, plus a soft dusty glow. Never draw story things straight onto
  `MAIN`.
- **hatch look:** fills are diagonal chalk strokes laid one after another, the chalk moving along them. Small fills
  (< 40 px) and `solid: true` fills (liquids, a thermometer's mercury) go in as solid stipple. Outlines carry the
  shape: give each object its real outline details (a band, a rim, a knob).
- **real look:** every fill is solid with a soft finger-blended shade (`role.dark`) and a highlight (`role.light`), plus
  detail lines on top. Never leave a flat shape with no shade.
- **Quiet tools.** In `tools/mix.py`, the chalk's `draw` sound is a soft dry scratch (~-38 dB, no squeak) and the
  duster's `erase` sound is ~-31 dB. Both sit far under the voice: don't raise them.
- **Chalk colours by role** (`red orange yellow green water blue purple pink brown grey skin white tea`): never a hex
  in shots.js. Yellow is for the key word and titles' second line; red for heat, warnings and crosses; blue for air,
  water and labels; green for good.
- **The frame stays.** The wooden frame and the tray with its chalk sticks and duster are screen space. The duster
  leaves the tray while it wipes.
- **Lots of board.** One idea per board, 2-5 drawings, big and centred. Labels are short hand-written words (`write`)
  with an arrow (`arrow`), not sentences.
- **The duster wipes between boards** (a zig-zag sweep, 0.7 s, its own sound). Within a board, the camera pushes in on
  the part being talked about and pulls back to show the whole board.

## 2. Format
- **1080x1920, 30 fps, 30-60 s** (works for 60-180 s too: more boards).
- **Story shape:**
  1. The question, written as a title, with the thing drawn.
  2. Zoom inside, to what it's made of.
  3. The cause, step by step (each step a drawing landing on its word).
  4. More causes.
  5. What you can do (tips, each drawn).
  6. A punchy last line drawn as a title that loops to the start.
- **Boards:** 4-8 boards. Each is a function `sN(t)` with its own camera keys, listed in `SC` with the time it starts.
  Book every drawing with `job(t0, dur)` (it also books the chalk sound) and land it on its word with `Wd(word, line)`.
- **Narration:** a friendly teacher, present tense, simple words. Kokoro `am_michael` x1.0 (or `af_heart`, `bm_fable`).
  Hindi works too: set `"lang": "hi"` and pick a Hindi voice (Kalam has Devanagari).

## 3. Captions
Hand-written Kalam Bold 70 px chalk at screen y 1680, on a soft wiped-dark patch, in chunks of ≤ ~17 characters. The
spoken word turns yellow, and a wavy chalk underline draws itself under it. `*word` in `caps` marks a key word (always
yellow). Keep drawings above world y ~1440 at zoom 1, so they never sit under the caption or the tray.

## 4. Engine map (`example/`)
| file | gives you |
|---|---|
| `script.json` | title, **theme (hatch / real)**, voice, speed, lead, outro, gap, music, sources, lines (+ caps) |
| `src/shots.js` | **the per-video file**: the boards, their cameras, `job` timings, sound cues |
| `src/core/kit.js` | the board and frame, the chalk layer (`chalkPass`), drawings that draw themselves, hatch / real fills, text, the duster, captions, the drawing library |
| `src/core/timing.js` | `L(i)`, `Le(i)`, `Wd(word, line)`, `T.dur` |
| `src/main.js` | boot and the frame order: board (camera, chalk pass) → the duster bringing in the next board → frame and tray → the chalk stick → caption → fades. `?sheet=1` draws the style sheet (both looks) |
| `tools/capture.mjs` · `tools/mix.py` | check / cues / sheet / frames / video · the soundtrack (adds the `draw` chalk scratch and the `erase` duster rub) |

## 5. The kit (`src/core/kit.js`)
- **A drawing** is a list of parts in local coords:
  - `{ s: points, role?, w? }`: a stroke.
  - `{ f: points, role, solid?, shade?, flat?, hi? }`: a filled region (a closed outline).
    - hatch look: hatched, or stippled if it is `solid` or small.
    - real look: solid, with a shaded side and a highlight. `shade` 0-0.4; `flat` = no shade; `hi: false` = no highlight.
    - A role can take a tone: `'red.dark'`, `'red.deep'`, `'red.light'`.
  - `{ dot: [x, y, r], role? }`: a solid dot.
  - `{ text, x, y, size, role?, align? }`: hand-written words.

  Parts take time in list order (strokes by length, fills by size); fills render under the lines. Combine drawings
  with `[...a, ...b]`.
- `sk(parts, x, y, s, t0, dur, { rot, flip, alpha, tool })` draws it and returns `{ k, tip }`. `tool: false` hides the
  chalk stick (for tiny repeated bits: steam, bubbles). `write(text, x, y, size, t0, dur, { role, align })` hand-writes
  words. `arrow(a, b, head, bend)` gives arrow parts.
- **Shapes** (`pts.*`, which return point lists): `ell`, `rect`, `rrect`, `curve` (smooth through points), `wave`,
  `wiggle` (steam, smell, gas), `spiral`, `star`, `drop`, `ribbon` (a tapered leaf or band), `zigzag` (cracks, bolts).
- **Library** (`lib.*`, origin noted in kit.js):
  - Tea and heat: `cup(level)` (a clay kulhad), `teapot`, `steam(h, ph, n, lean)`, `stream`, `saucer`, `lid`,
    `bit` (a molecule), `thermo(level)`.
  - People: `hand` (wrapped round a cup), `face(mood)` (happy sad cry shock angry neutral blow), `eye(open, look, red)`,
    `tear`.
  - Objects: `flask(level)`, `knife`, `fridge`, `clock(r, hand)`, `onion`, `onionHalf`, `rabbit`, `glove`.
  - Small marks: `bolt`, `snowflake`, `check`, `cross`, `sun`, `cloud`, `cells`, `enzyme`, `sulfur`, `starD`, `heart`.

  New topics need new drawings. Write them the same way (`F(...)` fills, `S(...)` outlines, then detail strokes) and
  add them to `lib`. Check each new drawing in both looks.

## 6. A beat
```js
// the lid is drawn above the cup on "put", drops onto the rim on "lid" with a thud; the steam stops
const J6 = { lid: job(A.put - 0.15, 0.4) };
cue(A.lid + 0.3, 'thud', { gain: 0.6 });
const ly = lerp(640, RIM6, eo(prog(t, A.lid, 0.3)));
sk(lib.lid(), 480, ly, 1.5, ...J6.lid);
const shut = prog(t, A.lid + 0.3, 0.3);   // steam(...) fades out with alpha 1 - shut
```
- Camera keys are `[t, [cx, cy, zoom]]`, zoom 1.0-1.35. To hold a framing and then move, repeat the key (the camera
  eases between neighbouring keys).
- Cue types (`tools/mix.py`): draw erase whoosh slide pop plop gulp boing bubbles sizzle sparkle thud slam tock zip
  alarm stamp scribble.

## 7. QA pitfalls (check these first)
- **`Wd` matches by prefix.** `Wd('no', 12)` finds "now" before "no". Pick a word no earlier word in the line starts
  with (`'one'`), then check the title order in a frame.
- **The camera crops a drawing.** Pushing in on one drawing can cut another off the edge. Check a frame at every
  camera key, and hold the first key until the push starts.
- **Things drawn before their word.** A drawing should finish on (or just after) its word, not seconds early.
- **Two chalk jobs at once.** Only one chalk stick shows (the newest drawing), so overlap jobs only briefly.
- **Something drawn just as the duster comes.** A board's last drawing must finish before `next.at - 0.7`.
- **Drawing outside chalkPass.** Anything drawn on `MAIN` has no grain or glow and looks pasted on. Only the
  board, frame, duster, stick and caption patch go there.
- **Check both looks.** Render a few frames with `QS="&theme=real"` as well as the default. A drawing that reads in
  hatch can be flat in real (missing detail lines), and a big liquid needs `solid: true` in hatch.
- **Loud tools.** Never raise the `draw`/`erase` levels in mix.py. The chalk must stay a faint scratch.
