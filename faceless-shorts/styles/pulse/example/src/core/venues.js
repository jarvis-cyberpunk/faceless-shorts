// Four more sets for the realistic cast (same conventions as places.js: y = 0 floor, backdrop at -z, cameras at +z).
// Each returns { scene, lights, spots, update(t) } ; spots are ready-made stage marks ({ at, ry, do, opts }).
//   gym(E)        rubber floor, treadmill (side-on), squat rack, dumbbell rack, bench, mat, kettlebells
//                 spots: mat, treadmill, bench (sit), rack, stand
//   hospital(E)   hospital bed, IV pole, heart monitor (monitor.setRate(bpm), setFlat(bool); update(t) scrolls the trace),
//                 visitor chair, over-bed table, privacy curtain, window with blinds
//                 spots: bed (lie), visitor (sit), doctor (bedside), stand
//   park(E)       lawn, winding gravel path (path = the curve), pond, trees, flower bed, bench, lamp, skyline
//                 spots: path, bench (sit), lawn (lie on the grass), runFrom / runTo (along the path)
//   classroom(E)  3 × 3 student desks facing the camera, chalkboard (board.write(lines[])), cork board, posters, windows
//                 spots: r1c1 … r3c3 (sit; r3 = front row), front (= r3c2), teacher, stand
import * as THREE from 'three';
import { rbox, smin, noise3 } from './sdf.js';
import { rand, std, shadowed, tex, box, plaster, planks, facade, skyDome, tree, outdoors, sdfMesh, curtain, frameArt } from './world.js';
import { dirLight, label, g_add } from './places.js';

// ───────── shared ─────────
/** slatted wooden bench, seat 0.47 m (fits 'sit'); front faces +z */
export function bench(len = 1.6) {
  const g = new THREE.Group(), wood = std('#9A6B42', 0.55), metal = std('#2A3034', 0.45, { metalness: 0.5 });
  for (let i = 0; i < 4; i++) box(len, 0.035, 0.09, wood, 0, 0.455, -0.17 + i * 0.105, g);
  for (let i = 0; i < 2; i++) box(len, 0.09, 0.03, wood, 0, 0.62 + i * 0.13, -0.27, g).rotation.x = -0.15;
  for (const x of [-len / 2 + 0.1, len / 2 - 0.1]) { box(0.05, 0.44, 0.05, metal, x, 0.22, 0.12, g); box(0.05, 0.85, 0.05, metal, x, 0.42, -0.24, g); box(0.05, 0.04, 0.42, metal, x, 0.43, -0.05, g); }
  return g;
}
function ceilingPanels(scene, RH, xs, zs, w = 1.2, d = 0.6) {
  const m = new THREE.MeshBasicMaterial({ color: new THREE.Color('#FFFFFF').multiplyScalar(1.6) });
  for (const x of xs) for (const z of zs) { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, d), m); p.rotation.x = Math.PI / 2; p.position.set(x, RH - 0.005, z); scene.add(p); }
}
/** room shell: floor, ceiling, back wall at z = BZ (optional window hole [x0, x1, y0, y1]), optional side walls */
function shell(scene, { RX0, RX1, BZ, RH, FZ = 9, floorMat, ceilCol = '#F2F1EC', back, left, right, win }) {
  const T = 0.2, bz = BZ - T / 2;
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(RX1 - RX0, FZ - BZ), floorMat); floor.rotation.x = -Math.PI / 2; floor.position.set((RX0 + RX1) / 2, 0, (BZ + FZ) / 2); floor.receiveShadow = true; scene.add(floor);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(RX1 - RX0, FZ - BZ), std(ceilCol, 0.95)); ceil.rotation.x = Math.PI / 2; ceil.position.set((RX0 + RX1) / 2, RH, (BZ + FZ) / 2); scene.add(ceil);
  if (win) {
    const [WX0, WX1, WY0, WY1] = win, frM = std('#F0ECE4', 0.4);
    box(WX0 - RX0, RH, T, back, (RX0 + WX0) / 2, RH / 2, bz, scene); box(RX1 - WX1, RH, T, back, (WX1 + RX1) / 2, RH / 2, bz, scene);
    box(WX1 - WX0, WY0, T, back, (WX0 + WX1) / 2, WY0 / 2, bz, scene); box(WX1 - WX0, RH - WY1, T, back, (WX0 + WX1) / 2, (RH + WY1) / 2, bz, scene);
    for (const [w, h, x, y] of [[WX1 - WX0 + 0.1, 0.07, (WX0 + WX1) / 2, WY1], [WX1 - WX0 + 0.1, 0.07, (WX0 + WX1) / 2, WY0], [0.07, WY1 - WY0, WX0, (WY0 + WY1) / 2], [0.07, WY1 - WY0, WX1, (WY0 + WY1) / 2]]) box(w, h, 0.08, frM, x, y, BZ - 0.1, scene);
  } else box(RX1 - RX0, RH, T, back, (RX0 + RX1) / 2, RH / 2, bz, scene);
  if (left) box(T, RH, FZ - BZ, left, RX0 - T / 2, RH / 2, (BZ + FZ) / 2, scene);
  if (right) box(T, RH, FZ - BZ, right, RX1 + T / 2, RH / 2, (BZ + FZ) / 2, scene);
}
const speckle = (base, dots, rep, size = 512) => tex(size, size, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { g.fillStyle = dots[i % dots.length]; g.fillRect(rand(i * 2.7) * w, rand(i * 3.9) * h, 2 + rand(i) * 2, 2 + rand(i * 1.3) * 2); } }, rep);
const cyl = (rt, rb, h, mat, x, y, z, parent, seg = 20) => { const m = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat)); m.position.set(x, y, z); parent.add(m); return m; };

// ═════════════════════════ GYM ═════════════════════════
export function gym(E) {
  E.renderer.localClippingEnabled = true;
  const scene = new THREE.Scene(); scene.environment = E.envMap; scene.environmentIntensity = 0.3; scene.background = new THREE.Color('#9CC3E6'); skyDome(scene);
  const RX0 = -4.2, RX1 = 4.2, BZ = -3.0, RH = 3.6;
  const rubber = std('#fff', 0.85, { map: speckle('#26292C', ['#3B4046', '#1B1D20', '#4A5058', '#2F8F83'], [(RX1 - RX0) / 1.5, 8]) });
  const concrete = std('#fff', 0.9, { map: plaster('#5B6168') }), light = std('#fff', 0.92, { map: plaster('#D9D7D2') });
  shell(scene, { RX0, RX1, BZ, RH, floorMat: rubber, ceilCol: '#3A3F45', back: concrete, left: light, right: light, win: [-3.6, 3.6, 2.2, 3.3] });
  for (let x = -3.6; x <= 3.61; x += 1.2) box(0.05, 1.1, 0.08, std('#1E2226', 0.4), x, 2.75, BZ - 0.1, scene);
  box(RX1 - RX0, 0.18, 0.01, std('#2F8F83', 0.6), 0, 1.75, BZ + 0.005, scene);
  const word = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.5), new THREE.MeshStandardMaterial({ transparent: true, roughness: 0.8, map: tex(960, 200, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = '#F2F0EA'; g.font = '900 170px Inter, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('MOVE', w / 2, h / 2 + 8); }) }));
  word.position.set(-2.2, 2.15, BZ + 0.01); scene.add(word);
  // treadmill along x: the runner faces -x (side-on to the camera)
  const tm = new THREE.Group(); tm.position.set(-2.7, 0, -1.4); scene.add(tm);
  const dark = std('#1C1F23', 0.5), alu = std('#B9C0C6', 0.3, { metalness: 0.7 }), steel = std('#2B2F33', 0.45, { metalness: 0.6 });
  box(1.9, 0.16, 0.78, dark, 0, 0.08, 0, tm); box(1.6, 0.012, 0.52, std('#111315', 0.9), 0.05, 0.166, 0, tm);
  for (const z of [-0.33, 0.33]) { box(0.06, 1.2, 0.06, alu, -0.85, 0.66, z, tm).rotation.z = -0.18; box(0.6, 0.04, 0.04, alu, -0.55, 1.05, z, tm); }
  box(0.14, 0.32, 0.7, dark, -0.98, 1.25, 0, tm).rotation.z = 0.5;
  const tscr = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.2), new THREE.MeshBasicMaterial({ map: label('6.5 km/h', 0.42, 0.2, '#0E2A2E', '#7FE0D2') })); tscr.rotation.set(0, Math.PI / 2, 0.5); tscr.position.set(-0.9, 1.29, 0); tm.add(tscr);
  // squat rack with a loaded bar
  const rack = new THREE.Group(); rack.position.set(2.7, 0, -2.2); scene.add(rack);
  for (const [x, z] of [[-0.6, -0.5], [0.6, -0.5], [-0.6, 0.5], [0.6, 0.5]]) box(0.07, 2.3, 0.07, steel, x, 1.15, z, rack);
  for (const z of [-0.5, 0.5]) box(1.27, 0.07, 0.07, steel, 0, 2.28, z, rack);
  for (const x of [-0.6, 0.6]) box(0.07, 0.07, 1.07, steel, x, 2.28, 0, rack);
  cyl(0.014, 0.014, 2.1, alu, 0, 1.4, 0.5, rack).rotation.z = Math.PI / 2;
  for (const s of [-1, 1]) for (let i = 0; i < 2; i++) cyl(0.22 - i * 0.05, 0.22 - i * 0.05, 0.04, std(i ? '#2F8F83' : '#1B1D20', 0.6), s * (0.78 + i * 0.05), 1.4, 0.5, rack, 32).rotation.z = Math.PI / 2;
  // dumbbell rack against the back wall
  const dr = new THREE.Group(); dr.position.set(0.3, 0, BZ + 0.35); scene.add(dr);
  for (const [y, z] of [[0.45, 0.1], [0.8, -0.08]]) box(2.2, 0.04, 0.3, steel, 0, y, z, dr);
  for (const x of [-1.05, 1.05]) box(0.05, 0.85, 0.4, steel, x, 0.42, 0, dr);
  for (let i = 0; i < 9; i++) for (const [y, z, k] of [[0.47, 0.1, 0], [0.82, -0.08, 1]]) {
    if (k && i > 6) continue;
    const r = 0.05 + i * 0.006 + k * 0.01, db = new THREE.Group(); db.position.set(-0.95 + i * 0.235, y + r, z); dr.add(db);
    cyl(0.014, 0.014, 0.14, alu, 0, 0, 0, db).rotation.x = Math.PI / 2;
    for (const s of [-1, 1]) cyl(r, r, 0.07, std('#1B1D20', 0.55), 0, 0, s * 0.1, db, 6).rotation.x = Math.PI / 2;
  }
  // flat bench (seat 0.47), a mat in the middle, kettlebells, bottle, towel
  const fb = new THREE.Group(); fb.position.set(1.3, 0, -0.9); scene.add(fb);
  g_add(fb, sdfMesh((p) => rbox(p, [0, 0, 0], [0.14, 0.04, 0.6], 0.03), [[-0.2, -0.08, -0.66], [0.2, 0.08, 0.66]], 0.015, std('#1E2125', 0.7)), 0, 0.43, 0);
  for (const z of [-0.45, 0.45]) { box(0.06, 0.4, 0.06, steel, 0, 0.2, z, fb); box(0.4, 0.04, 0.06, steel, 0, 0.02, z, fb); }
  const mat = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.012, 1.85), std('#2F8F83', 0.8)); mat.position.set(0, 0.006, 0.3); mat.receiveShadow = true; scene.add(mat);
  [[-0.7, 0.9, 0.12], [-0.85, 0.62, 0.1], [0.8, 1.0, 0.14]].forEach(([x, z, r], i) => {
    const kb = new THREE.Group(); kb.position.set(x, 0, z); scene.add(kb);
    g_add(kb, shadowed(new THREE.Mesh(new THREE.SphereGeometry(r, 24, 16), std(['#C9573F', '#E0B04A', '#1B1D20'][i], 0.5))), 0, r * 0.95, 0);
    const hd = shadowed(new THREE.Mesh(new THREE.TorusGeometry(r * 0.55, r * 0.13, 8, 20, Math.PI), std('#1B1D20', 0.5))); hd.position.y = r * 1.7; kb.add(hd);
  });
  const bottle = new THREE.Group(); bottle.position.set(0.55, 0, 1.15); scene.add(bottle);
  cyl(0.035, 0.035, 0.22, new THREE.MeshPhysicalMaterial({ color: '#BFE6F2', roughness: 0.1, transparent: true, opacity: 0.6 }), 0, 0.11, 0, bottle); cyl(0.025, 0.03, 0.04, std('#2F8F83', 0.5), 0, 0.24, 0, bottle);
  box(0.36, 0.03, 0.22, std('#E9E1D0', 0.95), 1.3, 0.48, -1.35, scene).rotation.y = 0.3;
  for (const x of [-2.4, 0, 2.4]) {
    const sh = shadowed(new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.24, 32, 1, true), std('#1E2226', 0.5, { side: THREE.DoubleSide }))); sh.position.set(x, RH - 0.7, -0.6); scene.add(sh);
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color('#FFE0B0').multiplyScalar(2.4) })); b.position.set(x, RH - 0.78, -0.6); scene.add(b);
    cyl(0.004, 0.004, 0.6, std('#111'), x, RH - 0.3, -0.6, scene, 6);
    const pl = new THREE.PointLight('#FFD7A8', 1.6, 6, 2); pl.position.set(x, RH - 0.85, -0.6); scene.add(pl);
  }
  const sun = dirLight(scene, '#FFE8C8', 2.4, [3, 8, -9], [0, 0, 0.5], 6, true, 4);
  const key = dirLight(scene, '#F2F2F0', 1.5, [-2, 4, 6.5], [0, 0.9, -0.8], 5, true, 8);
  scene.add(new THREE.HemisphereLight('#E6ECF2', '#3A3530', 0.55));
  return { scene, lights: { key, sun, rim: sun }, spots: { mat: { at: [0, 0.75], ry: 0 }, treadmill: { at: [-2.55, -1.4], ry: -90 }, bench: { at: [1.42, -0.9], ry: 90, do: 'sit' }, rack: { at: [2.7, -1.1], ry: 180 }, stand: { at: [0.6, 0.3], ry: -10 } }, update() {} };
}

// ═════════════════════════ HOSPITAL ROOM ═════════════════════════
/** heart monitor: scrolling ECG trace + big BPM number; setRate(bpm), setFlat(bool), update(t) */
function ecgMonitor() {
  const g = new THREE.Group(), N = 4;
  box(0.56, 0.4, 0.07, std('#D9DCDF', 0.45), 0, 0, 0, g);
  const trace = tex(1024, 256, (c, w, h) => {
    c.fillStyle = '#071512'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(80,200,160,0.12)'; c.lineWidth = 1;
    for (let x = 0; x < w; x += 32) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); }
    c.strokeStyle = '#4DF2A2'; c.lineWidth = 5; c.beginPath(); const bw = w / N;
    for (let b = 0; b < N; b++) { const x0 = b * bw, y = h * 0.6; c.lineTo(x0, y); c.lineTo(x0 + bw * 0.3, y); c.quadraticCurveTo(x0 + bw * 0.35, y - 18, x0 + bw * 0.4, y); c.lineTo(x0 + bw * 0.46, y + 12); c.lineTo(x0 + bw * 0.5, h * 0.08); c.lineTo(x0 + bw * 0.55, h * 0.85); c.lineTo(x0 + bw * 0.6, y); c.quadraticCurveTo(x0 + bw * 0.72, y - 30, x0 + bw * 0.84, y); c.lineTo(x0 + bw, y); }
    c.stroke();
  });
  const flatT = tex(256, 64, (c, w, h) => { c.fillStyle = '#071512'; c.fillRect(0, 0, w, h); c.strokeStyle = '#4DF2A2'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, h * 0.6); c.lineTo(w, h * 0.6); c.stroke(); });
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.24), new THREE.MeshBasicMaterial({ map: trace })); scr.position.set(-0.08, 0.03, 0.036); g.add(scr);
  let bpm = 72, flat = false; const num = document.createElement('canvas'); num.width = 128; num.height = 192; const nt = new THREE.CanvasTexture(num); nt.colorSpace = THREE.SRGBColorSpace;
  const drawNum = () => { const c = num.getContext('2d'); c.fillStyle = '#071512'; c.fillRect(0, 0, 128, 192); c.fillStyle = '#4DF2A2'; c.font = '800 22px Inter, sans-serif'; c.fillText('HR', 12, 34); c.font = '900 64px Inter, sans-serif'; c.fillText(String(Math.round(bpm)), 8, 110); c.fillStyle = '#7FC6FF'; c.font = '800 22px Inter, sans-serif'; c.fillText('SpO2 98', 8, 160); nt.needsUpdate = true; };
  drawNum();
  const side = new THREE.Mesh(new THREE.PlaneGeometry(0.13, 0.24), new THREE.MeshBasicMaterial({ map: nt })); side.position.set(0.18, 0.03, 0.036); g.add(side);
  const glow = new THREE.PointLight('#5CF0B0', 0.25, 1.2, 2); glow.position.z = 0.25; g.add(glow);
  return {
    group: g,
    setRate(v) { bpm = v; drawNum(); },
    setFlat(v) { flat = v; scr.material.map = v ? flatT : trace; },
    update(t) { if (!flat) trace.offset.x = ((t * bpm) / 60 / N) % 1; },
  };
}
export function hospital(E) {
  E.renderer.localClippingEnabled = true;
  const scene = new THREE.Scene(); scene.environment = E.envMap; scene.environmentIntensity = 0.32; scene.background = new THREE.Color('#9CC3E6'); scene.fog = new THREE.Fog('#C8D8E2', 18, 75); skyDome(scene); outdoors(scene, { floorY: -8 });
  const RX0 = -3.0, RX1 = 3.2, BZ = -2.5, RH = 2.8;
  const vinyl = std('#fff', 0.4, { map: speckle('#C9CFC9', ['#B4BBB4', '#DDE2DC', '#A9B0AA'], [(RX1 - RX0) / 2, 6]) });
  const mint = std('#fff', 0.92, { map: plaster('#CFE0DA') }), white = std('#fff', 0.92, { map: plaster('#ECEAE4') });
  shell(scene, { RX0, RX1, BZ, RH, floorMat: vinyl, back: mint, left: white, right: white, win: [1.5, 2.9, 0.85, 2.3] });
  for (let y = 0.9; y < 2.3; y += 0.06) box(1.38, 0.008, 0.05, std('#F2F2EE', 0.5), 2.2, y, BZ, scene).rotation.x = 0.6;   // blinds
  ceilingPanels(scene, RH, [-1.2, 1.2], [-1.2, 1.2]);
  box(2.2, 0.22, 0.06, std('#E8ECEE', 0.4), 0, 1.45, BZ + 0.03, scene);                                                    // headwall
  for (let i = 0; i < 6; i++) box(0.07, 0.07, 0.02, std(['#3A5A8B', '#E9E4DA', '#5E9A50', '#E9E4DA', '#C9573F', '#E9E4DA'][i], 0.4), -0.8 + i * 0.32, 1.45, BZ + 0.065, scene);
  // the bed (flat), rails, wheels, blue blanket, pillow
  const bed = new THREE.Group(); bed.position.set(0, 0, BZ + 0.15); scene.add(bed);
  const steel = std('#C8CDD1', 0.3, { metalness: 0.7 }), L = 2.1, W = 1.0, MT = 0.62;
  box(W, 0.1, L, std('#9AA3AA', 0.4, { metalness: 0.4 }), 0, 0.42, L / 2, bed);
  for (const [x, z] of [[-W / 2 + 0.06, 0.1], [W / 2 - 0.06, 0.1], [-W / 2 + 0.06, L - 0.1], [W / 2 - 0.06, L - 0.1]]) { box(0.05, 0.36, 0.05, steel, x, 0.22, z, bed); cyl(0.05, 0.05, 0.04, std('#222', 0.6), x, 0.05, z, bed).rotation.z = Math.PI / 2; }
  g_add(bed, sdfMesh((p) => rbox(p, [0, 0, 0], [W / 2 - 0.04, 0.07, L / 2 - 0.04], 0.05), [[-W / 2, -0.1, -L / 2], [W / 2, 0.1, L / 2]], 0.02, std('#F4F6F7', 0.95)), 0, MT - 0.07, L / 2);
  g_add(bed, sdfMesh((p) => rbox(p, [0, 0, 0], [W / 2 - 0.02, 0.03 + 0.008 * noise3(p[0] * 5, 0, p[2] * 5), 0.62], 0.04), [[-W / 2 - 0.05, -0.08, -0.7], [W / 2 + 0.05, 0.08, 0.7]], 0.02, std('#8FB7D9', 0.95)), 0, MT + 0.01, L - 0.66);
  g_add(bed, sdfMesh((p) => rbox(p, [0, 0, 0], [0.3, 0.06, 0.17], 0.06), [[-0.38, -0.12, -0.25], [0.38, 0.12, 0.25]], 0.015, std('#FFFFFF', 0.95)), 0, MT + 0.06, 0.28).rotation.x = -0.3;
  box(W + 0.06, 0.75, 0.05, std('#DDE3E7', 0.4), 0, 0.75, 0.02, bed); box(W + 0.06, 0.45, 0.05, std('#DDE3E7', 0.4), 0, 0.6, L - 0.02, bed);
  for (const s of [-1, 1]) for (const y of [0.78, 0.9]) box(0.025, 0.025, 0.85, steel, s * (W / 2 + 0.02), y, 0.6, bed);
  // IV pole + bag + line, heart monitor on a stand, visitor chair, over-bed table with a cup, curtain, clock
  const iv = new THREE.Group(); iv.position.set(-0.85, 0, BZ + 0.6); scene.add(iv);
  cyl(0.012, 0.012, 2.0, steel, 0, 1.0, 0, iv, 8);
  for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; box(0.3, 0.02, 0.03, steel, Math.sin(a) * 0.13, 0.04, Math.cos(a) * 0.13, iv).rotation.y = a + Math.PI / 2; }
  box(0.26, 0.012, 0.012, steel, 0, 1.98, 0, iv);
  g_add(iv, sdfMesh((p) => rbox(p, [0, 0, 0], [0.07, 0.11, 0.02], 0.02), [[-0.1, -0.14, -0.05], [0.1, 0.14, 0.05]], 0.01, new THREE.MeshPhysicalMaterial({ color: '#E6F4FA', roughness: 0.15, transparent: true, opacity: 0.75 })), 0.11, 1.8, 0);
  iv.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0.11, 1.68, 0), new THREE.Vector3(0.25, 1.2, 0.1), new THREE.Vector3(0.6, 0.85, 0.4), new THREE.Vector3(0.75, 0.72, 0.9)]), 32, 0.004, 6), new THREE.MeshPhysicalMaterial({ color: '#F2FAFF', roughness: 0.2, transparent: true, opacity: 0.6 })));
  const mon = ecgMonitor(); mon.group.position.set(-1.15, 1.45, BZ + 0.35); mon.group.rotation.y = 0.35; scene.add(mon.group);
  const stand = new THREE.Group(); stand.position.set(-1.15, 0, BZ + 0.35); scene.add(stand); cyl(0.02, 0.02, 1.25, steel, 0, 0.62, 0, stand, 8); cyl(0.2, 0.22, 0.03, std('#2A2E33', 0.5), 0, 0.02, 0, stand, 24);
  const CA = -0.5, chair = new THREE.Group(); chair.position.set(1.55, 0, -0.35); chair.rotation.y = CA; scene.add(chair);
  chair.add(sdfMesh((p) => smin(rbox(p, [0, 0.42, 0], [0.26, 0.05, 0.24], 0.04), rbox(p, [0, 0.75, -0.24], [0.26, 0.3, 0.04], 0.04), 0.04), [[-0.32, 0.3, -0.32], [0.32, 1.1, 0.3]], 0.018, std('#4E7C8C', 0.8)));
  for (const [x, z] of [[-0.22, -0.2], [0.22, -0.2], [-0.22, 0.2], [0.22, 0.2]]) box(0.03, 0.4, 0.03, steel, x, 0.2, z, chair);
  const ot = new THREE.Group(); ot.position.set(0.75, 0, -0.2); scene.add(ot);
  box(0.75, 0.03, 0.4, std('#E9E3D8', 0.5), -0.2, 0.95, 0, ot); box(0.04, 0.95, 0.04, steel, 0.15, 0.475, 0, ot); box(0.5, 0.03, 0.4, steel, 0.15, 0.03, 0, ot);
  cyl(0.035, 0.03, 0.1, new THREE.MeshPhysicalMaterial({ color: '#F4FBFF', roughness: 0.05, transparent: true, opacity: 0.35 }), -0.35, 1.015, 0.05, ot);
  box(0.04, 0.03, 3.2, steel, -2.0, RH - 0.05, 0.6, scene);
  const cur = curtain(1.6, 2.2, '#9FC3CC'); cur.rotation.y = Math.PI / 2; cur.position.set(-2.0, RH - 1.2, 1.2); scene.add(cur);
  const clock = new THREE.Mesh(new THREE.CircleGeometry(0.16, 40), std('#fff', 0.5, { map: tex(256, 256, (c) => { c.fillStyle = '#fff'; c.fillRect(0, 0, 256, 256); c.strokeStyle = '#222'; c.lineWidth = 10; c.beginPath(); c.arc(128, 128, 118, 0, 7); c.stroke(); for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; c.fillStyle = '#222'; c.fillRect(128 + Math.sin(a) * 95 - 3, 128 - Math.cos(a) * 95 - 8, 6, 16); } c.lineWidth = 8; c.beginPath(); c.moveTo(128, 128); c.lineTo(178, 98); c.moveTo(128, 128); c.lineTo(108, 43); c.stroke(); }) }));
  clock.position.set(0, 2.25, BZ + 0.01); scene.add(clock);
  const sun = dirLight(scene, '#FFF0D8', 2.4, [6, 6, -9], [1, 0, 0], 5, true, 4);
  const key = dirLight(scene, '#F4F6F8', 1.4, [-1.5, 3.4, 6], [0, 0.8, -1], 4.5, true, 8);
  scene.add(new THREE.HemisphereLight('#EEF4F6', '#8A8E88', 0.7));
  const bz = BZ + 0.15, cx = 1.55 + Math.sin(CA) * 0.12, cz = -0.35 + Math.cos(CA) * 0.12;
  return {
    scene, monitor: mon, lights: { key, sun, rim: sun },
    spots: { bed: { at: [0, bz + 1.95], ry: 0, do: 'lie', opts: { y: MT - 0.05 } }, visitor: { at: [cx, cz], ry: (CA * 180) / Math.PI, do: 'sit' }, doctor: { at: [0.95, bz + 1.0], ry: -90 }, stand: { at: [1.2, 0.6], ry: -20 } },
    update(t) { mon.update(t); },
  };
}

// ═════════════════════════ PARK ═════════════════════════
export function park(E) {
  E.renderer.localClippingEnabled = true;
  const scene = new THREE.Scene(); scene.environment = E.envMap; scene.environmentIntensity = 0.35; scene.background = new THREE.Color('#9CC3E6'); scene.fog = new THREE.Fog('#D3E0E6', 20, 85); skyDome(scene);
  const grass = tex(512, 512, (c, w, h) => { c.fillStyle = '#6F944B'; c.fillRect(0, 0, w, h); for (let i = 0; i < 14000; i++) { c.fillStyle = `rgba(${rand(i) > 0.5 ? '150,180,95' : '55,85,35'},0.35)`; c.fillRect(rand(i * 2.3) * w, rand(i * 3.7) * h, 1.5, 4); } }, [40, 40]);
  const lawn = new THREE.Mesh(new THREE.PlaneGeometry(120, 120), std('#fff', 0.95, { map: grass })); lawn.rotation.x = -Math.PI / 2; lawn.receiveShadow = true; scene.add(lawn);
  // winding gravel path, left → right, passing z ≈ 0.3 in front of the camera
  const gravel = tex(512, 512, (c, w, h) => { c.fillStyle = '#C9B99A'; c.fillRect(0, 0, w, h); for (let i = 0; i < 12000; i++) { c.fillStyle = `rgba(${rand(i) > 0.5 ? '240,230,210' : '110,95,75'},0.35)`; c.fillRect(rand(i * 2.1) * w, rand(i * 3.3) * h, 2, 2); } });
  const curve = new THREE.CatmullRomCurve3([[-30, 6], [-12, 3], [-4, 0.6], [0, 0.3], [4, 0.6], [12, -2], [30, -8]].map(([x, z]) => new THREE.Vector3(x, 0.01, z)));
  const N = 200, pos = [], uv = [], idx = [];
  for (let i = 0; i <= N; i++) {
    const u = i / N, p = curve.getPointAt(u), tg = curve.getTangentAt(u), nx = -tg.z, nz = tg.x;
    for (const s of [-1, 1]) { pos.push(p.x + nx * 1.1 * s, 0.012, p.z + nz * 1.1 * s); uv.push(s < 0 ? 0 : 1, u * 30); }
    if (i) { const a = (i - 1) * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  }
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); pg.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); pg.setIndex(idx); pg.computeVertexNormals();
  const path = new THREE.Mesh(pg, std('#fff', 0.95, { map: gravel, side: THREE.DoubleSide })); path.receiveShadow = true; scene.add(path);
  const pond = new THREE.Mesh(new THREE.CircleGeometry(3.2, 64), new THREE.MeshPhysicalMaterial({ color: '#3F6E7A', roughness: 0.04, metalness: 0.1, clearcoat: 1, envMapIntensity: 1.6 })); pond.rotation.x = -Math.PI / 2; pond.scale.set(1.4, 1, 1); pond.position.set(6.5, 0.02, -5); scene.add(pond);
  const rim = new THREE.Mesh(new THREE.RingGeometry(3.2, 3.45, 64), std('#A9A195', 0.9)); rim.rotation.x = -Math.PI / 2; rim.scale.set(1.4, 1, 1); rim.position.set(6.5, 0.025, -5); scene.add(rim);
  [[-4.5, -4, 7, 1], [-1.2, -7, 8.5, 2], [3, -9, 7.5, 3], [-8, -2, 6.5, 4], [9, -10, 8, 5], [-13, -8, 9, 6], [14, -4, 7, 7], [-6.5, 4.5, 6, 8], [-18, 2, 8, 9], [18, -14, 9, 10], [0, -16, 10, 11], [-9, -15, 9, 12]]
    .forEach(([x, z, s, sd]) => { const t = tree(sd + 30, s, ['#4F7F3E', '#5E8A3A', '#466F3A', '#6B8F3A'][sd % 4]); t.position.set(x, 0, z); t.rotation.y = sd; scene.add(t); });
  for (let i = 0; i < 9; i++) { const b = tree(60 + i, 1.5, '#3F6A34'); b.children[0].visible = false; b.position.set(-3.2 + i * 0.55 + (i > 4 ? 3.5 : 0), -0.55, -2.6 - rand(i) * 0.3); scene.add(b); }
  const fl = new THREE.Group(); fl.position.set(-2.6, 0, -1.6); scene.add(fl);
  const soil = new THREE.Mesh(new THREE.CircleGeometry(0.9, 40), std('#4A3828', 1)); soil.rotation.x = -Math.PI / 2; soil.position.y = 0.015; soil.scale.set(1.5, 1, 1); fl.add(soil);
  for (let i = 0; i < 70; i++) {
    const a = rand(i) * Math.PI * 2, r = Math.sqrt(rand(i * 3)) * 0.85, f = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), std(['#E27D9B', '#E0B04A', '#F2F0EA', '#C9573F', '#7C5BA6'][i % 5], 0.6));
    f.position.set(Math.cos(a) * r * 1.5, 0.12 + rand(i * 7) * 0.12, Math.sin(a) * r); fl.add(f);
    const st = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, f.position.y, 4), std('#4E6A3A', 0.8)); st.position.set(f.position.x, f.position.y / 2, f.position.z); fl.add(st);
  }
  const b1 = bench(); b1.position.set(1.6, 0, -0.95); scene.add(b1);
  const metal = std('#2A3034', 0.45, { metalness: 0.5 }), lamp = new THREE.Group(); lamp.position.set(3.1, 0, -0.8); scene.add(lamp);
  cyl(0.04, 0.06, 3.4, metal, 0, 1.7, 0, lamp, 12);
  const lb = new THREE.Mesh(new THREE.SphereGeometry(0.16, 20, 14), std('#F4EEDD', 0.3, { emissive: '#FFE6B0', emissiveIntensity: 0.2 })); lb.position.y = 3.5; lamp.add(lb);
  cyl(0.22, 0.2, 0.8, std('#3E5A3A', 0.6, { metalness: 0.3 }), 0.45, 0.4, -1.1, scene, 24);
  [['#B8C4CC', 30], ['#CFC8BC', 24], ['#A3B2BA', 38], ['#D9CBB4', 22], ['#9FB0B8', 34]].forEach(([c, h], i) => { const f = facade(c, i + 40); f.repeat.set(4, Math.round(h / 3)); const b = new THREE.Mesh(new THREE.BoxGeometry(12, h, 10), [std(c, 0.9), std(c, 0.9), std(c, 0.9), std(c, 0.9), std('#fff', 0.85, { map: f }), std(c, 0.9)]); b.position.set(-30 + i * 15, h / 2, -55 - rand(i) * 10); scene.add(b); });
  const sun = dirLight(scene, '#FFE6BE', 3.4, [-6, 8, 7], [0, 0.6, -1], 9, true, 4);
  const fill = dirLight(scene, '#E4EEF8', 0.5, [5, 3, 6], [0, 1, 0], 4, false);
  scene.add(new THREE.HemisphereLight('#DDEBF7', '#5C6E3E', 0.8));
  return { scene, path: curve, lights: { key: sun, sun, fill }, spots: { path: { at: [0, 0.3], ry: 0 }, bench: { at: [1.6, -0.85], ry: 0, do: 'sit' }, lawn: { at: [-1.6, 2.4], ry: 90, do: 'lie' }, runFrom: [-4, 0.6], runTo: [4, 0.6] }, update() {} };
}

// ═════════════════════════ CLASSROOM ═════════════════════════
/** chalkboard that can be rewritten per video: write(['TODAY:', 'Sleep and memory']) */
function chalkboard(w, h) {
  const c = document.createElement('canvas'); c.width = 1024; c.height = Math.round((1024 * h) / w);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const write = (lines = []) => {
    const g = c.getContext('2d'), W = c.width, H = c.height; g.fillStyle = '#2E4A3E'; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 3000; i++) { g.fillStyle = `rgba(255,255,255,${rand(i) * 0.03})`; g.fillRect(rand(i * 2.1) * W, rand(i * 3.3) * H, 6, 3); }
    g.fillStyle = '#F2F0E6'; g.font = '800 64px Inter, sans-serif'; lines.forEach((l, i) => g.fillText(l, 60, 110 + i * 90)); t.needsUpdate = true;
  };
  write(['TODAY:', 'How your body works']);
  return { mesh: new THREE.Mesh(new THREE.PlaneGeometry(w, h), std('#fff', 0.9, { map: t })), write };
}
function schoolDesk() {
  const g = new THREE.Group(), top = std('#D8B98C', 0.5), metal = std('#3A4A6B', 0.45, { metalness: 0.4 });
  box(0.7, 0.025, 0.5, top, 0, 0.72, 0.5, g);
  for (const [x, z] of [[-0.31, 0.29], [0.31, 0.29], [-0.31, 0.71], [0.31, 0.71]]) box(0.03, 0.71, 0.03, metal, x, 0.355, z, g);
  box(0.62, 0.02, 0.36, metal, 0, 0.55, 0.5, g);
  // the chair behind it (the student faces +z, toward the camera); seat 0.47
  box(0.42, 0.025, 0.4, top, 0, 0.455, 0, g); box(0.42, 0.24, 0.02, top, 0, 0.75, -0.2, g).rotation.x = 0.08;
  for (const [x, z] of [[-0.19, -0.18], [0.19, -0.18], [-0.19, 0.18], [0.19, 0.18]]) box(0.025, 0.45, 0.025, metal, x, 0.225, z, g);
  for (const x of [-0.19, 0.19]) box(0.025, 0.32, 0.025, metal, x, 0.6, -0.19, g);
  return g;
}
export function classroom(E) {
  E.renderer.localClippingEnabled = true;
  const scene = new THREE.Scene(); scene.environment = E.envMap; scene.environmentIntensity = 0.3; scene.background = new THREE.Color('#9CC3E6'); scene.fog = new THREE.Fog('#C8D8E2', 18, 75); skyDome(scene);
  const RX0 = -4.2, RX1 = 4.2, BZ = -3.4, RH = 3.0, FZ = 9, T = 0.2;
  const P = planks('#B8916A'); [P.map, P.bump].forEach((t) => t.repeat.set(4, 6));
  const floorMat = std('#fff', 0.55, { map: P.map, bumpMap: P.bump, bumpScale: 1 }), wall = std('#fff', 0.92, { map: plaster('#E9DFC9') }), wall2 = std('#fff', 0.92, { map: plaster('#D7E2D9') });
  shell(scene, { RX0, RX1, BZ, RH, floorMat, back: wall2, right: wall });
  // left wall with three tall windows (the daylight comes from here); trees outside
  const lx = RX0 - T / 2, frM = std('#F0ECE4', 0.4); let z = BZ;
  for (const [z0, z1] of [[-2.6, -1.4], [-0.6, 0.6], [1.4, 2.6]]) {
    box(T, RH, z0 - z, wall, lx, RH / 2, (z + z0) / 2, scene); box(T, 0.9, z1 - z0, wall, lx, 0.45, (z0 + z1) / 2, scene); box(T, RH - 2.5, z1 - z0, wall, lx, (RH + 2.5) / 2, (z0 + z1) / 2, scene);
    for (const y of [2.5, 0.9]) box(0.08, 0.06, z1 - z0, frM, lx + 0.05, y, (z0 + z1) / 2, scene);
    box(0.06, 1.6, 0.05, frM, lx + 0.05, 1.7, (z0 + z1) / 2, scene); z = z1;
  }
  box(T, RH, FZ - z, wall, lx, RH / 2, (z + FZ) / 2, scene);
  for (let i = 0; i < 6; i++) { const t = tree(80 + i, 6 + rand(i) * 2, ['#4F7F3E', '#5E8A3A', '#466F3A'][i % 3]); t.position.set(RX0 - 4 - rand(i * 3) * 4, -0.3, -4 + i * 2); scene.add(t); }
  const yard = new THREE.Mesh(new THREE.PlaneGeometry(30, 40), std('#6F944B', 0.95)); yard.rotation.x = -Math.PI / 2; yard.position.set(RX0 - 15, -0.3, 0); scene.add(yard);
  ceilingPanels(scene, RH, [-2.1, 0, 2.1], [-2.2, -0.4, 1.4]);
  // back wall: cork board with notes, planets poster, bookshelf with a globe
  const cork = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.1), std('#fff', 0.9, { map: tex(960, 440, (c, w, h) => {
    c.fillStyle = '#B98B5A'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 6000; i++) { c.fillStyle = `rgba(${rand(i) > 0.5 ? '230,190,140' : '110,70,40'},0.3)`; c.fillRect(rand(i * 2.1) * w, rand(i * 3.3) * h, 2, 2); }
    for (let i = 0; i < 9; i++) {
      const x = 40 + (i % 5) * 180 + rand(i) * 30, y = 40 + Math.floor(i / 5) * 200 + rand(i * 3) * 30; c.save(); c.translate(x + 70, y + 80); c.rotate((rand(i * 7) - 0.5) * 0.15);
      c.fillStyle = ['#F7F3E8', '#F2D36B', '#9BD0C6', '#F4A98F', '#F7F3E8'][i % 5]; c.fillRect(-70, -80, 140, 160); c.fillStyle = 'rgba(40,40,50,0.5)';
      for (let r = 0; r < 6; r++) c.fillRect(-55, -55 + r * 20, 60 + rand(i + r) * 50, 6);
      c.fillStyle = '#C9573F'; c.beginPath(); c.arc(0, -72, 7, 0, 7); c.fill(); c.restore();
    }
  }) }));
  cork.position.set(-1.6, 1.6, BZ + 0.02); scene.add(cork); box(2.48, 1.18, 0.03, std('#8A6242', 0.5), -1.6, 1.6, BZ + 0.0, scene);
  const poster = frameArt(1.1, 0.75, (c, w, h) => { c.fillStyle = '#121A2E'; c.fillRect(0, 0, w, h); [['#F2B33D', 0.12, 0.13], ['#B8A99A', 0.25, 0.03], ['#E0B04A', 0.34, 0.045], ['#4C8BC9', 0.45, 0.05], ['#C9573F', 0.56, 0.035], ['#D8A86A', 0.7, 0.1], ['#E9D59A', 0.86, 0.085]].forEach(([col, x, r]) => { c.fillStyle = col; c.beginPath(); c.arc(w * x, h * 0.5, w * r, 0, 7); c.fill(); }); c.strokeStyle = 'rgba(233,213,154,0.7)'; c.lineWidth = 4; c.beginPath(); c.ellipse(w * 0.86, h * 0.5, w * 0.13, w * 0.03, -0.3, 0, 7); c.stroke(); }, '#222');
  poster.position.set(1.3, 1.75, BZ + 0.02); scene.add(poster);
  const shelf = new THREE.Group(); shelf.position.set(3.2, 0, BZ + 0.2); scene.add(shelf);
  box(1.4, 1.2, 0.36, std('#C69C6D', 0.55), 0, 0.6, 0, shelf);
  for (const y of [0.42, 0.82]) for (let i = 0; i < 12; i++) { const hh = 0.18 + rand(i * 3 + y) * 0.1; box(0.06 + rand(i) * 0.03, hh, 0.22, std(['#2F5F7F', '#C9573F', '#E0B04A', '#3A4A6B', '#5E9A50', '#7C5BA6'][i % 6], 0.75), -0.6 + i * 0.1, y + hh / 2 - 0.15, 0.08, shelf); }
  const globe = new THREE.Mesh(new THREE.SphereGeometry(0.15, 32, 20), std('#fff', 0.5, { map: tex(512, 256, (c, w, h) => { c.fillStyle = '#4C8BC9'; c.fillRect(0, 0, w, h); c.fillStyle = '#8DB04A'; for (let i = 0; i < 14; i++) { c.beginPath(); c.ellipse(rand(i) * w, 40 + rand(i * 3) * 170, 20 + rand(i * 5) * 50, 14 + rand(i * 7) * 30, rand(i * 9) * 3, 0, 7); c.fill(); } }) }));
  globe.position.set(-0.3, 1.38, 0); shelf.add(globe);
  // chalkboard on the right wall + the teacher's desk in front of it
  const board = chalkboard(3.0, 1.2); board.mesh.rotation.y = -Math.PI / 2; board.mesh.position.set(RX1 - 0.04, 1.55, 0.4); scene.add(board.mesh);
  box(0.06, 1.3, 3.1, std('#8A6242', 0.5), RX1 - 0.01, 1.55, 0.4, scene); box(0.12, 0.04, 3.0, std('#8A6242', 0.5), RX1 - 0.08, 0.9, 0.4, scene);
  const td = new THREE.Group(); td.position.set(2.9, 0, 0.9); td.rotation.y = -Math.PI / 2; scene.add(td);
  box(1.3, 0.04, 0.7, std('#8A6242', 0.5), 0, 0.76, 0, td); box(1.3, 0.7, 0.03, std('#7A5438', 0.55), 0, 0.38, 0.33, td);
  for (const x of [-0.62, 0.62]) box(0.04, 0.74, 0.66, std('#7A5438', 0.55), x, 0.37, 0, td);
  const apple = shadowed(new THREE.Mesh(new THREE.SphereGeometry(0.04, 16, 12), std('#C9302C', 0.35))); apple.position.set(0.4, 0.82, -0.1); td.add(apple);
  // students' desks: 3 × 3 facing +z (toward the camera)
  const seats = {};
  [-2.1, -0.95, 0.2].forEach((rz, r) => [-1.9, -0.4, 1.1].forEach((cx, ci) => { const d = schoolDesk(); d.position.set(cx, 0, rz); scene.add(d); seats[`r${r + 1}c${ci + 1}`] = { at: [cx, rz + 0.12], ry: 0, do: 'sit' }; }));
  const sun = dirLight(scene, '#FFE8C2', 3.2, [-9, 6, 1.5], [0, 0, -0.5], 6, true, 4);
  const key = dirLight(scene, '#F4F2EC', 1.3, [1.5, 3.5, 7], [-0.4, 0.9, -1], 5, true, 8);
  scene.add(new THREE.HemisphereLight('#EEF2F4', '#8A7A62', 0.65));
  return { scene, board, lights: { key, sun, rim: sun }, spots: { ...seats, front: seats.r3c2, teacher: { at: [2.6, 0.3], ry: -100 }, stand: { at: [0.4, 1.2], ry: 0 } }, update() {} };
}
