// Body Lab: the organs and body systems inside the scan hologram, and a stage to show one organ solid on its own.
// All sculpted in code (sdf.js + tubes): no downloaded models or images. Simplified, readable anatomy: right size, right
// place, right colour, the way a museum model reads; not a medical atlas.
//
// Inside a ScanPerson (scan.js builds them all; P.show() picks what's visible, default 'classic'):
//   P.show('all') · P.show('classic') (heart, kidneys, brain, torso bones) · P.show(['lungs', 'heart', 'circulatory'])
//   organs:  brain eyes thyroid trachea esophagus lungs heart liver gallbladder stomach spleen pancreas kidneys
//            smallIntestine largeIntestine bladder   (+ bones: ribs, spine, pelvis)
//   systems: skeleton (bones + limb bones) circulatory (heart, aorta, arteries red + veins blue, into arms and legs)
//            nervous (brain, spinal cord, nerves) respiratory (trachea, lungs) digestive (esophagus → large intestine,
//            liver, gallbladder, pancreas) urinary (kidneys, ureters, bladder)
//   P.O.<organ> is the mesh / group (P.O.lungs.children = [left, right], P.O.kidneys = [l, r]); P.glow(P.O.liver, PAL.coral, k)
//   ORGANS[name] = { label, system, color }: label is what to put in a tag() ('SMALL INTESTINE').
// Solid display (one organ, big, clean, turning on a pedestal): const lab = organLab(E); lab.put('liver'); lab.update(t);
//   lab.organ.rotation / scale are yours; lab.tagAt() = the organ's centre for a tag. solidOrgan(name, size) for any scene.
import * as THREE from 'three';
import { sphere, ellipsoid, capsule, smin, smax, ssub, noise3, mesh } from './sdf.js';

export const ORGANS = {
  brain: { label: 'BRAIN', system: 'nervous', color: '#E08A78' }, eyes: { label: 'EYES', system: 'nervous', color: '#F4F1EA' },
  thyroid: { label: 'THYROID', system: 'endocrine', color: '#C9546A' }, trachea: { label: 'WINDPIPE', system: 'respiratory', color: '#E8D6C4' },
  esophagus: { label: 'ESOPHAGUS', system: 'digestive', color: '#D9827A' }, lungs: { label: 'LUNGS', system: 'respiratory', color: '#EE8F9C' },
  heart: { label: 'HEART', system: 'circulatory', color: '#FF5A4E' }, liver: { label: 'LIVER', system: 'digestive', color: '#9C3B33' },
  gallbladder: { label: 'GALLBLADDER', system: 'digestive', color: '#5E9E50' }, stomach: { label: 'STOMACH', system: 'digestive', color: '#E3907E' },
  spleen: { label: 'SPLEEN', system: 'lymphatic', color: '#7E3352' }, pancreas: { label: 'PANCREAS', system: 'digestive', color: '#EDC07A' },
  kidneys: { label: 'KIDNEYS', system: 'urinary', color: '#F0874F' }, smallIntestine: { label: 'SMALL INTESTINE', system: 'digestive', color: '#EFA48C' },
  largeIntestine: { label: 'LARGE INTESTINE', system: 'digestive', color: '#C97A63' }, bladder: { label: 'BLADDER', system: 'urinary', color: '#F0C07E' },
  bones: { label: 'SKELETON', system: 'skeleton', color: '#FFE3B8' },
};
export const SYSTEMS = {
  skeleton: ['bones', 'limbBones'], circulatory: ['heart', 'arteries', 'veins'], nervous: ['brain', 'spinalCord', 'nerves'],
  respiratory: ['trachea', 'lungs'], digestive: ['esophagus', 'stomach', 'liver', 'gallbladder', 'pancreas', 'smallIntestine', 'largeIntestine'],
  urinary: ['kidneys', 'ureters', 'bladder'],
};
export const CLASSIC = ['heart', 'kidneys', 'brain', 'bones'];

export const organMat = (col, plane) => new THREE.MeshPhysicalMaterial({ color: col, roughness: 0.38, clearcoat: 0.8, clearcoatRoughness: 0.3, emissive: col, emissiveIntensity: 0.35, clippingPlanes: plane ? [plane] : [] });
const V = (a) => new THREE.Vector3(...a);

/** a tube along points with radius r (number or r(u), u 0..1 along it), round caps */
export function tube(pts, r, mat, { seg = 96, rad = 14, caps = true } = {}) {
  const curve = new THREE.CatmullRomCurve3(pts.map(V), false, 'centripetal'), fr = curve.computeFrenetFrames(seg, false), R = typeof r === 'function' ? r : () => r;
  const pos = [], nrm = [], idx = [];
  for (let i = 0; i <= seg; i++) {
    const u = i / seg, c = curve.getPointAt(u), N = fr.normals[i], B = fr.binormals[i], rr = R(u);
    for (let j = 0; j <= rad; j++) { const a = (j / rad) * Math.PI * 2, n = N.clone().multiplyScalar(Math.cos(a)).addScaledVector(B, Math.sin(a)); pos.push(c.x + n.x * rr, c.y + n.y * rr, c.z + n.z * rr); nrm.push(n.x, n.y, n.z); }
  }
  for (let i = 0; i < seg; i++) for (let j = 0; j < rad; j++) { const a = i * (rad + 1) + j, b = a + rad + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }   // outward-facing
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3)); geo.setIndex(idx);
  const g = new THREE.Group(); g.add(new THREE.Mesh(geo, mat));
  if (caps) for (const u of [0, 1]) { const s = new THREE.Mesh(new THREE.SphereGeometry(R(u), rad, 8), mat); s.position.copy(curve.getPointAt(u)); g.add(s); }
  return g;
}
const sdfMesh = (f, b, step, mat) => new THREE.Mesh(mesh(f, b, step), mat);
const groove = (d, plane, w = 0.0018) => smax(d, -(Math.abs(plane) - w), 0.004);   // a fissure along a plane (lung lobes)

/** every organ, in torso space (on the spine joint; sculpted for a 0.5 m spine-to-neck torso: +x = the person's left,
 *  +y up, +z forward) and head space (on the head joint). plane: clip plane (scan.js keeps them below the scan bar). */
export function buildOrgans(plane) {
  const torso = new THREE.Group(), headG = new THREE.Group(), M = (n) => organMat(ORGANS[n]?.color || n, plane), O = { torso, headG };
  const put = (name, obj, parent = torso) => { obj.name = name; parent.add(obj); O[name] = obj; return obj; };
  // ── bones: spine, ribs, pelvis, sternum ──
  const boneM = new THREE.MeshStandardMaterial({ color: '#FFE3B8', emissive: '#E89A3C', emissiveIntensity: 0.35, roughness: 0.5, clippingPlanes: plane ? [plane] : [] });
  O.boneMat = boneM;
  const bones = new THREE.Group(), vert = new THREE.CylinderGeometry(0.017, 0.019, 0.026, 14);
  for (let i = 0; i < 18; i++) { const v = new THREE.Mesh(vert, boneM); v.position.set(0, -0.04 + i * 0.032, -0.088 + Math.sin((i / 17) * Math.PI) * 0.014); bones.add(v); }
  for (let i = 0; i < 8; i++) {
    const r = 0.125 + Math.sin(Math.min(1, i / 4) * 1.4) * 0.045 - (i > 5 ? (i - 5) * 0.012 : 0);
    const rib = new THREE.Mesh(new THREE.TorusGeometry(r, 0.0075, 8, 48, Math.PI * 1.45), boneM);
    rib.rotation.set(Math.PI / 2 + 0.32, 0, Math.PI * 0.775); rib.scale.set(1.2, 0.85, 1); rib.position.set(0, 0.47 - i * 0.042, -0.02); bones.add(rib);
  }
  const pelvis = new THREE.Mesh(new THREE.TorusGeometry(0.105, 0.018, 10, 40, Math.PI), boneM); pelvis.rotation.x = Math.PI / 2 + 0.6; pelvis.position.set(0, -0.06, 0); bones.add(pelvis);
  for (const s of [-1, 1]) { const cl = tube([[s * 0.02, 0.5, 0.1], [s * 0.08, 0.515, 0.07], [s * 0.14, 0.505, 0.0]], 0.008, boneM, { seg: 24, rad: 8 }); bones.add(cl); }   // collarbones
  put('bones', bones);

  // ── respiratory: trachea (ringed) + bronchi, two lungs with lobes ──
  const trM = M('trachea');
  const trachea = new THREE.Group();
  trachea.add(tube([[0, 0.58, 0.035], [0, 0.5, 0.03], [0, 0.43, 0.022]], (u) => 0.0105 * (1 + 0.12 * Math.max(0, Math.sin(u * 60))), trM, { seg: 120, caps: false }));
  for (const s of [-1, 1]) trachea.add(tube([[0, 0.432, 0.022], [s * 0.025, 0.41, 0.016], [s * 0.055, 0.385, 0.008]], 0.0075, trM, { seg: 30, rad: 10 }));
  put('trachea', trachea);
  const lungs = new THREE.Group();
  for (const s of [-1, 1]) {
    const cx = s * 0.088, f = (p) => {
      let d = ellipsoid(p, [cx, 0.365, 0.0], [0.072, 0.135, 0.088]);
      d = smin(d, ellipsoid(p, [cx - s * 0.005, 0.275, 0.0], [0.07, 0.05, 0.085]), 0.03);
      d = ssub(d, sphere(p, [cx, 0.13, 0.0], 0.13), 0.02);                                // domed base on the diaphragm
      d = ssub(d, ellipsoid(p, [0, 0.36, 0.01], [0.032, 0.16, 0.06]), 0.012);             // flat inner side (the middle of the chest)
      if (s > 0) d = ssub(d, ellipsoid(p, [0.03, 0.33, 0.045], [0.045, 0.055, 0.05]), 0.012);   // the left lung's notch for the heart
      d = groove(d, (p[1] - 0.33) + (p[2]) * 0.9 - s * (p[0] - cx) * 0.1);                    // oblique fissure
      if (s < 0) d = groove(d, (p[1] - 0.37) - p[2] * 0.15);                                // right lung: horizontal fissure (3 lobes)
      return d + 0.0012 * noise3(p[0] * 90, p[1] * 90, p[2] * 90);
    };
    const l = sdfMesh(f, [[cx - 0.085, 0.2, -0.1], [cx + 0.085, 0.52, 0.1]], 0.0035, M('lungs')); l.name = s > 0 ? 'lungL' : 'lungR'; lungs.add(l);
  }
  put('lungs', lungs);

  // ── heart (the classic shape, kept) ──
  const heart = new THREE.Group(), hM = M('heart');
  heart.add(sdfMesh((p) => {
    let d = smin(smin(sphere(p, [-0.019, 0.02, 0], 0.036), sphere(p, [0.019, 0.02, 0], 0.036), 0.02), ellipsoid(p, [0, -0.025, 0], [0.042, 0.052, 0.036]), 0.03);
    d = smin(d, ellipsoid(p, [-0.036, 0.045, 0.012], [0.016, 0.012, 0.014]), 0.008);                   // right auricle
    d = smin(d, ellipsoid(p, [0.034, 0.05, 0.016], [0.014, 0.01, 0.012]), 0.008);                      // left auricle
    d = smax(d, -(Math.abs(p[0] * 0.8 + p[1] * 0.35 + 0.004) - 0.0015), 0.004);                         // the groove between the ventricles
    return d + 0.0008 * noise3(p[0] * 120, p[1] * 120, p[2] * 120);
  }, [[-0.08, -0.09, -0.06], [0.08, 0.08, 0.06]], 0.0028, hM));
  const aoM = organMat('#E0443A', plane), puM = organMat('#5E86D8', plane), coM = organMat('#F2C14E', plane);
  heart.add(tube([[0.004, 0.04, 0.005], [0.0, 0.085, 0.0], [-0.012, 0.11, -0.02], [-0.03, 0.105, -0.045], [-0.045, 0.08, -0.055]], 0.0105, aoM, { seg: 60 }));   // aorta (arch)
  for (const [a, b] of [[[-0.02, 0.11, -0.012], [-0.022, 0.14, -0.012]], [[-0.03, 0.108, -0.03], [-0.035, 0.138, -0.034]]]) heart.add(tube([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, a[2]], b], 0.0042, aoM, { seg: 12, rad: 8 }));
  heart.add(tube([[0.016, 0.035, 0.022], [0.02, 0.07, 0.018], [0.03, 0.085, 0.0], [0.045, 0.08, -0.012]], 0.0095, puM, { seg: 40 }));                      // pulmonary trunk
  heart.add(tube([[-0.036, 0.04, -0.01], [-0.04, 0.08, -0.012], [-0.04, 0.115, -0.01]], 0.0085, puM, { seg: 30 }));                                       // superior vena cava
  heart.add(tube([[-0.01, 0.03, 0.036], [-0.012, 0.0, 0.039], [-0.004, -0.035, 0.036], [0.008, -0.06, 0.025]], 0.0022, coM, { seg: 40, rad: 6 }));         // coronary arteries
  heart.add(tube([[0.018, 0.028, 0.032], [0.03, -0.005, 0.034], [0.032, -0.04, 0.022]], 0.002, coM, { seg: 30, rad: 6 }));
  heart.position.set(0.025, 0.36, 0.035); heart.rotation.z = -0.4; put('heart', heart);

  // ── circulatory: aorta arch + descending aorta + iliacs, vena cava, carotids / jugulars, arm + leg vessels (added on the limbs) ──
  const artM = organMat('#E0443A', plane), veinM = organMat('#4F7BD9', plane);
  const arteries = new THREE.Group(), veins = new THREE.Group();
  arteries.add(tube([[0.018, 0.39, 0.04], [0.008, 0.44, 0.03], [0.01, 0.465, 0.0], [0.02, 0.445, -0.045], [0.018, 0.38, -0.066], [0.012, 0.2, -0.068], [0.005, 0.02, -0.064]], (u) => 0.011 - u * 0.003, artM, { seg: 140 }));
  for (const s of [-1, 1]) {
    arteries.add(tube([[0.005, 0.02, -0.064], [s * 0.035, -0.04, -0.04], [s * 0.065, -0.11, 0.0]], 0.0065, artM, { seg: 30, rad: 10 }));                          // iliac → leg
    arteries.add(tube([[0.008 + s * 0.006, 0.46, 0.01], [s * 0.022, 0.53, 0.03], [s * 0.025, 0.62, 0.03]], 0.0042, artM, { seg: 30, rad: 8 }));                  // carotid → head
    arteries.add(tube([[0.01, 0.465, 0.0], [s * 0.07, 0.49, 0.0], [s * 0.16, 0.48, -0.01]], 0.0048, artM, { seg: 30, rad: 8 }));                                // subclavian → arm
    arteries.add(tube([[0.008, 0.15, -0.066], [s * 0.04, 0.152, -0.05], [s * 0.065, 0.155, -0.045]], 0.0035, artM, { seg: 16, rad: 8, caps: false }));          // renal
    veins.add(tube([[-0.005, 0.02, -0.05], [s * 0.04, -0.04, -0.03], [s * 0.07, -0.11, 0.01]], 0.0065, veinM, { seg: 30, rad: 10 }));
    veins.add(tube([[-0.02 + s * 0.01, 0.44, 0.02], [s * 0.032, 0.53, 0.02], [s * 0.035, 0.62, 0.02]], 0.0048, veinM, { seg: 30, rad: 8 }));                   // jugular
    veins.add(tube([[-0.02, 0.44, 0.02], [s * 0.08, 0.475, 0.01], [s * 0.16, 0.465, -0.0]], 0.005, veinM, { seg: 30, rad: 8 }));
  }
  veins.add(tube([[-0.022, 0.46, 0.025], [-0.022, 0.37, 0.02], [-0.03, 0.25, -0.03], [-0.02, 0.1, -0.05], [-0.005, 0.02, -0.05]], 0.0105, veinM, { seg: 120 }));   // vena cava
  put('arteries', arteries); put('veins', veins);

  // ── digestive ──
  put('esophagus', tube([[0.0, 0.58, -0.02], [0.002, 0.45, -0.04], [0.006, 0.32, -0.045], [0.03, 0.27, -0.02], [0.045, 0.26, 0.0]], 0.0085, M('esophagus'), { seg: 80 }));
  put('liver', sdfMesh((p) => {
    // a wedge: thick big right lobe, tapering to a thin left lobe; domed top, flat sloping underside, a notch between the lobes
    const taper = Math.min(1, Math.max(0, (0.06 - p[0]) / 0.17));                         // 1 on the right side, 0 at the left tip
    let d = ellipsoid(p, [-0.035, 0.258, 0.022], [0.135, 0.02 + 0.05 * taper, 0.07 + 0.012 * taper]);
    d = smax(d, -(p[1] - 0.205 - 0.12 * (p[0] + 0.035) * 0.25 + 0.0 * p[2]) , 0.012);     // flat underside
    d = smax(d, -((p[1] - 0.2) + (p[2] - 0.09) * 0.6), 0.01);                               // sharp front edge
    d = ssub(d, ellipsoid(p, [0.0, 0.215, 0.1], [0.012, 0.03, 0.03]), 0.006);              // the notch at the front between the lobes
    d = groove(d, p[0] - 0.005 + (p[2] - 0.03) * 0.25, 0.0012);                            // the line between the right and left lobes
    return d + 0.0009 * noise3(p[0] * 70, p[1] * 70, p[2] * 70);
  }, [[-0.18, 0.17, -0.06], [0.11, 0.33, 0.11]], 0.003, M('liver')));
  const gb = sdfMesh((p) => ellipsoid(p, [0, 0, 0], [0.013, 0.025, 0.013]), [[-0.02, -0.03, -0.02], [0.02, 0.03, 0.02]], 0.0025, M('gallbladder'));
  gb.position.set(-0.045, 0.205, 0.075); gb.rotation.set(0.6, 0, 0.4); put('gallbladder', gb);
  put('stomach', sdfMesh((p) => {
    let d = ellipsoid(p, [0.062, 0.245, 0.015], [0.042, 0.05, 0.038]);                    // fundus / body
    d = smin(d, capsule(p, [0.06, 0.215, 0.025], [0.012, 0.19, 0.055], 0.032, 0.016), 0.025);   // curving to the pylorus
    d = ssub(d, sphere(p, [0.005, 0.27, 0.03], 0.04), 0.02);                              // inner (lesser) curve
    return d;
  }, [[-0.01, 0.16, -0.035], [0.115, 0.305, 0.08]], 0.003, M('stomach')));
  const spl = sdfMesh((p) => ssub(ellipsoid(p, [0, 0, 0], [0.022, 0.048, 0.03]), sphere(p, [-0.035, 0, 0.01], 0.03), 0.01), [[-0.03, -0.06, -0.04], [0.03, 0.06, 0.04]], 0.003, M('spleen'));
  spl.position.set(0.115, 0.245, -0.045); spl.rotation.z = -0.4; put('spleen', spl);
  put('pancreas', sdfMesh((p) => smin(capsule(p, [-0.02, 0.188, 0.005], [0.095, 0.215, -0.025], 0.013, 0.008), sphere(p, [-0.03, 0.182, 0.008], 0.02), 0.015),
    [[-0.06, 0.15, -0.045], [0.11, 0.24, 0.035]], 0.003, M('pancreas')));
  // small intestine: one long tube folded in rows under the stomach
  const si = []; const rows = 7;
  for (let j = 0; j < rows; j++) {
    const y = 0.155 - j * 0.019, dir = j % 2 ? -1 : 1;
    for (let k = 0; k <= 14; k++) { const u = k / 14, x = dir * (-0.07 + 0.14 * u); si.push([x + 0.01 * Math.sin(k * 2.1 + j), y + 0.008 * Math.sin(k * 1.7 + j * 2), 0.04 + 0.022 * Math.sin(k * 2.6 + j * 1.3)]); }
  }
  put('smallIntestine', tube(si, 0.0105, M('smallIntestine'), { seg: 600, rad: 12 }));
  // large intestine: a frame round it, with pouches (haustra)
  put('largeIntestine', tube([[-0.098, 0.03, 0.045], [-0.105, 0.1, 0.04], [-0.1, 0.175, 0.05], [-0.04, 0.188, 0.075], [0.04, 0.188, 0.075], [0.1, 0.18, 0.04], [0.108, 0.1, 0.02],
    [0.1, 0.03, 0.025], [0.07, -0.015, 0.045], [0.03, -0.025, 0.02], [0.005, -0.06, -0.035], [0.0, -0.1, -0.045]], (u) => (u > 0.9 ? 0.013 : 0.0185) * (1 + 0.16 * Math.max(0, Math.sin(u * 190))), M('largeIntestine'), { seg: 500, rad: 14 }));
  // ── urinary ──
  const beanGeo = mesh((p) => ssub(ellipsoid(p, [0, 0, 0], [0.03, 0.052, 0.024]), sphere(p, [0.034, 0, 0.004], 0.018), 0.012), [[-0.045, -0.07, -0.04], [0.045, 0.07, 0.04]], 0.0035);
  O.kidneys = [-1, 1].map((s) => { const k = new THREE.Mesh(beanGeo, M('kidneys')); k.name = 'kidneys'; k.scale.x = -s; k.position.set(s * 0.072, 0.16, -0.045); k.rotation.z = s * 0.25; torso.add(k); return k; });
  const urM = organMat('#F2D08A', plane), ureters = new THREE.Group();
  for (const s of [-1, 1]) ureters.add(tube([[s * 0.06, 0.135, -0.04], [s * 0.05, 0.06, -0.035], [s * 0.035, -0.02, 0.0], [s * 0.015, -0.045, 0.045]], 0.0025, urM, { seg: 40, rad: 8 }));
  put('ureters', ureters);
  put('bladder', sdfMesh((p) => ellipsoid(p, [0, -0.05, 0.058], [0.034, 0.028, 0.03]), [[-0.05, -0.09, 0.02], [0.05, -0.01, 0.1]], 0.003, M('bladder')));
  // ── neck ──
  put('thyroid', sdfMesh((p) => smin(smin(ellipsoid(p, [-0.014, 0.52, 0.04], [0.009, 0.018, 0.008]), ellipsoid(p, [0.014, 0.52, 0.04], [0.009, 0.018, 0.008]), 0.006),
    ellipsoid(p, [0, 0.512, 0.046], [0.012, 0.005, 0.004]), 0.006), [[-0.03, 0.49, 0.025], [0.03, 0.55, 0.055]], 0.0018, M('thyroid')));
  // ── nervous: spinal cord + main nerves (the limb nerves are added on the limbs) ──
  const nerveM = organMat('#F4D35E', plane), nerves = new THREE.Group();
  put('spinalCord', tube([[0, 0.6, -0.07], [0, 0.45, -0.082], [0, 0.25, -0.088], [0, 0.05, -0.085], [0, -0.03, -0.08]], 0.0045, nerveM, { seg: 80, rad: 10 }));
  for (const s of [-1, 1]) {
    nerves.add(tube([[0, 0.47, -0.08], [s * 0.06, 0.48, -0.04], [s * 0.16, 0.47, -0.02]], 0.003, nerveM, { seg: 24, rad: 6 }));                               // to the arm
    nerves.add(tube([[0, 0.0, -0.08], [s * 0.04, -0.05, -0.06], [s * 0.065, -0.11, -0.03]], 0.0035, nerveM, { seg: 24, rad: 6 }));                            // sciatic → leg
    for (let i = 0; i < 8; i++) { const y = 0.42 - i * 0.042; nerves.add(tube([[0, y, -0.085], [s * 0.07, y - 0.01, -0.06], [s * 0.13, y - 0.03, 0.02]], 0.0013, nerveM, { seg: 16, rad: 5, caps: false })); }   // along the ribs
  }
  put('nerves', nerves);
  torso.position.y = 0.04;

  // ── head: brain with cerebellum + brain stem, eyes ──
  put('brain', sdfMesh((p) => {
    let d = ellipsoid(p, [0, 0, 0], [0.076, 0.064, 0.092]);
    d = smax(d, -(Math.abs(p[0]) - 0.004), 0.008);
    d = d + 0.0045 * Math.sin(noise3(p[0] * 40, p[1] * 40, p[2] * 40) * 4.5);
    let cb = ellipsoid(p, [0, -0.045, -0.062], [0.05, 0.026, 0.032]); cb += 0.0018 * Math.sin(p[1] * 700);   // cerebellum, fine folds
    const st = capsule(p, [0, -0.03, -0.03], [0, -0.1, -0.045], 0.014, 0.011);            // brain stem
    return smin(smin(d, cb, 0.01), st, 0.012);
  }, [[-0.09, -0.12, -0.11], [0.09, 0.08, 0.11]], 0.003, M('brain')), headG);
  O.brain.position.set(0, 0.175, -0.008);
  const eyes = new THREE.Group(); eyes.userData.fit = true; const iris = organMat('#5A7FA8', plane), pupil = organMat('#101418', plane);
  for (const s of [-1, 1]) {
    const e = new THREE.Group(); e.position.set(s * 0.032, 0.115, 0.07);
    e.add(new THREE.Mesh(new THREE.SphereGeometry(0.012, 20, 14), M('eyes')));
    const ir = new THREE.Mesh(new THREE.CircleGeometry(0.0055, 20), iris); ir.position.z = 0.0119; e.add(ir);
    const pu = new THREE.Mesh(new THREE.CircleGeometry(0.0024, 16), pupil); pu.position.z = 0.012; e.add(pu);
    e.add(tube([[0, 0, -0.012], [-s * 0.008, -0.002, -0.03], [-s * 0.02, -0.004, -0.05]], 0.0022, nerveM, { seg: 16, rad: 6 }));   // optic nerve
    eyes.add(e);
  }
  put('eyes', eyes, headG);
  return O;
}

/** limb parts that ride on the arm / leg joints of an MHActor (bones, artery, vein, nerve per segment); world metres */
export function buildLimbs(actor, plane) {
  const out = { limbBones: [], arteries: [], veins: [], nerves: [] };
  const boneM = new THREE.MeshStandardMaterial({ color: '#FFE3B8', emissive: '#E89A3C', emissiveIntensity: 0.35, roughness: 0.5, clippingPlanes: plane ? [plane] : [] });
  const artM = organMat('#E0443A', plane), veinM = organMat('#4F7BD9', plane), nerveM = organMat('#F4D35E', plane);
  const segs = [];
  for (const k of ['L', 'R']) { const A = actor.arm?.[k], Lg = actor.leg?.[k]; if (A) segs.push([A.sh, A.el, 0.011, 0.0052], [A.el, A.wr, 0.0085, 0.0044]); if (Lg) segs.push([Lg.hip, Lg.kn, 0.016, 0.0072], [Lg.kn, Lg.an, 0.013, 0.006]); }
  for (const [g, child, br, vr] of segs) {
    const L = child.position.length(), dir = child.position.clone().normalize(), side = new THREE.Vector3(1, 0, 0);
    const P = (t, ox = 0, oz = 0) => dir.clone().multiplyScalar(L * t).add(side.clone().multiplyScalar(ox)).add(new THREE.Vector3(0, 0, oz)).toArray();
    const add = (list, obj) => { g.add(obj); list.push(obj); };
    const b = new THREE.Mesh(new THREE.CylinderGeometry(br, br * 1.1, L * 0.92, 12), boneM); b.position.copy(dir.clone().multiplyScalar(L / 2)); b.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir); add(out.limbBones, b);
    for (const e of [0.02, 0.98]) { const j = new THREE.Mesh(new THREE.SphereGeometry(br * 1.45, 12, 8), boneM); j.position.copy(dir.clone().multiplyScalar(L * e)); add(out.limbBones, j); }
    add(out.arteries, tube([P(0, 0.012, 0.016), P(0.5, 0.009, 0.02), P(1, 0.006, 0.014)], vr, artM, { seg: 30, rad: 8 }));
    add(out.veins, tube([P(0, -0.012, 0.02), P(0.5, -0.012, 0.024), P(1, -0.008, 0.016)], vr * 1.05, veinM, { seg: 30, rad: 8 }));
    add(out.nerves, tube([P(0, 0.002, -0.012), P(0.5, 0.004, -0.016), P(1, 0.003, -0.01)], vr * 0.75, nerveM, { seg: 30, rad: 6 }));
  }
  return out;
}

/** names → the objects to show ('all', 'classic', organ names, system names) */
export function resolveShow(want) {
  const list = want === 'all' ? [...Object.keys(ORGANS), ...Object.values(SYSTEMS).flat()] : want === 'classic' ? CLASSIC : [].concat(want);
  const out = new Set(); for (const n of list) { if (SYSTEMS[n]) SYSTEMS[n].forEach((m) => out.add(m)); else out.add(n); }
  return out;
}

// ═════════════════════════ solid display ═════════════════════════
const BUILT = {};
/** one organ on its own: solid, unclipped, centred on the origin, longest side = size metres */
export function solidOrgan(name, size = 0.5) {
  if (!BUILT.O) BUILT.O = buildOrgans(null);
  const src = BUILT.O[name]; if (!src) throw new Error(`solidOrgan: no organ "${name}" (${Object.keys(ORGANS).join(', ')})`);
  const g = new THREE.Group(), list = Array.isArray(src) ? src : [src];
  for (const s of list) { const c = s.clone(true); c.traverse((o) => { if (o.isMesh) { o.material = o.material.clone(); o.material.clippingPlanes = []; o.material.emissiveIntensity = 0.12; o.castShadow = true; } }); g.add(c); }
  const box = new THREE.Box3().setFromObject(g), sz = box.getSize(new THREE.Vector3()), c = box.getCenter(new THREE.Vector3());
  const inner = new THREE.Group(); g.children.slice().forEach((ch) => inner.add(ch)); inner.position.copy(c).multiplyScalar(-1);
  const out = new THREE.Group(); out.add(inner); out.scale.setScalar(size / Math.max(sz.x, sz.y, sz.z)); out.userData = { name, label: ORGANS[name]?.label || name.toUpperCase() };
  return out;
}
