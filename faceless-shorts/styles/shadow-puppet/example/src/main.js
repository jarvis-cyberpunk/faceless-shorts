// Boot: theme, font, timing, then each frame = the lit screen (camera) → the four layers (shots.js draws into them)
// → vignette → the theatre frame (valance + board) → caption on the board → fades.
import { T, loadTiming } from './core/timing.js';
import { cv, ctx, W, H, TH, clamp, keyed, setTheme, screenBg, beginFrame, composite, frame, vignette, caption, buildCaptions, captionList } from './core/kit.js';
import { setup } from './shots.js';

const OP = (window.OP = { ready: false });
(async () => {
  try {
    const script = await (await fetch('script.json', { cache: 'no-store' })).json();
    setTheme(new URLSearchParams(location.search).get('theme') || script.theme || 'tholu');   // ?theme= overrides, for comparing
    await document.fonts.load('40px Yatra', 'AGanesha');
    await loadTiming(); buildCaptions(script);
    const S = setup(script);
    const draw = (t) => {
      t = clamp(t, 0, T.dur - 1e-4); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none';
      ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
      const [cx, cy, z] = keyed(t, S.cam), [sx, sy] = S.shake(t), m = [z, 0, 0, z, W / 2 - cx * z + sx, H / 2 - cy * z + sy], L = S.light(t);
      ctx.setTransform(...m); screenBg(t, L.x, L.y, L.dark, L.tint);
      beginFrame(m); S.draw(t); composite(L.dark);
      vignette(L.dark); frame(t); caption(t);
      const fade = Math.min(clamp(t / 0.25), clamp((T.dur - t) / 0.6)); if (fade < 1) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#000'; ctx.globalAlpha = 1 - fade; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
    };
    OP.duration = () => T.dur; OP.draw = draw; OP.frame = (t, q = 0.92) => { draw(t); return cv.toDataURL('image/jpeg', q); };
    OP.shots = () => S.shots.map((s) => ({ ...s, note: `${TH.name}: ${s.note}` })); OP.captions = captionList;
    OP.cues = () => S.cues.slice().sort((a, b) => a.t - b.t);
    draw(0); OP.ready = true;
  } catch (e) { OP.bootError = String((e && e.stack) || e); console.error(e); }
})();
