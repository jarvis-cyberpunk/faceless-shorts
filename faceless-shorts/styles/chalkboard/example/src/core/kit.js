// Chalkboard kit: a green school chalkboard in a wooden frame, and chalk. Drawings draw themselves stroke by stroke with
// the chalk stick on the tip. Two looks (themes): 'hatch' (the default) = glowing chalk outlines, colour hatched in diagonal
// strokes; 'real' = solid chalk colour blended in with a shaded side, a highlight and real detail. Words are hand-written
// in chalk; a felt duster wipes the board between scenes. Everything is drawn in WORLD coords (1080 x 1920; each scene has
// a camera) onto a layer that chalkPass() turns into grainy, softly glowing chalk.
import { T } from './timing.js';

export const cv = document.getElementById('cv'), MAIN = cv.getContext('2d');
export let ctx = MAIN;       // inside chalkPass() drawing goes to the chalk layer, else straight to the screen
export const W = 1080, H = 1920, PI = Math.PI, TAU = PI * 2, FONT = 'Kalam';
export const SAFE = 1440;    // keep drawings above this world y at zoom 1: the caption sits below it

// chalk colours by role (never a hex in shots.js). ink = the outline chalk (white).
const R = (o) => ({ ink: null, red: '#f0806c', orange: '#f2a066', brown: '#c98f60', tea: '#d9a055', blue: '#86bdf0', water: '#92d3f0',
  green: '#93d68c', yellow: '#f4d56e', pink: '#f4a7bf', purple: '#b791e2', grey: '#bcc5c1', skin: '#f3c6a3', white: '#f5f2e9', ...o });
export const THEMES = {
  // like the reference clip: white outlines with a dusty glow, colour hatched in diagonal chalk strokes, liquids stippled
  hatch: { paper: '#22312c', ink: '#f3f0e7', lw: 6.5, wob: 0.8, fill: 'hatch', grain: 0.6, glow: 12, cap: '#f3f0e7', capHi: '#f4d56e', halo: 'rgba(22,33,29,0.85)', roles: R({}) },
  // realistic chalk: solid colour rubbed in, a finger-blended shaded side, a highlight, every detail line
  real: { paper: '#22312c', ink: '#f3f0e7', lw: 5.5, wob: 0.7, fill: 'real', grain: 0.8, glow: 7, cap: '#f3f0e7', capHi: '#f4d56e', halo: 'rgba(22,33,29,0.85)', roles: R({}) },
};
export const TH = { ...THEMES.hatch, name: 'hatch' };
export function setTheme(n) { const th = THEMES[n]; if (!th) throw new Error(`theme "${n}": ${Object.keys(THEMES).join(' | ')}`); for (const k of Object.keys(TH)) delete TH[k]; Object.assign(TH, th, { name: n }); SURF = null; }
/** a colour by role (ink = the outline colour) */
const mix = (hex, to, k) => { const n = parseInt(hex.slice(1), 16), c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v, i) => Math.round(v + (to[i] - v) * k)); return '#' + c.map((v) => v.toString(16).padStart(2, '0')).join(''); };
/** a colour by role (ink = the outline colour); 'purple.dark' / 'purple.light' = its shade and its highlight */
export const C = (role = 'ink') => { const [r, v] = role.split('.'), base = r === 'ink' ? TH.ink : TH.roles[r] || TH.ink;
  return v === 'dark' ? mix(base, [20, 14, 30], 0.32) : v === 'light' ? mix(base, [255, 255, 255], 0.5) : v === 'deep' ? mix(base, [20, 14, 30], 0.55) : base; };

// ── math ──
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k;
export const prog = (t, t0, d) => clamp((t - t0) / d), win = (t, a, b) => t >= a && t < b;
export const eo = (k) => 1 - Math.pow(1 - clamp(k), 3), eio = (k) => { k = clamp(k); return k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; };
export const eob = (k) => { k = clamp(k); const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2); };
export const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export function keyed(t, keys) { let i = 0; while (i < keys.length - 1 && keys[i + 1][0] <= t) i++; if (i === keys.length - 1 || t < keys[0][0]) return keys[i][1];
  const [t0, a] = keys[i], [t1, b] = keys[i + 1], k = eio((t - t0) / (t1 - t0)); return a.map((v, j) => lerp(v, b[j], k)); }

// ── the clock: main.js sets it each frame; drawings use it for boil and for where the tool is ──
export let NOW = 0;
let TOOLS = [];
export function beginFrame(t) { NOW = t; TOOLS = []; }

// ═══ chalk: what is drawn inside chalkPass() lands on a layer, gets the chalk grain (stuck to the world, so it doesn't
// crawl when the camera moves), then goes onto the board with a soft dusty glow ═══
const LAY = document.createElement('canvas'); LAY.width = W; LAY.height = H; const LG = LAY.getContext('2d');
let GRAIN = null;
function grain() { if (GRAIN && GRAIN.d === TH.grain) return GRAIN.c; const N = 512, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'), im = g.createImageData(N, N);
  let sd = 12345; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647, d = TH.grain;
  for (let i = 0; i < N * N; i++) { const v = r(); im.data[i * 4 + 3] = v < d ? 175 + 80 * r() : v < d + 0.14 ? 70 : 0; }
  g.putImageData(im, 0, 0); GRAIN = { c, d }; return c; }
/** draw fn() as chalk. m = the world → screen transform it draws with (a DOMMatrix; new DOMMatrix() = screen space) */
export function chalkPass(m, fn) {
  LG.setTransform(1, 0, 0, 1, 0, 0); LG.globalCompositeOperation = 'source-over'; LG.globalAlpha = 1; LG.filter = 'none'; LG.clearRect(0, 0, W, H);
  LG.setTransform(m); ctx = LG; try { fn(); } finally { ctx = MAIN; }
  LG.save(); LG.setTransform(m); LG.globalCompositeOperation = 'destination-in'; LG.globalAlpha = 1; LG.filter = 'none'; LG.fillStyle = LG.createPattern(grain(), 'repeat'); LG.fillRect(-4000, -4000, 9000, 9000); LG.restore();
  MAIN.save(); MAIN.setTransform(1, 0, 0, 1, 0, 0); MAIN.globalAlpha = 1; MAIN.shadowColor = 'rgba(255,255,236,0.42)'; MAIN.shadowBlur = TH.glow; MAIN.drawImage(LAY, 0, 0); MAIN.restore();
}

// ═══ shapes: point lists in local coords (a drawing is made of these) ═══
export const pts = {
  /** ellipse / circle from angle a0, going round (n points); a1 defaults to a full turn */
  ell: (cx, cy, rx, ry = rx, a0 = -PI / 2, a1 = a0 + TAU, n = 48) => Array.from({ length: n + 1 }, (_, i) => { const a = lerp(a0, a1, i / n); return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; }),
  rect: (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h], [x, y]],
  /** a rounded rectangle, starting top-left */
  rrect: (x, y, w, h, r) => { const o = []; const c = (cx, cy, a0) => { for (let i = 0; i <= 6; i++) { const a = a0 + i / 6 * PI / 2; o.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } };
    c(x + w - r, y + r, -PI / 2); c(x + w - r, y + h - r, 0); c(x + r, y + h - r, PI / 2); c(x + r, y + r, PI); o.push(o[0].slice()); return o; },
  /** a smooth curve through the points (Catmull-Rom), m samples per span */
  curve: (P, m = 10, closed = false) => { const n = P.length, o = [], g = (i) => P[closed ? (i + n) % n : clamp(i, 0, n - 1)];
    for (let i = 0; i < (closed ? n : n - 1); i++) { const [p0, p1, p2, p3] = [g(i - 1), g(i), g(i + 1), g(i + 2)];
      for (let k = 0; k < m; k++) { const t = k / m, t2 = t * t, t3 = t2 * t; o.push([0, 1].map((j) => 0.5 * (2 * p1[j] + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3))); } }
    o.push((closed ? P[0] : P[n - 1]).slice()); return o; },
  /** a sine wave from (x0,y) to (x1,y) */
  wave: (x0, y, x1, amp, waves = 3, ph = 0, n = 40) => Array.from({ length: n + 1 }, (_, i) => [lerp(x0, x1, i / n), y + Math.sin(i / n * waves * TAU + ph) * amp]),
  /** a vertical wiggle (steam, smell) from (x,y0) up to y1 */
  wiggle: (x, y0, y1, amp, waves = 1.5, ph = 0, n = 30) => Array.from({ length: n + 1 }, (_, i) => [x + Math.sin(i / n * waves * TAU + ph) * amp * (0.4 + 0.6 * i / n), lerp(y0, y1, i / n)]),
  spiral: (cx, cy, r, turns = 3, n = 80) => Array.from({ length: n + 1 }, (_, i) => { const k = i / n, a = k * turns * TAU; return [cx + Math.cos(a) * r * k, cy + Math.sin(a) * r * k]; }),
  star: (cx, cy, r1, r2 = r1 * 0.45, n = 5) => { const o = []; for (let i = 0; i <= n * 2; i++) { const a = -PI / 2 + i * PI / n, r = i % 2 ? r2 : r1; o.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } return o; },
  /** a tear / water drop, point up */
  drop: (cx, cy, r) => pts.curve([[cx, cy - r * 1.7], [cx + r * 0.75, cy - r * 0.2], [cx + r * 0.6, cy + r * 0.7], [cx, cy + r], [cx - r * 0.6, cy + r * 0.7], [cx - r * 0.75, cy - r * 0.2]], 6, true),
  /** a tapered band along a centre line (leaves, stems, hair): width w0 at the start → w1 at the end, closed */
  ribbon: (C_, w0, w1 = 0) => { const n = C_.length, L = [], R_ = []; for (let i = 0; i < n; i++) { const a = C_[Math.max(0, i - 1)], b = C_[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, w = lerp(w0, w1, i / (n - 1)) / 2;
    L.push([C_[i][0] - dy / d * w, C_[i][1] + dx / d * w]); R_.push([C_[i][0] + dy / d * w, C_[i][1] - dx / d * w]); } return [...L, ...R_.reverse(), L[0]]; },
  zigzag: (x0, y0, x1, y1, n, amp) => { const o = []; for (let i = 0; i <= n; i++) { const k = i / n, nx = -(y1 - y0), ny = x1 - x0, L = Math.hypot(nx, ny) || 1, s = i % 2 ? amp : -amp; o.push([lerp(x0, x1, k) + (i && i < n ? nx / L * s : 0), lerp(y0, y1, k) + (i && i < n ? ny / L * s : 0)]); } return o; },
};

// ═══ a drawing = parts drawn in order ═══
// part: { s: pts, role?, w? }            a stroke (role = colour, default ink; w = width x)
//       { f: pts, role }                  a region the medium fills (closed outline points)
//       { dot: [x, y, r], role? }         a solid dot (pupils, bubbles)
//       { text, x, y, size, role?, align? }   hand-written words
// Strokes take time by length, fills by size, so a big drawing takes longer: pass the time you want to sk().
const ST = (p) => ({ s: p }), ok = (p) => p && p.length > 1;
function plen(P) { let L = 0; for (let i = 1; i < P.length; i++) L += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); return L; }
function weight(p) { if (p.s) return plen(p.s) * (p.w && p.w < 0.7 ? 0.45 : 1); if (p.f) { const b = bbox(p.f); return Math.sqrt(b.w * b.h) * 0.9; }
  if (p.dot) return 20; if (p.text) { ctx.font = `700 ${p.size}px ${FONT}`; return ctx.measureText(p.text).width * 1.3; } return 0; }
function bbox(P) { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [x, y] of P) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); } return { x0, y0, x1, y1, w: x1 - x0, h: y1 - y0, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2 }; }
/** the first `len` of a polyline; returns [points, tip] */
function upto(P, len) { const o = [P[0]]; let left = len;
  for (let i = 1; i < P.length; i++) { const d = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); if (left >= d) { o.push(P[i]); left -= d; continue; }
    const k = d ? left / d : 0; const q = [lerp(P[i - 1][0], P[i][0], k), lerp(P[i - 1][1], P[i][1], k)]; o.push(q); return [o, q]; }
  return [o, P[P.length - 1]]; }
/** hand wobble: a small smooth offset along the line, so chalk lines aren't ruler-straight */
function wobble(P, seed, amp) { if (!amp) return P; const b = 0, L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  return P.map(([x, y], i) => { const u = L[i] / 38 + seed * 5.3 + b; return [x + (Math.sin(u * 1.3) * 0.6 + Math.sin(u * 3.1 + 1) * 0.4) * amp, y + (Math.sin(u * 1.1 + 2) * 0.6 + Math.sin(u * 2.7 + 4) * 0.4) * amp]; }); }

// ── the medium: one stroke ──
function inkLine(P, color, wmul = 1, seed = 0) { if (!ok(P)) return; const A = wobble(P, seed, TH.wob);
  const path = () => { ctx.beginPath(); ctx.moveTo(A[0][0], A[0][1]); for (let i = 1; i < A.length; i++) ctx.lineTo(A[i][0], A[i][1]); };
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = color; path(); ctx.lineWidth = TH.lw * wmul; ctx.stroke();
  ctx.translate(1.5, -1.2); path(); ctx.lineWidth = TH.lw * wmul * 0.5; ctx.stroke(); ctx.restore(); }   // a second, thinner pass: chalk lines are built up

// ── colour: hatched in (hatch look) or rubbed in solid, then shaded (real look) (the side away from the light, lower right) and lit ──
/** broad back-and-forth passes across a polygon (how the colour sweeps in; they overlap, so the result is solid) */
function passes(F, angle, step) { const c = Math.cos(angle), s = Math.sin(angle), rot = F.map(([x, y]) => [x * c + y * s, -x * s + y * c]), b = bbox(rot), out = [];
  let flip = false; for (let v = b.y0 + step * 0.3; v < b.y1 + step * 0.5; v += step) { const xs = [];
    for (let i = 0; i < rot.length - 1; i++) { const [a, d] = [rot[i], rot[i + 1]]; if ((a[1] - v) * (d[1] - v) <= 0 && a[1] !== d[1]) xs.push(a[0] + (v - a[1]) / (d[1] - a[1]) * (d[0] - a[0])); }
    const lo = xs.length > 1 ? Math.min(...xs) : b.x0, hi = xs.length > 1 ? Math.max(...xs) : b.x1; out.push(...(flip ? [[hi, v], [lo, v]] : [[lo, v], [hi, v]])); flip = !flip; }
  return out.map(([u, v]) => [u * c - v * s, u * s + v * c]); }
const pathOf = (F) => { const p = new Path2D(); p.moveTo(F[0][0], F[0][1]); for (let i = 1; i < F.length; i++) p.lineTo(F[i][0], F[i][1]); p.closePath(); return p; };
/**
 * fill a region (local points F placed by pl; s = its scale). The colour sweeps in under the chalk (first 70%), then the
 * shade and the highlight settle on (last 30%). o.flat: no shade or highlight · o.shade: how far the shade reaches (0.16)
 */
function inkFill(F, role, k, pl, s = 1, o = {}) { if (k <= 0) return null; const W_ = pl(F), region = pathOf(W_), b = bbox(W_), base = C(role);
  if (TH.fill === 'hatch' && !o.solid && Math.min(b.w, b.h) > 40) return hatchFill(F, region, base, k, pl, s);
  const kb = clamp(k / 0.7), ks = prog(k, 0.7, 0.3), flat = o.flat || TH.fill === 'hatch'; let tip = null;
  ctx.save(); ctx.clip(region);
  if (kb < 1) { const Z = pl(passes(F, 1.45, 40 / Math.abs(s))), [P, q] = upto(Z, plen(Z) * kb); tip = q; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(P[0][0], P[0][1]); for (let i = 1; i < P.length; i++) ctx.lineTo(P[i][0], P[i][1]);
    ctx.strokeStyle = base; ctx.lineWidth = 46; ctx.stroke(); }
  else { ctx.fillStyle = base; ctx.fill(region); }
  if (ks > 0 && !flat) { const sh = o.shade == null ? 0.16 : o.shade, dx = -b.w * sh, dy = -b.h * sh * 0.8, P2 = new Path2D(); P2.rect(b.x0 - 50, b.y0 - 50, b.w + 100, b.h + 100); P2.addPath(region, new DOMMatrix([1, 0, 0, 1, dx, dy]));
    const bl = Math.max(3, Math.min(14, Math.min(b.w, b.h) * 0.08));                     // the shade is rubbed in with a finger: soft edged
    ctx.globalAlpha *= ks; ctx.filter = `blur(${bl}px)`; ctx.fillStyle = C(role + '.dark'); ctx.fill(P2, 'evenodd');
    if (Math.min(b.w, b.h) > 46 && o.hi !== false) { ctx.filter = `blur(${bl * 0.4}px)`; ctx.fillStyle = C(role + '.light'); ctx.globalAlpha *= 0.85; ctx.beginPath(); ctx.ellipse(b.x0 + b.w * 0.3, b.y0 + b.h * 0.3, b.w * 0.07, b.h * 0.17, 0.45, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.arc(b.x0 + b.w * 0.24, b.y0 + b.h * 0.52, Math.min(b.w, b.h) * 0.035, 0, TAU); ctx.fill(); }
    ctx.filter = 'none'; }
  ctx.restore(); return kb < 1 ? tip : null; }
/** the rows across a polygon at an angle, step apart: [[a, b], ...] segments in local coords */
function rows(F, angle, step) { const c = Math.cos(angle), s = Math.sin(angle), rot = F.map(([x, y]) => [x * c + y * s, -x * s + y * c]), b = bbox(rot), out = [];
  for (let v = b.y0 + step * 0.5; v < b.y1; v += step) { const xs = [];
    for (let i = 0; i < rot.length - 1; i++) { const [a, d] = [rot[i], rot[i + 1]]; if ((a[1] - v) * (d[1] - v) <= 0 && a[1] !== d[1]) xs.push(a[0] + (v - a[1]) / (d[1] - a[1]) * (d[0] - a[0])); }
    if (xs.length > 1) out.push([[Math.min(...xs), v], [Math.max(...xs), v]]); }
  return out.map((sg) => sg.map(([u, v]) => [u * c - v * s, u * s + v * c])); }
/** hatch: the colour goes in as diagonal chalk strokes, one after another, the chalk on the tip */
function hatchFill(F, region, col, k, pl, s) { const segs = rows(F, 1.0, 23 / Math.abs(s)).map((g) => pl(g)), lens = segs.map(plen), tot = lens.reduce((a, b) => a + b, 0) || 1;
  let left = tot * k, tip = null; ctx.save(); ctx.clip(region); ctx.lineCap = 'round'; ctx.strokeStyle = col; ctx.lineWidth = 8;
  for (let i = 0; i < segs.length && left > 0; i++) { const [P, q] = upto(segs[i], Math.min(lens[i], left)); left -= lens[i];
    ctx.beginPath(); ctx.moveTo(P[0][0], P[0][1]); ctx.lineTo(P[P.length - 1][0], P[P.length - 1][1]); ctx.stroke(); if (left < 0) tip = q; }
  ctx.restore(); return k < 1 ? tip : null; }

/** hand-written text in the medium, written left to right (k 0..1); returns the tip */
function inkText(p, k) { const size = p.size, color = C(p.role || 'ink'); ctx.save(); ctx.font = `700 ${size}px ${FONT}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  const w = ctx.measureText(p.text).width, x0 = p.align === 'left' ? p.x : p.align === 'right' ? p.x - w : p.x - w / 2;
  ctx.beginPath(); ctx.rect(x0 - 10, p.y - size, (w + 20) * k, size * 2); ctx.clip();
  ctx.fillStyle = color; ctx.fillText(p.text, x0, p.y);
  ctx.restore(); return k < 1 ? [x0 + w * k, p.y - size * 0.15 + Math.sin(k * 60) * size * 0.18] : null; }

/** place local points: rotate, scale, then move to x, y */
const place = (P, x, y, s, rot, flip = false) => { const c = Math.cos(rot) * s, n = Math.sin(rot) * s, f = flip ? -1 : 1; return P.map(([u, v]) => [x + f * u * c - v * n, y + f * u * n + v * c]); };
function toScreen([x, y]) { const m = ctx.getTransform(); return [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f]; }

/**
 * Draw a drawing so it draws itself between t0 and t0 + dur (after that it stays drawn).
 * parts = list of parts (see above) in LOCAL coords; x, y, s = where and how big; o = { rot, alpha, flip (mirror left-right), tool: false (no chalk stick), seed }
 * returns { k, tip } (tip in world coords while drawing)
 */
export function sk(parts, x, y, s, t0, dur, o = {}) {
  const k = dur <= 0 ? 1 : clamp((NOW - t0) / dur); if (k <= 0) return { k, tip: null };
  const { rot = 0, alpha = 1, tool = true, flip = false, seed = (x * 0.013 + y * 0.007) } = o; if (alpha <= 0) return { k, tip: null };
  const list = parts.filter(Boolean);
  const wts = list.map(weight), tot = wts.reduce((a, b) => a + b, 0) || 1; let acc = 0, tip = null, tcol = TH.ink;
  ctx.save(); ctx.globalAlpha = alpha;
  const span = list.map((p, i) => { const a = acc / tot; acc += wts[i]; const b = acc / tot; return b > a ? clamp((k - a) / (b - a)) : k >= a ? 1 : 0; });
  const order = [...list.keys()].filter((i) => list[i].f).concat([...list.keys()].filter((i) => !list[i].f));   // colour under, lines over
  for (const i of order) { const p = list[i], kk = span[i]; if (kk <= 0) continue;
    const role = p.role || 'ink', col = C(role);
    if (p.s) { const P = place(p.s, x, y, s, rot, flip); if (kk >= 1) inkLine(P, col, p.w || 1, seed + i); else { const [Q, q] = upto(P, plen(P) * kk); inkLine(Q, col, p.w || 1, seed + i); tip = q; tcol = col; } }
    else if (p.f) { const q = inkFill(p.f, role, kk, (P) => place(P, x, y, s, rot, flip), s, p); if (q) { tip = q; tcol = col; } }
    else if (p.dot) { const [[cx, cy]] = place([[p.dot[0], p.dot[1]]], x, y, s, rot, flip); ctx.beginPath(); ctx.arc(cx, cy, p.dot[2] * s * eo(kk), 0, TAU); ctx.fillStyle = col; ctx.fill(); }
    else if (p.text) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); const q = inkText(p, kk); ctx.restore(); if (q) { tip = place([q], x, y, s, rot)[0]; tcol = col; } }
  }
  ctx.restore();
  if (tool && alpha > 0.3) { if (k < 1 && tip) TOOLS.push({ at: toScreen(tip), t0, lift: 0, col: tcol });
    else if (k >= 1 && NOW - (t0 + dur) < 0.35) { const end = lastTip(list, x, y, s, rot, flip); if (end) TOOLS.push({ at: toScreen(end), t0, lift: (NOW - t0 - dur) / 0.35, col: tcol }); } }
  return { k, tip };
}
function lastTip(list, x, y, s, rot, flip) { for (let i = list.length - 1; i >= 0; i--) { const p = list[i]; if (p.s) return place([p.s[p.s.length - 1]], x, y, s, rot, flip)[0]; if (p.f) { const b = bbox(place(p.f, x, y, s, rot, flip)); return [b.x1, b.y1]; } } return null; }
/** written words on their own (a label, a title): sk with one text part */
export const write = (text, x, y, size, t0, dur, o = {}) => sk([{ text, x: 0, y: 0, size, role: o.role, align: o.align }], x, y, 1, t0, dur, o);
/** a line / arrow drawn from a to b (head = arrowhead size; bend = curve the middle sideways) */
export function arrow(a, b, head = 30, bend = 0) { const mx = (a[0] + b[0]) / 2 - (b[1] - a[1]) * bend, my = (a[1] + b[1]) / 2 + (b[0] - a[0]) * bend, P = pts.curve([a, [mx, my], b], 12);
  const n = P.length, d = [P[n - 1][0] - P[n - 3][0], P[n - 1][1] - P[n - 3][1]], L = Math.hypot(...d) || 1, ux = d[0] / L, uy = d[1] / L;
  const h1 = [b[0] - ux * head - uy * head * 0.6, b[1] - uy * head + ux * head * 0.6], h2 = [b[0] - ux * head + uy * head * 0.6, b[1] - uy * head - ux * head * 0.6];
  return [ST(P), ST([h1, b, h2])]; }

// ═══ the tool on the tip (screen space, after the scene) ═══
export function drawTool() { if (!TOOLS.length) return; const tl = TOOLS.reduce((a, b) => (b.lift < a.lift || (b.lift === a.lift && b.t0 > a.t0) ? b : a));
  const [x, y] = tl.at, lift = eo(tl.lift), a = 1 - lift; if (a <= 0.02) return;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = a; ctx.translate(x + lift * 80, y - lift * 110);
  ctx.rotate(-0.55);                                   // the chalk leans up and to the right from its tip
  const col = tl.col || '#f3f0e7', L = 150, R_ = 12;
  ctx.save(); ctx.translate(16, 18); ctx.globalAlpha *= 0.3; ctx.filter = 'blur(7px)'; ctx.fillStyle = '#000'; ctx.beginPath(); ctx.roundRect(-R_, -L, R_ * 2, L, R_); ctx.fill(); ctx.restore();
  const g = ctx.createLinearGradient(-R_, 0, R_, 0); g.addColorStop(0, col); g.addColorStop(0.35, '#ffffff'); g.addColorStop(1, col);
  ctx.beginPath(); ctx.moveTo(-R_, -L); ctx.lineTo(R_, -L); ctx.lineTo(R_, -14); ctx.quadraticCurveTo(R_ * 0.7, -2, 0, 0); ctx.quadraticCurveTo(-R_ * 0.7, -2, -R_, -14); ctx.closePath(); ctx.fillStyle = g; ctx.fill();
  ctx.globalAlpha *= 0.55; ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(R_ * 0.4, -L + 6, R_ * 0.5, L - 22);                 // the round side in shade
  ctx.beginPath(); ctx.ellipse(0, -L, R_, 4, 0, 0, TAU); ctx.fillStyle = col; ctx.globalAlpha = a; ctx.fill();
  for (let i = 0; i < 5; i++) { ctx.fillStyle = 'rgba(245,242,233,0.5)'; ctx.beginPath(); ctx.arc(-6 + rnd(i + NOW * 9) * 12, 4 + rnd(i * 3 + NOW * 7) * 10, 1.2, 0, TAU); ctx.fill(); }   // a little dust off the tip
  ctx.restore(); }
/** is the tool on the surface right now? (shots.js uses it for the drawing sound) */
export const toolBusy = () => TOOLS.some((x) => x.lift === 0);

// ═══ the surface (world space, bigger than the frame so the camera can move) and its frame (screen space) ═══
let SURF = null;
function surfCanvas() { if (SURF) return SURF; const c = document.createElement('canvas'); c.width = W + 600; c.height = H + 600; const g = c.getContext('2d'), CW = c.width, CH_ = c.height;
  const lg = g.createLinearGradient(0, 0, 0, CH_); lg.addColorStop(0, '#24342f'); lg.addColorStop(1, '#1c2925'); g.fillStyle = lg; g.fillRect(0, 0, CW, CH_);
  // clouds of old erased chalk, wiped sideways
  for (let i = 0; i < 90; i++) { const x = rnd(i + 7) * CW, y = rnd(i + 8.5) * CH_, r = 120 + rnd(i + 2) * 280, rg = g.createRadialGradient(x, y, 0, x, y, r);
    rg.addColorStop(0, `rgba(200,225,212,${0.025 + rnd(i + 3) * 0.035})`); rg.addColorStop(1, 'rgba(200,225,212,0)');
    g.save(); g.translate(x, y); g.scale(1.9, 0.55); g.translate(-x, -y); g.fillStyle = rg; g.fillRect(x - r, y - r, r * 2, r * 2); g.restore(); }
  for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(230,240,235,${0.2 + rnd(i + 40) * 0.35})`; g.beginPath(); g.arc(rnd(i + 41) * CW, rnd(i + 42) * CH_, 1 + rnd(i + 43) * 2.2, 0, TAU); g.fill(); }   // dust specks
  SURF = c; return c; }
/** the board behind everything (world space, bigger than the frame so the camera can move) */
export function surface() { ctx.drawImage(surfCanvas(), -300, -300); }
/** the wooden frame and the chalk tray (screen space, over the board). wipe = the duster is off the tray (wiping) */
export function frame(wipe = false) { const g = MAIN; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
  const wood = (x, y, w, h, a, b, vert) => { const gr = vert ? g.createLinearGradient(x, 0, x + w, 0) : g.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, a); gr.addColorStop(1, b); g.fillStyle = gr; g.fillRect(x, y, w, h); };
  g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(34, 34, W - 68, 12); g.fillRect(34, 34, 12, H - 120);                       // the frame's shadow on the board
  wood(0, 0, W, 34, '#93603a', '#7a4b28'); wood(0, 0, 34, H, '#8a5833', '#6c4020', true); wood(W - 34, 0, 34, H, '#6c4020', '#8a5833', true);
  wood(0, H - 92, W, 92, '#6f4423', '#4a2c15'); wood(14, H - 104, W - 28, 20, '#b98352', '#93603a');
  const stick = (x, col, r) => { g.save(); g.translate(x, H - 112); g.rotate(r); g.fillStyle = col; g.beginPath(); g.roundRect(-56, -10, 112, 20, 9); g.fill(); g.fillStyle = 'rgba(255,255,255,0.3)'; g.fillRect(-50, -7, 100, 4); g.restore(); };
  stick(300, '#f3f0e6', 0.02); stick(460, '#ef8d66', -0.03); stick(620, '#83c4ea', 0.03);
  if (!wipe) { g.fillStyle = '#8a5a33'; g.beginPath(); g.roundRect(780, H - 160, 160, 40, 6); g.fill(); g.fillStyle = '#a9a69c'; g.fillRect(780, H - 124, 160, 16); }
  g.restore(); }

// ═══ transitions (screen space): main.js draws the old scene, then the new one inside the mask from here ═══
/** where the new scene shows during the change (k 0..1); null = draw it whole (pan/dissolve handle themselves) */
export function transMask(k) { const p = new Path2D(), rows = 7, rh = H / rows, n = k * rows;   // an eraser sweeps zig-zag down the board
  for (let r = 0; r < rows; r++) { const f = clamp(n - r); if (f <= 0) break; const ltr = r % 2 === 0, x0 = ltr ? -60 : W + 60, x1 = lerp(x0, ltr ? W + 60 : -60, f); p.rect(Math.min(x0, x1), r * rh - 30, Math.abs(x1 - x0), rh + 60); }
  return p; }
/** the eraser block doing the change */
export function transTool(k) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  const rows = 7, rh = H / rows, n = clamp(k) * rows, r = Math.min(rows - 1, Math.floor(n)), f = n - r, ltr = r % 2 === 0, x = lerp(ltr ? -60 : W + 60, ltr ? W + 60 : -60, f), y = r * rh + rh / 2;
  ctx.translate(x, y); ctx.rotate(0.12); ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.filter = 'blur(9px)'; ctx.fillRect(-120, -40, 260, 110); ctx.filter = 'none';
  ctx.fillStyle = '#8a5a33'; ctx.beginPath(); ctx.roundRect(-130, -60, 260, 64, 10); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(-122, -54, 244, 8);
  ctx.fillStyle = '#a9a69c'; ctx.fillRect(-130, 4, 260, 26); ctx.fillStyle = 'rgba(245,242,233,0.6)'; ctx.fillRect(-130, 26, 260, 5);
  ctx.restore(); }

// ═══ captions: hand-written, the spoken word underlined in the medium ═══
let CH = [];
export function buildCaptions(script) {
  CH = []; script.lines.forEach((ln, i) => { const toks = (ln.caps || ln.text).split(/\s+/).filter(Boolean), ws = T.words.filter((w) => w.line === i); let cur = [];
    toks.forEach((tk, k) => { const wd = ws[Math.min(k, ws.length - 1)]; cur.push({ text: tk.replace(/\*/g, ''), key: tk.includes('*'), s: wd.s, e: wd.e });
      if (cur.map((x) => x.text).join(' ').length >= 17 || /[.,?!।:]$/.test(tk) || k === toks.length - 1) { CH.push(cur); cur = []; } }); });
  CH.forEach((c, i) => { c.s = c[0].s - 0.05; c.e = i < CH.length - 1 ? Math.min(CH[i + 1][0].s - 0.05, c[c.length - 1].e + 1.2) : T.dur; });
}
export const CAP_Y = () => 1680;
export function caption(t) {
  const c = CH.find((x) => t >= x.s && t < x.e); if (!c) return; const g = MAIN; g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
  const y = CAP_Y(); g.font = `700 70px ${FONT}`; const sp = g.measureText(' ').width, ws = c.map((w) => g.measureText(w.text).width), tw = ws.reduce((a, b) => a + b, 0) + sp * (c.length - 1);
  const k = eo(prog(t, c.s, 0.16)), x0 = 540 - tw / 2, yy = y + (1 - k) * 10;
  g.globalAlpha = k; g.filter = 'blur(16px)'; g.fillStyle = TH.halo; g.beginPath(); g.roundRect(x0 - 40, yy - 58, tw + 80, 116, 50); g.fill(); g.restore();
  chalkPass(new DOMMatrix(), () => { ctx.font = `700 70px ${FONT}`; ctx.textBaseline = 'middle'; ctx.globalAlpha = k; let x = x0;
    c.forEach((w, i) => { const on = t >= w.s && t < w.e + 0.15; ctx.fillStyle = on || w.key ? TH.capHi : TH.cap; ctx.fillText(w.text, x, yy);
      if (on) { const u = eo(prog(t, w.s, 0.25)); inkLine(pts.wave(x, yy + 44, x + ws[i] * u, 4, Math.max(1, ws[i] / 80), i), TH.capHi, 1, i); }
      x += ws[i] + sp; }); });
}
export const captionList = () => CH.map((c) => ({ s: +c.s.toFixed(3), e: +c.e.toFixed(3), text: c.map((w) => w.text).join(' ') }));

// ═══ the drawing library (local coords; origin noted per drawing). Combine parts with [...a, ...b]. ═══
// Each object is drawn like a finished illustration: outline, solid colour (auto shade + highlight), then its details.
const S = (P, role, w) => ({ s: P, role, w }), F = (P, role, o = {}) => ({ f: P, role, ...o }), D = (x, y, r, role) => ({ dot: [x, y, r], role });
const closed = (P) => [...P, P[0]];
export const lib = {
  /** a red onion, origin = root plate (bottom centre), ~290 wide x 470 tall with its stem leaves */
  onion(role = 'purple') {
    const bulb = pts.curve([[0, -4], [-72, -16], [-128, -70], [-146, -160], [-118, -248], [-58, -300], [-22, -330], [-16, -372], [16, -372], [22, -330], [58, -300], [118, -248], [146, -160], [128, -70], [72, -16]], 8, true);
    const leaf = (c, w) => pts.ribbon(pts.curve(c, 10), w, 2);
    const L1 = leaf([[-8, -368], [-24, -420], [-80, -450], [-150, -430], [-196, -372]], 22), L2 = leaf([[6, -368], [12, -430], [44, -476], [96, -486]], 20), L3 = leaf([[0, -370], [-6, -440], [-30, -488]], 16);
    const veins = []; for (let i = -5; i <= 5; i++) { if (!i) continue; const k = i / 5; veins.push(S(pts.curve([[k * 10, -358], [k * 52, -290], [k * 120, -190], [k * 112, -90], [k * 50, -18]], 8), i % 2 ? role + '.deep' : 'ink', 0.4)); }
    const roots = []; for (let i = 0; i < 11; i++) { const a = PI * (0.15 + i * 0.07), L = 40 + (i % 3) * 16; roots.push(S(pts.curve([[(i - 5) * 4, -6], [(i - 5) * 9 + Math.cos(a) * L * 0.4, Math.sin(a) * L * 0.5], [(i - 5) * 14 + Math.cos(a) * L, Math.sin(a) * L * 0.9 + 4]], 5), 'ink', 0.35)); }
    return [S(bulb), F(bulb, role), S(closed(L1)), F(L1, 'green'), S(closed(L2)), F(L2, 'green', { flat: true }), S(closed(L3)), F(L3, 'green', { flat: true }),
      S(pts.curve([[-60, -310], [-20, -324], [0, -340]], 6), role + '.deep', 0.5), ...veins, F(pts.ell(0, -8, 26, 9), 'brown', { flat: true }), ...roots]; },
  /** an onion cut across: purple skin and white-pink rings, origin = centre, radius ~150 */
  onionHalf(role = 'purple') { const o = [S(pts.ell(0, 0, 152, 144)), F(pts.ell(0, 0, 152, 144), role, { shade: 0.08 }), F(pts.ell(2, 2, 138, 130), 'pink.light', { flat: true })];
    for (const [r, i] of [[118, 0], [96, 1], [76, 2], [57, 3], [40, 4], [24, 5]]) o.push(S(pts.ell(2 + i, 4 + i * 0.6, r, r * 0.93, -PI / 2 + i, -PI / 2 + i + TAU, 40), role, i % 2 ? 0.45 : 0.6));
    o.push(F(pts.ell(6, 8, 10, 16), role, { flat: true }), S(pts.ell(0, 0, 152, 144))); return o; },
  /** a big eye, origin = centre, ~360 wide. open 0..1; look = [dx, dy] pupil shift; red = bloodshot */
  eye(open = 1, look = [0, 0], red = false) { const h = 120 * open, top = pts.curve([[-180, 0], [-90, -h], [0, -h * 1.15], [90, -h], [180, 0]], 8), bot = pts.curve([[-180, 0], [-90, h * 0.8], [0, h * 0.95], [90, h * 0.8], [180, 0]], 8);
    const white = [...top, ...bot.slice().reverse()], o = [S(top, 'ink', 1.2), S(bot), F(white, red ? 'pink.light' : 'white', { shade: 0.05, hi: false })];
    if (red) for (let i = 0; i < 10; i++) { const a = (i % 2 ? PI : 0) + (Math.floor(i / 2) - 2) * 0.22, x = Math.cos(a) * 168, y = Math.sin(a) * h * 0.7;   /* veins in from both corners, clear of the iris */ o.push(S(pts.curve([[x, y], [x * 0.84 + (i % 2 ? 10 : -10), y * 0.82], [x * 0.66, y * 0.68 + 8], [x * 0.56 + 6, y * 0.6]], 5), 'red', 0.45), S(pts.curve([[x * 0.84, y * 0.82], [x * 0.8 + 14, y * 0.7 - 10]], 3), 'red', 0.3)); }
    if (open > 0.25) { const ir = Math.min(72, h * 0.62), [lx, ly] = look; o.push(S(pts.ell(lx, ly, ir, ir)), F(pts.ell(lx, ly, ir, ir), 'blue', { shade: 0.1, hi: false }));
      for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; o.push(S([[lx + Math.cos(a) * ir * 0.5, ly + Math.sin(a) * ir * 0.5], [lx + Math.cos(a) * ir * 0.9, ly + Math.sin(a) * ir * 0.9]], 'blue.dark', 0.3)); }
      o.push(D(lx, ly, ir * 0.44), D(lx - ir * 0.32, ly - ir * 0.34, ir * 0.16, 'white'), D(lx + ir * 0.2, ly + ir * 0.26, ir * 0.07, 'white')); }
    for (let i = 0; i < 7; i++) { const a = -PI * 0.86 + i * 0.12 * PI, x = Math.cos(a) * 186, y = -Math.abs(Math.sin(a)) * h * 1.15; o.push(S(pts.curve([[x * 0.94, y * 0.94 + 4], [x * 1.04, y * 1.18 - 4], [x * 1.12 + (x < 0 ? -6 : 6), y * 1.3 - 10]], 4), 'ink', 0.7)); }
    o.push(S(pts.curve([[-150, -h * 0.98], [0, -h * 1.42], [150, -h * 0.98]], 8), 'ink', 0.5));   // the lid crease
    return o; },
  /** a tear drop, origin = centre */
  tear: (r = 26, role = 'water') => [S(pts.drop(0, 0, r)), F(pts.drop(0, 0, r), role), S(pts.curve([[-r * 0.35, -r * 0.4], [-r * 0.42, r * 0.1], [-r * 0.2, r * 0.5]], 4), 'white', 0.6)],
  /** a face, origin = centre, r ~120. mood: happy | sad | cry | shock | angry | neutral */
  face(mood = 'happy', role = 'skin') { const head = pts.ell(0, 0, 120, 124), hair = pts.curve([[-118, -20], [-112, -80], [-60, -124], [20, -128], [90, -104], [120, -40], [96, -70], [40, -84], [-30, -80], [-90, -50]], 6, true);
    const o = [S(head), F(head, role), S(closed(hair)), F(hair, 'brown'), S(pts.ell(-118, 10, 14, 24, -PI / 2, PI / 2, 10)), S(pts.ell(118, 10, 14, 24, PI / 2, PI * 1.5, 10))];
    const ey = mood === 'shock' ? 17 : 13; for (const sx of [-1, 1]) o.push(F(pts.ell(sx * 42, -12, ey * 1.5, ey * 1.7), 'white', { flat: true }), S(pts.ell(sx * 42, -12, ey * 1.5, ey * 1.7), 'ink', 0.6), D(sx * 42 + 2, -9, ey * 0.9), D(sx * 42 - 3, -15, ey * 0.3, 'white'));
    o.push(F(pts.ell(-64, 34, 22, 12), 'pink', { flat: true }), F(pts.ell(64, 34, 22, 12), 'pink', { flat: true }), S(pts.curve([[-4, 8], [-12, 30], [4, 34]], 4), 'ink', 0.6));
    const brow = (a, b) => [S(a, 'ink', 1.1), S(b, 'ink', 1.1)];
    if (mood === 'happy') o.push(...brow([[-66, -50], [-22, -54]], [[22, -54], [66, -50]]), F(pts.ell(0, 58, 46, 26, 0, PI, 16), 'red', { flat: true }), S(pts.ell(0, 58, 46, 26, 0, PI, 16)), S([[-46, 58], [46, 58]]));
    else if (mood === 'sad' || mood === 'cry') { o.push(...brow([[-66, -40], [-24, -56]], [[24, -56], [66, -40]]), S(pts.ell(0, 84, 38, 20, PI + 0.3, TAU - 0.3, 16)));
      if (mood === 'cry') for (const sx of [-1, 1]) o.push(F(pts.ribbon([[sx * 44, 6], [sx * 48, 50], [sx * 44, 96]], 10, 16), 'water', { flat: true })); }
    else if (mood === 'shock') o.push(...brow([[-66, -64], [-24, -70]], [[24, -70], [66, -64]]), F(pts.ell(0, 62, 22, 28), 'red', { flat: true }), S(pts.ell(0, 62, 22, 28)));
    else if (mood === 'blow') o.push(...brow([[-66, -54], [-22, -50]], [[22, -50], [66, -54]]), F(pts.ell(-70, 40, 30, 22), 'pink', { flat: true, solid: true }), F(pts.ell(70, 40, 30, 22), 'pink', { flat: true, solid: true }), F(pts.ell(6, 66, 14, 16), 'red.deep', { flat: true, solid: true }), S(pts.ell(6, 66, 14, 16)));
    else if (mood === 'angry') o.push(...brow([[-70, -58], [-22, -38]], [[70, -58], [22, -38]]), S(pts.ell(0, 76, 36, 18, PI + 0.3, TAU - 0.3, 12)));
    else o.push(S([[-30, 62], [30, 62]]));
    return o; },
  /** a lab flask, origin = bottom centre, ~220 tall; level 0..1 liquid */
  flask(level = 0.45, role = 'green') { const b = [[-30, -220], [-30, -130], [-100, -20], [-90, 0], [90, 0], [100, -20], [30, -130], [30, -220]], y = lerp(0, -130, level), hw = lerp(96, 30, level), liq = [[-96, -14], [-hw, y], [hw, y], [96, -14], [86, 0], [-86, 0]];
    return [F(b, 'white', { flat: true }), S(b), S(pts.rrect(-40, -236, 80, 18, 6)), F(liq, role), S(pts.ell(0, y, hw, 7, 0, TAU, 20), role + '.dark', 0.6),
      S([[-18, -200], [-18, -140]], 'white', 1.1), S(pts.curve([[-70, -40], [-56, -70], [-36, -96]], 4), 'white', 0.9), D(-20, y + 40, 8, role + '.light'), D(20, y + 70, 6, role + '.light'), D(0, y + 30, 4, role + '.light')]; },
  /** a kitchen knife, origin = handle end, pointing +x, ~420 long */
  knife() { const handle = pts.rrect(0, -20, 150, 40, 16), blade = pts.curve([[150, -24], [300, -22], [392, -14], [424, 2], [380, 18], [260, 24], [150, 22]], 6, true);
    return [S(handle), F(handle, 'brown'), F(pts.rrect(140, -24, 22, 48, 4), 'grey', { flat: true }), S(pts.rrect(140, -24, 22, 48, 4)), S(blade), F(blade, 'grey', { shade: 0.3, hi: false }),
      S(pts.curve([[170, -10], [300, -9], [390, -4]], 6), 'white', 0.8), S([[162, 12], [380, 16]], 'grey.dark', 0.5), D(40, 0, 7, 'grey'), D(100, 0, 7, 'grey'), D(38, -2, 2.5, 'white'), D(98, -2, 2.5, 'white')]; },
  /** a lightning bolt, origin = centre, ~110 tall */
  bolt: (role = 'yellow') => { const P = [[-14, -56], [24, -56], [6, -10], [30, -10], [-20, 58], [-6, 6], [-30, 6], [-14, -56]]; return [S(P), F(P, role, { shade: 0.22 }), S([[-6, -46], [-16, 0]], role + '.light', 0.7)]; },
  /** a fridge, origin = bottom centre, ~300 x 520 */
  fridge(role = 'white') { const body = pts.rrect(-150, -520, 300, 520, 24);
    return [S(body), F(body, role, { shade: 0.1, hi: false }), S([[-150, -340], [150, -340]]), F(pts.rrect(100, -460, 18, 90, 8), 'grey'), S(pts.rrect(100, -460, 18, 90, 8)), F(pts.rrect(100, -310, 18, 130, 8), 'grey'), S(pts.rrect(100, -310, 18, 130, 8)),
      S([[-120, -500], [-120, -360]], 'water.light', 1.4), S([[-120, -320], [-120, -60]], 'water.light', 1.4), F(pts.rrect(-130, -14, 40, 14, 4), 'grey', { flat: true }), F(pts.rrect(90, -14, 40, 14, 4), 'grey', { flat: true })]; },
  /** a snowflake, origin = centre */
  snowflake(r = 40, role = 'blue') { const o = []; for (let i = 0; i < 6; i++) { const a = i * PI / 3, c = Math.cos(a), n = Math.sin(a); o.push(S([[0, 0], [c * r, n * r]], role));
    for (const f of [0.5, 0.75]) { const bx = c * r * f, by = n * r * f, L = r * 0.26; o.push(S([[bx + Math.cos(a + 0.8) * L, by + Math.sin(a + 0.8) * L], [bx, by], [bx + Math.cos(a - 0.8) * L, by + Math.sin(a - 0.8) * L]], role, 0.7)); } } return o; },
  /** an alarm-clock face, origin = centre; hand = minute hand 0..1 of a turn */
  clock(r = 90, hand = 0) { const o = [F(pts.ell(-r * 0.62, -r * 0.86, r * 0.3, r * 0.22), 'red'), S(pts.ell(-r * 0.62, -r * 0.86, r * 0.3, r * 0.22)), F(pts.ell(r * 0.62, -r * 0.86, r * 0.3, r * 0.22), 'red'), S(pts.ell(r * 0.62, -r * 0.86, r * 0.3, r * 0.22)),
    S(pts.ell(0, 0, r, r)), F(pts.ell(0, 0, r, r), 'red', { hi: false }), F(pts.ell(0, 0, r * 0.84, r * 0.84), 'white', { flat: true }), S(pts.ell(0, 0, r * 0.84, r * 0.84), 'ink', 0.6)];
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; o.push(S([[Math.cos(a) * r * 0.66, Math.sin(a) * r * 0.66], [Math.cos(a) * r * 0.76, Math.sin(a) * r * 0.76]], 'ink', i % 3 ? 0.4 : 0.8)); }
    const a = -PI / 2 + hand * TAU; o.push(S([[0, 0], [Math.cos(a) * r * 0.62, Math.sin(a) * r * 0.62]], 'red', 1.1), S([[0, 0], [r * 0.3, -r * 0.3]]), D(0, 0, 7)); return o; },
  check: (role = 'green') => [S([[-40, 0], [-12, 30], [44, -40]], role, 1.6)],
  cross: (role = 'red') => [S([[-36, -36], [36, 36]], role, 1.6), S([[36, -36], [-36, 36]], role, 1.6)],
  sun: (r = 60, role = 'yellow') => { const o = [S(pts.ell(0, 0, r, r)), F(pts.ell(0, 0, r, r), role)]; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; o.push(S([[Math.cos(a) * r * 1.3, Math.sin(a) * r * 1.3], [Math.cos(a) * r * 1.65, Math.sin(a) * r * 1.65]], 'orange')); } return o; },
  /** a speech / thought cloud, origin = centre */
  cloud: (w = 260, h = 140) => { const P = pts.curve(Array.from({ length: 10 }, (_, i) => { const a = i / 10 * TAU, r = 1 + 0.18 * (i % 2); return [Math.cos(a) * w / 2 * r, Math.sin(a) * h / 2 * r]; }), 6, true); return [S(P), F(P, 'white', { shade: 0.08, hi: false })]; },
  /** a rabbit, origin = feet, ~270 tall, facing right */
  rabbit(role = 'white') { const body = pts.curve([[-92, -8], [-118, -76], [-80, -138], [0, -150], [44, -120], [52, -60], [30, -8]], 8, true), head = pts.curve([[30, -150], [50, -196], [100, -204], [132, -170], [124, -128], [84, -112], [44, -120]], 8, true);
    const e1 = pts.curve([[58, -190], [42, -262], [56, -286], [76, -264], [80, -196]], 6, true), e2 = pts.curve([[84, -196], [96, -270], [120, -280], [126, -252], [104, -190]], 6, true);
    return [S(body), F(body, role), S(closed(e1)), F(e1, role), F(pts.ribbon([[60, -200], [58, -250], [64, -270]], 12, 4), 'pink', { flat: true }), S(closed(e2)), F(e2, role), S(head), F(head, role),
      F(pts.ell(-120, -70, 22, 22), role, { hi: false }), S(pts.ell(-120, -70, 22, 22)), S(pts.ell(-10, -6, 46, 12, PI, TAU, 12)), S(pts.ell(-56, -30, 30, 26, -0.4, PI * 0.6, 10), 'ink', 0.6),
      D(98, -166, 9), D(95, -170, 3, 'white'), F(pts.ell(130, -146, 9, 7), 'pink', { flat: true }), S([[124, -140], [160, -150]], 'ink', 0.35), S([[124, -138], [160, -132]], 'ink', 0.35), S([[118, -132], [110, -124], [120, -120]], 'ink', 0.5)]; },
  /** cells: a honeycomb of rounded cells (water balloons), origin = centre; nx x ny */
  cells(nx = 4, ny = 3, r = 80, role = 'water') { const o = []; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const x = (i - (nx - 1) / 2) * r * 1.9 + (j % 2) * r * 0.95, y = (j - (ny - 1) / 2) * r * 1.7;
    const P = pts.ell(x, y, r * 0.92, r * 0.84, -PI / 2 + i, -PI / 2 + i + TAU, 28); o.push(S(P), F(P, role + '.light', { shade: 0.12 }), S(pts.ell(x, y, r * 0.8, r * 0.72, -PI / 2 + i, -PI / 2 + i + TAU, 24), role, 0.35)); } return o; },
  /** an enzyme (a little pac-man with a bite), origin = centre */
  enzyme(r = 34, open = 0.6, role = 'green') { const a = open * 0.7, P = [[0, 0], ...pts.ell(0, 0, r, r, a, TAU - a, 20), [0, 0]]; return [S(P), F(P, role, { shade: 0.22 }), D(r * 0.15, -r * 0.5, 5), D(r * 0.1, -r * 0.56, 1.8, 'white')]; },
  /** a sulfur blob (a small yellow ball), origin = centre */
  sulfur: (r = 22, role = 'yellow') => [S(pts.ell(0, 0, r, r)), F(pts.ell(0, 0, r, r), role, { shade: 0.25 }), D(-r * 0.35, -r * 0.35, r * 0.18, 'white')],
  /** a star burst */
  starD: (r = 40, role = 'yellow') => [S(pts.star(0, 0, r)), F(pts.star(0, 0, r), role, { shade: 0.2 })],
  heart: (r = 50, role = 'red') => { const P = pts.curve([[0, r * 0.9], [-r, -r * 0.1], [-r * 0.6, -r * 0.8], [0, -r * 0.4], [r * 0.6, -r * 0.8], [r, -r * 0.1]], 6, true); return [S(P), F(P, role)]; },
  /** a boxing glove, origin = centre, facing right */
  glove(role = 'red') { const P = pts.curve([[-60, 40], [-70, -20], [-30, -64], [40, -60], [76, -20], [70, 30], [30, 52]], 6, true), cuff = pts.rrect(-108, 4, 54, 60, 12);
    return [S(cuff), F(cuff, 'white', { shade: 0.15, hi: false }), S([[-100, 22], [-62, 22]], 'ink', 0.5), S([[-100, 44], [-62, 44]], 'ink', 0.5), S(P), F(P, role), S(pts.curve([[-10, -44], [24, -14], [12, 22]], 6), role + '.deep', 0.7)]; },
  /** a clay cup (kulhad), origin = bottom centre, ~200 wide x 190 tall; level 0..1 = tea inside */
  cup(level = 0, role = 'orange') { const body = pts.curve([[-100, -190], [-70, -12], [-50, 0], [50, 0], [70, -12], [100, -190]], 6), o = [S(body), F([...body, [-100, -190]], role), S(pts.ell(0, -190, 100, 22, PI, PI + TAU, 40))];
    if (level > 0) { const yl = lerp(-30, -186, level), hw = lerp(76, 98, level); o.push(F(pts.ell(0, yl, hw, 18 * (0.6 + 0.4 * level), 0, TAU, 30), 'tea', { solid: true, shade: 0.12, hi: false })); }
    return o; },
  /** a teapot, origin = bottom centre, spout to the left, ~330 wide */
  teapot(role = 'blue') { const body = pts.curve([[-110, -30], [-128, -110], [-92, -178], [0, -194], [92, -178], [128, -110], [110, -30], [70, 0], [-70, 0]], 8, true);
    const spout = pts.ribbon(pts.curve([[-112, -90], [-170, -110], [-196, -150], [-214, -166]], 8), 40, 18), handle = pts.curve([[112, -150], [170, -160], [186, -110], [160, -60], [118, -54]], 8);
    return [S(closed(spout)), F(spout, role), S(handle, 'ink', 1.6), S(body), F(body, role), S(pts.ell(0, -192, 56, 14, PI, TAU, 20)), F(pts.ell(0, -214, 14, 12), role + '.dark'), S(pts.ell(0, -214, 14, 12)), S(pts.ell(0, -112, 122, 10, 0, PI, 20), 'yellow', 1.4)]; },
  /** a thermometer, origin = bulb centre, ~330 tall; level 0..1 */
  thermo(level = 0.5, role = 'red') { const tube = pts.rrect(-24, -330, 48, 320, 24), lv = lerp(-40, -300, level), o = [F(tube, 'white', { flat: true, solid: true }), S(tube)];
    o.push(F(pts.rrect(-10, lv, 20, -lv, 9), role, { solid: true, flat: true }), F(pts.ell(0, 0, 42, 42), role, { solid: true }), S(pts.ell(0, 0, 42, 42)));
    for (let i = 0; i < 7; i++) o.push(S([[24, -60 - i * 38], [i % 2 ? 40 : 52, -60 - i * 38]], 'ink', 0.5));
    o.push(D(-14, -14, 8, 'white'), S([[-14, -300], [-14, -60]], 'white', 0.6)); return o; },
  /** a saucer, origin = centre, ~400 wide; tea = tea in it */
  saucer(tea = true, role = 'white') { const rim = pts.ell(0, 0, 200, 46), inner = pts.ell(0, 2, 150, 30), base = pts.curve([[-150, 22], [-110, 56], [110, 56], [150, 22]], 8);
    return [S(base), F([...base, [-150, 22]], role + '.dark', { flat: true, solid: true }), S(rim), F(rim, role, { shade: 0.1, hi: false, solid: true }), tea ? F(inner, 'tea', { solid: true, shade: 0.12, hi: false }) : null, S(inner, 'ink', 0.5),
      S(pts.ell(-70, -4, 40, 8, PI * 1.1, PI * 1.7, 10), 'white', 0.6)].filter(Boolean); },
  /** a lid for the clay cup, origin = its rim centre (put it at the cup's rim: the cup origin y - 190 x scale) */
  lid(role = 'grey') { const d = pts.curve([[-112, 6], [-90, -24], [0, -38], [90, -24], [112, 6], [0, 16]], 8, true), knob = pts.rrect(-18, -66, 36, 32, 10);
    return [S(d), F(d, role, { shade: 0.15 }), S(knob), F(knob, role + '.dark', { flat: true, solid: true }), S(pts.curve([[-80, -16], [-30, -28], [20, -30]], 6), 'white', 0.6)]; },
  /** a tiny bit of tea (a molecule): a ball with a shine, origin = centre */
  bit: (r = 18, role = 'tea') => [S(pts.ell(0, 0, r, r), 'ink', 0.5), F(pts.ell(0, 0, r, r), role, { solid: true, shade: 0.25, hi: false }), D(-r * 0.35, -r * 0.35, r * 0.24, 'white')],
  /** a hand wrapped round a cup, seen from the front: origin = where it meets the cup's side, fingers reach +x across the
   *  cup's front (draw it after the cup; flip: true for the right hand) */
  hand(role = 'skin') { const back = pts.curve([[-10, -60], [-60, -64], [-92, -30], [-92, 30], [-60, 62], [-10, 60]], 6), sleeve = pts.rrect(-150, -66, 66, 132, 16);
    const fingers = [0, 1, 2, 3].map((i) => pts.rrect(-24, -56 + i * 28, 98 - Math.abs(i - 1.3) * 12, 27, 13)), thumb = pts.ribbon(pts.curve([[-40, -50], [-28, -92], [2, -118]], 6), 32, 24);
    return [S(sleeve), F(sleeve, 'blue', { shade: 0.15, hi: false }), S([[-150, -40], [-84, -40]], 'blue.deep', 0.5), S([...back, back[0]]), F([...back, back[0]], role, { shade: 0.12 }),
      S(closed(thumb)), F(thumb, role, { flat: true }), ...fingers.flatMap((P, i) => [S(P), F(P, role, { shade: 0.2, hi: false }), S(pts.ell(P[0][0] + 12 - (98 - Math.abs(i - 1.3) * 12) + 64, -42 + i * 28, 6, 4, -PI / 2, PI / 2, 6), role + '.deep', 0.4)]),
      S(pts.curve([[-60, -30], [-48, 0], [-60, 30]], 4), role + '.deep', 0.4)]; },
  /** steam curls from (0,0) up to -h; ph moves them */
  steam(h = 160, ph = 0, n = 3, lean = 0) { return Array.from({ length: n }, (_, i) => { const dx = (i - (n - 1) / 2) * 36; return S(pts.wiggle(dx, -i * 8 % 24, -h + (i % 3) * 18, 18, 1.4, ph + i * 2).map(([x, y]) => [x + lean * y * y / h, y]), 'white', 0.8); }); },
  /** a pouring stream from (0,0) down to (0,len) */
  stream(len, ph = 0, role = 'tea') { return [S(Array.from({ length: 13 }, (_, i) => [Math.sin(i * 0.9 + ph) * 3, i / 12 * len]), role, 2.2)]; },
};
