# Cel Anime 80s: true stories and cozy facts as an 80s TV-anime cel, 9:16

A short in the look of a 1980s TV-anime background cel: soft painted skies (dusk purple → magenta → coral → sun
yellow), blurred clouds, a skyline or snowfield, power poles and wires, and objects drawn as **cels**: thin dark-violet
ink lines, flat colour with **one hard-edged shade** on the side away from the light, a **rim of sunset light** on the
lit edge, big glossy white highlights. Four-point **star glints** land on key words, steam and breath curl, snow and
rain fall, film grain sits over everything. Calm, nostalgic, a little bittersweet: city-pop at sunset. All code:
canvas 2D, our own drawings, one OFL font (Fredoka).

Example to study and copy: `example/` = **THE STATION KEPT OPEN FOR ONE GIRL?** (55 s, 19 lines, 19 shots). A snowy
dusk title; the tiny Hokkaido station, its hut window lighting up; inside, an empty bench and a ticking clock; 2016 in
chrome over phones and hearts; a girl (from behind) waits as a two-car train pulls in, she boards, it leaves; a spinning
globe, VIRAL!; a grey freeze-frame with speed lines; the newspaper and its red NOT QUITE stamp; a closing notice, a
calendar landing on MARCH, a school bell; quiet again; her silhouette at the train window with flowers on graduation
day; the last train at night, the lamp flickering off; dawn; KYU-SHIRATAKI 1947-2016. 40 sound cues.
Best for: heartfelt true stories (a long wait, a kindness, a goodbye, a place that closed), cozy "why does…" facts
(rain, sunsets, trains, cities at night), nostalgia, Japan. Not for gore or true crime (Night File), not for fast comedy
(Tall Tale), not for step-by-step science diagrams (Whiteboard, Blueprint).

## 1. The look (do not break these)
- **Cels, not vectors.** Every object goes through `cel(path, base, shade, o)`: hard shade crescent + rim light + ink
  line. Never a flat shape with no shade; never soft gradients on objects (gradients are for skies, glows and windows).
- **The light has a side.** `setLight(side, rimColour)`: the sun is on the LEFT by default (shade falls right). Dawn
  scenes flip it. Keep one light per shot.
- **Painted sky + grain every shot.** `sky(theme)` and `land(theme)` are cached paintings (themes `dusk` (default),
  `night`, `dawn`); `finish(t)` adds grain and vignette in main.js. Indoor shots get a warm wall + a window to the sky.
- **Glints, steam, snow.** A star glint (`glintAt`) lands on the key word of most lines; things that are warm steam;
  weather never stops (snow 0.3-1.0).
- **People: seen from any side, never mid-action close-ups.** Three kinds (see 5): `girlBack` / `girlWindow` (from
  behind or in silhouette, always safe), `personFront` (80s model-sheet front view: busts for emotion beats, full body
  small in a scene) and `personTurn` (the same people turned to any angle: 3/4, profile, back, and the camera can
  circle them). People stand, wave, breathe, cry, react, **talk** (lip-synced), point, reach, walk and run (toward the
  camera or across the frame in profile) and carry a cane; they don't fight. Big action is still told with objects (the train, the door, the
  stamp, the lamp going out); a person's action is one clear pose (a point, a reach, a sprint), not choreography.
- **80s punctuation.** Chrome titles (`chrome`) for years, names and the hook; a grey freeze-frame with radial
  `speedLines` and a white flash for the twist; soft `bloom` for memory moments.

## 2. Format
- **1080x1920, 30 fps, 30-60 s** (60-180 s works too: more places and times of day).
- **Story shape:** the place, quiet (title over it) → the hook / the legend → the twist (freeze-frame) → the truth, step
  by step (props: newspaper, notice, calendar) → the quiet emotional beat (a person, small) → time passes (dusk → night
  → dawn) → a still last image with the name and dates.
- **Shots:** one per line (a long beat like "the train arrives, she boards, it leaves" may span 2 lines), each
  `shot(id, at, end, camKeys, draw, { note, xf })`. `xf: 0.5` cross-fades in from the shot before (for time passing).
- **Narration:** a calm storyteller, past tense for stories. Kokoro `am_michael` x0.98 (or `af_heart`, `bf_emma`).
- **Or dialogue (a skit):** the people speak in their own voices, no narrator. Each line gets `"who"`, the script gets
  `"voices": { "mom": "af_heart", "kenta": "am_puck", "grandpa": "bm_george", "yuki": "af_bella" }` (voice.py levels the
  speakers). Run `tools/mouth.py` after voice.py for the lip sync. Short lines (≤ 10 words), 3-4 people, a running gag
  paid off in the last line; `gap` on a line leaves room for the action that follows it. Close-ups are the camera
  pushing in (zoom 5-9) on people standing at scene scale, so everyone stays in one world.
- **Music:** `"music": "citypop"` (slow Fmaj7-Em7-Dm7-Cmaj7, warm pad + electric piano + soft bass). `bed` / `tension`
  also work.

## 3. Captions
Fredoka Bold 78 px, UPPER CASE, white with a dark-violet outline and a pink drop shadow, at screen y 1590; key words
(`*word` in `caps`) in yellow with a small glint on the spoken word. Chunks of ≤ ~15 characters. Keep the subject above
world y ~1400 at zoom 1 so it never sits under the caption.

## 4. Engine map (`example/`)
| file | gives you |
|---|---|
| `script.json` | title, voice, speed, lead, outro, gap, music, sources, lines (+ caps) |
| `src/shots.js` | **the per-video file**: the shots, their cameras, sound cues |
| `src/core/kit.js` | cel shading, glints, skies/lands, snow, the station set, the train, the girl (back/window), props, effects, captions, grain |
| `src/core/people.js` | front-view people: `personFront`, `headFront`, `LOOKS`, `dialogue` |
| `src/core/turn.js` | the same people from any direction: `personTurn` (yaw, headYaw, walk, run) |
| `src/core/timing.js` | `L(i)`, `Le(i)`, `Wd(word, line)`, `T.dur` |
| `src/main.js` | boot, frame order: shot (camera) → cross-fade → grain → caption → fades; `?sheet=1` the style sheet; `?front=1` / `?front=2` the people test sheets, `?front=3` Yuki's turnaround (8 angles), `=4` her head at 6 angles, `=5` a motion test (camera arc, head turn, profile walk, spin), `=6` / `=7` the whole cast turned (`src/fronttest.js`) |
| `tools/capture.mjs` · `tools/mix.py` | check / cues / sheet / frames / video · the soundtrack (adds wind train chime bell sting click + the citypop bed) |
| `tools/mouth.py` | dialogue only: `data/narration.wav` + `data/lines.json` → `data/mouth.json` (mouth open 0..1 per frame, 30 fps). main.js loads it into `script.mouth` when present |
| `setup()` → `over` | optional: a function main.js draws in screen space after the caption (the speaker's name tag) |

## 5. The kit
- **Shading:** `cel(path, base, shade, { k, r, rim, lw, line, inner })` (path is a function that builds the path, no
  beginPath needed), `flat(path, fill, lw)`, `shine(points, a)`, `setLight(side, rim)`. Paths: `P(points)` (points of 2 =
  line, 4 = quadratic, 6 = bezier), `cap(ax, ay, bx, by, wa, wb, cont)` (tapered limb), `rr`, `ell`.
- **Sparkle:** `glint(x, y, r, a)`, `glintAt(t, t0, x, y, r, d)` (pops in on its word).
- **Worlds:** `theme(k)` + `sky(k, drift)` + `land(k, horizonY)`; `snow(t, amount, wind, seed)`; `pine(x, y, h)`;
  `poles(y, xs, h)`; `bloom(a, colour)`; `speedLines(x, y, a, colour)`; `chrome(text, x, y, size, k, a)`.
- **The station set:** `rails(y)`, `platform(x0, x1, y)`, `hut(x, y, lit)`, `nameboard(x, y, snowK)`, `lamp(x, y, on)`.
- **The train:** `train(x, y, { cars: 2, s, lit, door, headlight, inside: { win, draw } })`: x = the FRONT of the lead
  car, cars trail to the left, the last car shows red tail lights. A train is always at least 2 cars (one car reads as
  a lone engine).
- **The girl (back / silhouette):** `girlBack(x, y, s, t, { breath, walk })` (~520 tall at s 1, feet at y);
  `girlWindow(x, y, s, t)` (profile silhouette with flowers, used inside a train window).
- **Props:** `phone(x, y, s, likes, heartK, rot)`, `heartShape`, `globe(x, y, r, spin)`, `newspaper(x, y, s, rot)`,
  `stamp(x, y, text, k)`, `notice(x, y, k)`, `calendar(x, y, k, s)`, `school(x, y, bell)`. New topics need new props:
  write them with `cel` the same way (outline, base, shade, a highlight streak, real detail lines).
- **Front-view people (`people.js`):** `personFront(x, y, s, t, LOOKS.girl, { mood, look, blink, wave, breath, wind, tilt, talk, run, armL, armR, cane })`,
  feet at (x, y), ~1440 tall at s 1. In a scene use s 0.4-0.55 (stand them ON the platform/ground line). For an emotion
  beat, frame a bust: `s` 1.4-2.0 with the feet far below the frame (head centre = y - 1184·s), on a coloured card or
  the scene behind. Moods: `calm smile laugh sad cry shock determined`. `LOOKS`: `girl` (long hair, duffle coat, red
  scarf), `boy` (spiky hair), `mother` (bob), `oldman` (bald, glasses, moustache). A new person = a new LOOKS entry
  (hair style `girlLong | boySpiky | bob | old`, colours, coat, scarf). Check a new look with `?front=2`.
- **Acting (`personFront` options):** `talk` 0..1 opens the jaw (pass `D.talk(t, who)`; it works with every mood, and
  `shock` gapes wider); `run: true` pumps the arms, lifts the knees and bobs the body (a sprint toward the camera:
  grow `s` and move y down the road); `armL` / `armR` = `[[elbowX, elbowY], [handX, handY]]` in body units (shoulders at
  (±124, -1004), feet at 0, up is negative), e.g. a point `armL: [[-240, -1010], [-410, -1090]]`, a finger up
  `armR: [[230, -1080], [200, -1330]]`, a reach out sideways `armL: [[-330, -1000], [-580, -1010]]`; lerp from the
  resting arm `[[±150, -800], [±146, -630]]` to the pose over ~0.3 s; `cane: 'L' | 'R'` puts a walking stick in that hand (hanging arm: stick to the ground;
  raised arm: along the arm, for jamming a door). Breath (`breath: true`) puffs from the mouth in cold scenes.
- **Dialogue (`dialogue(script, tags)` in people.js):** `const D = dialogue(script, { mom: ['MOM', '#ff7aa8'], ... })`
  gives `D.talk(t, who)` (mouth open now, 0 when someone else speaks), `D.who(t)` (the speaker or null), `D.tag(t)` (a
  small coloured name tag over the caption). Return `over: D.tag` from `setup()`. **Listeners react**: whoever isn't
  speaking looks at the speaker (`look` -1..1) and gets a mood that answers the line (shock, smile, sad), and everyone
  blinks and breathes. A wrapper keeps each shot short:
  `const person = (who, t, o) => personFront(o.x ?? C[who].x, FY, C[who].s, t, C[who].L, { blink: true, breath: true, talk: D.talk(t, who), ...o });`
- **Any direction (`turn.js`):** `personTurn(x, y, s, t, LOOKS.girl, { yaw, headYaw, walk, run, ...personFront's options })`,
  same size and feet as `personFront`. `yaw` in degrees: 0 faces the camera, 45 = 3/4 turned to picture-right, 90 =
  profile facing right, 135 = 3/4 back, 180 = back, negatives face left. Any value works and in-betweens are smooth, so
  animate it: a person turning round, a spin, a head turning. It is not a set of drawings: the v1 face, hair, coat and
  limbs are wrapped on simple 3D sections and projected, so every look (`girl boy mother oldman`) turns with its own
  hair (long, spiky, bob, bald with white tufts, glasses). `headYaw` turns the head alone (keep it within 70° of `yaw`):
  a listener's head to the speaker, a body in profile looking at the camera. `walk` / `run` swing the legs and arms
  forward and back in depth, so they read in profile; move the person along x while they do. Arm poses take an
  optional depth: `armR: [[x, y, z], [x, y, z]]` (+z = toward where they face). Use `personFront` for front busts and
  the approved close-ups; use `personTurn` whenever a person is not square to the camera.
- **The camera circling someone (an arc shot).** The person stays put and their apparent yaw = their yaw − the camera
  angle; the world slides past in layers, far ones less: `cam` -70..70 over 3-5 s, then the sky shifts by `-cam × 1.2`,
  the land by `-cam × 1.8` (both drawn scaled 1.25-1.3 about the centre and clamped to ±120 / ±150 px so the painting's
  edges never show), poles, rails, platform and props by `-cam × 8..12`. Past ~70° cut instead (the sets are drawn from
  the front). A tracking shot (a profile walk) is the same with a scroll term instead of `cam`. `?front=5` does both.

## 6. A beat
```js
// the newspaper drops in, then a red NOT QUITE stamp slams onto it on "true"
const tru = Wd('true', 8);
shot('paper', L(8), L(9), [[L(8), [540, 900, 1]], [L(9), [540, 900, 1.08]]], (t) => {
  /* desk background */ const k = eob(prog(t, L(8) - .05, .45));
  newspaper(540, lerp(-500, 880, k), 1.15, lerp(-.4, -.06, k));
  stamp(560, 980, 'NOT QUITE', prog(t, tru - .08, .22));
});
cue(L(8) - .05, 'whoosh', { gain: .6 }); cue(tru + .05, 'stamp');
```
```js
// dialogue: Grandpa says "Leave it to me!", then jams his cane in the closing door; Kenta stares
shot('cane', L(7), L(8), [[L(7), [700, headY('grandpa') + 30, 8]], [Le(7), [620, 1300, 3]]], (t) => {
  const jab = eob(prog(t, Le(7), .3));
  station(t, { cast: () => {
    person('kenta', t, { mood: 'shock', look: .8 });
    person('grandpa', t, { mood: 'determined', cane: 'L',
      armL: [[lerp(-150, -330, jab), lerp(-800, -1000, jab)], [lerp(-146, -580, jab), lerp(-630, -1010, jab)]] }); } });
});
cue(Le(7) + .12, 'thud');
```
```js
// the camera arcs round Yuki on the platform (her yaw stays 0; the world slides); then she turns her head to us and waves
shot('arc', L(3), L(4), [[L(3), [540, 1150, 1.3]], [L(4), [540, 1100, 1.5]]], (t) => {
  const cam = lerp(-60, 60, eio(prog(t, L(3), Le(3) - L(3)))), sh = (k) => -cam * k;
  X.save(); X.translate(540, 960); X.scale(1.25, 1.25); X.translate(-540 + clamp(sh(1.2), -120, 120), -960); sky('dusk'); X.restore();
  X.save(); X.translate(540, 1120); X.scale(1.3, 1.3); X.translate(-540 + clamp(sh(1.8), -150, 150), -1120); land('dusk', 1120); X.restore();
  X.save(); X.translate(sh(10), 0); poles(1300, [-300, 140, 620, 1100, 1580], 480); rails(1430); platform(-2000, 3000, 1470, 90); lamp(200, 1448); X.restore();
  const turn = eio(prog(t, Le(3) - .6, .5));
  personTurn(540, 1452, .52, t, LOOKS.girl, { yaw: -cam, headYaw: lerp(-cam, -cam * .2, turn), wave: turn > .8 ? 1 : 0, mood: 'smile', blink: true, breath: true });
});
```
- Camera keys `[t, [cx, cy, zoom]]`, zoom 1.0-3.5 (push in slowly; establish the whole place first, then go close).
- Cue types (`tools/mix.py`): wind train chime bell sting click whoosh slide pop plop sparkle thud slam tock stamp
  (+ gain, dur). One long `wind` cue under the whole video for outdoor winter stories.

## 7. QA pitfalls (check these first)
- **Paths that pile up.** Always build shapes inside `cel`/`flat` (they begin a fresh path); a bare `X.rect` followed
  by `fill` adds to the last path and floods a whole panel with one colour.
- **People floating.** Feet must sit on the platform/ground line (platform top ≈ its edge y - 20), not in front of it.
- **Seams on limbs.** Two-segment limbs go through `limb()` in people.js / `limb2` style (outline pass then one fill);
  a plain `cel` on two capsules shows a ring at the elbow.
- **Title moving with the camera.** Screen-fixed text goes inside `X.save(); X.setTransform(1, 0, 0, 1, 0, 0); … X.restore()`.
- **A train that reads as one engine.** Use 2+ cars and keep the whole train in frame at least once (arrival or the far shot).
- **Lips out of sync.** Re-run `tools/mouth.py` every time voice.py runs (new audio = new timings). Check two frames
  0.1 s apart inside a line: the speaker's mouth must change; a listener's must be shut. No `data/mouth.json` = shut mouths.
- **The wrong person talking.** Every dialogue line needs `"who"` matching a key in `voices`, in the tags and in the cast.
- **Running in place.** `run` only animates the limbs; move the person (x/y/s) along the road or the sprint reads as jogging on the spot.
- **Turned people look wrong.** Check a new look or pose on `?front=6` / `=7` (0, 45, 90, 160/180°). A yaw sign mix-up
  makes someone face away from who they talk to: + faces picture-right. `headYaw` more than ~70° off `yaw` twists the neck.
- **Background edges in an arc shot.** Painted sky/land are one screen wide: scale them up and clamp the slide (see 5).
- **Too-small faces.** A person in a window or far away needs the camera pushed in (zoom 2.5-3.5) or they read as a blob.
- **Facts.** True stories are checked against sources; when the popular version is wrong, tell the true version (the
  example does exactly that) and list sources in script.json.
