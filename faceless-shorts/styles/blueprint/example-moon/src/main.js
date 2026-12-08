// Boot: theme, fonts, timing, then each frame = paper → the drawing (world space, camera) → vignette → caption → fades.
// The story lives in shots.js; the drawing kit in core/kit.js.
import { T, loadTiming } from './core/timing.js';
import { cv, ctx, W, H, C, clamp, setTheme, paper, view, vignette, caption, buildCaptions, captionList } from './core/kit.js';
import { setup, SH } from './shots.js';

const OP = (window.OP = { ready: false });
(async () => {
  try {
    const script = await (await fetch('script.json', { cache: 'no-store' })).json();
    setTheme(new URLSearchParams(location.search).get('theme') || script.theme || 'classic');   // ?theme= overrides, for comparing
    await Promise.all(['700 40px Plex', '500 40px Plex', '700 40px Serif'].map((f) => document.fonts.load(f)));
    await loadTiming(); buildCaptions(script);
    const S = setup(script);
    const draw = (t) => {
      t = clamp(t, 0, T.dur - 1e-4); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = C.deep; ctx.fillRect(0, 0, W, H);
      view(t, S.cam, S.shake(t)); paper(-400, -400, 1480, SH + 400); S.draw(t);
      vignette(); caption(t);
      const fade = Math.min(clamp(t / 0.15), clamp((T.dur - t) / 0.4)); if (fade < 1) { ctx.fillStyle = '#000'; ctx.globalAlpha = 1 - fade; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
    };
    OP.duration = () => T.dur; OP.draw = draw; OP.frame = (t, q = 0.92) => { draw(t); return cv.toDataURL('image/jpeg', q); };
    OP.shots = () => S.shots.map((s) => ({ ...s, note: `${C.name}: ${s.note}` })); OP.captions = captionList;
    OP.cues = () => S.cues.slice().sort((a, b) => a.t - b.t);
    draw(0); OP.ready = true;
  } catch (e) { OP.bootError = String((e && e.stack) || e); console.error(e); }
})();
