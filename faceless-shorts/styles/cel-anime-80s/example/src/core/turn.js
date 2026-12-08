// CEL ANIME 80s: the front-view people (people.js) seen from ANY direction. The same v1 faces, hair, coats and limbs,
// wrapped onto simple 3D shapes (a section table per height: half-width, front depth, back depth) and projected, so a
// person turns smoothly: front → 3/4 → profile → 3/4 back → back, and the camera can circle them.
//   personTurn(x, y, s, t, look, o)   x, y = feet (same size as personFront: ~1440 tall at s 1)
//   o.yaw      degrees: 0 faces the camera, 90 = profile facing picture-right, 180 = back to camera, -90 = facing left
//   o.headYaw  the head's own yaw (default = yaw): body in profile, face turned to the camera, or a listener's head
//              turning to the speaker. Keep |headYaw - yaw| ≤ 70.
//   o.walk / o.run   gait (legs and arms swing forward/back in depth, so profile walks and runs read)
//   + personFront's options: mood, look, blink, talk, breath, wind, wave, armL / armR ([x, y] or [x, y, z]), cane, tilt
import { X, PI, TAU, clamp, lerp, cel, flat, P, cap, ell, rr, setLight } from './kit.js';
import { eye, nose, mouth, limb, INK, HAIR } from './people.js';

const rad = (d) => d * PI / 180;
const norm = (d) => { d = ((d % 360) + 540) % 360 - 180; return d === -180 ? 180 : d; };
// linear interpolation in a table of rows [y, ...values]
const table = (rows) => (y) => { const n = rows.length; if (y <= rows[0][0]) return rows[0].slice(1); if (y >= rows[n - 1][0]) return rows[n - 1].slice(1);
  let i = 1; while (rows[i][0] < y) i++; const a = rows[i - 1], b = rows[i], k = (y - a[0]) / (b[0] - a[0]); return a.slice(1).map((v, j) => lerp(v, b[j + 1], k)); };
// projected left/right extent of a section: half-width w, centre depth zc, front depth df, back depth db, turned by (c, s)
function ext(w, zc, df, db, c, s) { let lo = 1e9, hi = -1e9;
  for (let i = 0; i < 36; i++) { const th = i / 36 * TAU, sn = Math.sin(th), v = w * Math.cos(th) * c + (zc + sn * (sn > 0 ? df : db)) * s; if (v < lo) lo = v; if (v > hi) hi = v; }
  return [lo, hi]; }
// a closed smooth outline through points (quadratic curves through the midpoints)
function smooth(pts, sharp = new Set(), add = false) { if (!add) X.beginPath(); const n = pts.length, mid = (i) => { const a = pts[i % n], b = pts[(i + 1) % n]; return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; };
  const m0 = mid(n - 1); X.moveTo(m0[0], m0[1]);
  for (let i = 0; i < n; i++) { const p = pts[i], m = mid(i); if (sharp.has(i)) { X.lineTo(p[0], p[1]); X.lineTo(m[0], m[1]); } else X.quadraticCurveTo(p[0], p[1], m[0], m[1]); }
  X.closePath(); }
// warp a P() point list through f(x, y) → [x', y'] (control points too)
const WP = (pts, f, close = true) => P(pts.map((p) => { const o = []; for (let i = 0; i < p.length; i += 2) o.push(...f(p[i], p[i + 1])); return o; }), close);

// ═══ the head in 3D ═══ (head origin = centre of the face, as headFront)
// face sections [y, half-width, front depth, skin reach (deg)]: the skin is an arc ±reach round the front of the head,
// so it stops at the hairline (narrow up top, round to the ear at the cheeks, past it at the jaw)
const FACE = table([[-104, 58, 58, 20], [-70, 68, 64, 40], [-40, 70, 66, 62], [-10, 71, 66, 90], [20, 70, 64, 96], [40, 64, 60, 104], [60, 52, 54, 112],
  [80, 34, 48, 120], [95, 16, 44, 130], [104, 2, 42, 140]]);
function arcExt(w, df, reach, c, s) { let lo = 1e9, hi = -1e9; const r = rad(reach);
  for (let i = 0; i <= 24; i++) { const ps = -r + 2 * r * i / 24, z = df * Math.cos(ps) * (Math.abs(ps) > PI / 2 ? .6 : 1), v = w * Math.sin(ps) * c + z * s; if (v < lo) lo = v; if (v > hi) hi = v; }
  return [lo, hi]; }
const FACE_Y = [-104, -88, -70, -50, -30, -10, 10, 30, 42, 50, 56, 62, 72, 82, 92, 100, 104];
const NOSE = { 42: 4, 50: 12, 56: 16, 62: 4 };                       // the nose sticks out of the midline (profile)
// hair sections [y, half-width, centre depth, front depth, back depth] per hair style; ys = the heights to trace,
// tips = points along the bottom edge (count, depth), spikes = extra points pushed out along the sides (boySpiky)
const HAIR3 = {
  girlLong: { T: table([[-152, 10, -20, 10, 10], [-140, 60, -20, 62, 62], [-120, 88, -20, 92, 92], [-90, 106, -22, 108, 110], [-50, 115, -24, 116, 120], [-10, 117, -28, 112, 122],
    [30, 118, -36, 100, 118], [70, 122, -48, 80, 108], [120, 126, -58, 62, 98], [170, 130, -62, 52, 92], [210, 134, -64, 46, 88], [240, 128, -64, 40, 82]]),
    ys: [-152, -140, -120, -90, -50, -10, 30, 70, 120, 170, 210, 240], tips: [5, 26, -18] },
  boySpiky: { T: table([[-152, 10, -20, 10, 10], [-140, 62, -20, 64, 64], [-120, 90, -20, 94, 94], [-90, 104, -20, 106, 112], [-50, 110, -22, 108, 118], [-10, 112, -26, 96, 120],
    [30, 104, -34, 66, 114], [52, 84, -40, 30, 100]]), ys: [-152, -140, -120, -90, -50, -10, 30, 52], tips: [7, 30, -6], spikes: 26 },
  bob: { T: table([[-152, 10, -20, 10, 10], [-140, 62, -20, 64, 64], [-120, 90, -20, 94, 94], [-90, 108, -20, 110, 112], [-50, 114, -22, 114, 120], [-10, 116, -26, 108, 122],
    [40, 116, -36, 86, 118], [80, 112, -42, 66, 112], [108, 102, -44, 52, 104]]), ys: [-152, -140, -120, -90, -50, -10, 40, 80, 108], tips: [5, 6, -4] },
  old: { T: table([[-110, 30, -18, 70, 36], [-100, 52, -18, 84, 62], [-80, 63, -20, 88, 84], [-50, 69, -22, 90, 98], [-10, 70, -24, 88, 102],
    [30, 66, -28, 70, 96]]), ys: [-110, -100, -80, -50, -10, 30], tips: [0], skin: true },
};
const BANGS = { girlLong: [[-80, -26], [-88, -112, -44, -146, 0, -146], [44, -146, 88, -112, 80, -26], [72, -22], [62, -48], [52, -4], [40, -40], [26, -2], [14, -44], [0, -8], [-14, -42], [-28, -4], [-42, -44], [-54, -8], [-64, -40], [-74, -18]],
  boySpiky: [[-82, -30], [-104, -94], [-64, -112], [-76, -160], [-24, -134], [-2, -178], [22, -136], [70, -160], [62, -114], [104, -96], [84, -30], [78, -8], [62, -46], [56, 10], [40, -40], [26, 14], [12, -44], [-4, 12], [-18, -44], [-32, 8], [-46, -42], [-60, 6], [-68, -40], [-86, -6]],
  bob: [[-82, -20], [-90, -112, -44, -146, 0, -146], [44, -146, 90, -112, 82, -20], [70, -30, 50, -40, 30, -38], [10, -36, -10, -26, -26, -16], [-46, -6, -66, -6, -82, -20]] };
const LOCKS = { girlLong: [[64, -56], [86, -12, 90, 52, 84, 126], [76, 136], [72, 92, 66, 50, 56, 8]], boySpiky: [[66, -50], [80, -20, 82, 10, 78, 34], [70, 30], [68, 10, 64, -10, 58, -20]],
  bob: [[66, -50], [90, -10, 96, 60, 90, 106], [70, 102], [72, 60, 68, 20, 58, -10]], old: [[58, -46], [84, -48, 94, -24, 86, -6], [100, 6, 98, 30, 84, 36], [92, 54, 78, 66, 64, 58], [68, 30, 66, -10, 58, -46]] };
const faceZ = (x, y) => { const [w, df] = FACE(y); return df * Math.sqrt(Math.max(0, 1 - (x / w) ** 2)); };
const hairZ = (H3, x, y, lift = 0) => { const [w, zc, df] = H3(y); return zc + (df + lift) * Math.sqrt(Math.max(0, 1 - (x / (w + lift)) ** 2)); };

function faceOutline(c, s) { const R = [], Lf = [];
  for (const y of FACE_Y) { const [w, df, reach] = FACE(y); let [lo, hi] = arcExt(w, df, reach, c, s); if (NOSE[y]) hi = Math.max(hi, (df + NOSE[y]) * s + 0 * c); R.push([hi, y]); Lf.push([lo, y]); }
  return [...R, ...Lf.reverse()]; }

/** the head at yaw a (radians, 0..π, turned to local +x); part 'back' = hair mass only, 'front' = everything else */
function headTurn(L, o, a, part) {
  const c = Math.cos(a), s = Math.sin(a), m = o.mood || 'calm', H = HAIR[L.hair], HS = HAIR3[L.hair] || HAIR3.girlLong, H3 = HS.T, wind = o.wind || 0;
  const away = c < 0;                                              // looking away: hair in front of the face
  let SHARP = new Set();
  const hairMass = () => { const R = [], Lf = [], sr = [], sl = [];
    for (const y of HS.ys) { const [w, zc, df, db] = H3(y), sway = y > 90 ? wind * (y - 90) / 150 : 0, [lo, hi] = ext(w, zc, df, db, c, s);
      if (HS.spikes && y > -100 && y < 40) { const yy = y + 18, [w2, zc2, df2, db2] = H3(yy), [lo2, hi2] = ext(w2, zc2, df2, db2, c, s);
        R.push([hi + sway, y], [hi2 + HS.spikes, yy - 4]); Lf.push([lo + sway * .6, y], [lo2 - HS.spikes, yy - 4]); sr.push(R.length - 1); sl.push(Lf.length - 1); }
      else { R.push([hi + sway, y]); Lf.push([lo + sway * .6, y]); } }
    const b = R[R.length - 1], e = Lf[Lf.length - 1], tips = [], [nt, d1, d2] = HS.tips;            // pointed tips along the bottom
    for (let i = 1; i <= nt; i++) tips.push([lerp(b[0], e[0], i / (nt + 1)), b[1] + (i % 2 ? d1 : d2)]);
    const nR = R.length, nT = tips.length, nL = Lf.length; SHARP = new Set([...sr, ...sl.map((i) => nR + nT + (nL - 1 - i)), ...(HS.spikes ? tips.map((_, i) => nR + i) : [])]);
    return [...R, ...tips, ...Lf.reverse()]; };
  const tuftRing = () => { // an old man's white fringe round the back of the head: a chain of puffs, visible part only
    const puffs = []; for (const [y, r, n] of [[-14, 26, 13], [20, 22, 12]]) for (let i = 0; i < n; i++) { const th = PI + .12 + i / (n - 1) * (PI - .24), [w, zc, df, db] = H3(y), sn = Math.sin(th),
      x = (w + 6) * Math.cos(th), z = zc + sn * (db + 6); if (-x * s + z * c > -6) puffs.push([x * c + z * s, y + (i % 2) * 6, r]); }
    if (!puffs.length) return; const path = () => { X.beginPath(); for (const [px, py, r] of puffs) { X.moveTo(px + r, py); X.arc(px, py, r, 0, TAU); } };
    limb(path, L.hc, L.hs, 6); };
  const drawHair = () => { const pts = hairMass();
    if (HS.skin) { cel(() => smooth(pts), L.skin, L.skinS, { k: 12, rim: null, inner: () => { X.fillStyle = 'rgba(255,255,255,.35)'; ell(-26 * c - 30 * s, -84, 22, 10, -.3); X.fill(); } }); tuftRing(); return; }
    cel(() => smooth(pts, SHARP), L.hc, L.hs, { k: 14, inner: () => {
    // strands on the visible hair surface, and the shine band around the crown
    X.strokeStyle = L.hs; X.lineWidth = 2.5;
    for (let th = 0; th < TAU; th += TAU / 14) { let on = false; X.beginPath();
      for (let y = -126; y <= 236; y += 14) { const [w, zc, df, db] = H3(y), sn = Math.sin(th), x = w * Math.cos(th), z = zc + sn * (sn > 0 ? df : db), vis = -x * s + z * c > 8;
        if (vis && y > -10 && !away) { on = false; continue; } // in front, the face and bangs cover it
        const px = x * c + z * s; if (vis) { on ? X.lineTo(px, y) : X.moveTo(px, y); on = true; } else on = false; }
      X.stroke(); }
    const band = []; for (let i = 0; i <= 48; i++) { const th = i / 48 * TAU, sn = Math.sin(th); for (const y of [-124, -106]) { const [w, zc, df, db] = H3(y), x = w * Math.cos(th), z = zc + sn * (sn > 0 ? df : db);
      band.push({ i, y, px: x * c + z * s, vis: -x * s + z * c > 0 && (away || !H.front || sn < .05 || Math.abs(x) > 92) }); } } // the bangs carry their own shine
    X.fillStyle = L.hl; let run = [];
    const flush = () => { if (run.length > 2) { const top = run.filter((p) => p.y === -124), bot = run.filter((p) => p.y === -106).reverse();
      X.beginPath(); top.forEach((p, k) => k ? X.lineTo(p.px, p.y) : X.moveTo(p.px, p.y)); bot.forEach((p, k) => X.lineTo(p.px, p.y + (k % 2 ? 6 : -4))); X.closePath(); X.fill(); } run = []; };
    for (const p of band) { if (p.vis) run.push(p); else flush(); } flush();
  } }); };
  if (part === 'back') { if (!away && !HS.skin) drawHair(); return; }

  // neck (sits a little behind the face) with the chin's hard shadow
  const nx = -16 * s;
  const nb = away ? 114 : 150; cel(() => P([[nx - 20, 80], [nx + 20, 80], [nx + 22, nb], [nx - 22, nb]]), L.skin, L.skinS, { k: 8, rim: null, inner: () => { X.fillStyle = L.skinS; P([[nx - 24, 80], [nx + 24, 80], [nx + 24, 112], [nx, 124], [nx - 24, 112]]); X.fill(); } });
  const W = (x, y, dz = 0) => [x * c + (faceZ(x, y) + dz) * s, y];       // a point on the face surface, turned
  const vis = (x, y) => -x * s + faceZ(x, y) * c;                        // > 0: faces the camera
  const lock = (sd) => { const f = (x, y) => { const X3 = sd * x, z = -6 + Math.max(0, 76 - Math.abs(X3)) * .5; return [X3 * c + z * s, y]; }; cel(() => WP(LOCKS[L.hair] || LOCKS.girlLong, f), L.hc, L.hs, { k: 6, rim: null }); };
  const ear = (sd) => { const px = sd * 72 * c - 4 * s, w = 11 + 9 * s; cel(() => ell(px, 18, w, 20), L.skin, L.skinS, { k: 4, lw: 2.5, rim: null, inner: () => { X.strokeStyle = L.skinS; X.lineWidth = 3; X.beginPath(); X.ellipse(px + sd * 2 * c, 18, w * .7, 13, 0, sd > 0 ? -1.4 : 1.7, sd > 0 ? 1.4 : 4.5); X.stroke(); } }); };
  const earZ = (sd) => -sd * 72 * s - 4 * c;
  const farLock = s > .12;                                               // the far lock is behind the cheek
  const outline = faceOutline(c, s), facePath = () => smooth(outline, new Set([FACE_Y.indexOf(56)]));
  if (HS.skin && !away) { const dome = hairMass();          // one ink line round dome + face, then both fills without lines
    X.beginPath(); smooth(dome, new Set(), true); smooth(outline, new Set([FACE_Y.indexOf(56)]), true); X.lineWidth = 7; X.strokeStyle = INK; X.lineJoin = 'round'; X.stroke();
    cel(() => smooth(dome), L.skin, L.skinS, { k: 12, rim: null, line: false, inner: () => { X.fillStyle = 'rgba(255,255,255,.35)'; ell(-26 * c - 30 * s, -84, 22, 10, -.3); X.fill(); } }); tuftRing(); }
  if (!away) { if (H.lock && farLock) lock(1); if (H.ears) { if (earZ(1) > -50) ear(1); if (s <= .3) ear(-1); } }
  if (c > -.45) cel(facePath, L.skin, L.skinS, { k: 12, r: 4, rim: null, line: !(HS.skin && !away), inner: () => {
    if (away) return;
    // a hard shadow under the bangs, the cheek's shade on the side away from the light
    if (H.front && !H.bald) { X.save(); X.translate(4, 9); X.globalAlpha = .8; X.fillStyle = L.skinS; bangs(true); X.restore(); }
    { const R = outline.slice(0, FACE_Y.length), inner = [], band = (y) => y < -40 ? 26 : y < 10 ? lerp(26, 14, (y + 40) / 50) : y < 60 ? lerp(14, 6, (y - 10) / 50) : lerp(6, 0, (y - 60) / 44);
      for (const [hx, y] of R) if (y >= -40) inner.push([hx - band(y) * (1 - .55 * s), y]);
      X.fillStyle = L.skinS; X.beginPath(); X.moveTo(inner[0][0], inner[0][1]); for (const p of inner) X.lineTo(p[0], p[1]); X.lineTo(400, 104); X.lineTo(400, -40); X.closePath(); X.fill(); }
    // blush
    const bl = m === 'smile' || m === 'laugh' || o.blush; X.fillStyle = bl ? 'rgba(255,90,130,.5)' : 'rgba(255,130,150,.28)';
    for (const sd of [-1, 1]) { const v = vis(sd * 40, 50); if (v <= 0) continue; const [px] = W(sd * 40, 50), f = clamp(v / faceZ(sd * 40, 50)); ell(px, 50, 17 * (.35 + .65 * f), 6); X.fill(); }
  } });
  if (!away) {
    X.save(); facePath(); X.clip();
    // eyes: each on the face surface, narrowed as it turns away; the far eye goes when it passes the edge
    for (const sd of [-1, 1]) { const ex = sd * 31, z = faceZ(ex, 20), phi = Math.atan2(ex, z) * .6, f = Math.cos(phi + a); if (f < .1) continue;
      const [px] = W(ex, 20); X.save(); X.translate(px, 0); X.scale(Math.sqrt(f), 1); eye(sd, { ...o, look: (o.look || 0) }, L, 0); X.restore(); }
    // brows
    const bu = m === 'sad' || m === 'cry' ? 1 : m === 'determined' ? -1 : m === 'shock' ? .2 : 0, by = m === 'shock' ? -8 : 0;
    X.strokeStyle = L.old ? L.hc : INK; X.lineWidth = L.old ? 7 : 3.5; X.lineCap = 'round';
    for (const sd of [-1, 1]) { if (Math.cos(Math.atan2(sd * 31, faceZ(sd * 31, 20)) * .6 + a) < .1) continue;
      WP([[sd * 14, -16 + by - bu * 7], [sd * 32, -24 + by - bu * 2, sd * 50, -20 + by + bu * 5]], (x, y) => W(x, y, 2), false); X.stroke(); }
    // nose: the tick on the face until the profile, where the outline draws it
    if (s < .8) { X.save(); const [px] = W(0, 55, 10); X.translate(px, 0); X.scale(1 - s * .5, 1); nose(L); X.restore(); }
    // mouth: centred on the face's midline, narrowed with the turn (the outline clips it in profile)
    { const [px] = W(0, 80, 2); X.save(); X.translate(px - s * 6, 0); X.scale(Math.max(.42, Math.cos(a * .85)), 1); mouth(L, o); X.restore(); }
    X.restore();
    // the near lock, then the bangs with their shine and strand lines
    if (H.ears && s > .3) ear(-1);
    // tears from each open eye, the sweat drop of shock
    if (m === 'cry') for (const sd of [-1, 1]) { if (Math.cos(Math.atan2(sd * 31, faceZ(sd * 31, 20)) * .6 + a) < .1) continue; const [px] = W(sd * 24, 44), k = ((o.t || 0) * .9 + (sd > 0 ? .4 : 0)) % 1;
      X.fillStyle = 'rgba(190,230,255,.9)'; X.strokeStyle = '#5a8fd0'; X.lineWidth = 2; X.beginPath(); X.moveTo(px, 44); X.quadraticCurveTo(px - 6, 70, px, 96); X.quadraticCurveTo(px + 8, 70, px + 4, 44); X.closePath(); X.fill(); X.stroke();
      X.beginPath(); X.arc(px + 2, 60 + k * 50, 5, 0, TAU); X.fill(); }
    if (m === 'shock' && s < .5) { const px = 70 * c; X.fillStyle = 'rgba(180,220,255,.9)'; X.strokeStyle = '#5a8fd0'; X.lineWidth = 2; P([[px, -40], [px + 10, -18, px + 14, -6, px + 4, 0], [px - 6, -4, px - 8, -18, px, -40]]); X.fill(); X.stroke(); }
    // an old man's forehead and cheek lines, and his glasses (lenses on the eyes, arms back to the ear)
    if (L.old) { X.strokeStyle = 'rgba(150,90,90,.6)'; X.lineWidth = 2;
      for (const yy of [-46, -58]) { WP([[-28, yy], [0, yy - 3, 28, yy]], (x, y) => W(x, y, 1), false); X.stroke(); }
      for (const sd of [-1, 1]) if (vis(sd * 46, 56) > 0) { WP([[sd * 52, 42], [sd * 46, 56, sd * 30, 70]], (x, y) => W(x, y), false); X.stroke(); }
      X.strokeStyle = '#3a2a1a'; X.lineWidth = 3.5; const seen = [];
      for (const sd of [-1, 1]) { const f = Math.cos(Math.atan2(sd * 31, faceZ(sd * 31, 20)) * .6 + a); if (f < .1) continue; const [px] = W(sd * 32, 20, 6), hw = 22 * Math.sqrt(f); seen.push(sd);
        X.beginPath(); X.roundRect(px - hw, 4, hw * 2, 32, 9); X.stroke(); }
      if (seen.length === 2) { const a1 = W(-10, 16, 6), b1 = W(10, 16, 6); X.beginPath(); X.moveTo(a1[0], 16); X.lineTo(b1[0], 16); X.stroke(); }
      if (s > .2) { const e1 = W(-54, 16, 6); X.beginPath(); X.moveTo(e1[0], 16); X.lineTo(-72 * c - 4 * s, 14); X.stroke(); } }
    if (H.lock && !(L.old && s > .55)) lock(-1); if (H.lock && !farLock) lock(1);   // in profile the old man's fringe ring shows that side
    if (H.front) cel(() => bangs(false), L.hc, L.hs, { k: 10, rim: null, line: false, inner: () => {
      X.fillStyle = L.hl; WP(HAIR[L.hair].shine, BW); X.fill();
      X.strokeStyle = L.hs; X.lineWidth = 2.5; for (const sx of [-40, -10, 22, 50]) { WP([[sx, -120], [sx + 4, -70, sx + 2, -20]], BW, false); X.stroke(); } } });
    if (H.front && L.hair !== 'girlLong') { const B = BANGS[L.hair], low = L.hair === 'boySpiky' ? [...B.slice(10), B[0]] : [B[2].slice(-2), ...B.slice(3)];
      X.strokeStyle = INK; X.lineWidth = 3; X.lineJoin = 'round'; const fa = clamp((c - .6) * 2.5); if (fa > 0) { X.globalAlpha = fa; bangs(); X.stroke(); X.globalAlpha = 1; }
      WP(low, BW, false); X.stroke(); }
    if (H.front && L.hair === 'girlLong') { const B = BANGS.girlLong; X.strokeStyle = INK; X.lineWidth = 3; X.lineJoin = 'round';
      WP([[60, -120], [84, -90, 82, -50, 80, -26], ...B.slice(3), [-80, -26], [-82, -50, -84, -90, -60, -120]], BW, false); X.stroke(); }
  } else drawHair();                                                       // seen from behind: the hair covers the head
  function BW(x, y) { return [x * c + hairZ(H3, x, Math.max(y, -150), 6) * s, y]; }
  function bangs(shadow) { WP(BANGS[L.hair] || BANGS.girlLong, BW); }
  return { mouthX: (faceZ(0, 80) + 4) * s, c, s };
}

// ═══ the whole figure ═══
export function personTurn(x, y, s, t, L, o = {}) {
  o = { ...o, t }; const rim = o.rim || '#ffc27a';
  const yb = norm(o.yaw || 0), yh = norm(o.headYaw ?? yb);
  const mb = yb < 0 ? -1 : 1, ab = rad(Math.abs(yb)), cb = Math.cos(ab), sb = Math.sin(ab);
  const mh = yh < 0 ? -1 : 1, ah = rad(Math.abs(yh));
  X.save(); X.translate(x, y); X.scale(s, s);
  const bob = Math.sin(t * 1.6) * 4, gait = o.run ? { sp: 13, amp: 1, hop: 40 } : o.walk ? { sp: 7, amp: .5, hop: 10 } : null, ph = t * (gait ? gait.sp : 0);
  if (gait) X.translate(0, -Math.abs(Math.sin(ph)) * gait.hop);
  const B = (fn) => { X.save(); X.scale(mb, 1); setLight(mb, rim); fn(); X.restore(); };
  const pr = (p) => [p[0] * cb + (p[2] || 0) * sb, p[1]], zz = (p) => -p[0] * sb + (p[2] || 0) * cb;

  // legs (the far one first) and boots: a boot is a section too, so in profile it points where they face
  const leg = (sd) => { const sw = gait ? Math.sin(ph + (sd > 0 ? PI : 0)) : 0, u = Math.max(0, sw) * (gait ? gait.amp : 0), v = Math.max(0, -sw) * (gait ? gait.amp : 0);
    const hip = [sd * 46, -600, 0], knee = [sd * (40 + u * 30 * Math.abs(cb)), -330 - u * 120, u * 170 - v * 30], foot = [sd * 37, -90 - u * 190 - v * 70, u * 60 - v * 110];
    return { z: zz(hip), draw: () => { const [hx, hy] = pr(hip), [kx, ky] = pr(knee), [fx, fy] = pr(foot);
      limb(() => { cap(hx, hy, kx, ky, 32, 25); cap(kx, ky, fx, fy, 25, 19, true); }, L.legs, '#150f22', 8);
      const dy = fy + 90, a1 = ext(28, 0, 26, 26, cb, sb), a2 = ext(32, 0, 66, 34, cb, sb);
      cel(() => P([[fx + a1[0], -130 + dy], [fx + a1[1], -130 + dy], [fx + a2[1], -34 + dy], [fx + a2[1] - 6, 2 + dy], [fx + a2[0], dy], [fx + a2[0] + 2, -40 + dy]]), L.boot, '#2a160e', { k: 8 }); } }; };
  B(() => { for (const l of [leg(-1), leg(1)].sort((p, q) => p.z - q.z)) l.draw(); });
  const kx = Math.sqrt(cb * cb + .4 * sb * sb);
  if (L.skirt) B(() => { const k2 = Math.sqrt(cb * cb + .5 * sb * sb); cel(() => P([[-132 * k2, -650], [132 * k2, -650], [158 * k2, -520], [-158 * k2, -520]]), L.skirt, '#2a2038', { k: 8, inner: () => {
    X.strokeStyle = 'rgba(20,10,40,.45)'; X.lineWidth = 3; for (const px of [-90, -45, 0, 45, 90]) { const z = 90 * Math.sqrt(1 - (px / 150) ** 2); if (-px * sb + z * cb < 0) continue; X.beginPath(); X.moveTo((px * .9 * cb + z * sb) * k2 / kx * kx, -650); X.lineTo(px * 1.08 * cb + z * 1.1 * sb, -522); X.stroke(); } } }); });
  X.translate(0, bob * .3);

  // arms: given per PICTURE side (armL = picture-left), as in personFront; [x, y] or [x, y, z]
  const sw = Math.sin(t * 13), wave = o.wave || 0;
  const armPts = (p) => { const sd = p * mb, given = p < 0 ? o.armL : o.armR;
    if (given) return given.map((q) => [q[0] * mb, q[1], q[2] || 0]);
    if (o.run) { const k = (1 + sd * sw) / 2; return [[sd * 176, -840 + k * 30, (k - .5) * 80], [sd * (150 - k * 60), -660 - k * 230, (k - .5) * 260]]; }
    if (o.walk) { const g = Math.sin(ph + (sd > 0 ? 0 : PI)); return [[sd * 152, -800, g * 50], [sd * 146, -634, g * 140]]; }
    if (p > 0 && wave > 0) return [[178 * mb, -1110 - Math.sin(t * 9) * 10, -40], [(204 + Math.sin(t * 9) * 26) * mb, -1290, -60]]; // raised at the side, a little back: clear of the face from any angle
    return [[sd * 150, -800, 0], [sd * 146, -630, 10]]; };
  const arms = [-1, 1].map((p) => { const [el, ha] = armPts(p), sd = p * mb, sh = [sd * 124, -1004, 0];
    return { z: (zz(sh) + zz(el) + zz(ha)) / 3 - (p > 0 && wave > 0 && !o.armR && Math.abs(cb) > .7 ? 60 : 0), draw: () => { const S = pr(sh), E = pr(el), Hn = pr(ha);
      limb(() => { cap(S[0], S[1], E[0], E[1], 40, 34); cap(E[0], E[1], Hn[0], Hn[1], 34, 29, true); }, L.coat, L.coatS, 10);
      const dx = Hn[0] - E[0], dy = Hn[1] - E[1], l = Math.hypot(dx, dy) || 1;
      cel(() => ell(Hn[0] + dx / l * 20, Hn[1] + dy / l * 20, 30, 34), L.mitten, '#7a2a3a', { k: 6 });
      if (o.cane && (o.cane === 'L' ? -1 : 1) === p) { const down = dy > l * .7, b = down ? [Hn[0] + 10, 0] : [Hn[0] + dx / l * 420, Hn[1] + dy / l * 420];
        cel(() => cap(Hn[0], Hn[1], b[0], b[1], 13, 11), '#8a5a3a', '#4e2c18', { k: 5 }); } } }; });
  const behind = arms.filter((a) => a.z < -20), front = arms.filter((a) => a.z >= -20);
  B(() => behind.forEach((a) => a.draw()));
  // the bag hangs at the local left hip; its strap crosses the chest (or the back)
  const bagZ = zz([-150, -752, 10]), bag = () => { if (!L.bag) return; const [bx] = pr([-150, -752, 10]), w = 96 * Math.abs(cb) + 34 * sb; cel(() => rr(bx - w / 2, -810, w, 116, 12), L.bag, '#4e2c18', { k: 8 }); };
  if (bagZ < 0) B(bag);
  // the coat: a body section (depth 0.63 of its width), details on its surface
  B(() => { cel(() => P([[-70 * kx, -1066], [70 * kx, -1066], [128 * kx, -1040], [140 * kx, -960, 136 * kx, -820, 168 * kx, -600], [-168 * kx, -600], [-136 * kx, -820, -140 * kx, -960, -128 * kx, -1040]]), L.coat, L.coatS, { k: 18, inner: () => {
    const Wc = (px, py) => { const w = py > -800 ? 150 : 138, z = .63 * w * Math.sqrt(Math.max(0, 1 - (px / w) ** 2)); return [px * cb + z * sb, py]; };
    const Vc = (px) => -px * sb + .63 * 140 * Math.sqrt(Math.max(0, 1 - (px / 140) ** 2)) * cb > 4;
    X.strokeStyle = 'rgba(10,10,40,.55)'; X.lineWidth = 3;
    if (Vc(0)) { WP([[0, -1040], [0, -600]], Wc, false); X.stroke(); }
    for (const sd of [-1, 1]) if (Vc(sd * 40)) { WP([[sd * 60, -1050], [sd * 20, -960]], Wc, false); X.stroke(); }
    for (let i = 0; i < 3; i++) if (Vc(-13)) { const [tx] = Wc(-13, 0), f = clamp(Math.cos(Math.atan2(-13, 88) + ab)); flat(() => rr(tx - 9 * f, -960 + i * 90, 18 * f, 34, 8 * f), '#e8d8b0', 2); flat(() => X.rect(tx - 4 * f + 9 * f, -948 + i * 90, 24 * f, 6), '#8a5a3a', 1.5); }
    for (const sd of [-1, 1]) if (Vc(sd * 80)) { X.strokeStyle = 'rgba(10,10,40,.5)'; WP([[sd * 46, -760], [sd * 120, -760], [sd * 126, -680]], Wc, false); X.stroke(); }
    if (cb < .2) { X.strokeStyle = 'rgba(10,10,40,.4)'; const bx = -(.63 * 140) * sb; X.beginPath(); X.moveTo(bx, -1000); X.lineTo(bx, -620); X.stroke(); } // back seam
  } });
    if (L.bag) { const front = cb > -.2, a = pr([70, -1052, front ? 60 : -60]), b = pr([-128, -790, front ? 60 : -60]); X.strokeStyle = '#4e2c18'; X.lineWidth = 9; X.beginPath(); X.moveTo(a[0], a[1]); X.lineTo(b[0], b[1]); X.stroke(); } });
  if (bagZ >= 0) B(bag);
  const HD = (part) => { X.save(); X.translate(0, -1184 + bob * .2); X.rotate((o.tilt || 0) * mh); X.scale(mh, 1); setLight(mh, rim);
    const r = headTurn(L, { ...o, look: (o.look || 0) * mh }, ah, part); X.restore(); return r; };
  const awayH = Math.cos(ah) < 0;
  const scarf = () => B(() => { const kn = Math.sqrt(cb * cb + .8 * sb * sb); cel(() => P([[-74 * kn, -1070], [74 * kn, -1070], [80 * kn, -1030], [-80 * kn, -1030]]), L.scarf, L.scarfS, { k: 8 });
    if (cb > -.15) cel(() => WP([[16, -1040], [56, -1040], [62 + (o.wind || 0) * .3, -880], [30, -876]], (px, py) => [px * cb + 70 * sb, py]), L.scarf, L.scarfS, { k: 6 }); });
  if (awayH) scarf();
  HD('back');                                     // long hair falls behind the near arm
  B(() => front.sort((p, q) => p.z - q.z).forEach((a) => a.draw()));
  const head = HD('front');
  if (!awayH) scarf();
  X.restore();
  if (o.breath && !awayH) { const mx = x + mh * (head.mouthX + 20) * s, my = y + (-1104) * s, dir = mh * (head.s > .3 ? 1 : 1);
    X.save(); X.filter = 'blur(4px)'; for (let i = 0; i < 3; i++) { const k = (t * .45 + i / 3) % 1; X.globalAlpha = Math.sin(PI * k) * .5; X.fillStyle = '#fff'; X.beginPath(); X.arc(mx + dir * k * 130 * s, my + k * 10 * s, (10 + k * 30) * s, 0, TAU); X.fill(); } X.restore(); }
}
