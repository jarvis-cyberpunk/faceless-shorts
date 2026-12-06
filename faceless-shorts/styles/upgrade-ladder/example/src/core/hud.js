// Upgrade Ladder 3D: the 2D layer over the 3D frame. Small, clean, product-film graphics: dark glass pills,
// thin leader lines, one accent per meaning (red = the problem, green = the fix, white = a name).
//   stageCard(title, sub, k, year)   top-left card when a new version arrives ("Running machine / Steer with a handle")
//   callout(text, x, y, tx, ty, k, kind)   a pill with a leader line to a 3D point; kind 'name' | 'bad' | 'good' | 'dark'
//   tag(text, x, y, k, kind)          a bare pill (problem / fix stamp: "NO STEERING", "✓ COASTS")
//   alert(x, y, k)                    red ! circle
//   meter(label, v, x, y, k, col)     top-left bar meter ("EFFORT 90%")
//   readout(label, value, k)          top-right readout ("DISTANCE / 4.7 m")
//   stat(big, small, x, y, k)         centred big number card ("4.7 m / per pedal turn")
//   arrow(x0, y0, x1, y1, k, col)     force / motion arrow       ring(x, y, r, k, col) pulse ring       dash(pts, k, col)
// k = 0..1 entrance (use eob(seg(...)) for a little overshoot). Everything stays out of y < 150 and y > 1480 (Shorts UI).
import { ctx, clamp, lerp } from './lib.js';

export const HUDC = { glass: 'rgba(16,20,26,0.78)', white: '#FFFFFF', ink: '#14181E', bad: '#E5484D', good: '#2FB36B', blue: '#3FA9F5', amber: '#FFB547', sub: '#B9C3CC' };
const KIND = { name: [HUDC.white, HUDC.ink], dark: [HUDC.glass, HUDC.white], bad: [HUDC.bad, HUDC.white], good: [HUDC.good, HUDC.white], blue: [HUDC.blue, HUDC.white] };

function pillBox(text, x, y, size, bg, fg, align = 'center') {
  ctx.font = `800 ${size}px Inter`; const w = ctx.measureText(text).width + size * 1.1, h = size * 1.75;
  const x0 = align === 'left' ? x : align === 'right' ? x - w : x - w / 2;
  ctx.shadowColor = 'rgba(0,0,0,0.25)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 4;
  ctx.fillStyle = bg; ctx.beginPath(); ctx.roundRect(x0, y - h / 2, w, h, h * 0.32); ctx.fill();
  ctx.shadowColor = 'transparent'; ctx.fillStyle = fg; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(text, x0 + size * 0.55, y + size * 0.05);
  return { x0, w, h };
}
export function tag(text, x, y, k = 1, kind = 'bad', size = 44) {
  if (k <= 0) return; const [bg, fg] = KIND[kind] || KIND.bad;
  ctx.save(); ctx.globalAlpha = clamp(k * 1.5); ctx.translate(x, y); ctx.scale(0.6 + 0.4 * k, 0.6 + 0.4 * k); pillBox(text, 0, 0, size, bg, fg); ctx.restore();
}
export function callout(text, x, y, tx, ty, k = 1, kind = 'name', size = 40) {
  if (k <= 0) return; const [bg, fg] = KIND[kind] || KIND.name, lc = kind === 'name' ? 'rgba(255,255,255,0.95)' : bg;
  ctx.save(); ctx.globalAlpha = clamp(k * 1.5);
  const lk = clamp(k * 1.3), ex = lerp(x, tx, lk), ey = lerp(y, ty, lk);
  ctx.strokeStyle = lc; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(ex, ey); ctx.stroke();
  ctx.fillStyle = lc; ctx.beginPath(); ctx.arc(tx, ty, 9 * clamp(k * 2 - 1), 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.translate(x, y); const s = 0.7 + 0.3 * k; ctx.scale(s, s); pillBox(text, 0, 0, size, bg, fg);
  ctx.restore();
}
export function stageCard(title, sub, k = 1, year = '') {
  if (k <= 0) return; const x = 60, y = 168;
  ctx.save(); ctx.globalAlpha = clamp(k * 1.4); ctx.translate(lerp(-60, 0, k), 0);
  ctx.font = '900 62px Inter'; const tw = ctx.measureText(title).width; ctx.font = '800 36px Inter'; const sw = ctx.measureText(sub).width;
  ctx.font = '900 34px Inter'; const yw = year ? ctx.measureText(year).width + 36 : 0, gap = year ? 22 : 0;   // the year chip sits after the title, never on it
  const w = Math.max(tw + gap + yw, sw) + 70, h = 160;
  ctx.shadowColor = 'rgba(0,0,0,0.3)'; ctx.shadowBlur = 24; ctx.fillStyle = HUDC.glass; ctx.beginPath(); ctx.roundRect(x, y, w, h, 22); ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.fillStyle = HUDC.white; ctx.fillRect(x + 34, y + 16, 54, 6);
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.font = '900 62px Inter'; ctx.fillText(title, x + 34, y + 88);
  ctx.font = '800 36px Inter'; ctx.fillStyle = HUDC.sub; ctx.fillText(sub, x + 34, y + 140);
  if (year) { ctx.font = '900 34px Inter'; const yx = x + 34 + tw + gap; ctx.fillStyle = HUDC.amber; ctx.beginPath(); ctx.roundRect(yx, y + 39, yw, 50, 14); ctx.fill(); ctx.fillStyle = HUDC.ink; ctx.fillText(year, yx + 18, y + 76); }
  ctx.restore();
}
export function alert(x, y, k = 1, r = 46) {
  if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  ctx.shadowColor = 'rgba(229,72,77,0.6)'; ctx.shadowBlur = 30; ctx.fillStyle = HUDC.bad; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 6; ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.roundRect(-6, -r * 0.55, 12, r * 0.7, 6); ctx.fill(); ctx.beginPath(); ctx.arc(0, r * 0.42, 7.5, 0, 7); ctx.fill(); ctx.restore();
}
export function meter(label, v, x = 60, y = 560, k = 1, col = null, w = 330) {
  if (k <= 0) return; v = clamp(v); col ||= v > 0.6 ? HUDC.good : v > 0.3 ? HUDC.amber : HUDC.bad;
  ctx.save(); ctx.globalAlpha = clamp(k * 1.5); ctx.translate(lerp(-40, 0, k), 0);
  ctx.fillStyle = HUDC.glass; ctx.beginPath(); ctx.roundRect(x, y, w, 118, 18); ctx.fill();
  ctx.font = '900 32px Inter'; ctx.fillStyle = HUDC.white; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.fillText(label, x + 24, y + 44);
  ctx.textAlign = 'right'; ctx.fillText(`${Math.round(v * 100)}%`, x + w - 24, y + 44);
  ctx.fillStyle = 'rgba(255,255,255,0.15)'; ctx.beginPath(); ctx.roundRect(x + 24, y + 66, w - 48, 26, 13); ctx.fill();
  ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect(x + 24, y + 66, Math.max(26, (w - 48) * v), 26, 13); ctx.fill();
  ctx.restore();
}
export function readout(label, value, k = 1, x = 1020, y = 168) {
  if (k <= 0) return; ctx.save(); ctx.globalAlpha = clamp(k * 1.5);
  ctx.font = '900 66px Inter'; const vw = ctx.measureText(value).width; ctx.font = '900 28px Inter'; const lw = ctx.measureText(label).width;
  const w = Math.max(vw, lw) + 56;
  ctx.fillStyle = HUDC.glass; ctx.beginPath(); ctx.roundRect(x - w, y, w, 132, 20); ctx.fill();
  ctx.textAlign = 'right'; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = HUDC.sub; ctx.fillText(label, x - 28, y + 42);
  ctx.font = '900 66px Inter'; ctx.fillStyle = HUDC.white; ctx.fillText(value, x - 28, y + 110); ctx.restore();
}
export function stat(big, small, x = 540, y = 600, k = 1, col = HUDC.white) {
  if (k <= 0) return; ctx.save(); ctx.globalAlpha = clamp(k * 1.5); ctx.translate(x, y); const s = 0.75 + 0.25 * k; ctx.scale(s, s);
  ctx.font = '900 118px Inter'; const bw = ctx.measureText(big).width; ctx.font = '800 40px Inter'; const sw = ctx.measureText(small).width; const w = Math.max(bw, sw) + 90;
  ctx.shadowColor = 'rgba(0,0,0,0.3)'; ctx.shadowBlur = 30; ctx.fillStyle = HUDC.glass; ctx.beginPath(); ctx.roundRect(-w / 2, -100, w, 210, 28); ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.font = '900 118px Inter'; ctx.fillStyle = col; ctx.fillText(big, 0, 26);
  ctx.font = '800 40px Inter'; ctx.fillStyle = HUDC.sub; ctx.fillText(small, 0, 82); ctx.restore();
}
export function arrow(x0, y0, x1, y1, k = 1, col = HUDC.bad, w = 16) {
  if (k <= 0) return; const ex = lerp(x0, x1, clamp(k)), ey = lerp(y0, y1, clamp(k)), a = Math.atan2(ey - y0, ex - x0);
  ctx.save(); ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round';
  ctx.shadowColor = 'rgba(0,0,0,0.25)'; ctx.shadowBlur = 10;
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(ex - Math.cos(a) * w, ey - Math.sin(a) * w); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(ex + Math.cos(a) * w * 0.6, ey + Math.sin(a) * w * 0.6); ctx.lineTo(ex - Math.cos(a - 0.55) * w * 2.6, ey - Math.sin(a - 0.55) * w * 2.6); ctx.lineTo(ex - Math.cos(a + 0.55) * w * 2.6, ey - Math.sin(a + 0.55) * w * 2.6); ctx.closePath(); ctx.fill();
  ctx.restore();
}
export function ring(x, y, r, k, col = HUDC.white) { if (k <= 0 || k >= 1) return; ctx.save(); ctx.globalAlpha = 1 - k; ctx.strokeStyle = col; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(x, y, r * (0.3 + k), 0, 7); ctx.stroke(); ctx.restore(); }
export function dash(pts, k = 1, col = '#FFFFFF', w = 5) {
  if (k <= 0 || pts.length < 2) return; ctx.save(); ctx.setLineDash([18, 14]); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round';
  const n = Math.max(2, Math.round(pts.length * clamp(k))); ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < n; i++) ctx.lineTo(pts[i][0], pts[i][1]); ctx.stroke(); ctx.restore();
}
/** a small graph card: two lines (e.g. what the wheel feels vs what you feel) */
export function graph(title, fnA, fnB, labA, labB, k = 1, x = 60, y = 560, w = 420, h = 230, t0 = 0) {
  if (k <= 0) return; ctx.save(); ctx.globalAlpha = clamp(k * 1.5);
  ctx.fillStyle = HUDC.glass; ctx.beginPath(); ctx.roundRect(x, y, w, h, 20); ctx.fill();
  ctx.font = '900 28px Inter'; ctx.fillStyle = HUDC.white; ctx.textAlign = 'left'; ctx.fillText(title, x + 22, y + 40);
  const gy = y + 135, plot = (f, col) => { ctx.strokeStyle = col; ctx.lineWidth = 5; ctx.beginPath(); for (let i = 0; i <= 60; i++) { const u = i / 60, px = x + 22 + u * (w - 44) * clamp(k), py = gy - f(t0 + u * 2) * 70; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.stroke(); };
  plot(fnA, HUDC.sub); plot(fnB, HUDC.good);
  ctx.font = '800 24px Inter'; ctx.fillStyle = HUDC.sub; ctx.fillText(labA, x + 22, y + h - 20); ctx.fillStyle = HUDC.good; ctx.textAlign = 'right'; ctx.fillText(labB, x + w - 22, y + h - 20);
  ctx.restore();
}
