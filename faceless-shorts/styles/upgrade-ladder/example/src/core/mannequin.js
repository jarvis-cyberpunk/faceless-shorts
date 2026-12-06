// The rider: a faceless wooden artist's mannequin ("you" in the story). Faces +x, up +y, its left side is +z.
// The root sits at the hip joint centre. Limbs swing in the x-y plane (positive angle = forward), in degrees.
//   const M = new Mannequin(); bike.seat.add(M.group)
//   M.fk({ lean, head, thL, knL, anL, thR, knR, anR, shL, elL, shR, elR, splay })     angles
//   M.ik({ lean, head, footL:[x,y], footR:[x,y], handL:[x,y], handR:[x,y] })          targets in root space
import * as THREE from 'three';
import { mat, PAL } from './studio.js';

const D = THREE.MathUtils.degToRad;
export const BODY = { thigh: 0.44, shin: 0.43, upper: 0.29, fore: 0.27, hipW: 0.095, shY: 0.47, shW: 0.185, footH: 0.07 };

function seg(len, r0, r1, m) {
  const g = new THREE.Group(), mesh = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, len, 18, 1), m);
  mesh.position.y = -len / 2; mesh.castShadow = true; g.add(mesh);
  for (const [y, r] of [[0, r0], [-len, r1]]) { const c = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 10), m); c.position.y = y; c.castShadow = true; g.add(c); }
  return g;
}
function ball(r, m, sx = 1, sy = 1, sz = 1) { const b = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 16), m); b.scale.set(sx, sy, sz); b.castShadow = true; return b; }

function solve2(ax, ay, tx, ty, L1, L2, bendFwd) {
  // returns [angle1, angle2] (rad) so a chain hanging down from (ax, ay) reaches (tx, ty). angle = swing from straight down, +forward
  let dx = tx - ax, dy = ty - ay, d = Math.hypot(dx, dy); d = Math.min(Math.max(d, Math.abs(L1 - L2) + 1e-3), L1 + L2 - 1e-4);
  const phi = Math.atan2(dx, -dy), a1 = Math.acos((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d)), a2 = Math.acos((L1 * L1 + L2 * L2 - d * d) / (2 * L1 * L2));
  return bendFwd ? [phi + a1, -(Math.PI - a2)] : [phi - a1, Math.PI - a2];
}

/** colour presets: body + joint (hands, neck). new Mannequin({ look: 'orange' }) or { color, joint } */
export const LOOKS = {
  wood: ['#E3A84E', '#C98C38'],      // classic artist's mannequin (default)
  orange: ['#EE7A3A', '#3A3F46'],    // flight suit: pops against sky and studio
  white: ['#ECEFF2', '#9AA3AD'],     // crash-test / lab
  navy: ['#2F4A7A', '#E3A84E'],
  olive: ['#7A8556', '#3F4A2C'],
  red: ['#D9483B', '#2A2D33'],
  mint: ['#5CC8A8', '#2F7F6A'],
  graphite: ['#4A5058', '#E3A84E'],
};
export class Mannequin {
  constructor({ look = 'wood', color = LOOKS[look][0], joint = LOOKS[look][1] } = {}) {
    const m = mat(color, { roughness: 0.5 }), j = mat(joint, { roughness: 0.5 });
    const B = BODY, g = (this.group = new THREE.Group()); g.userData.rider = true;
    this.pelvis = ball(0.15, m, 0.85, 0.62, 1.1); g.add(this.pelvis);
    // torso pivots at the hips
    this.torso = new THREE.Group(); g.add(this.torso);
    const belly = ball(0.12, m, 0.9, 1.1, 1.05); belly.position.y = 0.16; this.torso.add(belly);
    const chest = ball(0.17, m, 0.85, 1.1, 1.18); chest.position.y = 0.36; this.torso.add(chest);
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.045, 0.1, 12), j); neck.position.y = 0.54; this.torso.add(neck);
    this.head = new THREE.Group(); this.head.position.y = 0.58; this.torso.add(this.head);
    const hd = ball(0.1, m, 0.92, 1.22, 0.88); hd.position.set(0.01, 0.11, 0); this.head.add(hd);
    // legs
    const leg = (side) => {
      const hip = new THREE.Group(); hip.position.set(0, -0.02, side * B.hipW); g.add(hip);
      const th = seg(B.thigh, 0.072, 0.052, m); hip.add(th);
      const kn = new THREE.Group(); kn.position.y = -B.thigh; th.add(kn);
      const sh = seg(B.shin, 0.05, 0.036, m); kn.add(sh);
      const an = new THREE.Group(); an.position.y = -B.shin; sh.add(an);
      const ft = ball(0.05, m, 2.2, 0.75, 1.05); ft.position.set(0.06, -0.035, 0); an.add(ft);
      return { hip, th, kn: sh, an };
    };
    this.L = leg(1); this.R = leg(-1);
    // arms hang from the shoulders (children of the torso)
    const arm = (side) => {
      const sh = new THREE.Group(); sh.position.set(0, B.shY, side * B.shW); this.torso.add(sh);
      const ua = seg(B.upper, 0.045, 0.036, m); sh.add(ua);
      const el = new THREE.Group(); el.position.y = -B.upper; ua.add(el);
      const fa = seg(B.fore, 0.035, 0.028, m); el.add(fa);
      const hand = ball(0.04, j, 1.1, 1.35, 0.8); hand.position.y = -B.fore - 0.035; fa.add(hand);
      return { sh, ua, el: fa };
    };
    this.LA = arm(1); this.RA = arm(-1);
    this.fk({});
  }
  /** pose by angles (degrees). th = thigh swing (+forward), kn = knee (negative = bend), sh = arm swing, el = elbow (+ = bend forward) */
  fk({ lean = 0, head = 0, thL = 0, knL = 0, anL = 0, thR = 0, knR = 0, anR = 0, shL = 0, elL = 0, shR = 0, elR = 0, splay = 4, armOut = 8 } = {}) {
    this.torso.rotation.z = -D(lean); this.head.rotation.z = -D(head);
    this.L.th.rotation.set(D(splay), 0, D(thL)); this.L.kn.rotation.z = D(knL); this.L.an.rotation.z = D(anL);
    this.R.th.rotation.set(-D(splay), 0, D(thR)); this.R.kn.rotation.z = D(knR); this.R.an.rotation.z = D(anR);
    this.LA.ua.rotation.set(D(armOut), 0, D(shL)); this.LA.el.rotation.z = D(elL);
    this.RA.ua.rotation.set(-D(armOut), 0, D(shR)); this.RA.el.rotation.z = D(elR);
    return this;
  }
  /** pose by targets in root space (x forward, y up): feet on pedals / ground, hands on the bars. lean in degrees (+ = forward) */
  ik({ lean = 10, head = -6, footL, footR, handL, handR, ...rest } = {}) {
    const B = BODY, a = {};
    if (footL) { const [t, k] = solve2(0, -0.02, footL[0], footL[1] + B.footH, B.thigh, B.shin, true); a.thL = t / D(1); a.knL = k / D(1); a.anL = -(a.thL + a.knL) * 0.6; }
    if (footR) { const [t, k] = solve2(0, -0.02, footR[0], footR[1] + B.footH, B.thigh, B.shin, true); a.thR = t / D(1); a.knR = k / D(1); a.anR = -(a.thR + a.knR) * 0.6; }
    const lr = D(lean), sx = Math.sin(lr) * B.shY, sy = Math.cos(lr) * B.shY;   // shoulder in root space
    const arm = (h) => { // solve in root space, then express relative to the leaning torso
      const [u, e] = solve2(sx, sy, h[0], h[1], B.upper, B.fore + 0.03, false); return [(u + lr) / D(1), e / D(1)];
    };
    if (handL) [a.shL, a.elL] = arm(handL);
    if (handR) [a.shR, a.elR] = arm(handR);
    return this.fk({ lean, head, ...a, ...rest });
  }
  /** a walking / running cycle at phase ph (radians), amt 0..1 */
  walk(ph, amt = 1, lean = 4) {
    const s = Math.sin(ph), c = Math.cos(ph);
    return this.fk({ lean, head: -lean * 0.6, thL: 26 * s * amt, knL: -(10 + 40 * Math.max(0, -c)) * amt, thR: -26 * s * amt, knR: -(10 + 40 * Math.max(0, c)) * amt, shL: -22 * s * amt, elL: 25, shR: 22 * s * amt, elR: 25 });
  }
}
