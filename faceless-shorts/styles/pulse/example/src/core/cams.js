// Cameras that frame people for you: say WHAT shot you want of WHOM, and the camera finds a clear spot.
//   const CAM = makeCams(ST, sets);                      // after buildStage
//   in a shot's draw(lt, d, t, blit):
//     const f = CAM.frame(cam, 'office', { t, lt, d }, { kind: 'close', who: 'heroW' });   // poses the set for t, aims the camera
//     E.render(sets.office.scene, cam, { ...look, focus: f.dist }); blit();
// kinds:  face (eyes + mouth)  close (chest up)  medium (waist up)  full (head to toe)  wide (the place, person small)
//         profile (side on)  two (who + with, both faces)  ots (over with's shoulder onto who's face)  top (straight down)
// options: who, with (second person: two / ots), side: 'left' | 'right' | 'auto' (default: the clear side nearer the face),
//   az (degrees round the face, 0 = straight on; overrides the kind's), el (metres up/down), dist (× the kind's distance),
//   move: 'push' (default) | 'pull' | 'orbit' | 'rise' | 'drop' | 'still', amount (0.15), fov, aim: [dx, dy, dz] (shift the look point)
// time: { t, lt, d } from draw() (the move eases over the shot, planned once per shot), or just t (a 2.5 s move from t)
// The plan is made once per shot from where the person is in the middle of it (the same in a part render as in a full one):
//   the face direction comes from the head itself, so it works standing, sitting, lying in bed (camera above) or walking.
//   Walls, furniture and other people between the camera and the face push it round to the next clear angle, then closer.
// CAM.head(set, who, t) → where a head is at t (poses the set first: never read a.at(a.head) before ST.show of that frame).
import * as THREE from 'three';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0), D = Math.PI / 180;
const eio = (x) => (x < 0.5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2), clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
// per kind: distance from the face (m), azimuth (deg), camera height vs the eyes (m), look-point drop below the eyes (m), fov
const KINDS = {
  face: { dist: 0.7, az: 28, el: 0.02, drop: 0.02, fov: 30 },
  close: { dist: 1.05, az: 25, el: 0.03, drop: 0.12, fov: 32 },
  medium: { dist: 1.9, az: 22, el: 0.0, drop: 0.32, fov: 34 },
  full: { dist: 3.4, az: 18, el: -0.15, drop: 0.7, fov: 38 },
  wide: { dist: 6.0, az: 25, el: 0.6, drop: 0.6, fov: 42 },
  profile: { dist: 1.15, az: 90, el: 0.0, drop: 0.06, fov: 32 },
  two: { dist: 1.0, az: 0, el: 0.05, drop: 0.15, fov: 34 },
  ots: { dist: 0.7, az: 0, el: 0.06, drop: 0.04, fov: 34 },
  top: { dist: 2.4, az: 0, el: 0, drop: 0.3, fov: 40 },
};

export function makeCams(ST, sets) {
  const ray = new THREE.Raycaster(), plans = new Map();
  const actor = (who) => { const a = ST.cast[who]; if (!a) throw new Error(`cams: no cast member "${who}"`); return a; };
  const eyes = (a) => { const p = a.at(a.head); return p.add(V(0, 0.07, 0.04).applyQuaternion(a.head.getWorldQuaternion(new THREE.Quaternion()))); };
  const faceDir = (a) => V(0, 0, 1).applyQuaternion(a.head.getWorldQuaternion(new THREE.Quaternion())).normalize();
  const hipsOf = (a) => a.at(a.hips);
  function head(set, who, t) { ST.show(set, t); return eyes(actor(who)); }

  // everything in the set that can hide a face: visible, solid meshes that aren't people
  function blockers(set, skip) {
    const out = [], people = new Set(Object.values(ST.cast).map((a) => a.group));
    sets[set].scene.updateMatrixWorld(true);         // a set that hasn't been rendered yet still has every mesh at the origin
    sets[set].scene.traverse((o) => {
      if (!o.isMesh || o.isSkinnedMesh || o.userData.noOcclude) return;
      for (let p = o; p; p = p.parent) { if (!p.visible || people.has(p)) return; }
      const m = [].concat(o.material)[0]; if (m && ((m.transparent && m.opacity < 0.6) || m.depthWrite === false)) return;
      out.push(o);
    });
    // other people: a few spheres down their body
    const bodies = [];
    for (const [w, a] of Object.entries(ST.cast)) if (!skip.includes(w) && a.group.visible && a.group.parent === sets[set].scene) {
      const h = a.at(a.head), f = a.group.position; for (let k = 0; k <= 4; k++) bodies.push(V(f.x, 0, f.z).lerp(h, k / 4));
    }
    // the subject's own hands (and what they hold) in front of the face: a phone held up, a hand on the forehead
    const hands = []; for (const w of skip) { const a = ST.cast[w]; if (a?.hand) for (const k of ['L', 'R']) { const g = a.hand[k].grip || a.hand[k]; hands.push(g.getWorldPosition(V())); } }
    return { meshes: out, bodies, hands };
  }
  function clear(from, to, B, pad = 0.12) {
    const dir = to.clone().sub(from), L = dir.length(); dir.normalize();
    ray.set(from, dir); ray.far = L; ray.near = 0.08;
    const hit = ray.intersectObjects(B.meshes, false)[0]; if (hit && hit.distance < L - 0.02) return false;
    for (const c of B.bodies) { const s = c.clone().sub(from), u = clamp(s.dot(dir), 0, L); if (u > 0.15 && s.addScaledVector(dir, -u).length() < 0.26) return false; }
    for (const c of B.hands) { const s = c.clone().sub(from), u = clamp(s.dot(dir), 0, L); if (u > 0.05 && s.addScaledVector(dir, -u).length() < 0.11) return false; }
    return true;
  }

  function plan(set, t, o) {
    if (!KINDS[o.kind || 'close']) throw new Error(`cams: unknown kind "${o.kind}" (${Object.keys(KINDS).join(', ')})`);
    const K = { ...KINDS[o.kind || 'close'] };
    const who = o.who || Object.keys(ST.cast)[0], A = actor(who);
    ST.show(set, t);
    const e = eyes(A), f = faceDir(A), hips = hipsOf(A), lying = Math.abs(f.y) > 0.6;
    const B = blockers(set, [who, o.with].filter(Boolean));
    let target, base, axis, dist = K.dist * (o.dist || 1), fov = o.fov || K.fov;
    if (o.kind === 'two' || o.kind === 'ots') {
      if (!o.with) throw new Error(`cams: "${o.kind}" needs "with"`);
      const W = actor(o.with), e2 = eyes(W);
      if (o.kind === 'ots') {                        // from behind with's shoulder, onto who's face
        target = e.clone(); base = e2.clone().sub(e).setY(0).normalize(); axis = UP;
        const side = V().crossVectors(UP, base).multiplyScalar(o.side === 'left' ? -1 : 1);
        dist = e.distanceTo(e2) + K.dist * (o.dist || 1);
        base = e2.clone().addScaledVector(base, K.dist * (o.dist || 1)).addScaledVector(side, 0.32).sub(e).normalize();
      } else {                                       // both in frame, side on to the line between them, on the side they face
        target = e.clone().lerp(e2, 0.5); const line = e2.clone().sub(e).setY(0), sep = line.length(); line.normalize();
        base = V().crossVectors(UP, line); const look = f.clone().add(faceDir(W)).setY(0);
        if (base.dot(look) < 0) base.negate();
        axis = UP; dist = (sep * 0.75 + 0.5) / Math.tan((fov / 2) * D) * 0.9 * (o.dist || 1);
      }
    } else if (o.kind === 'top') {
      target = hips.clone().lerp(e, 0.4); base = V(0, 1, 0.02).normalize(); axis = UP;
    } else if (lying) {                             // in bed: the face looks up, swing round the body's long axis
      target = e.clone(); base = f.clone(); axis = e.clone().sub(hips).normalize();
    } else { target = e.clone(); base = f.clone().setY(0).normalize(); axis = UP; }
    target.y -= lying ? 0 : K.drop; if (o.aim) target.add(V(...o.aim));
    // try angles round the face: the asked one, then further round on the same side, then the other side; then closer
    const az0 = o.az ?? K.az, sign0 = o.side === 'left' ? -1 : o.side === 'right' ? 1 : (o.kind === 'profile' ? 1 : (az0 >= 0 ? 1 : -1));
    const tries = [];
    for (const k of [1, 0.8, 0.62]) for (const dz of [0, 15, -15, 30, -30, 50, -50, 75]) for (const s of o.side && o.side !== 'auto' ? [sign0] : [sign0, -sign0]) tries.push({ az: s * Math.abs(az0) + s * dz, k });
    const el = (o.el ?? K.el), at = (az, k) => target.clone().add(base.clone().applyAxisAngle(axis, az * D).multiplyScalar(dist * k)).add(V(0, el + (lying ? 0 : K.drop * 0.6), 0));
    let best = null; const faces = o.with && o.kind === 'two' ? [e, eyes(actor(o.with))] : [target];   // a two-shot needs both faces clear
    for (const c of tries) { const p = at(c.az, c.k); if (p.y < 0.15) continue; if (faces.every((fp) => clear(fp, p, B))) { best = { ...c, pos: p }; break; } }
    if (!best) { best = { az: az0, k: 0.5, pos: at(az0, 0.5) }; console.warn(`cams: no clear angle for ${who} (${o.kind}) in ${set} at ${t.toFixed(2)}`); }
    // lying: keep the head at the top of the frame (up = towards the head along the body), not rolled sideways
    const up = lying && o.kind !== 'two' && o.kind !== 'ots' ? axis.clone() : UP.clone();
    return { target, pos: best.pos, fov, root: A.group.position.clone(), who, set, axis, base, az: best.az, k: best.k, dist, el, lying, up };
  }

  return {
    KINDS, head,
    /** aim cam at a framing; returns { pos, target, dist } (dist: use it as the render's focus) */
    frame(cam, set, time, o = {}) {
      const t = typeof time === 'number' ? time : time.t, s0 = typeof time === 'number' ? t : t - time.lt, len = typeof time === 'number' ? 2.5 : time.d;
      const key = `${set}|${s0.toFixed(3)}|${JSON.stringify(o)}`;
      let P = plans.get(key); if (!P) { P = plan(set, s0 + len / 2, o); plans.set(key, P); }
      ST.show(set, t);
      const u = eio(clamp((t - s0) / len)), amt = o.amount ?? 0.15, mv = o.move || 'push';
      // follow the person if they walk (the plan is relative to where they stood mid-shot)
      const now = actor(P.who).group.position, shift = V(now.x - P.root.x, 0, now.z - P.root.z);
      const target = P.target.clone().add(shift), off = P.pos.clone().sub(P.target);
      if (mv === 'push' || mv === 'pull') off.multiplyScalar(1 + amt * (mv === 'push' ? 0.5 - u : u - 0.5) * 2);
      if (mv === 'orbit') off.applyAxisAngle(P.axis, (u - 0.5) * amt * 80 * D);
      if (mv === 'rise' || mv === 'drop') off.y += (mv === 'rise' ? u - 0.5 : 0.5 - u) * amt * 2.4;
      const pos = target.clone().add(off);
      cam.fov = P.fov; cam.position.copy(pos); cam.up.copy(P.up); cam.lookAt(target); cam.updateProjectionMatrix();
      return { pos, target, dist: pos.distanceTo(target), plan: P };
    },
  };
}
