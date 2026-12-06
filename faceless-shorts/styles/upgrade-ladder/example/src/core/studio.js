// Upgrade Ladder 3D: the world. A seamless light grey-blue studio (the floor fades into the backdrop through fog),
// soft white key light that follows the subject, matte "museum model" materials, and simple props
// (logs, cobblestones, a stone, a hedge, a ramp). Everything is built from three.js primitives + canvas textures.
import * as THREE from 'three';
import { lightRig } from './engine.js';

export const PAL = {
  bg: '#A9B6C0', floor: '#AFBBC4', lane: '#A3AFB9',
  wood: '#B9774A', woodDark: '#7E4A2C', woodLight: '#DDA46C', bark: '#6B4A33',
  iron: '#4F555C', steel: '#A7AFB8', chrome: '#E3E8EC', rubber: '#26282C', black: '#1C1E22',
  paint: '#2E6DB4', paintRed: '#C9473B', cream: '#EFE6D2', brass: '#C9A04A', leather: '#5A3A26',
  mann: '#E3A84E', mannJoint: '#C98C38',
  stone: '#8D9296', cobble: '#A3A6A4', hedge: '#4E8F4F', hedgeDark: '#3A713E',
  glowBlue: '#4FC3F7', glowOrange: '#FF9A3C', glowGreen: '#6BE38A', red: '#E5484D',
};

const cache = new Map();
/** matte material (cached by colour + options) */
export function mat(hex, o = {}) {
  const k = hex + JSON.stringify(o); if (cache.has(k)) return cache.get(k);
  const m = new THREE.MeshStandardMaterial({ color: hex, roughness: 0.62, metalness: 0, ...o }); cache.set(k, m); return m;
}
export const metal = (hex, rough = 0.35) => mat(hex, { metalness: 0.85, roughness: rough });
export const glow = (hex, k = 2.2) => mat(hex, { emissive: hex, emissiveIntensity: k, roughness: 0.4 });

/** a canvas texture */
export function canvasTex(w, h, paint) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; paint(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
let _rings = null, _bark = null;
/** tree-ring end grain (log ends, wheel slices) */
export function ringsTex() {
  return _rings ||= canvasTex(512, 512, (g, w) => {
    const r0 = w / 2; g.fillStyle = PAL.woodLight; g.fillRect(0, 0, w, w);
    for (let r = r0; r > 4; r -= 9 + Math.sin(r * 0.37) * 4) {
      g.beginPath(); for (let a = 0; a <= 64; a++) { const th = a / 64 * Math.PI * 2, rr = r * (1 + 0.025 * Math.sin(th * 3 + r * 0.1)); g.lineTo(r0 + Math.cos(th) * rr, r0 + Math.sin(th) * rr); }
      g.strokeStyle = `rgba(140,85,45,${0.35 + 0.25 * Math.sin(r)})`; g.lineWidth = 2.5; g.stroke();
    }
    g.beginPath(); g.arc(r0, r0, r0 - 10, 0, 7); g.lineWidth = 22; g.strokeStyle = PAL.bark; g.stroke();
    g.beginPath(); g.moveTo(r0, r0); g.lineTo(r0 + r0 * 0.55, r0 - r0 * 0.2); g.strokeStyle = 'rgba(90,55,30,0.5)'; g.lineWidth = 3; g.stroke(); // a crack
  });
}
export function barkTex() {
  return _bark ||= canvasTex(512, 256, (g, w, h) => {
    g.fillStyle = PAL.bark; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 140; i++) { const x = (i * 97.3) % w, y = (i * 53.7) % h; g.fillStyle = i % 2 ? 'rgba(40,25,15,0.35)' : 'rgba(150,110,80,0.25)'; g.fillRect(x, y, 3 + (i % 5), 30 + (i % 7) * 8); }
  });
}
const woodSide = () => mat(PAL.bark, { map: barkTex(), roughness: 0.85 });
const woodEnd = () => mat('#FFFFFF', { map: ringsTex(), roughness: 0.8 });

/** the studio scene. Returns { scene, follow(x, z), key } : follow() keeps the shadow light over the subject */
export function studio(E, { bg = PAL.bg, floor = PAL.floor, lane = true } = {}) {
  const scene = new THREE.Scene(); scene.background = new THREE.Color(bg); scene.fog = new THREE.Fog(bg, 7, 26); scene.environment = E.envMap;
  scene.environmentIntensity = 0.3;
  const f = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), mat(floor, { roughness: 0.95 })); f.rotation.x = -Math.PI / 2; f.receiveShadow = true; scene.add(f);
  if (lane) { const l = new THREE.Mesh(new THREE.PlaneGeometry(400, 1.6), mat(PAL.lane, { roughness: 0.95 })); l.rotation.x = -Math.PI / 2; l.position.y = 0.002; l.receiveShadow = true; scene.add(l); }
  const R = lightRig(scene, { key: '#FFFFFF', keyI: 2.2, keyPos: [2.5, 6, 4], rimCol: '#E4EEFF', rimI: 1.1, sky: '#EEF3F7', ground: '#7F8A93', hemiI: 0.55, shadowBox: 3.2, target: [0, 0.6, 0] });
  const follow = (x = 0, z = 0) => { R.key.position.set(x + 2.5, 6, z + 4); R.key.target.position.set(x, 0.6, z); R.rim.position.set(x - 3, 3, z - 3); };
  return { scene, follow, key: R.key };
}

// ---------- props ----------
/** a log lying along z (axis across the lane), radius r, length len */
export function log(r = 0.16, len = 1.1) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 1.03, len, 40, 1), [woodSide(), woodEnd(), woodEnd()]);
  m.rotation.x = Math.PI / 2; m.castShadow = m.receiveShadow = true; const g = new THREE.Group(); g.add(m); g.userData.r = r; return g;
}
/** a plank (seat for the log ride) */
export function plank(l = 1.5, w = 0.42, t = 0.05) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(l, t, w), mat(PAL.wood, { roughness: 0.8 })); m.castShadow = m.receiveShadow = true; return m;
}
/** a patch of cobblestones from x0 to x1 */
export function cobbles(x0, x1, w = 1.6) {
  const g = new THREE.Group(), geo = new THREE.SphereGeometry(1, 14, 8), cols = ['#9EA2A1', '#A9ABA7', '#8F9493', '#B2B1AB'];
  let i = 0;
  for (let x = x0; x < x1; x += 0.2) for (let z = -w / 2; z < w / 2; z += 0.2) {
    const o = (Math.round(x / 0.2) % 2) * 0.1, s = new THREE.Mesh(geo, mat(cols[i++ % 4], { roughness: 0.9 }));
    s.scale.set(0.092, 0.035, 0.09); s.position.set(x + Math.sin(i) * 0.01, 0.012, z + o); s.castShadow = s.receiveShadow = true; g.add(s);
  }
  return g;
}
/** cobble bump height under x (used to bounce the bike): 0..0.03 */
export const cobbleBump = (x) => 0.018 * Math.abs(Math.sin(x * Math.PI / 0.2));
export function stone(s = 0.09) {
  const m = new THREE.Mesh(new THREE.DodecahedronGeometry(s, 1), mat(PAL.stone, { roughness: 0.9, flatShading: true })); m.scale.set(1.2, 0.75, 1); m.position.y = s * 0.6; m.castShadow = true; return m;
}
export function hedge(len = 2.4) {
  const g = new THREE.Group(), geo = new THREE.SphereGeometry(1, 20, 14);
  for (let i = 0; i < 18; i++) { const b = new THREE.Mesh(geo, mat(i % 3 ? PAL.hedge : PAL.hedgeDark, { roughness: 0.95 })); const s = 0.28 + (i * 37 % 10) / 50; b.scale.set(s, s * 0.95, s); b.position.set(-len / 2 + (i / 17) * len, 0.3 + (i % 4) * 0.06, ((i * 13) % 5 - 2) * 0.06); b.castShadow = b.receiveShadow = true; g.add(b); }
  return g;
}
/** a ramp rising along +x from x0 at `deg` degrees; returns { group, h(x) height at x, deg } */
export function ramp(x0, deg = 9, len = 30, w = 2.4) {
  const a = THREE.MathUtils.degToRad(deg), g = new THREE.Group();
  const m = new THREE.Mesh(new THREE.BoxGeometry(len, 0.2, w), mat(PAL.lane, { roughness: 0.95 })); m.castShadow = false; m.receiveShadow = true;
  m.rotation.z = a; m.position.set(x0 + Math.cos(a) * len / 2, Math.sin(a) * len / 2 - 0.1 / Math.cos(a), 0); g.add(m);
  return { group: g, deg, h: (x) => (x <= x0 ? 0 : Math.tan(a) * (x - x0)) };
}
/** dashed line in 3D (trajectories, measuring) */
export function dashed(points, col = '#FFFFFF') {
  const geo = new THREE.BufferGeometry().setFromPoints(points), l = new THREE.Line(geo, new THREE.LineDashedMaterial({ color: col, dashSize: 0.06, gapSize: 0.05 }));
  l.computeLineDistances(); return l;
}
