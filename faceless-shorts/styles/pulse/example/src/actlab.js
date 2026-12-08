// Acting sheets: faces (?sheet=1), two people (?sheet=2), slapstick (?sheet=3). Each scene is a real stage (script.json beats).
//   QS='?sheet=2' node tools/capture.mjs page actlab.html review/act-2.png
import * as THREE from 'three';
import { makeEngine } from './core/engine.js';
import { street } from './core/places.js';
import { MHActor } from './core/mhactor.js';
import { buildStage } from './core/stage.js';
import { Director } from './core/actions.js';
import { T } from './core/timing.js';
import { preloadProps } from './core/props.js';

try {
  const Q = new URLSearchParams(location.search), sheet = +(Q.get('sheet') || 1);
  const GL = document.getElementById('gl'), cv = document.getElementById('cv'), B = cv.getContext('2d');
  const E = makeEngine(GL, { w: 1080, h: 1920 });
  await document.fonts.load('800 40px Inter');
  const specs = await (await fetch('assets/people/cast.json')).json();
  const load = async (n) => MHActor.load(`assets/people/${n}.glb`, specs[n] || {});
  const cast = { hero: await load('hero'), friend: await load('friend') };
  await preloadProps(['mug']);
  const S = street(E), sets = { street: S }; S.update?.(1);
  T.lines = [{ start: 0, end: 60 }]; T.words = []; T.dur = 60;           // beats use "at": seconds from the start
  const cam = new THREE.PerspectiveCamera(35, 1080 / 1920, 0.05, 200), look = { aperture: 0, bloom: 0.1, vignette: 0.2 };
  const scene = (marks, act) => { return buildStage({ stage: { street: marks }, lines: [{ text: '', act }] }, cast, sets); };
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const shoot = (ST, t, pos, at) => { ST.show('street', t); cam.position.copy(pos); cam.lookAt(at); cam.updateProjectionMatrix(); ST.shake(cam, 'street', t); E.render(S.scene, cam, { ...look, focus: pos.distanceTo(at) }); };
  const label = (x, y, txt, big = 26) => { B.font = `800 ${big}px Inter`; B.fillStyle = 'rgba(0,0,0,0.55)'; B.fillRect(x + 8, y + 10, B.measureText(txt).width + 20, big + 16); B.fillStyle = '#fff'; B.fillText(txt, x + 18, y + 10 + big + 2); };
  B.fillStyle = '#0E1C22'; B.fillRect(0, 0, cv.width, cv.height);

  if (sheet === 1) {                    // 16 faces, both people
    const names = ['neutral', 'happy', 'laugh', 'excited', 'surprised', 'shock', 'scared', 'sad', 'crying', 'angry', 'disgust', 'smug', 'suspicious', 'confused', 'embarrassed', 'kiss'];
    names.forEach((n, i) => {
      const who = i % 2 ? 'friend' : 'hero', a = cast[who], ST = scene({ [who]: { at: [0, 0], ry: 0 } }, []);
      const d = ST.dirs[`street:${who}`]; d.blinkEvery = 1e9; d.face(0, n); ST.show('street', 1);
      const h = a.at(a.head); h.y += 0.05; cam.fov = 30; cam.position.set(h.x + 0.12, h.y + 0.02, h.z + 0.95); cam.lookAt(h); cam.updateProjectionMatrix();
      E.render(S.scene, cam, { ...look, focus: 0.95 });
      const x = (i % 4) * 540, y = Math.floor(i / 4) * 480; B.drawImage(GL, 0, 480, 1080, 960, x + 3, y + 3, 534, 474); label(x, y, n);
    });
  } else if (sheet === 2) {             // two people: a frame at the moment that matters
    const list = [
      ['handshake', 1.35], ['highFive', 0.93], ['fistBump', 0.96], ['embrace', 1.6], ['whisper', 1.7], ['push', 1.15], ['slap', 0.92], ['handOver', 2.2],
    ];
    list.forEach(([act, t], i) => {
      const marks = { hero: { at: [-0.7, 0], ry: 90 }, friend: { at: [0.7, 0], ry: -90 } };
      const beats = [{ who: 'hero', do: act, with: 'friend', at: 0.5 }]; if (act === 'handOver') beats.unshift({ who: 'hero', hold: 'mug', at: 0 });
      const ST = scene(marks, beats); cam.fov = 35;
      const [hx, hz] = ST.where('street', 'hero', t), [fx, fz] = ST.where('street', 'friend', t), mx = (hx + fx) / 2, mz = (hz + fz) / 2;
      shoot(ST, t, V(mx + 0.35, 1.4, mz + 4.3), V(mx, 1.1, mz));
      const x = (i % 4) * 540, y = Math.floor(i / 4) * 960; B.drawImage(GL, 0, 0, 1080, 1920, x + 3, y + 3, 534, 954); label(x, y, `${act}  @${t}s  hits ${ST.hits.map((h) => h.sfx).join(',') || '-'}`, 22);
    });
  } else if (sheet === 4) {             // feelings: does the body + face read as the feeling?
    const list = [['laugh', 1.2], ['giggle', 1.0], ['cry', 1.4], ['gasp', 0.8], ['sigh', 1.9], ['eyeRoll', 0.95], ['think', 1.2], ['fistPump', 0.95]];
    list.forEach(([act, t], i) => {
      const who = i % 2 ? 'friend' : 'hero', ST = scene({ [who]: { at: [0, 0], ry: 0 } }, [{ who, do: act, at: 0.5 }]); ST.dirs[`street:${who}`].blinkEvery = 1e9;
      ST.show('street', 0.5 + t); const a = cast[who], h = a.at(a.head); cam.fov = 32; cam.up.set(0, 1, 0);
      shoot(ST, 0.5 + t, V(h.x + 0.35, h.y - 0.05, h.z + 1.75), V(h.x, h.y - 0.3, h.z));
      const x = (i % 4) * 540, y = Math.floor(i / 4) * 960; B.drawImage(GL, 0, 0, 1080, 1920, x + 3, y + 3, 534, 954); label(x, y, `${act}  sound: ${ST.vocals.map((v) => v.kind).join(',') || '-'}`, 24);
    });
  } else if (sheet === 5) {             // one move over time (?act=laugh&who=friend&ts=0.2,0.5,...): does it flow?
    const act = Q.get('act') || 'laugh', who = Q.get('who') || 'friend', ts = (Q.get('ts') || '0.15,0.4,0.6,0.8,1.0,1.3,1.6,2.0,2.4,2.8,3.2,3.6').split(',').map(Number);
    ts.forEach((t, i) => {
      const ST = scene({ [who]: { at: [0, 0], ry: 0 } }, [{ who, do: act, at: 0.5, dur: 4 }]); ST.dirs[`street:${who}`].blinkEvery = 1e9;
      ST.show('street', 0.5 + t); cam.fov = 30; cam.up.set(0, 1, 0);
      shoot(ST, 0.5 + t, V(-1.1, 1.3, 3.4), V(0, 1.0, 0));
      const x = (i % 4) * 540, y = Math.floor(i / 4) * 640; B.drawImage(GL, 0, 220, 1080, 1280, x + 3, y + 3, 534, 634); label(x, y, `${act} ${t}s`, 24);
    });
  } else {                              // slapstick
    const list = [
      ['slip (in the air)', [{ who: 'hero', do: 'slip', at: 0.5 }], 0.72], ['slip (landed)', [{ who: 'hero', do: 'slip', at: 0.5 }], 1.6],
      ['trip (landed)', [{ who: 'hero', do: 'trip', at: 0.5 }], 1.6], ['bump', [{ who: 'hero', do: 'bump', at: 0.5 }], 1.3],
      ['doubleTake', [{ who: 'hero', do: 'doubleTake', at: 0.5 }], 1.35], ['jumpScare', [{ who: 'hero', do: 'jumpScare', at: 0.5 }], 0.65],
      ['getUp (from the back)', [{ who: 'hero', do: 'slip', at: 0.5 }, { who: 'hero', do: 'getUp', at: 2 }], 2.55], ['panic run', [{ who: 'hero', do: 'panic', at: 0.5, to: [1.2, 3] }], 1.0],
    ];
    list.forEach(([name, beats, t], i) => {
      const ST = scene({ hero: { at: [0, 0], ry: 35 } }, beats); cam.fov = 35;
      shoot(ST, t, V(2.4, 1.3, 3.4), V(0, 0.75, 0.2));
      const x = (i % 4) * 540, y = Math.floor(i / 4) * 960; B.drawImage(GL, 0, 0, 1080, 1920, x + 3, y + 3, 534, 954); label(x, y, `${name}  hits ${ST.hits.map((h) => h.sfx).join(',') || '-'}`, 22);
    });
  }
  window.SHEET_READY = true;
} catch (e) { window.SHEET_ERROR = String(e && e.stack || e); console.error(e); }
