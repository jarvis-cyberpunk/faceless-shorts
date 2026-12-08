# Pixel Art: a true story played as a video game, 9:16

A true story told as **a game in pixels**: an **RPG dialog box** that types the narration word by word, a player card
for the hero, HUD labels (1945, RAYTHEON LAB), **+1** popups and counters, "?" and "!" over heads, and game screens for
the story beats: NEW QUEST!, ITEM GET!, item stats, DISCOVERY!, GAME CLEAR! at the end. All code, our own sprites,
OFL font (Press Start 2P). Best for: inventions and discoveries, "the man who...", quests, trial and error, anything with
collecting or a win at the end; gaming and tech. Not for sad or serious true crime (Night File) or body science (Deep Dive / Pulse).

**Three looks: ask the user at intake (one multiple-choice question, default first):**

| look | what it is | start with | sheet |
|---|---|---|---|
| `diorama` **(default)** | a 3D cutaway room (or island) built from blocks with 16 px pixel textures, flat pixel sprites standing in it, real shadows, an orbiting camera that glides between beats | `new_video.sh pixel <name>` | `style-sheet.png` (top rows) |
| `sidescroll` | the same story as a sharp 2D side view: a wide low-res set that pans, 5 px pixels, the same sprites, panels and dialog | `new_video.sh pixel <name> --look sidescroll` | `style-sheet.png` (bottom row) |
| `retro` | an 8-bit synthwave world (or 4-green handheld): 180 x 320 canvas at 6x, scrolling neon floor, dither transitions; its own engine, Part B below | `new_video.sh pixel <name> --look retro` | `style-sheet-retro.png` |

`diorama` and `sidescroll` are one engine (`example/`, `script.json` `"look"`): the story file draws each beat in both,
so switching looks later is a one-word change. Example: **THE CANDY BAR THAT INVENTED THE MICROWAVE** (47 s, 12 lines).
`retro` is `example-retro/`: **THE DOG WALK THAT INVENTED VELCRO** (42 s).

# Part A: `diorama` and `sidescroll` (`example/`)

## A1. The look (do not break these)
- **Pixels stay pixels.** 3D: every surface is a 16 x 16 `tex()` (nearest filtering, one tile per world unit via `rep()`);
  people and props are flat ASCII sprites (`spriteCanvas`, one char = one pixel) on `stage().sprite()`, 0.05-0.06 world
  units per pixel. 2D: the world is painted on the 270 x 480 low-res canvas `c2` (`px`, `circ`, `bgCanvas`) and shown at 5x
  by `blit2d`. Never draw the world on the full-size canvas.
- **Blocky sets, cut away toward the camera.** Rooms are a floor of 1 x 1 tiles + two walls (back, left) so the camera can
  orbit the open corner; outdoors is an island of grass / dirt / stone blocks. Furniture = a few boxes (`add`) with legs.
  Give every set 3-4 small living details: a radar screen sweeping, a dish turning, a lamp blinking, steam.
- **Flat colours + scattered pixels** (`noise`), 1-px darker seams / grout lines; no gradients except the navy backdrop.
- **Text is crisp, full size, Press Start 2P, ALL CAPS**, white with a navy outline and drop (`ptx`); key words yellow
  `#ffd84a`, gains green `#7dff9a`, alarms red `#ff5a5a`. Panels are navy with a white stepped-corner rim (`panel`, `card`).
- **Every story beat is a game moment:** the hero = a player card (portrait + 3 stat lines appearing on their words); a
  question = "?" over the head, then "!" + NEW QUEST! panel; something gained = ITEM GET! + sparkles, then a stats card;
  a thing happening many times = a counter (POPCORN x60); a bang = flash + screen shake + BOOM!; a place change = the
  stepped `iris`; the end = GAME CLEAR!.
- **One hero, one look** (here: grey hair, round glasses, lab coat). Mood: playful, a little nostalgic. Accurate history:
  speech only as reactions ("?", "!", "DING!").

## A2. Format
- **1080x1920, 30 fps, 35-50 s.** Lead 0.5 s, outro ~1.6 s (GAME CLEAR!). 10-13 lines, one beat each.
- **The camera moves on beats, not cuts** (diorama): one camera key per beat, each eases in over 0.9 s and drifts slowly.
  Close (r 5-7) for a person or a prop, wide (r 10-13) for "everywhere" moments and arrivals. A new place = a second set
  far away (x + 40) and a `cut: true` key hidden under `iris`.
- 2D: the set is wider than the screen (480 low-res px); `keyed()` pans it between beats.
- **Act on the words:** `Wd(word, line)` times everything (stat lines, pops, BOOM, drops, ding). Something must move or
  change every ~1.5 s.
- **Narration:** a storyteller, past tense, short sentences, Kokoro `am_michael` x1.0. Lines ≤ ~65 characters (the box
  shows 3 rows of 23 characters and scrolls one row at a time).

## A3. Captions (the dialog box, `kit.js`)
`{ "text": "The candy bar in his pocket had melted.", "caps": "The *candy *bar in his pocket had *melted." }`:
`*` = yellow key word. Each line pops the box open, each word types out over its own spoken time, ▼ blinks when done,
a soft `tock` per word is added by `main.js`. The box owns screen y 1600-1850: keep the action above y ~1500.
Panels and banners live in y 600-1000; the title and HUD in y 100-500.

## A4. Engine map (`example/`)
| file | gives you |
|---|---|
| `script.json` | title, **look** (`diorama` / `sidescroll`), `looks` (other looks the selftest renders), voice, lead, outro, gap, music, lines + caps |
| `src/shots.js` | **the per-video file**: sprites, beats (`A`), the 3D set + its camera keys, the 2D set + its pan, the shared overlay, cues |
| `src/core/kit.js` | lettering, panels, dialog, sprites, 3D stage (renderer, boxes, sprites, camera rig), 2D low-res canvas |
| `src/main.js` | boot, look switch, fades, typing blips, `window.OP` |
| `src/core/timing.js` · `tools/` | `L(i)`, `Wd(word, line)`, `T.dur` · capture.mjs / mix.py (same as the other styles) |

`setup()` in shots.js returns `{ world3d(t), world2d(t), overlay(t, an), cues, shots }`. Each world draws its look and
returns **anchors**: screen points of things the overlay points at (`an.head`, `an.mag`, ...), so "!", MAGNETRON ▼,
BOOM! and DING! land on the right spot in both looks.

## A5. The kit (`src/core/kit.js`)
- **Full size:** `ptx(text, x, y, size, col, outline, align)` · `panel(x, y, w, h, pop)` · `card(t, t0, t1, x, y, w, h, body)` (pops open, runs body) ·
  `title(t, ['LINE', '*BIG YELLOW'], tOut)` · `hud(t, text, since, x, y, align)` (blinks on change) · `popup(t, t0, '+1', x, y)` ·
  `sparkle(cx, cy, rx, ry, t, n)` · `rings(t, t0, [x, y], opts)` (pixel waves) · `iris(t, at)` · `flash(t, at)` · `shake(t, [[t0, dur, px], ...])`.
- **Sprites:** `spriteCanvas(rows, pal)` · `paint(g, rows, pal, oy, ox)` into a fixed canvas for walk frames (redraw per frame, then
  `sprite.t.needsUpdate = true` in 3D).
- **Motion:** `keyed(t, [[t, v], ...])` · `toss(o, v, g, floor, dt)` (thrown bits that land and stay) · `eio` `eob` `blink` `win` `rnd`.
- **3D:** `stage()` → `{ scene, add(mat, x, y, z, sx, sy, sz, parent), sprite(canvas, k) → { at, show, s, t }, setCam(keys), render(t, shake) → scr }`.
  Textures: `tex((g, n) => ..., n)`, `noise(g, n, base, [cols], seed, k)`, `rep(tex, rx, ry)`, `P1`. Materials: `M(tex)` (lit), `MB(colour | tex)`
  (unlit: screens, glow, windows), `MC(colour)`. Live screens = a `tex` you redraw each frame (`.image.getContext('2d')`, `needsUpdate`).
  Camera key: `{ t, look: [x, y, z], r, a (orbit angle, 0.35-0.7 keeps the cut-away walls behind), el (0.42-0.6), cut }`.
- **2D:** `bgCanvas(w)` → `[canvas, p, g]` for the static set (paint once) · `px` / `circ` on `c2` for what moves · `blit2d(shake)` ·
  `toScreen([x, y])`. Floor line `G2 = 372`; people at k 2 (48 x 64 low-res px). Visible window: low-res x 27-243 (+ pan), y 96-480.

## A6. A beat, in both looks
```js
const A = { melt: Wd('melted', 3), boom: Wd('exploded', 7) + 0.12 };
// overlay (shared): a panel on its words
card(t, L(3) - 0.1, L(4) - 0.15, 180, 600, 720, 400, () => { ptx('POCKET', 540, 660, 32, YEL); candy(540, 800, 22, clamp((t - A.melt) / 0.9)); });
// world3d: the egg shakes, then bits fly and stay
R.egg.show(win(t, A.egg, A.boom)); SPL.forEach((p, i) => { const r = toss([2.85, 1.25, -2.75], [..], 9.8, 0.03, t - A.boom); R.spl[i].position.set(...r.p); });
// world2d: the same bits on c2 (y up = minus screen y)
cues: { t: A.boom, type: 'slam', gain: 0.7 }
```
Cue types (`tools/mix.py`): whoosh slide pop plop gulp boing bubbles sizzle sparkle thud slam tock zip alarm stamp scribble.

## A7. QA pitfalls
- Diorama too wide at the start: the hook frame must show the hero big enough to read (r ≤ 13 on a 12 x 8 room).
- A camera key that puts the hero under a panel: panels sit at y 600-1000, so raise `look.y` (the hero drops lower).
- A wall between camera and action: keep `a` between ~0.3 and 0.9 for a room open toward +x / +z.
- Sidescroll: nothing important outside low-res x 27-243 after the pan; check the pan's end frame.
- Unlit glow / screens must use `MB`, or they go dark in shadow.
- Run `capture.mjs check` with both looks (`"look"` in script.json) before rendering; `selftest.sh pixel` renders all three.

# Part B: `retro` (`example-retro/`)

The world is an 8-bit synthwave game: chunky outlined sprites, a scrolling neon world, dither / iris transitions,
LOADING and INVENTORY screens. Two **themes**: `script.json` `"theme"`:

| theme | look |
|---|---|
| `synthwave` **(default)** | night purples, neon pink grid floor `#ff3df0`, striped sun, yellow `#ffe14d` key words, black dialog box with white + violet rims |
| `gameboy` | four greens only (`#0f380f` `#306230` `#8bac0f` `#9bbc0f`), like a 1989 handheld; text gets a dark outline; light dialog box |

Sheet: `style-sheet-retro.png`. Everything below is about `example-retro/`.

## B1. The look (do not break these)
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

## B2. Format
- **1080x1920, 30 fps, 35-50 s.** Lead 0.5 s, outro ~2.2 s (room for GAME CLEAR! and PRESS START).
- **One line ≈ one scene** (2.5-6 s). Change scenes with a transition: `dissolve` for the next beat in the same
  place, `iris` to go somewhere new (closing on the old scene's `focus`: aim it at what the next scene zooms into).
- **Act on the words:** `Wd(word, line)` times everything. Pops land ON the word, walks stop ON "home", the bulb
  lights ON "clicked". Something must move or change every ~1.5 s (walk cycles, blinking HUD, sparkles count).
- **Narration:** a storyteller, past tense, short sentences. Kokoro `am_michael` x1.0. Write lines ≤ ~90 characters
  (the dialog box shows 3 rows of 23 characters and scrolls; 4 rows max reads well).

## B3. Captions (the dialog box)
`script.json` line: `{ "text": "In 1941, a Swiss engineer took his dog for a walk in the Alps.", "caps": "In *1941, a Swiss engineer took his dog for a walk in the *Alps." }`
- `caps` = the same words, `*` marks yellow key words (1-2 per line). `|` is ignored (the box wraps by itself).
- Each line opens the box (a quick vertical pop), each word types out letter by letter over its own spoken time,
  a ▼ blinks when the line is done. A soft `tock` cue per word is added automatically (the typing blip).
- The box covers screen y 1600-1860 (low-res y 266-310): keep the world's action above low-res y ~262 (`FEET` = 256).

## B4. Engine map (`example-retro/`)
| file | gives you |
|---|---|
| `script.json` | title, **theme**, voice, speed, lead, outro, gap, music, sources, lines (+ caps) |
| `src/shots.js` | **the per-video file**: the scenes and sound cues |
| `src/core/pixel.js` | palettes + math + the pixel kit (below) |
| `src/core/captions.js` | the RPG dialog box |
| `src/core/timing.js` | `L(i)`, `Le(i)`, `Wd(word, line)`, `T.dur` |
| `src/main.js` | boot, scene switching, transitions (iris 0.35 s, dissolve 0.25 s each way), fades |
| `tools/capture.mjs` · `tools/mix.py` | check / cues / sheet / frames / video · the soundtrack (same as Breakdown) |

## B5. The kit (`src/core/pixel.js`)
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

## B6. A scene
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

## B7. QA pitfalls (check these first)
- Blurry or soft edges: something was drawn on the full-size canvas instead of `c`, or a fractional scale. Only text
  and the dialog box may be full size.
- Text overlapping the world: keep titles / HUD in screen y 100-560 and banners clear of the sprites; the dialog box
  owns y 1600+.
- A popup or HUD left behind on a black transition frame: end overlays ~0.3 s before the scene's end.
- `gameboy`: colours captured at import time stay purple. Always read `P.*` inside draw / over.
- Press Start 2P has no curly quotes or accents: keep caption words plain ASCII (straight `'`).
- A line longer than ~90 characters scrolls past its start before the viewer reads it: split it into two lines.
