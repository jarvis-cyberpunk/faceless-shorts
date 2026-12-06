# Ukiyo-e: Japanese history and legends as woodblock prints, 9:16

Each scene is a **woodblock print being pulled**. Every shape is printed block by block: the black key block presses
first, then each colour block lands and slips into register. The prints have bokashi skies (a band of deep blue
fading to the horizon), flat colour, bold key lines and paper grain over everything. Samurai stand in profile with
topknots, hakama and two swords. Titles go in cartouches, the coloured slips with a red tab, and red seals stamp
down. Between scenes **a great wave** sweeps across, carrying the old print away and leaving the next. Captions sit on
a matching slip. All code: canvas 2D, our own figures and buildings, one font (Caladea Bold, Apache 2.0).

Four **themes** share one engine (`script.json` `"theme"`). `style-sheet.png` shows all four on the same moments.

| theme | look | best for |
|---|---|---|
| `edo` **(default)** | cream paper, Prussian-blue bokashi skies, black key lines, red and ochre | samurai and Edo history, legends, most Japanese stories |
| `night` | indigo night skies, glowing lanterns, a pale moon | ghost stories (yurei, yokai), raids, secrets, tense moments |
| `sumi` | ink and grey wash with one red accent | serious or tragic history, Zen, swordsmen, war |
| `sakura` | pale pink skies, spring green, falling petals | love stories, gentle tales, festivals, seasons, children's stories |

**Ask the theme at intake** as one quick multiple-choice question: put the theme that fits the story first (by the
"best for" column) marked recommended, then two or three others; if the user skips it, use the recommended one.
Compare without editing: `QS="&theme=night" node tools/capture.mjs frames review/f "4,19.6"` (`?theme=` overrides).

Example to study and copy: `example/` = **THE 47 RONIN** (66 s, 13 lines, 12 prints, edo):
- 1701: Edo castle under Fuji. In the gold hall, Kira mocks young Asano.
- Asano draws his sword and the print floods red on "death".
- Asano kneels in white under falling blossom. 300 samurai lose their crests and become ronin.
- Kira walks free over a bridge in a sudden shower.
- Oishi plays the drunk in a tea house while spies behind the shoji give up.
- The seasons turn over Fuji.
- A snowy night in 1703: 47 ronin in raid coats gather, and a red seal stamps "47".
- The gate bursts, and a woodshed door slides open on Kira. At dawn they cross a bridge to the grave.
- The Shogun's scroll and seal. 47 graves at Sengaku-ji, incense smoke, and the end: "LOYALTY".
- There are ~70 sound cues.

Best for: Japanese history and legends (samurai, ninja, shoguns, Hokusai, Hachiko), folk tales and ghost stories,
loyalty and honour stories, travel and seasons in Japan, Chinese and Korean tales told in the same print language.
Not for tech explainers (use Blueprint) or Indian stories (use Miniature, Madhubani or Warli).

## 1. The look (do not break these)
- **Key block, then colour blocks.** Draw every shape with `block(path, fill, p)`. The black outline presses at
  p 0-0.2, then the colour lands 0.25-0.6 and slides 16 px into register. Fills are flat, and depth comes from
  overlapping and from the bokashi sky, not from shading.
- **Bokashi skies:** `sky(y0, y1)` gives a dark band at the top fading to the horizon. Dawn gets `dawn()`; night
  comes from the theme (`TH.night`) or from `sky(y0, y1, 1)`.
- **Profile people.** `samurai()` draws a white face, a topknot (or Kira's tall `eboshi` hat), a crest on the
  chest, hakama and two swords. Raid coats (`raid: true`) are black with white sawtooth. Heroes are s 1.7-2.9,
  crowds s 0.5-1.0.
- **Two registers:** a band of gold mist (`mist(y)` in shots.js) splits a print into "here" and "then". Use
  camera keys to move from one register to the other.
- **The wave:** each new print starts 0.08 s before its line. The wave crosses in 0.6 s (`WAVE` in main.js), so a
  print's last word must land ≥ 0.7 s before the next line.
- **Cartouches and seals, not floating text:** `cartouche(text, x, y, size, p)` and `seal(text, x, y, size, p)`.
- **Use theme colours, never hex**, for anything that should change with the theme: `TH.robes`, `TH.hakama`,
  `TH.sky`, `TH.ground`, `TH.prussian`, `TH.gold`, `TH.red`, `TH.plaster`, `TH.tile`.

## 2. Format
- **1080x1920, 30 fps, 45-70 s.** Lead 0.5 s, outro ~2.4 s.
- **Story shape:** the place and the year (title cartouche + castle and Fuji) → the insult or the wrong → the
  sentence → the waiting (seasons) → the night of action (snow, lanterns, a seal with the number) → the cost → the
  graves or the legend today, ending on one word.
- **Act on the words** with `Wd(word, line)`. A cartouche arrives 0.1 s before its word, a seal 0.15 s before, and a
  sword is raised on "drew".
- **Narration:** a calm storyteller, past tense, short sentences. Kokoro `am_michael` x1.0. Write numbers as digits.
  Put the names in `"pronounce"`. The example's map: Edo `ˈɛdoʊ`, Asano `ɑːsˈɑːnoʊ`, Kira `kˈiːɹə`, Oishi
  `oʊˈiːʃi`, Sengakuji `sɛŋɡˈɑːkuːdʒi`, ronin `ɹˈoʊnɪn`, Shogun `ʃˈoʊɡən`, sake `sˈɑːkeɪ`, samurai `sˈæmʊɹaɪ`.
  The swap also covers "Kira's" and "Shogun's".

## 3. Captions
A slip (`TH.capBg`, a black frame, a red tab on the left) at screen y 1650-1770. Caladea Bold 60 px, in chunks of
≤ ~18 characters, with the spoken word in `TH.hi`; `*word` in `caps` is always lit. Keep printed action above screen
y ~1620.

## 4. Engine map (`example/`)
| file | gives you |
|---|---|
| `script.json` | title, **theme**, voice, speed, lead, outro, gap, music, **pronounce**, sources, lines (+ caps) |
| `src/shots.js` | **the per-video file**: `A` (word times), `mist`, `hall`, one function + camera keys per print, `SC`, cues, shots |
| `src/core/kit.js` | themes, the press (`block`), paper grain, skies and weather, nature, buildings, samurai, cartouches, seals, the wave, captions |
| `src/core/timing.js` | `L(i)`, `Le(i)`, `Wd(word, line)`, `T.dur` |
| `src/main.js` | boot, draws each print under its camera, the wave, paper over, caption, fades |
| `tools/capture.mjs` · `tools/mix.py` | check / cues / frames / video · the soundtrack |

## 5. The kit (`src/core/kit.js`)
- **The press:** `block(path, fill, p, { lw, reg })`, `stroke(pts, w, p, col)`, `dot`, `fadeIn`, `bg(col)`, `P2`,
  and `mix(a, b, k)`.
- **Sky and weather:** `sky(y0, y1, night)`, `dawn(y0, y1, k)`, `ground(y, col)`, `water(y0, y1, t, p)`,
  `snow(t, amount)`, `rain(t, amount)` (Hiroshige's sudden shower), `petals(t, amount)`.
- **Nature:** `fuji(x, y, s, p)`, `pine(x, y, s, p, dir)`, `sakuraTree(x, y, s, p, t)`.
- **Buildings:** `roof(x, y, w, h, p)` (upturned eaves), `castle`, `wall(x0, x1, y, h, p)`, `gate(x, y, s, p, open)`,
  `shed(x, y, s, p, open)`, `bridge(x0, x1, y, rise, p)`, `lantern(x, y, s, lit, t)`, `grave`, `smoke`,
  `scroll(x, y, w, h, p)` (pretend brush writing).
- **People:** `samurai(x, y, s, { dir, robe, hakama, crest, raid, white, pose: 'stand' | 'seiza', bow, walk, ph,
  hand: 'down' | 'forward' | 'up' | 'raise' | 'cup' | 'point' | 'bow' | 'grip' | 'knee' | 'pray' | [lx, ly],
  sword: angle, swords, hat: 'eboshi' | 'band', fan, cup, old, p })`. It returns `{ hand, head }` in world space.
- **Text:** `cartouche(text, x, y, size, p, { tab })`, `seal(text, x, y, size, p)` and `ink(text, x, y, size, p)`.

## 6. A print
```js
function s6(t) {                                   // a snowy night in 1703: 47 of them gather
  sky(-400, 1100, 1); ground(1200, mix(TH.snow, '#B8C2D6', 0.3)); lantern(540, 1250, 1.2, 1, t);
  const pg = prog(t, A.n47 - 0.6, 1.6); for (let i = 0; i < 47; i++) if (i / 47 < pg) samurai(80 + (i % 12) * 84, 1330 + Math.floor(i / 12) * 150, 0.7, { raid: true, hat: 'band' });
  snow(t, 1); cartouche('1703', 540, 330, 66, prog(t, A.y1703 - 0.1, 0.4), { tab: false }); seal('47', 540, 560, 170, prog(t, A.n47 - 0.15, 0.5));
}
const c6 = [[L(6) - 0.6, [540, 900, 1.1]], [A.n47 - 0.4, [540, 1080, 1.05]]];
// cues: [A.y1703 - 0.1, 'stamp', 0.5], [A.n47 - 0.15, 'slam', 0.5]
```
Cue types (`tools/mix.py`): whoosh slide pop plop gulp boing bubbles sizzle sparkle thud slam tock zip alarm inhale
heartbeat stamp scribble. Cartouches = `stamp`, seals = `slam`, the wave = `whoosh`, a sword = `zip` + `whoosh`,
incense = `sizzle`.

## 7. QA pitfalls (check these first)
- **Cartouches cut off by a camera move:** a register change at zoom 1.2 moves ~800 px. Fade the top register's
  cartouches out first (multiply p by `1 - prog(t, move - 0.6, 0.3)`).
- **Text over buildings:** keep cartouches and seals in the sky, above roofs (a gate at y 1000, s 1.2 has its roof
  top at ~460).
- **An unknown `hand` preset breaks the frame** (`Cannot read properties of undefined`). Use a listed preset or a
  point.
- **Figures in a shed or behind a door:** clip to the opening (see the woodshed in s7) or they show through the
  closed door.
- **Gore:** keep violence off the page. A raised blade, a red flood, a wrapped bundle and a seal tell it.
