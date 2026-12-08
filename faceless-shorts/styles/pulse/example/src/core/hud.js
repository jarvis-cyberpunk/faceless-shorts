// Pulse HUD: the 2D layer over the 3D frame. Mono type (IBM Plex Mono) for data, Inter for words.
//   timeline: setTimeline([{ t, label, p }]) + drawTimeline(t)   the time ribbon at the top ("HOUR 6", "DAY 2"), p = 0..1 progress
//   meter(name, value, frac, x, y, k, col)   a body gauge (top-left corner x, y)
//   tag(text, x, y, tx, ty, k)                label with an amber leader line to a 3D point (tx, ty)
//   alert(text, x, y, k, t)                   coral alarm pill with a pulsing ring
//   brackets(k)                               scanner corner brackets (scan shots only)
//   shadeStrip(x, y, k, pos)                  5-step colour chart with a pointer (pos 0..4)
//   bigStat(text, sub, x, y, k)               one huge number with a mono subline
//   pulseEdge(k)                              coral pulse from the screen edges (pain, alarm)
import { ctx, W, H, clamp, lerp, seg, eo, eob } from './lib.js';
import { PAL } from './scan.js';
export { PAL };
const MONO = "'Plex'", SANS = 'Inter';

function pillPath(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }

// ───────── time ribbon ─────────
let TL = [];
let SUB = '';
/** the ribbon's stops [{ t, label, p }] + an optional small line under the label (e.g. 'NO WATER') */
export function setTimeline(list, sub = '') { TL = list.slice().sort((a, b) => a.t - b.t); SUB = sub; }
export function drawTimeline(t, alpha = 1) {
  if (!TL.length || alpha <= 0 || t < TL[0].t) return;
  let i = TL.length - 1; while (i > 0 && TL[i].t > t) i--;
  const cur = TL[i], prev = TL[i - 1], k = prev ? eo(seg(t - cur.t, 0, 0.35)) : 1;
  const p = prev ? lerp(prev.p, cur.p, eo(seg(t - cur.t, 0, 0.6))) : cur.p;
  const appear = eob(seg(t - TL[0].t, 0, 0.35));
  ctx.save(); ctx.globalAlpha = alpha; ctx.translate(540, 150); ctx.scale(appear, appear);
  ctx.font = `700 54px ${MONO}`; const w = Math.max(440, ...TL.map((e) => ctx.measureText(e.label).width + 150)), h = 104;   // wide enough for the longest label
  ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 24; ctx.fillStyle = 'rgba(9,20,24,0.84)'; pillPath(-w / 2, -h / 2, w, h, 22); ctx.fill(); ctx.shadowBlur = 0;
  ctx.strokeStyle = 'rgba(255,181,71,0.85)'; ctx.lineWidth = 3; ctx.stroke();
  // live dot
  const pulse = 0.5 + 0.5 * Math.sin(t * 6);
  ctx.beginPath(); ctx.arc(-w / 2 + 44, -8, 11 + pulse * 3, 0, 7); ctx.fillStyle = `rgba(255,90,78,${0.35 + pulse * 0.3})`; ctx.fill();
  ctx.beginPath(); ctx.arc(-w / 2 + 44, -8, 8, 0, 7); ctx.fillStyle = PAL.coral; ctx.fill();
  // label flips up on change
  ctx.save(); pillPath(-w / 2 + 70, -h / 2 + 4, w - 90, h - 30, 8); ctx.clip();
  ctx.font = `700 54px ${MONO}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = PAL.white;
  if (prev && k < 1) { ctx.globalAlpha = alpha * (1 - k); ctx.fillText(prev.label, 30, -8 - 60 * k); ctx.globalAlpha = alpha; }
  ctx.fillText(cur.label, 30, -8 + 60 * (1 - k)); ctx.restore();
  // progress track
  ctx.fillStyle = 'rgba(255,255,255,0.15)'; pillPath(-w / 2 + 24, h / 2 - 24, w - 48, 8, 4); ctx.fill();
  ctx.fillStyle = PAL.amber; pillPath(-w / 2 + 24, h / 2 - 24, Math.max(8, (w - 48) * p), 8, 4); ctx.fill();
  ctx.font = `500 22px ${MONO}`; ctx.letterSpacing = '4px'; ctx.fillStyle = PAL.slate; ctx.textAlign = 'center'; if (SUB) ctx.fillText(SUB, 0, h / 2 + 30); ctx.letterSpacing = '0px';
  ctx.restore();
}
export const timelineEvents = () => TL;

// ───────── components ─────────
export function meter(name, value, frac, x, y, k = 1, col = PAL.amber) {
  if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.globalAlpha = clamp(k); ctx.translate(40 * (1 - eo(clamp(k))), 0);
  const w = 330, h = 150;
  ctx.fillStyle = 'rgba(9,20,24,0.84)'; pillPath(0, 0, w, h, 20); ctx.fill(); ctx.fillStyle = col; pillPath(0, 0, 10, h, [20, 0, 0, 20]); ctx.fill();
  ctx.font = `500 26px ${MONO}`; ctx.letterSpacing = '3px'; ctx.fillStyle = PAL.slate; ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left'; ctx.fillText(name, 34, 44); ctx.letterSpacing = '0px';
  ctx.font = `700 64px ${MONO}`; ctx.fillStyle = PAL.white; ctx.fillText(value, 32, 108);
  ctx.fillStyle = 'rgba(255,255,255,0.14)'; pillPath(34, 124, w - 64, 10, 5); ctx.fill(); ctx.fillStyle = col; pillPath(34, 124, Math.max(10, (w - 64) * clamp(frac)), 10, 5); ctx.fill();
  ctx.restore();
}
export function tag(text, x, y, tx, ty, k = 1, col = PAL.amber) {
  if (k <= 0) return; const a = clamp(k);
  ctx.save(); ctx.globalAlpha = a;
  const ex = lerp(tx, x, eo(a)), ey = lerp(ty, y, eo(a));
  ctx.strokeStyle = col; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(ex, ey); ctx.stroke();
  ctx.save(); ctx.translate(tx, ty); ctx.rotate(Math.PI / 4); ctx.fillStyle = col; ctx.fillRect(-10, -10, 20, 20); ctx.restore();
  ctx.beginPath(); ctx.arc(tx, ty, 22, 0, 7); ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.stroke();
  ctx.translate(x, y); ctx.scale(k, k); ctx.font = `800 50px ${SANS}`; const w = ctx.measureText(text).width + 64;
  ctx.fillStyle = 'rgba(9,20,24,0.86)'; pillPath(-w / 2, -42, w, 84, 14); ctx.fill(); ctx.fillStyle = col; pillPath(-w / 2, -42, 10, 84, [14, 0, 0, 14]); ctx.fill();
  ctx.fillStyle = PAL.white; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 5, 3);
  ctx.restore();
}
export function alert(text, x, y, k = 1, t = 0) {
  if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  ctx.font = `900 54px ${SANS}`; const w = ctx.measureText(text).width + 150, h = 100;
  const ring = (t * 1.6) % 1; ctx.strokeStyle = `rgba(255,90,78,${0.7 * (1 - ring)})`; ctx.lineWidth = 6; pillPath(-w / 2 - ring * 30, -h / 2 - ring * 30, w + ring * 60, h + ring * 60, 50 + ring * 30); ctx.stroke();
  ctx.shadowColor = 'rgba(255,90,78,0.6)'; ctx.shadowBlur = 30; ctx.fillStyle = PAL.coral; pillPath(-w / 2, -h / 2, w, h, 50); ctx.fill(); ctx.shadowBlur = 0;
  ctx.beginPath(); ctx.arc(-w / 2 + 52, 0, 30, 0, 7); ctx.fillStyle = PAL.white; ctx.fill();
  ctx.fillStyle = PAL.coral; ctx.font = `900 46px ${SANS}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('!', -w / 2 + 52, 3);
  ctx.font = `900 54px ${SANS}`; ctx.fillStyle = PAL.white; ctx.fillText(text, 38, 3);
  ctx.restore();
}
export function brackets(k = 1, col = PAL.amber) {
  if (k <= 0) return; const m = 56, L = 110 * eo(clamp(k));
  ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.globalAlpha = 0.9 * clamp(k * 2);
  for (const [x, y, sx, sy] of [[m, m + 230, 1, 1], [W - m, m + 230, -1, 1], [m, H - m - 140, 1, -1], [W - m, H - m - 140, -1, -1]]) { ctx.beginPath(); ctx.moveTo(x, y + sy * L); ctx.lineTo(x, y); ctx.lineTo(x + sx * L, y); ctx.stroke(); }
  ctx.font = `500 24px ${MONO}`; ctx.letterSpacing = '4px'; ctx.fillStyle = col; ctx.textAlign = 'left'; ctx.fillText('SCAN ●', m + 22, m + 272); ctx.letterSpacing = '0px';
  ctx.restore();
}
export const SHADES = ['#F7F1BE', '#EEDD84', '#E4C651', '#D4A332', '#B9822A'];
export function shadeStrip(x, y, k = 1, pos = 0) {
  if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.globalAlpha = clamp(k); ctx.translate(40 * (1 - eo(clamp(k))), 0);
  const sw = 120, sh = 84, gap = 10, total = SHADES.length * (sh + gap) - gap;
  ctx.fillStyle = 'rgba(9,20,24,0.84)'; pillPath(-24, -78, sw + 48, total + 110, 20); ctx.fill();
  ctx.font = `500 24px ${MONO}`; ctx.letterSpacing = '3px'; ctx.fillStyle = PAL.slate; ctx.textAlign = 'center'; ctx.fillText('COLOUR', sw / 2, -36); ctx.letterSpacing = '0px';
  SHADES.forEach((c, i) => { ctx.fillStyle = c; pillPath(0, i * (sh + gap), sw, sh, 12); ctx.fill(); });
  const py = clamp(pos, 0, 4) * (sh + gap) + sh / 2;
  ctx.fillStyle = PAL.white; ctx.beginPath(); ctx.moveTo(-34, py - 22); ctx.lineTo(-6, py); ctx.lineTo(-34, py + 22); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = PAL.white; ctx.lineWidth = 6; pillPath(-4, py - sh / 2 - 4, sw + 8, sh + 8, 14); ctx.stroke();
  ctx.restore();
}
export function bigStat(text, sub, x, y, k = 1) {
  if (k <= 0) return; ctx.save(); ctx.translate(x, y); const s = eob(clamp(k)); ctx.scale(s, s);
  ctx.font = `900 200px ${SANS}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.letterSpacing = '-4px';
  ctx.shadowColor = 'rgba(0,0,0,0.4)'; ctx.shadowBlur = 40; ctx.lineWidth = 18; ctx.strokeStyle = PAL.teal; ctx.strokeText(text, 0, 0); ctx.shadowBlur = 0; ctx.fillStyle = PAL.white; ctx.fillText(text, 0, 0);
  const w = ctx.measureText(text).width; ctx.letterSpacing = '0px';
  ctx.fillStyle = PAL.amber; pillPath(-w / 2, 96, w, 16, 8); ctx.fill();
  if (sub) { ctx.font = `700 40px ${MONO}`; ctx.letterSpacing = '6px'; ctx.lineWidth = 10; ctx.strokeStyle = PAL.teal; ctx.strokeText(sub, 0, 160); ctx.fillStyle = PAL.white; ctx.fillText(sub, 0, 160); ctx.letterSpacing = '0px'; }
  ctx.restore();
}
export function pulseEdge(k) {
  if (k <= 0) return; const g = ctx.createRadialGradient(540, 960, 500, 540, 960, 1200);
  g.addColorStop(0, 'rgba(255,90,78,0)'); g.addColorStop(1, `rgba(255,90,78,${0.55 * clamp(k)})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}
/** a small mono readout pill (e.g. "PLASMA ↓") */
export function readout(text, x, y, k = 1, col = PAL.amber) {
  if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(eob(clamp(k)), eob(clamp(k)));
  ctx.font = `700 52px ${MONO}`; const w = ctx.measureText(text).width + 70;
  ctx.fillStyle = 'rgba(9,20,24,0.86)'; pillPath(-w / 2, -46, w, 92, 46); ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = col; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 4); ctx.restore();
}
