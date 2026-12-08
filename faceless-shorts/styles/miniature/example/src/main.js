// Boot: theme, font, timing, then each frame = the album page (margin + rules) holding the current painting (each scene
// with its own camera) → the page turn between scenes → the caption cartouche → fades. The story lives in shots.js;
// the miniature kit in core/kit.js.
import { T, loadTiming } from './core/timing.js';
import { cv, ctx, W, H, clamp, keyed, setTheme, page, panelPath, turnEdge, turnCurl, buildCaptions, caption, captionList, TH } from './core/kit.js';
import { setup } from './shots.js';

const OP = (window.OP = { ready: false });
(async () => {
  try {
    const script = await (await fetch('script.json', { cache: 'no-store' })).json();
    setTheme(new URLSearchParams(location.search).get('theme') || script.theme || 'mughal');   // ?theme= overrides, for comparing
    await document.fonts.load('bold 40px Caladea', 'Aa1');
    await loadTiming(); buildCaptions(script);
    const S = setup(script), TURN = 0.55;
    // one album page: the margin, then the painting clipped to the panel under its camera
    const leaf = (sc, t) => { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; page(); ctx.save(); ctx.clip(panelPath());
      const [cx, cy, z] = keyed(t, sc.cam); ctx.setTransform(z, 0, 0, z, W / 2 - cx * z, H / 2 - cy * z); sc.draw(t); ctx.restore(); };
    const draw = (t) => {
      t = clamp(t, 0, T.dur - 1e-4); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.filter = 'none';
      let i = 0; while (i < S.SC.length - 1 && S.SC[i + 1].at <= t) i++;
      const nx = S.SC[i + 1];
      if (nx && t > nx.at - TURN) {   // the page turns: the next painting underneath, this one lifts away to the left
        const k = (t - (nx.at - TURN)) / TURN, xe = turnEdge(k); leaf(nx, t);
        ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.beginPath(); ctx.rect(0, 0, xe, H); ctx.clip(); leaf(S.SC[i], t); ctx.restore(); ctx.setTransform(1, 0, 0, 1, 0, 0); turnCurl(k);
      } else leaf(S.SC[i], t);
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; caption(t);
      const f = Math.min(clamp(t / 0.2), clamp((T.dur - t) / 0.6)); if (f < 1) { ctx.fillStyle = '#000'; ctx.globalAlpha = 1 - f; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
    };
    OP.duration = () => T.dur; OP.draw = draw; OP.frame = (t, q = 0.92) => { draw(t); return cv.toDataURL('image/jpeg', q); };
    OP.shots = () => S.shots.map((s) => ({ ...s, note: `${TH.name}: ${s.note}` })); OP.captions = captionList;
    OP.cues = () => S.cues.slice().sort((a, b) => a.t - b.t);
    draw(0); OP.ready = true;
  } catch (e) { OP.bootError = String((e && e.stack) || e); console.error(e); }
})();
