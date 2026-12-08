// More sets for the realistic cast, built from the world.js kit (everything drawn in code, no downloaded models or images).
// Same conventions as livingRoom: y = 0 is the floor people stand on, the backdrop is at -z, cameras sit at +z.
// Each returns { scene, lights, spots, update } ; spots are ready-made marks for script.json "stage" ({ at, ry, do, opts }):
//   street(E)            sidewalk in front of a row of shops, curb + road, street lamp, tree, bench
//                         spots: stand [0, 0], bench { at, ry, do: 'sit' }
//   office(E)            open office high up: window wall over the city, three desks with monitors, whiteboard
//                         spots: desk { at, ry: 180, do: 'sit' } (back to camera, screen visible), desk2, desk3, stand
//   bedroom(E, {night})  bed against the back wall, nightstands + lamps, phone, window with curtains, wardrobe
//                         spots: bed { at, ry: 0, do: 'lie', opts: { sleep: true, y } } (y lifts her onto the mattress), bedside, stand
//                         night: dark blue window, lamps on, phone screen glowing; phone.setOn(bool)
import * as THREE from 'three';
import { rbox, capsule, smin, noise3 } from './sdf.js';
import { SHADOW } from './engine.js';
import { rand, std, shadowed, tex, box, shade, planks, plaster, facade, skyDome, tree, outdoors, sdfMesh, curtain, frameArt, plant } from './world.js';

// ───────── shared bits ─────────
export function dirLight(scene, col, I, pos, target, size, shadow = true, radius = 6) {
  const l = new THREE.DirectionalLight(col, I); l.position.set(...pos); l.target.position.set(...target);
  if (shadow) {
    l.castShadow = true; l.shadow.mapSize.set(SHADOW, SHADOW); l.shadow.bias = -0.0004; l.shadow.normalBias = 0.02; l.shadow.radius = radius;
    Object.assign(l.shadow.camera, { left: -size, right: size, top: size, bottom: -size, near: 0.5, far: 40 }); l.shadow.camera.updateProjectionMatrix();
  }
  scene.add(l, l.target); return l;
}
export const label = (text, w, h, bg, fg, font = '800') => tex(512, Math.round((512 * h) / w), (g, W, H) => {
  g.fillStyle = bg; g.fillRect(0, 0, W, H); g.fillStyle = fg; g.font = `${font} ${Math.round(H * 0.56)}px Inter, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, W / 2, H * 0.54);
});
/** a mug with a handle */
function mug(col = '#E9E4DA') {
  const g = new THREE.Group(), m = std(col, 0.35);
  const body = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.037, 0.095, 28, 1, true), new THREE.MeshStandardMaterial({ color: col, roughness: 0.35, side: THREE.DoubleSide }))); body.position.y = 0.0475; g.add(body);
  const bot = new THREE.Mesh(new THREE.CircleGeometry(0.037, 24), m); bot.rotation.x = -Math.PI / 2; bot.position.y = 0.002; g.add(bot);
  const coffee = new THREE.Mesh(new THREE.CircleGeometry(0.038, 24), std('#3B2416', 0.2)); coffee.rotation.x = -Math.PI / 2; coffee.position.y = 0.08; g.add(coffee);
  const h = shadowed(new THREE.Mesh(new THREE.TorusGeometry(0.024, 0.006, 8, 20, Math.PI), m)); h.rotation.z = -Math.PI / 2; h.position.set(0.04, 0.05, 0); g.add(h);
  return g;
}
/** screen texture: a calm work UI (sidebar, header, chart, text lines) — no real product */
function screenTex(seed = 1, dark = false) {
  return tex(640, 380, (g, w, h) => {
    const bg = dark ? '#1C2430' : '#F4F6F8', ink = dark ? '#3A4658' : '#D5DBE2';
    g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = dark ? '#141B24' : '#E3E8EE'; g.fillRect(0, 0, 110, h);
    for (let i = 0; i < 9; i++) { g.fillStyle = i === 2 ? '#2F8F83' : ink; g.fillRect(16, 40 + i * 30, 70 - rand(i + seed) * 30, 10); }
    g.fillStyle = dark ? '#243042' : '#FFFFFF'; g.fillRect(130, 20, w - 150, 150);
    g.strokeStyle = '#2F8F83'; g.lineWidth = 4; g.beginPath();
    for (let i = 0; i <= 20; i++) g.lineTo(145 + i * ((w - 180) / 20), 140 - (40 + 60 * rand(i * 1.7 + seed) * (0.4 + i / 30)));
    g.stroke(); g.fillStyle = '#E0B04A'; for (let i = 0; i < 6; i++) g.fillRect(150 + i * 70, 150 - 30 - rand(i + seed * 3) * 0, 30, 0);
    for (let r = 0; r < 6; r++) { g.fillStyle = ink; g.fillRect(130, 195 + r * 28, (w - 170) * (0.5 + 0.5 * rand(r * 3 + seed)), 11); }
  });
}

// ═════════════════════════ STREET ═════════════════════════
function shopfront(w, hgt, wall, awning, sign, seed) {
  const g = new THREE.Group(), GF = 3.6, T = 0.4;
  // upper floors: facade texture on the front face only
  const f = facade(wall, seed); f.repeat.set(Math.max(1, Math.round(w / 2.6)), Math.max(1, Math.round((hgt - GF) / 3.2)));
  const up = new THREE.Mesh(new THREE.BoxGeometry(w, hgt - GF, 6), [std(wall, 0.9), std(wall, 0.9), std(shade(wall, 0.04), 0.9), std(wall, 0.9), std('#fff', 0.85, { map: f }), std(wall, 0.9)]);
  up.position.set(0, GF + (hgt - GF) / 2, -3); up.receiveShadow = true; up.castShadow = true; g.add(up);
  const cornice = box(w + 0.1, 0.18, 0.3, std(shade(wall, 0.08), 0.7), 0, GF + 0.05, 0.05, g);
  // ground floor: pilasters, sign band, glazing, door
  const pil = std(shade(wall, -0.06), 0.8);
  box(0.35, GF, T, pil, -w / 2 + 0.175, GF / 2, -T / 2, g); box(0.35, GF, T, pil, w / 2 - 0.175, GF / 2, -T / 2, g);
  box(w - 0.7, 0.55, T, pil, 0, GF - 0.32, -T / 2, g); box(w - 0.7, 0.45, T, pil, 0, 0.225, -T / 2, g);
  const signM = new THREE.Mesh(new THREE.PlaneGeometry(Math.min(w - 1.2, 2.6), 0.42), std('#fff', 0.6, { map: label(sign, Math.min(w - 1.2, 2.6), 0.42, '#1F2B2E', '#F3EBDD') }));
  signM.position.set(0, GF - 0.32, 0.005); g.add(signM);
  // the shop inside (a lit back wall with shelves) seen through dark glass
  const gw = w - 0.7, gh = GF - 1.0;
  const inside = new THREE.Mesh(new THREE.PlaneGeometry(gw, gh), new THREE.MeshStandardMaterial({ color: '#fff', roughness: 0.9, emissive: '#fff', emissiveIntensity: 0.32, map: tex(512, 320, (c, W, H) => {
    c.fillStyle = shade(awning, 0.32); c.fillRect(0, 0, W, H);
    for (let s = 0; s < 3; s++) { c.fillStyle = '#5A4632'; c.fillRect(0, 70 + s * 80, W, 6); for (let i = 0; i < 26; i++) { c.fillStyle = ['#C9573F', '#E0B04A', '#2F8F83', '#E9E1D0', '#3A4A6B'][(i + s + seed) % 5]; const bw = 10 + rand(i + s * 7 + seed) * 10; c.fillRect(i * 20 + 4, 70 + s * 80 - 30 - rand(i * 3 + s) * 14, bw, 30 + rand(i * 3 + s) * 14); } }
    c.fillStyle = 'rgba(255,240,210,0.25)'; c.fillRect(0, 0, W, 40);
  }) }));
  inside.position.set(0, 0.45 + gh / 2, -1.4); g.add(inside);
  const side = std(shade(awning, 0.2), 0.9); box(0.02, gh, 1.4, side, -gw / 2, 0.45 + gh / 2, -0.7, g); box(0.02, gh, 1.4, side, gw / 2, 0.45 + gh / 2, -0.7, g);
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(gw, gh), new THREE.MeshPhysicalMaterial({ color: '#AFC3CC', roughness: 0.03, metalness: 0.1, transparent: true, opacity: 0.28, envMapIntensity: 2.2, depthWrite: false }));
  glass.position.set(0, 0.45 + gh / 2, -0.12); g.add(glass);
  const frM = std('#1E2426', 0.4);
  box(gw, 0.05, 0.06, frM, 0, 0.47, -0.12, g); box(gw, 0.05, 0.06, frM, 0, 0.45 + gh, -0.12, g);
  // door (right third)
  const dx = gw / 2 - 0.65; box(0.05, gh, 0.06, frM, dx - 0.5, 0.45 + gh / 2, -0.12, g); box(0.05, gh, 0.06, frM, dx + 0.5, 0.45 + gh / 2, -0.12, g);
  box(0.02, 0.4, 0.04, std('#C8C8C8', 0.2, { metalness: 0.9 }), dx - 0.38, 1.3, -0.07, g);
  // awning: sloped striped fabric
  const stripes = tex(256, 64, (c, W, H) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#F1EBDF' : awning; c.fillRect((i * W) / 8, 0, W / 8, H); } }, [Math.round(w / 1.4), 1]);
  const aw = shadowed(new THREE.Mesh(new THREE.BoxGeometry(w - 0.5, 0.025, 1.25), std('#fff', 0.9, { map: stripes }))); aw.position.set(0, GF - 0.78, 0.55); aw.rotation.x = 0.32; g.add(aw);
  const valance = shadowed(new THREE.Mesh(new THREE.BoxGeometry(w - 0.5, 0.2, 0.02), std('#fff', 0.9, { map: stripes }))); valance.position.set(0, GF - 1.08, 1.15); g.add(valance);
  return g;
}
export function street(E) {
  E.renderer.localClippingEnabled = true;
  const scene = new THREE.Scene(); scene.environment = E.envMap; scene.environmentIntensity = 0.35;
  scene.background = new THREE.Color('#9CC3E6'); scene.fog = new THREE.Fog('#CFDCE4', 16, 70); skyDome(scene);
  const BZ = -3.2, CURB = 1.9;
  // sidewalk slabs (0.6 m) + curb + road one step down
  const slab = tex(512, 512, (g, w, h) => { g.fillStyle = '#B7B2A9'; g.fillRect(0, 0, w, h); for (let i = 0; i < 4000; i++) { g.fillStyle = `rgba(${rand(i) > 0.5 ? '255,255,250' : '70,64,58'},0.08)`; g.fillRect(rand(i * 2.3) * w, rand(i * 3.1) * h, 2, 2); } for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = `rgba(0,0,0,${0.02 + rand(i * 4 + j) * 0.05})`; g.fillRect(i * 128 + 2, j * 128 + 2, 124, 124); } g.fillStyle = '#7E7970'; for (let i = 0; i <= 4; i++) { g.fillRect(i * 128 - 2, 0, 4, h); g.fillRect(0, i * 128 - 2, w, 4); } }, [60 / 2.4, (CURB - BZ) / 2.4]);
  const walk = new THREE.Mesh(new THREE.PlaneGeometry(60, CURB - BZ), std('#fff', 0.88, { map: slab })); walk.rotation.x = -Math.PI / 2; walk.position.set(0, 0, (BZ + CURB) / 2); walk.receiveShadow = true; scene.add(walk);
  box(60, 0.16, 0.18, std('#9E9A93', 0.85), 0, -0.07, CURB + 0.09, scene);
  const asphalt = tex(512, 512, (g, w, h) => { g.fillStyle = '#45464A'; g.fillRect(0, 0, w, h); for (let i = 0; i < 6000; i++) { g.fillStyle = `rgba(255,255,255,${rand(i) * 0.07})`; g.fillRect(rand(i + 3) * w, rand(i + 4) * h, 2, 2); } for (let i = 0; i < 6; i++) { g.strokeStyle = 'rgba(20,20,22,0.35)'; g.lineWidth = 2; g.beginPath(); g.moveTo(rand(i) * w, 0); for (let s = 1; s < 8; s++) g.lineTo(rand(i) * w + Math.sin(s + i) * 20, (s * h) / 7); g.stroke(); } }, [15, 3]);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(60, 12), std('#fff', 0.82, { map: asphalt })); road.rotation.x = -Math.PI / 2; road.position.set(0, -0.15, CURB + 0.18 + 6); road.receiveShadow = true; scene.add(road);
  for (let i = -10; i < 10; i++) box(1.8, 0.005, 0.12, std('#E8E2CC', 0.6), i * 3.2, -0.145, CURB + 4.2, scene);
  // a row of shops (ours: generic names)
  [['#D9CBB4', 12, '#2F8F83', 'BAKERY'], ['#B9785C', 15, '#C9573F', 'BOOKS'], ['#E3DED3', 11, '#3A4A6B', 'PHARMACY'], ['#8FA3A8', 17, '#E0B04A', 'CAFÉ'], ['#C9A27A', 13, '#5E9A50', 'MARKET'], ['#A8B39A', 12, '#7C5BA6', 'FLOWERS'], ['#DCC7A0', 16, '#C9573F', 'DELI']]
    .forEach(([c, hgt, aw, sign], i) => { const w = 4.6, s = shopfront(w, hgt, c, aw, sign, i); s.position.set((i - 3) * w, 0, BZ); scene.add(s); });
  // street lamp, a tree in a pit, bench, bin, bollards
  const metal = std('#2A3034', 0.45, { metalness: 0.5 });
  const lamp = new THREE.Group(); lamp.position.set(2.7, 0, CURB - 0.45); scene.add(lamp);
  const pole = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.075, 5, 14), metal)); pole.position.y = 2.5; lamp.add(pole);
  const arm = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.9, 8), metal)); arm.rotation.x = Math.PI / 2; arm.position.set(0, 4.9, 0.4); lamp.add(arm);
  const head = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.26, 0.18, 20), metal)); head.position.set(0, 4.86, 0.85); lamp.add(head);
  const pit = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.1), std('#5A4634', 1)); pit.rotation.x = -Math.PI / 2; pit.position.set(-2.6, 0.004, CURB - 0.7); scene.add(pit);
  const t1 = tree(11, 5.2, '#4F7F3E'); t1.position.set(-2.6, 0, CURB - 0.7); scene.add(t1);
  const t2 = tree(14, 5.6, '#5E8A3A'); t2.position.set(8.2, 0, CURB - 0.7); scene.add(t2);
  const t3 = tree(17, 5, '#466F3A'); t3.position.set(-11, 0, CURB - 0.7); scene.add(t3);
  // bench against the shops (seat 0.47 m high)
  const bench = new THREE.Group(); bench.position.set(-1.0, 0, BZ + 0.75); scene.add(bench);
  const wood = std('#9A6B42', 0.55);
  for (let i = 0; i < 4; i++) box(1.6, 0.035, 0.09, wood, 0, 0.455, -0.17 + i * 0.105, bench);
  for (let i = 0; i < 2; i++) { const s = box(1.6, 0.09, 0.03, wood, 0, 0.62 + i * 0.13, -0.27, bench); s.rotation.x = -0.15; }
  [-0.7, 0.7].forEach((x) => { box(0.05, 0.44, 0.05, metal, x, 0.22, 0.12, bench); box(0.05, 0.85, 0.05, metal, x, 0.42, -0.24, bench); box(0.05, 0.04, 0.42, metal, x, 0.43, -0.05, bench); });
  const bin = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.22, 0.85, 24), std('#2F4F4A', 0.5, { metalness: 0.3 }))); bin.position.set(1.3, 0.425, BZ + 0.55); scene.add(bin);
  for (let i = 0; i < 4; i++) { const b = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.8, 12), metal)); b.position.set(-6 + i * 1.6 + (i > 1 ? 9 : 0), 0.4, CURB - 0.3); scene.add(b); }
  // light: high daytime sun from front-left (faces lit, shadows fall back toward the shops), sky bounce
  const sun = dirLight(scene, '#FFEBCB', 3.3, [-5, 10, 8], [0, 0.8, -1], 9, true, 4);
  const fill = dirLight(scene, '#E4EEF8', 0.6, [4, 3, 6], [0, 1, 0], 4, false);
  scene.add(new THREE.HemisphereLight('#DDEBF7', '#8A8070', 0.75));
  return { scene, lights: { key: sun, sun, fill }, spots: { stand: { at: [0, 0], ry: 0 }, bench: { at: [-1.0, BZ + 0.75 + 0.1], ry: 0, do: 'sit' }, curb: [0, CURB - 0.2] }, update() {} };
}

// ═════════════════════════ OFFICE ═════════════════════════
function officeChair(col = '#2B3036') {
  const g = new THREE.Group(), m = std(col, 0.6), metal = std('#9AA1A8', 0.3, { metalness: 0.8 });
  for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2, leg = shadowed(new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.03, 0.3), metal)); leg.position.set(Math.sin(a) * 0.15, 0.06, Math.cos(a) * 0.15); leg.rotation.y = a; g.add(leg); const w = shadowed(new THREE.Mesh(new THREE.SphereGeometry(0.025, 10, 8), std('#111', 0.5))); w.position.set(Math.sin(a) * 0.29, 0.025, Math.cos(a) * 0.29); g.add(w); }
  const post = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.33, 10), metal)); post.position.y = 0.24; g.add(post);
  g.add(sdfMesh((p) => rbox(p, [0, 0.43, 0], [0.24, 0.035, 0.23], 0.035), [[-0.3, 0.36, -0.3], [0.3, 0.5, 0.3]], 0.015, m));
  // backrest on the +z side (the chair faces -z: toward the desk)
  g.add(sdfMesh((p) => smin(rbox(p, [0, 0.82, 0.25], [0.22, 0.25, 0.03], 0.04), capsule(p, [0, 0.47, 0.22], [0, 0.6, 0.26], 0.025, 0.025), 0.03), [[-0.3, 0.42, 0.15], [0.3, 1.12, 0.33]], 0.015, m));
  return g;
}
function workDesk(seed, chairCol) {
  const g = new THREE.Group(), top = std('#EEEAE3', 0.45), leg = std('#2A2E33', 0.4, { metalness: 0.4 });
  box(1.5, 0.03, 0.72, top, 0, 0.74, 0, g);
  [[-0.7, 0], [0.7, 0]].forEach(([x]) => { box(0.04, 0.72, 0.04, leg, x, 0.36, -0.3, g); box(0.04, 0.72, 0.04, leg, x, 0.36, 0.3, g); box(0.04, 0.04, 0.64, leg, x, 0.04, 0, g); });
  box(1.4, 0.3, 0.02, leg, 0, 0.58, -0.32, g);
  // monitor facing +z (the person sits on the +z side, back to the camera, so the camera sees the screen)
  const mon = new THREE.Group(); mon.position.set(0, 0.755, -0.16); g.add(mon);
  box(0.22, 0.012, 0.16, leg, 0, 0.006, 0, mon); box(0.04, 0.2, 0.03, leg, 0, 0.11, -0.02, mon);
  box(0.64, 0.38, 0.03, std('#15181C', 0.35), 0, 0.33, 0, mon);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.345), new THREE.MeshStandardMaterial({ color: '#000', emissive: '#fff', emissiveMap: screenTex(seed, seed % 2 === 1), emissiveIntensity: 0.9, roughness: 0.3 })); scr.position.set(0, 0.335, 0.016); mon.add(scr);
  box(0.42, 0.015, 0.14, std('#D9DCE0', 0.5), 0, 0.763, 0.14, g);                     // keyboard
  const mouse = shadowed(new THREE.Mesh(new THREE.SphereGeometry(0.03, 16, 10), std('#D9DCE0', 0.4))); mouse.scale.set(0.8, 0.45, 1.25); mouse.position.set(0.32, 0.765, 0.15); g.add(mouse);
  const mg = mug(['#E9E4DA', '#2F8F83', '#C9573F'][seed % 3]); mg.position.set(-0.45, 0.755, 0.12); g.add(mg);
  box(0.21, 0.015, 0.28, std(['#3A4A6B', '#E0B04A', '#C9573F'][seed % 3], 0.7), -0.52, 0.762, -0.12, g).rotation.y = 0.2;   // notebook
  const pot = plant(seed, 0.42); pot.scale.setScalar(0.32); pot.position.set(0.6, 0.755, -0.2); g.add(pot);
  const ch = officeChair(chairCol); ch.position.set(0, 0, 0.6); ch.rotation.y = (rand(seed) - 0.5) * 0.3; g.add(ch);
  return { group: g, chair: ch, screen: scr };
}
export function office(E) {
  E.renderer.localClippingEnabled = true;
  const scene = new THREE.Scene(); scene.environment = E.envMap; scene.environmentIntensity = 0.4;
  scene.background = new THREE.Color('#A9C8E4'); scene.fog = new THREE.Fog('#C9D8E2', 25, 110); skyDome(scene);
  outdoors(scene, { floorY: -18, z0: -3.2 });          // 6th floor: the street is far below
  const towers = [['#8FA3A8', 46], ['#C9C3B8', 38], ['#6F8796', 55], ['#D9CBB4', 30], ['#A0AEB4', 42], ['#B9785C', 34]];
  towers.forEach(([c, h], i) => { const f = facade(c, i + 20); f.repeat.set(4, Math.round(h / 3)); const b = new THREE.Mesh(new THREE.BoxGeometry(12, h, 12), [std(c, 0.9), std(c, 0.9), std(c, 0.9), std(c, 0.9), std('#fff', 0.85, { map: f }), std(c, 0.9)]); b.position.set(-38 + i * 15 + rand(i) * 4, h / 2 - 18, -48 - rand(i * 5) * 14); scene.add(b); });
  const RX0 = -3.6, RX1 = 3.6, BZ = -2.8, RH = 2.9, FZ = 9;
  // carpet tiles
  const carpet = tex(512, 512, (g, w, h) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = shade('#5E676E', (rand(i * 4 + j) - 0.5) * 0.05); g.fillRect(i * 128, j * 128, 128, 128); for (let k = 0; k < 500; k++) { g.fillStyle = `rgba(${rand(k + i * 9 + j) > 0.5 ? '255,255,255' : '0,0,0'},0.05)`; const vert = (i + j) % 2; g.fillRect(i * 128 + rand(k * 2.1 + j) * 128, j * 128 + rand(k * 3.3 + i) * 128, vert ? 1 : 4, vert ? 4 : 1); } } g.strokeStyle = 'rgba(0,0,0,0.18)'; g.lineWidth = 2; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 128, 0); g.lineTo(i * 128, h); g.moveTo(0, i * 128); g.lineTo(w, i * 128); g.stroke(); } }, [(RX1 - RX0) / 2, (FZ - BZ) / 2]);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(RX1 - RX0, FZ - BZ), std('#fff', 0.95, { map: carpet })); floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, (BZ + FZ) / 2); floor.receiveShadow = true; scene.add(floor);
  // ceiling with light panels
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(RX1 - RX0, FZ - BZ), std('#F2F2EF', 0.95)); ceil.rotation.x = Math.PI / 2; ceil.position.set(0, RH, (BZ + FZ) / 2); scene.add(ceil);
  const panelM = new THREE.MeshBasicMaterial({ color: new THREE.Color('#FFFFFF').multiplyScalar(1.6) });
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { const p = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.6), panelM); p.rotation.x = Math.PI / 2; p.position.set(-2.4 + i * 2.4, RH - 0.005, -1.8 + j * 2.4); scene.add(p); }
  // window wall: full-height glass, mullions every 1.2 m, a low sill
  const frM = std('#23282C', 0.35, { metalness: 0.3 });
  box(RX1 - RX0, 0.12, 0.25, std('#D9D6CF', 0.6), 0, 0.06, BZ, scene);
  for (let x = RX0; x <= RX1 + 0.01; x += 1.2) box(0.06, RH, 0.12, frM, x, RH / 2, BZ, scene);
  box(RX1 - RX0, 0.06, 0.12, frM, 0, 2.35, BZ, scene); box(RX1 - RX0, 0.25, 0.14, frM, 0, RH - 0.125, BZ, scene);
  const pane = new THREE.Mesh(new THREE.PlaneGeometry(RX1 - RX0, RH), new THREE.MeshPhysicalMaterial({ color: '#D5E6EE', roughness: 0.02, transparent: true, opacity: 0.1, depthWrite: false, envMapIntensity: 1.5 })); pane.position.set(0, RH / 2, BZ - 0.02); scene.add(pane);
  // side walls: light grey plaster; whiteboard on the left, art + plant on the right
  const T = 0.2;
  box(T, RH, FZ - BZ, std('#fff', 0.92, { map: plaster('#D8D6D0') }), RX0 - T / 2, RH / 2, (BZ + FZ) / 2, scene);
  box(T, RH, FZ - BZ, std('#fff', 0.92, { map: plaster('#CFC8BC') }), RX1 + T / 2, RH / 2, (BZ + FZ) / 2, scene);
  const wb = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.05), std('#fff', 0.25, { map: tex(760, 420, (g, w, h) => {
    g.fillStyle = '#F7F8F6'; g.fillRect(0, 0, w, h); g.lineWidth = 5; g.strokeStyle = '#2F5F7F'; g.beginPath(); g.moveTo(60, 340); g.lineTo(60, 60); g.moveTo(60, 340); g.lineTo(420, 340); g.stroke();
    g.strokeStyle = '#C9573F'; g.beginPath(); [[60, 320], [130, 280], [200, 300], [270, 200], [340, 170], [410, 90]].forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke();
    g.strokeStyle = '#2A2D33'; g.lineWidth = 3; for (let r = 0; r < 5; r++) { g.beginPath(); g.moveTo(480, 80 + r * 40); g.lineTo(480 + 120 + rand(r) * 80, 80 + r * 40); g.stroke(); }
    [['#F2D36B', 500, 290], ['#9BD0C6', 590, 300], ['#F4A98F', 680, 285]].forEach(([c, x, y]) => { g.fillStyle = c; g.fillRect(x, y, 70, 70); });
  }) }));
  wb.rotation.y = Math.PI / 2; wb.position.set(RX0 + 0.02, 1.5, 0.2); scene.add(wb);
  box(0.03, 1.1, 1.95, std('#B8BDC2', 0.3, { metalness: 0.6 }), RX0 + 0.01, 1.5, 0.2, scene).scale.set(1, 1, 1);
  wb.position.x = RX0 + 0.03;
  const art = frameArt(0.8, 1.0, (g, w, h) => { g.fillStyle = '#EDE6DA'; g.fillRect(0, 0, w, h); g.fillStyle = '#2F8F83'; g.fillRect(w * 0.15, h * 0.15, w * 0.5, h * 0.4); g.fillStyle = '#E0B04A'; g.beginPath(); g.arc(w * 0.62, h * 0.62, w * 0.22, 0, 7); g.fill(); g.fillStyle = '#C9573F'; g.fillRect(w * 0.2, h * 0.7, w * 0.25, h * 0.12); }, '#2A2A2A');
  art.rotation.y = -Math.PI / 2; art.position.set(RX1 - 0.02, 1.6, 0.4); scene.add(art);
  const p1 = plant(3, 1.5); p1.position.set(RX1 - 0.45, 0, BZ + 0.5); scene.add(p1);
  const p2 = plant(7, 1.2); p2.position.set(RX0 + 0.45, 0, BZ + 0.5); scene.add(p2);
  // three desks in a row along the window; the middle one is the hero's
  const desks = [[-2.0, 2, '#4A5560'], [0.2, 1, '#2B3036'], [2.4, 3, '#5A3F3A']].map(([x, s, c]) => { const d = workDesk(s, c); d.group.position.set(x, 0, BZ + 1.55); scene.add(d.group); return d; });
  // light: cool daylight from the window behind (rim), soft front key with shadows, ceiling panels as a top fill
  const win = dirLight(scene, '#EAF2FA', 2.2, [1.5, 6, -12], [0, 0.8, 0], 6, true, 6);
  const key = dirLight(scene, '#F6F1E8', 1.7, [-1.6, 3.6, 6.5], [0.2, 0.9, -1.0], 4.5, true, 8);
  for (const x of [-2.4, 0, 2.4]) { const pl = new THREE.PointLight('#FFF6EA', 1.4, 5, 2); pl.position.set(x, RH - 0.15, -0.3); scene.add(pl); }
  scene.add(new THREE.HemisphereLight('#EEF3F7', '#6B6A66', 0.65));
  const dz = BZ + 1.55, seat = (x) => ({ at: [x, dz + 0.6 - 0.12], ry: 180, do: 'sit' });
  return { scene, desks, lights: { key, sun: win, rim: win }, spots: { desk: seat(0.2), desk2: seat(-2.0), desk3: seat(2.4), stand: { at: [0.9, 0.4], ry: 0 } }, update() {} };
}

// ═════════════════════════ BEDROOM ═════════════════════════
export function bedroom(E, { night = false } = {}) {
  E.renderer.localClippingEnabled = true;
  const scene = new THREE.Scene(); scene.environment = E.envMap; scene.environmentIntensity = night ? 0.06 : 0.26;
  if (night) {
    scene.background = new THREE.Color('#0D1A2E'); scene.fog = new THREE.Fog('#0D1A2E', 14, 60);
    const sky = new THREE.Mesh(new THREE.SphereGeometry(90, 32, 16), new THREE.MeshBasicMaterial({ side: THREE.BackSide, fog: false, depthWrite: false, map: tex(8, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#060C1A'); gr.addColorStop(0.48, '#1B2C4A'); gr.addColorStop(0.52, '#24324A'); gr.addColorStop(1, '#0A0F18'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }) }));
    sky.renderOrder = -1; scene.add(sky);
    const moon = new THREE.Mesh(new THREE.SphereGeometry(1.6, 24, 16), new THREE.MeshBasicMaterial({ color: new THREE.Color('#EAF0FF').multiplyScalar(1.6), fog: false })); moon.position.set(22, 26, -70); scene.add(moon);
  } else { scene.background = new THREE.Color('#9CC3E6'); scene.fog = new THREE.Fog('#C8D8E2', 18, 75); skyDome(scene); }
  const out = outdoors(scene, { floorY: -4.2 });
  if (night) out.traverse((o) => { if (o.isMesh && o.material && !Array.isArray(o.material)) { o.material = o.material.clone(); o.material.color.multiplyScalar(0.35); } });
  const RX0 = -2.7, RX1 = 3.0, BZ = -2.3, RH = 2.7, FZ = 9.5, WX0 = 1.75, WX1 = 2.75, WY0 = 0.8, WY1 = 2.3, T = 0.2;
  const P = planks('#B08560'); [P.map, P.bump].forEach((t) => t.repeat.set(3, 6));
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(RX1 - RX0, FZ - BZ), std('#fff', 0.55, { map: P.map, bumpMap: P.bump, bumpScale: 1.2 })); floor.rotation.x = -Math.PI / 2; floor.position.set((RX0 + RX1) / 2, 0, (BZ + FZ) / 2); floor.receiveShadow = true; scene.add(floor);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(RX1 - RX0, FZ - BZ), std('#EFE8DC', 0.95)); ceil.rotation.x = Math.PI / 2; ceil.position.set((RX0 + RX1) / 2, RH, (BZ + FZ) / 2); scene.add(ceil);
  // back wall (dusty blue) with a window hole on the right
  const wallM = std('#fff', 0.92, { map: plaster('#7D8FA3') }), bz = BZ - T / 2;
  box(WX0 - RX0, RH, T, wallM, (RX0 + WX0) / 2, RH / 2, bz, scene); box(RX1 - WX1, RH, T, wallM, (WX1 + RX1) / 2, RH / 2, bz, scene);
  box(WX1 - WX0, WY0, T, wallM, (WX0 + WX1) / 2, WY0 / 2, bz, scene); box(WX1 - WX0, RH - WY1, T, wallM, (WX0 + WX1) / 2, (RH + WY1) / 2, bz, scene);
  box(T, RH, FZ - BZ, std('#fff', 0.92, { map: plaster('#D9CFC2') }), RX0 - T / 2, RH / 2, (BZ + FZ) / 2, scene);
  box(T, RH, FZ - BZ, std('#fff', 0.92, { map: plaster('#D9CFC2') }), RX1 + T / 2, RH / 2, (BZ + FZ) / 2, scene);
  const trim = std('#F2EEE6', 0.5);
  box(RX1 - RX0, 0.1, 0.02, trim, (RX0 + RX1) / 2, 0.05, BZ + 0.01, scene); box(0.02, 0.1, FZ - BZ, trim, RX0 + 0.01, 0.05, (BZ + FZ) / 2, scene);
  const frM = std('#F0ECE4', 0.4);
  for (const [w, h, x, y] of [[WX1 - WX0 + 0.1, 0.07, (WX0 + WX1) / 2, WY1], [WX1 - WX0 + 0.1, 0.07, (WX0 + WX1) / 2, WY0], [0.07, WY1 - WY0, WX0, (WY0 + WY1) / 2], [0.07, WY1 - WY0, WX1, (WY0 + WY1) / 2], [0.04, WY1 - WY0, (WX0 + WX1) / 2, (WY0 + WY1) / 2]]) box(w, h, 0.08, frM, x, y, BZ - 0.1, scene);
  box(WX1 - WX0 + 0.2, 0.04, 0.24, frM, (WX0 + WX1) / 2, WY0 - 0.01, BZ + 0.02, scene);
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, WX1 - WX0 + 0.8, 8), std('#2A2A2A', 0.3)); rod.rotation.z = Math.PI / 2; rod.position.set((WX0 + WX1) / 2, WY1 + 0.18, BZ + 0.12); scene.add(rod);
  [WX0 - 0.22, WX1 + 0.18].forEach((x) => { const c = curtain(0.4, WY1 + 0.15, '#E6DCCB'); c.position.set(x, (WY1 + 0.15) / 2 + 0.05, BZ + 0.1); scene.add(c); });
  // the bed: upholstered headboard, base, mattress, duvet, pillows, a throw at the foot
  const BX = 0.2, bedZ0 = BZ + 0.05, L = 2.05, W = 1.6, MT = 0.57;
  const linen = night ? '#C9D2DE' : '#EFEBE3', duvetC = night ? '#8EA0B8' : '#E6DED0';
  g_add(scene, sdfMesh((p) => rbox(p, [0, 0.62, 0], [W / 2 + 0.06, 0.6, 0.05], 0.05), [[-W / 2 - 0.15, -0.05, -0.12], [W / 2 + 0.15, 1.3, 0.12]], 0.02, std('#4F5F6E', 0.95)), BX, 0, bedZ0 + 0.04);
  g_add(scene, sdfMesh((p) => rbox(p, [0, 0.17, 0], [W / 2, 0.13, L / 2], 0.04), [[-W / 2 - 0.08, -0.02, -L / 2 - 0.08], [W / 2 + 0.08, 0.36, L / 2 + 0.08]], 0.025, std('#6B4A33', 0.6)), BX, 0, bedZ0 + 0.1 + L / 2);
  g_add(scene, sdfMesh((p) => rbox(p, [0, MT - 0.11, 0], [W / 2 - 0.03, 0.11, L / 2 - 0.03], 0.06), [[-W / 2, 0.25, -L / 2], [W / 2, MT + 0.03, L / 2]], 0.022, std(linen, 0.95)), BX, 0, bedZ0 + 0.1 + L / 2);
  const dz0 = bedZ0 + 0.62, dL = L - 0.55;
  g_add(scene, sdfMesh((p) => rbox(p, [0, MT + 0.02, 0], [W / 2 + 0.03, 0.05 + 0.012 * noise3(p[0] * 4, 0, p[2] * 4), dL / 2], 0.05) + 0.01 * noise3(p[0] * 9, p[1] * 9, p[2] * 9), [[-W / 2 - 0.12, MT - 0.1, -dL / 2 - 0.1], [W / 2 + 0.12, MT + 0.14, dL / 2 + 0.1]], 0.02, std(duvetC, 0.95)), BX, 0, dz0 + dL / 2);
  g_add(scene, sdfMesh((p) => rbox(p, [0, MT + 0.03, 0], [W / 2 + 0.04, 0.06, 0.18], 0.05), [[-W / 2 - 0.12, MT - 0.1, -0.26], [W / 2 + 0.12, MT + 0.14, 0.26]], 0.02, std(night ? '#3E556E' : '#C9573F', 0.95)), BX, 0, bedZ0 + L - 0.15);
  [-0.38, 0.38].forEach((x, i) => g_add(scene, sdfMesh((p) => rbox(p, [0, 0, 0], [0.3, 0.06 - 0.03 * Math.abs(p[0]) / 0.3, 0.17], 0.06), [[-0.38, -0.12, -0.25], [0.38, 0.12, 0.25]], 0.015, std(linen, 0.95)), BX + x, MT + 0.07, bedZ0 + 0.3).rotation.set(-0.35, i ? -0.06 : 0.05, 0));
  // nightstands, lamps, a phone
  const oak = std('#B88A5A', 0.5), lampsOn = [];
  [BX - W / 2 - 0.36, BX + W / 2 + 0.36].forEach((x, i) => {
    box(0.48, 0.52, 0.42, oak, x, 0.29, bedZ0 + 0.24, scene); box(0.44, 0.005, 0.01, std('#6B4A33', 0.5), x, 0.33, bedZ0 + 0.452, scene);
    for (const lx of [-0.2, 0.2]) box(0.03, 0.04, 0.03, std('#2A2A2A', 0.4), x + lx, 0.02, bedZ0 + 0.24, scene);
    const base = sdfMesh((p) => capsule(p, [0, 0, 0], [0, 0.12, 0], 0.06, 0.03), [[-0.08, -0.07, -0.08], [0.08, 0.17, 0.08]], 0.008, std(i ? '#2F8F83' : '#E9E4DA', 0.35)); base.position.set(x - 0.06 + i * 0.1, 0.6, bedZ0 + 0.18); scene.add(base);
    const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 0.17, 28, 1, true), std('#F1E4C8', 0.8, { side: THREE.DoubleSide, emissive: '#FFC27A', emissiveIntensity: night ? 1.4 : 0.25 })); sh.position.set(x - 0.06 + i * 0.1, 0.83, bedZ0 + 0.18); shadowed(sh); scene.add(sh);
    const ll = new THREE.PointLight('#FFB86B', night ? 3.2 : 0.5, 4, 2); ll.position.set(x - 0.06 + i * 0.1, 0.78, bedZ0 + 0.3); scene.add(ll); lampsOn.push(ll);
  });
  const phone = new THREE.Group(); phone.position.set(BX + W / 2 + 0.3, 0.556, bedZ0 + 0.36); phone.rotation.y = 0.4; scene.add(phone);
  box(0.075, 0.009, 0.155, std('#16181B', 0.3), 0, 0, 0, phone);
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(0.068, 0.146), new THREE.MeshBasicMaterial({ color: '#fff', map: tex(136, 292, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#4FA3D8'); gr.addColorStop(1, '#7C5BA6'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,0.9)'; g.font = '800 40px Inter, sans-serif'; g.textAlign = 'center'; g.fillText('3:12', w / 2, 80); g.fillStyle = 'rgba(255,255,255,0.35)'; for (let i = 0; i < 3; i++) g.fillRect(14, 140 + i * 40, w - 28, 28); }) }));
  glow.rotation.x = -Math.PI / 2; glow.position.y = 0.0055; phone.add(glow);
  const phoneLight = new THREE.PointLight('#8FB8FF', night ? 0.6 : 0, 1.2, 2); phoneLight.position.y = 0.15; phone.add(phoneLight);
  const setOn = (on) => { glow.visible = on; phoneLight.intensity = on && night ? 0.6 : 0; }; setOn(night);
  // art above the bed, wardrobe on the left, rug, plant
  const art = frameArt(1.1, 0.6, (g, w, h) => { g.fillStyle = '#EEE6D8'; g.fillRect(0, 0, w, h); g.fillStyle = '#7D8FA3'; g.beginPath(); g.moveTo(0, h); g.bezierCurveTo(w * 0.3, h * 0.3, w * 0.6, h * 0.9, w, h * 0.45); g.lineTo(w, h); g.fill(); g.fillStyle = '#E0B04A'; g.beginPath(); g.arc(w * 0.25, h * 0.32, h * 0.13, 0, 7); g.fill(); }, '#C9A27A');
  art.position.set(BX, 1.72, BZ + 0.02); scene.add(art);
  const ward = new THREE.Group(); ward.position.set(RX0 + 0.31, 0, -0.2); scene.add(ward);
  box(0.6, 2.15, 1.5, std('#E9E3D8', 0.6), 0, 1.075, 0, ward); box(0.01, 2.05, 0.005, std('#BDB5A8', 0.6), 0.305, 1.08, 0, ward);
  for (const z of [-0.06, 0.06]) box(0.03, 0.35, 0.02, std('#9C7A52', 0.3, { metalness: 0.6 }), 0.32, 1.15, z, ward);
  const rug = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.6), std('#fff', 1, { map: tex(800, 540, (g, w, h) => { g.fillStyle = night ? '#5B6577' : '#CDBFA6'; g.fillRect(0, 0, w, h); g.strokeStyle = night ? '#3A4252' : '#9E5E48'; g.lineWidth = 12; g.strokeRect(30, 30, w - 60, h - 60); for (let i = 0; i < 16000; i++) { g.fillStyle = `rgba(${rand(i) > 0.5 ? '255,250,240' : '40,30,30'},0.07)`; g.fillRect(rand(i * 2.1) * w, rand(i * 3.1) * h, 2, 2); } }) }));
  rug.rotation.x = -Math.PI / 2; rug.position.set(BX, 0.006, bedZ0 + L + 0.2); rug.receiveShadow = true; scene.add(rug);
  const pl = plant(5, 1.3); pl.position.set(RX1 - 0.4, 0, 0.6); scene.add(pl);
  // light
  let lights;
  if (night) {
    const moon = dirLight(scene, '#9DB5E8', 0.9, [8, 7, -9], [1.2, 0.5, -0.5], 5, true, 6);
    const key = dirLight(scene, '#8FA6D6', 0.45, [-1.5, 3.5, 6], [0.2, 0.7, -1], 4, true, 8);
    scene.add(new THREE.HemisphereLight('#3A4E78', '#1E1A1A', 0.25));
    lights = { key, sun: moon, rim: moon };
  } else {
    const sun = dirLight(scene, '#FFE2B5', 3.6, [6.5, 5, -9], [1.6, 0, 0.4], 5, true, 4);
    const key = dirLight(scene, '#F4F1EA', 1.3, [-1.4, 3.2, 6], [0.2, 0.7, -1], 4, true, 8);
    scene.add(new THREE.HemisphereLight('#E4EEF6', '#7A5A40', 0.55));
    lights = { key, sun, rim: sun };
  }
  // lying in bed: feet toward the camera, head on the pillow (lie/sleep tip the body back toward -z from the feet)
  return { scene, phone: { group: phone, setOn }, lamps: lampsOn, lights, spots: { bed: { at: [BX + 0.38, bedZ0 + 1.85], ry: 0, do: 'lie', opts: { sleep: true, y: MT - 0.03 } }, bedside: { at: [BX + W / 2 + 0.25, bedZ0 + 1.3], ry: -90 }, stand: { at: [-0.45, 0.5], ry: 15 } }, update() {} };
}
export function g_add(scene, m, x, y, z) { m.position.set(x, y, z); scene.add(m); return m; }
