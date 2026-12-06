# Miniature Painting: Indian court history as pages of a Mughal album, 9:16

Each scene is one **page of a painted album**: a margin with a gold vine, three coloured rules, and the painting
inside. Everything in the painting is drawn the way a miniature is made. A fine ink outline traces itself, the flat
colour washes in, and then the gold goes on. People stand in profile: jama robes, turbans and veils, and the emperor
has a gold halo. Text sits in plaques, small text panels with lobed ends that unroll. Between scenes the **page
turns** to the next painting. Captions sit in a matching cartouche at the foot of the page. All code: canvas 2D, our
own figures and buildings, one font (Caladea Bold, Apache 2.0).

Four **themes** share one engine (`script.json` `"theme"`). `style-sheet.png` shows all four on the same moments.

| theme | look | best for |
|---|---|---|
| `mughal` **(default)** | cream page with a gold vine; blue sky with gold ribbon clouds; green gardens; jewel-coloured robes | Mughal and Delhi Sultanate history, emperors, monuments, court stories, most Indian history |
| `pahari` | salmon margin; pale dawn sky with white clouds; soft green hills and pastel robes | love stories, Krishna and Radha, poets and saints, gentle nature stories |
| `rajput` | red margin with yellow rules; flat red ground under a narrow night-blue sky; bold saffron and yellow | Rajput valour, battles, queens and forts, folk heroes |
| `persian` | lapis margin; a gold sky; turquoise ground and pink rocks | Persian and Arabian tales, scholars and poets (Rumi, Hafez), the Silk Road |

**Ask the theme at intake** as one quick multiple-choice question: put the theme that fits the story first (by the
"best for" column) marked recommended, then two or three others; if the user skips it, use the recommended one.
Compare without editing: `QS="&theme=persian" node tools/capture.mjs frames review/f "7.2,24"` (`?theme=` overrides).

Example to study and copy: `example/` = **A PROMISE KEPT IN MARBLE** (61 s, 13 lines, 12 scenes, mughal), the
building of the Taj Mahal:
- 1631: Shah Jahan and Mumtaz Mahal on a terrace; she fades to gold.
- A lamp goes out, fourteen stars come out, and a cradle appears.
- He kneels and promises, and the tomb draws itself in gold in the sky.
- 20,000 workers arrive on three terraces. Elephants haul marble 250 miles from Makrana.
- A carved flower fills with gems. The calligraphy on the great arch grows as it rises.
- The Taj rises in scaffolding for 22 years.
- Aurangzeb takes the throne and the fort doors shut. For eight years the old emperor watches from his window.
- Two cenotaphs side by side. The end: millions in the garden, then night: "a promise, kept in marble".
- There are ~85 sound cues.

Best for: Indian, Mughal, Rajput and Persian history and legends, monuments and how they were built, emperors and
queens, court tales (Akbar and Birbal), poets and saints, love stories, true stories from 1200-1850. Not for modern
or tech stories (use Blueprint or Comic) or village folk tales (use Warli or Madhubani).

## 1. The look (do not break these)
- **Outline, then colour, then gold.** Draw every shape with `paint(path, fill, p)`. The ink line traces itself
  (p 0-0.5), then the flat fill fades in (0.35-0.8). Fills are flat, with no shading: depth comes from overlapping
  and stacking, not perspective. Gold details (`TH.gold`) arrive last.
- **Profile people.** `figure()` draws everyone in profile: a long almond eye, a turban or a veil, a jama with a
  gold hem. The ruler gets `halo: true` (and `crown`). Heroes are s 1.6-2.6, crowds s 0.2-0.6. A figure's
  `hand` is a preset or a point. Seated (`sit: 1`) is the court pose.
- **Stacked space.** Further away = higher on the page, not smaller and hazier. Three terraces of workers, rocks
  on the horizon, a two-register page (throne above, fort below) for "then... then".
- **Plaques, not floating text.** Years, numbers and names go in `plaque(text, x, y, size, p)`. Scene text stays
  inside the painting, and plaques leave before the camera pushes past them.
- **The page turn:** each new scene starts 0.08 s before its line. The old page lifts away to the left in 0.55 s
  (`TURN` in main.js), so a scene's last word must land ≥ 0.6 s before the next line.
- **Use theme colours, never hex**, for anything that should change with the theme: `TH.robes[i]`, `TH.ground`,
  `TH.sky`, `TH.rock`, `TH.water`, `TH.red`, `TH.gold`, `TH.marble`, `TH.sand`. A hex is fine for a fixed object
  colour such as gems.

## 2. Format
- **1080x1920, 30 fps, 45-70 s.** Lead 0.5 s, outro ~2.4 s.
- **Story shape:** the year and the people (title plaque) → the loss or the turning point → the vow → the work (one
  scene per number: workers, elephants, gems) → the detail that surprises (a clever craft fact) → the years passing →
  the twist → the ending, with the place at night or as it is today.
- **Act on the words** with `Wd(word, line)`. A plaque arrives 0.1 s before its number, a thing starts painting
  ~0.3 s before its noun, and the camera pushes in on the person being named.
- **Narration:** a calm storyteller, past tense, short sentences. Kokoro `am_michael` x1.0. Write numbers as digits.
  Put names in `"pronounce"`. The example's map: Jahan `dʒəhˈɑːn`, Mumtaz `mʊmtˈɑːz`, Makrana `məkɹˈɑːnə`,
  Yamuna `jˈʌmʊnɑː`, Agra `ˈɑːɡɹə`, Mughal `mˈuːɡəl`.

## 3. Captions
A cartouche (`TH.capBg`, gold rule, red inner rule, lobed ends) at screen y 1648-1772. Caladea Bold 60 px, in chunks
of ≤ ~18 characters, with the spoken word in `TH.hi`; `*word` in `caps` is always lit. Keep painted action above
screen y ~1620.

## 4. Engine map (`example/`)
| file | gives you |
|---|---|
| `script.json` | title, **theme**, voice, speed, lead, outro, gap, music, **pronounce**, sources, lines (+ caps) |
| `src/shots.js` | **the per-video file**: `A` (word times), one function + camera keys per scene, `SC`, cues, shots |
| `src/core/kit.js` | themes, the page, the brush, figures, elephants, buildings, plaques, calligraphy, the page turn, captions |
| `src/core/timing.js` | `L(i)`, `Le(i)`, `Wd(word, line)`, `T.dur` |
| `src/main.js` | boot, draws the page + painting under its camera, the page turn, caption, fades |
| `tools/capture.mjs` · `tools/mix.py` | check / cues / frames / video · the soundtrack |

## 5. The kit (`src/core/kit.js`)
- **Brush:** `paint(path, fill, p, { ink, lw, len })`, `stroke(pts, w, p, col)`, `dot`, `fadeIn(p, fn)`, `P2(fn)`
  (a Path2D), and `mix(a, b, k)` (blend two hex colours).
- **Setting:** `sky(y0, y1, t, night, clouds)` (gold ribbon clouds; night 0..1 brings stars), `ground(y, p)` (with
  flower sprigs), `water(y0, y1, t, p)` (basket-weave ripples), `rocks(x, y, w, h, p)`, `cypress`, `tree`.
- **People:** `figure(x, y, s, { dir, robe, sash, turban, beard: 'black' | 'white', halo, crown, woman, veil, sit, bow,
  hand: 'down' | 'raise' | 'forward' | 'pray' | 'up' | 'chin' | [lx, ly], walk, ph, carry: 'basket' | 'block', sword, p })`.
  It returns `{ hand, head }` in world space. `worker(x, y, s, i, t, { dir, carry, woman })` draws crowd figures.
- **Animals:** `elephant(x, y, s, t, p, { dir, walk, load, mahout })`.
- **Buildings:** `taj(x, y, s, p, { build, scaffold, ghost, glow })`, `fort(x, y, s, p, shut)`, `jharokha`,
  `cenotaph`, `canopy`, `carpet`, `lamp(x, y, s, flame, t)`, `archPath(cx, y0, w, h)` (a pointed arch).
- **Sun and moon:** `sunDisc`, `moonDisc`.
- **Text:** `plaque(text, x, y, size, p)`, `ink(text, x, y, size, p)`, and `calli(x, y, h, n, p, seed)`, which
  draws pretend calligraphy (flowing strokes, never real words).
- New stories need new motifs: build them from `paint` + Path2D in local units under `translate`/`scale`, like `fort`.

## 6. A scene
```js
function s4(t) {                                   // a thousand elephants haul marble from Makrana
  sky(-400, 900, t); rocks(860, 920, 460, 380, prog(t, A.makrana - 0.6, 0.9), 5); ground(900, 1, 5);
  for (let i = 0; i < 3; i++) elephant(1340 - (t - L(4)) * 110 - i * 400, 1580, 0.95, t + i, prog(t, A.elephants - 0.4 + i * 0.2, 0.8), { dir: -1 });
  plaque('1,000', 540, 240, 100, prog(t, A.thousand - 0.1, 0.5), { pad: 40 });
}
const c4 = [[L(4) - 0.6, [540, 1100, 1.0]], [A.makrana - 0.2, [700, 900, 1.12]], [A.m250 - 0.2, [540, 960, 1.0]]];
// cues: [A.thousand - 0.1, 'stamp', 0.55], [A.elephants - 0.3, 'thud', 0.45]
```
Cue types (`tools/mix.py`): whoosh slide pop plop gulp boing bubbles sizzle sparkle thud slam tock zip alarm inhale
heartbeat stamp scribble. Painting = `scribble` (with dur), plaques = `stamp`, page turns = `slide`, gold and gems
= `sparkle`, doors = `slam`.

## 7. QA pitfalls (check these first)
- **Plaques cut off by a push-in:** zoom 1.12 centred at y 1180 hides world y < ~390. Fade the plaque out first
  (multiply its p by `1 - prog(t, push - 0.5, 0.3)`) or keep it inside the framed area.
- **Things under the caption:** screen y > 1620 is the cartouche. Seated figures and tools must end above it.
- **Zoom below 1.0** shows past the world's edges. Fill the scene background with a big rect (`bg()` in shots.js).
- **`figure()` returns nothing before it paints in** (p ≤ 0). Guard it before you use `.hand` or `.head`
  (`const f = figure(...); if (f) ...`).
- **Mirror text:** never draw `plaque` or `ink` inside a flipped transform (`dir: -1` figures, reflections).
