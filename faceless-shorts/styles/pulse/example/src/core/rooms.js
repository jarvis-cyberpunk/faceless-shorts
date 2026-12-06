// Room kit: everyday places dressed with real props (props.js), for any topic: comedy, daily life, events, health.
// Same conventions as places.js: y = 0 is the floor, the back wall is at -z, the front is open (cameras sit at +z).
// Each returns { scene, lights, spots, update(t) } and needs its props preloaded first: main.js does that when a
// script.json "stage" set is named after the room (kitchen, cafe, living, shop); otherwise await preloadProps(ROOM_PROPS.kitchen).
//   kitchen(E, { night })  counters + sink + stove along the back wall under a window, fridge, a table with three chairs
//                          spots: sink, stove, counter, fridge (all facing the wall), tableL / tableR (sit, face each other), tableBack (sit, faces camera), stand
//   cafe(E)                counter with a pastry case and till, coffee machine behind, menu board, two small tables by the window
//                          spots: barista (behind the counter), customer (in front, facing it), t1a / t1b / t2a / t2b (sit), door
//   living(E, { night })   sofa under a window, coffee table, armchair, TV on a low unit at the front (its back to the camera), bookshelf
//                          spots: sofa / sofa2 (sit, face the TV), armchair (sit), stand, tv (stand by the TV, facing the sofa)
//                          .tv.setOn(bool)
//   shop(E)                small grocery: two shelf aisles, a glowing drinks fridge wall, fruit crates, checkout with a till
//                          spots: cashier, customer (at the checkout), aisle (browsing, faces the left shelf), fridge, stand
// Sets that are just one place (a room) belong here; outdoor places are in places.js / venues.js.
import * as THREE from 'three';
import { rand, std, shadowed, tex, box, shade, planks, plaster, skyDome, outdoors, curtain, frameArt } from './world.js';
import { dirLight, label } from './places.js';
import { prop, ROOM_PROPS } from './props.js';
export { ROOM_PROPS };

// ───────── shell ─────────
const tiles = (a, b, n = 8, rep = [1, 1], grout = 'rgba(0,0,0,0.25)') => tex(512, 512, (g, w, h) => {
  const s = w / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = shade((i + j) % 2 ? a : b, (rand(i * n + j) - 0.5) * 0.03); g.fillRect(i * s, j * s, s, s); }
  g.strokeStyle = grout; g.lineWidth = 3; for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo(i * s, 0); g.lineTo(i * s, h); g.moveTo(0, i * s); g.lineTo(w, i * s); g.stroke(); }
}, rep);
/** floor, ceiling, back wall with a window opening (wx: [x0, x1], wy: [y0, y1]), two side walls; outdoors seen through the window */
function shell(E, { W = 6, BZ = -2.6, FZ = 6, RH = 2.7, floorMat, wall = '#E4DED3', sideWall, win = [-1, 1], winY = [0.95, 2.2], night = false, ceilCol = '#F3F1EC', bg = '#A9C8E4' } = {}) {
  E.renderer.localClippingEnabled = true;
  const scene = new THREE.Scene(); scene.environment = E.envMap; scene.environmentIntensity = night ? 0.1 : 0.32;
  scene.background = new THREE.Color(night ? '#0B1422' : bg); scene.fog = new THREE.Fog(night ? '#0B1422' : '#C8D8E2', 18, 75);
  if (!night) { skyDome(scene); outdoors(scene, { z0: BZ - 0.4 }); }
  const X0 = -W / 2, X1 = W / 2, D = FZ - BZ, T = 0.2;
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(W, D), floorMat); fl.rotation.x = -Math.PI / 2; fl.position.set(0, 0, (BZ + FZ) / 2); fl.receiveShadow = true; scene.add(fl);
  const ce = new THREE.Mesh(new THREE.PlaneGeometry(W, D), std(ceilCol, 0.95)); ce.rotation.x = Math.PI / 2; ce.position.set(0, RH, (BZ + FZ) / 2); scene.add(ce);
  const wm = std('#fff', 0.92, { map: plaster(wall) }), sm = std('#fff', 0.92, { map: plaster(sideWall || shade(wall, -0.04)) });
  // back wall in four pieces round the window
  const [wx0, wx1] = win, [wy0, wy1] = winY;
  box(wx0 - X0, RH, T, wm, (X0 + wx0) / 2, RH / 2, BZ - T / 2, scene); box(X1 - wx1, RH, T, wm, (wx1 + X1) / 2, RH / 2, BZ - T / 2, scene);
  box(wx1 - wx0, wy0, T, wm, (wx0 + wx1) / 2, wy0 / 2, BZ - T / 2, scene); box(wx1 - wx0, RH - wy1, T, wm, (wx0 + wx1) / 2, (RH + wy1) / 2, BZ - T / 2, scene);
  const fr = std('#F4F2EE', 0.4);
  box(wx1 - wx0 + 0.1, 0.05, 0.26, fr, (wx0 + wx1) / 2, wy0, BZ, scene); box(wx1 - wx0 + 0.1, 0.06, 0.12, fr, (wx0 + wx1) / 2, wy1, BZ - 0.05, scene);
  for (const x of [wx0, (wx0 + wx1) / 2, wx1]) box(0.05, wy1 - wy0, 0.1, fr, x, (wy0 + wy1) / 2, BZ - 0.05, scene);
  const pane = new THREE.Mesh(new THREE.PlaneGeometry(wx1 - wx0, wy1 - wy0), new THREE.MeshPhysicalMaterial({ color: night ? '#1B2C44' : '#D5E6EE', roughness: 0.05, transparent: true, opacity: night ? 0.85 : 0.12, depthWrite: false }));
  pane.position.set((wx0 + wx1) / 2, (wy0 + wy1) / 2, BZ - 0.06); scene.add(pane);
  box(T, RH, D, sm, X0 - T / 2, RH / 2, (BZ + FZ) / 2, scene); box(T, RH, D, sm, X1 + T / 2, RH / 2, (BZ + FZ) / 2, scene);
  box(W, 0.08, 0.015, std(shade(wall, -0.2), 0.6), 0, 0.04, BZ + 0.008, scene);                     // skirting
  return { scene, X0, X1, BZ, FZ, RH, W };
}
/** daylight from the window + a soft front key + room fill; night: warm ceiling lights only */
function lightRoom(scene, R, { night = false, warm = '#FFE9CF', fillI = 0.6, ceil = [] } = {}) {
  const key = dirLight(scene, night ? '#FFD9AE' : '#F6F1E8', night ? 0.5 : 1.6, [-1.8, 3.8, 6.5], [0, 0.9, R.BZ + 1.2], 5, true, 8);
  const sun = night ? null : dirLight(scene, '#EAF2FA', 1.9, [1.5, 6, -12], [0, 0.8, 0], 6, true, 6);
  for (const [x, z, I] of ceil) { const pl = new THREE.PointLight(warm, (I ?? 1.3) * (night ? 1.5 : 1), 6, 2); pl.position.set(x, R.RH - 0.25, z); scene.add(pl); }
  scene.add(new THREE.HemisphereLight(night ? '#3A4560' : '#EEF3F7', '#6B6058', night ? 0.25 : fillI));
  return { key, sun: sun || key, rim: sun || key };
}
const put = (scene, name, x, y, z, ry = 0, o) => { const g = prop(name, o); if (!g) return null; g.position.set(x, y, z); g.rotation.y = (ry * Math.PI) / 180; scene.add(g); return g; };
/** a run of base cabinets with a worktop: x0..x1 along the back wall, front face at z0 + d */
function cabinets(parent, x0, x1, z0, { h = 0.9, d = 0.62, col = '#5E7F86', top = '#E9E4DA', upper = false } = {}) {
  const m = std(col, 0.5), hm = std('#C8CCCF', 0.3, { metalness: 0.8 }), w = x1 - x0, n = Math.max(1, Math.round(w / 0.6)), dw = w / n;
  const y0 = upper ? 1.5 : 0.1;
  box(w, h, d - 0.02, m, (x0 + x1) / 2, y0 + h / 2, z0 + d / 2, parent);
  if (!upper) { box(w, 0.1, d - 0.08, std('#2B2E30', 0.8), (x0 + x1) / 2, 0.05, z0 + d / 2 - 0.04, parent); box(w + 0.02, 0.04, d + 0.02, std(top, 0.35), (x0 + x1) / 2, y0 + h + 0.02, z0 + d / 2, parent); }
  for (let i = 0; i < n; i++) {
    const cx = x0 + dw * (i + 0.5); box(dw - 0.012, h - 0.012, 0.018, std(shade(col, 0.02), 0.45), cx, y0 + h / 2, z0 + d - 0.01, parent);
    box(0.012, 0.012, 0.12, hm, cx + dw * 0.32 * (i % 2 ? -1 : 1), upper ? y0 + 0.08 : y0 + h - 0.1, z0 + d + 0.01, parent).rotation.y = Math.PI / 2;
  }
  return y0 + h + 0.04;                                                   // the worktop height
}
/** a simple table (top w × d at height h) */
function table(parent, x, z, { w = 1.2, d = 0.8, h = 0.76, col = '#B98A5E', round = false, leg = '#3A2E26' } = {}) {
  const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
  if (round) { const t = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(w / 2, w / 2, 0.035, 40), std(col, 0.45))); t.position.y = h - 0.018; g.add(t);
    const p = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, h, 12), std(leg, 0.4, { metalness: 0.5 }))); p.position.y = h / 2; g.add(p);
    const b = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 0.025, 24), std(leg, 0.4, { metalness: 0.5 }))); b.position.y = 0.012; g.add(b);
  } else {
    box(w, 0.04, d, std('#fff', 0.5, { map: planks(col).map }), 0, h - 0.02, 0, g);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(0.05, h - 0.04, 0.05, std(leg, 0.5), sx * (w / 2 - 0.06), (h - 0.04) / 2, sz * (d / 2 - 0.06), g);
  }
  return h;
}
const sitAt = (x, z, ry) => ({ at: [x, z], ry, do: 'sit' });
/** a chair at (x, z) facing ry, and the spot to sit on it (the person sits a little forward of the chair's centre) */
function chair(scene, name, x, z, ry) {
  put(scene, name, x, 0, z, ry); const r = (ry * Math.PI) / 180;
  return sitAt(+(x + Math.sin(r) * 0.08).toFixed(3), +(z + Math.cos(r) * 0.08).toFixed(3), ry);
}

// ═════════════════════════ KITCHEN ═════════════════════════
export function kitchen(E, { night = false } = {}) {
  const floorMat = std('#fff', 0.55, { map: tiles('#D9D4CA', '#C9C2B6', 8, [3, 4.3]) });
  const R = shell(E, { W: 6, BZ: -2.6, FZ: 6, RH: 2.7, floorMat, wall: '#E8E1D4', win: [-1.25, -0.05], winY: [1.12, 2.05], night }), S = R.scene, BZ = R.BZ;
  const top = cabinets(S, -2.95, 0.2, BZ); cabinets(S, 0.76, 1.3, BZ);
  cabinets(S, -2.95, -1.45, BZ + 0.02, { upper: true, h: 0.7, d: 0.34 }); cabinets(S, 0.05, 1.3, BZ + 0.02, { upper: true, h: 0.7, d: 0.34 });
  // backsplash tiles between worktop and upper cabinets
  const bs = new THREE.Mesh(new THREE.PlaneGeometry(4.25, 0.56), std('#fff', 0.3, { map: tiles('#F2F0EA', '#EAE7DF', 6, [6, 1]) })); bs.position.set(-0.825, top + 0.28, BZ + 0.005); S.add(bs);
  // sink under the window + tap
  box(0.7, 0.02, 0.42, std('#9EA6AA', 0.2, { metalness: 0.9 }), -0.65, top - 0.005, BZ + 0.33, S); box(0.62, 0.012, 0.36, std('#5B6266', 0.3, { metalness: 0.8 }), -0.65, top - 0.0, BZ + 0.33, S);
  const tapM = std('#C8CCCF', 0.2, { metalness: 0.9 }); box(0.03, 0.3, 0.03, tapM, -0.65, top + 0.15, BZ + 0.08, S); box(0.03, 0.03, 0.2, tapM, -0.65, top + 0.3, BZ + 0.17, S);
  put(S, 'stove', 0.48, 0, BZ + 0.33); put(S, 'pot', 0.38, 0.86, BZ + 0.3, 20);
  put(S, 'fridge', 1.78, 0, BZ + 0.38);
  put(S, 'microwave', -2.45, top, BZ + 0.3, 0); put(S, 'kettle', -1.75, top, BZ + 0.3, -20); put(S, 'cutting_board', -1.2, top, BZ + 0.36, 8);
  put(S, 'bananas', -1.25, top + 0.03, BZ + 0.36, 30, { w: 0.3 }); put(S, 'jug', 0.05, top, BZ + 0.25, -30);
  // table + chairs
  const TX = 0.0, TZ = 1.2, th = table(S, TX, TZ, { w: 1.4, d: 0.85, col: '#B98A5E' });
  put(S, 'bowl', TX + 0.1, th, TZ - 0.05); for (const [dx, dz] of [[0.04, -0.06], [0.16, 0.0], [0.07, 0.06]]) put(S, 'apple', TX + dx, th + 0.03, TZ + dz, dx * 900);
  put(S, 'mug', TX - 0.45, th, TZ + 0.1, 40);
  const tableL = chair(S, 'dining_chair', TX - 0.95, TZ, 90), tableR = chair(S, 'dining_chair', TX + 0.95, TZ, -90), tableBack = chair(S, 'dining_chair', TX, TZ - 0.72, 0);
  put(S, 'plant2', -2.55, 0, 1.6); put(S, 'wall_clock', R.X1 - 0.01, 1.95, 0.6, -90);
  const art = frameArt(0.55, 0.7, (g, w, h) => { g.fillStyle = '#F1E9DA'; g.fillRect(0, 0, w, h); g.fillStyle = '#D6763F'; g.beginPath(); g.arc(w / 2, h * 0.42, w * 0.26, 0, 7); g.fill(); g.fillStyle = '#5E8A6A'; g.fillRect(0, h * 0.68, w, h * 0.32); }, '#3A2E26');
  art.rotation.y = Math.PI / 2; art.position.set(R.X0 + 0.02, 1.55, 0.9); S.add(art);
  const lights = lightRoom(S, R, { night, ceil: [[-0.8, -1.2], [0, 1.2], [1.4, -1.6, 0.8]] });
  return { scene: S, lights, worktop: top, table: [TX, th, TZ], spots: {
    sink: { at: [-0.65, BZ + 0.95], ry: 180 }, stove: { at: [0.48, BZ + 0.98], ry: 180 }, counter: { at: [-1.75, BZ + 0.95], ry: 180 }, fridge: { at: [1.78, BZ + 1.25], ry: 180 },
    tableL, tableR, tableBack, stand: { at: [1.2, 2.4], ry: -20 } }, update() {} };
}

// ═════════════════════════ CAFE ═════════════════════════
function menuBoard(w, h) {
  return tex(800, Math.round((800 * h) / w), (g, W, H) => {
    g.fillStyle = '#1F2622'; g.fillRect(0, 0, W, H); g.strokeStyle = '#C9A45C'; g.lineWidth = 8; g.strokeRect(14, 14, W - 28, H - 28);
    g.fillStyle = '#F1E9DA'; g.font = '900 64px Inter, sans-serif'; g.textAlign = 'center'; g.fillText('MENU', W / 2, 96);
    g.font = '700 38px Inter, sans-serif'; const items = [['Espresso', '2.50'], ['Latte', '3.80'], ['Cappuccino', '3.60'], ['Tea', '2.20'], ['Croissant', '2.90'], ['Cake slice', '3.90']];
    items.forEach(([n, p], i) => { const y = 170 + i * ((H - 210) / items.length); g.textAlign = 'left'; g.fillText(n, 70, y); g.textAlign = 'right'; g.fillStyle = '#E8C47A'; g.fillText(p, W - 70, y); g.fillStyle = '#F1E9DA'; });
  });
}
export function cafe(E, { night = false } = {}) {
  const floorMat = std('#fff', 0.6, { map: planks('#8A5E3C').map }); floorMat.map.repeat.set(3.5, 4.5);
  const R = shell(E, { W: 7, BZ: -3, FZ: 6, RH: 3.0, floorMat, wall: '#D9CBB4', sideWall: '#C7B79E', win: [1.0, 3.25], winY: [0.55, 2.5], night }), S = R.scene, BZ = R.BZ;
  // brick-red feature wall behind the counter
  const fw = new THREE.Mesh(new THREE.PlaneGeometry(4.4, R.RH), std('#fff', 0.9, { map: plaster('#9C5A43') })); fw.position.set(-1.3, R.RH / 2, BZ + 0.004); S.add(fw);
  const CZ = BZ + 1.55, CH = 1.02;                                       // counter front line, height
  box(3.9, CH, 0.6, std('#3E3A36', 0.6), -1.4, CH / 2, CZ - 0.3, S); box(4.0, 0.05, 0.7, std('#D8CFC2', 0.3), -1.4, CH + 0.025, CZ - 0.32, S);
  for (let i = 0; i < 13; i++) box(0.012, CH - 0.1, 0.01, std('#2E2B28', 0.6), -3.25 + i * 0.3, CH / 2, CZ + 0.005, S);      // slat front
  // pastry case on the left of the counter: glass box, two shelves of cakes
  const gm = new THREE.MeshPhysicalMaterial({ color: '#E8F2F4', roughness: 0.05, transparent: true, opacity: 0.18, depthWrite: false });
  const caseG = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.42, 0.55), gm); caseG.position.set(-2.55, CH + 0.26, CZ - 0.32); S.add(caseG);
  box(1.28, 0.012, 0.52, std('#F2EEE6', 0.4), -2.55, CH + 0.2, CZ - 0.32, S);
  put(S, 'cake', -2.95, CH + 0.05, CZ - 0.3); put(S, 'carrot_cake', -2.5, CH + 0.05, CZ - 0.32); for (let i = 0; i < 3; i++) put(S, 'croissant', -2.2 + i * 0.12, CH + 0.05, CZ - 0.25 - (i % 2) * 0.12, i * 40);
  for (let i = 0; i < 4; i++) put(S, 'donut', -3.05 + i * 0.22, CH + 0.215, CZ - 0.32 + (i % 2) * 0.08, i * 30);
  put(S, 'cash_register', 0.25, CH + 0.05, CZ - 0.3, 150, { h: 0.34 });
  for (let i = 0; i < 3; i++) put(S, 'mug', -1.3 + i * 0.16, CH + 0.05, CZ - 0.15, i * 50);
  put(S, 'coffee_cart', -1.3, 0, BZ + 0.45, 0, { w: 1.6 });
  const mb = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.05), std('#fff', 0.8, { map: menuBoard(1.7, 1.05) })); mb.position.set(-2.2, 2.3, BZ + 0.01); S.add(mb);
  for (const x of [-2.6, -0.2]) put(S, 'hanging_lamp', x, R.RH - 0.7, CZ + 0.05, 0, { h: 0.7 });
  // two small tables by the window, a chair either side
  const t1 = [2.05, BZ + 1.3], t2 = [2.25, BZ + 3.2];
  for (const [x, z] of [t1, t2]) { const h = table(S, x, z, { w: 0.7, round: true, col: '#E2D7C6', leg: '#2B2B2B' }); put(S, 'plate', x + 0.05, h, z, 0); put(S, 'mug', x - 0.12, h, z + 0.08, 80); put(S, 'hanging_lamp', x, R.RH - 1.1, z, 0, { h: 1.0 }); }
  const t1a = chair(S, 'dining_chair', t1[0] - 0.58, t1[1], 90), t1b = chair(S, 'dining_chair', t1[0] + 0.58, t1[1], -90);
  const t2a = chair(S, 'dining_chair', t2[0] - 0.58, t2[1], 90), t2b = chair(S, 'dining_chair', t2[0] + 0.58, t2[1], -90);
  put(S, 'plant', 3.05, 0, 1.9); put(S, 'plant3', 0.35, CH + 0.05, CZ - 0.45);
  const lights = lightRoom(S, R, { night, warm: '#FFD9A8', ceil: [[-2.6, CZ, 0.9], [-1.2, CZ, 0.9], [-0.2, CZ, 0.9], [t1[0], t1[1], 0.8], [t2[0], t2[1], 0.8]] });
  return { scene: S, lights, counterTop: CH + 0.05, spots: {
    barista: { at: [-1.0, BZ + 0.95], ry: 0 }, customer: { at: [-1.0, CZ + 0.42], ry: 180 }, t1a, t1b, t2a, t2b, door: { at: [0.6, 3.6], ry: 200 } }, update() {} };
}

// ═════════════════════════ LIVING ROOM ═════════════════════════
export function living(E, { night = false } = {}) {
  const floorMat = std('#fff', 0.6, { map: planks('#A47A52').map }); floorMat.map.repeat.set(3.2, 4.3);
  const R = shell(E, { W: 6.4, BZ: -2.6, FZ: 6, RH: 2.7, floorMat, wall: '#DCE2DA', sideWall: '#CBD3C9', win: [0.9, 2.7], winY: [0.7, 2.25], night }), S = R.scene, BZ = R.BZ;
  const rug = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 2.1), std('#fff', 0.95, { map: tex(512, 360, (g, w, h) => { g.fillStyle = '#B4553F'; g.fillRect(0, 0, w, h); g.strokeStyle = '#E9D8B8'; g.lineWidth = 14; g.strokeRect(24, 24, w - 48, h - 48); g.lineWidth = 4; g.strokeRect(56, 56, w - 112, h - 112); for (let i = 0; i < 5; i++) { g.fillStyle = '#2F4B5A'; g.beginPath(); g.arc(w * (0.2 + i * 0.15), h / 2, 18, 0, 7); g.fill(); } }) }));
  rug.rotation.x = -Math.PI / 2; rug.position.set(-0.3, 0.004, -0.6); rug.receiveShadow = true; S.add(rug);
  put(S, 'sofa', -0.4, 0, BZ + 0.48, 0);
  put(S, 'coffee_table', -0.35, 0, -0.45, 0, { w: 1.0 }); put(S, 'mug', -0.5, 0.375, -0.4, 30); put(S, 'book', -0.2, 0.375, -0.5, 20); put(S, 'console', -0.15, 0.375, -0.3, -10, { w: 0.25 });
  put(S, 'armchair', -2.35, 0, -0.5, 70);
  put(S, 'side_table', -1.75, 0, BZ + 0.4, 0, { h: 0.55 }); put(S, 'desk_lamp', -1.75, 0.55, BZ + 0.4, 160, { h: 0.5 });
  put(S, 'bookshelf', R.X0 + 0.3, 0, 1.3, 90, { h: 1.9 }); put(S, 'plant', 2.75, 0, BZ + 0.45); put(S, 'vase', -1.75, 0.55, BZ + 0.55, 0, { h: 0.2 });
  put(S, 'picture', -0.4, 1.55, BZ + 0.02, 0, { w: 1.1 }); put(S, 'wall_clock', R.X1 - 0.01, 1.9, 0.0, -90);
  for (const x of [0.75, 2.85]) { const c = curtain(0.55, 2.2, '#C9B79A'); c.position.set(x, 1.4, BZ + 0.12); S.add(c); }
  // TV on a low unit at the front, facing the sofa (its back to the camera)
  const TZ = 1.25; box(1.6, 0.45, 0.42, std('#3B3430', 0.5), -0.35, 0.225, TZ, S);
  const tv = put(S, 'tv', -0.35, 0.45, TZ, 180); const scr = []; tv?.traverse((o) => o.userData.screen && scr.push(o));
  const glow = new THREE.PointLight('#9CC4F0', 0, 4, 2); glow.position.set(-0.35, 0.95, TZ - 0.5); S.add(glow);
  const setOn = (on) => { for (const s of scr) s.material.emissiveIntensity = on ? 0.8 : 0; glow.intensity = on ? (night ? 1.6 : 0.4) : 0; }; setOn(true);
  const lights = lightRoom(S, R, { night, ceil: [[-0.4, -0.4], [1.8, 1.0, 0.7]] });
  return { scene: S, lights, tv: { group: tv, setOn }, spots: {
    sofa: sitAt(-0.75, BZ + 0.62, 0), sofa2: sitAt(-0.05, BZ + 0.62, 0), armchair: sitAt(-2.27, -0.47, 70),
    stand: { at: [1.4, 0.2], ry: -60 }, tv: { at: [0.75, TZ - 0.15], ry: 200 } }, update() {} };
}

// ═════════════════════════ SHOP ═════════════════════════
const PACK = ['#C9573F', '#2F8F83', '#E0B04A', '#3A5A8C', '#8C4A7A', '#5E8A3A', '#E07B39', '#F2EEE6'];
function packTex(col, seed) {
  return tex(128, 160, (g, w, h) => { g.fillStyle = col; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,0.85)'; g.fillRect(10, h * 0.32, w - 20, h * 0.3);
    g.fillStyle = shade(col, -0.2); g.font = '900 30px Inter, sans-serif'; g.textAlign = 'center'; g.fillText(['OATS', 'RICE', 'TEA', 'SNACK', 'PASTA', 'CORN', 'SOAP', 'MILK'][seed % 8], w / 2, h * 0.52);
    g.fillStyle = 'rgba(0,0,0,0.15)'; g.fillRect(0, h * 0.85, w, h * 0.15); });
}
/** a double-sided shelf unit (gondola) along z, filled with packets */
function gondola(S, x, z0, z1, { h = 1.55, d = 0.7, shelves = 4 } = {}) {
  const g = new THREE.Group(); S.add(g); const L = z1 - z0, zc = (z0 + z1) / 2, m = std('#E8E8E4', 0.5), mats = PACK.map((c, i) => std('#fff', 0.6, { map: packTex(c, i) }));
  box(0.04, h, L, m, x, h / 2, zc, g); box(d, 0.1, L, std('#BFC3C4', 0.5), x, 0.05, zc, g); box(d + 0.04, 0.05, L + 0.04, m, x, h, zc, g);
  for (const zz of [z0, z1]) box(d, h, 0.03, m, x, h / 2, zz, g);
  for (let s = 0; s < shelves; s++) { const y = 0.12 + s * ((h - 0.2) / shelves);
    box(d, 0.025, L, m, x, y, zc, g);
    for (const side of [-1, 1]) for (let k = 0, zz = z0 + 0.06; zz < z1 - 0.12; k++) {
      const bw = 0.12 + rand(k + s * 13 + side) * 0.06, bh = 0.18 + rand(k * 3 + s) * 0.12, mi = Math.floor(rand(k * 7 + s * 5 + side * 3 + x) * mats.length);
      const b = box(0.18, bh, bw, mats[mi], x + side * (d / 2 - 0.12), y + 0.0125 + bh / 2, zz + bw / 2, g); b.rotation.y = side < 0 ? Math.PI / 2 * 2 : 0; zz += bw + 0.015;
    }
  }
  return g;
}
export function shop(E) {
  const floorMat = std('#fff', 0.35, { map: tiles('#E9E9E6', '#DADBD8', 8, [3.5, 4.6]) });
  const R = shell(E, { W: 7, BZ: -3.2, FZ: 6, RH: 3.0, floorMat, wall: '#EDEDE8', sideWall: '#E4E6E2', win: [3.0, 3.4], winY: [2.9, 2.95], ceilCol: '#F6F6F4' }), S = R.scene, BZ = R.BZ;
  // drinks fridges along the back wall: glowing white inside, rows of bottles behind glass doors
  const FX0 = -3.3, FX1 = 0.6, fw = FX1 - FX0;
  const fk = std('#2B2F33', 0.5); box(fw, 2.1, 0.06, fk, (FX0 + FX1) / 2, 1.05, BZ + 0.03, S); box(fw, 0.12, 0.72, fk, (FX0 + FX1) / 2, 0.06, BZ + 0.36, S); box(fw, 0.12, 0.72, fk, (FX0 + FX1) / 2, 2.04, BZ + 0.36, S);
  for (const x of [FX0, FX1]) box(0.06, 2.1, 0.72, fk, x, 1.05, BZ + 0.36, S);
  for (let s = 0; s < 4; s++) box(fw - 0.1, 0.02, 0.6, std('#D9DEE0', 0.3, { metalness: 0.4 }), (FX0 + FX1) / 2, 0.24 + s * 0.45, BZ + 0.36, S);
  const inner = new THREE.Mesh(new THREE.PlaneGeometry(fw - 0.1, 1.8), new THREE.MeshStandardMaterial({ color: '#000', emissive: '#F4F8FA', emissiveIntensity: 0.9 })); inner.position.set((FX0 + FX1) / 2, 1.05, BZ + 0.065); S.add(inner);
  for (let s = 0; s < 4; s++) for (let i = 0; i < 30; i++) { const b = prop('bottle'); if (!b) break; b.position.set(FX0 + 0.12 + i * ((fw - 0.24) / 29), 0.25 + s * 0.45, BZ + 0.35); S.add(b);
    b.traverse((o) => { if (o.isMesh && o.material.color && o.material.color.getHexString() === '2c7bd6') { o.material = o.material.clone(); o.material.color.set(PACK[(i + s * 3) % 6]); } }); }
  for (let x = FX0; x <= FX1 + 0.01; x += fw / 5) box(0.04, 1.9, 0.04, std('#1E2226', 0.4, { metalness: 0.5 }), x, 1.05, BZ + 0.71, S);
  const dg = new THREE.Mesh(new THREE.PlaneGeometry(fw, 1.9), new THREE.MeshPhysicalMaterial({ color: '#E8F2F4', roughness: 0.05, transparent: true, opacity: 0.12, depthWrite: false })); dg.position.set((FX0 + FX1) / 2, 1.05, BZ + 0.72); S.add(dg);
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.32), std('#fff', 0.5, { map: label('COLD DRINKS', 1.6, 0.32, '#2F8F83', '#F4F1EA') })); sign.position.set(-1.35, 2.45, BZ + 0.02); S.add(sign);
  // two aisles of shelves running towards the camera
  gondola(S, -1.9, -1.9, 0.6); gondola(S, 0.35, -1.9, 0.6);
  // fruit at the front left: crates on a low stand
  box(1.5, 0.55, 0.75, std('#8A6A4A', 0.7), -2.5, 0.275, 1.7, S);
  [['apple', -2.95], ['bananas', -2.5], ['lemon', -2.05]].forEach(([n, x], i) => { put(S, 'plastic_crate', x, 0.55, 1.7, 0, { h: 0.22 }); const k = n === 'bananas' ? 3 : 9;
    for (let j = 0; j < k; j++) put(S, n, x - 0.1 + (j % 3) * 0.1, 0.62 + Math.floor(j / 3) * 0.02 * (n === 'bananas' ? 3 : 1), 1.6 + Math.floor(j / 3) * 0.1, j * 47 + i * 13, n === 'bananas' ? { w: 0.26 } : undefined); });
  // checkout on the right, near the front
  const CX = 2.4, CZ = 1.4; box(0.6, 0.95, 1.7, std('#3A5A8C', 0.5), CX, 0.475, CZ, S); box(0.7, 0.04, 1.8, std('#E9E9E6', 0.3), CX, 0.97, CZ, S);
  put(S, 'cash_register', CX + 0.05, 0.99, CZ - 0.45, -90, { h: 0.34 }); put(S, 'basket', CX - 0.05, 0.99, CZ + 0.4, 10, { w: 0.42 });
  put(S, 'security_camera', R.X1 - 0.15, 2.7, BZ + 0.4, -135, { h: 0.18 }); put(S, 'wet_floor', -0.8, 0, 2.6, 30);
  // bright, even shop lighting: panels + several point lights
  const panelM = new THREE.MeshBasicMaterial({ color: new THREE.Color('#FFFFFF').multiplyScalar(1.5) });
  for (const x of [-2.4, -0.8, 0.8, 2.4]) for (const z of [-2, 0, 2]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.3), panelM); p.rotation.x = Math.PI / 2; p.position.set(x, R.RH - 0.005, z); S.add(p); }
  const lights = lightRoom(S, R, { warm: '#F4F8FF', fillI: 0.8, ceil: [[-2.4, -1.5, 1], [0, -1.5, 1], [2.2, 0.5, 1], [-0.8, 1.5, 0.9]] });
  return { scene: S, lights, spots: {
    cashier: { at: [CX + 0.65, CZ], ry: -90 }, customer: { at: [CX - 0.72, CZ - 0.1], ry: 90 }, aisle: { at: [-0.78, -0.7], ry: -90 },
    fridge: { at: [-1.2, BZ + 1.35], ry: 180 }, stand: { at: [-0.8, 1.6], ry: 10 } }, update() {} };
}

export const ROOMS = { kitchen, cafe, living, shop };
