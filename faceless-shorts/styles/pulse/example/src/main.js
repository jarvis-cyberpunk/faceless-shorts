// Boot: fonts → script + timing → 3D engine + sets → captions → shots. draw(t) renders film time t (pure function of t):
// the shot renders its 3D frame into the hidden WebGL canvas, which is copied onto the 2D canvas, then the 2D layer
// (labels, counters), the time ribbon (hud.js) and the captions go on top. window.OP is the API tools/capture.mjs drives.
import { W, H, setCtx, ctx, clamp } from './core/lib.js';
import { T, loadTiming } from './core/timing.js';
import { buildCaptions, drawCaption, captionList } from './core/captions.js';
import { makeEngine, RES, AA } from './core/engine.js';
import { buildShots } from './shots.js';
import { drawTimeline } from './core/hud.js';
import { MHActor } from './core/mhactor.js';
import { makeCast } from './core/cast.js';
import { preloadProps, ROOM_PROPS } from './core/props.js';
import { setTheme } from './core/scan.js';

const cv = document.getElementById('cv'), GL = document.getElementById('gl');
setCtx(cv.getContext('2d'));
const OP = (window.OP = { ready: false });

function draw(t) {
  t = clamp(t, 0, T.dur - 1e-4);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.letterSpacing = '0px';
  const S = OP._shots; let i = S.length - 1; while (i > 0 && S[i].at > t) i--;
  const sh = S[i], end = i < S.length - 1 ? S[i + 1].at : T.dur, d = end - sh.at, lt = t - sh.at;
  const blit = () => ctx.drawImage(GL, 0, 0, W, H);
  ctx.save(); sh.draw(lt, d, t, blit); ctx.restore();
  ctx.globalAlpha = 1; if (sh.hud !== false) drawTimeline(t);
  ctx.globalAlpha = 1; ctx.letterSpacing = '0px';
  const fade = Math.min(clamp(t / 0.25), clamp((T.dur - t) / 0.4));
  if (fade < 1) { ctx.fillStyle = '#000'; ctx.globalAlpha = 1 - fade; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
  drawCaption(t);
}

(async () => {
  try {
    await document.fonts.load('900 100px Inter'); await document.fonts.load('800 100px Inter'); await document.fonts.load("700 50px 'Plex'"); await document.fonts.load("500 50px 'Plex'");
    const script = await (await fetch('script.json', { cache: 'no-store' })).json();
    await loadTiming();
    if (script.theme) setTheme(script.theme);                 // 'amber' (default) or 'clinic' (blue, for medical topics): before anything is built
    // props the script names (stage "props", "hold" beats) + any a shots.js lists in script.props: node tools/props_fetch.mjs --script
    const want = [...(script.props || [])];
    for (const [name, set] of Object.entries(script.stage || {})) { for (const p of set.props || []) want.push(p.name); want.push(...(ROOM_PROPS[name] || [])); }   // a set named kitchen/cafe/living/shop = that room kit
    for (const l of script.lines || []) for (const b of l.act || []) if (b.hold) want.push(b.hold);
    if (want.length) await preloadProps(want);
    buildCaptions(script);
    GL.width = Math.round(1080 * RES); GL.height = Math.round(1920 * RES);
    const E = makeEngine(GL, { w: GL.width, h: GL.height, samples: AA });
    // the cast: realistic MakeHuman people from assets/people (node tools/mh_cast.mjs), else the stylized code-built ones
    let cast, scan = null;
    try {
      cast = await MHActor.loadCast();
      const hero = Object.keys(cast)[0], url = `assets/people/${hero}.glb`;
      scan = { real: await MHActor.load(url, cast[hero].spec), holo: await MHActor.load(url, cast[hero].spec) };
    } catch (e) { console.warn('no realistic cast (run node tools/mh_cast.mjs), using the stylized one:', e); cast = makeCast(script.cast || {}); }
    const { shots, cues } = buildShots(E, { script, cast, scan });
    shots.sort((a, b) => a.at - b.at);
    OP._shots = shots; OP.script = script;
    OP.duration = () => T.dur;
    OP.draw = draw;
    OP.frame = (t, q = 0.92) => { draw(t); return cv.toDataURL('image/jpeg', q); };
    OP.shots = () => shots.map((s, i) => ({ id: s.id, at: +s.at.toFixed(3), end: +(i < shots.length - 1 ? shots[i + 1].at : T.dur).toFixed(3), note: s.note || '' }));
    OP.captions = () => captionList().map((c) => ({ s: +c.s.toFixed(3), e: +c.e.toFixed(3), text: c.words.map((w) => (w.hi ? '*' : '') + w.txt).join(' ') }));
    OP.cues = () => cues.slice().sort((a, b) => a.t - b.t);
    OP.ready = true;
    const q = new URLSearchParams(location.search);
    if (!q.has('capture')) {
      if (q.has('t')) draw(+q.get('t'));
      else {
        const audio = new Audio('data/mix.wav'); let t0 = null; const btn = document.getElementById('play'); btn.hidden = false;
        btn.onclick = () => { btn.hidden = true; t0 = performance.now(); audio.currentTime = 0; audio.play().catch(() => {}); };
        const loop = (now) => { const t = t0 == null ? 0 : (now - t0) / 1000; draw(t); if (t0 != null && t > T.dur) { t0 = null; btn.hidden = false; } requestAnimationFrame(loop); };
        requestAnimationFrame(loop);
      }
    }
  } catch (e) { OP.bootError = String(e && e.stack || e); console.error(e); }
})();
