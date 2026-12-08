// Boot: theme, font, timing, then each frame = paper → the scroll (world space, camera) → vignette → caption → fades.
// The story lives in shots.js; the Madhubani kit in core/kit.js.
import { T, loadTiming } from './core/timing.js';
import { cv, ctx, W, H, C, clamp, keyed, setTheme, paper, view, vignette, caption, buildCaptions, captionList } from './core/kit.js';
import { setup, SH } from './shots.js';

const OP = (window.OP = { ready: false });
(async () => {
  try {
    const script = await (await fetch('script.json', { cache: 'no-store' })).json();
    setTheme(new URLSearchParams(location.search).get('theme') || script.theme || 'bharni');   // ?theme= overrides, for comparing
    await Promise.all(['40px Yatra', '40px Yatra'].map((f) => document.fonts.load(f, 'Aमधुबनी₹')));
    await loadTiming(); buildCaptions(script);
    const S = setup(script);
    const draw = (t) => {
      t = clamp(t, 0, T.dur - 1e-4); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = C.paper; ctx.fillRect(0, 0, W, H);
      const v = view(t, S.cam, S.shake(t)), [, cy, z] = keyed(t, S.cam), y0 = cy - H / 2 / z - 100, y1 = cy + H / 2 / z + 100; void v;
      paper(-600, Math.max(-400, y0), 1680, Math.min(SH + 400, y1)); S.draw(t, y0, y1);
      vignette(); caption(t);
      const fade = Math.min(clamp(t / 0.2), clamp((T.dur - t) / 0.5)); if (fade < 1) { ctx.fillStyle = '#000'; ctx.globalAlpha = 1 - fade; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
    };
    OP.duration = () => T.dur; OP.draw = draw; OP.frame = (t, q = 0.92) => { draw(t); return cv.toDataURL('image/jpeg', q); };
    OP.shots = () => S.shots.map((s) => ({ ...s, note: `${C.name}: ${s.note}` })); OP.captions = captionList;
    OP.cues = () => S.cues.slice().sort((a, b) => a.t - b.t);
    draw(0); OP.ready = true;
  } catch (e) { OP.bootError = String((e && e.stack) || e); console.error(e); }
})();
