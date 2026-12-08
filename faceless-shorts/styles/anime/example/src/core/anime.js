// ANIME kit: the look of a TV-anime cel, all in canvas 2D at full size (1080 x 1920).
// Every shape is CEL-SHADED from one light (`light(preset)`): a flat base colour, ONE hard-edged shadow tone on the side
// away from the light, a thin rim of back-light on the shadow edge, and a thin line in a darker shade of the fill.
// Backgrounds are painted: gradient skies, big cumulus clouds with crisp shadow shapes, glows, light rays.
// main.js adds the camera-free film finish on top: bloom, grade, vignette, grain (script.json "theme").
export const W = 1080, H = 1920, TAU = Math.PI * 2;
export let ctx = null;
export function setCtx(g) { ctx = g; }

// ── math ──
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const seg = (t, a, b) => clamp((t - a) / ((b - a) || 1e-6));
export const eo = (t) => 1 - Math.pow(1 - clamp(t), 3);
export const eio = (t) => { t = clamp(t); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
export const eob = (t) => { t = clamp(t); const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
export const enter = (t, at, d = 0.3) => clamp((t - at) / d);
export const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const shake = (t, t0, amp = 10, d = 0.35) => (t < t0 || t > t0 + d ? 0 : Math.sin((t - t0) * 70) * amp * (1 - (t - t0) / d));
export const wave = (t, f = 1, ph = 0) => Math.sin(t * TAU * f + ph);

// ── colour ──
const hx = (h) => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
const toHex = (c) => '#' + c.map((v) => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join('');
export const mix = (a, b, k) => { const A = hx(a), B = hx(b); return toHex(A.map((v, i) => v + (B[i] - v) * k)); };
export const mul = (a, b) => { const A = hx(a), B = hx(b); return toHex(A.map((v, i) => (v * B[i]) / 255)); };
export const rgba = (h, a) => { const [r, g, b] = hx(h); return `rgba(${r},${g},${b},${a})`; };
export const shade = (h, k) => (k < 0 ? mix(h, '#000000', -k) : mix(h, '#ffffff', k));

// ── light: one per scene. dir = where the light TRAVELS (shadows fall that way); key / shadow tint the cels ──
export const LIGHTS = {
  day:      { dir: [0.55, 0.85], key: '#fff8ec', kk: 0.06, shadow: '#9a8fd0', sk: 0.42, rim: '#ffffff', line: '#2b2448', rimW: 0, para: '#ffd8a0', sky: 'day' },
  golden:   { dir: [-0.8, 0.6], key: '#ffd9a0', kk: 0.2, shadow: '#9a6aa8', sk: 0.6, rim: '#ffe6b0', line: '#3a2238', rimW: 4, para: '#ff9440', sky: 'golden' },
  dusk:     { dir: [0.8, 0.6], key: '#ffb894', kk: 0.26, shadow: '#5d4a96', sk: 0.66, rim: '#ffb08a', line: '#2a1a3a', rimW: 4, para: '#ff5a90', sky: 'dusk' },
  overcast: { dir: [0.3, 0.95], key: '#e8edf4', kk: 0.12, shadow: '#66738f', sk: 0.55, rim: '#f0f4fa', line: '#262a3a', rimW: 0, para: '#9aaed0', sky: 'overcast' },
  rain:     { dir: [0.3, 0.95], key: '#c8d2e4', kk: 0.25, shadow: '#3c4868', sk: 0.66, rim: '#dfe8ff', line: '#1c2032', rimW: 2, para: '#4a6aa8', sky: 'rain' },
  night:    { dir: [0.6, 0.8], key: '#a8b8ff', kk: 0.38, shadow: '#1e2458', sk: 0.78, rim: '#9fc4ff', line: '#0f1230', rimW: 3, para: '#3a50ff', sky: 'night' },
  lamp:     { dir: [0.35, 0.94], key: '#ffd79a', kk: 0.28, shadow: '#262a5e', sk: 0.74, rim: '#ffcf80', line: '#141433', rimW: 3, para: '#ffb050', sky: 'night' },
  snow:     { dir: [0.4, 0.92], key: '#f2f6ff', kk: 0.1, shadow: '#7f93c4', sk: 0.55, rim: '#ffffff', line: '#25294a', rimW: 0, para: '#c8dcff', sky: 'snow' },
  study:    { dir: [0.9, 0.45], key: '#d8e0f0', kk: 0.2, shadow: '#3e4a72', sk: 0.66, rim: '#e8f0ff', line: '#1a1d33', rimW: 2, para: '#6a8ad0', sky: 'overcast' },
};
export const L = { ...LIGHTS.day, name: 'day' };
export function light(name) { Object.assign(L, LIGHTS[name] || LIGHTS.day, { name }); const m = Math.hypot(...L.dir); L.dir = [L.dir[0] / m, L.dir[1] / m]; }
export const lit = (c) => mix(c, mul(c, L.key), 0.85 + L.kk * 0.5);
export const dark = (c) => mix(c, mul(c, L.shadow), L.sk + 0.15);
export const lineOf = (c) => mix(L.line, c, 0.22);
/** skin keeps a warm shadow (rosy, not grey) under any light */
export const skinShadow = (c) => mix(mix(c, '#c8705e', 0.42), L.shadow, 0.18);
let FLIP = 1;   // set by figures drawn mirrored, so the shadow side stays true to the scene's light

// ── paths (each returns a function that builds the path) ──
export const ellP = (x, y, rx, ry, rot = 0) => () => { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, TAU); };
export const circP = (x, y, r) => ellP(x, y, r, r);
export const rectP = (x, y, w, h) => () => { ctx.beginPath(); ctx.rect(x, y, w, h); };
export const polyP = (pts) => () => { ctx.beginPath(); ctx.moveTo(...pts[0]); for (const p of pts.slice(1)) ctx.lineTo(...p); ctx.closePath(); };
/** a smooth closed curve through the points (Catmull-Rom) */
export const blobP = (pts) => () => { ctx.beginPath(); smooth(pts, true); ctx.closePath(); };
export function smooth(pts, closed = false) {
  const n = pts.length, g = (i) => pts[closed ? (i + n) % n : clamp(i, 0, n - 1)];
  ctx.moveTo(...pts[0]);
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2);
    ctx.bezierCurveTo(p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6, p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6, p2[0], p2[1]);
  }
}
/** an ellipse whose edge breaks into pointed fur tufts between angles a0..a1 (n tufts, depth 0..1) */
export const tuftP = (cx, cy, rx, ry, a0, a1, n = 6, depth = 0.16, rot = 0) => () => {
  const N = 96, pts = []; const span = ((a1 - a0) % TAU + TAU) % TAU || TAU;
  for (let i = 0; i < N; i++) { const a = (i / N) * TAU, u = (((a - a0) % TAU) + TAU) % TAU; let k = 1;
    if (u <= span) { const f = (u / span) * n, fr = f - Math.floor(f); k = 1 + depth * (fr < 0.5 ? fr * 2 : (1 - fr) * 2) ** 2.2 - depth * 0.12; }
    const xx = Math.cos(a) * rx * k, yy = Math.sin(a) * ry * k; pts.push([cx + xx * Math.cos(rot) - yy * Math.sin(rot), cy + xx * Math.sin(rot) + yy * Math.cos(rot)]); }
  ctx.beginPath(); ctx.moveTo(...pts[0]); for (const q of pts.slice(1)) ctx.lineTo(...q); ctx.closePath();
};
/** a tapered limb from a (radius ra) to b (radius rb) */
export const limbP = (ax, ay, bx, by, ra, rb) => () => {
  const a = Math.atan2(by - ay, bx - ax); ctx.beginPath(); ctx.arc(ax, ay, ra, a + Math.PI / 2, a + Math.PI * 1.5); ctx.arc(bx, by, rb, a - Math.PI / 2, a + Math.PI / 2); ctx.closePath();
};

// ── the cel ──
/** the deeper "core" shadow tone a cel gets right where it turns away from the light */
export const deep = (c) => mix(dark(c), L.line, 0.14);
/** fill `path` as a cel, the way an anime colourist paints it: from the shadow edge in, a thin RIM of back-light, a deep
 *  CORE shadow band, the SHADOW tone (offset d away from the light), then the LIT base. Optional line.
 *  o: { d (shadow offset), rim (width, 0 = none), core (0..1 of d; 0 = one tone), line (true | false | colour), lw, flat } */
export function cel(path, col, o = {}) {
  const d = o.d ?? 14, r = o.rim ?? (L.rimW ?? 3), dx = L.dir[0] * FLIP, dy = L.dir[1], core = o.core ?? 0.38;
  if (o.flat) { path(); ctx.fillStyle = lit(col); ctx.fill(); }
  else {
    path(); ctx.fillStyle = r ? (o.rimCol || L.rim) : (core && d > 5 ? (o.sh ? mix(o.sh, L.line, 0.2) : deep(col)) : (o.sh || dark(col))); ctx.fill();
    ctx.save(); path(); ctx.clip();
    const band = (k, c) => { ctx.save(); ctx.translate(-dx * k, -dy * k); path(); ctx.fillStyle = c; ctx.fill(); ctx.restore(); };
    if (r && core && d > 5) band(r, deep(col));
    const dk = o.sh || dark(col);
    if (core && d > 5) band(r + d * core, dk); else if (r) band(r, dk);
    band(d, lit(col));
    ctx.restore();
  }
  if (o.line !== false && o.line !== undefined) { path(); ctx.lineWidth = o.lw ?? 4; ctx.strokeStyle = typeof o.line === 'string' ? o.line : lineOf(col); ctx.lineJoin = 'round'; ctx.stroke(); }
}
/** a figure: parts [{ p, c, d, rim, line }] share ONE outline around their union (drawn first, thick), then are filled
 *  in order. A part with `line: true` keeps its own inner line (a near leg over the body). */
export function fig(parts, lw = 5, lineCol = null) {
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const dx = L.dir[0] * FLIP * lw * 0.75, dy = L.dir[1] * lw * 0.75;   // line weight: heavier on the shadow side
  for (const q of parts) { if (q.skipOutline) continue; ctx.strokeStyle = lineCol || lineOf(q.c);
    q.p(); ctx.lineWidth = lw * 2; ctx.stroke(); ctx.save(); ctx.translate(dx, dy); q.p(); ctx.lineWidth = lw * 2.1; ctx.stroke(); ctx.restore(); }
  for (const q of parts) cel(q.p, q.c, { d: q.d, rim: q.rim, core: q.core, sh: q.sh, flat: q.flat, line: q.line ? (lineCol || true) : false, lw: lw * 0.8 });
}
export function fillP(path, col, a = 1) { path(); ctx.globalAlpha *= a; ctx.fillStyle = col; ctx.fill(); ctx.globalAlpha /= a; }
export function strokePts(pts, w, col, smoothed = false) { ctx.beginPath(); if (smoothed) smooth(pts); else { ctx.moveTo(...pts[0]); for (const p of pts.slice(1)) ctx.lineTo(...p); } ctx.lineWidth = w; ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); }
export function shadowBlob(x, y, rx, ry = rx * 0.18, a = 0.28) { ctx.save(); ctx.fillStyle = rgba(L.line, a); ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, TAU); ctx.fill(); ctx.restore(); }
/** draw fn in a local frame: (x, y) origin, scale s, mirrored if flip (light stays correct) */
export function local(x, y, s, flip, fn) {
  const f0 = FLIP; ctx.save(); ctx.translate(x, y); ctx.scale(flip ? -s : s, s); FLIP = flip ? -f0 : f0;
  try { return fn(); } finally { ctx.restore(); FLIP = f0; }
}
const toWorld = (x, y, s, flip, p) => [x + (flip ? -1 : 1) * p[0] * s, y + p[1] * s];

// ── skies ──
export const SKIES = {
  day:      { g: ['#2f7fe0', '#5aa6f0', '#a9d6fa', '#e6f5ff'], cloud: '#ffffff', cloudSh: '#a8bde8', haze: '#ffffff' },
  golden:   { g: ['#3c5fb8', '#c98fb6', '#ffbf8a', '#ffe5ae'], cloud: '#fff1d8', cloudSh: '#c48aa8', haze: '#ffd8a0', sun: '#fff4cc' },
  dusk:     { g: ['#1c2358', '#5a3c88', '#d8688a', '#ffaa74'], cloud: '#ffb39a', cloudSh: '#5e4688', haze: '#ff9a7a', sun: '#ffe0b0' },
  overcast: { g: ['#66758e', '#8796ab', '#aebacb', '#cfd7e0'], cloud: '#d2d9e2', cloudSh: '#7f8aa0', haze: '#dfe5ec' },
  rain:     { g: ['#2b3346', '#3c4660', '#56627c', '#72809a'], cloud: '#5c6782', cloudSh: '#2e3650', haze: '#8592aa' },
  night:    { g: ['#050a22', '#0c1a44', '#1a2f68', '#2c4888'], cloud: '#34477e', cloudSh: '#17204a', haze: '#3a5aa0', stars: true },
  snow:     { g: ['#8ea2c8', '#aebee0', '#cdd8ee', '#e9eef8'], cloud: '#eef2fa', cloudSh: '#a3b1d0', haze: '#ffffff' },
};
export function sky(name, { y0 = 0, y1 = H, t = 0, stars = null } = {}) {
  const S = SKIES[name] || SKIES.day, g = ctx.createLinearGradient(0, y0, 0, y1);
  S.g.forEach((c, i) => g.addColorStop(i / (S.g.length - 1), c));
  ctx.fillStyle = g; ctx.fillRect(-W, y0 - 3000, W * 3, y1 - y0 + 6000);
  if (stars ?? S.stars) for (let i = 0; i < 140; i++) {
    const x = rnd(i) * W * 1.4 - W * 0.2, y = y0 + rnd(i + 9) * (y1 - y0) * 0.7, r = 0.8 + rnd(i + 3) * 2.2, tw = 0.55 + 0.45 * Math.sin(t * (1 + rnd(i + 5) * 3) + i);
    ctx.fillStyle = rgba('#ffffff', 0.85 * tw); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
  }
}
/** a cumulus cloud: a dome of puffs with a flat base, crisp shadow underneath. seed varies its shape */
export function cloud(x, y, w, seed = 1, name = 'day', o = {}) {
  const S = SKIES[name] || SKIES.day, n = 7 + Math.floor(rnd(seed) * 4), puffs = [];
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1), px = x + (u - 0.5) * w * 0.95, bump = Math.sin(u * Math.PI);
    const r = w * (0.1 + 0.16 * bump + 0.07 * rnd(seed + i)); puffs.push([px, y - r * 0.55 - bump * w * 0.14 * (0.6 + rnd(seed + i * 3)), r]);
  }
  for (let i = 0; i < 3; i++) puffs.push([x + (rnd(seed + 20 + i) - 0.5) * w * 0.4, y - w * (0.28 + 0.14 * rnd(seed + 30 + i)), w * (0.16 + 0.06 * rnd(seed + 40 + i))]);
  const path = () => { ctx.beginPath(); for (const [px, py, r] of puffs) { ctx.moveTo(px + r, py); ctx.arc(px, py, r, 0, TAU); } ctx.rect(x - w * 0.47, y - w * 0.1, w * 0.94, w * 0.1); };
  ctx.save(); if (o.a != null) ctx.globalAlpha = o.a;
  ctx.save(); path(); ctx.clip();
  ctx.fillStyle = S.cloudSh; ctx.fillRect(x - w, y - w, w * 2, w * 1.2);
  if (o.rim) { ctx.save(); ctx.translate(w * 0.012, -w * 0.035); path(); ctx.fillStyle = o.rim; ctx.fill(); ctx.restore(); }   // warm back-light edge
  ctx.translate(-w * 0.02, -w * 0.075); path(); ctx.fillStyle = S.cloud; ctx.fill();          // the lit dome
  ctx.save(); ctx.filter = `blur(${Math.max(2, w * 0.012)}px)`; ctx.translate(-w * 0.015, -w * 0.035); ctx.globalAlpha *= 0.6; path(); ctx.fillStyle = mix(S.cloud, '#ffffff', 0.65); ctx.fill(); ctx.restore();
  const gb = ctx.createLinearGradient(0, y - w * 0.16, 0, y); gb.addColorStop(0, rgba(S.cloudSh, 0)); gb.addColorStop(1, rgba(mix(S.cloudSh, '#1a1840', 0.25), 0.55)); ctx.fillStyle = gb; ctx.fillRect(x - w, y - w * 0.16, w * 2, w * 0.17);
  ctx.restore();
  if (!o.small) for (let i = 0; i < 2; i++) cloud(x + (i ? 0.62 : -0.6) * w, y + w * (0.02 + 0.05 * rnd(seed + 60 + i)), w * (0.16 + 0.08 * rnd(seed + 70 + i)), seed + 80 + i, name, { small: true, a: o.a, rim: o.rim });
  ctx.restore();
}
/** depth of field: draw fn, then blur it by px (backgrounds behind a character in focus). Don't nest. */
let _off = null;
export function blurLayer(px, fn) {
  if (px <= 0.3) return fn();
  if (!_off) { _off = document.createElement('canvas'); _off.width = W; _off.height = H; }
  const prev = ctx, o = _off.getContext('2d'), f0 = FLIP;
  o.setTransform(1, 0, 0, 1, 0, 0); o.globalAlpha = 1; o.globalCompositeOperation = 'source-over'; o.filter = 'none'; o.clearRect(0, 0, W, H); o.setTransform(prev.getTransform());
  ctx = o; try { fn(); } finally { ctx = prev; FLIP = f0; }
  prev.save(); prev.setTransform(1, 0, 0, 1, 0, 0); prev.filter = `blur(${px}px)`; prev.drawImage(_off, 0, 0); prev.restore();
}
/** a painted background: soft blotches + faint brush strokes laid over everything drawn so far (call before the characters) */
let _tex = null;
function paintTex() {
  if (_tex) return _tex; const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d');
  g.fillStyle = '#808080'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 220; i++) { const x = rnd(i) * 512, y = rnd(i + 1) * 512, r = 30 + rnd(i + 2) * 110, v = rnd(i + 3) > 0.5 ? 255 : 0, gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, `rgba(${v},${v},${v},0.13)`); gr.addColorStop(1, `rgba(${v},${v},${v},0)`); g.fillStyle = gr;
    for (const ox of [-512, 0, 512]) for (const oy of [-512, 0, 512]) g.fillRect(x - r + ox, y - r + oy, 2 * r, 2 * r); }
  g.lineCap = 'round';
  for (let i = 0; i < 900; i++) { const x = rnd(i + 900) * 512, y = rnd(i + 1900) * 512, l = 6 + rnd(i + 2900) * 22, a = -0.5 + rnd(i + 3900) * 0.3, v = rnd(i + 4900) > 0.5 ? 255 : 0;
    g.strokeStyle = `rgba(${v},${v},${v},0.07)`; g.lineWidth = 1.5 + rnd(i) * 3; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
  return (_tex = c);
}
export function bgTexture(a = 0.5) { ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.globalAlpha = a * 0.45; ctx.fillStyle = ctx.createPattern(paintTex(), 'repeat'); ctx.fillRect(-W * 2, -H * 2, W * 5, H * 5); ctx.restore(); }
/** aerial perspective: the air thickens toward the horizon at y (things far away fade into the sky colour) */
export function haze(y, h = 520, a = 0.4, col = null) {
  const c = col || (SKIES[L.sky] || SKIES.day).haze, g = ctx.createLinearGradient(0, y - h, 0, y + 40);
  g.addColorStop(0, rgba(c, 0)); g.addColorStop(0.8, rgba(c, a)); g.addColorStop(1, rgba(c, a * 0.6)); ctx.fillStyle = g; ctx.fillRect(-W * 2, y - h, W * 5, h + 40);
}
/** grass tufts on a ground band y0..y1 (bigger and sparser toward the camera), cel coloured */
export function grass(y0, y1, col = '#7fb35c', seed = 1, n = 140, t = 0) {
  ctx.save(); ctx.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const u = rnd(i + seed), y = lerp(y0, y1, u * u), k = lerp(0.5, 2.2, u * u), x = rnd(i * 3 + seed) * (W + 200) - 100, sw = Math.sin(t * 1.5 + i) * 2;
    for (let j = -1; j <= 1; j++) { ctx.strokeStyle = j < 0 ? dark(col) : j > 0 ? lit(mix(col, '#ffffff', 0.15)) : lit(col); ctx.lineWidth = 3 * k;
      ctx.beginPath(); ctx.moveTo(x + j * 5 * k, y); ctx.quadraticCurveTo(x + j * 8 * k, y - 12 * k, x + j * 14 * k + sw, y - (18 + 6 * (1 - Math.abs(j))) * k); ctx.stroke(); }
  }
  ctx.restore();
}
/** a soft glow (sun, lamp, window): additive radial gradient */
export function glow(x, y, r, col, a = 0.6) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, rgba(col, a)); g.addColorStop(0.35, rgba(col, a * 0.35)); g.addColorStop(1, rgba(col, 0));
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); ctx.restore();
}
export function sun(x, y, r, col = '#fff6d8') { glow(x, y, r * 7, col, 0.45); glow(x, y, r * 2.2, col, 0.7); ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); }
/** god rays fanning from (x, y), slowly turning */
export function rays(x, y, t, { n = 9, len = 2400, a = 0.13, col = '#fff2cc', spread = 1.2, dir = Math.PI / 2 + 0.35 } = {}) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) {
    const an = dir + (i / (n - 1) - 0.5) * spread + Math.sin(t * 0.4 + i) * 0.02, w = 0.025 + 0.04 * rnd(i + 7), al = a * (0.5 + 0.5 * Math.sin(t * 0.9 + i * 1.7));
    const g = ctx.createLinearGradient(x, y, x + Math.cos(an) * len, y + Math.sin(an) * len); g.addColorStop(0, rgba(col, al)); g.addColorStop(1, rgba(col, 0));
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(an - w) * len, y + Math.sin(an - w) * len); ctx.lineTo(x + Math.cos(an + w) * len, y + Math.sin(an + w) * len); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}
/** lens flare: a streak + ghosts along the line from the light through the frame centre */
export function flare(x, y, k = 1, col = '#ffd9a0') {
  if (k <= 0) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createLinearGradient(x - 700, y, x + 700, y); g.addColorStop(0, rgba(col, 0)); g.addColorStop(0.5, rgba('#ffffff', 0.5 * k)); g.addColorStop(1, rgba(col, 0));
  ctx.fillStyle = g; ctx.fillRect(x - 700, y - 3, 1400, 6);
  const cx = W / 2, cy = H / 2;
  [[0.35, 40, '#ffe7b0', 0.14], [0.6, 18, '#b8f0ff', 0.2], [0.85, 70, '#ffb0d8', 0.08], [1.25, 32, '#c0ffd0', 0.12], [1.5, 110, '#ffd0a0', 0.06]].forEach(([f, r, c, a]) => {
    const px = lerp(x, cx * 2 - x, f / 1.5), py = lerp(y, cy * 2 - y, f / 1.5);
    ctx.fillStyle = rgba(c, a * k); ctx.beginPath(); for (let i = 0; i < 6; i++) { const an = i / 6 * TAU + 0.3; ctx.lineTo(px + Math.cos(an) * r, py + Math.sin(an) * r); } ctx.closePath(); ctx.fill();
  });
  ctx.restore();
}

// ── particles ──
/** sakura petals drifting down and sideways; area [x, y, w, h] */
export function petals(t, n = 40, seed = 1, { area = [-100, -200, W + 200, H + 300], wind = 70, fall = 110, size = 1, col = '#ffc4d6', a = 1 } = {}) {
  ctx.save(); ctx.globalAlpha *= a;
  for (let i = 0; i < n; i++) {
    const r = (k) => rnd(seed * 31 + i * 7 + k), sp = 0.6 + r(1) * 0.8, z = 0.5 + r(2);
    const y = area[1] + ((r(3) * area[3] + t * fall * sp * z) % area[3]);
    const x = area[0] + ((r(4) * area[2] + t * wind * sp * z + Math.sin(t * 1.4 * sp + i) * 40) % area[2] + area[2]) % area[2];
    const rot = t * (1.5 + r(5) * 2) + i, fl = Math.abs(Math.sin(t * 2.4 * sp + i)), s = (9 + r(6) * 9) * z * size;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(1, 0.25 + 0.75 * fl);
    ctx.fillStyle = fl > 0.5 ? col : mix(col, '#e889a8', 0.5); ctx.beginPath(); ctx.moveTo(0, -s); ctx.quadraticCurveTo(s * 0.9, -s * 0.2, 0, s); ctx.quadraticCurveTo(-s * 0.9, -s * 0.2, 0, -s); ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}
export function rainFX(t, k = 1, { col = '#c8d8ff', n = 220, angle = 0.18, seed = 3 } = {}) {
  if (k <= 0) return; ctx.save(); ctx.strokeStyle = rgba(col, 0.45 * k); ctx.lineCap = 'round';
  for (let i = 0; i < n * k; i++) {
    const z = 0.4 + rnd(i + seed) * 0.9, len = 60 * z, sp = 2600 * z, x = (rnd(i * 3 + seed) * (W + 400) - 200 + t * sp * angle) % (W + 400) - 100, y = (rnd(i * 5 + seed) * (H + 300) + t * sp) % (H + 300) - 150;
    ctx.lineWidth = 1.5 + z * 1.6; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - len * angle, y - len); ctx.stroke();
  }
  ctx.restore();
}
export function snowFX(t, k = 1, { n = 160, seed = 5 } = {}) {
  if (k <= 0) return; ctx.save();
  for (let i = 0; i < n * k; i++) {
    const z = 0.4 + rnd(i + seed) * 1, y = (rnd(i * 5 + seed) * (H + 200) + t * 120 * z) % (H + 200) - 100, x = (rnd(i * 3 + seed) * W + Math.sin(t * 0.9 * z + i) * 50 + t * 20) % W;
    ctx.fillStyle = rgba('#ffffff', 0.55 + 0.4 * z); ctx.beginPath(); ctx.arc(x, y, 2.5 + z * 4, 0, TAU); ctx.fill();
  }
  ctx.restore();
}
/** floating motes of light (dust in a sunbeam, fireflies of a memory) */
export function motes(t, n = 30, seed = 2, { area = [0, 0, W, H], col = '#fff3c8', a = 0.7 } = {}) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) {
    const x = area[0] + (rnd(i + seed) * area[2] + Math.sin(t * 0.5 + i) * 30), y = area[1] + ((rnd(i * 3 + seed) * area[2] - t * 18 * (0.5 + rnd(i))) % area[3] + area[3]) % area[3];
    const r = 2 + rnd(i * 7) * 4, al = a * (0.4 + 0.6 * Math.abs(Math.sin(t * 1.3 + i)));
    const g = ctx.createRadialGradient(x, y, 0, x, y, r * 3); g.addColorStop(0, rgba(col, al)); g.addColorStop(1, rgba(col, 0)); ctx.fillStyle = g; ctx.fillRect(x - r * 3, y - r * 3, r * 6, r * 6);
  }
  ctx.restore();
}
/** a twinkle: 4-point star that pops and spins */
export function twinkle(x, y, r, p = 1, col = '#ffffff') {
  if (p <= 0 || p >= 1) return; const k = Math.sin(p * Math.PI), rr = r * k;
  ctx.save(); ctx.translate(x, y); ctx.rotate(p * 1.2); glow(0, 0, rr * 2.5, col, 0.5 * k);
  ctx.fillStyle = col; ctx.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, q = i % 2 ? rr * 0.16 : rr; ctx.lineTo(Math.cos(a) * q, Math.sin(a) * q); } ctx.closePath(); ctx.fill(); ctx.restore();
}

// ── anime screen devices ──
/** concentration lines: white wedges from the edges toward a focus (a reaction, a reveal) */
export function focusLines(cx, cy, t, { n = 70, r0 = 380, col = '#ffffff', a = 0.85, seed = 0 } = {}) {
  ctx.save(); ctx.fillStyle = rgba(col, a); const fl = Math.floor(t * 12) + seed;
  for (let i = 0; i < n; i++) {
    const k = i + fl * 13, an = (i / n) * TAU + (rnd(k) - 0.5) * 0.05, w = 0.004 + 0.012 * rnd(k + 3), r1 = r0 + 260 * rnd(k + 5);
    ctx.beginPath(); ctx.moveTo(cx + Math.cos(an - w) * 2600, cy + Math.sin(an - w) * 2600); ctx.lineTo(cx + Math.cos(an) * r1, cy + Math.sin(an) * r1); ctx.lineTo(cx + Math.cos(an + w) * 2600, cy + Math.sin(an + w) * 2600); ctx.fill();
  }
  ctx.restore();
}
/** speed streaks behind something moving sideways (dir 1 = moving right) */
export function speedStreaks(t, y0, y1, { col = '#ffffff', a = 0.5, n = 26, dir = 1 } = {}) {
  ctx.save(); ctx.strokeStyle = rgba(col, a); ctx.lineCap = 'round';
  for (let i = 0; i < n; i++) { const y = lerp(y0, y1, rnd(i + 2)), len = 120 + 300 * rnd(i + 4), x = ((rnd(i) * W * 1.6 - t * 2200 * dir * (0.6 + rnd(i + 8))) % (W * 1.6) + W * 1.6) % (W * 1.6) - W * 0.3;
    ctx.lineWidth = 2 + 4 * rnd(i + 6); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + len * dir, y); ctx.stroke(); }
  ctx.restore();
}
/** cinema bars for an eye shot / a dramatic beat (k 0 → 1 slides them in) */
export function letterbox(k, h = 430) { if (k <= 0) return; const b = h * eo(k); ctx.fillStyle = '#05060c'; ctx.fillRect(0, 0, W, b); ctx.fillRect(0, H - b, W, b); }
/** emotion marks over a character: '!', '?', 'joy' (curved lines), 'sweat', 'heart', 'note', 'sparkle', 'dots' */
export function emote(type, x, y, p, t = 0, s = 1) {
  if (p <= 0) return; const k = eob(clamp(p / 0.25)), bob = Math.sin(t * 6) * 4;
  ctx.save(); ctx.translate(x, y + bob); ctx.scale(k * s, k * s); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const ink = '#2a2140', st = (w, c, fn) => { ctx.lineWidth = w; ctx.strokeStyle = c; ctx.beginPath(); fn(); ctx.stroke(); };
  if (type === '!' || type === '?') {
    ctx.font = '700 120px Fredoka'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = 14; ctx.strokeStyle = ink; ctx.strokeText(type, 0, 0); ctx.fillStyle = type === '!' ? '#ffd54a' : '#ffffff'; ctx.fillText(type, 0, 0);
  } else if (type === 'joy') {
    for (const [a, r] of [[-2.4, 1], [-1.9, 1.15], [-1.4, 1]]) st(9, ink, () => { ctx.moveTo(Math.cos(a) * 60 * r, Math.sin(a) * 60 * r); ctx.lineTo(Math.cos(a) * 100 * r, Math.sin(a) * 100 * r); });
  } else if (type === 'sweat') {
    ctx.fillStyle = '#9fd8ff'; ctx.beginPath(); ctx.moveTo(0, -40); ctx.quadraticCurveTo(26, 8, 0, 22); ctx.quadraticCurveTo(-26, 8, 0, -40); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = ink; ctx.stroke();
  } else if (type === 'heart') {
    ctx.fillStyle = '#ff6f91'; ctx.beginPath(); ctx.moveTo(0, 30); ctx.bezierCurveTo(-60, -10, -30, -60, 0, -28); ctx.bezierCurveTo(30, -60, 60, -10, 0, 30); ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = ink; ctx.stroke();
  } else if (type === 'note') {
    st(8, ink, () => { ctx.moveTo(10, 20); ctx.lineTo(10, -40); ctx.lineTo(40, -30); }); ctx.fillStyle = ink; ctx.beginPath(); ctx.ellipse(0, 22, 14, 10, -0.4, 0, TAU); ctx.fill();
  } else if (type === 'sparkle') {
    for (const [dx, dy, r, ph] of [[0, 0, 40, 0], [50, -40, 22, 0.3], [-46, -30, 18, 0.6]]) twinkle(dx, dy, r, ((t * 1.2 + ph) % 1) * 0.9 + 0.05, '#fff6c8');
  } else if (type === 'dots') {
    ctx.fillStyle = ink; for (let i = 0; i < 3; i++) if (p > 0.25 + i * 0.25) { ctx.beginPath(); ctx.arc(-40 + i * 40, 0, 10, 0, TAU); ctx.fill(); }
  }
  ctx.restore();
}

// ── lettering (Fredoka) ──
export function txt(text, x, y, size, col, { weight = 600, align = 'center', stroke = null, sw = 0, a = 1, spacing = 0, shadow = 0 } = {}) {
  ctx.save(); ctx.globalAlpha *= a; ctx.font = `${weight} ${size}px Fredoka`; ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.letterSpacing = `${spacing}px`; ctx.lineJoin = 'round';
  if (shadow) { ctx.fillStyle = 'rgba(10,12,30,0.35)'; ctx.fillText(text, x + shadow, y + shadow); }
  if (stroke) { ctx.lineWidth = sw; ctx.strokeStyle = stroke; ctx.strokeText(text, x, y); }
  ctx.fillStyle = col; ctx.fillText(text, x, y); ctx.restore();
}
/** the anime title card: a slanted colour slash, big outlined title, small line under it. p 0 → 1 builds it */
export function titleCard(lines, y, p, { col = '#ff7aa2', sub = '' } = {}) {
  if (p <= 0) return; const k = eo(p);
  ctx.save(); ctx.translate(W / 2, y);
  ctx.save(); ctx.rotate(-0.08); ctx.fillStyle = rgba(col, 0.92); const bw = 1300 * eo(seg(p, 0, 0.5)); ctx.fillRect(-650, -130, bw, 260 + (lines.length - 1) * 120); ctx.fillStyle = rgba('#ffffff', 0.9); ctx.fillRect(-650, 140 + (lines.length - 1) * 120, bw * 0.8, 10); ctx.restore();
  lines.forEach((ln, i) => { const q = eob(seg(p, 0.15 + i * 0.12, 0.55 + i * 0.12)); if (q <= 0) return;
    ctx.save(); ctx.translate(0, i * 125); ctx.scale(q, q); txt(ln, 0, 0, 128, '#ffffff', { weight: 700, stroke: '#2a1d48', sw: 22, shadow: 10 }); ctx.restore(); });
  if (sub) txt(sub, 0, (lines.length - 1) * 125 + 105, 46, '#2a1d48', { weight: 600, a: seg(p, 0.6, 1), spacing: 6 });
  ctx.restore(); void k;
}
/** an establishing card, top left: a line draws in, the place in big type, the date small */
export function placeCard(place, date, p, { x = 80, y = 210 } = {}) {
  if (p <= 0) return; const a = clamp(p * 3) * (p > 1.6 ? 0 : 1);
  ctx.save(); ctx.globalAlpha = a;
  ctx.fillStyle = '#ffffff'; ctx.fillRect(x, y + 58, 460 * eo(seg(p, 0, 0.45)), 5);
  txt(place, x + lerp(-30, 0, eo(seg(p, 0.1, 0.5))), y, 78, '#ffffff', { weight: 700, align: 'left', stroke: rgba('#1a1838', 0.85), sw: 12, a: seg(p, 0.1, 0.4) });
  if (date) txt(date, x + 4, y + 112, 52, '#ffe9a8', { weight: 600, align: 'left', stroke: rgba('#1a1838', 0.85), sw: 10, a: seg(p, 0.25, 0.55), spacing: 4 });
  ctx.restore();
}
/** a big year / number that rolls between two values (k 0 → 1) */
export function yearRoll(from, to, k, x, y, size = 150, col = '#ffffff') {
  const v = Math.round(lerp(from, to, eio(k))); txt(String(v), x, y, size, col, { weight: 700, stroke: '#1d1a3a', sw: 22, shadow: 8, spacing: 4 });
}

// ═════════════════════════════ CHARACTERS ═════════════════════════════
// The AKITA (the dog hero). Side view facing right; (x, y) = ground under its middle; s 1 ≈ 330 px long.
// o: { pose: 'stand' | 'trot' | 'sit' | 'lie' | 'puppy', phase (trot, radians), flip, wag (0..1), tilt (head, rad), look (eye x shift),
//      turn (0..0.8: head three-quarter to camera), squash (+ crouch / landing, - stretch), mood: 'calm' | 'happy' | 'sad' | 'alert', blink (auto from t), age (0..1: grey muzzle, drooping ear, heavy lids), col: { fur, under, nose } (bronze statue),
//      snow (0..1 on its back), eyeHi (false = no highlight: a statue) } → { head: [x, y] (top of head), nose: [x, y] }
export function akita(x, y, s, o = {}) {
  const pose = o.pose || 'stand', ph = o.phase || 0, C = { fur: '#f2dcb4', under: '#fff8ec', nose: '#2a1d1d', ...(o.col || {}) }, age = o.age || 0;
  return local(x, y, s, o.flip, () => {
    const lw = 4.5 / s;
    let G;   // geometry for the pose
    if (pose === 'sit') G = { body: [-8, -150, 82, 58, -0.95], chest: [48, -178, 50, 64], rump: [-58, -66, 66, 60], H: [98, -292], neck: [[30, -200], [70, -262], [118, -262], [92, -170]],
      legsF: [[[66, -158], [72, -82], [74, -4]], [[44, -158], [48, -82], [50, -4]]], legsB: [[[-22, -40], [18, -20], [34, -6]]], tail: [-112, -118, 30, 0.2] };
    else if (pose === 'lie') G = { body: [0, -62, 118, 50, 0], chest: [80, -70, 52, 50], rump: [-80, -60, 60, 50], H: [140, -150], neck: [[70, -100], [110, -160], [150, -150], [120, -60]],
      legsF: [[[100, -30], [150, -16], [196, -12]], [[86, -36], [132, -24], [176, -20]]], legsB: [[[-70, -30], [-20, -14], [14, -10]]], tail: [-132, -82, 28, 0.6] };
    else if (pose === 'puppy') G = { body: [-4, -70, 74, 50, 0.08], chest: [42, -76, 46, 46], rump: [-50, -70, 44, 44], H: [62, -150], neck: [[30, -90], [52, -140], [84, -132], [70, -70]],
      legsF: [[[46, -50], [50, -22], [52, -4]], [[28, -50], [30, -22], [32, -4]]], legsB: [[[-48, -46], [-40, -22], [-36, -4]]], tail: [-70, -100, 20, 0], head: 1.32 };
    else G = { body: [0, -152, 104, 52, 0], chest: [72, -150, 52, 60], rump: [-80, -156, 52, 56], H: [130, -255], neck: [[60, -188], [100, -252], [146, -238], [112, -146]],
      legsF: [[[82, -140], [86, -78], [88, -4]], [[58, -140], [56, -78], [54, -4]]], legsB: [[[-80, -150], [-62, -94], [-88, -44], [-80, -4]], [[-100, -150], [-84, -94], [-108, -44], [-100, -4]]], tail: [-82, -222, 34, 0] };
    if (o.squash) ctx.scale(1 + o.squash * 0.6, 1 - o.squash);   // + = crouch / landing squash, - = stretch in a leap
    const trot = pose === 'trot', T0 = o.t || 0, stat = o.eyeHi === false;
    // the trot: two bobs a stride, the body rocks (pt: chest down while the rump rises), the head rides it a little behind
    const bob = trot ? -Math.abs(Math.sin(ph)) * 10 : 0, pt = trot ? 5 * Math.sin(ph) : 0, hb = trot ? -Math.abs(Math.sin(ph - 0.5)) * 6 : 0;
    const br = stat || trot ? 0 : Math.sin(T0 * 2.3) * 2.2;   // breathing: the chest and head rise and fall
    // a leg = joints from the top. Rotate it about the top; the top follows the body (off), the paw stays planted. When it swings
    // forward (lift) the joints fold the anime way: the front wrist curls back under, the hind hock kicks up behind
    const swing = (leg, a, lift, off, back) => { const [x0, y0] = leg[0], n = leg.length - 1, c = Math.cos(a), sn = Math.sin(a);
      return leg.map(([lx, ly], i) => { const u = i / n, top = off * (1 - u); if (!i) return [lx, ly + top];
        const dx = lx - x0, dy = ly - y0; let px = x0 + dx * c - dy * sn, py = y0 + dx * sn + dy * c + top;
        if (i === n) { py -= lift; px += back ? lift * 0.2 : -lift * 0.35; }
        else { py -= lift * u * 0.7; px += back ? (i === 1 ? lift * 0.35 : -lift * 0.5) : lift * 0.55; }
        return [px, py]; }); };
    const legs = (list, phases, back, off) => list.map((leg, i) => { const p = ph + phases[i];
      return trot ? swing(leg, -0.42 * Math.sin(p), 32 * Math.max(0, Math.cos(p)) ** 1.4, off, back) : swing(leg, 0, 0, off, back); });
    const LF = legs(G.legsF, [0, Math.PI], false, bob + pt), LB = legs(G.legsB, [Math.PI, 0], true, bob - pt);
    const legParts = (pts, col, r0) => pts.slice(1).map((p, i) => ({ p: limbP(pts[i][0], pts[i][1], p[0], p[1], r0 - i * 4, r0 - (i + 1) * 4), c: col, d: 7 }));
    const paw = (pts, col) => { const q = pts[pts.length - 1]; return { p: ellP(q[0] + 8, q[1] - 6 + 2, 17, 10), c: col, d: 4 }; };
    const far = (c) => mix(c, L.shadow, 0.28);
    // far legs (own outline, darker)
    const farParts = [];
    if (LF[1]) farParts.push(...legParts(LF[1], far(C.fur), 17), paw(LF[1], far(C.under)));
    if (LB[1]) farParts.push(...legParts(LB[1], far(C.fur), 26), paw(LB[1], far(C.under)));
    if (farParts.length) fig(farParts, lw);
    // tail (behind body for sit / lie; on top of the back when standing)
    const [tx, ty, tr, tw] = G.tail, wag = (o.wag || 0) * Math.sin(T0 * 14) * 0.25 + (trot ? 0.12 * Math.sin(ph * 2 - 1) : 0);
    const tail = () => { ctx.save(); ctx.translate(tx, ty + bob); ctx.rotate(wag + tw);
      const N = 40, out = [], inn = [];
      for (let i = 0; i <= N; i++) { const u = i / N, an = 2.3 + u * 4.9, r = tr * (1.05 - 0.4 * u), th = tr * (0.72 - 0.5 * u) * (1 + (i % 4 === 2 && u > 0.15 ? 0.14 : 0));
        out.push([Math.cos(an) * (r + th / 2), Math.sin(an) * (r + th / 2)]); inn.push([Math.cos(an) * (r - th / 2), Math.sin(an) * (r - th / 2)]); }
      const tip = [Math.cos(7.25) * tr * 0.6, Math.sin(7.25) * tr * 0.6];
      const tp = polyP([...out, tip, ...inn.reverse()]);
      fig([{ p: tp, c: C.fur, d: 9 }], lw);
      ctx.save(); tp(); ctx.clip(); ctx.beginPath(); ctx.arc(0, 0, tr * 0.86, 3.3, 5.9); ctx.lineWidth = tr * 0.26; ctx.strokeStyle = lit(C.under); ctx.lineCap = 'round'; ctx.stroke(); ctx.restore();
      ctx.strokeStyle = lineOf(C.fur); ctx.lineWidth = lw * 0.8; ctx.lineCap = 'round';
      for (const an of [3.6, 4.4, 5.2, 6.0]) { const r = tr * (1.05 - 0.4 * (an - 2.3) / 4.9); ctx.beginPath(); ctx.moveTo(Math.cos(an) * r * 0.95, Math.sin(an) * r * 0.95); ctx.lineTo(Math.cos(an + 0.14) * r * 1.2, Math.sin(an + 0.14) * r * 1.2); ctx.stroke(); }
      ctx.restore(); };
    if (pose !== 'stand' && pose !== 'trot') tail();
    // body, chest, rump, neck, near legs (one outline)
    const [bx, by, brx, bry, brot] = G.body;
    const near = [
      { p: ellP(G.rump[0], G.rump[1] + bob - pt, G.rump[2], G.rump[3]), c: C.fur, d: 14 },
      { p: ellP(bx, by + bob, brx, bry + br * 0.5, brot + pt * 0.004), c: C.fur, d: 16 },
      { p: tuftP(G.chest[0], G.chest[1] + bob + pt - br, G.chest[2], G.chest[3] + br, -0.4, 2.2, 5, 0.17), c: C.under, d: 12 },
      { p: blobP(G.neck.map(([a, b], i) => [a, b + bob + pt + (i === 1 || i === 2 ? hb - br * 1.4 : -br * 0.5)])), c: C.fur, d: 12 },
      ...legParts(LF[0], C.fur, 18), paw(LF[0], C.under),
      ...legParts(LB[0], C.fur, 28), paw(LB[0], C.under),
    ];
    if (pose === 'sit') near.splice(1, 0, { p: ellP(-14, -14 + bob, 34, 13), c: C.under, d: 5 });
    fig(near, lw);
    // belly / chest light patch and the near-leg inner line
    ctx.save(); ellP(bx, by + bob, brx, bry, brot)(); ctx.clip(); fillP(ellP(bx + 10, by + bry * 0.9 + bob, brx * 0.8, bry * 0.5, brot), lit(C.under), 0.9); ctx.restore();
    if (o.snow) { ctx.save(); ctx.globalAlpha = o.snow; fillP(ellP(bx - 10, by - bry * 0.8 + bob, brx * 0.7, 14, brot), '#ffffff'); fillP(ellP(G.rump[0], G.rump[1] - G.rump[3] * 0.85 + bob, 30, 10), '#ffffff'); ctx.restore(); }
    if (pose === 'stand' || pose === 'trot') tail();
    // head
    const [hx0, hy0] = G.H, hs = G.head || 1, hy = hy0 + bob + pt + hb - br * 1.6;
    ctx.save(); ctx.translate(hx0, hy); ctx.rotate(o.tilt || 0); ctx.scale(hs, hs);
    // turn 0..1: the head swings toward the camera (three-quarter): the muzzle shortens, the far eye comes into view
    const k = clamp(o.turn || 0, 0, 0.8), mdx = -56 * k, mdy = 14 * k;
    // ears: they bounce a beat behind the trot, fold back when sad, twitch now and then at rest
    const eb = trot ? 7 * Math.sin(ph * 2 - 1.2) : 0, back = o.mood === 'sad' ? 1 : 0, twc = !stat && !trot && ((T0 + 1.3) % 5.3) < 0.16 ? 1 : 0;
    const droop = age > 0.5, earF = droop ? [[-34, -20], [-62, -6], [-20, -6]] : [[-36, -18], [-34 - 14 * back, -78 + 14 * back + eb], [-8, -30]];
    fig([{ p: blobP(earF), c: far(C.fur), d: 6 }, { p: blobP([[-30, -26], [-26 - 11 * back, -70 + 11 * back + eb * 0.8], [-12, -32]]), c: far(mix(C.fur, '#d89a9a', 0.35)), d: 0, rim: 0, skipOutline: true }].slice(0, droop ? 1 : 2), lw / hs);
    const muz = mix(C.under, '#c8c8c8', age * 0.7), ek = 12 * k;
    const earN = [[-8 + ek, -24], [ek - 16 * back - 7 * twc, -86 + 16 * back + eb + 8 * twc], [30 + ek, -34]];
    fig([
      { p: tuftP(0, 0, 50, 44, 2.2, 3.9, 3, 0.12), c: C.fur, d: 12 },
      { p: tuftP(12 - 8 * k, 16, 44, 32, 1.2, 3.3, 5, 0.22), c: C.under, d: 8 },
      { p: ellP(48 + mdx * 0.5, 14 + mdy * 0.6, 34 - 6 * k, 22 + 4 * k, 0.12 - 0.12 * k), c: muz, d: 8 },
      { p: blobP(earN), c: C.fur, d: 8 },
    ], lw / hs);
    fillP(blobP([[-2 + ek, -30], [3 + ek - 13 * back - 6 * twc, -72 + 13 * back + eb * 0.9 + 7 * twc], [21 + ek, -36]]), mix(C.fur, '#e4a0a0', 0.45));   // inner ear
    const blink = o.blink ?? (!stat && o.t != null && ((T0 + 0.37) % 3.7) < 0.1);
    // eye: dark almond, two highlights (anime gloss); blink / heavy lids / looking around
    const eye = (ex, ey, sx) => {
      ctx.save(); ctx.translate(ex, ey); ctx.scale(sx, 1); ctx.translate(-ex, -ey);
      if (blink) strokePts([[ex - 10, ey + 1], [ex + 10, ey + 1]], 4, lineOf(C.fur));
      else {
        if (stat) fillP(ellP(ex, ey, 10, 12), shade(C.fur, -0.45));
        else {   // anime eye: an iris that glows warm at the bottom, a dark pupil, a heavy upper lid, two catchlights
          const g = ctx.createRadialGradient(ex, ey + 7, 1, ex, ey + 1, 14); g.addColorStop(0, '#c0723c'); g.addColorStop(0.45, '#6a3020'); g.addColorStop(1, '#1a0c0a');
          fillP(ellP(ex, ey, 11, 13), g); fillP(ellP(ex + 1, ey - 1, 5.5, 7), '#120606');
          ctx.beginPath(); ctx.ellipse(ex, ey, 11.5, 13.5, 0, Math.PI * 1.08, Math.PI * 1.97); ctx.lineWidth = 4.5; ctx.strokeStyle = '#2a1410'; ctx.lineCap = 'round'; ctx.stroke();
          fillP(ellP(ex + 4, ey - 5, 4.6, 5.4, -0.3), '#ffffff'); fillP(circP(ex - 4, ey + 6, 2.1), rgba('#ffffff', 0.85)); fillP(circP(ex + 6, ey + 4, 1.2), rgba('#ffffff', 0.7));
        }
        const lid = (o.mood === 'sad' ? 0.45 : 0) + age * 0.35;
        if (lid > 0) { ctx.save(); ellP(ex, ey, 11, 13)(); ctx.clip(); fillP(rectP(ex - 14, ey - 14, 28, 26 * lid), mix(C.fur, L.shadow, 0.15)); ctx.restore(); }
      }
      fillP(ellP(ex + 2, ey - 18, 6, 3, -0.2), lit(C.under));   // the Akita's pale brow mark
      ctx.restore();
    };
    const ex = 22 + 16 * k + (o.look || 0) * 3, ey = -8;
    if (k > 0.08) { ctx.save(); ctx.globalAlpha *= clamp((k - 0.08) / 0.2); eye(ex - 46 + 4 * k, ey + 1, 0.55 + 0.4 * k); ctx.restore(); }   // the far eye
    eye(ex, ey, 1 - 0.1 * k);
    const nx = 76 + mdx, ny = 6 + mdy;
    fillP(ellP(nx, ny, 10 + 2 * k, 8), C.nose); fillP(ellP(nx - 3, ny - 3, 3.5, 2.5), rgba('#ffffff', 0.7));
    for (const [wx, wy] of [[52, 10], [58, 14], [52, 17]]) fillP(circP(wx + mdx * 0.8, wy + mdy, 1.4), rgba(L.line, 0.45));   // whisker dots
    fillP(ellP(70 + mdx, mdy, 4, 2), rgba('#ffffff', 0.35));
    // mouth
    ctx.save(); ctx.translate(mdx * 0.9, mdy);
    if (o.mood === 'happy') { fillP(blobP([[44, 26], [66, 24], [58, 40], [48, 40]]), '#5a2a2a'); fillP(ellP(55, 38, 7, 5), '#ff8a9a'); }
    else strokePts([[42, 28], [54, 30], [66, 25]], 3.5, lineOf(C.under), true);
    ctx.restore();
    ctx.restore();
    return { head: toWorld(x, y, s, o.flip, [hx0, hy - 70 * hs]), nose: toWorld(x, y, s, o.flip, [hx0 + nx * hs, hy + ny]) };
  });
}

// A PERSON in anime proportions, 3/4 view facing right (flip: left). (x, y) = between the feet; s 1 ≈ 600 px tall.
// o: { t (time: breathing, auto blink, the wave), walk (phase, radians; null = standing), kneel (0..1), nod / tilt (head, rad),
//      arms: 'down' | 'hold' | 'wave' | 'reach' | 'swing' | 'pet', look: 'calm' | 'smile' | 'happy',
//      coat, pants, shirt, tie, hat (colour, or false), skin, hair, glasses, mustache (true = on), blink, between(anchor) = draw something held
//      in front of the chest (after the body, before the near arm) } → { hand, chest, head }
export function person(x, y, s, o = {}) {
  const C = { coat: '#5b4a3c', pants: '#3e3b46', shirt: '#f4efe4', tie: '#8a2f3a', hat: '#3d342e', band: '#1d1716', skin: '#f6d3b6', hair: '#55545e', ...o };
  return local(x, y, s, o.flip, () => {
    const lw = 4.5 / s, w = o.walk, walking = w != null, T0 = o.t || 0, kn = clamp(o.kneel || 0);
    // legs as angles: th = thigh from vertical (+ forward), kb = knee bend. Walking: the swing leg bends, the foot rolls
    // heel → toe. Kneeling (0..1): the near knee up, the far knee down on the ground
    const legA = (side) => { const ph = walking ? w + (side < 0 ? Math.PI : 0) : 0;
      let th = walking ? 0.38 * Math.sin(ph) : 0, kb = walking ? 0.62 * Math.max(0, Math.sin(ph + 1.4)) ** 1.3 : 0, fr = walking ? -0.32 * Math.sin(ph) + 0.25 * Math.max(0, -Math.cos(ph)) : 0.05;
      if (kn) { const [t2, k2, f2] = side > 0 ? [1.35, 1.4, 0.05] : [0.12, 1.75, 1.3]; th = lerp(th, t2, kn); kb = lerp(kb, k2, kn); fr = lerp(fr, f2, kn); }
      return { th, kb, fr, ext: 150 * Math.cos(th) + 145 * Math.cos(th - kb) }; };
    const LA = { 1: legA(1), [-1]: legA(-1) };
    // the hip sits so the lowest foot touches the ground: the walk's rise and fall (up when the legs pass) comes from the legs
    const bob = (walking || kn ? 296 - Math.max(LA[1].ext, LA[-1].ext) : 0) + (walking ? 0 : Math.sin(T0 * 2.2) * 1.5) + kn * 6;
    const leg = (side) => {   // side 1 = near, -1 = far
      const { th, kb, fr } = LA[side];
      const hip = [side * 8, -300 + bob], knee = [hip[0] + Math.sin(th) * 150, hip[1] + Math.cos(th) * 150], ank = [knee[0] + Math.sin(th - kb) * 145, knee[1] + Math.cos(th - kb) * 145];
      const col = side < 0 ? mix(C.pants, L.shadow, 0.3) : C.pants;
      return [{ p: limbP(...hip, ...knee, 27, 22), c: col, d: 8 }, { p: limbP(...knee, ...ank, 22, 17), c: col, d: 8 }, { p: ellP(ank[0] + 16 * Math.cos(fr), ank[1] - 4 + 16 * Math.sin(fr), 30, 14, fr), c: side < 0 ? '#2a2426' : '#3a3034', d: 4 }];
    };
    const ARM = { down: [0.08, 0.12], hold: [0.32, 1.62], wave: [2.5, 3.0], reach: [0.95, 1.25], swing: [0, 0], pet: [1.1, 1.5] };   // pet: reaching forward at head height of a dog, from a kneel
    const am = o.arms || (walking ? 'swing' : 'down');
    const arm = (side) => {
      let [a1, a2] = ARM[am];
      if (am === 'swing') { const sw = 0.36 * Math.sin(w + (side > 0 ? Math.PI : 0)); a1 = sw; a2 = sw + 0.2 + 0.45 * Math.max(0, sw); }   // the elbow bends on the forward swing
      if (am === 'wave' && side > 0) { a1 += 0.06 * Math.sin(T0 * 10); a2 += 0.38 * Math.sin(T0 * 10); }
      if (am === 'pet' && side > 0) { a1 += 0.08 * Math.sin(T0 * 5); a2 += 0.16 * Math.sin(T0 * 5); }   // a slow stroke
      if (am === 'down' || (side < 0 && am !== 'swing')) { a1 += 0.03 * Math.sin(T0 * 2.2 + side); a2 += 0.03 * Math.sin(T0 * 2.2 + side + 0.6); }
      if (side < 0 && o.arms === 'hold') { a1 = 0.22; a2 = 1.5; }
      if (side < 0 && am === 'pet') { a1 = 0.5; a2 = 1.2; }   // the far hand rests on the knee
      const sh = [side > 0 ? 14 : -26, -462 + bob], el = [sh[0] + Math.sin(a1) * 122, sh[1] + Math.cos(a1) * 122], ha = [el[0] + Math.sin(a2) * 112, el[1] + Math.cos(a2) * 112];
      const col = side < 0 ? mix(C.coat, L.shadow, 0.3) : C.coat;
      return { parts: [{ p: limbP(...sh, ...el, 24, 20), c: col, d: 8 }, { p: limbP(...el, ...ha, 20, 17), c: col, d: 8 }, { p: ellP(ha[0], ha[1] + 6, 15, 18, -a2 * 0.4), c: C.skin, d: 5, sh: skinShadow(C.skin), core: 0 }, { p: circP(ha[0] + 10, ha[1] - 2, 7), c: C.skin, d: 3, sh: skinShadow(C.skin), core: 0, line: true }], hand: ha, el, a1, a2 };
    };
    fig([...leg(-1)], lw); const aFar = arm(-1); fig(aFar.parts, lw);
    // coat (covers the hips), shirt + tie, neck
    const cb = (pts) => blobP(pts.map(([a, b]) => [a, b + bob]));
    fig([{ p: limbP(8, -485 + bob, 10, -515 + bob, 15, 14), c: C.skin, d: 5, sh: skinShadow(C.skin), core: 0 }, ...leg(1)], lw);
    const hs_ = walking ? 9 * Math.sin(w * 2 - 0.9) - 6 : 0, kh = kn * 40;   // the hem sways a beat behind the stride and trails back
    fig([{ p: cb([[-44, -488], [34, -492], [54, -440], [50, -330], [60 + hs_ + kh, -226 + kh * 0.5], [-50 + hs_ - kh * 0.3, -224 + kh * 0.3], [-46, -330], [-50, -440]]), c: C.coat, d: 18 }], lw);
    fillP(polyP([[2, -490 + bob], [30, -492 + bob], [16, -430 + bob]]), lit(C.shirt)); fillP(polyP([[12, -484 + bob], [20, -484 + bob], [19, -438 + bob], [15, -430 + bob], [11, -438 + bob]]), lit(C.tie));
    strokePts([[2, -490 + bob], [16, -400 + bob], [22, -230 + bob]], 3.5, lineOf(C.coat)); for (const by of [-380, -320]) fillP(circP(26, by + bob, 4.5), lineOf(C.coat));
    strokePts([[-6, -300 + bob], [30, -298 + bob]], 3, lineOf(C.coat)); strokePts([[-30, -290 + bob], [-24, -250 + bob]], 2.5, lineOf(C.coat)); strokePts([[40, -280 + bob], [46, -240 + bob]], 2.5, lineOf(C.coat));   // pocket + hem folds
    ctx.beginPath(); ctx.moveTo(-10, -470 + bob); ctx.quadraticCurveTo(8, -455 + bob, 2, -430 + bob); ctx.lineWidth = 3; ctx.strokeStyle = lineOf(C.coat); ctx.stroke();   // lapel
    // head
    const hx = 14, hy = -560 + bob + (walking ? 2 * Math.sin(w * 2 - 0.6) : 0), nod = (o.nod || 0) + (o.tilt || 0);
    ctx.save(); ctx.translate(hx, hy); ctx.translate(0, 40); ctx.rotate(nod); ctx.translate(0, -40); ctx.scale(1.13, 1.13);
    const face = blobP([[-40, -32], [-6, -50], [34, -44], [46, -8], [42, 18], [24, 44], [6, 52], [-24, 34], [-40, 4]]);
    fig([{ p: blobP([[-46, -36], [-18, -52], [-46, -4], [-42, 18], [-36, 6], [-32, 14], [-28, -2]]), c: shade(C.hair, -0.15), d: 6 }, { p: ellP(-24, 2, 11, 15), c: C.skin, d: 4, sh: skinShadow(C.skin), core: 0 }, { p: face, c: C.skin, d: 6, sh: skinShadow(C.skin), core: 0 }], lw);
    strokePts([[-27, -4], [-22, 6], [-26, 10]], 2.5, lineOf(C.skin));   // inner ear
    if (o.hat !== false) { ctx.save(); face(); ctx.clip(); fillP(polyP([[-60, -70], [70, -70], [70, -27], [36, -24], [10, -29], [-60, -22]]), skinShadow(C.skin)); ctx.restore(); }   // the brim's shadow
    ctx.save(); face(); ctx.clip(); fillP(ellP(-6, 56, 46, 14), rgba(skinShadow(C.skin), 0.8)); ctx.restore();
    ctx.save(); ctx.translate(-7, 1);   // features sit a little in from the edge: a friendlier 3/4 face
    fillP(ellP(36, 22, 9, 4), rgba('#ff8a7a', 0.28));
    const INK = '#2a1c24';
    const blink = o.blink ?? (o.t != null && ((T0 + 1.9) % 4.1) < 0.11);
    if (blink) { strokePts([[20, 0], [30, 3], [40, 0]], 4, INK, true); strokePts([[-8, 0], [0, 2], [6, 0]], 3.5, INK, true); }
    else for (const [ex, rx, wq] of [[31, 6, 1], [-1, 4.2, 0.75]]) {
      const g = ctx.createLinearGradient(0, -10, 0, 8); g.addColorStop(0, '#2a1612'); g.addColorStop(1, '#8a5232');
      fillP(ellP(ex, -1, rx, 7.5), g); fillP(ellP(ex + 0.5, -2, rx * 0.45, 3.6), '#120808'); fillP(circP(ex + 2, -4, 2 * wq), '#ffffff');
      strokePts([[ex - rx * 1.9, -5], [ex, -9.5], [ex + rx * 1.9, -7], [ex + rx * 2.3, -4]], 4.5 * wq, INK, true);   // the upper lid, flicked out at the corner
      strokePts([[ex - rx, 7], [ex + rx * 1.2, 6]], 1.8, rgba(INK, 0.5));
    }
    strokePts([[19, -20], [30, -24], [43, -23]], 5, shade(C.hair, -0.3), true); strokePts([[-10, -19], [-2, -22], [5, -21]], 4, shade(C.hair, -0.3), true);
    if (o.glasses !== false) { ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.beginPath(); ctx.arc(31, -2, 15, 0, TAU); ctx.moveTo(10, -2); ctx.arc(-1, -2, 11, 0, TAU); ctx.moveTo(16, -5); ctx.lineTo(10, -5); ctx.moveTo(-12, -4); ctx.lineTo(-28, -6); ctx.stroke();
      strokePts([[24, -10], [30, -14]], 3, rgba('#ffffff', 0.75)); strokePts([[36, 6], [39, 3]], 2.5, rgba('#ffffff', 0.5)); }
    strokePts([[44, 0], [49, 12], [43, 15]], 3, lineOf(C.skin)); fillP(ellP(41, 13, 4, 2), skinShadow(C.skin));
    if (o.mustache === true) { const m = blobP([[25, 23], [34, 19.5], [43, 22], [41, 26.5], [34, 24.5], [27, 27]]); fillP(m, C.hair); m(); ctx.lineWidth = 2; ctx.strokeStyle = shade(C.hair, -0.35); ctx.stroke(); }
    if (o.look === 'happy') { fillP(blobP([[24, 33], [43, 31], [35, 42]]), '#6a2a2a'); fillP(ellP(34, 39, 5, 2.5), '#e07a7a'); } else strokePts([[27, 35], [34, 37], [41, 34]], 3, '#6a3a3a', true);
    ctx.restore();
    if (o.hat !== false) {
      fig([{ p: blobP([[-44, -36], [-40, -78], [-4, -90], [34, -84], [46, -38]]), c: C.hat, d: 10 }, { p: ellP(2, -38, 72, 14, -0.05), c: C.hat, d: 6 }], lw);
      fillP(polyP([[-43, -50], [45, -50], [46, -38], [-44, -38]]), lit(C.band)); strokePts([[-10, -88], [4, -74], [20, -86]], 3, lineOf(C.hat));
      strokePts([[-30, -74], [-26, -60]], 4, rgba(L.rim, 0.55)); strokePts([[-60, -34], [-20, -30]], 3, rgba(L.rim, 0.4));   // a glint on the felt
    } else fig([{ p: blobP([[-44, -30], [-30, -60], [10, -66], [40, -46], [36, -30], [0, -42]]), c: C.hair, d: 8 }], lw);
    ctx.restore();
    const chest = [26, -400 + bob];
    if (o.between) { ctx.save(); o.between(chest); ctx.restore(); }
    const aNear = arm(1); fig(aNear.parts, lw);
    { const [ex_, ey_] = aNear.el, fl = lineOf(C.coat); strokePts([[ex_ - 10, ey_ - 4], [ex_ + 4, ey_ + 8]], 3, fl); strokePts([[ex_ - 4, ey_ - 18], [ex_ + 8, ey_ - 8]], 2.5, fl);   // elbow folds
      ctx.beginPath(); ctx.ellipse(aNear.hand[0], aNear.hand[1] - 6, 18, 6, -aNear.a2 * 0.4 + 0.3, 0, TAU); ctx.fillStyle = dark(C.coat); ctx.fill(); }
    return { hand: toWorld(x, y, s, o.flip, aNear.hand), chest: toWorld(x, y, s, o.flip, chest), head: toWorld(x, y, s, o.flip, [hx, hy - 100]) };
  });
}
/** a passer-by as a flat silhouette (crowds): kind 0 coat + hat, 1 kimono + bun, 2 student cap, 3 modern (no hat, bag) */
export function walker(x, y, s, phase, col, kind = 0, a = 1) {
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = col; ctx.strokeStyle = col; ctx.lineCap = 'round';
  const b = -Math.abs(Math.cos(phase)) * 6, l1 = Math.sin(phase) * 30, l2 = -l1, F = (fn) => { ctx.beginPath(); fn(); ctx.fill(); };
  if (kind === 1) {   // kimono: a narrow wrapped column, little steps
    F(() => { ctx.moveTo(-30, -440 + b); ctx.quadraticCurveTo(-50, -330, -36, -16); ctx.lineTo(36, -16); ctx.quadraticCurveTo(50, -330, 30, -440 + b); ctx.quadraticCurveTo(0, -466 + b, -30, -440 + b); });
    for (const l of [l1, l2]) F(() => ctx.ellipse(l * 0.3, -8, 20, 9, 0, 0, TAU));
    F(() => ctx.ellipse(-60, -300 + b, 22, 70, 0.2, 0, TAU));
  } else {
    ctx.lineWidth = 34; for (const l of [l1, l2]) { ctx.beginPath(); ctx.moveTo(0, -250 + b); ctx.lineTo(l, -20); ctx.stroke(); F(() => ctx.ellipse(l + 12, -12, 28, 12, 0, 0, TAU)); }
    const hem = kind === 3 ? -250 : -190;
    F(() => { ctx.moveTo(-34, -455 + b); ctx.quadraticCurveTo(-56, -446 + b, -54, -400 + b); ctx.lineTo(-50, hem + b); ctx.lineTo(50, hem + b); ctx.lineTo(54, -400 + b); ctx.quadraticCurveTo(56, -446 + b, 34, -455 + b); ctx.closePath(); });
    ctx.lineWidth = 26; for (const sgn of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sgn * 44, -430 + b); ctx.lineTo(sgn * 52 + (sgn > 0 ? l1 : l2) * 0.5, -280 + b); ctx.stroke(); }
  }
  F(() => ctx.ellipse(0, -500 + b, 30, 37, 0, 0, TAU)); F(() => ctx.rect(-12, -472 + b, 24, 24));
  if (kind === 0) { F(() => ctx.ellipse(0, -528 + b, 54, 10, 0, 0, TAU)); F(() => { ctx.moveTo(-30, -528 + b); ctx.quadraticCurveTo(-32, -578 + b, 0, -578 + b); ctx.quadraticCurveTo(32, -578 + b, 30, -528 + b); }); }
  if (kind === 1) F(() => ctx.arc(-6, -546 + b, 24, 0, TAU));
  if (kind === 2) { F(() => ctx.rect(-32, -548 + b, 64, 22)); F(() => ctx.rect(-6, -530 + b, 50, 8)); }
  if (kind === 3) F(() => ctx.roundRect(38, -360 + b, 44, 54, 8));
  ctx.restore();
}
/** a crowd crossing the frame; dir 1 = to the right. Returns nothing; motion blur via 3 faint copies when fast */
export function crowd(t, y, s, { n = 10, speed = 180, dir = 1, col = '#2a3050', seed = 1, kinds = [0, 0, 1, 2], blur = 0, a = 1, span = W + 600 } = {}) {
  for (let i = 0; i < n; i++) {
    const sp = speed * (0.8 + rnd(i + seed) * 0.4), x0 = rnd(i * 3 + seed) * span, x = ((x0 + t * sp * dir) % span + span) % span - 300, k = kinds[i % kinds.length], sc = s * (0.9 + rnd(i * 7 + seed) * 0.2);
    const yy = y + (rnd(i * 11 + seed) - 0.5) * 30 * s, ph = t * sp / 40 + i;
    if (blur) for (let j = 1; j <= 3; j++) walker(x - dir * j * blur, yy, sc, ph, col, k, a * 0.18);
    walker(x, yy, sc, ph, col, k, a);
  }
}
export function hand(x, y, s, rot, { skin = '#f6d3b6', sleeve = '#4a5a7a' } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  fig([{ p: limbP(-260, 0, -60, 0, 46, 40), c: sleeve, d: 12 }, { p: blobP([[-70, -34], [10, -38], [44, -20], [50, 10], [10, 34], [-70, 30]]), c: skin, d: 10 },
    { p: limbP(-10, -26, 30, -52, 14, 11), c: skin, d: 5, line: true }], 4.5 / s);
  ctx.restore();
}

// ═════════════════════════════ SETS & PROPS ═════════════════════════════
/** a row of old Tokyo houses (two storeys, tiled roofs with a lift at the eaves, lattice windows). glow 0..1 lights the windows */
export function houses(x0, ground, t, { n = 6, seed = 1, scale = 1, glowK = 0, tone = '#8a6a52' } = {}) {
  let x = x0;
  for (let i = 0; i < n; i++) {
    const w = (300 + rnd(i + seed) * 160) * scale, h = (300 + rnd(i * 3 + seed) * 120) * scale, wall = mix(tone, i % 2 ? '#a88a6a' : '#6e5442', 0.4), plaster = '#efe6d2';
    cel(rectP(x, ground - h, w, h), wall, { d: 18, line: true, lw: 3 });
    cel(rectP(x + 10 * scale, ground - h, w - 20 * scale, h * 0.42), plaster, { d: 16, line: true, lw: 3 });
    for (let j = 0; j < 2; j++) {   // lattice windows
      const wx = x + w * (0.18 + j * 0.42), wy = ground - h * 0.84, ww = w * 0.26, wh = h * 0.26;
      fillP(rectP(wx, wy, ww, wh), glowK ? mix('#f3e9cf', '#ffcf7a', glowK) : '#e9dcc0'); if (glowK) glow(wx + ww / 2, wy + wh / 2, ww, '#ffb860', 0.35 * glowK);
      ctx.strokeStyle = lineOf(wall); ctx.lineWidth = 3; for (let q = 1; q < 4; q++) { ctx.beginPath(); ctx.moveTo(wx + ww * q / 4, wy); ctx.lineTo(wx + ww * q / 4, wy + wh); ctx.stroke(); }
      ctx.beginPath(); ctx.moveTo(wx, wy + wh / 2); ctx.lineTo(wx + ww, wy + wh / 2); ctx.stroke(); ctx.strokeRect(wx, wy, ww, wh);
    }
    fillP(rectP(x + w * 0.3, ground - h * 0.36, w * 0.4, h * 0.36), glowK ? mix('#3a2a20', '#ffb860', glowK * 0.6) : '#3a2c24');
    const ro = 36 * scale, rh = 70 * scale, roof = polyP([[x - ro, ground - h + 6], [x - ro * 0.6, ground - h - 14 * scale], [x + 30 * scale, ground - h - rh], [x + w - 30 * scale, ground - h - rh], [x + w + ro * 0.6, ground - h - 14 * scale], [x + w + ro, ground - h + 6]]);
    cel(roof, '#4b5468', { d: 14, line: true, lw: 3 });
    ctx.strokeStyle = rgba('#1c2030', 0.5); ctx.lineWidth = 2; for (let q = 1; q < 3; q++) { ctx.beginPath(); ctx.moveTo(x - ro * 0.8, ground - h - q * rh / 3 + 4); ctx.lineTo(x + w + ro * 0.8, ground - h - q * rh / 3 + 4); ctx.stroke(); }
    x += w + 26 * scale;
  }
  void t; return x;
}
/** a wooden utility pole with cross-arms; returns the top point for wires */
export function pole(x, ground, h = 1100, s = 1) {
  const col = '#4a3a34';
  cel(rectP(x - 12 * s, ground - h, 24 * s, h), col, { d: 8, line: true, lw: 3 });
  for (const [dy, w] of [[60, 190], [150, 150]]) { cel(rectP(x - w * s / 2, ground - h + dy * s, w * s, 14 * s), col, { d: 4, line: true, lw: 3 });
    for (const q of [-0.42, 0.42]) fillP(ellP(x + q * w * s, ground - h + dy * s - 8 * s, 7 * s, 10 * s), '#d8dde6'); }
  return [x, ground - h + 52 * s];
}
export function wires(pts, sag = 80, col = '#1f1c26', n = 3) {
  ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 2.5;
  for (let k = 0; k < n; k++) for (let i = 0; i < pts.length - 1; i++) {
    const [a, b] = [pts[i], pts[i + 1]], dy = k * 26 - 26, dx = (k - 1) * 70;
    ctx.beginPath(); ctx.moveTo(a[0] + dx, a[1] + dy); ctx.quadraticCurveTo((a[0] + b[0]) / 2 + dx, (a[1] + b[1]) / 2 + dy + sag * (1 + k * 0.15), b[0] + dx, b[1] + dy); ctx.stroke();
  }
  ctx.restore();
}
/** the 1920s station building (front): hipped roof, a centre gable with a clock, a sign, lit windows when glowK > 0 */
export function station(cx, ground, s = 1, { glowK = 0, clock = 6.2, sign = 'SHIBUYA' } = {}) {
  ctx.save(); ctx.translate(cx, ground); ctx.scale(s, s);
  const wall = '#c9a982', wood = '#6a4a38', roof = '#4a5266';
  cel(rectP(-520, -380, 1040, 380), wall, { d: 20, line: true, lw: 4 });
  for (let i = -4; i <= 4; i++) if (Math.abs(i) > 1) {   // windows
    const wx = i * 108 - 36; fillP(rectP(wx, -300, 72, 150), glowK ? mix('#c9d6e6', '#ffd38a', glowK) : '#b8c8dc'); if (glowK) glow(wx + 36, -225, 110, '#ffb860', 0.32 * glowK);
    ctx.strokeStyle = lineOf(wall); ctx.lineWidth = 4; ctx.strokeRect(wx, -300, 72, 150); ctx.beginPath(); ctx.moveTo(wx + 36, -300); ctx.lineTo(wx + 36, -150); ctx.moveTo(wx, -225); ctx.lineTo(wx + 72, -225); ctx.stroke();
  }
  cel(rectP(-200, -300, 400, 300), wood, { d: 14, line: true, lw: 4 });   // the entrance
  fillP(rectP(-170, -260, 340, 260), glowK ? mix('#2a2026', '#ffb860', 0.45 * glowK) : '#2a2026');
  if (glowK) glow(0, -130, 320, '#ffb060', 0.3 * glowK);
  cel(polyP([[-600, -370], [-470, -520], [470, -520], [600, -370]]), roof, { d: 16, line: true, lw: 4 });
  cel(polyP([[-250, -380], [0, -640], [250, -380]]), roof, { d: 16, line: true, lw: 4 });
  cel(polyP([[-200, -400], [0, -600], [200, -400]]), '#e8dcc4', { d: 10, line: true, lw: 3 });
  // clock
  cel(circP(0, -490, 60), '#fbf6ea', { d: 6, line: '#3a2a2a', lw: 6 });
  const hand_ = (a, l, w) => strokePts([[0, -490], [Math.sin(a) * l, -490 - Math.cos(a) * l]], w, '#2a2026');
  hand_((clock % 12) / 12 * TAU, 30, 7); hand_((clock % 1) * TAU, 46, 5);
  // sign board
  cel(rectP(-230, -372, 460, 64), '#2c3448', { d: 4, line: true, lw: 3 }); txt(sign, 0, -340, 44, '#f6eedc', { weight: 600, spacing: 12 });
  ctx.restore();
}
/** the ticket-gate fence at the station front */
export function gate(cx, ground, s = 1) {
  ctx.save(); ctx.translate(cx, ground); ctx.scale(s, s);
  for (let i = -3; i <= 3; i++) { if (i === 0) continue; cel(rectP(i * 80 - 10, -150, 20, 150), '#7a5a44', { d: 5, line: true, lw: 3 }); }
  cel(rectP(-260, -150, 180, 16), '#8a6a50', { d: 4, line: true, lw: 3 }); cel(rectP(80, -150, 180, 16), '#8a6a50', { d: 4, line: true, lw: 3 });
  ctx.restore();
}
/** a 1920s electric train car, side view, (x, y) = rail level at its left end; length ~ 980 * s */
export function trainCar(x, y, s = 1, { glowK = 0 } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  cel(polyP([[0, -330], [960, -330], [980, -300], [980, -60], [0, -60]]), '#7a3a34', { d: 14, line: true, lw: 4 });
  fillP(rectP(0, -150, 980, 22), '#e6d2a8');
  for (let i = 0; i < 9; i++) { fillP(rectP(40 + i * 104, -280, 74, 100), glowK ? mix('#a8c0d8', '#ffd890', glowK) : '#a8c0d8'); if (glowK) glow(77 + i * 104, -230, 90, '#ffc070', 0.25 * glowK); }
  cel(rectP(-10, -350, 1000, 26), '#4a3a3a', { d: 4, line: true, lw: 3 });
  strokePts([[460, -350], [430, -420], [520, -420], [490, -350]], 5, '#2a2226'); strokePts([[420, -420], [560, -420]], 5, '#2a2226');
  for (const bx of [140, 820]) { cel(rectP(bx - 90, -64, 180, 34), '#2a2428', { d: 4, line: true, lw: 3 }); for (const wx of [-50, 50]) cel(circP(bx + wx, -22, 26), '#3a3438', { d: 5, line: true, lw: 3 }); }
  ctx.restore();
}
export function lampPost(x, ground, h = 760, on = 1) {
  cel(rectP(x - 9, ground - h, 18, h), '#2e3340', { d: 5, line: true, lw: 3 });
  cel(rectP(x - 30, ground - h - 70, 60, 74), '#3a3f4e', { d: 6, line: true, lw: 3 }); fillP(rectP(x - 20, ground - h - 58, 40, 48), on ? '#fff0c0' : '#9aa');
  if (on) { glow(x, ground - h - 34, 260, '#ffd890', 0.6 * on); ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createLinearGradient(0, ground - h, 0, ground);
    g.addColorStop(0, rgba('#ffd890', 0.22 * on)); g.addColorStop(1, rgba('#ffd890', 0.04 * on)); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - 24, ground - h); ctx.lineTo(x + 24, ground - h); ctx.lineTo(x + 360, ground); ctx.lineTo(x - 360, ground); ctx.fill(); ctx.restore();
    glow(x, ground, 380, '#ffc870', 0.25 * on); }
}
/** a cherry tree: trunk + pink cloud-puff canopy (cel shaded like the clouds) */
export function cherryTree(x, ground, s = 1, t = 0) {
  ctx.save(); ctx.translate(x, ground); ctx.scale(s, s);
  cel(blobP([[-30, 0], [-20, -260], [-80, -420], [-60, -430], [0, -320], [60, -460], [80, -450], [24, -250], [34, 0]]), '#5a3e3a', { d: 12, line: true, lw: 4 });
  const sway = Math.sin(t * 0.8) * 6;
  [[-150, -470, 150], [40, -560, 190], [190, -440, 140], [-40, -400, 130], [120, -360, 110]].forEach(([px, py, r], i) => {
    const p = ellP(px + sway, py, r, r * 0.78);
    ctx.save(); p(); ctx.clip(); fillP(rectP(-500, -900, 1000, 900), '#e99ab8'); ctx.translate(-12, -22); fillP(p, '#ffc8da'); ctx.translate(-8, -10); fillP(p, rgba('#fff0f5', 0.5)); ctx.restore();
    for (let k = 0; k < 9; k++) fillP(circP(px + sway + (rnd(i * 9 + k) - 0.5) * r * 1.6, py + (rnd(i * 9 + k + 4) - 0.5) * r * 1.2, 6 + rnd(k) * 6), rgba('#ffffff', 0.55));
  });
  ctx.restore();
}
export function fence(x0, x1, ground, h = 220) {
  for (let x = x0; x < x1; x += 46) cel(rectP(x, ground - h, 38, h), '#8a6a4e', { d: 7, line: true, lw: 3 });
  cel(rectP(x0 - 10, ground - h * 0.78, x1 - x0 + 20, 18), '#6e5440', { d: 5, line: true, lw: 3 });
}
/** the bronze statue on its stone plinth; cover 1 → 0 pulls the white cloth off (it slides down and falls) */
export function statue(x, ground, s = 1, t = 0, { cover = 0, glint = 0 } = {}) {
  cel(rectP(x - 170 * s, ground - 330 * s, 340 * s, 330 * s), '#a7a39c', { d: 18, line: true, lw: 4 });
  cel(rectP(x - 196 * s, ground - 360 * s, 392 * s, 44 * s), '#bcb7ae', { d: 8, line: true, lw: 4 });
  akita(x - 20 * s, ground - 360 * s, s * 0.95, { pose: 'sit', col: { fur: '#8a6a40', under: '#a5844e', nose: '#3a2a1a' }, eyeHi: false });
  if (glint > 0) for (let i = 0; i < 4; i++) twinkle(x + (rnd(i) - 0.3) * 180 * s, ground - (420 + rnd(i + 3) * 200) * s, 40 * s, (glint * 1.6 + i * 0.22) % 1, '#fff4c8');
  if (cover > 0) {   // the cloth
    const top = ground - 360 * s - 330 * s * cover, bx = x - 20 * s;
    cel(blobP([[bx - 190 * s, ground - 330 * s], [bx - 150 * s, top + 120 * s], [bx - 30 * s, top], [bx + 120 * s, top + 60 * s], [bx + 200 * s, ground - 330 * s]]), '#f4f2ee', { d: 22, line: true, lw: 4 });
    ctx.strokeStyle = rgba('#8890a8', 0.7); ctx.lineWidth = 4; for (const k of [-90, 10, 100]) { ctx.beginPath(); ctx.moveTo(bx + k * s * 0.4, top + 70 * s); ctx.quadraticCurveTo(bx + k * s, ground - 450 * s, bx + k * s * 1.2, ground - 340 * s); ctx.stroke(); }
  }
}
export function bowl(x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  for (const [ox, oy] of [[-30, -60], [28, -62], [0, -86]]) { cel(blobP([[ox, oy - 34], [ox + 34, oy + 18], [ox - 34, oy + 18]]), '#fbf8f0', { d: 6, line: true, lw: 3 }); fillP(rectP(ox - 16, oy, 32, 18), '#1f2a24'); }
  cel(blobP([[-90, -46], [90, -46], [64, 0], [-64, 0]]), '#3f6fa8', { d: 10, line: true, lw: 4 });
  strokePts([[-80, -36], [80, -36]], 5, rgba('#ffffff', 0.6)); ctx.restore();
}
/** a newspaper page with a headline and a little drawing of the dog; p 0 → 1 spins it in (the anime newspaper spin) */
export function newspaper(cx, cy, s, p, { head = 'THE LOYAL DOG', sub = 'OF SHIBUYA', t = 0 } = {}) {
  if (p <= 0) return; const k = eo(p);
  ctx.save(); ctx.translate(cx, cy); ctx.rotate((1 - k) * 6.5 - 0.06); ctx.scale(s * (0.08 + 0.92 * k), s * (0.08 + 0.92 * k));
  ctx.fillStyle = 'rgba(10,10,30,0.3)'; ctx.fillRect(-370, -470, 760, 980);
  cel(rectP(-390, -490, 760, 980), '#f1ead8', { d: 0, rim: 0, line: '#2a2a33', lw: 5 });
  txt(head, -10, -400, 84, '#1d1d24', { weight: 700 }); txt(sub, -10, -320, 62, '#1d1d24', { weight: 600, spacing: 6 });
  strokePts([[-350, -270], [330, -270]], 5, '#2a2a33');
  fillP(rectP(-350, -240, 380, 300), '#ddd3bc'); ctx.save(); rectP(-350, -240, 380, 300)(); ctx.clip(); akita(-170, 40, 0.85, { pose: 'sit', t }); ctx.restore(); ctx.strokeStyle = '#2a2a33'; ctx.lineWidth = 4; ctx.strokeRect(-350, -240, 380, 300);
  for (let i = 0; i < 9; i++) fillP(rectP(60, -230 + i * 32, 270 - (i % 3) * 30, 12), '#9a9488');
  for (let i = 0; i < 9; i++) fillP(rectP(-350, 100 + i * 34, 680 - (i % 4) * 40, 12), '#9a9488');
  ctx.restore();
}
/** a quiet study: wall, window (rain outside when rainK), desk with a hat, round glasses and a book */
export function study(t, { rainK = 0, dim = 0 } = {}) {
  fillP(rectP(0, 0, W, H), mix('#b8b0a0', '#3a3e56', 0.35 + dim * 0.3));
  // window
  const wx = 120, wy = 360, ww = 560, wh = 640;
  ctx.save(); rectP(wx, wy, ww, wh)(); ctx.clip(); sky('rain', { y0: wy, y1: wy + wh }); cloud(wx + 260, wy + 300, 460, 4, 'rain'); rainFX(t, rainK, { n: 120 }); ctx.restore();
  cel(rectP(wx - 20, wy - 20, ww + 40, 20), '#5a4434', { d: 4, line: true, lw: 3 }); cel(rectP(wx - 20, wy + wh, ww + 40, 30), '#5a4434', { d: 4, line: true, lw: 3 });
  ctx.strokeStyle = '#5a4434'; ctx.lineWidth = 18; ctx.strokeRect(wx, wy, ww, wh); ctx.beginPath(); ctx.moveTo(wx + ww / 2, wy); ctx.lineTo(wx + ww / 2, wy + wh); ctx.moveTo(wx, wy + wh / 2); ctx.lineTo(wx + ww, wy + wh / 2); ctx.stroke();
  // window light on the wall + desk
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = rgba('#c8d8ff', 0.12 * (1 - dim)); ctx.beginPath(); ctx.moveTo(wx + ww, wy); ctx.lineTo(W + 200, wy + 600); ctx.lineTo(W + 200, 1500); ctx.lineTo(wx + ww, wy + wh); ctx.fill(); ctx.restore();
  // desk
  cel(rectP(-40, 1180, W + 80, 60), '#7a5636', { d: 14, line: true, lw: 4 }); cel(rectP(-40, 1240, W + 80, 700), '#5e4028', { d: 30, line: true, lw: 4 });
  // book, hat, glasses
  cel(polyP([[560, 1180], [880, 1180], [900, 1160], [580, 1156]]), '#efe6d0', { d: 6, line: true, lw: 3 }); cel(rectP(556, 1176, 348, 10), '#8a3a3a', { d: 2, line: true, lw: 3 });
  fig([{ p: blobP([[220, 1170], [228, 1100], [300, 1084], [372, 1100], [380, 1170]]), c: '#3d342e', d: 12 }, { p: ellP(300, 1172, 150, 26), c: '#3d342e', d: 8 }], 4.5);
  fillP(rectP(222, 1140, 156, 20), '#1d1716');
  ctx.lineWidth = 5; ctx.strokeStyle = '#2a2230'; ctx.beginPath(); ctx.ellipse(470, 1170, 30, 14, 0, 0, TAU); ctx.moveTo(560, 1170); ctx.ellipse(530, 1170, 30, 14, 0, 0, TAU); ctx.stroke();
  fillP(ellP(470, 1168, 22, 8), rgba('#ffffff', 0.3)); fillP(ellP(530, 1168, 22, 8), rgba('#ffffff', 0.3));
}
/** modern night city (for "today"): towers with window grids, glowing signs, a zebra crossing */
export function cityNight(t, { ground = 1250, pan = 0 } = {}) {
  sky('night', { y0: 0, y1: ground });
  glow(W / 2, ground - 100, 900, '#6a5aff', 0.25);
  const cols = ['#ff5fa2', '#5ad8ff', '#ffd15a', '#8a7bff', '#5affc0'];
  for (let i = 0; i < 9; i++) {
    const bw = 170 + rnd(i) * 160, bh = 600 + rnd(i + 4) * 700, bx = -120 + i * 150 + pan * (0.4 + rnd(i) * 0.3);
    fillP(rectP(bx, ground - bh, bw, bh), mix('#141a3a', '#22285a', rnd(i + 2)));
    for (let r = 0; r < bh / 46 - 2; r++) for (let c = 0; c < bw / 34 - 1; c++) if (rnd(i * 100 + r * 7 + c) > 0.45) fillP(rectP(bx + 14 + c * 34, ground - bh + 30 + r * 46, 18, 24), rgba('#ffe7b0', 0.25 + 0.5 * rnd(r + c * 3 + i)));
    if (i % 2 === 0) { const sc = cols[i % cols.length], sx = bx + 20, sy = ground - bh * 0.55, sw = bw - 40, sh = 120 + rnd(i + 9) * 120, fl = 0.8 + 0.2 * Math.sin(t * 3 + i);
      fillP(rectP(sx, sy, sw, sh), rgba(sc, 0.85 * fl)); glow(sx + sw / 2, sy + sh / 2, sw * 0.9, sc, 0.4 * fl); fillP(rectP(sx + 18, sy + 22, sw * 0.6, 14), rgba('#ffffff', 0.7)); fillP(rectP(sx + 18, sy + 50, sw * 0.4, 14), rgba('#ffffff', 0.5)); }
  }
  fillP(rectP(-W, ground, W * 3, H), '#1a1d33');
  ctx.save(); ctx.globalAlpha = 0.85; for (let i = 0; i < 9; i++) { const y = ground + 60 + i * 34, w = 1100 + i * 140; fillP(rectP(W / 2 - w / 2, y, w, 16 + i * 2), rgba('#e8ecff', 0.35 + i * 0.03)); } ctx.restore();
  // wet-road reflections of the signs
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 5; i++) { const g = ctx.createLinearGradient(0, ground, 0, ground + 500); g.addColorStop(0, rgba(cols[i], 0.25)); g.addColorStop(1, rgba(cols[i], 0)); ctx.fillStyle = g; ctx.fillRect(-60 + i * 260 + pan * 0.5, ground, 60, 500); } ctx.restore();
}
