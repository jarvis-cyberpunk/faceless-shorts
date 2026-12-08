// Sets preview: one portrait frame per set with the cast on its spots.
//   QS='?only=street' node tools/capture.mjs page setview.html review/sets.png
import * as THREE from 'three';
import { makeEngine } from './core/engine.js';
import { street, office, bedroom } from './core/places.js';
import { gym, hospital, park, classroom } from './core/venues.js';
import { MHActor } from './core/mhactor.js';
import { Director } from './core/actions.js';

try {
  const Q = new URLSearchParams(location.search);
  const GL = document.getElementById('gl'), cv = document.getElementById('cv'), B = cv.getContext('2d');
  const E = makeEngine(GL, { w: 1080, h: 1920 });
  await document.fonts.load('800 40px Inter');
  const specs = await (await fetch('assets/people/cast.json')).json();
  const load = async (n) => MHActor.load(`assets/people/${n}.glb`, specs[n] || {});
  const hero = await load('hero'), friend = await load('friend');
  const put = (a, scene, spot, extra = {}) => {
    const s = Array.isArray(spot) ? { at: spot } : spot;
    const d = new Director(a, { x: s.at[0], z: s.at[1], ry: s.ry || 0 }, { seed: 3 });
    d.do(0, extra.do || s.do || 'idle', { ...(s.opts || {}), ...extra }); d._plan(); scene.add(a.group); a.group.visible = true; d.update(extra.t ?? 1.2);
  };
  const look = { aperture: 0, bloom: 0.12, vignette: 0.15 };
  const panels = [
    ['STREET', () => { const S = street(E); put(hero, S.scene, S.spots.stand, { do: 'idle', face: 'neutral' }); put(friend, S.scene, S.spots.bench); return [S.scene, [1.2, 1.6, 6.6], [-0.3, 1.45, -1.6], 40]; }],
    ['OFFICE', () => { const S = office(E); put(hero, S.scene, S.spots.desk); put(friend, S.scene, { at: [1.1, -0.5], ry: -90 }, { do: 'talk', faceTo: [0.2, -0.6] }); return [S.scene, [1.5, 1.45, 1.9], [0.35, 0.95, -1.2], 44]; }],
    ['BEDROOM', () => { const S = bedroom(E); put(hero, S.scene, S.spots.stand, { do: 'yawn', t: 0.8 }); friend.group.visible = false; return [S.scene, [0.9, 1.55, 4.3], [-0.05, 0.95, -0.8], 42]; }],
    ['BEDROOM · NIGHT', () => { const S = bedroom(E, { night: true }); put(hero, S.scene, S.spots.bed); friend.group.visible = false; return [S.scene, [-0.5, 1.7, 1.5], [0.45, 0.6, -1.15], 44]; }],
  ];
  const panels2 = [
    ['GYM', () => { const S = gym(E); put(hero, S.scene, S.spots.mat, { do: 'pushups', t: 0.9 }); put(friend, S.scene, S.spots.bench); return [S.scene, [-0.9, 1.35, 4.2], [0.3, 0.75, -0.7], 46]; }],
    ['HOSPITAL', () => { const S = hospital(E); S.update(1.3); put(hero, S.scene, S.spots.bed); put(friend, S.scene, S.spots.doctor, { face: 'worried' }); return [S.scene, [2.1, 1.6, 2.2], [0.0, 0.85, -1.2], 46]; }],
    ['PARK', () => { const S = park(E); put(hero, S.scene, S.spots.path, { do: 'walk', to: [1, 0.35] , t: 0.6 }); put(friend, S.scene, S.spots.bench); return [S.scene, [0.8, 1.55, 6.2], [0.4, 1.2, -1.0], 42]; }],
    ['CLASSROOM', () => { const S = classroom(E); S.board.write(['TODAY:', 'Why we need sleep']); put(hero, S.scene, S.spots.front, { face: 'tired' }); put(friend, S.scene, S.spots.teacher, { do: 'talk' }); return [S.scene, [-1.3, 1.65, 4.4], [0.7, 1.05, -0.6], 46]; }],
  ];
  const all = Q.get('sheet') === '2' ? panels2 : panels;
  const _p = all.filter(([n]) => !Q.get('only') || n.toLowerCase().startsWith(Q.get('only')));
  const panelsUse = _p;
  const cam = new THREE.PerspectiveCamera(40, 1080 / 1920, 0.05, 200), pw = 1920 / panelsUse.length;
  B.fillStyle = '#0E1C22'; B.fillRect(0, 0, 1920, 1080);
  panelsUse.forEach(([name, build], i) => {
    const [scene, pos0, at0, fov] = build(), cq = Q.get('cam')?.split(',').map(Number), pos = cq ? cq.slice(0, 3) : pos0, at = cq ? cq.slice(3) : at0; cam.fov = fov; cam.position.set(...pos); cam.lookAt(...at); cam.updateProjectionMatrix();
    E.render(scene, cam, look);
    const w = Math.min(pw - 8, 607), h = (w * 1920) / 1080; B.drawImage(GL, 0, 0, 1080, 1920, i * pw + (pw - w) / 2, (1080 - h) / 2, w, h);
    B.font = '800 26px Inter'; B.fillStyle = '#fff'; B.textAlign = 'left'; B.fillText(name, i * pw + (pw - w) / 2 + 14, (1080 - h) / 2 + 36);
  });
  window.SHEET_READY = true;
} catch (e) { window.SHEET_ERROR = String(e && e.stack || e); console.error(e); }
