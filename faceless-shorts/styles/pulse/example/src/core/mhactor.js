// MHActor: a realistic MakeHuman person (assets/people/<name>.glb, built by tools/mh_build.py) with the SAME API as Actor,
// so Director and every action in actions.js drive it unchanged:
//   const a = await MHActor.load('assets/people/hero.glb', spec); scene.add(a.group); a.pose(P); a.hold('R', obj); a.at(a.head)
// How it works: an invisible "driver rig" (the same joint hierarchy and angle conventions as Actor: arms hang straight down
// at 0, x = forward, z = out) is posed with the Actor pose rules, then every MakeHuman bone gets the driver joint's world
// rotation, corrected for MakeHuman's A-pose rest (arms 45° out) so 0 means the same thing on both.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { FACES, FACE_KEYS, HANDS } from './actor.js';

const D = THREE.MathUtils.degToRad, V = () => new THREE.Vector3(), Q = () => new THREE.Quaternion();
const loader = new GLTFLoader();

// MakeHuman "default" rig bones driven by each driver joint (share = fraction of that joint's local rotation)
const SPINE = ['spine04', 'spine03', 'spine02', 'spine01'], NECK = ['neck01', 'neck02', 'neck03'];
const FINGERS = { 2: 'index', 3: 'rest', 4: 'rest', 5: 'rest' };

export class MHActor {
  static async load(url, spec = {}) { const g = await loader.loadAsync(url); return new MHActor(g, spec); }
  /** load a whole cast built by tools/mh_cast.mjs: { role: MHActor } */
  static async loadCast(dir = 'assets/people') {
    const info = await (await fetch(`${dir}/cast.json`)).json(), out = {};
    const got = await Promise.all(Object.entries(info).map(([role, rt]) => MHActor.load(`${dir}/${role}.glb`, rt)));
    Object.keys(info).forEach((role, i) => { out[role] = got[i]; });   // cast.json order, not load order
    return out;
  }

  constructor(gltf, spec = {}) {
    this.spec = { age: 'adult', ...spec };
    this.group = new THREE.Group(); this.group.rotation.order = 'YXZ';
    this.model = gltf.scene; this.group.add(this.model);
    this.model.traverse((o) => {
      if (o.isMesh) {
        o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false;
        const m = o.material;
        if (/teeth|tongue/i.test(m.name)) { m.transparent = false; m.alphaTest = 0; m.opacity = 1; }
        else if (m.transparent || m.alphaTest > 0 || /hair|eyebrow|eyelash|eyes/i.test(m.name)) { m.transparent = false; m.alphaTest = /eyes/i.test(m.name) ? 0.05 : 0.45; m.alphaToCoverage = true; m.depthWrite = true; m.side = THREE.DoubleSide; }
        if (/skin/i.test(m.name)) { m.roughness = 0.52; }
        for (const [asset, hex] of Object.entries(spec.tint || {})) if (m.name.includes(asset)) m.color.set(hex);
        if (spec.hairTint && /_Hair$|_Eyebrows$/.test(m.name)) {
          const t = new THREE.Color(spec.hairTint), v = `vec3(${t.r.toFixed(3)}, ${t.g.toFixed(3)}, ${t.b.toFixed(3)})`;
          m.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
 diffuseColor.rgb = vec3(0.42 + 1.1 * dot(diffuseColor.rgb, vec3(0.299, 0.587, 0.114))) * ${v};`); };
          m.customProgramCacheKey = () => 'hair' + spec.hairTint;
        }
        // the top (first clothes item) sits a few mm out so a waistband or pocket underneath never pokes through it
        if (spec.clothes?.[0] && m.name.includes(spec.clothes[0])) {
          m.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n transformed += normalize(objectNormal) * 0.007;'); };
          m.customProgramCacheKey = () => 'topOut';
        }
      }
    });
    this.morphMeshes = []; this.model.traverse((o) => { if (o.isMesh && o.morphTargetDictionary && Object.keys(o.morphTargetDictionary).length) this.morphMeshes.push(o); });
    this.group.updateMatrixWorld(true);
    // bones + rest data (rest = as loaded, character at the origin facing +z)
    this.B = {}; this.bones = [];
    this.model.traverse((o) => { if (o.isBone) { this.B[o.name] = o; this.bones.push(o); } });
    for (const b of this.bones) { b.userData.restQ = b.quaternion.clone(); b.userData.restP = b.position.clone(); b.userData.restWQ = b.getWorldQuaternion(Q()); b.userData.restW = b.getWorldPosition(V()); }
    const P = (n) => this.B[n].userData.restW.clone();
    // ── driver rig (same layout and conventions as Actor) ──
    const G = (parent, pos) => { const g = new THREE.Group(); g.position.copy(pos); parent.add(g); return g; };
    this.root = G(this.group, V());
    const hipP = P('root'); this.hipsY = hipP.y; this.hipScale = hipP.y / 0.93;
    this.hips = G(this.root, hipP);
    this.spine = G(this.hips, P('spine04').sub(hipP));
    const neckP = P('neck01'), spineP = P('spine04');
    this.neck = G(this.spine, neckP.clone().sub(spineP));
    this.head = G(this.neck, P('head').sub(neckP));
    this.arm = {}; this.hand = {}; this.leg = {}; this.corr = {};
    const down = new THREE.Vector3(0, -1, 0), dirOf = (a, b) => P(b).sub(P(a)).normalize();
    for (const [k, sx] of [['L', -1], ['R', 1]]) {
      // NB: MakeHuman "L" is the character's left = +x when facing +z; Actor's 'L' is sx = -1 (also its left side). Map by side:
      const mk = sx < 0 ? 'R' : 'L';   // Actor L (sx -1, at -x) ↔ MH bones on -x = "…R"
      const shP = P('upperarm01' + mk), elP = P('lowerarm01' + mk), wrP = P('wrist' + mk);
      const sh = G(this.spine, shP.clone().sub(spineP));
      const el = G(sh, new THREE.Vector3(0, -shP.distanceTo(elP), 0));
      const wr = G(el, new THREE.Vector3(0, -elP.distanceTo(wrP), 0));
      const grip = G(wr, new THREE.Vector3(-sx * 0.03, -0.075, 0.01));
      this.arm[k] = { sh, el, wr }; this.hand[k] = { grip, sx, mk };
      // A-pose → hang-down corrections (minimal rotation of each rest bone direction onto straight down)
      this.corr['upperarm01' + mk] = Q().setFromUnitVectors(dirOf('upperarm01' + mk, 'lowerarm01' + mk), down);
      this.corr['lowerarm01' + mk] = Q().setFromUnitVectors(dirOf('lowerarm01' + mk, 'wrist' + mk), down);
      this.corr['wrist' + mk] = Q().setFromUnitVectors(dirOf('wrist' + mk, 'finger3-1' + mk), down);
      const hpP = P('upperleg01' + mk), knP = P('lowerleg01' + mk), anP = P('foot' + mk);
      const hip = G(this.hips, hpP.clone().sub(hipP));
      const kn = G(hip, new THREE.Vector3(0, -hpP.distanceTo(knP), 0));
      const an = G(kn, new THREE.Vector3(0, -knP.distanceTo(anP), 0));
      this.leg[k] = { hip, kn, an };
      this.corr['upperleg01' + mk] = Q().setFromUnitVectors(dirOf('upperleg01' + mk, 'lowerleg01' + mk), down);
      this.corr['lowerleg01' + mk] = Q().setFromUnitVectors(dirOf('lowerleg01' + mk, 'foot' + mk), down);
      // finger curl axis: across the knuckles (index → pinky), so curling folds fingers toward the palm
      const across = P('finger5-1' + mk).sub(P('finger2-1' + mk)).normalize();
      this.hand[k].axis = across;
      this.hand[k].thumbAxis = dirOf('finger2-1' + mk, 'finger1-1' + mk).cross(down).normalize();
      // cup socket: where a held glass/bottle/phone sits, measured from THIS hand's bones (in the driver wrist's frame,
      // which is the rest hand turned by the wrist correction). Origin = the object's base, +y = its top (thumb side),
      // set into the palm so the curled fingers wrap round it.
      const cw = this.corr['wrist' + mk], wr0 = P('wrist' + mk), knk = P('finger2-1' + mk).add(P('finger5-1' + mk)).multiplyScalar(0.5);
      const fdir = knk.clone().sub(wr0).normalize();
      const tip0 = P('finger3-3' + mk).sub(P('finger3-1' + mk)), curl = Q().setFromAxisAngle(across, 1.25 * (sx < 0 ? 1 : -1));
      const palmN = tip0.clone().applyQuaternion(curl).sub(tip0); palmN.addScaledVector(fdir, -palmN.dot(fdir)).normalize().negate();   // (the curl moves tips toward the palm in the opposite sense to this axis' sign)
      const up = across.clone().negate(); up.addScaledVector(fdir, -up.dot(fdir)); up.addScaledVector(palmN, -up.dot(palmN)).normalize();   // square to the hand
      const palm = wr0.clone().lerp(knk, 0.82).addScaledVector(palmN, 0.052);       // palm centre + glass radius + flesh
      const cup = new THREE.Group(), xA = V().crossVectors(up, palmN).normalize();
      cup.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(xA, up, palmN)).premultiply(cw);
      cup.position.copy(palm.sub(wr0).addScaledVector(up, -0.055).applyQuaternion(cw));   // base 5.5 cm below the grip line
      wr.add(cup); this.hand[k].cup = cup; this.hand[k].cupQ0 = cup.quaternion.clone();
    }
    // which driver joint drives which bone
    this.drive = {};
    SPINE.forEach((n) => (this.drive[n] = { j: 'spine', share: 1 / SPINE.length }));
    NECK.forEach((n) => (this.drive[n] = { j: 'neck', share: 1 / NECK.length }));
    this.drive.head = { j: 'head' };
    for (const k of ['L', 'R']) {
      const mk = this.hand[k].mk;
      this.drive['upperarm01' + mk] = { g: this.arm[k].sh }; this.drive['lowerarm01' + mk] = { g: this.arm[k].el }; this.drive['wrist' + mk] = { g: this.arm[k].wr };
      this.drive['upperleg01' + mk] = { g: this.leg[k].hip }; this.drive['lowerleg01' + mk] = { g: this.leg[k].kn }; this.drive['foot' + mk] = { g: this.leg[k].an };
    }
    // mouth point in the driver head's frame (for hand-to-mouth reaching)
    const mouthRest = P('oris01').add(P('oris05')).multiplyScalar(0.5); mouthRest.z += 0.012;
    this.mouthLocal = mouthRest.sub(P('head'));
    this.face = { lid: 0, look: [0, 0], open: 0, smile: 0, brow: 0 };
    this.pose({});
  }

  /** same pose format as Actor.pose (see actor.js) */
  pose(q = {}) {
    const r3 = (g, a = [0, 0, 0], base = [0, 0, 0]) => g.rotation.set(D(a[0] + base[0]), D(a[1] + base[1]), D(a[2] + base[2]));
    const elder = this.spec.age === 'elder';
    const ro = q.root || {}; this.group.position.set(ro.x || 0, ro.y || 0, ro.z || 0); this.group.rotation.set(D(ro.rx || 0), D(ro.ry || 0), D(ro.rz || 0));
    this.hips.position.y = this.hipsY + (q.hipsY || 0) * this.hipScale;
    r3(this.spine, q.spine, elder ? [7, 0, 0] : [0, 0, 0]);
    const hd = q.head || [0, 0, 0]; r3(this.neck, [hd[0] * 0.4, hd[1] * 0.4, hd[2] * 0.4], elder ? [-4, 0, 0] : [0, 0, 0]); r3(this.head, [hd[0] * 0.6, hd[1] * 0.6, hd[2] * 0.6]);
    this.curl = {};
    for (const [k, s] of [['L', -1], ['R', 1]]) {
      const sh = q['sh' + k] || [0, 0, 6], A = this.arm[k];
      A.sh.rotation.set(-D(sh[0]), D(sh[1] || 0) * s, D(sh[2] ?? 6) * s);
      A.el.rotation.set(-D(q['el' + k] ?? 10), 0, 0);
      const wr = q['wr' + k] || [0, 0, 0]; A.wr.rotation.set(-D(wr[0]), D(wr[1]) * s, D(wr[2]) * s);
      const h = q['hand' + k] ?? 'relax'; let c = typeof h === 'number' ? h : HANDS[h] ?? 0.3;
      if (this.hand[k].cup.children.length && h === 'grip') c = 0.8;          // wrap round a held glass
      this.curl[k] = { c, idx: q['idx' + k] ?? (h === 'point' ? 0 : c) };
      const hp = q['hip' + k] || [0, 0, 2], Lg = this.leg[k];
      Lg.hip.rotation.set(-D(hp[0]), D(hp[1] || 0) * s, D(hp[2] ?? 2) * s);
      Lg.kn.rotation.set(D(q['kn' + k] ?? 2), 0, 0);
      Lg.an.rotation.set(D(q['ank' + k] ?? 0), 0, 0);
    }
    const F = { ...FACES[q.face || 'neutral'] }; for (const key of FACE_KEYS) if (q[key] != null) F[key] = q[key];
    this.face = { ...F, look: q.look || [0, 0] };
    this.group.updateMatrixWorld(true);
    for (const k of ['L', 'R']) this.hand[k].cup.quaternion.copy(this.hand[k].cupQ0);
    if (q.reachR > 0.001) this._reach('R', Math.min(1, q.reachR));
    // a held glass stays upright (people keep it level by feel), except while it's being drunk from
    for (const k of ['L', 'R']) { const c = this.hand[k].cup; if (c.children.length) this._level(c, k === 'R' ? 1 - Math.min(1, (q.reachR || 0) * 2) : 1); }
    this._retarget();
    this._morphs();
  }

  /** face → ARKit face-unit morph weights (blink, smile, frown, brows, jaw…) on the body and everything fitted to it */
  _morphs() {
    if (!this.morphMeshes.length) return;
    const F = this.face, c = (v) => Math.max(0, Math.min(1, v));
    const lid = F.lid ?? 0, sm = F.smile ?? 0, br = F.brow ?? 0, tl = F.tilt ?? 0, op = F.open ?? 0;
    const both = (o, name, v) => { o[name + 'Left'] = v; o[name + 'Right'] = v; };
    const W = { jawOpen: c(op * 0.5), mouthFunnel: c((op - 0.6) * 0.7), browInnerUp: c(br * 0.6 + c(-tl) * 0.85) };
    both(W, 'eyeBlink', c(lid) * 0.98); both(W, 'eyeWide', c(-lid * 2.2));
    both(W, 'mouthLowerDown', c(op * 0.45)); both(W, 'mouthUpperUp', c(op * 0.15));
    both(W, 'mouthSmile', c(sm * 0.8)); both(W, 'cheekSquint', c(sm * 0.5)); both(W, 'eyeSquint', c(sm * 0.3));
    both(W, 'mouthFrown', c(-sm * 0.85)); both(W, 'mouthStretch', c(-sm * 0.3));
    both(W, 'browOuterUp', c(br * 0.8)); both(W, 'browDown', c(-br * 0.8 + c(tl) * 0.9)); both(W, 'noseSneer', c(tl * 0.35));
    // the extra channels: sneer, cheek puff, pucker, squint, lip press, one-sided smirk (+ left / - right, that brow goes up)
    const sn = F.sneer || 0, pf = F.puff || 0, pk = F.pucker || 0, sq = F.squint || 0, sk = F.smirk || 0, pr = F.press || 0, add = (k, v) => { W[k] = c((W[k] || 0) + v); };
    for (const s of ['Left', 'Right']) { add('noseSneer' + s, sn * 0.9); add('mouthUpperUp' + s, sn * 0.35); add('eyeSquint' + s, sq * 0.8); add('cheekSquint' + s, sq * 0.45); add('mouthPress' + s, pr * 0.8); }
    W.cheekPuff = c(pf); W.mouthPucker = c(pk); if (pk > 0.01) W.mouthFunnel = c(W.mouthFunnel + pk * 0.4); if (pf > 0.01) W.mouthClose = c(pf * 0.3);
    if (pf > 0.01 || pk > 0.01) { W.jawOpen = c(W.jawOpen * (1 - Math.max(pf, pk))); for (const s of ['Left', 'Right']) W['mouthSmile' + s] *= 1 - pk; }
    add('mouthSmileLeft', c(sk) * 0.85); add('mouthSmileRight', c(-sk) * 0.85); add('browOuterUpLeft', c(sk) * 0.45); add('browOuterUpRight', c(-sk) * 0.45);
    add('mouthPressRight', c(sk) * 0.4); add('mouthPressLeft', c(-sk) * 0.4);
    for (const m of this.morphMeshes) { const d = m.morphTargetDictionary; for (const k in W) if (d[k] !== undefined) m.morphTargetInfluences[d[k]] = W[k]; }
  }

  _retarget() {
    const gq = this.group.getWorldQuaternion(Q()), tmp = Q(), W = Q(), Pw = Q();
    const jointLocal = { spine: this.spine.quaternion, neck: this.neck.quaternion, head: this.head.quaternion };
    const ident = Q();
    // world rotation of each driver joint relative to the character (without the character's own placement)
    const rel = (g) => gq.clone().invert().multiply(g.getWorldQuaternion(Q()));
    const worldQ = new Map();
    const curlQ = (k, j, isThumb) => {
      const H = this.hand[k], c = this.curl[k]; const amt = isThumb ? c.c * 0.6 : (j.idx ? c.idx : c.c);
      return Q().setFromAxisAngle(isThumb ? H.thumbAxis : H.axis, (isThumb ? 0.5 : 1.25) * amt * (H.sx < 0 ? 1 : -1) * (j.n));
    };
    const visit = (b) => {
      const par = b.parent, ud = b.userData;
      Pw.copy(par.isBone ? worldQ.get(par) : par.getWorldQuaternion(Q()));
      const dr = this.drive[b.name];
      let delta = null;
      if (b.name === 'root') delta = rel(this.hips);
      else if (dr && dr.g) delta = rel(dr.g).multiply(this.corr[b.name] || ident);
      else if (dr && dr.j) {
        // partial share of a joint's local rotation, applied in the parent bone's current frame
        const loc = dr.share ? ident.clone().slerp(jointLocal[dr.j], dr.share) : jointLocal[dr.j].clone();
        const parentDelta = gq.clone().invert().multiply(Pw).multiply(par.isBone ? par.userData.restWQ.clone().invert() : ident);
        delta = parentDelta.multiply(loc);
      } else {
        const m = /^(finger([1-5])-([1-3]))(L|R)$/.exec(b.name);
        if (m) {
          const k = m[4] === 'R' ? 'L' : 'R', wrd = rel(this.arm[k].wr).multiply(this.corr['wrist' + m[4]]);
          const n = +m[3], thumb = m[2] === '1';
          delta = wrd.multiply(curlQ(k, { idx: m[2] === '2', n }, thumb));
        }
      }
      if (delta) { W.copy(gq).multiply(delta).multiply(ud.restWQ); b.quaternion.copy(Pw.clone().invert().multiply(W)); }
      else b.quaternion.copy(ud.restQ);
      this._face(b);
      worldQ.set(b, Pw.clone().multiply(b.quaternion));
      if (b.name === 'root') {
        // hips position follows the driver (sit / crouch / lie)
        const wp = this.hips.getWorldPosition(V()); b.position.copy(b.parent.worldToLocal(wp));
      }
      for (const c of b.children) if (c.isBone) visit(c);
    };
    const top = this.bones.filter((b) => !b.parent.isBone);
    for (const b of top) { b.updateMatrixWorld(true); visit(b); }
    this.model.updateMatrixWorld(true);
  }

  _face(b) {
    const F = this.face, n = b.name;
    const rotX = (deg) => { b.quaternion.multiply(this._localAxisRot(b, new THREE.Vector3(1, 0, 0), D(deg))); };
    if (/^eye[LR]$/.test(n)) { b.quaternion.multiply(this._localAxisRot(b, new THREE.Vector3(0, 1, 0), D(F.look[0]))); b.quaternion.multiply(this._localAxisRot(b, new THREE.Vector3(1, 0, 0), D(-F.look[1]))); }
    if (n === 'jaw' && !this.morphMeshes.length) rotX(F.open * 16);   // fallback for builds without face units
  }
  /** rotation about a character-space axis, expressed in bone-local space (uses rest orientation) */
  _localAxisRot(b, axis, ang) { const a = axis.clone().applyQuaternion(b.userData.restWQ.clone().invert()); return Q().setFromAxisAngle(a.normalize(), ang); }

  /** hand-to-mouth: CCD on the driver elbow + shoulder so the held cup's rim (or the empty hand) lands on the lips; w blends it in.
   *  Holding a cup, the wrist is turned first so the cup tips the right way (rim to the lips, bottom up and forward, glass on the
   *  midline side of the palm), then the arm brings the rim to the mouth. */
  _reach(k, w, at = null) {
    const A = this.arm[k], H = this.hand[k], grip = H.grip, cup = H.cup, inCup = cup.children.length > 0, holding = inCup || grip.children.length > 0;
    const eff = new THREE.Object3D(), host = inCup ? cup : grip;
    if (inCup) eff.position.set(0, 0.128, 0); else eff.position.set(0, holding ? 0 : 0.02, holding ? 0.05 : 0.03); host.add(eff);
    const target = at ? at.clone() : this.head.localToWorld(this.mouthLocal.clone().add(new THREE.Vector3(0, -0.006, inCup ? 0.03 : 0.006)));
    let wantWQ = null;
    if (inCup && !at) {
      const up = new THREE.Vector3(-0.3 * H.sx, -0.2, -1).normalize(), z = new THREE.Vector3(-H.sx, 0, 0.1);   // in the head's frame
      z.addScaledVector(up, -z.dot(up)).normalize(); const x = V().crossVectors(up, z).normalize();
      const cupW = Q().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, up, z)).premultiply(this.head.getWorldQuaternion(Q()));
      wantWQ = cupW.multiply(cup.quaternion.clone().invert());            // wrist world = cup world × (cup in wrist)⁻¹
    }
    const setWorld = (j, wq) => { const qp = j.parent.getWorldQuaternion(Q()); j.quaternion.copy(qp.invert().multiply(wq)); j.updateMatrixWorld(true); };
    const joints = [A.wr, A.el, A.sh], orig = joints.map((j) => j.quaternion.clone());
    const jw = V(), e = V(), qj = Q(), qp = Q();
    for (let it = 0; it < 16; it++) {
      for (const j of [A.el, A.sh]) {
        if (wantWQ) setWorld(A.wr, wantWQ);
        j.updateMatrixWorld(true); j.getWorldPosition(jw); eff.getWorldPosition(e);
        const v1 = e.sub(jw).normalize(), v2 = target.clone().sub(jw).normalize();
        const rot = Q().setFromUnitVectors(v1, v2);
        j.getWorldQuaternion(qj); j.parent.getWorldQuaternion(qp);
        j.quaternion.copy(qp.invert().multiply(rot.multiply(qj)));
        j.updateMatrixWorld(true);
      }
      if (wantWQ) setWorld(A.wr, wantWQ);
      eff.getWorldPosition(e); if (e.distanceTo(target) < 0.004) break;
    }
    joints.forEach((j, i) => j.quaternion.copy(orig[i].clone().slerp(j.quaternion, w)));
    host.remove(eff); this.group.updateMatrixWorld(true);
  }

  /** after pose(): bring hands to world points (two-person contact). list: [{ k: 'L' | 'R', p: Vector3, w: 0..1 }] */
  reachTo(list) {
    let any = false; for (const r of list) if (r.w > 0.001) { this._reach(r.k, Math.min(1, r.w), r.p); any = true; }
    if (any) this._retarget();
  }

  _level(c, w) {
    if (w <= 0.001) return; c.updateMatrixWorld(true);
    const Wc = c.getWorldQuaternion(Q()), y = new THREE.Vector3(0, 1, 0).applyQuaternion(Wc), fix = Q().setFromUnitVectors(y, new THREE.Vector3(0, 1, 0));
    const want = Q().slerp(fix, w).multiply(Wc), qp = c.parent.getWorldQuaternion(Q());
    c.quaternion.copy(qp.invert().multiply(want)); c.updateMatrixWorld(true);
  }

  setHand() {}
  /** put obj in hand k. A glass/cup/bottle (default) goes in the palm socket upright (its origin = its base); at: 'grip' keeps the old
   *  free attachment point (then you place obj yourself) */
  hold(k, obj, at = 'cup') { if (at === 'cup') { obj.position.set(0, 0, 0); obj.rotation.set(0, 0, 0); this.hand[k].cup.add(obj); } else this.hand[k].grip.add(obj); return obj; }
  at(g) { return g.getWorldPosition(V()); }
}
