// Comic engine: canvas, palettes, math, and the comic kit (panels, halftone, balloons, captions, SFX, people, props).
// Every function draws with the shared ctx (set once by main.js). Light comes from the top-left: shadows sit right / low.
export const W = 1080, H = 1920, FPS = 30, TAU = Math.PI * 2;
export let ctx = null;
export function setCtx(c) { ctx = c; }

export const THEMES = {
  golden: { paper: '#F3E6C8', page: '#FFF8E8', ink: '#161214', red: '#E0362C', yellow: '#F7C531', teal: '#2A8C8C', blue: '#2F6FB5', brick: '#B5523B',
            skin: '#F2C4A0', skin2: '#B97A50', sky: '#8CC9E0', grass: '#7DB356', hill: '#4E8C5A', cap: '#F7C531', white: '#FFFDF6', fur: '#C98A4B', burr: '#7A6A2E', hair: '#3B2416', hairF: '#8E3B1F', wood: '#C98A4B' },
  noir:   { paper: '#E9E9E9', page: '#F6F6F6', ink: '#0B0B0B', red: '#D7262E', yellow: '#FFFFFF', teal: '#5A5A5A', blue: '#3A3A3A', brick: '#6A6A6A',
            skin: '#D8D8D8', skin2: '#9A9A9A', sky: '#BDBDBD', grass: '#8F8F8F', hill: '#5F5F5F', cap: '#FFFFFF', white: '#FFFFFF', fur: '#9A9A9A', burr: '#3A3A3A', hair: '#1A1A1A', hairF: '#2A2A2A', wood: '#9A9A9A' },
  // pop-art print: big Ben-Day dots, hard primaries
  pop:    { paper: '#FFE9E9', page: '#FFFFFF', ink: '#0A0A0A', red: '#E8202A', yellow: '#FFE119', teal: '#14A3C7', blue: '#1F4FD1', brick: '#E8202A',
            skin: '#FFD3B8', skin2: '#E8907A', sky: '#7FD3F5', grass: '#3FC24B', hill: '#1F9A4A', cap: '#FFE119', white: '#FFFFFF', fur: '#F29A2E', burr: '#8A6B1F', hair: '#141414', hairF: '#E8202A', wood: '#F29A2E',
            fx: { sp: 24, r: 7, pageDot: [30, 6, 0.22], pageDotCol: '#E8202A', lw: 7 } },
  // 1940s pulp: yellowed paper, faded colours a little off-register
  pulp:   { paper: '#E6D2A2', page: '#F1E2BC', ink: '#2A1D14', red: '#C8462A', yellow: '#E8B046', teal: '#3E7F7A', blue: '#3B5E8C', brick: '#9A4B32',
            skin: '#E8B48A', skin2: '#A8704C', sky: '#9FC2C0', grass: '#8CA35A', hill: '#5E7A4A', cap: '#E8B046', white: '#F6EBD0', fur: '#B5793E', burr: '#6A5A2A', hair: '#3A2616', hairF: '#7E3A1E', wood: '#B5793E',
            fx: { paper: 'aged', misreg: 4, sp: 11 } },
  // Sunday newspaper strip: grey newsprint, soft faded colours, fine dots
  sunday: { paper: '#DCD6C4', page: '#E9E4D6', ink: '#26231F', red: '#D2584A', yellow: '#EBCB6A', teal: '#5E9E98', blue: '#6B8CC0', brick: '#B66C55',
            skin: '#F0C9A8', skin2: '#C49272', sky: '#AFCFDC', grass: '#9DBE7A', hill: '#6E9A6A', cap: '#F3EFE2', white: '#F7F4EA', fur: '#C99A64', burr: '#7E7044', hair: '#4A3626', hairF: '#9A4A2E', wood: '#C99A64',
            fx: { paper: 'news', misreg: 2, sp: 8, r: 2, lw: 5 } },
  // European clear line: flat colours, even lines, cel shadows instead of dots
  clear:  { paper: '#EFEDE4', page: '#FBFAF6', ink: '#1A1A1A', red: '#D9412F', yellow: '#F2C94C', teal: '#3FA39B', blue: '#2F80C8', brick: '#C8693E',
            skin: '#F6CFAE', skin2: '#D9A27E', sky: '#A8D8EC', grass: '#8FC66A', hill: '#5FA06B', cap: '#FFFFFF', white: '#FFFFFF', fur: '#D49A5A', burr: '#8A7A3A', hair: '#3A2A1E', hairF: '#B0502A', wood: '#D49A5A',
            fx: { paper: 'clean', shadeMode: 'cel', lw: 5 } },
  // manga: black and white, grey screentone, one soft red accent
  manga:  { paper: '#F2F2F2', page: '#FFFFFF', ink: '#000000', red: '#E04060', yellow: '#FFFFFF', teal: '#7A7A7A', blue: '#4A4A4A', brick: '#8A8A8A',
            skin: '#FFFFFF', skin2: '#C8C8C8', sky: '#D6D6D6', grass: '#BDBDBD', hill: '#8A8A8A', cap: '#FFFFFF', white: '#FFFFFF', fur: '#CFCFCF', burr: '#5A5A5A', hair: '#111111', hairF: '#222222', wood: '#B0B0B0',
            fx: { paper: 'clean', shadeMode: 'tone', sp: 7, r: 1.9, lw: 5 } },
  // Indian classic comic: warm saturated colours, saffron, an ornate panel border
  katha:  { paper: '#F7E2B8', page: '#FFF3DC', ink: '#2B1408', red: '#C8281E', yellow: '#F5B21E', teal: '#1E8C6E', blue: '#1F4E9C', brick: '#B8461E',
            skin: '#E8A26E', skin2: '#B8703E', sky: '#F6C97A', grass: '#5FAA3A', hill: '#2E7A4A', cap: '#F5B21E', white: '#FFFBEE', fur: '#C9873E', burr: '#7A5A1E', hair: '#1A0E08', hairF: '#1A0E08', wood: '#A8642E',
            fx: { frame: 'ornate', pageDot: [14, 2.2, 0.35], pageDotCol: '#F5B21E' } },
  // neon: dark page, glowing magenta / cyan, light ink
  neon:   { paper: '#15102A', page: '#0D0A1C', ink: '#0B0716', red: '#FF3EA5', yellow: '#FFD23F', teal: '#18E0D0', blue: '#3D6BFF', brick: '#B23A8A',
            skin: '#F2C4D8', skin2: '#B07AA8', sky: '#2A1B5C', grass: '#123A4A', hill: '#1E2A6A', cap: '#1B1238', white: '#F4F0FF', fur: '#9A6AD0', burr: '#4A3A8A', hair: '#1A1030', hairF: '#FF3EA5', wood: '#5A3A9A',
            shadow: '#FF3EA5', capInk: '#F2EEFF', fade: '#000000', fx: { paper: 'dark', glow: 18, glowCol: '#18E0D0', sp: 12, r: 2.6 } },
  // sepia: one brown tone on cream, like a very old print
  sepia:  { paper: '#E4D2B0', page: '#F1E4CC', ink: '#3A2414', red: '#8A3A1E', yellow: '#D9B47A', teal: '#9A7A5A', blue: '#7A5A3E', brick: '#8A5A3A',
            skin: '#E8C9A0', skin2: '#B8946A', sky: '#E4CDA4', grass: '#BFA276', hill: '#94764E', cap: '#EAD6AE', white: '#F7EEDC', fur: '#B08A5E', burr: '#6A4E2E', hair: '#3A2414', hairF: '#5A3A20', wood: '#A8825A',
            fx: { paper: 'aged', sp: 10, r: 2.6 } },
};
// print effects per theme (defaults = the original golden / noir look)
const FX = { sp: 12, r: 3, pageDot: [9, 1.6, 0.5], pageDotCol: null, shadeMode: 'dots', misreg: 0, paper: 'dots', glow: 0, glowCol: null, frame: 'plain', lw: 6 };
export const P = { ...THEMES.golden, fx: { ...FX } };
export const OPT = { heavy: false };
export function setTheme(name = 'golden', opts = {}) { const th = THEMES[name]; if (!th) throw new Error(`unknown theme "${name}": ${Object.keys(THEMES).join(' | ')}`);
  for (const k of Object.keys(P)) delete P[k]; Object.assign(P, th, { name, fx: { ...FX, ...(th.fx || {}) } }); OPT.heavy = opts.ink === 'heavy'; }
const LW = () => (OPT.heavy ? 9 : P.fx.lw);
const glowOn = () => { if (P.fx.glow) { ctx.shadowBlur = P.fx.glow; ctx.shadowColor = P.fx.glowCol || P.ink; } };
const glowOff = () => { ctx.shadowBlur = 0; ctx.shadowColor = 'transparent'; };

// ---------- math ----------
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const seg = (t, a, b) => clamp((t - a) / ((b - a) || 1e-6));
export const eo = (t) => 1 - Math.pow(1 - t, 3);
export const eio = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const eob = (t) => { const c1 = 2.2, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
export const enter = (lt, at, dur = 0.3) => seg(lt, at, at + dur);
export const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
/** a short wiggle that dies out: for impacts (0 before t0) */
export const shake = (t, t0, amp = 10, dur = 0.35) => (t < t0 || t > t0 + dur ? 0 : Math.sin((t - t0) * 70) * amp * (1 - (t - t0) / dur));
export const shade = (hex, k) => { const n = parseInt(hex.slice(1), 16); const c = [n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k)); return '#' + c.map((v) => v.toString(16).padStart(2, '0')).join(''); };

// ---------- print texture ----------
const pats = {};
function dots(color, sp, r) {
  const key = color + sp + r; if (pats[key]) return pats[key];
  const o = document.createElement('canvas'); o.width = o.height = sp; const c = o.getContext('2d');
  c.fillStyle = color; c.beginPath(); c.arc(sp / 2, sp / 2, r, 0, TAU); c.fill();
  c.beginPath(); for (const [x, y] of [[0, 0], [sp, 0], [0, sp], [sp, sp]]) { c.moveTo(x + r * 0.55, y); c.arc(x, y, r * 0.55, 0, TAU); } c.fill();
  return (pats[key] = ctx.createPattern(o, 'repeat'));
}
/** halftone dots over a rect (rotated 15 deg like print) */
export function halftone(x, y, w, h, color, sp = 12, r = 3) {
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); ctx.translate(x + w / 2, y + h / 2); ctx.rotate(0.26); ctx.fillStyle = dots(color, sp, r);
  const m = Math.hypot(w, h); ctx.fillRect(-m, -m, 2 * m, 2 * m); ctx.restore();
}
export function hatch(x, y, w, h, color, gap = 13, lw = 3) {
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.beginPath();
  for (let i = -h; i < w; i += gap) { ctx.moveTo(x + i, y + h); ctx.lineTo(x + i + h, y); } ctx.stroke(); ctx.restore();
}
/** fill + comic shading (halftone, or hatching in heavy ink) right of shadeX / below shadeY + ink outline */
export function shape(path, fill, shadeX = null, shadeY = null) {
  const m = P.fx.misreg; ctx.save(); if (m) ctx.translate(m, m * 0.6); path(); ctx.fillStyle = fill; ctx.fill();   // misreg: the colour plate sits a little off the ink
  if (shadeX !== null || shadeY !== null) {
    ctx.save(); path(); ctx.clip();
    const x0 = shadeX ?? -3000, y0 = shadeY ?? -3000, mode = P.fx.shadeMode;
    if (OPT.heavy) hatch(x0, y0, 6000, 6000, P.ink);
    else if (mode === 'cel') { ctx.fillStyle = shade(fill, -0.16); ctx.fillRect(x0, y0, 6000, 6000); }
    else if (mode === 'tone') halftone(x0, y0, 6000, 6000, shade(fill, -0.55), P.fx.sp, P.fx.r);
    else halftone(x0, y0, 6000, 6000, shade(fill, -0.38), P.fx.sp, P.fx.r);
    ctx.restore();
  }
  ctx.restore();
  const g = P.fx.glow; if (g) { ctx.save(); glowOn(); } path(); ctx.lineWidth = LW(); ctx.strokeStyle = P.ink; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke(); if (g) ctx.restore();
}
export const pth = (fn) => () => { ctx.beginPath(); fn(); };
export const ellP = (x, y, rx, ry, rot = 0) => pth(() => ctx.ellipse(x, y, rx, ry, rot, 0, TAU));
export const polyP = (pts) => pth(() => { ctx.moveTo(...pts[0]); for (const p of pts.slice(1)) ctx.lineTo(...p); ctx.closePath(); });
export function stroke(pts, w = LW(), color = P.ink) { const g = P.fx.glow && color === P.ink; if (g) { ctx.save(); glowOn(); } ctx.beginPath(); ctx.moveTo(...pts[0]); for (const p of pts.slice(1)) ctx.lineTo(...p); ctx.lineWidth = w; ctx.strokeStyle = color; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); if (g) ctx.restore(); }
export function circle(x, y, r, fill) { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = fill; ctx.fill(); }

// ---------- backgrounds ----------
const texs = {};
/** a cached paper texture: 'news' = grey speckle, 'aged' = brown stains + speckle */
function paperTex(kind) {
  const key = kind + P.name; if (texs[key]) return texs[key];
  const o = document.createElement('canvas'); o.width = o.height = 640; const c = o.getContext('2d'), ink = parseInt(shade(P.ink, 0).slice(1), 16), rgb = `${ink >> 16},${(ink >> 8) & 255},${ink & 255}`;
  for (let i = 0; i < 2600; i++) { c.fillStyle = `rgba(${rgb},${0.03 + rnd(i) * 0.08})`; c.fillRect(rnd(i + 0.3) * 640, rnd(i + 0.7) * 640, 1 + rnd(i + 0.9) * 2.2, 1 + rnd(i + 0.5) * 1.6); }
  if (kind === 'aged') for (let i = 0; i < 7; i++) { const x = rnd(i + 40) * 640, y = rnd(i + 41) * 640, r = 40 + rnd(i + 42) * 90, g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, 'rgba(120,80,30,0.05)'); g.addColorStop(1, 'rgba(120,80,30,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); }
  return (texs[key] = ctx.createPattern(o, 'repeat'));
}
export function page() {
  const X = -1200, Y = -1200, WW = W + 2400, HH = H + 2400, f = P.fx; ctx.fillStyle = P.page; ctx.fillRect(X, Y, WW, HH); ctx.save();
  if (f.paper === 'dots') { ctx.globalAlpha = f.pageDot[2]; halftone(X, Y, WW, HH, f.pageDotCol || shade(P.page, -0.06), f.pageDot[0], f.pageDot[1]); }
  else if (f.paper === 'news') { ctx.globalAlpha = 0.35; halftone(X, Y, WW, HH, shade(P.page, -0.12), 6, 1.1); ctx.globalAlpha = 1; ctx.fillStyle = paperTex('news'); ctx.fillRect(X, Y, WW, HH); }
  else if (f.paper === 'aged') { ctx.fillStyle = paperTex('aged'); ctx.fillRect(X, Y, WW, HH); }
  else if (f.paper === 'dark') { ctx.globalAlpha = 0.18; halftone(X, Y, WW, HH, P.teal, 26, 1.6); }
  ctx.restore();
}
export function sunburst(cx, cy, a, b, n = 22, rot = 0, w = 1200, h = 1200) {
  ctx.fillStyle = a; ctx.fillRect(-50, -50, w + 100, h + 100); ctx.fillStyle = b;
  for (let i = 0; i < n; i++) { const t0 = rot + (i * TAU) / n, t1 = t0 + TAU / n / 2; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(t0) * 3000, cy + Math.sin(t0) * 3000); ctx.lineTo(cx + Math.cos(t1) * 3000, cy + Math.sin(t1) * 3000); ctx.closePath(); ctx.fill(); }
}
/** radial speed lines; seed changes them (flicker by passing Math.floor(t * 12)) */
export function speedLines(cx, cy, color, n = 60, r0 = 260, seed = 0) {
  ctx.save(); ctx.fillStyle = color;
  for (let i = 0; i < n; i++) { const k = i + seed * 7, a = (i / n) * TAU + (rnd(k) - 0.5) * 0.06, w = 0.005 + 0.011 * rnd(k + 3), r1 = r0 + 90 * rnd(k + 5);
    ctx.beginPath(); ctx.moveTo(cx + Math.cos(a - w) * 3000, cy + Math.sin(a - w) * 3000); ctx.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1); ctx.lineTo(cx + Math.cos(a + w) * 3000, cy + Math.sin(a + w) * 3000); ctx.fill(); }
  ctx.restore();
}

// ---------- panels ----------
/** a panel that SLAMS in at p 0 → 1 (scale 1.12 → 1 with a tiny overshoot, quick fade). inside(w, h) draws in panel space */
export function panel(x, y, w, h, p, inside) {
  if (p <= 0) return;
  const k = lerp(1.12, 1, eob(clamp(p))); ctx.save(); ctx.globalAlpha = clamp(p * 4);
  ctx.translate(x + w / 2, y + h / 2); ctx.scale(k, k); ctx.translate(-w / 2, -h / 2);
  ctx.fillStyle = P.shadow || P.ink; ctx.fillRect(12, 12, w, h);                           // hard print shadow
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, w, h); ctx.clip(); inside(w, h); ctx.restore();
  ctx.save(); glowOn(); ctx.lineWidth = OPT.heavy ? 12 : P.fx.lw + 3; ctx.strokeStyle = P.ink; ctx.strokeRect(0, 0, w, h); ctx.restore();
  if (P.fx.frame === 'ornate') {                                                           // katha: a red rule + a saffron bead line inside the frame
    ctx.lineWidth = 4; ctx.strokeStyle = P.red; ctx.strokeRect(12, 12, w - 24, h - 24);
    ctx.save(); ctx.setLineDash([1, 16]); ctx.lineCap = 'round'; ctx.lineWidth = 8; ctx.strokeStyle = P.yellow; ctx.strokeRect(24, 24, w - 48, h - 48); ctx.restore();
    for (const [cx, cy] of [[12, 12], [w - 12, 12], [12, h - 12], [w - 12, h - 12]]) { ctx.save(); ctx.translate(cx, cy); ctx.rotate(Math.PI / 4); ctx.fillStyle = P.red; ctx.fillRect(-11, -11, 22, 22); ctx.strokeStyle = P.ink; ctx.lineWidth = 3; ctx.strokeRect(-11, -11, 22, 22); ctx.restore(); }
  }
  ctx.restore();
}

// ---------- lettering ----------
export function wrap(text, font, maxW) {
  ctx.font = font; const out = []; let cur = '';
  for (const w of text.split(' ')) { const t = cur ? cur + ' ' + w : w; if (ctx.measureText(t.replace(/\*/g, '')).width > maxW && cur) { out.push(cur); cur = w; } else cur = t; }
  if (cur) out.push(cur); return out;
}
/** a centred line; '*word' = red */
export function richLine(line, x, y, font, color) {
  ctx.font = font; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  const parts = line.split(' '), sp = ctx.measureText(' ').width, ws = parts.map((p) => ctx.measureText(p.replace('*', '')).width);
  let cx = x - (ws.reduce((a, b) => a + b, 0) + sp * (parts.length - 1)) / 2;
  parts.forEach((p, i) => { ctx.fillStyle = p.startsWith('*') ? P.red : color; ctx.fillText(p.replace('*', ''), cx, y); cx += ws[i] + sp; });
}
/** narration caption box (the subtitle look): yellow, ink border, hard offset shadow, caps lettering */
export function captionBox(text, cx, cy, { maxW = 900, size = 52, p = 1 } = {}) {
  if (p <= 0) return;
  const font = `700 ${size}px "Comic Neue"`, lines = wrap(text.toUpperCase(), font, maxW - 64);
  ctx.font = font; const tw = Math.max(...lines.map((l) => ctx.measureText(l.replace(/\*/g, '')).width)), bw = tw + 64, bh = lines.length * size * 1.12 + 40;
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(-0.012); const k = lerp(0.85, 1, eob(clamp(p))); ctx.scale(k, k); ctx.globalAlpha = clamp(p * 3);
  ctx.fillStyle = P.shadow || P.ink; ctx.fillRect(-bw / 2 + 12, -bh / 2 + 12, bw, bh);
  ctx.fillStyle = P.cap; ctx.fillRect(-bw / 2, -bh / 2, bw, bh); ctx.save(); glowOn(); ctx.lineWidth = LW(); ctx.strokeStyle = P.ink; ctx.strokeRect(-bw / 2, -bh / 2, bw, bh); ctx.restore();
  lines.forEach((l, i) => richLine(l, 0, -bh / 2 + 20 + size * 0.58 + i * size * 1.12, font, P.capInk || P.ink));
  ctx.restore();
}
export function tag(text, x, y, { size = 34, p = 1 } = {}) {
  if (p <= 0) return;
  ctx.save(); ctx.globalAlpha = clamp(p * 3); ctx.translate(lerp(-40, 0, eo(p)), 0);
  ctx.font = `700 ${size}px "Comic Neue"`; const w = ctx.measureText(text).width + 36, h = size + 26;
  ctx.fillStyle = P.cap; ctx.fillRect(x, y, w, h); ctx.lineWidth = LW() - 1; ctx.strokeStyle = P.ink; ctx.strokeRect(x, y, w, h);
  ctx.fillStyle = P.capInk || P.ink; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.fillText(text, x + 18, y + h / 2 + 2); ctx.restore();
}
/** speech balloon (thought: a cloud) with a tail to (tx, ty); pops in with p */
export function balloon(text, cx, cy, tx, ty, { size = 40, maxW = 440, thought = false, p = 1 } = {}) {
  if (p <= 0) return;
  const font = `700 ${size}px "Comic Neue"`, lines = wrap(text.toUpperCase(), font, maxW);
  ctx.font = font; const tw = Math.max(...lines.map((l) => ctx.measureText(l.replace(/\*/g, '')).width)), rx = tw / 2 + 56, ry = (lines.length * size * 1.15) / 2 + 40;
  const k = eob(clamp(p)); ctx.save(); ctx.translate(tx, ty); ctx.scale(k, k); ctx.translate(-tx, -ty); ctx.globalAlpha = clamp(p * 3);
  if (thought) for (const [f, r] of [[0.55, 18], [0.8, 11]]) { ctx.beginPath(); ctx.arc(cx + (tx - cx) * f, cy + (ty - cy) * f, r, 0, TAU); ctx.fillStyle = P.white; ctx.fill(); ctx.lineWidth = LW() - 1; ctx.strokeStyle = P.ink; ctx.stroke(); }
  ctx.beginPath();
  if (thought) { const n = 12; for (let i = 0; i < n; i++) { const a = (i / n) * TAU, bx = cx + Math.cos(a) * rx * 0.86, by = cy + Math.sin(a) * ry * 0.82; ctx.moveTo(bx + 40, by); ctx.arc(bx, by, 40, 0, TAU); } ctx.moveTo(cx + rx * 0.9, cy); ctx.ellipse(cx, cy, rx * 0.9, ry * 0.86, 0, 0, TAU); }
  else { const a = Math.atan2(ty - cy, tx - cx); ctx.ellipse(cx, cy, rx, ry, 0, a + 0.16, a - 0.16 + TAU); ctx.lineTo(tx, ty); ctx.closePath(); }
  ctx.lineWidth = LW() + 6; ctx.strokeStyle = P.ink; ctx.lineJoin = 'round'; ctx.stroke(); ctx.fillStyle = P.white; ctx.fill();
  lines.forEach((l, i) => richLine(l, cx, cy - ((lines.length - 1) * size * 1.15) / 2 + i * size * 1.15 + 3, font, P.ink));
  ctx.restore();
}
/** SFX: a spiky burst + fat outlined letters; p pops it (overshoot), it shakes a little while it lives */
export function sfx(text, x, y, size, rot, fill, burst = P.white, p = 1, lt = 0) {
  if (p <= 0) return;
  const k = eob(clamp(p)) * (1 + 0.03 * Math.sin(lt * 30) * (1 - clamp(p - 1)));
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot + (1 - clamp(p)) * -0.4); ctx.scale(k, k);
  if (burst) { ctx.beginPath(); const n = 18; for (let i = 0; i <= n * 2; i++) { const a = (i / (n * 2)) * TAU, r = i % 2 ? size * 0.95 : size * 1.5 * (0.85 + 0.15 * Math.sin(i * 2.3)); ctx.lineTo(Math.cos(a) * r * 1.45, Math.sin(a) * r * 0.9); } ctx.closePath(); ctx.fillStyle = burst; ctx.fill(); ctx.lineWidth = LW(); ctx.strokeStyle = P.ink; ctx.stroke(); }
  ctx.font = `${size}px Bangers`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.letterSpacing = '2px'; ctx.lineJoin = 'round';
  ctx.fillStyle = P.ink; ctx.fillText(text, size * 0.06, size * 0.07); ctx.lineWidth = size * 0.16; ctx.strokeStyle = P.ink; ctx.strokeText(text, 0, 0);
  ctx.fillStyle = fill; ctx.fillText(text, 0, 0); ctx.letterSpacing = '0px'; ctx.restore();
}

// ---------- characters ----------
/** arm: shoulder (sx, sy), upper angle a (0 = hanging down, + = forward/up toward +x for the right arm), elbow bend b. returns the hand point */
function arm(sx, sy, side, a, b, sleeve) {
  const L1 = 100, L2 = 96, a1 = side * a, a2 = a1 + side * b;
  const ex = sx + Math.sin(a1) * L1, ey = sy + Math.cos(a1) * L1, hx = ex + Math.sin(a2) * L2, hy = ey + Math.cos(a2) * L2;
  for (const w of [44 + LW() * 2, 44]) { ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.lineTo(hx, hy); ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = w > 44 ? P.ink : sleeve; ctx.stroke(); }
  return [hx, hy];
}
/** a comic person, feet at (x, y). s 1 ≈ 640 px tall. Pose (all animatable):
 *  armL / armR: [angle, bend] (0,0 = hanging) · walk: phase in radians (legs swing; 0 = standing) · bob px · lean rad
 *  mood: smile | wow | think | grin | laugh | sad · blink 0..1 · look -1..1 (eyes) · fem · shirt / coat / pants / hair / skin colours
 *  hairStyle: part (default man) | curly | bald | bob (default woman) | bun · glasses · helmet (a space-helmet bubble) · tie · hold(hx, hy) draws in the right hand */
export function person(x, y, s, o = {}) {
  const { fem = false, shirt = P.white, coat = null, pants = P.blue, hair = fem ? P.hairF : P.hair, mood = 'smile', armL = [0.15, 0.1], armR = [0.15, 0.1],
    walk = null, bob = 0, lean = 0, blink = 0, look = 0, tie = !fem, hold = null, p = 1, skin = P.skin, hairStyle = fem ? 'bob' : 'part', glasses = false, helmet = false } = o;
  if (p <= 0) return;
  ctx.save(); ctx.translate(x, y - bob); ctx.rotate(lean); const k = lerp(0.6, 1, eob(clamp(p))); ctx.scale(s * k, s * k); ctx.globalAlpha = clamp(p * 3);
  const body = coat || shirt;
  // legs (walk swings them around the hip)
  for (const sd of [-1, 1]) {
    const sw = walk == null ? 0 : Math.sin(walk + (sd > 0 ? Math.PI : 0)) * 0.35;
    ctx.save(); ctx.translate(sd * 30, -300); ctx.rotate(sw);
    shape(polyP([[-30, -10], [32, -10], [26, 262], [-22, 262]]), pants, sd > 0 ? 0 : 14);
    shape(ellP(10, 278, 46, 22), P.ink); ctx.restore();
  }
  if (hairStyle === 'bob') shape(pth(() => { ctx.moveTo(-74, -560); ctx.bezierCurveTo(-98, -470, -94, -420, -72, -396); ctx.lineTo(72, -396); ctx.bezierCurveTo(94, -420, 98, -470, 74, -560); ctx.closePath(); }), hair, 30);
  // back arm (left) behind the torso
  const hl = arm(-84, -455, -1, armL[0], armL[1], body); shape(ellP(hl[0], hl[1], 24, 26), skin, hl[0] + 6);
  // torso
  shape(pth(() => { ctx.moveTo(-90, -470); ctx.quadraticCurveTo(-96, -380, -70, -292); ctx.lineTo(70, -292); ctx.quadraticCurveTo(96, -380, 90, -470); ctx.quadraticCurveTo(0, -500, -90, -470); ctx.closePath(); }), body, 46);
  shape(polyP([[-72, -300], [72, -300], [74, -282], [-74, -282]]), P.ink);
  if (tie) shape(polyP([[0, -478], [14, -455], [9, -360], [0, -340], [-9, -360], [-14, -455]]), P.red, 4);
  shape(polyP([[-34, -490], [0, -460], [-8, -440], [-44, -470]]), P.white); shape(polyP([[34, -490], [0, -460], [8, -440], [44, -470]]), P.white);
  // head
  shape(polyP([[-22, -510], [22, -510], [20, -470], [-20, -470]]), skin, 0);
  shape(ellP(62, -560, 13, 20), skin);
  shape(pth(() => { ctx.moveTo(-60, -600); ctx.bezierCurveTo(-64, -540, -40, -500, 0, -496); ctx.bezierCurveTo(40, -500, 64, -540, 60, -600); ctx.bezierCurveTo(56, -660, -56, -660, -60, -600); ctx.closePath(); }), skin, 34);
  if (hairStyle === 'bob' || hairStyle === 'bun') {
    if (hairStyle === 'bun') shape(ellP(0, -668, 36, 30), hair, 14);
    shape(pth(() => { ctx.moveTo(-66, -580); ctx.bezierCurveTo(-74, -670, 70, -690, 68, -590); ctx.bezierCurveTo(40, -630, 0, -628, -20, -604); ctx.bezierCurveTo(-36, -620, -50, -600, -66, -580); ctx.closePath(); }), hair, 30);
  } else if (hairStyle === 'curly') { for (let i = 0; i < 9; i++) { const a = Math.PI * (1.05 + (i / 8) * 0.9); shape(ellP(Math.cos(a) * 58, -598 + Math.sin(a) * 48, 24, 22), hair, 30); } }
  else if (hairStyle === 'part') shape(pth(() => { ctx.moveTo(-64, -585); ctx.bezierCurveTo(-72, -668, 60, -690, 66, -598); ctx.lineTo(60, -604); ctx.bezierCurveTo(30, -640, -10, -626, -24, -612); ctx.lineTo(-40, -600); ctx.lineTo(-48, -586); ctx.closePath(); }), hair, 30);
  if (glasses) for (const sd of [-1, 1]) { ctx.beginPath(); ctx.arc(sd * 22 + look * 6, -574, 17, 0, TAU); ctx.lineWidth = 5; ctx.strokeStyle = P.ink; ctx.stroke(); }
  // face
  const lx = look * 6;
  for (const sd of [-1, 1]) {
    const ex = sd * 22 + lx;
    if (blink > 0.5 || mood === 'laugh') { ctx.beginPath(); ctx.arc(ex, -570, 9, 1.15 * Math.PI, 1.85 * Math.PI); ctx.lineWidth = 4.5; ctx.strokeStyle = P.ink; ctx.stroke(); }
    else if (mood === 'wow') { circle(ex, -574, 10, P.white); ctx.lineWidth = 3.5; ctx.strokeStyle = P.ink; ctx.stroke(); circle(ex + lx * 0.3, -574, 4.5, P.ink); }
    else { ctx.beginPath(); ctx.ellipse(ex, -574, 5.5, 8, 0, 0, TAU); ctx.fillStyle = P.ink; ctx.fill(); }
    const by = mood === 'think' ? (sd < 0 ? -600 : -592) : mood === 'wow' || mood === 'laugh' ? -608 : -594;
    if (mood === 'sad') stroke([[sd * 10, -600], [sd * 34, -592]], 5); else stroke([[sd * 10, by + 2], [sd * 34, by - 3]], 5);
    if (fem) stroke([[ex + sd * 6, -580], [ex + sd * 14, -586]], 3);
  }
  stroke([[2 + lx * 0.5, -568], [-6 + lx * 0.5, -544], [4 + lx * 0.5, -540]], 4);
  const mc = fem ? P.red : P.ink;
  if (mood === 'wow') { ctx.beginPath(); ctx.ellipse(2, -524, 11, 14, 0, 0, TAU); ctx.fillStyle = P.ink; ctx.fill(); }
  else if (mood === 'think') stroke([[-14, -524], [14, -528]], 4);
  else if (mood === 'sad') { ctx.beginPath(); ctx.arc(2, -516, 18, 1.2 * Math.PI, 1.8 * Math.PI); ctx.lineWidth = 4.5; ctx.strokeStyle = P.ink; ctx.stroke(); }
  else if (mood === 'laugh') { ctx.beginPath(); ctx.ellipse(2, -530, 22, 18, 0, 0, Math.PI); ctx.closePath(); ctx.fillStyle = P.ink; ctx.fill(); circle(2, -520, 9, P.red); }
  else if (mood === 'grin') { ctx.beginPath(); ctx.arc(2, -540, 24, 0.12 * Math.PI, 0.88 * Math.PI); ctx.closePath(); ctx.fillStyle = P.ink; ctx.fill(); ctx.beginPath(); ctx.arc(2, -540, 24, 0.12 * Math.PI, 0.88 * Math.PI); ctx.closePath(); ctx.save(); ctx.clip(); ctx.fillStyle = P.white; ctx.fillRect(-30, -530, 64, 10); ctx.restore(); }
  else { ctx.beginPath(); ctx.arc(2, -540, 20, 0.25 * Math.PI, 0.75 * Math.PI); ctx.lineWidth = fem ? 6 : 4.5; ctx.strokeStyle = mc; ctx.stroke(); }
  // front arm (right) over the torso, then whatever it holds
  const hr = arm(84, -455, 1, armR[0], armR[1], body); shape(ellP(hr[0], hr[1], 24, 26), skin, hr[0] + 6);
  if (helmet) { ctx.beginPath(); ctx.arc(0, -570, 112, 0, TAU); ctx.fillStyle = 'rgba(200,230,255,0.28)'; ctx.fill(); ctx.lineWidth = LW() + 2; ctx.strokeStyle = P.ink; ctx.stroke();
    ctx.beginPath(); ctx.arc(-40, -620, 40, 3.5, 4.5); ctx.lineWidth = 9; ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.stroke(); shape(pth(() => ctx.roundRect(-70, -470, 140, 26, 12)), P.white, 30); }
  if (hold) hold(hr[0], hr[1]);
  ctx.restore();
}
/** where a person's right hand is, in world space (same pose numbers as person()) */
export function handR(x, y, s, armR, bob = 0) {
  const L1 = 100, L2 = 96, a1 = armR[0], a2 = a1 + armR[1];
  return [x + s * (84 + Math.sin(a1) * L1 + Math.sin(a2) * L2), y - bob + s * (-455 + Math.cos(a1) * L1 + Math.cos(a2) * L2)];
}

// ---------- props ----------
export function burrBall(x, y, r, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.strokeStyle = P.ink; ctx.lineWidth = Math.max(2, r * 0.14);
  for (let i = 0; i < 14; i++) { const a = (i / 14) * TAU; ctx.beginPath(); ctx.moveTo(Math.cos(a) * r * 0.6, Math.sin(a) * r * 0.6); ctx.lineTo(Math.cos(a) * r * 1.45, Math.sin(a) * r * 1.45); ctx.stroke(); }
  ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fillStyle = P.burr; ctx.fill(); ctx.stroke(); ctx.restore();
}
/** a scruffy dog facing right, feet at y. s 1 ≈ 300 px tall. wag = tail phase, hop px, skip = burr indices not drawn */
export const DOG_BURRS = [[-80, -200, 14], [-20, -228, 12], [30, -186, 15], [-130, -150, 11], [70, -130, 12], [-60, -120, 10]];
export function dog(x, y, s, { wag = 0, hop = 0, skip = [], mood = 'happy', p = 1, walk = null, burrs = 1 } = {}) {
  if (p <= 0) return;
  ctx.save(); ctx.translate(x, y - hop); ctx.scale(s, s); ctx.globalAlpha = clamp(p * 3);
  ctx.save(); ctx.translate(-140, -200); ctx.rotate(Math.sin(wag) * 0.35);
  shape(pth(() => { ctx.moveTo(-10, 10); ctx.quadraticCurveTo(-80, -60, -60, -100); ctx.quadraticCurveTo(-40, -50, 6, -14); ctx.closePath(); }), P.fur); ctx.restore();
  for (const [i, lx] of [-115, -70, 60, 100].entries()) { const sw = walk != null ? Math.sin(walk + (i % 2 ? Math.PI : 0) + (i > 1 ? Math.PI : 0)) * 0.4 : hop > 0 ? (i % 2 ? 0.25 : -0.25) : 0; ctx.save(); ctx.translate(lx, -120); ctx.rotate(sw); shape(pth(() => ctx.roundRect(-20, -10, 40, 120 + hop * 0.1, 18)), P.fur, 6); shape(ellP(4, 112, 26, 13), shade(P.fur, -0.35)); ctx.restore(); }
  shape(ellP(-10, -175, 170, 80), P.fur, null, -150);
  shape(pth(() => { ctx.moveTo(90, -205); ctx.quadraticCurveTo(110, -305, 170, -305); ctx.quadraticCurveTo(250, -305, 252, -250); ctx.quadraticCurveTo(250, -210, 196, -204); ctx.quadraticCurveTo(160, -175, 110, -155); ctx.closePath(); }), P.fur, null, -235);
  shape(ellP(252, -252, 16, 12), P.ink);
  if (mood === 'yelp') stroke([[188, -268], [204, -262]], 5); else { ctx.beginPath(); ctx.ellipse(196, -266, 7, 9, 0, 0, TAU); ctx.fillStyle = P.ink; ctx.fill(); }
  shape(pth(() => { ctx.moveTo(140, -295); ctx.quadraticCurveTo(110, -255, 128, -205); ctx.quadraticCurveTo(160, -235, 160, -291); ctx.closePath(); }), shade(P.fur, -0.3));
  if (mood === 'yelp') { ctx.beginPath(); ctx.ellipse(232, -218, 12, 9, 0, 0, TAU); ctx.fillStyle = P.ink; ctx.fill(); } else stroke([[204, -226], [226, -218], [240, -228]], 4);
  DOG_BURRS.forEach(([bx, by, br], i) => { const bp = typeof burrs === 'function' ? burrs(i) : burrs; if (!skip.includes(i) && bp > 0) burrBall(bx, by, br * eob(clamp(bp)), i); });
  ctx.restore();
}
export function workshop(w, h) {
  ctx.fillStyle = P.brick; ctx.fillRect(0, 0, w, h); ctx.strokeStyle = shade(P.brick, -0.35); ctx.lineWidth = 4;
  for (let y = 0; y < h; y += 44) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); for (let x = (y / 44) % 2 ? 0 : 60; x < w; x += 120) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 44); ctx.stroke(); } }
  shape(pth(() => ctx.rect(w - 300, 50, 230, 200)), P.sky); stroke([[w - 185, 50], [w - 185, 250]]); stroke([[w - 300, 150], [w - 70, 150]]);
  shape(pth(() => ctx.rect(-10, h - 130, w + 20, 160)), P.wood, null, h - 90);
}
export function magnifier(cx, cy, r, inside) {
  ctx.save(); ctx.translate(cx, cy);
  shape(pth(() => { ctx.save(); ctx.rotate(-0.75); ctx.roundRect(-26, r * 0.9, 52, r * 1.1, 20); ctx.restore(); }), P.brick, 0);
  ctx.save(); ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.clip(); inside(); ctx.restore();
  ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.lineWidth = 26; ctx.strokeStyle = P.ink; ctx.stroke(); ctx.lineWidth = 14; ctx.strokeStyle = P.yellow; ctx.stroke();
  ctx.beginPath(); ctx.arc(-r * 0.35, -r * 0.4, r * 0.25, 3.6, 4.6); ctx.lineWidth = 10; ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.stroke();
  ctx.restore();
}
/** the burr close-up: spines that grow (g 0..1, staggered) and end in hooks */
export function hooks(g, n = 9) {
  ctx.fillStyle = P.burr; ctx.fillRect(-400, -400, 800, 800); halftone(-400, -400, 800, 800, shade(P.burr, -0.35), 16, 4);
  for (let i = 0; i < n; i++) {
    const gi = eob(seg(g, i * 0.06, i * 0.06 + 0.45)); if (gi <= 0) continue;
    const x = -200 + i * 50, y0 = 240, y1 = lerp(y0, -60 - (i % 3) * 40, gi);
    stroke([[x, y0], [x + 6, y1]], 14, P.ink); stroke([[x, y0], [x + 6, y1]], 7, P.yellow);
    if (gi > 0.6) { ctx.beginPath(); ctx.arc(x + 22, y1, 16, Math.PI, 2.2 * Math.PI); ctx.lineWidth = 14; ctx.strokeStyle = P.ink; ctx.stroke(); ctx.lineWidth = 7; ctx.strokeStyle = P.yellow; ctx.stroke(); }
  }
}
/** a light bulb idea, pops with p, rays spin */
export function bulb(x, y, s, p, lt) {
  if (p <= 0) return; const k = eob(clamp(p)); ctx.save(); ctx.translate(x, y); ctx.scale(s * k, s * k);
  ctx.save(); ctx.rotate(lt * 0.8); for (let i = 0; i < 10; i++) { ctx.rotate(TAU / 10); stroke([[0, -110], [0, -150]], 10, P.ink); stroke([[0, -110], [0, -150]], 4, P.yellow); } ctx.restore();
  shape(pth(() => ctx.arc(0, -10, 72, 0, TAU)), P.yellow, 20);
  shape(pth(() => ctx.rect(-30, 56, 60, 44)), P.paper, 10); stroke([[-30, 72], [30, 72]], 4); stroke([[-30, 86], [30, 86]], 4);
  stroke([[-20, 10], [-8, -22], [4, 10], [16, -22]], 5);
  ctx.restore();
}
/** two fabric strips: hooks (top, yellow, hooks pointing down) and loops (bottom, red) that press together at m 0 -> 1 */
export function strips(cx, cy, m) {
  const g = lerp(130, 16, eio(clamp(m))), w = 560, n = 12;
  shape(pth(() => ctx.rect(cx - w / 2, cy - g - 90, w, 90)), P.yellow, null, cy - g - 40);
  shape(pth(() => ctx.rect(cx - w / 2, cy + g, w, 90)), P.red, null, cy + g + 50);
  for (let i = 0; i < n; i++) {
    const x = cx - w / 2 + 26 + i * ((w - 52) / (n - 1));
    ctx.beginPath(); ctx.ellipse(x + 10, cy + g - 16, 12, 20, 0, Math.PI * 1.05, Math.PI * 2.95); ctx.lineWidth = 5; ctx.strokeStyle = P.ink; ctx.stroke();
    stroke([[x, cy - g], [x, cy - g + 30]], 5); ctx.beginPath(); ctx.arc(x + 8, cy - g + 30, 8, 0, Math.PI); ctx.lineWidth = 5; ctx.strokeStyle = P.ink; ctx.stroke();
  }
}
/** a big comic title on the page: Bangers, ink outline + offset shadow. '*LINE' = yellow on red outline. p pops it */
export function title(lines, cx, y, size, p = 1) {
  if (p <= 0) return; const k = eob(clamp(p));
  ctx.save(); ctx.translate(cx, y); ctx.scale(k, k); ctx.globalAlpha = clamp(p * 3); ctx.font = `${size}px Bangers`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.letterSpacing = '3px'; ctx.lineJoin = 'round';
  lines.forEach((l, i) => { const hi = l.startsWith('*'), tx = l.replace('*', ''), yy = i * size * 0.98;
    ctx.fillStyle = P.ink; ctx.fillText(tx, 8, yy + 8); ctx.lineWidth = size * 0.13; ctx.strokeStyle = P.ink; ctx.strokeText(tx, 0, yy); ctx.fillStyle = hi ? P.yellow : P.red; ctx.fillText(tx, 0, yy); });
  ctx.letterSpacing = '0px'; ctx.restore();
}

// ---------- scenery ----------
/** the Alps: sky, far peaks with snow, a near hill. pan = parallax shift (px) */
export function alps(w, h, pan = 0) {
  ctx.fillStyle = P.sky; ctx.fillRect(0, 0, w, h); halftone(0, 0, w, h * 0.55, shade(P.sky, 0.25), 18, 5);
  circle(w - 170 - pan * 0.1, 140, 60, P.yellow); ctx.lineWidth = LW(); ctx.strokeStyle = P.ink; ctx.stroke();
  ctx.save(); ctx.translate(-pan * 0.3, 0);
  for (const [x0, ht] of [[-120, 330], [240, 430], [560, 300], [820, 470], [1160, 360]]) {
    shape(polyP([[x0 - 260, h * 0.72], [x0, h * 0.72 - ht], [x0 + 260, h * 0.72]]), P.hill, x0);
    shape(polyP([[x0 - 70, h * 0.72 - ht + 80], [x0, h * 0.72 - ht], [x0 + 70, h * 0.72 - ht + 80], [x0 + 30, h * 0.72 - ht + 60], [x0, h * 0.72 - ht + 90], [x0 - 30, h * 0.72 - ht + 60]]), P.white);
  }
  ctx.restore(); ctx.save(); ctx.translate(-pan, 0);
  shape(pth(() => { ctx.moveTo(-400, h * 0.7); ctx.quadraticCurveTo(w / 2, h * 0.58, w + 1400, h * 0.68); ctx.lineTo(w + 1400, h + 20); ctx.lineTo(-400, h + 20); ctx.closePath(); }), P.grass, null, h * 0.88);
  for (let i = 0; i < 14; i++) { const fx = -300 + i * 190 + rnd(i) * 80, fy = h * 0.8 + rnd(i + 4) * h * 0.15; stroke([[fx, fy], [fx - 8, fy - 22]], 4); stroke([[fx + 10, fy], [fx + 16, fy - 18]], 4); }
  ctx.restore();
}
/** a home hallway: wallpaper stripes, a door, a coat hook, floorboards */
export function hallway(w, h) {
  ctx.fillStyle = P.paper; ctx.fillRect(0, 0, w, h);
  for (let x = 0; x < w; x += 70) { ctx.fillStyle = shade(P.paper, -0.07); ctx.fillRect(x, 0, 30, h); }
  shape(pth(() => ctx.rect(w - 330, 70, 240, h - 160)), P.brick, w - 210); shape(ellP(w - 120, h * 0.5, 12, 12), P.yellow);
  shape(pth(() => ctx.rect(-10, h - 110, w + 20, 130)), P.wood, null, h - 70);
  for (let x = 60; x < w; x += 160) stroke([[x, h - 110], [x - 20, h + 10]], 4);
}
/** a desk with a brass microscope standing on it. focus 0..1 lifts the eyepiece glint */
export function microscope(x, y, s, glint = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  shape(pth(() => ctx.roundRect(-110, -30, 220, 40, 10)), P.ink);
  shape(pth(() => { ctx.moveTo(40, -30); ctx.quadraticCurveTo(120, -160, 40, -260); ctx.lineTo(10, -240); ctx.quadraticCurveTo(80, -150, 0, -30); ctx.closePath(); }), P.yellow, 60);
  shape(pth(() => ctx.roundRect(-90, -120, 150, 20, 6)), P.ink);
  ctx.save(); ctx.translate(-10, -250); ctx.rotate(-0.35); shape(pth(() => ctx.roundRect(-28, -20, 56, 160, 12)), P.yellow, 6); shape(pth(() => ctx.roundRect(-34, -60, 68, 48, 10)), P.ink); ctx.restore();
  if (glint > 0) { ctx.globalAlpha = clamp(glint); sfxStar(10, -320, 26); ctx.globalAlpha = 1; }
  ctx.restore();
}
function sfxStar(x, y, r) { ctx.beginPath(); for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU, rr = i % 2 ? r * 0.35 : r; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } ctx.closePath(); ctx.fillStyle = P.white; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = P.ink; ctx.stroke(); }
export function desk(x, y, w) { shape(pth(() => ctx.rect(x, y, w, 40)), P.wood, null, y + 24); shape(pth(() => ctx.rect(x + 30, y + 40, 30, 400)), shade(P.wood, -0.2)); shape(pth(() => ctx.rect(x + w - 60, y + 40, 30, 400)), shade(P.wood, -0.2)); }
/** fur fibres (loops) at the top of the magnifier, for the hooks to catch */
export function loopsRow(y, n = 9, catchP = 0) {
  for (let i = 0; i < n; i++) { const x = -200 + i * 50 + 22, dy = lerp(-40, 0, eio(clamp(catchP))); ctx.beginPath(); ctx.ellipse(x, y + dy, 22, 34, 0, 0, TAU); ctx.lineWidth = 12; ctx.strokeStyle = P.ink; ctx.stroke(); ctx.lineWidth = 6; ctx.strokeStyle = P.red; ctx.stroke(); }
}
/** a wall calendar: the big year flips from `from` to `to` (k 0..1), pages fly off */
export function calendar(x, y, s, from, to, k, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  shape(pth(() => ctx.rect(-150, -170, 300, 340)), P.white, 90); shape(pth(() => ctx.rect(-150, -170, 300, 80)), P.red, null, -120);
  for (const sx of [-80, 80]) shape(pth(() => ctx.roundRect(sx - 8, -195, 16, 50, 8)), P.ink);
  const yr = Math.round(lerp(from, to, eio(clamp(k))));
  ctx.font = '120px Bangers'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = P.ink; ctx.fillText(String(yr), 0, 40);
  ctx.font = '700 34px "Comic Neue"'; ctx.fillStyle = P.white; ctx.fillText('YEAR', 0, -130);
  if (k > 0 && k < 1) for (let i = 0; i < 3; i++) { const ph = (t * 3 + i / 3) % 1; ctx.save(); ctx.translate(lerp(0, 260, ph), lerp(-40, -260, ph)); ctx.rotate(ph * 3); ctx.globalAlpha = 1 - ph; shape(pth(() => ctx.rect(-60, -50, 120, 100)), P.white); ctx.restore(); }
  ctx.restore();
}
/** a red-hot infrared lamp on an arm; on 0..1 = how bright it glows */
export function heatLamp(x, y, s, on) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  stroke([[-200, -260], [-40, -120]], 16); stroke([[-200, -260], [-40, -120]], 8, P.teal);
  if (on > 0) { ctx.save(); ctx.globalAlpha = 0.55 * on; ctx.beginPath(); ctx.moveTo(-60, -60); ctx.lineTo(60, -60); ctx.lineTo(200, 260); ctx.lineTo(-200, 260); ctx.closePath(); ctx.fillStyle = P.red; ctx.fill(); ctx.clip(); halftone(-200, -60, 400, 320, P.yellow, 14, 4); ctx.restore(); }
  shape(pth(() => { ctx.moveTo(-90, -60); ctx.quadraticCurveTo(0, -200, 90, -60); ctx.closePath(); }), P.teal, 30);
  shape(ellP(0, -60, 70, 16), on > 0.5 ? P.yellow : P.white);
  ctx.restore();
}
/** a ribbon of nylon tape; g 0..1 grows the hooks along it (left to right) */
export function nylonTape(cx, cy, w, g) {
  shape(pth(() => ctx.rect(cx - w / 2, cy, w, 60)), P.white, null, cy + 36);
  const n = Math.floor(w / 46);
  for (let i = 0; i < n; i++) { const k = eob(seg(g, i / n * 0.7, i / n * 0.7 + 0.3)); if (k <= 0) continue; const x = cx - w / 2 + 24 + i * 46, top = cy - 46 * k;
    stroke([[x, cy], [x, top]], 6); ctx.beginPath(); ctx.arc(x + 9, top, 9, Math.PI, 2.1 * Math.PI); ctx.lineWidth = 6; ctx.strokeStyle = P.ink; ctx.stroke(); }
  ctx.font = '700 30px "Comic Neue"'; ctx.fillStyle = P.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('NYLON', cx, cy + 32);
}
/** a word card: big word + small meaning, slides from `from` (px offset) as p 0 -> 1 */
export function wordCard(word, meaning, x, y, color, p, from = [0, 0], rot = 0, hi = 0) {
  if (p <= 0) return; const k = eo(clamp(p));
  ctx.save(); ctx.translate(x + from[0] * (1 - k), y + from[1] * (1 - k)); ctx.rotate(rot * (1 - k)); ctx.globalAlpha = clamp(p * 3);
  ctx.fillStyle = P.ink; ctx.fillRect(-190 + 10, -90 + 10, 380, 180); shape(pth(() => ctx.rect(-190, -90, 380, 180)), color);
  ctx.font = '86px Bangers'; ctx.textBaseline = 'middle'; ctx.letterSpacing = '2px'; ctx.textAlign = 'left';   // the first `hi` letters in red
  const ww = ctx.measureText(word).width, w1 = ctx.measureText(word.slice(0, hi)).width;
  ctx.fillStyle = P.red; ctx.fillText(word.slice(0, hi), -ww / 2, -18); ctx.fillStyle = P.ink; ctx.fillText(word.slice(hi), -ww / 2 + w1, -18); ctx.letterSpacing = '0px'; ctx.textAlign = 'center';
  ctx.font = '700 34px "Comic Neue"'; ctx.fillText(meaning, 0, 54); ctx.restore();
}
/** a sneaker with a hook-and-loop strap; strap 0..1 closes it */
export function shoe(x, y, s, strap = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  shape(pth(() => { ctx.moveTo(-150, 0); ctx.lineTo(-150, -110); ctx.quadraticCurveTo(-80, -150, -30, -110); ctx.quadraticCurveTo(60, -60, 150, -40); ctx.quadraticCurveTo(170, -10, 150, 0); ctx.closePath(); }), P.blue, 40);
  shape(pth(() => ctx.rect(-158, -14, 320, 28)), P.white);
  ctx.save(); ctx.translate(-70, -90); ctx.rotate(lerp(-1.1, 0.35, eob(clamp(strap)))); shape(pth(() => ctx.roundRect(-20, -18, 150, 36, 10)), P.yellow); ctx.restore();
  ctx.restore();
}
/** a zip-up jacket with velcro cuffs */
export function jacket(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  for (const sd of [-1, 1]) shape(polyP([[sd * 70, -150], [sd * 170, -40], [sd * 140, 60], [sd * 90, -20]]), P.red, sd > 0 ? 100 : null);
  shape(polyP([[-80, -160], [80, -160], [90, 120], [-90, 120]]), P.red, 40);
  stroke([[0, -160], [0, 120]], 6); for (let i = 0; i < 7; i++) stroke([[-8, -140 + i * 38], [8, -140 + i * 38]], 4);
  shape(polyP([[-40, -170], [0, -130], [40, -170], [0, -190]]), P.white);
  for (const sd of [-1, 1]) shape(pth(() => ctx.rect(sd * 155 - 26, 30, 52, 26)), P.yellow);
  ctx.restore();
}
/** THE END: a round burst badge */
export function theEnd(x, y, s, p) {
  if (p <= 0) return; const k = eob(clamp(p));
  ctx.save(); ctx.translate(x, y); ctx.rotate(-0.08 + (1 - clamp(p)) * 0.5); ctx.scale(s * k, s * k);
  ctx.beginPath(); for (let i = 0; i < 40; i++) { const a = (i / 40) * TAU, r = i % 2 ? 150 : 185; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r * 0.8); } ctx.closePath();
  ctx.fillStyle = P.ink; ctx.save(); ctx.translate(10, 10); ctx.fill(); ctx.restore(); ctx.fillStyle = P.red; ctx.fill(); ctx.lineWidth = LW(); ctx.strokeStyle = P.ink; ctx.stroke();
  ctx.font = '96px Bangers'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = 14; ctx.lineJoin = 'round'; ctx.strokeStyle = P.ink; ctx.strokeText('THE END', 0, 4); ctx.fillStyle = P.yellow; ctx.fillText('THE END', 0, 4);
  ctx.restore();
}
/** little laugh marks around a head */
export function laughLines(x, y, t) { for (let i = 0; i < 3; i++) { const a = -2.3 + i * 0.5, j = Math.sin(t * 20 + i) * 4; stroke([[x + Math.cos(a) * (80 + j), y + Math.sin(a) * (80 + j)], [x + Math.cos(a) * (115 + j), y + Math.sin(a) * (115 + j)]], 6); } }
/** a tiny space capsule / rocket badge for "NASA missions" */
export function rocket(x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(0.5);
  for (let i = 0; i < 3; i++) { const f = (t * 4 + i / 3) % 1; circle(0, 150 + f * 140, 26 * (1 - f) + 6, i % 2 ? P.yellow : P.red); }
  shape(pth(() => { ctx.moveTo(0, -170); ctx.quadraticCurveTo(70, -80, 60, 120); ctx.lineTo(-60, 120); ctx.quadraticCurveTo(-70, -80, 0, -170); ctx.closePath(); }), P.white, 20);
  for (const sd of [-1, 1]) shape(polyP([[sd * 58, 40], [sd * 110, 150], [sd * 60, 120]]), P.red);
  shape(pth(() => ctx.arc(0, -40, 34, 0, TAU)), P.sky, 10);
  ctx.restore();
}
/** a fat comic plus sign (Bangers has no "+") */
export function plus(x, y, r, p = 1) {
  if (p <= 0) return; const k = eob(clamp(p)); ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.rotate(0.08);
  shape(polyP([[-r * 0.3, -r], [r * 0.3, -r], [r * 0.3, -r * 0.3], [r, -r * 0.3], [r, r * 0.3], [r * 0.3, r * 0.3], [r * 0.3, r], [-r * 0.3, r], [-r * 0.3, r * 0.3], [-r, r * 0.3], [-r, -r * 0.3], [-r * 0.3, -r * 0.3]]), P.red);
  ctx.restore();
}
