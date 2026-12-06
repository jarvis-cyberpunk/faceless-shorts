// Props catalogue sheet: every catalogue prop on a neutral turntable with its name, 40 per page.
//   QS='?page=0' node tools/capture.mjs page propsheet.html ../props-1.png     (pages 0..4)
import * as THREE from 'three';
import { CATALOG, preloadProps, prop } from './core/props.js';

try {
  const Q = new URLSearchParams(location.search), page = +(Q.get('page') || 0), COLS = 8, ROWS = 5, N = COLS * ROWS;
  const list = Q.get('names') ? Q.get('names').split(',').map((n) => CATALOG.find((c) => c.name === n)).filter(Boolean) : CATALOG.slice(page * N, page * N + N);
  const GL = document.getElementById('gl'), cv = document.getElementById('cv'), B = cv.getContext('2d');
  const R = new THREE.WebGLRenderer({ canvas: GL, antialias: true, preserveDrawingBuffer: true }); R.setSize(320, 320, false);
  R.outputColorSpace = THREE.SRGBColorSpace; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.05; R.shadowMap.enabled = true;
  await document.fonts.load('800 40px Inter');
  await preloadProps(list.map((c) => c.name));
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#2A3A40');
  scene.add(new THREE.HemisphereLight('#F4F0E8', '#55483C', 1.4));
  const key = new THREE.DirectionalLight('#FFF1DE', 2.6); key.position.set(2, 4, 3); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); scene.add(key, key.target);
  const floor = new THREE.Mesh(new THREE.CircleGeometry(50, 48), new THREE.MeshStandardMaterial({ color: '#3B4E55', roughness: 0.9 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  const cam = new THREE.PerspectiveCamera(30, 1, 0.01, 200);
  const tw = 1920 / COLS, th = 1080 / ROWS;
  B.fillStyle = '#0E1C22'; B.fillRect(0, 0, 1920, 1080);
  list.forEach((c, i) => {
    const g = prop(c.name); const x = (i % COLS) * tw, y = Math.floor(i / COLS) * th;
    if (g) {
      scene.add(g); const s = g.userData.size, r = Math.max(s.x, s.y, s.z, 0.05), d = (r * 0.75) / Math.tan((15 * Math.PI) / 180) + r * 0.5;
      cam.position.set(d * 0.62, s.y * 0.5 + d * 0.42, d * 0.78); cam.lookAt(0, s.y * 0.45, 0); cam.near = d / 50; cam.far = d * 10; cam.updateProjectionMatrix();
      const sb = Math.max(r * 1.5, 0.3); Object.assign(key.shadow.camera, { left: -sb, right: sb, top: sb, bottom: -sb, near: 0.1, far: 20 }); key.shadow.camera.updateProjectionMatrix();
      R.render(scene, cam); scene.remove(g);
      const sz = Math.min(tw, th) - 30; B.drawImage(GL, x + (tw - sz) / 2, y + 4, sz, sz);
    } else { B.fillStyle = '#5A2A2A'; B.fillRect(x + 20, y + 10, tw - 40, th - 40); }
    B.font = '800 17px Inter'; B.fillStyle = g ? '#E8F1F2' : '#FF8A80'; B.textAlign = 'center'; B.fillText(c.name + (c.ph.startsWith('@') ? ' ·code' : ''), x + tw / 2, y + th - 8);
  });
  window.SHEET_READY = true;
} catch (e) { window.SHEET_ERROR = String(e && e.stack || e); console.error(e); }
