// Boot: fonts → script + timing → captions → pages + camera beats. draw(t) renders film time t (a pure function of t).
// A comic video = PAGES (each draws its panels, which slam in on their words) watched through a CAMERA that glides
// from panel to panel (beats), then pulls back to show the whole page. A new page TURNS in from the right (0.5 s);
// give the first beat of a new page `cut: true` so the camera snaps there instead of gliding. Captions sit on top in screen space.
import { W, H, setCtx, ctx, P, clamp, lerp, eio, setTheme, page } from './core/comic.js';
import { T, loadTiming } from './core/timing.js';
import { buildCaptions, drawCaption, captionList } from './core/captions.js';
import { buildShots } from './shots.js';

const cv = document.getElementById('cv');
setCtx(cv.getContext('2d'));
const OP = (window.OP = { ready: false });
const MOVE = 0.6, TURN = 0.5;   // camera glide to a new beat · page turn

function camAt(t) {
  const B = OP._beats; let i = B.length - 1; while (i > 0 && B[i].at > t) i--;
  const b = B[i], a = B[i - 1] || b, k = b.cut ? 1 : eio(clamp((t - b.at) / MOVE));
  return { cx: lerp(a.cam[0], b.cam[0], k), cy: lerp(a.cam[1], b.cam[1], k), z: lerp(a.cam[2], b.cam[2], k), i };
}
function draw(t) {
  t = clamp(t, 0, T.dur - 1e-4);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.letterSpacing = '0px';
  const PG = OP._pages; let j = PG.length - 1; while (j > 0 && PG[j].at > t) j--;
  const render = (jj, cam) => {
    const drift = 1 + 0.012 * Math.sin(t * 0.7);   // a breath of life even when the camera rests
    ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(cam.z * drift, cam.z * drift); ctx.translate(-cam.cx, -cam.cy);
    page(); PG[jj].draw(t - PG[jj].at, t); ctx.restore();
  };
  const k = (t - PG[j].at) / TURN;
  if (j > 0 && k < 1) {                                   // page turn: the new page slides over the old one from the right
    render(j - 1, camAt(PG[j].at - 1e-3));
    const edge = W * (1 - eio(clamp(k)));
    ctx.save(); ctx.beginPath(); ctx.rect(edge, 0, W, H); ctx.clip(); render(j, camAt(t)); ctx.restore();
    const g = ctx.createLinearGradient(edge - 60, 0, edge, 0); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.35)');
    ctx.fillStyle = g; ctx.fillRect(edge - 60, 0, 60, H); ctx.fillStyle = P.ink; ctx.fillRect(edge - 4, 0, 8, H);
  } else render(j, camAt(t));
  drawCaption(t);
  const fade = Math.min(clamp(t / 0.2), clamp((T.dur - t) / 0.35));
  if (fade < 1) { ctx.fillStyle = P.fade || P.ink; ctx.globalAlpha = 1 - fade; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
}

(async () => {
  try {
    const script = await (await fetch('script.json', { cache: 'no-store' })).json();
    setTheme(new URLSearchParams(location.search).get('theme') || script.theme || 'golden', script.themeOptions || {});   // ?theme= overrides, for comparing
    await Promise.all([document.fonts.load('40px Bangers'), document.fonts.load('700 40px "Comic Neue"')]);
    await loadTiming();
    buildCaptions(script);
    OP.script = script;
    const { pages, beats, cues } = buildShots(script);
    OP._pages = pages.sort((a, b) => a.at - b.at); OP._beats = beats.sort((a, b) => a.at - b.at);
    OP.duration = () => T.dur;
    OP.draw = draw;
    OP.frame = (t, q = 0.92) => { draw(t); return cv.toDataURL('image/jpeg', q); };
    OP.shots = () => OP._beats.map((s, i, B) => ({ id: s.id, at: +s.at.toFixed(3), end: +(i < B.length - 1 ? B[i + 1].at : T.dur).toFixed(3), note: s.note || '' }));
    OP.captions = () => captionList().map((c) => ({ s: +c.s.toFixed(3), e: +c.e.toFixed(3), text: c.text }));
    OP.cues = () => cues.slice().sort((a, b) => a.t - b.t);
    OP.ready = true;
    const q = new URLSearchParams(location.search);
    if (!q.has('capture')) {
      if (q.has('t')) draw(+q.get('t'));
      else {
        const audio = new Audio('data/mix.wav'); let t0 = null; const btn = document.getElementById('play'); btn.hidden = false;
        btn.onclick = () => { btn.hidden = true; t0 = performance.now(); audio.currentTime = 0; audio.play().catch(() => {}); };
        const loop = (now) => { const tt = t0 == null ? 0 : (now - t0) / 1000; draw(tt); if (t0 != null && tt > T.dur) { t0 = null; btn.hidden = false; } requestAnimationFrame(loop); };
        requestAnimationFrame(loop);
      }
    }
  } catch (e) { OP.bootError = String((e && e.stack) || e); console.error(e); }
})();
