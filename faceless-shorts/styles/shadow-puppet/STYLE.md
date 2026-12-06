# Shadow Puppet: myths and folk tales played on a lit shadow screen, 9:16

A lamp glows behind a cloth screen and cut-out puppets act the story on it. They are jointed figures held on thin
sticks, with patterns **punched** through them so the light shines out. Behind the screen there is a scalloped
valance; in front, a carved wooden board carries the captions. Puppets walk in, kneel, raise their arms and fight.
Something far from the screen throws a **huge blurred shadow** that turns sharp as it steps up to the cloth. Scene
changes dip the lamp. Big moments shake the screen and make the flame flicker. All code: canvas 2D, our own
puppets, one OFL font (Yatra One).

Four **themes** share one engine (`script.json` `"theme"`). `style-sheet.png` shows all four on the same moments.

| theme | look | best for |
|---|---|---|
| `tholu` **(default)** | translucent **coloured leather** puppets (Andhra / Karnataka *tholu bommalata*): blue Shiva, red sari, gold crown, holes glowing | Indian mythology, Ramayana / Mahabharata, festivals, kids |
| `lamp` | black shadows on a glowing amber cloth, visible sticks, a flickering lamp: the classic shadow play | myths, legends, fables, ghost stories, anything "long ago" |
| `lace` | black filigree silhouettes with **gold edges** on a blue-violet screen | fairy tales, night stories, wonder and magic, gentle endings |
| `paper` | black paper-cuts on a sunset sky with a moon and stars, tinted depth layers, no sticks | bedtime tales, poems, quiet sad stories, animal fables |

**Ask the theme at intake** as one quick multiple-choice question: put the theme that fits the story first (by the
"best for" column) marked recommended, then two or three others; if the user skips it, use the recommended one.
Compare without editing: `QS="&theme=lamp" node tools/capture.mjs frames review/f "11.5,22"` (`?theme=` overrides).

Example to study and copy: `example/` = **HOW GANESHA GOT HIS ELEPHANT HEAD** (60 s, 13 lines, 4 sets, tholu).
Parvati shapes a boy from turmeric paste and he guards her door. Shiva's giant shadow walks up to the screen, the
trident flashes and the head flies off. Parvati's cry shakes the three worlds. The ganas go north, and an elephant's
shadow steps up to the screen. The boy rises as Ganapati, and diyas light for Shri Ganesha. There are ~70 sound cues.
Best for: mythology, folk tales, fables, legends, "why do we..." origin stories, moral stories, any story where
characters act (walk, fight, bow). Not for data or tech explainers (use Breakdown or Blueprint) or true crime.

## 1. The look (do not break these)
- **Silhouettes, not drawings.** A puppet is filled shapes only. Detail comes from **holes** (`hole(path)`): eyes,
  jewellery dots, sari borders, leaf gaps, lattice doors. No outlines inside a shape (tholu and lace add their own
  edge automatically). Every part is drawn with `fillP(path, role)`: the theme turns the role into a colour.
- **Profile and jointed.** Heads are in profile, facing the way they walk. Arms are two segments with a pin hole at
  the elbow (`limb`). The hands are held on sticks that run down behind the board. Never draw a face from the front.
- **Depth = layers.** `layer(0)` is far from the cloth: blurred and half-strength, for mountains and giant
  approaching shadows. `layer(1)` is scenery. `layer(2)` is the puppets (default). `layer(3)` is light that adds to
  the screen (`glow`, diya flames, magic motes, the cry rings). To make something walk up to the screen, draw it on
  layer 0 big and on layer 2 normal size, then crossfade them (`on(0, 1 - k, ...)`, `on(2, k, ...)`).
- **Light tells the mood.** `light(t)` returns where the lamp is, how dark (scene dips, grief) and a colour wash
  (red for anger and the cry). A flash = a big white `glow`. Keep violence stylised: a flash, then the piece flies
  off-screen; no blood, no gore.
- **Words held up on sticks.** Titles and names are `cutText` cards with the letters cut out (they rise from below).
  Use them for the title, key names (GANAPATI) and one-word beats (NORTH, FIRST); at most one card on screen.
- **Colours come from roles** (`skin skin2 red yellow green blue dark gold white grey tree stone water pink`).
  Never a hex in shots.js: lamp and lace make everything black and paper tints by layer.

## 2. Format
- **1080x1920, 30 fps, 45-70 s.** Lead 0.5 s, outro ~2 s.
- **Story shape:** title cards on sticks → the setting (scenery rises, the hero walks in) → the wish or the problem →
  the act → the stranger (giant blurred shadow coming closer) → the clash (shake, red wash, flash) → the grief (lamp
  dims) → the quest (a scrolling set) → the fix (glow, rising) → the name and the blessing (cut-out card) → why it
  matters today (diyas light one by one) + the final tableau.
- **Sets:** 3-5 sets, each a function `setN(t)` in shots.js, switched by time. The lamp dips on each cut (`CUTS`).
- **Act on the words** with `Wd(word, line)`: walks end on the name, arms rise just before the verb, cards rise on
  the word they show, the shake lands on the impact word.
- **Narration:** a storyteller, past tense, simple words. Kokoro `am_michael` x1.0 (or `bm_fable`, `af_heart`).
  Hindi works too: `"lang": "hi"` and a Hindi voice (`hm_omega`, `hf_alpha`); Yatra One has Devanagari.
- **Say the names right.** The English voice mangles Indian names (Ganesha → "GAYN-shuh", Parvati → "par-VAH-dee").
  Add `"pronounce"` to script.json with the IPA sounds; captions keep the spelling. The example's map: Parvati
  `pˈɑːɹvəti`, Kailash `kaɪlˈɑːʃ`, Ganapati `ɡˈʌnəpəti`, Ganesha `ɡənˈeɪʃə`, Shiva `ʃˈɪvə`. Others: Krishna
  `kɹˈɪʃnə`, Hanuman `hˈʌnʊmɑːn`, Rama `ɹˈɑːmə`, Lakshmi `lˈʌkʃmi`, Durga `dˈʊɹɡɑː`.

## 3. Captions
On the wooden board (screen y ~1762), Yatra One 66 px, chunks of ≤ ~18 characters, the spoken word lit in `capHi`
with an underline. `*word` in `caps` marks a key word (always lit). The board sits in screen space; keep puppets'
feet at world y ≤ 1470 (`GROUND`) so they stand just above it.

## 4. Engine map (`example/`)
| file | gives you |
|---|---|
| `script.json` | title, **theme**, voice, speed, lead, outro, gap, music, sources, lines (+ caps) |
| `src/shots.js` | **the per-video file**: the sets, camera keys, shake, light, sound cues |
| `src/core/kit.js` | themes, layers, the screen, puppets, scenery, cut-out text, captions |
| `src/core/timing.js` | `L(i)`, `Le(i)`, `Wd(word, line)`, `T.dur` |
| `src/main.js` | boot, the frame order: screen → layers → vignette → theatre frame → caption → fades |
| `tools/capture.mjs` · `tools/mix.py` | check / cues / sheet / frames / video · the soundtrack |

## 5. The kit (`src/core/kit.js`)
- **Drawing:** `fillP(path, role)`, `hole(path)`, `dotsAlong(points, r, every)` (a row of punched dots), `circ`,
  `ell`, `rectP`, `poly`, `smooth(points)`, `capsule(p, q, w)`, `limb(sx, sy, a1, a2, l1, l2, w1, w2, role)` (returns
  the hand), `stick(x, y, x2)`. `layer(k)` picks the layer; shots.js has `on(k, alpha, fn)`.
- **Puppets** (x, y = between the feet; `s` 1 ≈ 570 px tall Parvati; `dir` 1 faces right; `walk` = phase or null):
  `parvati(x, y, t, { s, dir, armF, armB, walk, sit, lean })` (a woman: crown, braid, sari),
  `boy(x, y, t, { head: 'human' | 'elephant' | 'none', staff, rot, ... })` (returns `neck`), `boyHead`,
  `shiva(x, y, t, { trident: angle | null, ... })` (a man with a hair bun, crescent, snake, tiger skin),
  `gana(x, y, t, { walk, bow })`, `elephant(x, y, t, { walk })`, `elephantHead(t, s, crown)`, `mouse`.
  Arms are `[angle from straight down (+ forward), elbow bend]`.
- **Scenery:** `kailash` (snowy peak, holes for snow), `doorway(x, y, s, open)` (an arch with lattice doors),
  `tree(x, y, s, t)`, `pot`, `bowl`, `diya(x, y, t, s)` (lit flame on the light layer).
- **Screen:** `screenBg(t, lampX, lampY, dark, tint)`, `composite(dark)`, `frame(t)`, `vignette`, `glow(x, y, r, a, col)`,
  `cutText(text, x, y, size, p, sticks)`.
- New stories need new puppets: copy `parvati` / `shiva` (a torso, a profile `humanHead`, limbs, a costume piece
  with punched dots) and give them a different headdress and prop. Animals: one body shape + capsule legs.

## 6. A beat
```js
// Shiva walks up from far away: a huge blurred shadow that turns sharp on his name
const near = eio(prog(t, A.tall, A.shiva - A.tall)), [sx, ph] = walkX(t, A.soon - 0.6, A.shiva + 0.2, -300, 250, 6);
on(0, 1 - near, () => shiva(sx + 80, GD + 150, t, { s: 2.4, walk: ph }));
on(2, near, () => shiva(sx, GD, t, { s: 1.35, walk: ph }));
cue(A.shiva, 'slam');
```
- Camera: `[cx, cy, zoom]` keys, zoom 1.05-1.25 framing the puppets (cy ~1000-1100). Push in on the act, pull out
  for a tableau. Cue types (`tools/mix.py`): whoosh slide pop plop gulp boing bubbles sizzle sparkle thud slam tock
  zip alarm inhale heartbeat stamp scribble.

## 7. QA pitfalls (check these first)
- **Black on black.** Two silhouettes overlapping become one blob. Keep the hero in open light, away from the door
  or a tree; check a frame on every key word.
- A puppet behind the lattice door disappears: put the door near the edge (x ≥ 950) or leave it out of that set.
- A cut-out card and a tall puppet's head collide: cards go at world y ≤ 500.
- `glow` and `diya` switch to the light layer and come back to layer 2: call them from layer 2, not inside `on(1, ...)`.
- In `paper` there are no sticks and the far layer is not blurred, so the big-shadow approach is a plain crossfade:
  still fine, but check it.
