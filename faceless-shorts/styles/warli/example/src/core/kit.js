// Warli kit: themes, the mud wall, lines that paint themselves, Warli people (circle head, two triangles, stick limbs),
// animals, scenery, a mud-wash wipe between scenes, painted lettering and captions. shots.js tells the story with it.
import { T } from './timing.js';

export const cv = document.getElementById('cv'), ctx = cv.getContext('2d');
export const W = 1080, H = 1920, PI = Math.PI, TAU = PI * 2;
// festive = white rice paste on red-brown mud with ochre / red / green / blue fills on suns, saris, leaves, water and medals
// (default) · geru = white only on red-brown mud · indigo = white on indigo cloth · night = white on charcoal
export const THEMES = {
  geru:    { bg: '#8E3B22', mot: ['#5e2312', '#b2573a'], wh: '#F6EBDC', hi: '#F2B544', cap: 'rgba(40,12,4,0.62)', acc: null },
  indigo:  { bg: '#1F2D5C', mot: ['#111a3a', '#34478a'], wh: '#EEF2FA', hi: '#F2C14E', cap: 'rgba(8,12,32,0.62)', acc: null },
  night:   { bg: '#16130F', mot: ['#080706', '#2c261f'], wh: '#F3EEE2', hi: '#E9B949', cap: 'rgba(0,0,0,0.6)', acc: null },
  festive: { bg: '#8E3B22', mot: ['#5e2312', '#b2573a'], wh: '#F6EBDC', hi: '#F2B544', cap: 'rgba(40,12,4,0.62)',
             acc: { sun: '#F2B544', red: '#D8452E', green: '#7DB24E', blue: '#4A86CF', ochre: '#F2B544', pink: '#E97A9A' } },
};
export const TH = { ...THEMES.festive, name: 'festive' };
export function setTheme(n) { const th = THEMES[n]; if (!th) throw new Error(`theme "${n}": ${Object.keys(THEMES).join(' | ')}`); for (const k of Object.keys(TH)) delete TH[k]; Object.assign(TH, th, { name: n }); WALL = null; }
/** a fill colour by role: white unless the festive theme gives it a colour */
export const C = (role) => (TH.acc && TH.acc[role]) || TH.wh;

// ── math ──
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k;
export const prog = (t, t0, d) => clamp((t - t0) / d), win = (t, a, b) => t >= a && t < b;
export const eo = (k) => 1 - Math.pow(1 - clamp(k), 3), eio = (k) => { k = clamp(k); return k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; };
export const eob = (k) => { k = clamp(k); const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2); };
export const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export function keyed(t, keys) { let i = 0; while (i < keys.length - 1 && keys[i + 1][0] <= t) i++; if (i === keys.length - 1 || t < keys[0][0]) return keys[i][1];
  const [t0, a] = keys[i], [t1, b] = keys[i + 1], k = eio((t - t0) / (t1 - t0)); return a.map((v, j) => lerp(v, b[j], k)); }

// ── the wall (cached per theme) ──
let WALL = null;
function wallCanvas() { if (WALL) return WALL; const c = document.createElement('canvas'); c.width = W + 400; c.height = H + 400; const g = c.getContext('2d');
  g.fillStyle = TH.bg; g.fillRect(0, 0, c.width, c.height);
  for (let i = 0; i < 1400; i++) { g.globalAlpha = 0.04 + rnd(i) * 0.06; g.fillStyle = rnd(i + 3) > 0.5 ? TH.mot[0] : TH.mot[1]; g.beginPath(); g.arc(rnd(i + 1) * c.width, rnd(i + 2) * c.height, 6 + rnd(i + 5) * 46, 0, TAU); g.fill(); }
  g.globalAlpha = 0.08; for (let i = 0; i < 40; i++) { g.strokeStyle = TH.mot[0]; g.lineWidth = 2; g.beginPath(); let x = rnd(i + 9) * c.width, y = rnd(i + 11) * c.height; g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (rnd(i * 7 + k) - 0.5) * 120; y += rnd(i * 5 + k) * 60; g.lineTo(x, y); } g.stroke(); }
  g.globalAlpha = 1; WALL = c; return c; }
/** the mud wall behind everything (world space, a little bigger than the frame so the camera can move) */
export function wall() { ctx.drawImage(wallCanvas(), -200, -200); }
/** the painted border round the frame (screen space) */
export function border(p = 1) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); const k = eo(p);
  line([[30, 30], [W - 30, 30], [W - 30, H - 30], [30, H - 30], [30, 30]], 5, k); line([[62, 62], [W - 62, 62], [W - 62, H - 62], [62, H - 62], [62, 62]], 4, k - 0.1);
  for (let x = 44; x < W - 56; x += 28) if ((x - 44) / (W - 100) < k) { tri([x, 58], [x + 14, 36], [x + 28, 58]); tri([x, H - 58], [x + 14, H - 36], [x + 28, H - 58]); }
  for (let y = 84; y < H - 84; y += 28) if ((y - 84) / (H - 168) < k) { dot(46, y, 4); dot(W - 46, y, 4); } ctx.restore(); }

// ── the brush: a line that paints itself along its length (p 0..1) ──
export function line(pts, w = 5, p = 1, col = null) {
  if (p <= 0 || pts.length < 2) return; const seg = []; let tot = 0;
  for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); tot += d; }
  let left = tot * clamp(p); ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length && left > 0; i++) { const k = Math.min(1, left / (seg[i - 1] || 1)); ctx.lineTo(lerp(pts[i - 1][0], pts[i][0], k), lerp(pts[i - 1][1], pts[i][1], k)); left -= seg[i - 1]; }
  ctx.lineWidth = w; ctx.strokeStyle = col || TH.wh; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke();
}
export const dot = (x, y, r = 4, col = null) => { if (r <= 0) return; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = col || TH.wh; ctx.fill(); };
export const tri = (a, b, c, col = null) => { ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...b); ctx.lineTo(...c); ctx.closePath(); ctx.fillStyle = col || TH.wh; ctx.fill(); };
export const arcPts = (cx, cy, rx, ry, a0, a1, n = 40) => Array.from({ length: n + 1 }, (_, i) => { const a = lerp(a0, a1, i / n); return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; });
/** a ring that paints round, optionally filled (festive colour) */
export function ring(x, y, r, w, p, fill = null) { if (fill && p > 0.6) { ctx.globalAlpha *= clamp((p - 0.6) / 0.4); dot(x, y, r - w / 2, fill); ctx.globalAlpha = 1; } line(arcPts(x, y, r, r, -PI / 2, -PI / 2 + TAU, 60), w, p); }
/** dots along a line, appearing in order with p */
export function dotRow(a, b, gap, r, p = 1) { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.floor(L / gap); for (let i = 0; i <= n; i++) if (i / Math.max(1, n) <= p) dot(lerp(a[0], b[0], i / Math.max(1, n)), lerp(a[1], b[1], i / Math.max(1, n)), r); }
/** painted text, revealed left to right */
export function paintText(s, x, y, size, p, col = null, align = 'center', spacing = 4) { if (p <= 0) return; ctx.save(); ctx.font = `${size}px Yatra`; ctx.letterSpacing = `${spacing}px`; ctx.textAlign = align; ctx.textBaseline = 'middle';
  const w = ctx.measureText(s).width, x0 = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x; ctx.beginPath(); ctx.rect(x0 - 20, y - size, (w + 40) * eo(p), size * 2); ctx.clip();
  ctx.fillStyle = col || TH.wh; ctx.fillText(s, x, y); ctx.restore(); }

// ── people: circle head, two triangles meeting at the waist, stick limbs ──
// x, y = feet; s 1 ≈ 200 px tall. ph = walk phase, walk 0..1, up = arms thrown up, bun / pot / sari (woman),
// sit = seated (legs forward), reachR = [x, y] the right hand goes to, holdR = a stick from the right hand (angle), p = paint-in
export function person(x, y, s, o = {}) {
  const { ph = 0, walk = 0, up = 0, p = 1, dir = 1, bun = false, pot = false, sari = null, sit = 0, reachR = null, reachL = null, armsOut = 0, holdR = null, bow = 0 } = o;
  if (p <= 0) return {}; const a0 = ctx.globalAlpha; ctx.globalAlpha = a0 * clamp(p * 2.5);
  const yy = y + sit * 50 * s, hy = yy - 150 * s + bow * 30 * s, nk = yy - 128 * s + bow * 20 * s, waist = yy - 85 * s, hip = yy - 50 * s, w = 5 * s, hx = x + bow * dir * 22 * s;
  dot(hx, hy, 16 * s); if (bun) dot(hx - dir * 17 * s, hy - 2 * s, 7 * s);
  if (pot) { ring(hx, hy - 34 * s, 15 * s, 4 * s, 1, C('ochre') === TH.wh ? null : C('ochre')); line([[hx - 12 * s, hy - 48 * s], [hx + 12 * s, hy - 48 * s]], 4 * s); }
  tri([x - 30 * s, nk], [x + 30 * s, nk], [x, waist], sari ? C(sari) : null); tri([x, waist], [x - (sari ? 32 : 24) * s, hip + (sari ? 12 : 0) * s], [x + (sari ? 32 : 24) * s, hip + (sari ? 12 : 0) * s], sari ? C(sari) : null);
  for (const j of [0, 1]) { const side = j ? 1 : -1, hxl = x + side * 10 * s;   // legs
    if (sit > 0.5) { const knee = [hxl + dir * 34 * s, hip - 6 * s]; line([[hxl, hip], knee, [knee[0] + dir * 10 * s, yy]], w); continue; }
    const a = Math.sin(ph + j * PI) * 0.55 * walk, knee = [hxl + Math.sin(a) * 28 * s, hip + Math.cos(a) * 26 * s], a2 = a - 0.5 * walk * Math.max(0, Math.cos(ph + j * PI));
    line([[hxl, hip], knee, [knee[0] + Math.sin(a2) * 28 * s, knee[1] + Math.cos(a2) * 26 * s]], w); }
  const hands = [];
  for (const j of [0, 1]) { const side = j ? 1 : -1, sh = [x + side * 28 * s, nk + 4 * s], tgt = j ? reachR : reachL; let el, hd;
    if (tgt) { hd = tgt; const mx = (sh[0] + hd[0]) / 2, my = (sh[1] + hd[1]) / 2, d = Math.hypot(hd[0] - sh[0], hd[1] - sh[1]), bend = Math.max(0, 52 * s - d / 2) * 0.9; el = [mx, my + bend]; }
    else { const b = -Math.sin(ph + j * PI) * 0.6 * walk; el = [lerp(lerp(sh[0] + side * 12 * s + Math.sin(b) * 24 * s, sh[0] + side * 30 * s, up), sh[0] + side * 46 * s, armsOut), lerp(lerp(sh[1] + 28 * s, sh[1] - 12 * s, up), sh[1] + 4 * s, armsOut)];
      hd = [lerp(lerp(el[0] + Math.sin(b) * 26 * s + side * 4 * s, sh[0] + side * 46 * s, up), sh[0] + side * 92 * s, armsOut), lerp(lerp(el[1] + 24 * s, sh[1] - 52 * s, up), sh[1] + 2 * s, armsOut)]; }
    line([sh, el, hd], w); hands.push(hd); }
  if (holdR != null) { const h = hands[1]; line([[h[0] - Math.cos(holdR) * 20 * s, h[1] - Math.sin(holdR) * 20 * s], [h[0] + Math.cos(holdR) * 70 * s, h[1] + Math.sin(holdR) * 70 * s]], 4 * s); }
  ctx.globalAlpha = a0; return { handL: hands[0], handR: hands[1], head: [hx, hy] };
}

// ── animals ──
export function ox(x, y, s, ph = 0, walk = 0, p = 1, dir = 1) { if (p <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(dir * s, s);
  tri([-90, -110], [70, -110], [-10, -60]); tri([-90, -110], [-60, -70], [-110, -70]);
  for (const [lx, o] of [[-70, 0], [-45, PI], [30, PI], [55, 0]]) { const sw = Math.sin(ph + o) * 14 * walk; line([[lx, -100], [lx + sw * 0.4, -50], [lx + sw, 0]], 6, p * 1.5); }
  tri([60, -115], [110, -140], [104, -98]); line([[96, -132], [90, -170], [110, -180]], 5, p * 1.5); line([[100, -134], [124, -158], [136, -150]], 5, p * 1.5); line([[-90, -100], [-120, -60], [-112, -30]], 4, p * 1.5); ctx.restore(); }
export function tiger(x, y, s, t, p = 1, dir = 1) { if (p <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(dir * s, s); const ph = t * 6;
  const body = [[-120, -120], [100, -120], [110, -60], [-120, -60]]; ctx.beginPath(); body.forEach((q, i) => (i ? ctx.lineTo(...q) : ctx.moveTo(...q))); ctx.closePath(); ctx.fillStyle = C('ochre'); ctx.globalAlpha *= clamp(p * 2); ctx.fill();
  ctx.save(); ctx.clip(); for (let k = -120; k < 120; k += 22) { ctx.fillStyle = TH.bg; ctx.beginPath(); ctx.moveTo(k, -120); ctx.lineTo(k + 10, -120); ctx.lineTo(k + 2, -80); ctx.closePath(); ctx.fill(); } ctx.restore();
  for (const [lx, o] of [[-100, 0], [-70, PI], [70, PI], [95, 0]]) { const sw = Math.sin(ph + o) * 10; line([[lx, -64], [lx + sw, 0]], 7); }
  dot(130, -132, 30, C('ochre')); dot(122, -140, 5, TH.bg); tri([110, -160], [118, -178], [128, -158]); tri([136, -158], [146, -176], [152, -152]);
  for (const k of [-1, 1]) line([[150, -124], [178, -124 + k * 10]], 2.5); line([[-120, -110], [-170, -150], [-150 + Math.sin(t * 3) * 10, -196], [-130, -186]], 6); ctx.restore(); }
export function fish(x, y, s, t, p = 1, col = null) { if (p <= 0) return; ctx.save(); ctx.translate(x, y + Math.sin(t * 3 + x) * 6); ctx.scale(s, s); ctx.rotate(Math.sin(t * 4 + x) * 0.1);
  line(arcPts(0, 0, 40, 18, 0, TAU, 30), 4, p, col); tri([-38, 0], [-62, -18], [-62, 18], col); dot(24, -4, 4, col); for (let k = -20; k < 20; k += 10) line([[k, -10], [k + 6, 0], [k, 10]], 2.5, p, col); ctx.restore(); }
export function bird(x, y, s, t, p = 1) { if (p <= 0) return; const f = Math.sin(t * 9 + x) * 10 * s; line([[x - 26 * s, y - f], [x, y], [x + 26 * s, y - f]], 4 * s, p); dot(x, y, 4 * s); }

// ── scenery ──
export function hut(x, y, s, p) { line([[x - 70 * s, y - 80 * s], [x, y - 150 * s], [x + 70 * s, y - 80 * s]], 6 * s, p * 2);
  line([[x - 56 * s, y - 80 * s], [x - 56 * s, y], [x + 56 * s, y], [x + 56 * s, y - 80 * s]], 6 * s, p * 2 - 0.5);
  line([[x - 14 * s, y], [x - 14 * s, y - 46 * s], [x + 14 * s, y - 46 * s], [x + 14 * s, y]], 4 * s, p * 2 - 1);
  for (let i = -2; i <= 2; i++) line([[x + i * 22 * s, y - 86 * s - (2 - Math.abs(i)) * 22 * s], [x + i * 28 * s, y - 80 * s]], 3 * s, p * 2 - 1); }
export function tree(x, y, s, p, t = 0) { line([[x, y], [x, y - 230 * s]], 7 * s, p * 1.6);
  for (let i = 0; i < 6; i++) { const yy = y - 95 * s - i * 26 * s, sd = i % 2 ? 1 : -1, q = p * 1.6 - 0.3 - i * 0.08, sw = Math.sin(t * 1.5 + i + x) * 3 * s;
    line([[x, yy], [x + sd * 72 * s, yy - 40 * s + sw]], 4 * s, q * 2); for (let k = 0; k < 5; k++) if (q > 0.5 + k * 0.08) dot(x + sd * (20 + k * 12) * s, yy - (12 + k * 7) * s - 10 * s + sw, 4.5 * s, C('green')); } }
export function palm(x, y, s, p, t = 0) { line(arcPts(x + 40 * s, y, 40 * s, 260 * s, PI, PI * 1.5, 12).map(([a, b]) => [a, b]), 7 * s, p * 1.5);
  const top = [x + 40 * s - 0, y - 260 * s]; for (let i = 0; i < 7; i++) { const a = -PI + i / 6 * PI + Math.sin(t + i) * 0.05; line([top, [top[0] + Math.cos(a) * 90 * s, top[1] + Math.sin(a) * 50 * s + 30 * s]], 4 * s, p * 2 - 1); } }
export function sun(x, y, r, p, t = 0) { ring(x, y, r, 6, p, C('sun') === TH.wh ? null : C('sun')); dot(x, y, r * 0.55 * eo(p)); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU + t * 0.15; line([[x + Math.cos(a) * (r + 18), y + Math.sin(a) * (r + 18)], [x + Math.cos(a) * (r + 46), y + Math.sin(a) * (r + 46)]], 5, p * 3 - 1 - i / 16); } }
export function moon(x, y, r, p) { if (p <= 0) return; ctx.save(); ctx.globalAlpha *= clamp(p * 2); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.arc(x + r * 0.45, y - r * 0.2, r * 0.85, 0, TAU, true); ctx.fillStyle = TH.wh; ctx.fill('evenodd'); ctx.restore(); }
export function hills(y, p, n = 3) { [[220, 260, 300], [560, 300, 380], [900, 240, 260]].slice(0, n).forEach(([x0, w, h], j) => { const q = p * 1.4 - j * 0.15; line([[x0 - w, y], [x0, y - h], [x0 + w, y]], 6, q);
  for (let r = 1; r < 6; r++) for (let k = -r; k <= r; k += 2) if (q > 0.4 + r * 0.1) dot(x0 + k * (w / 7), y - h + r * (h / 6.5), 3.5); }); }
export function river(y, p, t, w = 900, x0 = 90) { for (let r = 0; r < 3; r++) line(Array.from({ length: 31 }, (_, i) => [x0 + i * w / 30, y + r * 34 + Math.sin(i * 0.9 + t * 2 + r) * 9]), 4, p * 1.5 - r * 0.2, C('blue') === TH.wh ? null : C('blue')); }
/** the Tarpa dance: a spiral of dancers holding hands round a horn player */
export function tarpa(cx, cy, R, t, p, s = 0.36) { if (p <= 0) return; const n = 16;
  const pts = []; for (let i = 0; i < n; i++) { const a = i / n * TAU + t * 0.6, rr = R * (0.55 + 0.45 * i / n); pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * 0.34]); }
  pts.forEach(([x, y], i) => { if (i / n > p * 1.3) return; person(x, y, s, { ph: t * 6 + i, walk: 0.5, armsOut: 1, p: 1 }); });
  person(cx, cy - 6, s * 1.25, { reachR: [cx + 42 * s, cy - 150 * s], reachL: [cx + 20 * s, cy - 132 * s], p: clamp(p * 2) }); line([[cx + 20 * s, cy - 136 * s], [cx + 120 * s, cy - 210 * s]], 7 * s, p * 2);
  ring(cx + 128 * s, cy - 216 * s, 14 * s, 5 * s, p * 2); }
/** the wedding chowk: a square with a border of zigzags and the goddess Palaghata in the middle */
export function chowk(x, y, sz, p, t) { const h = sz / 2; line([[x - h, y - h], [x + h, y - h], [x + h, y + h], [x - h, y + h], [x - h, y - h]], 6, p * 1.4);
  const k = p * 1.4 - 0.4; for (let i = 0; i < 10; i++) if (i / 10 < k) { const xx = x - h + 10 + i * (sz - 20) / 10; line([[xx, y - h + 10], [xx + sz / 40, y - h + 30], [xx + sz / 20, y - h + 10]], 3); line([[xx, y + h - 10], [xx + sz / 40, y + h - 30], [xx + sz / 20, y + h - 10]], 3); }
  person(x, y + sz * 0.32, sz / 320, { up: 1, p: p * 2 - 1, sari: 'red', bun: true }); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + t * 0.2; if (p > 0.6) dot(x + Math.cos(a) * sz * 0.36, y + Math.sin(a) * sz * 0.36, 5); } }
export function boat(x, y, s, t, p) { const bob = Math.sin(t * 2) * 6; line(arcPts(x, y - 30 * s + bob, 130 * s, 40 * s, 0.1, PI - 0.1, 20), 6 * s, p * 1.5); line([[x - 128 * s, y - 24 * s + bob], [x + 128 * s, y - 24 * s + bob]], 5 * s, p * 1.5); }
export function net(x, y, w, h, p) { line(arcPts(x, y, w / 2, h, PI, TAU, 20), 4, p); for (let i = 1; i < 6; i++) { const k = i / 6; line([[x - w / 2 + k * w, y - Math.sin(k * PI) * h], [x - w / 2 + k * w, y + 30]], 2.5, p * 2 - 1); } line([[x - w / 2, y], [x + w / 2, y]], 3, p * 2 - 1); }
export function museum(x, y, s, p) { line([[x - 220 * s, y - 300 * s], [x, y - 420 * s], [x + 220 * s, y - 300 * s], [x - 220 * s, y - 300 * s]], 6 * s, p * 1.5);
  for (let i = 0; i < 6; i++) line([[x - 180 * s + i * 72 * s, y - 290 * s], [x - 180 * s + i * 72 * s, y - 40 * s]], 8 * s, p * 1.8 - 0.4 - i * 0.05);
  for (let k = 0; k < 3; k++) line([[x - (230 + k * 20) * s, y - 40 * s + k * 20 * s], [x + (230 + k * 20) * s, y - 40 * s + k * 20 * s]], 5 * s, p * 1.6 - 0.5); ring(x, y - 345 * s, 26 * s, 5 * s, p * 2 - 1); }
export function eiffel(x, y, s, p) { const L = [[x - 120 * s, y], [x - 40 * s, y - 300 * s], [x - 14 * s, y - 560 * s], [x, y - 700 * s]], R = L.map(([a, b]) => [2 * x - a, b]);
  line(L, 6 * s, p * 1.4); line(R, 6 * s, p * 1.4); line(arcPts(x, y, 70 * s, 90 * s, PI, TAU, 16), 5 * s, p * 1.6 - 0.4);
  for (const yy of [300, 560]) { const ww = yy === 300 ? 56 : 22; line([[x - ww * s - 16 * s, y - yy * s], [x + ww * s + 16 * s, y - yy * s]], 6 * s, p * 1.6 - 0.5); }
  for (let i = 0; i < 9; i++) { const y0 = y - i * 60 * s, y1 = y0 - 60 * s, w0 = lerp(110, 10, i / 9) * s, w1 = lerp(110, 10, (i + 1) / 9) * s; if (p * 1.6 - 0.6 > i / 9) { line([[x - w0, y0], [x + w1, y1]], 2.5 * s); line([[x + w0, y0], [x - w1, y1]], 2.5 * s); } }
  line([[x, y - 700 * s], [x, y - 760 * s]], 4 * s, p * 2 - 1); }
export function medal(x, y, r, p, t, lotus = false) { if (p <= 0) return; line([[x - r * 0.6, y - r * 2.6], [x, y - r * 0.9], [x + r * 0.6, y - r * 2.6]], 7, p * 1.4, C('red') === TH.wh ? null : C('red'));
  ring(x, y, r, 7, p, C('ochre') === TH.wh ? null : C('ochre')); ring(x, y, r * 0.72, 4, p * 1.4 - 0.3);
  if (lotus) { for (let i = -3; i <= 3; i++) { const a = -PI / 2 + i * 0.36, L = r * (0.62 - Math.abs(i) * 0.05); if (p > 0.5 + Math.abs(i) * 0.05) { ctx.beginPath(); ctx.moveTo(x, y + r * 0.35); ctx.quadraticCurveTo(x + Math.cos(a - 0.25) * L, y + r * 0.35 + Math.sin(a - 0.25) * L, x + Math.cos(a) * L, y + r * 0.35 + Math.sin(a) * L); ctx.quadraticCurveTo(x + Math.cos(a + 0.25) * L, y + r * 0.35 + Math.sin(a + 0.25) * L, x, y + r * 0.35); ctx.fillStyle = C('pink'); ctx.fill(); } } }
  else { for (let i = 0; i < 5; i++) { const a = -PI / 2 + i / 5 * TAU; if (p > 0.6 + i * 0.06) tri([x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.55], [x + Math.cos(a + 2.6) * r * 0.2, y + Math.sin(a + 2.6) * r * 0.2], [x + Math.cos(a - 2.6) * r * 0.2, y + Math.sin(a - 2.6) * r * 0.2], C('ochre')); } }
  if (p > 0.9) for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + t, k = (t * 0.8 + i / 8) % 1; dot(x + Math.cos(a) * (r + 30 + k * 60), y + Math.sin(a) * (r + 30 + k * 60), 4 * (1 - k)); } }
export function paperSheet(x, y, w, h, rot, p, fill = 1) { if (p <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.globalAlpha *= clamp(p * 3); ctx.fillStyle = TH.wh; ctx.globalAlpha *= 0.16 * fill; ctx.fillRect(-w / 2, -h / 2, w, h); ctx.restore();
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); line([[-w / 2, -h / 2], [w / 2 - 24, -h / 2], [w / 2, -h / 2 + 24], [w / 2, h / 2], [-w / 2, h / 2], [-w / 2, -h / 2]], 5, p); line([[w / 2 - 24, -h / 2], [w / 2 - 24, -h / 2 + 24], [w / 2, -h / 2 + 24]], 3, p * 2 - 1); ctx.restore(); }

// ── the wipe: a band of fresh mud washes the old painting off (k 0..1 across the screen, screen space) ──
export function wipePath(k) { const x = lerp(-200, W + 200, k), p = new Path2D(); p.moveTo(-300, -10); p.lineTo(x, -10);
  for (let y = 0; y <= H + 20; y += 40) p.lineTo(x + Math.sin(y * 0.02) * 40 + (rnd(y) - 0.5) * 30, y); p.lineTo(-300, H + 20); p.closePath(); return p; }

// ── captions: a dark band with dotted rims, the spoken word lit ──
let CH = [];
export function buildCaptions(script) {
  CH = []; script.lines.forEach((ln, i) => { const toks = (ln.caps || ln.text).split(/\s+/).filter(Boolean), ws = T.words.filter((w) => w.line === i); let cur = [];
    toks.forEach((tk, k) => { const wd = ws[Math.min(k, ws.length - 1)]; cur.push({ text: tk.replace(/\*/g, ''), key: tk.includes('*'), s: wd.s, e: wd.e });
      if (cur.map((x) => x.text).join(' ').length >= 18 || /[.,?!]$/.test(tk) || k === toks.length - 1) { CH.push(cur); cur = []; } }); });
  CH.forEach((c, i) => { c.s = c[0].s - 0.05; c.e = i < CH.length - 1 ? Math.min(CH[i + 1][0].s - 0.05, c[c.length - 1].e + 1.2) : T.dur; });
}
export function caption(t) {
  const c = CH.find((x) => t >= x.s && t < x.e); if (!c) return; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = TH.cap; ctx.fillRect(96, 1640, 888, 136); for (let x = 108; x < 976; x += 22) { dot(x, 1652, 3); dot(x, 1764, 3); }
  ctx.font = '62px Yatra'; ctx.textBaseline = 'middle'; const sp = ctx.measureText(' ').width, ws = c.map((w) => ctx.measureText(w.text).width), tw = ws.reduce((a, b) => a + b, 0) + sp * (c.length - 1);
  const k = eo(prog(t, c.s, 0.18)); let x = 540 - tw / 2; ctx.globalAlpha = k;
  c.forEach((w, i) => { const on = t >= w.s && t < w.e + 0.15; ctx.fillStyle = on || w.key ? TH.hi : TH.wh; ctx.fillText(w.text, x, 1712 + (1 - k) * 12); x += ws[i] + sp; });
  ctx.restore();
}
export const captionList = () => CH.map((c) => ({ s: +c.s.toFixed(3), e: +c.e.toFixed(3), text: c.map((w) => w.text).join(' ') }));
