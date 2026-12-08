// WHAT HAPPENS IF YOU STOP DRINKING WATER? : the shot list (Pulse 3D example).
// A shot: { id, at, note, hud?, draw(lt, d, t, blit) }: pose everything as a pure function of time, render the 3D frame
// with E.render(...), blit() it onto the 2D canvas, then draw HUD overlays. The camera moves in EVERY shot.
// cut(i) = just before line i, Wd('word', i) = when that word is said. The time ribbon is set once with setTimeline().
// The people (hero, friend, sis: realistic MakeHuman cast) act what script.json's "stage" + per-line "act" beats say;
// a shot just calls show(t) and points a camera at them. The scans use a hologram of the hero herself.
import * as THREE from 'three';
import { clamp, lerp, seg, eo, eio, eob } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import { camera } from './core/engine.js';
import { buildStage } from './core/stage.js';
import * as SETS from './core/sets.js';
import { ScanPerson, wpos, dropletStream, PAL } from './core/scan.js';
import { setTimeline, meter, tag, alert, brackets, shadeStrip, bigStat, pulseEdge, readout } from './core/hud.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const lerpV = (a, b, k) => a.clone().lerp(b, k);

export function buildShots(E, { script, cast, scan }) {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const cam = camera(30);
  const screen = (p) => { const v = p.clone().project(cam); return [(v.x + 1) / 2 * 1080, (1 - v.y) / 2 * 1920]; };
  const ALOOK = { aperture: 0.003, maxblur: 0.01, bloom: 0.18, warm: -0.03, vignette: 0.3 };
  const SLOOK = { aperture: 0.0015, bloom: 0.6, bloomThreshold: 0.45, vignette: 0.5, warm: 0 };
  const VLOOK = { aperture: 0.005, maxblur: 0.012, bloom: 0.5, bloomThreshold: 0.5, focus: 3 };
  const CLOOK = { aperture: 0.004, maxblur: 0.012, bloom: 0.7, bloomThreshold: 0.35, focus: 2.6 };

  // ── the world ──────────────────────────────────────────────────────────
  const LOOK = { skin: '#6B4430', shirt: '#2F8F83', pants: '#2D3A5A', shoes: '#2A2A2A', hair: '#1E1510', iris: '#3B2A1E' };   // stylized fallback only
  const A = SETS.apartment(E), ST = buildStage(script, cast, { apartment: A }), show = (t) => ST.show('apartment', t);
  // the glass she refuses is in his hand; at the end she drinks from it (the table glass is the one that drains/refills)
  const heldGlass = (who) => { const g = SETS.waterGlass(); g.group.rotation.x = Math.PI / 2; g.group.position.set(0, 0, -0.065); cast[who].hold('R', g.group); return g; };
  const gF = heldGlass('friend'), gH = heldGlass('hero');
  const props = (t) => { gF.group.visible = t < cut(2); gH.group.visible = t >= Wd('before', 11) - 0.08; A.glass.group.visible = !gH.group.visible; };
  const B = SETS.scanBay(E), P = new ScanPerson(LOOK, scan); B.scene.add(P.group);
  const drops = dropletStream(70); drops.mesh.visible = false; B.scene.add(drops.mesh);
  const BF = SETS.bloodFlow(E), CF = SETS.cellField(E);
  const FACE = () => ST.head('hero', 0), GLASS = V3(0.2, 0.83, 0.12), NECK = scan ? P.holo.B.neck01.userData.restW.y - 0.02 : 1.52;
  const AMB = new THREE.Color(PAL.amber), CORAL = new THREE.Color(PAL.coral);
  const scanReset = (t) => {
    P.pose({ head: [4, -6, 0], shL: [4, 0, 8], shR: [4, 0, 8], elL: 12, elR: 12 }); P.setCut(NECK); P.time = t; B.update(t); drops.mesh.visible = false;
    P.O.kidneys.forEach((k) => P.glow(k, PAL.amber, 0)); P.glow(P.O.heart, PAL.coral, 0); P.glow(P.O.brain, PAL.coral, 0); P.O.brain.scale.setScalar(1); P.O.heart.scale.setScalar(1);
  };
  const scanRender = (focusAt, extra = {}) => E.render(B.scene, cam, { ...SLOOK, focus: cam.position.distanceTo(focusAt), ...extra });
  const KID = () => wpos(P.O.kidneys[0]).add(wpos(P.O.kidneys[1])).multiplyScalar(0.5);

  // ── the time ribbon ──
  setTimeline([
    { t: 0.3, label: 'HOUR 0', p: 0 }, { t: Wd('first', 1), label: 'HOUR 8', p: 0.11 }, { t: Wd('kidneys', 2), label: 'HOUR 16', p: 0.22 },
    { t: Wd('day', 4), label: 'DAY 2', p: 0.5 }, { t: Wd('day', 9), label: 'DAY 3', p: 0.85 }, { t: L(11) + 0.1, label: 'HOUR 0', p: 0 },
  ], 'NO WATER');
  [Wd('first', 1), Wd('kidneys', 2), Wd('day', 4), Wd('day', 9), L(11) + 0.1].forEach((t) => cue(t, 'tock', { gain: 0.8 }));

  // 1 · HOOK: close on the glass as it drains (she's soft behind it) …
  const glassCam = (lt, d) => { cam.position.copy(lerpV(V3(0.4, 0.98, 0.95), V3(0.3, 0.93, 0.7), eio(lt / d))); cam.lookAt(0.2, 0.8, 0.12); };
  { const st = cut(0), d0 = Wd('stop', 0), d1 = Le(0) + 0.1;
    add({ id: 'S01', at: st, note: 'close on the glass: it drains, she is soft behind it', draw(lt, d, t, blit) {
      show(t); props(t); A.glass.setLevel(1 - eio(seg(t, d0, d1)));
      glassCam(lt, d); E.render(A.scene, cam, { ...ALOOK, focus: cam.position.distanceTo(GLASS), aperture: 0.006 }); blit();
    } });
    cue(d0, 'bubbles', { dur: d1 - d0, gain: 0.6 }); }
  // … he offers her a full glass, she shakes her head and crosses her arms
  { const st = Wd('water', 0) - 0.08;
    add({ id: 'S01b', at: st, note: 'two-shot: friend offers a glass, she refuses (shake, cross arms)', draw(lt, d, t, blit) {
      show(t); props(t); A.glass.setLevel(0);
      cam.position.copy(lerpV(V3(0.05, 1.45, 3.4), V3(0.15, 1.42, 2.85), eio(lt / d))); cam.lookAt(0.42, 1.22, -0.5);
      E.render(A.scene, cam, { ...ALOOK, focus: cam.position.distanceTo(FACE()) }); blit();
    } });
    cue(st, 'whoosh', { gain: 0.6 }); }

  // 2 · at first, just thirsty (close-up, slow orbit, hydration meter, she wipes her forehead)
  { const st = cut(1), th = Wd('thirsty', 1) - st;
    add({ id: 'S02', at: st, note: 'face close-up, wipes sweat on "thirsty", HYDRATION 100 → 97 %, THIRST tag', draw(lt, d, t, blit) {
      show(t); props(t); A.glass.setLevel(0);
      const h = ST.head('hero', -0.02), a = lerp(-0.4, -0.12, eio(lt / d)); cam.position.set(h.x + Math.sin(a) * 1.3, h.y + 0.03, h.z + Math.cos(a) * 1.3); cam.lookAt(h.x, h.y - 0.1, h.z);
      E.render(A.scene, cam, { ...ALOOK, focus: cam.position.distanceTo(h), aperture: 0.004 }); blit();
      const v = Math.round(lerp(100, 97, seg(lt, 0.3, d))); meter('HYDRATION', `${v}%`, v / 100, 690, 1060, seg(lt, 0.1, 0.4), PAL.water);
      const [tx, ty] = screen(V3(h.x, h.y - 0.16, h.z + 0.08)); tag('THIRST', 290, 1130, tx, ty, eob(seg(lt, th, th + 0.3)));
    } });
    cue(st, 'whoosh'); cue(Wd('thirsty', 1), 'pop', { gain: 0.6 }); }

  // 3 · scan sweep: the kidneys light up
  const every = Wd('every', 2) - 0.08;
  { const st = cut(2), kd = Wd('kidneys', 2) - st;
    add({ id: 'S03', at: st, note: 'scan bay: bar sweeps up to the neck, kidneys glow', draw(lt, d, t, blit) {
      scanReset(t); P.setCut(lerp(0, NECK, eio(seg(lt, 0.05, 1.1))));
      const g = eo(seg(lt, kd, kd + 0.4)); P.O.kidneys.forEach((k) => P.glow(k, '#FFD27A', g * (0.6 + 0.4 * Math.sin(lt * 6))));
      cam.position.copy(lerpV(V3(0.9, 1.2, 3.3), V3(0.45, 1.15, 2.0), eio(lt / d))); cam.lookAt(0, 1.08, 0); scanRender(V3(0, 1.1, 0)); blit();
      brackets(seg(lt, 0, 0.4));
      const [tx, ty] = screen(KID()); tag('KIDNEYS', 290, 560, tx, ty, eob(seg(lt, kd, kd + 0.3)));
    } });
    cue(st, 'whoosh'); cue(st + 0.08, 'zip', { gain: 0.9 }); cue(st + kd, 'pop', { gain: 0.6 }); }

  // 4 · holding on to every drop (behind the body: water drops stream into the kidneys)
  { const st = every;
    add({ id: 'S04', at: st, note: 'behind: blue drops stream into the kidneys', draw(lt, d, t, blit) {
      scanReset(t); P.O.kidneys.forEach((k) => P.glow(k, '#FFD27A', 0.7 + 0.3 * Math.sin(lt * 6)));
      const K = KID(); drops.mesh.visible = true; drops.update(lt, P.O.kidneys.map(wpos), eo(seg(lt, 0, 0.5)));
      cam.position.copy(lerpV(V3(-0.75, 1.32, -1.05), V3(-0.42, 1.22, -0.68), eio(lt / d))); cam.lookAt(K); scanRender(K, { aperture: 0.003 }); blit();
      brackets(1); readout('HOLDING WATER', 540, 420, seg(lt, 0.15, 0.45), PAL.water);
    } });
    cue(st, 'whoosh'); cue(st + 0.1, 'bubbles', { dur: cut(3) - st - 0.1, gain: 0.45 }); }

  // 5 · which is why your pee turns darker (lower body, colour chart slides darker)
  { const st = cut(3), dk = Wd('darker', 3) - st;
    add({ id: 'S05', at: st, note: 'scan orbit of the belly, colour chart slides darker', draw(lt, d, t, blit) {
      scanReset(t); P.O.kidneys.forEach((k) => P.glow(k, '#FFD27A', 0.5));
      const a = lerp(0.5, 0.15, eio(lt / d)); cam.position.set(Math.sin(a) * 1.5, 1.15, Math.cos(a) * 1.5); cam.lookAt(-0.18, 1.05, 0); scanRender(V3(0, 1.05, 0)); blit();
      brackets(1); shadeStrip(820, 620, seg(lt, 0.05, 0.35), lerp(0.4, 3.4, eio(seg(lt, dk - 0.5, dk + 0.4))));
    } });
    cue(st, 'whoosh'); cue(Wd('darker', 3) - 0.3, 'slide', { dur: 0.8, gain: 0.5 }); }

  // 6 · day two: less water in the blood (vessel, the blue specks thin out)
  { const st = cut(4), ls = Wd('less', 4) - st;
    add({ id: 'S06', at: st, note: 'blood vessel: blue water specks thin out', hud: true, draw(lt, d, t, blit) {
      const z = -lt * 1.8; BF.update(t, z, lerp(1, 0.22, eio(seg(lt, ls - 0.2, d))), 0.35, 2.2);
      cam.position.set(0, 0, z); cam.lookAt(0.12, -0.05, z - 5); E.render(BF.scene, cam, VLOOK); blit();
      readout('WATER ↓', 540, 420, seg(lt, ls, ls + 0.3), PAL.water);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: cut(5) - st, gain: 0.4 }); }

  // 7 · so it gets thicker (cells crowd in, flow slows)
  { const st = cut(5);
    add({ id: 'S07', at: st, note: 'vessel: cells crowd in, flow slows, THICKER', draw(lt, d, t, blit) {
      const k = eio(seg(lt, 0, d)), z = -lt * 1.1; BF.update(t, z, 0.22, lerp(0.4, 1, k), lerp(2, 1.1, k));
      cam.position.set(0.25, -0.15, z); cam.up.set(Math.sin(0.25), Math.cos(0.25), 0); cam.lookAt(0.05, 0.05, z - 5); E.render(BF.scene, cam, VLOOK); cam.up.set(0, 1, 0); blit();
      readout('THICKER', 540, 420, seg(lt, 0.1, 0.35), PAL.amber);
    } });
    cue(st, 'whoosh'); cue(st + 0.1, 'thud', { gain: 0.5 }); }

  // 8 · the heart beats faster (heart close-up, bpm climbs) … then her, hand on her chest
  { const st = cut(6), mid = Wd('just', 6) - 0.08, end = cut(7), beats = []; let bt = 0.12, gap = 0.78; while (st + bt < end) { beats.push(bt); bt += gap; gap = Math.max(0.42, gap * 0.88); }
    const pulse = (lt) => beats.reduce((a, b) => Math.max(a, lt >= b ? Math.exp(-(lt - b) * 10) : 0), 0);
    const bpmAt = (t) => Math.round(lerp(72, 118, eio(seg(t, st + 0.2, end - 0.3))));
    add({ id: 'S08', at: st, note: 'heart close-up beating faster, HEART RATE 72 → 118', draw(lt, d, t, blit) {
      scanReset(t); const p = pulse(lt); P.O.heart.scale.setScalar(1 + p * 0.18); P.glow(P.O.heart, '#FF8A6A', 0.1 + p * 0.4);
      const Hh = wpos(P.O.heart); cam.position.copy(lerpV(Hh.clone().add(V3(0.4, 0.08, 1.15)), Hh.clone().add(V3(0.22, 0.04, 0.8)), eio(lt / d))); cam.lookAt(Hh); scanRender(Hh, { aperture: 0.003, bloom: 0.45, bloomThreshold: 0.6 }); blit();
      brackets(1); const bpm = bpmAt(t); meter('HEART RATE', `${bpm}`, bpm / 140, 690, 330, seg(lt, 0.1, 0.4), PAL.coral);
    } });
    add({ id: 'S08b', at: mid, note: 'back in the room: her hand on her racing heart, meter keeps climbing', draw(lt, d, t, blit) {
      show(t); props(t); A.glass.setLevel(0); const p = pulse(t - st);
      const h = ST.head('hero', -0.2); cam.position.copy(lerpV(V3(h.x + 0.55, h.y + 0.05, h.z + 1.7), V3(h.x + 0.42, h.y + 0.02, h.z + 1.35), eio(lt / d))); cam.lookAt(h);
      E.render(A.scene, cam, { ...ALOOK, focus: cam.position.distanceTo(h) }); blit();
      pulseEdge(p * 0.45); const bpm = bpmAt(t); meter('HEART RATE', `${bpm}`, bpm / 140, 690, 330, 1, PAL.coral);
    } });
    cue(st, 'whoosh'); cue(mid, 'whoosh', { gain: 0.5 }); beats.forEach((b) => cue(st + b, 'heartbeat')); }

  // 9 · cells shrink as water is pulled out (hologram cells)
  { const st = cut(7), sh = Wd('shrinking', 7) - st, pu = Wd('pulled', 7) - st;
    add({ id: 'S09', at: st, note: 'hologram cells shrink + wrinkle, water drifts out', draw(lt, d, t, blit) {
      CF.update(t, eio(seg(lt, sh - 0.3, d - 0.2)));
      cam.position.copy(lerpV(V3(0.1, 0.0, 2.6), V3(0.35, 0.15, 1.4), eio(lt / d))); cam.lookAt(0, 0, -2); E.render(CF.scene, cam, CLOOK); blit();
      readout('WATER OUT', 540, 420, seg(lt, pu, pu + 0.3), PAL.water);
    } });
    cue(st, 'whoosh'); cue(st + sh, 'slide', { dur: 1.4, gain: 0.5 }); }

  // 10 · even the brain, and the head pounds (full hologram, brain shrinks) … then her, hands on her temples, sis points
  { const st = cut(8), br = Wd('brain', 8) - st, pdT = Wd('pounds', 8), pd = pdT - st, cutB = Wd('head', 8) - 0.08;
    const pound = (t) => (t > pdT ? Math.pow(Math.max(0, Math.sin((t - pdT) * 9)), 6) : 0);
    add({ id: 'S10', at: st, note: 'hologram head: the brain shrinks a little', draw(lt, d, t, blit) {
      scanReset(t); P.setCut(2.3); P.real.group.visible = false;
      P.O.brain.scale.setScalar(lerp(1, 0.9, eio(seg(lt, br - 0.2, br + 0.8))));
      const Bc = wpos(P.O.brain); cam.position.copy(lerpV(Bc.clone().add(V3(0.5, 0.07, 0.85)), Bc.clone().add(V3(0.3, 0.04, 0.52)), eio(lt / d))); cam.lookAt(Bc.x, Bc.y - 0.02, Bc.z); scanRender(Bc, { aperture: 0.004, bloom: 0.4, bloomThreshold: 0.6 }); blit();
      brackets(1, PAL.amber);
    } });
    add({ id: 'S10b', at: cutB, note: 'her head pounds (hands on temples), sis points at her, HEADACHE', draw(lt, d, t, blit) {
      show(t); props(t); A.glass.setLevel(0);
      const h = ST.head('hero', -0.05); cam.position.copy(lerpV(V3(h.x + 0.75, h.y + 0.08, h.z + 1.65), V3(h.x + 0.6, h.y + 0.05, h.z + 1.3), eio(lt / d))); cam.lookAt(h.x - 0.12, h.y - 0.1, h.z);
      E.render(A.scene, cam, { ...ALOOK, focus: cam.position.distanceTo(h) }); blit();
      const pu = pound(t); pulseEdge(pu * 0.8); alert('HEADACHE', 540, 1180, eob(seg(t, pdT, pdT + 0.3)), t);
    } });
    cue(st, 'whoosh'); cue(st + 0.1, 'zip', { gain: 0.6 }); cue(cutB, 'whoosh', { gain: 0.5 });
    for (let k = 0; pdT + (k + 0.17) * (Math.PI / 9) * 2 < cut(9); k++) cue(pdT + (0.17 + k) * (2 * Math.PI / 9), 'thud', { gain: 0.55 }); }

  // 11 · day three: the kidneys can start shutting down (back view, kidneys flash coral)
  { const st = cut(9), sd = Wd('shutting', 9) - st;
    add({ id: 'S11', at: st, note: 'back view: kidneys flash coral, KIDNEYS AT RISK', draw(lt, d, t, blit) {
      scanReset(t); const fl = lt > sd ? 0.6 + 0.4 * Math.sin(lt * 10) : 0.4; P.O.kidneys.forEach((k) => P.glow(k, PAL.coral, fl));
      const K = KID(); cam.position.copy(lerpV(V3(0.5, 1.35, -1.6), V3(0.22, 1.24, -0.9), eio(lt / d))); cam.lookAt(K); scanRender(K, { bloom: 0.75 }); blit();
      brackets(1, PAL.coral); alert('KIDNEYS AT RISK', 540, 1180, eob(seg(lt, sd, sd + 0.3)), t);
    } });
    cue(st, 'whoosh'); cue(st + sd, 'alarm', { dur: cut(10) - st - sd, gain: 0.7 }); }

  // 12 · most people can only survive … (the room, wide: she sways and collapses, he runs to her, sis jumps back)
  const about = Wd('three', 10) - 0.08;   // the wide holds through the fall
  { const st = cut(10);
    add({ id: 'S12', at: st, note: 'wide room: dizzy → faints on "survive", friend runs over, sis shocked', draw(lt, d, t, blit) {
      show(t); props(t); A.glass.setLevel(0);
      cam.position.copy(lerpV(V3(0.55, 1.8, 8.2), V3(0.6, 1.55, 7.0), eio(lt / d))); cam.lookAt(0.55, 0.8, 0.3);
      E.render(A.scene, cam, { ...ALOOK, aperture: 0.0015, focus: cam.position.distanceTo(V3(0.6, 1, 0.8)) }); blit();
    } });
    cue(st, 'whoosh'); cue(Wd('survive', 10) + 0.35, 'thud', { gain: 0.7 }); }
  // 13 · … about three days (low push-in on her on the floor, him kneeling by her, the big number)
  { const st = about, th = Wd('three', 10) - st;
    add({ id: 'S13', at: st, note: 'low push-in: she lies on the floor, he crouches by her, ~3 DAYS', draw(lt, d, t, blit) {
      show(t); props(t); A.glass.setLevel(0);
      const h = cast.hero.at(cast.hero.hips).lerp(ST.head('hero', 0), 0.5); cam.position.copy(lerpV(V3(h.x + 0.2, 1.15, h.z + 3.6), V3(h.x + 0.15, 0.95, h.z + 3.0), eio(lt / d))); cam.lookAt(h.x + 0.15, 0.45, h.z - 0.2);
      E.render(A.scene, cam, { ...ALOOK, focus: cam.position.distanceTo(h), aperture: 0.004 }); blit();
      bigStat('~3 DAYS', 'WITHOUT WATER', 540, 470, seg(lt, th, th + 0.35));
    } });
    cue(st, 'whoosh'); cue(Wd('three', 10), 'slam', { gain: 0.6 }); }

  // 14 · go grab a glass (the glass fills up again, ribbon resets) … then all three: she drinks, he points at us, sis cheers
  { const st = cut(11), g0 = Wd('grab', 11), g1 = Wd('glass', 11) + 0.6, bf = Wd('before', 11) - 0.08;
    add({ id: 'S14', at: st, note: 'close on the glass: it fills up again', draw(lt, d, t, blit) {
      show(t); props(t); A.glass.setLevel(eio(seg(t, g0, g1)));
      glassCam(d - lt, d); E.render(A.scene, cam, { ...ALOOK, focus: cam.position.distanceTo(GLASS), aperture: 0.006 }); blit();
    } });
    add({ id: 'S14b', at: bf, note: 'three-shot: she drinks, friend points at camera, sis cheers', draw(lt, d, t, blit) {
      show(t); props(t); gH.setLevel(1 - 0.5 * seg(lt, 0.6, 1.5));
      cam.position.copy(lerpV(V3(0.2, 1.5, 4.9), V3(0.2, 1.42, 4.2), eio(lt / d))); cam.lookAt(0.15, 1.15, -0.45);
      E.render(A.scene, cam, { ...ALOOK, focus: cam.position.distanceTo(FACE()) }); blit();
    } });
    cue(st, 'whoosh'); cue(g0, 'bubbles', { dur: g1 - g0, gain: 0.6 }); cue(g1, 'pop', { gain: 0.5 }); cue(bf, 'whoosh', { gain: 0.6 }); }

  // warm-up: draw every shot once at boot so each set's shaders are compiled before capture (else the first frame of a set can be black)
  S.slice().sort((a, b) => a.at - b.at).forEach((sh, i, all) => { const end = i < all.length - 1 ? all[i + 1].at : T.dur, d = end - sh.at; try { sh.draw(d / 2, d, sh.at + d / 2, () => {}); } catch (e) { console.warn('warm-up', sh.id, e); } });
  E.renderer.getContext().finish();
  return { shots: S, cues: CUES };
}
