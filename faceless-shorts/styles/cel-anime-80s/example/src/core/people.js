// CEL ANIME 80s: people seen from the FRONT. Symmetric 80s model-sheet faces: a tall face with a small pointed chin,
// big glossy eyes (heavy upper lash + flick, two highlights), a tiny nose shadow, chunky pointed bangs with a shine
// band, side locks framing the face, a hard cel shade under the bangs and the chin. Light from the upper left.
//   personFront(x, y, s, t, look, o)   x, y = feet; ~1440 tall at s 1 (use s .35-.5 in a scene, 1.4-2 for a close-up)
//   look = LOOKS.girl / LOOKS.boy / LOOKS.mother / LOOKS.oldman (or your own: { hair, skin, eyes, outfit... })
//   o = { mood: 'calm'|'smile'|'laugh'|'sad'|'cry'|'shock'|'determined', look: [-1..1] (gaze), blink: true, wave: 0..1, breath, wind,
//         talk: 0..1 (mouth open, from data/mouth.json), run: true (arms pump, knees lift), armL / armR: [[elbowX, elbowY], [handX, handY]]
//         (body units: shoulders at (±124, -1004), feet at 0), cane: 'L' | 'R' (a walking stick in that hand), tilt }
import { X, PI, TAU, clamp, lerp, hash, cel, flat, P, cap, ell, rr, glint, setLight, eob, prog, CAP_Y } from './kit.js';
import { T } from './timing.js';

export const INK = '#26193d';
// a two-segment limb as one seamless shape: outline pass first, then a single cel fill (no ring at the elbow/knee)
export function limb(path, base, shade, k = 9) { X.beginPath(); path(); X.lineWidth = 7; X.strokeStyle = INK; X.lineJoin = 'round'; X.stroke(); cel(path, base, shade, { k, line: false }); }
export const LOOKS = {
  girl: { hair: 'girlLong', hc: '#3b2758', hs: '#241640', hl: '#8f74d8', skin: '#fbd6bd', skinS: '#e3a29c', iris: ['#1e2f78', '#3f6fd8', '#a8dcff'],
    coat: '#2f3f7a', coatS: '#1d264e', scarf: '#e0384a', scarfS: '#9a1f38', skirt: '#5a4a6a', legs: '#2a2238', boot: '#6a3a2a', mitten: '#e04a5a', bag: '#7a4a2a', fem: true },
  boy: { hair: 'boySpiky', hc: '#2a2a48', hs: '#151530', hl: '#6f7ad8', skin: '#f6cdb0', skinS: '#d8968f', iris: ['#3a1a10', '#8a4a2a', '#f0b078'],
    coat: '#3a6a5a', coatS: '#21433a', scarf: '#f2c43a', scarfS: '#b8862a', skirt: null, legs: '#2a2a40', boot: '#3a2a2a', mitten: '#2a2a40', bag: null },
  mother: { hair: 'bob', hc: '#7a3a2a', hs: '#4a1e16', hl: '#d08a6a', skin: '#f8d2b6', skinS: '#dc9c94', iris: ['#3a1a10', '#7a4a2a', '#e0a070'],
    coat: '#b84a6a', coatS: '#7a2a48', scarf: '#f4e8f0', scarfS: '#b8a8c8', skirt: '#4a3a5a', legs: '#3a2a3a', boot: '#3a2222', mitten: '#f4e8f0', bag: null, fem: true },
  oldman: { hair: 'old', hc: '#e8e4ee', hs: '#a9a0c0', hl: '#ffffff', skin: '#efc3a2', skinS: '#c98a84', iris: ['#2a1a10', '#5a3a2a', '#b08060'],
    coat: '#6a5a4a', coatS: '#433628', scarf: '#3a5a8a', scarfS: '#24385a', skirt: null, legs: '#3a3a4a', boot: '#2a1a14', mitten: '#6a5a4a', bag: null, old: true },
};

// ═══ the head, front view; origin = centre of the face, ~205 tall (forehead -100, chin +104) ═══
function faceShape() { P([[0, -100], [40, -100, 66, -80, 70, -40], [72, -10, 70, 20, 64, 40], [52, 78, 20, 103, 0, 104], [-20, 103, -52, 78, -64, 40], [-70, 20, -72, -10, -70, -40], [-66, -80, -40, -100, 0, -100]]); }

const HAIR = {
  girlLong: {
    back: (w) => P([[0, -150], [70, -150, 118, -100, 116, -30], [120, 40, 126, 120, 136 + w, 210], [112, 192], [120 + w * 1.4, 246], [88, 206], [76, 150, 70, 100, 62, 60], [-62, 60], [-70, 100, -76, 150, -88, 206], [-120 + w * .6, 246], [-112, 192], [-136 + w * .4, 210], [-126, 120, -120, 40, -116, -30], [-118, -100, -70, -150, 0, -150]]),
    front: () => P([[-80, -26], [-88, -112, -44, -146, 0, -146], [44, -146, 88, -112, 80, -26], [72, -22], [62, -48], [52, -4], [40, -40], [26, -2], [14, -44], [0, -8], [-14, -42], [-28, -4], [-42, -44], [-54, -8], [-64, -40], [-74, -18]]),
    lock: () => P([[64, -56], [86, -12, 90, 52, 84, 126], [76, 136], [72, 92, 66, 50, 56, 8]]),
    shine: [[-62, -100], [-30, -128, 30, -128, 62, -100], [52, -92], [44, -104], [30, -94], [20, -108], [6, -96], [-8, -110], [-20, -96], [-34, -106], [-48, -92]],
  },
  boySpiky: {
    back: (w) => P([[0, -150], [64, -150, 104, -110, 108, -40], [130 + w, -30], [104, 0], [124 + w, 30], [90, 40], [70, 60], [-70, 60], [-90, 40], [-124 + w * .5, 30], [-104, 0], [-130 + w * .5, -30], [-108, -40], [-104, -110, -64, -150, 0, -150]]),
    front: () => P([[-82, -30], [-104, -94], [-64, -112], [-76, -160], [-24, -134], [-2, -178], [22, -136], [70, -160], [62, -114], [104, -96], [84, -30], [78, -8], [62, -46], [56, 10], [40, -40], [26, 14], [12, -44], [-4, 12], [-18, -44], [-32, 8], [-46, -42], [-60, 6], [-68, -40], [-86, -6]]),
    lock: () => P([[66, -50], [80, -20, 82, 10, 78, 34], [70, 30], [68, 10, 64, -10, 58, -20]]),
    shine: [[-60, -104], [-20, -130, 30, -130, 64, -104], [48, -98], [38, -112], [24, -100], [10, -116], [-4, -102], [-18, -116], [-32, -100], [-46, -108]],
    ears: true,
  },
  bob: {
    back: (w) => P([[0, -150], [72, -150, 116, -104, 114, -30], [118, 40, 112, 92, 100, 110], [60, 104], [-60, 104], [-100, 110], [-112, 92, -118, 40, -114, -30], [-116, -104, -72, -150, 0, -150]]),
    front: () => P([[-82, -20], [-90, -112, -44, -146, 0, -146], [44, -146, 90, -112, 82, -20], [70, -30, 50, -40, 30, -38], [10, -36, -10, -26, -26, -16], [-46, -6, -66, -6, -82, -20]]),
    lock: () => P([[66, -50], [90, -10, 96, 60, 90, 106], [70, 102], [72, 60, 68, 20, 58, -10]]),
    shine: [[-64, -100], [-30, -128, 30, -128, 64, -100], [40, -94], [20, -106], [0, -96], [-20, -108], [-40, -96]],
  },
  old: {
    back: null,
    front: null,
    lock: () => P([[58, -46], [84, -48, 94, -24, 86, -6], [100, 6, 98, 30, 84, 36], [92, 54, 78, 66, 64, 58], [68, 30, 66, -10, 58, -46]]),
    shine: null, ears: true, bald: true,
  },
};

function eye(sd, o, L, cx = sd * 31) { // sd = -1 left / +1 right of the picture; drawn on its own side
  const m = o.mood, cy = 20;
  const blink = o.blink ? (Math.sin((o.t || 0) * 1.7) > .985 ? 1 : 0) : 0;
  if (m === 'laugh' || blink) { X.save(); X.translate(cx, cy); X.scale(sd, 1); X.strokeStyle = INK; X.lineCap = 'round'; X.lineWidth = 6;
    X.beginPath(); if (blink) { X.moveTo(-18, 8); X.quadraticCurveTo(2, 16, 24, 4); } else { X.moveTo(-18, 10); X.quadraticCurveTo(2, -16, 24, 8); } X.stroke();
    X.lineWidth = 4; X.beginPath(); X.moveTo(22, 6); X.lineTo(32, -2); X.stroke(); X.restore(); return; }
  const lid = m === 'sad' || m === 'cry' ? 10 : m === 'determined' ? 7 : 0, small = m === 'shock';
  const sclera = () => { X.beginPath(); X.moveTo(-19, 4); X.bezierCurveTo(-12, -24 + lid, 12, -28 + lid, 24, -6 + lid * .6); X.bezierCurveTo(26, 10, 20, 24, 4, 26); X.bezierCurveTo(-8, 26, -16, 18, -19, 4); X.closePath(); };
  X.save(); X.translate(cx, cy); X.scale(sd, 1);
  X.save(); sclera(); X.fillStyle = '#fff'; X.fill(); X.clip();
  const lx = (o.look || 0) * 6 * sd, ir = small ? .55 : 1, [d, mid, li] = L.iris;
  const g = X.createLinearGradient(0, -20, 0, 26); g.addColorStop(0, d); g.addColorStop(.55, mid); g.addColorStop(1, li); X.fillStyle = g;
  ell(lx + 1, 2, 15 * ir, 21 * ir); X.fill(); X.fillStyle = '#100a24'; ell(lx + 1, 0, 7 * ir, 11 * ir); X.fill();
  X.strokeStyle = d; X.lineWidth = 2; ell(lx + 1, 2, 15 * ir, 21 * ir); X.stroke();
  X.fillStyle = 'rgba(90,70,160,.35)'; X.fillRect(-30, -30, 60, 18 + lid); // the lid's shadow on the eyeball
  X.restore();
  // heavy upper lash line with an outward flick, a thin lower lash
  X.strokeStyle = INK; X.lineCap = 'round'; X.lineJoin = 'round'; X.lineWidth = 7;
  X.beginPath(); X.moveTo(-20, 5); X.bezierCurveTo(-12, -24 + lid, 12, -28 + lid, 25, -6 + lid * .6); X.stroke();
  X.lineWidth = 4.5; X.beginPath(); X.moveTo(24, -6 + lid * .6); X.lineTo(34, -14 + lid * .6); X.moveTo(24, 0 + lid * .5); X.lineTo(33, 2 + lid * .5); X.stroke();
  X.lineWidth = 2.5; X.beginPath(); X.moveTo(6, 27); X.quadraticCurveTo(18, 24, 22, 14); X.stroke();
  if (L.fem) { X.lineWidth = 2; X.beginPath(); X.moveTo(-6, -24 + lid); X.lineTo(-8, -32 + lid); X.moveTo(6, -25 + lid); X.lineTo(6, -33 + lid); X.stroke(); }
  X.restore();
  // highlights: the same side on both eyes (the light), big oval + small dot (+ sparkle when determined)
  const hx = cx + (o.look || 0) * 6 - 6;
  X.fillStyle = '#fff'; ell(hx, 12, small ? 4 : 6.5, small ? 5 : 8.5, -.3); X.fill(); ell(hx + 12, 31, 2.6, 2.6); X.fill();
  if (m === 'determined' || m === 'smile') { ell(hx + 4, 24, 2, 2); X.fill(); }
  if (m === 'cry' || m === 'sad') { X.fillStyle = 'rgba(200,235,255,.75)'; ell(cx, 42, 20, 5); X.fill(); }
}

function brows(L, o, f = [1, 1]) { const m = o.mood || 'calm';
  const bu = m === 'sad' || m === 'cry' ? 1 : m === 'determined' ? -1 : m === 'shock' ? .2 : 0, by = m === 'shock' ? -8 : 0;
  X.strokeStyle = L.old ? L.hc : INK; X.lineWidth = L.old ? 7 : 3.5; X.lineCap = 'round';
  for (const sd of [-1, 1]) { if (f[sd > 0 ? 1 : 0] <= 0) continue; X.save(); X.scale(1, 1); X.beginPath(); X.moveTo(sd * 14, -16 + by - bu * 7); X.quadraticCurveTo(sd * 32, -24 + by - bu * 2, sd * 50, -20 + by + bu * 5); X.stroke(); X.restore(); }
}
function nose(L) {
  // nose: a tiny tick and its shadow
  X.fillStyle = L.skinS; P([[4, 50], [12, 60], [3, 60]]); X.fill(); X.strokeStyle = INK; X.lineWidth = 2; X.beginPath(); X.moveTo(5, 52); X.lineTo(2, 60); X.stroke();
}
function mouth(L, o) { const m = o.mood || 'calm';
  // mouth
  X.lineWidth = 3; X.strokeStyle = INK;
  const tk = o.talk || 0;
  if (tk > .06 && m !== 'laugh' && m !== 'shock') { // talking: the jaw drops with the sound
    const h = 3 + tk * 17, w = 13 + tk * 2, up = m === 'smile' || m === 'determined' ? 82 : 77;
    X.beginPath(); X.moveTo(-w, 78); X.quadraticCurveTo(0, up, w, 78); X.quadraticCurveTo(w * .7, 80 + h, 0, 80 + h); X.quadraticCurveTo(-w * .7, 80 + h, -w, 78); X.closePath();
    X.fillStyle = '#7a1f3a'; X.fill(); X.stroke(); X.save(); X.clip(); X.fillStyle = '#ff7a8f'; ell(0, 80 + h, 10, h * .45); X.fill(); if (h > 9) { X.fillStyle = '#fff'; X.fillRect(-w, 76, w * 2, 4); } X.restore();
  } else if (m === 'laugh' || m === 'shock' || m === 'determined') {
    X.beginPath(); if (m === 'laugh') { X.moveTo(-16, 76); X.quadraticCurveTo(0, 72, 16, 76); X.quadraticCurveTo(10, 98, 0, 98); X.quadraticCurveTo(-10, 98, -16, 76); }
    else if (m === 'shock') ell(0, 84, 7 + tk * 4, 10 + tk * 6); else { X.moveTo(-14, 78); X.lineTo(14, 76); X.lineTo(8, 88); X.lineTo(-8, 88); X.closePath(); }
    X.fillStyle = '#7a1f3a'; X.fill(); X.stroke(); X.save(); X.clip(); X.fillStyle = '#ff7a8f'; ell(0, 96, 10, 6); X.fill(); X.restore();
  } else if (m === 'sad' || m === 'cry') { X.beginPath(); X.moveTo(-10, 84); X.quadraticCurveTo(0, 78, 10, 84); X.stroke(); }
  else if (m === 'smile') { X.beginPath(); X.moveTo(-14, 76); X.quadraticCurveTo(0, 88, 14, 76); X.stroke(); }
  else { X.beginPath(); X.moveTo(-8, 80); X.quadraticCurveTo(0, 83, 8, 80); X.stroke(); }
  if (L.old) cel(() => P([[0, 66], [-20, 60, -40, 66, -46, 78], [-30, 74, -14, 74, 0, 80], [14, 74, 30, 74, 46, 78], [40, 66, 20, 60, 0, 66]]), L.hc, L.hs, { k: 4, lw: 2.5, rim: null });
}

export function headFront(L, o = {}) {
  const H = HAIR[L.hair], w = o.wind || 0, m = o.mood || 'calm';
  // hair behind the head
  if (H.back) cel(() => H.back(w), L.hc, L.hs, { k: 14 });
  // neck, with the chin's hard shadow
  cel(() => P([[-20, 80], [20, 80], [22, 150], [-22, 150]]), L.skin, L.skinS, { k: 8, rim: null, inner: () => { X.fillStyle = L.skinS; P([[-24, 80], [24, 80], [24, 112], [0, 124], [-24, 112]]); X.fill(); } });
  // ears (boys and old men show them)
  if (H.ears) for (const sd of [-1, 1]) cel(() => ell(sd * 70, 18, 11, 20), L.skin, L.skinS, { k: 4, lw: 2.5, rim: null, inner: () => { X.strokeStyle = L.skinS; X.lineWidth = 3; X.beginPath(); X.arc(sd * 72, 18, 9, sd > 0 ? -1.4 : 1.7, sd > 0 ? 1.4 : 4.5); X.stroke(); } });
  // the face: cel shade on the right cheek, a hard shadow under the bangs
  cel(faceShape, L.skin, L.skinS, { k: 12, r: 4, rim: null, inner: () => {
    if (H.front && !H.bald) { X.save(); X.translate(4, 9); X.globalAlpha = .8; X.fillStyle = L.skinS; H.front(); X.fill(); X.restore(); }
    X.fillStyle = L.skinS; P([[44, -40], [58, 10, 50, 60, 18, 104], [70, 104], [80, -40]]); X.fill();
    // blush
    const bl = m === 'smile' || m === 'laugh' || o.blush; X.fillStyle = bl ? 'rgba(255,90,130,.5)' : 'rgba(255,130,150,.28)';
    for (const sd of [-1, 1]) { ell(sd * 40, 50, 17, 6); X.fill(); }
    if (bl) { X.strokeStyle = 'rgba(220,60,100,.75)'; X.lineWidth = 2; for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) { X.beginPath(); X.moveTo(sd * (30 + i * 8), 55); X.lineTo(sd * (34 + i * 8), 45); X.stroke(); } }
  } });
  if (L.old) { X.strokeStyle = 'rgba(150,90,90,.6)'; X.lineWidth = 2; for (const sd of [-1, 1]) { X.beginPath(); X.moveTo(sd * 52, 42); X.quadraticCurveTo(sd * 46, 56, sd * 30, 70); X.stroke(); } X.beginPath(); X.moveTo(-30, -46); X.lineTo(30, -46); X.moveTo(-24, -58); X.lineTo(24, -58); X.stroke(); }
  eye(-1, o, L); eye(1, o, L); brows(L, o); nose(L); mouth(L, o);
  // tears
  if (m === 'cry') for (const sd of [-1, 1]) { const k = ((o.t || 0) * .9 + (sd > 0 ? .4 : 0)) % 1;
    X.fillStyle = 'rgba(190,230,255,.9)'; X.strokeStyle = '#5a8fd0'; X.lineWidth = 2; X.beginPath(); X.moveTo(sd * 24, 44); X.quadraticCurveTo(sd * 18, 70, sd * 24, 96); X.quadraticCurveTo(sd * 32, 70, sd * 28, 44); X.closePath(); X.fill(); X.stroke();
    X.beginPath(); X.arc(sd * 26, 60 + k * 50, 5, 0, TAU); X.fill(); }
  if (m === 'shock') { X.fillStyle = 'rgba(180,220,255,.9)'; X.strokeStyle = '#5a8fd0'; X.lineWidth = 2; P([[70, -40], [80, -18, 84, -6, 74, 0], [64, -4, 62, -18, 70, -40]]); X.fill(); X.stroke(); }
  // hair in front: side locks, then the bangs with their shine
  if (H.lock) for (const sd of [-1, 1]) { X.save(); X.scale(sd, 1); cel(H.lock, L.hc, L.hs, { k: 6, rim: null }); X.restore(); }
  if (H.front) cel(H.front, L.hc, L.hs, { k: 10, rim: null, inner: () => {
    if (H.shine) { X.fillStyle = L.hl; P(H.shine); X.fill(); X.strokeStyle = 'rgba(255,255,255,.75)'; X.lineWidth = 2.5; X.beginPath(); X.moveTo(-40, -112); X.quadraticCurveTo(-20, -124, 0, -122); X.stroke(); }
    X.strokeStyle = L.hs; X.lineWidth = 2.5; for (const sx of [-40, -10, 22, 50]) { X.beginPath(); X.moveTo(sx, -120); X.quadraticCurveTo(sx + 4, -70, sx + 2, -20); X.stroke(); } } });
  if (L.old) { X.strokeStyle = '#3a2a1a'; X.lineWidth = 3.5; for (const sd of [-1, 1]) { X.beginPath(); X.roundRect(sd > 0 ? 10 : -54, 4, 44, 32, 9); X.stroke(); } X.beginPath(); X.moveTo(-10, 16); X.lineTo(10, 16); X.stroke(); }
}

// ═══ the whole figure, front view; origin = feet ═══
export function personFront(x, y, s, t, L, o = {}) {
  o = { ...o, t }; X.save(); X.translate(x, y); X.scale(s, s); setLight(1, o.rim || '#ffc27a');
  const bob = Math.sin(t * 1.6) * 4, wave = o.wave || 0;
  // legs + boots
  const ph = t * 13, lift = (sd) => (o.run ? Math.max(0, Math.sin(ph + (sd > 0 ? PI : 0))) : 0);
  if (o.run) X.translate(0, -Math.abs(Math.sin(ph)) * 40);
  for (const sd of [-1, 1]) { const u = lift(sd);
    limb(() => { cap(sd * 46, -600, sd * (40 + u * 30), -330 - u * 120, 32, 25); cap(sd * (40 + u * 30), -330 - u * 120, sd * 37, -90 - u * 190, 25, 19, true); }, L.legs, '#150f22', 8);
    X.save(); X.translate(0, -u * 190); cel(() => P([[sd * 36 - 30, -130], [sd * 36 + 30, -130], [sd * 36 + 34, -8], [sd * 36 + 6, 2], [sd * 36 - 40, 0], [sd * 36 - 34, -40]]), L.boot, '#2a160e', { k: 8 }); X.restore(); }
  if (L.skirt) cel(() => P([[-132, -650], [132, -650], [158, -520], [-158, -520]]), L.skirt, '#2a2038', { k: 8, inner: () => { X.strokeStyle = 'rgba(20,10,40,.45)'; X.lineWidth = 3; for (const px of [-90, -45, 0, 45, 90]) { X.beginPath(); X.moveTo(px * .9, -650); X.lineTo(px * 1.08, -522); X.stroke(); } } });
  X.translate(0, bob * .3);
  // the far arm (raised when waving) goes behind the coat
  const shR = [124, -1004], shL = [-124, -1004];
  const sw = Math.sin(t * 13), pump = (sd) => { const k = (1 + sd * sw) / 2; return [[sd * 176, -840 + k * 30], [sd * (150 - k * 60), -660 - k * 230]]; };
  const armR = o.armR || (o.run ? pump(1) : wave > 0 ? [[178, -1110 - Math.sin(t * 9) * 10], [204 + Math.sin(t * 9) * 26, -1290]] : [[150, -800], [146, -630]]);
  const armLp = o.armL || (o.run ? pump(-1) : [[-150, -800], [-146, -630]]);
  const cane = (el, ha) => { const dx = ha[0] - el[0], dy = ha[1] - el[1], l = Math.hypot(dx, dy), down = dy > l * .7; // hanging arm: stick to the ground; reaching: along the arm
    const b = down ? [ha[0] + 10, 0] : [ha[0] + dx / l * 420, ha[1] + dy / l * 420]; cel(() => cap(ha[0], ha[1], b[0], b[1], 13, 11), '#8a5a3a', '#4e2c18', { k: 5 });
    cel(() => { X.beginPath(); X.arc(ha[0] - 6, ha[1] - 12, 22, PI * .9, PI * 2.1); X.lineTo(ha[0] + 18, ha[1] + 6); X.arc(ha[0] - 6, ha[1] - 12, 8, PI * 2.1, PI * .9, true); X.closePath(); }, '#8a5a3a', '#4e2c18', { k: 4 }); };
  const arm = (sh, el, ha, side) => { limb(() => { cap(sh[0], sh[1], el[0], el[1], 40, 34); cap(el[0], el[1], ha[0], ha[1], 34, 29, true); }, L.coat, L.coatS, 10);
    const dx = ha[0] - el[0], dy = ha[1] - el[1], l = Math.hypot(dx, dy) || 1;
    cel(() => ell(ha[0] + dx / l * 20, ha[1] + dy / l * 20, 30, 34), L.mitten, '#7a2a3a', { k: 6 });
    if (o.cane === side) cane(el, ha); };
  const front = !!(o.armR || o.run); if (wave > 0 && !front) arm(shR, ...armR, 'R');
  // coat (duffle) with toggles and pockets
  const coat = () => P([[-70, -1066], [70, -1066], [128, -1040], [140, -960, 136, -820, 168, -600], [-168, -600], [-136, -820, -140, -960, -128, -1040]]);
  cel(coat, L.coat, L.coatS, { k: 18, inner: () => { X.strokeStyle = 'rgba(10,10,40,.55)'; X.lineWidth = 3; X.beginPath(); X.moveTo(0, -1040); X.lineTo(0, -600); X.stroke(); X.beginPath(); X.moveTo(-60, -1050); X.lineTo(-20, -960); X.moveTo(60, -1050); X.lineTo(20, -960); X.stroke();
    for (let i = 0; i < 3; i++) { flat(() => rr(-22, -960 + i * 90, 18, 34, 8), '#e8d8b0', 2); flat(() => X.rect(-4, -948 + i * 90, 24, 6), '#8a5a3a', 1.5); }
    for (const sd of [-1, 1]) { X.strokeStyle = 'rgba(10,10,40,.5)'; X.beginPath(); X.moveTo(sd * 46, -760); X.lineTo(sd * 120, -760); X.lineTo(sd * 126, -680); X.stroke(); } } });
  if (L.bag) { X.strokeStyle = '#4e2c18'; X.lineWidth = 9; X.beginPath(); X.moveTo(76, -1052); X.lineTo(-110, -790); X.stroke(); cel(() => rr(-176, -810, 96, 116, 12), L.bag, '#4e2c18', { k: 8 }); }
  arm(shL, ...armLp, 'L'); if (!(wave > 0) || front) arm(shR, ...armR, 'R');
  // head + scarf
  X.save(); X.translate(0, -1184 + bob * .2); X.rotate(o.tilt || 0); headFront(L, o); X.restore();
  cel(() => P([[-74, -1070], [74, -1070], [80, -1030], [-80, -1030]]), L.scarf, L.scarfS, { k: 8 });
  cel(() => P([[16, -1040], [56, -1040], [62 + (o.wind || 0) * .3, -880], [30, -876]]), L.scarf, L.scarfS, { k: 6, inner: () => { X.fillStyle = 'rgba(255,255,255,.3)'; X.fillRect(10, -930, 70, 8); X.fillRect(10, -910, 70, 4); } });
  X.restore();
  if (o.breath) { X.save(); X.filter = 'blur(4px)'; for (let i = 0; i < 3; i++) { const k = (t * .45 + i / 3) % 1; X.globalAlpha = Math.sin(PI * k) * .5; X.fillStyle = '#fff'; X.beginPath(); X.arc(x + (30 + k * 130) * s, y + (-1096 + k * 10) * s, (10 + k * 30) * s, 0, TAU); X.fill(); } X.restore(); }
}

// ── dialogue: who is speaking, how open their mouth is, and a name tag over the caption ──
//   const D = dialogue(script, { mom: ['MOM', '#ff7aa8'], kenta: ['KENTA', '#3ec89a'] });   (script.json lines carry "who")
//   D.talk(t, 'mom') → 0..1 (pass as personFront's talk) · D.who(t) → the speaker or null · D.tag(t) draws the tag
//   setup() returns { SC, shots, cues, over: D.tag }: main.js draws `over` in screen space after the caption.
//   Mouths need data/mouth.json (tools/mouth.py, after voice.py); without it talk() is 0 and mouths stay shut.
export function dialogue(script, tags = {}) {
  const WHO = script.lines.map((l) => l.who || null), MO = script.mouth;
  const lineAt = (t) => T.lines.findIndex((l) => t >= l.start - .02 && t <= l.end + .05);
  const who = (t) => { const i = lineAt(t); return i < 0 ? null : WHO[i]; };
  const talk = (t, w) => (!MO || who(t) !== w) ? 0 : MO.open[Math.min(MO.open.length - 1, Math.floor(t * MO.fps))] || 0;
  const tag = (t) => { const i = lineAt(t); if (i < 0 || !tags[WHO[i]]) return; const [name, col] = tags[WHO[i]], k = eob(prog(t, T.lines[i].start - .05, .2));
    X.save(); X.globalAlpha = clamp(k * 1.5); X.font = '700 40px Fredoka, sans-serif'; const w = X.measureText(name).width + 44, y = CAP_Y - 104 + (1 - k) * 10;
    X.fillStyle = col; X.strokeStyle = INK; X.lineWidth = 5; X.beginPath(); X.roundRect(540 - w / 2, y - 30, w, 60, 30); X.fill(); X.stroke();
    X.fillStyle = '#fff'; X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillText(name, 540, y + 2); X.restore(); };
  return { lineAt, who, talk, tag };
}

export { eye, brows, nose, mouth, HAIR };
