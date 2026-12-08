// Props: a catalogue of real 3D objects (Poly Haven, CC0: no credit needed) that scripts name in plain words.
//   node tools/props_fetch.mjs --script        downloads every prop script.json needs into the shared library (props/ → E:/Youtube/Claude/tools/props)
//   node tools/props_fetch.mjs mug sofa        or by name;  --all  the whole catalogue;  --list  names + words
// In script.json:
//   "stage": { "kitchen": { "hero": {...}, "props": [ { "name": "kettle", "at": [0.4, 0.92, -1.1], "ry": 30 } ] } }   placed in that set
//   act beat: { "who": "hero", "do": "carry", "on": "coffee", "hold": "mug" }   the prop appears in the hand from that beat
//             { "who": "hero", "do": "idle", "on": "down", "hold": "" }      hands empty again
// In code: await preloadProps(names) once (main.js does it from script.json), then prop(name) gives a fresh copy (sync).
// propsIn(text) → catalogue names whose words appear in a sentence (tools/props_fetch.mjs --script uses it on every line).
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

import { CATALOG, BY_NAME, propsIn, ROOM_PROPS } from './propcat.js';
export { CATALOG, BY_NAME, propsIn, ROOM_PROPS };

// ── small things built in code (real-world size, metres) ──────────────────
const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.5, ...o });
const M = (geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); return m; };
const grp = (...ms) => { const g = new THREE.Group(); ms.forEach((m) => g.add(m)); return g; };
const lathe = (pts, mat, seg = 32) => new THREE.Mesh(new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg), mat);
const CODE = {
  mug: () => { const w = std('#E9E4DA', { roughness: 0.35 });
    const body = lathe([[0, 0], [0.04, 0], [0.042, 0.004], [0.042, 0.095], [0.038, 0.095], [0.038, 0.008], [0, 0.008]], w);
    const coffee = M(new THREE.CircleGeometry(0.038, 24), std('#3B2416', { roughness: 0.2 }), 0, 0.08, 0); coffee.rotation.x = -Math.PI / 2;
    const handle = M(new THREE.TorusGeometry(0.026, 0.007, 10, 20, Math.PI), w, 0.042, 0.05, 0); handle.rotation.z = -Math.PI / 2;
    return grp(body, coffee, handle); },
  phone: () => { const g = grp(M(new THREE.BoxGeometry(0.072, 0.152, 0.008), std('#1B1D22', { roughness: 0.3, metalness: 0.4 })),
    M(new THREE.PlaneGeometry(0.066, 0.144), new THREE.MeshBasicMaterial({ color: '#8FB8E8' }), 0, 0, 0.0042)); return g; },
  glass: () => grp(lathe([[0, 0], [0.032, 0], [0.036, 0.12], [0.034, 0.12], [0.03, 0.006], [0, 0.006]], std('#D8EEF5', { transparent: true, opacity: 0.35, roughness: 0.05 })),
    lathe([[0, 0.006], [0.03, 0.006], [0.0335, 0.09], [0, 0.09]], std('#9ED3EA', { transparent: true, opacity: 0.45, roughness: 0.05 }))),
  plate: () => lathe([[0, 0], [0.08, 0], [0.12, 0.012], [0.13, 0.02], [0.125, 0.022], [0.08, 0.008], [0, 0.008]], std('#F4F1EA', { roughness: 0.3 }), 40),
  donut: () => { const d = M(new THREE.TorusGeometry(0.035, 0.018, 16, 28), std('#C98A4B', { roughness: 0.7 })), i = M(new THREE.TorusGeometry(0.035, 0.0185, 16, 28, Math.PI * 2), std('#F28DB5', { roughness: 0.4 }), 0, 0.004, 0);
    i.scale.set(1, 1, 0.7); d.rotation.x = i.rotation.x = -Math.PI / 2; return grp(d, i); },
  burger: () => { const bun = std('#C9853E', { roughness: 0.6 });
    const top = M(new THREE.SphereGeometry(0.055, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), bun, 0, 0.055, 0); top.scale.y = 0.7;
    return grp(M(new THREE.CylinderGeometry(0.055, 0.053, 0.018, 24), bun, 0, 0.009, 0), M(new THREE.CylinderGeometry(0.058, 0.058, 0.016, 24), std('#4A2A1A', { roughness: 0.8 }), 0, 0.026, 0),
      M(new THREE.CylinderGeometry(0.06, 0.06, 0.004, 24), std('#F2C230'), 0, 0.036, 0), M(new THREE.CylinderGeometry(0.062, 0.062, 0.006, 24), std('#5FA84A'), 0, 0.042, 0),
      M(new THREE.CylinderGeometry(0.055, 0.055, 0.01, 24), bun, 0, 0.05, 0), top); },
  pizza: () => { const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(-0.06, 0.16); s.quadraticCurveTo(0, 0.18, 0.06, 0.16); s.lineTo(0, 0);
    const base = M(new THREE.ExtrudeGeometry(s, { depth: 0.008, bevelEnabled: false }), std('#E8B04B', { roughness: 0.7 })); base.rotation.x = -Math.PI / 2;
    const g = grp(base); for (const [x, z] of [[0, -0.06], [-0.02, -0.11], [0.025, -0.12]]) g.add(M(new THREE.CylinderGeometry(0.013, 0.013, 0.003, 16), std('#B0322A'), x, 0.01, z));
    const crust = M(new THREE.CylinderGeometry(0.011, 0.011, 0.13, 12), std('#C17F35', { roughness: 0.8 }), 0, 0.009, -0.163); crust.rotation.z = Math.PI / 2; g.add(crust);   // the crust edge
    return g; },
  book: () => grp(M(new THREE.BoxGeometry(0.15, 0.03, 0.22), std('#2F5C8A', { roughness: 0.6 })), M(new THREE.BoxGeometry(0.142, 0.026, 0.214), std('#F1ECDF', { roughness: 0.9 }), 0.005, 0, 0)),
  money: () => { const g = new THREE.Group(); for (let i = 0; i < 5; i++) { const b = M(new THREE.BoxGeometry(0.156, 0.0015, 0.066), std('#7FB07A', { roughness: 0.9 }), (i % 2) * 0.004, i * 0.0016, i * 0.003); b.rotation.y = (i - 2) * 0.05; g.add(b); } return g; },
  bottle: () => grp(lathe([[0, 0], [0.033, 0], [0.034, 0.16], [0.02, 0.2], [0.014, 0.215], [0, 0.215]], std('#BFE3F2', { transparent: true, opacity: 0.5, roughness: 0.1 })),
    M(new THREE.CylinderGeometry(0.015, 0.015, 0.018, 16), std('#2C7BD6'), 0, 0.222, 0), M(new THREE.CylinderGeometry(0.0345, 0.0345, 0.06, 24, 1, true), std('#2C7BD6', { side: THREE.DoubleSide }), 0, 0.1, 0)),
  tv: () => { const g = new THREE.Group(), blk = std('#141619', 0.35, { metalness: 0.3 });     // a flat TV on its foot, screen faces +z
    g.add(M(new THREE.BoxGeometry(1.24, 0.72, 0.045), blk, 0, 0.47, 0), M(new THREE.BoxGeometry(0.36, 0.02, 0.2), blk, 0, 0.01, 0), M(new THREE.BoxGeometry(0.06, 0.1, 0.04), blk, 0, 0.07, 0));
    const scr = M(new THREE.PlaneGeometry(1.19, 0.67), new THREE.MeshStandardMaterial({ color: '#000', emissive: '#fff', emissiveIntensity: 0.8, roughness: 0.25,
      emissiveMap: canvasTex(480, 270, (c, w, h) => { const gr = c.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#2E6F9E'); gr.addColorStop(1, '#E0A458'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
        c.fillStyle = 'rgba(255,255,255,0.85)'; c.beginPath(); c.arc(w * 0.62, h * 0.42, h * 0.16, 0, 7); c.fill(); c.fillStyle = '#1F3B2E'; c.fillRect(0, h * 0.72, w, h * 0.28); }) }), 0, 0.47, 0.024);
    scr.userData.screen = true; g.add(scr); return g; },
  fridge: () => { const g = new THREE.Group(), w = std('#E6E8E8', 0.3, { metalness: 0.2 }), dk = std('#B9BDBE', 0.4, { metalness: 0.6 });
    g.add(M(new THREE.BoxGeometry(0.76, 1.84, 0.68), w, 0, 0.92, 0), M(new THREE.BoxGeometry(0.74, 0.012, 0.01), std('#9CA2A4', 0.5), 0, 1.22, 0.345));
    for (const [y, l] of [[1.5, 0.4], [0.8, 0.5]]) g.add(M(new THREE.BoxGeometry(0.025, l, 0.03), dk, 0.3, y, 0.36));
    return g; },
  toilet: () => { const wm = std('#F3F3F0', 0.2); const bowl = lathe([[0, 0], [0.15, 0], [0.17, 0.2], [0.21, 0.4], [0, 0.4]], wm); bowl.scale.z = 1.3;
    const seat = M(new THREE.TorusGeometry(0.17, 0.03, 10, 28), wm, 0, 0.42, 0.02); seat.rotation.x = -Math.PI / 2; seat.scale.y = 1.25;
    return grp(bowl, seat, M(new THREE.BoxGeometry(0.42, 0.38, 0.18), wm, 0, 0.62, -0.25), M(new THREE.BoxGeometry(0.44, 0.03, 0.2), wm, 0, 0.82, -0.25)); },
};
function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }

// ── loading ─────────────────────────────────────────────────────────────
const cache = new Map(), loader = new GLTFLoader();
export const propUrl = (c) => `props/${c.ph}/${c.ph}_1k.gltf`;
/** load these catalogue names (and Poly Haven ids) once, before buildShots */
export async function preloadProps(names, base = '') {
  const want = [...new Set(names)].map((n) => BY_NAME[n] || { name: n, ph: n }).filter((c) => !cache.has(c.name));
  await Promise.all(want.map(async (c) => {
    try {
      const root = c.ph.startsWith('@') ? CODE[c.ph.slice(1)]() : (await loader.loadAsync(base + propUrl(c))).scene;
      root.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; for (const m of [].concat(o.material)) if (m.map) m.map.anisotropy = 4; } });
      const box = new THREE.Box3().setFromObject(root); root.userData.size = box.getSize(new THREE.Vector3()); root.userData.min = box.min.clone();
      cache.set(c.name, root);
    } catch (e) { console.warn(`prop "${c.name}" (${c.ph}) not loaded: run node tools/props_fetch.mjs ${c.name}`, e); }
  }));
}
/** a fresh copy of a loaded prop, standing on y = 0, centred in x/z (null when it isn't loaded) */
export function prop(name, { h, w } = {}) {
  const src = cache.get(name); if (!src) { console.warn(`prop "${name}" not preloaded`); return null; }
  const inner = src.clone(true), s = src.userData.size, m = src.userData.min, g = new THREE.Group();
  inner.position.set(-(m.x + s.x / 2), -m.y, -(m.z + s.z / 2)); g.add(inner);
  const f = !h && !w ? BY_NAME[name]?.fit || {} : {}; h ??= f.h; w ??= f.w;          // catalogue size fixes for odd-scale models
  const k = h ? h / s.y : w ? w / Math.max(s.x, s.z) : 1; g.scale.setScalar(k); g.userData = { name, size: s.clone().multiplyScalar(k) };
  return g;
}
/** put a prop in a scene: at [x, y, z] (y = the surface it stands on), ry degrees */
export function place(scene, name, at, ry = 0, opts = {}) {
  const g = prop(name, opts); if (!g) return null;
  g.position.set(at[0], at[1] ?? 0, at[2]); g.rotation.y = (ry * Math.PI) / 180; scene.add(g); return g;
}
/** a prop sized to be held (longest side ~len m), its centre in the hand */
export function handProp(name, len = 0.16) {
  const src = cache.get(name); if (!src) return null;
  const s = src.userData.size, g = prop(name, { h: (len / Math.max(s.x, s.y, s.z)) * s.y });
  g.children[0].position.y -= s.y / 2; return g;
}
