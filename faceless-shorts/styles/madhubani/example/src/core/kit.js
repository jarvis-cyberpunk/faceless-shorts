// Madhubani kit: the theme, the Madhubani hand (double outlines, colour floods, patterns), the motifs and people,
// the painted scroll (paper, panel bands, cartouches), the camera and the captions. shots.js tells the story with it.
import { T } from './timing.js';

export const cv = document.getElementById('cv'), ctx = cv.getContext('2d');
export const W = 1080, H = 1920;
// bharni = bright fills (default) · kachni = line work, red + black hatching · lal = cream lines on a red-oxide wall
export const THEMES = {
  bharni: { paper: '#f1e3c3', ink: '#1b1410', red: '#c8302b', yellow: '#f1b322', green: '#2f8a3f', blue: '#2a4fa2', pink: '#e2598b', orange: '#e8772e',
    skin: '#d98f55', khaki: '#c9a565', mud: '#c98b52', sheet: '#fbf3df', title: '#c8302b', plate: '#fbf1da', mode: 'fill', fiber: '120,80,30' },
  kachni: { paper: '#f2e6cc', ink: '#1b1410', red: '#b8261f', yellow: '#1b1410', green: '#1b1410', blue: '#1b1410', pink: '#b8261f', orange: '#b8261f',
    skin: '#f2e6cc', khaki: '#f2e6cc', mud: '#f2e6cc', sheet: '#fbf3df', title: '#b8261f', plate: '#fbf1da', mode: 'hatch', fiber: '120,80,30' },
  lal: { paper: '#7e1d17', ink: '#f6e6c4', red: '#e8442f', yellow: '#f4c13a', green: '#5fb257', blue: '#4f7fe0', pink: '#ff7fae', orange: '#ff9440',
    skin: '#e0a06a', khaki: '#d9b878', mud: '#a8502e', sheet: '#f3e2bd', title: '#f4c13a', plate: '#5e130f', mode: 'fill', fiber: '20,0,0' },
};
export const C = { ...THEMES.bharni, name: 'bharni' };
export function setTheme(name) { const th = THEMES[name]; if (!th) throw new Error(`theme "${name}": use ${Object.keys(THEMES).join(' | ')}`); Object.assign(C, th, { name }); }

// ── math ──
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k;
export const prog = (t, t0, d) => clamp((t - t0) / d);
export const win = (t, a, b) => t >= a && t < b;
export const eio = (k) => { k = clamp(k); return k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; };
export const eob = (k) => { k = clamp(k); const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2); };
export const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export function keyed(t, keys) { let i = 0; while (i < keys.length - 1 && keys[i + 1][0] <= t) i++; if (i === keys.length - 1 || t < keys[0][0]) return keys[i][1];
  const [t0, a] = keys[i], [t1, b] = keys[i + 1], k = eio((t - t0) / (t1 - t0)); return a.map((v, j) => lerp(v, b[j], k)); }

// ── the Madhubani hand ──
/** a Path2D through the midpoints of pts: soft, hand-drawn curves (closed by default) */
export function smooth(pts, closed = true) {
  const p = new Path2D(), n = pts.length, mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  if (!closed) { p.moveTo(...pts[0]); for (let i = 1; i < n - 1; i++) p.quadraticCurveTo(...pts[i], ...mid(pts[i], pts[i + 1])); p.lineTo(...pts[n - 1]); return p; }
  let m = mid(pts[n - 1], pts[0]); p.moveTo(...m); for (let i = 0; i < n; i++) { m = mid(pts[i], pts[(i + 1) % n]); p.quadraticCurveTo(...pts[i], ...m); } p.closePath(); return p;
}
export const circ = (x, y, r) => { const p = new Path2D(); p.arc(x, y, r, 0, Math.PI * 2); return p; };
export const ellP = (x, y, rx, ry, a = 0) => { const p = new Path2D(); p.ellipse(x, y, rx, ry, a, 0, Math.PI * 2); return p; };
export const rectP = (x, y, w, h) => { const p = new Path2D(); p.rect(x, y, w, h); return p; };
export const poly = (pts) => { const p = new Path2D(); p.moveTo(...pts[0]); pts.slice(1).forEach((q) => p.lineTo(...q)); p.closePath(); return p; };
/** the signature double line: a thick ink stroke with a thin paper line inside it; p draws it on (len = rough length) */
export function outline(path, p, len = 1200, w = 9) {
  if (p <= 0) return; ctx.save(); ctx.lineJoin = ctx.lineCap = 'round'; ctx.setLineDash(p < 1 ? [len * p, len * 2] : []);
  ctx.strokeStyle = C.ink; ctx.lineWidth = w; ctx.stroke(path); ctx.strokeStyle = C.paper; ctx.lineWidth = w * 0.3; ctx.stroke(path); ctx.restore();
}
export function line(path, p, len = 600, w = 5, col) { if (p <= 0) return; ctx.save(); ctx.lineCap = ctx.lineJoin = 'round'; ctx.setLineDash(p < 1 ? [len * p, len * 2] : []); ctx.strokeStyle = col || C.ink; ctx.lineWidth = w; ctx.stroke(path); ctx.restore(); }
/** a thick limb: an ink stroke with a coloured core (arms, legs, stalks) */
export function limb(pts, col, w = 22, p = 1) { if (p <= 0) return; const path = smooth(pts, false); ctx.save(); ctx.lineCap = ctx.lineJoin = 'round'; ctx.globalAlpha *= p;
  ctx.strokeStyle = C.ink; ctx.lineWidth = w + 8; ctx.stroke(path); ctx.strokeStyle = C[col] || col; ctx.lineWidth = w; ctx.stroke(path); ctx.restore(); }
/** colour floods outward from (cx, cy); in kachni the colour becomes fine hatching instead */
export function flood(path, col, p, cx, cy, R) {
  if (p <= 0) return; ctx.save(); ctx.clip(path); ctx.beginPath(); ctx.arc(cx, cy, R * eio(p), 0, 7); ctx.clip();
  if (C.mode === 'fill') { ctx.fillStyle = C[col] || col; ctx.fillRect(cx - R, cy - R, 2 * R, 2 * R); }
  else if (['red', 'pink', 'orange', 'ink'].includes(col)) { ctx.strokeStyle = C[col]; ctx.lineWidth = 2.5; for (let k = -2 * R; k < 2 * R; k += 9) { ctx.beginPath(); ctx.moveTo(cx + k - R, cy + R); ctx.lineTo(cx + k + R, cy - R); ctx.stroke(); } }
  else { ctx.fillStyle = col === 'sheet' ? C.sheet : C.paper; ctx.fillRect(cx - R, cy - R, 2 * R, 2 * R); }   // kachni: other colours stay paper, but opaque
  ctx.restore();
}
/** a pattern inside a shape: 'scales' | 'dots' | 'lines' | 'cross' | 'vlines', drawn on row by row with p */
export function pattern(path, kind, p, x0, y0, x1, y1, gap = 22, col) {
  if (p <= 0) return; ctx.save(); ctx.clip(path); ctx.strokeStyle = ctx.fillStyle = col || C.ink; ctx.lineWidth = 3; ctx.lineCap = 'round';
  if (kind === 'vlines') { const n = Math.ceil((x1 - x0) / gap), show = Math.ceil(n * p); for (let i = 0; i < show; i++) { ctx.beginPath(); ctx.moveTo(x0 + i * gap, y0); ctx.lineTo(x0 + i * gap, y1); ctx.stroke(); } ctx.restore(); return; }
  const rows = Math.ceil((y1 - y0) / gap), show = Math.ceil(rows * p);
  for (let r = 0; r < show; r++) { const y = y0 + r * gap;
    if (kind === 'scales') for (let x = x0 + (r % 2) * gap / 2; x < x1; x += gap) { ctx.beginPath(); ctx.arc(x, y, gap / 2, 0, Math.PI); ctx.stroke(); }
    if (kind === 'dots') for (let x = x0 + (r % 2) * gap / 2; x < x1; x += gap) { ctx.beginPath(); ctx.arc(x, y, 3.2, 0, 7); ctx.fill(); }
    if (kind === 'lines') { ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke(); }
    if (kind === 'cross') { ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y + (x1 - x0)); ctx.moveTo(x1, y); ctx.lineTo(x0, y + (x1 - x0)); ctx.stroke(); } }
  ctx.restore();
}
/** one filled shape in the house style: flood, pattern, double outline. o = { col, pat, gap, patCol, R, cx, cy, len, w } */
export function shape(path, pLine, pFill, o = {}) {
  const { col = 'yellow', pat = null, gap = 22, patCol, R = 300, cx = 0, cy = 0, len = 1000, w = 8, box = [-R, -R, R, R] } = o;
  flood(path, col, pFill, cx, cy, R); if (pat) pattern(path, pat, prog(pFill, 0.4, 0.6), box[0], box[1], box[2], box[3], gap, patCol); outline(path, pLine, len, w);
}
export function txt(s, x, y, size, col, align = 'center') { ctx.font = `${size}px Yatra`; ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillStyle = col || C.ink; ctx.fillText(s, x, y); }
export function txtW(s, size) { ctx.font = `${size}px Yatra`; return ctx.measureText(s).width; }

// ── the scroll: paper, a framed panel with a triangle band, cartouches ──
let PAPER = null;
export function paper(x0, y0, x1, y1) {
  if (!PAPER) { PAPER = document.createElement('canvas'); PAPER.width = 900; PAPER.height = 900; const g = PAPER.getContext('2d'); g.fillStyle = C.paper; g.fillRect(0, 0, 900, 900);
    for (let i = 0; i < 4200; i++) { g.fillStyle = `rgba(${C.fiber},${0.03 + rnd(i) * 0.05})`; g.fillRect(rnd(i + 0.1) * 900, rnd(i + 0.2) * 900, 1 + rnd(i + 0.3) * 3, 1); }
    for (let i = 0; i < 200; i++) { g.strokeStyle = `rgba(${C.fiber},0.07)`; g.lineWidth = 1; g.beginPath(); const x = rnd(i + 7) * 900, y = rnd(i + 8) * 900, a = rnd(i + 9) * 6.3, l = 10 + rnd(i + 3) * 30;
      g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * l / 2 + 6, y + Math.sin(a) * l / 2, x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); } }
  ctx.save(); ctx.fillStyle = ctx.createPattern(PAPER, 'repeat'); ctx.fillRect(x0, y0, x1 - x0, y1 - y0); ctx.restore();
}
/** a panel frame: ink lines + a band of red / yellow triangles running round the rectangle; p draws it on */
export function panel(x0, y0, x1, y1, p, band = 46) {
  if (p <= 0) return; const w = x1 - x0, h = y1 - y0, per = 2 * (w + h), n = Math.round(per / 46), run = per * eio(p);
  const at = (s) => { if (s < w) return [x0 + s, y0, 0]; s -= w; if (s < h) return [x1, y0 + s, Math.PI / 2]; s -= h; if (s < w) return [x1 - s, y1, Math.PI]; s -= w; return [x0, y1 - s, -Math.PI / 2]; };
  for (let k = 0; k < n; k++) { const s0 = (k / n) * per; if (s0 > run) break; const [x, y, a] = at(s0 + per / n / 2), tw = per / n;
    ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(-tw / 2, 0); ctx.lineTo(tw / 2, 0); ctx.lineTo(0, band); ctx.closePath();
    if (C.mode === 'fill') { ctx.fillStyle = k % 2 ? C.red : C.yellow; ctx.fill(); } else if (k % 2) { ctx.fillStyle = C.red; ctx.fill(); }
    ctx.strokeStyle = C.ink; ctx.lineWidth = 3; ctx.stroke(); ctx.restore(); }
  ctx.save(); ctx.strokeStyle = C.ink; ctx.lineCap = 'round';
  for (const [d, lw] of [[0, 8], [band, 6], [band + 12, 3]]) { const pp = new Path2D(); pp.rect(x0 + d, y0 + d, w - 2 * d, h - 2 * d); ctx.setLineDash(p < 1 ? [run * (w + h - 4 * d) / (w + h), per * 2] : []); ctx.lineWidth = lw; ctx.stroke(pp); }
  ctx.restore();
}
/** a label in a double-outlined yellow cartouche that pops in at t0 */
export function cartouche(t, t0, s, x, y, size = 80, rot = -0.03) {
  const k = eob(prog(t, t0, 0.35)); if (k <= 0) return; const tw = txtW(s, size) + size * 0.9, th = size * 1.35; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k);
  const b = new Path2D(); b.roundRect(-tw / 2, -th / 2, tw, th, th * 0.3); flood(b, 'yellow', 1, 0, 0, tw); outline(b, 1, 3000, 9);
  const b2 = new Path2D(); b2.roundRect(-tw / 2 + 12, -th / 2 + 12, tw - 24, th - 24, th * 0.22); line(b2, 1, 3000, 2.5); txt(s, 0, size * 0.06, size, C.mode === 'fill' ? C.red : C.red); ctx.restore();
}

// ── motifs: pLine = outline progress, pFill = colour progress ──
export function fish(x, y, dir, t, pLine, pFill, s = 1, col = 'yellow') {
  if (pLine <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(dir * s, s);
  const wig = (u) => Math.sin(t * 7 - u * 5) * 7 * u, pts = [];
  for (let i = 0; i <= 14; i++) { const u = i / 14; pts.push([110 - 220 * u, -42 * Math.pow(Math.sin(Math.PI * (0.04 + u * 0.92)), 0.8) + wig(u)]); }
  for (let i = 14; i >= 0; i--) { const u = i / 14; pts.push([110 - 220 * u, 42 * Math.pow(Math.sin(Math.PI * (0.04 + u * 0.92)), 0.8) + wig(u)]); }
  const body = smooth(pts), tw = wig(1), tail = smooth([[-104, tw], [-160, -48 + tw], [-140, tw], [-160, 48 + tw]]), fin = smooth([[-10, -38], [-40, -76], [-56, -34]]);
  shape(tail, pLine, pFill, { col: 'red', pat: 'lines', gap: 12, R: 90, cx: -140, cy: tw, box: [-170, -60, -100, 60], len: 360, w: 7 });
  shape(fin, pLine, pFill, { col: 'red', R: 60, cx: -30, cy: -50, len: 160, w: 6 });
  shape(body, pLine, pFill, { col, pat: 'scales', gap: 22, R: 170, cx: 40, cy: 0, box: [-80, -50, 50, 60], len: 520, w: 8 });
  const gill = new Path2D(); gill.arc(70, 0, 34, Math.PI * 0.72, Math.PI * 1.28); line(gill, pLine, 100, 5);
  const eye = circ(84, -6, 13); flood(eye, 'sheet', pFill, 84, -6, 14); outline(eye, pLine, 90, 5); if (pLine >= 1) { ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(88, -6, 6, 0, 7); ctx.fill(); }
  ctx.restore();
}
export function peacock(x, y, t, pLine, pFill, fan, s = 1) {
  if (pLine <= 0) return; ctx.save(); ctx.translate(x, y + Math.sin(t * 2.4) * 4); ctx.scale(s, s);
  const n = 7, f = eob(fan);
  for (let i = 0; i < n; i++) { const a = Math.PI + 0.15 + (i / (n - 1)) * 1.35 * Math.max(0.08, f) - 0.1, len = 205;
    ctx.save(); ctx.translate(-30, -120); ctx.rotate(a); const fe = smooth([[0, -8], [len * 0.55, -18], [len, -30], [len + 36, 0], [len, 30], [len * 0.55, 18], [0, 8]]);
    shape(fe, pLine, pFill, { col: 'green', pat: 'lines', gap: 14, R: len, cx: len * 0.5, cy: 0, box: [0, -40, len, 40], len: 600, w: 6 });
    const e1 = ellP(len + 4, 0, 30, 22), e2 = ellP(len + 6, 0, 16, 12); flood(e1, 'blue', pFill, len, 0, 40); flood(e2, 'yellow', pFill, len, 0, 20); outline(e1, pLine * f, 160, 5); outline(e2, pLine * f, 90, 4); ctx.restore(); }
  const body = smooth([[60, -150], [70, -100], [40, -60], [-20, -50], [-80, -80], [-70, -140], [-10, -180], [40, -200], [52, -260], [66, -300], [92, -304], [96, -286], [76, -276], [72, -230]]);
  shape(body, pLine, pFill, { col: 'blue', pat: 'scales', gap: 20, R: 220, cx: 0, cy: -150, box: [-80, -170, 60, -50], len: 1000, w: 8 });
  const wing = smooth([[30, -120], [-10, -90], [-70, -110], [-30, -150]]); shape(wing, pLine, pFill, { col: 'orange', pat: 'lines', gap: 12, R: 90, cx: -20, cy: -120, box: [-80, -160, 40, -80], len: 260, w: 5 });
  if (pLine >= 0.6) { ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(80, -292, 5, 0, 7); ctx.fill(); for (const [dx, dy] of [[-8, -30], [4, -36], [16, -32]]) { line(smooth([[74, -304], [74 + dx, -304 + dy]], false), 1, 50, 3); ctx.beginPath(); ctx.arc(74 + dx, -304 + dy, 5, 0, 7); ctx.fill(); }
    line(smooth([[96, -290], [116, -286], [96, -282]], false), 1, 60, 4); }
  for (const lx of [-20, 20]) line(smooth([[lx, -52], [lx + 4, 0], [lx + 18, 6]], false), pLine, 80, 5);
  ctx.restore();
}
export function sun(cx, cy, t, pLine, pFill, s = 1, rays = 1, angry = false) {
  if (pLine <= 0) return; ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s); const rot = t * 0.25;
  for (let i = 0; i < 16; i++) { const a = rot + i * Math.PI / 8, r0 = 128, r1 = 128 + 62 * eob(rays) * (1 + 0.08 * Math.sin(t * 5 + i));
    const tri = poly([[Math.cos(a - 0.17) * r0, Math.sin(a - 0.17) * r0], [Math.cos(a) * r1, Math.sin(a) * r1], [Math.cos(a + 0.17) * r0, Math.sin(a + 0.17) * r0]]);
    if (rays > 0.05) { flood(tri, i % 2 ? 'red' : 'orange', pFill, 0, 0, 220); outline(tri, pLine, 200, 5); } }
  const ring = circ(0, 0, 128), face = circ(0, 0, 100);
  flood(ring, 'red', pFill, 0, 0, 130); flood(face, angry ? 'orange' : 'yellow', pFill, 0, 0, 130); pattern(ring, 'dots', prog(pFill, 0.4, 0.6), -130, -130, 130, 130, 14, C.paper);
  outline(ring, pLine, 820, 8); outline(face, pLine, 640, 6);
  if (pLine >= 0.5) { for (const sg of [-1, 1]) { const eye = smooth([[sg * 62, -20], [sg * 40, -34], [sg * 16, -20], [sg * 40, -8]]); flood(eye, 'sheet', 1, sg * 40, -20, 30); outline(eye, 1, 120, 4);
      ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(sg * 40 + Math.sin(t * 1.5) * 4, -20, 7, 0, 7); ctx.fill();
      line(smooth(angry ? [[sg * 68, -54], [sg * 40, -46], [sg * 12, -34]] : [[sg * 66, -46], [sg * 40, -58], [sg * 14, -46]], false), 1, 80, 5); }
    line(smooth([[0, -22], [-6, 18], [6, 24]], false), 1, 70, 4);
    if (angry) line(smooth([[-26, 54], [0, 44], [26, 54]], false), 1, 80, 6); else { const lips = smooth([[-28, 46], [0, 36], [28, 46], [0, 60]]); flood(lips, 'red', 1, 0, 48, 40); outline(lips, 1, 140, 4); } }
  ctx.restore();
}
export function lotus(cx, cy, t, pLine, pFill, s = 1, bloom = 1) {
  if (pLine <= 0) return; ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s); const b = eob(bloom);
  const petal = (a, len, wid) => { const pts = []; for (let i = 0; i <= 12; i++) { const u = i / 12; pts.push([Math.sin(Math.PI * u) * wid * (1 - u * 0.35), -u * len]); } for (let i = 11; i > 0; i--) { const [x, y] = pts[i]; pts.push([-x, y]); }
    const p = new Path2D(); p.addPath(smooth(pts), new DOMMatrix().rotateSelf(a * 180 / Math.PI)); return p; };
  for (const [n, len, wid, col, off] of [[8, 170, 52, 'pink', 0], [8, 120, 40, 'red', Math.PI / 8]]) for (let k = 0; k < n; k++) {
    const p = petal(off + k * Math.PI * 2 / n + (1 - b) * 0.6, len * b, wid * b); shape(p, prog(pLine, k * 0.06, 0.5), pFill, { col, pat: 'lines', gap: 16, R: len, len: 420, w: 7, box: [-len, -len, len, len] }); }
  const c = circ(0, 0, 48 * b); shape(c, pLine, pFill, { col: 'yellow', pat: 'dots', gap: 16, R: 60, len: 320, w: 7, box: [-50, -50, 50, 50] });
  ctx.restore();
}
export function leaf(x, y, a, s, pLine, pFill) { ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(s, s); const lf = smooth([[0, 0], [16, -18], [0, -52], [-16, -18]]);
  shape(lf, pLine, pFill, { col: 'green', R: 50, cy: -24, len: 150, w: 5 }); line(smooth([[0, -4], [0, -44]], false), pLine, 50, 2.5); ctx.restore(); }
/** the tree of life: a trunk and a round crown of leaves */
export function tree(x, y, t, pLine, pFill, s = 1, sway = 0) {
  if (pLine <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(sway); ctx.scale(s, s);
  const trunk = smooth([[-22, 0], [-14, -120], [-30, -230], [30, -230], [14, -120], [22, 0]]); shape(trunk, pLine, pFill, { col: 'mud', pat: 'vlines', gap: 10, R: 260, cy: -100, len: 700, w: 7, box: [-40, -240, 40, 0] });
  for (let r = 0; r < 3; r++) for (let i = 0; i < 9 + r * 3; i++) { const a = -Math.PI / 2 + (i / (9 + r * 3) - 0.5) * (2.6 - r * 0.4), rr = 60 + r * 52;
    leaf(Math.cos(a) * rr * 0.9, -300 + Math.sin(a) * rr * 0.8 + 40, a + Math.PI / 2, 1.1, prog(pLine, 0.3 + r * 0.15, 0.5), pFill); }
  ctx.restore();
}
/** a hut: a mud wall with a dotted pattern, a door, a thatched roof. tilt rotates it on its base */
export function hut(x, y, w, h, pLine, pFill, tilt = 0) {
  if (pLine <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(tilt);
  const wall = rectP(-w / 2, -h, w, h); shape(wall, pLine, pFill, { col: 'yellow', pat: 'dots', gap: 26, R: w, cy: -h / 2, len: 2 * (w + h), w: 8, box: [-w / 2, -h, w / 2, 0] });
  const roof = poly([[-w / 2 - 40, -h], [0, -h - h * 0.75], [w / 2 + 40, -h]]); shape(roof, pLine, pFill, { col: 'red', pat: 'lines', gap: 14, R: w, cy: -h * 1.3, len: 2.4 * w, w: 8, box: [-w, -h * 1.8, w, -h] });
  const door = new Path2D(); door.moveTo(-w * 0.13, 0); door.lineTo(-w * 0.13, -h * 0.5); door.arc(0, -h * 0.5, w * 0.13, Math.PI, 0); door.lineTo(w * 0.13, 0); door.closePath();
  flood(door, 'ink', pFill, 0, -h * 0.3, h); outline(door, pLine, 400, 6);
  const band = rectP(-w / 2, -h * 0.16, w, h * 0.1); shape(band, pLine, pFill, { col: 'green', pat: 'cross', gap: 12, R: w, cy: -h * 0.1, len: 2 * w, w: 4, box: [-w / 2, -h * 0.17, w / 2, -h * 0.05] });
  ctx.restore();
}
/** a jagged crack, seeded, drawn on with p */
export function crack(x0, y0, x1, y1, seed, p, w = 7) { const pts = [[x0, y0]], n = 9;
  for (let i = 1; i < n; i++) { const k = i / n; pts.push([lerp(x0, x1, k) + (rnd(seed + i) - 0.5) * 60, lerp(y0, y1, k) + (rnd(seed + i + 50) - 0.5) * 30]); } pts.push([x1, y1]);
  const path = new Path2D(); path.moveTo(...pts[0]); pts.slice(1).forEach((q) => path.lineTo(...q)); line(path, p, Math.hypot(x1 - x0, y1 - y0) * 1.4, w); }

// ── people, Madhubani style: a profile face with a big frontal eye. x, y = between the feet; height ≈ 520 × s ──
export function person(x, y, t, o = {}) {
  const { kind = 'woman', dir = 1, s = 1, pLine = 1, pFill = 1, walk = null, arm = 0, sari = 'red', blouse = 'yellow', pallu = 'green', child = false, sit = false } = o;
  if (pLine <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(dir * s, s);
  const ph = walk == null ? 0 : walk, sw = walk == null ? 0 : Math.sin(ph), bob = walk == null ? 0 : Math.abs(Math.cos(ph)) * 6; ctx.translate(0, -bob);
  if (kind === 'officer') {
    for (const sg of [-1, 1]) { const a = sg * sw * 0.32; limb([[sg * 10, -240], [sg * 10 + Math.sin(a) * 120, -120], [sg * 10 + Math.sin(a) * 230 + 14, -8]], 'khaki', 24, pFill > 0 ? 1 : 0.0001);
      if (pLine >= 1) { ctx.fillStyle = C.ink; ctx.beginPath(); ctx.ellipse(sg * 10 + Math.sin(a) * 230 + 24, -6, 26, 10, 0, 0, 7); ctx.fill(); } }
    const coat = smooth([[-46, -230], [-52, -330], [-40, -400], [44, -404], [56, -330], [52, -230]]); shape(coat, pLine, pFill, { col: 'khaki', pat: 'vlines', gap: 30, R: 200, cy: -320, len: 520, w: 8, box: [-60, -410, 60, -220] });
    if (pLine >= 1) { for (let i = 0; i < 4; i++) { ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(30, -380 + i * 34, 5, 0, 7); ctx.fill(); } line(smooth([[-50, -262], [54, -262]], false), 1, 120, 7); }
    limb([[20, -392], [40 + sw * 30, -310], [52 + sw * 40, -236]], 'khaki', 20, 1);
  } else {
    if (!sit) { const skirt = smooth([[-46, -262], [48, -262], [70, -150], [112, -18], [-108, -18], [-70, -150]]); shape(skirt, pLine, pFill, { col: sari, pat: 'dots', gap: 26, patCol: C.mode === 'fill' ? C.yellow : C.ink, R: 300, cy: -140, len: 700, w: 8, box: [-120, -270, 120, -60] });
      const hem = poly([[-108, -18], [112, -18], [100, -60], [-96, -60]]); shape(hem, pLine, pFill, { col: 'yellow', pat: 'cross', gap: 14, R: 200, cy: -40, len: 500, w: 6, box: [-110, -62, 110, -18] });
      if (pLine >= 1) for (const fx of [-34, 34]) { ctx.fillStyle = C.ink; ctx.beginPath(); ctx.ellipse(fx + 14, -8, 22, 9, 0, 0, 7); ctx.fill(); } }
    else { const lap = smooth([[-60, -262], [52, -262], [150, -170], [150, -40], [-90, -40], [-110, -150]]); shape(lap, pLine, pFill, { col: sari, pat: 'dots', gap: 26, patCol: C.mode === 'fill' ? C.yellow : C.ink, R: 300, cy: -150, len: 760, w: 8, box: [-120, -270, 160, -40] }); }
    const top = smooth([[-42, -262], [46, -262], [42, -360], [10, -386], [-34, -378]]); shape(top, pLine, pFill, { col: blouse, R: 160, cy: -320, len: 420, w: 8 });
    const drape = poly([[34, -380], [6, -386], [-44, -262], [-12, -262]]); shape(drape, pLine, pFill, { col: pallu, pat: 'dots', gap: 14, R: 160, cy: -320, len: 420, w: 6, box: [-50, -390, 40, -260] });
    limb([[24, -370], [70 + arm * 10, -300 - arm * 40], [96 + arm * 30, -330 - arm * 110]], 'skin', 18, 1);
    if (arm > 0) { line(smooth([[96 + arm * 30, -330 - arm * 110], [150 + arm * 30, -370 - arm * 110]], false), 1, 80, 6); ctx.fillStyle = C.red; ctx.beginPath(); ctx.arc(152 + arm * 30, -371 - arm * 110, 7, 0, 7); ctx.fill(); }
  }
  // neck + head (profile, facing +x)
  const neck = rectP(-8, -420, 22, 36); flood(neck, 'skin', pFill, 0, -400, 40); outline(neck, pLine, 120, 5);
  const face = smooth([[-40, -456], [-30, -492], [10, -508], [32, -486], [40, -462], [58, -446], [42, -436], [46, -426], [38, -414], [36, -402], [10, -396], [-26, -410]]);
  shape(face, pLine, pFill, { col: 'skin', R: 120, cy: -450, len: 460, w: 7 });
  if (kind === 'officer') { const hat = smooth([[-52, -480], [-40, -530], [0, -556], [40, -534], [52, -486]]); shape(hat, pLine, pFill, { col: 'sheet', pat: 'lines', gap: 10, R: 120, cy: -510, len: 320, w: 7, box: [-60, -560, 60, -480] });
    line(smooth([[-74, -478], [72, -478]], false), pLine, 160, 9); if (pLine >= 1) { line(smooth([[30, -428], [48, -424], [60, -416]], false), 1, 60, 6); line(smooth([[30, -428], [18, -424], [10, -414]], false), 1, 60, 6); } }
  else { const hair = smooth([[-44, -446], [-40, -490], [-6, -512], [30, -498], [12, -486], [-14, -474], [-28, -440]]); flood(hair, 'ink', pFill > 0 ? 1 : 0, -10, -480, 80); outline(hair, pLine, 300, 5);
    const bun = circ(-56, -462, 22); flood(bun, 'ink', 1, -56, -462, 30); outline(bun, pLine, 150, 5); if (pFill > 0) { ctx.fillStyle = C.red; ctx.beginPath(); ctx.arc(28, -478, 5, 0, 7); ctx.fill(); }
    const ear = circ(-14, -428, 8); flood(ear, 'yellow', pFill, -14, -428, 10); outline(ear, pLine, 60, 3); }
  if (pLine >= 0.7) { const eye = smooth([[4, -462], [20, -474], [40, -462], [20, -452]]); flood(eye, 'sheet', 1, 20, -462, 30); outline(eye, 1, 100, 4); ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(24, -462, 6, 0, 7); ctx.fill();
    line(smooth([[2, -478], [22, -488], [42, -476]], false), 1, 60, 4); if (kind !== 'officer') { ctx.fillStyle = C.red; ctx.beginPath(); ctx.ellipse(44, -420, 7, 4, 0, 0, 7); ctx.fill(); } }
  if (child) { ctx.save(); ctx.translate(-120, 0); ctx.scale(0.5, 0.5); ctx.restore(); }
  ctx.restore();
}
/** a frontal deity bust inside a halo of dots */
export function deity(cx, cy, t, pLine, pFill, s = 1) {
  if (pLine <= 0) return; ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s);
  const halo = circ(0, -10, 150); shape(halo, pLine, pFill, { col: 'orange', pat: 'dots', gap: 18, patCol: C.mode === 'fill' ? C.yellow : C.ink, R: 160, cy: -10, len: 960, w: 8, box: [-150, -160, 150, 140] });
  const body = smooth([[-120, 150], [-90, 60], [-40, 40], [40, 40], [90, 60], [120, 150]]); shape(body, pLine, pFill, { col: 'blue', pat: 'scales', gap: 22, R: 160, cy: 100, len: 600, w: 8, box: [-120, 40, 120, 150] });
  const face = ellP(0, -30, 62, 76); shape(face, pLine, pFill, { col: 'skin', R: 90, cy: -30, len: 460, w: 7 });
  const crown = poly([[-64, -84], [-60, -150], [-30, -112], [0, -170], [30, -112], [60, -150], [64, -84]]); shape(crown, pLine, pFill, { col: 'yellow', pat: 'dots', gap: 14, R: 120, cy: -120, len: 600, w: 7, box: [-70, -170, 70, -84] });
  if (pLine >= 0.7) { for (const sg of [-1, 1]) { const eye = smooth([[sg * 44, -36], [sg * 24, -50], [sg * 6, -36], [sg * 24, -26]]); flood(eye, 'sheet', 1, sg * 24, -36, 30); outline(eye, 1, 110, 4);
      ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(sg * 24, -37, 6, 0, 7); ctx.fill(); line(smooth([[sg * 48, -60], [sg * 26, -70], [sg * 6, -58]], false), 1, 60, 4);
      const er = circ(sg * 66, -10, 10); flood(er, 'yellow', pFill, sg * 66, -10, 12); outline(er, 1, 70, 4); }
    line(smooth([[0, -40], [-4, -6], [6, 0]], false), 1, 50, 4); const lips = smooth([[-18, 16], [0, 10], [18, 16], [0, 24]]); flood(lips, 'red', 1, 0, 16, 24); outline(lips, 1, 80, 4);
    ctx.fillStyle = C.red; ctx.beginPath(); ctx.arc(0, -66, 6, 0, 7); ctx.fill(); for (let i = 0; i < 9; i++) { ctx.fillStyle = C.mode === 'fill' ? C.yellow : C.ink; ctx.beginPath(); ctx.arc(-56 + i * 14, 52 + Math.sin(i / 8 * Math.PI) * 18, 6, 0, 7); ctx.fill(); } }
  ctx.restore();
}

// ── camera over the scroll: keys [[t, [cx, cy, zoom]]], shake = [dx, dy] ──
export function view(t, keys, [sx, sy] = [0, 0]) { const [cx, cy, z] = keyed(t, keys); ctx.setTransform(z, 0, 0, z, W / 2 - cx * z + sx, H / 2 - cy * z + sy); return { cx, cy, z }; }
export function screen() { ctx.setTransform(1, 0, 0, 1, 0, 0); }
export function vignette() { screen(); const vg = ctx.createRadialGradient(540, 960, 520, 540, 960, 1250); vg.addColorStop(0, 'rgba(50,25,0,0)'); vg.addColorStop(1, C.name === 'lal' ? 'rgba(20,0,0,0.4)' : 'rgba(60,30,0,0.26)'); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H); }

// ── captions: a plate with a double border, chunks of ≤ ~16 characters, the spoken word in the title colour ──
let CH = [];
export function buildCaptions(script) {
  CH = []; script.lines.forEach((ln, i) => { const toks = (ln.caps || ln.text).split(/\s+/).filter(Boolean), ws = T.words.filter((w) => w.line === i); let cur = [];
    toks.forEach((tk, k) => { const wd = ws[Math.min(k, ws.length - 1)]; cur.push({ text: tk.replace(/\*/g, ''), key: tk.includes('*'), s: wd.s, e: wd.e });
      if (cur.map((x) => x.text).join(' ').length >= 16 || /[.,?!।]$/.test(tk) || k === toks.length - 1) { CH.push(cur); cur = []; } }); });
  CH.forEach((c, i) => { c.s = c[0].s - 0.05; c.e = i < CH.length - 1 ? Math.min(CH[i + 1][0].s - 0.05, c[c.length - 1].e + 1.2) : T.dur; });
}
export function caption(t, y = 1730) {
  screen(); const c = CH.find((x) => t >= x.s && t < x.e); if (!c) return; ctx.font = '62px Yatra'; const sp = ctx.measureText(' ').width, ws = c.map((w) => ctx.measureText(w.text).width);
  const tw = ws.reduce((a, b) => a + b, 0) + sp * (c.length - 1), k = eob(prog(t, c.s, 0.18)); let x = 540 - tw / 2;
  ctx.save(); ctx.translate(540, y); ctx.scale(k, k); ctx.rotate(-0.01); ctx.translate(-540, -y);
  ctx.fillStyle = C.plate; ctx.fillRect(540 - tw / 2 - 36, y - 56, tw + 72, 112); ctx.strokeStyle = C.ink; ctx.lineWidth = 7; ctx.strokeRect(540 - tw / 2 - 36, y - 56, tw + 72, 112);
  ctx.lineWidth = 2.5; ctx.strokeRect(540 - tw / 2 - 26, y - 46, tw + 52, 92);
  c.forEach((w, i) => { const on = t >= w.s && t < w.e + 0.15; txt(w.text, x, y + 4, 62, w.key || on ? C.title : C.ink, 'left'); if (on) { ctx.fillStyle = C.title; ctx.fillRect(x, y + 38, ws[i], 5); } x += ws[i] + sp; });
  ctx.restore();
}
export const captionList = () => CH.map((c) => ({ s: +c.s.toFixed(3), e: +c.e.toFixed(3), text: c.map((w) => w.text).join(' ') }));
