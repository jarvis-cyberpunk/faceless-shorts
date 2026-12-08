# Whiteboard: "why does…" explainers drawn live on a whiteboard, 9:16

A felt marker draws the whole explainer on a clean whiteboard while you watch. Every outline draws itself stroke by
stroke with the marker on its tip, colour goes in **solid with a darker shaded side, a glossy highlight and real
detail lines** (an onion has veins, leaves and root hairs; an eye has an iris, lashes and red veins), so each drawing
looks like a finished illustration. Words are hand-written, and an eraser sweeps the board between scenes. The marker
is heard only as a faint hiss, well under the voice. Calm, clear and friendly: the "let me draw it for you" explainer. All code:
canvas 2D, our own drawings, one OFL font (Kalam Bold, which also has Devanagari).

Example to study and copy: `example/` = **WHY ONIONS MAKE YOU CRY** (47 s, 13 lines, 7 boards). A title and a crying
face, "not sadness": a red cross, a flask, TRAP!; a cut onion's cells as water balloons with sulfur and the enzyme kept
apart; a knife chops between two cells, they meet, a green gas floats up to an eye; the eye goes pink, nerves fire,
IRRITANT!, the tear gland floods it; a rabbit bites and runs (DEFENCE!); two tips (fridge 30 min, a sharp knife); the
onion punches back: THE ONION STARTED IT. ~86 sound cues.
Best for: "why does X happen", how something works in steps, science and body facts, life tips, simple history or
money explainers. Not for dark true crime (use Night File) or stories that need acting characters (Comic, Shadow Puppet).

## 1. The look (do not break these)
- **Drawn live, never pasted.** Everything on the board appears by being drawn: `sk(parts, ...)` draws a drawing
  between `t0` and `t0 + dur`, the marker on its tip. Only things that are already drawn may move (the knife chops,
  the rabbit runs, tears fall).
- **Real illustrations, not doodles.** Colour sweeps in as broad marker passes that close up into a solid fill, then
  the fill gets a darker shaded side (`role.dark`) and a light highlight (`role.light`); the ink outline and detail
  lines go on top. Give every object its real details (veins, rings, lashes, rivets, bevels). **Never zig-zag or
  hatch fills**, never a flat shape with no shade.
- **Quiet tools.** The marker's `draw` sound is a soft hiss (~-38 dB) and the eraser ~-31 dB in `tools/mix.py`: they
  sit far under the voice. Don't raise them.
- **Marker colours by role** (`red orange yellow green water blue purple pink brown grey skin white`): never a hex in
  shots.js. Red is for the key word, warnings and crosses; blue for water and labels; green for gas and good.
- **Lots of white board.** One idea per board, 2-5 drawings, big and centred. Labels are short
  hand-written words (`write`) with an arrow (`arrow`), not sentences.
- **The eraser wipes between boards** (zig-zag sweep, 0.7 s, its own sound). Within a board, the camera pushes in on
  the part being talked about and pulls back to show the whole board.

## 2. Format
- **1080x1920, 30 fps, 30-60 s** (works for 60-180 s too: more boards).
- **Story shape:** the question written as a title + the thing drawn → the surprise ("it isn't X") → what it's made of
  (zoom into the parts) → the cause step by step (each step a drawing landing on its word) → the effect → why it happens
  → what you can do (numbered tips) → a punchy last line drawn as a title that loops to the start.
- **Boards:** 4-8 boards, each a function `sN(t)` with its own camera keys, listed in `SC` with the time it starts.
  Book every drawing with `job(t0, dur)` (it also books the marker sound) and land it on its word with `Wd(word, line)`.
- **Narration:** a friendly teacher, present tense, simple words. Kokoro `am_michael` x1.0 (or `af_heart`, `bm_fable`).
  Hindi works too: `"lang": "hi"`, a Hindi voice, Kalam has Devanagari.

## 3. Captions
Hand-written Kalam Bold 70 px at screen y 1680 with a board-coloured halo, chunks of ≤ ~17 characters; the spoken word
turns red with a wavy marker underline that draws itself. `*word` in `caps` marks a key word (always red). Keep
drawings above world y ~1440 at zoom 1 so they never sit under the caption.

## 4. Engine map (`example/`)
| file | gives you |
|---|---|
| `script.json` | title, voice, speed, lead, outro, gap, music, sources, lines (+ caps) |
| `src/shots.js` | **the per-video file**: the boards, their cameras, `job` timings, sound cues |
| `src/core/kit.js` | the board, the marker, drawings that draw themselves, fills, text, the eraser, captions, the drawing library |
| `src/core/timing.js` | `L(i)`, `Le(i)`, `Wd(word, line)`, `T.dur` |
| `src/main.js` | boot, the frame order: board (camera) → the eraser bringing in the next board → the marker → caption → fades; `?sheet=1` draws the style sheet |
| `tools/capture.mjs` · `tools/mix.py` | check / cues / sheet / frames / video · the soundtrack (adds `draw` and `erase` sounds) |

## 5. The kit (`src/core/kit.js`)
- **A drawing** is a list of parts in local coords: `{ s: points, role?, w? }` a stroke · `{ f: points, role, shade?, flat?, hi? }` a
  region filled solid with a shaded side and a highlight (closed outline; `shade` 0-0.4, `flat` no shade, `hi: false` no
  highlight). A role can take a tone: `'red.dark'`, `'red.deep'`, `'red.light'` · `{ dot: [x, y, r], role? }` · `{ text, x, y, size, role?, align? }`.
  Parts take time in list order (strokes by length, fills by size); fills render under the lines. Combine drawings with `[...a, ...b]`.
- `sk(parts, x, y, s, t0, dur, { rot, flip, alpha, tool })` draws it (returns `{ k, tip }`); `tool: false` hides the
  marker (for tiny repeated bits: tears, bubbles). `write(text, x, y, size, t0, dur, { role, align })` hand-writes
  words. `arrow(a, b, head, bend)` gives arrow parts.
- **Shapes** (`pts.*`, return point lists): `ell`, `rect`, `rrect`, `curve` (smooth through points), `wave`, `wiggle`
  (steam, smell, gas), `spiral`, `star`, `drop`, `ribbon` (a tapered leaf/band), `zigzag` (cracks, bolts).
- **Library** (`lib.*`, origin noted in kit.js): `cup(level)`, `teapot`, `steam`, `stream`, `onion`, `onionHalf`,
  `eye(open, look, red)`, `tear`, `face(mood)` (happy sad cry shock angry neutral), `flask(level)`, `knife`, `bolt`,
  `fridge`, `snowflake`, `clock(r, hand)`, `check`, `cross`, `sun`, `cloud`, `rabbit`, `cells(nx, ny, r)`, `enzyme`,
  `sulfur`, `starD`, `heart`, `glove`. New topics need new drawings: write them the same way (`F(...)` fills with tones,
  `S(...)` outlines, then detail strokes) and add them to `lib`. Aim for the detail of `lib.onion`, not a stick doodle.

## 6. A beat
```js
// the knife is drawn on "knife", chops down through the wall on "breaks", then lifts away
const J2 = { knife: job(A.knife5 - 0.15, 0.35), crack: job(A.breaks + 0.22, 0.3) };
cue(A.breaks, 'whoosh'); cue(A.breaks + 0.24, 'slam', { gain: 0.6 });
const ky = lerp(930, 1300, eio(prog(t, A.breaks, 0.24))) - eio(prog(t, A.breaks + 0.6, 0.5)) * 700;
sk(lib.knife(), 431, ky - 535, 1.3, ...J2.knife, { rot: PI / 2 - 0.2, alpha: 1 - prog(t, A.breaks + 0.9, 0.3) });
sk([{ s: pts.zigzag(540, 960, 540, 1360, 10, 18), role: 'red', w: 1.3 }], 0, 0, 1, ...J2.crack);
```
- Camera keys `[t, [cx, cy, zoom]]`, zoom 1.0-1.35. Cue types (`tools/mix.py`): draw erase whoosh slide pop plop gulp
  boing bubbles sizzle sparkle thud slam tock zip alarm stamp scribble.

## 7. QA pitfalls (check these first)
- **The camera crops a drawing.** Pushing in on one drawing can cut another off the edge or cut the title: check a
  frame at every camera key.
- **Things drawn before their word.** A drawing should finish on (or just after) its word, not seconds early; long
  drawings (cells, a fridge) need more `dur`, so start them earlier, not faster.
- **Two marker jobs at once.** Only one marker shows (the newest drawing); overlap jobs only briefly.
- **Something drawn just as the eraser comes.** A board's last drawing must finish before `next.at - 0.7`.
- **Flat drawings.** A fill with no shade or detail looks cheap next to the rest: check each new drawing in a still
  frame; it needs a shaded side, a highlight on big shapes, and its real detail lines.
- **Loud tools.** Never raise the `draw`/`erase` levels in mix.py; the marker must stay a faint hiss.
