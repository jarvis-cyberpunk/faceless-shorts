// The style sheet (1920x1080): the upgrade ladder in one row, the graphics kit, the palette, the rules.
import * as THREE from 'three';
import { makeEngine } from './core/engine.js';
import { studio, PAL } from './core/studio.js';
import { makeBike } from './core/bike.js';
import { Mannequin } from './core/mannequin.js';
import { setCtx } from './core/lib.js';
import { stageCard, callout, tag, meter, readout, stat, alert, HUDC } from './core/hud.js';
try {
  await document.fonts.load('900 40px Inter'); await document.fonts.load('800 40px Inter');
  const GL = document.getElementById('gl'), cv = document.getElementById('cv'), c = cv.getContext('2d'); setCtx(c);
  const E = makeEngine(GL, { w: 560, h: 760, samples: 4 });
  c.fillStyle = '#E9EDF0'; c.fillRect(0, 0, 1920, 1080);
  c.fillStyle = '#14181E'; c.font = '900 60px Inter'; c.fillText("UPGRADE LADDER 3D", 60, 92);
  c.font = '800 30px Inter'; c.fillStyle = '#5A6570'; c.fillText('One object upgrades on screen: But… (it fails) → So, you… (one new part) → This is the …', 60, 140);
  const stages = [['beam', 'Logs + beam'], ['drais', '1817'], ['penny', '1870s'], ['safety', '1885'], ['ebike', 'Today']];
  stages.forEach(([n, lab], i) => {
    const W = studio(E), B = makeBike(n), M = new Mannequin(); W.scene.add(B.group); B.group.add(M.group); B.update({ dist: 0.5 }); B.ride(M);
    if (B.cells) { B.setCharge(0.8, 1); B.setPower(0.6); }
    const cam = new THREE.PerspectiveCamera(30, 560 / 760, 0.05, 100), cx = B.spec.wb / 2, cy = n === 'penny' ? 1.0 : 0.75;
    cam.position.set(cx + 2.4, cy + 0.9, n === 'penny' ? 4.8 : 4.1); cam.lookAt(cx, cy, 0); W.follow(cx, 0);
    E.render(W.scene, cam, { aperture: 0, bloom: 0.3, vignette: 0.2 });
    const x = 60 + i * 362, y = 180; c.save(); c.beginPath(); c.roundRect(x, y, 340, 462, 18); c.clip(); c.drawImage(GL, 0, 0, 560, 760, x - 4, y, 348, 472); c.restore();
    c.font = '900 26px Inter'; c.fillStyle = HUDC.amber; c.beginPath(); c.roundRect(x + 16, y + 16, Math.max(150, c.measureText(lab).width + 30), 44, 12); c.fill(); c.fillStyle = HUDC.ink; c.fillText(lab, x + 30, y + 47);
    if (i < 4) { c.fillStyle = '#9AA6B0'; c.font = '900 40px Inter'; c.fillText('→', x + 342, y + 240); }
  });
  // graphics kit
  c.save(); c.fillStyle = '#B4C0C9'; c.beginPath(); c.roundRect(60, 670, 1100, 360, 18); c.fill(); c.restore();
  c.save(); c.translate(0, 520); stageCard('Safety bicycle', 'Chain to the back wheel', 1, '1885'); c.restore();
  meter('EFFORT', 0.35, 880, 860, 1, HUDC.good, 260);
  c.save(); c.translate(150, 520); readout('PEDAL : WHEEL', '1 : 2.8', 1, 1000, 168); c.restore();
  tag('NO STEERING', 240, 990, 1, 'bad'); tag('✓ COASTS', 560, 990, 1, 'good'); callout('derailleur', 860, 990, 790, 890, 1, 'name'); alert(420, 898, 1, 34);
  // palette + rules
  const sw = [[PAL.bg, 'studio'], [PAL.mann, 'mannequin'], [PAL.wood, 'wood'], [HUDC.bad, 'problem'], [HUDC.good, 'fix'], [HUDC.blue, 'flow'], [HUDC.amber, 'measure'], ['#14181E', 'glass']];
  sw.forEach(([col, n], i) => { const x = 1200 + (i % 4) * 172, y = 680 + Math.floor(i / 4) * 120; c.fillStyle = col; c.beginPath(); c.roundRect(x, y, 150, 70, 14); c.fill(); c.fillStyle = '#3A444E'; c.font = '800 22px Inter'; c.fillText(n, x + 4, y + 98); });
  c.fillStyle = '#3A444E'; c.font = '800 23px Inter';
  ['Studio: seamless grey-blue, soft key light, matte models', 'Camera: whole object first, push in when a part is named', 'Subtitles: sentence case, dark box, upper third', 'Ends on a question + twist, last shot = first shot'].forEach((s, i) => c.fillText('• ' + s, 1200, 940 + i * 32));
  window.SHEET_READY = true;
} catch (e) { window.SHEET_ERROR = String(e.stack || e); console.error(e); }
