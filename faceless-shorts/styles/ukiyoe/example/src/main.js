// Boot: theme, font, timing, then each frame = the print (each scene under its own camera) → the great wave that
// carries the old print away and leaves the next → paper grain, margin and key-line frame → caption slip → fades.
// The story lives in shots.js; the Ukiyo-e kit in core/kit.js.
import { T, loadTiming } from './core/timing.js';
import { cv, ctx, W, H, TH, clamp, keyed, setTheme, panelPath, paperOver, wavePath, waveCrest, buildCaptions, caption, captionList } from './core/kit.js';
import { setup } from './shots.js';

const OP = (window.OP = { ready: false });
(async () => {
  try {
    const script = await (await fetch('script.json', { cache: 'no-store' })).json();
    setTheme(new URLSearchParams(location.search).get('theme') || script.theme || 'edo');   // ?theme= overrides, for comparing
    await document.fonts.load('bold 40px Caladea', 'Aa1');
    await loadTiming(); buildCaptions(script);
    const S = setup(script), WAVE = 0.6;
    const print = (sc, t) => { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clip(panelPath()); const [cx, cy, z] = keyed(t, sc.cam);
      ctx.setTransform(z, 0, 0, z, W / 2 - cx * z, H / 2 - cy * z); ctx.globalAlpha = 1; sc.draw(t); ctx.restore(); };
    const draw = (t) => {
      t = clamp(t, 0, T.dur - 1e-4); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.filter = 'none'; ctx.fillStyle = TH.paper; ctx.fillRect(0, 0, W, H);
      let i = 0; while (i < S.SC.length - 1 && S.SC[i + 1].at <= t) i++;
      print(S.SC[i], t);
      const nx = S.SC[i + 1]; if (nx && t > nx.at - WAVE) { const k = (t - (nx.at - WAVE)) / WAVE;   // the wave sweeps right; the next print is left behind it
        ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clip(wavePath(k)); ctx.fillStyle = TH.paper; ctx.fillRect(0, 0, W, H); print(nx, t); ctx.restore(); waveCrest(k); }
      paperOver(); caption(t);
      const f = Math.min(clamp(t / 0.2), clamp((T.dur - t) / 0.6)); if (f < 1) { ctx.fillStyle = '#000'; ctx.globalAlpha = 1 - f; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
    };
    OP.duration = () => T.dur; OP.draw = draw; OP.frame = (t, q = 0.92) => { draw(t); return cv.toDataURL('image/jpeg', q); };
    OP.shots = () => S.shots.map((s) => ({ ...s, note: `${TH.name}: ${s.note}` })); OP.captions = captionList;
    OP.cues = () => S.cues.slice().sort((a, b) => a.t - b.t);
    draw(0); OP.ready = true;
  } catch (e) { OP.bootError = String((e && e.stack) || e); console.error(e); }
})();
