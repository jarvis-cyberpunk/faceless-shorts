// Boot: font, timing, then each frame = the scene on the board (its own camera) → the eraser wiping in the next
// scene → the marker on the tip → caption → fades. The story lives in shots.js; the Whiteboard kit in core/kit.js.
import { T, loadTiming } from './core/timing.js';
import { cv, ctx, W, H, TH, C, clamp, keyed, setTheme, beginFrame, surface, drawTool, transMask, transTool, buildCaptions, caption, captionList, sk, write, pts } from './core/kit.js';
import { setup } from './shots.js';

const OP = (window.OP = { ready: false });
(async () => {
  try {
    const script = await (await fetch('script.json', { cache: 'no-store' })).json();
    setTheme(new URLSearchParams(location.search).get('theme') || script.theme || 'whiteboard');   // ?theme= overrides, for comparing
    await document.fonts.load('700 40px Kalam', 'AWhy');
    await loadTiming(); buildCaptions(script);
    const S = setup(script), TR = 0.7;
    const scene = (sc, t) => { const [cx, cy, z] = keyed(t, sc.cam); ctx.setTransform(z, 0, 0, z, W / 2 - cx * z, H / 2 - cy * z); ctx.globalAlpha = 1; surface(); sc.draw(t); };
    const draw = (t) => {
      t = clamp(t, 0, T.dur - 1e-4); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.filter = 'none'; beginFrame(t);
      let i = 0; while (i < S.SC.length - 1 && S.SC[i + 1].at <= t) i++;
      const nx = S.SC[i + 1], k = nx && t > nx.at - TR ? (t - (nx.at - TR)) / TR : -1;
      scene(S.SC[i], t);
      if (k >= 0) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clip(transMask(k)); scene(nx, t); ctx.restore(); transTool(k); }   // the eraser wipes in the next scene
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; drawTool(); caption(t);
      const f = Math.min(clamp(t / 0.2), clamp((T.dur - t) / 0.6)); if (f < 1) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#000'; ctx.globalAlpha = 1 - f; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
    };
    // ?sheet=1: the style sheet (header, six frames of the example, the marker colours), drawn by this style's own code
    const sheet = (q) => { const AT = [1.95, 10.3, 18.4, 26.4, 32.9, 39.9], th = AT.map((t) => { draw(t); const c = document.createElement('canvas'); c.width = 330; c.height = 587; c.getContext('2d').drawImage(cv, 0, 0, 330, 587); return c; });
      beginFrame(99); ctx.setTransform(1, 0, 0, 1, 0, 0); surface();
      write('WHITEBOARD', 540, 120, 120, 0, 0, { tool: false }); write('drawn live in marker · shaded colour · eraser wipes', 540, 230, 40, 0, 0, { tool: false, role: 'red' });
      th.forEach((c, i) => { const x = 30 + (i % 3) * 345, y = 300 + Math.floor(i / 3) * 610; ctx.fillStyle = 'rgba(0,0,0,0.12)'; ctx.fillRect(x + 6, y + 8, 330, 587); ctx.drawImage(c, x, y); ctx.strokeStyle = TH.ink; ctx.lineWidth = 3; ctx.strokeRect(x, y, 330, 587); });
      ['red', 'orange', 'yellow', 'green', 'water', 'blue', 'purple', 'pink', 'brown'].forEach((r, i) => { const x = 80 + i * 115, y = 1600; sk([{ s: pts.ell(0, 0, 44, 44) }, { f: pts.ell(0, 0, 44, 44), role: r }], x, y, 1, 0, 0, { tool: false }); write(r, x, y + 80, 30, 0, 0, { tool: false }); });
      write('ink ' + TH.ink + ' on board ' + TH.paper + '  ·  Kalam Bold  ·  1080x1920', 540, 1790, 34, 0, 0, { tool: false });
      return cv.toDataURL('image/jpeg', q); };
    OP.duration = () => T.dur; OP.draw = draw; OP.frame = (t, q = 0.92) => { if (location.search.includes('sheet=1')) return sheet(q); draw(t); return cv.toDataURL('image/jpeg', q); };
    OP.shots = () => S.shots.map((s) => ({ ...s, note: `${TH.name}: ${s.note}` })); OP.captions = captionList;
    OP.cues = () => S.cues.slice().sort((a, b) => a.t - b.t);
    draw(0); OP.ready = true;
  } catch (e) { OP.bootError = String((e && e.stack) || e); console.error(e); }
})();
