// Body Lab sheet: organs and systems in the scan hologram, the solid organ stage, amber and clinic themes (8 panels).
//   node tools/capture.mjs page bodylab.html review/bodylab.jpg        (?only=3 renders just panel 3, big)
import * as THREE from 'three';
import { makeEngine } from './core/engine.js';
import { MHActor } from './core/mhactor.js';
import { ScanPerson, setTheme, wpos, PAL } from './core/scan.js';
import { ORGANS } from './core/anatomy.js';
import { scanBay, organLab } from './core/sets.js';

try {
  const Q = new URLSearchParams(location.search);
  const GL = document.getElementById('gl'), cv = document.getElementById('cv'), B = cv.getContext('2d');
  const E = makeEngine(GL, { w: 1080, h: 1920 });
  await document.fonts.load('800 40px Inter');
  const specs = await (await fetch('assets/people/cast.json')).json(), hero = Object.keys(specs)[0];
  const person = async () => { const url = `assets/people/${hero}.glb`; const P = new ScanPerson(null, { real: await MHActor.load(url, specs[hero]), holo: await MHActor.load(url, specs[hero]) });
    P.pose({ head: [2, 0, 0], shL: [4, 0, 10], shR: [4, 0, 10], elL: 10, elR: 10 }); P.setCut(2.3); P.real.group.visible = false; P.time = 1; return P; };
  const cam = new THREE.PerspectiveCamera(30, 1080 / 1920, 0.02, 100), look = { aperture: 0.0015, bloom: 0.45, bloomThreshold: 0.6, vignette: 0.45 };
  const label = (P, tags, name) => tags.map((n) => { const v = wpos(n === 'lungs' ? P.O.lungs.children[1] : P.O[n]).project(cam); return [n, (v.x + 1) / 2, (1 - v.y) / 2]; });
  const panels = [];
  // amber
  const A = await person(), bay = scanBay(E); bay.scene.add(A.group); bay.update(1);
  panels.push(['ALL ORGANS', () => { A.show('all'); cam.position.set(0.15, 1.25, 1.35); cam.lookAt(0, 1.2, 0); return [bay.scene, ['lungs', 'heart', 'liver', 'stomach', 'smallIntestine', 'largeIntestine', 'bladder']]; }]);
  panels.push(['DIGESTIVE', () => { A.show(['digestive', 'bones']); cam.position.set(0.55, 1.15, 0.9); cam.lookAt(0, 1.1, 0); return [bay.scene, ['liver', 'stomach', 'pancreas', 'gallbladder', 'largeIntestine']]; }]);
  panels.push(['LUNGS + HEART', () => { A.show(['respiratory', 'heart', 'bones']); cam.position.set(-0.35, 1.42, 0.85); cam.lookAt(0, 1.32, 0); return [bay.scene, ['lungs', 'heart', 'trachea']]; }]);
  panels.push(['SYSTEMS', () => { A.show(['circulatory', 'nervous', 'skeleton']); cam.position.set(0.5, 1.05, 3.6); cam.lookAt(0, 0.95, 0); return [bay.scene, []]; }]);
  panels.push(['HEAD', () => { A.show(['brain', 'eyes', 'spinalCord', 'arteries']); const c = wpos(A.O.brain); cam.position.set(c.x + 0.3, c.y + 0.02, c.z + 0.62); cam.lookAt(c.x, c.y - 0.04, c.z); return [bay.scene, ['brain', 'eyes']]; }]);
  const lab = organLab(E); lab.put('heart'); lab.update(1.2);
  panels.push(['ORGAN LAB', () => { cam.position.set(0.0, 1.45, 1.6); cam.lookAt(0, 1.2, 0); return [lab.scene, []]; }]);
  // clinic
  setTheme('clinic');
  const Cp = await person(), bay2 = scanBay(E); bay2.scene.add(Cp.group); bay2.update(1);
  panels.push(['CLINIC THEME', () => { Cp.show(['respiratory', 'heart', 'digestive', 'urinary', 'bones']); Cp.glow(Cp.O.lungs, PAL.coral, 0.4); cam.position.set(0.25, 1.2, 1.7); cam.lookAt(0, 1.15, 0); return [bay2.scene, ['lungs', 'kidneys']]; }]);
  const lab2 = organLab(E); lab2.put('liver'); lab2.update(2.1);
  panels.push(['CLINIC LAB', () => { cam.position.set(0.0, 1.45, 1.6); cam.lookAt(0, 1.2, 0); return [lab2.scene, []]; }]);
  setTheme('amber');
  const only = Q.get('only'), use = only ? [panels[+only]] : panels, cols = only ? 1 : 4, pw = only ? 1080 : 540, ph = only ? 1920 : 960;
  if (only) { cv.width = 1080; cv.height = 1920; }
  B.fillStyle = '#0E1C22'; B.fillRect(0, 0, cv.width, cv.height);
  use.forEach(([name, build], i) => {
    const [scene, tags] = build(); cam.updateProjectionMatrix(); E.render(scene, cam, { ...look, focus: cam.position.length() });
    const x = (i % cols) * pw, y = Math.floor(i / cols) * ph; B.drawImage(GL, 0, 0, 1080, 1920, x + 3, y + 3, pw - 6, ph - 6);
    B.font = `800 ${only ? 44 : 26}px Inter`; B.fillStyle = '#fff'; B.fillText(name, x + 16, y + (only ? 60 : 40));
    B.font = `700 ${only ? 28 : 15}px Inter`;
    for (const [n, u, v] of label(i < 6 ? A : Cp, tags)) { B.fillStyle = 'rgba(0,0,0,0.6)'; const tx = x + u * pw, ty = y + v * ph, t = ORGANS[n]?.label || n; const w = B.measureText(t).width; B.fillRect(tx - 3, ty - (only ? 26 : 14), w + 6, only ? 34 : 18); B.fillStyle = '#fff'; B.fillText(t, tx, ty); }
  });
  window.SHEET_READY = true;
} catch (e) { window.SHEET_ERROR = String(e && e.stack || e); console.error(e); }
