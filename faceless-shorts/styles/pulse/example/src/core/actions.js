// Actions: a library of reusable moves for Actors, and a Director that plays them on a timeline, blending between them.
//   const dir = new Director(actor, { x: 0, z: 0, ry: 0 })       // where the actor starts
//   dir.do(Wd('drink', 3), 'drink', { dur: 2 })                  // start a move ON A WORD
//      .do(Wd('walks', 4), 'walk', { to: [1.5, -2] })            // walk / run move the actor; later moves start there
//      .talk(L(5), Le(5))                                         // mouth moves (with any move)
//   dir.update(t)                                                 // every frame, before rendering
// Every move: { dur, face, look, lookAt: [x, y, z], blend (s, default 0.3), side: 'L'|'R', place: [x, z, ry] (jump there first; use
//   with blend: 0 on a cut) } + its own options.
// ACTIONS lists them all (name → one-line description); see STYLE.md.
import { FACES, FACE_KEYS, HANDS } from './actor.js';

// ── pose maths ───────────────────────────────────────────────────────────
const ARR = ['spine', 'head', 'shL', 'shR', 'wrL', 'wrR', 'hipL', 'hipR', 'look'];
const NUM = ['hipsY', 'elL', 'elR', 'knL', 'knR', 'ankL', 'ankR', 'handL', 'handR', 'idxL', 'idxR', 'reachR', 'ikL', 'ikR', ...FACE_KEYS];
const ROOT = ['x', 'y', 'z', 'rx', 'ry', 'rz'];
export const REST = {
  spine: [0, 0, 0], head: [0, 0, 0], shL: [4, 0, 8], shR: [4, 0, 8], wrL: [0, 0, 0], wrR: [0, 0, 0], hipL: [0, 0, 2], hipR: [0, 0, 2], look: [0, 0],
  hipsY: 0, elL: 12, elR: 12, knL: 2, knR: 2, ankL: 0, ankR: 0, handL: 0.3, handR: 0.3, idxL: 0.3, idxR: 0.3, reachR: 0, ikL: 0, ikR: 0, ...FACES.neutral,
  root: { x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0 },
};
/** full numeric pose from a partial one (face presets and hand names expanded) */
export function norm(p = {}) {
  const o = { ...REST, root: { ...REST.root } };
  if (p.face) Object.assign(o, FACES[p.face]);
  for (const k of ARR) o[k] = (p[k] || REST[k]).slice();   // always a fresh copy: callers add to these (lookAt), REST must never change
  for (const k of NUM) if (p[k] != null && typeof p[k] === 'number') o[k] = p[k];
  for (const k of ['L', 'R']) { const h = p['hand' + k]; if (typeof h === 'string') { o['hand' + k] = HANDS[h]; o['idx' + k] = h === 'point' ? 0 : HANDS[h]; } else if (typeof h === 'number' && p['idx' + k] == null) o['idx' + k] = h; }
  if (p.root) Object.assign(o.root, p.root);
  return o;
}
export function mix(a, b, k) {
  const o = { root: {} };
  for (const key of ARR) o[key] = a[key].map((v, i) => v + (b[key][i] - v) * k);
  for (const key of NUM) o[key] = a[key] + (b[key] - a[key]) * k;
  for (const key of ROOT) o.root[key] = key === 'ry' ? a.root.ry + angDiff(a.root.ry, b.root.ry) * k : a.root[key] + (b.root[key] - a.root[key]) * k;
  return o;
}
const angDiff = (a, b) => ((((b - a) % 360) + 540) % 360) - 180;
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
/** keyframes [[sec, pose], ...]; negative sec = from the end of the move. Returns a full pose. */
function keys(u, dur, list) {
  const K = list.map(([t, p]) => [t < 0 ? Math.max(0, dur + t) : Math.min(t, dur), norm(p)]).sort((a, b) => a[0] - b[0]);
  if (u <= K[0][0]) return K[0][1];
  for (let i = 0; i < K.length - 1; i++) if (u <= K[i + 1][0]) return mix(K[i][1], K[i + 1][1], ease((u - K[i][0]) / ((K[i + 1][0] - K[i][0]) || 1e-6)));
  return K[K.length - 1][1];
}
/** mirror a right-handed pose to the left (side: 'L') */
function mirror(p) {
  const o = { ...p }; const sw = (a, b) => { const t = o[a]; o[a] = o[b]; o[b] = t; };
  ['sh', 'el', 'wr', 'hand', 'idx', 'hip', 'kn', 'ank'].forEach((j) => sw(j + 'L', j + 'R'));
  if (o.spine) o.spine = [o.spine[0], -o.spine[1], -o.spine[2]]; if (o.head) o.head = [o.head[0], -o.head[1], -o.head[2]]; if (o.look) o.look = [-o.look[0], o.look[1]];
  return o;
}
const SIT = { hipsY: -0.42, hipL: [88, 0, 6], hipR: [88, 0, 6], knL: 88, knR: 88 };
const S = (p) => ({ shL: [4, 0, 8], shR: [4, 0, 8], elL: 12, elR: 12, ...p });

// ── the library: name → (u, c) => pose. u = seconds into the move, c = { dur, o: options, from, to, t } ──
const one = (list) => (u, c) => keys(u, c.dur, list);                         // one-shot keyframed move (holds the middle)
const W = Math.sin;
const CLIPS = {
  idle: (u) => S({ spine: [W(u * 1.7) * 0.8, 0, W(u * 0.6) * 0.8], head: [W(u * 1.3) * 1.5, W(u * 0.5) * 3, 0] }),
  stand: (u) => S({ spine: [1 + W(u * 1.7) * 0.6, 0, 0] }),
  walk: (u, c) => locomotion(u, c, 1.25, 0.95, 1), run: (u, c) => locomotion(u, c, 3.4, 1.35, 2.2),
  turn: (u) => S({}),
  wave: (u) => S({ shR: [15, 0, 140], elR: 40 + 22 * W(u * 11), wrR: [0, 0, 0], handR: 'open', face: 'happy', head: [0, 0, -6] }),
  point: (u, c) => S({ shR: [80, 0, 22], elR: 4, handR: 'point', spine: [0, -(c.o.turn || 0) * 0.5, 0], head: [0, -(c.o.turn || 0) * 0.5, 0] }),
  shrug: one([[0, S({})], [0.35, S({ shL: [8, 55, 18], elL: 95, wrL: [0, 0, 0], handL: 'open', shR: [8, 55, 18], elR: 95, wrR: [0, 0, 0], handR: 'open', head: [0, 0, 12], spine: [-3, 0, 0], brow: 0.7, smile: -0.35 })], [-0.35, S({ shL: [8, 55, 18], elL: 95, wrL: [0, 0, 0], handL: 'open', shR: [8, 55, 18], elR: 95, wrR: [0, 0, 0], handR: 'open', head: [0, 0, 12], spine: [-3, 0, 0], brow: 0.7, smile: -0.35 })], [-0.01, S({})]]),
  nod: (u) => S({ head: [8 + 10 * W(u * 9), 0, 0] }),
  shake: (u) => S({ head: [4, 22 * W(u * 9), 0], face: 'worried' }),
  talk: (u) => S({ shR: [32 + 6 * W(u * 2.3), -10, 12], elR: 75 + 10 * W(u * 3.1), handR: 'open', wrR: [0, 40, 0], shL: [10 + 4 * W(u * 1.7), 0, 10], elL: 25, head: [2 * W(u * 2), 6 * W(u * 0.9), 0], spine: [0, 4 * W(u * 0.8), 0] }),
  holdHead: (u) => S({ shL: [72, -22, 52], elL: 142, wrL: [0, 0, 18], handL: 'open', shR: [72, -22, 52], elR: 142, wrR: [0, 0, 18], handR: 'open', head: [12 + 3 * W(u * 4), 4 * W(u * 2.2), 0], spine: [10, 0, 0], face: 'pain' }),
  clutchChest: (u) => S({ shR: [38, -42, 4], elR: 112, handR: 'open', shL: [12, 0, 14], elL: 30, spine: [16 + 2 * W(u * 6), 0, 0], head: [10, 0, 0], hipsY: -0.03, knL: 12, knR: 12, hipL: [8, 0, 2], hipR: [8, 0, 2], face: 'pain' }),
  clutchStomach: (u) => S({ shL: [26, -35, 6], elL: 100, handL: 'open', shR: [26, -35, 6], elR: 100, handR: 'open', spine: [22 + 2 * W(u * 5), 0, 0], head: [12, 0, 0], hipsY: -0.05, knL: 20, knR: 20, hipL: [14, 0, 2], hipR: [14, 0, 2], face: 'pain' }),
  wipeSweat: (u, c) => S({ shR: [108, -30 + 35 * clamp(u / c.dur), 28], elR: 132, wrR: [0, 0, 0], handR: 'open', head: [-6, 0, 0], face: 'tired', lid: 0.35 }),
  yawn: one([[0, S({})], [0.5, S({ shR: [90, -38, 6], elR: 112, wrR: [-35, 0, 0], handR: 'open', head: [-16, 0, 0], open: 1, lid: 0.85, brow: 0.3, reachR: 1 })], [-0.4, S({ shR: [90, -38, 6], elR: 112, wrR: [-35, 0, 0], handR: 'open', head: [-16, 0, 0], open: 1, lid: 0.85, brow: 0.3, reachR: 1 })], [-0.01, S({ face: 'tired' })]]),
  stretch: one([[0, S({})], [0.6, S({ shL: [170, 0, 18], elL: 8, shR: [170, 0, 18], elR: 8, handL: 'open', handR: 'open', spine: [-6, 0, 0], head: [-10, 0, 0], lid: 0.7, open: 0.6 })], [-0.4, S({ shL: [170, 0, 18], elL: 8, shR: [170, 0, 18], elR: 8, handL: 'open', handR: 'open', spine: [-6, 0, 0], head: [-10, 0, 0], lid: 0.7, open: 0.6 })], [-0.01, S({})]]),
  crossArms: (u) => S({ shL: [42, -62, 4], elL: 112, shR: [44, -62, 4], elR: 108, head: [0, 4 * W(u * 0.7), 0], spine: [0, 0, 1.5 * W(u * 0.6)] }),
  shiver: (u) => S({ shL: [42, -62, 4], elL: 118, shR: [44, -62, 4], elR: 114, spine: [10, 0, 1.2 * W(u * 40)], head: [8, 2 * W(u * 37), 0], hipsY: -0.02, knL: 10, knR: 10, face: 'worried' }),
  lookAround: (u) => S({ head: [-2, 38 * W(u * 1.6), 0], look: [20 * W(u * 1.6), 0], spine: [0, 10 * W(u * 1.6), 0], face: 'worried' }),
  shock: one([[0, S({})], [0.18, S({ spine: [-12, 0, 0], shL: [35, 0, 35], elL: 85, handL: 'open', shR: [35, 0, 35], elR: 85, handR: 'open', face: 'shock', root: { z: -0.12 }, head: [-6, 0, 0] })], [-0.01, S({ spine: [-6, 0, 0], shL: [25, 0, 25], elL: 70, handL: 'open', shR: [25, 0, 25], elR: 70, handR: 'open', face: 'shock', root: { z: -0.12 } })]]),
  cheer: (u) => S({ shL: [160, 0, 28], elL: 18, handL: 'fist', shR: [160, 0, 28], elR: 18, handR: 'fist', face: 'happy', open: 0.7, hipsY: -Math.abs(W(u * 7)) * 0.04, knL: Math.abs(W(u * 7)) * 20, knR: Math.abs(W(u * 7)) * 20, head: [-8, 0, 0] }),
  facepalm: (u) => S({ shR: [72, -34, 14], elR: 150, handR: 'open', head: [18, 0, 0], spine: [6, 0, 0], face: 'tired', lid: 0.9 }),
  give: one([[0, S({})], [0.5, S({ shR: [68, -8, 4], elR: 18, handR: 'grip', spine: [6, 0, 0], face: 'happy' })], [-0.01, S({ shR: [68, -8, 4], elR: 18, handR: 'grip', spine: [6, 0, 0], face: 'happy' })]]),
  reach: one([[0, S({})], [0.5, S({ shR: [68, -8, 4], elR: 18, handR: 'open', spine: [6, 0, 0] })], [-0.01, S({ shR: [68, -8, 4], elR: 18, handR: 'grip', spine: [6, 0, 0] })]]),
  carry: () => S({ shR: [14, -6, 8], elR: 88, handR: 'grip' }),
  drink: one([[0, S({ shR: [14, -6, 8], elR: 88, handR: 'grip' })], [0.45, S({ shR: [70, -30, 8], elR: 118, wrR: [0, 0, 0], handR: 'grip', reachR: 0.55 })],
    [0.85, S({ shR: [92, -35, 6], elR: 110, wrR: [-25, 0, 0], handR: 'grip', head: [-20, 0, 0], lid: 0.75, reachR: 1 })], [-0.6, S({ shR: [92, -35, 6], elR: 110, wrR: [-25, 0, 0], handR: 'grip', head: [-20, 0, 0], lid: 0.75, reachR: 1 })],
    [-0.2, S({ shR: [14, -6, 8], elR: 88, handR: 'grip', face: 'happy' })]]),
  eat: (u) => { const k = Math.pow(Math.max(0, W(u * 4)), 2); return S({ shR: [30 + 58 * k, -30 - 10 * k, 8], elR: 105 + 15 * k, wrR: [-40 * k, 0, 0], handR: 'grip', head: [6 - 6 * k, 0, 0], open: 0.6 * k, lid: 0.2, reachR: k }); },
  cough: (u) => { const k = Math.pow(Math.max(0, W(u * 8)), 6); return S({ shR: [84, -40, 6], elR: 118, wrR: [-35, 0, 0], handR: 'fist', spine: [8 + 12 * k, 0, 0], head: [10 + 8 * k, 0, 0], lid: 0.5 + 0.4 * k, brow: -0.3, reachR: 1 }); },
  scratchHead: (u) => S({ shR: [118, -12, 62], elR: 135 + 8 * W(u * 14), handR: 0.5, head: [4, 0, -10], face: 'worried', smile: -0.2, brow: 0.5, tilt: -0.3 }),
  checkWatch: () => S({ shL: [22, -45, 8], elL: 98, wrL: [0, 0, 0], head: [28, -14, 0], look: [-6, 10] }),
  phone: (u) => S({ shR: [40, -16, 42], elR: 150, handR: 'grip', head: [0, 0, 10 + 2 * W(u * 1.4)] }),
  hug: () => S({ shL: [65, 25, 40], elL: 45, shR: [65, 25, 40], elR: 45, handL: 'open', handR: 'open', face: 'happy', lid: 0.3 }),
  crouch: () => S({ hipsY: -0.45, hipL: [105, 0, 10], hipR: [105, 0, 10], knL: 135, knR: 135, ankL: -25, ankR: -25, spine: [22, 0, 0], shL: [30, 0, 10], elL: 30, shR: [30, 0, 10], elR: 30 }),
  sit: (u) => S({ hipsY: -0.42, hipL: [88, 0, 6], hipR: [88, 0, 6], knL: 88, knR: 88, spine: [2 + W(u * 1.5) * 0.6, 0, 0], shL: [22, 0, 10], elL: 58, shR: [22, 0, 10], elR: 58 }),
  sitSlump: () => S({ hipsY: -0.44, hipL: [80, 0, 8], hipR: [80, 0, 8], knL: 80, knR: 80, spine: [20, 0, 0], head: [22, 0, 0], shL: [16, 0, 10], elL: 40, shR: [16, 0, 10], elR: 40, face: 'tired' }),
  tired: (u) => S({ spine: [14, 0, 0], head: [18 + 2 * W(u * 1.2), 0, 0], shL: [2, 0, 4], shR: [2, 0, 4], elL: 6, elR: 6, hipsY: -0.02, knL: 8, knR: 8, face: 'tired', lid: 0.55 }),
  dizzy: (u) => S({ spine: [4, 0, 6 * W(u * 2.2)], head: [6 + 6 * W(u * 3), 10 * W(u * 2.2), 8 * W(u * 2.7)], shL: [8, 0, 22], elL: 20, shR: [8, 0, 22], elR: 20, handL: 'open', handR: 'open', face: 'worried', lid: 0.45, look: [12 * W(u * 4), 6 * W(u * 3)] }),
  faint: one([[0, S({ face: 'tired', lid: 0.5 })], [0.45, S({ hipsY: -0.16, hipL: [24, 0, 4], hipR: [24, 0, 4], knL: 48, knR: 48, spine: [12, 0, 4], head: [22, 0, 10], shL: [6, 0, 14], shR: [6, 0, 14], face: 'tired', lid: 0.9 })],
    [1.0, S({ root: { rz: 84, y: 0.16 }, hipsY: -0.06, hipL: [20, 0, 4], hipR: [26, 0, 4], knL: 30, knR: 40, spine: [6, 0, 0], head: [6, 0, -14], shL: [10, 0, 24], shR: [30, 0, 30], elL: 20, elR: 30, lid: 1, open: 0.2, brow: -0.1, tilt: -0.2 })],
    [-0.01, S({ root: { rz: 84, y: 0.16 }, hipsY: -0.06, hipL: [20, 0, 4], hipR: [26, 0, 4], knL: 30, knR: 40, spine: [6, 0, 0], head: [6, 0, -14], shL: [10, 0, 24], shR: [30, 0, 30], elL: 20, elR: 30, lid: 1, open: 0.2, brow: -0.1, tilt: -0.2 })]]),
  lie: (u, c) => S({ root: { rx: -90, y: 0.13 }, head: [-6, 0, 0], shL: [2, 0, 12], shR: [2, 0, 12], lid: c.o.sleep ? 1 : 0.1, spine: [W(u * 1.4) * 0.8, 0, 0] }),
  sleep: (u) => S({ root: { rx: -90, y: 0.13 }, head: [-4, 0, 8], shL: [2, 0, 14], shR: [30, 0, 30], elR: 70, lid: 1, spine: [W(u * 1.2) * 1.2, 0, 0], smile: 0 }),
  bedPhone: (u) => S({ root: { rx: -90, y: 0.13 }, head: [14, 0, 0], shR: [86, -18, 8], elR: 72, wrR: [-30, 0, 0], handR: 'grip', shL: [4, 0, 14], elL: 20, lid: 0.35, look: [0, 8], spine: [W(u * 1.4) * 0.6, 0, 0] }),
  sitPhone: (u) => S({ ...SIT, spine: [10, 0, 0], head: [26 + W(u * 0.9) * 1.5, 0, 0], shL: [22, -26, 8], elL: 98, handL: 'grip', shR: [22, -26, 8], elR: 98, handR: 'grip', lid: 0.35, look: [0, 12] }),
  nodOff: one([[0, S({ ...SIT, head: [6, 0, 0], lid: 0.45, shL: [26, -20, 8], elL: 70, shR: [26, -20, 8], elR: 70 })], [0.5, S({ ...SIT, head: [12, 0, 0], lid: 0.8, shL: [26, -20, 8], elL: 70, shR: [26, -20, 8], elR: 70 })],
    [1.1, S({ ...SIT, head: [42, 0, 6], spine: [8, 0, 0], lid: 1, open: 0.15, shL: [24, -20, 8], elL: 66, shR: [24, -20, 8], elR: 66 })], [1.35, S({ ...SIT, head: [-8, 0, 0], spine: [-4, 0, 0], lid: 0, brow: 0.8, open: 0.3, shL: [30, -20, 8], elL: 72, shR: [30, -20, 8], elR: 72 })],
    [-0.01, S({ ...SIT, head: [2, 0, 0], face: 'worried', shL: [28, -20, 8], elL: 72, shR: [28, -20, 8], elR: 72 })]]),
  stagger: (u, c) => { const p = locomotion(u, c, 0.8, 0.75, 0.8); p.spine = [p.spine[0] + 6, p.spine[1], 7 * W(u * 2.3)]; p.head = [14 + 4 * W(u * 3.1), 8 * W(u * 1.7), 7 * W(u * 2.3)]; p.shL = [p.shL[0], 0, 16]; p.shR = [p.shR[0], 0, 16]; return { ...p, face: 'tired', lid: 0.6 }; },
  sitScratch: (u) => S({ ...SIT, shR: [118, -12, 62], elR: 135 + 8 * W(u * 14), handR: 0.5, head: [4, 0, -10], face: 'worried', smile: -0.2, brow: 0.5, tilt: -0.3, shL: [22, 0, 10], elL: 58 }),
  sitLook: (u) => S({ ...SIT, head: [-2, 34 * W(u * 1.3), 0], look: [18 * W(u * 1.3), 0], spine: [2, 8 * W(u * 1.3), 0], shL: [22, 0, 10], elL: 58, shR: [22, 0, 10], elR: 58, face: 'worried' }),
  pushups: (u) => { const k = 0.5 + 0.5 * W(u * 4); return S({ root: { rx: 72 - 8 * k, y: 0.08 + 0.14 * k }, shL: [80, 0, 14], elL: 70 * (1 - k), shR: [80, 0, 14], elR: 70 * (1 - k), handL: 'open', handR: 'open', head: [-20, 0, 0], face: 'pain', lid: 0.2 }); },
  jumpingJacks: (u) => { const k = 0.5 - 0.5 * Math.cos(u * 7); return S({ shL: [5, 0, 8 + 150 * k], elL: 10, shR: [5, 0, 8 + 150 * k], elR: 10, hipL: [0, 0, 2 + 14 * k], hipR: [0, 0, 2 + 14 * k], root: { y: Math.abs(W(u * 7)) * 0.08 }, handL: 'open', handR: 'open', face: 'happy' }); },

  // ── feelings (the face does most of it; see FACES in actor.js) ──
  // laugh: timed to its sound (data/vocals/<who>-laugh.wav: a recorded laugh, ~1.8 s of "ha-ha-ha" then a breath).
  // Bursts out (head back, points at whatever is funny), folds forward with a hand on the belly, every "ha" jerks the body
  // and squeezes the eyes; then straightens up, still smiling, to talk.
  laugh: (u) => {
    const ha = (a, b, hz) => (u > a && u < b ? Math.pow(Math.abs(W((u - a) * hz * Math.PI)), 1.6) * Math.min(1, (b - u) / 0.15) : 0);
    const k = ha(0.05, 1.8, 4.6) * (1 - 0.3 * clamp((u - 1.2) / 0.6)), breath = clamp(1 - Math.abs(u - 1.95) / 0.2);
    const burst = ease(clamp(u / 0.2)) * (1 - ease(clamp((u - 0.25) / 0.5)));                // head thrown back at the start
    const fold = ease(clamp((u - 0.35) / 0.7)) * (1 - ease(clamp((u - 2.0) / 0.7)));           // doubled over, then upright again
    const pt = ease(clamp((u - 0.12) / 0.25)) * (1 - ease(clamp((u - 0.9) / 0.35)));           // points at it
    const belly = ease(clamp((u - 0.2) / 0.4)) * (1 - ease(clamp((u - 2.2) / 0.5))), after = clamp((u - 2.1) / 0.6);
    const chuckle = after * 0.35 * Math.abs(W(u * 8)) * (1 - clamp((u - 3.2) / 0.6));
    return S({
      spine: [2 - 6 * burst + 20 * fold + 5 * k + 2 * chuckle, 0, 2 * W(u * 3) * fold], head: [-14 * burst + 4 * fold + 5 * k - 4 * breath - 3 * after, -4 * fold, 5 * fold],
      hipsY: -0.035 * fold - 0.012 * k, knL: 4 + 16 * fold + 5 * k, knR: 4 + 16 * fold + 5 * k, hipL: [2 + 10 * fold, 0, 2], hipR: [2 + 10 * fold, 0, 2],
      shL: [4 + 22 * belly, -35 * belly, 8 - 2 * belly], elL: 12 + 88 * belly, handL: 0.35, ikL: belly,     // hand on the belly (CONTACT), then down
      shR: [6 + 44 * pt + 16 * fold * (1 - pt), -6 * pt, 12 + 8 * pt], elR: 10, handR: 0.2 + 0.1 * (1 - pt),   // an open hand at it, then hangs clear
      face: 'laugh', open: (0.3 + 0.55 * k + 0.25 * breath + 0.25 * burst) * (1 - after) + 0.05, lid: 0.35 + 0.4 * k + 0.2 * fold - 0.25 * breath, squint: 0.4 + 0.4 * k,
    });
  },
  giggle: (u) => { const k = Math.abs(W(u * 13)); return S({ shR: [90, -38, 6], elR: 118, wrR: [-30, 0, 0], handR: 'open', ikR: ease(clamp(u / 0.3)), spine: [4 + 3 * k, 0, 0], head: [8 + 3 * k, 0, 6], face: 'laugh', open: 0.2, lid: 0.55 }); },
  cry: (u) => { const k = W(u * 9), e = ease(clamp(u / 0.4)); return S({ shL: [72, -32, 40], elL: 146, handL: 'open', shR: [72, -32, 40], elR: 146, handR: 'open', ikL: e, ikR: e, spine: [14 + 2 * k, 0, 0], head: [26 + 2 * k, 0, 0], hipsY: -0.02, knL: 8, knR: 8, face: 'crying' }); },
  gasp: one([[0, S({})], [0.18, S({ shR: [88, -38, 6], elR: 116, wrR: [-30, 0, 0], handR: 'open', ikR: 1, spine: [-8, 0, 0], head: [-6, 0, 0], root: { z: -0.05 }, face: 'shock' })], [-0.01, S({ shR: [88, -38, 6], elR: 116, wrR: [-30, 0, 0], handR: 'open', ikR: 1, spine: [-4, 0, 0], root: { z: -0.05 }, face: 'scared' })]]),
  sigh: one([[0, S({})], [0.5, S({ shL: [4, 0, 4], shR: [4, 0, 4], spine: [-4, 0, 0], head: [-8, 0, 0], lid: 0.3, open: 0.2 })], [1.2, S({ shL: [0, 0, 6], shR: [0, 0, 6], spine: [12, 0, 0], head: [20, 0, 0], face: 'tired', lid: 0.6 })], [-0.01, S({ shL: [0, 0, 6], shR: [0, 0, 6], spine: [10, 0, 0], head: [16, 0, 0], face: 'tired', lid: 0.5 })]]),
  eyeRoll: (u, c) => { const k = clamp(u / 0.9); return S({ head: [-6 * W(k * Math.PI), 6 * W(k * Math.PI), -8], look: [26 * Math.cos(k * Math.PI), 22 * W(k * Math.PI)], face: 'bored', lid: 0.15 + 0.3 * k, shL: [10, 0, 10], shR: [10, 0, 10] }); },
  think: (u) => S({ shR: [62, -42, 8], elR: 142, wrR: [-20, 0, 0], handR: 0.6, ikR: ease(clamp(u / 0.5)), shL: [42, -62, 4], elL: 112, head: [-4, 0, -8 + 2 * W(u)], look: [14, 12], face: 'confused' }),
  akimbo: (u) => S({ shL: [8, 28, 42], elL: 112, handL: 'fist', shR: [8, 28, 42], elR: 112, handR: 'fist', spine: [-3, 0, 0], head: [-4, 4 * W(u * 0.8), 0], face: 'determined' }),
  clap: (u) => { const k = Math.abs(W(u * 9)); return S({ shL: [52, -30 - 16 * k, 12], elL: 72, handL: 'open', shR: [52, -30 - 16 * k, 12], elR: 72, handR: 'open', face: 'happy' }); },
  fistPump: one([[0, S({})], [0.25, S({ shR: [100, 0, 24], elR: 100, handR: 'fist', face: 'excited' })], [0.45, S({ shR: [12, -10, 12], elR: 118, handR: 'fist', spine: [12, 0, 0], hipsY: -0.04, knL: 14, knR: 14, face: 'excited' })], [-0.01, S({ shR: [14, -10, 12], elR: 112, handR: 'fist', spine: [6, 0, 0], face: 'happy' })]]),
  bow: one([[0, S({})], [0.6, S({ spine: [38, 0, 0], head: [20, 0, 0], shL: [30, 0, 4], shR: [30, 0, 4], elL: 8, elR: 8, lid: 0.4 })], [-0.5, S({ spine: [38, 0, 0], head: [20, 0, 0], shL: [30, 0, 4], shR: [30, 0, 4], elL: 8, elR: 8, lid: 0.4 })], [-0.01, S({ face: 'happy' })]]),
  argue: (u) => { const k = Math.pow(Math.max(0, W(u * 5)), 2), j = Math.pow(Math.max(0, W(u * 5 + 2)), 2); return S({ shR: [40 + 30 * k, -20, 14], elR: 80 + 25 * k, handR: k > 0.5 ? 'point' : 'open', shL: [34 + 26 * j, -20, 14], elL: 85 + 20 * j, handL: 'open', spine: [8 + 4 * k, 0, 0], head: [4 - 6 * k, 0, 0], face: 'angry', open: 0.15 + 0.4 * Math.abs(W(u * 13)) }); },
  stomp: one([[0, S({ face: 'angry' })], [0.25, S({ hipR: [55, 0, 2], knR: 70, shL: [20, 0, 20], elL: 90, handL: 'fist', shR: [20, 0, 20], elR: 90, handR: 'fist', face: 'angry', spine: [-4, 0, 0] })], [0.4, S({ hipR: [4, 0, 2], knR: 6, shL: [16, 0, 16], elL: 95, handL: 'fist', shR: [16, 0, 16], elR: 95, handR: 'fist', spine: [8, 0, 0], face: 'angry' })], [-0.01, S({ shL: [16, 0, 16], elL: 95, handL: 'fist', shR: [16, 0, 16], elR: 95, handR: 'fist', face: 'angry' })]]),

  // ── two people (give "with": the other role; they face each other, the one who starts steps in to the right distance,
  //    and the partner's matching move is added for you: see PAIRS) ──
  handshake: (u) => { const k = clamp(u / 0.45), pump = u > 0.45 && u < 1.6 ? 5 * W((u - 0.45) * 14) : 0; return S({ shR: [10 + 40 * ease(k) + pump, -14 * k, 4], elR: 12 + 18 * k, wrR: [0, 0, 0], handR: k > 0.8 ? 'grip' : 'open', spine: [4 * k, 0, 0], face: 'happy', ikR: ease(k) }); },
  highFive: one([[0, S({})], [0.28, S({ shR: [158, -8, 22], elR: 55, handR: 'open', spine: [-4, 0, 0], face: 'excited', ikR: 0.3 })], [0.42, S({ shR: [128, -16, 10], elR: 12, handR: 'open', spine: [6, 0, 0], face: 'excited', ikR: 1 })], [0.75, S({ shR: [120, -12, 10], elR: 20, handR: 'open', face: 'happy', ikR: 0.5 })], [-0.01, S({ face: 'happy' })]]),
  fistBump: one([[0, S({})], [0.3, S({ shR: [52, -12, 4], elR: 60, handR: 'fist', face: 'happy' })], [0.45, S({ shR: [58, -12, 4], elR: 18, handR: 'fist', spine: [4, 0, 0], face: 'happy', ikR: 1 })], [0.8, S({ shR: [52, -12, 4], elR: 40, handR: 'fist', face: 'happy', ikR: 0.6 })], [-0.01, S({ face: 'happy' })]]),
  embrace: (u) => { const k = ease(clamp(u / 0.6)); return S({ shL: [70 * k + 4, 34 * k, 20 + 10 * k], elL: 12 + 68 * k, handL: 'open', shR: [70 * k + 4, 34 * k, 20 + 10 * k], elR: 12 + 68 * k, handR: 'open', spine: [8 * k, 0, 0], head: [6 * k, 28 * k, 0], face: 'love', lid: 0.2 + 0.5 * k, ikL: k, ikR: k }); },
  pat: (u) => { const k = clamp(u / 0.4), tap = u > 0.4 ? 10 * Math.max(0, W((u - 0.4) * 12)) : 0; return S({ shR: [10 + 78 * ease(k), -10, 14], elR: 14 + 36 * k + tap, handR: 'open', wrR: [20 * k, 0, 0], face: 'happy', ikR: k * (1 - 0.25 * tap / 10) }); },
  whisper: (u) => { const k = ease(clamp(u / 0.5)); return S({ shL: [10 + 58 * k, -32 * k, 10 + 22 * k], elL: 12 + 130 * k, handL: 'open', reachR: 0, spine: [12 * k, -14 * k, 0], head: [4 * k, -26 * k, 6 * k], face: 'smug', open: 0.08 + 0.12 * Math.abs(W(u * 11)) * k }); },
  listen: (u) => { const k = ease(clamp(u / 0.5)); return S({ spine: [4 * k, 8 * k, 0], head: [2, 30 * k, -8 * k], look: [-18 * k, 0], face: u > 1 ? 'surprised' : 'neutral' }); },
  push: one([[0, S({})], [0.2, S({ shL: [58, -14, 12], elL: 100, handL: 'open', shR: [58, -14, 12], elR: 100, handR: 'open', spine: [-2, 0, 0], face: 'angry' })], [0.38, S({ shL: [80, -14, 12], elL: 10, handL: 'open', shR: [80, -14, 12], elR: 10, handR: 'open', spine: [14, 0, 0], root: { z: 0.12 }, face: 'angry', ikL: 1, ikR: 1 })], [-0.01, S({ shL: [30, 0, 10], elL: 30, shR: [30, 0, 10], elR: 30, root: { z: 0.12 }, face: 'angry' })]]),
  slap: one([[0, S({})], [0.25, S({ shR: [96, 10, 92], elR: 55, handR: 'open', spine: [0, 14, 0], face: 'angry' })], [0.4, S({ shR: [78, -62, 12], elR: 18, handR: 'open', spine: [4, -16, 0], face: 'angry', ikR: 1 })], [-0.01, S({ shR: [30, -20, 10], elR: 30, handR: 'open', face: 'angry' })]]),
  handOver: one([[0, S({ shR: [14, -6, 8], elR: 88, handR: 'grip' })], [0.55, S({ shR: [62, -12, 4], elR: 20, handR: 'grip', spine: [6, 0, 0], face: 'happy', ikR: 1 })], [0.8, S({ shR: [62, -12, 4], elR: 20, handR: 'open', spine: [6, 0, 0], face: 'happy', ikR: 1 })], [-0.01, S({ face: 'happy' })]]),
  take: one([[0, S({})], [0.4, S({ shR: [62, -12, 4], elR: 22, handR: 'open', spine: [5, 0, 0], face: 'surprised', ikR: 1 })], [0.6, S({ shR: [62, -12, 4], elR: 22, handR: 'grip', spine: [5, 0, 0], face: 'happy', ikR: 1 })], [-0.01, S({ shR: [14, -6, 8], elR: 88, handR: 'grip', face: 'happy' })]]),
  stumbleBack: one([[0, S({ face: 'shock' })], [0.15, S({ spine: [-16, 0, 0], head: [-10, 0, 0], shL: [86, 0, 44], elL: 30, handL: 'open', shR: [86, 0, 44], elR: 30, handR: 'open', root: { z: -0.18 }, face: 'shock' })],
    [0.55, S({ spine: [-6, 0, 0], shL: [60, 0, 60], elL: 40, handL: 'open', shR: [100, 0, 50], elR: 30, handR: 'open', hipR: [-20, 0, 4], knR: 20, root: { z: -0.5 }, face: 'scared' })], [-0.01, S({ root: { z: -0.55 }, face: 'shock', shL: [20, 0, 20], shR: [20, 0, 20], elL: 40, elR: 40 })]]),
  recoil: one([[0, S({})], [0.1, S({ head: [-4, -48, 14], spine: [0, -16, 0], root: { ry: -14 }, face: 'shock', lid: 0.7 })], [0.55, S({ head: [2, -26, 8], spine: [0, -8, 0], shL: [74, -34, 42], elL: 146, handL: 'open', root: { ry: -14 }, face: 'shock' })], [-0.01, S({ head: [0, -10, 4], shL: [74, -34, 42], elL: 146, handL: 'open', root: { ry: -14 }, face: 'pain' })]]),

  // ── slapstick (impacts are listed in HITS: stage.hits gives their times for sound + camera shake) ──
  slip: one([[0, S({})], [0.12, S({ hipR: [62, 0, 2], knR: 12, hipL: [18, 0, 2], shL: [130, 0, 62], elL: 30, handL: 'open', shR: [130, 0, 62], elR: 30, handR: 'open', spine: [-16, 0, 0], head: [-10, 0, 0], root: { rx: -24, y: 0.1 }, face: 'shock' })],
    [0.42, S({ hipL: [36, 0, 6], hipR: [52, 0, 6], knL: 30, knR: 18, shL: [96, 0, 72], elL: 22, handL: 'open', shR: [96, 0, 72], elR: 22, handR: 'open', head: [-6, 0, 0], root: { rx: -90, y: 0.13, z: 0.35 }, face: 'pain', lid: 0.55 })],
    [-0.01, S({ hipL: [20, 0, 6], hipR: [28, 0, 6], knL: 24, knR: 30, shL: [30, 0, 60], elL: 30, shR: [30, 0, 60], elR: 30, head: [-4, 0, 10], root: { rx: -90, y: 0.13, z: 0.35 }, face: 'pain', lid: 0.6, look: [8, 14] })]]),
  trip: one([[0, S({})], [0.15, S({ spine: [22, 0, 0], hipR: [-28, 0, 2], knR: 30, shL: [110, 0, 30], elL: 20, handL: 'open', shR: [110, 0, 30], elR: 20, handR: 'open', root: { rx: 22 }, face: 'shock' })],
    [0.45, S({ shL: [160, 0, 34], elL: 18, handL: 'open', shR: [160, 0, 34], elR: 18, handR: 'open', head: [-30, 0, 0], hipL: [-6, 0, 4], hipR: [-10, 0, 4], root: { rx: 88, y: 0.13 }, face: 'pain', lid: 0.6 })],
    [-0.01, S({ shL: [150, 0, 44], elL: 30, handL: 'open', shR: [150, 0, 44], elR: 30, handR: 'open', head: [-26, 0, 0], hipL: [-4, 0, 4], hipR: [-12, 0, 6], knR: 30, root: { rx: 88, y: 0.13 }, face: 'pain', lid: 0.8 })]]),
  bump: (u) => { const sw = u > 0.5 ? W((u - 0.5) * 3) : 0, k = keys(u, 9, [[0, S({})], [0.06, S({ head: [-26, 0, 0], spine: [-12, 0, 0], root: { z: -0.08 }, face: 'shock', lid: 0.8 })], [0.4, S({ shR: [72, -34, 14], elR: 150, handR: 'open', head: [12, 0, 0], spine: [8, 0, 0], root: { z: -0.2 }, face: 'pain', ikR: 1 })]]);
    if (u > 0.5) { k.spine[2] += 5 * sw; k.head[2] += 8 * sw; k.head[1] += 6 * W((u - 0.5) * 2.2); k.look = [10 * W(u * 4), 6 * W(u * 3)]; } return k; },
  doubleTake: one([[0, S({ face: 'neutral' })], [0.35, S({ head: [0, -34, 0], spine: [0, -6, 0], face: 'neutral', lid: 0.15 })], [0.6, S({ head: [0, -34, 0], spine: [0, -6, 0], face: 'neutral' })],
    [0.72, S({ head: [-10, 4, 0], spine: [-8, 0, 0], shL: [30, 0, 40], elL: 70, handL: 'open', shR: [30, 0, 40], elR: 70, handR: 'open', root: { y: 0.05 }, face: 'shock' })], [-0.01, S({ head: [-6, 0, 0], spine: [-6, 0, 0], shL: [24, 0, 30], elL: 60, handL: 'open', shR: [24, 0, 30], elR: 60, handR: 'open', face: 'shock' })]]),
  jumpScare: one([[0, S({})], [0.15, S({ root: { y: 0.26 }, hipL: [40, 0, 6], knL: 70, hipR: [30, 0, 6], knR: 60, shL: [150, 0, 60], elL: 40, handL: 'open', shR: [150, 0, 60], elR: 40, handR: 'open', spine: [-8, 0, 0], face: 'scared' })],
    [0.35, S({ hipsY: -0.06, knL: 26, knR: 26, hipL: [14, 0, 4], hipR: [14, 0, 4], shL: [70, 0, 50], elL: 80, handL: 'open', shR: [70, 0, 50], elR: 80, handR: 'open', face: 'scared' })], [-0.01, S({ shL: [40, 0, 30], elL: 90, handL: 'open', shR: [40, 0, 30], elR: 90, handR: 'open', face: 'scared' })]]),
  flail: (u) => S({ shL: [90 + 80 * W(u * 9), 0, 60], elL: 30, handL: 'open', shR: [90 + 80 * W(u * 9 + Math.PI), 0, 60], elR: 30, handR: 'open', spine: [-6 + 6 * W(u * 4.5), 0, 6 * W(u * 3)], head: [-8, 10 * W(u * 4), 0], root: { rx: -6 + 5 * W(u * 4.5) }, face: 'scared', open: 0.6 }),
  tiptoe: (u, c) => { const p = locomotion(u, c, 0.55, 0.32, 0.8); return { ...p, spine: [16, p.spine[1], 0], hipsY: -0.06, knL: p.knL + 22, knR: p.knR + 22, hipL: [p.hipL[0] + 10, 0, 2], hipR: [p.hipR[0] + 10, 0, 2], ankL: -18, ankR: -18,
    shL: [62, -22, 28], elL: 100, handL: 'relax', shR: [62, -22, 28], elR: 100, handR: 'relax', head: [-6, 26 * W(u * 1.3), 0], look: [16 * W(u * 1.3), 0], face: 'suspicious' }; },
  panic: (u, c) => { const p = locomotion(u, c, 3.0, 1.3, 2.0); return { ...p, shL: [160 + 18 * W(u * 13), 0, 30], elL: 40, handL: 'open', shR: [160 + 18 * W(u * 13 + 2), 0, 30], elR: 40, handR: 'open', spine: [-4, p.spine[1], 0], head: [-10, 0, 0], face: 'scared', open: 0.85 }; },
  getUp: (u, c) => c.o.front
    ? keys(u, c.dur, [[0, S({ shL: [150, 0, 44], elL: 30, shR: [150, 0, 44], elR: 30, head: [-26, 0, 0], root: { rx: 88, y: 0.13 }, face: 'pain' })], [0.5, S({ root: { rx: 0, z: 0.75 }, hipsY: -0.55, hipL: [90, 0, 8], hipR: [90, 0, 8], knL: 110, knR: 110, spine: [30, 0, 0], shL: [60, 0, 10], elL: 20, shR: [60, 0, 10], elR: 20, face: 'pain' })],
      [1.1, S({ root: { z: 0.75 }, hipsY: -0.3, hipL: [60, 0, 6], hipR: [60, 0, 6], knL: 70, knR: 70, spine: [30, 0, 0], shL: [30, 0, 10], shR: [30, 0, 10], face: 'tired' })], [1.6, S({ root: { z: 0.75 }, face: 'tired' })]])
    : keys(u, c.dur, [[0, S({ root: { rx: -90, y: 0.13 }, shL: [30, 0, 60], elL: 30, shR: [30, 0, 60], elR: 30, face: 'pain' })], [0.5, S({ root: { rx: 0, z: -0.8 }, hipsY: -0.82, hipL: [88, 0, 8], hipR: [88, 0, 8], knL: 20, knR: 20, spine: [8, 0, 0], shL: [10, 0, 30], elL: 20, shR: [10, 0, 30], elR: 20, face: 'pain' })],
      [1.0, S({ root: { z: -0.45 }, hipsY: -0.45, hipL: [105, 0, 10], hipR: [105, 0, 10], knL: 135, knR: 135, ankL: -25, ankR: -25, spine: [26, 0, 0], shL: [30, 0, 10], elL: 30, shR: [30, 0, 10], elR: 30, face: 'tired' })], [1.5, S({ root: { z: -0.45 }, face: 'tired' })]]),
};
// the sounds people make while they act, in their own voice (voice.py makes data/vocals/<role>-<kind>.wav for every cast role):
// [seconds into the move, kind, longest it may run (s)]. Never over that person's own spoken line (stage.js drops those).
export const VOCALS = {
  laugh: [[0.05, 'laugh', 2.2]], giggle: [[0.05, 'giggle', 1.2]], cry: [[0.1, 'sob', 2.5]], gasp: [[0.05, 'gasp', 0.6]], sigh: [[0.3, 'sigh', 1.3]],
  shock: [[0.05, 'gasp', 0.6]], jumpScare: [[0.0, 'scream', 0.9]], slip: [[0.44, 'oof', 0.7]], trip: [[0.47, 'oof', 0.7]], bump: [[0.06, 'ow', 0.6]],
  recoil: [[0.08, 'ow', 0.6]], stumbleBack: [[0.12, 'whoa', 0.7]], panic: [[0.1, 'scream', 1.2]], flail: [[0.05, 'whoa', 0.8]], doubleTake: [[0.72, 'huh', 0.5]],
  cheer: [[0.1, 'yay', 1.0]], fistPump: [[0.4, 'yes', 0.6]], yawn: [[0.3, 'yawn', 1.5]], cough: [[0.05, 'cough', 1.2]], clutchStomach: [[0.2, 'groan', 1.2]],
  holdHead: [[0.2, 'groan', 1.2]], clutchChest: [[0.1, 'groan', 1.0]], getUp: [[0.2, 'groan', 1.0]], shiver: [[0.2, 'brr', 1.0]], eyeRoll: [[0.4, 'tsk', 0.5]],
};
// where a move leaves the person (local [x, z], metres, in their own facing): later moves start from there
const SHIFT = { slip: () => [0, 0.35], stumbleBack: () => [0, -0.55], push: () => [0, 0.12], getUp: (o) => [0, o.front ? 0.75 : -0.45] };
// impacts: [seconds into the move, sound (mix.py), shake 0..1]. stage.hits lists them; shots add the cue and the shake.
export const HITS = {
  slip: [[0.04, 'squeak', 0], [0.42, 'thud', 1]], trip: [[0.45, 'thud', 1]], bump: [[0.05, 'bonk', 0.7]], jumpScare: [[0.0, 'boing', 0], [0.35, 'thud', 0.3]],
  doubleTake: [[0.7, 'swish', 0.25]], slap: [[0.4, 'smack', 0.6]], push: [[0.36, 'swish', 0.2]], highFive: [[0.42, 'smack', 0.25]], fistBump: [[0.45, 'pop', 0]],
  stomp: [[0.4, 'thud', 0.5]], stumbleBack: [[0.5, 'thud', 0.3]], gasp: [[0.1, 'swish', 0]],
};
// two-person contact: where each hand goes on the partner (the arm reaches there after everyone is posed)
//   meet = a point between the two (dy: height from the shoulders), shoulder / cheek = theirs on my hand's side, chest, back
export const CONTACT = {
  handshake: { R: ['meet', -0.33] }, take: { R: ['meet', -0.34] }, handOver: { R: ['meet', -0.34] }, fistBump: { R: ['meet', -0.3] }, highFive: { R: ['meet', 0.3] },
  bump: { R: ['forehead'], self: true }, laugh: { L: ['belly'], self: true }, giggle: { R: ['mouth'], self: true }, gasp: { R: ['chin'], self: true }, think: { R: ['chin'], self: true },
  cry: { L: ['face'], R: ['face'], self: true }, pat: { R: ['shoulder'] }, slap: { R: ['cheek'] }, push: { L: ['chest'], R: ['chest'] }, embrace: { L: ['back'], R: ['back'] },
};
/** world point for one hand of `me` touching `other` (MHActor-like: .arm[k].sh, .head, .group) */
export function contactPoint(spec, k, me, other, V3) {
  if (spec[0] === 'belly') return me.spine.localToWorld(new V3(k === 'L' ? 0.07 : -0.07, 0.08, 0.2));   // own belly (moves with the bend)
  const OWN = { forehead: [0, 0.095, 0.035], mouth: [0, -0.01, 0.05], chin: [0, -0.05, 0.04], face: [k === 'L' ? 0.038 : -0.038, 0.035, 0.055] };   // own head (+x = their left)
  if (OWN[spec[0]]) return me.head.localToWorld(me.mouthLocal.clone().add(new V3(...OWN[spec[0]])));
  const P = (o) => o.getWorldPosition(new V3()), mS = P(me.arm[k].sh), oL = P(other.arm.L.sh), oR = P(other.arm.R.sh), oMid = oL.clone().add(oR).multiplyScalar(0.5);
  const mMid = P(me.arm.L.sh).add(P(me.arm.R.sh)).multiplyScalar(0.5), toMe = mMid.clone().sub(oMid).setY(0).normalize(), side = oL.clone().sub(oR).setY(0).normalize();
  const near = mS.distanceTo(oL) < mS.distanceTo(oR) ? 1 : -1;                     // +1: their left side is nearer this hand
  switch (spec[0]) {
    case 'meet': { const mine = P(me.arm.R.sh), theirs = oR; return mine.add(theirs).multiplyScalar(0.5).add(new V3(0, spec[1], 0)).addScaledVector(toMe, 0.03); }
    case 'shoulder': return (near > 0 ? oL : oR).clone().add(new V3(0, 0.05, 0)).addScaledVector(toMe, 0.02);
    case 'cheek': { const h = P(other.head); return h.addScaledVector(side, near * 0.075).add(new V3(0, 0.02, 0)).addScaledVector(toMe, 0.03); }
    case 'chest': return oMid.clone().add(new V3(0, -0.14, 0)).addScaledVector(toMe, 0.12).addScaledVector(side, near * 0.09);
    case 'back': return oMid.clone().add(new V3(0, -0.2, 0)).addScaledVector(toMe, -0.1).addScaledVector(side, near * 0.13);
  }
  return null;
}
// two-person moves: who steps in to what distance (m), and the partner's matching move (+ delay, s) that's added for you
export const PAIRS = {
  handshake: { gap: 0.8, back: 'handshake' }, highFive: { gap: 0.75, back: 'highFive' }, fistBump: { gap: 0.82, back: 'fistBump' }, embrace: { gap: 0.4, back: 'embrace' },
  pat: { gap: 0.6 }, whisper: { gap: 0.42, back: 'listen', after: 0.15 }, push: { gap: 0.6, back: 'stumbleBack', after: 0.36 }, slap: { gap: 0.62, back: 'recoil', after: 0.4 },
  handOver: { gap: 0.78, back: 'take', after: 0.2 }, argue: { gap: 1.0 },
};
function locomotion(u, c, speed, stride, amt) {
  const [fx, fz] = c.from, [tx, tz] = c.to || c.from, dist = Math.hypot(tx - fx, tz - fz), k = clamp(dist ? (u * speed) / dist : 1);
  const moving = k < 1, ph = (u * speed / stride) * Math.PI, s = moving ? Math.sin(ph) : 0, a = moving ? amt : 0;
  const ry = dist ? (Math.atan2(tx - fx, tz - fz) * 180) / Math.PI : c.fromRy;
  return S({
    root: { x: fx + (tx - fx) * k, z: fz + (tz - fz) * k, ry, y: -Math.abs(Math.cos(ph)) * 0.012 * a },
    hipL: [s * 24 * a, 0, 2], hipR: [-s * 24 * a, 0, 2], knL: Math.max(0, -Math.sin(ph + 0.6)) * 38 * a + 5, knR: Math.max(0, Math.sin(ph + 0.6)) * 38 * a + 5,
    shL: [-s * 18 * a, 0, 7], shR: [s * 18 * a, 0, 7], elL: 15 + (amt > 1.5 ? 70 : 6), elR: 15 + (amt > 1.5 ? 70 : 6), handL: amt > 1.5 ? 'fist' : 'relax', handR: amt > 1.5 ? 'fist' : 'relax',
    spine: [amt > 1.5 ? 12 : 3, s * 5, 0], head: [amt > 1.5 ? -6 : 0, -s * 2, 0], ...(amt > 1.5 ? { open: 0.25 } : {}),
  });
}
export const ACTIONS = {
  idle: 'stand and breathe', stand: 'stand still', walk: 'walk to { to: [x, z] } (dur from distance)', run: 'run to { to: [x, z] }', turn: 'turn to { ry } or { faceTo: [x, z] }',
  wave: 'wave (right hand)', point: 'point forward ({ turn } degrees)', shrug: 'shrug, palms up', nod: 'nod yes', shake: 'shake head no', talk: 'talk with hand gestures (+ mouth)',
  holdHead: 'hands on temples, pain', clutchChest: 'hand on chest, pain', clutchStomach: 'both hands on belly, pain', wipeSweat: 'wipe forehead', yawn: 'yawn, hand to mouth',
  stretch: 'arms up stretch', crossArms: 'cross arms', shiver: 'cold, arms crossed, shaking', lookAround: 'look left and right, worried', shock: 'jump back in shock',
  cheer: 'arms up, celebrate', facepalm: 'hand over face', give: 'hold something out', reach: 'reach and take', carry: 'carry an object in front (right hand)',
  drink: 'drink from what the right hand holds', eat: 'take bites (right hand)', cough: 'cough into fist', scratchHead: 'scratch head, confused', checkWatch: 'look at wrist',
  phone: 'phone to ear', hug: 'arms open for a hug', crouch: 'crouch down', sit: 'sit (seat 0.47 m high, centre 0.12 m behind the feet)', sitSlump: 'sit slumped, exhausted',
  tired: 'stand slumped, exhausted', dizzy: 'sway, dizzy', faint: 'knees buckle, fall onto the side', lie: 'lie on the back ({ sleep })', sleep: 'sleep on the back',
  pushups: 'push-ups', jumpingJacks: 'jumping jacks',
  bedPhone: 'lie on the back, phone held up over the face (right hand)', sitPhone: 'sit, looking down at a phone in both hands',
  nodOff: 'sit, head drops (microsleep), then jerks awake', stagger: 'walk unsteadily to { to: [x, z] } (slow, swaying)',
  sitScratch: 'sit, scratch head, blank / confused', sitLook: 'sit, look left and right, uneasy',
  laugh: 'laugh, hand on belly', giggle: 'giggle behind a hand', cry: 'cry into both hands', gasp: 'gasp, hand to mouth', sigh: 'big sigh, shoulders drop',
  eyeRoll: 'roll the eyes', think: 'hand on chin, thinking', akimbo: 'hands on hips', clap: 'clap', fistPump: '"yes!" fist pump', bow: 'bow',
  argue: 'argue, jabbing hands (+ angry face)', stomp: 'stamp a foot, fists',
  handshake: 'shake hands ({ with })', highFive: 'high five ({ with })', fistBump: 'fist bump ({ with })', embrace: 'hug each other ({ with })',
  pat: 'pat the other on the shoulder ({ with })', whisper: 'whisper in their ear ({ with }; they listen)', push: 'shove ({ with }; they stumble back)',
  slap: 'cartoon slap ({ with }; their head snaps round)', handOver: 'hand over what the right hand holds ({ with }; they take it)',
  take: 'reach out and take', listen: 'lean in and listen', stumbleBack: 'stagger back two steps', recoil: 'head snaps round from a slap',
  slip: 'slip (banana peel): feet up, land on the back', trip: 'trip, fall flat on the face', bump: 'walk into something, hand to head, woozy',
  doubleTake: 'glance away, snap back in shock', jumpScare: 'jump in fright', flail: 'windmill arms, losing balance', tiptoe: 'sneak on tiptoe to { to: [x, z] }',
  panic: 'run with arms flailing to { to: [x, z] }', getUp: 'get up off the floor (from the back; { front: true } from the face)',
};

// fast moves get a short blend from the move before (a 0.3 s blend would eat the start of a slip or a slap)
const BLEND = { slip: 0.05, trip: 0.06, bump: 0.03, jumpScare: 0.04, doubleTake: 0.12, slap: 0.08, recoil: 0.03, stumbleBack: 0.04, highFive: 0.12, push: 0.08, gasp: 0.06, fistPump: 0.1, flail: 0.1 };
const SPEED = { run: 3.4, stagger: 0.8, tiptoe: 0.55, panic: 3.0 };
// gestures and reactions: how long they last when no "dur" is given; after that (or after "dur") the person relaxes back
// to standing. Moves that leave someone sitting, lying, fallen or holding a pose on purpose are not in here.
const SETTLE = { doubleTake: 1.6, gasp: 2.2, shock: 1.8, jumpScare: 1.6, handshake: 2.0, highFive: 1.3, fistBump: 1.3, shrug: 1.6, sigh: 2.2,
  point: 1.8, wave: 2.0, reach: 1.4, give: 2.0, clap: 2.0, fistPump: 1.5, bow: 2.2, nod: 1.2, shake: 1.2, facepalm: 2.2, think: 2.6,
  eyeRoll: 1.4, laugh: 4.0, giggle: 2.2, akimbo: 2.6, argue: 2.6, cheer: 2.2, scratchHead: 2.0, wipeSweat: 2.0, checkWatch: 2.0,
  cough: 2.0, yawn: 2.6, stretch: 2.6, crossArms: 3.0, clutchChest: 2.5, clutchStomach: 2.5, holdHead: 2.5, cry: 3.5, talk: 3.0, slap: 1.4, pat: 2.0 };
// ── the director ─────────────────────────────────────────────────────────
export class Director {
  constructor(actor, start = {}, opts = {}) {
    this.a = actor; this.items = []; this.talks = []; this.faces = []; this.start = { x: start.x || 0, z: start.z || 0, ry: start.ry || 0 };
    this.seed = opts.seed ?? Math.random() * 100; this.blinkEvery = 3.2 + (this.seed % 1.7);
  }
  /** schedule a move at time t (seconds). Returns this, so calls chain. */
  do(t, name, o = {}) { if (!CLIPS[name]) throw new Error(`unknown action "${name}" (see ACTIONS)`); this.items.push({ t, name, o }); this._plan(); return this; }
  talk(t0, t1) { this.talks.push([t0, t1]); return this; }
  /** change only the face (a FACES name, or { brow, smile, … }) from t, over whatever the body does; lasts dur, or until the next face
   *  or body move. { lookAt: [x, y, z] } turns the head and eyes there too (a glance); face may then be left out. */
  face(t, face, o = {}) { this.faces.push({ t, face, o }); this.faces.sort((a, b) => a.t - b.t); return this; }
  /** impacts of the planned moves: [{ t, sfx, shake }] */
  vocals() { const out = []; for (const it of this.items) { if (it.o.vocal === false) continue; for (const [s, kind, max] of VOCALS[it.name] || []) if (s < it.dur) out.push({ t: it.t + s, kind: typeof it.o.vocal === 'string' ? it.o.vocal : kind, dur: Math.min(max, it.dur - s) }); } return out; }
  hits() { const out = []; for (const it of this.items) for (const [s, sfx, k] of HITS[it.name] || []) if (s < it.dur) out.push({ t: it.t + s, sfx, shake: k }); return out; }
  _plan() {
    this.items.sort((a, b) => a.t - b.t);
    let pos = { ...this.start };
    this.items.forEach((it, i) => {
      const next = this.items[i + 1];
      if (it.o.place) pos = { x: it.o.place[0], z: it.o.place[1], ry: it.o.place[2] ?? pos.ry };   // jump cut: start this move somewhere else
      it.from = [pos.x, pos.z]; it.fromRy = pos.ry; it.step = null; it.end = null;
      if (it.o.meet) {                                         // two-person move: step in to the right distance, facing them
        const [mx, mz] = it.o.meet, dx = mx - pos.x, dz = mz - pos.z, d = Math.hypot(dx, dz), gap = it.o.gap ?? PAIRS[it.name]?.gap ?? 0.8;
        if (d > 0.01 && it.o.step !== false && Math.abs(d - gap) > 0.06) { it.step = [dx * (1 - gap / d), dz * (1 - gap / d)]; pos = { x: pos.x + it.step[0], z: pos.z + it.step[1], ry: pos.ry }; }
      }
      if (it.o.to) {
        it.to = it.o.to; const d = Math.hypot(it.to[0] - pos.x, it.to[1] - pos.z), sp = SPEED[it.name] || 1.25;
        it.dur = it.o.dur ?? (d / sp + 0.15); pos = { x: it.to[0], z: it.to[1], ry: d ? (Math.atan2(it.to[0] - pos.x, it.to[1] - pos.z) * 180) / Math.PI : pos.ry };
      } else it.dur = it.o.dur ?? (next ? next.t - it.t : 99);
      if (it.o.ry != null) pos.ry = it.o.ry;
      if (it.o.faceTo) pos.ry = (Math.atan2(it.o.faceTo[0] - pos.x, it.o.faceTo[1] - pos.z) * 180) / Math.PI;
      it.ry = pos.ry;
      if (SHIFT[it.name]) { const [sx, sz] = SHIFT[it.name](it.o), r = (it.ry * Math.PI) / 180; pos = { x: pos.x + sx * Math.cos(r) + sz * Math.sin(r), z: pos.z - sx * Math.sin(r) + sz * Math.cos(r), ry: pos.ry }; }
      if (it.step || SHIFT[it.name]) it.end = [pos.x, pos.z];
    });
  }
  _eval(it, t) {
    const u = Math.max(0, t - it.t), c = { dur: it.dur, o: it.o, from: it.from, to: it.to, fromRy: it.fromRy, t };
    let p = norm(CLIPS[it.name](u, c)); if (it.o.side === 'L') p = norm(mirror(p));
    if (!it.to) {                                            // offsets in the clip are in the actor's own facing
      const r = (it.ry * Math.PI) / 180, x = p.root.x, z = p.root.z;
      p.root.x = it.from[0] + x * Math.cos(r) + z * Math.sin(r); p.root.z = it.from[1] - x * Math.sin(r) + z * Math.cos(r); p.root.ry = it.ry + p.root.ry;
    }
    if (it.step) {                                            // the step in: half a second, one stride
      const k = clamp(u / 0.5), e = ease(k), lift = Math.sin(k * Math.PI);
      p.root.x += it.step[0] * e; p.root.z += it.step[1] * e;
      if (Math.hypot(...it.step) > 0.1) { const L = k < 0.5, h = L ? p.hipL : p.hipR; h[0] += 22 * lift; p[L ? 'knL' : 'knR'] += 30 * lift; }
    }
    if (it.o.face) Object.assign(p, FACES[it.o.face]);
    if (it.o.look) p.look = it.o.look.slice();
    if (it.o.head) p.head = p.head.map((v, i) => v + it.o.head[i]);
    if (it.o.y) p.root.y = (p.root.y || 0) + it.o.y;         // raised surface: lie on a bed, sit on a high stool
    return p;
  }
  /** pose the actor for film time t */
  update(t) {
    const I = this.items; if (!I.length) { this.a.pose(norm(CLIPS.idle(t))); return; }
    let i = I.length - 1; while (i > 0 && I[i].t > t) i--;
    const cur = I[i]; let p = this._eval(cur, t);
    const hold = cur.o.dur ?? SETTLE[cur.name];
    if (SETTLE[cur.name] && !cur.to && hold != null && t > cur.t + hold) {    // the gesture is over: relax back to standing
      const e = cur.t + hold, rest = this._eval({ ...cur, name: 'idle', o: { ...cur.o, face: undefined } }, t);
      p = mix(this._eval(cur, e), rest, ease(clamp((t - e) / 0.5)));
    }
    const prev = I[i - 1], bl = cur.o.blend ?? (cur.o.place ? 0 : BLEND[cur.name] ?? 0.3);
    if (prev && t - cur.t < bl) p = mix(this._eval(prev, Math.min(t, prev.t + Math.max(prev.dur, 0.01))), p, ease(clamp((t - cur.t) / bl)));
    if (cur.o.lookAt) { const [x, , z] = cur.o.lookAt, want = (Math.atan2(x - p.root.x, z - p.root.z) * 180) / Math.PI; p.head[1] += clamp(angDiff(p.root.ry, want), -60, 60) * 0.8; }
    // the face layer: the latest face beat, until its dur, the next face beat or the next body move
    let f = null; for (const x of this.faces) if (x.t <= t) f = x;
    if (f) {
      const nextBody = I.find((it) => it.t > f.t)?.t ?? Infinity, end = Math.min(f.o.dur != null ? f.t + f.o.dur : Infinity, nextBody);
      const w = ease(clamp((t - f.t) / (f.o.blend ?? 0.2))) * ease(clamp((end + 0.25 - t) / 0.25));
      if (w > 0) {
        if (f.face) { const F = typeof f.face === 'string' ? FACES[f.face] : f.face; for (const k of FACE_KEYS) if (F[k] != null) p[k] += (F[k] - p[k]) * w; }
        if (f.o.lookAt) { const [x, , z] = f.o.lookAt, want = (Math.atan2(x - p.root.x, z - p.root.z) * 180) / Math.PI, yaw = clamp(angDiff(p.root.ry, want), -70, 70);
          p.head[1] += yaw * 0.7 * w; p.spine[1] += yaw * 0.15 * w; p.look = [p.look[0] + clamp(yaw * 0.3, -20, 20) * w, p.look[1]]; }
      }
    }
    this.ik = (p.ikL > 0.001 || p.ikR > 0.001) && CONTACT[cur.name] && (cur.o.partner || CONTACT[cur.name].self) ? { name: cur.name, partner: cur.o.partner, L: p.ikL, R: p.ikR } : null;
    // life: blinks + talking mouth
    const bt = (t + this.seed) % this.blinkEvery; if (bt < 0.15) p.lid = Math.max(p.lid, Math.sin((bt / 0.15) * Math.PI));
    for (const [a, b] of this.talks) if (t >= a && t <= b) p.open = Math.max(p.open, 0.12 + 0.3 * Math.abs(Math.sin(t * 13 + Math.sin(t * 5.3) * 2)));
    this.a.pose(p);
  }
}
