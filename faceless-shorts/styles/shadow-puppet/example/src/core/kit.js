// Shadow Puppet kit: themes, the lit screen, four layers (far blurred · mid scenery · near puppets · light), jointed
// cut-out puppets with punched holes and sticks, scenery cut-outs, the stage board and the captions.
// shots.js tells the story with it. Everything is drawn in WORLD coords (1080 x 1920, the camera can push in).
import { T } from './timing.js';

export const cv = document.getElementById('cv'), ctx = cv.getContext('2d');
export const W = 1080, H = 1920, PI = Math.PI, GROUND = 1470, BOARD = 1600;
// tholu = coloured leather puppets (Andhra / Karnataka; the default) · lamp = black shadows on a glowing amber cloth
// lace = filigree silhouettes with gold edges on a blue-violet screen · paper = black paper-cuts on a sunset, layered scenery
export const THEMES = {
  lamp:  { mode: 'sil', screen: ['#ffe4a6', '#f2a443', '#6e2c0b', '#1e0b04'], sil: '#170b06', stick: '#170b06', far: [10, 0.5], flicker: 1, holeGlow: '#ffd27a',
           board: '#2b160b', boardHi: '#8a5226', cap: '#ffe7bd', capHi: '#ffb342', fiber: '70,30,8' },
  tholu: { mode: 'color', screen: ['#fff7e2', '#f7d79e', '#a5612a', '#2a1206'], line: '#2a1208', stick: '#3a1e0e', far: [7, 0.45], flicker: 0.5, holeGlow: '#fff0c0',
           roles: { skin: '#c97a3e', skin2: '#9a4f22', red: '#c62a1e', yellow: '#e9aa1e', green: '#2f8a3f', blue: '#2b4ca3', dark: '#2a140a', gold: '#e2b232', white: '#f2dfb2', grey: '#7d6a58', tree: '#3d7c2c', stone: '#8c6b4a', water: '#3c6ca4', pink: '#d9577f' },
           board: '#3a1c0c', boardHi: '#c07a38', cap: '#fff0cf', capHi: '#ffc04a', fiber: '90,50,15' },
  lace:  { mode: 'lace', screen: ['#a7a3ff', '#4a46b8', '#141245', '#05040f'], sil: '#08061a', edge: '#f2c75c', stick: '#08061a', far: [10, 0.5], flicker: 0.35, holeGlow: '#c9c4ff',
           board: '#0d0b26', boardHi: '#c9a24a', cap: '#efe9ff', capHi: '#f2c75c', fiber: '10,10,40' },
  paper: { mode: 'paper', sky: ['#24124a', '#6c2a78', '#d9507a', '#f7a24c'], layers: ['#7d3c76', '#40194d', '#13081b'], stick: null, far: [0, 1], flicker: 0, holeGlow: '#fff1c8',
           board: '#13081b', boardHi: '#d9507a', cap: '#ffe9f0', capHi: '#f7a24c', fiber: '0,0,0' },
};
export const TH = { ...THEMES.tholu, name: 'tholu' };
export function setTheme(name) { const th = THEMES[name]; if (!th) throw new Error(`theme "${name}": ${Object.keys(THEMES).join(' | ')}`); for (const k of Object.keys(TH)) delete TH[k]; Object.assign(TH, th, { name }); }

// ── math ──
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k;
export const prog = (t, t0, d) => clamp((t - t0) / d), win = (t, a, b) => t >= a && t < b;
export const eio = (k) => { k = clamp(k); return k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; };
export const eob = (k) => { k = clamp(k); const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2); };
export const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export function keyed(t, keys) { let i = 0; while (i < keys.length - 1 && keys[i + 1][0] <= t) i++; if (i === keys.length - 1 || t < keys[0][0]) return keys[i][1];
  const [t0, a] = keys[i], [t1, b] = keys[i + 1], k = eio((t - t0) / (t1 - t0)); return a.map((v, j) => lerp(v, b[j], k)); }

// ── layers: 0 far (blurred, for big out-of-focus shadows) · 1 mid (scenery) · 2 near (puppets) · 3 light (adds glow) ──
const LAY = [0, 1, 2, 3].map(() => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; });
export let g = LAY[2].getContext('2d'); let cur = 2;
export function layer(k) { cur = k; g = LAY[k].getContext('2d'); }
let CAM = [1, 0, 0, 1, 0, 0];
export function beginFrame(m) { CAM = m; for (const c of LAY) { const x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, H); x.setTransform(...m); x.filter = 'none'; x.globalAlpha = 1; } layer(2); }

/** the colour a part is cut from: the theme decides (shadow black, leather colour, or the paper layer's tint) */
export function col(role) { if (TH.mode === 'color') return TH.roles[role] || TH.roles.dark; if (TH.mode === 'paper') return TH.layers[Math.min(cur, 2)]; return TH.sil; }
export function fillP(path, role = 'dark') { g.fillStyle = col(role); g.fill(path);
  if (TH.mode === 'color') { g.strokeStyle = TH.line; g.lineWidth = 3; g.lineJoin = 'round'; g.stroke(path); }
  else if (TH.mode === 'lace' && cur >= 1) { g.strokeStyle = TH.edge; g.lineWidth = 2.5; g.lineJoin = 'round'; g.stroke(path); } }
/** punch a hole: the light comes through it */
export function hole(path) { g.save(); g.globalCompositeOperation = 'destination-out'; g.fill(path); g.restore(); if (TH.mode === 'lace' && cur >= 1) { g.strokeStyle = TH.edge; g.lineWidth = 2; g.stroke(path); } }
export const circ = (x, y, r) => { const p = new Path2D(); p.arc(x, y, r, 0, PI * 2); return p; };
export const ell = (x, y, rx, ry, a = 0) => { const p = new Path2D(); p.ellipse(x, y, rx, ry, a, 0, PI * 2); return p; };
export const rectP = (x, y, w, h) => { const p = new Path2D(); p.rect(x, y, w, h); return p; };
export const poly = (pts) => { const p = new Path2D(); p.moveTo(...pts[0]); pts.slice(1).forEach((q) => p.lineTo(...q)); p.closePath(); return p; };
export function smooth(pts, closed = true) { const p = new Path2D(), n = pts.length, mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  if (!closed) { p.moveTo(...pts[0]); for (let i = 1; i < n - 1; i++) p.quadraticCurveTo(...pts[i], ...mid(pts[i], pts[i + 1])); p.lineTo(...pts[n - 1]); return p; }
  let m = mid(pts[n - 1], pts[0]); p.moveTo(...m); for (let i = 0; i < n; i++) { m = mid(pts[i], pts[(i + 1) % n]); p.quadraticCurveTo(...pts[i], ...m); } p.closePath(); return p; }
/** a capsule from p to q, width w (limbs, staffs) */
export function capsule(p, q, w) { const a = Math.atan2(q[1] - p[1], q[0] - p[0]), r = w / 2, P = new Path2D(); P.arc(p[0], p[1], r, a + PI / 2, a - PI / 2); P.arc(q[0], q[1], r, a - PI / 2, a + PI / 2); P.closePath(); return P; }
export function dotsAlong(pts, r, every = 22) { for (let i = 0; i < pts.length - 1; i++) { const [a, b] = [pts[i], pts[i + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let d = every / 2; d < L; d += every) hole(circ(lerp(a[0], b[0], d / L), lerp(a[1], b[1], d / L), r)); } }
/** a puppeteer's stick from a hand down out of the screen */
export function stick(x, y, x2 = null) { if (!TH.stick) return; const lx = x2 == null ? x + 60 : x2; g.save(); g.strokeStyle = TH.stick; g.globalAlpha = 0.9; g.lineWidth = 4; g.beginPath(); g.moveTo(x, y); g.lineTo(lx, BOARD + 200); g.stroke(); g.restore(); }
/** a joint pin: a tiny hole, the mark of a jointed puppet */
const pin = (x, y) => hole(circ(x, y, 3.2));
/** two-segment limb from a shoulder; a1 = angle from straight down (+ forward), a2 = bend at the elbow; returns the hand */
export function limb(sx, sy, a1, a2, l1, l2, w1, w2, role = 'skin') {
  const e = [sx + Math.sin(a1) * l1, sy + Math.cos(a1) * l1], b = a1 + a2, h = [e[0] + Math.sin(b) * l2, e[1] + Math.cos(b) * l2];
  fillP(capsule([sx, sy], e, w1), role); fillP(capsule(e, h, w2), role); pin(e[0], e[1]); return h;
}

// ── heads (profile, facing +x; origin = the neck base) ──
function humanHead(role = 'skin') {
  const p = smooth([[-14, 0], [-22, -30], [-40, -62], [-36, -98], [-10, -116], [18, -104], [27, -82], [42, -66], [29, -60], [33, -51], [27, -46], [31, -40], [22, -29], [9, -24], [11, 0]]);
  fillP(p, role); hole(ell(13, -76, 9, 4.5, -0.1)); hole(circ(15, -76, 2));
}
/** Ganesha's elephant head: a round head, a big ear fan with punched dots, a trunk that curls, one tusk */
export function elephantHead(t, s = 1, crown = true) {
  g.save(); g.scale(s, s);
  const ear = smooth([[-8, -60], [-70, -110], [-96, -60], [-84, 0], [-40, 12], [-10, -10]]); fillP(ear, 'grey'); for (let i = 0; i < 9; i++) hole(circ(-62 + (i % 3) * 18, -70 + Math.floor(i / 3) * 22, 3.5));
  const sw = Math.sin(t * 1.6) * 6;
  const head = smooth([[-20, 0], [-34, -50], [-20, -104], [20, -118], [54, -96], [66, -62], [72, -30], [86 + sw * 0.3, 10], [94 + sw, 50], [80 + sw, 84], [64 + sw, 80], [74 + sw * 0.8, 52], [64, 16], [40, 0], [14, 6]]);
  fillP(head, 'grey'); hole(ell(30, -66, 8, 4)); hole(circ(32, -66, 2));
  const tusk = smooth([[50, -10], [80, 2], [92, -8], [70, -18]]); fillP(tusk, 'white');
  if (crown) { const cr = poly([[-24, -104], [-18, -150], [-4, -126], [8, -170], [20, -126], [34, -150], [40, -100]]); fillP(cr, 'gold'); hole(circ(8, -136, 6)); dotsAlong([[-20, -108], [38, -104]], 3, 12); }
  g.restore();
}

// ── the puppets (x, y = between the feet; facing right with dir 1) ──
/** Parvati: crown, long braid, sari with a punched border, jointed arms on sticks */
export function parvati(x, y, t, o = {}) {
  const { s = 1, dir = 1, armF = [0.3, 0.4], armB = [-0.2, 0.3], walk = null, sit = 0, lean = 0 } = o;
  g.save(); g.translate(x, y); g.scale(dir * s, s); const ph = walk == null ? 0 : walk, bob = walk == null ? 0 : Math.abs(Math.sin(ph)) * 7; g.translate(0, -bob + sit * 120); g.rotate(lean + (walk == null ? 0 : Math.sin(ph) * 0.03));
  const braid = smooth([[-28, -420], [-52, -380], [-58, -300], [-50 + Math.sin(t * 2) * 6, -230], [-40 + Math.sin(t * 2) * 6, -232], [-42, -300], [-30, -380]]); fillP(braid, 'dark'); dotsAlong([[-48, -370], [-50, -250]], 3, 20);
  const hB = limb(-6, -372, armB[0], armB[1], 84, 78, 22, 18, 'skin');
  const skirt = sit > 0.5 ? smooth([[-46, -250], [52, -250], [140, -210], [170, -120], [-80, -120], [-96, -180]]) : smooth([[-42, -250], [44, -250], [64, -140], [96 + Math.sin(ph) * 8, 0], [-94 - Math.sin(ph) * 8, 0], [-66, -140]]);
  fillP(skirt, 'red'); if (sit <= 0.5) { dotsAlong([[-88, -22], [90, -22]], 4.5, 20); for (let i = -2; i <= 2; i++) hole(poly([[i * 26 - 3, -200], [i * 26 + 3, -200], [i * 32 + 3, -60], [i * 32 - 3, -60]])); }
  const torso = smooth([[-36, -250], [42, -250], [36, -330], [26, -384], [-28, -386], [-40, -330]]); fillP(torso, 'yellow'); dotsAlong([[-30, -300], [34, -300]], 3.5, 14);
  const pallu = smooth([[22, -388], [-30, -380], [-70 - Math.sin(t * 2.2) * 8, -300], [-60 - Math.sin(t * 2.2) * 10, -230], [-34, -250], [-10, -330]]); fillP(pallu, 'green'); dotsAlong([[-36, -370], [-62, -250]], 3, 18);
  g.save(); g.translate(2, -392); humanHead('skin');
  const crown = poly([[-30, -100], [-26, -150], [-12, -128], [0, -172], [12, -128], [26, -150], [28, -100]]); fillP(crown, 'gold'); hole(circ(0, -136, 6)); dotsAlong([[-26, -104], [26, -104]], 3, 12);
  hole(circ(-6, -44, 5)); fillP(circ(-6, -30, 7), 'gold'); g.restore();
  const hF = limb(18, -372, armF[0], armF[1], 84, 78, 22, 18, 'skin'); for (const h of [hF, hB]) hole(circ(h[0], h[1] - 18, 4));
  g.restore();
  const m = (p) => [x + dir * s * p[0], y + s * (p[1] - bob + sit * 120)]; const H1 = m(hF), H2 = m(hB); stick(H1[0], H1[1]); stick(H2[0], H2[1], H2[0] - 40);
  return { hand: H1, hand2: H2 };
}
/** the boy: a top-knot, dhoti, bare chest; head 'human' | 'elephant' | 'none'; staff = angle of the staff in his front hand or null */
export function boy(x, y, t, o = {}) {
  const { s = 1, dir = 1, armF = [0.4, 0.5], armB = [-0.2, 0.3], walk = null, head = 'human', staff = null, rot = 0, eyes = 1, bob = 0 } = o;
  g.save(); g.translate(x, y); g.scale(dir * s, s); const ph = walk == null ? 0 : walk, b = (walk == null ? 0 : Math.abs(Math.sin(ph)) * 8) + bob; g.translate(0, -b); g.translate(0, -200); g.rotate(rot); g.translate(0, 200);
  const hB = limb(-4, -300, armB[0], armB[1], 64, 60, 18, 15, 'skin');
  for (const sg of [-1, 1]) { const a = (walk == null ? 0 : Math.sin(ph) * 0.4) * sg; limb(sg * 10, -170, a, 0, 86, 84, 22, 18, 'skin'); }
  const dhoti = smooth([[-38, -200], [40, -200], [48, -120], [20, -96], [-20, -96], [-48, -120]]); fillP(dhoti, 'yellow'); dotsAlong([[-42, -116], [44, -116]], 3.5, 14);
  const torso = smooth([[-30, -196], [34, -196], [32, -260], [22, -310], [-22, -312], [-32, -260]]); fillP(torso, 'skin'); dotsAlong([[-18, -300], [24, -240]], 2.5, 12);
  g.save(); g.translate(2, -316);
  if (head === 'human') { g.scale(0.82, 0.82); humanHead('skin'); const knot = circ(-14, -122, 16); fillP(knot, 'dark'); if (eyes < 1) fillP(ell(13, -76, 10, 6), 'skin'); }
  else if (head === 'elephant') { elephantHead(t, 0.82, true); }
  g.restore();
  let hF = [0, 0];
  hF = limb(14, -300, armF[0], armF[1], 64, 60, 18, 15, 'skin');
  if (staff != null) { const L = 300, q0 = [hF[0] - Math.sin(staff) * L * 0.35, hF[1] + Math.cos(staff) * L * 0.35], q1 = [hF[0] + Math.sin(staff) * L * 0.65, hF[1] - Math.cos(staff) * L * 0.65]; fillP(capsule(q0, q1, 11), 'stone'); fillP(circ(q1[0], q1[1], 12), 'gold'); }
  g.restore();
  const m = (p) => { const c = Math.cos(rot), sn = Math.sin(rot), px = p[0], py = p[1] + 200; return [x + dir * s * (px * c - py * sn), y + s * (px * sn + py * c - 200 - b)]; }; const H1 = m(hF), H2 = m(hB);
  if (Math.abs(rot) < 0.4) { stick(H1[0], H1[1]); stick(H2[0], H2[1], H2[0] - 30); }
  return { hand: H1, neck: m([2, -316]) };
}
/** the boy's human head on its own (flying away) */
export function boyHead(x, y, rot, s) { g.save(); g.translate(x, y); g.rotate(rot); g.scale(s * 0.82, s * 0.82); humanHead('skin'); fillP(circ(-14, -122, 16), 'dark'); g.restore(); }
/** Shiva: a high bun of matted hair with a crescent moon, a snake round his neck, a tiger skin, the trident */
export function shiva(x, y, t, o = {}) {
  const { s = 1, dir = 1, armF = [0.5, 0.3], armB = [-0.2, 0.3], walk = null, trident = 0.15, thrust = 0 } = o;
  g.save(); g.translate(x, y); g.scale(dir * s, s); const ph = walk == null ? 0 : walk, bob = walk == null ? 0 : Math.abs(Math.sin(ph)) * 9; g.translate(0, -bob);
  const hB = limb(-8, -400, armB[0], armB[1], 96, 90, 26, 21, 'blue');
  for (const sg of [-1, 1]) { const a = (walk == null ? 0 : Math.sin(ph) * 0.42) * sg; limb(sg * 14, -230, a, 0, 112, 108, 30, 24, 'blue'); }
  const skin = smooth([[-48, -236], [50, -236], [62, -150], [20, -128], [-20, -128], [-60, -150]]); fillP(skin, 'yellow'); for (let i = 0; i < 6; i++) hole(poly([[-46 + i * 18, -226], [-40 + i * 18, -226], [-34 + i * 18, -160], [-40 + i * 18, -160]]));
  const torso = smooth([[-40, -232], [44, -232], [44, -320], [32, -408], [-30, -410], [-44, -320]]); fillP(torso, 'blue'); dotsAlong([[-26, -396], [6, -330], [36, -396]], 3.5, 14);
  const snake = smooth([[-30, -404], [0, -380], [34, -404], [44, -430], [58, -440], [66, -428], [50, -420], [38, -392], [0, -366], [-34, -392]]); fillP(snake, 'green'); hole(circ(60, -434, 2.5));
  g.save(); g.translate(2, -414); humanHead('blue');
  const bun = smooth([[-34, -100], [-30, -160], [-8, -196], [20, -170], [24, -112]]); fillP(bun, 'dark'); for (let i = 0; i < 4; i++) hole(ell(-6, -116 - i * 20, 14, 3, 0.2));
  const moon = new Path2D(); moon.arc(26, -176, 20, -PI * 0.6, PI * 0.6); moon.arc(18, -176, 16, PI * 0.55, -PI * 0.55, true); moon.closePath(); fillP(moon, 'white'); if (TH.mode !== 'color') hole(moon);
  g.restore();
  const hF = limb(20, -400, armF[0], armF[1], 96, 90, 26, 21, 'blue');
  // the trident, in the front hand
  if (trident != null) {
  const L = 560, a = trident, push = thrust * 120, q0 = [hF[0] - Math.sin(a) * L * 0.4 + Math.sin(a) * push, hF[1] + Math.cos(a) * L * 0.4 - Math.cos(a) * push], q1 = [hF[0] + Math.sin(a) * (L * 0.6 + push), hF[1] - Math.cos(a) * (L * 0.6 + push)];
  fillP(capsule(q0, q1, 12), 'stone');
  g.save(); g.translate(q1[0], q1[1]); g.rotate(a); const tri = smooth([[-6, 6], [-44, -20], [-46, -70], [-34, -30], [-10, -24], [-8, -90], [0, -120], [8, -90], [10, -24], [34, -30], [46, -70], [44, -20], [6, 6]]); fillP(tri, 'gold'); hole(circ(0, -40, 5));
  const dam = poly([[-16, 30], [16, 30], [0, 52], [16, 74], [-16, 74], [0, 52]]); fillP(dam, 'red'); g.restore(); var tip = q1; }
  g.restore();
  const m = (p) => [x + dir * s * p[0], y + s * (p[1] - bob)], H1 = m(hF), H2 = m(hB); stick(H1[0], H1[1]); stick(H2[0], H2[1], H2[0] - 40);
  return { hand: H1, hand2: H2, tip: tip ? m(tip) : H1 };
}
/** a little gana (Shiva's helper): round belly, big ears, a club */
export function gana(x, y, t, o = {}) {
  const { s = 1, dir = 1, walk = null, bow = 0 } = o; g.save(); g.translate(x, y); g.scale(dir * s, s); const ph = walk == null ? 0 : walk, bob = walk == null ? 0 : Math.abs(Math.sin(ph)) * 10; g.translate(0, -bob);
  for (const sg of [-1, 1]) { const a = (walk == null ? 0 : Math.sin(ph) * 0.5) * sg; limb(sg * 16, -110, a, 0, 56, 54, 20, 16, 'skin2'); }
  g.translate(0, -110); g.rotate(bow * 0.6); g.translate(0, 110);
  const belly = ell(0, -170, 58, 66); fillP(belly, 'green'); dotsAlong([[-40, -150], [40, -150]], 3.5, 14);
  g.save(); g.translate(14, -228); g.scale(0.7, 0.7); humanHead('skin2'); fillP(ell(-30, -70, 20, 12), 'skin2'); g.restore();
  const h = limb(20, -210, 0.9 + Math.sin(t * 6) * 0.2, 0.6, 48, 44, 16, 13, 'skin2'); fillP(capsule([h[0] - 6, h[1] + 10], [h[0] + 30, h[1] - 60], 16), 'stone');
  g.restore();
}
/** a great elephant, walking; head stays on */
export function elephant(x, y, t, o = {}) {
  const { s = 1, dir = 1, walk = null, trunk = 0 } = o; g.save(); g.translate(x, y); g.scale(dir * s, s); const ph = walk == null ? 0 : walk, bob = walk == null ? 0 : Math.abs(Math.sin(ph)) * 6; g.translate(0, -bob);
  for (const [lx, k] of [[-150, 0], [-90, 1], [90, 1], [150, 0]]) { const a = (walk == null ? 0 : Math.sin(ph + k * PI) * 0.22); fillP(capsule([lx, -200], [lx + Math.sin(a) * 200, -12], 62), k ? 'grey' : 'stone'); }
  const body = smooth([[-240, -280], [-190, -400], [0, -440], [170, -410], [240, -320], [220, -200], [-220, -190]]); fillP(body, 'grey');
  const cloth = smooth([[-140, -420], [100, -430], [120, -270], [-160, -260]]); fillP(cloth, 'red'); dotsAlong([[-150, -280], [116, -290]], 5, 22); for (let i = 0; i < 5; i++) hole(circ(-90 + i * 45, -350, 9));
  const tail = smooth([[-236, -300], [-268, -230], [-258, -170]], false); g.save(); g.strokeStyle = col('grey'); g.lineWidth = 8; g.stroke(tail); g.restore();
  g.save(); g.translate(230, -330); g.rotate(-0.1); elephantHead(t, 1.8 + 0.05 * trunk, false); g.restore();
  g.restore();
}
/** Ganesha's mouse */
export function mouse(x, y, t, s = 1) { g.save(); g.translate(x, y); g.scale(s, s); const b = smooth([[-50, 0], [-40, -40], [10, -50], [50, -24], [60, -8], [40, 0]]); fillP(b, 'grey'); fillP(circ(14, -50, 14), 'grey'); hole(circ(44, -22, 3));
  g.save(); g.strokeStyle = col('grey'); g.lineWidth = 4; g.beginPath(); g.moveTo(-50, -6); g.quadraticCurveTo(-90, -10 + Math.sin(t * 5) * 8, -110, -40); g.stroke(); g.restore(); g.restore(); }

// ── scenery cut-outs ──
export function kailash(x, y, s = 1) { g.save(); g.translate(x, y); g.scale(s, s); const m = poly([[-520, 0], [-300, -300], [-200, -240], [-40, -560], [80, -380], [180, -460], [520, 0]]); fillP(m, 'stone');
  hole(poly([[-40, -560], [-100, -440], [-60, -460], [-30, -420], [0, -470], [40, -430], [80, -380], [30, -520]])); dotsAlong([[-300, -300], [-200, -240]], 4, 20); g.restore(); }
export function doorway(x, y, s = 1, open = 0) { g.save(); g.translate(x, y); g.scale(s, s);
  for (const sx of [-170, 130]) { fillP(rectP(sx, -620, 40, 620), 'stone'); dotsAlong([[sx + 20, -600], [sx + 20, -20]], 5, 30); }
  const arch = new Path2D(); arch.moveTo(-190, -600); arch.lineTo(190, -600); arch.lineTo(190, -680); arch.quadraticCurveTo(0, -860, -190, -680); arch.closePath(); fillP(arch, 'stone');
  for (let i = 0; i < 7; i++) hole(circ(-120 + i * 40, -660 - Math.sin(i / 6 * PI) * 50, 8)); hole(ell(0, -720, 26, 30)); fillP(circ(0, -600, 14), 'gold');
  if (open < 1) for (const sg of [-1, 1]) { const w = 130 * (1 - open), x0 = sg < 0 ? -130 : 130 - w; fillP(rectP(x0, -600, w, 600), 'red');
    if (w > 30) { const nc = Math.max(1, Math.floor((w - 20) / 26)); for (let r = 0; r < 19; r++) for (let c = 0; c < nc; c++) { const cx = x0 + (w - (nc - 1) * 26) / 2 + c * 26, cy = -570 + r * 29; hole(r % 6 === 5 ? rectP(cx - 9, cy - 2, 18, 4) : poly([[cx, cy - 11], [cx + 9, cy], [cx, cy + 11], [cx - 9, cy]])); } } }
  g.restore(); }
export function tree(x, y, s = 1, t = 0, sway = 0.02) { g.save(); g.translate(x, y); g.scale(s, s); g.rotate(Math.sin(t * 1.3 + x) * sway);
  fillP(poly([[-26, 0], [-16, -260], [-60, -330], [-10, -300], [0, -360], [12, -300], [70, -340], [20, -260], [30, 0]]), 'tree');
  const crown = smooth(Array.from({ length: 22 }, (_, i) => { const a = i / 22 * PI * 2, r = 170 * (1 + 0.14 * Math.sin(a * 7)); return [Math.cos(a) * r * 1.2, -430 + Math.sin(a) * r * 0.8]; })); fillP(crown, 'tree');
  for (let i = 0; i < 14; i++) { const a = rnd(i + x) * PI * 2, r = rnd(i + 3) * 120; g.save(); g.translate(Math.cos(a) * r * 1.2, -430 + Math.sin(a) * r * 0.7); g.rotate(a); hole(smooth([[0, 0], [8, -10], [0, -26], [-8, -10]])); g.restore(); }
  g.restore(); }
export function pot(x, y, s = 1) { g.save(); g.translate(x, y); g.scale(s, s); const b = smooth([[-40, 0], [-62, -50], [-40, -96], [-20, -104], [-26, -120], [26, -120], [20, -104], [40, -96], [62, -50], [40, 0]]); fillP(b, 'gold'); dotsAlong([[-56, -50], [56, -50]], 4, 16); g.restore(); }
export function bowl(x, y, s = 1) { g.save(); g.translate(x, y); g.scale(s, s); const b = new Path2D(); b.moveTo(-70, -40); b.lineTo(70, -40); b.quadraticCurveTo(62, 10, 0, 12); b.quadraticCurveTo(-62, 10, -70, -40); b.closePath(); fillP(b, 'gold'); dotsAlong([[-60, -26], [60, -26]], 3.5, 14); g.restore(); }
export function diya(x, y, t, s = 1) { g.save(); g.translate(x, y); g.scale(s, s); const b = smooth([[-40, -10], [40, -10], [26, 16], [-26, 16]]); fillP(b, 'gold'); g.restore();
  layer(3); g.save(); g.translate(x, y - 34 * s); const fl = 1 + 0.15 * Math.sin(t * 13 + x), gr = g.createRadialGradient(0, 0, 0, 0, 0, 70 * s * fl); gr.addColorStop(0, 'rgba(255,220,140,0.9)'); gr.addColorStop(1, 'rgba(255,150,40,0)'); g.fillStyle = gr; g.fillRect(-80 * s, -80 * s, 160 * s, 160 * s);
  g.fillStyle = 'rgba(255,245,210,0.95)'; g.beginPath(); g.ellipse(0, 0, 8 * s, 22 * s * fl, 0, 0, PI * 2); g.fill(); g.restore(); layer(2); }
/** words cut out of card and held up on a stick (title cards) */
export function cutText(s, x, y, size, p = 1, sticks = true) { if (p <= 0) return; g.save(); g.translate(x, y + (1 - eob(p)) * 300); g.font = `${size}px Yatra`; g.textAlign = 'center'; g.textBaseline = 'middle';
  const w = g.measureText(s).width; const card = new Path2D(); card.roundRect(-w / 2 - size * 0.4, -size * 0.75, w + size * 0.8, size * 1.5, size * 0.3); fillP(card, 'dark');
  g.save(); g.globalCompositeOperation = 'destination-out'; g.fillText(s, 0, size * 0.06); g.restore(); if (TH.mode === 'lace') { g.strokeStyle = TH.edge; g.lineWidth = 2; g.strokeText(s, 0, size * 0.06); }
  g.restore(); if (sticks) { const yy = y + (1 - eob(p)) * 300 + size * 0.75; stick(x - w * 0.3, yy, x - w * 0.3 - 20); stick(x + w * 0.3, yy, x + w * 0.3 + 20); } }
/** light motes / a glow on the light layer (shines through the screen) */
export function glow(x, y, r, a = 1, colr) { layer(3); const gr = g.createRadialGradient(x, y, 0, x, y, r); const c = colr || TH.holeGlow; gr.addColorStop(0, c); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.globalAlpha = a; g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); g.globalAlpha = 1; layer(2); }

// ── the screen and the frame ──
let CLOTH = null;
function cloth() { if (CLOTH && CLOTH.th === TH.name) return CLOTH.p; const o = document.createElement('canvas'); o.width = o.height = 256; const c = o.getContext('2d');
  for (let i = 0; i < 256; i += 3) { c.fillStyle = `rgba(${TH.fiber},${0.05 + rnd(i) * 0.04})`; c.fillRect(0, i, 256, 1); c.fillRect(i, 0, 1, 256); }
  for (let i = 0; i < 900; i++) { c.fillStyle = `rgba(${TH.fiber},${rnd(i + 1) * 0.08})`; c.fillRect(rnd(i + 2) * 256, rnd(i + 3) * 256, 2, 1); }
  CLOTH = { th: TH.name, p: ctx.createPattern(o, 'repeat') }; return CLOTH.p; }
export const flickerAt = (t) => TH.flicker * (0.05 * Math.sin(t * 9.3) + 0.035 * Math.sin(t * 23.1 + 1) + 0.03 * Math.sin(t * 3.7));
/** the lit screen behind the puppets (world space). lampX/Y = where the lamp is; dark 0..1 dims it; tint = a colour wash (red anger) */
export function screenBg(t, lampX = 540, lampY = 760, dark = 0, tint = null) {
  if (TH.mode === 'paper') { const gr = ctx.createLinearGradient(0, 0, 0, H); TH.sky.forEach((c, i) => gr.addColorStop(i / (TH.sky.length - 1), c)); ctx.fillStyle = gr; ctx.fillRect(-600, -600, W + 1200, H + 1200);
    for (let i = 0; i < 70; i++) { const tw = 0.5 + 0.5 * Math.sin(t * 2 + i); ctx.fillStyle = `rgba(255,240,220,${0.25 + 0.5 * tw * rnd(i)})`; ctx.beginPath(); ctx.arc(rnd(i + 5) * W, rnd(i + 6) * 800, 1.5 + rnd(i + 7) * 2, 0, PI * 2); ctx.fill(); }
    ctx.fillStyle = 'rgba(255,236,200,0.9)'; ctx.beginPath(); ctx.arc(780, 520, 150, 0, PI * 2); ctx.fill(); }
  else { const f = 1 + flickerAt(t), gr = ctx.createRadialGradient(lampX, lampY, 0, lampX, lampY, 1350 * f); const S = TH.screen; gr.addColorStop(0, S[0]); gr.addColorStop(0.35, S[1]); gr.addColorStop(0.75, S[2]); gr.addColorStop(1, S[3]);
    ctx.fillStyle = gr; ctx.fillRect(-600, -600, W + 1200, H + 1200); ctx.fillStyle = cloth(); ctx.fillRect(-600, -600, W + 1200, H + 1200); }
  if (tint) { ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = tint; ctx.fillRect(-600, -600, W + 1200, H + 1200); ctx.restore(); }
  if (dark > 0) { ctx.fillStyle = `rgba(0,0,0,${dark})`; ctx.fillRect(-600, -600, W + 1200, H + 1200); }
}
/** composite the four layers onto the screen */
export function composite(dark = 0) {
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  const [blur, fa] = TH.far; const mul = TH.mode === 'color';
  ctx.globalCompositeOperation = mul ? 'multiply' : 'source-over'; ctx.filter = blur ? `blur(${blur}px)` : 'none'; ctx.globalAlpha = fa; ctx.drawImage(LAY[0], 0, 0);
  ctx.filter = 'none'; ctx.globalAlpha = 1; ctx.drawImage(LAY[1], 0, 0); ctx.globalCompositeOperation = 'source-over'; ctx.filter = TH.mode === 'sil' ? 'blur(0.6px)' : 'none'; ctx.drawImage(LAY[2], 0, 0); ctx.filter = 'none';
  ctx.globalCompositeOperation = TH.mode === 'paper' ? 'screen' : 'lighter'; ctx.globalAlpha = 1 - dark; ctx.drawImage(LAY[3], 0, 0);
  ctx.restore();
}
/** the theatre: a scalloped valance on top and a carved wooden board at the bottom (screen space) */
export function frame(t) {
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  const v = new Path2D(); v.moveTo(0, 0); v.lineTo(W, 0); v.lineTo(W, 70); for (let i = 12; i >= 0; i--) { const x = i * W / 12; v.quadraticCurveTo(x + W / 24, 120, x, 70); } v.closePath();
  ctx.fillStyle = TH.board; ctx.fill(v); ctx.strokeStyle = TH.boardHi; ctx.lineWidth = 3; ctx.stroke(v); for (let i = 0; i < 12; i++) { ctx.fillStyle = TH.boardHi; ctx.beginPath(); ctx.arc(i * W / 12 + W / 24, 96, 6, 0, PI * 2); ctx.fill(); }
  const b = new Path2D(); b.moveTo(0, H); b.lineTo(0, BOARD + 30); for (let i = 0; i <= 8; i++) { const x = i * W / 8; b.quadraticCurveTo(x - W / 16, BOARD - 20, x, BOARD + 30); } b.lineTo(W, H); b.closePath();
  ctx.fillStyle = TH.board; ctx.fill(b); ctx.strokeStyle = TH.boardHi; ctx.lineWidth = 4; ctx.stroke(b);
  ctx.globalAlpha = 0.5; for (let i = 0; i < 26; i++) { ctx.fillStyle = TH.boardHi; ctx.beginPath(); ctx.arc(30 + i * 40.8, 1880, 4, 0, PI * 2); ctx.fill(); } ctx.globalAlpha = 1;
  ctx.restore();
}
export function vignette(dark = 0) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); const vg = ctx.createRadialGradient(540, 820, 500, 540, 900, 1300); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, `rgba(0,0,0,${0.5 + dark * 0.4})`); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H); ctx.restore(); }

// ── captions: on the wooden board, the spoken word lit ──
let CH = [];
export function buildCaptions(script) {
  CH = []; script.lines.forEach((ln, i) => { const toks = (ln.caps || ln.text).split(/\s+/).filter(Boolean), ws = T.words.filter((w) => w.line === i); let cur = [];
    toks.forEach((tk, k) => { const wd = ws[Math.min(k, ws.length - 1)]; cur.push({ text: tk.replace(/\*/g, ''), key: tk.includes('*'), s: wd.s, e: wd.e });
      if (cur.map((x) => x.text).join(' ').length >= 18 || /[.,?!।]$/.test(tk) || k === toks.length - 1) { CH.push(cur); cur = []; } }); });
  CH.forEach((c, i) => { c.s = c[0].s - 0.05; c.e = i < CH.length - 1 ? Math.min(CH[i + 1][0].s - 0.05, c[c.length - 1].e + 1.2) : T.dur; });
}
export function caption(t, y = 1762) {
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); const c = CH.find((x) => t >= x.s && t < x.e); if (!c) { ctx.restore(); return; }
  ctx.font = '66px Yatra'; ctx.textBaseline = 'middle'; const sp = ctx.measureText(' ').width, ws = c.map((w) => ctx.measureText(w.text).width), tw = ws.reduce((a, b) => a + b, 0) + sp * (c.length - 1);
  const k = eob(prog(t, c.s, 0.18)); let x = 540 - tw / 2; ctx.translate(540, y); ctx.scale(k, k); ctx.translate(-540, -y);
  c.forEach((w, i) => { const on = t >= w.s && t < w.e + 0.15; ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillText(w.text, x + 3, y + 4); ctx.fillStyle = on || w.key ? TH.capHi : TH.cap; ctx.fillText(w.text, x, y);
    if (on) { ctx.fillStyle = TH.capHi; ctx.fillRect(x, y + 40, ws[i], 5); } x += ws[i] + sp; });
  ctx.restore();
}
export const captionList = () => CH.map((c) => ({ s: +c.s.toFixed(3), e: +c.e.toFixed(3), text: c.map((w) => w.text).join(' ') }));
