// Boot: font, timing, then each frame = the scene on the board (its own camera; its drawings turned into chalk by
// chalkPass) → the duster wiping in the next scene → the wooden frame and tray → the chalk stick on the tip → caption →
// fades. The story lives in shots.js; the Chalkboard kit in core/kit.js.
import { T, loadTiming } from './core/timing.js';
import { cv, MAIN, W, H, TH, clamp, keyed, setTheme, beginFrame, surface, frame, chalkPass, drawTool, transMask, transTool, buildCaptions, caption, captionList, sk, write, pts } from './core/kit.js';
import { setup } from './shots.js';

const OP = (window.OP = { ready: false });
(async () => {
  try {
    const script = await (await fetch('script.json', { cache: 'no-store' })).json();
    const look = new URLSearchParams(location.search).get('theme') || script.theme || 'hatch';   // ?theme=real shows the other look
    setTheme(look);
    await document.fonts.load('700 40px Kalam', 'AWhy');
    await loadTiming(); buildCaptions(script);
    const S = setup(script), TR = 0.7;
    const scene = (sc, t) => { const [cx, cy, z] = keyed(t, sc.cam), m = new DOMMatrix([z, 0, 0, z, W / 2 - cx * z, H / 2 - cy * z]);
      MAIN.setTransform(m); MAIN.globalAlpha = 1; surface(); chalkPass(m, () => sc.draw(t)); };
    const draw = (t) => {
      t = clamp(t, 0, T.dur - 1e-4); MAIN.setTransform(1, 0, 0, 1, 0, 0); MAIN.globalAlpha = 1; MAIN.filter = 'none'; beginFrame(t);
      let i = 0; while (i < S.SC.length - 1 && S.SC[i + 1].at <= t) i++;
      const nx = S.SC[i + 1], k = nx && t > nx.at - TR ? (t - (nx.at - TR)) / TR : -1;
      scene(S.SC[i], t);
      if (k >= 0) { MAIN.save(); MAIN.setTransform(1, 0, 0, 1, 0, 0); MAIN.clip(transMask(k)); scene(nx, t); MAIN.restore(); transTool(k); }   // the duster wipes in the next scene
      frame(k >= 0); MAIN.setTransform(1, 0, 0, 1, 0, 0); MAIN.globalAlpha = 1; drawTool(); caption(t);
      const f = Math.min(clamp(t / 0.2), clamp((T.dur - t) / 0.6)); if (f < 1) { MAIN.setTransform(1, 0, 0, 1, 0, 0); MAIN.fillStyle = '#000'; MAIN.globalAlpha = 1 - f; MAIN.fillRect(0, 0, W, H); MAIN.globalAlpha = 1; }
    };
    // ?sheet=1: the style sheet: the hatch look (top row, the default) and the real look (bottom row), drawn by this style's own code
    const sheet = (q) => { const AT = [2.5, 5.3, 12.4, 18.95, 27.8, 33.4], th = AT.map((t, i) => { setTheme(i < 3 ? 'hatch' : 'real'); draw(t); const c = document.createElement('canvas'); c.width = 330; c.height = 587; c.getContext('2d').drawImage(cv, 0, 0, 330, 587); return c; });
      setTheme('hatch'); beginFrame(99); MAIN.setTransform(1, 0, 0, 1, 0, 0); surface();
      th.forEach((c, i) => { const x = 30 + (i % 3) * 345, y = 290 + Math.floor(i / 3) * 680; MAIN.fillStyle = 'rgba(0,0,0,0.35)'; MAIN.fillRect(x + 6, y + 8, 330, 587); MAIN.drawImage(c, x, y); });
      chalkPass(new DOMMatrix(), () => {
        write('CHALKBOARD', 540, 110, 116, 0, 0, { tool: false }); write('drawn live in chalk · a duster wipes between boards', 540, 212, 40, 0, 0, { tool: false, role: 'yellow' });
        write("look 'hatch' (default): outlines + hatched colour", 540, 912, 38, 0, 0, { tool: false }); write("look 'real': solid chalk, blended shade, highlights", 540, 1592, 38, 0, 0, { tool: false });
        ['red', 'orange', 'yellow', 'green', 'water', 'blue', 'purple', 'pink', 'brown'].forEach((r, i) => { const x = 80 + i * 115, y = 1700; sk([{ s: pts.ell(0, 0, 40, 40) }, { f: pts.ell(0, 0, 40, 40), role: r, solid: true }], x, y, 1, 0, 0, { tool: false }); write(r, x, y + 70, 28, 0, 0, { tool: false }); });
        write('chalk ' + TH.ink + ' on slate ' + TH.paper + '  ·  Kalam Bold  ·  1080x1920', 540, 1860, 32, 0, 0, { tool: false });
      });
      return cv.toDataURL('image/jpeg', q); };
    OP.duration = () => T.dur; OP.draw = draw; OP.frame = (t, q = 0.92) => { if (location.search.includes('sheet=1')) return sheet(q); draw(t); return cv.toDataURL('image/jpeg', q); };
    OP.shots = () => S.shots.map((s) => ({ ...s, note: `${TH.name}: ${s.note}` })); OP.captions = captionList;
    OP.cues = () => S.cues.slice().sort((a, b) => a.t - b.t);
    draw(0); OP.ready = true;
  } catch (e) { OP.bootError = String((e && e.stack) || e); console.error(e); }
})();
