# Worked example: "Careful, the Floor Is Wet" (comedy skit, 30 s)

Three people, no narrator, in the `shop` room. Copy these two files over a new Pulse project to rebuild it, or read them
as the reference for any dialogue skit. Everything it uses is in the style's engine (`example/src/core/`).

What it shows, and where to look:

| technique | where |
|---|---|
| three speakers, a voice each, name tags in their colour | script.json `voices`, `speakers`, each line's `who` |
| walking to a spot, round a counter, tiptoeing | script.json `act`: `walk` / `tiptoe` with `to` |
| slapstick slips (squeak, thud, camera shake) | `slip` beats; shots.js `ST.shake` inside `frame()` / `fixed()` |
| sounds that match the acting (laugh, tsk, hm?) | `laugh`, `eyeRoll`, `doubleTake` beats → `ST.sounds` → `cue()` |
| a laugh placed in the pause before the laugher's line | line 4 `act` `"at": -2.3` + line 3 `"gap": 2.3` |
| faces on a word (smug, confused, happy) | `{ "who", "face", "on": "<word>", "dur" }` beats |
| shot kinds: wide, medium, close, face | shots.js `frame(..., { kind, who, az, move: 'push' })` |
| fixed cameras, pans, push-in / pull-out | shots.js `fixed(t, lerpV(from1, from2, eio(lt / d)), lookAt, fov)` |
| a side angle for a fall (the gag plays in one shot) | S04 (Maya), S08 (Sam) |
| front-on camera that follows a person (laugh) | S05: built from Jo's position and the direction she faces |
| top-down on people lying down | S11 / S13: `fixed(..., [-1, 0, 0])` (camera `up`) |
| a prop added to a room (the puddle) | top of shots.js |

Rebuild it:

```bash
bash scripts/new_video.sh pulse wet-floor --dir <projects folder>
cp styles/pulse/skits/wet-floor/script.json <project>/script.json
cp styles/pulse/skits/wet-floor/shots.js   <project>/src/shots.js
cd <project>
node tools/mh_cast.mjs script.json          # builds maya / jo / sam (needs the MakeHuman toolchain, see STYLE.md)
scripts/py scripts/voice.py . && scripts/py scripts/words.py .     # dialogue + the laugh / tsk / hm sounds
node tools/capture.mjs check && node tools/capture.mjs cues && python tools/mix.py .
node tools/render_parts.mjs renders/wet-floor.mp4
```

description.txt holds the title, hashtags and the credits this video needs (clothing authors, the recorded laugh).
