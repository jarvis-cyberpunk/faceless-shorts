// FROM A LOG TO AN ELECTRIC BIKE: the shot list (Upgrade Ladder 3D example).
// One object upgrades on screen: each "But…" shows the failure, each "So, you…" adds ONE part (it drops into place),
// each "This is…" gets a stage card. The camera moves in every shot. Times come from the voice:
// cut(i) = just before line i, Wd('word', i) = when that word is said.
import * as THREE from 'three';
import { W as SW, H as SH, clamp, lerp, seg, eo, eio, eob } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import { camera } from './core/engine.js';
import { studio, log, plank, cobbles, cobbleBump, stone, hedge, ramp, PAL, mat } from './core/studio.js';
import { makeBike, wheel, assemble, STAGES } from './core/bike.js';
import { Mannequin } from './core/mannequin.js';
import { ratchetHub } from './core/parts.js';
import { stageCard, callout, tag, alert, meter, readout, stat, arrow, ring, dash, graph, HUDC } from './core/hud.js';
import { CAP } from './core/captions.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const D2R = THREE.MathUtils.degToRad;
export const setCaptionY = () => CAP.y;

export function buildShots(E) {
  let BLIT = () => {};
  const S = [], CUES = [], add = (o) => { const f = o.draw; o.draw = (lt, d, t, blit) => { BLIT = blit; f(lt, d, t); }; S.push(o); return o; }, cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const cam = camera(32);
  const LK = { aperture: 0, bloom: 0.22, bloomThreshold: 0.88, vignette: 0.22, grain: 0.012, warm: 0.0 };

  // ── the world ──────────────────────────────────────────────────────────
  const Wd0 = studio(E), scene = Wd0.scene, ALL = [];
  const reg = (o) => (scene.add(o), ALL.push(o), (o.visible = false), o);
  const B = {}; for (const n of Object.keys(STAGES)) B[n] = makeBike(n), reg(B[n].group);
  const M = new Mannequin(), M2 = new Mannequin(); reg(M.group); reg(M2.group);
  const logA = reg(log(0.16, 1.1)), logB = reg(log(0.16, 1.1)), board = reg(plank(1.5, 0.42, 0.05)), bigLog = reg(log(0.3, 1.4));
  const sl1 = reg(wheel('disc', 0.3)), sl2 = reg(wheel('disc', 0.3));
  const hedgeG = reg(hedge(2.6)), stoneG = reg(stone(0.09)), cob = reg(cobbles(2, 16)), hill = ramp(0, 8, 40), hillG = reg(hill.group);
  const R = ratchetHub(); reg(R.group);
  const tmsDiscs = [0, 1].map(() => { const d = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.03, 40), mat('#3A3F46', { roughness: 0.35, metalness: 0.6 })); d.rotation.x = Math.PI / 2; d.castShadow = true; return d; });
  const axleOf = (w) => w.userData.spin.children[1];

  function reset() {
    for (const o of ALL) o.visible = false;
    for (const m of [M, M2]) { scene.add(m.group); m.group.position.set(0, 0, 0); m.group.rotation.set(0, 0, 0); m.fk({}); }
    for (const b of Object.values(B)) { b.group.position.set(0, 0, 0); b.group.rotation.set(0, 0, 0); assemble(b, 1); b.update({}); if (b.crank) b.crank.scale.setScalar(1); b.setPower(0); b.setSensor(0); if (b.cells) b.setCharge(1, 0); if (b.cogs) { b.cogs.forEach((c) => c.mesh.scale.setScalar(1)); b.setGear(0); } if (b.motor) b.motor.scale.setScalar(1); if (b.battery) b.battery.visible = true; if (b.spec.tyre === 'air') b.setInflate(1); }
    tmsDiscs.forEach((d) => d.parent && d.parent.remove(d));
    for (const w of [sl1, sl2]) { axleOf(w).position.z = 0; axleOf(w).visible = true; w.rotation.set(0, 0, 0); w.userData.spin.rotation.z = 0; }
  }
  const show = (...o) => o.forEach((x) => (x.visible = true));
  const mount = (b) => { show(b.group, M.group); b.group.add(M.group); };
  /** place bike b at x (rolling, wheels follow), rider on it. o = { lean, head, feet, hands, steer, crank } */
  function ride(b, x, o = {}) { mount(b); b.group.position.x = x; b.update({ dist: x, crank: o.crank ?? null, steer: o.steer || 0 }); b.ride(M, o); }
  /** feet pushing the ground in turn (running machine), phase in cycles; returns bike-space foot targets */
  const kick = (b, ph, amp = 0.3) => [0, 0.5].map((o) => { const u = (((ph + o) % 1) + 1) % 1, x0 = b.hip.x + 0.22; if (u < 0.55) return [x0 - (u / 0.55) * amp * 2, 0]; const k = (u - 0.55) / 0.45; return [x0 - amp * 2 + k * amp * 2, 0.12 * Math.sin(Math.PI * k)]; });
  const ORB = (t, r, az, el) => V3(t.x + r * Math.cos(D2R(el)) * Math.sin(D2R(az)), t.y + r * Math.sin(D2R(el)), t.z + r * Math.cos(D2R(el)) * Math.cos(D2R(az)));
  /** camera at orbit (r, az from +z toward +x, el) around target; renders */
  const FRAME = 1.45;   // portrait framing: every orbit distance is scaled by this
  function shoot(t, r, az, el, look = {}) { r *= FRAME; cam.position.copy(ORB(t, r, az, el)); cam.lookAt(t); Wd0.follow(t.x, t.z); E.render(scene, cam, { ...LK, focus: r, ...look }); BLIT(); }
  function shootAt(pos, t, look = {}) { cam.position.copy(pos); cam.lookAt(t); Wd0.follow(t.x, t.z); E.render(scene, cam, { ...LK, focus: pos.distanceTo(t), ...look }); BLIT(); }
  const scr = (v) => { const p = v.clone().project(cam); return [(p.x + 1) / 2 * SW, (1 - p.y) / 2 * SH]; };
  const wp = (o, x = 0, y = 0, z = 0) => o.localToWorld(V3(x, y, z));
  const K = (lt, a, b) => eob(seg(lt, a, b));       // pop-in with overshoot
  const k0 = (t) => Math.max(0, t);
  const card = (lt, title, sub, year, at = 0.15) => stageCard(title, sub, eo(seg(lt, at, at + 0.4)), year);
  const pushCue = (st, type = 'whoosh', g = 0.55) => cue(st, type, { gain: g });

  // ═════════ 0 · a plank on two logs ═════════
  // plank x = p, logs roll under it at half speed (rolling contact)
  const logRide = (p, tilt = 0, logBack = 0) => {
    show(logA, logB, board, M.group);
    const r = 0.16, la = -0.45 + p / 2, lb = 0.45 + p / 2;
    logA.position.set(la - logBack, r, 0); logA.children[0].rotation.y = -(p / 2 + logBack) / r; logB.position.set(lb, r, 0); logB.children[0].rotation.y = -(p / 2) / r;
    const pivot = V3(lb, 2 * r, 0); board.position.set(p, 2 * r + 0.025, 0); board.rotation.set(0, 0, 0);
    if (tilt) { const a = D2R(tilt), off = board.position.clone().sub(pivot); off.applyAxisAngle(V3(0, 0, 1), a); board.position.copy(pivot).add(off); board.rotation.z = a; }
    M.group.position.copy(board.localToWorld(V3(-0.1, 0.13, 0))); M.group.rotation.z = board.rotation.z;
    return board;
  };
  { const st = cut(0), push = Wd('push', 0);
    add({ id: 'S00', at: st, note: 'hook: plank on two logs, you sit, push off; hero 3/4 push-in', draw(lt, d, t) {
      reset(); const tp = k0(t - push), p = tp * tp * 0.25;
      logRide(p); const ph = tp * 1.4;
      M.ik({ lean: 6 + 10 * clamp(tp), head: -6, footL: tp > 0 ? [0.35 - (ph % 1) * 0.5, -0.47] : [0.42, -0.47], footR: tp > 0 ? [0.35 - ((ph + 0.5) % 1) * 0.5, -0.47 + 0.06 * Math.max(0, Math.sin(ph * 6.28))] : [0.3, -0.47], handL: [0.1, -0.12], handR: [0.1, -0.12], armOut: 30 });
      shoot(V3(p * 0.7 + 0.1, 0.55, 0), lerp(3.7, 3.1, eio(lt / d)), lerp(38, 24, eio(lt / d)), lerp(14, 9, eio(lt / d)));
      callout('log', 300, 1240, ...scr(V3(-0.45 + p / 2, 0.16, 0.55)), K(lt, 0.7, 1.0), 'name');
      callout('log', 800, 1270, ...scr(V3(0.45 + p / 2, 0.16, 0.55)), K(lt, 0.8, 1.1), 'name');
      callout('plank', 820, 980, ...scr(V3(p + 0.55, 0.37, 0.15)), K(lt, 1.0, 1.3), 'name');
    } });
    cue(st + 0.6, 'clack'); cue(push, 'roll', { dur: L(1) - push + 2.2 }); }

  // ═════════ 1 · the back log shoots out ═════════
  { const st = cut(1), shoots = Wd('shoots', 1);
    add({ id: 'S01', at: st, note: 'side view: 1 m of travel, back log shoots out, plank tips, you fall back', draw(lt, d, t) {
      reset(); const t0 = t - Wd('push', 0), p = Math.min(t0 * t0 * 0.25, 0.25 + (t0 - 1) * 0.5), ts = k0(t - shoots);
      const back = ts * ts * 3 + ts * 1.5, tilt = 13 * eo(clamp(ts / 0.35));
      logRide(Math.min(p, 1.05 + ts * 0.2), tilt, back);
      M.ik({ lean: 14 - 45 * eo(clamp(ts / 0.5)), head: 10 * clamp(ts * 2), footL: [0.25 + 0.35 * clamp(ts * 2), -0.4 + 0.25 * clamp(ts * 2)], footR: [0.32 + 0.35 * clamp(ts * 2), -0.38 + 0.3 * clamp(ts * 2)], handL: [-0.25, -0.05 - 0.1 * clamp(ts * 2)], handR: [-0.25, 0.1 * clamp(ts * 2)], armOut: 30 });
      shoot(V3(0.6, 0.55, 0), 4.4, 0 + 8 * eio(lt / d), 6);
      const dist = Math.min(1.0, Math.max(0, p)); readout('DISTANCE', `${dist.toFixed(1)} m`, K(lt, 0.1, 0.4));
      const [lx, ly] = scr(logA.position.clone().add(V3(0, 0.2, 0)));
      if (ts > 0) { alert(lx, ly - 90, K(ts, 0.05, 0.3)); tag('LOG ESCAPES', 540, 1250, K(ts, 0.15, 0.45), 'bad'); }
    } });
    cue(shoots, 'thud'); cue(shoots + 0.1, 'clack', { gain: 0.7 }); cue(shoots + 0.05, 'alarm', { dur: 0.6, gain: 0.5 }); }

  // ═════════ 2 · slice the log ═════════
  { const st = cut(2), cutW = Wd('cut', 2), sl = Wd('slices', 2);
    add({ id: 'S02', at: st, note: 'macro: two slices slide off the end of a big log', draw(lt, d, t) {
      reset(); show(bigLog, sl1, sl2); bigLog.position.set(0, 0.3, -0.25);
      const a = eo(clamp((t - cutW) / 0.6)), b = eo(clamp((t - cutW - 0.7) / 0.6));
      sl1.position.set(0, 0.3, 0.45 + 0.04 + 0.55 * a); sl2.position.set(0, 0.3, 0.45 + 0.04 + 0.12 * a + 0.55 * b);
      sl1.rotation.set(0, 0, 0); sl2.rotation.set(0, 0, 0); sl1.userData.spin.rotation.z = 0.3; axleOf(sl1).visible = false; axleOf(sl2).visible = false;
      bigLog.children[0].scale.y = 1 - 0.09 * a - 0.09 * b; bigLog.position.z = -0.25 - 0.06 * (a + b);
      shoot(V3(0, 0.35, 0.55), lerp(2.4, 1.9, eio(lt / d)), lerp(52, 38, eio(lt / d)), 18, { aperture: 0.0012, maxblur: 0.006 });
      callout('slice', 820, 1180, ...scr(V3(0.2, 0.45, sl1.position.z)), K(lt, 0.9, 1.2), 'name');
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(cutW, 'zip'); cue(cutW + 0.7, 'zip'); cue(cutW + 0.65, 'clack', { gain: 0.6 }); }

  // ═════════ 3 · a stick through each ═════════
  { const st = cut(3), stick = Wd('stick', 3);
    add({ id: 'S03', at: st, note: 'macro: a stick axle slides through each slice', draw(lt, d, t) {
      reset(); show(sl1, sl2); sl1.position.set(-0.4, 0.3, 0); sl2.position.set(0.4, 0.3, 0);
      const a = eo(clamp((t - stick) / 0.5)), b = eo(clamp((t - stick - 0.35) / 0.5));
      axleOf(sl1).position.z = 0.9 * (1 - a); axleOf(sl2).position.z = 0.9 * (1 - b);
      shoot(V3(0, 0.32, 0), lerp(2.6, 2.3, eio(lt / d)), lerp(-30, -12, eio(lt / d)), 16, { aperture: 0.001, maxblur: 0.005 });
      callout('axle', 300, 1250, ...scr(V3(-0.4, 0.3, 0.16)), K(t - stick, 0.4, 0.7), 'name');
    } });
    cue(stick, 'slide', { dur: 0.4, gain: 0.6 }); cue(stick + 0.45, 'clack', { gain: 0.5 }); cue(stick + 0.8, 'clack', { gain: 0.5 }); }

  // ═════════ 4 · the wheels come with you ═════════
  { const st = cut(4);
    add({ id: 'S04', at: st, note: 'two log-slice wheels roll away together, camera tracks', draw(lt, d, t) {
      reset(); show(sl1, sl2); const x = lt * 1.1;
      for (const [w, z] of [[sl1, 0.35], [sl2, -0.35]]) { w.position.set(x, 0.3, z); w.userData.spin.rotation.z = -x / 0.3; }
      shoot(V3(x + 0.2, 0.35, 0), 3.0, lerp(40, 60, lt / d), 12);
      tag('✓ WHEELS STAY UNDER YOU', 540, 1230, K(lt, 0.35, 0.7), 'good');
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(st + 0.1, 'roll', { dur: 1.6, gain: 0.7 }); cue(st + 0.4, 'chime', { gain: 0.5 }); }

  // ═════════ 5 · one behind the other, under a beam ═════════
  { const st = cut(5), beamW = Wd('beam', 5);
    add({ id: 'S05', at: st, note: 'assembly: wheels line up, the beam + forks drop on', draw(lt, d, t) {
      reset(); const b = B.beam; show(b.group); assemble(b, clamp((t - beamW + 0.5) / 0.9));
      shoot(V3(0.52, 0.45, 0), lerp(3.4, 2.9, eio(lt / d)), lerp(35, 55, eio(lt / d)), lerp(26, 18, eio(lt / d)));
      callout('wooden beam', 780, 960, ...scr(V3(0.75, 0.6, 0.05)), K(t - beamW, 0.5, 0.8), 'name');
    } });
    cue(beamW - 0.3, 'whoosh', { gain: 0.6 }); cue(beamW + 0.25, 'clack'); cue(beamW + 0.45, 'clack', { gain: 0.6 }); }

  // ═════════ 6 · sit on it like a horse, push, glide ═════════
  { const st = cut(6), pushW = Wd('push', 6), glide = Wd('glide', 6);
    add({ id: 'S06', at: st, note: 'side tracking: you kick the ground, then glide (feet up)', draw(lt, d, t) {
      reset(); const b = B.beam, tp = k0(t - pushW), tg = k0(t - glide);
      const x = tp * tp * 0.4 + (tp > 2 ? 0 : 0) + tg * 1.4; const ph = tp * 1.6;
      ride(b, x, { lean: 10, feet: tg > 0 ? [[b.hip.x + 0.42, 0.18 + 0.05 * clamp(tg * 3)], [b.hip.x + 0.36, 0.16 + 0.05 * clamp(tg * 3)]] : tp > 0 ? kick(b, ph) : [[b.hip.x + 0.1, 0], [b.hip.x + 0.05, 0]], hands: [0.42, 0.02] });
      shoot(V3(x + 0.6, 0.62, 0), 4.2, lerp(10, -6, lt / d), 5);
      if (tg > 0) { const pts = []; for (let i = 0; i < 20; i++) pts.push(scr(V3(x - 0.3 - i * 0.15, 0.02, 0.3))); dash(pts, clamp(tg * 2), '#FFFFFF'); }
      meter('SPEED', clamp(0.15 + tp * 0.18 + tg * 0.1), 60, 560, K(lt, 0.2, 0.5), HUDC.blue);
    } });
    cue(pushW, 'thud', { gain: 0.4 }); cue(pushW + 0.6, 'thud', { gain: 0.4 }); cue(glide, 'roll', { dur: 2.0, gain: 0.8 }); }

  // ═════════ 7 · the front wheel is stuck straight (top-down) ═════════
  { const st = cut(7);
    add({ id: 'S07', at: st, note: 'top-down: the beam bike heads for a corner, front wheel fixed', draw(lt, d, t) {
      reset(); const b = B.beam, x = 2 + lt * 1.3; ride(b, x, { lean: 10, feet: [[b.hip.x + 0.42, 0.2], [b.hip.x + 0.36, 0.18]], hands: [0.42, 0.02] });
      show(hedgeG); hedgeG.position.set(6.2, 0, -0.2); hedgeG.rotation.y = D2R(80);
      shootAt(V3(x + 1.6 + lt * 0.2, 9.5, 0.8), V3(x + 1.6, 0, 0));
      const [fx, fy] = scr(wp(b.front, 0, 0, 0));
      callout('FIXED STRAIGHT', 540, 1250, fx, fy, K(lt, 0.35, 0.7), 'bad');
      const [hx, hy] = scr(V3(6.2, 0.4, -0.2)); dash([scr(V3(x + 1.1, 0.02, 0)), scr(V3(6.0, 0.02, 0))], clamp(lt / 0.8), HUDC.bad);
      arrow(hx - 60, hy + 160, hx - 220, hy + 160, K(lt, 0.6, 1.0), HUDC.amber, 12);
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(st + 0.5, 'pop'); }

  // ═════════ 8 · into the hedge ═════════
  { const st = cut(8), hedgeW = Wd('hedge', 8);
    add({ id: 'S08', at: st, note: '3/4: straight into the hedge, bike tips, you pitch in', draw(lt, d, t) {
      reset(); const b = B.beam; show(hedgeG); hedgeG.position.set(5.55, 0, 0); hedgeG.rotation.y = D2R(90);
      const th = k0(t - hedgeW + 0.25), x = Math.min(3.8 + lt * 1.4, 4.4 + th * 0.2);
      ride(b, x, { lean: 10 + 50 * eo(clamp(th / 0.4)), head: 20 * clamp(th * 3), feet: [[b.hip.x + 0.42, 0.2], [b.hip.x + 0.36, 0.18]], hands: [0.42, 0.02 + 0.3 * clamp(th * 3)] });
      b.group.rotation.x = D2R(-22 * eo(clamp(th / 0.5))); b.group.rotation.z = D2R(-8 * eo(clamp(th / 0.4)));
      const sh = th > 0 && th < 0.4 ? Math.sin(th * 80) * 0.02 * (1 - th / 0.4) : 0;
      shoot(V3(4.9, 0.7 + sh, 0), 3.4, -35, 16);
      if (th > 0) { alert(...scr(V3(5.2, 1.3, 0)), K(th, 0.05, 0.3)); tag('NO STEERING', 540, 1260, K(th, 0.2, 0.5), 'bad'); }
    } });
    cue(hedgeW - 0.2, 'crash'); cue(hedgeW - 0.1, 'rattle', { dur: 0.6, gain: 0.6 }); }

  // ═════════ 9 · hinge the front wheel, give it a handle ═════════
  { const st = cut(9), hinge = Wd('hinge', 9), handle = Wd('handle', 9);
    add({ id: 'S09', at: st, note: 'macro at the head: hinge + handle drop on, the wheel turns left/right', draw(lt, d, t) {
      reset(); const b = B.drais; show(b.group);
      assemble(b, clamp((t - handle + 0.2) / 0.5), { only: b.handleParts, h: 0.5 });
      const tq = k0(t - hinge); b.update({ steer: 28 * Math.sin(tq * 3.2) * clamp(tq * 2) });
      shoot(V3(0.95, 0.62, 0), lerp(1.9, 1.6, eio(lt / d)), lerp(58, 72, eio(lt / d)), lerp(30, 22, eio(lt / d)), { aperture: 0.0012, maxblur: 0.005 });
      callout('hinge', 280, 1130, ...scr(V3(1.03, 0.62, 0)), K(t - hinge, 0.1, 0.4), 'good');
      callout('handle', 760, 900, ...scr(V3(0.97, 0.9, 0.22)), K(t - handle, 0.2, 0.5), 'good');
    } });
    cue(hinge, 'click'); cue(hinge + 0.2, 'pop', { gain: 0.6 }); cue(handle, 'clack'); cue(handle + 0.2, 'pop', { gain: 0.6 }); }

  // ═════════ 10 · THE RUNNING MACHINE, 1817 ═════════
  { const st = cut(10);
    add({ id: 'S10', at: st, note: 'hero orbit: running machine glides and steers round a curve; stage card 1817', draw(lt, d, t) {
      reset(); const b = B.drais, x = lt * 1.5; ride(b, x, { lean: 10, steer: 10 * Math.sin(lt * 1.5), feet: kick(b, lt * 1.3) });
      b.group.rotation.y = D2R(8 * Math.sin(lt * 1.2));
      shoot(V3(x + 0.5, 0.62, 0), lerp(3.5, 3.0, eio(lt / d)), lerp(30, 70, eio(lt / d)), 10);
      card(lt, 'Running machine', 'Steer the front wheel', '1817');
    } });
    cue(st, 'whoosh'); cue(st + 0.2, 'chime'); cue(st + 0.2, 'roll', { dur: 2.2, gain: 0.6 }); }

  // ═════════ 11 · legs still do all the work ═════════
  { const st = cut(11);
    add({ id: 'S11', at: st, note: 'low close on the legs kicking; effort meter full', draw(lt, d, t) {
      reset(); const b = B.drais, x = lt * 1.4; ride(b, x, { lean: 14, feet: kick(b, lt * 1.8) });
      shoot(V3(x + 0.3, 0.35, 0), 2.1, lerp(-20, -35, lt / d), 4, { aperture: 0.0015, maxblur: 0.006 });
      meter('EFFORT', lerp(0.6, 1, eo(clamp(lt / 1))), 60, 560, K(lt, 0.1, 0.4), HUDC.bad);
      tag('ALL LEGS', 540, 1260, K(lt, 0.5, 0.8), 'bad');
    } });
    cue(st, 'whoosh', { gain: 0.5 }); for (let k = 0; k < 4; k++) cue(st + 0.2 + k * 0.28, 'thud', { gain: 0.35 }); }

  // ═════════ 12 · you're just walking faster ═════════
  { const st = cut(12);
    add({ id: 'S12', at: st, note: 'side: a walker keeps almost the same pace', draw(lt, d, t) {
      reset(); const b = B.drais, x = lt * 1.6; ride(b, x, { lean: 10, feet: kick(b, lt * 1.3) });
      show(M2.group); M2.group.position.set(x + 0.15 - 0.25 * lt / d, 0.95, -1.5); M2.walk(lt * 7.5, 1, 5);
      shoot(V3(x + 0.3, 0.75, -0.6), 4.0, 14, 14);
      readout('SPEED', `${Math.round(lerp(9, 12, clamp(lt)))} km/h`, K(lt, 0.1, 0.4));
      callout('walking', 760, 1180, ...scr(V3(M2.group.position.x, 1.5, -1.5)), K(lt, 0.3, 0.6), 'dark');
    } });
    cue(st, 'whoosh', { gain: 0.5 }); }

  // ═════════ 13 · cranks on the front wheel ═════════
  { const st = cut(13), bolt = Wd('bolt', 13), ped = Wd('pedal', 13);
    add({ id: 'S13', at: st, note: 'macro on the front hub: cranks snap on, then you pedal; velocipede card', draw(lt, d, t) {
      reset(); const b = B.velo, tb = k0(t - bolt), tp = k0(t - ped);
      const x = tp * tp * 0.35; ride(b, x, { lean: 8 });
      b.crank.scale.setScalar(eob(clamp(tb / 0.4)) || 0.0001);
      if (tb <= 0) b.ride(M, { lean: 8, feet: [[b.hip.x + 0.2, 0], [b.hip.x + 0.1, 0]] });
      const f = wp(b.front, 0, 0, 0);
      shoot(V3(f.x - 0.1, 0.55, 0), lerp(2.0, 2.8, eio(lt / d)), lerp(40, 22, eio(lt / d)), lerp(18, 10, lt / d), { aperture: 0.0012, maxblur: 0.005 });
      callout('cranks', 820, 1250, ...scr(wp(b.front, 0, -0.1, 0.12)), K(tb, 0.3, 0.6), 'good');
      card(t - ped, 'Velocipede', 'Pedals on the front wheel', '1860s', 0.1);
    } });
    cue(bolt + 0.05, 'clack'); cue(bolt + 0.25, 'clack'); cue(ped, 'roll', { dur: 1.6, gain: 0.6 }); cue(ped, 'chime', { gain: 0.6 }); }

  // ═════════ 14 · one pedal turn = one wheel turn ═════════
  { const st = cut(14), one = Wd('one', 14);
    add({ id: 'S14', at: st, note: 'side: marks on crank + rim turn together; 1 : 1 counters, 2.8 m per turn', draw(lt, d, t) {
      reset(); const b = B.velo, turns = clamp((t - one) / (d - 0.4)), x = turns * 2 * Math.PI * 0.45;
      ride(b, x, { lean: 8 });
      shoot(V3(x + 0.6, 0.6, 0), 4.6, 0, 4);
      const c = wp(b.front, 0, 0, 0), a = b.crankAngle;
      const rim = scr(V3(c.x - Math.sin(a) * 0.45, c.y - Math.cos(a) * 0.45, 0.05)), ped = scr(V3(c.x - Math.sin(a) * 0.13, c.y - Math.cos(a) * 0.13, 0.15));
      ring(...rim, 30, (lt * 2) % 1, HUDC.amber); ring(...ped, 30, (lt * 2) % 1, HUDC.amber);
      const pts = []; for (let i = 0; i <= 30; i++) pts.push(scr(V3(1.12 + i / 30 * x, 0.01, 0.35))); dash(pts, 1, HUDC.amber);
      readout('PEDAL : WHEEL', `${turns.toFixed(1)} : ${turns.toFixed(1)}`, K(lt, 0.1, 0.4));
      stat('2.8 m', 'per pedal turn', 540, 700, K(t - Le(14), -0.5, -0.2));
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(one, 'tock'); cue(Le(14) - 0.5, 'pop'); }

  // ═════════ 15 · you barely beat a jogger ═════════
  { const st = cut(15), jog = Wd('jogger', 15);
    add({ id: 'S15', at: st, note: 'side: legs spinning flat out, a jogger keeps up', draw(lt, d, t) {
      reset(); const b = B.velo, x = lt * 3.2; ride(b, x, { lean: 14, head: -12 });
      show(M2.group); M2.group.position.set(x + 0.1, 0.95, -1.5); M2.walk(lt * 11, 1.25, 10);
      shoot(V3(x + 0.4, 0.75, -0.6), 4.2, -10, 14);
      readout('SPEED', '13 km/h', K(lt, 0.1, 0.4));
      callout('jogger', 760, 1150, ...scr(V3(x + 0.1, 1.55, -1.5)), K(t - jog, 0, 0.3), 'dark');
      tag('TOO SLOW', 540, 1290, K(t - jog, 0.2, 0.5), 'bad');
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(st + 0.1, 'roll', { dur: d0(15), gain: 0.6 }); cue(jog + 0.2, 'pop'); }
  function d0(i) { return Math.max(0.5, (i + 1 < T.lines.length ? L(i + 1) : T.dur) - L(i)); }

  // ═════════ 16 · make the front wheel huge ═════════
  { const st = cut(16), huge = Wd('huge', 16);
    add({ id: 'S16', at: st, note: 'crane up a low angle: the giant front wheel reveals', draw(lt, d, t) {
      reset(); const b = B.penny; ride(b, 0, { lean: 6, crank: 0.4 });
      shoot(V3(0.75, lerp(0.5, 1.0, eio(lt / d)), 0), lerp(3.2, 4.4, eio(lt / d)), 38, lerp(-4, 10, eio(lt / d)));
    } });
    cue(huge - 0.3, 'zip'); cue(huge + 0.2, 'slam'); }

  // ═════════ 17 · almost five metres per turn ═════════
  { const st = cut(17), five = Wd('five', 17);
    add({ id: 'S17', at: st, note: 'side tracking: one slow turn of the big wheel unrolls 4.7 m on the ground', draw(lt, d, t) {
      reset(); const b = B.penny, turns = clamp((t - st - 0.3) / (d - 0.8)), x = turns * 2 * Math.PI * 0.75;
      ride(b, x, { lean: 6 });
      shoot(V3(x + 0.4, 0.95, 0), 6.6, 0, 6);
      const pts = []; for (let i = 0; i <= 40; i++) pts.push(scr(V3(1.0 + i / 40 * x, 0.01, 0.4))); dash(pts, 1, HUDC.amber);
      stat('4.7 m', 'per turn of your feet', 540, 700, K(t - five, 0, 0.35));
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(five, 'pop'); }

  // ═════════ 18 · THE PENNY-FARTHING ═════════
  { const st = cut(18);
    add({ id: 'S18', at: st, note: 'hero low orbit, rider pedalling; stage card 1870s', draw(lt, d, t) {
      reset(); const b = B.penny, x = lt * 2.2; ride(b, x, { lean: 6 });
      shoot(V3(x + 0.6, 1.1, 0), lerp(4.6, 4.0, eio(lt / d)), lerp(20, 60, eio(lt / d)), lerp(-2, 6, lt / d));
      card(lt, 'Penny-farthing', 'Giant front wheel', '1870s');
    } });
    cue(st, 'whoosh'); cue(st + 0.2, 'chime'); }

  // ═════════ 19 · a metre and a half up ═════════
  { const st = cut(19), up = Wd('metre', 19);
    add({ id: 'S19', at: st, note: 'side: a height dimension line from the road to the seat', draw(lt, d, t) {
      reset(); const b = B.penny, x = lt * 1.6; ride(b, x, { lean: 6 });
      shoot(V3(x + 0.6, 1.05, 0), lerp(5.2, 4.8, lt / d), -10, 4);
      const g = scr(V3(x + b.hip.x - 0.35, 0, 0.3)), s = scr(V3(x + b.hip.x - 0.35, b.hip.y - 0.1, 0.3)), k = eo(clamp((t - up) / 0.5));
      if (k > 0) { arrow(g[0], g[1], g[0], lerp(g[1], s[1], k), 1, HUDC.bad, 10); tag('1.5 m', g[0] - 120, (g[1] + s[1]) / 2, K(t - up, 0.3, 0.6), 'bad'); }
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(up, 'zip'); }

  // ═════════ 20 · a stone throws you over the bars ═════════
  { const st = cut(20), stoneW = Wd('stone', 20), over = Wd('over', 20);
    add({ id: 'S20', at: st, note: 'side slow-mo: wheel hits a stone, bike pitches, you fly over head first', draw(lt, d, t) {
      reset(); const b = B.penny; show(stoneG); const hitX = 2.3; stoneG.position.set(hitX + 1.0 + 0.75 * 0.4, 0.05, 0);
      const ti = k0(t - over + 0.15), x = Math.min(lt * 1.8, hitX + ti * 0.1);
      ride(b, x, { lean: 6 + 20 * clamp(ti * 2), head: -20 * clamp(ti * 2) });
      // pitch the bike forward about the front contact
      const pitch = 38 * eo(clamp(ti / 0.6)), fc = V3(x + 1.0, 0, 0);
      b.group.position.set(fc.x - Math.cos(D2R(pitch)) * 1.0, Math.sin(D2R(pitch)) * 1.0, 0); b.group.rotation.z = -D2R(pitch);
      if (ti > 0.2) { const u = ti - 0.2; scene.add(M.group); M.group.position.set(x + 1.2 + u * 1.6, 1.55 + u * 1.2 - u * u * 3.2, 0); M.group.rotation.z = -D2R(90 * clamp(u * 1.6)); M.fk({ lean: 20, shL: 150, shR: 140, elL: 10, elR: 10, thL: 30, thR: -10, knL: -30, knR: -40 }); }
      shoot(V3(Math.min(x, hitX) + 1.2, 1.0, 0), 5.6, 0, 5);
      const [sx, sy] = scr(stoneG.position);
      callout('stone', sx - 160, sy + 160, sx, sy, K(t - stoneW, 0, 0.3), 'bad');
      if (ti > 0.2) { const pts = []; for (let i = 0; i <= 20; i++) { const u = i / 20 * 0.8; pts.push(scr(V3(x + 1.2 + u * 1.6, 1.55 + u * 1.2 - u * u * 3.2, 0))); } dash(pts, clamp((ti - 0.2) * 2), HUDC.bad); alert(...scr(V3(x + 1.6, 2.4, 0)), K(ti, 0.25, 0.5)); }
    } });
    cue(over - 0.15, 'crash'); cue(over + 0.1, 'whoosh'); cue(over + 0.9, 'thud'); }

  // ═════════ 21 · small wheels, pedals in the middle ═════════
  { const st = cut(21), shrink = Wd('shrink', 21), mid = Wd('middle', 21);
    add({ id: 'S21', at: st, note: 'reveal the safety bike: frame drops onto two equal wheels; pedals in the middle', draw(lt, d, t) {
      reset(); const b = B.safety; show(b.group); assemble(b, clamp((t - shrink) / 1.4), { keep: b.chain ? [b.chain] : [] });
      b.crank.scale.setScalar(eob(clamp((t - mid + 0.1) / 0.4)) || 0.0001); b.chain.visible = t > mid + 0.2;
      shoot(V3(0.52, 0.55, 0), lerp(3.4, 2.8, eio(lt / d)), lerp(60, 30, eio(lt / d)), lerp(22, 14, eio(lt / d)));
      callout('pedals in the middle', 540, 1290, ...scr(V3(0.42, 0.29, 0.12)), K(t - mid, 0.2, 0.5), 'good');
    } });
    cue(shrink, 'whoosh'); cue(shrink + 0.5, 'clack', { gain: 0.6 }); cue(shrink + 0.8, 'clack', { gain: 0.6 }); cue(mid + 0.1, 'click'); }

  // ═════════ 22 · the chain: big gear to small gear ═════════
  { const st = cut(22), big = Wd('big', 22), small = Wd('small', 22);
    add({ id: 'S22', at: st, note: 'macro dolly along the chain from the chainring to the rear cog', draw(lt, d, t) {
      reset(); const b = B.safety; show(b.group); b.update({ dist: lt * 0.9 });
      const k = eio(clamp((t - big) / Math.max(0.6, small - big + 0.4)));
      shoot(V3(lerp(0.42, 0.02, k), lerp(0.3, 0.34, k), 0.07), 1.05, lerp(25, -10, k), 10, { aperture: 0.002, maxblur: 0.008 });
      callout('big gear · 44 teeth', 540, 1250, ...scr(V3(0.42, 0.39, 0.08)), K(t - big, 0, 0.3) * (1 - clamp((t - small) / 0.3)), 'name');
      callout('small gear · 16 teeth', 540, 1250, ...scr(V3(0, 0.38, 0.08)), K(t - small, 0.1, 0.4), 'name');
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(st, 'ratchet', { dur: d0(22), rate: 9, gain: 0.35 }); cue(big, 'pop'); cue(small + 0.1, 'pop'); }

  // ═════════ 23 · one pedal turn spins the wheel nearly 3 times ═════════
  { const st = cut(23), three = Wd('three', 23);
    add({ id: 'S23', at: st, note: 'side: one slow crank turn, the wheel turns 2.8 times; counters', draw(lt, d, t) {
      reset(); const b = B.safety, pt = clamp((lt - 0.3) / (d - 0.7)), x = pt * 2 * Math.PI * 0.34 * b.ratio();
      ride(b, x, { lean: 30 });
      shoot(V3(x + 0.6, 0.65, 0), 4.6, 0, 5);
      readout('PEDAL : WHEEL', `${pt.toFixed(1)} : ${(pt * b.ratio()).toFixed(1)}`, K(lt, 0.1, 0.4));
      const c = V3(x, 0.34, 0.05), a = x / 0.34; ring(...scr(V3(c.x - Math.sin(a) * 0.32, c.y - Math.cos(a) * 0.32, 0.06)), 26, (lt * 3) % 1, HUDC.amber);
      stat('× 2.8', 'wheel turns per pedal turn', 540, 700, K(t - three, 0, 0.35));
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(three, 'pop'); }

  // ═════════ 24 · giant-wheel speed, feet touch the ground ═════════
  { const st = cut(24), feet = Wd('feet', 24);
    add({ id: 'S24', at: st, note: '3/4: rides in fast, stops, puts a foot down', draw(lt, d, t) {
      reset(); const b = B.safety, ts = k0(t - feet + 0.3), x = Math.min(lt * 3.0, (feet - 0.3 - st) * 3.0 + eo(clamp(ts / 0.6)) * 0.6);
      ride(b, x, { lean: 30 - 8 * clamp(ts * 2) });
      if (ts > 0) { const k = eo(clamp(ts / 0.5)); b.group.rotation.x = D2R(-6 * k); b.ride(M, { lean: 22, feet: [[lerp(b.pedals()[0].x, b.hip.x + 0.1, k), lerp(b.pedals()[0].y, 0, k)], b.pedals()[1].toArray().slice(0, 2)] }); }
      const sp = ts > 0 ? lerp(22, 0, clamp(ts / 0.6)) : 22;
      shoot(V3(x + 0.5, 0.6, 0), 3.5, lerp(55, 35, lt / d), 10);
      readout('SPEED', `${Math.round(sp)} km/h`, K(lt, 0.1, 0.3));
      tag('✓ FEET ON THE GROUND', 540, 1260, K(ts, 0.3, 0.6), 'good');
    } });
    cue(st, 'roll', { dur: 1.0, gain: 0.6 }); cue(feet, 'thud', { gain: 0.5 }); cue(feet + 0.2, 'chime', { gain: 0.5 }); }

  // ═════════ 25 · THE SAFETY BICYCLE ═════════
  { const st = cut(25);
    add({ id: 'S25', at: st, note: 'hero orbit; stage card 1885', draw(lt, d, t) {
      reset(); const b = B.safety, x = lt * 2.4; ride(b, x, { lean: 30 });
      shoot(V3(x + 0.6, 0.65, 0), lerp(3.6, 3.1, eio(lt / d)), lerp(-30, 20, eio(lt / d)), 9);
      card(lt, 'Safety bicycle', 'Chain to the back wheel', '1885');
    } });
    cue(st, 'whoosh'); cue(st + 0.2, 'chime'); }

  // ═════════ 26 · hard, solid rubber ═════════
  { const st = cut(26), solid = Wd('solid', 26);
    add({ id: 'S26', at: st, note: 'macro on the thin solid tyre', draw(lt, d, t) {
      reset(); const b = B.safety; show(b.group); b.update({ dist: lt * 0.3 });
      shoot(V3(1.05, 0.12, 0.05), lerp(1.0, 0.8, eio(lt / d)), lerp(30, 15, lt / d), 6, { aperture: 0.0025, maxblur: 0.008 });
      callout('solid rubber', 760, 1250, ...scr(V3(1.05, 0.015, 0.03)), K(t - solid, 0, 0.3), 'bad');
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(solid, 'clack', { gain: 0.6 }); }

  // ═════════ 27 · cobblestones, every bump up your spine ═════════
  const bumpRide = (b, x, soft) => { const bump = cobbleBump(x * 1.0) + cobbleBump(x + 1.05); const body = soft ? bump * 0.12 : bump * 1.1; b.group.position.y = body; return { bump, body }; };
  { const st = cut(27), spine = Wd('spine', 27);
    add({ id: 'S27', at: st, note: 'riding over cobbles, everything shakes; graph: wheel = you', draw(lt, d, t) {
      reset(); show(cob); const b = B.safety, x = 3 + lt * 2.2; ride(b, x, { lean: 30 }); const { body } = bumpRide(b, x, false);
      M.group.position.y += body * 0.8; M.torso.rotation.z += Math.sin(lt * 50) * 0.04;
      shoot(V3(x + 0.6, 0.7 + body * 0.5, 0), 3.4, 48, 10);
      graph('BUMPS', (u) => cobbleBump(x + u * 0.8) * 30, (u) => cobbleBump(x + u * 0.8) * 30, 'road', 'you', K(lt, 0.2, 0.5));
      alert(...scr(V3(x + 0.1, 1.45, 0)), K(t - spine, 0, 0.3));
    } });
    cue(st, 'rattle', { dur: d0(27) + 0.3, gain: 0.9 }); cue(spine, 'alarm', { dur: 0.6, gain: 0.4 }); }

  // ═════════ 28 · a rubber tube pumped full of air ═════════
  { const st = cut(28), wrap = Wd('wrap', 28), pumpW = Wd('pump', 28);
    add({ id: 'S28', at: st, note: 'macro on the wheel: a flat tube wraps the rim, then inflates', draw(lt, d, t) {
      reset(); const b = B.air; show(b.group); b.update({ dist: 0.2 });
      b.setInflate(clamp((t - wrap) / 0.4) * 0.15 + 0.85 * eo(clamp((t - pumpW) / 1.2)));
      shoot(V3(1.05, 0.34, 0), lerp(1.7, 1.3, eio(lt / d)), lerp(40, 25, lt / d), 10, { aperture: 0.0015, maxblur: 0.006 });
      callout('air', 300, 1150, ...scr(V3(1.05, 0.68, 0.03)), K(t - pumpW, 0.6, 0.9), 'good');
      readout('PRESSURE', `${Math.round(60 * eo(clamp((t - pumpW) / 1.2)))} psi`, K(t - pumpW, 0, 0.3));
    } });
    cue(wrap, 'slide', { dur: 0.5 }); cue(pumpW, 'pump', { dur: 1.6 }); }

  // ═════════ 29 · the air soaks up the bump ═════════
  { const st = cut(29), soak = Wd('soaks', 29);
    add({ id: 'S29', at: st, note: 'cobbles again: wheels bounce, you glide; graph: road jagged, you smooth', draw(lt, d, t) {
      reset(); show(cob); const b = B.air, x = 3 + lt * 2.2; ride(b, x, { lean: 30 }); bumpRide(b, x, true);
      shoot(V3(x + 0.6, 0.7, 0), 3.4, 48, 10);
      graph('BUMPS', (u) => cobbleBump(x + u * 0.8) * 30, (u) => cobbleBump(x + u * 0.8) * 3.5, 'road', 'you', K(lt, 0.1, 0.4));
      tag('✓ SMOOTH', 540, 1270, K(t - soak, 0, 0.3), 'good');
    } });
    cue(st, 'rattle', { dur: d0(29), gain: 0.35 }); cue(soak, 'chime', { gain: 0.5 }); }

  // ═════════ 30 · downhill: pedals spin faster than your legs ═════════
  { const st = cut(30), faster = Wd('faster', 30);
    add({ id: 'S30', at: st, note: 'downhill (bike faces -x): pedals whirl, feet thrown off and out', draw(lt, d, t) {
      reset(); show(hillG); const b = B.air, xs = 14 - lt * lt * 0.9 - lt * 1.8, a = Math.atan(Math.tan(D2R(hill.deg)));
      mount(b); b.group.rotation.set(0, Math.PI, -a); b.group.position.set(xs, hill.h(xs), 0); const dist = 14 - xs; b.update({ dist });
      const off = clamp((t - faster) / 0.4); b.ride(M, { lean: 26, feet: off > 0 ? [[b.hip.x + 0.25, 0.25 + 0.15 * off], [b.hip.x + 0.3, 0.3 + 0.15 * off]] : null });
      shoot(V3(xs - 0.5, hill.h(xs) + 0.7, 0), 3.4, lerp(-40, -70, lt / d), 8);
      const c = b.group.localToWorld(b.crankC.clone()); ring(...scr(c), 44, (lt * 4) % 1, HUDC.bad);
      readout('PEDALS', `${Math.round(60 + Math.min(lt, 1.4) * 70)} rpm`, K(lt, 0.1, 0.3));
      tag('PEDALS RUN AWAY', 540, 1270, K(t - faster, 0, 0.3), 'bad');
    } });
    cue(st, 'roll', { dur: d0(30), gain: 0.8 }); cue(faster, 'alarm', { dur: 0.6, gain: 0.4 }); }

  // ═════════ 31 · a tiny ratchet in the back hub ═════════
  { const st = cut(31), ratW = Wd('ratchet', 31);
    add({ id: 'S31', at: st, note: 'zoom into the rear hub, cut to the big ratchet model (pawls + teeth)', draw(lt, d, t) {
      reset(); const tr = t - ratW;
      if (tr < 0) { const b = B.free; show(b.group); b.update({ dist: lt * 0.3 }); shoot(V3(0, 0.34, 0.06), lerp(1.4, 0.45, eio(clamp(lt / Math.max(0.5, ratW - st)))), 20, 6, { aperture: 0.002, maxblur: 0.008 }); callout('back hub', 540, 1250, ...scr(V3(0, 0.34, 0.06)), K(lt, 0.2, 0.5), 'name'); return; }
      show(R.group); R.group.position.set(40, 1.0, 0); R.set(lt * 20, lt * 20);
      shootAt(V3(40 + lerp(0.6, 0.25, eio(clamp(tr / 1.5))), 1.1, lerp(3.6, 2.9, eio(clamp(tr / 1.5)))), V3(40, 1.0, 0), { aperture: 0.0015, maxblur: 0.006 });
      callout('pawl', 260, 1180, ...scr(R.pawls[0].localToWorld(V3(0, 0.12, 0.06))), K(tr, 0.3, 0.6), 'name');
      callout('teeth', 820, 1250, ...scr(V3(40 + 0.3, 1.0 - 0.27, 0.07)), K(tr, 0.5, 0.8), 'name');
    } });
    cue(ratW - 0.3, 'whoosh'); cue(ratW + 0.3, 'pop'); cue(ratW + 0.5, 'pop'); }

  // ═════════ 32 · pedal: it grabs. stop: it clicks, you coast ═════════
  { const st = cut(32), stop = Wd('stop', 32), coast = Wd('coast', 32);
    add({ id: 'S32', at: st, note: 'ratchet: both turn together (GRABS), then the hub stops and the ring clicks past (COASTS); cut to coasting', draw(lt, d, t) {
      reset();
      if (t >= coast - 0.05) { const b = B.free, tc = t - coast, x = 6 + tc * 3; ride(b, x, { lean: 26, crank: 1.2 }); shoot(V3(x + 0.6, 0.65, 0), 3.2, 50, 9); tag('✓ COASTS', 540, 1270, K(tc, 0.05, 0.35), 'good'); return; }
      show(R.group); R.group.position.set(40, 1.0, 0);
      const ts = k0(t - stop), outer = lt * 140, inner = ts > 0 ? (stop - st) * 140 : outer;
      R.set(outer, inner);
      shootAt(V3(40 + 0.2, 1.08, 2.8), V3(40, 1.0, 0), { aperture: 0.0015, maxblur: 0.006 });
      if (ts <= 0) tag('PEDAL · IT GRABS', 540, 1300, K(lt, 0.1, 0.4), 'good'); else tag('STOP · IT CLICKS', 540, 1300, K(ts, 0, 0.3), 'blue');
    } });
    cue(st + 0.1, 'whoosh', { gain: 0.4 }); cue(stop, 'ratchet', { dur: Math.max(0.3, coast - stop), rate: 7 }); cue(coast, 'roll', { dur: 1.4, gain: 0.6 }); }

  // ═════════ 33 · uphill, one gear is too hard ═════════
  { const st = cut(33), hard = Wd('hard', 33);
    add({ id: 'S33', at: st, note: 'uphill: slow grind, standing on the pedals; effort meter red', draw(lt, d, t) {
      reset(); show(hillG); const b = B.free, x = 2 + lt * 0.55, a = D2R(hill.deg);
      mount(b); b.group.position.set(x, hill.h(x), 0); b.group.rotation.z = a; b.update({ dist: x * 1.0 }); b.ride(M, { lean: 38, head: -18 });
      M.group.position.y += 0.05 * Math.abs(Math.sin(b.crankAngle));
      shoot(V3(x + 0.6, hill.h(x) + 0.75, 0), 3.4, lerp(30, 45, lt / d), 6);
      meter('EFFORT', lerp(0.7, 0.97, eo(clamp(lt))), 60, 560, K(lt, 0.1, 0.4), HUDC.bad);
      tag('TOO HARD', 540, 1270, K(t - hard, 0, 0.3), 'bad');
    } });
    cue(st, 'whoosh', { gain: 0.4 }); cue(hard, 'thud', { gain: 0.5 }); }

  // ═════════ 34 · stack more gears on the back wheel ═════════
  { const st = cut(34), stack = Wd('stack', 34);
    add({ id: 'S34', at: st, note: 'macro on the rear hub: five more cogs slide on, one by one', draw(lt, d, t) {
      reset(); const b = B.gears; show(b.group); b.update({ dist: 0.1 }); b.setGear(5);
      b.cogs.forEach((c, i) => c.mesh.scale.setScalar(i === 5 ? 1 : eob(clamp((t - stack - (4 - Math.min(i, 4)) * 0.18) / 0.3)) || 0.0001));
      b.der.visible = false;
      shoot(V3(0, 0.34, 0.07), lerp(0.75, 0.6, eio(lt / d)), lerp(60, 35, eio(lt / d)), 12, { aperture: 0.002, maxblur: 0.008 });
      callout('6 gears', 820, 1250, ...scr(V3(0, 0.34 + 0.09, 0.08)), K(t - stack, 0.9, 1.2), 'good');
    } });
    for (let i = 0; i < 5; i++) cue(stack + i * 0.18 + 0.1, 'click', { gain: 0.8 }); }

  // ═════════ 35 · a little arm shoves the chain across ═════════
  { const st = cut(35), arm = Wd('arm', 35);
    add({ id: 'S35', at: st, note: 'macro from behind-below: the derailleur shifts the chain cog to cog', draw(lt, d, t) {
      reset(); const b = B.gears; show(b.group); const gf = 5 - 5 * eio(clamp((t - arm) / (d - 0.4))); b.setGear(gf); b.update({ dist: lt * 0.8 });
      shoot(V3(0, 0.3, 0.07), 0.8, lerp(110, 140, lt / d), 8, { aperture: 0.002, maxblur: 0.008 });
      callout('derailleur', 300, 1250, ...scr(b.der.localToWorld(V3(0.02, -0.12, 0))), K(t - arm, 0, 0.3), 'name');
      readout('GEAR', `${Math.round(6 - gf)}`, K(lt, 0.1, 0.4));
    } });
    cue(arm, 'click'); for (let i = 1; i < 5; i++) cue(arm + i * (d0(35) - 0.4) / 5, 'click', { gain: 0.8 }); }

  // ═════════ 36 · big gear for the hill, small for the flat ═════════
  { const st = cut(36), small = Wd('small', 36);
    add({ id: 'S36', at: st, note: 'hill in gear 1 (legs fast, easy) → cut on "small": flat, top gear, fast', draw(lt, d, t) {
      reset();
      if (t < small - 0.05) { show(hillG); const b = B.gears; b.setGear(0); const x = 3 + lt * 1.4; mount(b); b.group.position.set(x, hill.h(x), 0); b.group.rotation.z = D2R(hill.deg); b.update({ dist: x }); b.ride(M, { lean: 30 });
        shoot(V3(x + 0.6, hill.h(x) + 0.7, 0), 3.3, 40, 7); meter('EFFORT', 0.4, 60, 560, K(lt, 0.1, 0.4), HUDC.good); tag('BIG GEAR · HILL', 540, 1270, K(lt, 0.2, 0.5), 'good'); return; }
      const b = B.gears, ts = t - small; b.setGear(5); const x = 8 + ts * 4.5; ride(b, x, { lean: 32 });
      shoot(V3(x + 0.6, 0.65, 0), 3.4, -40, 8); meter('SPEED', 0.85, 60, 560, K(ts, 0, 0.3), HUDC.blue); tag('SMALL GEAR · FLAT', 540, 1270, K(ts, 0.05, 0.35), 'blue');
    } });
    cue(st, 'whoosh', { gain: 0.4 }); cue(small, 'whoosh'); cue(small + 0.05, 'roll', { dur: 1.5, gain: 0.6 }); }

  // ═════════ 37 · you're still the engine; a long hill still wins ═════════
  { const st = cut(37), wins = Wd('wins', 37);
    add({ id: 'S37', at: st, note: 'wide: a long climb, the rider slows to a stop; energy drains', draw(lt, d, t) {
      reset(); show(hillG); const b = B.gears; b.setGear(0); const x = 6 + 1.2 * Math.min(lt, d * 0.8) - 0.5 * Math.min(lt, d * 0.8) ** 2 / d;
      mount(b); b.group.position.set(x, hill.h(x), 0); b.group.rotation.z = D2R(hill.deg); b.update({ dist: x }); b.ride(M, { lean: 40, head: -20 });
      shoot(V3(x + 1.4, hill.h(x) + 1.3, 0), lerp(6.5, 8.5, lt / d), 30, 14);
      meter('ENERGY', lerp(0.55, 0.06, clamp(lt / d)), 60, 560, K(lt, 0.1, 0.4));
      tag('YOU ARE THE ENGINE', 540, 1270, K(lt, 0.4, 0.7), 'dark'); alert(...scr(V3(x + 0.2, hill.h(x) + 1.6, 0)), K(t - wins, 0, 0.3));
    } });
    cue(st, 'whoosh', { gain: 0.4 }); cue(wins, 'alarm', { dur: 0.6, gain: 0.4 }); }

  // ═════════ 38 · an electric motor inside the back hub ═════════
  { const st = cut(38), motorW = Wd('motor', 38);
    add({ id: 'S38', at: st, note: 'macro: the motor drum drops into the rear hub, coils glow', draw(lt, d, t) {
      reset(); const b = B.ebike; show(b.group); b.battery.visible = false; b.setCharge(0, 0); b.update({ dist: 0.05 });
      const tm = t - motorW; assemble(b, clamp((tm + 0.4) / 0.5), { only: [b.motor], h: 0.6 }); b.setPower(clamp((tm - 0.4) / 0.4));
      shoot(V3(0, 0.34, 0.06), lerp(1.2, 0.85, eio(lt / d)), lerp(35, 15, lt / d), 8, { aperture: 0.002, maxblur: 0.008, bloom: 0.35 });
      callout('motor', 820, 1250, ...scr(b.rear.localToWorld(V3(0, -0.04, 0.05))), K(tm, 0.3, 0.6), 'good');
    } });
    cue(motorW - 0.3, 'whoosh'); cue(motorW + 0.1, 'clack'); cue(motorW + 0.4, 'hum', { dur: 1.4, gain: 0.7 }); }

  // ═════════ 39 · a battery inside the frame ═════════
  { const st = cut(39), batt = Wd('battery', 39);
    add({ id: 'S39', at: st, note: 'macro: the battery slides into the down tube, cells light up', draw(lt, d, t) {
      reset(); const b = B.ebike; show(b.group); b.update({ dist: 0.05 });
      const tb = t - batt; assemble(b, clamp((tb + 0.3) / 0.5), { only: [b.battery], h: 0.5 }); b.setCharge(clamp((tb - 0.2) / 0.9), 1); b.setPower(0.3);
      shoot(V3(0.65, 0.55, 0), lerp(1.4, 1.1, eio(lt / d)), lerp(20, 40, lt / d), 18, { aperture: 0.0015, maxblur: 0.006, bloom: 0.35 });
      callout('battery', 300, 1180, ...scr(b.battery.localToWorld(V3(0, 0.05, 0.04))), K(tb, 0.2, 0.5), 'good');
    } });
    cue(batt - 0.2, 'slide', { dur: 0.4 }); cue(batt + 0.2, 'clack'); for (let i = 0; i < 6; i++) cue(batt + 0.25 + i * 0.15, 'click', { gain: 0.7 }); }

  // ═════════ 40 · a sensor feels your push, the motor pushes with you ═════════
  { const st = cut(40), sensor = Wd('sensor', 40), withW = Wd('with', 40);
    add({ id: 'S40', at: st, note: 'climbing easily: sensor ring pulses, cable glows, two push arrows (you + motor)', draw(lt, d, t) {
      reset(); show(hillG); const b = B.ebike; b.setGear(1); const x = 4 + lt * 1.8;
      mount(b); b.group.position.set(x, hill.h(x), 0); b.group.rotation.z = D2R(hill.deg); b.update({ dist: x }); b.ride(M, { lean: 30 });
      const pulse = Math.abs(Math.sin(b.crankAngle)); b.setSensor(clamp(t - sensor + 0.2) * (0.4 + 0.6 * pulse)); b.setPower(clamp((t - withW) / 0.3) * (0.5 + 0.5 * pulse)); b.setCharge(0.85, 1);
      shoot(V3(x + 0.5, hill.h(x) + 0.6, 0), 2.9, lerp(25, 10, lt / d), 6, { bloom: 0.35 });
      const bb = b.group.localToWorld(V3(0.42, 0.29, 0.1)), hub = b.group.localToWorld(V3(0, 0.34, 0.1));
      callout('sensor', 300, 1260, ...scr(bb), K(t - sensor, 0, 0.3), 'blue');
      const [hx, hy] = scr(hub), [px, py] = scr(bb); arrow(px - 40, py + 40, px + 120, py - 10, K(t - sensor, 0.2, 0.5), HUDC.blue, 12); arrow(hx - 60, hy + 50, hx + 140, hy + 10, K(t - withW, 0, 0.3), HUDC.amber, 14);
      meter('EFFORT', 0.35, 60, 560, K(lt, 0.1, 0.4), HUDC.good); meter('BATTERY', 0.85 - lt * 0.01, 60, 700, K(lt, 0.2, 0.5), HUDC.good);
    } });
    cue(sensor, 'pop'); cue(withW, 'hum', { dur: d0(40) - (withW - L(40)) + 0.3, gain: 0.7 }); }

  // ═════════ 41 · THE ELECTRIC BIKE ═════════
  { const st = cut(41);
    add({ id: 'S41', at: st, note: 'hero orbit, motor + battery glowing; stage card Today', draw(lt, d, t) {
      reset(); const b = B.ebike, x = lt * 3.0; ride(b, x, { lean: 30 }); b.setGear(3); b.setPower(0.6); b.setCharge(0.8, 1); b.setSensor(0.6);
      shoot(V3(x + 0.6, 0.65, 0), lerp(3.6, 3.0, eio(lt / d)), lerp(-35, 25, eio(lt / d)), 8, { bloom: 0.35 });
      card(lt, 'Electric bike', 'Motor · battery · sensor', 'Today');
    } });
    cue(st, 'whoosh'); cue(st + 0.2, 'chime'); cue(st, 'hum', { dur: 2.0, gain: 0.5 }); }

  // ═════════ 42 · the line-up: 200 years of fixes ═════════
  const LINE = ['beam', 'drais', 'velo', 'penny', 'safety', 'air', 'free', 'gears', 'ebike'], YEAR = { drais: '1817', velo: '1860s', penny: '1870s', safety: '1885', air: '1888', free: '1890s', gears: '1930s', ebike: 'Today' };
  const lineup = () => LINE.forEach((n, i) => { const b = B[n]; show(b.group); b.group.position.set(100 + i * 2.3, 0, 0); b.update({ dist: 0 }); if (b.cells) b.setCharge(0.8, 1); });
  { const st = cut(42), why = Wd('why', 42);
    add({ id: 'S42', at: st, note: 'museum dolly along every version, beam → e-bike, year tags', draw(lt, d, t) {
      reset(); lineup(); const k = eio(clamp(lt / (d - 0.2))), cx = lerp(100.3, 100 + 8 * 2.3 + 0.5, k);
      shootAt(V3(cx + 0.8, 1.6, 6.0), V3(cx + 0.6, 0.7, 0));
      LINE.forEach((n, i) => { if (!YEAR[n]) return; const [x, y] = scr(V3(100 + i * 2.3 + 0.5, n === 'penny' ? 1.8 : 1.25, 0)); if (x > 40 && x < 1040) tag(YEAR[n], x, y, 1, 'dark', 36); });
      readout('YEARS', `${Math.round(lerp(0, 200, k))}`, K(lt, 0.1, 0.4));
      if (t > why) tag('WHY DOES IT STAY UP?', 540, 1300, K(t - why, 0, 0.3), 'name', 46);
    } });
    cue(st, 'slide', { dur: d0(42) }); cue(why, 'pop'); }

  // ═════════ 43 · nobody could fully explain it ═════════
  { const st = cut(43);
    add({ id: 'S43', at: st, note: 'a riderless bike rolls and stays up by itself; two theories with question marks', draw(lt, d, t) {
      reset(); const b = B.safety; show(b.group); const x = lt * 2.0; b.group.position.x = x; b.update({ dist: x, steer: 4 * Math.sin(lt * 4) }); b.group.rotation.x = D2R(3 * Math.sin(lt * 4 + 1));
      shoot(V3(x + 0.6, 0.5, 0), 3.2, lerp(50, 20, lt / d), 8);
      callout('spinning wheels?', 300, 1180, ...scr(V3(x, 0.34, 0.06)), K(lt, 0.3, 0.6), 'dark');
      callout('tilted fork?', 780, 980, ...scr(b.group.localToWorld(V3(0.98, 0.6, 0.05))), K(lt, 0.7, 1.0), 'dark');
    } });
    cue(st, 'whoosh', { gain: 0.4 }); cue(st + 0.4, 'pop'); cue(st + 0.8, 'pop'); }

  // ═════════ 44 · 2011: a bike that cancels both ═════════
  { const st = cut(44), sci = Wd('scientists', 44), both = Wd('both', 44);
    add({ id: 'S44', at: st, note: 'the 2011 test bike: extra discs spin backwards (no gyro), theories crossed out', draw(lt, d, t) {
      reset(); const b = B.safety; show(b.group); b.group.position.x = 0; b.update({ dist: lt * 0.8 });
      tmsDiscs[0].position.set(0, 0, 0.16); tmsDiscs[1].position.set(0, 0, 0.16); b.rear.add(tmsDiscs[0]); b.front.add(tmsDiscs[1]);
      tmsDiscs.forEach((dd, i) => { dd.rotation.set(Math.PI / 2, lt * 8, 0); dd.visible = true; dd.scale.setScalar(eob(clamp((t - sci) / 0.4)) || 0.0001); });
      shoot(V3(0.52, 0.45, 0), lerp(2.9, 2.5, eio(lt / d)), lerp(60, 40, lt / d), 16);
      stageCard('Test bike', 'Science journal', eo(seg(lt, 0.15, 0.55)), '2011');
      const kb = K(t - both, 0, 0.3);
      callout('✗ gyro cancelled', 300, 1240, ...scr(V3(0, 0.34, 0.2)), kb, 'bad');
      callout('✗ trail removed', 780, 1100, ...scr(b.group.localToWorld(V3(1.05, 0.2, 0.05))), K(t - both, 0.3, 0.6), 'bad');
    } });
    cue(st, 'whoosh'); cue(sci + 0.1, 'clack'); cue(both, 'pop'); cue(both + 0.3, 'pop'); }

  // ═════════ 45 · and it still balanced itself ═════════
  { const st = cut(45), bal = Wd('balanced', 45);
    add({ id: 'S45', at: st, note: 'the test bike rolls riderless, wobbles, steers itself upright', draw(lt, d, t) {
      reset(); const b = B.safety; show(b.group); const x = lt * 2.2, w = Math.exp(-lt * 1.3); b.group.position.x = x;
      b.update({ dist: x, steer: 14 * w * Math.sin(lt * 6) }); b.group.rotation.x = D2R(12 * w * Math.sin(lt * 6 - 0.9));
      b.rear.add(tmsDiscs[0]); b.front.add(tmsDiscs[1]); tmsDiscs.forEach((dd) => { dd.position.set(0, 0, 0.16); dd.rotation.set(Math.PI / 2, lt * 8, 0); dd.visible = true; dd.scale.setScalar(1); });
      shoot(V3(x + 0.6, 0.5, 0), 3.0, lerp(-60, -30, lt / d), 10);
      tag('✓ STILL BALANCED', 540, 1270, K(t - bal, 0, 0.3), 'good');
    } });
    cue(st, 'roll', { dur: d0(45), gain: 0.6 }); cue(bal, 'chime'); }

  // ═════════ 46 · ending: back to the plank on two logs (loops) ═════════
  { const st = cut(46);
    add({ id: 'S46', at: st, note: 'pull back from the e-bike to the plank on two logs beside it: the start image', draw(lt, d, t) {
      reset(); const b = B.ebike; show(b.group); b.group.position.set(1.6, 0, 0); b.update({}); b.setCharge(0.8, 1); b.setPower(0.3);
      logRide(-0.4); M.ik({ lean: 6, head: -6, footL: [0.42, -0.47], footR: [0.3, -0.47], handL: [0.1, -0.12], handR: [0.1, -0.12], armOut: 30 });
      const k = eio(clamp(lt / d));
      shoot(V3(lerp(2.1, 0.75, k), 0.6, 0), lerp(2.2, 3.6, k), lerp(25, 32, k), lerp(10, 14, k));
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(T.dur - 1.6, 'chime', { gain: 0.6 }); }

  return { shots: S, cues: CUES };
}
