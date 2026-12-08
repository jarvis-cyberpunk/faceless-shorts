---
name: faceless-shorts
description: Make narrated faceless YouTube Shorts / TikToks / Reels in code, locally: free local AI voice, word-synced captions, $0. Styles: Deep Dive 3D ("what happens if" body/science), Night File 3D (mysteries, true crime), Inside Out (flat 2D x-ray explainers), Stick Story (survival steps), Paper Atlas (history, maps), Tall Tale 3D (funny true stories), Breakdown (myth-vs-fact infographics), Pulse 3D (the body over time: "what happens if you stop X for N days"), Comic (true stories as comic-book pages), Pixel Art (a true story as a retro video game), Anime (heartfelt true stories), Blueprint (how things work, engineering drawings), Madhubani (Indian folk-painting stories), Shadow Puppet (myths, fables), Warli (folk tales), Miniature (Mughal history), Ukiyo-e (Japanese legends), Whiteboard ("why does X happen" explainers drawn live in marker), Chalkboard (school-science explainers drawn live in chalk), Cel Anime 80s (heartfelt true stories and cozy facts as an 80s TV-anime cel), Upgrade Ladder 3D (an invention's evolution, "from a log to an e-bike"). Use whenever someone wants a faceless short, a Zack D. Films style video, a mystery, survival, history, funny true story, myth-vs-fact, "how X works" or "how X was invented" short, or a video in one of these styles, even from just a topic. Can also upload to YouTube via Zapier when asked.
---

# Faceless Shorts

You make a finished vertical short from a topic: script, voice, word-synced captions, animated shots, sound and
music, rendered to MP4. **Everything is code**: canvas drawing, headless Chrome capture, ffmpeg, a local Kokoro voice,
local Whisper word timing, numpy sound. No AI images or video, no API keys, no credits.
`SKILL` = the folder this file is in. Projects live in `$FACELESS_PROJECTS/<short-name>/` (default `~/faceless-shorts/`;
if the user keeps their videos on another drive, set the `FACELESS_PROJECTS` environment variable once and never write projects to the default).

| style | what it makes | length · aspect |
|---|---|---|
| **Deep Dive 3D** `deep-dive` | the flagship, Zack D. Films-like: sculpted 3D people in sunlit sets, glowing x-ray bodies, camera journeys through blood vessels, shallow focus. "What happens if…?" body and science | 30-45 s · 9:16 |
| **Night File 3D** `night-file` | unsolved mysteries / true crime: dark 3D places with one light, faceless people (the subject glows red), typewriter dates, case-file inserts | 30-45 s · 9:16 |
| **Inside Out** `inside-out` | flat 2D "What happens if…?" explainer: a simple hero, x-ray cutaways, bold 1-3 word captions, punchy cuts | 25-40 s · 9:16 |
| **Stick Story** `stick-story` | "What would you do if…?" survival steps: stick people with acting eyes, flat rooms day/night, gold step cards | 30-45 s · 9:16 |
| **Paper Atlas** `paper-atlas` | history in cut paper: parchment maps, crimson routes, gold date ribbons, period figures | 30-45 s · 9:16 |
| **Tall Tale 3D** `tall-tale` | funny true stories: flat 2D cartoon people (big round heads, ink outlines) acting in a sunny 3D small-town world, camera always moving, one-word captions | 40-60 s · 9:16 |
| **Breakdown** `breakdown` | infographic explainer as a page of notes: graph paper / navy pages, tall condensed headlines with one accent line, cards, rubber stamps, bar charts and report cards, dot people, highlighter subtitles, an episode tab. Themes `midnight` (default: purple on black, pill subtitles) · `notebook` · `classic`, any accent colour | 30-50 s · 9:16 |
| **Pulse 3D** `pulse` | "what happens if…" over time: a real person scanned into an amber hologram (solid organs inside), a time ribbon (HOUR 8 → DAY 3), live body meters, macro blood and cell worlds, coral alerts | 30-60 s or 60-180 s · 9:16 |
| **Comic** `comic` | a true story as a printed comic page: ink outlines, halftone dots, panels that slam in on their words, a camera gliding panel to panel, yellow caption-box subtitles, balloons, ZOOM! / AHA! sound words, characters who act it out. Ten themes: `golden` (default) · `noir` · `pop` · `pulp` · `sunday` · `clear` · `manga` · `katha` (Indian) · `neon` · `sepia` | 35-50 s · 9:16 |
| **Pixel Art** `pixel` | a true story played as a video game, in pixels: an RPG dialog box that types the narration, a player card, HUD counters, +1 popups, NEW QUEST! / ITEM GET! / GAME CLEAR! screens. Looks `diorama` (default: a 3D room of pixel-textured blocks with sprite people and an orbiting camera) · `sidescroll` (a sharp 2D side view that pans) · `retro` (8-bit synthwave world, themes `synthwave` · `gameboy`) | 35-50 s · 9:16 |
| **Anime** `anime` | a heartfelt true story as a TV-anime short: cel-shaded people and animals (one hard shadow, a rim of light), painted skies with big clouds, golden hour / rain / snow / cherry petals, bloom and lens flare, a title card, place cards, an eye shot, emotion marks, a season montage with a rolling year, fansub captions. Themes `tv` (default) · `film` (a warm, grainy memory) | 35-50 s · 9:16 |
| **Blueprint** `blueprint` | how a thing works, drawn as an engineering drawing that plots itself: a section cut with hatched walls, callouts, dimension lines, moving gauges and thermometers, stamps; the camera glides down one tall sheet and pulls back at the end. Themes `classic` white-on-blue (default) · `whiteprint` · `patent` · `nightcad` · `neon`. Two examples: a pressure cooker (short) and a Moon landing (extended, `--look moon`) | 35-60 s or 60-180 s · 9:16 |
| **Madhubani** `madhubani` | an Indian story painted as a living Mithila folk painting: a tall scroll of panels with the triangle border, bold black double outlines that draw first, colour that floods in, fish-scale and dot patterns, swimming fish, peacocks, suns, lotuses and profile people with the big eye; the camera glides panel to panel. Themes `bharni` filled colour (default) · `kachni` black-and-red line · `lal` on a red mud wall. Example: the 1934 earthquake that revealed Madhubani | 45-90 s · 9:16 |
| **Shadow Puppet** `shadow-puppet` | a myth or folk tale played on a lit shadow screen: jointed cut-out puppets on sticks with punched-through patterns, a flickering lamp, giant blurred shadows that step up to the cloth and turn sharp, scene changes by dipping the lamp, cut-out word cards held up on sticks, captions on a carved wooden board. Themes `tholu` coloured leather, Andhra (default) · `lamp` black on amber · `lace` gold-edged filigree on blue · `paper` paper-cuts on a sunset. Example: how Ganesha got his elephant head | 45-70 s · 9:16 |
| **Warli** `warli` | a village or folk story painted in white rice-paste lines on a mud wall: every line paints itself, people are a circle and two triangles with stick limbs, they walk, dance and paint, the Tarpa dancers turn, painted years and names, a band of fresh mud washes each scene away. Themes `festive` mud with ochre, red, green fills (default) · `geru` white only · `indigo` · `night` charcoal. Example: Jivya Soma Mashe, the boy who painted instead of speaking | 45-70 s · 9:16 |
| **Miniature** `miniature` | Indian court history as pages of a Mughal album: a gold-vine margin, every shape traced in fine ink then washed with flat colour and gold, profile courtiers with a halo for the emperor, elephants, monuments that rise in scaffolding, years and names in plaques, the page turns to the next painting. Themes `mughal` (default) · `pahari` · `rajput` · `persian`. Example: the building of the Taj Mahal | 45-70 s · 9:16 |
| **Ukiyo-e** `ukiyoe` | Japanese history and legends as woodblock prints: the black key block presses, then each colour block slips into register; bokashi skies, paper grain, samurai in profile, snow, rain and blossom, cartouches and red seals, a great wave carries each print away. Themes `edo` (default) · `night` · `sumi` · `sakura`. Example: the 47 Ronin | 45-70 s · 9:16 |
| **Whiteboard** `whiteboard` | a "why does…" explainer drawn live on a whiteboard: a felt marker draws every outline stroke by stroke with the marker on its tip, colour goes in solid with shading, highlights and real detail (finished illustrations, not doodles), a quiet marker hiss, hand-written titles and labels with arrows, the camera pushes in on each part, an eraser sweeps the board between scenes, captions with a marker underline. Example: why onions make you cry | 30-60 s · 9:16 |
| **Chalkboard** `chalkboard` | a "why does…" explainer drawn live in chalk on a green school chalkboard in a wooden frame: a chalk stick draws every outline with the stick on its tip, grainy dusty lines with a soft glow, two looks: hatch (default: outlines + colour hatched in diagonal chalk strokes) or real (solid chalk with blended shade, highlights and detail), a faint chalk scratch, hand-written labels and arrows, a felt duster wipes between scenes. Example: why hot tea goes cold so fast | 30-60 s · 9:16 |
| **Cel Anime 80s** `cel-anime-80s` | a true story or cozy fact as an 80s TV-anime background cel: soft painted dusk / night / dawn skies, snowfields and skylines, power poles, objects as cels (ink line, flat colour, one hard shade, a rim of sunset light, glossy highlights), star glints on key words, steam, snow, film grain; people small from behind, or front-on 80s model-sheet faces (laugh, cry, shock) for emotion beats, or a dialogue skit where they talk in their own voices (lip sync, name tags, listeners react, run, point, reach); people turn to any angle (3/4, profile, back) and the camera can circle them; chrome titles, a grey freeze-frame with speed lines for the twist, a slow city-pop bed. Example: the station kept open for one girl? | 45-60 s · 9:16 |
| **Upgrade Ladder 3D** `upgrade-ladder` | an invention's evolution as one 3D object that upgrades on screen: "But…" it fails, "So, you…" one new part drops in, "This is the…" stage card; a faceless wooden mannequin is you, a clean grey-blue studio, macro / top-down / hero camera, documentary subtitles up top | 60-180 s (native) or 45-60 s · 9:16 |

Which style: body / health / science "what happens if" → **Deep Dive 3D** (or **Inside Out** for a lighter, faster 2D
look) · creepy, unexplained, true crime, "this happened in 1971" → **Night File 3D** · survival, life hacks, "here's what
you do" → **Stick Story** · a historical event, "how X happened" → **Paper Atlas** · a funny or clever true story, a con, a loophole, "this guy did X" → **Tall Tale 3D**. · a myth vs fact, "where did this rule come from", numbers or a system explained, an episode series → **Breakdown** · the body over time, "what happens if you stop / don't X for N days" → **Pulse 3D** · an invention or discovery story, "the man who...", a true tale with a hero moment → **Comic** (or **Pixel Art** for a playful retro-game telling: quests, collecting, trial and error, gaming and tech) · a true story with feeling (loyalty, friendship, a long wait, a kindness, an animal, time passing) → **Anime** · how a machine, gadget or everyday object works, "why does X do Y" → **Blueprint** · an Indian story: history, a festival's origin, a folk tale, an inspiring artist, village or women's story → **Madhubani** · a myth, legend, fable or folk tale acted out by characters → **Shadow Puppet** · an Indian village, tribal or folk story, a rural hero, a children's fable → **Warli** · Mughal, Rajput or Persian history, an emperor or queen, how a monument was built, a court tale → **Miniature** · a Japanese story: samurai, a legend, a ghost tale, Hokusai or Hachiko → **Ukiyo-e** · "why does X happen", a simple science, body or money fact explained step by step, a life tip → **Whiteboard** (or **Chalkboard** for a classroom, school-science feel) · a quiet true story with feeling (a goodbye, a long wait, a place that closed, a kindness), nostalgia, Japan, a cozy "why does…" about rain, sunsets, trains or cities at night, a short family/friends skit told in dialogue → **Cel Anime 80s** · how a machine got to be what it is, "from a barrel to a submarine", an invention's evolution step by step → **Upgrade Ladder 3D**. If it isn't obvious, ask once.

Each style = `styles/<style>/style-sheet.png` (the look in one image, drawn by the style's own code) + `STYLE.md` (the rules + the engine manual) +
`example/` (a complete project that renders as-is). **Read the style's STYLE.md in full before planning.**

## 0. First use on a computer
`bash SKILL/scripts/setup.sh` until it prints **All set** (checks Node 22+, ffmpeg, Chrome; builds `~/.faceless-shorts/venv`;
downloads the Kokoro voice ~340 MB and Whisper small.en ~0.5 GB). Install anything missing the free, official way, and ask
before anything that needs a password. Then `bash SKILL/scripts/selftest.sh` must print **SELFTEST PASSED**: open the
contact sheet and clip it names and look at them.

## 1. Intake (ONE message, defaults filled in)
Ask only what's unknown, all at once: topic (or "you pick 3 ideas"), a link to a short whose format they like (optional),
length: **short** 30-60 s (default) or **extended short** 60-180 s (a timeline across several places), voice (`SKILL/scripts/py SKILL/scripts/voice.py --list`; default `am_michael`), voiceover mode:
**AI voice** (default) · **their own recording** (they record after seeing the script; `words.py --audio`) ·
**captions-only** (no voice yet; `estimate.py`), music (built-in bed · none · their own royalty-free file), end line / handle.
If the chosen style has looks or themes, ask that as one quick multiple-choice question in the same message, default
first: **Pixel Art** → `diorama` 3D (default) · `sidescroll` 2D · `retro`; **Breakdown** → `midnight` (default) · `notebook` · `classic`; **Comic** → the theme that fits the story first (its STYLE.md "best for" column: Indian history → `katha`, crime → `noir`, sci-fi → `neon`...), then 2-3 others; **Madhubani** → `bharni` filled colour (default) · `kachni` line · `lal` red wall; **Shadow Puppet** → the theme that fits first (its STYLE.md "best for" column: Indian myth → `tholu` (default), legend or ghost story → `lamp`, fairy tale → `lace`, bedtime fable → `paper`), then 2-3 others; **Warli** → the theme that fits first (`festive` default for most stories, a plain white classic look → `geru`, calm or water → `indigo`, spooky → `night`); **Miniature** → the theme that fits first (`mughal` default for Mughal history and monuments, love stories, poets or Krishna → `pahari`, Rajput valour and forts → `rajput`, Persian and Arabian tales → `persian`); **Ukiyo-e** → the theme that fits first (`edo` default, ghosts or a night raid → `night`, tragic or Zen → `sumi`, love or seasons → `sakura`).
"Just go" = the defaults. **Blueprint** is the exception: don't ask, pick the theme that fits the story (rules in its
STYLE.md: old invention → `patent`, high-tech / space → `nightcad`, modern gadgets → `neon`, buildings / clean design → `whiteprint`,
everyday machines → `classic`) and name the pick in the plan in one line so the user can swap it.

## 2. The plan (ONE screen, then wait)
Show: title · the full narration, one line per cut, with its caption chunks (`WHAT IF *YOU | SWALLOW *GUM?`) · the shot list,
one line each (what we see, what moves, which word it lands on) · new components you'll add to the kit, if any · facts and
their sources. Ask **"Build it?"** and wait.

**Script rules.** Write it the way a person actually talks to a friend: full, flowing sentences with connecting words
("Well,", "where", "but", "so", "which means"), not a list of short caption-like statements. ~2.7 words per second: ~90-160 words for a short (30-60 s), ~160-480 for an extended short (60-180 s).
**A line is a CUT, not a sentence**: split each sentence into 1-3 lines at natural pauses (commas, "and", "where"), so
the picture changes every 1.5-3.5 s while the voice keeps flowing (voice.py speaks each whole sentence in one pass).
Shape: hook question, then escalation, a myth or surprise, a twist ("but if you…"), a punchy last line that loops.
Write numbers as they're said ("seven"). Read it out loud in your head: if it sounds like captions, rewrite it.
Original writing only: take a format you like, never another creator's script or shots. Every fact is checked against a
reliable source (list them in `script.json` "sources"). Health topics: accurate, no gore, no scary misinformation.

## 3. Build
1. `bash SKILL/scripts/new_video.sh <style> <short-name> [--look <look>]` copies the example into `$FACELESS_PROJECTS/<short-name>/`
   (`--look` for a style with several looks, e.g. `pixel ... --look sidescroll`).
2. Write `script.json` (lines + caps + gaps; see STYLE.md).
3. Timing: `SKILL/scripts/py SKILL/scripts/voice.py <proj>` then `SKILL/scripts/py SKILL/scripts/words.py <proj>`
   (own recording: `words.py <proj> --audio their.m4a`; captions-only: `estimate.py <proj>`).
4. Rewrite `src/shots.js`: one shot per line (or two for long lines), each placed with `cut(i)` and its key moments on
   words with `Wd('word', line)`. Reuse the kit (`src/core/kit.js`); add new components there, in the style's look.
5. In the project: `node tools/capture.mjs check` (must say CHECK OK) → `node tools/capture.mjs cues` →
   `SKILL/scripts/py tools/mix.py .` → QA (section 4) → `node tools/capture.mjs video renders/<name>.mp4`.
   Iterating on one shot: `node tools/capture.mjs frames review/f "4.2,4.6"` and look.

## 4. QA: never show a frame you haven't looked at
`node tools/capture.mjs sheet review/all.jpg 0.5 10` (a frame every 0.5 s, time-stamped) and read the whole sheet, then key
frames full size. For every frame ask:
- **Does it make sense?** One visual mode per shot: if the body is x-ray, ALL of it is x-ray (no shirt sleeves on an x-ray
  body). Props move with whatever holds them (gum stays in the hand until the hand reaches the mouth). Nothing appears before
  its cause.
- **Does it match the narration at that moment?** The picture changes just before its line; reveals land on their word.
- **Is anything colliding?** Moving things never cross labels, pills, the caption zone (y 1250-1550) or each other by accident.
- **Captions:** 1-3 words, exactly one yellow word, spelled right, on the word being said, readable on a phone.
- **Style sheet:** only the palette, flat shapes, x-ray views in cyan, danger in red.
- **Sound:** voice clear over the music; effects soft (no harsh ticks or beeps).
Fix, re-render the sheet, re-check. Tell the user what you caught and fixed.

## 5. Deliver
Open the MP4 for the user. Also give: a share copy if > 35 MB (`ffmpeg -i in.mp4 -c:v libx264 -crf 21 -preset slow -c:a aac
-b:a 160k -movflags +faststart share.mp4`), the best cover frame (`capture.mjs frames`), a title, a caption and 5-8 hashtags.
For own-recording mode, also give them the script with each line's timing to read against. Offer one round of precise changes
and re-render only what changed.

## 5b. Publish to YouTube via Zapier (only when the user asks to upload)
All calls are Code Mode tools: run them inside `execute` as `tools.zapier.*` (do not call them as normal tools). Validated once in a real upload; the values below are exact.

1. **Connect.** If `list_zapier_skills` has a saved skill for uploading, use it. Otherwise make sure the YouTube app is enabled:
   `discover_zapier_actions({ app: "YouTube" })` → `enable_zapier_action({ selected_api: "YouTubeV4CLIAPI", app_display_name: "YouTube", action: "upload_video" })`.
   If no connection exists yet, `manage_zapier_connections({ selected_api: "YouTubeV4CLIAPI" })` returns a connect URL for the user.
2. **Host the file.** The action's `video` / `thumbnail` params need a URL Zapier's servers can fetch; a local path is silently wrong.
   Put the MP4 on a temp host, in this order (all tested 2026-11-03; on Windows use `curl.exe`):
   - a. **litterbox** (1 h to 72 h expiry, up to 1 GB): `curl -F "reqtype=fileupload" -F "time=1h" -F "fileToUpload=@renders/<name>.mp4" https://litterbox.catbox.moe/resources/internals/api.php` → returns the direct URL as plain text.
   - b. **uguu.se** (about 3 h expiry, good for shorts under 35 MB): `curl -F "files[]=@renders/<name>.mp4" https://uguu.se/upload` → returns JSON; use `files[0].url` (the `d.uguu.se/...` link).
   - c. **catbox** (permanent, no expiry): same call as (a) without `-F "time=1h"`. Public forever, so only with the user's OK.
   - Skip these (verified broken 2026-11-03, don't waste retries): 0x0.st (uploads disabled), tmpfiles.org (link is a viewer page, not the raw file), gofile.io (raw download needs an account token), file.io (curl API redirects to its web app), bashupload.com, temp.sh (dead).
   - **Always verify** the URL before using it: `curl -sSI <url>` must return 200/206 with a video content-type. Never trust a host's JSON without checking.
   - Tell the user this puts their video on a public temp host that expires by itself.
3. **Confirm first.** This writes to the user's real channel, so confirm before executing: title, visibility (private / unlisted / public) and category.
   Resolve `category_id` with `inspect_zapier_actions({ tool_name: "youtube_upload_video", enum_property: "category_id" })` if needed.
   Comedy = 23 (default suggestion for Tall Tale and Deep Dive), Education = 27, Pets & Animals = 15.
4. **Upload.**
   `execute_zapier_write_action({ selected_api: "YouTubeV4CLIAPI", action: "upload_video", tool_name: "youtube_upload_video", params: { video: "<temp URL>", title, description (end it with #shorts), tags: [5-8 hashtags without #], category_id: "23", privacy_status, made_for_kids: false, embeddable: true, notify_subscribers: true, default_language: "en", license: "youtube" } })`
5. **Report.** The result contains `id`; the link is `https://www.youtube.com/watch?v=<id>`. A vertical video of 60 s or less becomes a Short automatically (no extra field).
   Open the local file for the user (`tools.browser.preview({ path: "renders/<name>.mp4" })`) and give the YouTube URL in text. The in-app browser often fails to load youtube.com with ERR_ABORTED; that is not a failed upload.
6. **Thumbnails.** Unlisted uploads don't take a custom thumbnail through this action; offer the saved cover frame if the user later makes the video public.

## Adding a new style (when the user asks)
Make `styles/<new-style>/` with `style-sheet.png`, `STYLE.md` (same sections as Inside Out: look rules, palette, format,
engine/kit map, components, shot anatomy, cue types, QA pitfalls) and a complete `example/`. Copy Inside Out's
`tools/`, `index.html`, `src/main.js`, `src/core/{lib,timing,captions}.js`, then build the new look's kit and shots. The
shared scripts (voice, words, estimate, new_video, selftest) work unchanged. Add a row to the table above and run
`selftest.sh` until every style passes.

## 3D styles (Deep Dive, Night File, Tall Tale, Pulse, Upgrade Ladder)
They render real 3D with three.js in headless Chrome. With a graphics card it's fast and full quality. Without one
(a laptop without GPU acceleration, a cloud sandbox) render with `SOFTWARE_GL=1 QS='&res=0.6&aa=0&shadow=1024'
FPS=24` in front of `node tools/capture.mjs ...` (≈2 s per frame; tell the user the render time up front, run it in the
background, and QA with `sheet review/all.jpg 1 10` first). Their STYLE.md files list the 3D API.

## Never
Generate images or video with AI; spend the user's money or credits; upload to YouTube or any host without the user asking and confirming; copy another creator's script, shots or frames;
overwrite a user's project without asking; ship a frame you haven't looked at.
