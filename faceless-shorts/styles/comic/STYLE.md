# Comic: narrated comic-book pages, 9:16

A true story told as a **printed comic page**: ink outlines, flat retro colours, halftone dot shading, panels that
SLAM in on their words, a camera that glides from panel to panel, yellow narration boxes as subtitles, speech and
thought balloons, and big SFX lettering (**ZOOM! AHA! POP!**) on the sound effects. The characters act it out
(walk, reach, pluck, jump, laugh). All code: canvas 2D, our own characters, OFL fonts (Bangers, Comic Neue).

Ten **themes** share one engine (`script.json` `"theme"`); each is a palette plus a print finish (`THEMES[name].fx`).
`style-sheet.png` shows the default; `themes.png` shows all ten on the same panels.

| theme | look | best for |
|---|---|---|
| `golden` **(default)** | 1950s print: cream page, red `#E0362C`, yellow `#F7C531`, teal, blue, halftone dots, yellow caption boxes | inventions, discoveries, feel-good heroes |
| `noir` | black and white with greys, red `#D7262E` the only colour, white caption boxes | crime, spies, mysteries, dark history |
| `pop` | pop-art: big Ben-Day dots, hard primaries, a dotted pink page, thicker lines | viral "wait, what?" facts, brands, pop culture |
| `pulp` | 1940s pulp: yellowed aged paper, faded orange and teal, colour a little **off-register** | explorers, wars, daring escapes, adventure |
| `sunday` | Sunday newspaper strip: grey newsprint, soft faded colours, fine dots, white caption boxes | gentle, funny everyday stories, kids, animals |
| `clear` | European clear line: flat colours, even thin lines, **cel shadows, no dots** | travel, calm history, science biographies |
| `manga` | black and white, grey **screentone**, one pink-red accent | fast, dramatic stories, sport, rivalry, Japan |
| `katha` | Indian classic comic: warm saturated colours, saffron and deep red, an **ornate panel border** | Indian history, mythology, freedom fighters, Indian heroes |
| `neon` | dark page, a cyan **glow** on every outline, magenta panel shadows, a purple night sky, dark caption boxes | sci-fi, tech, hackers, space, the future |
| `sepia` | one brown tone on cream, aged paper | very old history, 1800s inventions, "150 years ago" |

**Ask the theme at intake** as one quick multiple-choice question: put the theme that fits the story first (by the
"best for" column) marked recommended, then two or three others; if the user skips it, use the recommended one.
Compare without editing: `QS="&theme=katha" node tools/capture.mjs frames review/f "9,20"` (`?theme=` overrides).
`"themeOptions": { "ink": "heavy" }` (any theme) swaps the dots for line hatching and thicker outlines.
New theme = a palette + `fx` in `THEMES` (`comic.js`): `sp`/`r` dot size, `shadeMode` `'dots' | 'cel' | 'tone'`,
`misreg` px, `paper` `'dots' | 'news' | 'aged' | 'clean' | 'dark'`, `pageDot`, `glow` + `glowCol`, `frame` `'ornate'`,
`lw`; optional `shadow` (panel shadow), `capInk` (caption text), `fade`. Keep `ink` dark: it is also the text colour
in balloons. Defaults reproduce `golden` exactly.
Example to study and copy: `example/` = **THE DOG WALK THAT INVENTED VELCRO** (42 s, 3 pages, 10 panels).
Best for: true stories with a hero moment, "how X was invented", accidental discoveries, survival tales, history
anecdotes, "the man who...". Not for data-heavy explainers (use Breakdown) or body science (Deep Dive / Pulse).

## 1. The look (do not break these)
- **A page, not slides.** Each page (1080 × 1920) holds 2-4 panels with ~30 px gutters inside x 40..1040. Panels
  have 9 px ink borders and a hard 12 px print shadow. Panels appear empty-page-first and SLAM in on their beat.
- **Print colour.** Flat fills from the palette only (`P.*`), 6 px ink outlines, shading = halftone dots on the side
  away from the light (light from the top-left: `shape(path, fill, shadeX, shadeY)` does it). No gradients, no glow
  (the infrared lamp is the one stylised exception), no photos.
- **Backgrounds tell the beat:** a scene (`alps`, `hallway`, `workshop`) for story panels; **sunburst** for an idea
  or a reveal; **speed lines** for a zoom / shock; flat teal or yellow with halftone for reaction and word panels.
- **Lettering is all caps.** Narration = yellow caption boxes (subtitles); place/time = a small `tag` in the panel's
  top-left ("THE SWISS ALPS, 1941."); speech = white balloons with a tail; thoughts = cloud balloons; sound = SFX in
  Bangers with a spiky burst. At most one SFX + one balloon per panel at a time.
- **One hero, one look.** The main character keeps the same clothes all film (here white shirt, red tie, blue
  trousers). Supporting people vary hair (`part`, `curly`, `bald`, `bob`, `bun`), skin (`P.skin`, `P.skin2`), glasses and colours.
  **Mix men and women** in every crowd. People are front-facing puppets: they act with arms, lean, bob, walk,
  faces (smile, wow, think, grin, laugh, sad), blinks and eye direction.
- Mood: warm, punchy, a bit funny. Accurate history: no invented quotes in balloons (keep balloons to reactions:
  "Hmm...", "Huh?", "HA! HA!").

## 2. Format
- **1080x1920, 30 fps, 35-50 s.** Lead 0.5 s, outro 1.6 s (room for THE END).
- **Story shape:** the setting (place + year tag, characters walking in) → the small odd moment → the close look
  (speed lines + magnifier) → the AHA (sunburst, bulb, jump) → the struggle (people laugh, years flip) → the fix →
  the name / reveal (word cards) → where it is today (objects pop in) → a callback ending + THE END badge.
- **One line ≈ one panel**; a page holds 3-4 lines. New page every ~13 s (page turns keep it moving).
- **Inside a panel, act on the words:** `Wd(word, line)` times everything: a reach starts ~0.5 s before the verb and
  lands on the noun; SFX pop ON the word; things grow / slide across the phrase that names them.
- **Narration:** a storyteller, past tense, short sentences, one surprising detail per line. Kokoro `am_michael` x1.0
  (or `bm_george`, `af_heart`). Numbers written as words in "text" when they read oddly; years as digits are fine.

## 3. Captions (narration boxes)
`script.json` line: `{ "text": "In 1941, a Swiss engineer took his dog for a walk in the Alps.", "caps": "In *1941, | a Swiss engineer | took his dog | for a walk in the *Alps." }`
- `|` splits into boxes (2-6 words), `*` marks the red key word (at most one per box, optional).
- A box pops in (slight overshoot, tilted 0.7°) 0.05 s before its first word and stays until the next. Comic Neue
  Bold 52 px, ALL CAPS, yellow (`P.cap`) with an ink border and a hard offset shadow, centred at screen y 1690 (`CAP`).
- Boxes are drawn in **screen space** (they don't move with the camera), so keep panel action above y ~1500 on screen.

## 4. Engine map (`example/`)
| file | gives you |
|---|---|
| `script.json` | title, **theme**, **themeOptions**, voice, speed, lead, outro, gap, music, sources, lines (+ caps) |
| `src/shots.js` | **the per-video file**: pages, camera beats, sound cues |
| `src/core/comic.js` | palettes + math + the comic kit (below) |
| `src/core/captions.js` | the narration boxes |
| `src/core/timing.js` | `L(i)`, `Le(i)`, `Wd(word, line)`, `T.dur` |
| `src/main.js` | boot, camera (glides 0.6 s between beats, `cut: true` snaps), page turns (0.5 s, the new page slides over from the right), fades |
| `tools/capture.mjs` · `tools/mix.py` | check / cues / sheet / frames / video · the soundtrack (same as Breakdown) |

## 5. The kit (`src/core/comic.js`)
- **Drawing:** `shape(path, fill, shadeX?, shadeY?)` (fill + halftone shading + ink outline) with `pth(fn)`,
  `ellP(x, y, rx, ry)`, `polyP(points)`; `stroke(points, w, color)`, `circle`, `halftone(x, y, w, h, color, sp, r)`, `hatch`.
- **Page:** `page()` · `panel(x, y, w, h, p, (w, h) => {...})` (p 0→1 slams it in; draw inside in panel space) ·
  `title(lines, cx, y, size, p)` ('*LINE' = yellow) · `sunburst(cx, cy, a, b, n, rot, w, h)` · `speedLines(cx, cy, color, n, r0, seed)`.
- **Lettering:** `captionBox` · `tag(text, x, y, { p })` · `balloon(text, cx, cy, tailX, tailY, { thought, p })` ·
  `sfx(text, x, y, size, rot, fill, burst, p, t)` · `plus(x, y, r, p)` · `theEnd(x, y, s, p)`.
- **People:** `person(x, y, s, { armL, armR: [angle, bend], walk, bob, lean, mood, blink, look, fem, hairStyle,
  skin, shirt, coat, pants, hair, tie, glasses, helmet, hold(hx, hy), p })`; s 1 ≈ 640 px tall, (x, y) = feet.
  `handR(x, y, s, armR, bob)` = where the right hand is; `reach()` in shots.js solves an arm onto a target.
  `laughLines(x, y, t)`. Walk: `walk: t * 7` + swing the arms (`walkArms` in shots.js) + a small `bob`.
- **Dog:** `dog(x, y, s, { walk, wag, hop, burrs: 0..1 or (i) => p, skip, mood: happy | yelp })`; `burrBall(x, y, r)`.
- **Scenes:** `alps(w, h, pan)` · `hallway(w, h)` · `workshop(w, h)` · `desk(x, y, w)`.
- **Props:** `microscope` · `magnifier(cx, cy, r, inside)` · `hooks(g)` · `loopsRow(y, n, catch)` · `bulb` · `strips(cx, cy, m)` ·
  `calendar(x, y, s, from, to, k, t)` · `heatLamp` · `nylonTape` · `wordCard(word, meaning, x, y, color, p, from, rot, hi)` ·
  `shoe` · `jacket` · `rocket`. New stories need new props: draw them with `shape()` so they get the outline + dots.

## 6. A page
```js
pages.push({ at: tPage, draw(lt, t) {
  panel(40, 40, 1000, 640, enter(t, tPage + 0.25, 0.3), (w, h) => {     // slams in just after the page turn
    workshop(w, h);
    person(330, 640, 0.76, { mood: t < Wd('clicked', 4) ? 'think' : 'wow' });
    sfx('AHA!', 700, 120, 100, 0.08, P.yellow, P.red, enter(t, Wd('clicked', 4), 0.25), t);
  });
} });
beat('P2A', tPage, [540, 360, 1.08], 'what the camera shows', true);   // cut: true on the first beat of a page
cue(Wd('clicked', 4), 'sparkle');
```
- Camera: frame a 1000-wide panel with zoom **1.08**, `cy` = the panel's centre in page space. The last beat pulls
  back (zoom ~0.9) to show the whole page. Put the video title above the first panel (page y ≈ -330).
- Cue types (`tools/mix.py`): whoosh slide pop plop gulp boing bubbles sizzle sparkle thud slam tock zip alarm stamp
  scribble (+ gain, dur). Every panel slam gets `slam` (gain 0.55); every SFX word gets a matching cue.

## 7. QA pitfalls (check these first)
- A reach that doesn't reach: the hand must land on the object. Use `reach()` with the same `lean` you pass to the
  person, and look at a frame on the grab word (`capture.mjs frames review/f "3.86"`).
- Panel content cut at the sides: at zoom 1.08 the camera shows x 40..1040; keep tags at x ≥ 28 inside the panel.
- Empty page above / below a panel is normal (the next panel slams in there); a black band is not: draw `page()` first.
- Colours captured at import time break `noir`: read `P.*` inside draw functions (see `GEORGE()` in shots.js).
- Bangers has no `+` or `&`: use `plus()` or words. Keep balloon text short (≤ 4 words).
- Captions under y 1500 on screen collide with panel action at the pull-back; keep the final page's bottom panel calm.
