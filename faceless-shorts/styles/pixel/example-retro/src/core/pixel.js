// PIXEL kit: the world is painted on a 180 x 320 canvas (`c`) and blown up 6x with no smoothing, so every move snaps
// to the pixel grid. Text (title, HUD, banners, popups, the dialog box) is drawn crisp on the full 1080 x 1920 canvas (`ctx`)
// in Press Start 2P. Colours come ONLY from P.* (read inside draw functions, so the gameboy theme can swap them).
export const W = 1080, H = 1920, S = 6, LW = W / S, LH = H / S, HZ = 186, FEET = 256;
export let ctx = null, c = null, low = null;
export function setCtx(g) { ctx = g; low = document.createElement('canvas'); low.width = LW; low.height = LH; c = low.getContext('2d'); }

// ── palettes ──
const SYNTH = {
  ink: '#06030f', white: '#f4f4ff', grey: '#9a94b8', yellow: '#ffe14d', pink: '#ff3df0', violet: '#7a4dd8', green: '#3dff8b',
  red: '#e0303a', orange: '#ff8c42', blue: '#2b3a8c', cyan: '#3de0ff',
  skin: '#f2b48a', skin2: '#a86a43', hair: '#4a2a14', hair2: '#1a1426', hair3: '#d9a23a', mouth: '#a0523a',
  dog: '#c98a4b', dogD: '#8a5a2b', mud: '#5a3a1a', burr: '#6aa83a', burrD: '#3a5c1b', bush: '#1f7a4a', bushL: '#38b06a',
  wood: '#8a5a2b', woodD: '#5a3518', metal: '#b8c0d8', metalD: '#6a7090', glass: '#9de8ff',
  wall: '#2a1550', wallD: '#1f0f3d', floor: '#3a1d63', floorD: '#2b1550', night: '#0d0524',
  bands: ['#140832', '#1f0b47', '#33105c', '#4d1670', '#6e1c7c', '#97257f', '#c93a7e'], sun: ['#ffd23f', '#ff8c42', '#ff4f8b'],
  mount: ['#2a0f4f', '#a14cff', '#220b42', '#ff4fd8'], snow: '#e8e0ff', star: ['#9d7bd8', '#ffd6ff'],
  floorBg: '#0d0524', gridH: '#ff3df0', gridV: '#b02fd8', scope: '#103a2a', scope2: '#16503a', skinB: '#2f6a1f', skinB2: '#4f9a2f',
  box: '#06030f', boxRim: '#f4f4ff', boxRim2: '#7a4dd8', boxText: '#f4f4ff', boxHi: '#ffe14d', shadow: '#ff3df0', fade: '#000000',
};
const G = ['#0f380f', '#306230', '#8bac0f', '#9bbc0f'];   // the 4 greens of a 1989 handheld
const GB = Object.fromEntries(Object.entries(SYNTH).map(([k, v]) => [k, Array.isArray(v) ? v.map((x) => G[shadeIdx(x)]) : G[shadeIdx(v)]]));
Object.assign(GB, { outline: G[0], ink: G[0], white: G[3], snow: G[3], box: G[3], boxRim: G[0], boxRim2: G[1], boxText: G[0], boxHi: G[1], shadow: G[1], fade: G[0],
  bands: [G[3], G[3], G[2], G[3], G[2], G[2], G[2]], sun: [G[3], G[3], G[3]], floorBg: G[2], gridH: G[1], gridV: G[1], night: G[1], yellow: G[3], pink: G[1] });
function shadeIdx(hex) { const n = parseInt(hex.slice(1), 16), l = 0.3 * (n >> 16) + 0.59 * ((n >> 8) & 255) + 0.11 * (n & 255); return l < 50 ? 0 : l < 110 ? 1 : l < 175 ? 2 : 3; }
export const THEMES = { synthwave: SYNTH, gameboy: GB };
export const P = { ...SYNTH }, TH = { name: 'synthwave' };
export function setTheme(name = 'synthwave') { const th = THEMES[name] || SYNTH; for (const k of Object.keys(P)) delete P[k]; Object.assign(P, th); TH.name = THEMES[name] ? name : 'synthwave'; }

// ── math ──
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const eo = (t) => 1 - Math.pow(1 - clamp(t), 3);
export const eio = (t) => { t = clamp(t); return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; };
export const eob = (t) => { t = clamp(t); const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
export const seg = (t, a, b) => clamp((t - a) / (b - a));
export const enter = (t, at, d = 0.25) => clamp((t - at) / d);
export const steps = (k, n = 4) => Math.round(clamp(k) * n) / n;   // game-style stepped tweens
export const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const shake = (t, at, amp = 2, d = 0.3) => (t > at && t < at + d ? Math.round((rnd(Math.floor(t * 30)) - 0.5) * 2 * amp * (1 - (t - at) / d)) : 0);
export const blink = (t, rate = 3) => Math.floor(t * rate) % 2 === 0;

// ── pixels ──
export const px = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
export function dither(x, y, w, h, col, n = 2) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if ((Math.round(x) + i + Math.round(y) + j) % n === 0) px(x + i, y + j, 1, 1, col); }
export function circ(cx, cy, r, col, fill = true) {
  for (let y = -r; y <= r; y++) { const w = Math.round(Math.sqrt(Math.max(0, r * r - y * y))); if (fill) px(cx - w, cy + y, 2 * w + 1, 1, col); else { px(cx - w, cy + y, 1, 1, col); px(cx + w, cy + y, 1, 1, col); } }
  if (!fill) for (let x = -r; x <= r; x++) { const h = Math.round(Math.sqrt(Math.max(0, r * r - x * x))); px(cx + x, cy - h, 1, 1, col); px(cx + x, cy + h, 1, 1, col); }
}
export function line(x0, y0, x1, y1, col, w = 1) { const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))); for (let i = 0; i <= n; i++) px(lerp(x0, x1, i / n), lerp(y0, y1, i / n), w, w, col); }
// sprite parts: [dx, dy, w, h, col] in sprite units around an anchor (ax, ay), scaled k, flipped if f; a 1-px ink outline first
export function parts(ax, ay, k, list, flip = false) {
  const R = ([dx, dy, w, h]) => [ax + (flip ? -dx - w : dx) * k, ay + dy * k, w * k, h * k];
  for (const p of list) { const [x, y, w, h] = R(p); px(x - 1, y - 1, w + 2, h + 2, P.ink); }
  for (const p of list) { const [x, y, w, h] = R(p); px(x, y, w, h, p[4]); }
}
export function bits(ax, ay, k, list, flip = false) { for (const [dx, dy, w, h, col] of list) px(ax + (flip ? -dx - w : dx) * k, ay + dy * k, w * k, h * k, col); }
export const at = (ax, ay, k, dx, dy, flip = false) => [ax + (flip ? -dx : dx) * k, ay + dy * k];
export function star(x, y, r, col) { px(x - r, y, 2 * r + 1, 1, col); px(x, y - r, 1, 2 * r + 1, col); }
export function sparkles(t, seed, n, x, y, w, h) { for (let i = 0; i < n; i++) { if ((Math.floor(t * 8) + i) % 3 === 0) continue; star(x + rnd(i + seed) * w, y + rnd(i + seed + 50) * h, 1 + (i % 2), i % 2 ? P.yellow : P.white); } }

// ── people: front-ish sprites facing right (flip: face left). (x, y) = feet. k 2 = ~90 low px tall ──
// o: { k, f: 0 | 1 (stride), shirt, pants, tie, hair, skin, hairStyle: part | bald | bun | curly | long, glasses,
//      armF / armB: down | up | hold | point | reach | low, mood: smile | wow | think | laugh | sad, blink, flip }
// returns { hand: front-hand point, head: top of head } in low-res pixels
export function person(x, y, o = {}) {
  const k = o.k ?? 2, f = o.f ? 1 : 0, u = f, fl = !!o.flip, sk = o.skin || P.skin, sh = o.shirt || P.white, pa = o.pants || P.blue;
  const legs = f ? [[-6, -14, 3, 12, pa], [3, -14, 3, 12, pa], [-8, -3, 5, 3, P.ink], [3, -3, 5, 3, P.ink]]
                 : [[-4, -15, 3, 13, pa], [1, -15, 3, 13, pa], [-6, -3, 5, 3, P.ink], [2, -3, 5, 3, P.ink]];
  const ARM = {
    down: (ax) => [[ax, -30 + u, 3, 12, sh], [ax, -18 + u, 3, 3, sk]], up: (ax) => [[ax, -41 + u, 3, 11, sh], [ax, -44 + u, 3, 3, sk]],
    hold: (ax) => [[ax, -30 + u, 3, 10, sh], [ax, -20 + u, 6, 3, sk]], point: (ax) => [[ax, -30 + u, 8, 3, sh], [ax + 8, -30 + u, 3, 3, sk]],
    reach: (ax) => [[ax, -30 + u, 3, 14, sh], [ax, -16 + u, 3, 3, sk]], low: (ax) => [[ax, -30 + u, 3, 9, sh], [ax + 1, -22 + u, 5, 3, sk]],
  };
  const aF = o.armF || 'down', aB = o.armB || 'down';
  const hs = o.hairStyle || 'part', hr = o.hair || P.hair, hair = {
    part: [[-5, -45, 11, 4, hr], [-5, -42, 2, 4, hr]], bald: [[-5, -43, 2, 3, hr]], curly: [[-6, -46, 13, 5, hr], [-6, -42, 3, 5, hr], [7, -43, 1, 2, hr]],
    bun: [[-5, -45, 11, 4, hr], [-5, -42, 2, 5, hr], [-8, -47, 4, 4, hr]], long: [[-5, -45, 11, 4, hr], [-6, -42, 3, 11, hr]],
  }[hs].map(([dx, dy, w, h, col]) => [dx, dy + u, w, h, col]);
  parts(x, y, k, [...legs, ...ARM[aB](-9), [-6, -31 + u, 12, 17, sh], [-4, -42 + u, 9, 10, sk], ...hair, ...ARM[aF](6)], fl);
  const B = (list) => bits(x, y, k, list, fl);
  if (o.tie !== false && o.tie !== undefined) B([[0, -31 + u, 1, 9, o.tie === true ? P.red : o.tie]]);
  B([o.blink ? [2, -37 + u, 2, 1, P.ink] : [2, -38 + u, 1, 2, P.ink]]);
  if (o.glasses) B([[0, -39 + u, 5, 1, P.ink], [1, -38 + u, 1, 1, P.ink], [4, -38 + u, 1, 1, P.ink]]);
  const m = o.mood || 'smile';
  B(m === 'wow' ? [[2, -35 + u, 2, 2, P.ink]] : m === 'laugh' ? [[1, -35 + u, 4, 2, P.ink], [2, -34 + u, 2, 1, P.red]] : m === 'sad' ? [[1, -34 + u, 3, 1, P.mouth], [0, -33 + u, 1, 1, P.mouth], [4, -33 + u, 1, 1, P.mouth]]
    : m === 'think' ? [[2, -34 + u, 2, 1, P.mouth]] : [[1, -34 + u, 3, 1, P.mouth]]);
  const hand = { down: [7, -17], up: [7, -43], hold: [11, -19], point: [10, -29], reach: [7, -15], low: [5, -21] }[aF];
  return { hand: at(x, y, k, hand[0], hand[1] + u, fl), head: at(x, y, k, 0, -46 + u, fl) };
}
// burrs stuck on a person / the dog: slots in sprite units
export const MAN_SLOTS = [[-4, -10], [2, -6], [-5, -22], [3, -26], [-3, -13], [2, -20], [-2, -28], [4, -12]];
export const DOG_SLOTS = [[-9, -13], [-4, -11], [1, -13], [-12, -10], [-1, -9], [3, -11], [-7, -9], [6, -19]];
export function burrsOn(x, y, k, slots, n, flip = false, from = 0) {   // n can be fractional: the last one pops in
  for (let i = 0; i < Math.ceil(n) && i < slots.length; i++) { const [dx, dy] = slots[(i + from) % slots.length], [bx, by] = at(x, y, k, dx, dy, flip);
    const s = i < Math.floor(n) ? 1 : n % 1; if (s > 0.3) { px(bx - 1, by - 1, 4, 4, P.ink); px(bx, by, 2, 2, P.burr); px(bx, by, 1, 1, P.burrD); } }
}
// the dog: o { k, f, wag, burrs (count), mud, flip, hop } → collar point
export function dog(x, y, o = {}) {
  const k = o.k ?? 2, f = o.f ? 1 : 0, u = f - (o.hop || 0), fl = !!o.flip, col = P.dog;
  const lg = f ? [[-12, -7, 2, 6], [-6, -7, 2, 5], [0, -7, 2, 6], [5, -7, 2, 5]] : [[-11, -7, 2, 6], [-7, -7, 2, 6], [1, -7, 2, 6], [4, -7, 2, 6]];
  parts(x, y, k, [[-12, -14 + u, 18, 8, col], [4, -20 + u, 8, 8, col], [11, -17 + u, 3, 3, P.woodD], [3, -21 + u, 3, 6, P.dogD],
    ...lg.map((l) => [...l, col]), [-16, -17 + (o.wag ? -1 : 1) + u, 4, 2, col]], fl);
  bits(x, y, k, [[8, -18 + u, 1, 1, P.ink]], fl);
  if (o.mud) bits(x, y, k, [[-10, -8 + u, 3, 2, P.mud], [-3, -9 + u, 2, 2, P.mud], [2, -8 + u, 3, 2, P.mud], [-11, -3, 2, 2, P.mud], [4, -3, 2, 2, P.mud]], fl);
  if (o.burrs) burrsOn(x, y - u * k, k, DOG_SLOTS, o.burrs, fl);
  return at(x, y, k, 6, -14 + u, fl);
}
export function leash(a, b, col) { c.strokeStyle = col || P.yellow; c.lineWidth = 1; c.beginPath(); c.moveTo(a[0] + 0.5, a[1] + 0.5); c.lineTo(b[0] + 0.5, b[1] + 0.5); c.stroke(); }

// ── props (low-res) ──
export function bush(x, y, n = 3, r = 17) {
  for (let j = 0; j <= r; j++) { const w = Math.round(Math.sqrt(r * r - j * j) * 1.3); px(x - w - 1, y - j - 1, 2 * w + 2, 2, P.ink); }
  for (let j = 0; j < r; j++) { const w = Math.round(Math.sqrt((r - 1) ** 2 - Math.min(r - 1, j) ** 2) * 1.3); px(x - w, y - j, 2 * w, 1, j > r * 0.65 ? P.bushL : P.bush); }
  for (let i = 0; i < n; i++) { px(x - 12 + i * 10, y - 12 + (i % 2) * 5, 4, 4, P.ink); px(x - 11 + i * 10, y - 11 + (i % 2) * 5, 2, 2, P.burr); }
}
export function burr(x, y) { px(x - 1, y - 1, 4, 4, P.ink); px(x, y, 2, 2, P.burr); px(x, y, 1, 1, P.burrD); }
export function house(x, y) {   // a little home, door at x
  parts(x, y, 1, [[-22, -30, 44, 30, P.wall], [-5, -16, 10, 16, P.wood], [-17, -24, 9, 8, P.glass], [8, -24, 9, 8, P.glass]]);
  for (let i = 0; i < 14; i++) px(x - 26 + i, y - 30 - i, 52 - i * 2, 1, i ? P.red : P.ink);
  px(x + 2, y - 8, 1, 1, P.yellow);
}
export function desk(x, y, w) { parts(x, y, 1, [[0, 0, w, 4, P.wood], [2, 4, 3, 26, P.woodD], [w - 5, 4, 3, 26, P.woodD], [w - 24, 6, 16, 8, P.woodD]]); }
export function microscope(x, y, k = 2) {   // (x, y) = base centre on the desk
  parts(x, y, k, [[-7, -2, 14, 2, P.metalD], [2, -17, 3, 15, P.metalD], [-6, -9, 10, 2, P.metal], [-2, -25, 4, 11, P.metal], [-2, -28, 4, 3, P.ink], [-1, -14, 2, 3, P.glass]]);
}
export function bulb(x, y, on, t = 0) {
  parts(x, y, 2, [[-4, -12, 8, 8, on ? P.yellow : P.grey], [-3, -13, 6, 1, on ? P.yellow : P.grey], [-2, -4, 4, 4, P.metalD]]);
  if (on) { px(x - 4, y - 20, 2, 2, P.white); for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2, r = 14 + (Math.floor(t * 6) % 2) * 3; px(x + Math.cos(a) * r - 1, y - 16 + Math.sin(a) * r - 1, 2, 2, P.yellow); } }
}
export function loom(x, y, cloth) {   // a weaving loom, (x, y) = bottom-left
  parts(x, y, 1, [[0, -34, 2, 34, P.wood], [28, -34, 2, 34, P.wood], [0, -36, 30, 3, P.wood], [0, -12, 30, 3, P.woodD], [3, -24, 24, 12, cloth || P.pink]]);
  for (let i = 4; i < 27; i += 3) px(x + i, y - 33, 1, 9, P.white);
}
export function strip(x, y, w, kind, col) {   // a tape: kind 'hook' (little hooks up) | 'loop' (loops down) | 'flat'
  px(x - 1, y - 1, w + 2, 6, P.ink); px(x, y, w, 4, col);
  if (kind === 'hook') for (let i = 1; i < w - 2; i += 4) { px(x + i, y - 3, 1, 3, col); px(x + i + 1, y - 4, 1, 1, col); px(x + i + 2, y - 3, 1, 1, col); }
  if (kind === 'loop') for (let i = 1; i < w - 2; i += 4) { px(x + i, y + 4, 1, 2, col); px(x + i + 2, y + 4, 1, 2, col); px(x + i + 1, y + 6, 1, 1, col); }
}
export function lamp(x, y, on, t = 0) {   // an infrared heat lamp hanging from the top, light below (x, y) = hood bottom centre
  px(x, 0, 1, y - 8, P.metalD);
  parts(x, y, 1, [[-12, -8, 24, 8, P.metalD], [-4, -10, 8, 3, P.metal]]);
  if (on) for (let j = 0; j < 46; j++) { const w = 10 + j * 0.6; for (let i = -w; i < w; i++) if ((i + j + Math.floor(t * 8)) % 3 === 0) px(x + i, y + j, 1, 1, j % 6 < 3 ? P.red : P.orange); }
}
export function shoe(x, y, k = 3) { parts(x, y, k, [[-9, -4, 18, 4, P.white], [-7, -9, 11, 5, P.red], [-5, -8, 7, 2, P.grey]]); }
export function jacket(x, y, k = 3) { parts(x, y, k, [[-8, -16, 16, 16, P.cyan], [-12, -16, 4, 12, P.cyan], [8, -16, 4, 12, P.cyan], [-1, -16, 2, 16, P.blue], [-6, -11, 4, 3, P.grey]]); }
export function rocket(x, y, k = 3, t = 0) {
  parts(x, y, k, [[-3, -20, 6, 16, P.white], [-2, -23, 4, 3, P.red], [-6, -7, 3, 4, P.red], [3, -7, 3, 4, P.red], [-1, -16, 2, 2, P.cyan]]);
  if (Math.floor(t * 10) % 2) bits(x, y, k, [[-2, -4, 4, 3, P.orange], [-1, -1, 2, 2, P.yellow]]); else bits(x, y, k, [[-2, -4, 4, 2, P.yellow]]);
}
export function chest(x, y, open, t = 0) {   // a treasure chest, (x, y) = bottom centre; open 0..1
  parts(x, y, 2, [[-10, -10, 20, 10, P.wood], [-10, -10, 20, 2, P.yellow], [-1, -8, 2, 3, P.yellow]]);
  if (open > 0) { for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (i - 4) * 0.25, r = 30 + 24 * open + (Math.floor(t * 8) % 2) * 4; line(x, y - 22, x + Math.cos(a) * r, y - 22 + Math.sin(a) * r, i % 2 ? P.yellow : P.white); }
    parts(x, y, 2, [[-10, -17, 20, 5, P.wood], [-10, -17, 20, 1, P.yellow]]); }
  else parts(x, y, 2, [[-10, -15, 20, 6, P.wood], [-10, -15, 20, 2, P.yellow]]);
}
// a hook seen through the microscope: the stem grows (p 0..0.6), then curls over (0.6..1). 2 px thick
export function bigHook(x0, base, h, p, col) {
  const top = base - h, stem = clamp(p / 0.6);
  for (let y = base; y > lerp(base, top, stem); y--) px(x0, y, 2, 1, col);
  if (p > 0.6) { const kk = clamp((p - 0.6) / 0.4), a1 = Math.PI + kk * (Math.PI + 0.9); for (let a = Math.PI; a <= a1; a += 0.12) px(x0 + 4 + Math.cos(a) * 4, top + Math.sin(a) * 4, 2, 2, col); }
}
export function bigLoop(x, y, col, strand = 0) { for (let a = 0; a < Math.PI * 2; a += 0.2) px(x + Math.cos(a) * 5, y + Math.sin(a) * 7, 2, 2, col); if (strand) px(x - 1, y - 7 - strand, 2, strand, col); }

// ── backgrounds (low-res) ──
export function synth(t, scroll = 0, o = {}) {   // synthwave: banded sky, stars, striped sun, parallax mountains (snow caps), neon floor
  const b = P.bands, top = 40, bh = 18;
  px(0, 0, LW, LH, b[0]);
  b.forEach((col, i) => { px(0, top + i * bh, LW, bh, col); if (i) dither(0, top + i * bh, LW, 3, b[i - 1]); });
  for (let i = 0; i < 70; i++) { if ((t * 1.5 + rnd(i + 7) * 9) % 3 < 0.3) continue; px(rnd(i) * LW, rnd(i + 9) * 120, 1, 1, rnd(i + 3) > 0.8 ? P.star[1] : P.star[0]); }
  if (o.sun !== false) { const sx = o.sunX ?? 90, sy = o.sunY ?? 140, sr = 38, sh = Math.floor(t * 4);
    for (let y = -sr; y <= sr; y++) { const w = Math.floor(Math.sqrt(sr * sr - y * y)), kk = (y + sr) / (2 * sr); if (y > 0 && ((y + sh) % 7 < 1 + y / 9)) continue; px(sx - w, sy + y, 2 * w, 1, P.sun[kk < 0.5 ? 0 : kk < 0.75 ? 1 : 2]); } }
  const M = P.mount;
  for (const [spd, seed, mh, col, rim] of [[0.15, 1, 50, M[0], M[1]], [0.35, 7, 40, M[2], M[3]]])
    for (let x = 0; x < LW; x++) { const h = ridge(x + scroll * spd, seed, mh); if (h > 0) { px(x, HZ - h, 1, h, col); px(x, HZ - h, 1, 1, rim); if (o.snow && h > mh * 0.62) px(x, HZ - h + 1, 1, Math.min(4, h - mh * 0.62 + 1), P.snow); } }
  px(0, HZ, LW, LH - HZ, P.floorBg);
  for (let i = 0; i < 12; i++) px(0, HZ + Math.pow(i / 11, 2.2) * (LH - HZ), LW, 1, P.gridH);
  const s = (scroll / 4) % 4;
  for (let i = -40; i <= 40; i++) for (let y = HZ; y < LH; y += 1) { const x = LW / 2 + (i * 4 - s) * (1 + (y - HZ) / 16); if (x >= 0 && x < LW) px(x, y, 1, 1, P.gridV); }
}
function ridge(wx, seed, mh) {
  const kk = Math.floor(wx / 80); let best = 0;
  for (let j = kk - 1; j <= kk + 1; j++) { const pj = j * 80 + 40 + (rnd(j + seed) - 0.5) * 30, ph = mh * (0.6 + 0.4 * rnd(j * 3 + seed)); best = Math.max(best, ph - Math.abs(wx - pj) * 0.9); }
  return best <= 0 ? 0 : best + (rnd(Math.floor(wx) + seed) * 3 | 0);
}
export function room(t, o = {}) {   // an interior: brick wall, a night window, a checker floor from y `floor`
  const fy = o.floor ?? 236;
  px(0, 0, LW, fy, o.wall || P.wall);
  for (let y = 4; y < fy; y += 8) { px(0, y, LW, 1, P.wallD); for (let x = (y / 8) % 2 ? 0 : 8; x < LW; x += 16) px(x, y, 1, 8, P.wallD); }
  if (o.window !== false) { const wx = o.windowX ?? 22; parts(wx, 70, 1, [[0, 0, 44, 36, P.night]]); for (let i = 0; i < 6; i++) if (blink(t + i * 0.37, 1.3)) px(wx + 4 + rnd(i) * 36, 74 + rnd(i + 3) * 28, 1, 1, P.white); px(wx + 21, 70, 2, 36, P.woodD); px(wx, 87, 44, 2, P.woodD); }
  px(0, fy, LW, LH - fy, P.floor); for (let y = fy; y < LH; y += 8) for (let x = ((y - fy) / 8) % 2 ? 0 : 8; x < LW; x += 16) px(x, y, 8, 8, P.floorD);
  px(0, fy - 2, LW, 2, P.woodD);
}
export function scope(t, cx, cy, R) {   // the microscope view: a lens ring, green field, the burr's skin along the bottom
  px(0, 0, LW, LH, P.floorBg); for (let y = 0; y < LH; y += 3) px(0, y, LW, 1, P.night);
  circ(cx, cy, R + 6, P.boxRim); circ(cx, cy, R + 5, P.boxRim2); circ(cx, cy, R, P.white); circ(cx, cy, R - 1, P.scope);
  for (let i = 0; i < 40; i++) { const a = rnd(i) * Math.PI * 2, r = rnd(i + 5) * (R - 4); px(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 2, 2, P.scope2); }
  for (let y = cy + 32; y < cy + R; y++) { const w = Math.floor(Math.sqrt(Math.max(0, (R - 1) ** 2 - (y - cy) ** 2))); px(cx - w, y, 2 * w, 1, P.skinB); }
  for (let x = cx - R; x < cx + R; x += 3) if (Math.abs(x - cx) < Math.sqrt(R * R - 32 * 32)) px(x, cy + 32 + (x % 2), 3, 1, P.skinB2);
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; px(cx + Math.cos(a) * (R + 10) - 1, cy + Math.sin(a) * (R + 10) - 1, 3, 3, P.yellow); }
}
export function slots(t, x0, y0, cols, rows, sz, gap, sel = -1) {   // an RPG inventory grid; sel = highlighted slot
  px(0, 0, LW, LH, P.night);
  for (let r = 0; r < rows; r++) for (let q = 0; q < cols; q++) { const x = x0 + q * (sz + gap), y = y0 + r * (sz + gap), i = r * cols + q;
    px(x - 1, y - 1, sz + 2, sz + 2, i === sel && blink(t, 4) ? P.yellow : P.white); px(x, y, sz, sz, P.box); dither(x + 1, y + 1, sz - 2, sz - 2, P.wallD, 4); }
}

// ── transitions (drawn on top of everything except the dialog box) ──
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
export function mask(kind, k, fx = LW / 2, fy = LH / 2) {   // k 0 = clear, 1 = fully black
  if (k <= 0) return; const m = document.createElement('canvas'); m.width = LW; m.height = LH; const g = m.getContext('2d'); g.fillStyle = P.fade;
  if (kind === 'iris') { const r = (1 - k) * 210; g.beginPath(); g.rect(0, 0, LW, LH); g.arc(fx, fy, Math.max(0, r), 0, Math.PI * 2, true); g.fill('evenodd'); }
  else { for (let y = 0; y < LH; y += 2) for (let x = 0; x < LW; x += 2) if (BAYER[((y / 2) % 4) * 4 + ((x / 2) % 4)] < k * 16) g.fillRect(x, y, 2, 2); }
  ctx.imageSmoothingEnabled = false; ctx.drawImage(m, 0, 0, W, H); ctx.imageSmoothingEnabled = true;
}

// ── full-resolution lettering ──
export function pt(s, x, y, size, col, sh, align = 'center') {
  ctx.font = `${size}px PS2P`; ctx.textAlign = align; ctx.textBaseline = 'middle';
  const d = Math.max(4, Math.round(size / 12));
  if (P.outline) { ctx.lineWidth = Math.max(8, Math.round(size / 5)); ctx.lineJoin = 'miter'; ctx.strokeStyle = P.outline; ctx.strokeText(s, x + d, y + d); ctx.strokeText(s, x, y); }   // gameboy: readable on light and dark
  ctx.fillStyle = sh || P.shadow; ctx.fillText(s, x + d, y + d); ctx.fillStyle = col || P.white; ctx.fillText(s, x, y);
}
export function title(lines, y, p = 1) {   // '*WORD' line = big + yellow; each line drops in, stepped
  let yy = y; lines.forEach((ln, i) => { const big = ln.startsWith('*'), size = big ? 96 : 56, d = Math.round(-30 * (1 - eob(clamp(p * 2.2 - i * 0.4))) / 6) * 6;
    if (p * 2.2 - i * 0.4 > 0) pt(big ? ln.slice(1) : ln, 540, yy + d + (big ? 20 : 0), size, big ? P.yellow : P.white); yy += big ? 120 : 80; });
}
export function hud(s, x, y, o = {}) { if (o.p !== undefined && o.p <= 0) return; if (o.flash && o.t !== undefined && o.p < 1 && !blink(o.t, 10)) return; pt(s, x, y, o.size || 28, o.col || P.white, P.ink, o.align || 'left'); }
export function popup(s, x, y, k, col) { if (k <= 0 || k >= 1) return; ctx.globalAlpha = 1 - k; pt(s, x, y - k * 120, 32, col || P.green, P.ink); ctx.globalAlpha = 1; }
export function banner(top, name, cx, cy, k, t) {   // ITEM GET! style: a small line, then a big flashing name that pops in stepped
  if (k <= 0) return; if (top) pt(top, cx, cy - 120, 40, P.white, P.ink);
  const s = steps(eob(k), 4); ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s); pt(name, 0, 0, name.length > 8 ? 84 : 112, Math.floor(t * 6) % 2 ? P.yellow : P.white); ctx.restore();
}
export function bubble(s, x, y, p = 1, o = {}) {   // a pixel speech bubble (full-res), tail pointing down-left (or right if o.right)
  if (p <= 0) return; const size = o.size || 32; ctx.font = `${size}px PS2P`; const w = s.length * size + 48, h = size + 44, bx = Math.round((x - w / 2) / 6) * 6, by = Math.round((y - h) / 6) * 6 - (p < 1 ? Math.round((1 - p) * 4) * 6 : 0);
  ctx.fillStyle = P.ink; ctx.fillRect(bx - 6, by - 6, w + 12, h + 12); ctx.fillStyle = P.white; ctx.fillRect(bx, by, w, h);
  const tx = o.right ? bx + w - 48 : bx + 36; for (let i = 0; i < 4; i++) { ctx.fillStyle = P.ink; ctx.fillRect(tx + (o.right ? i * 6 : -i * 6) - 6, by + h + i * 6, 24, 6); ctx.fillStyle = P.white; ctx.fillRect(tx + (o.right ? i * 6 : -i * 6), by + h + i * 6 - 6, 12, 6); }
  ctx.fillStyle = P.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(s, bx + w / 2 + 3, by + h / 2 + 3);
}
export function bar(x, y, w, k, label, t) {   // a LOADING bar (full-res), blocks fill with k
  ctx.fillStyle = P.ink; ctx.fillRect(x - 12, y - 12, w + 24, 84); ctx.fillStyle = P.white; ctx.fillRect(x - 6, y - 6, w + 12, 72); ctx.fillStyle = P.ink; ctx.fillRect(x, y, w, 60);
  const n = Math.floor(clamp(k) * 20); ctx.fillStyle = P.green; for (let i = 0; i < n; i++) ctx.fillRect(x + 6 + i * (w - 6) / 20, y + 6, (w - 6) / 20 - 6, 48);
  if (label) pt(label + (k < 1 && blink(t, 3) ? '...' : k >= 1 ? '' : ''), x, y - 50, 32, P.white, P.ink, 'left');
}
