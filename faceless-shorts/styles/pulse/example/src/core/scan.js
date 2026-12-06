// Pulse scan: the style's signature. A ScanPerson is a real person and an amber hologram of the same person, posed
// together. A glowing scan bar sits at world height `cut`: below it you see the hologram (with solid glowing organs
// inside), above it the real person. Sweep the bar up the body to "scan" into it.
//   const P = new ScanPerson(look); scene.add(P.group); P.pose({...}); P.setCut(1.5);   (-1 = real only, 2.3 = hologram only)
//   realistic cast: new ScanPerson(null, { real: await MHActor.load(url, spec), holo: await MHActor.load(url, spec) })
//     (two fresh loads of the hero's GLB, not the cast's own copy: the scan changes their materials)
//   P.O = every organ (anatomy.js) · P.show('classic' | 'all' | ['lungs', 'digestive', ...]) · P.glow(organ or system group, colour, k)
//   dropletStream(n) (water drops flowing to a target)
// Needs E.renderer.localClippingEnabled = true (sets.js turns it on).
import * as THREE from 'three';
import { Human } from './human.js';
import { buildOrgans, buildLimbs, resolveShow, ORGANS, SYSTEMS } from './anatomy.js';
export { ORGANS, SYSTEMS };

export const PAL = { teal: '#0E1C22', amber: '#FFB547', coral: '#FF5A4E', water: '#6CC7F0', bone: '#FFE3B8', white: '#FFFFFF', slate: '#9FB7BC' };
// themes: 'amber' (default: warm hologram in a dark teal bay) or 'clinic' (blue-cyan hologram in a navy bay, for doctor /
// medical topics). setTheme() before anything is built (main.js does it from script.json "theme"); PAL.amber is "the accent".
export const THEMES = {
  amber: { teal: '#0E1C22', amber: '#FFB547', coral: '#FF5A4E', water: '#6CC7F0', bone: '#FFE3B8', slate: '#9FB7BC', bay: ['#163038', '#0B181D', '#05090B'], floor: '#0C171B', dust: '#FFD08A', hemi: '#7FB9C4', glowBone: '#E89A3C' },
  clinic: { teal: '#0A1A2E', amber: '#5CC8FF', coral: '#FF5A6E', water: '#9FE8FF', bone: '#E6F4FF', slate: '#A9C4D6', bay: ['#14406A', '#0A2440', '#040C18'], floor: '#0A1A2C', dust: '#BFE8FF', hemi: '#8FC4FF', glowBone: '#6FB8E8' },
};
export const THEME = { name: 'amber', ...THEMES.amber };
/** the accent colour as an rgba() string (canvas gradients) */
export const acc = (a = 1, lift = 0) => { const c = new THREE.Color(PAL.amber).offsetHSL(0, 0, lift); return `rgba(${Math.round(c.r * 255)},${Math.round(c.g * 255)},${Math.round(c.b * 255)},${a})`; };
export function setTheme(name = 'amber') {
  const T = THEMES[name]; if (!T) throw new Error(`theme "${name}": ${Object.keys(THEMES).join(', ')}`);
  Object.assign(THEME, { name }, T); for (const k of Object.keys(PAL)) if (T[k]) PAL[k] = T[k];
}

/** amber hologram: fresnel edges + moving horizontal scan lines; hidden above uCut */
export function holoMaterial(color = PAL.amber) {
  return new THREE.ShaderMaterial({
    uniforms: { uCol: { value: new THREE.Color(color) }, uCut: { value: 99 }, uAlpha: { value: 1 }, uTime: { value: 0 } },
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `#include <common>
      #include <skinning_pars_vertex>
      varying vec3 vN; varying vec3 vV; varying vec3 vW;
      void main(){
        #include <skinbase_vertex>
        #include <begin_vertex>
        #include <beginnormal_vertex>
        #include <skinnormal_vertex>
        #include <skinning_vertex>
        vec4 w = modelMatrix * vec4(transformed, 1.0); vW = w.xyz; vec4 mv = viewMatrix * w; vN = normalize(normalMatrix * objectNormal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform vec3 uCol; uniform float uCut, uAlpha, uTime; varying vec3 vN; varying vec3 vV; varying vec3 vW;
      void main(){
        if (vW.y > uCut) discard;
        float f = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 2.0);
        float ln = 0.72 + 0.28 * step(0.5, fract(vW.y * 70.0 - uTime * 0.8));
        float edge = smoothstep(0.08, 0.0, uCut - vW.y);
        gl_FragColor = vec4(uCol * ((0.045 + f * 1.35) * ln * uAlpha + edge * 0.9), 1.0); }`,
  });
}

// organs live in anatomy.js (Body Lab); the scan uses them all and shows a chosen few (P.show)
export class ScanPerson {
  constructor(look = {}, mh = null) {
    this.hmat = holoMaterial();
    this.keepAbove = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0); this.keepBelow = new THREE.Plane(new THREE.Vector3(0, -1, 0), 0);
    if (mh) {
      // realistic: the hologram is body + clothes (the body mesh has holes under the clothes), no hair, eyes, lashes or mouth
      this.real = mh.real; this.holo = mh.holo;
      this.holo.model.traverse((o) => { if (!o.isMesh) return; o.castShadow = o.receiveShadow = false; if (/hair|eyebrow|eyelash|eyes|teeth|tongue/i.test(o.material.name)) o.visible = false; else o.material = this.hmat; });
      this.real.model.traverse((o) => { if (o.isMesh) { o.material = o.material.clone(); o.material.clippingPlanes = [this.keepAbove]; o.material.clipShadows = true; } });
    } else {
      this.real = new Human(look); this.holo = new Human({ ...look, face: false });
      this.holo.setAllMaterial(this.hmat); this.holo.parts.forEach((p) => { p.castShadow = false; p.receiveShadow = false; });
      this.real.mat.clippingPlanes = [this.keepAbove]; this.real.mat.clipShadows = true;
    }
    this.group = new THREE.Group(); this.group.add(this.real.group, this.holo.group);
    this.O = buildOrgans(this.keepBelow); this.holo.spine.add(this.O.torso); this.holo.head.add(this.O.headG);
    if (THEME.name !== 'amber') { this.O.boneMat.color.set(PAL.bone); this.O.boneMat.emissive.set(THEME.glowBone); }
    if (mh) { this.fitOrgans(); const L = buildLimbs(this.holo, this.keepBelow); for (const [k, list] of Object.entries(L)) { const g = this.O[k] || (this.O[k] = new THREE.Group()); g.userData.limb = list; } }
    this.show('classic');
    // the scan bar: a bright ring around the body + a soft disc of light
    const bar = new THREE.Group();
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.006, 8, 96), new THREE.MeshBasicMaterial({ color: new THREE.Color(PAL.amber).multiplyScalar(4), toneMapped: false }));
    ring.rotation.x = Math.PI / 2; bar.add(ring);
    const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), gr = g.createRadialGradient(128, 128, 20, 128, 128, 128);
    gr.addColorStop(0, acc(0)); gr.addColorStop(0.75, acc(0.35)); gr.addColorStop(0.92, acc(0.9, 0.08)); gr.addColorStop(1, acc(0)); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
    const disc = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.8), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
    disc.rotation.x = -Math.PI / 2; bar.add(disc); this.bar = bar; this.group.add(bar);
    this.setCut(-1);
  }
  /** world height of the scan bar: below = hologram, above = real person */
  setCut(y) {
    this.cut = y; this.hmat.uniforms.uCut.value = y; this.keepAbove.constant = -y; this.keepBelow.constant = y;
    this.holo.group.visible = y > 0.001; this.real.group.visible = y < 2.0;   // (realistic actors: real.group / holo.group too)
    this.bar.position.y = y - this.group.position.y; this.bar.visible = y > 0.02 && y < 1.95;
  }
  pose(q) { this.real.pose(q); this.holo.pose(q); }
  /** realistic body: put the organs where this person's skeleton says (heart between the nipple bones' height and the
   *  neck, kidneys at the lower ribs, brain in the skull), relative to the driver joints they hang on */
  fitOrgans() {
    const h = this.holo, R = (n) => h.B[n].userData.restW.clone(), sp = h.spine.getWorldPosition(new THREE.Vector3()), hd = h.head.getWorldPosition(new THREE.Vector3());
    const neck = R('neck01'), top = R('head').y + (R('head').y - neck.y) * 1.25;
    const s = (neck.y - sp.y) / 0.5;                       // the organs were sculpted for a 0.5 m spine-to-neck torso
    this.O.torso.scale.setScalar(s * 0.86); this.O.torso.position.set(0, 0.04 * s, 0);
    this.O.headG.scale.setScalar(s * 0.74); this.O.brain.position.set(0, (top - hd.y) * 0.4 / (s * 0.74), 0.012 / (s * 0.74));
    // eyes: in the sockets, from this face's own eye bones
    const eL = h.B.eye_L || h.B['eye.L'] || h.B.eyeL, eR = h.B.eye_R || h.B['eye.R'] || h.B.eyeR;
    if (eL && eR && this.O.eyes) { const mid = eL.userData.restW.clone().add(eR.userData.restW).multiplyScalar(0.5), k = s * 0.74;
      this.O.eyes.position.set(0, (mid.y - hd.y) / k - 0.115, (mid.z - hd.z) / k - 0.07 - 0.008 / k);
      const half = eL.userData.restW.distanceTo(eR.userData.restW) / 2 / k; this.O.eyes.children.forEach((e, i) => { e.position.x = (i ? 1 : -1) * half; }); }
  }
  set time(t) { this.hmat.uniforms.uTime.value = t; }
  /** which organs / systems are visible: 'classic' (heart, kidneys, brain, torso bones), 'all', or a list of organ and system names */
  show(want = 'classic') {
    const on = resolveShow(want); this.showing = on;
    for (const [k, o] of Object.entries(this.O)) {
      if (['torso', 'headG', 'boneMat'].includes(k)) continue;
      const v = on.has(k); for (const x of [].concat(o)) if (x?.isObject3D) x.visible = v;
      for (const x of o?.userData?.limb || []) x.visible = v;
    }
  }
  /** tint an organ toward colour by k (0..1), e.g. coral alarm */
  glow(o, col, k, base) {
    const one = (m) => { m.emissive.set(base || m.color); m.emissive.lerp(new THREE.Color(col), k); m.emissiveIntensity = 0.35 + k * 1.4; };
    const seen = new Set(); for (const x of [].concat(o)) { x.traverse?.((c) => { if (c.isMesh && !seen.has(c.material)) { seen.add(c.material); one(c.material); } }); for (const l of x.userData?.limb || []) l.traverse((c) => { if (c.isMesh && !seen.has(c.material)) { seen.add(c.material); one(c.material); } }); }
  }
}

/** world position of an object */
/** an organ's world centre: the middle of its bounding box (sculpted organs keep their geometry in torso space, so their
 *  origin is not where they are); takes an object or an array (kidneys) */
export const wpos = (o) => { const b = new THREE.Box3(); for (const x of [].concat(o)) { x.updateWorldMatrix(true, true); b.expandByObject(x); }
  return b.isEmpty() ? [].concat(o)[0].getWorldPosition(new THREE.Vector3()) : b.getCenter(new THREE.Vector3()); };

/** water drops flowing in from around the body to target points (kidneys "holding on to every drop") */
export function dropletStream(n = 48) {
  const m = new THREE.InstancedMesh(new THREE.SphereGeometry(0.012, 14, 10), new THREE.MeshBasicMaterial({ color: new THREE.Color(PAL.water).multiplyScalar(2.2), toneMapped: false }), n);
  const seeds = Array.from({ length: n }, (_, i) => [Math.sin(i * 12.9898) * 43758.5453 % 1, Math.sin(i * 78.233) * 12345.678 % 1, Math.sin(i * 39.1) * 9871.31 % 1].map((v) => Math.abs(v)));
  const M = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), s = new THREE.Vector3();
  return {
    mesh: m,
    /** targets = [Vector3]; k = how many are visible (0..1) */
    update(t, targets, k = 1) {
      m.count = Math.floor(n * k);
      for (let i = 0; i < m.count; i++) {
        const [a, b, c] = seeds[i], T = targets[i % targets.length], f = (t * 0.55 + a) % 1, e = f * f * (3 - 2 * f);
        const ang = a * 6.283 + b * 2, R = 0.28 + 0.2 * c, from = new THREE.Vector3(T.x + Math.cos(ang) * R, T.y + (b - 0.5) * 0.5, T.z + Math.sin(ang) * R);
        v.copy(from).lerp(T, e); s.setScalar(Math.sin(Math.PI * f) * 1.2 + 0.1); M.compose(v, q, s); m.setMatrixAt(i, M);
      }
      m.instanceMatrix.needsUpdate = true;
    },
  };
}
