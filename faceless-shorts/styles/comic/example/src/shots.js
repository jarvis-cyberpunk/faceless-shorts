// THE DOG WALK THAT INVENTED VELCRO: the page list (the only file that changes per video, with script.json).
// pages: { at, draw(lt, t) } drawn in PAGE space (1080 × 1920; panels sit inside x 40..1040). A new page turns in at `at`.
// beats: { id, at, cam: [cx, cy, zoom], cut, note }: the camera glides (0.6 s) to each beat; cut: true snaps (use it on a new page).
// Frame a panel 1000 px wide with zoom 1.08 and cy = the panel's centre. End on a pull-back (zoom ~0.9) to show the whole page.
// Everything is keyed to the narration: L(i) line start, Le(i) line end, Wd(word, line) word start. panel(..., enter(t, at)) slams it in.
// Sound: cue(t, type, { gain, dur }) — types in STYLE.md.
import { ctx, P, clamp, lerp, seg, eo, eio, eob, enter, shake, rnd, panel, tag, balloon, sfx, title, person, dog, burrBall, DOG_BURRS,
  alps, hallway, workshop, desk, microscope, magnifier, hooks, loopsRow, bulb, strips, speedLines, sunburst, halftone, shade, calendar,
  heatLamp, nylonTape, wordCard, plus, shoe, jacket, rocket, theEnd, laughLines, handR } from './core/comic.js';
import { L, Le, Wd, T } from './core/timing.js';

/** 2-bone reach: the right-arm pose [angle, bend] that puts a person's hand on (tx, ty). person at (x, y), scale s, leaning `lean` */
function reach(x, y, s, tx, ty, lean = 0) {
  const rx = tx - x, ry = ty - y, ux = rx * Math.cos(lean) + ry * Math.sin(lean), uy = -rx * Math.sin(lean) + ry * Math.cos(lean);
  const L1 = 100, L2 = 96, dx = ux / s - 84, dy = uy / s + 455, d = Math.min(Math.hypot(dx, dy), L1 + L2 - 0.01);
  const base = Math.atan2(dx, dy), al = Math.acos((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d)), ga = Math.acos((L1 * L1 + L2 * L2 - d * d) / (2 * L1 * L2));
  return [base + al, -(Math.PI - ga)];
}
const mix = (A, B, k) => [lerp(A[0], B[0], k), lerp(A[1], B[1], k)];
const blinkAt = (t, times) => (times.some((b) => t > b && t < b + 0.12) ? 1 : 0);
const walkArms = (ph) => ({ armL: [0.12 + 0.32 * Math.sin(ph), 0.25], armR: [0.12 - 0.32 * Math.sin(ph), 0.25] });
const GEORGE = () => ({ shirt: P.white, pants: P.blue });   // the hero keeps one look all film (white shirt, red tie, blue trousers)

export function buildShots() {
  const pages = [], beats = [], CUES = [];
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const beat = (id, at, cam, note, cut = false) => beats.push({ id, at, cam, note, cut });
  const slam = (at) => { cue(at, 'slam', { gain: 0.55 }); };

  // ═══════════════════ PAGE 1 · the walk, the burrs, the microscope ═══════════════════
  const t1941 = Wd('1941', 0), tAlps = Wd('alps', 0);
  const tB1 = L(1) - 0.1, tCov = Wd('covered', 1), tBurrs = Wd('burrs', 1);
  const tC1 = L(2) - 0.1, tPull = Wd('pull', 2), tGeorge = Wd('george', 2), tMic = Wd('microscope', 2);
  beat('P1A', 0, [540, 320, 1.08], 'Alps: George and his dog walk, the hills scroll past');
  beat('P1B', tB1, [540, 990, 1.08], 'home: burrs pop onto the dog and his trousers');
  beat('P1C', tC1, [540, 1590, 1.08], 'desk: he holds a burr, then sets it under the microscope');
  pages.push({ at: 0, draw(lt, t) {
    title(['THE DOG WALK THAT', '*INVENTED VELCRO'], 540, -330, 104, enter(t, 0.1, 0.4));
    panel(40, 40, 1000, 640, enter(t, 0, 0.3), (w, h) => {
      const ph = t * 7, pan = t * 60;
      alps(w, h, pan);
      const mx = 360, my = 610, ms = 0.78, bob = Math.abs(Math.sin(ph)) * 8, arms = walkArms(ph);
      const hand = handR(mx, my, ms, arms.armR, bob);
      dog(700, 600 - Math.abs(Math.sin(ph + 1)) * 6, 0.8, { walk: ph, wag: t * 10, burrs: 0 });
      ctx.beginPath(); ctx.moveTo(hand[0], hand[1]); ctx.quadraticCurveTo((hand[0] + 790) / 2, 520, 790, 452); ctx.lineWidth = 5; ctx.strokeStyle = P.ink; ctx.stroke();
      person(mx, my, ms, { ...GEORGE(), walk: ph, bob, ...arms, mood: 'smile', look: 1, blink: blinkAt(t, [1.4, 3.6]) });
      tag('THE SWISS ALPS, 1941.', 28, 28, { p: enter(t, t1941 - 0.05, 0.25) });
    });
    panel(40, 710, 1000, 560, enter(t, tB1, 0.3), (w, h) => {
      hallway(w, h);
      const bp = (i) => seg(t, tCov + i * 0.11, tCov + i * 0.11 + 0.2);
      dog(690 + shake(t, tBurrs, 6), 540, 0.8, { wag: t * 6, burrs: bp, mood: t > tBurrs ? 'yelp' : 'happy' });
      const mx = 320, my = 620, ms = 0.74, onMan = [[-30, -200], [35, -120], [-20, -60], [30, -250], [-50, -400], [40, -350]];
      const got = t > tCov;
      person(mx, my, ms, { ...GEORGE(), mood: t < tCov ? 'smile' : t < tBurrs + 0.4 ? 'wow' : 'sad', armL: got ? [0.6, 0.9] : [0.15, 0.1], armR: got ? [0.6, 0.9] : [0.15, 0.1], look: t > tBurrs ? 1 : 0, blink: blinkAt(t, [tB1 + 0.6]) });
      onMan.forEach(([lx, ly], i) => { const k = seg(t, tCov + 0.06 + i * 0.11, tCov + 0.26 + i * 0.11); if (k > 0) burrBall(mx + lx * ms, my + ly * ms, 11 * eob(k), i); });
      sfx('POP!', 520, 110, 64, -0.1, P.yellow, P.red, enter(t, tCov + 0.1, 0.2), t);
      sfx('POP!', 860, 90, 50, 0.12, P.yellow, null, enter(t, tCov + 0.45, 0.2), t);
      tag('BACK HOME.', 28, 28, { p: enter(t, tB1 + 0.15, 0.25) });
    });
    panel(40, 1300, 1000, 580, enter(t, tC1, 0.3), (w, h) => {
      workshop(w, h); desk(420, 400, 560);
      const sx = 730, sy = 400, stage = [sx - 15 * 0.9 + 0, sy - 112 * 0.9];
      microscope(sx, sy, 0.9, enter(t, tMic + 0.2, 0.3) * (1 - seg(t, tMic + 1.2, tMic + 1.5)));
      const mx = 330, my = 640, ms = 0.76, LEAN = 0.12, HOLD = [2.2, 1.4];
      const goal = reach(mx, my, ms, stage[0], stage[1] - 14, LEAN);
      const placing = seg(t, tGeorge, tMic - 0.05), placed = t > tMic - 0.05;
      const armR = placed ? mix(goal, [0.4, 0.4], eo(seg(t, tMic + 0.2, tMic + 0.6))) : mix(HOLD, goal, eio(placing));
      const lean = LEAN * eio(placing) * (1 - eo(seg(t, tMic + 0.2, tMic + 0.6)));
      person(mx, my, ms, { ...GEORGE(), armR, lean, mood: t < tGeorge ? 'think' : placed ? 'wow' : 'smile', look: t < tGeorge ? -1 : 1, blink: blinkAt(t, [tC1 + 0.9]),
        hold: placed ? null : (hx, hy) => burrBall(hx + 4, hy - 24, 15, t) });
      if (placed) burrBall(stage[0], stage[1] - 8, 11, 0);
      if (t > tPull - 0.2 && t < tGeorge + 0.2) balloon('Hmm...', 170, 120, 270, 190, { size: 40, maxW: 220, thought: true, p: enter(t, tPull - 0.2, 0.25) });
    });
  } });
  slam(0.02); cue(t1941, 'pop', { gain: 0.4 }); cue(tAlps, 'sparkle', { gain: 0.4 });
  cue(tB1 - 0.05, 'whoosh'); slam(tB1 + 0.03); for (let i = 0; i < 6; i++) cue(tCov + i * 0.11, 'pop', { gain: 0.45 }); cue(tBurrs, 'boing', { gain: 0.45 });
  cue(tC1 - 0.05, 'whoosh'); slam(tC1 + 0.03); cue(tMic - 0.05, 'tock'); cue(tMic + 0.2, 'sparkle', { gain: 0.5 });

  // ═══════════════════ PAGE 2 · hooks, AHA, laughter, ten years ═══════════════════
  const tP2 = L(3) - 0.15, tHund = Wd('hundreds', 3), tHooks = Wd('hooks', 3), tGrab = Wd('grabbing', 3), tLoop = Wd('loop', 3);
  const tB2 = L(4) - 0.1, tClick = Wd('clicked', 4), tLoops = Wd('loops', 4);
  const tC2 = L(5) - 0.1, tLaugh = Wd('laughed', 5), tTen = Wd('ten', 5), tRight = Wd('right', 5);
  beat('P2A', tP2, [540, 390, 1.08], 'page turn · the burr magnified: hooks grow, fur loops drop onto them', true);
  beat('P2B', tB2, [540, 1030, 1.08], 'AHA: he jumps, bulb, the hook and loop strips press together');
  beat('P2C', tC2, [540, 1600, 1.08], 'weavers laugh (left), the calendar flips 1941 → 1951 (right)');
  pages.push({ at: tP2, draw(lt, t) {
    panel(40, 40, 1000, 700, enter(t, tP2 + 0.25, 0.3), (w, h) => {
      ctx.fillStyle = P.white; ctx.fillRect(0, 0, w, h);
      speedLines(w / 2 - 40, h / 2 + 10, P.ink, 70, 330, Math.floor(t * 12));
      const k = eob(enter(t, tP2 + 0.3, 0.45));
      ctx.save(); ctx.translate(w / 2 - 40, h / 2 + 10 + Math.sin(t * 2) * 6); ctx.scale(k * 1.15, k * 1.15);
      magnifier(0, 0, 250, () => { hooks(seg(t, tHund - 0.3, tHooks + 0.25)); loopsRow(-185, 9, seg(t, tGrab, tLoop + 0.1)); }); ctx.restore();
      sfx('ZOOM!', 820, 120, 110, -0.12, P.yellow, P.red, enter(t, tHund, 0.25), t);
      sfx('GRAB!', 170, 600, 70, 0.1, P.yellow, null, enter(t, tLoop + 0.05, 0.2), t);
      tag('x 30 ZOOM', 28, 28, { p: enter(t, tP2 + 0.5, 0.25) });
    });
    panel(40, 770, 1000, 520, enter(t, tB2, 0.3), (w, h) => {
      sunburst(260, 280, P.yellow, shade(P.yellow, -0.12), 18, t * 0.25, w, h);
      const jump = Math.sin(seg(t, tClick, tClick + 0.45) * Math.PI) * 60, up = eob(seg(t, tClick, tClick + 0.22));
      person(250, 640, 0.66, { ...GEORGE(), bob: jump, mood: t < tClick ? 'think' : t < tClick + 0.6 ? 'wow' : 'grin', armR: mix([2.4, 2.2], [3.0, 0.15], up), armL: [0.2 + up * 0.4, 0.3], look: t < tClick ? -1 : 0 });
      bulb(250, 110 - jump, 0.5, enter(t, tClick, 0.3), t);
      ctx.save(); ctx.translate(700, 330 + shake(t, tLoops, 6)); ctx.scale(0.62, 0.62); strips(0, 0, seg(t, tLoops - 0.45, tLoops)); ctx.restore();
      sfx('AHA!', 700, 120, 100, 0.08, P.yellow, P.red, enter(t, tClick, 0.25), t);
      if (t > tLoops) sfx('SNAP!', 900, 300, 54, -0.06, P.white, null, enter(t, tLoops, 0.2), t);
    });
    panel(40, 1320, 470, 560, enter(t, tC2, 0.3), (w, h) => {
      ctx.fillStyle = P.teal; ctx.fillRect(0, 0, w, h); halftone(0, 0, w, h, shade(P.teal, -0.3), 14, 3.4);
      const lg = t > tLaugh, j = lg ? Math.abs(Math.sin(t * 16)) * 8 : 0;
      person(140, 640, 0.56, { fem: true, hairStyle: 'bun', glasses: true, shirt: P.yellow, pants: P.brick, mood: lg ? 'laugh' : 'smile', bob: j, armR: lg ? [1.2, 1.6] : [0.15, 0.1] });
      person(340, 640, 0.58, { hairStyle: 'curly', skin: P.skin2, shirt: P.red, tie: false, mood: lg ? 'laugh' : 'smile', bob: j * 0.8, armL: lg ? [1.0, 1.4] : [0.15, 0.1] });
      if (lg) { laughLines(140, 640 - 0.56 * 560, t); laughLines(340, 640 - 0.58 * 560, t + 1); }
      balloon('HA! HA! HA!', w / 2, 90, 250, 200, { size: 40, maxW: 320, p: enter(t, tLaugh, 0.22) });
    });
    panel(540, 1320, 500, 560, enter(t, tC2 + 0.12, 0.3), (w, h) => {
      sunburst(w / 2, h / 2, P.paper, shade(P.paper, -0.08), 16, -t * 0.2, w, h);
      calendar(w / 2, h / 2 + 10, 1.05, 1941, 1951, seg(t, tTen - 0.1, tRight + 0.1), t);
      tag('10 YEARS LATER...', 20, h - 80, { size: 30, p: enter(t, tRight, 0.25) });
    });
  } });
  cue(tP2, 'whoosh', { gain: 0.9 }); cue(tP2 + 0.05, 'slide', { dur: 0.45, gain: 0.5 }); slam(tP2 + 0.28); cue(tHund, 'zip'); cue(tLoop + 0.05, 'plop');
  cue(tB2 - 0.05, 'whoosh'); slam(tB2 + 0.03); cue(tClick, 'sparkle'); cue(tLoops, 'stamp');
  cue(tC2 - 0.05, 'whoosh'); slam(tC2 + 0.03); cue(tLaugh, 'boing', { gain: 0.5 }); for (let i = 0; i < 8; i++) cue(tTen - 0.1 + i * ((tRight - tTen + 0.2) / 8), 'tock', { gain: 0.5 });

  // ═══════════════════ PAGE 3 · nylon, the name, today ═══════════════════
  const tP3 = L(6) - 0.15, tNylon = Wd('nylon', 6), tInfra = Wd('infrared', 6);
  const tB3 = L(7) - 0.1, tVelcro = Wd('velcro', 7), tVel = Wd('velours', 7), tCro = Wd('crochet', 7);
  const tC3 = L(8) - 0.1, tShoes = Wd('shoes', 8), tJack = Wd('jackets', 8), tNasa = Wd('nasa', 8);
  const tEnd = L(9) - 0.1, tWalk = Wd('walk', 9);
  beat('P3A', tP3, [540, 320, 1.08], 'page turn · nylon tape under the infrared lamp grows hooks', true);
  beat('P3B', tB3, [540, 890, 1.08], 'VELCRO: VELours + CROchet word cards slide together');
  beat('P3C', tC3, [540, 1530, 1.08], 'today: shoe strap closes, jacket, rocket');
  beat('P3D', tEnd, [540, 900, 0.9], 'pull back: the whole page, the dog trots in, THE END');
  pages.push({ at: tP3, draw(lt, t) {
    panel(40, 40, 1000, 560, enter(t, tP3 + 0.25, 0.3), (w, h) => {
      workshop(w, h);
      const on = enter(t, tInfra, 0.3);
      heatLamp(420, 250, 0.9, on * (0.85 + 0.15 * Math.sin(t * 20)));
      nylonTape(420, 440, 520, seg(t, tInfra + 0.1, tInfra + 1.3));
      person(850, 640, 0.66, { ...GEORGE(), mood: t < tInfra + 0.8 ? 'think' : 'grin', look: -1, armL: [0.3, 1.6], blink: blinkAt(t, [tP3 + 1.0]) });
      sfx('NYLON!', 180, 110, 64, -0.1, P.yellow, P.red, enter(t, tNylon, 0.22), t);
      sfx('FZZZT!', 640, 120, 56, 0.1, P.white, null, enter(t, tInfra + 0.1, 0.22), t);
    });
    panel(40, 630, 1000, 520, enter(t, tB3, 0.3), (w, h) => {
      ctx.fillStyle = P.yellow; ctx.fillRect(0, 0, w, h); halftone(0, 0, w, h, shade(P.yellow, -0.2), 14, 3.4);
      sfx('VELCRO', w / 2, 120, 120, -0.04, P.red, P.white, enter(t, tVelcro, 0.3), t);
      wordCard('VELOURS', 'velvet', 270, 350, P.white, enter(t, tVel, 0.35), [-500, 0], -0.3, 3);
      wordCard('CROCHET', 'hook', 730, 350, P.white, enter(t, tCro, 0.35), [500, 0], 0.3, 3);
      plus(w / 2, 350, 34, enter(t, tCro + 0.1, 0.25));
    });
    panel(40, 1180, 1000, 700, enter(t, tC3, 0.3), (w, h) => {
      sunburst(w / 2, h * 0.45, P.sky, shade(P.sky, 0.2), 20, t * 0.15, w, h);
      const pS = enter(t, tShoes, 0.3), pJ = enter(t, tJack, 0.3), pN = enter(t, tNasa, 0.3);
      if (pS > 0) { ctx.save(); ctx.translate(190, 300); ctx.scale(eob(pS), eob(pS)); shoe(0, 0, 0.9, seg(t, tShoes + 0.2, tShoes + 0.5)); ctx.restore(); tag('SHOES', 120, 380, { size: 32, p: pS }); }
      if (pJ > 0) { ctx.save(); ctx.translate(500, 270); ctx.scale(eob(pJ) * 0.85, eob(pJ) * 0.85); jacket(0, 0, 1); ctx.restore(); tag('JACKETS', 420, 380, { size: 32, p: pJ }); }
      if (pN > 0) { ctx.save(); ctx.translate(820, 240 - eo(seg(t, tNasa, tNasa + 3)) * 40); ctx.scale(eob(pN) * 0.7, eob(pN) * 0.7); rocket(0, 0, 1, t); ctx.restore(); tag('SPACE', 760, 380, { size: 32, p: pN }); }
      sfx('RRRIP!', 230, 120, 50, -0.1, P.white, null, enter(t, tShoes + 0.35, 0.2), t);
      // the dog trots in for the last line, burrs and all
      const run = seg(t, tEnd, tWalk + 0.3), dx = lerp(-260, 480, eo(run));
      if (run > 0) dog(dx, 660, 0.62, { walk: t * 12 * (1 - seg(t, tWalk + 0.2, tWalk + 0.3)), wag: t * 10, burrs: 1, hop: run < 1 ? Math.abs(Math.sin(t * 12)) * 10 : 0 });
    });
    theEnd(800, 1730, 0.9, enter(t, tWalk + 0.4, 0.35));
  } });
  cue(tP3, 'whoosh', { gain: 0.9 }); cue(tP3 + 0.05, 'slide', { dur: 0.45, gain: 0.5 }); slam(tP3 + 0.28); cue(tNylon, 'pop', { gain: 0.5 }); cue(tInfra, 'sizzle', { dur: 1.2, gain: 0.6 });
  cue(tB3 - 0.05, 'whoosh'); slam(tB3 + 0.03); cue(tVelcro, 'slam', { gain: 0.8 }); cue(tVel, 'whoosh', { gain: 0.6 }); cue(tCro, 'whoosh', { gain: 0.6 });
  cue(tC3 - 0.05, 'whoosh'); slam(tC3 + 0.03); cue(tShoes, 'pop'); cue(tShoes + 0.35, 'zip'); cue(tJack, 'pop'); cue(tNasa, 'pop'); cue(tNasa + 0.1, 'whoosh', { gain: 0.5 });
  cue(tEnd, 'slide', { dur: 0.8, gain: 0.5 }); cue(tWalk + 0.4, 'stamp');
  return { pages, beats, cues: CUES };
}
