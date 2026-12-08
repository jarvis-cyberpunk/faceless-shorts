# Faceless Shorts

A Claude skill that makes narrated **faceless short videos** (YouTube Shorts, TikTok, Reels) entirely in code, on your
own computer: the script, an AI voice, word-synced captions, animation, sound effects and music, rendered to a 1080x1920
MP4. No AI video generator, no API keys and no per-video cost: everything runs locally and free.

You ask Claude for a topic and a style ("Make a Ukiyo-e short about the 47 Ronin"). Claude writes and fact-checks the
script, makes the voice, times every word, builds each scene in code, checks a contact sheet of the whole video and
renders the MP4. If you ask, it can also upload the finished short to YouTube through Zapier.

## Contents
1. [What you need](#what-you-need)
2. [Setup](#setup)
3. [How a video is made](#how-a-video-is-made)
4. [The styles](#the-styles)
5. [Using it on claude.ai: build the zips and upload them](#using-it-on-claudeai-build-the-zips-and-upload-them)
6. [Repository layout](#repository-layout)
7. [License](#license)

## What you need

**Claude:** one of these.
- **Claude Code** (the CLI, desktop app or IDE extension) on your computer. Needs a Claude Pro or Max plan, a Team or
  Enterprise seat, or an Anthropic API (Console) account. **This is the full experience:** every style renders here.
- **claude.ai with the skill uploaded** (paid plans with code execution turned on). Claude runs in its own online sandbox,
  not on your PC. It can plan, script and write the scene code there, but rendering needs the software below and may not
  work in that sandbox. Pulse 3D can't build new realistic people there either (that needs Blender on your PC).

**Software on the computer that renders** (`scripts/setup.sh` checks all of it and installs the Python part):

| software | version | used for |
|---|---|---|
| Node.js | 22 or newer (tested on 24.23) | runs the capture tool that drives Chrome |
| Google Chrome (or Chromium / Edge) | any recent (tested on 158) | draws every frame headless (canvas 2D and WebGL) |
| ffmpeg + ffprobe | any recent (tested on 9.1) | encodes the MP4, mixes audio, builds contact sheets |
| Python | 3.10 or newer (tested on 3.13) | the voice, word timings, sound mix |
| numpy, scipy, kokoro-onnx, faster-whisper | installed by setup (tested: 2.5, 1.18, 0.6.1, 1.2.1) | in a private env at `~/.faceless-shorts/venv` |
| Kokoro-82M voice model | downloaded by setup (~340 MB) | the narration voice (default `am_michael`) |
| Whisper small.en | downloaded by setup (~0.5 GB) | word-by-word timings for captions and cuts |
| Git (Git Bash on Windows) | any | the scripts are bash; on Windows they run in Git Bash |

Only for **Pulse 3D** new casts: Blender 4.2+ with the MPFB2 (MakeHuman) extension and asset packs
(`styles/pulse/example/tools/mh_cast.mjs` builds one realistic person per role). The example's three people are included.

**Hardware:** any computer that runs Chrome. A graphics card speeds up the 3D styles (Chrome draws on the GPU; encoding is
on the CPU). A 60-second short takes roughly 3-6 minutes to render. About 1 GB of disk for the models, plus your videos.

## Setup

1. Put the `faceless-shorts/` folder at `~/.claude/skills/faceless-shorts/` (or install the plugin).
2. Run the one-time setup. It is safe to re-run and prints **All set** when everything works:
   ```bash
   bash ~/.claude/skills/faceless-shorts/scripts/setup.sh
   ```
   What it does, step by step:
   - checks Node.js 22+, ffmpeg/ffprobe and Chrome, and tells you how to install anything missing
     (`winget install ffmpeg`, `brew install node`...);
   - finds Python 3.10+ (or uses `uv`) and builds a private env in `~/.faceless-shorts/venv`
     (`FACELESS_HOME` moves it);
   - installs numpy, scipy, kokoro-onnx and faster-whisper into that env, never into your system Python;
   - downloads the Kokoro voice to `~/.faceless-shorts/kokoro/` and Whisper small.en to the Hugging Face cache.
3. Check everything end to end. It renders a short clip of every style and prints **SELFTEST PASSED**:
   ```bash
   bash ~/.claude/skills/faceless-shorts/scripts/selftest.sh          # all styles
   bash ~/.claude/skills/faceless-shorts/scripts/selftest.sh ukiyoe   # one style
   ```
4. Optional: keep video projects on another drive with `FACELESS_PROJECTS`
   (Windows: `setx FACELESS_PROJECTS "E:\Videos\faceless-shorts"`; the default is `~/faceless-shorts/`).
5. Start a new Claude session and ask, for example: *"Make a Deep Dive 3D short: what happens if you crack your knuckles?"*

## How a video is made

```
your topic → script.json (facts, sources, one line per sentence, theme, voice, name pronunciations)
           → scripts/voice.py   Kokoro voice, local         → data/narration.wav
           → scripts/words.py   Whisper word timings, local → data/words.json
           → src/shots.js       every scene drawn in code, each cut, caption and sound placed on its word
           → tools/mix.py       procedural sound effects + music bed + voice → data/mix.wav
           → tools/capture.mjs  headless Chrome captures every frame → ffmpeg → the MP4
```
`scripts/new_video.sh` copies a style's example into a new project folder, so every video starts from a working one.
Claude checks a contact sheet of the whole video (and fixes overlaps, cut-off text and timing) before you see it.
Videos are 9:16, 30 fps, usually 45-70 seconds. Names Kokoro gets wrong go in a `"pronounce"` map in `script.json`.

## The styles

Each style folder has a **style sheet** (`style-sheet.png`: the look and its themes at a glance), a **style guide**
(`STYLE.md`: the rules Claude follows) and **a finished example project** (`example/`: renders as-is). The styles are
grouped the same way as the upload zips: similar styles together.

Each moving thumbnail is the real film. Every style tells the same two lines ("A tiny seed fell into the soil. Years
later, it was a tree."), so you can compare the looks side by side. Click a thumbnail or "preview" to get its 5-second
MP4 with sound (540×960, 9:16).

### Art and history (`faceless-shorts-art`)
<table>
<tr>
<td align="center" valign="top" width="25%">
<a href="previews/madhubani.mp4"><img src="previews/thumbs/madhubani.webp" width="180" alt="Madhubani preview"></a><br>
<b>01 · Madhubani</b><br>
<sub>Indian stories as a living Mithila folk painting: black outlines draw themselves, colour floods in</sub><br>
<sub>example: <i>The earthquake that revealed Madhubani</i></sub><br>
<sub><code>madhubani</code> · download: <a href="previews/madhubani.mp4">preview</a></sub>
</td>
<td align="center" valign="top" width="25%">
<a href="previews/warli.mp4"><img src="previews/thumbs/warli.webp" width="180" alt="Warli preview"></a><br>
<b>02 · Warli</b><br>
<sub>folk tales painted in white on a mud wall; triangle people walk and dance; fresh mud wipes each scene</sub><br>
<sub>example: <i>The boy who painted instead of speaking</i></sub><br>
<sub><code>warli</code> · download: <a href="previews/warli.mp4">preview</a></sub>
</td>
<td align="center" valign="top" width="25%">
<a href="previews/miniature.mp4"><img src="previews/thumbs/miniature.webp" width="180" alt="Miniature preview"></a><br>
<b>03 · Miniature</b><br>
<sub>Indian court history as pages of a Mughal album: ink, colour, then gold; the page turns</sub><br>
<sub>example: <i>A promise kept in marble</i> (the Taj Mahal)</sub><br>
<sub><code>miniature</code> · download: <a href="previews/miniature.mp4">preview</a></sub>
</td>
<td align="center" valign="top" width="25%">
<a href="previews/ukiyoe.mp4"><img src="previews/thumbs/ukiyoe.webp" width="180" alt="Ukiyo-e preview"></a><br>
<b>04 · Ukiyo-e</b><br>
<sub>Japanese legends as woodblock prints: key block, colour blocks, bokashi skies, a great wave between prints</sub><br>
<sub>example: <i>The 47 Ronin</i></sub><br>
<sub><code>ukiyoe</code> · download: <a href="previews/ukiyoe.mp4">preview</a></sub>
</td>
</tr>
<tr>
<td align="center" valign="top" width="25%">
<a href="previews/shadow-puppet.mp4"><img src="previews/thumbs/shadow-puppet.webp" width="180" alt="Shadow Puppet preview"></a><br>
<b>05 · Shadow Puppet</b><br>
<sub>myths on a lit shadow screen: jointed cut-out puppets, light through punched patterns</sub><br>
<sub>example: <i>How Ganesha got his elephant head</i></sub><br>
<sub><code>shadow-puppet</code> · download: <a href="previews/shadow-puppet.mp4">preview</a></sub>
</td>
</tr>
</table>

Coming next in this group: Ink Wash, Paper Cut-out, Stained Glass.

### Explainers (`faceless-shorts-explainers`)
<table>
<tr>
<td align="center" valign="top" width="25%">
<a href="previews/inside-out.mp4"><img src="previews/thumbs/inside-out.webp" width="180" alt="Inside Out preview"></a><br>
<b>06 · Inside Out</b><br>
<sub>flat 2D x-ray explainers</sub><br>
<sub>example: <i>What if you swallow gum?</i></sub><br>
<sub><code>inside-out</code> · download: <a href="previews/inside-out.mp4">preview</a></sub>
</td>
<td align="center" valign="top" width="25%">
<a href="previews/breakdown.mp4"><img src="previews/thumbs/breakdown.webp" width="180" alt="Breakdown preview"></a><br>
<b>07 · Breakdown</b><br>
<sub>myth-vs-fact infographics on graph paper: headlines, stamps, charts, dot people</sub><br>
<sub>example: <i>Where did 10,000 steps come from?</i></sub><br>
<sub><code>breakdown</code> · download: <a href="previews/breakdown.mp4">preview</a></sub>
</td>
<td align="center" valign="top" width="25%">
<a href="previews/blueprint.mp4"><img src="previews/thumbs/blueprint.webp" width="180" alt="Blueprint preview"></a><br>
<b>08 · Blueprint</b><br>
<sub>how things work, as an engineering drawing that plots itself</sub><br>
<sub>example: <i>Why does a pressure cooker whistle?</i></sub><br>
<sub><code>blueprint</code> · download: <a href="previews/blueprint.mp4">preview</a></sub>
</td>
<td align="center" valign="top" width="25%">
<a href="previews/stick-story.mp4"><img src="previews/thumbs/stick-story.webp" width="180" alt="Stick Story preview"></a><br>
<b>09 · Stick Story</b><br>
<sub>stick-figure survival steps</sub><br>
<sub>example: <i>What if the power went out for 3 days?</i></sub><br>
<sub><code>stick-story</code> · download: <a href="previews/stick-story.mp4">preview</a></sub>
</td>
</tr>
<tr>
<td align="center" valign="top" width="25%">
<a href="previews/whiteboard.mp4"><img src="previews/thumbs/whiteboard.webp" width="180" alt="Whiteboard preview"></a><br>
<b>10 · Whiteboard</b><br>
<sub>"why does..." explainers drawn live in marker, an eraser between scenes</sub><br>
<sub>example: <i>Why onions make you cry</i></sub><br>
<sub><code>whiteboard</code> · download: <a href="previews/whiteboard.mp4">preview</a></sub>
</td>
<td align="center" valign="top" width="25%">
<a href="previews/chalkboard.mp4"><img src="previews/thumbs/chalkboard.webp" width="180" alt="Chalkboard preview"></a><br>
<b>11 · Chalkboard</b><br>
<sub>school-science explainers drawn live in chalk on a green board</sub><br>
<sub>example: <i>Why hot tea goes cold so fast</i></sub><br>
<sub><code>chalkboard</code> · download: <a href="previews/chalkboard.mp4">preview</a></sub>
</td>
</tr>
</table>

### Stories (`faceless-shorts-stories`)
<table>
<tr>
<td align="center" valign="top" width="25%">
<a href="previews/comic.mp4"><img src="previews/thumbs/comic.webp" width="180" alt="Comic preview"></a><br>
<b>12 · Comic</b><br>
<sub>true stories as comic-book pages: halftone panels, balloons, ZOOM! sound words</sub><br>
<sub>example: <i>The dog walk that invented Velcro</i></sub><br>
<sub><code>comic</code> · download: <a href="previews/comic.mp4">preview</a></sub>
</td>
<td align="center" valign="top" width="25%">
<a href="previews/pixel.mp4"><img src="previews/thumbs/pixel.webp" width="180" alt="Pixel Art preview"></a><br>
<b>13 · Pixel Art</b><br>
<sub>a true story played as a video game: 3D pixel diorama, side view or retro 8-bit</sub><br>
<sub>example: <i>The candy bar that invented the microwave</i></sub><br>
<sub><code>pixel</code> · download: <a href="previews/pixel.mp4">preview</a></sub>
</td>
<td align="center" valign="top" width="25%">
<a href="previews/anime.mp4"><img src="previews/thumbs/anime.webp" width="180" alt="Anime preview"></a><br>
<b>14 · Anime</b><br>
<sub>heartfelt true stories as a TV-anime short: cel shading, painted skies, rain and petals</sub><br>
<sub>example: <i>The dog who waited</i> (Hachiko)</sub><br>
<sub><code>anime</code> · download: <a href="previews/anime.mp4">preview</a></sub>
</td>
<td align="center" valign="top" width="25%">
<a href="previews/paper-atlas.mp4"><img src="previews/thumbs/paper-atlas.webp" width="180" alt="Paper Atlas preview"></a><br>
<b>15 · Paper Atlas</b><br>
<sub>history in cut paper and maps</sub><br>
<sub>example: <i>How one bakery burned down London</i></sub><br>
<sub><code>paper-atlas</code> · download: <a href="previews/paper-atlas.mp4">preview</a></sub>
</td>
</tr>
</table>

### 3D (`faceless-shorts-3d`)
<table>
<tr>
<td align="center" valign="top" width="25%">
<a href="previews/deep-dive.mp4"><img src="previews/thumbs/deep-dive.webp" width="180" alt="Deep Dive 3D preview"></a><br>
<b>16 · Deep Dive 3D</b><br>
<sub>Zack D. Films-like "what happens if..." body and science explainers</sub><br>
<sub>example: <i>What happens if you hold your breath?</i></sub><br>
<sub><code>deep-dive</code> · download: <a href="previews/deep-dive.mp4">preview</a></sub>
</td>
<td align="center" valign="top" width="25%">
<a href="previews/night-file.mp4"><img src="previews/thumbs/night-file.webp" width="180" alt="Night File 3D preview"></a><br>
<b>17 · Night File 3D</b><br>
<sub>unsolved mysteries and true crime in dark 3D rooms</sub><br>
<sub>example: <i>The man who jumped out of a plane</i> (D.B. Cooper)</sub><br>
<sub><code>night-file</code> · download: <a href="previews/night-file.mp4">preview</a></sub>
</td>
<td align="center" valign="top" width="25%">
<a href="previews/tall-tale.mp4"><img src="previews/thumbs/tall-tale.webp" width="180" alt="Tall Tale 3D preview"></a><br>
<b>18 · Tall Tale 3D</b><br>
<sub>funny true stories: flat cartoon people in a sunny 3D town</sub><br>
<sub>example: <i>The girl who was mailed to grandma</i></sub><br>
<sub><code>tall-tale</code> · download: <a href="previews/tall-tale.mp4">preview</a></sub>
</td>
<td align="center" valign="top" width="25%">
<a href="previews/upgrade-ladder.mp4"><img src="previews/thumbs/upgrade-ladder.webp" width="180" alt="Upgrade Ladder 3D preview"></a><br>
<b>19 · Upgrade Ladder 3D</b><br>
<sub>an invention's history as one 3D object that upgrades step by step</sub><br>
<sub>example: <i>From a log to an electric bike</i></sub><br>
<sub><code>upgrade-ladder</code> · download: <a href="previews/upgrade-ladder.mp4">preview</a></sub>
</td>
</tr>
</table>

### Pulse (`faceless-shorts-pulse`)
<table>
<tr>
<td align="center" valign="top" width="25%">
<a href="previews/pulse.mp4"><img src="previews/thumbs/pulse.webp" width="180" alt="Pulse 3D preview"></a><br>
<b>20 · Pulse 3D</b><br>
<sub>the body over time with a realistic cast: a scan turns a person into an amber hologram, a time ribbon, live meters; also comedy skits</sub><br>
<sub>example: <i>What happens if you stop drinking water?</i> · skit: <code>styles/pulse/skits/wet-floor/</code></sub><br>
<sub><code>pulse</code> · download: <a href="previews/pulse.mp4">preview</a></sub>
</td>
</tr>
</table>

To see any style quickly, open its `style-sheet.png`, or render a few frames of its example:
`node tools/capture.mjs frames review/f "4,20"` inside `styles/<style>/example/`.

## Using it on claude.ai: build the zips and upload them

claude.ai accepts a skill of at most **30 MB unzipped, 200 files and a 1024-character description**. All styles together
are far bigger, so `build_upload.py` splits the skill into five themed skills, one zip each.

```bash
python build_upload.py            # from the last commit (unfinished work is left out)
python build_upload.py --staged   # from what is staged with git add
```
The zips and a `README.md` saying which zip carries which styles go to
`E:/Youtube/Claude/projects/plugins/skill-builds/` (give a path as the last argument to change it).

What the build does:
- puts each style in its group (the `GROUPS` table at the top of the script; a new style must be added there, or the
  build stops and says so);
- stores files that several styles share once per zip, and `new_video.sh` puts them back in every new project;
- gives each zip its own `SKILL.md`: its own name, only its styles, and a note saying which other zip has the rest;
- in the zip copies only (never your files): scales textures inside 3D models to 1024 px, stores model normals, UVs and
  skin weights in a compact form three.js reads directly, and scales reference pictures to 1600 px;
- checks every claude.ai rule before writing (name, description, files, size, `SKILL.md` header, shared files), then
  opens each zip again to make sure it's complete.

To install on claude.ai: **Customize → Skills / Plugins → Upload**, choose a zip, then **Upload**. Do this for each zip
you want. Remove older faceless-shorts skills first so Claude doesn't see the same style twice. Code execution must be
turned on in your settings for skills to run.

## Repository layout

```
README.md               this file
LICENSE                 MIT
build_upload.py         builds the claude.ai upload zips
previews/<style>.mp4    a 5-second preview of each style (not part of the skill or the zips)
previews/thumbs/        the moving thumbnails shown above (animated WebP)
faceless-shorts/        the skill itself
  SKILL.md              what Claude follows: intake, the steps, which style for which story
  README.md             the short readme that ships inside the skill
  LICENSE               MIT
  scripts/              setup.sh, selftest.sh, new_video.sh, voice.py, words.py, estimate.py, vocals.py (+ recorded laughs)
  styles/<style>/       style-sheet.png, STYLE.md, example/ (a complete project: script.json, src/, data/, tools/, fonts/)
```

## License

MIT (`LICENSE`). Videos you make with it are yours. Bundled fonts, three.js and the voice models keep their own free
licenses. If a video uses the Pulse people or the recorded laughs, credit their authors
(`styles/pulse/example/assets/people/credits.json`, `scripts/laughs/CREDITS.txt`).
