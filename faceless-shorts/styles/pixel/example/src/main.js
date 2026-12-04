// Boot for the `diorama` (3D, default) and `sidescroll` (2D) looks of Pixel Art. The story lives in shots.js;
// the `retro` look is a different engine (styles/pixel/example-retro).
import { T, loadTiming } from './core/timing.js';
import { cv, ctx, W, H, clamp, NAVY, buildLines, dialog, captions } from './core/kit.js';
import { setup } from './shots.js';

const OP = (window.OP = { ready: false });
(async () => {
  try {
    const script = await (await fetch('script.json', { cache: 'no-store' })).json();
    const look = script.look || 'diorama';
    if (!['diorama', 'sidescroll'].includes(look)) throw new Error(`script.json look "${look}": this engine draws "diorama" or "sidescroll" (retro = new_video.sh pixel <name> --look retro)`);
    await document.fonts.load('36px PS2P'); await loadTiming(); buildLines(script);
    const S = setup(script), world = look === 'diorama' ? S.world3d : S.world2d;
    const draw = (t) => {
      t = clamp(t, 0, T.dur - 1e-4); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = NAVY; ctx.fillRect(0, 0, W, H);
      S.overlay(t, world(t)); dialog(t);
      const fade = Math.min(clamp(t / 0.12), clamp((T.dur - t) / 0.4)); if (fade < 1) { ctx.fillStyle = '#000'; ctx.globalAlpha = 1 - fade; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
    };
    const cues = S.cues.concat(T.words.map((w) => ({ t: w.s, type: 'tock', gain: 0.07 })));   // the typing blip
    OP.duration = () => T.dur; OP.draw = draw; OP.frame = (t, q = 0.92) => { draw(t); return cv.toDataURL('image/jpeg', q); };
    OP.shots = () => S.shots.map((s) => ({ ...s, note: `${look}: ${s.note}` })); OP.captions = captions;
    OP.cues = () => cues.slice().sort((a, b) => a.t - b.t);
    draw(0); OP.ready = true;
  } catch (e) { OP.bootError = String((e && e.stack) || e); console.error(e); }
})();
