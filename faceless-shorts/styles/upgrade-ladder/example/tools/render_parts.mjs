// Safe render for long videos: renders the film in parts, ONE AT A TIME (parallel renders stall Chrome), restarts a part
// whose output stops growing (a crashed / hung Chrome), joins the parts, lays the full mix.wav over them once
// (no audio seams), and checks the result for black frames.
//   node tools/render_parts.mjs renders/my-video.mp4            parts of 16 s
//   node tools/render_parts.mjs renders/my-video.mp4 --part 20 --stall 360 --tries 3 [--draft] [--from 32]
// --from: skip parts that start before this time (their files from an earlier run are reused).
// Prints RENDER OK <duration> when done; exits 1 when a part failed every try or black frames were found.
import fs from 'node:fs';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2), opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const VALUED = ['--part', '--stall', '--tries', '--from'], out = path.resolve(ROOT, args.find((a, i) => !a.startsWith('--') && !VALUED.includes(args[i - 1])) || 'renders/video.mp4');
const PART = +opt('--part', 16), STALL = +opt('--stall', 360) * 1000, TRIES = +opt('--tries', 3), FROM = +opt('--from', 0), DRAFT = args.includes('--draft');
const dir = path.join(path.dirname(out), 'parts'); fs.mkdirSync(dir, { recursive: true });
const probe = (f) => +spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], { encoding: 'utf8' }).stdout.trim();

// the film's length: data/cues.json (capture.mjs cues), else the mix / narration
let dur = 0;
try { dur = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/cues.json'), 'utf8')).duration; } catch { /* no cues */ }
for (const f of ['data/mix.wav', 'data/narration.wav']) if (!dur && fs.existsSync(path.join(ROOT, f))) dur = probe(path.join(ROOT, f));
if (!dur) { console.error('no length: run node tools/capture.mjs cues first'); process.exit(2); }

const size = (f) => { try { return fs.statSync(f).size; } catch { return -1; } };
function killTree(pid) {
  if (process.platform === 'win32') {
    spawnSync('taskkill', ['/F', '/T', '/PID', String(pid)], { stdio: 'ignore' });
    // headless Chrome can outlive its parent: stop the ones capture.mjs started (temp profile fs-chrome-*) and their ffmpeg
    spawnSync('powershell', ['-NoProfile', '-Command', "Get-CimInstance Win32_Process -Filter \"Name='chrome.exe' or Name='ffmpeg.exe'\" | Where-Object { $_.CommandLine -match 'fs-chrome|image2pipe' } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }"], { stdio: 'ignore' });
  } else { try { process.kill(-pid, 'SIGKILL'); } catch { try { process.kill(pid, 'SIGKILL'); } catch { /* gone */ } } }
}
function renderPart(a, b, file, log) {
  return new Promise((resolve) => {
    fs.rmSync(file, { force: true }); const L = fs.openSync(log, 'w');
    const p = spawn(process.execPath, [path.join(ROOT, 'tools/capture.mjs'), 'video', file, String(a), String(b), ...(DRAFT ? ['--draft'] : [])], { cwd: ROOT, stdio: ['ignore', L, L], detached: process.platform !== 'win32' });
    let last = '', still = Date.now(), stalled = false;
    const iv = setInterval(() => {
      const now = `${size(log)}:${size(file)}`;
      if (now !== last) { last = now; still = Date.now(); } else if (Date.now() - still > STALL) { stalled = true; clearInterval(iv); killTree(p.pid); }
    }, 10000);
    p.on('close', () => { clearInterval(iv); fs.closeSync(L); const txt = fs.readFileSync(log, 'utf8'); resolve(!stalled && /\.mp4 \(\d+ frames/.test(txt) && size(file) > 0); });
  });
}

const parts = []; for (let a = 0; a < dur - 0.01; a += PART) parts.push([+a.toFixed(3), +Math.min(dur, a + PART).toFixed(3)]);
const t0 = Date.now();
for (const [a, b] of parts) {
  const file = path.join(dir, `p${a}.mp4`), log = path.join(dir, `p${a}.log`);
  if (a < FROM && size(file) > 0) { console.log(`part ${a}-${b}: reused`); continue; }
  let ok = false;
  for (let k = 1; k <= TRIES && !ok; k++) {
    const s = Date.now(); ok = await renderPart(a, b, file, log);
    console.log(`part ${a}-${b}: ${ok ? 'done' : 'FAILED / stalled'} (try ${k}, ${((Date.now() - s) / 1000).toFixed(0)} s)`);
  }
  if (!ok) { console.error(`part ${a}-${b} failed ${TRIES} times; see ${log}. Re-run with --from ${a} to continue.`); process.exit(1); }
}
// join the pictures, then put the whole mix under them in one go
fs.writeFileSync(path.join(dir, 'list.txt'), parts.map(([a]) => `file 'p${a}.mp4'`).join('\n') + '\n');
const vid = path.join(dir, 'video-only.mp4');
spawnSync('ffmpeg', ['-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', path.join(dir, 'list.txt'), '-an', '-c', 'copy', vid], { stdio: 'inherit' });
const mix = path.join(ROOT, 'data/mix.wav');   // no mix yet: a silent track (players and uploads expect one)
spawnSync('ffmpeg', ['-y', '-v', 'error', '-i', vid, ...(fs.existsSync(mix) ? ['-i', mix] : ['-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=stereo']), '-map', '0:v', '-map', '1:a', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-c:v', 'copy', '-movflags', '+faststart', out], { stdio: 'inherit' });
const black = (spawnSync('ffmpeg', ['-i', out, '-vf', 'blackdetect=d=0.05:pix_th=0.06', '-an', '-f', 'null', '-'], { encoding: 'utf8' }).stderr.match(/black_start:[\d.]+ black_end:[\d.]+/g) || [])
  .filter((m) => +m.split(/[: ]/)[1] > 0.3 && +m.split(/[: ]/)[3] < dur - 0.5);   // the fade in / out at the ends is meant
const d = probe(out);
console.log(`${out}: ${d.toFixed(2)} s (film ${dur.toFixed(2)} s), ${((Date.now() - t0) / 60000).toFixed(1)} min`);
if (black.length) { console.log('BLACK FRAMES: ' + black.join(', ')); process.exit(1); }
console.log(Math.abs(d - dur) < 0.3 ? `RENDER OK ${d.toFixed(2)}` : 'RENDER DONE, but the length differs from the film: check it');
