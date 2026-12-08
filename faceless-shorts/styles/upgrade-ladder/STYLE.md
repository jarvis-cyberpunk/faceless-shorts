# Upgrade Ladder 3D: "From [the crudest version] to [today's machine]", one object upgrading on screen, 9:16

Real 3D in the browser (three.js), shot like a clean product film: a seamless light grey-blue studio, soft white
light, matte "museum model" materials, and a faceless wooden mannequin who is **you**, the inventor. ONE object sits
in the middle of every shot and **upgrades step by step**: every "But…" shows it failing, every "So, you…" drops ONE
new part into place, every "This is…" gets a stage card. Calm, clear, satisfying; the viewer watches a thing grow.
Example: `example/` = **FROM A LOG TO AN ELECTRIC BIKE** (≈165 s extended short, 47 lines, 47 shots).
Style sheet: `style-sheet.png` (regenerate: `node tools/capture.mjs stylesheet ../style-sheet.png` in `example/`).
Breakdown of the format it learns from: `E:\Youtube\Claude\projects\videos_studio\shorts\faceless-short-plugin\_reference\untilitsmade-analysis.md`
(not shipped with the skill: the numbers in short are 1.7M views for the ladder shorts vs 5-100K for single-idea ones).

Best for: the evolution of an everyday machine (bicycle, car brakes, submarine, phone, toilet, lock, light bulb,
plane, washing machine, camera, refrigerator, clock, bridge). Not for: one mechanism at one moment (→ **Blueprint**),
the body (→ **Deep Dive / Pulse**), a person's story (→ **Comic / Anime**).

## 1. The script engine (this is what made the format work: follow it exactly)
- **Title:** `From a [crude thing] to a [modern thing]` (or `How a [crude thing] becomes a [modern thing]`).
- **Line 1 says the crude version already works:** "If you lay a plank across two logs, sit on it, and push off,
  you have a bicycle." Second person, present tense: **you** are the inventor ("engineers" also works).
- **Then a ladder of 8-12 rungs, every rung the same three beats:**
  1. **But** + one concrete, *visual* failure ("…and the first corner puts you in a hedge.")
  2. **So, you** + exactly ONE fix ("So, you hinge the front wheel and give it a handle.")
  3. (on the big rungs) **This is the [name], from [year].** = the payoff of the jargon, never before the fix.
- Failures are physical and filmable: it flips, sinks, slips, overheats, throws you off, runs out of air, gets spotted.
- One number per rung, made concrete: "rolls almost five metres for every turn of your feet", "the size of your hand
  holds back two cars". Write numbers the way they're said.
- A "that's why…" aside now and then (why a submarine has no windows) explains something the viewer has seen.
- **Ending: a question, then a twist that's surprising or human, and the last image matches the first** so it loops
  (submarine: "what finally brings it back up? …the fridge is empty"; bike: 200 years of fixes and nobody can fully
  explain why it stays up; the last shot pulls back to the plank on two logs).
- Short plain sentences, 6-14 words; ~2.7 words/s; **one line = one cut** (a long sentence splits at "and" / commas).
- YouTube description: repeat the ladder as a list ("Every step, and the problem that forced it: 🪵 Logs: …").
- Facts: every year, name and number in `script.json` `sources`; say "about" / "almost" when a number varies.

## 2. The look (rules)
- **Studio:** seamless grey-blue floor that fades into the backdrop (`studio(E)`: fog, no horizon line), a slightly
  darker lane, soft white key light with a soft shadow that **follows the subject** (`follow(x)`, done by `shoot()`).
  Special worlds are simple props on the same floor: cobbles, a stone, a hedge, a ramp (hill).
- **Materials:** matte and clean (roughness 0.4-0.8), wood with bark and tree rings, painted steel tubes, chrome, black
  rubber. No textures from the internet; everything is primitives + small canvas textures.
- **The mannequin (`Mannequin`)** is the human scale and the "you": faceless wooden artist's mannequin, poses from
  targets (feet on pedals, hands on bars). It falls, flies, walks and jogs, never gets hurt (no gore, ever).
- **The object keeps its place:** shots that upgrade it are framed the same way so the cut feels like an edit of
  one thing. New parts arrive with `assemble()` (they drop in from above, one after another, with a `clack`).
- **Colours mean things:** red `#E5484D` = the problem (tags, alerts, arrows), green `#2FB36B` = the fix,
  blue `#3FA9F5` = a flow or a second force, amber `#FFB547` = measuring (dashed distance lines, rings, year chips),
  dark glass pills for neutral names. Glowing parts (motor coils, battery cells, sensors) use `glow()` + bloom 0.35.
- **Camera always moves**, slow and smooth (`eio` between two orbits). The shot types it uses:
  hero ¾ low orbit (stage cards), side tracking (motion, measuring), **top-down** (a whole system / a path),
  **macro** on the part that changed (aperture 0.0012-0.0025), wide (danger, scale, the hill), a museum dolly past every
  version (the line-up), and a pull-back for the ending. Cut every 1.5-4 s, on the line.
- **Direct the camera: establish, then push in on the word.** The viewer must always be able to see the WHOLE
  machine before seeing a piece of it:
  1. Every new stage, stage card, failure (shake, tumble, crash) and big moment = a **wide that fits the whole object**.
  2. A close-up starts on that wide and **pushes in when the voice names the part** (engine, tips, wheels, flaps),
     then holds. Never open a line on a fragment.
  3. Change the angle every cut: side, ¾ front, ¾ rear, top-down, underneath.
- **Long objects in a tall frame:** at 9:16 the frame is only about ⅓ as wide as the camera is far away. A plain
  side view of a long machine (plane, train, ship) makes it tiny, so hero shots use ¾ front/rear angles, where the
  object's length shortens toward the camera. Don't guess distances: compute them. The jet project's `shots.js`
  (`kite-to-fighter-jet`) has `fitP(object, az, el, widthShare, heightShare)`, which returns the orbit that fits the
  object's visible box between the subtitles and the bottom tags. `mix(wide, close, k)` pushes in, and `go()`
  renders. Copy those helpers into a new topic's `shots.js`. A part close-up needs ~6-8 m of distance for a hand-sized
  part, and 13-17 m when the part should keep the plane around it.
- **Graphics are small and clean** (`hud.js`): stage card top-left (the year chip sits after the title, never over it), readout top-right, meters/graphs left under it,
  callouts with leader lines in the middle, tags/stamps at y 1250-1300, big stat cards at y ~700.
  Nothing above y 150 or below y 1480 (YouTube Shorts UI).
- **Subtitles:** the spoken line in plain sentence case, white on a dark rounded box, upper third (y 452), up to two
  rows; long lines split at a comma (`captions.js`). No karaoke, no highlight word: it reads like a documentary.

## 3. Format
- 1080x1920, 30 fps. **Extended short 60-180 s is the native length** (the format needs 8-12 rungs); a short 45-60 s
  version keeps 4-5 rungs. Lead 0.4 s, outro ~2 s (the ending pull-back).
- Narration: Kokoro `am_michael` x1.0, calm documentary, not hype. Music `"workshop"` (soft pad + muted plucks, ducked).
- Render with `node tools/render_parts.mjs renders/<name>.mp4` (parts of 16 s, a watchdog restarts a stuck part).

## 4. Engine map (`example/src/`)
| file | gives you |
|---|---|
| `core/engine.js` | `makeEngine(canvas)` → `E.render(scene, cam, look)`; `look = { focus, aperture, maxblur, bloom, bloomThreshold, exposure, vignette, grain, warm }`; `camera(fov)` |
| `core/studio.js` | `studio(E)` → `{ scene, follow(x, z) }` · `PAL` · `mat(hex, o)` · `metal(hex, rough)` · `glow(hex, k)` · props: `log(r, len)` · `plank()` · `cobbles(x0, x1)` + `cobbleBump(x)` · `stone()` · `hedge()` · `ramp(x0, deg)` → `{ group, h(x) }` · `dashed(points)` · `ringsTex()` `barkTex()` `canvasTex(w, h, paint)` |
| `core/mannequin.js` | `new Mannequin({ look })` with `look` = `wood` (default) · `orange` · `white` · `navy` · `olive` · `red` · `mint` · `graphite` (or `{ color, joint }`; preview: `lookbook-mann.html`): `.group` (root at the hip joint, faces +x), `.fk({ lean, head, thL, knL, thR, knR, shL, elL, shR, elR })` (degrees), `.ik({ lean, footL:[x,y], footR, handL, handR })` (targets in root space), `.walk(phase, amt)` (walk / jog) |
| `core/bike.js` | **the upgrading object.** `makeBike(stage)` with `STAGES` = `beam drais velo penny safety air free gears ebike` or a spec `{ wheel, tyre, rF, rR, wb, frame, steer, drive, cassette, freewheel, motor, battery, paint }` → `B.update({ dist, crank, steer })` (wheels roll with distance, cranks follow the gearing), `B.ride(M, { lean, feet, hands })`, `B.pedals()`, `B.ratio()`, `B.setInflate(k)`, `B.setGear(g)` (fractional = shifting), `B.setPower(k)`, `B.setCharge(k)`, `B.setSensor(k)`; parts `B.front B.rear B.steer B.crank B.chain B.cogs B.der B.motor B.battery B.handleParts`. `wheel(kind, r)`, `tube(a, b, r, m)`, **`assemble(B, k, { only, keep, h })`** (the drop-in build effect) |
| `core/parts.js` | close-up mechanisms built big: `ratchetHub()` (`.set(outerDeg, innerDeg)`, pawls click over the teeth) |
| `core/hud.js` | `stageCard(title, sub, k, year)` · `callout(text, x, y, tx, ty, k, kind)` (kind `name` · `dark` · `bad` · `good` · `blue`) · `tag(text, x, y, k, kind)` · `alert(x, y, k)` · `meter(label, v, x, y, k, col)` · `readout(label, value, k)` · `stat(big, small, x, y, k)` · `arrow(x0, y0, x1, y1, k, col)` · `ring(x, y, r, k)` · `dash(pts, k, col)` · `graph(title, fA, fB, labA, labB, k)` |
| `core/captions.js` | documentary subtitles (`CAP.y`, `CAP.size`); `caps` on a line overrides the text ("\|" = next subtitle) |
| `src/shots.js` | **the per-video file**: the world, then one `add({ id, at, note, draw(lt, d, t) })` per line, with its `cue()`s |
| `tools/` | `capture.mjs` (`check` · `cues` · `sheet` · `frames` · `video` · `page` · `stylesheet` · `preview`), `render_parts.mjs`, `mix.py` |
| `lab.html` | every bike stage with the rider in a 3x3 grid: `node tools/capture.mjs page "lab.html?angle=three" review/lab.png` (`angle=side·three·rear`, `crank=`) |

**A new topic needs a new object builder** in `core/` shaped like `bike.js`: one function that builds any stage
from a spec, an `update(state)` that animates it from numbers, named parts for callouts and `assemble()`. Build it
first, check every stage in a lab page, then write the shots.

## 5. A shot
```js
{ const st = cut(9), hinge = Wd('hinge', 9), handle = Wd('handle', 9);
  add({ id: 'S09', at: st, note: 'macro at the head: handle drops on, the wheel turns', draw(lt, d, t) {
    reset(); const b = B.drais; show(b.group);
    assemble(b, clamp((t - handle + 0.2) / 0.5), { only: b.handleParts, h: 0.5 });       // the new part drops in
    b.update({ steer: 28 * Math.sin(k0(t - hinge) * 3.2) });                               // and works
    shoot(V3(0.95, 0.62, 0), lerp(1.9, 1.6, eio(lt / d)), lerp(58, 72, eio(lt / d)), 26, { aperture: 0.0012 });
    callout('handle', 760, 900, ...scr(V3(0.97, 0.9, 0.22)), K(t - handle, 0.2, 0.5), 'good');
  } });
  cue(hinge, 'click'); cue(handle, 'clack'); }
```
`shoot(target, r, azimuth, elevation, look)` = orbit camera + render (azimuth 0 = side view from +z, 90 = from the
front). `scr(v3)` = screen point of a 3D point (aim callouts). `reset()` hides everything; every shot shows what it uses,
so a shot is a pure function of time. `ride(b, x, o)` places the bike at distance x with the rider on it.

**Sounds** (`cue(t, type, { gain, dur })`): `whoosh` (cuts, soft) · `clack` (a part lands, wood) · `click` (a small part,
a gear) · `ratchet` (freewheel / chain, `rate`) · `roll` (wheels rolling) · `rattle` (cobbles) · `pump` · `hum`
(motor) · `crash` (a fall) · `thud` · `zip` / `slide` · `pop` (callout) · `chime` (a stage card / a fix works) ·
`alarm` (a problem, short) · `slam` (a big reveal).

## 6. QA pitfalls
- **A part that should be new is already there.** Each stage is its own bike; check the stage BEFORE the fix doesn't
  already show it (lab page), and the fix shot animates only that part (`assemble(b, k, { only })`).
- **The rider can't reach.** If arms are straight and short of the bars, raise `lean` or move `B.bar`; check feet stay on
  the pedals through a full crank turn (`lab.html?crank=0..6.28`).
- **Callouts under the subtitles** (y 380-530) or under the Shorts UI (y > 1480, x > 930 at y 1000-1700).
- **Camera inside a prop** (hedge, ramp, floor): keep elevation ≥ 3° and the camera out of the ramp on hill shots.
- **`Wd` prefix traps**: `Wd('one', 14)` matches the first "one"; pick a word that only occurs once in the line.
- Fog swallows far objects: the line-up and wide shots stay within ~12 m of the camera.
