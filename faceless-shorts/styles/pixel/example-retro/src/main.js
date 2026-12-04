// Boot: fonts → script + timing → captions → scenes. draw(t) renders film time t (a pure function of t).
// A pixel video = SCENES (game screens) one after another. Each scene paints the low-res world (`draw`), then crisp
// full-size text on top (`over`). Scene changes use a game transition: 'iris' (a circle closes on the old scene's
// focus and opens on the new one's), 'dissolve' (an ordered-dither fade through black) or 'cut'.
// The RPG dialog box (captions) sits on top of everything.
import { W, H, LW, LH, setCtx, ctx, low, P, clamp, setTheme, mask } from './core/pixel.js';
import { T, loadTiming } from './core/timing.js';
import { buildCaptions, drawDialog, captionList } from './core/captions.js';
import { buildShots } from './shots.js';

const cv = document.getElementById('cv');
setCtx(cv.getContext('2d'));
const OP = (window.OP = { ready: false });
const DUR = { iris: 0.35, dissolve: 0.25, cut: 0 };   // seconds each half of a transition takes

function draw(t) {
  t = clamp(t, 0, T.dur - 1e-4);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.letterSpacing = '0px';
  const SC = OP._scenes; let j = SC.length - 1; while (j > 0 && SC[j].at > t) j--;
  const sc = SC[j], nx = SC[j + 1], lt = t - sc.at;
  sc.draw(lt, t);
  ctx.imageSmoothingEnabled = false; ctx.drawImage(low, 0, 0, W, H); ctx.imageSmoothingEnabled = true;
  if (sc.over) sc.over(lt, t);
  const f = sc.focus || [LW / 2, LH / 2];
  if (nx && nx.in !== 'cut') { const d = DUR[nx.in] ?? 0.3; if (t > nx.at - d) mask(nx.in, (t - nx.at + d) / d, f[0], f[1]); }
  if (sc.in && sc.in !== 'cut') { const d = DUR[sc.in] ?? 0.3; if (lt < d) mask(sc.in, 1 - lt / d, f[0], f[1]); }
  drawDialog(t);
  const fade = Math.min(clamp(t / 0.15), clamp((T.dur - t) / 0.35));
  if (fade < 1) { ctx.fillStyle = P.fade; ctx.globalAlpha = 1 - fade; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
}

(async () => {
  try {
    const script = await (await fetch('script.json', { cache: 'no-store' })).json();
    setTheme(script.theme || 'synthwave');
    await document.fonts.load('36px PS2P');
    await loadTiming();
    buildCaptions(script);
    OP.script = script;
    const { scenes, cues } = buildShots(script);
    OP._scenes = scenes.sort((a, b) => a.at - b.at);
    OP.duration = () => T.dur;
    OP.draw = draw;
    OP.frame = (t, q = 0.92) => { draw(t); return cv.toDataURL('image/jpeg', q); };
    OP.shots = () => OP._scenes.map((s, i, A) => ({ id: s.id, at: +s.at.toFixed(3), end: +(i < A.length - 1 ? A[i + 1].at : T.dur).toFixed(3), note: s.note || '' }));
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
