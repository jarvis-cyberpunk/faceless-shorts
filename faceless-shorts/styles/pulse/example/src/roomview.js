// Room kit sheet: each room wide, then the cast in it framed by cams.js.
//   node tools/capture.mjs page roomview.html review/rooms.jpg        (?night=1 for the night versions)
import * as THREE from 'three';
import { makeEngine } from './core/engine.js';
import { ROOMS, ROOM_PROPS } from './core/rooms.js';
import { MHActor } from './core/mhactor.js';
import { buildStage } from './core/stage.js';
import { makeCams } from './core/cams.js';
import { preloadProps } from './core/props.js';

try {
  const Q = new URLSearchParams(location.search), night = Q.has('night');
  const GL = document.getElementById('gl'), cv = document.getElementById('cv'), B = cv.getContext('2d');
  const E = makeEngine(GL, { w: 1080, h: 1920 });
  await document.fonts.load('800 40px Inter');
  const specs = await (await fetch('assets/people/cast.json')).json();
  const load = async (n) => MHActor.load(`assets/people/${n}.glb`, specs[n] || {});
  const cast = { hero: await load('hero'), friend: await load('friend') };
  await preloadProps([...new Set(Object.values(ROOM_PROPS).flat()), 'mug']);
  const sets = { kitchen: ROOMS.kitchen(E, { night }), cafe: ROOMS.cafe(E, { night }), living: ROOMS.living(E, { night }), shop: ROOMS.shop(E) };
  const K = sets.kitchen.spots, C = sets.cafe.spots, L = sets.living.spots, S = sets.shop.spots;
  const script = { stage: {
    kitchen: { hero: { ...K.tableBack, opts: { face: 'happy' } }, friend: K.tableR },
    cafe: { hero: C.customer, friend: { ...C.barista, do: 'talk' } },
    living: { hero: L.sofa, friend: L.sofa2 },
    shop: { hero: { ...S.customer, do: 'talk' }, friend: S.cashier },
  }, lines: [] };
  const ST = buildStage(script, cast, sets), CAM = makeCams(ST, sets);
  const cam = new THREE.PerspectiveCamera(40, 1080 / 1920, 0.05, 200), look = { aperture: 0, bloom: 0.12, vignette: 0.15 };
  const wides = { kitchen: [[1.4, 1.75, 5.4], [-0.4, 0.95, -1.0]], cafe: [[1.6, 1.8, 5.6], [-0.4, 1.1, -1.4]], living: [[1.5, 1.6, 4.8], [-0.6, 0.8, -1.2]], shop: [[1.4, 1.8, 5.8], [-0.6, 1.0, -1.2]] };
  const panels = [];
  for (const set of Object.keys(sets)) { panels.push([set + ' · wide', set, null]); panels.push([set + ' · two', set, { kind: 'two', who: 'hero', with: 'friend' }]); }
  B.fillStyle = '#0E1C22'; B.fillRect(0, 0, 2160, 1920);
  panels.forEach(([name, set, o], i) => {
    let f = { dist: 4 };
    if (o) f = CAM.frame(cam, set, { t: 1.2, lt: 0.6, d: 1.2 }, o);
    else { ST.show(set, 1.2); cam.fov = 44; cam.position.set(...wides[set][0]); cam.lookAt(...wides[set][1]); cam.updateProjectionMatrix(); }
    E.render(sets[set].scene, cam, { ...look, focus: f.dist });
    const x = (i % 4) * 540, y = Math.floor(i / 4) * 960; B.drawImage(GL, 0, 0, 1080, 1920, x + 4, y + 4, 532, 952);
    B.font = '800 28px Inter'; B.fillStyle = '#fff'; B.fillText(name, x + 18, y + 44);
  });
  window.SHEET_READY = true;
} catch (e) { window.SHEET_ERROR = String(e && e.stack || e); console.error(e); }
