# Madhubani: Indian stories painted as a living Mithila folk painting, 9:16

Warm, joyful, handmade. One tall **painted scroll** of panels, each framed by the Madhubani triangle border, paints
itself while the camera travels down it: bold black double outlines draw first, then colour floods in, then the
patterns (fish scales, dots, stripes) fill row by row. Fish swim, peacocks fan their tails, the sun's rays breathe,
people walk in profile with the big frontal eye. Three **themes** share one engine (`script.json` `"theme"`):

| theme | look |
|---|---|
| `bharni` **(default)** | "filled": black outlines, flat bright colour (red `#c8302b`, yellow `#f1b322`, green, blue, pink) on handmade cream paper `#f1e3c3` |
| `kachni` | "line": black ink and red only, no colour floods; colour becomes fine **hatching**, everything else stays paper |
| `lal` | the painting on a red mud wall `#7e1d17` with cream outlines, glowing colours, a yellow title |

**Ask the theme at intake** as one quick multiple-choice question (bharni recommended), unless the user already named
one. If they skip it, use `bharni`.

Example to study and copy: `example/` = **THE EARTHQUAKE THAT REVEALED MADHUBANI** (63.4 s, 11 lines, 9 panels,
bharni): the 1934 Bihar quake cracks the walls, William Archer finds the paintings inside, the women's tradition,
the 1960s drought, the move to paper, Jagdamba Devi's Padma Shri, the paintings on trains today. It follows the
quality bar of the Blueprint moon short: something new on almost every key word, ~70 sound cues, screen shake on the
quake and on "hungry", a zoom into the wall, and a rewind to the cracked wall at the end.
Compare themes without editing anything: `QS="&theme=kachni" node tools/capture.mjs frames review/full "10,35"`
(`?theme=` overrides `script.json`).
Best for: Indian history, culture and folk stories, festivals and their origins, inspiring true stories of Indian
artists, villages and women, mythology retold, "how X began" stories with an Indian setting. Not for tech explainers
(use Blueprint) or grim true crime.

## 1. The look (do not break these)
- **Three passes per motif:** outline (`pLine`, the double line: thick ink + a thin paper line inside), then colour
  (`pFill`, a flood growing from a centre), then the pattern. Things are *painted on*, never faded or popped (the
  cartouche label is the only pop).
- **No empty space.** Real Madhubani fills every gap: fish, lotuses, leaves, dots, vines. Every panel has its border
  and something already drawing when the camera arrives; fill corners with small motifs.
- **Flat and frontal.** No shading, no perspective, no gradients. People are in profile with one big frontal eye,
  a long nose, a bun or a pith helmet. Size shows importance (the honoured artist is drawn at `s: 1.5`).
- **Colours come from `C`** (`C.red`, `C.yellow`, `C.green`, `C.blue`, `C.pink`, `C.orange`, `C.skin`, `C.khaki`,
  `C.mud`, `C.sheet`, `C.title`), or pass the name ('yellow') to `shape`/`flood`/`limb`. Never a hex in shots.js:
  kachni turns colours into hatching and lal swaps the paper, so a hard-coded hex breaks them.
- **Type:** Yatra One (Devanagari + Latin, SIL OFL). Labels go in a yellow `cartouche`; a Hindi word (मधुबनी) for the
  title and the place gives it its home.
- **Camera:** hold on a panel, glide to the next (hold pair then move), zoom 0.9-1.35. Panels are 1600 tall with a
  50 gap; one panel per line or two.

## 2. Format
- **1080x1920, 30 fps, 45-90 s** (11 lines in the example); one panel per idea, ~9 panels for a minute.
  Lead 0.5 s, outro ~2 s.
- **Story shape:** the hook event (the quake, the festival, the miracle) → who found / started it → what it looks
  like (the motifs drawing themselves on their words) → the tradition and the people → the hard turn (drought,
  war, ban) → what they did → the honour / the number → where it is today → the last line calls back to the hook
  (the camera rewinds to the first panel).
- **Narration:** warm storyteller, short sentences. Kokoro `am_michael` x1.0. Years and numbers as digits in `text`.
- **Hindi:** set `"lang": "hi"` and a Hindi voice (`hm_omega` default male, `hm_psi`, `hf_alpha`, `hf_beta`); write `text`
  and `caps` in Devanagari, end sentences with `।`, and key shots with Hindi words (`Wd('हनुमान', 0)`). Whisper small.en
  is English-only, so `words.py` spreads each line's words inside its exact voice times (no extra download). Yatra One
  has Devanagari, so captions and labels just work.
- **Facts:** cite 2-3 sources in `script.json` `sources`. Name real people only with a source (the example: Archer's
  1949 Marg article, Britannica / Bihar government, the Padma Shri list).

## 3. Captions
Screen-space plate at y 1730 in Yatra 62 px on `C.plate`, chunks of up to 14 characters, the spoken word lit.
`*word` in `caps` marks keywords. Keep key parts of the panel above screen y ~1620.

## 4. Engine map (`example/`)
| file | gives you |
|---|---|
| `script.json` | title, **theme** (`bharni` · `kachni` · `lal`), voice, speed, lead, outro, gap, music, sources, lines (`text` + `caps`) |
| `src/shots.js` | **the per-video file**: `PH`/`GAP`/`N` panels, `top(i)`, `mid(i)`, `SH`, `setup()` → `{ cam, draw(t, y0, y1), cues, shots, shake(t) }`, one `p0..p8` function per panel. All times from `Wd(word, line)` |
| `src/core/kit.js` | the painting kit + `THEMES` (below) |
| `src/core/timing.js` | `L(i)` line start, `Le(i)`, `Wd(word, line)` word start (prefix match, throws if missing), `T.dur` |
| `src/main.js` | boot, theme (`script.theme`, `?theme=`), the Yatra font, per frame: paper → camera → visible panels → vignette → caption → fades; `window.OP` |
| `tools/capture.mjs` | `check` · `cues` · `sheet` · `frames` · `video [start end] [--draft]` (`QS` env appends to the URL) |
| `tools/mix.py` | voice + music bed (ducked) + procedural effects → `data/mix.wav` |
| `fonts/` | Yatra One (SIL OFL, `OFL-yatraone.txt`) |

## 5. The kit (`kit.js`)
**Theme** `THEMES`, live `C` (`C.mode` is `'fill'` or `'hatch'`), `setTheme(name)`.
**Math** `clamp lerp eio eob rnd`, `prog(t, t0, dur)` 0..1, `win(t, a, b)`, `keyed(t, keys)`.
**Paths** `smooth(pts, closed)` · `circ(cx, cy, r)` · `ellP(cx, cy, rx, ry)` · `rectP(x, y, w, h)` · `poly(pts)` (all return a Path2D).
**Painting** `outline(path, p, len, w)` the double line · `line(path, p, len, w, col)` a single line ·
`limb(pts, col, w, p)` an arm/leg/stalk · `flood(path, col, p, cx, cy, R)` colour growing from (cx, cy) ·
`pattern(path, 'scales'|'dots'|'lines'|'cross'|'vlines', p, x0, y0, x1, y1, gap, col)` ·
`shape(path, pLine, pFill, { col, pat, gap, patCol, R, cx, cy, len, w, box })` all three passes in one call ·
`txt(s, x, y, size, col, align)` · `txtW(s, size)`.
**Scroll** `paper(x0, y0, x1, y1)` (main.js) · `panel(x0, y0, x1, y1, p, band)` the triangle border drawing round ·
`cartouche(t, t0, text, x, y, size, rot)` a yellow label that pops in.
**Motifs** (pLine, pFill = 0..1) `fish(x, y, dir, t, pLine, pFill, s, col)` swims · `peacock(x, y, t, pLine, pFill, fan, s)` ·
`sun(cx, cy, t, pLine, pFill, s, rays, angry)` · `lotus(cx, cy, t, pLine, pFill, s, bloom)` · `leaf` ·
`tree(x, y, t, pLine, pFill, s, sway)` · `hut(x, y, w, h, pLine, pFill, tilt)` · `crack(x0, y0, x1, y1, seed, p, w)` ·
`deity(cx, cy, t, pLine, pFill, s)` ·
`person(x, y, t, { kind: 'woman'|'officer', dir, s, pLine, pFill, walk, arm, sari, blouse, pallu, sit })`
(x, y = between the feet, height ≈ 520·s; `walk` = a phase, e.g. `t * 6`, for a walk cycle).
**Camera & captions** `view(t, keys, shake)` (main.js) · `vignette()` · `buildCaptions(script)` · `caption(t)` · `captionList()`.
New motif (an elephant, a bride's palanquin, a train) = a function in kit.js built from `shape` calls.

## 6. A beat
```js
const fishW = Wd('fish', 3), bright = Wd('bright', 3);
fish(300, top(2) + 600, 1, t, prog(t, fishW, 0.7), prog(t, bright, 0.6), 1.2, 'yellow');  // drawn on "Fish", coloured on "bright"
cartouche(t, Wd('peacocks', 3), 'PEACOCK', 760, top(2) + 980, 56);
// cues: [fishW, 'scribble', 0.4], [bright, 'sparkle', 0.5]
```
`draw(t)` is a pure function of time; no state between frames. Outline in 0.6-1 s, colour in ~0.6 s.

**Sound cues** `[t, type, gain, dur]`: `scribble` (a motif draws) · `sparkle` (colour floods, a wonder) · `pop`
(a label) · `whoosh` (the camera moves on) · `thud` / `slam` (the quake, a fall) · `tock` (a brush tap, a year) ·
`stamp` (the honour) · `slide` / `zip` (paper, a train) · `plop` (coins, rain) · `boing` · `bubbles` · `sizzle`.
Music: `bed`.

## 7. QA pitfalls (check these first)
- **An empty panel on arrival.** The camera reaches a panel ~0.5 s before its key word; start the border and one
  motif at `L(i) - 0.3` (the field is green *before* "drought"), not on the key word.
- **A figure overlapping the scenery.** People are ~520·s tall and walk; check their start and end x against huts
  and ruins in a contact sheet (`capture.mjs sheet`).
- **Labels on the border.** The triangle band is 46 px plus two lines; keep text 90 px inside the panel edge.
- **`Wd` prefix traps:** a short word matches a longer one earlier in the line ("no" → "Now"); check against
  `data/words.txt`.
- **Numbers in captions:** digits in `text` ("1934", "1960s"), so the caption word count matches Whisper's.
- **lal:** anything drawn in `C.red` disappears on the red wall; titles use `C.title`, outlines are cream (`C.ink`).
- **kachni:** only red/pink/orange/ink floods show (as hatching); a motif whose meaning is its colour (a green field
  turning brown) needs a pattern change too (lines → cracks), or it reads as nothing.
- Check every theme with `QS="&theme=..."` frames before the final render.
