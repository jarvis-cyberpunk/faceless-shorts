# Anime: a true story told as a TV-anime short, 9:16

A heartfelt true story drawn the way a TV anime looks: **cel-shaded** people and animals (a flat colour, a hard-edged
shadow tone with a deeper core band at its edge, a rim of back-light in back-lit scenes, a weighted line in a darker shade of the fill), **painted skies** with big cumulus clouds,
and light and weather doing the emotional work: golden hour, dusk, rain, snow, cherry petals, lamp-lit nights, god rays,
lens flare, bloom. Anime screen devices mark the beats: a **title card** on a colour slash, **place cards** ("Tokyo / 1924"),
an **eye shot** in cinema bars, **concentration lines**, a **newspaper spin**, emotion marks (`!` `?` joy lines, a heart),
a **season montage** with a rolling year. All code: canvas 2D, our own drawings, OFL font (Fredoka).

| theme | look |
|---|---|
| `tv` **(default)** | crisp and saturated, soft bloom, light vignette |
| `film` | a warm memory: lifted, slightly faded colour, haze bloom, grain, a drifting light leak (for older or sadder stories) |

`script.json` `"theme": "tv" | "film"`. Style sheet: `style-sheet.png`.
Example to study and copy: `example/` = **THE DOG WHO WAITED** (Hachiko, 46 s, 15 scenes).
Best for: true stories with feeling: loyalty, friendship, a long wait, a dream chased for years, a kindness, an animal
story, "the boy who...", journeys, a place and how it changed; seasons and time passing. Not for body science
(Deep Dive / Pulse), myth-vs-fact (Breakdown) or a fast joke (Tall Tale).
Original look only: generic TV-anime conventions, never a named studio's or show's characters, designs or shots.

## 1. The look (do not break these)
- **Everything is a cel.** Fill shapes with `cel(path, colour, { d })` or group them with `fig([...parts])` (one outline
  around the union, then each part cel-filled). Never use a gradient on a character or prop; gradients are for skies,
  glows and the ground plane only.
- **One light per scene.** Call `light('<preset>')` first in every `draw`: `day` `golden` `dusk` `overcast` `rain` `night`
  `lamp` `snow` `study`. It sets where shadows fall and tints lit / shadow tones (shadows are blue-violet, never grey or
  black). Match the sky: `sky('golden')` with `light('golden')`.
- **Lines are coloured and weighted** (a darker shade of the fill, `lineOf(c)`, heavier on the shadow side), never pure black.
- **Skin shadows are warm** (`skinShadow(c)`, rosy), fur and cloth shadows cool. Faces get a soft hat-brim / chin shadow.
- **Backgrounds are painted, characters are clean.** After the background and before the characters: `haze()` toward
  the horizon, `grass()` on lawns, `bgTexture()` (soft blotches + brush strokes). In close-ups put the background in
  `blurLayer(5-8, () => ...)` (depth of field). Never texture or blur a character.
- **The finish is automatic** (main.js): bloom, a diffusion glow, and the scene light's colour gradient (para) over the
  frame, then vignette (+ grain and a light leak in `film`).
- **Faces:** big glossy eyes with two highlights for the animal hero; smaller eyes, round glasses and a hat for the
  adult. Emotion reads from the eyes (`mood`, `blink`, `look`, `tilt`) and from marks (`emote`).
- **Light and weather carry the mood:** happy = day / golden + petals + flare; worry = overcast; grief = rain, dimming
  light, a quiet empty room; time passing = the season montage; hope / ending = sunset with rays.
- **Characters are never still.** Pass `t` to every `akita` / `person` call: they breathe, blink and (the dog) twitch an ear
  on their own. Big actions get anticipation and follow-through: a crouch before a jump (`squash` +), a stretch in the air
  (`squash` -), a squash when landing or sitting down; ears and tail bounce a beat behind the trot; the coat hem trails the walk.
  Stage the emotional beat on a turn of the head to camera (`turn`) or a kneel (`kneel` + `arms: 'pet'`).
- **No gore, no death shown.** A death is an empty desk, a hat and glasses, rain on the window.
- **One hero, one look all film** (here: the cream Akita; the professor: brown coat, bowler hat, round glasses).
  Ageing is shown with `age` (grey muzzle, one drooping ear, heavier lids), not a new design.

## 2. Format
- **1080x1920, 30 fps, 35-50 s.** Lead 0.6 s, outro ~2 s (room for the closing card).
- **One line ≈ one scene** (1.5-5 s). Pick the transition by meaning: `dissolve` (time passes softly), `wipe` (on to the
  next place, energetic), `white` (a leap: a flash forward, a reveal), `fade` (a dark turn), `cut` (a reaction, a close-up).
- **Act on the words:** `Wd(word, line)` times everything: the cloth falls ON "statue", the "?" pops ON "know", the season
  changes as its caption appears (about 0.3 s before the word). Something always moves: petals, walk cycles, a slow push-in.
- **Narration:** a warm storyteller, past tense, flowing sentences. Kokoro `af_heart` x0.95 (or `bm_fable`). Music `"piano"`.

## 3. Captions (fansub subtitles)
`script.json` line: `{ "text": "...", "caps": "In *1924, | a *professor | in *Tokyo" }`
- Sentence case, 1-4 words per chunk, `|` = next chunk, ONE `*` key word per chunk (warm yellow). Fredoka SemiBold 96,
  white, a thick navy edge and a soft drop shadow, centred at y 1440; a quick rise-and-fade in.
- Keep characters' faces and props out of y 1330-1560; place cards live top-left (y 150-350), year rolls at y ~330.

## 4. Engine map (`example/`)
| file | gives you |
|---|---|
| `script.json` | title, **theme**, voice, speed, lead, outro, gap, music, sources, lines (+ caps) |
| `src/shots.js` | **the per-video file**: the scenes and sound cues |
| `src/core/anime.js` | maths, colour, lights, the cel engine and the whole kit (below) |
| `src/core/captions.js` | the fansub captions |
| `src/core/timing.js` | `L(i)`, `Le(i)`, `Wd(word, line)`, `T.dur` |
| `src/main.js` | boot, scene buffers, transitions, the finish (bloom, grade, vignette, grain, light leak) |
| `tools/capture.mjs` · `tools/mix.py` | check / cues / sheet / frames / video · the soundtrack (+ the `piano` score and anime cues) |

## 5. The kit (`src/core/anime.js`)
- **Cels:** `light(name)` · `cel(path, col, { d, rim, core, sh, line, lw, flat })` (rim width defaults to the light's `rimW`; `sh` = a shadow colour, e.g. `skinShadow(c)`) · `fig(parts, lw)` (parts `{ p, c, d, line, skipOutline }`) ·
  paths `ellP` `circP` `rectP` `polyP` `blobP` (smooth closed curve) `limbP(ax, ay, bx, by, ra, rb)` (tapered limb) `tuftP(cx, cy, rx, ry, a0, a1, n, depth)` (an ellipse breaking into fur tufts) ·
  `fillP` `strokePts` `shadowBlob` · `local(x, y, s, flip, fn)` (draw mirrored with the light kept right) · colour `mix` `mul` `rgba` `shade` `lit` `dark` `lineOf`.
- **Characters:** `akita(x, y, s, { pose: stand | trot | sit | lie | puppy, phase, flip, wag, tilt, look, turn (0-0.8: head three-quarter to camera), squash (-0.1..0.1), mood: calm | happy | sad (ears fold back), blink (auto from t), age, snow, col, eyeHi, t })`
  → `{ head, nose }` · `person(x, y, s, { t, walk (phase), kneel (0..1), arms: down | hold | wave (animated) | reach | swing | pet, nod, tilt, look: smile | happy, flip, blink (auto from t), coat, pants, hat, glasses, mustache: true, between(chest) })`
  → `{ hand, chest, head }` (`between` draws something held in the arms) · `walker` / `crowd(t, y, s, { n, speed, dir, col, kinds, blur })`
  silhouettes (0 coat + hat, 1 kimono, 2 student cap, 3 modern) · `hand(x, y, s, rot, { sleeve })`.
  New stories need new characters: build them from `fig` parts the same way (a far-side group first, darker, then the near group).
- **Painting:** `bgTexture(a)` · `haze(y, h, a)` · `grass(y0, y1, col, seed, n, t)` · `blurLayer(px, fn)` (depth of field; don't nest).
- **Skies and light:** `sky(name, { y0, y1, t })` · `cloud(x, y, w, seed, sky, { rim, a })` · `sun` · `glow` · `rays(x, y, t, { dir, spread, a })` · `flare(x, y, k)`.
- **Weather / particles:** `petals(t, n, seed, { area, wind, fall, size })` · `rainFX(t, k)` · `snowFX(t, k)` · `motes` · `twinkle`.
- **Sets / props:** `houses(x0, ground, t, { n, scale, glowK })` (old Tokyo row) · `pole` + `wires` · `station(cx, ground, s, { glowK, clock, sign })` ·
  `gate` · `trainCar` · `lampPost` · `cherryTree` · `fence` · `statue(x, ground, s, t, { cover, glint })` · `bowl` · `newspaper(cx, cy, s, p, { head, sub })` ·
  `study(t, { rainK, dim })` · `cityNight(t, { ground, pan })`.
- **Screen devices:** `titleCard(lines, y, p, { col, sub })` · `placeCard(place, date, p)` · `yearRoll(from, to, k, x, y)` · `txt` ·
  `emote('!' | '?' | 'joy' | 'sweat' | 'heart' | 'note' | 'sparkle' | 'dots', x, y, p, t, s)` · `letterbox(k)` (eye shot) ·
  `focusLines(cx, cy, t)` · `speedStreaks(t, y0, y1)`.
- **Motion helpers:** `enter` `seg` `eo` `eio` `eob` `shake` `wave` `rnd` · in shots.js `cam(cx, cy, z)` for push-ins and pans.

## 6. A scene
```js
const tKnow = Wd('know', 5);
scene({ id: 'S8', at: L(5) - 0.15, in: 'dissolve', note: 'close-up: Hachi tilts his head, "?"',
  draw(lt, t) {
    light('dusk');                                                   // first: the light
    sky('dusk');                                                     // background
    const tilt = lerp(0, 0.32, eob(seg(t, tKnow - 0.2, tKnow + 0.2)));
    akita(120, 2050, 3.6, { pose: 'sit', t, tilt });                 // the character, acting on the word
    emote('?', 820, 520, (t - tKnow) / 0.4, t, 1.4);                 // the mark pops ON the word
  } });
cue(tKnow, 'pop', { gain: 0.5 });
```
- Cue types (`tools/mix.py`): the shared whoosh slide pop plop gulp boing bubbles sizzle sparkle thud slam tock zip alarm
  stamp scribble, plus **chime** (a realisation, a name, a reveal), **swell** (a rise into a flash / reveal), **rain**, **wind**,
  **train** (+ `dur`). Wipes get `whoosh`, reveals `swell` then `sparkle`, emotion marks `pop`, year ticks `tock`.

## 7. QA pitfalls (check these first)
- A scene without `light()` inherits the last scene's light: a day scene shaded like night. Call it first, every time.
- A big close-up (s > 3) of a character: find the eye with the pose's head point (sit: head at (98, -292) x s from the
  feet) or the frame shows a blob of fur. Check the frame.
- A walk or a kneel must finish before the scene's transition starts: count from the word to the next scene's `at`
  (a fade / dissolve eats the last 0.3 s); bring the character on earlier if it does not fit.
- A held thing over a face: `between` draws at the chest; push it down (y + 100-130) and scale it so the head stays clear.
- A crowd or a prop crossing the caption band (y 1330-1560) at a key word: raise the ground or the prop.
- The `white` / `wipe` transitions draw both scenes at once for 0.2-0.25 s each side: a scene's `lt` can be slightly
  negative at its start, so never divide by `lt` or assume it is positive.
- A rim of light on everything makes cut-out "stickers": keep rims to back-lit lights (golden, dusk, night); day / overcast have none.
- `bgTexture` above ~0.6 turns lawns and walls blotchy: keep 0.4-0.6.
- Rendering is heavier than the flat styles (two buffers + the finish): ~0.1-0.15 s a frame; a 45 s film takes ~2-4 min.
