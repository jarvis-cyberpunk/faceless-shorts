// MakeHuman pose board: one realistic person per action, driven by the normal Director.
//   QS='?who=hero&moves=stand,wave,point,drink,holdHead,sit,crouch,faint&t=1.2' node tools/capture.mjs page mhposes.html review/mhposes.png
import * as THREE from 'three';
import { makeEngine } from './core/engine.js';
import * as SETS from './core/sets.js';
import { MHActor } from './core/mhactor.js';
import { Director } from './core/actions.js';

try {
  const Q = new URLSearchParams(location.search), who = Q.get('who') || 'hero', ts = (Q.get('t') || '1.2').split(',').map(Number);
  const moves = (Q.get('moves') || 'stand,wave,point,drink,holdHead,sit,crouch,faint').split(','), list = moves.flatMap((m) => ts.map((t) => [m, t]));
  const GL = document.getElementById('gl'), cv = document.getElementById('cv'), B = cv.getContext('2d');
  GL.width = 1080; GL.height = 1920;
  const E = makeEngine(GL, { w: 1080, h: 1920 });
  const A = SETS.apartment(E); A.glass.group.visible = false;
  B.fillStyle = '#0E1C22'; B.fillRect(0, 0, 1920, 1080);
  const cam = new THREE.PerspectiveCamera(30, 1080 / 1920, 0.05, 120);
  const cols = list.length, w = 1920 / cols;
  let actor = null;
  for (const [i, [mv, t]] of list.entries()) {
    if (actor) A.scene.remove(actor.group);
    actor = await MHActor.load(`assets/people/${who}.glb`, (await (await fetch('assets/people/cast.json')).json())[who] || {}); A.scene.add(actor.group);
    if (/drink|carry|give/.test(mv) && !Q.has('noglass')) actor.hold('R', SETS.waterGlass().group);
    const d = new Director(actor, { x: 0.75, z: 0.6, ry: 0 }, { seed: 1 }).do(0, mv, { dur: 3 });
    d.update(t);
    if (Q.has('dbg')) { const f = (v) => v.toArray().map((x) => x.toFixed(3)).join(','); const mk = actor.hand.R.mk; console.error(`DBG ${mv} wr ${f(actor.at(actor.arm.R.wr))} bone ${f(actor.B['wrist' + mk].getWorldPosition(new THREE.Vector3()))} cup ${f(actor.at(actor.hand.R.cup))} fing ${f(actor.B['finger3-1' + mk].getWorldPosition(new THREE.Vector3()))}`); }
    const hy = mv === 'faint' || mv === 'sit' || mv === 'crouch' ? 0.6 : 0.95;
    if (Q.has('close')) {             // close-up on the right hand (or the face for drink), from the front-right / side
      const h = actor.at(actor.hand.R.cup).add(new THREE.Vector3(0, 0.06, 0)), a = +(Q.get('close') || 0) * Math.PI / 180;   // close=degrees around
      cam.position.set(h.x + Math.sin(a) * 0.7, h.y + 0.1, h.z + Math.cos(a) * 0.7); cam.lookAt(h);
    } else { cam.position.set(0.75, hy + 0.2, 0.6 + 3.6); cam.lookAt(0.75, hy, 0.6); }
    E.render(A.scene, cam, { aperture: 0, bloom: 0.1, vignette: 0.15 });
    const sw = 1080 * 0.62, sx = (1080 - sw) / 2;
    if (Q.has('close')) { const sh = Math.min(1920, sw * 1040 / (w - 6)); B.drawImage(GL, sx, 960 - sh / 2, sw, sh, i * w, 40, w - 6, 1040); }
    else B.drawImage(GL, sx, 120, sw, 1700, i * w, 40, w - 6, (w - 6) * 1700 / sw);
    B.font = '800 24px Inter'; B.fillStyle = '#E6EEF0'; B.textAlign = 'center'; B.fillText(`${mv.toUpperCase()} ${t}`, i * w + w / 2, 30);
  }
  window.SHEET_READY = true;
} catch (e) { window.SHEET_ERROR = String(e && e.stack || e); console.error(e); }
