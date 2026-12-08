// Blueprint kit: technical drawings that plot themselves. Everything is drawn in WORLD units on one big sheet
// (1080 wide, as tall as the story needs); the camera (`view`) glides over it. Captions are drawn in screen space.
import { T } from './timing.js';

export const cv = document.getElementById('cv'), ctx = cv.getContext('2d');
export const W = 1080, H = 1920;

// ── themes: paper, ink, one highlight; everything else derives from these ──
export const THEMES = {
  classic:    { paper: '#1a4d97', deep: '#0f2f66', ink: '#eaf2ff', hi: '#ffd54a', grain: ['255,255,255', '0,10,40'], grid: '255,255,255', gridA: [0.055, 0.13], vig: '0,10,40', plate: 'rgba(10,30,72,0.88)', nib: '#bfe0ff', font: 'Plex' },
  whiteprint: { paper: '#f2f0e8', deep: '#d9d6cb', ink: '#2c3d92', hi: '#e4572e', grain: ['255,255,255', '40,50,110'], grid: '44,61,146', gridA: [0.05, 0.11], vig: '60,60,90', plate: 'rgba(242,240,232,0.94)', nib: '#8fa3ff', font: 'Plex' },
  patent:     { paper: '#f3eee0', deep: '#d8d1bf', ink: '#1d1b18', hi: '#b8322a', grain: ['255,255,255', '90,70,40'], grid: null, vig: '80,60,30', plate: 'rgba(243,238,224,0.94)', nib: '#999999', font: 'Serif', lw: 0.75 },
  nightcad:   { paper: '#0b1016', deep: '#05080c', ink: '#5ee7ff', hi: '#ffb020', grain: ['94,231,255', '0,0,0'], grid: '94,231,255', gridA: [0.045, 0.1], vig: '0,0,0', plate: 'rgba(8,14,20,0.9)', nib: '#5ee7ff', font: 'Plex', glow: 14 },
  neon:       { paper: '#163f80', deep: '#0b2450', ink: '#7ff3ff', hi: '#ffb020', grain: ['255,255,255', '0,10,40'], grid: '127,243,255', gridA: [0.05, 0.12], vig: '0,8,30', plate: 'rgba(8,24,56,0.9)', nib: '#7ff3ff', font: 'Plex', glow: 12 },
};
/** the live theme: read C.ink / C.hi / C.paper inside draw code (never copy them at import time) */
export const C = { ...THEMES.classic, name: 'classic' };
export function setTheme(name) { const th = THEMES[name]; if (!th) throw new Error(`theme "${name}": use ${Object.keys(THEMES).join(' | ')}`); Object.assign(C, { lw: 1, glow: 0, stains: false }, th, { name }); GRAIN = null; }

// ── math ──
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k;
export const eio = (k) => { k = clamp(k); return k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; };
export const eob = (k) => { k = clamp(k); const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2); };
export const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
/** 0 → 1 between t0 and t0 + d */
export const prog = (t, t0, d) => clamp((t - t0) / d);
export const win = (t, a, b) => t >= a && t < b;
/** bounce inside [a, b] (a ball in a box): position at time u for speed v and phase p */
export const bounce = (a, b, v, u, p = 0) => { const L = b - a, x = ((v * u + p * L) % (2 * L) + 2 * L) % (2 * L); return a + (x < L ? x : 2 * L - x); };
/** keys [[t, [values...]], ...] → values eased between keys */
export function keyed(t, keys) { let i = 0; while (i < keys.length - 1 && keys[i + 1][0] <= t) i++; if (i === keys.length - 1 || t < keys[0][0]) return keys[i][1];
  const k = eio((t - keys[i][0]) / (keys[i + 1][0] - keys[i][0])); return keys[i][1].map((v, j) => lerp(v, keys[i + 1][1][j], k)); }

// ── geometry → point lists (polylines the pen can draw) ──
export const arc = (cx, cy, r, a0, a1, n = 18) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; });
export const circle = (cx, cy, r, n = 36) => arc(cx, cy, r, -Math.PI / 2, Math.PI * 1.5, n);
export const quad = (p0, c, p1, n = 24) => Array.from({ length: n + 1 }, (_, i) => { const k = i / n, u = 1 - k; return [u * u * p0[0] + 2 * u * k * c[0] + k * k * p1[0], u * u * p0[1] + 2 * u * k * c[1] + k * k * p1[1]]; });
export const rrect = (x, y, w, h, r) => [[x + r, y], [x + w - r, y], ...arc(x + w - r, y + r, r, -Math.PI / 2, 0, 6), [x + w, y + h - r], ...arc(x + w - r, y + h - r, r, 0, Math.PI / 2, 6),
  [x + r, y + h], ...arc(x + r, y + h - r, r, Math.PI / 2, Math.PI, 6), [x, y + r], ...arc(x + r, y + r, r, Math.PI, Math.PI * 1.5, 6), [x + r, y]];
export const rect = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h], [x, y]];
export const close = (pts) => [...pts, pts[0]];
/** a vessel wall: down the left, round corner, across the bottom, round corner, up the right */
export const U = (x0, x1, top, bot, r) => [[x0, top], [x0, bot - r], ...arc(x0 + r, bot - r, r, Math.PI, Math.PI / 2, 8), [x1 - r, bot], ...arc(x1 - r, bot - r, r, Math.PI / 2, 0, 8), [x1, top]];
export const path2d = (...polys) => { const p = new Path2D(); for (const pts of polys) { p.moveTo(...pts[0]); for (const q of pts.slice(1)) p.lineTo(...q); p.closePath(); } return p; };
/** a wall section = outer outline + inner outline reversed (for hatch) */
export const section = (outer, inner) => path2d([...outer, ...inner.slice().reverse()]);

// ── drawing ──
/** the plotter pen: draw a polyline up to fraction p (0..1) with a glowing nib at the tip */
export function pen(pts, p, { w = 4, col, nib = true, dash = null, off = 0 } = {}) {
  col = col || C.ink; if (p <= 0 || pts.length < 2) return; const seg = []; let total = 0;
  for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); total += d; }
  let left = total * clamp(p); ctx.beginPath(); ctx.moveTo(...pts[0]); let tip = pts[0];
  for (let i = 1; i < pts.length && left > 0; i++) { const k = Math.min(1, left / seg[i - 1]); tip = [lerp(pts[i - 1][0], pts[i][0], k), lerp(pts[i - 1][1], pts[i][1], k)]; ctx.lineTo(...tip); left -= seg[i - 1]; }
  ctx.save(); if (C.glow) { ctx.shadowColor = col; ctx.shadowBlur = C.glow; } ctx.strokeStyle = col; ctx.lineWidth = w * C.lw; ctx.lineJoin = ctx.lineCap = 'round';
  ctx.setLineDash(dash || []); ctx.lineDashOffset = off; ctx.stroke(); ctx.restore();
  if (nib && p < 1) { ctx.save(); ctx.shadowColor = C.nib; ctx.shadowBlur = 24; ctx.fillStyle = C.name === 'classic' || C.glow ? '#ffffff' : C.ink; ctx.beginPath(); ctx.arc(tip[0], tip[1], w * 1.6, 0, 7); ctx.fill(); ctx.restore(); }
}
/** several polylines drawn one after another over the same progress p */
export function pens(list, p, opts) { const n = list.length; list.forEach((pts, i) => pen(pts, clamp(p * n - i), opts)); }
export function txt(s, x, y, size, col, align = 'left', weight = 700) { ctx.font = `${weight} ${size}px ${C.font}`; ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillStyle = col || C.ink; ctx.fillText(s, x, y); }
export const typed = (s, t, t0, cps = 28) => s.slice(0, Math.max(0, Math.floor((t - t0) * cps)));
export function dot(x, y, r, col) { ctx.fillStyle = col || C.ink; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
export function arrow(x0, y0, x1, y1, p, col, w = 4) {
  if (p <= 0) return; col = col || C.ink; const x = lerp(x0, x1, p), y = lerp(y0, y1, p); pen([[x0, y0], [x, y]], 1, { w, col, nib: false });
  const a = Math.atan2(y1 - y0, x1 - x0), h = 16; ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - Math.cos(a - 0.45) * h, y - Math.sin(a - 0.45) * h); ctx.lineTo(x - Math.cos(a + 0.45) * h, y - Math.sin(a + 0.45) * h); ctx.closePath(); ctx.fill();
}
/** leader-line callout: a dot on the part, an elbow, a boxed label that types itself. box at [bx, by]; it grows right of bx (or left when bx < ax) */
export function callout(t, t0, [ax, ay], [bx, by], label, col, size = 34) {
  if (t < t0) return; col = col || C.ink; const p = prog(t, t0, 0.3); dot(ax, ay, 7 * eob(p * 2), col);
  pen(Math.abs(bx - ax) > 1 ? [[ax, ay], [bx, ay], [bx, by]] : [[ax, ay], [bx, by]], p, { w: 3, col });
  if (p < 1) return; ctx.font = `700 ${size}px ${C.font}`; const tw = ctx.measureText(label).width + size * 0.8, x0 = bx >= ax ? bx : bx - tw;
  ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.strokeRect(x0, by - size * 0.82, tw, size * 1.64); txt(typed(label, t, t0 + 0.3, 40), x0 + size * 0.4, by + 1, size, col);
}
/** 45° section hatching inside a clip path, fading in with a */
export function hatch(clip, x0, y0, x1, y1, a = 1, gap = 13) {
  if (a <= 0) return; ctx.save(); ctx.clip(clip, 'evenodd'); ctx.globalAlpha *= a; ctx.strokeStyle = C.ink; ctx.lineWidth = 2;
  for (let k = x0 - (y1 - y0); k < x1; k += gap) { ctx.beginPath(); ctx.moveTo(k, y1); ctx.lineTo(k + (y1 - y0), y0); ctx.stroke(); } ctx.restore();
}
/** a soft wash of ink inside a polygon (water, liquid) */
export function wash(pts, a = 0.12) { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = C.ink; ctx.beginPath(); ctx.moveTo(...pts[0]); pts.forEach((q) => ctx.lineTo(...q)); ctx.closePath(); ctx.fill(); ctx.restore(); }
/** a dimension line with end ticks and a centred label */
export function dim(x0, y0, x1, y1, p, label, col) {
  col = col || C.ink; pen([[x0, y0], [x1, y1]], p, { w: 3, col, nib: false }); if (p < 1) return; const a = Math.atan2(y1 - y0, x1 - x0) + Math.PI / 2, d = 14;
  for (const [x, y] of [[x0, y0], [x1, y1]]) pen([[x - Math.cos(a) * d, y - Math.sin(a) * d], [x + Math.cos(a) * d, y + Math.sin(a) * d]], 1, { w: 3, col, nib: false });
  if (label) { const mx = (x0 + x1) / 2, my = (y0 + y1) / 2; ctx.font = `700 30px ${C.font}`; const tw = ctx.measureText(label).width + 20; ctx.fillStyle = C.paper; ctx.fillRect(mx - tw / 2, my - 22, tw, 44); txt(label, mx, my, 30, col, 'center'); }
}
/** a rubber stamp in the highlight colour: slams in (scale 1.6 → 1) at t0 */
export function stamp(t, t0, text, x, y, size = 64, rot = -0.12) {
  if (t < t0) return; const k = prog(t, t0, 0.18), s = lerp(1.6, 1, eio(k)); ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.globalAlpha *= clamp(k * 3);
  ctx.font = `700 ${size}px ${C.font}`; const tw = ctx.measureText(text).width + size * 0.9, th = size * 1.5; ctx.strokeStyle = C.hi; ctx.lineWidth = size * 0.09;
  ctx.strokeRect(-tw / 2, -th / 2, tw, th); ctx.lineWidth = size * 0.03; ctx.strokeRect(-tw / 2 + size * 0.14, -th / 2 + size * 0.14, tw - size * 0.28, th - size * 0.28); txt(text, 0, 2, size, C.hi, 'center'); ctx.restore();
}
/** thermometer: tube top at (x, y0), h tall, scale cmin..cmax, mercury at `level`; p = how far it is drawn; returns c → y */
export function thermo(x, y0, h, cmin, cmax, level, p, step = 10) {
  const Y = (c) => y0 + h - 20 - (c - cmin) / (cmax - cmin) * (h - 40); if (p <= 0) return Y;
  pen(rrect(x - 18, y0, 36, h, 18), p, { w: 4 }); pen(circle(x, y0 + h + 26, 32, 28), p, { w: 4, nib: false });
  ctx.save(); ctx.globalAlpha *= p; for (let c = cmin; c <= cmax; c += step / 2) { const y = Y(c); ctx.fillStyle = C.ink; ctx.fillRect(x + 20, y - 1, c % step ? 12 : 22, 3); if (c % step === 0) txt(String(c), x + 48, y, 20, C.ink, 'left', 500); } ctx.restore();
  const lv = clamp(level, cmin, cmax); dot(x, y0 + h + 26, 22 * p, C.hi); if (p > 0.5) { ctx.fillStyle = C.hi; ctx.fillRect(x - 8, Y(lv), 16, y0 + h + 26 - Y(lv)); }
  return Y;
}
/** round gauge: value 0..1 over a 240° sweep, `ticks` labels around it */
export function gauge(cx, cy, r, v, p, ticks = ['0', '1', '2'], unit = 'BAR') {
  if (p <= 0) return; pen(circle(cx, cy, r, 40), p, { w: 5 }); pen(circle(cx, cy, r - 12, 40), p, { w: 2, nib: false });
  const A0 = Math.PI * 0.75, A1 = Math.PI * 2.25, ang = (k) => lerp(A0, A1, k);
  ctx.save(); ctx.globalAlpha *= p; for (let i = 0; i <= 20; i++) { const a = ang(i / 20), l = i % 10 ? 10 : 20; pen([[cx + Math.cos(a) * (r - 14), cy + Math.sin(a) * (r - 14)], [cx + Math.cos(a) * (r - 14 - l), cy + Math.sin(a) * (r - 14 - l)]], 1, { w: 3, nib: false }); }
  ticks.forEach((s, i) => { const a = ang(i / (ticks.length - 1)); txt(s, cx + Math.cos(a) * (r - 50), cy + Math.sin(a) * (r - 50), 22, C.ink, 'center', 700); });
  txt(unit, cx, cy + r * 0.45, 18, C.ink, 'center', 500); ctx.restore();
  if (p > 0.6) { const a = ang(clamp(v)); pen([[cx, cy], [cx + Math.cos(a) * (r - 24), cy + Math.sin(a) * (r - 24)]], 1, { w: 5, col: C.hi, nib: false }); dot(cx, cy, 9, C.hi); }
}

// ── the sheet: paper + grain + grid, border with zone letters/numbers, title block ──
let GRAIN = null;
export function paper(x0, y0, x1, y1) {
  if (!GRAIN) { GRAIN = document.createElement('canvas'); GRAIN.width = GRAIN.height = 900; const g = GRAIN.getContext('2d'); g.fillStyle = C.paper; g.fillRect(0, 0, 900, 900);
    for (let i = 0; i < 9000; i++) { g.fillStyle = rnd(i) < 0.5 ? `rgba(${C.grain[0]},0.035)` : `rgba(${C.grain[1]},0.06)`; g.fillRect(rnd(i + 0.3) * 900, rnd(i + 0.7) * 900, 2, 2); }
    if (C.stains) for (let i = 0; i < 8; i++) { const x = rnd(i + 300) * 900, y = rnd(i + 301) * 900, r = 80 + rnd(i + 302) * 200, gr = g.createRadialGradient(x, y, r * 0.2, x, y, r);
      gr.addColorStop(0, `rgba(${C.grain[1]},0.10)`); gr.addColorStop(1, `rgba(${C.grain[1]},0)`); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
    for (let i = 0; i < 14; i++) { g.strokeStyle = `rgba(${C.grain[0]},0.025)`; g.lineWidth = 1; g.beginPath(); const y = rnd(i + 50) * 900; g.moveTo(0, y); g.lineTo(900, y + (rnd(i + 51) - 0.5) * 30); g.stroke(); } }
  ctx.save(); ctx.fillStyle = ctx.createPattern(GRAIN, 'repeat'); ctx.fillRect(x0, y0, x1 - x0, y1 - y0); ctx.restore();
  if (C.grid) { for (let x = Math.ceil(x0 / 30) * 30; x <= x1; x += 30) { ctx.fillStyle = `rgba(${C.grid},${C.gridA[x % 150 === 0 ? 1 : 0]})`; ctx.fillRect(x, y0, x % 150 === 0 ? 2 : 1, y1 - y0); }
    for (let y = Math.ceil(y0 / 30) * 30; y <= y1; y += 30) { ctx.fillStyle = `rgba(${C.grid},${C.gridA[y % 150 === 0 ? 1 : 0]})`; ctx.fillRect(x0, y, x1 - x0, y % 150 === 0 ? 2 : 1); } }
}
/** drawing border (double line) with zone letters across the top and numbers down the side; draws on from t0 */
export function border(t, t0, x0, y0, x1, y1) {
  const p = prog(t, t0, 0.9); pen(close([[x0, y0], [x1, y0], [x1, y1], [x0, y1]]), p, { w: 5, nib: false }); pen(close([[x0 + 16, y0 + 16], [x1 - 16, y0 + 16], [x1 - 16, y1 - 16], [x0 + 16, y1 - 16]]), p, { w: 2, nib: false });
  if (p < 1) return; ctx.fillStyle = C.ink; const zw = (x1 - x0 - 32) / 8, zh = 122;
  for (let i = 0; i < 8; i++) { ctx.fillRect(x0 + 16 + (i + 1) * zw, y0, 2, 16); txt(String.fromCharCode(65 + i), x0 + 16 + (i + 0.5) * zw, y0 + 8, 14, C.ink, 'center', 500); }
  for (let i = 0, y = y0 + 16; y + zh < y1; i++, y += zh) { ctx.fillRect(x0, y + zh, 16, 2); txt(String(i + 1), x0 + 8, y + zh / 2, 14, C.ink, 'center', 500); }
}
/** title block: a ruled box with lines of text (first line bold) */
export function titleBlock(t, t0, x, y, w, rows) {
  const k = prog(t, t0, 0.6); if (k <= 0) return; ctx.save(); ctx.globalAlpha *= k; ctx.strokeStyle = C.ink; ctx.lineWidth = 3; const rh = 46; ctx.strokeRect(x, y, w, rh * rows.length);
  rows.forEach((r, i) => { if (i) { ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, y + i * rh); ctx.lineTo(x + w, y + i * rh); ctx.stroke(); }
    const cells = Array.isArray(r) ? r : [r]; cells.forEach((c, j) => { const cw = w / cells.length; if (j) { ctx.beginPath(); ctx.moveTo(x + j * cw, y + i * rh); ctx.lineTo(x + j * cw, y + (i + 1) * rh); ctx.stroke(); } txt(c, x + j * cw + 14, y + i * rh + rh / 2, i ? 20 : 22, C.ink, 'left', i ? 500 : 700); }); });
  ctx.restore();
}
/** figure label: "FIG. 2  BOILING POINT" typed, with an underline */
export function figLabel(t, t0, x, y, s, align = 'left') {
  if (t < t0) return; txt(typed(s, t, t0, 36), x, y, 30, C.ink, align, 700); ctx.font = `700 30px ${C.font}`; const w = ctx.measureText(s).width;
  const x0 = align === 'center' ? x - w / 2 : x; pen([[x0, y + 26], [x0 + w, y + 26]], prog(t, t0 + 0.2, 0.4), { w: 3, nib: false });
}

// ── camera: keys [[t, [cx, cy, zoom]], ...] over the sheet; shake = [dx, dy] ──
export function view(t, keys, [sx, sy] = [0, 0]) { const [cx, cy, z] = keyed(t, keys); ctx.setTransform(z, 0, 0, z, W / 2 - cx * z + sx, H / 2 - cy * z + sy); return { cx, cy, z }; }
export function screen() { ctx.setTransform(1, 0, 0, 1, 0, 0); }
export function vignette() { screen(); const vg = ctx.createRadialGradient(540, 960, 600, 540, 960, 1250); vg.addColorStop(0, `rgba(${C.vig},0)`); vg.addColorStop(1, `rgba(${C.vig},0.45)`); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H); }

// ── captions: a short chunk (≤ ~14 characters, breaks at punctuation) on a plate, the spoken word in the highlight colour ──
let CH = [];
export function buildCaptions(script) {
  CH = []; script.lines.forEach((ln, i) => { const toks = (ln.caps || ln.text).split(/\s+/).filter(Boolean), ws = T.words.filter((w) => w.line === i); let cur = [];
    toks.forEach((tk, k) => { const wd = ws[Math.min(k, ws.length - 1)], w = { text: tk.replace(/[*|]/g, '').toUpperCase(), key: tk.includes('*'), s: wd.s, e: wd.e };
      cur.push(w); const len = cur.map((x) => x.text).join(' ').length; if (len >= 14 || /[.,?!:]$/.test(tk) || tk.endsWith('|') || k === toks.length - 1) { CH.push(cur); cur = []; } }); });
  CH.forEach((c, i) => { c.s = c[0].s - 0.05; c.e = i < CH.length - 1 ? Math.min(CH[i + 1][0].s - 0.05, c[c.length - 1].e + 1.2) : T.dur; });
}
export function caption(t, y = 1700) {
  screen(); const c = CH.find((x) => t >= x.s && t < x.e); if (!c) return; ctx.font = `700 58px ${C.font}`; const sp = ctx.measureText(' ').width;
  const ws = c.map((w) => ctx.measureText(w.text).width), tw = ws.reduce((a, b) => a + b, 0) + sp * (c.length - 1); let x = 540 - tw / 2; const pop = eob(prog(t, c.s, 0.15));
  ctx.save(); ctx.translate(540, y); ctx.scale(pop, pop); ctx.translate(-540, -y);
  ctx.fillStyle = C.plate; ctx.fillRect(540 - tw / 2 - 30, y - 50, tw + 60, 100); ctx.strokeStyle = C.ink; ctx.lineWidth = 3; ctx.strokeRect(540 - tw / 2 - 30, y - 50, tw + 60, 100);
  c.forEach((w, i) => { const on = t >= w.s && t < w.e + 0.15; txt(w.text, x, y + 2, 58, w.key || on ? C.hi : C.ink, 'left', 700); if (on) { ctx.fillStyle = C.hi; ctx.fillRect(x, y + 34, ws[i], 5); } x += ws[i] + sp; });
  ctx.restore();
}
export const captionList = () => CH.map((c) => ({ s: +c.s.toFixed(3), e: +c.e.toFixed(3), text: c.map((w) => w.text).join(' ') }));
