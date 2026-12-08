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
grouped the same way as the upload zips: similar styles together. Each **▶ clip** is a 5-second preview in `previews/`:
every style tells the same two lines ("A tiny seed fell into the soil. Years later, it was a tree."), so you can compare
the looks side by side.

### Art and history (`faceless-shorts-art`)
| style | what it looks like | example | preview |
|---|---|---|---|
| **Madhubani** `madhubani` | Indian stories as a living Mithila folk painting: black outlines draw themselves, colour floods in | *The earthquake that revealed Madhubani* | [▶ clip](previews/madhubani.mp4) |
| **Warli** `warli` | folk tales painted in white on a mud wall; triangle people walk and dance; fresh mud wipes each scene | *The boy who painted instead of speaking* | [▶ clip](previews/warli.mp4) |
| **Miniature** `miniature` | Indian court history as pages of a Mughal album: ink, colour, then gold; the page turns | *A promise kept in marble* (the Taj Mahal) | [▶ clip](previews/miniature.mp4) |
| **Ukiyo-e** `ukiyoe` | Japanese legends as woodblock prints: key block, colour blocks, bokashi skies, a great wave between prints | *The 47 Ronin* | [▶ clip](previews/ukiyoe.mp4) |
| **Shadow Puppet** `shadow-puppet` | myths on a lit shadow screen: jointed cut-out puppets, light through punched patterns | *How Ganesha got his elephant head* | [▶ clip](previews/shadow-puppet.mp4) |

Coming next in this group: Ink Wash, Paper Cut-out, Stained Glass.

### Explainers (`faceless-shorts-explainers`)
| style | what it looks like | example | preview |
|---|---|---|---|
| **Inside Out** `inside-out` | flat 2D x-ray explainers | *What if you swallow gum?* | [▶ clip](previews/inside-out.mp4) |
| **Breakdown** `breakdown` | myth-vs-fact infographics on graph paper: headlines, stamps, charts, dot people | *Where did 10,000 steps come from?* | [▶ clip](previews/breakdown.mp4) |
| **Blueprint** `blueprint` | how things work, as an engineering drawing that plots itself | *Why does a pressure cooker whistle?* | [▶ clip](previews/blueprint.mp4) |
| **Stick Story** `stick-story` | stick-figure survival steps | *What if the power went out for 3 days?* | [▶ clip](previews/stick-story.mp4) |
| **Whiteboard** `whiteboard` | "why does..." explainers drawn live in marker, an eraser between scenes | *Why onions make you cry* | [▶ clip](previews/whiteboard.mp4) |
| **Chalkboard** `chalkboard` | school-science explainers drawn live in chalk on a green board | *Why hot tea goes cold so fast* | [▶ clip](previews/chalkboard.mp4) |

### Stories (`faceless-shorts-stories`)
| style | what it looks like | example | preview |
|---|---|---|---|
| **Comic** `comic` | true stories as comic-book pages: halftone panels, balloons, ZOOM! sound words | *The dog walk that invented Velcro* | [▶ clip](previews/comic.mp4) |
| **Pixel Art** `pixel` | a true story played as a video game: 3D pixel diorama, side view or retro 8-bit | *The candy bar that invented the microwave* | [▶ clip](previews/pixel.mp4) |
| **Anime** `anime` | heartfelt true stories as a TV-anime short: cel shading, painted skies, rain and petals | *The dog who waited* (Hachiko) | [▶ clip](previews/anime.mp4) |
| **Paper Atlas** `paper-atlas` | history in cut paper and maps | *How one bakery burned down London* | [▶ clip](previews/paper-atlas.mp4) |

### 3D (`faceless-shorts-3d`)
| style | what it looks like | example | preview |
|---|---|---|---|
| **Deep Dive 3D** `deep-dive` | Zack D. Films-like "what happens if..." body and science explainers | *What happens if you hold your breath?* | [▶ clip](previews/deep-dive.mp4) |
| **Night File 3D** `night-file` | unsolved mysteries and true crime in dark 3D rooms | *The man who jumped out of a plane* (D.B. Cooper) | [▶ clip](previews/night-file.mp4) |
| **Tall Tale 3D** `tall-tale` | funny true stories: flat cartoon people in a sunny 3D town | *The girl who was mailed to grandma* | [▶ clip](previews/tall-tale.mp4) |
| **Upgrade Ladder 3D** `upgrade-ladder` | an invention's history as one 3D object that upgrades step by step | *From a log to an electric bike* | [▶ clip](previews/upgrade-ladder.mp4) |

### Pulse (`faceless-shorts-pulse`)
| style | what it looks like | example | preview |
|---|---|---|---|
| **Pulse 3D** `pulse` | the body over time with a realistic cast: a scan turns a person into an amber hologram, a time ribbon, live meters; also comedy skits | *What happens if you stop drinking water?* · skit: `styles/pulse/skits/wet-floor/` | [▶ clip](previews/pulse.mp4) |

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
previews/<style>.mp4    a 5-second clip of each style's example (not part of the skill or the zips)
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
