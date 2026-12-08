# Faceless Shorts: a free Claude skill

Narrated faceless shorts (YouTube Shorts, TikTok, Reels) made 100% in code on your own computer: script, AI voice,
word-synced captions, animation, sound effects and music, rendered to MP4. No AI video, no API keys, no credits.

**Styles** (each has a style sheet, a style guide and a finished example video project)
1. **Deep Dive 3D** (flagship): Zack D. Films-like 3D "What happens if…?" explainers. Example: *What happens if you hold your breath?*
2. **Night File 3D**: unsolved mysteries and true crime in dark 3D rooms. Example: *The man who jumped out of a plane* (D.B. Cooper).
3. **Inside Out**: flat 2D x-ray explainers. Example: *What if you swallow gum?*
4. **Stick Story**: stick-figure survival steps. Example: *What if the power went out for 3 days?*
5. **Paper Atlas**: history in cut paper and maps. Example: *How one bakery burned down London*.
6. **Tall Tale 3D**: funny true stories, flat 2D cartoon people in a sunny 3D world. Example: *The girl who was mailed to grandma*.
7. **Breakdown**: infographic explainers on graph-paper pages (condensed headlines, stamps, charts, dot people, highlighter subtitles) for myth-vs-fact and episode series; three themes (purple-on-black midnight by default, notebook, classic) and any accent colour. Example: *Where did 10,000 steps come from?*
8. **Pulse 3D**: body explainers told against a clock: a scan sweep turns a real person into an amber hologram, a time ribbon and live body meters. Example: *What happens if you stop drinking water?* Also dialogue comedy skits with a realistic acting cast (faces, walks, slips, laughs with sound, a voice per person). Worked example: `styles/pulse/skits/wet-floor/`.
9. **Comic**: true stories as narrated comic-book pages: halftone panels that slam in, caption boxes, balloons and ZOOM! / AHA! sound words, with characters acting it out. Example: *The dog walk that invented Velcro*.
10. **Pixel Art**: true stories played as a video game in pixels, with an RPG dialog box typing the narration, +1 popups, ITEM GET! and GAME CLEAR! screens. Three looks: a 3D pixel diorama with a moving camera (default), a sharp 2D side view, or a retro 8-bit synthwave world (plus a 4-green handheld theme). Examples: *The candy bar that invented the microwave* (diorama / side view), *The dog walk that invented Velcro* (retro).
11. **Anime**: heartfelt true stories as a TV-anime short: cel-shaded people and animals, painted skies, golden hour, rain, snow and cherry petals, title and place cards, an eye shot and a season montage; a warm grainy `film` theme too. Example: *The dog who waited* (Hachiko).
12. **Blueprint**: how things work, drawn as an engineering drawing that plots itself line by line: section cuts, callouts, moving gauges, stamps, and a pull-back to the whole sheet. Five themes: classic white-on-blue, whiteprint, patent, night CAD and neon. Example: *Why does a pressure cooker whistle?*
13. **Madhubani**: Indian stories painted as a living Mithila folk painting: bold black outlines that draw themselves, colour that floods in, fish, peacocks and suns that move, panel after panel of a painted scroll. Three themes: bharni (filled colour), kachni (black-and-red line) and lal (a red mud wall). Example: *The earthquake that revealed Madhubani*.
14. **Shadow Puppet**: myths and folk tales played on a lit shadow screen: jointed cut-out puppets on sticks, light shining through punched patterns, giant blurred shadows that walk up to the cloth, a flickering lamp. Four themes: tholu (coloured leather, the default), lamp (black on amber), lace (gold-edged filigree) and paper (paper-cuts on a sunset). Example: *How Ganesha got his elephant head*.
15. **Warli**: village and folk stories painted in white on a mud wall: every line paints itself, triangle-bodied people walk, dance and paint, and a band of fresh mud washes each scene away. Four themes: festive (colour fills, the default), geru (white only), indigo and night (charcoal). Example: *The boy who painted instead of speaking* (Jivya Soma Mashe).
16. **Miniature**: Indian court history as pages of a Mughal album: every shape is traced in fine ink, then washed with colour and gold; profile courtiers, elephants and monuments rising in scaffolding; the page turns between scenes. Four themes: mughal (the default), pahari, rajput and persian. Example: *A promise kept in marble* (the building of the Taj Mahal).
17. **Ukiyo-e**: Japanese history and legends as woodblock prints: the key block presses, then each colour block slips into register; bokashi skies, samurai in profile, snow and blossom, cartouches and red seals, and a great wave between prints. Four themes: edo (the default), night, sumi and sakura. Example: *The 47 Ronin*.
18. **Whiteboard**: "why does…" explainers drawn live on a whiteboard: a felt marker draws every outline with the marker on its tip, colour goes in solid with shading, highlights and real detail, hand-written labels and arrows, an eraser sweeps the board between scenes. Example: *Why onions make you cry*.
19. **Chalkboard**: "why does…" explainers drawn live in chalk on a green school chalkboard: a chalk stick draws every outline, grainy dusty lines with a soft glow, colour hatched in diagonal strokes (the default) or rubbed in solid with blended shading (the real look), a felt duster wipes between scenes. Example: *Why hot tea goes cold so fast*.
20. **Cel Anime 80s**: quiet true stories and cozy facts as an 80s TV-anime cel: painted sunset skies, snowfields and skylines, objects with one hard shade and a rim of sunset light, star glints on the key words, snow, steam and film grain; people seen small from behind or front-on with 80s model-sheet faces, who can also talk in their own voices (lip-synced dialogue skits) and turn to any angle, 3/4, profile or back, while the camera circles them; chrome titles, a grey freeze-frame for the twist, a slow city-pop music bed. Example: *The station kept open for one girl?*
21. **Upgrade Ladder 3D**: an invention's whole history as one 3D object that upgrades step by step ("But… it fails. So, you add…"), a faceless wooden mannequin as you, a clean studio and product-film camera. Example: *From a log to an electric bike*.

**How it works**
script.json → Kokoro voice (local, free) → Whisper word timings (local, free) → shots drawn in code, each cut and caption
placed on its word → procedural sound + music → headless Chrome captures every frame → ffmpeg renders the MP4.
Claude checks a contact sheet of the whole video before you ever see it.
Optional: when you ask, Claude uploads the finished short to your YouTube channel through Zapier (it confirms title, visibility and category first).

**Needs:** Claude Code (or Claude with a linked computer), Node.js 22+, ffmpeg, Google Chrome, Python 3.10+, ~1 GB for the
voice and Whisper models. Claude installs what's missing.

**Windows:** run the scripts in Git Bash (installed with Git for Windows; Claude Code uses it already).

**Install:** put this folder at `~/.claude/skills/faceless-shorts/`, then run `bash scripts/setup.sh` (prints "All set")
and `bash scripts/selftest.sh` (prints "SELFTEST PASSED"). Start a new session and ask:
"Make a Deep Dive 3D short: what happens if you crack your knuckles?"
Projects go to `~/faceless-shorts/` by default; to keep them on another drive, set `FACELESS_PROJECTS` (Windows: `setx FACELESS_PROJECTS "E:\Videos\faceless-shorts"`).

**Layout:** `SKILL.md` (what Claude follows) · `scripts/` (setup, selftest, new_video, voice, words, estimate, vocals) ·
`styles/<style>/` (`style-sheet.png`, `STYLE.md`, `example/` = a complete project that renders as-is).

**License:** MIT (`LICENSE`). Free to use in your videos.
