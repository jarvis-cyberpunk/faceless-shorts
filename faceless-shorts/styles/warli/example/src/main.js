// Boot: theme, font, timing, then each frame = the scene(s) on the mud wall (each with its own camera) → the mud-wash
// wipe between scenes → the painted border → caption → fades. The story lives in shots.js; the Warli kit in core/kit.js.
import { T, loadTiming } from './core/timing.js';
import { cv, ctx, W, H, TH, clamp, keyed, setTheme, wall, border, wipePath, buildCaptions, caption, captionList } from './core/kit.js';
import { setup } from './shots.js';

const OP = (window.OP = { ready: false });
(async () => {
  try {
    const script = await (await fetch('script.json', { cache: 'no-store' })).json();
    setTheme(new URLSearchParams(location.search).get('theme') || script.theme || 'festive');   // ?theme= overrides, for comparing
    await document.fonts.load('40px Yatra', 'AJivya');
    await loadTiming(); buildCaptions(script);
    const S = setup(script), WIPE = 0.4;
    const scene = (sc, t) => { const [cx, cy, z] = keyed(t, sc.cam); ctx.setTransform(z, 0, 0, z, W / 2 - cx * z, H / 2 - cy * z); ctx.globalAlpha = 1; wall(); sc.draw(t); };
    const draw = (t) => {
      t = clamp(t, 0, T.dur - 1e-4); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.filter = 'none';
      let i = 0; while (i < S.SC.length - 1 && S.SC[i + 1].at <= t) i++;
      scene(S.SC[i], t);
      // the next scene's mud washes over this one from the left
      const nx = S.SC[i + 1]; if (nx && t > nx.at - WIPE) { const k = (t - (nx.at - WIPE)) / WIPE, wp = wipePath(k);
        ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clip(wp); scene(nx, t); ctx.restore();
        ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.strokeStyle = TH.mot[0]; ctx.globalAlpha = 0.5; ctx.lineWidth = 26; ctx.stroke(wp); ctx.restore(); }
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; border(clamp(t / 1.2)); caption(t);
      const f = Math.min(clamp(t / 0.2), clamp((T.dur - t) / 0.6)); if (f < 1) { ctx.fillStyle = '#000'; ctx.globalAlpha = 1 - f; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
    };
    OP.duration = () => T.dur; OP.draw = draw; OP.frame = (t, q = 0.92) => { draw(t); return cv.toDataURL('image/jpeg', q); };
    OP.shots = () => S.shots.map((s) => ({ ...s, note: `${TH.name}: ${s.note}` })); OP.captions = captionList;
    OP.cues = () => S.cues.slice().sort((a, b) => a.t - b.t);
    draw(0); OP.ready = true;
  } catch (e) { OP.bootError = String((e && e.stack) || e); console.error(e); }
})();
