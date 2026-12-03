# Pixel Art: a true story played as a retro video game, 9:16

A story told as **an 8-bit game**: chunky pixel sprites with 1-px black outlines, a synthwave world that scrolls past
as the hero walks, an **RPG dialog box** that types the narration out word by word, HUD labels (1941, BURRS x12),
**+1** popups, "!" over heads, game transitions (iris wipe, dither dissolve) and game screens for the story beats:
ITEM GET!, a LOADING bar for years passing, an INVENTORY grid, GAME CLEAR! at the end.
All code: canvas 2D, our own sprites, OFL font (Press Start 2P).

| theme | look |
|---|---|
| `synthwave` **(default)** | night purples, neon pink grid floor `#ff3df0`, striped sun, yellow `#ffe14d` key words, black dialog box with white + violet rims |
| `gameboy` | four greens only (`#0f380f` `#306230` `#8bac0f` `#9bbc0f`), like a 1989 handheld; text gets a dark outline; light dialog box |

`script.json` `"theme": "synthwave" | "gameboy"`. Style sheet: `style-sheet.png`.
Example to study and copy: `example/` = **THE DOG WALK THAT INVENTED VELCRO** (42 s, 10 scenes).
Best for: inventions and discoveries, "the man who...", quests and journeys, trial-and-error stories ("it took ten
years"), anything with collecting, levels, or a win at the end; gaming and tech topics. Not for sad or serious
true crime (use Night File) or body science (Deep Dive / Pulse).

## 1. The look (do not break these)
- **Real pixels.** The world is painted on a **180 × 320** canvas (`c`) and scaled 6× with no smoothing. Never draw the
  world on the full-size canvas; never use anti-aliased shapes there (use `px`, `parts`, `circ`, `line`, `dither`).
  Positions are rounded, so motion snaps pixel by pixel. That stepping is the look.
- **Sprites** = rectangles in sprite units (`parts(x, y, k, [[dx, dy, w, h, col], ...])`): a 1-px ink outline is drawn
  first, then the fills. People and the dog are drawn at k 2 (about 90 low-res px tall); k 3 for a close-up.
- **Flat colour from the palette only** (`P.*`), shading by dithering (`dither`), never gradients. Read `P.*` inside
  draw functions (the `gameboy` theme swaps them).
- **Text is crisp, at full size, in Press Start 2P, ALL CAPS**, with a hard offset shadow (`pt`). Key words yellow.
- **Every story beat is a game moment:** something collected = `+1` popup + a HUD counter; a surprise = a "!" over
  the head; an idea = a light bulb + sparkles; a new thing = `NEW ITEM:` / `ITEM GET!` banner; time passing = a
  `LOADING` bar with a year counter; a list of uses = the `INVENTORY` grid; the ending = `THE END / GAME CLEAR!`.
- **One hero, one look** (here white shirt, red tie, blue trousers, brown hair). Others vary hair (`part`, `bald`,
  `bun`, `curly`, `long`), skin (`P.skin`, `P.skin2`), glasses and colours. **Mix men and women** in groups.
- Mood: playful, upbeat, a little nostalgic. Accurate history: speech bubbles only for reactions ("HA HA!", "?!").

## 2. Format
- **1080x1920, 30 fps, 35-50 s.** Lead 0.5 s, outro ~2.2 s (room for GAME CLEAR! and PRESS START).
- **One line ≈ one scene** (2.5-6 s). Change scenes with a transition: `dissolve` for the next beat in the same
  place, `iris` to go somewhere new (closing on the old scene's `focus`: aim it at what the next scene zooms into).
- **Act on the words:** `Wd(word, line)` times everything. Pops land ON the word, walks stop ON "home", the bulb
  lights ON "clicked". Something must move or change every ~1.5 s (walk cycles, blinking HUD, sparkles count).
- **Narration:** a storyteller, past tense, short sentences. Kokoro `am_michael` x1.0. Write lines ≤ ~90 characters
  (the dialog box shows 3 rows of 23 characters and scrolls; 4 rows max reads well).

## 3. Captions (the dialog box)
`script.json` line: `{ "text": "In 1941, a Swiss engineer took his dog for a walk in the Alps.", "caps": "In *1941, a Swiss engineer took his dog for a walk in the *Alps." }`
- `caps` = the same words, `*` marks yellow key words (1-2 per line). `|` is ignored (the box wraps by itself).
- Each line opens the box (a quick vertical pop), each word types out letter by letter over its own spoken time,
  a ▼ blinks when the line is done. A soft `tock` cue per word is added automatically (the typing blip).
- The box covers screen y 1600-1860 (low-res y 266-310): keep the world's action above low-res y ~262 (`FEET` = 256).

## 4. Engine map (`example/`)
| file | gives you |
|---|---|
| `script.json` | title, **theme**, voice, speed, lead, outro, gap, music, sources, lines (+ caps) |
| `src/shots.js` | **the per-video file**: the scenes and sound cues |
| `src/core/pixel.js` | palettes + math + the pixel kit (below) |
| `src/core/captions.js` | the RPG dialog box |
| `src/core/timing.js` | `L(i)`, `Le(i)`, `Wd(word, line)`, `T.dur` |
| `src/main.js` | boot, scene switching, transitions (iris 0.35 s, dissolve 0.25 s each way), fades |
| `tools/capture.mjs` · `tools/mix.py` | check / cues / sheet / frames / video · the soundtrack (same as Breakdown) |

## 5. The kit (`src/core/pixel.js`)
- **Pixels (low-res):** `px(x, y, w, h, col)` · `dither(x, y, w, h, col, n)` · `circ(cx, cy, r, col, fill)` · `line(x0, y0, x1, y1, col, w)` ·
  `parts(x, y, k, list, flip)` (outlined sprite) · `bits(...)` (no outline: eyes, mouths, details) · `star` · `sparkles(t, seed, n, x, y, w, h)`.
- **People:** `person(x, y, { k, f (walk frame 0/1), shirt, pants, tie, hair, skin, hairStyle, glasses, armF, armB:
  down | up | hold | point | reach | low, mood: smile | wow | think | laugh | sad, blink, flip })` → `{ hand, head }`.
  (x, y) = feet. Walk = `f: Math.floor(t * 6) % 2` while the background scrolls.
- **Dog:** `dog(x, y, { k, f, wag, burrs (count, fractional pops in), mud, hop, flip })` → collar · `leash(hand, collar)`.
  `burrsOn(x, y, k, MAN_SLOTS | DOG_SLOTS, n)` sticks things onto a sprite.
- **Worlds:** `synth(t, scroll, { snow, sun, sunX, sunY })` (sky, sun, parallax mountains, neon floor; scroll = walking) ·
  `room(t, { wall, floor, window, windowX })` · `scope(t, cx, cy, R)` (microscope view) · `slots(t, x0, y0, cols, rows, size, gap, sel)` (inventory).
- **Props:** `bush` · `burr` · `house` · `desk` · `microscope` · `bulb(x, y, on, t)` · `loom` · `strip(x, y, w, 'hook' | 'loop' | 'flat', col)` ·
  `lamp(x, y, on, t)` · `shoe` · `jacket` · `rocket` · `chest(x, y, open, t)` · `bigHook` · `bigLoop`.
  New stories need new props: build them from `parts()` rectangles so they get the outline.
- **Full-size lettering (in `over`):** `pt(text, x, y, size, col, shadow, align)` · `title(lines, y, p)` ('*LINE' = big yellow) ·
  `hud(text, x, y, { p, t, flash, align, col })` · `popup('+1', x, y, k)` · `banner(top, name, cx, cy, k, t)` (ITEM GET!) ·
  `bubble(text, x, y, p, { right })` · `bar(x, y, w, k, label, t)` (LOADING). Low-res → screen: multiply by `S` (6).
- **Motion helpers:** `enter`, `seg`, `eo`, `eob`, `steps(k, n)` (stepped pops), `shake(t, at, amp)`, `blink(t, rate)`, `rnd`.

## 6. A scene
```js
const tClick = Wd('clicked', 4);
scene({ id: 'S5', at: L(4) - 0.1, in: 'dissolve', focus: [44, 140], note: 'the bulb lights',
  draw(lt, t) {                                     // low-res world
    room(t, { window: false });
    person(44, FEET, { k: 3, armF: t > tClick ? 'up' : 'down', mood: t > tClick ? 'wow' : 'think' });
    bulb(44, 104, t > tClick, t);
  },
  over(lt, t) { if (t > tClick) pt('AHA!', 760, 840, 72, P.yellow); } });   // crisp text
cue(tClick, 'sparkle');
```
- Cue types (`tools/mix.py`): whoosh slide pop plop gulp boing bubbles sizzle sparkle thud slam tock zip alarm stamp
  scribble (+ gain, dur). Pops / +1s get `pop`, iris wipes `whoosh`, banners `sparkle`, things joining `zip`.

## 7. QA pitfalls (check these first)
- Blurry or soft edges: something was drawn on the full-size canvas instead of `c`, or a fractional scale. Only text
  and the dialog box may be full size.
- Text overlapping the world: keep titles / HUD in screen y 100-560 and banners clear of the sprites; the dialog box
  owns y 1600+.
- A popup or HUD left behind on a black transition frame: end overlays ~0.3 s before the scene's end.
- `gameboy`: colours captured at import time stay purple. Always read `P.*` inside draw / over.
- Press Start 2P has no curly quotes or accents: keep caption words plain ASCII (straight `'`).
- A line longer than ~90 characters scrolls past its start before the viewer reads it: split it into two lines.
