// Lab: every bike stage with the rider, 3x3 (node tools/capture.mjs page "lab.html?angle=side" review/lab.png).
import * as THREE from 'three';
import { makeEngine } from './core/engine.js';
import { studio, log, plank } from './core/studio.js';
import { makeBike, STAGES } from './core/bike.js';
import { Mannequin } from './core/mannequin.js';
import { setCtx } from './core/lib.js';
try {
  await document.fonts.load('900 40px Inter');
  const q = new URLSearchParams(location.search), angle = q.get('angle') || 'three', crank = +(q.get('crank') || 0.6);
  const GL = document.getElementById('gl'), cv = document.getElementById('cv'), c = cv.getContext('2d'); setCtx(c);
  const E = makeEngine(GL, { w: 640, h: 540, samples: 4 });
  const names = Object.keys(STAGES);
  names.forEach((n, i) => {
    const W = studio(E), B = makeBike(n), M = new Mannequin();
    W.scene.add(B.group); B.group.add(M.group); B.update({ dist: crank * 0.34 * (B.spec.drive === 'chain' ? 2.78 : 1), steer: 0 }); B.ride(M);
    const cam = new THREE.PerspectiveCamera(30, 640 / 540, 0.05, 100), cx = B.spec.wb / 2, cy = n === 'penny' ? 0.9 : 0.7;
    if (angle === 'side') cam.position.set(cx, cy, 4.6); else if (angle === 'rear') cam.position.set(cx - 3.2, cy + 1.0, -2.6); else cam.position.set(cx + 2.6, cy + 0.9, 3.4);
    cam.lookAt(cx, cy, 0); W.follow(cx, 0);
    E.render(W.scene, cam, { aperture: 0, bloom: 0.25, vignette: 0.2 });
    c.drawImage(GL, (i % 3) * 640, Math.floor(i / 3) * 540);
    c.fillStyle = 'rgba(0,0,0,0.6)'; c.fillRect((i % 3) * 640, Math.floor(i / 3) * 540, 200, 50); c.fillStyle = '#fff'; c.font = '900 32px Inter'; c.fillText(n, (i % 3) * 640 + 14, Math.floor(i / 3) * 540 + 36);
  });
  window.SHEET_READY = true;
} catch (e) { window.SHEET_ERROR = String(e.stack || e); console.error(e); }
