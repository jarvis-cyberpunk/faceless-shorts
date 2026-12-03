# Breakdown: editorial infographic explainers, 9:16

Calm, clever, "let me show you the real numbers". A series-style explainer that looks like a page of notes come to
life: two grounds (light / dark), tall condensed headlines with one accent line, cards with hard shadows, rubber stamps,
report cards and bar charts, and little characters. Three **themes** share one engine (`script.json` `"theme"`):

| theme | look | sheet |
|---|---|---|
| `notebook` | graph paper `#F4F2EC` / navy `#141B2D`, **cobalt** `#2F5BEA` accent, **dot people** (round body, stick limbs), **highlighter** subtitles, **folder-tab + sticky-note** header | `style-sheet.png` |
| `classic` | plain cream `#ECE3D0` / black `#1B1916`, orange `#EA4A1E` accent, **Mo & Mia** mascots (bean bodies; Mo: bowler hat + handlebar mustache, Mia: hair bun + accent bow), mono subtitle box, thin-rule header | `style-sheet-classic.png` |
| `midnight` **(default)** | purple on black: near-black `#0E0B14` / deep plum `#24133D`, **violet** `#8B5CF6` accent (lilac `#A98BFF` on plum), **hot-pink** `#FF5FA2` stamps, dot grid, dot people, **Unbounded + Space Grotesk**, violet **pill** subtitles (key word on a white chip), pill header | `style-sheet-midnight.png` |

**`midnight` options** (`script.json` `"themeOptions"`, all optional; the defaults are the look above):
`font`: `"A"` Unbounded + Space Grotesk (default) · `"B"` Archivo Black + JetBrains Mono ·
`second`: `"plum"` (default, every shot dark) · `"lavender"` (a light `#EDE6FA` page for the second ground) ·
`glow`: `false` (default) · `true` a soft violet glow behind the content ·
`pop`: `true` (default, hot-pink stamps) · `false` (violet stamps). Example: `"theme": "midnight", "themeOptions": { "second": "lavender" }`.
In midnight the two grounds are main + plum, so the light / dark flip becomes a near-black / plum flip: same rules.
Wide fonts are drawn smaller automatically (`headScale`), so the same headline sizes fit in every theme.
**People in any theme:** `"themeOptions": { "people": "mo" }` (or `"dot"`, or `"pawn"` for the old game pawns) swaps the characters
without changing anything else.

Recolour any theme with `"accent": "#12A150"` (the darker / lighter / on-ink shades are derived). Default to
`midnight`: it's this channel's own look (`notebook` is the light alternative). `classic` sits close to an existing editorial-astrology channel's look, so use
it only when the user asks for it. Pick an accent with enough contrast on both grounds (mid-dark saturated colours
like cobalt, green #12A150, magenta #C2185B, teal #00897B, purple #6A3DE8; not yellow or pastel).
Example to study and copy: `example/` = **WHERE DID 10,000 STEPS COME FROM?** (43 s, 13 shots, midnight theme; set `"theme": "notebook"` to see the light look).
Best for: myths vs facts, "the real reason X", numbers / rules / systems explained (health guidelines, money, astrology
systems, sports rules, how scores or rankings work), and any channel that runs as numbered episodes.

## 1. The look (rules from the sheet: do not break them)
- **Two grounds, one accent.** Each shot is either **paper** (ink text) or **ink** (paper text). Flip the ground to
  mark a new beat: the question, the twist, the data. The **accent** is the ONLY loud colour: the key headline line,
  the key bar, stamps, the "now" item. On ink shots use `acc(true)` (a brighter tint, so it keeps its contrast); `headline`
  does this for you. `tan` is the quiet second tone (people, fills), `muted` small print, `white` inside cards, `sun` for
  warm icons (sun, coins), `marker` the highlighter yellow. All live in `lib.js` `THEMES`; never hard-code a hex in shots.
- **Flat print look.** Flat fills, 6 px outlines in the ground's ink, a **hard offset shadow** under cards (no blur),
  no gradients, no glow, no photos.
- **Type does the work.** Every shot has a **headline**: Anton (Unbounded in midnight), ALL CAPS, 130-190 px, 1-2 lines, the second (or the
  key) line in the accent (`'*LINE'`). Everything small (labels, axis ticks, the header, subtitles) is **IBM Plex Mono** (Space Grotesk in midnight).
- **People** (`K.person`): dot people in notebook and midnight, **Mo** in classic (a bean with a bowler hat whose band is the
  accent, and a big handlebar mustache; the mouth only peeks out under it for `o` and `grin`, and the tips droop for `worried` / `flat`).
  **Women: pass `fem: true`** to any person. Classic draws **Mia** (hair with a top bun, an accent bow, lashes, rosy cheeks, her
  mouth always shows); dot people get lashes + an accent bow. Mix men and women in every crowd (about half and half).
  Dot eyes, a simple mouth. They react (nod, hop, worry, wave), never talk. `K.mustache(x, y, w, color, curl)` draws the mustache alone.
- **Series frame on every frame:** the header (`series` + `episode`; notebook: a folder tab + a sticky note reading
  `EP. 02` / topic; classic: text either side of a thin rule; midnight: two outlined pills). The end card lists episodes (done ✓ / now in accent / next).
- Mood: smart, a little cheeky (stamps like "OFFICIAL?", "MARKETING"), never shouty. Calm camera.

## 2. Format
- **1080x1920, 30 fps, 30-50 s.** Lead silence 0.45 s, outro 1.1 s (in `script.json`).
- **Story shape:** the claim everyone believes (hook, big number) → "but where did it come from?" (ink) → the real
  origin, revealed piece by piece → the name / definition card → "so what does the science / data say?" (ink) → the
  data board (table, bars, ranges) → the verdict, stamped → **the real rule** + episode list (loops to the next episode).
- **One line = one shot = one cut** (a data board may hold 2 lines, like S11). Shots 2-4.5 s. Within a shot, build it
  up: headline first, then the board, then each piece **on its word** (`Wd`). The cut itself is a hard cut with a tiny
  settle; no flashes, no whooshy zooms.
- **Narration:** conversational, a friend who read the paper so you don't have to. Short questions as turns ("Over
  sixty?"). Kokoro `am_michael` x1.0 (or `bm_george` for documentary, `af_heart` warm female). Numbers spelled as said.
- **Language:** the voice and Whisper are English. For Hindi / Hinglish, record it yourself (`words.py --audio`), or use
  captions-only (`estimate.py`); captions and headlines can be any language the fonts cover (Latin script).

## 3. Captions (the subtitle box)
`script.json` line: `{ "text": "So ten thousand isn't wrong. It's just marketing.", "caps": "So ten thousand | isn't *wrong. | It's just *marketing." }`
- `|` splits the line into subtitles (2-6 words, sentence case, keep punctuation); `*` marks an accent word (optional,
  at most one per subtitle). Caps may show digits ("in *1965,") where the voice says words.
- A subtitle appears on its first spoken word and stays until the next. It's chosen by its FIRST word, searched after
  the previous subtitle's last word, so start each subtitle on a real spoken word.
- notebook: Inter Black 58 px, ink text on a yellow highlighter stroke that wipes in (same on both grounds).
  classic: Plex Mono 46 px in a flat box (ink box on paper shots, paper box on ink shots).
  midnight: Space Grotesk 52 px, white text in a violet pill that pops in; the `*` word sits on a white chip.
  All centred at y 1585 (`CAP`).
- Without `caps`, lines split at commas then into <= 5-word chunks: fine for drafts.

## 4. Engine map (`example/`)
| file | gives you |
|---|---|
| `script.json` | title, **series**, **episode** (`"EP. 02 / Topic"`), **theme** (`notebook` · `classic` · `midnight`), **themeOptions** (midnight only), **accent** (`"#hex"` or `""`), handle (optional), voice, speed, lead, outro, gap, music, sources, lines |
| `src/shots.js` | **the per-video file**: the shot list + sound cues |
| `src/core/kit.js` | the component zoo (below) |
| `src/core/lib.js` | `W H FPS`, `THEMES`, live palette `C` + theme `TH` (`setTheme`), `ground(dark)`, `acc(dark)`, fonts `head(px)` `mono(px, weight)` `sans(px)`, `clamp lerp seg eo eio eob rnd enter`, `rr circle ell line fillAll text textW` |
| `src/core/timing.js` | `L(i)` line start, `Le(i)` line end, `Wd(word, line)` word start (prefix match, throws if missing), `T.dur` |
| `src/core/captions.js` | subtitle chunking + the box (`CAP` = position/size) |
| `src/main.js` | boot, ground per shot, calm camera, header bar, subtitle, fades, `window.OP` for capture |
| `tools/capture.mjs` | `check` · `cues` · `sheet` · `frames` · `video [start end] [--draft]` · `preview` |
| `tools/mix.py` | voice + music bed (ducked) + procedural effects → `data/mix.wav` |
| `fonts/` | Anton, IBM Plex Mono Bold + Medium, Inter Black (all SIL OFL) |

## 5. The component zoo (`kit.js`, `import * as K`)
`p` = entrance progress 0..1; pass `enter(lt, at, dur)` so the piece lands at shot time `at` (e.g. `Wd('lab', 3) - st`).
`dark: true` on a component = it sits on an ink shot (outlines turn paper).
**Type** `K.headline(['NOT WRONG.', '*JUST MARKETING.'], y, { p, size, dark, x, align, maxW })` lines rise in one by one,
long lines shrink to fit 940 px; `*LINE` = whole line in the accent, `*word` inline = that word · `K.label(str, x, y, size, color, align)` mono caps ·
`K.number(n, x, y, size, color)` big Anton number with commas (animate `n` to count).
**Cards** `K.card(x, y, w, h, { p, dark, fill, rot, accent })` centred, hard shadow, pops in · `K.pill(str, x, y, size, { p, fill, fg })`
· `K.stamp(str, x, y, size, rot, p)` rubber stamp in the accent, slams in from 2x (put it on paper or ink, never on the accent colour) ·
`K.tick(x, y, s, p, color)` / `K.cross(x, y, s, p, color)` drawn stroke by stroke · `K.arrow(x1, y1, x2, y2, p, color, w)`.
**Page** `K.page(dark)` (main.js draws it: ground + graph paper) · `K.header(series, episode, dark)` (main.js).
**People & icons** `K.person(x, y, s, { tone: paper|tan|accent|ink, mood: smile|grin|o|worried|flat, p, bob, lean, dark, dot, wave })`
(x, y = where it stands; s 1 ≈ 230 px tall; `wave` 0..1 raises an arm (dot people, Mo, Mia); `fem: true` a woman; `K.pawn` is the same function) · `K.disc(x, y, r, { fill, mood, speck, rays, dark })` round face icon (sun, moon,
coin, planet) · `K.face(x, y, r, mood)` · `K.pedometer(x, y, s, { value })` · `K.flask` · `K.book` · `K.doc(x, y, s, { mark })`
(a study / file card) · `K.footsteps(x1, y1, x2, y2, n, p, color)` · `K.confetti(x, y, lt, alpha, spread)`.
**Data** `K.bars(x, y, w, h, vals, { labels, tops, hi: Set, p, dark })` (x, y = bottom-left; bars grow in turn) ·
`K.range(x, y, w, min, max, a, b, { p, ticks, fmt, dark })` a scale with an accent band · `K.table(x, y, w, rows, { title, p, dark })`
report card, rows `{ name, val, max, right, hot }` fill in one by one · `K.episodes(items, x, y, w, { p })` end-card list `{ ep, title, state }`.
New topic = new components: add them to kit.js in the same look (flat fill, 6 px ink outline, hard shadow if it's a
card, accent only for the key part), document them here, and check them full size.

## 6. A shot
```js
const st = cut(12), wrong = Wd('wrong', 12) - st, mk = Wd('marketing', 12) - st;
add({ id: 'S12', at: st, note: 'tick on "wrong", MARKETING stamp on "marketing"',   // dark: true for an ink shot
  draw(lt) {                                                     // pure function of time: no state between frames
    K.headline(['NOT WRONG.'], 280, { p: enter(lt, 0, 0.45), size: 150 });
    K.headline(['*JUST MARKETING.'], 430, { p: enter(lt, mk - 0.1, 0.45), size: 150 });
    K.pedometer(540, 900, 0.95, { value: '10,000', p: enter(lt, 0.05) });
    K.tick(850, 700, 1.6, enter(lt, wrong, 0.35), C.ink);
    if (lt > mk) K.stamp('MARKETING', 540, 1300, 120, -0.08, enter(lt, mk, 0.22));
  } });
cue(st, 'whoosh'); cue(st + wrong, 'scribble'); cue(st + mk + 0.05, 'stamp');
```
The ground is filled for you (main.js). `cam` = the point the camera pushes toward; `zoom` = push over the shot
(0.025 default: keep it calm). **Layout bands:** header 0-150 · headline 200-500 · board 550-1480 · subtitle 1530-1640.

**Sound cues** `cue(t, type, { gain, dur })`: `whoosh` (every cut) · `pop` (a card / label / pill appears) · `stamp`
(a stamp lands) · `scribble` (a tick, cross or plateau line is drawn) · `tock` (counters, soft, in a row) · `slide`
(dur, a bar or band sweeps) · `boing` (a comic beat) · `thud` · `slam` · `sparkle` · `zip` · `alarm` (and the rest of
mix.py's list). Music: `bed` (light) or `tension` for darker topics.

## 7. QA pitfalls (check these first)
- A stamp on an accent-coloured object (unreadable) → stamps go on paper or ink, never on the accent colour.
- Accent text on an ink shot written with `C.accent` (too dark on navy) → use `acc(true)`.
- A frame that only looks right in one theme → check new components in all three: set `"theme": "classic"` / `"midnight"` in a copy and look.
- Midnight: text on a light card or the pedometer screen written with `C.ink` (near-white there) → use `C.onPaper`; on an `ink`-filled pill use `C.onInk`.
- A headline running to the edges → keep lines short; `headline` shrinks lines over 940 px, but 2 short lines read better.
- Pieces popping before their word → every reveal uses `enter(lt, Wd(...) - st)`; nothing appears before it's said.
- Two shots in a row on the same ground for a new beat → flip `dark` on the question / twist / data shots.
- Anything inside the subtitle band (y 1530-1640) or touching the header rule (y 128).
- Made-up numbers on a chart → bars show a SHAPE unless the source gives values; say so in the label if it's illustrative.
- A subtitle starting on a repeated word ("in") → it's matched after the previous subtitle, but check `capture.mjs check`.
