// Boot: font, timing, captions; each frame = the shot (its own camera) → a cross-fade from the last shot where the
// shot asks for one (xf) → film grain + vignette → caption → fades. The story lives in shots.js; the look in core/kit.js.
import { T, loadTiming } from './core/timing.js';
import { cv, ctx, W, H, clamp, keyed, buildCaptions, caption, captionList, finish, sky, land, theme, chrome, glint } from './core/kit.js';
import { setup } from './shots.js';

const OP = (window.OP = { ready: false });
const buf = document.createElement('canvas'); buf.width = W; buf.height = H; const bx = buf.getContext('2d');
(async () => {
  try {
    const script = await (await fetch('script.json', { cache: 'no-store' })).json();
    await document.fonts.load('700 40px Fredoka', 'AWhy'); await document.fonts.load('700 40px Fredoka', 'AWhy');
    await loadTiming(); buildCaptions(script);
    try { script.mouth = await (await fetch('data/mouth.json', { cache: 'no-store' })).json(); } catch (e) { script.mouth = null; } // dialogue: tools/mouth.py
    const S = setup(script);
    const scene = (sc, t) => { const [cx, cy, z] = keyed(t, sc.cam); ctx.setTransform(z, 0, 0, z, W / 2 - cx * z, H / 2 - cy * z); ctx.globalAlpha = 1; ctx.filter = 'none'; sc.draw(t); };
    const draw = (t) => {
      t = clamp(t, 0, T.dur - 1e-4); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.filter = 'none'; ctx.globalCompositeOperation = 'source-over';
      let i = 0; while (i < S.SC.length - 1 && S.SC[i + 1].at <= t) i++;
      const sc = S.SC[i], xf = sc.xf || 0, k = xf ? (t - sc.at) / xf : 1;
      if (k < 1 && i > 0) { scene(S.SC[i - 1], t); ctx.setTransform(1, 0, 0, 1, 0, 0); bx.clearRect(0, 0, W, H); bx.drawImage(cv, 0, 0); }
      scene(sc, t);
      if (k < 1 && i > 0) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1 - k; ctx.drawImage(buf, 0, 0); ctx.globalAlpha = 1; }
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.filter = 'none'; finish(t); caption(t); if (S.over) { ctx.setTransform(1, 0, 0, 1, 0, 0); S.over(t); }
      const f = Math.min(clamp(t / 0.35), clamp((T.dur - t) / 0.8)); if (f < 1) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#000'; ctx.globalAlpha = 1 - f; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
    };
    // ?sheet=1: the style sheet (title, six frames of the example, the palette), drawn by this style's own code
    const sheet = (q) => { const AT = [2.4, 15.6, 21.0, 26.8, 41.0, 44.5], th = AT.map((t) => { draw(t); const c = document.createElement('canvas'); c.width = 330; c.height = 587; c.getContext('2d').drawImage(cv, 0, 0, 330, 587); return c; });
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; theme('dusk'); sky('dusk'); const bg = ctx.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, 'rgba(20,10,50,.35)'); bg.addColorStop(.55, 'rgba(30,14,60,.6)'); bg.addColorStop(1, 'rgba(20,10,44,1)'); ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
      chrome('CEL ANIME 80s', 540, 130, 112); ctx.font = '700 32px Fredoka, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#fff';
      ctx.fillText('80s TV-anime cels · painted skies · hard shade + rim light · glints', 540, 236);
      th.forEach((c, i) => { const x = 30 + (i % 3) * 345, y = 290 + Math.floor(i / 3) * 620; ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(x + 8, y + 10, 330, 587); ctx.drawImage(c, x, y); ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.strokeRect(x, y, 330, 587); });
      const pal = [['#2a1d63', 'night violet'], ['#b8458a', 'magenta'], ['#f2788a', 'coral'], ['#ffd9a0', 'sun'], ['#f4e4f4', 'snow'], ['#3aa26a', 'train green'], ['#e0384a', 'scarf red'], ['#26193d', 'ink']];
      pal.forEach(([c, n], i) => { const x = 70 + i * 122, y = 1590; ctx.fillStyle = c; ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, 44, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.font = '600 22px Fredoka, sans-serif'; ctx.fillStyle = '#fff'; ctx.fillText(n, x, y + 78); });
      glint(870, 110, 60); ctx.font = '600 30px Fredoka, sans-serif'; ctx.fillStyle = '#ffd84a'; ctx.fillText('example: The station kept open for one girl?  ·  Fredoka  ·  1080x1920', 540, 1800); ctx.textAlign = 'left';
      return cv.toDataURL('image/jpeg', q); };
    OP.duration = () => T.dur; OP.draw = draw; const FT = location.search.match(/front=(\d)/); const ft = FT ? await import('./fronttest.js') : null;
    OP.frame = (t, q = 0.92) => { if (ft) { ft.drawTest(+FT[1], t); return cv.toDataURL('image/jpeg', q); } if (location.search.includes('sheet=1')) return sheet(q); draw(t); return cv.toDataURL('image/jpeg', q); };
    OP.shots = () => S.shots; OP.captions = captionList;
    OP.cues = () => S.cues.slice().sort((a, b) => a.t - b.t);
    draw(0); OP.ready = true;
  } catch (e) { OP.bootError = String((e && e.stack) || e); console.error(e); }
})();
