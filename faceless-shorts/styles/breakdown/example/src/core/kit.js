// Breakdown engine: the COMPONENT ZOO. Every reusable thing on screen lives here.
// All functions draw immediately with the shared ctx, in 1080x1920 canvas pixels. `p` = entrance progress 0..1
// (0 = not there yet, 1 = settled): pass enter(lt, at) from lib.js so things land on words.
// Look rules: flat fills, 6 px outlines in the ground's ink, a hard offset shadow under cards, no gradients, no blur.
import { ctx, C, TH, acc, W, H, TAU, lerp, clamp, seg, eo, eob, eio, rnd, rr, circle, ell, line, text, textW, head, mono, ground } from './lib.js';

const OUT = 6;           // outline width everywhere
const SHADOW = 10;       // hard shadow drop under cards

// ═════════════════════════ FRAME / TYPE ═════════════════════════
/** the page under a shot: flat ground, plus graph-paper lines in the notebook theme. Drawn by main.js (moves with the camera) */
export function page(dark) {
  const g = ground(dark); ctx.fillStyle = g.bg; ctx.fillRect(-300, -300, W + 600, H + 600);
  if (TH.glow) { const gr = ctx.createRadialGradient(540, 330, 0, 540, 330, 620); gr.addColorStop(0, 'rgba(139,92,246,0.30)'); gr.addColorStop(1, 'rgba(139,92,246,0)'); ctx.fillStyle = gr; ctx.fillRect(-300, -300, W + 600, 1400); }
  if (TH.grid === 'dots') { ctx.fillStyle = dark ? C.gridInk : C.grid; for (let x = 30; x < W; x += 54) for (let y = 30; y < H; y += 54) { ctx.beginPath(); ctx.arc(x, y, 3, 0, TAU); ctx.fill(); } return; }
  if (!TH.grid) return;
  ctx.fillStyle = dark ? C.gridInk : C.grid;
  for (let x = 0; x <= W; x += 60) ctx.fillRect(x - 1, -300, 2, H + 600);
  for (let y = 0; y <= H; y += 60) ctx.fillRect(-300, y - 1, W + 600, 2);
}

/** the series header. "rule" (classic): "SERIES" left, "EP. 02 / TOPIC" right, thin rule.
 *  "tab" (notebook): a folder tab with the series name + a sticky note with the episode. Fixed, drawn by main.js */
export function header(series, episode, dark) {
  const g = ground(dark);
  if (TH.header === 'pill') {
    const name = series.toUpperCase(), tw = textW(name, mono(28, 700), 2) + 56;
    rr(48, 60, tw, 60, 30); ctx.fillStyle = C.accent; ctx.fill(); text(name, 48 + tw / 2, 91, mono(28, 700), C.white, 'center', 2);
    const right = episode.toUpperCase().replace(/\s*\/\s*/, '  ·  '), rw = textW(right, mono(26, 700), 1) + 48;
    rr(1032 - rw, 62, rw, 56, 28); ctx.lineWidth = 3; ctx.strokeStyle = acc(dark); ctx.stroke(); text(right, 1032 - rw / 2, 91, mono(26, 700), acc(dark), 'center', 1);
    return;
  }
  if (TH.header !== 'tab') {
    text(series.toUpperCase(), 56, 92, mono(30, 700), g.fg, 'left', 1);
    text(episode.toUpperCase(), 1024, 92, mono(30, 500), g.fg, 'right', 1);
    ctx.fillStyle = g.fg; ctx.globalAlpha = 0.55; ctx.fillRect(56, 128, 968, 3); ctx.globalAlpha = 1;
    return;
  }
  const name = series.toUpperCase(), tw = textW(name, mono(30, 700), 2) + 64;
  ctx.fillStyle = C.accent; rr(40, 50, tw, 74, [18, 18, 0, 0]); ctx.fill(); ctx.fillRect(40, 120, 760, 6);
  text(name, 40 + tw / 2, 89, mono(30, 700), C.white, 'center', 2);
  const [ep, ...rest] = episode.split('/'), topic = rest.join('/').trim().toUpperCase();
  ctx.save(); ctx.translate(925, 98); ctx.rotate(0.05);
  ctx.fillStyle = C.shadowInk; ctx.globalAlpha = 0.18; ctx.fillRect(-92, -54, 190, 120); ctx.globalAlpha = 1;
  ctx.fillStyle = C.marker; ctx.fillRect(-96, -60, 190, 120);
  ctx.fillStyle = C.white; ctx.globalAlpha = 0.55; ctx.fillRect(-40, -72, 80, 26); ctx.globalAlpha = 1;   // tape
  text(ep.trim().toUpperCase(), -1, -14, head(54), C.ink, 'center', 1);
  if (topic) { ctx.font = mono(20, 700); const f = Math.min(20, 20 * 170 / Math.max(1, ctx.measureText(topic).width)); text(topic, -1, 34, mono(f, 700), C.ink, 'center', 1); }
  ctx.restore();
}
/** small @handle mark, bottom left above the subtitle zone */
export function handle(h, dark) { const g = ground(dark); ctx.globalAlpha = 0.6; text(h.toUpperCase(), 540, 1780, mono(28, 700), g.fg, 'center', 2); ctx.globalAlpha = 1; }

/** the big condensed headline. lines: ['AB MATHS', '*DEKHO'] (a leading * = that line in orange; inline *word = that
 *  word in orange). Lines rise in one after another as p goes 0 → 1. y = centre of the FIRST line. */
export function headline(lines, y, { p = 1, size = 150, dark = false, x = 540, align = 'center', gap = 0.98, maxW = 940 } = {}) {
  const g = ground(dark);
  lines.forEach((ln, k) => {
    const q = eo(seg(p, k * 0.22, k * 0.22 + 0.78)); if (q <= 0) return;
    const whole = ln.startsWith('*') && !ln.slice(1).includes(' *');
    const yy = y + k * size * gap + (1 - q) * 46;
    ctx.font = head(size); ctx.letterSpacing = '1px';
    const fitPx = Math.min(size, size * maxW / Math.max(1, ctx.measureText(ln.replace(/\*/g, '')).width));   // shrink a long line to fit
    ctx.save(); ctx.globalAlpha = q; ctx.font = head(fitPx); ctx.textBaseline = 'middle'; ctx.letterSpacing = '1px';
    if (whole) { ctx.textAlign = align; ctx.fillStyle = acc(dark); ctx.fillText(ln.slice(1), x, yy); }
    else {
      const words = ln.split(' '), sp = ctx.measureText(' ').width, ws = words.map((w) => ctx.measureText(w.replace('*', '')).width);
      const tw = ws.reduce((a, b) => a + b, 0) + sp * (words.length - 1);
      let xx = align === 'center' ? x - tw / 2 : align === 'right' ? x - tw : x;
      ctx.textAlign = 'left';
      words.forEach((w, j) => { ctx.fillStyle = w.startsWith('*') ? acc(dark) : g.fg; ctx.fillText(w.replace('*', ''), xx, yy); xx += ws[j] + sp; });
    }
    ctx.restore();
  });
}
/** a mono label (the small caps under icons, table headers, axis labels) */
export function label(str, x, y, size = 30, color = C.ink, align = 'center', weight = 700) { text(str.toUpperCase(), x, y, mono(size, weight), color, align, 1); }

// ═════════════════════════ CARDS & BADGES ═════════════════════════
/** a card centred at (x, y): flat fill, ink outline, hard shadow under it. Pops in with p. Returns the box. */
export function card(x, y, w, h, { p = 1, dark = false, fill, stroke, r = 22, rot = 0, accent = false } = {}) {
  const g = ground(dark); if (p <= 0) return { x: x - w / 2, y: y - h / 2, w, h };
  const s = lerp(0.82, 1, eob(clamp(p)));
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.globalAlpha = clamp(p * 2.5);
  rr(-w / 2, -h / 2 + SHADOW, w, h, r); ctx.fillStyle = dark || TH.allDark ? C.shadowInk : stroke || g.fg; ctx.fill();
  rr(-w / 2, -h / 2, w, h, r); ctx.fillStyle = fill || (accent ? C.accent : g.card); ctx.fill();
  ctx.lineWidth = OUT; ctx.strokeStyle = stroke || (accent ? (dark ? C.paper : C.ink) : g.fg); ctx.stroke();
  ctx.restore();
  return { x: x - w / 2, y: y - h / 2, w, h };
}
/** rounded pill with mono text. fill/fg default to orange/paper. outline = draw an ink outline */
export function pill(str, x, y, size = 34, { p = 1, fill = C.accent, fg = C.white, outline = null, padX = 0.9 } = {}) {
  if (p <= 0) return;
  ctx.font = mono(size, 700); ctx.letterSpacing = '1px'; const w = ctx.measureText(str.toUpperCase()).width + size * padX * 2, h = size * 1.75;
  const s = lerp(0.6, 1, eob(clamp(p)));
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha = clamp(p * 2.5);
  rr(-w / 2, -h / 2, w, h, h / 2); ctx.fillStyle = fill; ctx.fill(); if (outline) { ctx.lineWidth = 5; ctx.strokeStyle = outline; ctx.stroke(); }
  ctx.restore(); ctx.save(); ctx.globalAlpha = clamp(p * 2.5); ctx.translate(x, y); ctx.scale(s, s);
  text(str.toUpperCase(), 0, 2, mono(size, 700), fg, 'center', 1); ctx.restore();
}

const stampCache = new Map();
/** rubber stamp: orange double border, condensed text, worn speckles. Slams in from big as p goes 0 → 1 */
export function stamp(str, x, y, size = 90, rot = -0.14, p = 1) {
  if (p <= 0) return;
  const key = str + size + C.stamp + TH.headF;
  if (!stampCache.has(key)) {
    const cv = document.createElement('canvas'), c = cv.getContext('2d');
    c.font = head(size); c.letterSpacing = '3px'; const tw = c.measureText(str).width;
    const w = Math.ceil(tw + size * 0.9), h = Math.ceil(size * 1.45); cv.width = w + 20; cv.height = h + 20;
    c.translate(10, 10); c.strokeStyle = C.stamp; c.fillStyle = C.stamp;
    c.lineWidth = size * 0.07; c.beginPath(); c.roundRect(c.lineWidth / 2, c.lineWidth / 2, w - c.lineWidth, h - c.lineWidth, size * 0.14); c.stroke();
    const ins = size * 0.15; c.lineWidth = size * 0.03; c.beginPath(); c.roundRect(ins, ins, w - ins * 2, h - ins * 2, size * 0.08); c.stroke();
    c.font = head(size); c.letterSpacing = '3px'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(str, w / 2, h / 2 + size * 0.04);
    c.globalCompositeOperation = 'destination-out';                       // worn ink: little gaps, seeded so it never flickers
    for (let i = 0; i < 90; i++) { c.beginPath(); c.arc(rnd(i + key.length) * w, rnd(i * 3.1 + 7) * h, 1 + rnd(i * 1.7) * size * 0.035, 0, TAU); c.fill(); }
    stampCache.set(key, cv);
  }
  const cv = stampCache.get(key), s = lerp(2.1, 1, eo(clamp(p)));
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.globalAlpha = clamp(p * 3) * 0.95;
  ctx.drawImage(cv, -cv.width / 2, -cv.height / 2); ctx.restore();
}

/** a check mark drawn stroke by stroke as p goes 0 → 1 */
export function tick(x, y, s = 1, p = 1, color = C.accent) {
  if (p <= 0) return;
  const a = [x - 30 * s, y], b = [x - 8 * s, y + 24 * s], c = [x + 34 * s, y - 26 * s];
  const k = clamp(p * 1.6), pts = k < 0.4 ? [a, [lerp(a[0], b[0], k / 0.4), lerp(a[1], b[1], k / 0.4)]] : [a, b, [lerp(b[0], c[0], (k - 0.4) / 0.6), lerp(b[1], c[1], (k - 0.4) / 0.6)]];
  line(pts, color, 11 * s);
}
/** an X drawn stroke by stroke */
export function cross(x, y, s = 1, p = 1, color = C.accent) {
  if (p <= 0) return; const k = clamp(p * 1.6), r = 32 * s;
  line([[x - r, y - r], [lerp(x - r, x + r, clamp(k * 2)), lerp(y - r, y + r, clamp(k * 2))]], color, 12 * s);
  if (k > 0.5) line([[x + r, y - r], [lerp(x + r, x - r, (k - 0.5) * 2), lerp(y - r, y + r, (k - 0.5) * 2)]], color, 12 * s);
}
/** straight arrow from (x1,y1) to (x2,y2), drawn as p grows */
export function arrow(x1, y1, x2, y2, p = 1, color = C.ink, w = 8) {
  if (p <= 0) return; const k = eo(clamp(p)), x = lerp(x1, x2, k), y = lerp(y1, y2, k), an = Math.atan2(y2 - y1, x2 - x1), hl = w * 3.2;
  line([[x1, y1], [x, y]], color, w);
  line([[x - Math.cos(an - 0.5) * hl, y - Math.sin(an - 0.5) * hl], [x, y], [x - Math.cos(an + 0.5) * hl, y - Math.sin(an + 0.5) * hl]], color, w);
}

// ═════════════════════════ CHARACTERS & ICONS ═════════════════════════
/** a little face (dot eyes with a highlight + mouth). mood: smile | flat | o | worried | grin */
export function face(x, y, r, mood = 'smile', ink = C.onPaper, mouthOnly = false) {
  const ex = r * 0.32, ey = -r * 0.08, er = Math.max(3, r * 0.085);
  if (!mouthOnly) for (const sx of [-1, 1]) { circle(x + sx * ex, y + ey, er, ink); circle(x + sx * ex + er * 0.35, y + ey - er * 0.35, er * 0.3, C.white); }
  ctx.strokeStyle = ink; ctx.lineWidth = Math.max(3, r * 0.07); ctx.lineCap = 'round'; ctx.beginPath();
  const my = y + r * 0.28;
  if (mood === 'smile') ctx.arc(x, my - r * 0.12, r * 0.2, 0.2 * Math.PI, 0.8 * Math.PI);
  else if (mood === 'grin') { ctx.arc(x, my - r * 0.14, r * 0.26, 0.1 * Math.PI, 0.9 * Math.PI); ctx.closePath(); ctx.fillStyle = ink; ctx.fill(); }
  else if (mood === 'o') { ctx.ellipse(x, my, r * 0.09, r * 0.12, 0, 0, TAU); }
  else if (mood === 'worried') ctx.arc(x, my + r * 0.12, r * 0.18, 1.2 * Math.PI, 1.8 * Math.PI);
  else { ctx.moveTo(x - r * 0.15, my); ctx.lineTo(x + r * 0.15, my); }
  ctx.stroke();
  if (mood === 'worried' && !mouthOnly) for (const sx of [-1, 1]) line([[x + sx * ex - r * 0.12, y + ey - r * 0.2 - sx * r * 0.04], [x + sx * ex + r * 0.12, y + ey - r * 0.2 + sx * r * 0.04]], ink, r * 0.05);
}

/** a PERSON, drawn the theme's way: notebook = a "dot" (round body-head, stick arms and legs), classic = a game pawn.
 *  tone: paper | tan | accent | ink. s = 1 → ~230 px tall, (x, y) = where the feet / base stand.
 *  bob = hop height in px, lean = radians, dot = a small mark colour (or null), wave = 0..1 raises the right arm */
export function person(x, y, s = 1, o = {}) { return TH.people === 'dot' ? dotPerson(x, y, s, o) : TH.people === 'mo' ? moPerson(x, y, s, o) : pawnPerson(x, y, s, o); }
export const pawn = person;   // old name, same thing

function dotPerson(x, y, s = 1, { tone = 'paper', mood = 'smile', p = 1, bob = 0, lean = 0, dark = false, dot = null, wave = 0, fem = false } = {}) {
  if (p <= 0) return;
  const fill = { paper: C.white, tan: C.tan, accent: C.accent, ink: C.inkSoft }[tone], edge = dark ? C.paper : C.ink;
  const k = eob(clamp(p)), air = clamp(bob / 30);                                // in the air: knees tuck a little
  ctx.save(); ctx.translate(x, y - bob); ctx.rotate(lean); ctx.scale(s * lerp(0.4, 1, k), s * lerp(0.4, 1, k)); ctx.globalAlpha = clamp(p * 3);
  for (const sd of [-1, 1]) {                                                    // legs + feet
    line([[sd * 26, -80], [sd * (30 + air * 8), lerp(-10, -26, air)]], edge, 13);
    ell(sd * (40 + air * 8), lerp(-8, -24, air), 24, 11, edge);
  }
  line([[-76, -150], [-118, -104]], edge, 13); circle(-120, -100, 11, edge);   // left arm, relaxed
  const ra = lerp(0.75, -0.9, clamp(wave));                                      // right arm: down → up
  const hx = 76 + Math.cos(ra) * 58, hy = -150 + Math.sin(ra) * 58;
  line([[76, -150], [hx, hy]], edge, 13); circle(hx + Math.cos(ra) * 4, hy + Math.sin(ra) * 4, 11, edge);
  ctx.beginPath(); ctx.arc(0, -150, 86, 0, TAU); ctx.fillStyle = fill; ctx.fill(); ctx.lineWidth = OUT; ctx.strokeStyle = edge; ctx.stroke();
  ctx.save(); ctx.beginPath(); ctx.arc(0, -150, 83, 0, TAU); ctx.clip();         // flat lower-shade crescent
  ctx.beginPath(); ctx.arc(14, -126, 86, 0, TAU); ctx.arc(0, -150, 90, 0, TAU, true); ctx.fillStyle = 'rgba(0,0,0,0.07)'; ctx.fill('evenodd'); ctx.restore();
  face(0, -158, 80, mood, tone === 'ink' ? C.paper : C.onPaper);
  if (fem) {                                                                     // a woman: lashes + an accent bow on top
    const fi = tone === 'ink' ? C.paper : C.onPaper, bow = tone === 'accent' ? C.paper : C.accent;
    for (const sd of [-1, 1]) { line([[sd * 31, -166], [sd * 39, -169]], fi, 3.5); line([[sd * 30, -170], [sd * 36, -176]], fi, 3.5); }
    for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * 4, -236); ctx.lineTo(sd * 34, -252); ctx.lineTo(sd * 34, -220); ctx.closePath(); ctx.fillStyle = bow; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = edge; ctx.stroke(); }
    circle(0, -236, 9, bow);
  }
  if (dot) circle(0, -248, 9, dot);
  ctx.restore();
}

function pawnPerson(x, y, s = 1, { tone = 'paper', mood = 'smile', p = 1, bob = 0, lean = 0, dark = false, dot = null } = {}) {
  if (p <= 0) return;
  const fill = { paper: C.white, tan: C.tan, accent: C.accent, ink: C.inkSoft }[tone], edge = dark ? C.paper : C.ink;
  const k = eob(clamp(p));
  ctx.save(); ctx.translate(x, y - bob); ctx.rotate(lean); ctx.scale(s * lerp(0.4, 1, k), s * lerp(0.4, 1, k)); ctx.globalAlpha = clamp(p * 3);
  ctx.lineWidth = OUT; ctx.strokeStyle = edge; ctx.lineJoin = 'round';
  rr(-62, -34, 124, 34, 12); ctx.fillStyle = fill; ctx.fill(); ctx.stroke();                          // base
  ctx.beginPath(); ctx.moveTo(-44, -34); ctx.bezierCurveTo(-36, -80, -22, -110, -20, -128); ctx.lineTo(20, -128);
  ctx.bezierCurveTo(22, -110, 36, -80, 44, -34); ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); ctx.stroke();   // body
  rr(-36, -140, 72, 18, 9); ctx.fillStyle = fill; ctx.fill(); ctx.stroke();                          // collar
  ctx.beginPath(); ctx.arc(0, -184, 48, 0, TAU); ctx.fillStyle = fill; ctx.fill(); ctx.stroke();      // head
  face(0, -182, 48, mood, tone === 'ink' ? C.paper : C.ink);
  if (dot) circle(0, -212, 6, dot);
  ctx.restore();
}

/** a handlebar mustache centred at (x, y), w = full width. curl = how far the tips roll up (0..1) */
export function mustache(x, y, w, color, curl = 1) {
  const h = w / 2;
  ctx.save(); ctx.translate(x, y); ctx.fillStyle = color; ctx.beginPath();
  for (const sd of [-1, 1]) {
    ctx.moveTo(0, -h * 0.08);
    ctx.bezierCurveTo(sd * h * 0.3, -h * 0.34, sd * h * 0.7, -h * 0.3, sd * h * 0.86, -h * 0.04);       // top edge out
    ctx.bezierCurveTo(sd * h * 0.94, h * 0.08, sd * h * 1.06, -h * 0.04 - curl * h * 0.1, sd * h, -h * 0.12 - curl * h * 0.22);   // tip rolls up
    ctx.bezierCurveTo(sd * h * 1.12, curl * h * 0.04, sd * h * 1.0, h * 0.26, sd * h * 0.78, h * 0.22);    // round the curl
    ctx.bezierCurveTo(sd * h * 0.5, h * 0.18, sd * h * 0.2, h * 0.24, 0, h * 0.1);                         // bottom edge back
    ctx.closePath();
  }
  ctx.fill(); ctx.restore();
}

/** MO, the classic theme's mascot: a bean body, a bowler hat with an accent band and a big handlebar mustache.
 *  Same options as person(); the mouth only shows under the mustache for 'o' and 'grin'. */
function moPerson(x, y, s = 1, { tone = 'paper', mood = 'smile', p = 1, bob = 0, lean = 0, dark = false, dot = null, wave = 0, fem = false } = {}) {
  if (p <= 0) return;
  const fill = { paper: C.white, tan: C.tan, accent: C.accent, ink: C.inkSoft }[tone], edge = dark ? C.paper : C.ink;
  const ink = tone === 'ink' ? C.paper : C.ink, k = eob(clamp(p)), air = clamp(bob / 30);
  ctx.save(); ctx.translate(x, y - bob); ctx.rotate(lean); ctx.scale(s * lerp(0.4, 1, k), s * lerp(0.4, 1, k)); ctx.globalAlpha = clamp(p * 3);
  for (const sd of [-1, 1]) {                                                    // short legs + boots
    line([[sd * 24, -60], [sd * (28 + air * 6), lerp(-12, -24, air)]], edge, 12);
    ctx.beginPath(); ctx.ellipse(sd * (38 + air * 6), lerp(-10, -22, air), 26, 12, 0, 0, TAU); ctx.fillStyle = edge; ctx.fill();
  }
  line([[-60, -112], [-100, -72]], edge, 12); circle(-102, -68, 11, edge);        // left arm, relaxed
  const ra = lerp(0.75, -0.9, clamp(wave)), hx = 60 + Math.cos(ra) * 50, hy = -112 + Math.sin(ra) * 50;
  line([[60, -112], [hx, hy]], edge, 12); circle(hx + Math.cos(ra) * 4, hy + Math.sin(ra) * 4, 11, edge);
  rr(-66, -212, 132, 162, 64); ctx.fillStyle = fill; ctx.fill(); ctx.lineWidth = OUT; ctx.strokeStyle = edge; ctx.lineJoin = 'round'; ctx.stroke();   // bean body
  ctx.save(); rr(-63, -209, 126, 156, 61); ctx.clip(); ctx.fillStyle = 'rgba(0,0,0,0.07)'; ctx.fillRect(28, -212, 50, 170); ctx.restore();   // flat side shade
  const ey = -160;
  if (fem) {   // MIA: hair cap with side swoops, a top bun with an accent bow, lashes, cheeks, a visible mouth
    const hair = tone === 'ink' ? C.paper : C.ink, bow = tone === 'accent' ? C.paper : C.accent;
    ctx.save(); rr(-63, -209, 126, 156, 61); ctx.clip();
    ctx.beginPath(); ctx.moveTo(-70, -120); ctx.bezierCurveTo(-72, -230, 72, -230, 70, -120);
    ctx.bezierCurveTo(62, -150, 44, -178, 10, -180); ctx.bezierCurveTo(-4, -168, -40, -172, -58, -146); ctx.lineTo(-70, -120); ctx.fillStyle = hair; ctx.fill(); ctx.restore();
    circle(0, -226, 26, hair); if (dark && tone !== 'ink') { ctx.beginPath(); ctx.arc(0, -226, 26, 0, TAU); ctx.lineWidth = 4; ctx.strokeStyle = edge; ctx.stroke(); }
    for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(0, -206); ctx.lineTo(sd * 26, -218); ctx.lineTo(sd * 26, -194); ctx.closePath(); ctx.fillStyle = bow; ctx.fill(); }
    circle(0, -206, 6, bow);
    for (const sd of [-1, 1]) { circle(sd * 22, ey + 4, 7, ink); circle(sd * 22 + 2.5, ey + 1.5, 2.2, C.white); line([[sd * 28, ey + 2], [sd * 35, ey - 1]], ink, 3); line([[sd * 27, ey - 2], [sd * 32, ey - 8]], ink, 3); circle(sd * 38, ey + 22, 9, C.accentSoft); }
    if (mood === 'worried') for (const sd of [-1, 1]) line([[sd * 32, ey - 10], [sd * 14, ey - 18]], ink, 4);
    face(0, ey + 6, 58, mood === 'grin' || mood === 'o' || mood === 'worried' || mood === 'flat' ? mood : 'smile', ink, true);
    if (dot) circle(0, -262, 7, dot);
    ctx.restore(); return;
  }
  // face: eyes, brows for worried, the mustache, a mouth peeking out below it
  for (const sd of [-1, 1]) { circle(sd * 22, ey, 7, ink); circle(sd * 22 + 2.5, ey - 2.5, 2.2, C.white); }
  if (mood === 'worried') for (const sd of [-1, 1]) line([[sd * 34, ey - 14], [sd * 12, ey - 24]], ink, 5);
  if (mood === 'o') ell(0, -114, 9, 11, ink);
  if (mood === 'grin') { ctx.beginPath(); ctx.arc(0, -122, 18, 0.1 * Math.PI, 0.9 * Math.PI); ctx.closePath(); ctx.fillStyle = ink; ctx.fill(); }
  mustache(0, -132, 104, ink, mood === 'worried' || mood === 'flat' ? 0.2 : 1);
  // bowler hat: dome + brim + accent band (the band goes paper when Mo himself is accent)
  ctx.beginPath(); ctx.ellipse(0, -214, 62, 11, 0, 0, TAU); ctx.fillStyle = C.ink; ctx.fill(); if (dark) { ctx.lineWidth = 4; ctx.strokeStyle = edge; ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(-38, -216); ctx.bezierCurveTo(-40, -266, 40, -266, 38, -216); ctx.closePath(); ctx.fillStyle = C.ink; ctx.fill(); if (dark) ctx.stroke();
  ctx.fillStyle = tone === 'accent' ? C.paper : C.accent; ctx.fillRect(-38, -230, 76, 10);
  if (dot) circle(0, -262, 7, dot);
  ctx.restore();
}

/** a round flat icon with a face (sun, moon, coin, planet…). speck = dotted texture, rays = sun rays */
export function disc(x, y, r, { fill = C.accent, p = 1, mood = 'smile', speck = false, rays = 0, rot = 0, dark = false } = {}) {
  if (p <= 0) return; const k = eob(clamp(p)), edge = dark ? C.paper : C.ink;
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.globalAlpha = clamp(p * 3);
  if (rays) for (let i = 0; i < rays; i++) { ctx.save(); ctx.rotate(rot + i * TAU / rays); ctx.beginPath(); ctx.moveTo(-r * 0.12, -r * 1.08); ctx.lineTo(0, -r * 1.42); ctx.lineTo(r * 0.12, -r * 1.08); ctx.fillStyle = fill; ctx.fill(); ctx.restore(); }
  ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fillStyle = fill; ctx.fill(); ctx.lineWidth = OUT * 0.8; ctx.strokeStyle = edge; ctx.stroke();
  if (speck) { ctx.save(); ctx.clip(); for (let i = 0; i < 40; i++) circle((rnd(i) - 0.5) * r * 1.8, (rnd(i + 9) - 0.5) * r * 1.8, 1.5 + rnd(i + 4) * r * 0.05, C.tanSpeck); ctx.restore(); }
  face(0, 0, r, mood);
  ctx.restore();
}

/** the pedometer: a flat clip-on step counter with an LCD. value = number shown (string or number). s = 1 → 360 px wide */
export function pedometer(x, y, s = 1, { value = '0', p = 1, rot = 0, dark = false } = {}) {
  if (p <= 0) return; const k = eob(clamp(p)), edge = dark ? C.paper : C.ink;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s * k, s * k); ctx.globalAlpha = clamp(p * 3);
  ctx.lineWidth = OUT; ctx.strokeStyle = edge; ctx.lineJoin = 'round';
  rr(-60, -250, 120, 90, 18); ctx.fillStyle = C.tanDark; ctx.fill(); ctx.stroke();                 // belt clip
  rr(-180, -200 + SHADOW, 360, 400, 70); ctx.fillStyle = TH.allDark ? C.shadowInk : edge; ctx.fill();
  rr(-180, -200, 360, 400, 70); ctx.fillStyle = C.accent; ctx.fill(); ctx.stroke();                 // body
  rr(-140, -150, 280, 140, 18); ctx.fillStyle = C.paper; ctx.fill(); ctx.stroke();                  // screen
  text('STEPS', -120, -128, mono(20, 700), C.muted, 'left', 2);
  const str = typeof value === 'number' ? Math.round(value).toLocaleString('en-US') : value;
  ctx.font = mono(64, 700); const fs = Math.min(64, 64 * 240 / Math.max(1, ctx.measureText(str).width));
  text(str, 0, -66, mono(fs, 700), C.onPaper, 'center');
  for (const bx of [-70, 70]) { ctx.beginPath(); ctx.arc(bx, 90, 38, 0, TAU); ctx.fillStyle = C.accentDark; ctx.fill(); ctx.stroke(); }
  text('SET', -70, 92, mono(22, 700), C.white); text('RESET', 70, 92, mono(18, 700), C.white);
  ctx.restore();
}

/** a footprint pair walking along from (x1,y1) to (x2,y2); n prints appear in order as p goes 0 → 1 */
export function footsteps(x1, y1, x2, y2, n, p = 1, color = C.ink) {
  const an = Math.atan2(y2 - y1, x2 - x1);
  for (let i = 0; i < n; i++) {
    const q = seg(p, i / n, i / n + 0.6 / n); if (q <= 0) continue;
    const u = i / (n - 1 || 1), side = i % 2 ? 1 : -1, px = lerp(x1, x2, u) - Math.sin(an) * side * 26, py = lerp(y1, y2, u) + Math.cos(an) * side * 26;
    ctx.save(); ctx.translate(px, py); ctx.rotate(an + Math.PI / 2); ctx.globalAlpha = clamp(q * 2);
    ell(0, 8, 17, 28, color); ell(0, -30, 13, 14, color);
    ctx.restore();
  }
}

/** a lab flask */
export function flask(x, y, s = 1, { p = 1, dark = false } = {}) {
  if (p <= 0) return; const k = eob(clamp(p)), edge = dark ? C.paper : C.ink;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * k, s * k); ctx.globalAlpha = clamp(p * 3); ctx.lineWidth = OUT; ctx.strokeStyle = edge; ctx.lineJoin = 'round';
  const body = () => { ctx.beginPath(); ctx.moveTo(-34, -150); ctx.lineTo(-34, -60); ctx.lineTo(-120, 110); ctx.quadraticCurveTo(-130, 140, -95, 140); ctx.lineTo(95, 140); ctx.quadraticCurveTo(130, 140, 120, 110); ctx.lineTo(34, -60); ctx.lineTo(34, -150); ctx.closePath(); };
  body(); ctx.fillStyle = dark ? C.inkSoft : C.white; ctx.fill();
  ctx.save(); body(); ctx.clip(); ctx.fillStyle = C.tan; ctx.fillRect(-140, 40, 280, 120); ctx.restore();
  body(); ctx.stroke();
  rr(-52, -170, 104, 26, 10); ctx.fillStyle = dark ? C.inkSoft : C.white; ctx.fill(); ctx.stroke();
  circle(-30, 90, 10, C.white); circle(20, 70, 7, C.white);
  ctx.restore();
}

/** a study / document card with a title bar and text lines. Use many for "15 studies" */
export function doc(x, y, s = 1, { p = 1, rot = 0, mark = false, dark = false } = {}) {
  if (p <= 0) return; const k = eob(clamp(p)), edge = dark ? C.paper : C.ink;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s * k, s * k); ctx.globalAlpha = clamp(p * 3); ctx.lineWidth = 5; ctx.strokeStyle = edge;
  rr(-60, -78 + 7, 120, 156, 10); ctx.fillStyle = dark || TH.allDark ? C.shadowInk : edge; ctx.fill();
  rr(-60, -78, 120, 156, 10); ctx.fillStyle = dark ? C.inkSoft : C.white; ctx.fill(); ctx.stroke();
  ctx.fillStyle = mark ? C.accent : C.tan; ctx.fillRect(-42, -58, 84, 16);
  ctx.fillStyle = dark ? C.inkLine : C.paperLine; for (let i = 0; i < 5; i++) ctx.fillRect(-42, -28 + i * 18, i === 4 ? 50 : 84, 7);
  ctx.restore();
}

/** an open book (rules, the "what the textbooks say" beat) */
export function book(x, y, s = 1, { p = 1, dark = false } = {}) {
  if (p <= 0) return; const k = eob(clamp(p)), edge = dark ? C.paper : C.ink;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * k, s * k); ctx.globalAlpha = clamp(p * 3); ctx.lineWidth = OUT; ctx.strokeStyle = edge; ctx.lineJoin = 'round';
  for (const sd of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(0, -60); ctx.quadraticCurveTo(sd * 90, -90, sd * 200, -70); ctx.lineTo(sd * 200, 90); ctx.quadraticCurveTo(sd * 90, 70, 0, 100); ctx.closePath();
    ctx.fillStyle = dark ? C.paper : C.white; ctx.fill(); ctx.stroke();
    for (let i = 0; i < 5; i++) line([[sd * 40, -40 + i * 26], [sd * 165, -46 + i * 26]], C.paperLine, 6);
  }
  ctx.restore();
}

// ═════════════════════════ DATA ═════════════════════════
/** a bar chart in a card-less frame. vals 0..1, labels under bars, hi = Set of highlighted indexes (orange).
 *  Bars grow in one after another as p goes 0 → 1. (x, y) = bottom-left of the axis. */
export function bars(x, y, w, h, vals, { labels = [], p = 1, hi = new Set(), dark = false, tops = [] } = {}) {
  const edge = dark ? C.paper : C.ink, n = vals.length, gap = w / n, bw = gap * 0.64;
  line([[x - 10, y], [x + w + 10, y]], edge, OUT);
  vals.forEach((v, i) => {
    const q = eo(seg(p, i / n * 0.7, i / n * 0.7 + 0.3)); if (q <= 0) return;
    const bx = x + i * gap + (gap - bw) / 2, bh = Math.max(6, v * h * q);
    rr(bx, y - bh, bw, bh, [10, 10, 0, 0]); ctx.fillStyle = hi.has(i) ? C.accent : dark ? C.inkSoft : C.white; ctx.fill(); ctx.lineWidth = OUT; ctx.strokeStyle = edge; ctx.stroke();
    if (labels[i]) label(labels[i], bx + bw / 2, y + 38, 26, edge);
    if (tops[i] && q > 0.9) label(tops[i], bx + bw / 2, y - bh - 30, 28, hi.has(i) ? C.accent : edge);
  });
}

/** a horizontal scale (min..max) with a highlighted band [a, b]. The band sweeps open as p goes 0 → 1. (x, y) = left end */
export function range(x, y, w, min, max, a, b, { p = 1, dark = false, ticks = [], fmt = (v) => v } = {}) {
  const edge = dark ? C.paper : C.ink, X = (v) => x + (v - min) / (max - min) * w;
  rr(x, y - 22, w, 44, 22); ctx.fillStyle = dark ? C.inkSoft : C.white; ctx.fill(); ctx.lineWidth = OUT; ctx.strokeStyle = edge; ctx.stroke();
  const q = eo(clamp(p));
  if (q > 0) { const mid = (X(a) + X(b)) / 2, hw = (X(b) - X(a)) / 2 * q; rr(mid - hw, y - 22, hw * 2, 44, 22); ctx.fillStyle = C.accent; ctx.fill(); ctx.stroke(); }
  for (const v of ticks) { line([[X(v), y + 30], [X(v), y + 44]], edge, 4); label(fmt(v), X(v), y + 74, 30, edge); }
}

/** a report-card table: rows [{ name, val, max, ok }] filling in one by one as p goes 0 → 1. (x, y) = top-left */
export function table(x, y, w, rows, { p = 1, dark = false, title = '', rowH = 74 } = {}) {
  const edge = dark ? C.paper : C.ink, g = ground(dark);
  const h = rowH * rows.length + (title ? 90 : 30);
  card(x + w / 2, y + h / 2, w, h, { dark });
  if (title) { label(title, x + w / 2, y + 44, 26, edge); ctx.fillStyle = edge; ctx.fillRect(x + 28, y + 76, w - 56, 3); }
  rows.forEach((r, i) => {
    const q = seg(p, i / rows.length * 0.8, i / rows.length * 0.8 + 0.25); if (q <= 0) return;
    const ry = y + (title ? 90 : 30) + i * rowH + rowH / 2;
    ctx.globalAlpha = clamp(q * 2);
    label(String(i + 1), x + 46, ry, 22, g.sub, 'center', 500);
    text(r.name.toUpperCase(), x + 80, ry, head(44), r.hot ? C.accent : edge, 'left', 1);
    const cells = Math.round(r.val / r.max * 8 * eo(q));
    for (let k = 0; k < 8; k++) { rr(x + w * 0.5 + k * 28, ry - 11, 22, 22, 4); ctx.fillStyle = k < cells ? (r.hot ? C.accent : edge) : dark ? C.inkLine : C.paperDark; ctx.fill(); }
    text(r.right || '', x + w - 30, ry, head(42), r.hot ? C.accent : edge, 'right');
    ctx.globalAlpha = 1;
  });
  return h;
}

/** a big number with thousands separators (counts up when you animate `n`) */
export function number(n, x, y, size = 260, color = C.ink, align = 'center') {
  text(Math.round(n).toLocaleString('en-US'), x, y, head(size), color, align, 2);
}

/** the episode list (the end card): items [{ ep, title, state: 'done' | 'now' | 'next' }], appearing row by row */
export function episodes(items, x, y, w, { p = 1, dark = false } = {}) {
  const edge = dark ? C.paper : C.ink;
  ctx.fillStyle = edge; ctx.globalAlpha = 0.5 * clamp(p * 3); ctx.fillRect(x, y - 50, w, 3); ctx.globalAlpha = 1;
  items.forEach((it, i) => {
    const q = eo(seg(p, i * 0.25, i * 0.25 + 0.5)); if (q <= 0) return;
    const ry = y + 30 + i * 86, col = it.state === 'now' ? C.accent : edge;
    ctx.save(); ctx.globalAlpha = q; ctx.translate((1 - q) * 30, 0);
    label(it.ep, x, ry, 26, edge, 'left', 500);
    text(it.title.toUpperCase(), x + 170, ry, head(56), col, 'left', 1);
    if (it.state === 'next') label('NEXT >', x + w, ry, 26, C.accent, 'right');
    else tick(x + w - 30, ry, 0.8, seg(p, i * 0.25 + 0.3, i * 0.25 + 0.6), col);
    ctx.restore();
  });
}

/** confetti bits around a point (celebration / "it worked"), a pure function of time */
export function confetti(x, y, lt, a = 1, spread = 420) {
  if (a <= 0) return;
  for (let i = 0; i < 26; i++) {
    const an = rnd(i) * TAU, r = spread * (0.35 + rnd(i + 5) * 0.65) * eo(clamp(lt * 1.6)), fall = lt * 60 * (0.5 + rnd(i + 2));
    ctx.save(); ctx.globalAlpha = a; ctx.translate(x + Math.cos(an) * r, y + Math.sin(an) * r * 0.7 + fall); ctx.rotate(lt * 3 + i);
    ctx.fillStyle = i % 3 ? C.ink : C.accent; ctx.fillRect(-9, -3, 18, 6); ctx.restore();
  }
}
