// Pulse sets. Each returns { scene, ...handles, update(t, ...) } built around the origin; people stand on y = 0 facing +z.
//   apartment(E)  lived-in living room (wood floor, brick wall, sunny street through the window), round table with a glass of water (glass.setLevel(0..1))
//   scanBay(E)    dark teal studio with a glowing amber floor ring: where the ScanPerson is scanned
//   bloodFlow(E)  inside a vessel: red cells + blue water specks; update(t, camZ, water 0..1, crowd 0..1)
//   cellField(E)  amber hologram cells in a teal void; update(t, shrink 0..1) shrinks + wrinkles them, water drifts out
//   heatRoad(E)   an empty road under a hard sun, mesas on the horizon
import * as THREE from 'three';
import { rbox, ellipsoid, capsule, smin, sphere, mesh, noise3 } from './sdf.js';
import { lightRig } from './engine.js';
import { PAL, THEME, acc } from './scan.js';
import { solidOrgan, ORGANS } from './anatomy.js';
import { livingRoom } from './world.js';

const std = (color, rough = 0.7, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: rough, ...extra });
function canvasTex(w, h, draw, rep = [1, 1]) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); t.anisotropy = 8; return t; }
const shadowed = (m) => { m.castShadow = true; m.receiveShadow = true; return m; };
const sdfMesh = (f, b, step, mat) => shadowed(new THREE.Mesh(mesh(f, b, step), mat));
const rand = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const gradientBg = (stops) => canvasTex(16, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); stops.forEach(([o, c]) => gr.addColorStop(o, c)); g.fillStyle = gr; g.fillRect(0, 0, w, h); });

/** a drinking glass with water; returns { group, setLevel(k) } */
export function waterGlass() {
  const group = new THREE.Group(), H = 0.13, R = 0.036;
  const glassM = new THREE.MeshPhysicalMaterial({ color: '#F4FBFF', roughness: 0.04, transparent: true, opacity: 0.22, clearcoat: 1, side: THREE.DoubleSide, depthWrite: false });
  const prof = [new THREE.Vector2(0, 0), new THREE.Vector2(R * 0.92, 0), new THREE.Vector2(R * 0.95, 0.004), new THREE.Vector2(R, H)];
  const shell = new THREE.Mesh(new THREE.LatheGeometry(prof, 48), glassM); group.add(shell);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(R, 0.0016, 6, 48), new THREE.MeshPhysicalMaterial({ color: '#FFFFFF', roughness: 0.05, transparent: true, opacity: 0.6 })); rim.rotation.x = Math.PI / 2; rim.position.y = H; group.add(rim);
  const waterM = new THREE.MeshPhysicalMaterial({ color: '#4FB4E6', roughness: 0.06, transparent: true, opacity: 0.88, emissive: '#2B8CC4', emissiveIntensity: 0.45, clearcoat: 1 });
  const water = new THREE.Mesh(new THREE.CylinderGeometry(R * 0.93, R * 0.9, 1, 40), waterM); group.add(water);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(R * 0.92, R * 0.92, 0.006, 40), glassM); base.position.y = 0.003; group.add(base);
  const setLevel = (k) => { const h = Math.max(0.0005, k * H * 0.85); water.visible = k > 0.004; water.scale.y = h; water.position.y = 0.006 + h / 2; };
  setLevel(1); group.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  return { group, setLevel };
}

// ═════════════════════════ APARTMENT = the lived-in living room from world.js ═════════════════════════
export function apartment(E) { return livingRoom(E, { waterGlass }); }

// ═════════════════════════ SCAN BAY ═════════════════════════
export function scanBay(E) {
  E.renderer.localClippingEnabled = true;
  const scene = new THREE.Scene(); scene.background = gradientBg([[0, THEME.bay[0]], [0.6, THEME.bay[1]], [1, THEME.bay[2]]]);
  scene.fog = new THREE.Fog(THEME.bay[1], 5, 14);
  const floor = new THREE.Mesh(new THREE.CircleGeometry(12, 64), std(THEME.floor, 0.35, { metalness: 0.2 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  // floor pad: concentric rings, tick marks
  const pad = canvasTex(1024, 1024, (g, w, h) => {
    g.translate(w / 2, h / 2);
    for (let r = 120; r < 500; r += 70) { g.beginPath(); g.arc(0, 0, r, 0, 7); g.strokeStyle = acc(0.5 - r / 1300); g.lineWidth = r % 140 === 50 ? 5 : 2; g.stroke(); }
    for (let k = 0; k < 72; k++) { const a = k / 72 * Math.PI * 2, r0 = k % 6 ? 470 : 440; g.beginPath(); g.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); g.lineTo(Math.cos(a) * 500, Math.sin(a) * 500); g.strokeStyle = acc(0.6); g.lineWidth = 3; g.stroke(); }
  });
  const padM = new THREE.MeshBasicMaterial({ map: pad, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  const padMesh = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.6), padM); padMesh.rotation.x = -Math.PI / 2; padMesh.position.y = 0.003; scene.add(padMesh);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.3, 0.012, 8, 128), new THREE.MeshBasicMaterial({ color: new THREE.Color(PAL.amber).multiplyScalar(2.5), toneMapped: false })); ring.rotation.x = Math.PI / 2; ring.position.y = 0.012; scene.add(ring);
  // floating dust
  const N = 260, pos = new Float32Array(N * 3); for (let i = 0; i < N; i++) { pos[i * 3] = (rand(i) - 0.5) * 6; pos[i * 3 + 1] = rand(i + 99) * 3; pos[i * 3 + 2] = (rand(i + 7) - 0.5) * 6 - 0.5; }
  const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const dust = new THREE.Points(dg, new THREE.PointsMaterial({ color: THEME.dust, size: 0.012, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending })); scene.add(dust);
  scene.add(new THREE.HemisphereLight(THEME.hemi, THEME.bay[2], 0.7));
  const key = new THREE.DirectionalLight('#FFF2E0', 2.2); key.position.set(1.5, 3, 3); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); scene.add(key);
  const rim = new THREE.DirectionalLight(PAL.amber, 1.6); rim.position.set(-2, 2, -3); scene.add(rim);
  return { scene, update(t) { padMesh.rotation.z = t * 0.12; dust.position.y = Math.sin(t * 0.3) * 0.05; dust.rotation.y = t * 0.02; } };
}

// ═════════════════════════ ORGAN LAB (one organ, solid, on a pedestal) ═════════════════════════
/** the scan bay with a glowing pedestal; lab.put('liver', { size }) swaps the organ shown; update(t) turns it slowly.
 *  lab.organ is the current organ group (rotate / scale it yourself for a beat), lab.center = its world centre (aim tags here) */
export function organLab(E, { size = 0.55, spin = 0.35, height = 1.25 } = {}) {
  const B = scanBay(E), scene = B.scene, accent = new THREE.Color(PAL.amber);
  const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.4, 0.9, 64), std(THEME.floor, 0.3, { metalness: 0.5 })); ped.position.y = 0.45; ped.castShadow = ped.receiveShadow = true; scene.add(ped);
  const lip = new THREE.Mesh(new THREE.TorusGeometry(0.345, 0.008, 8, 96), new THREE.MeshBasicMaterial({ color: accent.clone().multiplyScalar(3), toneMapped: false })); lip.rotation.x = Math.PI / 2; lip.position.y = 0.9; scene.add(lip);
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.32, 1.2, 48, 1, true), new THREE.MeshBasicMaterial({ color: accent, transparent: true, opacity: 0.06, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }));
  beam.position.y = 1.5; scene.add(beam);
  const fill = new THREE.PointLight('#FFFFFF', 2.2, 4, 2); fill.position.set(0.6, height + 0.4, 1.0); scene.add(fill);
  const back = new THREE.PointLight(accent, 2.5, 3, 2); back.position.set(-0.4, height + 0.3, -0.7); scene.add(back);
  const lab = { scene, organ: null, center: new THREE.Vector3(0, height, 0), name: '',
    put(name, o = {}) { if (lab.organ) scene.remove(lab.organ); lab.organ = solidOrgan(name, o.size || size); lab.organ.position.set(0, o.height || height, 0); scene.add(lab.organ); lab.name = name; lab.label = ORGANS[name]?.label || name.toUpperCase(); lab.center.copy(lab.organ.position); return lab.organ; },
    update(t) { B.update(t); if (lab.organ) { lab.organ.rotation.y = t * spin; lab.organ.position.y = (lab.center.y) + Math.sin(t * 1.3) * 0.012; } beam.material.opacity = 0.05 + 0.02 * Math.sin(t * 2); } };
  return lab;
}

// ═════════════════════════ BLOOD FLOW (inside a vessel) ═════════════════════════
export function bloodFlow(E) {
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#1C0508'); scene.fog = new THREE.FogExp2('#2A070C', 0.1);
  const lining = canvasTex(1024, 512, (g, w, h) => {
    g.fillStyle = '#8A2030'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 260; i++) { const x = rand(i) * w, y = rand(i + 3) * h, rx = 22 + rand(i + 5) * 24; g.beginPath(); g.ellipse(x, y, rx, rx * 0.45, 0, 0, 7); g.strokeStyle = 'rgba(40,4,10,0.45)'; g.lineWidth = 3; g.stroke(); g.fillStyle = 'rgba(255,140,120,0.08)'; g.fill(); }
  }, [3, 12]);
  const tubeGeo = new THREE.CylinderGeometry(1.5, 1.5, 40, 96, 160, true), tp = tubeGeo.attributes.position;
  for (let i = 0; i < tp.count; i++) { const x = tp.getX(i), y = tp.getY(i), z = tp.getZ(i), a = Math.atan2(z, x), n = 1 + 0.07 * noise3(Math.cos(a) * 3, y * 0.5, Math.sin(a) * 3); tp.setXYZ(i, x * n, y, z * n); }
  tubeGeo.computeVertexNormals();
  const wall = new THREE.Mesh(tubeGeo, new THREE.MeshPhysicalMaterial({ map: lining, roughness: 0.3, clearcoat: 1, side: THREE.BackSide, emissive: '#3A0610', emissiveIntensity: 0.45 })); wall.rotation.x = Math.PI / 2; scene.add(wall);
  // red cell: lathe half-disc, thick rim, dimpled middle (two halves per instance)
  const prof = []; for (let i = 0; i <= 28; i++) { const u = i / 28, r = u * 0.3; prof.push(new THREE.Vector2(r, 0.028 + 0.055 * Math.pow(u, 1.6) * Math.sqrt(Math.max(0, 1 - Math.pow(u, 10))))); }
  prof.push(new THREE.Vector2(0.3, 0));
  const half = new THREE.LatheGeometry(prof, 40);
  const rbc = new THREE.MeshPhysicalMaterial({ color: '#D42A3C', roughness: 0.3, clearcoat: 1, emissive: '#4A0610', emissiveIntensity: 0.45, side: THREE.DoubleSide, sheen: 0.5, sheenColor: new THREE.Color('#FF9A88') });
  const NC = 110, cells = new THREE.InstancedMesh(half, rbc, NC * 2); scene.add(cells);
  const cs = Array.from({ length: NC }, (_, i) => [rand(i) * 6.283, 0.2 + Math.sqrt(rand(i + 11)) * 1.05, rand(i + 21) * 26, rand(i + 31) * 6, rand(i + 41) * 6]);
  const NW = 160, wat = new THREE.InstancedMesh(new THREE.SphereGeometry(0.035, 12, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(PAL.water).multiplyScalar(1.6), toneMapped: false, transparent: true, opacity: 0.85 }), NW); scene.add(wat);
  const ws = Array.from({ length: NW }, (_, i) => [rand(i + 51) * 6.283, 0.15 + rand(i + 61) * 1.15, rand(i + 71) * 24, 0.5 + rand(i + 81)]);
  const l1 = new THREE.PointLight(PAL.amber, 55, 12, 1.4); scene.add(l1); scene.add(new THREE.HemisphereLight('#FF8A70', '#22040A', 0.8));
  const M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), sc = new THREE.Vector3();
  return {
    scene,
    /** water 0..1 = how many blue water specks remain · crowd 0..1 = how many cells (thicker blood) · speed = flow */
    update(t, camZ = 0, water = 1, crowd = 0.4, speed = 2) {
      l1.position.set(0.3, 0.4, camZ - 3);
      cells.count = Math.floor(NC * (0.35 + 0.65 * crowd)) * 2;
      for (let i = 0; i < cells.count / 2; i++) {
        const [a, r, z0, rx, ry] = cs[i], z = camZ - 1.6 - ((z0 + t * speed) % 26);
        v.set(Math.cos(a + t * 0.08) * r, Math.sin(a + t * 0.08) * r, z); sc.setScalar(0.55);
        e.set(rx + t * 0.5, ry + t * 0.3, 0); q.setFromEuler(e); M.compose(v, q, sc); cells.setMatrixAt(i * 2, M);
        e.set(rx + t * 0.5 + Math.PI, ry + t * 0.3, 0); q.setFromEuler(e); M.compose(v, q, sc); cells.setMatrixAt(i * 2 + 1, M);
      }
      cells.instanceMatrix.needsUpdate = true;
      wat.count = Math.floor(NW * water);
      for (let i = 0; i < wat.count; i++) { const [a, r, z0, s] = ws[i]; v.set(Math.cos(a) * r, Math.sin(a) * r + Math.sin(t * 2 + i) * 0.04, camZ - 1.2 - ((z0 + t * speed * 1.1) % 24)); q.identity(); sc.setScalar(s); M.compose(v, q, sc); wat.setMatrixAt(i, M); }
      wat.instanceMatrix.needsUpdate = true;
    },
  };
}

// ═════════════════════════ CELL FIELD (hologram cells) ═════════════════════════
export function cellField(E) {
  const scene = new THREE.Scene(); scene.background = gradientBg([[0, '#123039'], [1, '#050C0F']]); scene.fog = new THREE.Fog('#0A1A1F', 3, 11);
  const memM = new THREE.ShaderMaterial({
    uniforms: { uShrink: { value: 0 }, uTime: { value: 0 }, uCol: { value: new THREE.Color(PAL.amber) } },
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `uniform float uShrink, uTime; varying vec3 vN; varying vec3 vV;
      void main(){ vec3 p = position; float w = sin(p.x * 11.0 + uTime) * sin(p.y * 9.0 - uTime * 0.7) * sin(p.z * 13.0 + 1.3);
        p *= 1.0 - 0.3 * uShrink; p += normal * w * 0.11 * uShrink;
        vec4 mv = modelViewMatrix * instanceMatrix * vec4(p, 1.0); vN = normalize(normalMatrix * mat3(instanceMatrix) * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform vec3 uCol; varying vec3 vN; varying vec3 vV; void main(){ float f = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 2.2); gl_FragColor = vec4(uCol * (0.06 + f * 1.3), 1.0); }`,
  });
  const NC = 16, cells = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.42, 5), memM, NC); scene.add(cells);
  const nuc = new THREE.InstancedMesh(new THREE.SphereGeometry(0.13, 24, 16), new THREE.MeshStandardMaterial({ color: '#E0833A', emissive: '#B8561C', emissiveIntensity: 0.8, roughness: 0.4 }), NC); scene.add(nuc);
  const spots = Array.from({ length: NC }, (_, i) => [((i % 4) - 1.5) * 1.0 + (rand(i) - 0.5) * 0.4, (Math.floor(i / 4) - 1.5) * 1.05 + (rand(i + 5) - 0.5) * 0.3, -1.2 - rand(i + 9) * 3.2, 0.8 + rand(i + 13) * 0.4]);
  const ND = 180, drops = new THREE.InstancedMesh(new THREE.SphereGeometry(0.028, 12, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(PAL.water).multiplyScalar(2), toneMapped: false }), ND); scene.add(drops);
  scene.add(new THREE.HemisphereLight('#9FD0DA', '#050C0F', 1.0)); const k = new THREE.DirectionalLight('#FFF0D8', 1.6); k.position.set(1, 2, 3); scene.add(k);
  const M = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), sc = new THREE.Vector3(), d = new THREE.Vector3();
  return {
    scene,
    update(t, shrink = 0) {
      memM.uniforms.uShrink.value = shrink; memM.uniforms.uTime.value = t;
      spots.forEach(([x, y, z, s], i) => { v.set(x + Math.sin(t * 0.4 + i) * 0.04, y + Math.cos(t * 0.5 + i) * 0.04, z); q.identity(); sc.setScalar(s); M.compose(v, q, sc); cells.setMatrixAt(i, M); sc.setScalar(s * (1 - 0.2 * shrink)); M.compose(v, q, sc); nuc.setMatrixAt(i, M); });
      cells.instanceMatrix.needsUpdate = true; nuc.instanceMatrix.needsUpdate = true;
      drops.count = Math.floor(ND * Math.min(1, shrink * 1.6));
      for (let i = 0; i < drops.count; i++) {
        const [x, y, z, s] = spots[i % NC], f = (t * 0.35 + rand(i + 200)) % 1; d.set(rand(i + 300) - 0.5, rand(i + 400) - 0.5, rand(i + 500) - 0.5).normalize();
        v.set(x, y, z).addScaledVector(d, s * 0.36 + f * 0.9); q.identity(); sc.setScalar(Math.sin(Math.PI * f)); M.compose(v, q, sc); drops.setMatrixAt(i, M);
      }
      drops.instanceMatrix.needsUpdate = true;
    },
  };
}

// ═════════════════════════ HEAT ROAD ═════════════════════════
export function heatRoad(E) {
  const scene = new THREE.Scene(); scene.environment = E.envMap; scene.environmentIntensity = 0.3;
  scene.background = gradientBg([[0, '#8EC3E0'], [0.55, '#E9EEE6'], [1, '#F6E7C8']]); scene.fog = new THREE.Fog('#EFE4CC', 12, 60);
  const sand = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#D8B887'; g.fillRect(0, 0, w, h); for (let i = 0; i < 3000; i++) { g.fillStyle = `rgba(${rand(i) > 0.5 ? '255,240,210' : '150,110,70'},0.12)`; g.fillRect(rand(i + 1) * w, rand(i + 2) * h, 2, 2); } }, [30, 30]);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), std('#ffffff', 0.95, { map: sand })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  const asphalt = canvasTex(256, 1024, (g, w, h) => { g.fillStyle = '#3C3B3D'; g.fillRect(0, 0, w, h); for (let i = 0; i < 1500; i++) { g.fillStyle = `rgba(255,255,255,${rand(i) * 0.06})`; g.fillRect(rand(i + 3) * w, rand(i + 4) * h, 2, 2); } g.fillStyle = '#E8C547'; for (let y = 0; y < h; y += 256) g.fillRect(w / 2 - 5, y, 10, 150); g.fillStyle = '#E9E6DC'; g.fillRect(8, 0, 8, h); g.fillRect(w - 16, 0, 8, h); }, [1, 30]);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(4, 200), std('#ffffff', 0.85, { map: asphalt })); road.rotation.x = -Math.PI / 2; road.position.y = 0.004; road.receiveShadow = true; scene.add(road);
  const mesaM = std('#C68A5C', 0.9);
  [[-26, -60, 9, 5, 6], [18, -70, 12, 7, 5], [40, -55, 6, 4, 4], [-50, -45, 8, 3, 7]].forEach(([x, z, w, h, d], i) => { const m = sdfMesh((p) => rbox(p, [0, h / 2, 0], [w / 2, h / 2, d / 2], 0.8 + rand(i) * 0.6), [[-w / 2 - 1, -1, -d / 2 - 1], [w / 2 + 1, h + 1, d / 2 + 1]], 0.35, mesaM); m.position.set(x, 0, z); scene.add(m); });
  for (let i = 0; i < 18; i++) { const r = 0.15 + rand(i) * 0.4, rock = sdfMesh((p) => ellipsoid(p, [0, r * 0.4, 0], [r, r * 0.6, r * 0.8]) + 0.03 * noise3(p[0] * 9, p[1] * 9, p[2] * 9), [[-r - 0.1, -0.1, -r - 0.1], [r + 0.1, r * 1.2, r + 0.1]], 0.04, std('#A9805A', 0.9)); const sgn = rand(i + 9) > 0.5 ? 1 : -1; rock.position.set(sgn * (3 + rand(i + 3) * 12), 0, 4 - rand(i + 5) * 40); scene.add(rock); }
  const sun = new THREE.Mesh(new THREE.SphereGeometry(4, 32, 16), new THREE.MeshBasicMaterial({ color: new THREE.Color('#FFF6D8').multiplyScalar(3), toneMapped: false, fog: false })); sun.position.set(-30, 40, -90); scene.add(sun);
  const L = lightRig(scene, { key: '#FFF1D2', keyI: 4.4, keyPos: [-2.5, 6, 1.5], target: [0, 0.8, 0], rimCol: '#FFE2B0', rimI: 1.4, sky: '#DDEBF5', ground: '#C9A576', hemiI: 1.0, shadowBox: 4 });
  return { scene, lights: L, update() {} };
}
