// MakeHuman cast viewer: lineup of assets/people/<names>.glb in the living room + a face close-up of each.
//   QS='?who=hero,grandpa,kid,dad' node tools/capture.mjs page mhview.html review/mhview.png
import * as THREE from 'three';
import { makeEngine } from './core/engine.js';
import * as SETS from './core/sets.js';
import { MHActor } from './core/mhactor.js';

try {
  const Q = new URLSearchParams(location.search), who = (Q.get('who') || 'hero').split(',');
  const GL = document.getElementById('gl'), cv = document.getElementById('cv'), B = cv.getContext('2d');
  GL.width = 1080; GL.height = 1920;
  const E = makeEngine(GL, { w: 1080, h: 1920 });
  const A = SETS.apartment(E); A.glass.group.visible = false;
  const cast = [];
  for (const [i, n] of who.entries()) {
    const spec = (await (await fetch('assets/people/cast.json')).json())[n] || {}; const a = await MHActor.load(`assets/people/${n}.glb`, spec);
    a.pose({ root: { x: 0.75 + (i - (who.length - 1) / 2) * 0.62, z: 0.6, ry: (i - (who.length - 1) / 2) * -6 }, face: i % 2 ? 'neutral' : 'happy', shL: [4, 0, 8], shR: [4, 0, 8] });
    A.scene.add(a.group); cast.push(a);
  }
  B.fillStyle = '#0E1C22'; B.fillRect(0, 0, 1920, 1080);
  if (Q.has('faces')) {
    const { FACES } = await import('./core/actor.js'); const names = Object.keys(FACES), cam2 = new THREE.PerspectiveCamera(30, 1080 / 1920, 0.05, 120);
    cast.forEach((a, row) => {
      names.forEach((n, i) => {
        cast.forEach((b) => (b.group.visible = b === a));
        a.pose({ root: { x: 0.75, z: 0.6 }, face: n, shL: [4, 0, 8], shR: [4, 0, 8] });
        const h = a.at(a.head); h.y += 0.07; cam2.position.set(h.x, h.y + 0.01, h.z + 1.3); cam2.lookAt(h);
        E.render(A.scene, cam2, { aperture: 0, bloom: 0.1, vignette: 0.1 });
        const w = 1920 / names.length, hh = 1080 / cast.length;
        B.drawImage(GL, 240, 640, 600, 600 * hh / w, i * w, row * hh, w - 4, hh - 4);
        if (row === 0) { B.font = '800 22px Inter'; B.fillStyle = '#fff'; B.textAlign = 'center'; B.fillText(n.toUpperCase(), i * w + w / 2, 24); }
      });
    });
    window.SHEET_READY = true; throw 'done';
  }
  const cam = new THREE.PerspectiveCamera(30, 1080 / 1920, 0.05, 120), look = { aperture: 0, bloom: 0.1, vignette: 0.15 };
  // lineup: a wide 16:9-ish crop of a tall render (camera far back)
  const wide = new THREE.PerspectiveCamera(24, 1080 / 1920 * 1.9, 0.05, 120); wide.position.set(0.75, 1.05, 7.2); wide.lookAt(0.75, 0.9, 0.6);
  E.render(A.scene, wide, look); B.drawImage(GL, 0, 0, 1080, 1920, 0, 0, 1000 * 1080 / 1920 * 1.0, 1000);
  // faces
  const fw = 1920 - 580 - 10, each = fw / cast.length;
  cast.forEach((a, i) => {
    const h = a.at(a.head); h.y += 0.07;
    const fwd = new THREE.Vector3(0, 0, 1).applyQuaternion(a.group.quaternion);
    cam.position.copy(h).addScaledVector(fwd, 1.3); cam.position.y += 0.02; cam.lookAt(h);
    E.render(A.scene, cam, look);
    B.drawImage(GL, 190, 520, 700, 880, 580 + i * each, 0, each - 6, (each - 6) * 880 / 700);
  });
  window.SHEET_READY = true;
} catch (e) { if (e === 'done') { /* faces board */ } else window.SHEET_ERROR = String(e && e.stack || e); console.error(e); }
