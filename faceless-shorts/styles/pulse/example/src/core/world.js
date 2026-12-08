// World kit: procedural textures + outdoor pieces (sky, trees, buildings, street) + the lived-in living room.
// Everything is drawn in code (canvas textures, primitives, SDF): no downloaded models or images.
//   livingRoom(E) -> { scene, glass, lights, update }  (same handles as the old apartment: table + glass at the same spot)
import * as THREE from 'three';
import { rbox, smin, capsule, mesh } from './sdf.js';
import { SHADOW } from './engine.js';

export const rand = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const std = (color, rough = 0.7, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: rough, ...extra });
export const shadowed = (m) => { m.castShadow = true; m.receiveShadow = true; return m; };
export function tex(w, h, draw, rep = [1, 1], srgb = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); t.anisotropy = 8; return t;
}
export const box = (w, h, d, mat, x, y, z, parent) => { const m = shadowed(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat)); m.position.set(x, y, z); parent?.add(m); return m; };
export const shade = (hex, k) => { const c = new THREE.Color(hex); c.offsetHSL(0, 0, k); return '#' + c.getHexString(); };

// ───────── textures ─────────
/** oak planks: { map, bump } ; one texture tile = 2 m */
export function planks(base = '#9A6B42') {
  const draw = (bump) => (g, w, h) => {
    const rows = 8, ph = h / rows; g.fillStyle = bump ? '#808080' : base; g.fillRect(0, 0, w, h);
    for (let r = 0; r < rows; r++) {
      let x = -rand(r * 3.1) * w; const pl = w * 0.62;
      while (x < w) {
        const k = rand(r * 17 + Math.floor(x)) - 0.5;
        if (!bump) { g.fillStyle = shade(base, k * 0.09); g.fillRect(x, r * ph, pl, ph); }
        // grain
        for (let i = 0; i < 26; i++) {
          const y = r * ph + rand(i * 7 + r * 31 + x) * ph; g.strokeStyle = bump ? `rgba(60,60,60,${0.25})` : `rgba(60,34,16,${0.05 + rand(i + x) * 0.08})`;
          g.lineWidth = 0.6 + rand(i * 3 + x) * 1.6; g.beginPath(); g.moveTo(x, y);
          for (let s = 0; s <= 12; s++) g.lineTo(x + (pl * s) / 12, y + Math.sin(s * 0.9 + i + r) * 1.6);
          g.stroke();
        }
        if (!bump && rand(x * 0.3 + r) > 0.6) { g.fillStyle = 'rgba(70,40,20,0.18)'; g.beginPath(); g.ellipse(x + pl * rand(r + x), r * ph + ph / 2, 9, 4, 0, 0, 7); g.fill(); }
        g.fillStyle = bump ? '#202020' : 'rgba(40,22,10,0.55)'; g.fillRect(x, r * ph, 2, ph); x += pl;
      }
      g.fillStyle = bump ? '#202020' : 'rgba(40,22,10,0.6)'; g.fillRect(0, r * ph, w, 2);
    }
  };
  return { map: tex(1024, 1024, draw(false)), bump: tex(1024, 1024, draw(true), [1, 1], false) };
}
/** red brick with mortar: { map, bump } ; one tile = 1.2 m */
export function bricks(base = '#9C5038') {
  const draw = (bump) => (g, w, h) => {
    const rows = 16, bh = h / rows, bw = w / 4; g.fillStyle = bump ? '#202020' : '#BDB3A6'; g.fillRect(0, 0, w, h);
    for (let r = 0; r < rows; r++) for (let c = -1; c < 5; c++) {
      const x = c * bw + (r % 2 ? bw / 2 : 0), k = rand(r * 9.7 + c * 3.3);
      g.fillStyle = bump ? `rgb(${170 + k * 60},${170 + k * 60},${170 + k * 60})` : shade(base, (k - 0.5) * 0.16 + (rand(r + c * 7) > 0.85 ? -0.08 : 0));
      g.fillRect(x + 3, r * bh + 3, bw - 6, bh - 6);
      if (!bump) for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(${rand(i + k) > 0.5 ? '255,230,210' : '40,20,10'},0.08)`; g.fillRect(x + 3 + rand(i * 3 + k) * (bw - 8), r * bh + 3 + rand(i * 5 + k) * (bh - 8), 3, 2); }
    }
  };
  return { map: tex(1024, 1024, draw(false)), bump: tex(1024, 1024, draw(true), [1, 1], false) };
}
/** soft painted plaster (subtle mottling) */
export function plaster(base) {
  return tex(512, 512, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) { const k = rand(i * 1.37); g.fillStyle = `rgba(${k > 0.5 ? '255,255,255' : '0,0,0'},0.01)`; g.beginPath(); g.arc(rand(i * 2.1) * w, rand(i * 3.3) * h, 6 + rand(i) * 30, 0, 7); g.fill(); }
  });
}
/** sky dome texture: deep blue top -> hazy warm horizon */
function skyTex() { return tex(8, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#5D93CF'); gr.addColorStop(0.38, '#9CC3E6'); gr.addColorStop(0.5, '#E8EEF0'); gr.addColorStop(0.52, '#C9D3C8'); gr.addColorStop(1, '#8A9A84'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }); }
/** building facade: wall colour + a grid of windows (some lit) */
export function facade(base, seed) {
  return tex(256, 512, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    const cols = 4, rows = 8, cw = w / cols, rh = h / rows;
    for (let r = 0; r < rows; r++) {
      g.fillStyle = shade(base, -0.05); g.fillRect(0, r * rh + rh - 6, w, 4);
      for (let c = 0; c < cols; c++) {
        const k = rand(seed * 13 + r * 5 + c);
        g.fillStyle = k > 0.88 ? '#F2D79A' : k > 0.4 ? '#3E5468' : '#55707F'; g.fillRect(c * cw + cw * 0.2, r * rh + rh * 0.18, cw * 0.6, rh * 0.58);
        g.fillStyle = 'rgba(255,255,255,0.18)'; g.fillRect(c * cw + cw * 0.2, r * rh + rh * 0.18, cw * 0.6, 3);
        g.fillStyle = shade(base, 0.06); g.fillRect(c * cw + cw * 0.16, r * rh + rh * 0.76, cw * 0.68, 5);
      }
    }
  });
}

// ───────── outdoor pieces ─────────
export function skyDome(scene) {
  const s = new THREE.Mesh(new THREE.SphereGeometry(90, 32, 16), new THREE.MeshBasicMaterial({ map: skyTex(), side: THREE.BackSide, fog: false, depthWrite: false }));
  s.renderOrder = -1; scene.add(s); return s;
}
/** a leafy tree; size ≈ height in metres */
export function tree(seed = 1, size = 6, leaf = '#4F7F3E') {
  const g = new THREE.Group();
  const trunk = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(size * 0.025, size * 0.04, size * 0.5, 10), std('#5A4130', 0.9))); trunk.position.y = size * 0.25; g.add(trunk);
  const n = 22 + Math.floor(rand(seed) * 6);
  for (let i = 0; i < n; i++) {
    const geo = new THREE.SphereGeometry(size * (0.11 + rand(seed + i) * 0.07), 24, 16), p = geo.attributes.position;
    for (let v = 0; v < p.count; v++) { const x = p.getX(v), y = p.getY(v), z = p.getZ(v), k = 1 + 0.07 * Math.sin(x * 11 + seed) * Math.cos(y * 9 + i) + 0.05 * Math.sin(z * 17 + x * 5) + 0.03 * Math.sin(y * 31 + z * 23); p.setXYZ(v, x * k, y * k, z * k); }
    geo.computeVertexNormals();
    const a = i * 2.4 + seed, r = size * 0.26 * Math.sqrt(rand(seed * 3 + i));
    const m = shadowed(new THREE.Mesh(geo, std(shade(leaf, (rand(seed * 7 + i) - 0.5) * 0.1), 0.85)));
    m.position.set(Math.cos(a) * r, size * (0.6 + rand(seed * 5 + i) * 0.28), Math.sin(a) * r); m.scale.y = 0.85; g.add(m);
  }
  return g;
}
/** street view seen through a window on the -z side: lawn, hedge, trees, road, buildings across. y = 0 at the room floor. */
export function outdoors(scene, { z0 = -2.6, floorY = 0 } = {}) {
  const g = new THREE.Group(); g.position.y = floorY; scene.add(g);
  const grass = tex(256, 256, (c, w, h) => { c.fillStyle = '#6E8F4E'; c.fillRect(0, 0, w, h); for (let i = 0; i < 3000; i++) { c.fillStyle = `rgba(${rand(i) > 0.5 ? '140,170,90' : '60,90,40'},0.35)`; c.fillRect(rand(i * 2.3) * w, rand(i * 3.7) * h, 2, 3); } }, [20, 6]);
  const lawn = new THREE.Mesh(new THREE.PlaneGeometry(60, 12), std('#fff', 0.95, { map: grass })); lawn.rotation.x = -Math.PI / 2; lawn.position.set(0, -0.05, z0 - 6); lawn.receiveShadow = true; g.add(lawn);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(80, 8), std('#4A4D52', 0.9)); road.rotation.x = -Math.PI / 2; road.position.set(0, -0.04, z0 - 16); road.receiveShadow = true; g.add(road);
  for (let i = -12; i < 12; i++) box(1.6, 0.01, 0.15, std('#E8E2CC', 0.6), i * 3.4, -0.03, z0 - 16, g);
  box(80, 0.15, 3, std('#B9B3A8', 0.9), 0, 0.02, z0 - 21.5, g); box(80, 0.15, 2, std('#B9B3A8', 0.9), 0, 0.02, z0 - 11, g);
  // hedge + trees just outside the window
  for (let i = 0; i < 14; i++) { const b = tree(40 + i, 1.6, '#3F6A34'); b.children[0].visible = false; b.position.set(-14 + i * 2.1 + rand(i) * 0.6, -0.7, z0 - 3.6 - rand(i * 3) * 0.8); g.add(b); }
  [[-5.5, -6, 8, 1], [1.8, -6.5, 5.2, 2], [7.5, -7, 8.5, 3], [-11, -8, 9, 4], [13, -7, 8, 5], [-2, -23, 8, 6], [6, -23.5, 9, 7], [14, -23, 8, 8]].forEach(([x, z, s, sd]) => { const t = tree(sd, s, ['#4F7F3E', '#5E8A3A', '#466F3A'][sd % 3]); t.position.set(x, 0, z0 + z); t.rotation.y = sd; g.add(t); });
  // buildings across the street
  [['#D9CBB4', 9], ['#B9785C', 14], ['#E3DED3', 11], ['#8FA3A8', 18], ['#C9A27A', 10], ['#A8B39A', 13], ['#DCC7A0', 16], ['#9E6E58', 12]].forEach(([c, hgt], i) => {
    const w = 6 + rand(i * 4) * 3, x = -22 + i * 6.4 + rand(i) * 1.2, f = facade(c, i); f.repeat.set(Math.round(w / 3), Math.round(hgt / 3.2));
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, hgt, 8), [std(c, 0.9), std(c, 0.9), std(shade(c, 0.05), 0.9), std(c, 0.9), std('#fff', 0.85, { map: f }), std(c, 0.9)]);
    b.position.set(x, hgt / 2, z0 - 28 - rand(i * 9) * 3); b.receiveShadow = true; g.add(b);
  });
  return g;
}

// ───────── furniture ─────────
export const sdfMesh = (f, b, step, mat) => shadowed(new THREE.Mesh(mesh(f, b, step), mat));
export function curtain(w, h, color) {
  const geo = new THREE.PlaneGeometry(w, h, 48, 4), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin((p.getX(i) / w) * Math.PI * 9) * 0.035);
  geo.computeVertexNormals();
  return shadowed(new THREE.Mesh(geo, std(color, 0.95, { side: THREE.DoubleSide })));
}
export function frameArt(w, h, paint, frameCol = '#3A2A1E') {
  const g = new THREE.Group();
  box(w + 0.06, h + 0.06, 0.03, std(frameCol, 0.5), 0, 0, 0, g);
  const art = new THREE.Mesh(new THREE.PlaneGeometry(w, h), std('#fff', 0.8, { map: tex(512, Math.round(512 * h / w), paint) })); art.position.z = 0.017; g.add(art);
  return g;
}
export function plant(seed, height = 1.4) {
  const g = new THREE.Group();
  const pot = sdfMesh((p) => capsule(p, [0, 0, 0], [0, 0.26, 0], 0.17, 0.2), [[-0.24, -0.2, -0.24], [0.24, 0.48, 0.24]], 0.015, std('#D8CFC2', 0.55)); pot.position.y = 0.17; g.add(pot);
  const soil = new THREE.Mesh(new THREE.CircleGeometry(0.19, 24), std('#3B2B20', 1)); soil.rotation.x = -Math.PI / 2; soil.position.y = 0.6; g.add(soil);
  const leafM = std('#3E7A44', 0.55, { side: THREE.DoubleSide }), stemM = std('#4E6A3A', 0.8);
  for (let i = 0; i < 26; i++) {
    const a = i * 2.39 + seed, y = 0.6 + (i / 26) * (height - 0.5), r = 0.05 + rand(i + seed) * 0.28;
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.008, y - 0.55, 5), stemM); stem.position.set(Math.cos(a) * r * 0.4, 0.55 + (y - 0.55) / 2, Math.sin(a) * r * 0.4); g.add(stem);
    const lf = shadowed(new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 8), leafM)); lf.scale.set(0.75, 0.12, 1.25);
    lf.position.set(Math.cos(a) * r, y, Math.sin(a) * r); lf.rotation.set(0.5 * Math.sin(i), -a, 0.35); g.add(lf);
  }
  return g;
}

// ───────── the living room ─────────
/** a lived-in living room facing a sunny street: back wall z=-2.3 with a big window, brick wall x=-2.7, wall x=3.2. */
export function livingRoom(E, { waterGlass }) {
  E.renderer.localClippingEnabled = true;
  const scene = new THREE.Scene(); scene.environment = E.envMap; scene.environmentIntensity = 0.28;
  scene.background = new THREE.Color('#9CC3E6'); scene.fog = new THREE.Fog('#C8D8E2', 18, 75);
  skyDome(scene); outdoors(scene, { floorY: -4.2 });  // second-floor flat: we look down at the street
  const RX0 = -2.7, RX1 = 3.2, BZ = -2.3, RH = 2.85, FZ = 9.5, WX0 = 0.3, WX1 = 2.4, WY0 = 0.45, WY1 = 2.55;
  // floor + ceiling
  const P = planks(); [P.map, P.bump].forEach((t) => t.repeat.set(3.5, 6));
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(RX1 - RX0, FZ - BZ), std('#fff', 0.55, { map: P.map, bumpMap: P.bump, bumpScale: 1.2 }));
  floor.rotation.x = -Math.PI / 2; floor.position.set((RX0 + RX1) / 2, 0, (BZ + FZ) / 2); floor.receiveShadow = true; scene.add(floor);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(RX1 - RX0, FZ - BZ), std('#EFE8DC', 0.95)); ceil.rotation.x = Math.PI / 2; ceil.position.set((RX0 + RX1) / 2, RH, (BZ + FZ) / 2); ceil.receiveShadow = true; scene.add(ceil);
  // back wall (sage, with a window hole), built from four pieces so the sun only gets in through the glass
  const sage = std('#fff', 0.92, { map: plaster('#7F9784') }), T = 0.2, bz = BZ - T / 2;
  box(WX0 - RX0, RH, T, sage, (RX0 + WX0) / 2, RH / 2, bz, scene); box(RX1 - WX1, RH, T, sage, (WX1 + RX1) / 2, RH / 2, bz, scene);
  box(WX1 - WX0, WY0, T, sage, (WX0 + WX1) / 2, WY0 / 2, bz, scene); box(WX1 - WX0, RH - WY1, T, sage, (WX0 + WX1) / 2, (RH + WY1) / 2, bz, scene);
  // brick wall (left) + warm plaster wall (right)
  const B = bricks(); [B.map, B.bump].forEach((t) => t.repeat.set((FZ - BZ) / 1.2, RH / 1.2));
  const brick = new THREE.Mesh(new THREE.BoxGeometry(T, RH, FZ - BZ), std('#fff', 0.9, { map: B.map, bumpMap: B.bump, bumpScale: 2 })); brick.position.set(RX0 - T / 2, RH / 2, (BZ + FZ) / 2); shadowed(brick); scene.add(brick);
  box(T, RH, FZ - BZ, std('#fff', 0.92, { map: plaster('#CDBDA6') }), RX1 + T / 2, RH / 2, (BZ + FZ) / 2, scene);
  // skirting + crown
  const trim = std('#F2EEE6', 0.5);
  box(WX0 - RX0, 0.1, 0.02, trim, (RX0 + WX0) / 2, 0.05, BZ + 0.01, scene); box(RX1 - WX1, 0.1, 0.02, trim, (WX1 + RX1) / 2, 0.05, BZ + 0.01, scene);
  box(0.02, 0.1, FZ - BZ, trim, RX1 - 0.01, 0.05, (BZ + FZ) / 2, scene);
  box(RX1 - RX0, 0.06, 0.05, trim, (RX0 + RX1) / 2, RH - 0.03, BZ + 0.025, scene);
  // window: frame, sill, mullions, faint glass
  const frM = std('#20262A', 0.35);
  for (const [w, h, x, y] of [[WX1 - WX0 + 0.08, 0.06, (WX0 + WX1) / 2, WY1], [WX1 - WX0 + 0.08, 0.06, (WX0 + WX1) / 2, WY0], [0.06, WY1 - WY0, WX0, (WY0 + WY1) / 2], [0.06, WY1 - WY0, WX1, (WY0 + WY1) / 2], [0.04, WY1 - WY0, (WX0 + WX1) / 2, (WY0 + WY1) / 2], [WX1 - WX0, 0.035, (WX0 + WX1) / 2, 1.9]]) box(w, h, 0.07, frM, x, y, BZ - 0.1, scene);
  box(WX1 - WX0 + 0.2, 0.04, 0.26, std('#EDE7DC', 0.5), (WX0 + WX1) / 2, WY0 - 0.01, BZ + 0.02, scene);
  const pane = new THREE.Mesh(new THREE.PlaneGeometry(WX1 - WX0, WY1 - WY0), new THREE.MeshPhysicalMaterial({ color: '#DDEFF8', roughness: 0.02, transparent: true, opacity: 0.08, depthWrite: false, envMapIntensity: 1.5 })); pane.position.set((WX0 + WX1) / 2, (WY0 + WY1) / 2, BZ - 0.1); scene.add(pane);
  // curtains + rod
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, WX1 - WX0 + 0.9, 8), std('#2A2A2A', 0.3)); rod.rotation.z = Math.PI / 2; rod.position.set((WX0 + WX1) / 2, WY1 + 0.15, BZ + 0.12); scene.add(rod);
  [WX0 - 0.2, WX1 + 0.2].forEach((x) => { const c = curtain(0.42, WY1 + 0.1, '#CFC2AA'); c.position.set(x, (WY1 + 0.1) / 2 + 0.05, BZ + 0.1); scene.add(c); });
  // sofa with cushions + throw pillows (terracotta)
  const sofaM = std('#A9634C', 0.92);
  const sofa = sdfMesh((p) => smin(smin(rbox(p, [0, 0.22, 0], [0.9, 0.2, 0.38], 0.1), rbox(p, [0, 0.55, -0.3], [0.9, 0.28, 0.1], 0.09), 0.05), Math.min(rbox(p, [-0.86, 0.38, 0], [0.09, 0.16, 0.38], 0.08), rbox(p, [0.86, 0.38, 0], [0.09, 0.16, 0.38], 0.08)), 0.04), [[-1.05, -0.02, -0.5], [1.05, 0.88, 0.5]], 0.022, sofaM);
  const sofaG = new THREE.Group(); sofaG.add(sofa); sofaG.position.set(-1.55, 0, -1.6); sofaG.rotation.y = 0.35; scene.add(sofaG);
  [['#E0B04A', -0.55], ['#E9E1D0', 0.6]].forEach(([c, x], i) => { const pl = sdfMesh((p) => rbox(p, [0, 0, 0], [0.18, 0.16, 0.05], 0.05), [[-0.26, -0.24, -0.12], [0.26, 0.24, 0.12]], 0.02, std(c, 0.95)); pl.position.set(x, 0.62, -0.17); pl.rotation.set(-0.25, 0, i ? -0.15 : 0.18); sofaG.add(pl); });
  // floor lamp in the corner (warm glow)
  const lampG = new THREE.Group(); lampG.position.set(-2.38, 0, -2.0); scene.add(lampG);
  box(0.28, 0.02, 0.28, std('#1E1E1E', 0.4), 0, 0.01, 0, lampG);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1.5, 8), std('#1E1E1E', 0.3)); pole.position.y = 0.75; lampG.add(pole);
  const lshade = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 0.3, 32, 1, true), std('#F1E4C8', 0.8, { side: THREE.DoubleSide, emissive: '#FFC27A', emissiveIntensity: 0.55 }))); lshade.position.y = 1.55; lampG.add(lshade);
  const lampLight = new THREE.PointLight('#FFB86B', 2.2, 4.5, 2); lampLight.position.set(0, 1.45, 0.05); lampG.add(lampLight);
  // wall art above the sofa + small one by the shelf
  const art1 = frameArt(0.95, 0.65, (g, w, h) => { g.fillStyle = '#EDE3D0'; g.fillRect(0, 0, w, h); g.fillStyle = '#D8704A'; g.beginPath(); g.arc(w * 0.68, h * 0.38, h * 0.2, 0, 7); g.fill(); g.fillStyle = '#3E6E6A'; g.beginPath(); g.moveTo(0, h); g.lineTo(w * 0.3, h * 0.45); g.lineTo(w * 0.55, h * 0.75); g.lineTo(w * 0.8, h * 0.5); g.lineTo(w, h * 0.7); g.lineTo(w, h); g.fill(); g.fillStyle = '#2B4A4A'; g.beginPath(); g.moveTo(0, h); g.lineTo(w * 0.45, h * 0.68); g.lineTo(w, h); g.fill(); });
  art1.position.set(-1.7, 1.62, BZ + 0.02); scene.add(art1);
  const art2 = frameArt(0.34, 0.44, (g, w, h) => { g.fillStyle = '#F3EDE2'; g.fillRect(0, 0, w, h); g.strokeStyle = '#2A2D33'; g.lineWidth = 6; g.beginPath(); g.arc(w / 2, h * 0.45, w * 0.28, 0.3, 5.6); g.stroke(); g.fillStyle = '#E0B04A'; g.fillRect(w * 0.2, h * 0.78, w * 0.6, 10); }, '#C9A27A');
  art2.position.set(-0.18, 1.95, BZ + 0.02); scene.add(art2);
  // shelves with books, plant, a credenza below
  const oak = std('#B88A5A', 0.5);
  [1.45, 1.05].forEach((y, s) => {
    box(1.0, 0.03, 0.24, oak, -0.55 + (s ? 0.1 : 0), y, BZ + 0.12, scene);
    let x = -1.0 + (s ? 0.1 : 0);
    for (let i = 0; i < 9 - s * 2; i++) { const hh = 0.17 + rand(i * 3 + s) * 0.08, ww = 0.03 + rand(i + s * 9) * 0.025; const bk = box(ww, hh, 0.17, std(['#2F5F7F', '#C9573F', '#E0B04A', '#3A4A6B', '#E8E1D2', '#5E9A50', '#7C5BA6', '#2A2D33'][(i + s * 3) % 8], 0.75), x + ww / 2, y + 0.015 + hh / 2, BZ + 0.12, scene); if (i === 6 - s) bk.rotation.z = 0.28; x += ww + 0.004; }
  });
  const vase = sdfMesh((p) => capsule(p, [0, 0, 0], [0, 0.1, 0], 0.05, 0.035), [[-0.07, -0.06, -0.07], [0.07, 0.16, 0.07]], 0.006, std('#E9E4DA', 0.4)); vase.position.set(-0.22, 1.5, BZ + 0.12); scene.add(vase);
  for (let i = 0; i < 9; i++) { const l = shadowed(new THREE.Mesh(new THREE.SphereGeometry(0.04, 12, 8), std('#4E8F5A', 0.6))); l.scale.set(0.5, 1.8, 0.35); l.position.set(-0.22 + Math.sin(i * 2.4) * 0.06, 1.7 + (i % 3) * 0.035, BZ + 0.12 + Math.cos(i * 2.4) * 0.05); l.rotation.z = Math.sin(i * 2.4) * 0.8; scene.add(l); }
  box(1.25, 0.55, 0.4, std('#8A6242', 0.55), -0.35, 0.33, BZ + 0.21, scene);
  for (let i = 0; i < 3; i++) box(0.39, 0.45, 0.01, std('#9C7250', 0.5), -0.77 + i * 0.42, 0.33, BZ + 0.415, scene);
  for (let i = 0; i < 4; i++) box(0.03, 0.06, 0.03, std('#2A2A2A', 0.4), -0.92 + (i % 2) * 1.14, 0.03, BZ + 0.08 + (i > 1 ? 0.27 : 0), scene);
  const bowl = sdfMesh((p) => capsule(p, [0, 0, 0], [0, 0.02, 0], 0.11, 0.13), [[-0.16, -0.12, -0.16], [0.16, 0.12, 0.16]], 0.012, std('#2F8F83', 0.35)); bowl.position.set(0.05, 0.66, BZ + 0.2); bowl.scale.y = 0.5; scene.add(bowl);
  // tall plant right of the window, smaller one by the sofa
  const pl1 = plant(1, 1.6); pl1.position.set(2.8, 0, -1.85); scene.add(pl1);
  // round rug under the table
  const rugT = tex(1024, 720, (g, w, h) => {
    g.fillStyle = '#CDBFA6'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#9E5E48'; g.lineWidth = 14; g.strokeRect(40, 40, w - 80, h - 80); g.strokeStyle = '#4E6E68'; g.lineWidth = 5; g.strokeRect(70, 70, w - 140, h - 140);
    g.strokeStyle = 'rgba(110,70,50,0.35)'; g.lineWidth = 3;
    for (let x = 130; x < w - 120; x += 76) for (let y = 130; y < h - 120; y += 76) { g.beginPath(); g.moveTo(x, y - 24); g.lineTo(x + 24, y); g.lineTo(x, y + 24); g.lineTo(x - 24, y); g.closePath(); g.stroke(); }
    for (let i = 0; i < 20000; i++) { g.fillStyle = `rgba(${rand(i) > 0.5 ? '255,250,240' : '60,40,30'},0.07)`; g.fillRect(rand(i * 2.1) * w, rand(i * 3.1) * h, 2, 2); }
  });
  const rug = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 1.75), std('#fff', 1, { map: rugT })); rug.rotation.x = -Math.PI / 2; rug.position.set(0.25, 0.006, 0.1); rug.receiveShadow = true; scene.add(rug);
  // round table on a pedestal + the glass (same spot as before)
  const wood = std('#C69C6D', 0.4);
  const table = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.44, 0.035, 64), wood)); table.position.set(0.1, 0.74, -0.05); scene.add(table);
  const ped = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.72, 24), std('#22282C', 0.4))); ped.position.set(0.1, 0.37, -0.05); scene.add(ped);
  const foot = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.025, 40), std('#22282C', 0.4))); foot.position.set(0.1, 0.012, -0.05); scene.add(foot);
  const fruit = new THREE.Group(); fruit.position.set(-0.08, 0.758, -0.2); scene.add(fruit);
  [['#D8432F', 0, 0], ['#E9A23B', 0.07, 0.04], ['#8DB04A', -0.05, 0.06]].forEach(([c, x, z]) => { const f = shadowed(new THREE.Mesh(new THREE.SphereGeometry(0.036, 16, 12), std(c, 0.45))); f.position.set(x, 0.036, z); fruit.add(f); });
  const glass = waterGlass(); glass.group.position.set(0.2, 0.758, 0.12); scene.add(glass.group);
  // pendant lamp with a warm bulb
  const pshade = shadowed(new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.17, 40, 1, true), std('#2D3A36', 0.5, { side: THREE.DoubleSide }))); pshade.position.set(0.1, 2.05, -0.05); scene.add(pshade);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.035, 16, 12), new THREE.MeshBasicMaterial({ color: new THREE.Color('#FFD9A0').multiplyScalar(2.2) })); bulb.position.set(0.1, 1.98, -0.05); scene.add(bulb);
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, RH - 2.1, 6), std('#111')); cord.position.set(0.1, (RH + 2.12) / 2, -0.05); scene.add(cord);
  const pend = new THREE.PointLight('#FFC88A', 1.2, 3.5, 2); pend.position.set(0.1, 1.9, -0.05); scene.add(pend);
  // ── light: sun through the window (shadows: wall + frame shape the patch), soft front fill, sky bounce
  const sun = new THREE.DirectionalLight('#FFE2B5', 4.2); sun.position.set(3.8, 5.2, -9); sun.target.position.set(0.9, 0, 0.6); sun.castShadow = true;
  sun.shadow.mapSize.set(SHADOW, SHADOW); sun.shadow.bias = -0.0003; sun.shadow.normalBias = 0.02; sun.shadow.radius = 4;
  Object.assign(sun.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 1, far: 22 }); sun.shadow.camera.updateProjectionMatrix(); scene.add(sun, sun.target);
  const key = new THREE.DirectionalLight('#F4F1EA', 1.35); key.position.set(-1.2, 3.2, 6); key.target.position.set(0, 0.9, -0.6); key.castShadow = true;
  key.shadow.mapSize.set(SHADOW, SHADOW); key.shadow.bias = -0.0004; key.shadow.normalBias = 0.02; key.shadow.radius = 8;
  Object.assign(key.shadow.camera, { left: -3.5, right: 3.5, top: 3.5, bottom: -3.5, near: 0.5, far: 16 }); key.shadow.camera.updateProjectionMatrix(); scene.add(key, key.target);
  scene.add(new THREE.HemisphereLight('#E4EEF6', '#7A5A40', 0.55));
  return { scene, glass, lights: { key, sun, rim: sun }, update() {} };
}
