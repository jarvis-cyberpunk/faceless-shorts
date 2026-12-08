// Miniature kit: an album page (gold-flowered margin, coloured rules) holding one painting. Everything in the painting
// is drawn the way a miniature is made: a fine ink outline traces itself, then the colour washes in, then the gold.
// Profile figures (jama, turban, halo), elephants, the Taj in build stages, a fort, rocks, cypresses, basket-weave
// water, plaques, a page turn between scenes and the caption cartouche. shots.js tells the story with it.
import { T } from './timing.js';

export const cv = document.getElementById('cv'), ctx = cv.getContext('2d');
export const W = 1080, H = 1920, PI = Math.PI, TAU = PI * 2;
export const PANEL = [78, 78, 1002, 1842];   // the painting inside the margin (screen space)
const FONT = 'Caladea';

// mughal = cream page, gold vine margin, blue sky with gold clouds, green garden (default) · pahari = salmon margin, pale
// dawn sky, soft green hills · rajput = red margin, flat red ground, a narrow night-blue sky · persian = lapis margin,
// a gold sky, turquoise ground
const BASE = { ink: '#2B1C10', skin: '#C98B5A', gold: '#D4A537', marble: '#F4EEDF', marbleSh: '#D9CFBC', red: '#A8231C', green: '#2F6B3A', blue: '#1E3A6E',
  eleph: '#8C8A86', sand: '#B0503A', sandSh: '#8A3A28', wood: '#7A4A22', capBg: '#F3E7C8', capInk: '#2B1C10', hi: '#A8231C', night: ['#0E1630', '#243A6A'] };
export const THEMES = {
  mughal:  { ...BASE, margin: '#EADFC2', mgold: '#B8892B', mspot: '#C9B78F', rules: ['#1E3A6E', '#C9A23A', '#A8231C'],
             sky: ['#2C5AA6', '#9FC0E0'], cloud: '#E8C55A', ground: '#4F7A3A', ground2: '#6E9A50', flower: ['#F4EEDF', '#C4342A', '#E8C55A'],
             rock: ['#B79B78', '#8E7458', '#D8C3A0'], water: '#4F7FB8', waterLine: '#DDEAF5', robes: ['#C4342A', '#F2E6C9', '#2F6B3A', '#E0A43A', '#5B3F8C', '#1E5C8A'] },
  pahari:  { ...BASE, margin: '#E4AE95', mgold: '#F5E2B0', mspot: '#D69B80', rules: ['#24407A', '#F1E3BC', '#24407A'], ink: '#3A2A20', skin: '#E2B48C',
             sky: ['#7FA6D6', '#F4EFE0'], cloud: '#FFFFFF', ground: '#8DB36A', ground2: '#A8C884', flower: ['#FFFFFF', '#E0607A', '#F2C14E'],
             rock: ['#A9B98E', '#7F9468', '#CFD8B4'], water: '#7FA9D6', waterLine: '#F2F7FC', robes: ['#E07A5F', '#F4E9D2', '#7A9E4E', '#F2C14E', '#8C6BB1', '#4F86C6'], capBg: '#F7EBD8', hi: '#B0303A' },
  rajput:  { ...BASE, margin: '#B3261E', mgold: '#F0B429', mspot: '#9A1F18', rules: ['#F0B429', '#1B2A5A', '#F0B429'], ink: '#140C06',
             sky: ['#0F1838', '#1B2A5A'], cloud: '#F4EEDF', ground: '#C8372A', ground2: '#E2A72E', flower: ['#F4EEDF', '#F0B429', '#2E7D4F'],
             rock: ['#E2A72E', '#B07A1E', '#F3CF72'], water: '#2D5DA8', waterLine: '#F4EEDF', robes: ['#F0B429', '#F4EEDF', '#2E7D4F', '#E86A1A', '#1B2A5A', '#D84A8A'], capBg: '#F6E3A8', hi: '#B3261E' },
  persian: { ...BASE, margin: '#1D3B6E', mgold: '#D9A93A', mspot: '#2A4C86', rules: ['#D9A93A', '#3AA39A', '#D9A93A'], ink: '#1E1A2A',
             sky: ['#D9A93A', '#F0D27A'], cloud: '#FFF3CF', ground: '#3E8A7E', ground2: '#5FAE9C', flower: ['#FFFFFF', '#E0607A', '#F2C14E'],
             rock: ['#C98BA8', '#9A6A8C', '#E8B9CC'], water: '#2F6FB0', waterLine: '#D8EEF7', robes: ['#3AA39A', '#E0607A', '#F2E6C9', '#5B3F8C', '#E0A43A', '#2F6FB0'], capBg: '#F5ECD2', hi: '#1D3B6E' },
};
export const TH = { ...THEMES.mughal, name: 'mughal' };
export function setTheme(n) { const th = THEMES[n]; if (!th) throw new Error(`theme "${n}": ${Object.keys(THEMES).join(' | ')}`); for (const k of Object.keys(TH)) delete TH[k]; Object.assign(TH, th, { name: n }); PAGE = null; }

// ── math ──
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k;
export const prog = (t, t0, d) => clamp((t - t0) / d), win = (t, a, b) => t >= a && t < b;
export const eo = (k) => 1 - Math.pow(1 - clamp(k), 3), eio = (k) => { k = clamp(k); return k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; };
export const eob = (k) => { k = clamp(k); const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2); };
export const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export function keyed(t, keys) { let i = 0; while (i < keys.length - 1 && keys[i + 1][0] <= t) i++; if (i === keys.length - 1 || t < keys[0][0]) return keys[i][1];
  const [t0, a] = keys[i], [t1, b] = keys[i + 1], k = eio((t - t0) / (t1 - t0)); return a.map((v, j) => lerp(v, b[j], k)); }
export const P2 = (f) => { const p = new Path2D(); f(p); return p; };
export const mix = (a, b, k) => { const h = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)), x = h(a), y = h(b); return '#' + x.map((v, i) => Math.round(lerp(v, y[i], clamp(k))).toString(16).padStart(2, '0')).join(''); };

// ── the brush: ink outline traces itself (dash), then the colour washes in ──
/** paint a path: p 0..0.5 the outline draws, 0.35..0.8 the fill fades in. len = rough outline length (for the dash) */
export function paint(path, fill, p, o = {}) {
  if (p <= 0) return; const { ink = TH.ink, lw = 2.4, len = 1400, alpha = 1 } = o, a0 = ctx.globalAlpha, fk = clamp((p - 0.35) / 0.45);
  if (fill && fk > 0) { ctx.globalAlpha = a0 * fk * alpha; ctx.fillStyle = fill; ctx.fill(path); }
  if (lw > 0 && ink) { ctx.globalAlpha = a0 * alpha; const dk = eo(clamp(p / 0.5)); if (dk < 1) ctx.setLineDash([len * dk, len * 3]); ctx.lineWidth = lw; ctx.strokeStyle = ink; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke(path); ctx.setLineDash([]); }
  ctx.globalAlpha = a0;
}
/** a stroked line that draws itself (pts in current space) */
export function stroke(pts, w, p, col = TH.ink) { if (p <= 0 || pts.length < 2) return; const pa = P2((q) => { q.moveTo(...pts[0]); pts.slice(1).forEach((v) => q.lineTo(...v)); });
  let L = 0; for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  ctx.lineWidth = w; ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; if (p < 1) ctx.setLineDash([L * eo(p), L * 2]); ctx.stroke(pa); ctx.setLineDash([]); }
export const dot = (x, y, r, col) => { if (r <= 0) return; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = col; ctx.fill(); };
/** fade-in helper for small ornaments */
export const fadeIn = (p, f) => { if (p <= 0) return; const a = ctx.globalAlpha; ctx.globalAlpha = a * clamp(p); f(); ctx.globalAlpha = a; };

// ── the page: margin with a gold vine, coloured rules (cached per theme, screen space) ──
let PAGE = null;
function pageCanvas() { if (PAGE) return PAGE; const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  g.fillStyle = TH.margin; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 2600; i++) { g.globalAlpha = 0.08 + rnd(i) * 0.12; g.fillStyle = rnd(i + 7) > 0.6 ? TH.mgold : TH.mspot; g.fillRect(rnd(i + 1) * W, rnd(i + 2) * H, 1.5 + rnd(i + 3) * 3, 1.5 + rnd(i + 4) * 2); }
  g.globalAlpha = 1;
  // the vine: a wavy gold stem all round the margin with leaves and five-petal flowers
  const per = 2 * (W - 60) + 2 * (H - 60), at = (d) => { d = ((d % per) + per) % per; if (d < W - 60) return [30 + d, 30]; d -= W - 60; if (d < H - 60) return [W - 30, 30 + d]; d -= H - 60; if (d < W - 60) return [W - 30 - d, H - 30]; d -= W - 60; return [30, H - 30 - d]; };
  g.strokeStyle = TH.mgold; g.lineWidth = 2.2; g.beginPath(); for (let d = 0; d <= per; d += 6) { const [x, y] = at(d), w = Math.sin(d / 42) * 9, onTop = y < 31 || y > H - 31; g.lineTo(x + (onTop ? 0 : w), y + (onTop ? w : 0)); } g.stroke();
  for (let i = 0, n = Math.floor(per / 84); i < n; i++) { const d = i * 84, [x, y] = at(d), onTop = y < 31 || y > H - 31, w = Math.sin(d / 42) * 9, fx = x + (onTop ? 0 : w), fy = y + (onTop ? w : 0);
    if (i % 2) { g.fillStyle = TH.mgold; for (let k = 0; k < 5; k++) { const a = k / 5 * TAU; g.beginPath(); g.ellipse(fx + Math.cos(a) * 6, fy + Math.sin(a) * 6, 5, 3, a, 0, TAU); g.fill(); } g.fillStyle = TH.rules[2]; g.beginPath(); g.arc(fx, fy, 2.6, 0, TAU); g.fill(); }
    else { g.fillStyle = TH.mgold; const a = rnd(i) * TAU; g.beginPath(); g.ellipse(fx + Math.cos(a) * 9, fy + Math.sin(a) * 9, 8, 3.2, a, 0, TAU); g.fill(); g.beginPath(); g.ellipse(fx - Math.cos(a) * 9, fy - Math.sin(a) * 9, 8, 3.2, a, 0, TAU); g.fill(); } }
  // rules: three coloured bands round the painting
  const [x0, y0, x1, y1] = PANEL; [[14, TH.rules[0], 5], [8, TH.rules[1], 4], [3, TH.rules[2], 3]].forEach(([o, col, w]) => { g.strokeStyle = col; g.lineWidth = w; g.strokeRect(x0 - o, y0 - o, x1 - x0 + 2 * o, y1 - y0 + 2 * o); });
  PAGE = c; return c; }
export function page() { ctx.drawImage(pageCanvas(), 0, 0); }
export const panelPath = () => P2((p) => p.rect(PANEL[0], PANEL[1], PANEL[2] - PANEL[0], PANEL[3] - PANEL[1]));

// ── sky, ground, water (world space; the world is the 1080x1920 painting, a little bigger round the edges) ──
/** sky band from y0 to y1; night 0..1 turns it to a starry night */
export function sky(y0, y1, t = 0, night = 0, clouds = true) {
  const g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, mix(TH.sky[0], TH.night[0], night)); g.addColorStop(1, mix(TH.sky[1], TH.night[1], night)); ctx.fillStyle = g; ctx.fillRect(-300, y0, W + 600, y1 - y0);
  if (night > 0) { const a = ctx.globalAlpha; for (let i = 0; i < 70; i++) { ctx.globalAlpha = a * night * (0.5 + 0.5 * Math.sin(t * 2 + i)); dot(-100 + rnd(i) * (W + 200), y0 + rnd(i + 4) * (y1 - y0) * 0.8, 1.6 + rnd(i + 2) * 1.6, '#F6EBC8'); } ctx.globalAlpha = a; }
  if (clouds) { const a = ctx.globalAlpha; ctx.globalAlpha = a * (1 - night * 0.7); for (let i = 0; i < 5; i++) cloud(((rnd(i) * 1300 + t * (8 + i * 3)) % 1500) - 250, y0 + 70 + rnd(i + 3) * (y1 - y0) * 0.55, 0.7 + rnd(i + 5) * 0.6); ctx.globalAlpha = a; }
}
/** a ribbon cloud (the curly "tchi" cloud of Persian and Mughal painting) */
export function cloud(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); const pa = P2((p) => { p.moveTo(-120, 0); for (let i = 0; i < 6; i++) p.arc(-100 + i * 40, -6 - Math.sin(i * 1.3) * 6, 22, PI, 0); p.quadraticCurveTo(140, 20, 100, 22); p.lineTo(-100, 22); p.quadraticCurveTo(-140, 20, -120, 0); });
  ctx.fillStyle = TH.cloud; ctx.globalAlpha *= 0.85; ctx.fill(pa); ctx.globalAlpha /= 0.85; ctx.lineWidth = 2 / s; ctx.strokeStyle = TH.gold; ctx.stroke(pa); ctx.restore(); }
/** flat ground from y down, with flower sprigs */
export function ground(y, p = 1, seed = 1, y1 = 2200) { if (p <= 0) return; fadeIn(clamp(p * 2), () => { ctx.fillStyle = TH.ground; ctx.fillRect(-300, y, W + 600, y1 - y); });
  for (let i = 0; i < 46; i++) { if (rnd(i + seed) > p * 1.2) continue; const x = -40 + rnd(i * 3 + seed) * 1160, yy = y + 30 + rnd(i * 5 + seed) * (Math.min(y1, 1900) - y - 40); sprig(x, yy, 0.8 + rnd(i) * 0.5, i); } }
export function sprig(x, y, s, i = 0) { stroke([[x, y + 18 * s], [x, y]], 2.2 * s, 1, TH.ground2); const col = TH.flower[i % TH.flower.length];
  for (let k = 0; k < 5; k++) dot(x + Math.cos(k * 1.26) * 5 * s, y + Math.sin(k * 1.26) * 5 * s, 3.4 * s, col); dot(x, y, 1.8 * s, TH.gold); }
/** water in the miniature basket-weave pattern, between y0 and y1 */
export function water(y0, y1, t, p = 1, x0 = -300, x1 = W + 300) { if (p <= 0) return; fadeIn(clamp(p * 2), () => { ctx.fillStyle = TH.water; ctx.fillRect(x0, y0, x1 - x0, y1 - y0); });
  ctx.strokeStyle = TH.waterLine; ctx.lineWidth = 2.2; const a = ctx.globalAlpha; ctx.globalAlpha = a * clamp(p * 2 - 0.6);
  for (let r = 0, y = y0 + 16; y < y1 - 6; r++, y += 22) for (let x = x0 + (r % 2) * 22 + ((t * 18) % 44); x < x1; x += 44) { ctx.beginPath(); ctx.arc(x, y, 12, PI * 1.1, PI * 1.9); ctx.stroke(); }
  ctx.globalAlpha = a; }

// ── plants and rocks ──
export function cypress(x, y, s, p, t = 0) { if (p <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(Math.sin(t * 0.9 + x) * 0.012);
  const pa = P2((q) => { q.moveTo(0, -260); q.bezierCurveTo(34, -180, 34, -60, 14, 0); q.lineTo(-14, 0); q.bezierCurveTo(-34, -60, -34, -180, 0, -260); });
  paint(pa, TH.green, p, { lw: 2 / s, len: 600 }); if (p > 0.7) { ctx.strokeStyle = TH.ground2; ctx.lineWidth = 1.6 / s; for (let k = 0; k < 9; k++) { ctx.beginPath(); ctx.arc(0, -40 - k * 24, 18 - Math.abs(k - 4) * 1.5, PI * 0.2, PI * 0.8); ctx.stroke(); } } ctx.restore(); }
export function tree(x, y, s, p, t = 0, bloom = 1) { if (p <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  paint(P2((q) => { q.moveTo(-8, 0); q.lineTo(-5, -120); q.lineTo(5, -120); q.lineTo(8, 0); q.closePath(); }), TH.wood, p * 1.5, { lw: 2 / s, len: 300 });
  const cn = P2((q) => { for (let k = 0; k < 7; k++) { const a = k / 7 * TAU; q.moveTo(Math.cos(a) * 60 + 46, -170 + Math.sin(a) * 48); q.arc(Math.cos(a) * 60, -170 + Math.sin(a) * 48, 46, 0, TAU); } q.moveTo(70, -170); q.arc(0, -170, 70, 0, TAU); });
  paint(cn, TH.green, p * 1.3 - 0.2, { lw: 0 }); if (p > 0.6) for (let i = 0; i < 26; i++) { const a = rnd(i + x) * TAU, r = rnd(i * 3 + x) * 90; if (rnd(i + 9) < bloom) dot(Math.cos(a) * r, -170 + Math.sin(a) * r * 0.75 + Math.sin(t * 2 + i) * 1.5, 4, TH.flower[i % 3]); } ctx.restore(); }
/** stylised miniature rocks: stacked lumps with light rims */
export function rocks(x, y, w, h, p, seed = 1) { if (p <= 0) return; const n = 7;
  for (let i = 0; i < n; i++) { const k = i / (n - 1), cx = x - w / 2 + rnd(i + seed) * w, top = y - h * (0.35 + 0.65 * Math.sin(k * PI) * (0.6 + 0.4 * rnd(i * 3 + seed))), rw = w * (0.18 + rnd(i * 5 + seed) * 0.12);
    const pa = P2((q) => { q.moveTo(cx - rw, y); q.bezierCurveTo(cx - rw * 1.1, top + 20, cx - rw * 0.4, top - 10, cx, top); q.bezierCurveTo(cx + rw * 0.5, top - 6, cx + rw * 1.1, top + 30, cx + rw, y); q.closePath(); });
    paint(pa, TH.rock[i % 2], p * 1.3 - i * 0.05, { lw: 2, len: 900 }); if (p > 0.7) { ctx.strokeStyle = TH.rock[2]; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx - rw * 0.6, top + 30); ctx.quadraticCurveTo(cx - rw * 0.2, top + 6, cx + rw * 0.3, top + 10); ctx.stroke(); } } }

// ── people: Mughal profile figures. x, y = feet; s 1 ≈ 200 px tall; faces dir (1 right, -1 left) ──
// o: robe, sash, turban, beard ('black' | 'white' | null), halo, woman, veil, sit (0..1 seated on heels), bow (0..1),
//    hand: [lx, ly] the near hand in local units (feet origin, facing right) or a preset 'down' | 'raise' | 'forward' | 'pray' | 'up',
//    walk (0..1), ph (walk phase), p (paint-in), carry ('basket' | 'block' | null), sword, old
const HANDS = { down: [6, -98], raise: [34, -196], forward: [46, -136], pray: [24, -142], up: [20, -214], chin: [14, -158], cradle: [30, -112] };
export function figure(x, y, s, o = {}) {
  const { dir = 1, robe = TH.robes[0], sash = TH.gold, turban = '#F2E6C9', beard = null, halo = false, woman = false, veil = null, sit = 0, bow = 0, hand = 'down', walk = 0, ph = 0, p = 1, carry = null, sword = false, crown = false } = o;
  if (p <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(dir * s, s); const lw = 2.2 / s, q = (d) => clamp(p * 1.4 - d);
  const drop = sit * 70;   // seated: the upper body comes down, a lap replaces the legs
  if (sit < 0.5) {   // legs and shoes under the hem
    for (const j of [0, 1]) { const sw = Math.sin(ph + j * PI) * 9 * walk, lx = (j ? 4 : -6) + sw;
      paint(P2((r) => r.rect(lx - 5, -48, 10, 46)), j ? '#E9DFC8' : '#D8CCB2', q(0.1), { lw, len: 120 });
      paint(P2((r) => { r.moveTo(lx - 7, 0); r.lineTo(lx + 10, 0); r.quadraticCurveTo(lx + 18, -2, lx + 16, -7); r.lineTo(lx - 7, -6); r.closePath(); }), TH.red, q(0.2), { lw, len: 80 }); }
    const hem = woman ? -4 : -40, flare = woman ? 46 : 40;   // jama skirt (or a long peshwaz)
    paint(P2((r) => { r.moveTo(-14, -100); r.quadraticCurveTo(-30, -70, -flare, hem); r.quadraticCurveTo(0, hem + 6, flare - 4, hem); r.quadraticCurveTo(26, -70, 14, -100); r.closePath(); }), robe, q(0), { lw, len: 320 });
    if (q(0.4) > 0.6) { ctx.strokeStyle = TH.gold; ctx.lineWidth = 3 / s; ctx.beginPath(); ctx.moveTo(-flare + 2, hem - 3); ctx.quadraticCurveTo(0, hem + 3, flare - 6, hem - 3); ctx.stroke();
      ctx.strokeStyle = 'rgba(0,0,0,0.18)'; ctx.lineWidth = 1.2 / s; for (const k of [-0.5, 0, 0.5]) { ctx.beginPath(); ctx.moveTo(k * 12, -96); ctx.lineTo(k * flare * 1.4, hem + 2); ctx.stroke(); } }
  } else {           // the lap: knees forward under the robe
    paint(P2((r) => { r.moveTo(-34, 0); r.quadraticCurveTo(-40, -50, -10, -66 + 70 - drop); r.lineTo(30, -60 + 70 - drop); r.quadraticCurveTo(64, -40, 62, -6); r.quadraticCurveTo(64, 0, 56, 0); r.closePath(); }), robe, q(0), { lw, len: 300 });
    if (q(0.4) > 0.6) { ctx.strokeStyle = TH.gold; ctx.lineWidth = 3 / s; ctx.beginPath(); ctx.moveTo(-32, -3); ctx.lineTo(56, -3); ctx.stroke(); } }
  ctx.translate(0, drop); ctx.translate(0, -100); ctx.rotate(bow * 0.45); ctx.translate(0, 100);   // upper body (bows at the waist)
  if (veil) { ctx.save(); ctx.globalAlpha *= 0.55 * clamp(q(0.5) * 2); ctx.fillStyle = veil; ctx.beginPath(); ctx.moveTo(-4, -186); ctx.quadraticCurveTo(-40, -150, -44, woman ? -10 - drop : -60); ctx.lineTo(-10, woman ? -10 - drop : -60); ctx.quadraticCurveTo(-14, -140, 10, -182); ctx.closePath(); ctx.fill(); ctx.restore(); }
  paint(P2((r) => { r.moveTo(-14, -100); r.lineTo(-17, -148); r.quadraticCurveTo(0, -156, 16, -148); r.lineTo(14, -100); r.closePath(); }), robe, q(0.1), { lw, len: 200 });
  paint(P2((r) => r.rect(-16, -106, 32, 9)), sash, q(0.3), { lw, len: 90 }); if (!woman) paint(P2((r) => { r.moveTo(6, -98); r.lineTo(14, -56); r.lineTo(22, -58); r.lineTo(14, -98); r.closePath(); }), sash, q(0.35), { lw, len: 100 });
  if (sword) { stroke([[-10, -100], [-30, -40]], 5 / s, q(0.4), TH.ink); stroke([[-12, -104], [-6, -96]], 6 / s, q(0.4), TH.gold); }
  // head in profile
  if (halo) fadeIn(q(0.2), () => { ctx.save(); const g = ctx.createRadialGradient(2, -168, 6, 2, -168, 40); g.addColorStop(0, 'rgba(255,236,160,0.95)'); g.addColorStop(0.7, TH.gold); g.addColorStop(1, 'rgba(212,165,55,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(2, -168, 40, 0, TAU); ctx.fill(); ctx.strokeStyle = TH.gold; ctx.lineWidth = 1.2 / s; for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; ctx.beginPath(); ctx.moveTo(2 + Math.cos(a) * 30, -168 + Math.sin(a) * 30); ctx.lineTo(2 + Math.cos(a) * 46, -168 + Math.sin(a) * 46); ctx.stroke(); } ctx.restore(); });
  paint(P2((r) => r.rect(-5, -156, 11, 10)), TH.skin, q(0.2), { lw: 0 });
  paint(P2((r) => { r.moveTo(-12, -170); r.quadraticCurveTo(-12, -184, 2, -184); r.quadraticCurveTo(14, -184, 15, -172); r.lineTo(21, -164); r.lineTo(16, -161); r.quadraticCurveTo(16, -152, 8, -152); r.quadraticCurveTo(-12, -150, -12, -170); r.closePath(); }), TH.skin, q(0.2), { lw, len: 160 });
  if (q(0.6) > 0.5) { ctx.fillStyle = TH.ink; ctx.beginPath(); ctx.ellipse(9, -171, 3.2, 1.6, 0.1, 0, TAU); ctx.fill(); ctx.strokeStyle = TH.ink; ctx.lineWidth = 1.4 / s; ctx.beginPath(); ctx.moveTo(4, -176); ctx.quadraticCurveTo(9, -179, 14, -176); ctx.stroke(); }
  if (beard) paint(P2((r) => { r.moveTo(-4, -166); r.quadraticCurveTo(-2, -146, 8, -140); r.quadraticCurveTo(16, -146, 17, -159); r.lineTo(12, -160); r.quadraticCurveTo(4, -156, -4, -166); r.closePath(); }), beard === 'white' ? '#EDEAE2' : '#1E140C', q(0.5), { lw: lw * 0.7, len: 120 });
  if (woman) { paint(P2((r) => { r.moveTo(-12, -172); r.quadraticCurveTo(-24, -160, -20, -120); r.lineTo(-14, -120); r.quadraticCurveTo(-16, -158, -6, -176); r.closePath(); }), '#1E140C', q(0.3), { lw: 0 }); dot(16, -162, 1.8, TH.gold);
    paint(P2((r) => { r.moveTo(-13, -174); r.quadraticCurveTo(-8, -190, 6, -188); r.quadraticCurveTo(16, -186, 14, -176); r.quadraticCurveTo(2, -182, -13, -174); }), '#1E140C', q(0.3), { lw: 0 }); }
  else { const tb = P2((r) => { r.ellipse(1, -184, 15, 9, -0.12, 0, TAU); }); paint(tb, turban, q(0.3), { lw, len: 100 });
    if (q(0.6) > 0.5) { ctx.strokeStyle = TH.ink; ctx.lineWidth = 1 / s; for (const k of [-5, 0, 5]) { ctx.beginPath(); ctx.moveTo(-13, -184 + k); ctx.quadraticCurveTo(1, -190 + k, 15, -186 + k); ctx.stroke(); }
      dot(13, -188, 4, crown ? TH.red : TH.gold); stroke([[12, -190], [16, -204], [8, -210]], 2.4 / s, 1, crown ? TH.gold : TH.ink); if (crown) for (let i = 0; i < 3; i++) dot(-6 + i * 7, -194, 2.2, TH.gold); } }
  // the near arm: two bones to the hand
  const hd = typeof hand === 'string' ? HANDS[hand] : hand, sh = [2, -144], L1 = 30, L2 = 32, dx = hd[0] - sh[0], dy = hd[1] - sh[1], d = Math.min(L1 + L2 - 0.1, Math.hypot(dx, dy));
  const a = Math.atan2(dy, dx), b = Math.acos(clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1)), el = [sh[0] + Math.cos(a + b) * L1, sh[1] + Math.sin(a + b) * L1], hp = [sh[0] + Math.cos(a) * d, sh[1] + Math.sin(a) * d];
  if (q(0.3) > 0) { const pts = [sh, el, hp]; stroke(pts, 13 / 1, q(0.3), TH.ink); stroke(pts, 9.6, q(0.3), robe); dot(hp[0], hp[1], 5, TH.skin); ctx.strokeStyle = TH.ink; ctx.lineWidth = 1 / s; ctx.beginPath(); ctx.arc(hp[0], hp[1], 5, 0, TAU); ctx.stroke(); }
  if (carry === 'basket') { paint(P2((r) => { r.moveTo(-18, -196); r.lineTo(20, -196); r.lineTo(14, -214); r.lineTo(-12, -214); r.closePath(); }), '#C8A060', q(0.4), { lw, len: 120 }); }
  if (carry === 'block') { paint(P2((r) => r.rect(-20, -222, 40, 26)), TH.marble, q(0.4), { lw, len: 140 }); }
  ctx.restore(); return { hand: [x + dir * hp[0] * s, y + (hp[1] + drop) * s], head: [x + dir * 2 * s, y + (-170 + drop) * s] };
}
/** a little worker (no detail): for crowds */
export const worker = (x, y, s, i, t, o = {}) => figure(x, y, s, { robe: TH.robes[i % TH.robes.length], turban: TH.robes[(i + 2) % TH.robes.length], walk: o.walk ?? 1, ph: t * 7 + i, dir: o.dir ?? 1, carry: o.carry, hand: o.carry ? 'up' : 'down', p: o.p ?? 1, beard: i % 3 ? 'black' : null, woman: !!o.woman && i % 4 === 1, veil: o.woman && i % 4 === 1 ? '#FFFFFF' : null });

// ── animals ──
export function elephant(x, y, s, t, p = 1, o = {}) { const { dir = 1, walk = 1, load = true, mahout = true } = o; if (p <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(dir * s, s); const lw = 2.2 / s, ph = t * 4;
  for (const [lx, of, far] of [[-90, PI, 1], [70, 0, 1], [-60, 0, 0], [100, PI, 0]]) { const sw = Math.sin(ph + of) * 12 * walk; paint(P2((r) => { r.moveTo(lx - 18, -110); r.lineTo(lx + 18, -110); r.lineTo(lx + 18 + sw, -4); r.lineTo(lx - 18 + sw, -4); r.closePath(); }), far ? mix(TH.eleph, '#000000', 0.18) : TH.eleph, p * 1.3, { lw, len: 300 }); }
  paint(P2((r) => r.ellipse(0, -160, 150, 92, 0, 0, TAU)), TH.eleph, p, { lw, len: 900 });
  const sway = Math.sin(t * 2.2) * 10; paint(P2((r) => { r.moveTo(150, -196); r.bezierCurveTo(206, -170, 196, -90, 190 + sway, -20); r.quadraticCurveTo(178 + sway, -6, 170 + sway, -16); r.bezierCurveTo(176, -80, 170, -140, 130, -150); r.closePath(); }), TH.eleph, p, { lw, len: 500 });
  paint(P2((r) => r.ellipse(128, -190, 58, 54, 0, 0, TAU)), TH.eleph, p, { lw, len: 400 });
  paint(P2((r) => { r.moveTo(110, -226); r.quadraticCurveTo(60, -234, 64, -170); r.quadraticCurveTo(70, -130, 110, -140); r.closePath(); }), mix(TH.eleph, '#C98B7A', 0.25), p * 1.2 - 0.1, { lw, len: 300 });
  paint(P2((r) => { r.moveTo(166, -150); r.quadraticCurveTo(200, -140, 214, -118); r.quadraticCurveTo(196, -132, 162, -138); r.closePath(); }), TH.marble, p * 1.2 - 0.2, { lw, len: 120 });
  if (p > 0.6) { dot(152, -204, 4, TH.ink); stroke([[-150, -170], [-170, -110 + Math.sin(t * 3) * 6]], 4, 1, TH.ink); }
  // caparison and the load
  paint(P2((r) => { r.moveTo(-100, -238); r.quadraticCurveTo(-10, -258, 80, -236); r.lineTo(74, -132); r.lineTo(-110, -132); r.closePath(); }), TH.red, p * 1.3 - 0.3, { lw, len: 600 });
  if (p > 0.7) { ctx.strokeStyle = TH.gold; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-108, -140); ctx.lineTo(74, -140); ctx.stroke(); for (let k = -100; k < 74; k += 14) dot(k, -126, 3.5, TH.gold); ctx.lineWidth = 3; ctx.strokeRect(-80, -222, 130, 70); }
  if (load) { paint(P2((r) => r.rect(-80, -320, 136, 78)), TH.marble, p * 1.4 - 0.4, { lw, len: 440 }); if (p > 0.8) { ctx.strokeStyle = TH.marbleSh; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-70, -300); ctx.bezierCurveTo(-30, -280, -10, -310, 40, -270); ctx.stroke(); stroke([[-86, -250], [62, -250]], 4, 1, TH.wood); } }
  if (mahout) figure(96, -196, 0.42, { sit: 1, robe: TH.robes[3], turban: TH.robes[0], hand: 'forward', p: p * 1.3 - 0.4, beard: 'black' });
  ctx.restore(); }

// ── buildings ──
const TAJ = (() => { const parts = [];   // [path, role] in local units, base at y 0, centre x 0; height ~ 710
  const ptArch = (cx, y0, w, h) => P2((r) => { r.moveTo(cx - w / 2, y0); r.lineTo(cx - w / 2, y0 - h + w * 0.55); r.quadraticCurveTo(cx - w / 2, y0 - h + w * 0.12, cx, y0 - h); r.quadraticCurveTo(cx + w / 2, y0 - h + w * 0.12, cx + w / 2, y0 - h + w * 0.55); r.lineTo(cx + w / 2, y0); r.closePath(); });
  const dome = (cx, y0, w, h) => P2((r) => { r.moveTo(cx - w / 2, y0); r.bezierCurveTo(cx - w * 0.78, y0 - h * 0.25, cx - w * 0.62, y0 - h * 0.72, cx - w * 0.12, y0 - h * 0.9); r.quadraticCurveTo(cx, y0 - h * 0.93, cx, y0 - h);
    r.quadraticCurveTo(cx, y0 - h * 0.93, cx + w * 0.12, y0 - h * 0.9); r.bezierCurveTo(cx + w * 0.62, y0 - h * 0.72, cx + w * 0.78, y0 - h * 0.25, cx + w / 2, y0); r.closePath(); });
  parts.push([P2((r) => r.rect(-390, -40, 780, 40)), 'marble']);
  for (const sx of [-1, 1]) { const mx = sx * 345;   // minarets with three balconies and a kiosk on top
    parts.push([P2((r) => { r.moveTo(mx - 17, -40); r.lineTo(mx - 13, -560); r.lineTo(mx + 13, -560); r.lineTo(mx + 17, -40); r.closePath(); }), 'marble']);
    for (const by of [-210, -360, -490]) parts.push([P2((r) => r.rect(mx - 24, by - 8, 48, 12)), 'shade']);
    parts.push([P2((r) => r.rect(mx - 18, -585, 36, 25)), 'marble']); parts.push([dome(mx, -585, 42, 42), 'marble']); }
  parts.push([P2((r) => r.rect(-215, -330, 430, 290)), 'marble']);
  for (const sx of [-1, 1]) parts.push([P2((r) => r.rect(sx > 0 ? 180 : -215, -330, 35, 290)), 'shade']);
  parts.push([P2((r) => r.rect(-88, -352, 176, 312)), 'marble']); parts.push([ptArch(0, -40, 116, 250), 'shade']); parts.push([ptArch(0, -40, 70, 150), 'dark']);
  for (const sx of [-1, 1]) for (const [y0, h] of [[-46, 120], [-190, 120]]) { parts.push([ptArch(sx * 135, y0, 60, h), 'shade']); parts.push([ptArch(sx * 135, y0 - 8, 34, h * 0.62), 'dark']); }
  for (const sx of [-1, 1]) { parts.push([P2((r) => { for (const px of [-22, 18]) r.rect(sx * 160 + px, -390, 5, 60); }), 'marble']); parts.push([dome(sx * 160, -390, 62, 52), 'marble']); }
  parts.push([P2((r) => r.rect(-98, -400, 196, 48)), 'marble']); parts.push([dome(0, -400, 250, 250), 'marble']);
  return { parts, ptArch, dome }; })();
/** the Taj Mahal (elevation). base centre x, y; s 1 ≈ 710 px tall. o.build 0..1 rises from the ground (scaffold at the top edge),
 *  o.ghost = gold outline only (an idea), o.glow (moonlight), p paint-in */
export function taj(x, y, s, p, o = {}) { const { build = 1, ghost = false, t = 0, scaffold = false, glow = 0 } = o; if (p <= 0 || build <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const topY = -40 - build * 680; if (build < 1) { ctx.beginPath(); ctx.rect(-500, topY, 1000, 800); ctx.clip(); }
  const col = { marble: TH.marble, shade: TH.marbleSh, dark: mix(TH.marbleSh, TH.ink, 0.35) };
  TAJ.parts.forEach(([pa, role], i) => { const pk = clamp(p * 1.6 - i * 0.02); if (ghost) paint(pa, null, pk, { ink: TH.gold, lw: 3 / s, len: 1600 }); else paint(pa, glow ? mix(col[role], '#F7E7B8', glow * 0.3) : col[role], pk, { lw: 1.8 / s, len: 1600 }); });
  const pf = clamp(p * 1.6 - 0.8); if (pf > 0) { stroke([[0, -650], [0, -716]], 4 / s, pf, ghost ? TH.gold : TH.gold); dot(0, -672, 6, TH.gold); dot(0, -690, 4.5, TH.gold);
    ctx.strokeStyle = TH.gold; ctx.lineWidth = 3 / s; ctx.beginPath(); ctx.arc(0, -718, 9, PI * 1.15, PI * 1.85, true); ctx.stroke(); }
  if (!ghost && p > 0.85) { ctx.strokeStyle = TH.ink; ctx.lineWidth = 1 / s; ctx.globalAlpha *= 0.5; ctx.strokeRect(-80, -344, 160, 296); ctx.strokeRect(-72, -336, 144, 280); ctx.globalAlpha /= 0.5;
    for (let k = -190; k <= 190; k += 22) { ctx.beginPath(); ctx.moveTo(k, -330); ctx.lineTo(k + 6, -340); ctx.lineTo(k + 12, -330); ctx.stroke(); } }
  if (scaffold && build < 1) { ctx.restore(); ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.strokeStyle = TH.wood; ctx.lineWidth = 3 / s; const yb = topY;
    for (let k = -240; k <= 240; k += 40) { ctx.beginPath(); ctx.moveTo(k, -40); ctx.lineTo(k, yb - 30); ctx.stroke(); } for (let yy = -40; yy > yb - 30; yy -= 50) { ctx.beginPath(); ctx.moveTo(-250, yy); ctx.lineTo(250, yy); ctx.stroke(); }
    for (let i = 0; i < 7; i++) figure(-200 + i * 66 + Math.sin(t + i) * 8, yb - 30, 0.32, { robe: TH.robes[i % 6], turban: TH.robes[(i + 3) % 6], hand: i % 2 ? 'up' : 'forward', dir: i % 2 ? 1 : -1 }); }
  ctx.restore(); }
/** red sandstone fort wall with a gate between two bastions; shut 0..1 closes the doors */
export function fort(x, y, s, p, shut = 0) { if (p <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); const lw = 2 / s;
  paint(P2((r) => { r.moveTo(-560, 0); r.lineTo(-560, -300); for (let k = -560; k < 560; k += 40) { r.lineTo(k, -320); r.lineTo(k + 24, -320); r.lineTo(k + 24, -300); r.lineTo(k + 40, -300); } r.lineTo(560, 0); r.closePath(); }), TH.sand, p, { lw, len: 2400 });
  for (const sx of [-1, 1]) { paint(P2((r) => { r.rect(sx * 150 - 60, -420, 120, 420); }), TH.sandSh, p * 1.2 - 0.1, { lw, len: 1100 });
    paint(TAJ.dome(sx * 150, -420, 110, 80), TH.marble, p * 1.3 - 0.3, { lw, len: 400 }); for (let k = 0; k < 3; k++) paint(P2((r) => r.rect(sx * 150 - 30, -380 + k * 110, 60, 14)), TH.marble, p * 1.3 - 0.3, { lw: 0 }); }
  paint(TAJ.ptArch(0, 0, 170, 300), TH.sandSh, p * 1.3 - 0.2, { lw, len: 800 });
  const w = 82 * (0.15 + 0.85 * shut); ctx.save(); ctx.clip(TAJ.ptArch(0, 0, 166, 296)); ctx.fillStyle = mix(TH.ink, '#000000', 0.3); ctx.fillRect(-90, -300, 180, 300);
  for (const sx of [-1, 1]) { paint(P2((r) => r.rect(sx < 0 ? -84 : 84 - w, -300, w, 300)), TH.wood, p * 1.4 - 0.4, { lw, len: 600 }); if (p > 0.8) for (let k = 0; k < 4; k++) for (let j = 0; j < 2; j++) dot(sx < 0 ? -84 + w * (0.3 + j * 0.4) : 84 - w * (0.3 + j * 0.4), -250 + k * 60, 5, TH.gold); }
  ctx.restore(); if (p > 0.8) { ctx.strokeStyle = TH.marble; ctx.lineWidth = 6; ctx.stroke(TAJ.ptArch(0, -2, 178, 306)); } ctx.restore(); }
/** a jharokha: an arched window with a curved roof and a little balcony (x, y = sill centre) */
export function jharokha(x, y, s, p) { if (p <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); const lw = 2 / s;
  paint(P2((r) => r.rect(-150, 0, 300, 40)), TH.marble, p, { lw, len: 700 }); for (const k of [-110, -40, 40, 110]) paint(P2((r) => { r.moveTo(k - 14, 40); r.lineTo(k + 14, 40); r.lineTo(k, 90); r.closePath(); }), TH.marbleSh, p * 1.2 - 0.2, { lw, len: 130 });
  for (const sx of [-1, 1]) paint(P2((r) => r.rect(sx * 130 - 10, -300, 20, 300)), TH.marble, p, { lw, len: 640 });
  paint(P2((r) => { r.moveTo(-170, -300); r.quadraticCurveTo(0, -380, 170, -300); r.lineTo(150, -290); r.quadraticCurveTo(0, -350, -150, -290); r.closePath(); }), TH.marble, p * 1.2 - 0.2, { lw, len: 800 });
  ctx.restore(); }
/** a cenotaph: a marble tomb box with inlaid flowers */
export function cenotaph(x, y, s, p, big = false) { if (p <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); const lw = 2 / s, w = big ? 200 : 180;
  paint(P2((r) => r.rect(-w / 2 - 20, -30, w + 40, 30)), TH.marbleSh, p, { lw, len: 600 }); paint(P2((r) => r.rect(-w / 2, -120, w, 90)), TH.marble, p, { lw, len: 600 });
  paint(P2((r) => { r.moveTo(-w / 2 + 10, -120); r.lineTo(-w / 2 + 30, -150); r.lineTo(w / 2 - 30, -150); r.lineTo(w / 2 - 10, -120); r.closePath(); }), TH.marble, p * 1.2 - 0.1, { lw, len: 500 });
  if (p > 0.75) for (let k = 0; k < 4; k++) { const fx = -w / 2 + 30 + k * (w - 60) / 3; stroke([[fx, -42], [fx, -86]], 2, 1, TH.green); for (let j = 0; j < 5; j++) dot(fx + Math.cos(j * 1.26) * 7, -92 + Math.sin(j * 1.26) * 7, 4.5, j % 2 ? TH.red : '#C4342A'); dot(fx, -92, 3, TH.gold); }
  ctx.restore(); }
/** a canopy (shamiana) on four poles */
export function canopy(x, y, w, h, p) { paint(P2((r) => { r.moveTo(x - w / 2, y - h); r.quadraticCurveTo(x, y - h - 70, x + w / 2, y - h); r.lineTo(x + w / 2 + 20, y - h + 30); r.lineTo(x - w / 2 - 20, y - h + 30); r.closePath(); }), TH.red, p, { lw: 2.2, len: 1400 });
  if (p > 0.6) { for (let k = 0; k <= 12; k++) dot(x - w / 2 - 20 + k * (w + 40) / 12, y - h + 38, 6, TH.gold); for (const sx of [-1, 1]) stroke([[x + sx * w / 2, y - h + 30], [x + sx * w / 2, y]], 6, clamp((p - 0.6) / 0.4), TH.gold); } }
/** a carpet seen from the front (flat, patterned) */
export function carpet(x, y, w, h, p) { paint(P2((r) => r.rect(x - w / 2, y - h, w, h)), TH.red, p, { lw: 2, len: 2 * (w + h) }); if (p > 0.6) { ctx.strokeStyle = TH.gold; ctx.lineWidth = 4; ctx.strokeRect(x - w / 2 + 12, y - h + 10, w - 24, h - 20);
  for (let k = 0; k < Math.floor(w / 46); k++) { const cx = x - w / 2 + 34 + k * 46; ctx.fillStyle = k % 2 ? TH.gold : TH.blue; ctx.beginPath(); ctx.moveTo(cx, y - h / 2 - 12); ctx.lineTo(cx + 12, y - h / 2); ctx.lineTo(cx, y - h / 2 + 12); ctx.lineTo(cx - 12, y - h / 2); ctx.fill(); } } }
/** an oil lamp; flame 0..1 */
export function lamp(x, y, s, flame, t) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); paint(P2((r) => { r.moveTo(-30, 0); r.quadraticCurveTo(0, 26, 30, 0); r.lineTo(40, -6); r.lineTo(-30, -4); r.closePath(); }), TH.gold, 1, { lw: 2 });
  if (flame > 0) { const f = flame * (1 + Math.sin(t * 17) * 0.08); const g = ctx.createRadialGradient(36, -24, 2, 36, -24, 90 * flame); g.addColorStop(0, 'rgba(255,220,140,0.55)'); g.addColorStop(1, 'rgba(255,200,120,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(36, -24, 90, 0, TAU); ctx.fill();
    ctx.fillStyle = '#F7C04A'; ctx.beginPath(); ctx.moveTo(30, -8); ctx.quadraticCurveTo(28, -24 * f, 38, -42 * f); ctx.quadraticCurveTo(46, -22 * f, 42, -8); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#FFF3C8'; ctx.beginPath(); ctx.ellipse(37, -16 * f, 3, 7 * f, 0, 0, TAU); ctx.fill(); }
  ctx.restore(); }
/** the sun or the moon as painted discs (gold sun with a face-less ring of rays; a pale moon) */
export function sunDisc(x, y, r, p, t = 0) { if (p <= 0) return; fadeIn(p, () => { dot(x, y, r, TH.gold); ctx.strokeStyle = TH.ink; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke();
  for (let i = 0; i < 18; i++) { const a = i / 18 * TAU + t * 0.1, k = i % 2 ? 1.5 : 1.8; ctx.fillStyle = TH.gold; ctx.beginPath(); ctx.moveTo(x + Math.cos(a - 0.08) * r * 1.08, y + Math.sin(a - 0.08) * r * 1.08); ctx.lineTo(x + Math.cos(a) * r * k, y + Math.sin(a) * r * k); ctx.lineTo(x + Math.cos(a + 0.08) * r * 1.08, y + Math.sin(a + 0.08) * r * 1.08); ctx.fill(); } }); }
export function moonDisc(x, y, r, p) { if (p <= 0) return; fadeIn(p, () => { const g = ctx.createRadialGradient(x, y, r * 0.5, x, y, r * 2.4); g.addColorStop(0, 'rgba(255,246,214,0.35)'); g.addColorStop(1, 'rgba(255,246,214,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 2.4, 0, TAU); ctx.fill(); dot(x, y, r, '#F6EBC8'); }); }

// ── lettering ──
export function setFont(size) { ctx.font = `bold ${size}px ${FONT}`; }
/** inked text revealed left to right */
export function ink(text, x, y, size, p, col = TH.ink, align = 'center', spacing = 2) { if (p <= 0) return; ctx.save(); setFont(size); ctx.letterSpacing = `${spacing}px`; ctx.textAlign = align; ctx.textBaseline = 'middle';
  const w = ctx.measureText(text).width, x0 = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x; ctx.beginPath(); ctx.rect(x0 - 20, y - size, (w + 40) * eo(p), size * 2); ctx.clip(); ctx.fillStyle = col; ctx.fillText(text, x, y); ctx.restore(); }
/** a plaque (the text panel of a miniature): unrolls from the middle, gold double rule, lobed ends, inked text */
export function plaque(text, x, y, size, p, o = {}) { if (p <= 0) return; const { col = TH.capInk, bg = TH.capBg, pad = 46, spacing = 4 } = o; ctx.save(); setFont(size); ctx.letterSpacing = `${spacing}px`;
  const w = ctx.measureText(text).width + pad * 2, h = size * 1.7, k = eo(clamp(p * 1.6)); ctx.translate(x, y); ctx.scale(k, 1);
  const pa = P2((r) => { r.moveTo(-w / 2, -h / 2); r.lineTo(w / 2, -h / 2); r.quadraticCurveTo(w / 2 + 26, 0, w / 2, h / 2); r.lineTo(-w / 2, h / 2); r.quadraticCurveTo(-w / 2 - 26, 0, -w / 2, -h / 2); r.closePath(); });
  ctx.fillStyle = bg; ctx.fill(pa); ctx.strokeStyle = TH.gold; ctx.lineWidth = 5; ctx.stroke(pa); ctx.strokeStyle = TH.red; ctx.lineWidth = 1.6; ctx.strokeRect(-w / 2 + 8, -h / 2 + 8, w - 16, h - 16); ctx.restore();
  ink(text, x, y + size * 0.06, size, clamp(p * 1.6 - 0.5), col, 'center', spacing); }
/** pretend calligraphy: flowing strokes and dots (not real words), height h, on a band from a to b */
export function calli(x, y, h, n, p, seed = 1, col = TH.ink) { ctx.save(); ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineCap = 'round'; const step = h * 0.62;
  for (let i = 0; i < n; i++) { if (i / n > p) break; const gx = x + i * step, r = rnd(i + seed), lw = h * 0.07; ctx.lineWidth = lw;
    if (r < 0.3) { ctx.beginPath(); ctx.moveTo(gx, y); ctx.lineTo(gx + h * 0.05, y - h); ctx.stroke(); }
    else if (r < 0.6) { ctx.beginPath(); ctx.moveTo(gx - step * 0.1, y - h * 0.25); ctx.quadraticCurveTo(gx + step * 0.3, y + h * 0.1, gx + step * 0.8, y - h * 0.3); ctx.stroke(); ctx.beginPath(); ctx.arc(gx + step * 0.35, y - h * 0.55, lw * 0.7, 0, TAU); ctx.fill(); }
    else if (r < 0.8) { ctx.beginPath(); ctx.moveTo(gx, y - h * 0.15); ctx.bezierCurveTo(gx + step * 0.6, y - h * 0.6, gx + step * 0.9, y + h * 0.1, gx + step * 0.1, y + h * 0.05); ctx.stroke(); }
    else { ctx.beginPath(); ctx.moveTo(gx, y - h * 0.8); ctx.quadraticCurveTo(gx + step * 0.5, y - h * 0.2, gx - step * 0.2, y); ctx.stroke(); dot(gx + step * 0.4, y - h * 0.85, lw * 0.6, col); dot(gx + step * 0.6, y - h * 0.85, lw * 0.6, col); } }
  ctx.restore(); }

// ── the page turn: the old page lifts away to the left (screen space; k 0..1) ──
export function turnEdge(k) { return lerp(W + 40, -60, eio(k)); }
export function turnCurl(k) { const xe = turnEdge(k), w = 160 * Math.sin(k * PI); if (w < 2) return;
  ctx.save(); const sh = ctx.createLinearGradient(xe, 0, xe + 80, 0); sh.addColorStop(0, 'rgba(0,0,0,0.35)'); sh.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = sh; ctx.fillRect(xe, 0, 80, H);
  const g = ctx.createLinearGradient(xe - w, 0, xe, 0); g.addColorStop(0, mix(TH.margin, '#000000', 0.25)); g.addColorStop(0.7, mix(TH.margin, '#FFFFFF', 0.25)); g.addColorStop(1, mix(TH.margin, '#000000', 0.1));
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(xe, 0); ctx.quadraticCurveTo(xe - w * 1.2, H / 2, xe, H); ctx.lineTo(xe - w, H); ctx.quadraticCurveTo(xe - w * 1.25, H / 2, xe - w, 0); ctx.closePath(); ctx.fill(); ctx.restore(); }

// ── captions: a cartouche at the foot of the painting, the spoken word in red ──
let CH = [];
export function buildCaptions(script) {
  CH = []; script.lines.forEach((ln, i) => { const toks = (ln.caps || ln.text).split(/\s+/).filter(Boolean), ws = T.words.filter((w) => w.line === i); let cur = [];
    toks.forEach((tk, k) => { const wd = ws[Math.min(k, ws.length - 1)]; cur.push({ text: tk.replace(/\*/g, ''), key: tk.includes('*'), s: wd.s, e: wd.e });
      if (cur.map((x) => x.text).join(' ').length >= 18 || /[.,?!]$/.test(tk) || k === toks.length - 1) { CH.push(cur); cur = []; } }); });
  CH.forEach((c, i) => { c.s = c[0].s - 0.05; c.e = i < CH.length - 1 ? Math.min(CH[i + 1][0].s - 0.05, c[c.length - 1].e + 1.2) : T.dur; });
}
export function caption(t) {
  const c = CH.find((x) => t >= x.s && t < x.e); if (!c) return; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  setFont(60); ctx.letterSpacing = '1px'; ctx.textBaseline = 'middle'; const sp = ctx.measureText(' ').width, ws = c.map((w) => ctx.measureText(w.text).width), tw = ws.reduce((a, b) => a + b, 0) + sp * (c.length - 1);
  const k = eo(prog(t, c.s, 0.18)), bw = Math.max(520, tw + 110), x0 = 540 - bw / 2, y0 = 1648, h = 124;
  const pa = P2((r) => { r.moveTo(x0, y0); r.lineTo(x0 + bw, y0); r.quadraticCurveTo(x0 + bw + 34, y0 + h / 2, x0 + bw, y0 + h); r.lineTo(x0, y0 + h); r.quadraticCurveTo(x0 - 34, y0 + h / 2, x0, y0); r.closePath(); });
  ctx.globalAlpha = 0.96; ctx.fillStyle = TH.capBg; ctx.fill(pa); ctx.globalAlpha = 1; ctx.strokeStyle = TH.gold; ctx.lineWidth = 5; ctx.stroke(pa); ctx.strokeStyle = TH.red; ctx.lineWidth = 1.6; ctx.strokeRect(x0 + 8, y0 + 8, bw - 16, h - 16);
  let x = 540 - tw / 2; ctx.globalAlpha = k;
  c.forEach((w, i) => { const on = t >= w.s && t < w.e + 0.15; ctx.fillStyle = on || w.key ? TH.hi : TH.capInk; ctx.fillText(w.text, x, y0 + h / 2 + 3 + (1 - k) * 10); x += ws[i] + sp; });
  ctx.restore();
}
export const captionList = () => CH.map((c) => ({ s: +c.s.toFixed(3), e: +c.e.toFixed(3), text: c.map((w) => w.text).join(' ') }));
/** a pointed (Mughal) arch path: base centre cx, y0, width w, height h */
export const archPath = (cx, y0, w, h) => TAJ.ptArch(cx, y0, w, h);
