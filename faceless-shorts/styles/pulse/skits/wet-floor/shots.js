// CAREFUL, THE FLOOR IS WET: a three-person comedy skit (dialogue, no narrator) in the shop room.
// Sam has just mopped. Maya brags she's been walking her whole life and slips; Jo laughs; Sam shows how to walk on a wet
// floor and slips too; Jo tiptoes out; the two on the floor trade a deadpan last line.
// Every impact (slip squeak + thud, double-take swish) comes from ST.hits: a sound cue and a camera shake.
import * as THREE from 'three';
import { seg, eo, eio } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import { camera } from './core/engine.js';
import { buildStage } from './core/stage.js';
import { makeCams } from './core/cams.js';
import { shop } from './core/rooms.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const lerpV = (a, b, k) => a.clone().lerp(b, k);

export function buildShots(E, { script, cast }) {
  const S = [], CUES = [], add = (o) => (S.push({ hud: false, ...o }), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const cam = camera(30);
  const LOOK = { aperture: 0.002, maxblur: 0.008, bloom: 0.12, warm: 0.0, vignette: 0.25 };

  // ── the world: the shop, and a fresh-mopped puddle across the floor in front of the till ──
  const sets = { shop: shop(E) }, SH = sets.shop.scene;
  const puddle = new THREE.Mesh(new THREE.CircleGeometry(1, 48), new THREE.MeshPhysicalMaterial({ color: '#CFE3EE', roughness: 0.22, metalness: 0, clearcoat: 0.5, clearcoatRoughness: 0.25, transparent: true, opacity: 0.3, depthWrite: false }));
  puddle.rotation.x = -Math.PI / 2; puddle.scale.set(1.15, 0.75, 1); puddle.position.set(0.85, 0.004, 2.1); SH.add(puddle);
  const ST = buildStage(script, cast, sets), CAM = makeCams(ST, sets);
  const pos = (who) => cast[who].group.position.clone();                    // after ST.show of this frame
  // camera helpers: the helper's framing (shot kinds), or a fixed / panning camera; both shake on impacts
  const frame = (t, lt, d, o) => { const f = CAM.frame(cam, 'shop', { t, lt, d }, o); ST.shake(cam, 'shop', t); E.render(SH, cam, { ...LOOK, focus: f.dist }); };
  const fixed = (t, from, at, fov = 38, up = [0, 1, 0]) => { cam.fov = fov; cam.up.set(...up);   // (the helper tilts up for people lying down)
    cam.position.copy(from); cam.lookAt(at); cam.updateProjectionMatrix(); ST.shake(cam, 'shop', t); E.render(SH, cam, { ...LOOK, focus: from.distanceTo(at) }); };

  const TOP = V3(1.35, 0.1, 2.25);   // straight down on the two lying on the floor (heads toward screen top / bottom)
  for (const c of ST.sounds) cue(c.t, c.type, c);   // impacts + the sounds people make (Jo's laugh, the oofs, her 'huh')

  // 0 · the shop. Sam behind the till: "Careful! I just mopped."
  add({ id: 'S00', at: 0, note: 'wide: the shop, Maya + Jo in front, Sam at the till, the puddle and the sign', draw(lt, d, t, blit) {
    ST.show('shop', t); fixed(t, lerpV(V3(0.3, 1.9, 5.6), V3(0.2, 1.75, 5.1), eio(lt / d)), V3(-0.55, 0.95, 2.2), 44); blit(); } });
  add({ id: 'S01', at: Wd('mopped', 0) - 0.1, note: 'Sam medium: points at the floor', draw(lt, d, t, blit) {
    frame(t, lt, d, { kind: 'medium', who: 'sam', az: 15, move: 'push' }); blit(); } });
  // 1 · Jo: "There's literally a sign."
  add({ id: 'S02', at: cut(1), note: 'Jo medium: points at the WET FLOOR sign', draw(lt, d, t, blit) {
    frame(t, lt, d, { kind: 'medium', who: 'jo', az: -25, move: 'push' }); blit(); } });
  // 2 · Maya, smug: "Relax. I've been walking my whole life." Then she walks out onto the wet floor…
  add({ id: 'S03', at: cut(2), note: 'Maya close: hands on hips, smug', draw(lt, d, t, blit) {
    frame(t, lt, d, { kind: 'close', who: 'maya', az: 10, move: 'push' }); blit(); } });
  // … and slips. One panning side shot from her first step to the landing (a cut would kill the gag)
  add({ id: 'S04', at: Wd('walking', 2) - 0.08, note: 'pan with Maya across the floor; she slips (squeak, thud, shake)', draw(lt, d, t, blit) {
    ST.show('shop', t); fixed(t, lerpV(V3(0.0, 1.5, 5.5), V3(0.2, 1.4, 5.1), eio(lt / d)), V3(0.55, 0.65, 1.9), 44); blit(); } });
  // 3 · Jo laughs: "Your whole life, huh?"
  add({ id: 'S05', at: L(4) - 2.12, note: 'Jo laughing, straight on from chest height (her face stays in view as she doubles over)', draw(lt, d, t, blit) {
    ST.show('shop', t); const j = pos('jo'), f = pos('maya').sub(j).setY(0).normalize(), s = V3(-f.z, 0, f.x);
    const from = j.clone().addScaledVector(f, 1.75 - 0.2 * eio(lt / d)).addScaledVector(s, 0.25).setY(1.2);
    fixed(t, from, j.clone().setY(1.22), 36); blit(); } });
  // 4 · Maya on the floor, confused: "The floor moved. I saw it."
  add({ id: 'S06', at: cut(5), note: 'Maya face, lying on the floor, confused', draw(lt, d, t, blit) {
    frame(t, lt, d, { kind: 'face', who: 'maya', move: 'push' }); blit(); } });
  // 5 · Sam: "Okay. It's easy." He comes round the till…
  add({ id: 'S07', at: cut(6), note: 'wide from the front: Sam walks round the end of the counter', draw(lt, d, t, blit) {
    ST.show('shop', t); const s = pos('sam'); fixed(t, lerpV(V3(0.9, 1.7, 5.6), V3(1.1, 1.6, 5.3), eio(lt / d)), V3((s.x + 2.4) / 2, 0.95, 2.2), 42); blit(); } });
  // 6-7 · "You just walk slowly. Like this." Tiptoe… "Nope!" He slips too
  add({ id: 'S08', at: Wd('You', 7) - 0.08, note: 'pan with Sam tiptoeing; he slips (squeak, thud, shake)', draw(lt, d, t, blit) {
    ST.show('shop', t); fixed(t, lerpV(V3(3.1, 1.35, 5.6), V3(3.0, 1.3, 5.3), eio(lt / d)), V3(1.45, 0.55, 2.7), 46); blit(); } });   // from the side: he falls across the frame
  // 8 · Jo's double take, then: "I'll just wait outside." She tiptoes off
  add({ id: 'S09', at: L(8) + 0.95, note: 'Jo medium: double take', draw(lt, d, t, blit) {
    frame(t, lt, d, { kind: 'medium', who: 'jo', az: 0, move: 'push' }); blit(); } });
  add({ id: 'S10', at: Wd('outside', 9) - 0.1, note: 'high wide: Jo tiptoes out past the two on the floor', draw(lt, d, t, blit) {
    ST.show('shop', t); fixed(t, lerpV(V3(0.4, 2.6, 5.6), V3(0.3, 2.7, 5.7), eio(lt / d)), V3(-1.5, 0.45, 3.2), 48); blit(); } });
  // 9-10 · on the floor, side by side: "Great floor, by the way." / "Thanks. I mopped it myself."
  add({ id: 'S11', at: cut(10), note: 'top-down: Maya and Sam lying on the wet floor', draw(lt, d, t, blit) {
    ST.show('shop', t); const c = TOP; fixed(t, V3(c.x, 2.85 - 0.15 * eo(lt / d), c.z), c, 62, [-1, 0, 0]); blit(); } });
  add({ id: 'S12', at: Wd('Thanks', 11) - 0.08, note: 'Sam face on the floor: proud', draw(lt, d, t, blit) {
    frame(t, lt, d, { kind: 'face', who: 'sam', move: 'push' }); blit(); } });
  add({ id: 'S13', at: Le(11) + 0.3, note: 'end: top-down, pulling up (the sign stands in the corner)', draw(lt, d, t, blit) {
    ST.show('shop', t); const c = TOP; fixed(t, V3(c.x, 2.7 + 0.2 * eo(lt / d), c.z), c, 62 + 6 * eo(lt / d), [-1, 0, 0]); blit(); } });

  // cuts: a soft whoosh on the bigger ones
  for (const id of ['S04', 'S07', 'S10', 'S11']) cue(S.find((s) => s.id === id).at, 'whoosh', { gain: 0.35 });

  // warm-up: draw every shot once so the shaders compile before capture
  S.slice().sort((a, b) => a.at - b.at).forEach((sh, i, all) => { const end = i < all.length - 1 ? all[i + 1].at : T.dur, d = end - sh.at; try { sh.draw(d / 2, d, sh.at + d / 2, () => {}); } catch (e) { console.warn('warm-up', sh.id, e); } });
  E.renderer.getContext().finish();
  return { shots: S, cues: CUES };
}
