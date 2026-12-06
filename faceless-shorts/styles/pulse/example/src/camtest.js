// Camera helpers sheet: the same people framed by cams.js kinds in four sets (8 panels).
//   node tools/capture.mjs page camtest.html review/cams.jpg
import * as THREE from 'three';
import { makeEngine } from './core/engine.js';
import { office, bedroom, street } from './core/places.js';
import { hospital } from './core/venues.js';
import { MHActor } from './core/mhactor.js';
import { buildStage } from './core/stage.js';
import { makeCams } from './core/cams.js';
import { preloadProps } from './core/props.js';

try {
  const GL = document.getElementById('gl'), cv = document.getElementById('cv'), B = cv.getContext('2d');
  const E = makeEngine(GL, { w: 1080, h: 1920 });
  await document.fonts.load('800 40px Inter');
  const specs = await (await fetch('assets/people/cast.json')).json();
  const load = async (n) => MHActor.load(`assets/people/${n}.glb`, specs[n] || {});
  const cast = { hero: await load('hero'), friend: await load('friend') };
  await preloadProps(['mug', 'laptop', 'plant', 'phone']);
  const sets = { office: office(E), bedroom: bedroom(E, { night: true }), street: street(E), hospital: hospital(E) };
  const O = sets.office.spots, R = sets.bedroom.spots, S = sets.street.spots, Hs = sets.hospital.spots;
  const script = { stage: {
    office: { hero: O.desk, friend: { at: [1.1, -0.5], ry: -90, do: 'talk', opts: { faceTo: [0.2, -1.2] } }, props: [{ name: 'plant', at: [1.9, 0, -1.9] }] },
    bedroom: { hero: { ...R.bed, do: 'bedPhone' } },
    street: { hero: { at: [0.3, 0.2], ry: 200, do: 'talk' }, friend: { at: [-0.6, -0.9], ry: 30, do: 'idle' } },
    hospital: { hero: Hs.bed, friend: { ...Hs.doctor, do: 'idle' } },
  }, lines: [] };
  const ST = buildStage(script, cast, sets), CAM = makeCams(ST, sets);
  const ph = (await import('./core/props.js')).handProp('phone'); cast.hero.hold('R', ph, 'grip');
  const cam = new THREE.PerspectiveCamera(35, 1080 / 1920, 0.05, 200), look = { aperture: 0, bloom: 0.12, vignette: 0.15 };
  const panels = [
    ['office · close', 'office', { kind: 'close', who: 'hero' }], ['office · two', 'office', { kind: 'two', who: 'hero', with: 'friend' }],
    ['office · ots', 'office', { kind: 'ots', who: 'friend', with: 'hero' }], ['bedroom · face (lying)', 'bedroom', { kind: 'face', who: 'hero' }],
    ['bedroom · medium', 'bedroom', { kind: 'medium', who: 'hero' }], ['street · full', 'street', { kind: 'full', who: 'hero' }],
    ['street · profile', 'street', { kind: 'profile', who: 'friend' }], ['hospital · two', 'hospital', { kind: 'two', who: 'hero', with: 'friend' }],
  ];
  B.fillStyle = '#0E1C22'; B.fillRect(0, 0, 2160, 1920);
  panels.forEach(([name, set, o], i) => {
    const f = CAM.frame(cam, set, { t: 1.2, lt: 0.6, d: 1.2 }, o); sets[set].update?.(1.2);
    E.render(sets[set].scene, cam, { ...look, focus: f.dist });
    const x = (i % 4) * 540, y = Math.floor(i / 4) * 960; B.drawImage(GL, 0, 0, 1080, 1920, x + 4, y + 4, 532, 952);
    B.font = '800 28px Inter'; B.fillStyle = '#fff'; B.fillText(name + `  az ${f.plan.az} k ${f.plan.k}`, x + 18, y + 44);
  });
  window.SHEET_READY = true;
} catch (e) { window.SHEET_ERROR = String(e && e.stack || e); console.error(e); }
