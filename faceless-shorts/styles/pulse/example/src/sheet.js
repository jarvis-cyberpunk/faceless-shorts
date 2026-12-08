// The Pulse 3D style sheet: every picture is a real render from the style's own engine + HUD.
//   node tools/capture.mjs stylesheet ../style-sheet.png
import * as THREE from 'three';
import { ctx } from './core/lib.js';
import { startBoard, panel, frame, small, swatches, rules } from './core/board.js';
import { makeEngine, camera } from './core/engine.js';
import { Human } from './core/human.js';
import * as SETS from './core/sets.js';
import { ScanPerson, PAL, wpos } from './core/scan.js';
import { setTimeline, drawTimeline, meter, tag, alert, brackets, shadeStrip, readout } from './core/hud.js';

try {
  await document.fonts.load('900 40px Inter'); await document.fonts.load('800 40px Inter'); await document.fonts.load("700 40px 'Plex'"); await document.fonts.load("500 40px 'Plex'");
  const GL = document.getElementById('gl'), GL2 = document.getElementById('gl2');
  const E = makeEngine(GL), E2 = makeEngine(GL2, { w: 1280, h: 860 });
  const cam = camera(30);
  const B = startBoard(document.getElementById('cv'), { title: 'PULSE 3D: VIDEO STYLE SHEET', bg: '#0E1C22', line: '#2C4650', head: '#F2F2F2', accent: PAL.amber });
  const shot = (x, y, w, renderFn, over) => frame(x, y, w, () => { renderFn(); ctx.drawImage(GL, 0, 0); if (over) over(); });
  const wide = (box, renderFn, over) => { renderFn(); B.save(); B.beginPath(); B.roundRect(box.x, box.y, box.w, box.h, 12); B.clip(); B.drawImage(GL2, box.x, box.y, box.w, box.h); B.restore(); if (over) over(); };
  const LOOK = { skin: '#C68E6B', shirt: '#2F8F83', pants: '#2D2F3A', shoes: '#EDEDED', hair: '#1E1510', iris: '#3B2A1E' };
  const scr = (p) => { const v = p.clone().project(cam); return [(v.x + 1) / 2 * 1080, (1 - v.y) / 2 * 1920]; };

  // 1 · hero frame: the scan sweep
  const SB = SETS.scanBay(E), P = new ScanPerson(LOOK); SB.scene.add(P.group); SB.update(1);
  let b = panel(20, 80, 560, 520, 1, 'HERO FRAME');
  shot(b.x + 6, b.y, 240, () => {
    P.pose({ head: [4, -10, 0], shL: [4, 0, 8], shR: [4, 0, 8], elL: 12, elR: 12 }); P.setCut(1.2); P.time = 1; P.O.kidneys.forEach((k) => P.glow(k, '#FFD27A', 0.8));
    cam.position.set(0.7, 1.2, 2.9); cam.lookAt(0, 1.05, 0); E.render(SB.scene, cam, { focus: 2.9, aperture: 0.0015, bloom: 0.6, bloomThreshold: 0.45, vignette: 0.5 });
  }, () => { setTimeline([{ t: 0, label: 'DAY 2', p: 0.5 }]); drawTimeline(2); brackets(1); const [tx, ty] = scr(wpos(P.O.kidneys[0])); tag('KIDNEYS', 300, 560, tx, ty, 1); });
  small('A REAL PERSON,\nSCANNED INTO AN\nAMBER HOLOGRAM', b.x + 270, b.y + 40, 'left', 17);
  small('A TIME RIBBON\nRUNS THE STORY', b.x + 270, b.y + 150, 'left', 17);
  small('LIVE BODY METERS,\nNOT LABELS', b.x + 270, b.y + 235, 'left', 17);
  small('COOL DAYLIGHT\nOUTSIDE, AMBER\nINSIDE THE BODY', b.x + 270, b.y + 320, 'left', 17);

  // 2 · palette + cast
  b = panel(590, 80, 660, 520, 2, 'PALETTE & CAST');
  const yy = swatches(b, [['STUDIO', PAL.teal], ['HOLOGRAM', PAL.amber], ['ALERT', PAL.coral], ['WATER', PAL.water], ['DATA', PAL.slate], ['SAGE WALL', '#B9C9C3'], ['SHIRT', '#2F8F83'], ['BLOOD', '#D42A3C']]);
  const AP = SETS.apartment(E2);
  [[LOOK, -0.55, { head: [0, 15, 0] }], [{ skin: '#8D5A3B', shirt: '#E0B04A', pants: '#3A3F4B', hair: '#120C08', iris: '#24170F' }, 0.05, { head: [4, -6, 0] }], [{ skin: '#F0C7A8', shirt: '#C9573F', pants: '#2F3A55', hair: '#9A6A3A', iris: '#4E7A94' }, 0.65, { head: [-4, -16, 0] }]]
    .forEach(([look, x, pose]) => { const h = new Human(look); h.group.position.set(x, 0, -0.9); h.group.rotation.y = -x * 0.3; h.pose(pose); AP.scene.add(h.group); });
  const c2 = new THREE.PerspectiveCamera(26, 1280 / 860, 0.05, 100); c2.position.set(0.05, 1.3, 3.6); c2.lookAt(0.05, 1.0, -0.9);
  wide({ x: b.x, y: yy + 6, w: b.w, h: 262 }, () => E2.render(AP.scene, c2, { aperture: 0, bloom: 0.15, warm: -0.03 }));
  small('ONE BODY, MANY LOOKS: SKIN, HAIR, CLOTHES SWAP PER VIDEO', b.x + b.w / 2, yy + 300, 'center', 14, '#C9D6D9');

  // 3 · components (HUD)
  b = panel(1260, 80, 640, 520, 3, 'HUD COMPONENTS');
  B.save(); B.beginPath(); B.rect(b.x, b.y, b.w, b.h); B.clip();
  const at = (x, y, s, fn) => { B.save(); B.translate(x, y); B.scale(s, s); fn(); B.restore(); };
  at(b.x + 10, b.y + 6, 0.5, () => { setTimeline([{ t: 0, label: 'HOUR 16', p: 0.22 }]); B.translate(-540 + 260, -150 + 80); drawTimeline(2); });
  at(b.x + 330, b.y + 20, 0.62, () => meter('HEART RATE', '118', 0.84, 0, 0, 1, PAL.coral));
  at(b.x + 10, b.y + 150, 0.62, () => meter('HYDRATION', '97%', 0.97, 0, 0, 1, PAL.water));
  at(b.x + 500, b.y + 150, 0.4, () => shadeStrip(0, 0, 1, 3));
  at(b.x + 130, b.y + 300, 0.55, () => readout('WATER ↓', 0, 0, 1, PAL.water));
  at(b.x + 330, b.y + 300, 0.45, () => alert('HEADACHE', 0, 0, 1, 0.2));
  B.restore();
  small('TIME RIBBON · METERS · COLOUR CHART · READOUT · ALERT', b.x + b.w / 2, b.y + b.h - 6, 'center', 13, '#C9D6D9');

  // 4 · scenes
  b = panel(20, 610, 760, 456, 4, 'SCENES');
  const sw = 200, sx = (i) => b.x + 20 + i * (sw + 45);
  const A2 = SETS.apartment(E), hero = new Human(LOOK); hero.group.position.set(0.1, 0, -0.62); hero.pose({ head: [12, -4, 0], look: [0, 6] }); A2.scene.add(hero.group);
  shot(sx(0), b.y, sw, () => { cam.position.set(0.7, 1.3, 2.4); cam.lookAt(0.15, 1.25, -0.3); E.render(A2.scene, cam, { focus: 2.9, aperture: 0.003, bloom: 0.18, warm: -0.03 }); });
  shot(sx(1), b.y, sw, () => { P.setCut(2.3); P.glow(P.O.brain, PAL.coral, 0.3); const c = wpos(P.O.brain); cam.position.set(0.4, 1.78, 0.62); cam.lookAt(c); E.render(SB.scene, cam, { focus: cam.position.distanceTo(c), aperture: 0.004, bloom: 0.4, bloomThreshold: 0.6, vignette: 0.5 }); });
  const CF = SETS.cellField(E); shot(sx(2), b.y, sw, () => { CF.update(1, 0.5); cam.position.set(0.2, 0.1, 2); cam.lookAt(0, 0, -2); E.render(CF.scene, cam, { aperture: 0.004, maxblur: 0.012, bloom: 0.7, bloomThreshold: 0.35, focus: 2.6 }); });
  ['(A) THE REAL WORLD', '(B) THE SCAN', '(C) INSIDE THE BODY'].forEach((t, i) => small(t, sx(i) + sw / 2, b.y + sw * 16 / 9 + 26, 'center', 15));

  // 5 · captions
  b = panel(790, 610, 520, 456, 5, 'CAPTIONS');
  { const BF = SETS.bloodFlow(E2); BF.update(2, 0, 0.6, 0.5, 2); const c3 = new THREE.PerspectiveCamera(30, 1280 / 860, 0.05, 100); c3.lookAt(0.1, -0.05, -5);
    wide({ x: b.x, y: b.y, w: b.w, h: b.h - 10 }, () => E2.render(BF.scene, c3, { aperture: 0.005, maxblur: 0.012, bloom: 0.5, bloomThreshold: 0.5, focus: 3 }), () => {
      const mid = b.x + b.w / 2, word = (txt, hi, x, y) => { B.font = '900 46px Inter'; const w = B.measureText(txt).width; if (hi) { B.save(); B.translate(x, y); B.rotate(-0.025); B.fillStyle = PAL.amber; B.beginPath(); B.roundRect(-w / 2 - 10, -27, w + 20, 54, 8); B.fill(); B.restore(); B.fillStyle = PAL.teal; } else { B.lineWidth = 6; B.strokeStyle = 'rgba(9,20,24,0.9)'; B.textAlign = 'center'; B.textBaseline = 'middle'; B.strokeText(txt, x, y + 2); B.fillStyle = '#fff'; } B.textAlign = 'center'; B.textBaseline = 'middle'; B.fillText(txt, x, y + 2); return w; };
      [[['Your', 0], ['blood', 1]], [['gets', 0], ['thicker', 1]], [['By day', 0], ['three', 1]]].forEach((ln, i) => { const y = b.y + 80 + i * 100; const w0 = B.measureText(ln[0][0]).width; word(ln[0][0], 0, mid - 70, y); word(ln[1][0], 1, mid + 80, y); });
      small('SENTENCE CASE · 1-3 WORDS · ONE AMBER BOX', mid, b.y + b.h - 30, 'center', 14, '#FFFFFF');
    }); }

  // 6 · rules
  b = panel(1320, 610, 580, 456, 6, 'RULES');
  rules(b, ['OPEN ON THE OBJECT OF THE STORY.', 'A TIME RIBBON TRACKS EVERY STAGE.', 'SCAN IN: REAL → HOLOGRAM → INSIDE.', 'NUMBERS LIVE IN METERS THAT MOVE.', 'AMBER BODY · CORAL DANGER · BLUE WATER.', 'NO GORE: DANGER IS A CORAL GLOW.', 'END ON THE OPENING IMAGE (LOOP).'], b.y + 26, 17, 52);
  window.SHEET_READY = true;
} catch (e) { window.SHEET_ERROR = String(e && e.stack || e); console.error(e); }
