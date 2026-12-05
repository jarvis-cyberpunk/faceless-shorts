# Blueprint: "how it works" explainers drawn as an engineering drawing, 9:16

Calm, precise, satisfying. One tall **drawing sheet** plots itself line by line while the camera travels down it,
figure by figure: a section cut through the object with hatched walls, callouts on leader lines, dimension lines,
thermometers and gauges that move, and rubber stamps for the verdict. At the end the camera pulls back and you see
the whole sheet. Five **themes** share one engine (`script.json` `"theme"`; picked from the story, see below):

| theme | look |
|---|---|
| `classic` **(default)** | white lines on blueprint blue `#1a4d97`, grid, **yellow** `#ffd54a` highlight, IBM Plex Mono |
| `whiteprint` | blue ink `#2c3d92` on off-white `#f2f0e8`, **red-orange** `#e4572e` highlight, IBM Plex Mono |
| `patent` | black ink on old paper `#f3eee0`, no grid, thin lines, **red** `#b8322a` highlight, Caladea serif (patent-office drawing) |
| `nightcad` | glowing cyan `#5ee7ff` on near-black, **amber** `#ffb020` highlight, a soft glow on every line (CAD screen) |
| `neon` | the mix: blueprint blue paper + glowing cyan lines + amber highlight |

**Pick the theme from the story; don't ask.** Read the script, choose the theme whose world matches the subject, set
`script.json` `"theme"`, and say the pick in one line of the plan ("Theme: patent, because it's an 1876 invention"), so
the user can swap it. If the user names a theme, use that one. Go down this list and take the first theme that fits:

| the story is about... | theme | why |
|---|---|---|
| an old invention, its inventor, "who invented", history of a machine (steam engine, telephone, printing press, the first bicycle) | `patent` | it looks like the original patent drawing |
| space, rockets, satellites, aircraft, submarines, computers and chips, AI, the military, nuclear, anything at night or secret | `nightcad` | a dark engineer's CAD screen: high-tech, serious |
| a modern gadget or something everyone's hyped about: phones, EVs and batteries, earbuds, drones, gaming, fast charging, "the tech inside X" | `neon` | blueprint with a glow: modern and eye-catching |
| buildings, bridges, dams, metro and rail lines, architecture, design, clean "how it's built" stories, the body drawn as a diagram | `whiteprint` | a bright, clean, architect's drawing |
| everyday machines at home or in the street: kitchen gadgets, fans, geysers, locks, toilets, cars, bikes, ACs, "why does X do Y" | `classic` | the classic blueprint (also the fallback when nothing above fits) |

In a series, keep one theme for all episodes unless an episode's subject clearly belongs to another theme.

Two examples to study and copy (same engine, only `src/shots.js`, `script.json` and `data/` differ):
- `example/` = **WHY DOES A PRESSURE COOKER WHISTLE?** (47.6 s, 10 lines, 4 figures, classic): a short, one object in section.
- `example-moon/` = **HOW DO YOU LAND ON THE MOON?** (95 s extended short, 15 lines, 6 figures, nightcad): **the quality bar.**
  A journey told across a sheet: a vehicle that moves (liftoff, staging, orbit, transfer, landing), something new on
  almost every key word, ~60 sound cues, screen shake on liftoff and touchdown, a zoom into a detail, counters that
  tick (fuel burned, speed, altitude), and a pull-back to the whole finished sheet. Start from it for any 60-180 s
  Blueprint or any story with motion: `bash scripts/new_video.sh blueprint <name> --look moon`.
Compare themes without editing anything: `QS="&theme=nightcad" node tools/capture.mjs frames review/full "9,30"`
(`?theme=` in the URL overrides `script.json`).
Best for: how a thing works (machines, kitchen gadgets, the body as a machine, buildings, vehicles, inventions),
"why does X do Y", the inside of everyday objects. Works for both a global and an Indian audience (pressure cooker,
ceiling fan, geyser, train brakes...).

## 1. The look (do not break these)
- **Everything is a pen line.** `pen(pts, p)` draws a polyline up to fraction `p` with a glowing nib at the tip. Things
  appear by being *drawn*, never by fading or popping (callouts and stamps are the only pops).
- **Two colours only:** `C.ink` for the drawing, `C.hi` for what the narration is pointing at right now (the pressure,
  the reading, the X, the stamp). Never hard-code a hex in shots.js; the theme decides.
- **Section views.** Cut the object in half: outer and inner outline, the wall between them hatched (`section` +
  `hatch`). Fluids are a `wash` with a wavy pen line on top. Moving parts move (the weight lifts, the plug pops).
- **Drawing conventions sell it:** the sheet border with grid letters/numbers (`border`), `FIG. n` labels
  (`figLabel`), callouts with a dot + leader + boxed label (`callout`), dimension lines (`dim`), a title block in the
  corner (`titleBlock`), and a scale note (`DETAIL B 2:1`). Type is all caps.
- **Calm camera.** It holds on a figure, then glides to the next (`cam` keys: hold pair, then move). Zoom 1.0-1.12 so
  the whole width of the figure fits (the sheet is 1080 wide; above ~1.1 the left labels at x 80 get cut).
  The ending pulls back to the whole sheet (zoom ~0.55) and stamps the verdict.

## 2. Format
- **1080x1920, 30 fps, 35-60 s** (short, `example/`) **or 60-180 s** (extended, `example-moon/`: about one figure
  per 15 s, sheet ~6,700 tall). Lead 0.5 s, outro 1.8-2.2 s (the pull-back needs time to read).
- **Story shape:** the question as the title (the object draws itself fast while the title types, and does the thing
  once: whistle, spin, spark) → FIG. 1 the section, what's inside → the cause, building (arrows, a gauge climbing) →
  FIG. 2 the science, compared (open pot vs cooker) → FIG. 3 the payoff (a chart / bars) → DETAIL the mechanism up
  close → the safety / twist → pull back to the whole sheet + a stamp.
- **Narration:** clear and friendly, short sentences, one idea per line. Kokoro `am_michael` x1.0. Numbers as said.
- **Facts:** cite 2-3 sources in `script.json` `sources`; say "about" when a number varies.

## 3. Captions
Screen-space plate at y 1700, chunks of up to 14 characters, the spoken word lit in `C.hi`. `*word` in `caps` marks
keywords. Keep the figures' important parts out of screen y 1600-1800 (or let the camera keep them above it).

## 4. Engine map (`example/`)
| file | gives you |
|---|---|
| `script.json` | title, **theme** (`classic` · `whiteprint` · `patent` · `nightcad` · `neon`), voice, speed, lead, outro, gap, music, sources, lines (`text` + `caps`) |
| `src/shots.js` | **the per-video file**: `SH` (sheet height), `setup()` → `{ cam, draw(t), cues, shots, shake(t) }`. All times from `Wd(word, line)` |
| `src/core/kit.js` | the drawing kit + `THEMES` (below) |
| `src/core/timing.js` | `L(i)` line start, `Le(i)`, `Wd(word, line)` word start (prefix match, throws if missing), `T.dur` |
| `src/main.js` | boot, theme (`script.theme`, `?theme=` override), fonts, per frame: paper → camera → sheet → vignette → caption → fades; `window.OP` |
| `tools/capture.mjs` | `check` · `cues` · `sheet` · `frames` · `video [start end] [--draft]` · `preview` (`QS` env appends to the URL) |
| `tools/mix.py` | voice + music bed (ducked) + procedural effects → `data/mix.wav` |
| `fonts/` | IBM Plex Mono Bold + Medium (SIL OFL), Caladea Bold (Apache 2.0) |

## 5. The kit (`kit.js`)
**Theme** `THEMES`, live `C` (`C.ink`, `C.hi`, `C.paper`, `C.font`...), `setTheme(name)`.
**Math** `clamp lerp eio eob rnd`, `prog(t, t0, dur)` 0..1, `win(t, a, b)`, `bounce(a, b, speed, t, phase)` a particle in a box, `keyed(t, keys)`.
**Shapes (point lists)** `rect(x, y, w, h)` · `rrect(x, y, w, h, r)` · `circle(cx, cy, r)` · `arc(cx, cy, r, a0, a1)` · `quad(p0, ctrl, p1)` ·
`U(x0, x1, top, bot, r)` an open-top vessel · `close(pts)` · `path2d(...polys)` · `section(outer, inner)` the wall between two outlines.
**Drawing** `pen(pts, p, { w, col, nib, dash, off })` · `pens(list, p)` one after another · `txt(s, x, y, size, col, align, weight)` ·
`typed(s, t, t0, cps)` · `dot` · `arrow(x0, y0, x1, y1, p, col, w)` · `callout(t, t0, [ax, ay], [bx, by], label, col, size)` ·
`hatch(clip, x0, y0, x1, y1, alpha, gap)` 45° section lines inside a Path2D · `wash(pts, alpha)` a fluid fill ·
`dim(x0, y0, x1, y1, p, label, col)` a dimension line · `stamp(t, t0, text, x, y, size, rot)` ·
`thermo(x, y0, h, cmin, cmax, level, p)` returns `Y(c)` for marking a temperature · `gauge(cx, cy, r, v 0..1, p, ticks, unit)`.
**Sheet** `paper(x0, y0, x1, y1)` grain + grid (main.js) · `border(t, t0, x0, y0, x1, y1)` · `titleBlock(t, t0, x, y, w, rows)` · `figLabel(t, t0, x, y, text)`.
**Camera & captions** `view(t, keys, shake)` (main.js) · `vignette()` · `buildCaptions(script)` · `caption(t)` · `captionList()`.
New object = new point lists in shots.js; new reusable parts (a fan blade, a gear, a spring) go in kit.js.

## 6. A beat
```js
const lifts = Wd('lifts', 6), rushes = Wd('rushes', 6);
const up = t > lifts, y = 2900 - (up ? lerp(0, 46, eob(prog(t, lifts, 0.25))) : 0);   // the weight rises on "lifts"
pen(rrect(430, y, 220, 150, 26), 1, { w: 5 });
if (t > rushes) /* steam jets */;
callout(t, Wd('weight', 6), [650, 2950], [720, 2880], 'WEIGHT');
// cues: [lifts, 'boing', 0.35], [lifts + 0.15, 'sizzle', 0.45, 2.2]
```
`draw(t)` is a pure function of time; no state between frames. Draw-on speeds: a figure in 0.6-1.2 s, the hook
figure in ~1.5 s.

**Sound cues** `[t, type, gain, dur]`: `scribble` (a figure draws) · `pop` (a callout / reading) · `whoosh` (the
camera moves to a new figure) · `stamp` · `sizzle` (steam, hiss) · `bubbles` (boiling) · `boing` (a part jumps) ·
`slam` (an X / block) · `slide` / `zip` (bars grow). Music: `bed`.

## 7. QA pitfalls (check these first)
- **An empty sheet at the pull-back.** Figures stop drawing once the camera has left them; for the ending, draw each
  one at a time when it was finished (`fig1(end ? Wd(...) + 2 : t)`, see `example-moon/src/shots.js` `draw`), with any
  moving part back in place (the rocket on its pad).
- **`Wd` prefix traps:** `Wd('no', 11)` matches "Now", `Wd('touch', 13)` matches "touchdown". Pick a word nothing
  earlier in the line starts with, and check the times against `data/words.txt`.
- **Numbers in captions:** write digits in `text` ("110 meters", "28,000"): Kokoro says them, Whisper writes them back
  as one word, so `caps` keeps the same word count (captions map word k to spoken word k).
- **A window keyed to a line start, not a word.** `L(i)` is where the line's audio starts, which can be ~0.5 s before
  its first word; the hook window must end on a word (`Wd('inside', 1)`), or it can close before anyone sees it.
- Labels cut at the frame edge → zoom ≤ 1.1 when content spans x 80-1000; check callout boxes on the right (x > 960).
- A camera key that frames half a readout at the top → frame the next figure so the cut falls on a drawing, not text.
- A figure whose key part sits behind the caption plate (screen y ~1650-1750).
- Check every theme: `patent` has no grid and thin lines, `nightcad`/`neon` glow; any colour must come from `C`.
- Made-up numbers on a chart → bars show a SHAPE unless a source gives values (FIG. 3 says "1/2", which the narration claims).
