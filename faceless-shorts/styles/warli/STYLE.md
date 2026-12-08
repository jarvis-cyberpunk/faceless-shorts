# Warli: village and folk stories painted in white on a mud wall, 9:16

The whole frame is a mud wall and the story **paints itself** on it in white rice-paste lines. Every line grows along
its length, dots appear one by one, and people are a circle head, two triangles and stick limbs. They walk, dance,
throw their arms up and sit to paint. The Tarpa dancers turn in their spiral. Each scene paints on its words, then a
band of fresh mud washes it away and the next scene starts. There are painted years, painted names, and captions on
a dark band with dotted rims. All code: canvas 2D, our own figures, one OFL font (Yatra One).

Four **themes** share one engine (`script.json` `"theme"`). `style-sheet.png` shows all four on the same moments.

| theme | look | best for |
|---|---|---|
| `festive` **(default)** | the geru wall plus colour fills: ochre suns and tigers, red saris, green leaves, blue water, pink lotus | festivals, weddings, harvests, children's stories, celebrations |
| `geru` | white on red-brown mud `#8E3B22`, the classic village wall | Indian village life, tribal and folk stories, true stories of rural India |
| `indigo` | white on indigo-dyed cloth `#1F2D5C` | calm stories, nature, water, night journeys, a modern look |
| `night` | white on charcoal `#16130F`, highest contrast | ghost and spirit tales, stars and moon, dramatic moments |

**Ask the theme at intake** as one quick multiple-choice question: put the theme that fits the story first (by the
"best for" column) marked recommended, then two or three others; if the user skips it, use the recommended one.
Compare without editing: `QS="&theme=night" node tools/capture.mjs frames review/f "23.9,34"` (`?theme=` overrides).

Example to study and copy: `example/` = **THE BOY WHO PAINTED INSTEAD OF SPEAKING** (60 s, 13 lines, 12 scenes,
festive), the true story of Jivya Soma Mashe:
- He lost his mother at seven, stopped speaking and drew in the dust.
- Warli women painted the wedding chowk; a circle, triangles and lines become a dancing person.
- He painted every single day, while the sun and moon raced across the sky.
- He painted farmers, fishermen, a tiger and the Tarpa dance.
- In the 1970s the paintings flew out of the village on paper. Then came the 1976 National Award, a museum in Paris
  in 1989, and the Padma Shri lotus medal in 2011.
- At the end, his dust drawing grows into a world ringed with dancers. There are ~65 sound cues.

Best for: Indian village, tribal and folk stories, fables (Panchatantra, Jataka), inspiring true stories of rural
artists, farmers and women, festivals and their origins, nature and harvest stories, children's moral stories.
Not for tech explainers (use Blueprint) or city or modern-office stories.

## 1. The look (do not break these)
- **Only lines, dots, circles and triangles, in one colour** (`TH.wh`). No outlines inside a shape, no shading, no
  perspective. `festive` may fill a few shapes with `C('sun' | 'red' | 'green' | 'blue' | 'ochre' | 'pink')`. Always
  call `C(role)`, never a hex: in the other themes C() returns white.
- **It paints itself.** Everything enters with a paint progress `p` (0→1): lines grow (`line(pts, w, p)`), rings
  go round (`ring`), dots pop in order (`dotRow`), text is revealed left to right (`paintText`). Nothing just pops in
  except the mother's dots and the caption.
- **People are Warli people:** `person(x, y, s, {...})`. A circle head, two triangles touching at the waist and stick
  limbs. Women get a `bun` (and may wear a `sari` colour role or carry a `pot`). Crowds alternate men and women.
  Scale `s` 1 ≈ 200 px tall; heroes 1.6-2.4, crowds 0.4-0.6.
- **Scenes, not panels.** One idea per scene, on the full wall. The ground line sits at y ~1500. The camera
  (`[cx, cy, zoom]` keys per scene) pushes in gently, 1.0-1.5.
- **The wipe:** each new scene starts 0.08 s before its line. Its mud washes over the old one from the left in 0.4 s
  (`WIPE` in main.js), so the last word of a scene must land ≥ 0.5 s before the next line.
- **Type:** Yatra One (Latin + Devanagari, OFL). Years go big in `TH.hi` (`paintText('1976', 540, 300, 150, p, TH.hi)`),
  names in white with wide letter spacing.

## 2. Format
- **1080x1920, 30 fps, 45-70 s.** Lead 0.5 s, outro ~2 s.
- **Story shape:** the place (title + the village paints itself) → the moment that changes everything → the hero's
  habit (what they did every day) → the world they painted (a montage, one subject per noun) → the turning point
  (years in big numbers) → the honours → a callback to the first image that grows into the ending.
- **Act on the words** with `Wd(word, line)`. A thing starts painting ~0.2 s before its noun, a year 0.1 s before
  it is said, and a person's arms go up on the joy word.
- **Narration:** a storyteller, past tense, short sentences. Kokoro `am_michael` x1.0. Write years as digits. Put
  Indian names in `"pronounce"` (the example's map: Jivya `dʒˈiːvjə`, Mashe `mˈɑːʃeɪ`, Warli `wˈɑːɹli`,
  Padma `pˈʌdmə`, Shri `ʃɹˈiː`).

## 3. Captions
A dark band (`TH.cap`) at screen y 1640-1776 with dotted rims. Yatra One 62 px, chunks of ≤ ~18 characters, the
spoken word in `TH.hi`; `*word` in `caps` is always lit. Keep painted action above world y ~1600.

## 4. Engine map (`example/`)
| file | gives you |
|---|---|
| `script.json` | title, **theme**, voice, speed, lead, outro, gap, music, **pronounce**, sources, lines (+ caps) |
| `src/shots.js` | **the per-video file**: `A` (word times), one function + camera keys per scene, `SC`, cues, shots |
| `src/core/kit.js` | themes, the wall, the brush, people, animals, scenery, the wipe path, captions |
| `src/core/timing.js` | `L(i)`, `Le(i)`, `Wd(word, line)`, `T.dur` |
| `src/main.js` | boot, picks the scene, draws the next one through the mud wipe, the border, caption, fades |
| `tools/capture.mjs` · `tools/mix.py` | check / cues / sheet / frames / video · the soundtrack |

## 5. The kit (`src/core/kit.js`)
- **Brush:** `line(pts, w, p, col?)`, `dot(x, y, r)`, `tri(a, b, c, col?)`, `arcPts(cx, cy, rx, ry, a0, a1, n)`,
  `ring(x, y, r, w, p, fill?)`, `dotRow(a, b, gap, r, p)`, `paintText(text, x, y, size, p, col?, align, spacing)`.
- **People:** `person(x, y, s, { ph, walk, up, armsOut, sit, bow, dir, bun, pot, sari, reachR: [x, y], reachL, holdR: angle, p })`
  returns `{ handL, handR, head }`. Walk = `ph: t * 7, walk: 1`; dance = `armsOut: 1` or `up`.
- **Animals:** `ox(x, y, s, ph, walk, p, dir)`, `tiger(x, y, s, t, p, dir)`, `fish(x, y, s, t, p, col)`, `bird(x, y, s, t, p)`.
- **Scenery:** `hut`, `tree`, `palm`, `sun(x, y, r, p, t)`, `moon`, `hills(y, p)`, `river(y, p, t, w, x0)`,
  `tarpa(cx, cy, R, t, p, s)` (the spiral dance), `chowk(x, y, size, p, t)` (wedding square + goddess), `boat`, `net`,
  `museum`, `eiffel`, `medal(x, y, r, p, t, lotus)`, `paperSheet(x, y, w, h, rot, p, fill)`.
- New stories need new motifs: build them from `line` + `dot` + `tri` and give each a `p`, like `hut`.

## 6. A scene
```js
function s8(t) {                                   // 1976: the National Award
  paintText('1976', 540, 300, 150, prog(t, A.y1976 - 0.1, 0.5), TH.hi, 'center', 10);
  person(400, 1390, 2.0, { p: prog(t, L(9) + 0.2, 0.6) });
  medal(660, 980, 52, prog(t, A.won - 0.3, 0.6), t);
}
const c8 = [[L(9) - 0.3, [540, 940, 1.0]], [A.won, [550, 1040, 1.08]]];
// SC: [L(9), s8, c8]; cues: [A.y1976 - 0.1, 'stamp', 0.5], [A.won - 0.3, 'sparkle', 0.4]
```
Cue types (`tools/mix.py`): whoosh slide pop plop gulp boing bubbles sizzle sparkle thud slam tock zip alarm inhale
heartbeat stamp scribble. Painting = `scribble` (with dur), years = `stamp`, honours = `sparkle`, each wipe = `whoosh`.

## 7. QA pitfalls (check these first)
- **Camera drift in a montage:** hold a key until ~0.4 s before the next subject, or the camera is halfway between
  pictures on the word.
- **Text cut off at the top:** zoom > 1.1 with cy > 1000 hides world y < ~300. Put scene text inside the framed area.
- **Reach targets:** `reachR` draws the arm wherever you point it. Keep the target within ~100·s of the shoulder,
  or the arm looks stretched; use a stick (`line(hand, tip)`) for longer reaches.
- **A scene wiped before it is seen:** the next scene's wipe starts 0.48 s before its line.
- **White on white:** in `festive` the fills sit under white lines; never fill a person's head.
