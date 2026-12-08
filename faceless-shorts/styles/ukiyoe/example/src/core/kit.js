// Ukiyo-e kit: every scene is a woodblock print being pulled. Each shape is printed block by block: the black key
// block first, then each colour block presses in and slips into register. Bokashi skies, paper grain, samurai in
// profile, castles, bridges, snow, rain, blossom, Fuji, a great wave that carries one print away for the next,
// cartouches, seals and the caption slip. shots.js tells the story with it.
import { T } from './timing.js';

export const cv = document.getElementById('cv'), ctx = cv.getContext('2d');
export const W = 1080, H = 1920, PI = Math.PI, TAU = PI * 2;
export const PANEL = [44, 44, 1036, 1876];   // the print inside the paper margin (screen space)
const FONT = 'Caladea';

// edo = cream paper, Prussian-blue bokashi skies, black key lines, red and ochre (default) · night = indigo night,
// lanterns, a pale moon · sumi = ink and grey wash with one red · sakura = pale pink and spring green, falling petals
const BASE = { ink: '#1A1612', skin: '#F6E9D6', red: '#C0392B', ochre: '#D9A441', gold: '#D9A441', green: '#5E7F4A', wood: '#8A5A34', stone: '#A9A49A', plaster: '#F2EAD8',
  tile: '#3A4150', snow: '#FFFFFF', capBg: '#F3E6C4', capInk: '#1A1612', hi: '#C0392B', lamp: '#E0703A', night: 0, petals: 0 };
export const THEMES = {
  edo:    { ...BASE, paper: '#EFE3C6', margin: '#E4D5B2', sky: ['#1F3E6E', '#9DB8CF', '#F2D9C4'], prussian: '#1F3E6E', water: '#2F5C8F', waterLine: '#E8EEF2',
            ground: '#D8C9A3', ground2: '#B7A57A', robes: ['#1F3E6E', '#7A2E2A', '#4E6B3A', '#8A6A3A', '#3E3A52', '#B5552E'], hakama: ['#3E3A52', '#5A4A3A', '#2F4A5C'] },
  night:  { ...BASE, paper: '#2A2E44', margin: '#1C1F30', sky: ['#0B1028', '#1E2A55', '#3D4E7E'], prussian: '#121C40', water: '#1A2A55', waterLine: '#9FB2D6',
            ground: '#3A4060', ground2: '#2C3150', plaster: '#C9CEDC', stone: '#7D8296', skin: '#E6DDCF', capBg: '#E9E2CF', night: 1,
            robes: ['#2B3C70', '#6A2A2A', '#3E5A44', '#6A5A3A', '#2A2A3E', '#8A4A2A'], hakama: ['#22243A', '#3A3030', '#22344A'] },
  sumi:   { ...BASE, paper: '#EDE7DA', margin: '#E2DACA', sky: ['#4A4A4A', '#A8A39A', '#E6E0D4'], prussian: '#3A3A3A', water: '#6A6A6A', waterLine: '#EDE7DA',
            ground: '#D2CBBC', ground2: '#AFA899', ochre: '#9A948A', gold: '#9A948A', green: '#6A6A62', wood: '#5A5550', lamp: '#C0392B', tile: '#3A3A3A',
            robes: ['#3A3A3A', '#5A5A5A', '#7A7670', '#2A2A2A', '#4A4642', '#C0392B'], hakama: ['#2A2A2A', '#4A4A4A', '#3A3A3A'] },
  sakura: { ...BASE, paper: '#FBF1EC', margin: '#F4E1DC', sky: ['#E89AAE', '#F6D5DC', '#FBF3EA'], prussian: '#5A7FB0', water: '#8FB3D9', waterLine: '#FFFFFF',
            ground: '#C9DDB0', ground2: '#A6C48A', green: '#7FA65A', capBg: '#FCEBEF', hi: '#C2185B', petals: 1,
            robes: ['#E07A93', '#7FA65A', '#5A7FB0', '#F2C14E', '#9A6AB0', '#C0392B'], hakama: ['#5A5A7A', '#7A5A6A', '#4A6A7A'] },
};
export const TH = { ...THEMES.edo, name: 'edo' };
export function setTheme(n) { const th = THEMES[n]; if (!th) throw new Error(`theme "${n}": ${Object.keys(THEMES).join(' | ')}`); for (const k of Object.keys(TH)) delete TH[k]; Object.assign(TH, th, { name: n }); GRAIN = null; }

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

// ── the press: key block, then colour blocks that slip into register ──
/** print a shape: the black key line presses first (p 0-0.2), then the colour block lands and slides into register
 *  (0.25-0.6). lw = key line width; reg = registration slip in px */
export function block(path, fill, p, o = {}) {
  if (p <= 0) return; const { ink = TH.ink, lw = 3.2, reg = 16, alpha = 1 } = o, a0 = ctx.globalAlpha, fk = clamp((p - 0.25) / 0.35);
  if (fill && fk > 0) { const d = (1 - eo(fk)) * reg; ctx.save(); ctx.translate(d, d * 0.6); ctx.globalAlpha = a0 * alpha * fk; ctx.fillStyle = fill; ctx.fill(path); ctx.restore(); }
  if (lw > 0 && ink) { ctx.globalAlpha = a0 * alpha * clamp(p / 0.2); ctx.lineWidth = lw; ctx.strokeStyle = ink; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke(path); }
  ctx.globalAlpha = a0;
}
export function stroke(pts, w, p, col = TH.ink) { if (p <= 0 || pts.length < 2) return; const pa = P2((q) => { q.moveTo(...pts[0]); pts.slice(1).forEach((v) => q.lineTo(...v)); });
  let L = 0; for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  ctx.lineWidth = w; ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; if (p < 1) ctx.setLineDash([L * eo(p), L * 2]); ctx.stroke(pa); ctx.setLineDash([]); }
export const dot = (x, y, r, col) => { if (r <= 0) return; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = col; ctx.fill(); };
export const fadeIn = (p, f) => { if (p <= 0) return; const a = ctx.globalAlpha; ctx.globalAlpha = a * clamp(p); f(); ctx.globalAlpha = a; };
export const bg = (col) => { ctx.fillStyle = col; ctx.fillRect(-400, -400, W + 800, H + 800); };

// ── paper: the margin round the print, the key-line frame and the grain over everything (screen space, cached) ──
let GRAIN = null;
function grainCanvas() { if (GRAIN) return GRAIN; const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  for (let i = 0; i < 70; i++) { g.globalAlpha = 0.035 + rnd(i) * 0.03; g.strokeStyle = TH.night ? '#000000' : '#6B5532'; g.lineWidth = 1 + rnd(i + 2) * 2; g.beginPath(); let y = rnd(i + 5) * H; g.moveTo(0, y);
    for (let x = 0; x <= W; x += 40) g.lineTo(x, y + Math.sin(x * 0.01 + i) * 6 + (rnd(i * 9 + x) - 0.5) * 2); g.stroke(); }
  for (let i = 0; i < 9000; i++) { g.globalAlpha = 0.05 + rnd(i) * 0.07; g.fillStyle = rnd(i + 3) > 0.5 ? '#FFFFFF' : '#5A4630'; g.fillRect(rnd(i + 1) * W, rnd(i + 2) * H, 1.5, 1.5); }
  GRAIN = c; return c; }
export function paperOver() { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(grainCanvas(), 0, 0);
  const [x0, y0, x1, y1] = PANEL; ctx.fillStyle = TH.margin; ctx.fillRect(0, 0, W, y0); ctx.fillRect(0, y1, W, H - y1); ctx.fillRect(0, 0, x0, H); ctx.fillRect(x1, 0, W - x1, H);
  ctx.strokeStyle = TH.ink; ctx.lineWidth = 5; ctx.strokeRect(x0, y0, x1 - x0, y1 - y0); ctx.restore(); }
export const panelPath = () => P2((p) => p.rect(PANEL[0], PANEL[1], PANEL[2] - PANEL[0], PANEL[3] - PANEL[1]));

// ── sky, ground, weather ──
/** bokashi sky: a strong band of blue at the top that fades to the horizon colour; night 0..1 darkens it */
export function sky(y0, y1, night = TH.night) { const g = ctx.createLinearGradient(0, y0, 0, y1), n = clamp(night);
  g.addColorStop(0, mix(TH.sky[0], '#0B1028', n)); g.addColorStop(0.18, mix(TH.sky[0], '#0B1028', n)); g.addColorStop(0.55, mix(TH.sky[1], '#1E2A55', n)); g.addColorStop(1, mix(TH.sky[2], '#3D4E7E', n));
  ctx.fillStyle = g; ctx.fillRect(-400, y0, W + 800, y1 - y0); }
/** a red-to-gold dawn band near the horizon */
export function dawn(y0, y1, k) { if (k <= 0) return; const g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, 'rgba(240,160,120,0)'); g.addColorStop(1, `rgba(240,140,100,${0.75 * k})`); ctx.fillStyle = g; ctx.fillRect(-400, y0, W + 800, y1 - y0); }
export function ground(y, col = TH.ground, y1 = 2400) { ctx.fillStyle = col; ctx.fillRect(-400, y, W + 800, y1 - y); }
/** falling snow (world space); a = amount 0..1 */
export function snow(t, a = 1, seed = 1, y0 = -200, y1 = 2100) { if (a <= 0) return; for (let i = 0; i < 160 * a; i++) { const sp = 60 + rnd(i + seed) * 80, x = (rnd(i * 3 + seed) * 1400 + Math.sin(t * 0.8 + i) * 30) % 1400 - 160, y = y0 + ((rnd(i * 7 + seed) * (y1 - y0) + t * sp) % (y1 - y0));
  dot(x, y, 3 + rnd(i + 5) * 4, TH.snow); } }
export function rain(t, a = 1) { if (a <= 0) return; ctx.save(); ctx.strokeStyle = TH.ink; ctx.globalAlpha *= 0.55 * a; ctx.lineWidth = 1.6; for (let i = 0; i < 140; i++) { const x = rnd(i) * 1500 - 200, y = ((rnd(i + 9) * 2400 + t * 1400) % 2400) - 300; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 30, y + 160); ctx.stroke(); } ctx.restore(); }
export function petals(t, a = 1, seed = 3) { if (a <= 0) return; for (let i = 0; i < 60 * a; i++) { const x = (rnd(i + seed) * 1400 + t * 40 + Math.sin(t + i) * 40) % 1400 - 160, y = ((rnd(i * 5 + seed) * 2300 + t * (70 + rnd(i) * 50)) % 2300) - 200;
  ctx.save(); ctx.translate(x, y); ctx.rotate(t * 2 + i); ctx.fillStyle = '#F2A7B8'; ctx.beginPath(); ctx.ellipse(0, 0, 7, 4, 0, 0, TAU); ctx.fill(); ctx.restore(); } }
/** stylised water: blue with white wave lines */
export function water(y0, y1, t, p = 1) { if (p <= 0) return; fadeIn(clamp(p * 2), () => { ctx.fillStyle = TH.water; ctx.fillRect(-400, y0, W + 800, y1 - y0); });
  ctx.strokeStyle = TH.waterLine; ctx.lineWidth = 2.4; const a = ctx.globalAlpha; ctx.globalAlpha = a * clamp(p * 2 - 0.6);
  for (let r = 0, y = y0 + 18; y < y1; r++, y += 26) { ctx.beginPath(); for (let x = -400; x <= W + 400; x += 12) ctx.lineTo(x, y + Math.sin(x * 0.03 + t * 1.6 + r) * 4); ctx.stroke(); } ctx.globalAlpha = a; }

// ── nature ──
export function fuji(x, y, s, p) { if (p <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); const lw = 3 / s;
  block(P2((r) => { r.moveTo(-420, 0); r.quadraticCurveTo(-200, -120, -70, -330); r.lineTo(70, -330); r.quadraticCurveTo(200, -120, 420, 0); r.closePath(); }), mix(TH.prussian, TH.sky[1], 0.35), p, { lw });
  block(P2((r) => { r.moveTo(-70, -330); r.lineTo(70, -330); r.lineTo(110, -260); for (let k = 0; k < 7; k++) r.lineTo(110 - (k + 0.5) * 31, -230 - (k % 2) * 40); r.lineTo(-110, -260); r.closePath(); }), TH.snow, p * 1.2 - 0.2, { lw });
  ctx.restore(); }
export function pine(x, y, s, p, dir = 1) { if (p <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(dir * s, s); const lw = 3 / s;
  block(P2((r) => { r.moveTo(-14, 0); r.bezierCurveTo(-30, -100, 40, -160, 10, -260); r.bezierCurveTo(30, -300, 90, -320, 130, -330); r.lineTo(128, -318); r.bezierCurveTo(80, -300, 50, -290, 30, -250); r.bezierCurveTo(60, -160, -6, -100, 14, 0); r.closePath(); }), TH.wood, p, { lw });
  for (const [cx, cy, w] of [[130, -340, 90], [20, -280, 80], [-40, -190, 70], [60, -170, 60]]) block(P2((r) => { r.moveTo(cx - w, cy); r.quadraticCurveTo(cx - w * 0.6, cy - 30, cx, cy - 34); r.quadraticCurveTo(cx + w * 0.6, cy - 30, cx + w, cy); r.quadraticCurveTo(cx, cy + 14, cx - w, cy); r.closePath(); }), TH.green, p * 1.3 - 0.3, { lw });
  ctx.restore(); }
export function sakuraTree(x, y, s, p, t = 0, bloom = 1) { if (p <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); const lw = 3 / s;
  block(P2((r) => { r.moveTo(-16, 0); r.bezierCurveTo(-10, -100, -60, -160, -120, -220); r.lineTo(-108, -230); r.bezierCurveTo(-40, -180, 0, -150, 4, -200); r.bezierCurveTo(10, -250, 60, -260, 120, -280); r.lineTo(122, -268); r.bezierCurveTo(50, -240, 30, -200, 16, 0); r.closePath(); }), TH.wood, p, { lw });
  if (p > 0.4) for (let i = 0; i < 70; i++) { const a = rnd(i + x) * TAU, rr = rnd(i * 3 + x) * 150; if (rnd(i + 7) > bloom) continue; const bx = Math.cos(a) * rr * 1.2, by = -240 + Math.sin(a) * rr * 0.5;
    dot(bx, by + Math.sin(t * 2 + i) * 1.5, 9, i % 3 ? '#F6C1CC' : '#FFFFFF'); } ctx.restore(); }

// ── buildings and things (local units under translate/scale) ──
/** a curved Japanese roof: eaves turn up at both ends. x, y = eave centre; w, h; tiles = vertical tile lines */
export function roof(x, y, w, h, p, col = TH.tile) { block(P2((r) => { r.moveTo(x - w / 2 - 30, y - 22); r.quadraticCurveTo(x - w / 2 + 20, y + 6, x - w / 2 + 70, y); r.lineTo(x + w / 2 - 70, y); r.quadraticCurveTo(x + w / 2 - 20, y + 6, x + w / 2 + 30, y - 22);
  r.quadraticCurveTo(x + w / 4, y - h * 0.5, x + w / 5, y - h); r.lineTo(x - w / 5, y - h); r.quadraticCurveTo(x - w / 4, y - h * 0.5, x - w / 2 - 30, y - 22); r.closePath(); }), col, p);
  if (p > 0.6) { ctx.strokeStyle = mix(col, '#FFFFFF', 0.25); ctx.lineWidth = 2; for (let k = -w / 2 + 70; k < w / 2 - 60; k += 22) { ctx.beginPath(); ctx.moveTo(x + k, y - 3); ctx.lineTo(x + k * 0.42, y - h + 4); ctx.stroke(); } } }
export function castle(x, y, s, p) { if (p <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  block(P2((r) => { r.moveTo(-300, 0); r.quadraticCurveTo(-250, -60, -230, -160); r.lineTo(230, -160); r.quadraticCurveTo(250, -60, 300, 0); r.closePath(); }), TH.stone, p);
  if (p > 0.6) { ctx.strokeStyle = mix(TH.stone, TH.ink, 0.4); ctx.lineWidth = 1.6; for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.moveTo(-290 + k * 10, -k * 27); ctx.lineTo(290 - k * 10, -k * 27); ctx.stroke(); } }
  const tiers = [[-160, 400, 130], [-330, 300, 120], [-490, 200, 110]];
  tiers.forEach(([yy, w, h], i) => { const pk = p * 1.4 - 0.2 - i * 0.15; block(P2((r) => r.rect(-w / 2 + 20, yy - h + 30, w - 40, h - 30)), TH.plaster, pk); if (pk > 0.6) for (let k = 0; k < 4; k++) block(P2((r) => r.rect(-w / 2 + 50 + k * (w - 100) / 3 - 10, yy - h + 60, 20, 26)), TH.ink, 1, { lw: 0 }); roof(0, yy - h + 30, w, 70, pk, TH.tile); });
  if (p > 0.9) { dot(-70, -575, 9, TH.ochre); dot(70, -575, 9, TH.ochre); } ctx.restore(); }
/** a plaster wall with a tiled coping from x0 to x1, bottom y, height h */
export function wall(x0, x1, y, h, p) { block(P2((r) => r.rect(x0, y - h, x1 - x0, h)), TH.plaster, p); block(P2((r) => r.rect(x0 - 10, y - h - 26, x1 - x0 + 20, 26)), TH.tile, p * 1.2 - 0.2);
  if (p > 0.6) { ctx.fillStyle = mix(TH.plaster, TH.ink, 0.15); ctx.fillRect(x0, y - 50, x1 - x0, 50); } }
/** a gate: two posts, a roof, two doors that swing open (open 0..1) */
export function gate(x, y, s, p, open = 0) { if (p <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  for (const sx of [-1, 1]) block(P2((r) => r.rect(sx * 150 - 16, -340, 32, 340)), TH.wood, p);
  roof(0, -340, 380, 110, p * 1.2 - 0.2); const dw = 134 * (1 - 0.8 * eio(open));
  for (const sx of [-1, 1]) { block(P2((r) => r.rect(sx < 0 ? -134 : 134 - dw, -320, dw, 320)), mix(TH.wood, TH.ink, 0.3), p * 1.2 - 0.2); if (p > 0.7) for (let k = 0; k < 3; k++) dot(sx < 0 ? -134 + dw * 0.5 : 134 - dw * 0.5, -260 + k * 100, 6, TH.ochre); }
  ctx.restore(); }
export function shed(x, y, s, p, open = 0) { if (p <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  block(P2((r) => r.rect(-120, -220, 240, 220)), TH.wood, p); if (p > 0.6) { ctx.strokeStyle = TH.ink; ctx.lineWidth = 2; for (let k = -100; k < 120; k += 26) { ctx.beginPath(); ctx.moveTo(k, -220); ctx.lineTo(k, 0); ctx.stroke(); } }
  roof(0, -220, 280, 70, p * 1.2 - 0.2); block(P2((r) => r.rect(-60, -170, 120, 170)), '#120E0A', p * 1.2 - 0.2); const dw = 120 * (1 - eio(open)); block(P2((r) => r.rect(-60, -170, dw, 170)), mix(TH.wood, TH.ink, 0.25), p * 1.3 - 0.3);
  ctx.restore(); }
export function bridge(x0, x1, y, rise, p) { const xs = (k) => lerp(x0, x1, k), ys = (k) => y - Math.sin(k * PI) * rise;
  block(P2((r) => { r.moveTo(xs(0), ys(0)); for (let i = 1; i <= 30; i++) r.lineTo(xs(i / 30), ys(i / 30)); for (let i = 30; i >= 0; i--) r.lineTo(xs(i / 30), ys(i / 30) + 24); r.closePath(); }), TH.wood, p);
  for (let i = 0; i <= 8; i++) { const k = i / 8; block(P2((r) => r.rect(xs(k) - 6, ys(k) + 24, 12, 260)), mix(TH.wood, TH.ink, 0.3), p * 1.3 - 0.3, { lw: 2 }); }
  if (p > 0.5) { stroke(Array.from({ length: 31 }, (_, i) => [xs(i / 30), ys(i / 30) - 40]), 6, clamp((p - 0.5) * 2), TH.wood); for (let i = 0; i <= 12; i++) stroke([[xs(i / 12), ys(i / 12)], [xs(i / 12), ys(i / 12) - 40]], 5, clamp((p - 0.5) * 2), TH.wood); } }
export function lantern(x, y, s, lit, t) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); if (lit > 0) { const g = ctx.createRadialGradient(0, 0, 10, 0, 0, 150); g.addColorStop(0, `rgba(255,190,110,${0.5 * lit})`); g.addColorStop(1, 'rgba(255,190,110,0)'); ctx.fillStyle = g; ctx.fillRect(-150, -150, 300, 300); }
  stroke([[0, -80], [0, -48]], 3, 1); block(P2((r) => r.ellipse(0, 0, 34, 46, 0, 0, TAU)), mix(TH.lamp, '#FFE3B0', lit * 0.35 * (1 + Math.sin(t * 9) * 0.1)), 1, { lw: 2.6 });
  block(P2((r) => { r.rect(-20, -52, 40, 8); r.rect(-20, 44, 40, 8); }), TH.ink, 1, { lw: 0 }); ctx.strokeStyle = TH.ink; ctx.lineWidth = 1.2; for (const k of [-24, -8, 8, 24]) { ctx.beginPath(); ctx.ellipse(0, k, 34 * Math.cos(k / 52), 2, 0, 0, TAU); ctx.stroke(); } ctx.restore(); }
/** a grave marker with an incense bowl */
export function grave(x, y, s, p, big = false) { if (p <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); const h = big ? 230 : 160, w = big ? 70 : 50;
  block(P2((r) => r.rect(-w * 0.9, -26, w * 1.8, 26)), mix(TH.stone, TH.ink, 0.2), p, { lw: 2.4 }); block(P2((r) => { r.moveTo(-w / 2, -26); r.lineTo(-w / 2, -h + 14); r.lineTo(0, -h); r.lineTo(w / 2, -h + 14); r.lineTo(w / 2, -26); r.closePath(); }), TH.stone, p, { lw: 2.4 });
  if (p > 0.7) { ctx.strokeStyle = mix(TH.stone, TH.ink, 0.6); ctx.lineWidth = 3; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(-4, -h + 34 + k * 26); ctx.lineTo(4, -h + 44 + k * 26); ctx.stroke(); } } ctx.restore(); }
/** incense smoke rising from x, y */
export function smoke(x, y, t, a = 1, h = 260) { if (a <= 0) return; ctx.save(); ctx.strokeStyle = TH.night ? '#D8DCE6' : '#8A8A8A'; ctx.lineWidth = 3; ctx.globalAlpha *= 0.6 * a; ctx.lineCap = 'round';
  for (let j = 0; j < 2; j++) { ctx.beginPath(); for (let i = 0; i <= 20; i++) { const k = i / 20; ctx.lineTo(x + Math.sin(k * 7 + t * 2 + j * 2) * 14 * k + j * 6, y - k * h); } ctx.stroke(); } ctx.restore(); }
/** a scroll that unrolls (p), with pretend brush writing in columns */
export function scroll(x, y, w, h, p, seed = 1) { if (p <= 0) return; const ww = w * eo(p); block(P2((r) => r.rect(x - ww / 2, y - h / 2, ww, h)), TH.plaster, 1, { lw: 2.4, reg: 0 });
  for (const sx of [-1, 1]) block(P2((r) => r.rect(x + sx * ww / 2 - 10, y - h / 2 - 14, 20, h + 28)), TH.wood, 1, { reg: 0 });
  ctx.save(); ctx.beginPath(); ctx.rect(x - ww / 2 + 14, y - h / 2, ww - 28, h); ctx.clip(); ctx.strokeStyle = TH.ink; ctx.lineCap = 'round';
  for (let c = 0; c < Math.floor((w - 60) / 46); c++) { const cx = x + w / 2 - 50 - c * 46; let yy = y - h / 2 + 30; while (yy < y + h / 2 - 40) { const r = rnd(c * 31 + yy + seed); ctx.lineWidth = 3 + r * 3; ctx.beginPath();
    if (r < 0.4) { ctx.moveTo(cx - 12, yy); ctx.lineTo(cx + 12, yy + 4); } else if (r < 0.7) { ctx.moveTo(cx, yy - 6); ctx.lineTo(cx - 2, yy + 18); } else { ctx.moveTo(cx - 10, yy + 10); ctx.quadraticCurveTo(cx, yy - 8, cx + 10, yy + 12); } ctx.stroke(); yy += 22 + r * 12; } }
  ctx.restore(); }
/** a red seal stamped down (p): a square with rounded corners and white text */
export function seal(text, x, y, size, p, col = TH.red) { if (p <= 0) return; const k = p < 0.4 ? lerp(1.6, 1, eob(p / 0.4)) : 1; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.globalAlpha *= clamp(p * 3);
  ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect(-size / 2, -size / 2, size, size, size * 0.12); ctx.fill(); ctx.strokeStyle = TH.paper; ctx.lineWidth = size * 0.04; ctx.beginPath(); ctx.roundRect(-size * 0.4, -size * 0.4, size * 0.8, size * 0.8, size * 0.08); ctx.stroke();
  setFont(size * 0.42); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = TH.paper; ctx.fillText(text, 0, size * 0.04); ctx.restore(); }

// ── people: samurai in profile. x, y = feet; s 1 ≈ 200 px; faces dir ──
// o: robe, hakama, crest, raid (black + white sawtooth), white (a white robe), pose 'stand' | 'seiza', bow 0..1, walk, ph,
//    hand: preset | [lx, ly], sword: angle of a drawn blade in the hand (radians) or null, swords (two at the hip), hat 'eboshi' | 'band',
//    fan, cup, old, p
const HANDS = { down: [10, -100], forward: [50, -134], up: [26, -216], raise: [40, -200], cup: [16, -164], point: [58, -150], bow: [36, -108], grip: [34, -126], knee: [30, -40], pray: [30, -150] };
export function samurai(x, y, s, o = {}) {
  const { dir = 1, robe = TH.robes[0], hakama = TH.hakama[0], crest = true, raid = false, white = false, pose = 'stand', bow = 0, walk = 0, ph = 0, hand = 'down', sword = null, swords = true, hat = null, fan = false, cup = false, old = false, p = 1 } = o;
  if (p <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(dir * s, s); const lw = 3 / s, q = (d) => clamp(p * 1.3 - d);
  const rb = white ? '#F4F1EA' : raid ? '#1E1E24' : robe, hk = white ? '#ECE8DE' : raid ? '#2A2A30' : hakama, seiza = pose === 'seiza', drop = seiza ? 70 : 0;
  if (!seiza) {
    const sw = Math.sin(ph) * 16 * walk;
    block(P2((r) => { r.moveTo(-22, -104); r.lineTo(22, -104); r.lineTo(40 + sw, -6); r.lineTo(4, -6); r.lineTo(0, -40); r.lineTo(-4, -6); r.lineTo(-38 - sw, -6); r.closePath(); }), hk, q(0), { lw });
    if (q(0.4) > 0.6) { ctx.strokeStyle = mix(hk, '#000000', 0.35); ctx.lineWidth = 1.5 / s; for (const k of [-12, 12]) { ctx.beginPath(); ctx.moveTo(k * 0.6, -100); ctx.lineTo(k * 2 + (k > 0 ? sw : -sw) * 0.6, -10); ctx.stroke(); } }
    for (const fx of [-34 - sw, 22 + sw]) block(P2((r) => r.ellipse(fx + 6, -4, 14, 6, 0, 0, TAU)), '#FFFFFF', q(0.2), { lw });
  } else block(P2((r) => { r.moveTo(-36, 0); r.quadraticCurveTo(-44, -50, -20, -70 + 70 - drop + 34); r.lineTo(30, -36); r.quadraticCurveTo(70, -30, 66, -4); r.lineTo(60, 0); r.closePath(); }), hk, q(0), { lw });
  ctx.translate(0, drop); ctx.translate(0, -104); ctx.rotate(bow * 0.7); ctx.translate(0, 104);
  // back sleeve, then the body
  block(P2((r) => { r.moveTo(-18, -150); r.lineTo(-48, -142); r.lineTo(-54, -88); r.lineTo(-22, -92); r.closePath(); }), mix(rb, '#000000', 0.15), q(0.1), { lw });
  block(P2((r) => { r.moveTo(-22, -104); r.lineTo(-26, -152); r.quadraticCurveTo(0, -160, 24, -150); r.lineTo(22, -104); r.closePath(); }), rb, q(0.1), { lw });
  if (q(0.5) > 0.6) { stroke([[-4, -156], [14, -118]], 5 / s * 1.2, 1, '#F4F1EA'); stroke([[10, -154], [16, -122]], 4, 1, '#F4F1EA');
    if (raid) { ctx.fillStyle = '#FFFFFF'; for (let k = -24; k < 22; k += 9) { ctx.beginPath(); ctx.moveTo(k, -104); ctx.lineTo(k + 4.5, -114); ctx.lineTo(k + 9, -104); ctx.fill(); } }
    else if (crest && !white) { dot(-6, -136, 7, '#F4F1EA'); ctx.strokeStyle = rb; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(-6, -136, 4, 0, TAU); ctx.stroke(); } }
  block(P2((r) => r.rect(-24, -110, 48, 10)), white ? '#DAD5C8' : raid ? '#F4F1EA' : TH.ochre, q(0.3), { lw });
  if (swords && !white) { stroke([[10, -106], [-56, -78]], 7, q(0.4), TH.ink); stroke([[10, -102], [-40, -84]], 6, q(0.4), mix(TH.ink, TH.red, 0.4)); stroke([[10, -106], [24, -112]], 6, q(0.4), '#3A2A1A'); }
  // head: white face in profile, shaved pate, topknot
  block(P2((r) => r.rect(-6, -160, 12, 10)), TH.skin, q(0.2), { lw: 0 });
  block(P2((r) => { r.moveTo(-14, -172); r.quadraticCurveTo(-14, -190, 2, -190); r.quadraticCurveTo(14, -190, 16, -176); r.lineTo(20, -168); r.lineTo(15, -165); r.quadraticCurveTo(16, -156, 6, -155); r.quadraticCurveTo(-14, -154, -14, -172); r.closePath(); }), TH.skin, q(0.2), { lw });
  if (q(0.5) > 0.5) { const hair = old ? '#BDB8AE' : '#14110E'; block(P2((r) => { r.moveTo(-14, -172); r.quadraticCurveTo(-16, -186, -6, -190); r.lineTo(-4, -176); r.quadraticCurveTo(-8, -164, -12, -158); r.closePath(); }), hair, 1, { lw: 0 });
    if (hat === 'eboshi') block(P2((r) => { r.moveTo(-12, -186); r.lineTo(-20, -250); r.quadraticCurveTo(-6, -258, 6, -246); r.lineTo(10, -188); r.closePath(); }), '#14110E', 1, { lw });
    else { block(P2((r) => { r.moveTo(-6, -190); r.quadraticCurveTo(4, -204, 16, -196); r.lineTo(14, -192); r.quadraticCurveTo(4, -198, -2, -188); r.closePath(); }), hair, 1, { lw: lw * 0.6 }); if (hat === 'band') stroke([[-14, -182], [14, -184]], 5, 1, '#F4F1EA'); }
    ctx.strokeStyle = TH.ink; ctx.lineWidth = 1.8 / s; ctx.beginPath(); ctx.moveTo(4, -176); ctx.lineTo(12, -174); ctx.stroke(); ctx.beginPath(); ctx.moveTo(4, -182); ctx.quadraticCurveTo(9, -185, 13, -182); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(10, -162); ctx.lineTo(15, -162); ctx.stroke(); if (old) { ctx.beginPath(); ctx.moveTo(-2, -168); ctx.lineTo(4, -164); ctx.stroke(); } }
  // near arm in its wide sleeve
  const hd = typeof hand === 'string' ? HANDS[hand] : hand, sh = [4, -146], L1 = 32, L2 = 32, dx = hd[0] - sh[0], dy = hd[1] - sh[1], d = Math.min(L1 + L2 - 0.1, Math.hypot(dx, dy));
  const a = Math.atan2(dy, dx), b = Math.acos(clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1)), el = [sh[0] + Math.cos(a + b) * L1, sh[1] + Math.sin(a + b) * L1], hp = [sh[0] + Math.cos(a) * d, sh[1] + Math.sin(a) * d];
  if (q(0.3) > 0) { block(P2((r) => { r.moveTo(sh[0] - 12, sh[1] - 6); r.lineTo(el[0] - 2, el[1] - 10); r.lineTo(el[0] + 6, el[1] + 26); r.lineTo(sh[0] - 6, sh[1] + 34); r.closePath(); }), raid ? '#1E1E24' : rb, q(0.3), { lw });
    if (raid && q(0.5) > 0.6) { ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.moveTo(el[0] - 2, el[1] - 4); ctx.lineTo(el[0] + 4, el[1] + 8); ctx.lineTo(el[0] + 2, el[1] + 20); ctx.closePath(); ctx.fill(); }
    stroke([el, hp], 12, q(0.3), TH.ink); stroke([el, hp], 8, q(0.3), TH.skin); dot(hp[0], hp[1], 6, TH.skin); }
  if (sword != null && q(0.4) > 0) { const c = Math.cos(sword), sn = Math.sin(sword); stroke([[hp[0] - c * 26, hp[1] - sn * 26], [hp[0] + c * 4, hp[1] + sn * 4]], 8, 1, '#3A2A1A');
    stroke([[hp[0] + c * 6, hp[1] + sn * 6], [hp[0] + c * 140, hp[1] + sn * 140]], 7, q(0.4), TH.ink); stroke([[hp[0] + c * 6, hp[1] + sn * 6], [hp[0] + c * 138, hp[1] + sn * 138]], 4, q(0.4), '#E6E9EE'); }
  if (fan) block(P2((r) => { r.moveTo(hp[0], hp[1]); r.arc(hp[0], hp[1], 46, -PI * 0.85 + Math.sin(ph) * 0.2, -PI * 0.35 + Math.sin(ph) * 0.2); r.closePath(); }), TH.ochre, 1, { lw: lw * 0.8 });
  if (cup) block(P2((r) => { r.moveTo(hp[0] - 4, hp[1] - 12); r.lineTo(hp[0] + 14, hp[1] - 12); r.lineTo(hp[0] + 10, hp[1]); r.lineTo(hp[0], hp[1]); r.closePath(); }), TH.red, 1, { lw: lw * 0.8 });
  ctx.restore(); return { hand: [x + dir * hp[0] * s, y + (hp[1] + drop) * s], head: [x + dir * 2 * s, y + (-172 + drop) * s] };
}

// ── lettering ──
export function setFont(size) { ctx.font = `bold ${size}px ${FONT}`; }
export function ink(text, x, y, size, p, col = TH.ink, align = 'center', spacing = 2) { if (p <= 0) return; ctx.save(); setFont(size); ctx.letterSpacing = `${spacing}px`; ctx.textAlign = align; ctx.textBaseline = 'middle';
  const w = ctx.measureText(text).width, x0 = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x; ctx.beginPath(); ctx.rect(x0 - 20, y - size, (w + 40) * eo(p), size * 2); ctx.clip(); ctx.fillStyle = col; ctx.fillText(text, x, y); ctx.restore(); }
/** a cartouche (title slip): a coloured slip with a black frame and a red side tab, pressed like a block */
export function cartouche(text, x, y, size, p, o = {}) { if (p <= 0) return; const { bg: b = TH.capBg, col = TH.capInk, pad = 34, spacing = 4, tab = true } = o; ctx.save(); setFont(size); ctx.letterSpacing = `${spacing}px`;
  const w = ctx.measureText(text).width + pad * 2, h = size * 1.6; ctx.restore();
  block(P2((r) => r.rect(x - w / 2, y - h / 2, w, h)), b, p, { lw: 4, reg: 10 }); if (tab) block(P2((r) => r.rect(x - w / 2 - 18, y - h / 2, 18, h)), TH.red, p * 1.2 - 0.2, { lw: 4, reg: 10 });
  ink(text, x, y + size * 0.06, size, clamp(p * 1.6 - 0.6), col, 'center', spacing); }

// ── the great wave: carries the old print away (screen space; k 0..1 left to right) ──
export function waveFront(k) { return lerp(-260, W + 260, eio(k)); }
export function wavePath(k) { const x = waveFront(k), p = new Path2D(); p.moveTo(-400, -20); p.lineTo(x, -20); for (let y = 0; y <= H + 20; y += 30) p.lineTo(x + Math.sin(y * 0.006 + k * 4) * 70, y); p.lineTo(-400, H + 20); p.closePath(); return p; }
export function waveCrest(k) { const x = waveFront(k); ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  const body = new Path2D(); body.moveTo(x - 220 + Math.sin(k * 4) * 70, -20); for (let y = 0; y <= H + 20; y += 30) body.lineTo(x + Math.sin(y * 0.006 + k * 4) * 70, y); for (let y = H + 20; y >= -20; y -= 30) body.lineTo(x - 200 + Math.sin(y * 0.006 + k * 4) * 70, y); body.closePath();
  ctx.fillStyle = TH.prussian; ctx.fill(body); ctx.strokeStyle = TH.ink; ctx.lineWidth = 4; ctx.stroke(body);
  ctx.strokeStyle = TH.waterLine; ctx.lineWidth = 3; for (let j = 1; j < 5; j++) { ctx.beginPath(); for (let y = -20; y <= H + 20; y += 30) ctx.lineTo(x - j * 40 + Math.sin(y * 0.006 + k * 4) * 70, y); ctx.stroke(); }
  for (let y = 10; y < H; y += 46) { const fx = x + Math.sin(y * 0.006 + k * 4) * 70; ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = TH.ink; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(fx - 6, y - 14); ctx.quadraticCurveTo(fx + 34, y - 10, fx + 30, y + 12); ctx.quadraticCurveTo(fx + 18, y, fx + 12, y + 14); ctx.quadraticCurveTo(fx + 4, y, fx - 6, y + 10); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  ctx.restore(); }

// ── captions: a cream slip with a black frame and red tab at the foot of the print ──
let CH = [];
export function buildCaptions(script) {
  CH = []; script.lines.forEach((ln, i) => { const toks = (ln.caps || ln.text).split(/\s+/).filter(Boolean), ws = T.words.filter((w) => w.line === i); let cur = [];
    toks.forEach((tk, k) => { const wd = ws[Math.min(k, ws.length - 1)]; cur.push({ text: tk.replace(/\*/g, ''), key: tk.includes('*'), s: wd.s, e: wd.e });
      if (cur.map((x) => x.text).join(' ').length >= 18 || /[.,?!:]$/.test(tk) || k === toks.length - 1) { CH.push(cur); cur = []; } }); });
  CH.forEach((c, i) => { c.s = c[0].s - 0.05; c.e = i < CH.length - 1 ? Math.min(CH[i + 1][0].s - 0.05, c[c.length - 1].e + 1.2) : T.dur; });
}
export function caption(t) {
  const c = CH.find((x) => t >= x.s && t < x.e); if (!c) return; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  setFont(60); ctx.letterSpacing = '1px'; ctx.textBaseline = 'middle'; const sp = ctx.measureText(' ').width, ws = c.map((w) => ctx.measureText(w.text).width), tw = ws.reduce((a, b) => a + b, 0) + sp * (c.length - 1);
  const k = eo(prog(t, c.s, 0.18)), bw = Math.max(480, tw + 90), x0 = 540 - bw / 2, y0 = 1650, h = 120;
  ctx.fillStyle = TH.capBg; ctx.fillRect(x0, y0, bw, h); ctx.fillStyle = TH.red; ctx.fillRect(x0 - 20, y0, 20, h); ctx.strokeStyle = TH.ink; ctx.lineWidth = 4; ctx.strokeRect(x0 - 20, y0, bw + 20, h); ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0, y0 + h); ctx.stroke();
  let x = 540 - tw / 2; ctx.globalAlpha = k;
  c.forEach((w, i) => { const on = t >= w.s && t < w.e + 0.15; ctx.fillStyle = on || w.key ? TH.hi : TH.capInk; ctx.fillText(w.text, x, y0 + h / 2 + 3 + (1 - k) * 10); x += ws[i] + sp; });
  ctx.restore();
}
export const captionList = () => CH.map((c) => ({ s: +c.s.toFixed(3), e: +c.e.toFixed(3), text: c.map((w) => w.text).join(' ') }));
