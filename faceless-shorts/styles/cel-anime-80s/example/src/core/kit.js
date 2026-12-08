// CEL ANIME 80s kit: everything is drawn in canvas 2D, in the look of an 80s TV-anime cel:
// thin dark-violet ink lines, flat colour with ONE hard-edged shade on the side away from the light, a rim of
// sunset light on the lit edge, big glossy white highlights, star glints, soft painted skies, film grain.
// World = 1080 x 1920 (9:16). Light comes from the sun on the LEFT unless a scene says otherwise (setLight).
import { T } from './timing.js';

export const cv = document.getElementById('cv'), ctx = cv.getContext('2d'), X = ctx;
export const W = 1080, H = 1920, PI = Math.PI, TAU = PI * 2;
export const INK = '#26193d';
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const lerp = (a, b, k) => a + (b - a) * k;
export const eo = (k) => 1 - Math.pow(1 - clamp(k), 3);
export const eio = (k) => { k = clamp(k); return k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; };
export const eob = (k) => { k = clamp(k); const c = 1.70158; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
export const prog = (t, t0, d) => clamp((t - t0) / d);
export const win = (t, a, b) => t >= a && t < b;
export function keyed(t, keys) { // keys: [[t, [cx, cy, z]], ...] eased between keys
  if (t <= keys[0][0]) return keys[0][1]; let i = 0; while (i < keys.length - 1 && keys[i + 1][0] <= t) i++;
  if (i === keys.length - 1) return keys[i][1]; const [t0, a] = keys[i], [t1, b] = keys[i + 1], k = eio((t - t0) / (t1 - t0));
  return a.map((v, j) => lerp(v, b[j], k)); }
export const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
let seed = 7; export const srand = (s) => (seed = s); export const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

// ═══ paths ═══
export function P(pts, close = true) { X.beginPath(); X.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) { const p = pts[i]; if (p.length === 6) X.bezierCurveTo(...p); else if (p.length === 4) X.quadraticCurveTo(...p); else X.lineTo(p[0], p[1]); }
  if (close) X.closePath(); }
export function cap(ax, ay, bx, by, wa, wb, cont) { const a = Math.atan2(by - ay, bx - ax), nx = -Math.sin(a), ny = Math.cos(a);
  if (!cont) X.beginPath(); X.moveTo(ax + nx * wa, ay + ny * wa); X.lineTo(bx + nx * wb, by + ny * wb);
  X.arc(bx, by, wb, a + PI / 2, a - PI / 2, true); X.lineTo(ax - nx * wa, ay - ny * wa); X.arc(ax, ay, wa, a - PI / 2, a + PI / 2, true); X.closePath(); }
export const rr = (x, y, w, h, r) => { X.beginPath(); X.roundRect(x, y, w, h, r); };
export const ell = (x, y, rx, ry, a = 0) => { X.beginPath(); X.ellipse(x, y, rx, ry, a, 0, TAU); };

// ═══ cel shading ═══
// SX = the side away from the light (+1 = right). cel(path, base, shade, opts): a hard shade crescent away from the
// light, a rim of light on the lit edge, ink outline. opts: k (shade width), r (rim width), rim (colour or null), lw, line, inner()
let SX = 1, RIM = '#ffc27a';
export const setLight = (side, rim) => { SX = side; if (rim) RIM = rim; };
export function cel(path, base, shade, o = {}) {
  const k = o.k ?? 10, r = o.r ?? 5, rim = 'rim' in o ? o.rim : RIM;
  const pp = () => { X.beginPath(); path(); };
  X.save(); pp(); X.clip();
  // edge: a back-light rim on the lit outline only = the shape minus itself shifted away from the light
  if (o.edge) { X.globalAlpha = o.edgeA ?? 1; X.fillStyle = o.edgeC || RIM; pp(); X.fill(); X.globalAlpha = 1;
    const ex = SX * o.edge, ey = o.edge * .55; X.translate(ex, ey); pp(); X.translate(-ex, -ey); X.clip(); }
  X.fillStyle = shade; pp(); X.fill();
  if (rim) { X.save(); X.translate(-SX * (k + r), -k * .3); X.fillStyle = rim; pp(); X.fill(); X.restore(); }
  X.save(); X.translate(-SX * k, -k * .3); X.fillStyle = base; pp(); X.fill(); X.restore();
  if (o.inner) o.inner();
  X.restore();
  if (o.line !== false) { pp(); X.lineWidth = o.lw ?? 3; X.strokeStyle = o.ink || INK; X.lineJoin = 'round'; X.lineCap = 'round'; X.stroke(); }
}
export function flat(path, fill, lw = 3) { X.beginPath(); path(); X.fillStyle = fill; X.fill(); if (lw) { X.lineWidth = lw; X.strokeStyle = INK; X.lineJoin = 'round'; X.stroke(); } }
export function shine(pts, a = .9) { X.save(); X.fillStyle = `rgba(255,255,255,${a})`; P(pts); X.fill(); X.restore(); }
/** the 80s four-point star glint */
export function glint(x, y, r, a = 1) { if (a <= 0 || r <= 0) return; X.save(); X.globalAlpha = clamp(a); X.translate(x, y);
  X.shadowColor = 'rgba(255,255,255,.95)'; X.shadowBlur = r * .9; X.fillStyle = '#fff'; X.beginPath();
  for (let i = 0; i < 8; i++) { const ang = i * PI / 4, q = i % 2 ? r * .14 : (i % 4 === 0 ? r : r * .62); X.lineTo(Math.cos(ang) * q, Math.sin(ang) * q); }
  X.closePath(); X.fill(); X.restore(); }
/** a glint that pops in at t0 and fades over d */
export const glintAt = (t, t0, x, y, r, d = .7) => { if (t < t0 || t > t0 + d) return; const k = (t - t0) / d; glint(x, y, r * Math.sin(PI * Math.min(1, k * 1.4)), 1 - k * .3); };

// ═══ offscreen cache (skies and lands are painted once, with blur) ═══
const CACHE = {};
// paint(g) draws with its own context g (never the helpers above, which draw on the main canvas)
export function cached(key, w, h, paint) { if (!CACHE[key]) { const c = document.createElement('canvas'); c.width = w; c.height = h; paint(c.getContext('2d')); CACHE[key] = c; } return CACHE[key]; }

// ═══ themes: the sky + light of each time of day ═══
export const THEMES = {
  dusk: { sky: [[0, '#2a1d63'], [.3, '#5b2a88'], [.55, '#b8458a'], [.75, '#f2788a'], [.9, '#ffb08a'], [1, '#ffd9a0']], sun: [220, 1000, '#fff3d0'], clouds: ['#f08fc0', '#c35aa6', '#ff9fb0', '#ffc39a', '#8f4aa0'],
    snow: '#f4e4f4', snowS: '#9c86c8', snowRim: '#ffd0b0', far: '#7a5aa6', far2: '#a77ab8', trees: '#3c2d63', treesS: '#2a1f4a', rim: '#ffc27a', amb: 'rgba(255,150,170,.0)' },
  night: { sky: [[0, '#070a26'], [.45, '#141a52'], [.8, '#2a2a6e'], [1, '#4a3a80']], moon: [800, 330], clouds: ['#2a3070', '#34307a', '#3a3a88', '#2a2a66', '#222a5e'],
    snow: '#9fb0e6', snowS: '#5a64a8', snowRim: '#d8e4ff', far: '#2a3270', far2: '#38408a', trees: '#141838', treesS: '#0c0f28', rim: '#b8d0ff', stars: true },
  dawn: { sky: [[0, '#4a6fc0'], [.4, '#8fa6e0'], [.7, '#f0b8c8'], [.88, '#ffd6b0'], [1, '#fff0c8']], sun: [860, 1040, '#fffbe8'], clouds: ['#ffd0e0', '#c8c8f0', '#ffe0d0', '#f0c0d8', '#b8b8e8'],
    snow: '#fbf6ff', snowS: '#b0b4e0', snowRim: '#fff0d8', far: '#9aa6d8', far2: '#c0c4e8', trees: '#4a4f86', treesS: '#33386a', rim: '#fff0c0' },
};
let TH = THEMES.dusk; export const theme = (k) => (TH = THEMES[k]); export const TNOW = () => TH;

/** the painted sky of a theme: gradient, sun or moon glow, soft blurred clouds, stars; cached */
export function sky(k, drift = 0) {
  const c = cached('sky-' + k, W, H, (g) => { const th = THEMES[k]; srand(k.length * 31 + 5);
    const gr = g.createLinearGradient(0, 0, 0, 1250); for (const [s, col] of th.sky) gr.addColorStop(s, col); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    if (th.stars) for (let i = 0; i < 160; i++) { g.fillStyle = `rgba(255,255,255,${.2 + rnd() * .7})`; g.beginPath(); g.arc(rnd() * W, rnd() * 1000, .8 + rnd() * 2.2, 0, TAU); g.fill(); }
    if (th.sun) { const [x, y, col] = th.sun, r = g.createRadialGradient(x, y, 10, x, y, 620); r.addColorStop(0, col); r.addColorStop(.18, 'rgba(255,230,180,.85)'); r.addColorStop(1, 'rgba(255,190,140,0)'); g.fillStyle = r; g.fillRect(0, 0, W, H); }
    if (th.moon) { const [x, y] = th.moon, r = g.createRadialGradient(x, y, 30, x, y, 360); r.addColorStop(0, 'rgba(220,230,255,.55)'); r.addColorStop(1, 'rgba(120,140,255,0)'); g.fillStyle = r; g.fillRect(0, 0, W, H);
      g.fillStyle = '#f4f2ff'; g.beginPath(); g.arc(x, y, 58, 0, TAU); g.fill(); g.fillStyle = 'rgba(180,190,240,.5)'; g.beginPath(); g.arc(x - 16, y - 10, 12, 0, TAU); g.arc(x + 18, y + 16, 8, 0, TAU); g.fill(); }
    g.filter = 'blur(16px)';
    const cl = [[-80, 300, 820, 70], [400, 240, 800, 50], [-60, 560, 640, 80], [520, 700, 700, 60], [-100, 860, 900, 60], [600, 960, 600, 50], [120, 450, 520, 40]];
    cl.forEach(([x, y, w, h], i) => { g.fillStyle = th.clouds[i % th.clouds.length]; g.beginPath();
      for (let j = 0; j <= 10; j++) g.ellipse(x + w * j / 10, y + Math.sin(j * 1.7 + x) * 10, w / 9, h * (.6 + rnd() * .5), 0, 0, TAU); g.fill(); g.fillRect(x + w * .05, y - h * .2, w * .9, h * .6); });
    g.filter = 'none'; });
  X.drawImage(c, drift % W, 0); if (drift) X.drawImage(c, drift % W - W, 0);
}

/** distant mountains, a forest band and a snowfield to the horizon (y = horizon); cached per theme */
export function land(k, hy = 1120) {
  const c = cached('land-' + k + hy, W, H, (g) => { const th = THEMES[k]; srand(99);
    // far mountains
    g.filter = 'blur(2px)'; g.fillStyle = th.far2; g.beginPath(); g.moveTo(0, hy);
    for (let x = 0; x <= W; x += 60) g.lineTo(x, hy - 160 - Math.sin(x / 140) * 70 - Math.sin(x / 47) * 18); g.lineTo(W, hy); g.fill();
    g.fillStyle = th.far; g.beginPath(); g.moveTo(0, hy); for (let x = 0; x <= W; x += 40) g.lineTo(x, hy - 80 - Math.sin(x / 90 + 2) * 40 - Math.sin(x / 33) * 10); g.lineTo(W, hy); g.fill();
    g.filter = 'none';
    // snow caps catching the light
    g.fillStyle = th.snowRim; g.globalAlpha = .5; for (let x = 30; x < W; x += 140) { const y = hy - 150 - Math.sin(x / 140) * 70; g.beginPath(); g.moveTo(x - 40, y + 40); g.lineTo(x, y); g.lineTo(x + 30, y + 30); g.fill(); } g.globalAlpha = 1;
    // forest band: cel pines
    for (let i = 0; i < 70; i++) { const x = (i / 70) * W + rnd() * 20 - 10, s = .5 + rnd() * .5, y = hy + 6 + rnd() * 14; pineTo(g, x, y, 60 * s, th); }
    // snowfield
    const sg = g.createLinearGradient(0, hy, 0, H); sg.addColorStop(0, th.snowS); sg.addColorStop(.12, th.snow); sg.addColorStop(1, th.snowS); g.fillStyle = sg; g.fillRect(0, hy + 14, W, H - hy);
    g.strokeStyle = th.snowS; g.globalAlpha = .55; g.lineWidth = 3; for (let i = 0; i < 9; i++) { const y = hy + 60 + i * i * 9; g.beginPath(); g.moveTo(-20, y); g.bezierCurveTo(300, y - 18, 700, y + 22, 1100, y - 6); g.stroke(); } g.globalAlpha = 1; });
  X.drawImage(c, 0, 0);
}
function pineTo(g, x, y, h, th) { const w = h * .42;
  g.fillStyle = th.trees; g.beginPath(); g.moveTo(x, y - h); for (let i = 0; i < 3; i++) { const yy = y - h + (i + 1) * h / 3; g.lineTo(x + w * (i + 1) / 3, yy); g.lineTo(x + w * (i + .4) / 3, yy); } g.lineTo(x, y); g.closePath(); g.fill();
  g.fillStyle = th.treesS; g.beginPath(); g.moveTo(x, y - h); for (let i = 0; i < 3; i++) { const yy = y - h + (i + 1) * h / 3; g.lineTo(x - w * (i + 1) / 3, yy); g.lineTo(x - w * (i + .4) / 3, yy); } g.lineTo(x, y); g.closePath(); g.fill();
  g.fillStyle = th.snow; g.globalAlpha = .8; g.beginPath(); g.moveTo(x, y - h); g.lineTo(x - w * .25, y - h * .72); g.lineTo(x + w * .2, y - h * .74); g.fill(); g.globalAlpha = 1; }
/** one foreground pine, cel-shaded with snow on its tiers; origin = trunk base */
export function pine(x, y, h) { const w = h * .4;
  for (let i = 0; i < 4; i++) { const top = y - h + i * h * .2, bot = top + h * .34, ww = w * (.45 + i * .22);
    cel(() => P([[x, top], [x + ww, bot], [x - ww, bot]]), TH.trees, TH.treesS, { k: 8 });
    X.fillStyle = TH.snow; P([[x, top + 4], [x + ww * .7, bot - 10], [x + ww * .3, bot - 16], [x, bot - 22], [x - ww * .5, bot - 14], [x - ww * .7, bot - 10]]); X.fill(); }
  flat(() => X.rect(x - 8, y - h * .2, 16, h * .2), '#4a2a2a', 2); }

/** falling snow; near flakes are bigger and blurred; amount 0..1 */
export function snow(t, amount = 1, wind = 30, layerSeed = 1) {
  const n = Math.round(150 * amount); X.save();
  for (let i = 0; i < n; i++) { const z = hash(i * 3.1 + layerSeed), sp = 50 + z * 170, r = 1.5 + z * z * 7;
    const x = ((hash(i * 7.7 + layerSeed) * (W + 200) + t * wind * (.4 + z) + Math.sin(t * (.6 + z) + i) * 26) % (W + 200) + W + 200) % (W + 200) - 100;
    const y = ((hash(i * 1.3 + layerSeed) * H + t * sp) % H + H) % H;
    X.globalAlpha = .45 + z * .5; X.fillStyle = '#fff'; X.beginPath(); X.arc(x, y, r, 0, TAU); X.fill(); }
  X.restore(); }

// ═══ the station ═══
/** rails seen from the side at height y (the top of the rail), across the whole frame, with sleepers and snow */
export function rails(y) {
  X.fillStyle = '#3a3150'; X.fillRect(0, y + 8, W, 26);
  for (let x = -20; x < W + 40; x += 46) { X.fillStyle = '#5a4560'; X.fillRect(x, y + 14, 30, 14); }
  X.fillStyle = '#8a8aa8'; X.fillRect(0, y, W, 9); X.fillStyle = '#e8e8ff'; X.fillRect(0, y, W, 2.5);
  X.fillStyle = TH.snow; for (let x = 0; x < W; x += 92) { X.beginPath(); X.ellipse(x + 40, y + 30, 40, 7, 0, 0, TAU); X.fill(); }
}
/** the platform: snow-covered concrete slab seen from the side, from x0 to x1; top surface at y (edge), depth d */
export function platform(x0, x1, y, d = 90) {
  cel(() => P([[x0, y], [x1, y], [x1, y + d + 70], [x0 + 20, y + d + 70]]), '#b9a8c8', '#7a6a98', { k: 14 }); // concrete front face
  X.fillStyle = 'rgba(40,20,60,.25)'; for (let x = x0 + 80; x < x1; x += 120) X.fillRect(x, y + 10, 3, d + 60);
  // snow on top + the yellow tactile line poking through
  cel(() => P([[x0 - 6, y + 4], [x0 + 10, y - 26, x0 + 60, y - 30, x0 + 120, y - 28], [x1, y - 30], [x1, y + 10], [x0 + 60, y + 14, x0 + 10, y + 16, x0 - 6, y + 4]]), TH.snow, TH.snowS, { k: 8, rim: TH.snowRim });
  X.fillStyle = '#f2c43a'; X.globalAlpha = .85; for (let x = x0 + 40; x < x1; x += 60) X.fillRect(x, y - 18, 34, 6); X.globalAlpha = 1;
}
/** the little waiting hut; origin = bottom-left; lit 0..1 = window glow */
export function hut(x, y, lit = 1, w = 280, h = 300) {
  // walls
  cel(() => X.rect(x, y - h, w, h), '#a86a4a', '#6e3e34', { k: 18, inner: () => { X.strokeStyle = 'rgba(40,10,20,.35)'; X.lineWidth = 3; for (let yy = y - h + 26; yy < y; yy += 26) { X.beginPath(); X.moveTo(x, yy); X.lineTo(x + w, yy); X.stroke(); } } });
  // window with warm light
  const wx = x + 40, wy = y - h + 70, ww = 120, wh = 100;
  flat(() => X.rect(wx - 8, wy - 8, ww + 16, wh + 16), '#e8dcc8', 3);
  const lg = X.createLinearGradient(0, wy, 0, wy + wh); lg.addColorStop(0, lit > .5 ? '#ffe39a' : '#2a2650'); lg.addColorStop(1, lit > .5 ? '#ffb05a' : '#1a1838');
  X.fillStyle = lg; X.fillRect(wx, wy, ww, wh); if (lit > 0 && lit < 1) { X.fillStyle = `rgba(255,220,140,${lit})`; X.fillRect(wx, wy, ww, wh); }
  X.strokeStyle = INK; X.lineWidth = 4; X.strokeRect(wx, wy, ww, wh); X.beginPath(); X.moveTo(wx + ww / 2, wy); X.lineTo(wx + ww / 2, wy + wh); X.moveTo(wx, wy + wh / 2); X.lineTo(wx + ww, wy + wh / 2); X.stroke();
  if (lit > .05) { X.save(); X.globalAlpha = lit * .5; const gl = X.createRadialGradient(wx + ww / 2, wy + wh / 2, 10, wx + ww / 2, wy + wh / 2, 220); gl.addColorStop(0, 'rgba(255,210,120,.9)'); gl.addColorStop(1, 'rgba(255,190,100,0)'); X.fillStyle = gl; X.fillRect(wx - 220, wy - 220, ww + 440, wh + 440); X.restore(); }
  // snow on the sill
  X.fillStyle = TH.snow; ell(wx + ww / 2, wy + wh + 10, ww / 2 + 14, 8); X.fill();
  // door
  cel(() => X.rect(x + w - 90, y - h + 80, 66, h - 80), '#8a4a3a', '#5a2a24', { k: 8 });
  X.fillStyle = '#ffd84a'; X.beginPath(); X.arc(x + w - 36, y - h / 2 + 30, 5, 0, TAU); X.fill();
  // roof with a thick cap of snow
  cel(() => P([[x - 30, y - h + 6], [x + w / 2, y - h - 70], [x + w + 30, y - h + 6]]), '#6a3a5a', '#45223f', { k: 12 });
  cel(() => P([[x - 40, y - h + 4], [x - 30, y - h - 20, x + w / 2, y - h - 104, x + w / 2, y - h - 104], [x + w + 40, y - h - 20, x + w + 40, y - h + 4, x + w + 40, y - h + 4], [x + w + 50, y - h + 26, x + w - 10, y - h + 10, x + w / 2, y - h + 18], [x + 20, y - h + 24, x - 50, y - h + 26, x - 40, y - h + 4]]), TH.snow, TH.snowS, { k: 10, rim: TH.snowRim });
  // icicles
  X.fillStyle = '#e8f0ff'; for (let i = 0; i < 9; i++) { const ix = x - 20 + i * (w + 40) / 8, l = 12 + hash(i + x) * 26; P([[ix - 5, y - h + 20], [ix + 5, y - h + 20], [ix, y - h + 20 + l]]); X.fill(); }
}
/** the station nameboard: white board with the name and its neighbours; origin = bottom centre */
export function nameboard(x, y, snowK = 0) {
  for (const px of [x - 120, x + 120]) flat(() => X.rect(px - 7, y - 220, 14, 220), '#5a5a7a', 2.5);
  cel(() => X.rect(x - 170, y - 260, 340, 110), '#f4f2ff', '#b8b4d8', { k: 10, inner: () => {
    X.fillStyle = '#2a4aa8'; X.fillRect(x - 170, y - 186, 340, 12);
    X.fillStyle = INK; X.textAlign = 'center'; X.font = '700 40px Fredoka, sans-serif'; X.fillText('KYU-SHIRATAKI', x, y - 202);
    X.font = '600 18px Fredoka, sans-serif'; X.fillText('◀ SHIRATAKI', x - 92, y - 157); X.fillText('SHIMO-SHIRATAKI ▶', x + 82, y - 157); X.textAlign = 'left'; } });
  X.fillStyle = TH.snow; ell(x, y - 262, 176, 10 + snowK * 10); X.fill();
  if (snowK > 0) { X.save(); X.globalAlpha = snowK * .8; X.fillStyle = TH.snow; rr(x - 170, y - 262, 340, 112 * snowK * .8, 20); X.fill(); X.restore(); }
}
/** a platform lamp; on 0..1 */
export function lamp(x, y, on = 1, h = 360) {
  flat(() => X.rect(x - 7, y - h, 14, h), '#4a4a6a', 2.5);
  flat(() => P([[x - 8, y - h], [x + 60, y - h - 10], [x + 64, y - h + 4], [x - 8, y - h + 12]]), '#4a4a6a', 2.5);
  flat(() => P([[x + 36, y - h], [x + 80, y - h], [x + 70, y - h + 26], [x + 46, y - h + 26]]), on > .5 ? '#fff3c0' : '#6a6a8a', 2.5);
  if (on > 0) { X.save(); X.globalAlpha = on * .7; const g = X.createRadialGradient(x + 58, y - h + 30, 4, x + 58, y - h + 30, 260); g.addColorStop(0, 'rgba(255,230,160,.9)'); g.addColorStop(1, 'rgba(255,200,120,0)'); X.fillStyle = g; X.fillRect(x - 220, y - h - 230, 560, 520);
    X.globalAlpha = on * .18; X.fillStyle = '#fff0c0'; P([[x + 46, y - h + 26], [x + 70, y - h + 26], [x + 190, y], [x - 70, y]]); X.fill(); X.restore(); }
  X.fillStyle = TH.snow; ell(x + 26, y - h - 8, 40, 6); X.fill();
}
/** power poles with sagging wires across the frame (an 80s anime staple) */
export function poles(y0, xs, h = 520) {
  X.strokeStyle = INK; X.lineWidth = 2.5;
  for (let w = 0; w < 3; w++) { X.beginPath(); xs.forEach((x, i) => { const y = y0 - h + 30 + w * 22; if (i === 0) X.moveTo(-40, y + 30); const px = i ? xs[i - 1] : -40; X.quadraticCurveTo((px + x) / 2, y + 60, x, y); }); X.quadraticCurveTo(W + 20, y0 - h + 120 + w * 22, W + 60, y0 - h + 60 + w * 22); X.stroke(); }
  for (const x of xs) { cel(() => X.rect(x - 9, y0 - h, 18, h), '#5a3a4a', '#3a2232', { k: 6 }); flat(() => X.rect(x - 50, y0 - h + 26, 100, 10), '#5a3a4a', 2.5); X.fillStyle = TH.snow; X.fillRect(x - 50, y0 - h + 22, 100, 5); }
}

// ═══ the train: a one-car diesel railcar, side view; origin = bottom of the front end; it faces +x; length ~720 ═══
// cars: how many coupled cars (default 2). Car 0 leads with its headlight; the last car is turned round, so its own cab
// faces back with red tail lights. o.inside draws someone in a window of car 0.
export function train(x, y, o = {}) {
  const n = o.cars ?? 2, L = 720, s = o.s || 1;
  X.save(); X.translate(x, y); X.scale(s, s);
  for (let c = n - 1; c >= 0; c--) { X.save(); X.translate(-c * (L + 40), 0);
    if (c > 0) { flat(() => rr(-34, -230, 40, 170, 6), '#2a2238', 2.5); X.fillStyle = '#4a4058'; X.fillRect(-36, -70, 44, 14); } // the gangway to the car in front
    if (c === n - 1 && n > 1) { X.translate(-L + 16, 0); X.scale(-1, 1); trainCar({ ...o, tail: true, inside: null }); }
    else trainCar(c === 0 ? o : { ...o, inside: null, headlight: 0 });
    X.restore(); }
  X.restore();
}
function trainCar(o) {
  const L = 720, H_ = 290, lit = o.lit ?? .3, door = o.door || 0;
  // bogies + wheels
  for (const bx of [-L + 120, -170]) { flat(() => rr(bx - 70, -40, 140, 34, 8), '#2a2238', 2.5); for (const wx of [-36, 36]) { flat(() => ell(bx + wx, -8, 22, 22), '#1a1424', 2.5); X.fillStyle = '#8a8aa8'; ell(bx + wx, -8, 7, 7); X.fill(); } }
  // body
  const body = () => P([[-L, -40], [-L, -H_ + 20, -L, -H_, -L + 20, -H_], [-60, -H_], [-10, -H_ + 10, 10, -H_ + 70, 14, -H_ + 110], [16, -40]]);
  cel(body, '#f2ece0', '#b4a8bc', { k: 14, inner: () => {
    X.fillStyle = '#3aa26a'; X.fillRect(-L, -120, L + 30, 22); X.fillStyle = '#2a6ac0'; X.fillRect(-L, -96, L + 30, 8);
    X.fillStyle = '#8a8aa8'; X.fillRect(-L, -56, L + 30, 10); } });
  // windows
  const winC = lit > .5 ? ['#ffe6a8', '#ffb86a'] : ['#3a4a8a', '#7aa0e0'];
  for (let i = 0; i < 7; i++) { if (i === 3) continue; const wx = -L + 40 + i * 92; X.save(); rr(wx, -H_ + 50, 70, 90, 8); const g = X.createLinearGradient(0, -H_ + 50, 0, -H_ + 140); g.addColorStop(0, winC[0]); g.addColorStop(1, winC[1]); X.fillStyle = g; X.fill(); X.clip();
    if (o.inside && i === o.inside.win) o.inside.draw(wx + 35, -H_ + 140);
    if (lit <= .5) { X.fillStyle = 'rgba(255,255,255,.55)'; P([[wx + 10, -H_ + 50], [wx + 26, -H_ + 50], [wx + 4, -H_ + 140], [wx - 12, -H_ + 140]]); X.fill(); }
    X.restore(); X.strokeStyle = INK; X.lineWidth = 3; rr(wx, -H_ + 50, 70, 90, 8); X.stroke(); }
  // door (two leaves that slide apart)
  const dx = -L + 40 + 3 * 92 - 6, dw = 82, op = door * 34;
  X.fillStyle = lit > .5 ? '#ffe0a0' : '#2a2448'; X.fillRect(dx, -H_ + 40, dw, H_ - 82);
  for (const [sx, sgn] of [[dx, -1], [dx + dw / 2, 1]]) cel(() => X.rect(sx + sgn * op, -H_ + 40, dw / 2, H_ - 82), '#e6dece', '#a89cb2', { k: 6, rim: null });
  // cab window + headlight
  cel(() => P([[-50, -H_ + 30], [-14, -H_ + 30], [2, -H_ + 110], [-50, -H_ + 110]]), '#5a78c0', '#3a4a8a', { k: 6, rim: null, inner: () => shine([[-40, -H_ + 34], [-30, -H_ + 34], [-38, -H_ + 104], [-48, -H_ + 104]], .7) });
  const hl = o.tail ? 0 : (o.headlight ?? 1); flat(() => ell(4, -78, 12, 12), o.tail ? '#ff3a4a' : hl ? '#fff8d0' : '#c8c0a8', 2.5);
  if (o.tail) { X.save(); X.globalCompositeOperation = 'lighter'; const g = X.createRadialGradient(4, -78, 2, 4, -78, 60); g.addColorStop(0, 'rgba(255,60,80,.8)'); g.addColorStop(1, 'rgba(255,40,60,0)'); X.fillStyle = g; X.fillRect(-60, -140, 130, 130); X.restore(); }
  if (hl) { X.save(); X.globalCompositeOperation = 'lighter'; const g = X.createRadialGradient(10, -78, 4, 10, -78, 160 * hl); g.addColorStop(0, 'rgba(255,250,210,.9)'); g.addColorStop(1, 'rgba(255,240,180,0)'); X.fillStyle = g; X.fillRect(-150, -240, 330, 330); X.restore(); }
  // roof: AC box, exhaust, a cap of snow
  flat(() => rr(-L + 200, -H_ - 22, 180, 26, 6), '#c8c0d0', 2.5); flat(() => X.rect(-L + 60, -H_ - 30, 20, 32), '#4a4a5a', 2.5);
  X.fillStyle = TH.snow; P([[-L, -H_ + 2], [-L + 10, -H_ - 12, -100, -H_ - 14, -60, -H_ + 2]]); X.fill();
}

// ═══ the girl (always small, seen from behind or in profile, never a close-up face) ═══
const G = { coat: '#2f3f7a', coatS: '#1d264e', scarf: '#e0384a', scarfS: '#9a1f38', hair: '#2e2140', hairS: '#1b1228', hat: '#f2e8f0', hatS: '#b8a8c8', tights: '#2a2238', boot: '#6a3a2a', bag: '#7a4a2a', bagS: '#4e2c18', skin: '#f6c7a6' };
/** standing, seen from behind; origin = feet; ~520 tall at s 1. breath: puffs of breath to her right (t-driven) */
export function girlBack(x, y, s = 1, t = 0, o = {}) { X.save(); X.translate(x, y); X.scale(s, s);
  const sway = Math.sin(t * 1.3) * 2 + (o.walk ? Math.sin(t * 8) * 4 : 0);
  // legs + boots
  for (const lx of [-26, 26]) { cel(() => cap(lx, -170, lx * .9, -34, 15, 13), G.tights, '#151020', { k: 5 }); cel(() => P([[lx * .9 - 20, -46], [lx * .9 + 18, -46], [lx * .9 + 22, 0], [lx * .9 - 24, 0]]), G.boot, '#3e2016', { k: 6 }); }
  // skirt hem peeking under the coat
  cel(() => P([[-74, -200], [74, -200], [80, -168], [-80, -168]]), '#5a4a6a', '#3a2e48', { k: 6 });
  // coat
  const coat = () => P([[-62, -420], [-20, -432], [20, -432], [62, -420], [70, -330, 84, -260, 92, -180], [-92, -180], [-84, -260, -70, -330, -62, -420]]);
  cel(coat, G.coat, G.coatS, { k: 14, inner: () => { X.strokeStyle = 'rgba(10,10,40,.5)'; X.lineWidth = 3; X.beginPath(); X.moveTo(-50, -250); X.quadraticCurveTo(0, -240, 50, -250); X.stroke();
    X.fillStyle = G.coatS; X.fillRect(-30, -300, 60, 8); } });
  // arms
  for (const sx of [-1, 1]) { cel(() => { cap(sx * 64, -412, sx * 82, -300, 19, 16); cap(sx * 82, -300, sx * 86, -222, 16, 14, true); }, G.coat, G.coatS, { k: 8 });
    cel(() => ell(sx * 86, -212, 13, 15), '#e04a5a', '#9a2a3a', { k: 4 }); } // red mittens
  // school bag on her right shoulder
  X.strokeStyle = G.bagS; X.lineWidth = 7; X.beginPath(); X.moveTo(-40, -428); X.lineTo(70, -300); X.stroke();
  cel(() => rr(52, -300, 70, 90, 10), G.bag, G.bagS, { k: 8, inner: () => { X.fillStyle = '#e8c070'; X.fillRect(76, -276, 22, 10); } });
  // hair falling over the coat
  cel(() => P([[-50, -470], [-62, -420, -58, -380, -50, -350], [-20, -344], [0, -352], [20, -344], [50, -350], [58, -380, 62, -420, 50, -470]]), G.hair, G.hairS, { k: 8 });
  // head (back) + knit hat with a pompom
  cel(() => ell(0, -486, 46, 50), G.hair, G.hairS, { k: 9 });
  cel(() => P([[-50, -486], [-52, -540, 52, -540, 50, -486], [30, -478, -30, -478, -50, -486]]), G.hat, G.hatS, { k: 8, inner: () => { X.strokeStyle = 'rgba(120,100,150,.5)'; X.lineWidth = 2; for (let i = -40; i <= 40; i += 12) { X.beginPath(); X.moveTo(i, -486); X.lineTo(i * .8, -530); X.stroke(); } } });
  cel(() => ell(4, -548, 16, 15), '#ff8fb0', '#c85a80', { k: 5 });
  // scarf: a wrap + a tail down the back
  cel(() => P([[-56, -446], [56, -446], [58, -420], [-58, -420]]), G.scarf, G.scarfS, { k: 6 });
  cel(() => P([[10, -430], [40, -430], [44 + sway, -350], [20 + sway, -346]]), G.scarf, G.scarfS, { k: 5, inner: () => { X.fillStyle = '#fff3'; X.fillRect(10, -400, 40, 6); } });
  X.restore();
  if (o.breath) breath(x + 40 * s, y - 470 * s, s, t);
}
/** her breath steaming in the cold: soft white puffs drifting up-right */
export function breath(x, y, s, t) { X.save(); X.filter = 'blur(4px)';
  for (let i = 0; i < 3; i++) { const k = ((t * .45 + i / 3) % 1); X.globalAlpha = Math.sin(PI * k) * .55; X.fillStyle = '#fff'; X.beginPath(); X.arc(x + k * 70 * s, y - k * 60 * s, (10 + k * 26) * s, 0, TAU); X.fill(); }
  X.restore(); }
/** her silhouette in profile, seated at a train window, facing right, holding flowers; origin = window bottom centre */
export function girlWindow(x, y, s = 1, t = 0) { X.save(); X.translate(x, y); X.scale(s, s);
  setLight(-1, '#ffd08a');
  const D = '#2a1f45', DS = '#1a1230';
  cel(() => P([[-40, 0], [-36, -60, -20, -80, 0, -84], [22, -82, 34, -62, 38, 0]]), '#2f3f7a', '#1d264e', { k: 6 }); // shoulders, coat
  cel(() => P([[-6, -84], [8, -84], [8, -96], [-6, -96]]), G.skin, '#c08a80', { k: 3 });
  // profile head facing right
  cel(() => P([[-26, -120], [-28, -150, 0, -164, 18, -150], [26, -142, 28, -132, 30, -124], [36, -118], [30, -114], [32, -106, 26, -100, 12, -96], [0, -92, -20, -96, -26, -120]]), G.skin, '#c08a80', { k: 4 });
  cel(() => P([[-34, -118], [-40, -150, -10, -172, 20, -158], [30, -150, 30, -142, 22, -140], [8, -146, -8, -136, -12, -112], [-20, -80], [-36, -84]]), G.hair, G.hairS, { k: 5 });
  X.strokeStyle = INK; X.lineWidth = 2; X.beginPath(); X.moveTo(18, -128); X.lineTo(24, -130); X.stroke(); // closed, calm eye
  // the bouquet (pink + white flowers) and a diploma tube
  flat(() => X.rect(16, -60, 8, 50), '#3a8a4a', 2);
  for (const [fx, fy, c] of [[20, -70, '#ff8fb0'], [32, -78, '#fff2f8'], [8, -80, '#ffb0c8'], [26, -90, '#ff6f9a']]) cel(() => ell(fx, fy, 11, 10), c, '#c85a80', { k: 3, lw: 2 });
  cel(() => cap(-24, -30, 40, -54, 7, 7), '#5a2a3a', '#3a1424', { k: 3, lw: 2 });
  X.restore(); setLight(1, TH.rim); }

// ═══ props ═══
/** a smartphone showing the station picture, a heart and a like count; origin = centre */
export function phone(x, y, s = 1, likes = '12.4K', heartK = 1, rot = 0) { X.save(); X.translate(x, y); X.rotate(rot); X.scale(s, s);
  X.fillStyle = 'rgba(10,5,30,.35)'; rr(-118, -222, 250, 470, 34); X.fill();
  flat(() => rr(-125, -235, 250, 470, 34), '#1c1830', 3);
  X.save(); rr(-110, -205, 220, 410, 18); X.clip();
  const g = X.createLinearGradient(0, -205, 0, 40); g.addColorStop(0, '#5b2a88'); g.addColorStop(1, '#ffb08a'); X.fillStyle = g; X.fillRect(-110, -205, 220, 250);
  X.fillStyle = '#f4e4f4'; X.fillRect(-110, -10, 220, 60); X.fillStyle = '#a86a4a'; X.fillRect(30, -70, 60, 62); X.fillStyle = '#ffe39a'; X.fillRect(42, -58, 22, 18);
  X.fillStyle = '#2f3f7a'; X.fillRect(-36, -60, 18, 46); X.fillStyle = '#2e2140'; X.beginPath(); X.arc(-27, -70, 11, 0, TAU); X.fill();
  X.fillStyle = '#fff'; X.fillRect(-110, 45, 220, 160);
  X.fillStyle = '#d0c8e0'; X.fillRect(-90, 130, 170, 10); X.fillRect(-90, 152, 120, 10);
  X.restore();
  // heart + count
  X.save(); X.translate(-66, 92); X.scale(eob(heartK), eob(heartK)); heartShape(0, 0, 20, '#ff3d6e'); X.restore();
  X.fillStyle = INK; X.font = '700 30px Fredoka, sans-serif'; X.fillText(likes, -38, 103);
  X.strokeStyle = '#3a6ad0'; X.lineWidth = 4; X.beginPath(); X.moveTo(60, 104); X.lineTo(82, 84); X.lineTo(60, 66); X.stroke();
  X.restore(); }
export function heartShape(x, y, r, col = '#ff3d6e', line = true) { X.beginPath(); X.moveTo(x, y + r * .9);
  X.bezierCurveTo(x - r * 1.6, y - r * .1, x - r * .8, y - r * 1.3, x, y - r * .45); X.bezierCurveTo(x + r * .8, y - r * 1.3, x + r * 1.6, y - r * .1, x, y + r * .9);
  X.fillStyle = col; X.fill(); if (line) { X.strokeStyle = INK; X.lineWidth = 2.5; X.stroke(); } X.fillStyle = 'rgba(255,255,255,.75)'; ell(x - r * .5, y - r * .45, r * .22, r * .14, -.6); X.fill(); }
/** a spinning globe (cel), origin = centre; spin in radians */
export function globe(x, y, r, spin) { X.save(); X.translate(x, y);
  setLight(1, '#ffd0f0');
  cel(() => ell(0, 0, r, r), '#3f7fd8', '#24489a', { k: r * .16, r: 8, inner: () => {
    srand(5); const lands = [[.2, -.3, .35, .22], [.5, .2, .25, .3], [1.6, -.1, .4, .3], [2.4, .35, .22, .18], [3.3, -.35, .3, .2], [4.2, .1, .35, .35], [5.2, -.2, .25, .25]];
    for (const [lon, lat, w, h] of lands) { const a = lon + spin, cx = Math.sin(a) * r * Math.cos(lat), vis = Math.cos(a); if (vis < -.1) continue;
      X.fillStyle = vis > .2 ? '#5fc07a' : '#3f8a5a'; X.beginPath(); X.ellipse(cx, lat * r, w * r * Math.max(.15, vis), h * r, 0, 0, TAU); X.fill(); X.beginPath(); X.ellipse(cx + w * r * .4 * vis, lat * r + h * r * .5, w * r * .5 * Math.max(.15, vis), h * r * .6, .4, 0, TAU); X.fill(); }
    X.strokeStyle = 'rgba(255,255,255,.25)'; X.lineWidth = 2; for (let i = -2; i <= 2; i++) { X.beginPath(); X.ellipse(0, i * r * .32, r * Math.sqrt(1 - Math.pow(i * .32, 2)), r * .06, 0, 0, TAU); X.stroke(); }
    shine([[-r * .55, -r * .5], [-r * .3, -r * .7], [-r * .24, -r * .62], [-r * .5, -r * .38]], .85); } });
  X.restore(); setLight(1, TH.rim); }
/** a folded newspaper with the viral headline; origin = centre */
export function newspaper(x, y, s = 1, rot = -.06) { X.save(); X.translate(x, y); X.rotate(rot); X.scale(s, s);
  X.fillStyle = 'rgba(20,10,40,.35)'; X.fillRect(-300, -380, 620, 790);
  cel(() => X.rect(-310, -395, 620, 790), '#f6f0e2', '#cfc4b0', { k: 14, rim: null, inner: () => {
    X.fillStyle = INK; X.textAlign = 'center'; X.font = '700 54px Georgia, serif'; X.fillText('The World Daily', 0, -320); X.fillRect(-280, -300, 560, 4); X.fillRect(-280, -290, 560, 2);
    X.font = '700 62px Fredoka, sans-serif'; X.fillText('STATION KEPT', 0, -210); X.fillText('OPEN FOR', 0, -142); X.fillText('ONE GIRL', 0, -74); X.textAlign = 'left';
    // photo: the platform and the girl
    X.save(); X.beginPath(); X.rect(-270, -30, 300, 230); X.clip(); const g = X.createLinearGradient(0, -30, 0, 200); g.addColorStop(0, '#8a7aa8'); g.addColorStop(1, '#e8dcec'); X.fillStyle = g; X.fillRect(-270, -30, 300, 230);
    X.fillStyle = '#6a5a7a'; X.fillRect(-270, 140, 300, 60); X.fillStyle = '#3a3050'; X.fillRect(-160, 70, 22, 70); X.beginPath(); X.arc(-149, 62, 13, 0, TAU); X.fill(); X.restore();
    X.strokeStyle = INK; X.lineWidth = 2; X.strokeRect(-270, -30, 300, 230);
    X.fillStyle = '#a89c8c'; for (let i = 0; i < 9; i++) { X.fillRect(50, -24 + i * 26, 220 - (i % 3) * 20, 9); } for (let i = 0; i < 5; i++) X.fillRect(-270, 230 + i * 26, 540 - (i % 2) * 60, 9); } });
  X.restore(); }
/** a rubber stamp mark: rounded box + words, slams in with k 0..1 */
export function stamp(x, y, text, k, rot = -.18, col = '#e0283c') { if (k <= 0) return; const sc = 1 + (1 - eo(k)) * .9;
  X.save(); X.translate(x, y); X.rotate(rot); X.scale(sc, sc); X.globalAlpha = clamp(k * 3) * .92;
  X.strokeStyle = col; X.lineWidth = 12; rr(-250, -78, 500, 156, 22); X.stroke(); X.lineWidth = 4; rr(-232, -62, 464, 124, 14); X.stroke();
  X.fillStyle = col; X.font = '700 96px Fredoka, sans-serif'; X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillText(text, 0, 6); X.textAlign = 'left'; X.textBaseline = 'alphabetic';
  X.restore(); }
/** a notice board on a post: CLOSING notice + passenger bars shrinking with k 0..1; origin = bottom centre */
export function notice(x, y, k = 0) { X.save(); X.translate(x, y);
  flat(() => X.rect(-14, -360, 28, 360), '#6a4a3a', 2.5);
  cel(() => X.rect(-330, -1060, 660, 720), '#8a5a3a', '#5a3424', { k: 16 });
  cel(() => X.rect(-300, -1030, 600, 660), '#fbf8ef', '#d6cfc0', { k: 12, rim: null, inner: () => {
    X.fillStyle = '#e0283c'; X.fillRect(-300, -1030, 600, 96); X.fillStyle = '#fff'; X.textAlign = 'center'; X.font = '700 64px Fredoka, sans-serif'; X.fillText('NOTICE', 0, -960);
    X.fillStyle = INK; X.font = '700 40px Fredoka, sans-serif'; X.fillText('This station will close', 0, -880); X.fillText('in March 2016', 0, -830);
    X.font = '600 30px Fredoka, sans-serif'; X.fillStyle = '#6a5a7a'; X.fillText('passengers per day', 0, -770); X.textAlign = 'left';
    const bars = [1, .8, .62, .45, .3, .16, .05]; bars.forEach((b, i) => { const hh = 260 * lerp(1, b, eo(k)) * (i === 0 ? 1 : 1); const bx = -250 + i * 74;
      cel(() => X.rect(bx, -420 - hh, 50, hh), i === bars.length - 1 ? '#e0283c' : '#3a6ad0', i === bars.length - 1 ? '#9a1f38' : '#24489a', { k: 6, rim: null }); });
    X.strokeStyle = INK; X.lineWidth = 3; X.beginPath(); X.moveTo(-270, -418); X.lineTo(270, -418); X.stroke(); } });
  X.fillStyle = TH.snow; ell(0, -1062, 340, 14); X.fill();
  X.restore(); }
/** a tear-off wall calendar: months flip off and MARCH lands; k 0..1 */
export function calendar(x, y, k, s = 1) { X.save(); X.translate(x, y); X.scale(s, s);
  const months = ['JANUARY', 'FEBRUARY', 'MARCH'], idx = Math.min(2, Math.floor(k * 3)), sub = k * 3 - idx;
  const page = (m, ox = 0, oy = 0, rot = 0, a = 1) => { X.save(); X.translate(ox, oy); X.rotate(rot); X.globalAlpha = a;
    cel(() => X.rect(-260, -300, 520, 560), '#fbf8ef', '#d6cfc0', { k: 12, rim: null, inner: () => {
      X.fillStyle = m === 'MARCH' ? '#e0283c' : '#3a6ad0'; X.fillRect(-260, -300, 520, 130); X.fillStyle = '#fff'; X.textAlign = 'center'; X.font = '700 70px Fredoka, sans-serif'; X.fillText(m, 0, -210);
      X.fillStyle = INK; X.font = '700 34px Fredoka, sans-serif'; X.fillText('2016', 0, -130);
      X.font = '600 26px Fredoka, sans-serif'; for (let r = 0; r < 5; r++) for (let c = 0; c < 7; c++) { const d = r * 7 + c - 1; if (d < 1 || d > 31) continue; X.fillStyle = c === 0 ? '#e0283c' : '#5a4a6a'; X.fillText(String(d), -210 + c * 70, -60 + r * 60); }
      X.textAlign = 'left'; } }); X.restore(); };
  page(months[Math.min(2, idx + (idx < 2 ? 1 : 0))]);
  if (idx < 2) page(months[idx], sub * 160, -sub * 520, sub * .9, 1 - sub * .6);
  flat(() => rr(-200, -318, 400, 30, 10), '#5a4a6a', 2.5);
  X.restore(); }
/** a Japanese school building at dusk with a clock tower and lit windows; origin = bottom centre */
export function school(x, y, bell = 0) { X.save(); X.translate(x, y);
  cel(() => X.rect(-460, -420, 920, 420), '#efe6dc', '#b8a8c0', { k: 18, inner: () => {
    for (let f = 0; f < 3; f++) for (let i = 0; i < 9; i++) { if (i === 4) continue; const wx = -430 + i * 98, wy = -390 + f * 130; X.fillStyle = (i + f) % 3 ? '#ffd98a' : '#5a6aa8'; X.fillRect(wx, wy, 70, 80); X.strokeStyle = INK; X.lineWidth = 2.5; X.strokeRect(wx, wy, 70, 80); X.beginPath(); X.moveTo(wx + 35, wy); X.lineTo(wx + 35, wy + 80); X.stroke(); }
    X.fillStyle = '#8a7a9a'; X.fillRect(-460, -150, 920, 8); } });
  cel(() => X.rect(-80, -560, 160, 560), '#e8ded4', '#b0a0b8', { k: 12 });
  flat(() => X.rect(-50, -140, 100, 140), '#6a4a5a', 2.5);
  // clock
  cel(() => ell(0, -470, 56, 56), '#fffaf0', '#d0c8c0', { k: 8, rim: null }); X.strokeStyle = INK; X.lineWidth = 5; X.beginPath(); X.moveTo(0, -470); X.lineTo(0, -506); X.moveTo(0, -470); X.lineTo(26, -470); X.stroke();
  // bell under a little roof, swinging
  cel(() => P([[-70, -560], [0, -620], [70, -560]]), '#5a6aa8', '#3a4a80', { k: 8 });
  X.save(); X.translate(0, -560); X.rotate(Math.sin(bell * 18) * .4 * Math.min(1, bell * 3) * (1 - clamp(bell - .6))); cel(() => P([[-22, 0], [-20, 30, -30, 44, -32, 48], [32, 48], [30, 44, 20, 30, 22, 0]]), '#f2c43a', '#b8862a', { k: 5 }); X.restore();
  X.fillStyle = TH.snow; X.fillRect(-470, -432, 940, 16); ell(0, -562, 80, 8); X.fill();
  X.restore(); }

// ═══ effects ═══
/** 80s dramatic burst: radial speed lines around (x, y); a 0..1 */
export function speedLines(x, y, a, col = '#fff', n = 70) { if (a <= 0) return; X.save(); X.globalAlpha = a; X.fillStyle = col;
  for (let i = 0; i < n; i++) { const ang = i / n * TAU + hash(i) * .05, r0 = 260 + hash(i * 3) * 220, w = .006 + hash(i * 7) * .012;
    X.beginPath(); X.moveTo(x + Math.cos(ang) * 1600, y + Math.sin(ang) * 1600); X.lineTo(x + Math.cos(ang - w) * r0, y + Math.sin(ang - w) * r0); X.lineTo(x + Math.cos(ang + w) * r0, y + Math.sin(ang + w) * r0); X.fill(); }
  X.restore(); }
/** soft-focus light leak / bloom, for memory moments */
export function bloom(a, col = 'rgba(255,200,180,.5)') { if (a <= 0) return; X.save(); X.globalAlpha = a; X.globalCompositeOperation = 'screen'; const g = X.createRadialGradient(W * .2, H * .25, 50, W * .2, H * .25, 1100); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); X.fillStyle = g; X.fillRect(0, 0, W, H); X.restore(); }

/** chrome 80s title lettering: gradient fill (sky → horizon → ground), dark outline, glint; k 0..1 */
export function chrome(text, x, y, size, k = 1, a = 1) { if (k <= 0 || a <= 0) return; X.save(); X.globalAlpha = a; X.translate(x, y); const sc = lerp(1.4, 1, eob(k)); X.scale(sc, sc);
  X.font = `700 ${size}px Fredoka, sans-serif`; X.textAlign = 'center'; X.textBaseline = 'middle'; X.lineJoin = 'round';
  X.strokeStyle = '#1a1030'; X.lineWidth = size * .22; X.strokeText(text, 0, size * .06);
  X.strokeStyle = '#ff5fa8'; X.lineWidth = size * .12; X.strokeText(text, 0, 0);
  const g = X.createLinearGradient(0, -size * .5, 0, size * .5); g.addColorStop(0, '#e8f4ff'); g.addColorStop(.48, '#8ab8ff'); g.addColorStop(.5, '#3a2a7a'); g.addColorStop(.62, '#ff8fc8'); g.addColorStop(1, '#fff0d0');
  X.fillStyle = g; X.fillText(text, 0, 0); X.restore(); }

// ═══ captions: 80s TV subtitles: rounded white letters, dark violet outline, key word in yellow ═══
const FONT = 'Fredoka, sans-serif'; let CH = [];
export function buildCaptions(script) {
  CH = []; script.lines.forEach((ln, i) => { const toks = (ln.caps || ln.text).split(/\s+/).filter(Boolean), ws = T.words.filter((w) => w.line === i); let cur = [];
    toks.forEach((tk, k) => { const wd = ws[Math.min(k, ws.length - 1)]; cur.push({ text: tk.replace(/\*/g, ''), key: tk.includes('*'), s: wd.s, e: wd.e });
      if (cur.map((x) => x.text).join(' ').length >= 15 || /[.,?!:]$/.test(tk) || k === toks.length - 1) { CH.push(cur); cur = []; } }); });
  CH.forEach((c, i) => { c.s = c[0].s - 0.05; c.e = i < CH.length - 1 ? Math.min(CH[i + 1][0].s - 0.05, c[c.length - 1].e + 1.0) : T.dur - .6; });
}
export const CAP_Y = 1590;
export function caption(t) {
  const c = CH.find((x) => t >= x.s && t < x.e); if (!c) return; X.save(); X.setTransform(1, 0, 0, 1, 0, 0);
  X.font = `700 78px ${FONT}`; X.textBaseline = 'middle'; X.lineJoin = 'round'; const sp = X.measureText(' ').width, ws = c.map((w) => X.measureText(w.text.toUpperCase()).width), tw = ws.reduce((a, b) => a + b, 0) + sp * (c.length - 1);
  const k = eob(prog(t, c.s, 0.2)); let x = 540 - tw / 2;
  c.forEach((w, i) => { const on = t >= w.s - .02 && t < w.e + 0.12, col = w.key ? '#ffd84a' : '#ffffff', yy = CAP_Y + (1 - k) * 18 - (on ? 6 : 0), tx = w.text.toUpperCase();
    X.globalAlpha = clamp(k * 1.5); X.fillStyle = 'rgba(255,80,160,.85)'; X.strokeStyle = '#1e1236'; X.lineWidth = 18; X.strokeText(tx, x + 5, yy + 6); X.fillText(tx, x + 5, yy + 6);
    X.strokeText(tx, x, yy); X.fillStyle = col; X.fillText(tx, x, yy);
    if (on && w.key) glint(x + ws[i] - 6, yy - 30, 22, .9);
    x += ws[i] + sp; });
  X.restore(); }
export const captionList = () => CH.map((c) => ({ s: +c.s.toFixed(3), e: +c.e.toFixed(3), text: c.map((w) => w.text).join(' ') }));

// ═══ film finish: grain (3 cached noise frames), vignette ═══
let GR = null;
export function finish(t) { if (!GR) { GR = [0, 1, 2].map((s) => { const c = document.createElement('canvas'); c.width = 540; c.height = 960; const g = c.getContext('2d'), id = g.createImageData(540, 960);
    for (let i = 0; i < id.data.length; i += 4) { const v = 128 + (Math.random() - .5) * 120; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 255; } g.putImageData(id, 0, 0); return c; }); }
  X.save(); X.setTransform(1, 0, 0, 1, 0, 0); X.globalCompositeOperation = 'overlay'; X.globalAlpha = .16; X.drawImage(GR[Math.floor(t * 12) % 3], 0, 0, W, H);
  X.globalCompositeOperation = 'source-over'; X.globalAlpha = 1; const v = X.createRadialGradient(W / 2, H * .45, 560, W / 2, H * .45, 1250); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(18,8,36,.5)'); X.fillStyle = v; X.fillRect(0, 0, W, H); X.restore(); }
