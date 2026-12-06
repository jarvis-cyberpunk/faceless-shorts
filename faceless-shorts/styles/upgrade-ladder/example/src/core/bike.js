// The object that upgrades: one bicycle builder for every stage of the story. Faces +x, origin on the ground under the
// rear axle, wheel axles along z. Build a stage with makeBike(spec); move it with B.update({ dist, crank, steer }).
//   wheel: 'disc' (log slice + stick axle) · 'wood' (spoked wood, iron tyre) · 'penny' (wire spokes, thin rubber) · 'wire'
//   tyre (wire wheels): 'solid' · 'air'  (B.setInflate(0..1) pumps it)   frame: 'beam' · 'penny' · 'diamond'
//   steer: front wheel turns (else fixed straight) · drive: 'none' · 'front' (cranks on the front hub) · 'chain'
//   cassette: N rear cogs + derailleur (B.setGear(g), fractional = shifting) · freewheel: ratchet in the rear hub
//   motor: hub motor in the rear wheel (B.setPower(0..1) glows) · battery: pack on the down tube (B.setCharge(0..1))
// B.hip / B.bar = where the rider's hip joint and hands go (bike space). B.pedals() = [left, right] pedal points.
// B.ride(M, { lean }) poses a Mannequin on it (feet on pedals or on the ground, hands on the bars).
import * as THREE from 'three';
import { mat, metal, glow, PAL, ringsTex, barkTex } from './studio.js';

const V = (x, y, z = 0) => new THREE.Vector3(x, y, z);
export function tube(a, b, r, m, seg = 14) {
  const d = b.clone().sub(a), L = d.length(), t = new THREE.Mesh(new THREE.CylinderGeometry(r, r, L, seg, 1), m);
  t.position.copy(a).addScaledVector(d, 0.5); t.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); t.castShadow = true; return t;
}
const cast = (o) => (o.traverse((c) => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; } }), o);

// ---------- wheels ----------
export function wheel(kind, r, tyre) {
  const g = new THREE.Group(), spin = new THREE.Group(); g.add(spin); g.userData = { r, spin };
  if (kind === 'disc') {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.08, 48), [mat(PAL.bark, { map: barkTex(), roughness: 0.85 }), mat('#fff', { map: ringsTex(), roughness: 0.8 }), mat('#fff', { map: ringsTex(), roughness: 0.8 })]);
    m.rotation.x = Math.PI / 2; spin.add(m);
    const ax = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.34, 10), mat(PAL.woodDark, { roughness: 0.8 })); ax.rotation.x = Math.PI / 2; spin.add(ax);
  } else if (kind === 'wood') {
    const rim = new THREE.Mesh(new THREE.TorusGeometry(r - 0.03, 0.028, 10, 64), mat(PAL.wood, { roughness: 0.7 })); spin.add(rim);
    const iron = new THREE.Mesh(new THREE.TorusGeometry(r - 0.006, 0.012, 8, 72), metal(PAL.iron, 0.5)); spin.add(iron);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.14, 20), mat(PAL.woodDark)); hub.rotation.x = Math.PI / 2; spin.add(hub);
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; spin.add(tube(V(Math.cos(a) * 0.05, Math.sin(a) * 0.05), V(Math.cos(a) * (r - 0.04), Math.sin(a) * (r - 0.04)), 0.014, mat(PAL.wood))); }
  } else {
    const thin = kind === 'penny', tr = thin ? 0.014 : 0.022;
    const rim = new THREE.Mesh(new THREE.TorusGeometry(r - tr * 1.6, thin ? 0.012 : 0.013, 8, 72), metal(PAL.steel, 0.3)); spin.add(rim);
    const tm = new THREE.Mesh(new THREE.TorusGeometry(r - tr, tr, 14, 96), mat(PAL.rubber, { roughness: 0.75 })); spin.add(tm); g.userData.tyre = tm; g.userData.tr = tr;
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.11, 16), metal(PAL.chrome, 0.25)); hub.rotation.x = Math.PI / 2; spin.add(hub);
    const n = thin ? 40 : 32, sm = metal(PAL.chrome, 0.3);
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, z = (i % 2 ? 1 : -1) * 0.04, a2 = a + (i % 4 < 2 ? 0.2 : -0.2); spin.add(tube(V(Math.cos(a2) * 0.024, Math.sin(a2) * 0.024, z), V(Math.cos(a) * (r - tr * 2.2), Math.sin(a) * (r - tr * 2.2), 0), 0.0035, sm, 5)); }
    if (tyre === 'air') g.userData.air = true;
  }
  return cast(g);
}

// ---------- chain path (a belt around two sprockets) ----------
function beltPath(c1, r1, c2, r2) {
  // the chain loop = convex hull of the two sprocket circles, walked by arc length. Returns { len, at(s) }
  const pts = [];
  for (let i = 0; i < 90; i++) { const a = i / 90 * Math.PI * 2; pts.push([c1.x + Math.cos(a) * r1, c1.y + Math.sin(a) * r1], [c2.x + Math.cos(a) * r2, c2.y + Math.sin(a) * r2]); }
  pts.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), lo = [], hi = [];
  for (const p of pts) { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
  for (const p of pts.slice().reverse()) { while (hi.length > 1 && cr(hi[hi.length - 2], hi[hi.length - 1], p) <= 0) hi.pop(); hi.push(p); }
  const H = lo.slice(0, -1).concat(hi.slice(0, -1)); // counter-clockwise loop
  const acc = [0]; for (let i = 1; i <= H.length; i++) { const a = H[i - 1], b = H[i % H.length]; acc.push(acc[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1])); }
  const len = acc[H.length];
  return { len, at(s) {
    s = ((s % len) + len) % len; let i = 1; while (acc[i] < s) i++;
    const a = H[i - 1], b = H[i % H.length], k = (s - acc[i - 1]) / ((acc[i] - acc[i - 1]) || 1);
    return V(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k);
  } };
}
function sprocket(r, teeth, m) {
  const sh = new THREE.Shape(); for (let i = 0; i <= teeth * 2; i++) { const a = i / (teeth * 2) * Math.PI * 2, rr = i % 2 ? r + 0.008 : r - 0.004; i ? sh.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : sh.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); }
  const hole = new THREE.Path(); hole.absarc(0, 0, r * 0.55, 0, Math.PI * 2, true); if (r > 0.06) sh.holes.push(hole);
  const geo = new THREE.ExtrudeGeometry(sh, { depth: 0.005, bevelEnabled: false }); geo.translate(0, 0, -0.0025); return new THREE.Mesh(geo, m);
}

// ---------- the bike ----------
export const STAGES = {
  beam:    { wheel: 'disc', rF: 0.3, rR: 0.3, wb: 1.05, frame: 'beam', steer: false, drive: 'none' },
  drais:   { wheel: 'disc', rF: 0.3, rR: 0.3, wb: 1.05, frame: 'beam', steer: true, drive: 'none' },
  velo:    { wheel: 'wood', rF: 0.45, rR: 0.38, wb: 1.12, frame: 'beam', steer: true, drive: 'front' },
  penny:   { wheel: 'penny', rF: 0.75, rR: 0.22, wb: 1.0, frame: 'penny', steer: true, drive: 'front' },
  safety:  { wheel: 'wire', tyre: 'solid', rF: 0.34, rR: 0.34, wb: 1.05, frame: 'diamond', steer: true, drive: 'chain', paint: PAL.black },
  air:     { wheel: 'wire', tyre: 'air', rF: 0.34, rR: 0.34, wb: 1.05, frame: 'diamond', steer: true, drive: 'chain', paint: PAL.black },
  free:    { wheel: 'wire', tyre: 'air', rF: 0.34, rR: 0.34, wb: 1.05, frame: 'diamond', steer: true, drive: 'chain', freewheel: true, paint: PAL.paint },
  gears:   { wheel: 'wire', tyre: 'air', rF: 0.34, rR: 0.34, wb: 1.05, frame: 'diamond', steer: true, drive: 'chain', freewheel: true, cassette: 6, paint: PAL.paint },
  ebike:   { wheel: 'wire', tyre: 'air', rF: 0.34, rR: 0.34, wb: 1.08, frame: 'diamond', steer: true, drive: 'chain', freewheel: true, cassette: 6, motor: true, battery: true, paint: PAL.paintRed },
};

export function makeBike(spec) {
  if (typeof spec === 'string') spec = { name: spec, ...STAGES[spec] };
  const S = { tyre: 'solid', paint: PAL.paint, ...spec }, g = new THREE.Group(), B = { group: g, spec: S };
  const ZD = 0.075, { rF, rR, wb } = S, RA = V(0, rR), FA = V(wb, rF);
  const fm = S.frame === 'beam' ? mat(PAL.wood, { roughness: 0.75 }) : mat(S.paint, { roughness: 0.38, metalness: 0.25 });
  const steel = metal(PAL.chrome, 0.28), dark = mat(PAL.black, { roughness: 0.5 });
  B.rear = wheel(S.wheel, rR, S.tyre); B.rear.position.copy(RA); g.add(B.rear);
  B.steer = new THREE.Group(); g.add(B.steer);
  B.front = wheel(S.wheel, rF, S.tyre); B.steer.add(B.front);
  const D = S.drive === 'chain';
  // geometry of the rider's points
  let head, bb = null;
  if (S.frame === 'beam') {
    const hb = Math.max(rR, rF) + (S.drive === 'front' ? 0.42 : 0.3);
    head = V(wb - 0.02, hb + 0.02);
    B.hip = V(S.drive === 'front' ? wb - 0.56 : 0.36, hb + 0.13); B.bar = V(wb - 0.08, hb + 0.3);
    const beam = new THREE.Mesh(new THREE.BoxGeometry(wb + 0.1, 0.09, 0.09), fm); beam.position.set(wb / 2 - 0.05, hb, 0); g.add(beam);
    for (const z of [-0.065, 0.065]) { g.add(tube(V(-0.02, hb, z), V(0, rR, z), 0.022, fm)); }
    const sad = new THREE.Mesh(new THREE.SphereGeometry(0.13, 20, 12), mat(PAL.leather, { roughness: 0.6 })); sad.scale.set(1.3, 0.35, 0.75); sad.position.set(B.hip.x, hb + 0.06, 0); g.add(sad);
  } else if (S.frame === 'penny') {
    head = V(wb - 0.06, rF * 2 + 0.06);
    B.hip = V(wb - 0.26, rF + 0.63); B.bar = V(wb + 0.06, rF * 2 + 0.2);
    const pts = []; for (let i = 0; i <= 14; i++) { const a = THREE.MathUtils.degToRad(95 + i * 6.5); pts.push(V(wb + Math.cos(a) * (rF + 0.07), rF + Math.sin(a) * (rF + 0.07))); }
    pts.push(V(0.12, rR + 0.16), V(0, rR)); const curve = new THREE.CatmullRomCurve3(pts);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 80, 0.026, 12), fm));
    for (const z of [-0.05, 0.05]) g.add(tube(V(0.08, rR + 0.1, 0), V(0, rR, z), 0.012, fm));
    const sad = new THREE.Mesh(new THREE.SphereGeometry(0.12, 20, 12), mat(PAL.leather, { roughness: 0.6 })); sad.scale.set(1.3, 0.35, 0.7); sad.position.set(B.hip.x - 0.02, B.hip.y - 0.12, 0); g.add(sad);
  } else {
    bb = V(0.42, 0.29); head = V(wb - 0.17, 0.98); const headLo = V(wb - 0.12, 0.8), seatTop = V(0.3, 0.92);
    B.hip = V(0.24, 1.02); B.bar = V(wb - 0.15, 1.12);
    g.add(tube(bb, seatTop, 0.02, fm), tube(seatTop.clone().add(V(0.01, -0.02)), head.clone().add(V(0, -0.03)), 0.019, fm), tube(bb, headLo, 0.024, fm));
    for (const z of [-0.045, 0.045]) { g.add(tube(V(0, rR, z), V(bb.x, bb.y, z * 0.5), 0.011, fm), tube(V(0, rR, z), V(seatTop.x - 0.01, seatTop.y - 0.05, z * 0.4), 0.01, fm)); }
    g.add(tube(seatTop, V(seatTop.x - 0.03, 0.98), 0.013, steel));
    const sad = new THREE.Mesh(new THREE.SphereGeometry(0.11, 20, 12), mat(PAL.black, { roughness: 0.55 })); sad.scale.set(1.35, 0.32, 0.6); sad.position.set(0.25, 0.99, 0); g.add(sad);
    const bbs = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.08, 16), fm); bbs.rotation.x = Math.PI / 2; bbs.position.copy(bb); g.add(bbs);
  }
  // steering assembly: pivots about a vertical axis at the head
  B.steer.position.set(head.x, 0, 0);
  B.front.position.set(FA.x - head.x, FA.y, 0);
  for (const z of [-0.06, 0.06]) B.steer.add(tube(V(0, head.y, z * 0.4), V(FA.x - head.x, FA.y, z), S.frame === 'beam' ? 0.02 : 0.013, S.frame === 'beam' ? fm : fm));
  if (S.frame === 'diamond') B.steer.add(tube(V(0, head.y - 0.2), V(0, head.y + 0.04), 0.026, fm));
  if (S.steer) {
    const bx = B.bar.x - head.x; B.handleParts = [];
    const hp = (o) => (B.steer.add(o), B.handleParts.push(o));
    hp(tube(V(0, head.y), V(bx, B.bar.y), 0.014, steel));
    hp(tube(V(bx, B.bar.y, -0.27), V(bx, B.bar.y, 0.27), 0.013, S.frame === 'beam' ? mat(PAL.woodDark) : steel));
    for (const z of [-0.25, 0.25]) { const gr = new THREE.Mesh(new THREE.CylinderGeometry(0.019, 0.019, 0.09, 12), mat(S.frame === 'beam' ? PAL.woodDark : PAL.black, { roughness: 0.7 })); gr.rotation.x = Math.PI / 2; gr.position.set(bx, B.bar.y, z); hp(gr); }
  } else {
    B.bar = null;
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.035, 12, 8), mat(PAL.woodDark)); knob.position.set(0, head.y + 0.02, 0); B.steer.add(knob);
  }
  // cranks
  const crankLen = S.drive === 'chain' ? 0.17 : 0.13;
  if (S.drive !== 'none') {
    B.crank = new THREE.Group(); B.crankC = S.drive === 'chain' ? bb.clone() : FA.clone(); B.crankLen = crankLen;
    const pm = S.frame === 'diamond' ? steel : metal(PAL.iron, 0.45);
    B.pedalMeshes = [];
    for (const side of [1, -1]) {
      const z = side * 0.1, arm = tube(V(0, 0, z), V(0, -side * crankLen, z), 0.012, pm); B.crank.add(arm);
      const p = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.02, 0.08), dark); p.position.set(0, -side * crankLen, side * 0.15); B.crank.add(p); B.pedalMeshes.push(p);
    }
    if (S.drive === 'chain') { B.ring = sprocket(0.1, 44, steel); B.ring.position.z = ZD; B.crank.add(B.ring); B.crank.position.set(bb.x, bb.y, 0); g.add(B.crank); }
    else { B.crank.position.set(0, 0, 0); B.front.add(B.crank); }
  }
  // rear drive: cog(s), chain, derailleur, freewheel, motor
  if (D) {
    const cogs = S.cassette || 1; B.cogs = [];
    for (let i = 0; i < cogs; i++) { const r = cogs > 1 ? 0.085 - i * 0.009 : 0.036, c = sprocket(r, Math.round(r * 300), steel); c.position.z = ZD + (cogs > 1 ? (i - 2.5) * 0.01 : 0); B.rear.userData.spin.add(c); B.cogs.push({ r, z: c.position.z, mesh: c }); }
    // chain links (instanced)
    const N = 110, lg = new THREE.BoxGeometry(0.016, 0.008, 0.01); B.chain = new THREE.InstancedMesh(lg, metal('#3A3D42', 0.45), N); B.chain.castShadow = true; g.add(B.chain); B.chainN = N;
    if (cogs > 1) {
      B.der = new THREE.Group(); const dm = metal('#2B2E33', 0.4);
      B.der.add(tube(V(0, 0), V(0.02, -0.12), 0.008, dm)); for (const y of [0, -0.12]) { const j = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.012, 16), dm); j.rotation.x = Math.PI / 2; j.position.set(y ? 0.02 : 0, y, 0); B.der.add(j); }
      B.der.position.set(0.01, rR - 0.09, ZD); g.add(B.der);
    }
    B.gear = 0;
  }
  if (S.freewheel) {
    const fw = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.03, 20), metal('#5B6168', 0.35)); fw.rotation.x = Math.PI / 2; fw.position.z = ZD - 0.02; B.rear.userData.spin.add(fw); B.freewheel = fw;
  }
  if (S.motor) {
    const mm = new THREE.Group(), drum = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.05, 32), mat('#2A2D33', { roughness: 0.4, metalness: 0.5 }));
    drum.rotation.x = Math.PI / 2; mm.add(drum);
    B.coil = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.008, 8, 40), glow(PAL.glowOrange, 0)); B.coil.position.z = 0.027; mm.add(B.coil);
    B.rear.add(mm); B.motor = mm;
    // cable from the battery to the hub
    const cab = new THREE.CatmullRomCurve3([V(0.5, 0.42, 0.03), V(0.32, 0.3, 0.05), V(0.12, rR + 0.03, 0.05), V(0.02, rR, 0.04)]);
    B.cable = new THREE.Mesh(new THREE.TubeGeometry(cab, 30, 0.007, 8), glow(PAL.glowOrange, 0)); g.add(B.cable);
  }
  if (S.battery) {
    const bp = new THREE.Group(), shell = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.075, 0.075), mat('#2A2D33', { roughness: 0.45 }));
    bp.add(shell); B.cells = [];
    for (let i = 0; i < 6; i++) { const c = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.02, 0.08), glow(PAL.glowGreen, 0)); c.position.set(-0.15 + i * 0.06, 0.01, 0); bp.add(c); B.cells.push(c); }
    const a = V(0.42, 0.29), b = V(1.08 - 0.12, 0.8), d = b.clone().sub(a);
    bp.position.copy(a).addScaledVector(d, 0.45).add(V(0.03, 0.06)); bp.rotation.z = Math.atan2(d.y, d.x); g.add(bp); B.battery = bp;
    const sen = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.008, 8, 30), glow(PAL.glowBlue, 0)); sen.position.set(bb.x, bb.y, 0.045); g.add(sen); B.sensor = sen;
  }
  cast(g);

  // ---------- state ----------
  B.wheelAngle = 0; B.crankAngle = 0;
  B.pedals = () => {   // [left (+z), right (-z)] pedal axles in bike space
    if (!B.crank) return null; const c = B.crankC, a = B.crankAngle, L = B.crankLen;
    return [V(c.x - L * Math.sin(a), c.y - L * Math.cos(a)), V(c.x + L * Math.sin(a), c.y + L * Math.cos(a))];
  };
  B.setInflate = (k) => { const t = B.front.userData.tyre; if (!t) return; for (const w of [B.front, B.rear]) { const ty = w.userData.tyre, r = w.userData.r, tr = w.userData.tr * (0.45 + 0.55 * k); ty.geometry.dispose(); ty.geometry = new THREE.TorusGeometry(r - tr, tr, 14, 96); } };
  if (S.tyre === 'air') { B.setInflate(1); }
  B.setGear = (gf) => { if (!B.cogs || B.cogs.length < 2) return; B.gear = gf; };
  B.setPower = (k) => { if (B.coil) { B.coil.material.emissiveIntensity = 2.5 * k; B.cable.material.emissiveIntensity = 2 * k; } };
  B.setCharge = (k, on = 1) => { if (B.cells) B.cells.forEach((c, i) => (c.material = glow(i < Math.ceil(k * 6) ? PAL.glowGreen : '#3A3F46', i < Math.ceil(k * 6) ? 1.6 * on : 0))); };
  B.setSensor = (k) => { if (B.sensor) B.sensor.material.emissiveIntensity = 2.5 * k; };
  const tmp = new THREE.Object3D();
  B.ratio = () => { if (!D) return 1; const gi = B.cogs.length > 1 ? B.cogs[Math.round(B.gear)] : B.cogs[0]; return 0.1 / gi.r; };
  /** dist = metres rolled (wheels follow), crank = pedal angle (rad; default: follows the wheels), steer = degrees */
  B.update = ({ dist = 0, crank = null, steer = 0 } = {}) => {
    B.rear.userData.spin.rotation.z = -dist / rR; B.front.userData.spin.rotation.z = -dist / rF;
    B.steer.rotation.y = THREE.MathUtils.degToRad(steer);
    if (B.crank) {
      B.crankAngle = crank ?? (S.drive === 'front' ? dist / rF : dist / rR / B.ratio());
      B.crank.rotation.z = -B.crankAngle;
      B.pedalMeshes.forEach((p) => (p.rotation.z = B.crankAngle));   // pedals stay level
    }
    if (B.chain) {
      const gf = B.gear, i0 = Math.floor(gf), i1 = Math.min(B.cogs.length - 1, i0 + 1), k = gf - i0;
      const r2 = B.cogs[i0].r * (1 - k) + B.cogs[i1].r * k, z2 = B.cogs[i0].z * (1 - k) + B.cogs[i1].z * k;
      const P = beltPath(B.crankC, 0.1, RA, r2), s0 = -B.crankAngle * 0.1;   // the loop runs counter-clockwise; pedalling moves it clockwise
      for (let i = 0; i < B.chainN; i++) {
        const sp = s0 + i / B.chainN * P.len, p = P.at(sp), q = P.at(sp + 0.01), zz = z2 + (ZD - z2) * THREE.MathUtils.clamp(p.x / B.crankC.x, 0, 1);
        tmp.position.set(p.x, p.y, zz); tmp.rotation.set(0, 0, Math.atan2(q.y - p.y, q.x - p.x)); tmp.updateMatrix(); B.chain.setMatrixAt(i, tmp.matrix);
      }
      B.chain.instanceMatrix.needsUpdate = true;
      if (B.der) { B.der.position.z = z2; B.der.position.y = rR - r2 - 0.01; }
    }
  };
  /** pose a Mannequin on the bike: feet on the pedals (or `feet: 'ground'` / [[x,y],[x,y]] in bike space), hands on the bars */
  B.ride = (M, { lean = S.frame === 'diamond' ? 30 : S.frame === 'penny' ? 6 : 12, head = -8, feet = null, hands = null } = {}) => {
    M.group.position.copy(B.hip);
    const rel = (p) => [p.x - B.hip.x, p.y - B.hip.y];
    let fl, fr;
    if (Array.isArray(feet)) { fl = [feet[0][0] - B.hip.x, feet[0][1] - B.hip.y]; fr = [feet[1][0] - B.hip.x, feet[1][1] - B.hip.y]; }
    else if (B.crank && feet !== 'ground') { const [a, b] = B.pedals(); fl = rel(a); fr = rel(b); }
    else { fl = [0.12, -B.hip.y]; fr = [0.02, -B.hip.y]; }
    const h = hands || (B.bar ? rel(B.bar) : [0.34, 0.12]);
    M.ik({ lean, head, footL: fl, footR: fr, handL: h, handR: h, armOut: B.bar ? 14 : 18 });
  };
  B.update({});
  return B;
}

/** build-in effect: every part except the wheels drops into place from above, one after another. k 0..1 (1 = built).
 *  keep = extra objects that stay put. Also used for any new part: give it as `only` to animate just that part. */
export function assemble(B, k, { keep = [], only = null, h = 0.9 } = {}) {
  const ok = (c) => !keep.includes(c) && !c.userData.rider;
  const parts = only || [...B.group.children.filter((c) => c !== B.rear && c !== B.steer && ok(c)), ...B.steer.children.filter((c) => c !== B.front && ok(c))];
  parts.forEach((p, i) => {
    p.userData.home ||= p.position.clone();
    const u = Math.min(1, Math.max(0, (k - i / parts.length * 0.5) / 0.5)), e = 1 - Math.pow(1 - u, 3);
    p.position.copy(p.userData.home); p.position.y += h * (1 - e); p.visible = u > 0;
  });
}
