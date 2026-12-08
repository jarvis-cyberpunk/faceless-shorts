# Pulse 3D: "what happens if…" body explainers told against a clock, 9:16

Real 3D in the browser (three.js). A real person in a cool, daylit world is **scanned**: a glowing bar sweeps up the
body and everything below it turns into an **amber hologram** with solid organs inside. A **time ribbon** at the top
("HOUR 8" → "DAY 2" → "DAY 3") runs the story, and **body meters** show the numbers changing live. Curious, tense, clean.
Example: `example/` = **WHAT HAPPENS IF YOU STOP DRINKING WATER?** (36 s, 16 shots). Style sheet: `style-sheet.png`
(regenerate: `node tools/capture.mjs stylesheet ../style-sheet.png` in `example/`).

## 1. The look (rules)
- **Three worlds:** (A) the real world: cool overcast daylight (apartment, sage walls) or a hard-sun exterior for
  heat/danger, (B) the scan: the same person in the dark teal scan bay, the bar sweeping up to the neck, (C) inside: macro
  worlds (blood vessel, hologram cells). Open on the object of the story, scan in, go inside, come back out to the opening
  image so the video loops.
- **Palette:** studio teal `#0E1C22`, hologram amber `#FFB547` (the body), alert coral `#FF5A4E` (danger only), water blue
  `#6CC7F0`, data slate `#9FB7BC`. Real world is cool (`warm: -0.03`); only heat scenes are warm.
- **The time ribbon is always on** (top, y 150) for anything that unfolds over time. Set it once with `setTimeline()`; each
  change flips the label and plays a `tock`. Hide it on a shot with `hud: false`. For a non-time topic, use stages
  (`STAGE 1`, `LEVEL 3`) or a distance/depth (`10 M`, `1 KM`).
- **Numbers live in meters** (`meter()`), never in a caption. Organ names go in `tag()` with an amber leader line.
- **Scan shots get corner `brackets()`** (amber, or coral when something is going wrong).
- **The camera always moves:** push-ins, orbits, crane-downs; lerp between two points over the shot. Cut every 1.2-3.5 s.
- **No gore.** Damage is a coral glow, a pulse, an `alert()`. Bodily fluids are a colour chart (`shadeStrip`), never shown.
- Captions: sentence case, 1-3 words, white with a slim dark edge + soft shadow, **one key word in teal on an amber box**
  (`src/core/captions.js`, y 1500). Keep HUD out of y 1380-1620.

## 2. Format
- 1080x1920, 30 fps. Short 30-60 s, or extended short 60-180 s (several sets, outfit changes, a longer timeline). Render with `tools/render_parts.mjs` (parts, watchdog, join). Narration `am_fenrir` x1.0 (deeper, calm), conversational. Music `"tension"`.
- One line = one shot (`cut(i)`); a long line can hold a second shot from a word (`Wd('every', 2)`).
- Sounds: `whoosh` on cuts, `zip` on the scan sweep, `tock` on ribbon changes, `pop` on tags, `heartbeat`, `thud` (pounding),
  `alarm` (coral alerts), `bubbles` (water), `slide`, `slam` (big stat).

## 3. Engine map (`example/src/`)
| file | gives you |
|---|---|
| `core/engine.js` | `makeEngine(canvas)` → `E.render(scene, cam, look)`; `look = { focus, aperture, maxblur, bloom, bloomThreshold, exposure, vignette, grain, warm }`; `lightRig(scene, {...})`; `camera(fov)` |
| `core/sdf.js` | sculpting (`sphere, ellipsoid, capsule, rbox, smin/smax/ssub, noise3`, `mesh(sdf, bounds, step)`): use it for every new organ or prop |
| `core/human.js` | `new Human(look)`: `.pose({ spine, head, shL, elL, shR, elR, hipL, knL, hipR, knR, lid, look })` (degrees), `.walk(phase)`, `.setAllMaterial(m)` |
| `core/scan.js` | **`new ScanPerson(look)`**: `.group`, `.pose(q)`, `.setCut(y)` (scan bar height: -1 real only, 1.52 = up to the neck, 2.3 = full hologram), `.time = t` (scan lines move), `.show(what)` (which organs are inside, see Body Lab), `.O = { heart, kidneys[2], brain, lungs, liver, … torso, headG }`, `.glow(organ, colour, k)`. `holoMaterial()`, `wpos(obj or [objs])` (an organ's world centre), `dropletStream(n)` (`.update(t, targets[], k)`), `PAL`, `setTheme('amber' \| 'clinic')` |
| `core/anatomy.js` | the body: `ORGANS` (label, system, colour), `SYSTEMS`, `buildOrgans(plane)`, `buildLimbs(actor, plane)`, `solidOrgan(name, size)` (one organ, solid, for the organ lab), `tube(points, r, mat)`, `organMat(col, plane)` |
| `core/sets.js` | `apartment(E)` (`.glass.setLevel(0..1)`), `scanBay(E)` (`.update(t)`), `bloodFlow(E)` (`.update(t, camZ, water, crowd, speed)`), `cellField(E)` (`.update(t, shrink)`), `heatRoad(E)`, `waterGlass()`, `organLab(E, { size, spin, height })` (one solid organ on a glowing pedestal: `.put(name)`, `.update(t)`, `.organ`, `.center`) |
| `core/places.js` | realistic sets for the cast: `street(E)`, `office(E)` (`.desks[i].screen`), `bedroom(E, { night })` (`.phone.setOn(bool)`, `.lamps`). Each returns `{ scene, lights, spots, update(t) }`; `spots` are ready stage marks `{ at, ry, do, opts }` |
| `core/venues.js` | `gym(E)`, `hospital(E)` (`.monitor.setRate(bpm)`, `.setFlat(bool)`; `update(t)` scrolls the ECG), `park(E)` (`.path` curve, `spots.runFrom/runTo`), `classroom(E)` (`.board.write(['TODAY:', 'Sleep'])`, seats `r1c1`…`r3c3`), `bench()` |
| `core/wardrobe.js` | `WARDROBE.f / .m` (tops, bottoms, skirts, dresses, suits, shoes by kind, hair, hats, glasses: asset + label + tags), `PALETTES`, `OUTFITS.f / .m`. Pictured in `../wardrobe-women.jpg` / `../wardrobe-men.jpg` |
| `core/actions.js` + `core/stage.js` | the cast acts script.json beats: `ACTIONS` (every move, one line each), `FACES`, `PAIRS` (two-person moves), `HITS` (slapstick impacts); `buildStage(script, cast, sets)` → `ST.show(set, t)`, `ST.where(set, who, t)`, `ST.hits`, `ST.sounds` (impacts + vocals, ready to cue), `ST.shake(cam, set, t)` |
| `core/hud.js` | `setTimeline([{ t, label, p }])` (drawn by main.js), `meter(name, value, frac, x, y, k, col)`, `tag(text, x, y, tx, ty, k)`, `alert(text, x, y, k, t)`, `brackets(k, col)`, `shadeStrip(x, y, k, pos)`, `bigStat(text, sub, x, y, k)`, `readout(text, x, y, k, col)`, `pulseEdge(k)` |
| `core/rooms.js` | everyday rooms dressed with real props: `kitchen(E, { night })`, `cafe(E, { night })`, `living(E, { night })` (`.tv.setOn`), `shop(E)`. Spots: kitchen `sink, stove, counter, fridge, tableL, tableR, tableBack, stand`; cafe `barista, customer, t1a, t1b, t2a, t2b, door`; living `sofa, sofa2, armchair, stand, tv`; shop `cashier, customer, aisle, fridge, stand`. Name a stage set after the room and its props load by themselves. Sheet: `../rooms.jpg` (`node tools/capture.mjs page roomview.html review/rooms.jpg`, `QS='?night=1'`) |
| `core/cams.js` | **`makeCams(ST, sets)`** → `CAM.frame(cam, set, { t, lt, d }, { kind, who, with, side, az, el, dist, move, amount, fov, aim })`: kinds `face, close, medium, full, wide, profile, two, ots, top`; finds a clear angle (walls, furniture, other people, the person's own hands), works lying down; returns `{ dist }` for the render's `focus`. Sheet: `node tools/capture.mjs page camtest.html review/cams.jpg` |
| `core/props.js` | 170 real objects (Poly Haven CC0 + small code-built ones: mug, phone, glass, plate, donut, burger, pizza, book, money, bottle). `preloadProps(names)`, `prop(name, { h, w })`, `place(scene, name, [x, y, z], ry)`, `handProp(name)`, `propsIn(text)`. Catalogue: `../props-1.png` … `../props-5.png` |
| `src/shots.js` | the per-video file; `screen(vec3)` = 2D point of a 3D spot (aim tags at organs) |
| `src/sheet.js` | the style sheet |

### Body Lab (organs, systems, organ stage, themes)
- **What's inside:** `P.show(...)` takes `'classic'` (heart, kidneys, brain, bones: the default, so older videos look the
  same), `'all'`, a system (`'skeleton'`, `'circulatory'`, `'nervous'`, `'respiratory'`, `'digestive'`, `'urinary'`), an
  organ, or a list: `P.show(['digestive', 'bones'])`. Organs: `brain, eyes, thyroid, trachea, esophagus, lungs, heart,
  liver, gallbladder, stomach, spleen, pancreas, kidneys, smallIntestine, largeIntestine, bladder, bones` plus the
  systems' `arteries, veins, nerves, spinalCord, ureters, limbBones` (arms and legs follow the person's own bones).
- **Show one organ big:** `const lab = organLab(E); lab.put('liver'); lab.update(t)`: a solid organ turning on a glowing
  pedestal. Aim at `lab.center`. Good for "this is your liver" beats and for the outro.
- **Clinic theme:** `"theme": "clinic"` in script.json (or `setTheme('clinic')` before building sets) turns the bay, the
  hologram, the scan bar and the bone glow cool blue: hospital, medicine and "doctors explain" topics. Default `amber`.
- Tags: `screen(wpos(P.O.liver))`; for the lungs aim at one lung (`P.O.lungs.children[1]`), the middle is the heart.
- New organs: sculpt them in `anatomy.js` `buildOrgans()` with `organMat(col, plane)` so they clip under the scan bar;
  add them to `ORGANS` (and a system) so `show()` and the labels know them.
- Sheet: `../bodylab.jpg` (`node tools/capture.mjs page bodylab.html review/bodylab.jpg`, `QS='?only=5'` = one panel big).

### Sets, spots and outfits
- Previews: `QS='?sheet=1' node tools/capture.mjs page setview.html review/sets.png` (street, office, bedroom day/night), `?sheet=2` (gym, hospital, park, classroom).
- Put a set's spot straight into `script.json` "stage": `"office": { "hero": { "at": [0.2, -1.17], "ry": 180, "do": "sit" } }`.
  `opts.y` lifts a person onto a surface (bed, hospital bed): `{ "do": "lie", "opts": { "sleep": true, "y": 0.54 } }`.
- Dress the cast from the wardrobe sheets: `"roles": { "hero": { "gender": "f", "outfit": "office" }, "coach": { "gender": "m", "outfit": "gym", "palette": "bold" },
  "nan": { "gender": "f", "age": "elder", "dress": "elvs_simple_60s_dress", "shoes": "toigo_flats", "hair": "elvs_50s_updo" } }`.
  Pick clothes that fit the script's place and moment (gym → `gym`, a hospital doctor → `doctor` with the `medical` palette, night in bed → `home`).
- Doctors / nurses: the packs have no lab coat, so `outfit: "doctor"` is light-blue scrubs (tee + wool pants, `medical` palette).
  Those two textures are mid-grey, so lift them in shots.js (`m.color.set('#9FD3DE').multiplyScalar(1.9)`, pants ×3.4) and hang a
  stethoscope on `cast.doc.neck` (a TubeGeometry loop; see the stop-sleeping project's shots.js).
- Outfit changes (a story over days, several places): the same person is one role per outfit, with `"as"` naming the first:
  `"hero": { "gender": "f", "outfit": "home" }, "heroW": { "as": "hero", "outfit": "smart" }`. Same body, face, skin and hair;
  give each variant a mark only in the sets where it appears. The first role is the one the scan hologram uses.
- Moves for sleepless / phone stories: `bedPhone` (in bed, phone over the face; `cast.x.hold('R', phone)`), `sitPhone`, `nodOff`
  (microsleep), `stagger` (unsteady walk `to`), `sitScratch`, `sitLook`.
- The lookbook models live outside the plugin (`E:/Youtube/Claude/tools/makehuman/lookbook`, linked as `example/lookbook`); rebuild with
  `node tools/mh_lookbook.mjs`, then `node tools/capture.mjs page lookbook.html ../wardrobe-women.jpg` (`QS='?g=m'` for men).
- AGPL MakeHuman assets are left out of the wardrobe; credit the CC-BY authors that `assets/people/credits.json` lists.

### Acting: faces, two people, slapstick (sheets: `act-faces.jpg`, `act-pairs.jpg`, `act-slapstick.jpg`, `act-feelings.jpg`)
- **Faces** (FACES in `core/actor.js`): neutral, happy, laugh, excited, surprised, shock, scared, sad, crying, worried, pain,
  tired, sleepy, angry, disgust, smug (one-sided smirk), suspicious, confused, embarrassed, determined, grimace, love, kiss, puffed.
  Change only the face on a word, over whatever the body does: `{ "who": "hero", "face": "smug", "on": "promotion", "dur": 1.5 }`
  (it lasts `dur`, or until the next face / move). A glance: `{ "who": "hero", "lookAt": "friend", "on": "him", "dur": 1 }`.
  Faces are subtle at a distance: give a face beat its own `face` / `close` shot.
- **Feelings:** `laugh, giggle, cry, gasp, sigh, eyeRoll, think, akimbo, clap, fistPump, bow, argue, stomp`.
- Gestures and reactions (point, shrug, handshake, doubleTake, gasp, laugh…) relax back to standing when they end (`"dur"`, else
  a natural length: `SETTLE` in actions.js), so nobody freezes mid-gesture until their next move. Sitting, lying and falls stay put.
- **Two people:** add `"with": "friend"`: `handshake, highFive, fistBump, embrace, pat, whisper, push, slap, handOver, argue`.
  The starter steps in to the right distance, both turn to each other, hands really meet (they reach the partner's hand, shoulder,
  cheek, chest or back), and the partner's answer is added for you (shake back, take, listen, stumble back, head snaps round;
  `"back": false` to leave it out). `handOver` passes what the right hand holds (`"hold": "mug"` earlier) into their hand.
  Walk up to someone: `{ "do": "walk", "to": "friend", "gap": 0.9 }`. Frame them with `CAM.frame(..., { kind: 'two', who, with })`.
- **Slapstick:** `slip` (banana peel, lands on the back), `trip` (face down), `bump` (walks into something, hand to forehead,
  woozy), `doubleTake`, `jumpScare`, `flail`, `tiptoe` / `panic` (with `to`), `getUp` (`{ "front": true }` after a trip). Later moves
  start where a fall / stumble left the person. Every impact is in `ST.hits` (`{ t, set, who, sfx, shake }`) and call
  `ST.shake(cam, set, t)` after placing the camera. Comedy wants the hit on a cut or a hold, and a reaction face after it.
- **Look it AND sound it:** a feeling or fall comes with the person's own sound, in their own voice: laugh → laughing, cry → sobbing,
  gasp / shock, sigh, yawn, slip / trip → "oof", bump → "ouch", stumbleBack / flail → "whoa", jumpScare / panic → scream,
  doubleTake → "hm?", cheer → "yay", fistPump → "yes!", eyeRoll → "tsk", shiver → "brr" (`VOCALS` in actions.js). voice.py builds
  them for every cast role into `data/vocals/<role>-<kind>.wav` (scripts/vocals.py: a real recorded laugh per gender, CC BY: put the credit line from scripts/laughs/CREDITS.txt in the
  description when someone laughs; Kokoro words where it says them well, phonemes
  for the sob / scream / yawn, shaped breath for gasps and sighs). In shots.js one line plays impacts and vocals:
  `for (const c of ST.sounds) cue(c.t, c.type, c)`. A vocal that would overlap the same person's spoken line is dropped, so put a
  laugh in the pause BEFORE their line (`"at": -1.0`, and give the line before a `"gap"`). `"vocal": false` mutes one beat,
  `"vocal": "giggle"` swaps it; `"vocals": false` in script.json skips them all. Hands that touch the face (cry, giggle, gasp,
  think, bump) reach real points on the head, so they read from any angle.
- Sheets: `QS='?sheet=1' node tools/capture.mjs page actlab.html review/act-1.png` (2 = two people, 3 = slapstick, 4 = feelings, 5 = one move over time: `&act=laugh&who=hero`).
- **Dialogue (skits, no narrator):** each line names its speaker (`"who": "maya"`), `"voices"` gives every speaker a Kokoro voice by
  gender (women `af_bella`, `af_heart`, `af_nicole`, `bf_emma`; men `am_puck`, `am_michael`, `am_fenrir`, `bm_george`; never two
  alike), and `"speakers": { "maya": { "name": "MAYA", "color": "#FF8FB1" } }` puts a name tag in that colour over the caption.
  voice.py levels the voices and breaks the sentence at each change of speaker; the speaker's mouth moves on their own lines.
  Comedy needs air: give a line a long `"gap"` (1.5 s) where a fall or a walk happens, and let the gag play in one shot.
  Worked example: `skits/wet-floor/` (3 people, 2 slips, a laugh, 30 s): script.json + shots.js + a README mapping every
  technique (walks, slips, sounds, shot kinds, pans, push-ins, side angles, top-down) to where it is.
- Fixed / panning cameras after a `face` shot of someone lying down: reset `cam.up.set(0, 1, 0)` (the helper tilts it); a
  straight-down shot needs its own up (`[-1, 0, 0]` puts people lying along x top-to-bottom in the 9:16 frame).

### Props and cameras (any topic: comedy, daily life, events, not only the body)
- Props come from the script: `node tools/props_fetch.mjs --script` lists what each line mentions ("coffee" → mug, "TV" → tv,
  "rocking chair" → rocking_chair), downloads what script.json uses into the shared library (`E:/Youtube/Claude/tools/props`,
  ~2 MB each) and links it as `props/`. `--all` fetches all of them, `--list` shows the names.
- Dress a set: `"stage": { "office": { "props": [ { "name": "plant", "at": [1.9, 0, -1.9] }, { "name": "mug", "at": [0.3, 0.75, -1.4], "ry": 40 } ], "hero": {...} } }`
  (y = the surface: desk ~0.75, kitchen counter ~0.92, floor 0). main.js preloads them; stage.js places them.
- Put something in a hand on a word: act beat `{ "who": "hero", "do": "sitPhone", "on": "scrolling", "hold": "phone" }`; `"hold": ""`
  empties it; `"hand": "L"` for the left hand. Extra props used only in shots.js: list them in script.json `"props": ["tv"]`.
- Frame people with `CAM.frame` instead of hand-placed camera points; hand-place only the special shots (macro, scan, inside) and
  **walks across a set** (CAM plans from mid-walk; a fixed wide from the front corner, high enough to look over a TV / table, reads better).
- In rooms with something tall at the front (the living room TV), raise wide cameras to ~2.1 m so furniture doesn't hide the cast.
- Point a prop out to the viewer with `give` (arm out, toward the camera) and a front `medium` framing; `carry` holds it flat at the belly (hard to read).
  Several Poly Haven files are packs (two fire hydrants, four wine bottles, a chemistry set): fine for dressing, look at the sheet first.
- Read a head position only after `ST.show(set, t)` for that frame (`CAM.head(set, who, t)` does both); before it you get
  wherever that person stood in the last set drawn.

## 4. A shot
```js
add({ id: 'S03', at: cut(2), note: 'scan sweep, kidneys glow', draw(lt, d, t, blit) {
  scanReset(t); P.setCut(lerp(0, 1.52, eio(seg(lt, 0.05, 1.1))));                 // pure function of time
  cam.position.copy(lerpV(V3(0.9, 1.2, 3.3), V3(0.45, 1.15, 2.0), eio(lt / d))); cam.lookAt(0, 1.08, 0);
  scanRender(V3(0, 1.1, 0)); blit();
  brackets(seg(lt, 0, 0.4)); tag('KIDNEYS', 290, 560, ...screen(KID()), eob(seg(lt, kd, kd + 0.3)));
} });
```

## 5. Rendering
**Use `node tools/render_parts.mjs renders/<name>.mp4`** (after `capture.mjs cues` + `mix.py`): it renders 16 s parts one at a time
(never run renders in parallel: Chrome stalls), restarts a part whose output stops growing, joins them, lays the whole mix under
the picture in one go and checks for black frames (`RENDER OK`). After a failure, re-run with `--from <part start>` to reuse the finished parts.
With a graphics card: full quality, about 2-4 min for 36 s. Without one: `SOFTWARE_GL=1 QS='&res=0.6&aa=0&shadow=1024' FPS=24`.

## 6. QA pitfalls we've hit
- Medium shots of a standing person: camera ≥ 2 m away and `lookAt` y ≈ 1.3, or the head hits the time ribbon.
- Props on a table sit in the caption zone in a medium shot; show them in their own close-up (camera ~0.8 m, aimed at the prop).
- Bright organs bloom to white: keep organ colours mid-tone and use `bloom ≤ 0.45` in close-ups.
- The scan bar must never stop between the neck and the eyes (the eyes aren't clipped): use 1.52 or 2.3.
- Big stats over a person: put the person's head below y 800 (aim the camera higher).
