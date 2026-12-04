// Boot: fonts → script + timing → captions → scenes. draw(t) renders film time t (a pure function of t).
// An anime video = SCENES (cuts) one after another, each painted at full size by `draw(lt, t)` into its own buffer, so two
// scenes can overlap in a transition: 'cut' · 'dissolve' (0.5 s cross-fade) · 'wipe' (a slanted wipe with a light edge,
// 0.4 s) · 'white' (a flash: the old scene burns to white, the new one fades out of it) · 'fade' (through black).
// Then the FINISH over the whole frame (script.json "theme"): bloom, colour grade, vignette, grain. Captions sit on top.
import { W, H, setCtx, clamp, eio, rgba, L as LIGHT } from './core/anime.js';
import { T, loadTiming } from './core/timing.js';
import { buildCaptions, drawCaption, captionList } from './core/captions.js';
import { buildShots } from './shots.js';

const cv = document.getElementById('cv'), main = cv.getContext('2d');
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const [bufA, A] = mk(W, H), [bufB, B] = mk(W, H), [small, SM] = mk(270, 480), [soft, SF] = mk(270, 480), [tmp, TM] = mk(W, H), [grain, GR] = mk(256, 256);
const OP = (window.OP = { ready: false });
const DUR = { dissolve: 0.5, wipe: 0.4, white: [0.14, 0.4], fade: [0.3, 0.35], cut: 0 };
// tv: crisp and saturated (default) · film: a soft, warm memory (lifted blacks, haze bloom, grain, a drifting light leak)
const THEMES = { tv: { bloom: 0.3, diffusion: 0.16, para: 0.42, grade: 'saturate(1.06)', vignette: 0.3, grain: 0, leak: 0 },
                 film: { bloom: 0.45, diffusion: 0.26, para: 0.5, grade: 'saturate(0.8) sepia(0.14) contrast(0.93) brightness(1.04)', vignette: 0.42, grain: 0.07, leak: 0.14 } };
let TH = THEMES.tv;

function paint(sc, t, g) { setCtx(g); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.letterSpacing = '0px'; g.filter = 'none';
  g.save(); sc.draw(t - sc.at, t); g.restore(); }
function finish(t) {
  SM.filter = 'contrast(1.9) brightness(0.8) blur(7px)'; SM.clearRect(0, 0, 270, 480); SM.drawImage(cv, 0, 0, 270, 480); SM.filter = 'none';
  main.save(); main.globalCompositeOperation = 'screen'; main.globalAlpha = TH.bloom; main.drawImage(small, 0, 0, W, H); main.restore();
  // diffusion: a blurred copy of the whole frame laid over it, the soft glow anime compositing adds to every shot
  SF.filter = 'blur(5px)'; SF.clearRect(0, 0, 270, 480); SF.drawImage(cv, 0, 0, 270, 480); SF.filter = 'none';
  main.save(); main.globalCompositeOperation = 'screen'; main.globalAlpha = TH.diffusion; main.drawImage(soft, 0, 0, W, H); main.restore();
  // para: the compositor's colour gradient, the scene's light colour from the top, a cool shade at the bottom
  if (LIGHT.para) { const g = main.createLinearGradient(0, 0, 0, H); g.addColorStop(0, rgba(LIGHT.para, TH.para)); g.addColorStop(0.55, rgba(LIGHT.para, 0)); g.addColorStop(1, rgba(LIGHT.shadow, TH.para * 0.55));
    main.save(); main.globalCompositeOperation = 'soft-light'; main.fillStyle = g; main.fillRect(0, 0, W, H); main.restore(); }
  if (TH.grade) { TM.clearRect(0, 0, W, H); TM.drawImage(cv, 0, 0); main.save(); main.filter = TH.grade; main.drawImage(tmp, 0, 0); main.restore(); }
  if (TH.leak) { const x = W * (0.2 + 0.6 * (0.5 + 0.5 * Math.sin(t * 0.23))), g = main.createRadialGradient(x, -100, 0, x, -100, 1300);
    g.addColorStop(0, rgba('#ffb070', TH.leak)); g.addColorStop(1, rgba('#ffb070', 0)); main.save(); main.globalCompositeOperation = 'screen'; main.fillStyle = g; main.fillRect(0, 0, W, H); main.restore(); }
  const v = main.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.75); v.addColorStop(0, 'rgba(10,8,30,0)'); v.addColorStop(1, `rgba(10,8,30,${TH.vignette})`);
  main.fillStyle = v; main.fillRect(0, 0, W, H);
  if (TH.grain) { const id = GR.createImageData(256, 256), f = Math.floor(t * 24);
    for (let i = 0; i < id.data.length; i += 4) { const n = (Math.sin((i + f * 7919) * 12.9898) * 43758.5453) % 1, v2 = 128 + (n < 0 ? n + 1 : n) * 127 - 64; id.data[i] = id.data[i + 1] = id.data[i + 2] = v2; id.data[i + 3] = 255; }
    GR.putImageData(id, 0, 0); main.save(); main.globalCompositeOperation = 'overlay'; main.globalAlpha = TH.grain * 4; main.fillStyle = main.createPattern(grain, 'repeat'); main.fillRect(0, 0, W, H); main.restore(); }
}
function draw(t) {
  t = clamp(t, 0, T.dur - 1e-4);
  const SC = OP._scenes; let j = SC.length - 1; while (j > 0 && SC[j].at > t) j--;
  const sc = SC[j], nx = SC[j + 1], pv = SC[j - 1], lt = t - sc.at;
  let pair = null;   // [from, to, k] for an overlapping transition
  if (nx && (nx.in === 'dissolve' || nx.in === 'wipe') && t > nx.at - DUR[nx.in] / 2) pair = [sc, nx, (t - nx.at + DUR[nx.in] / 2) / DUR[nx.in], nx.in];
  else if (pv && (sc.in === 'dissolve' || sc.in === 'wipe') && lt < DUR[sc.in] / 2) pair = [pv, sc, (lt + DUR[sc.in] / 2) / DUR[sc.in], sc.in];
  main.setTransform(1, 0, 0, 1, 0, 0); main.globalAlpha = 1; main.globalCompositeOperation = 'source-over'; main.filter = 'none';
  if (pair) {
    const [a, b, k, kind] = pair; paint(a, t, A); paint(b, t, B); main.drawImage(bufA, 0, 0);
    if (kind === 'dissolve') { main.globalAlpha = eio(k); main.drawImage(bufB, 0, 0); main.globalAlpha = 1; }
    else { const e = eio(k), x = -500 + (W + 1000) * e, sl = 420;
      main.save(); main.beginPath(); main.moveTo(x - sl, H); main.lineTo(x + sl, 0); main.lineTo(-2000, 0); main.lineTo(-2000, H); main.closePath(); main.clip(); main.drawImage(bufB, 0, 0); main.restore();
      main.save(); main.globalCompositeOperation = 'lighter'; main.strokeStyle = 'rgba(255,240,220,0.75)'; main.lineWidth = 26; main.beginPath(); main.moveTo(x - sl, H); main.lineTo(x + sl, 0); main.stroke(); main.restore(); }
  } else { paint(sc, t, A); main.drawImage(bufA, 0, 0); }
  setCtx(main);
  finish(t);
  // flashes and fades
  const over = (col, a) => { if (a <= 0) return; main.save(); main.globalAlpha = clamp(a); main.fillStyle = col; main.fillRect(0, 0, W, H); main.restore(); };
  for (const [kind, col] of [['white', '#fffaf0'], ['fade', '#000000']]) {
    if (nx && nx.in === kind && t > nx.at - DUR[kind][0]) over(col, (t - nx.at + DUR[kind][0]) / DUR[kind][0]);
    if (sc.in === kind && lt < DUR[kind][1]) over(col, 1 - lt / DUR[kind][1]);
  }
  main.setTransform(1, 0, 0, 1, 0, 0); main.globalAlpha = 1; main.letterSpacing = '0px';
  drawCaption(t);
  const fade = Math.min(clamp(t / 0.25), clamp((T.dur - t) / 0.45));
  if (fade < 1) over('#000000', 1 - fade);
}

(async () => {
  try {
    const script = await (await fetch('script.json', { cache: 'no-store' })).json();
    TH = THEMES[script.theme] || THEMES.tv;
    await Promise.all([document.fonts.load('600 40px Fredoka'), document.fonts.load('700 40px Fredoka')]);
    await loadTiming();
    buildCaptions(script);
    OP.script = script;
    const { scenes, cues } = buildShots(script);
    OP._scenes = scenes.sort((a, b) => a.at - b.at);
    OP.duration = () => T.dur;
    OP.draw = draw;
    OP.frame = (t, q = 0.92) => { draw(t); return cv.toDataURL('image/jpeg', q); };
    OP.shots = () => OP._scenes.map((s, i, A_) => ({ id: s.id, at: +s.at.toFixed(3), end: +(i < A_.length - 1 ? A_[i + 1].at : T.dur).toFixed(3), note: s.note || '' }));
    OP.captions = () => captionList().map((c) => ({ s: +c.s.toFixed(3), e: +c.e.toFixed(3), text: c.text }));
    OP.cues = () => cues.slice().sort((a, b) => a.t - b.t);
    OP.ready = true;
    const q = new URLSearchParams(location.search);
    if (!q.has('capture')) {
      if (q.has('t')) draw(+q.get('t'));
      else {
        const audio = new Audio('data/mix.wav'); let t0 = null; const btn = document.getElementById('play'); btn.hidden = false;
        btn.onclick = () => { btn.hidden = true; t0 = performance.now(); audio.currentTime = 0; audio.play().catch(() => {}); };
        const loop = (now) => { const tt = t0 == null ? 0 : (now - t0) / 1000; draw(tt); if (t0 != null && tt > T.dur) { t0 = null; btn.hidden = false; } requestAnimationFrame(loop); };
        requestAnimationFrame(loop);
      }
    }
  } catch (e) { OP.bootError = String((e && e.stack) || e); console.error(e); }
})();
