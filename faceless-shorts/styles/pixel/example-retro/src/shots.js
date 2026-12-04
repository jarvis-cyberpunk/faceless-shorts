// THE DOG WALK THAT INVENTED VELCRO: the scene list (the only file that changes per video, with script.json).
// scenes: { id, at, in: 'iris' | 'dissolve' | 'cut', focus: [x, y] (low-res, where an iris closes / opens), note,
//           draw(lt, t) → paint the 180 x 320 world with the kit, over(lt, t) → crisp full-size text on top }.
// Low-res x × 6 = screen x. Keep the world above low-res y ~262 (the dialog box covers the bottom).
// Everything is keyed to the narration: L(i) line start, Le(i) line end, Wd(word, line) word start.
// Sound: cue(t, type, { gain, dur }) — types in STYLE.md. Every word gets a soft 'tock' (the typing blip) automatically.
import { P, S, LW, FEET, clamp, lerp, eo, eob, seg, enter, shake, rnd, blink, px, parts, circ, star, sparkles, person, dog, leash, burrsOn,
  MAN_SLOTS, bush, burr, house, desk, microscope, bulb, loom, strip, lamp, shoe, jacket, rocket, chest, bigHook, bigLoop,
  synth, room, scope, slots, pt, title, hud, popup, banner, bubble, bar } from './core/pixel.js';
import { L, Le, Wd, T } from './core/timing.js';

const SPEED = 26;                                         // walking scroll, low-res px per second
const walkF = (t, stop = 1e9) => (t < stop ? Math.floor(t * 6) % 2 : 0);
const count = (times, t, d = 0.1) => times.reduce((n, ti) => n + clamp((t - ti) / d), 0);   // how many have popped (fractional)
const GEORGE = () => ({ shirt: P.white, pants: P.blue, tie: true });   // the hero keeps one look all film
function bang(x, y, t, at) {   // a pixel "!" over someone's head
  if (t < at) return; const d = t - at < 0.12 ? -3 : 0;
  parts(x, y + d, 1, [[-2, -18, 4, 11, P.yellow], [-2, -5, 4, 4, P.yellow]]);
}
const full = (p) => [p[0] * S, p[1] * S];

export function buildShots() {
  const scenes = [], CUES = [];
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const scene = (o) => scenes.push(o);

  // ═══ 1 · THE ALPS, 1941: the title drops in, George and the dog walk, the world scrolls; they reach home ═══
  const t1941 = Wd('1941', 0), tAlps = Wd('alps', 0), tHome = Wd('home', 1);
  scene({ id: 'S1', at: 0, in: 'cut', focus: [128, 220], note: 'title, the walk (parallax scroll), home scrolls in',
    draw(lt, t) {
      const tt = Math.min(t, tHome), scroll = tt * SPEED, f = walkF(t, tHome);
      synth(t, scroll, { snow: true });
      house(150 + (tHome - tt) * SPEED * 1.0, FEET);
      const g = person(55, FEET, { ...GEORGE(), f, armF: 'hold', blink: blink(t + 0.3, 0.4) && t % 2.5 < 0.12 });
      const col = dog(128, FEET, { f, wag: blink(t, 8) });
      leash(g.hand, col);
    },
    over(lt, t) {
      if (t < L(1) - 0.3) { ctx_alpha(1 - seg(t, L(1) - 0.7, L(1) - 0.3)); title(['THE DOG WALK', 'THAT INVENTED', '*VELCRO'], 150, enter(t, 0.05, 0.6)); ctx_alpha(1); }
      hud('1941', 90, 470, { p: enter(t, t1941, 0.4), t, flash: true });
      hud('THE ALPS', 990, 470, { p: enter(t, tAlps, 0.4), t, flash: true, align: 'right' });
    } });
  cue(0.05, 'pop', { gain: 0.5 }); cue(t1941, 'pop', { gain: 0.4 }); cue(tAlps, 'pop', { gain: 0.4 }); cue(tHome - 0.05, 'thud', { gain: 0.4 });

  // ═══ 2 · BACK HOME: burrs pop onto both of them (+1s, a counter), the dog shakes, George plucks one off ═══
  const tIn = tHome + 0.15, tCov = Wd('covered', 1), tBurrs = Wd('burrs', 1), tPull = Wd('pull', 2), tGeorge = Wd('george', 2);
  const POPS = Array.from({ length: 12 }, (_, i) => ({ t: tCov - 0.1 + i * ((tBurrs + 0.25 - tCov) / 12), dog: i % 2 === 0 }));
  const dogTimes = POPS.filter((p) => p.dog).map((p) => p.t), manTimes = POPS.filter((p) => !p.dog).map((p) => p.t);
  scene({ id: 'S2', at: tIn, in: 'dissolve', focus: [90, 200], note: 'home: burrs pop on, BURRS x12, the dog shakes, George plucks one',
    draw(lt, t) {
      room(t);
      const pulled = t > tPull + 0.3, arm = t < tPull ? 'down' : t < tPull + 0.3 ? 'reach' : 'hold';
      const g = person(62, FEET, { ...GEORGE(), armF: arm, armB: t > tBurrs + 0.1 && t < tPull ? 'up' : 'down', mood: t < tCov ? 'smile' : t < tPull ? 'wow' : 'think' });
      burrsOn(62, FEET, 2, MAN_SLOTS, count(manTimes, t) - (pulled ? 1 : 0), false, pulled ? 1 : 0);
      if (pulled) burr(g.hand[0] - 1, g.hand[1] - 3);
      dog(128 + shake(t, tBurrs, 3, 0.5), FEET, { burrs: count(dogTimes, t), wag: blink(t, 6) });
      bang(62, g.head[1] - 4, t, tBurrs + 0.05);
    },
    over(lt, t) {
      const n = Math.round(count(POPS.map((p) => p.t), t, 0.001)) - (t > tPull + 0.3 ? 1 : 0);
      if (t > tCov - 0.1) hud(`BURRS x${Math.max(0, n)}`, 990, 470, { col: n ? P.green : P.white, align: 'right' });
      for (const p of POPS) popup('+1', (p.dog ? 128 : 62) * S, (FEET - 60) * S, (t - p.t) / 0.6);
    } });
  for (const p of POPS) cue(p.t, 'pop', { gain: 0.35 });
  cue(tBurrs + 0.05, 'boing', { gain: 0.5 }); cue(tPull + 0.15, 'plop', { gain: 0.4 });

  // ═══ 3 · GEORGE: a name plate pops over him; he sets the burr under the microscope ═══
  const tMic = Wd('microscope', 2), MX = 140, MY = 200;
  scene({ id: 'S3', at: tGeorge - 0.2, in: 'dissolve', focus: [MX, MY - 44], note: 'GEORGE name plate, the burr goes under the microscope',
    draw(lt, t) {
      room(t, { windowX: 30 });
      desk(96, MY, 80);
      microscope(MX, MY, 2);
      const g = person(60, FEET, { ...GEORGE(), armF: t < tMic + 0.5 ? 'hold' : 'point', mood: t > tMic ? 'wow' : 'smile', f: 0 });
      const k = seg(t, tMic, tMic + 0.45), bx = lerp(g.hand[0], MX - 2, eo(k)), by = lerp(g.hand[1] - 3, MY - 22, eo(k)) - Math.sin(k * Math.PI) * 26;
      burr(bx, by);
      if (k >= 1) sparkles(t, 3, 5, MX - 16, MY - 60, 32, 40);
    },
    over(lt, t) {
      const p = enter(t, tGeorge, 0.2);
      if (p > 0) { const [x, y] = full([60, FEET - 104]); ctx_box(x - 150, y - 36 - (p < 1 ? 12 : 0), 300, 72); pt('GEORGE', x, y - (p < 1 ? 12 : 0), 32, P.yellow, P.ink); }
    } });
  cue(tGeorge, 'pop', { gain: 0.45 }); cue(tMic, 'whoosh', { gain: 0.4 }); cue(tMic + 0.45, 'sparkle', { gain: 0.5 });

  // ═══ 4 · THE MICROSCOPE: iris in; hooks grow out of the burr; loops drop and get caught ═══
  const CX = 90, CY = 128, R = 72, HX = [-50, -30, -10, 10, 30, 50];
  const tHooks = Wd('hooks', 3), tGrab = Wd('grabbing', 3), tLoop = Wd('loop', 3);
  scene({ id: 'S4', at: L(3) - 0.1, in: 'iris', focus: [CX, CY], note: 'microscope view: hooks grow, loops caught',
    draw(lt, t) {
      scope(t, CX, CY, R);
      c_clip(CX, CY, R - 1, () => {
        HX.forEach((dx, i) => bigHook(CX + dx - 2, CY + 32, 34 + (i % 2) * 6, clamp((t - (tHooks - 0.6) - i * 0.08) / 0.45), P.burr));
        const k = eob(seg(t, tGrab - 0.1, tLoop + 0.2));
        if (k > 0) HX.forEach((dx, i) => { const y = lerp(CY - R - 20, CY - 6 - (i % 2) * 6, k); bigLoop(CX + dx + 2, y, P.pink, Math.max(0, y - 7 - (CY - R))); });
      });
      if (t > tLoop + 0.2) sparkles(t, 9, 8, 8, 20, 164, 230);
    },
    over(lt, t) { pt('ZOOM x100', 540, 1380, 32, P.white, P.ink); } });
  cue(L(3) - 0.45, 'whoosh', { gain: 0.5 }); HX.forEach((_, i) => cue(tHooks - 0.35 + i * 0.08, 'plop', { gain: 0.3 })); cue(tLoop + 0.1, 'zip', { gain: 0.6 });

  // ═══ 5 · AHA: a light bulb pops on over George; a hook tape and a loop tape click together ═══
  const tClick = Wd('clicked', 4), tH5 = Wd('hooks', 4), tL5 = Wd('loops', 4), tOther = Wd('other', 4);
  scene({ id: 'S5', at: L(4) - 0.1, in: 'dissolve', focus: [44, 140], note: 'the bulb, the two tapes meet: CLICK!',
    draw(lt, t) {
      room(t, { window: false });
      const on = t > tClick, s = shake(t, tL5 + 0.4, 2, 0.3);
      person(44, FEET, { ...GEORGE(), k: 3, armF: on ? 'up' : 'down', armB: on ? 'up' : 'down', mood: on ? 'wow' : 'think' });
      bulb(44, 104 + (on ? 0 : 6), on, t);
      if (on) sparkles(t, 21, 6, 20, 70, 50, 40);
      const hx = lerp(LW + 10, 86, eo(seg(t, tH5 - 0.1, tH5 + 0.35))), ly = lerp(-20, 152, eob(seg(t, tL5 - 0.05, tL5 + 0.4)));
      strip(hx + s, 160, 80, 'hook', P.burr);
      strip(86 + s, ly, 80, 'loop', P.pink);
    },
    over(lt, t) { const k = enter(t, tL5 + 0.4, 0.2); if (k > 0) { pt('CLICK!', 768, 840 - (k < 1 ? 18 : 0), 72, P.yellow); } } });
  cue(tClick, 'sparkle'); cue(tH5, 'slide', { gain: 0.4 }); cue(tL5, 'slide', { gain: 0.4 }); cue(tL5 + 0.4, 'zip', { gain: 0.6 });

  // ═══ 6 · THE WEAVERS LAUGH, then 10 YEARS loads ═══
  const tLaugh = Wd('laughed', 5), tTen = Wd('ten', 5);
  scene({ id: 'S6', at: L(5) - 0.1, in: 'dissolve', focus: [90, 200], note: 'weavers laugh HA HA!, 10 YEARS loading bar',
    draw(lt, t) {
      room(t, { windowX: 14 });
      loom(70, FEET - 2, P.pink); loom(124, FEET - 2, P.cyan);
      const lg = t > tLaugh, hop = (i) => (lg && t < tTen + 0.4 && blink(t + i * 0.1, 7) ? 2 : 0);
      person(36, FEET, { ...GEORGE(), mood: lg ? 'sad' : 'smile' });
      person(112, FEET - hop(0), { flip: true, shirt: P.orange, pants: P.woodD, hairStyle: 'bun', hair: P.hair3, skin: P.skin2, mood: lg ? 'laugh' : 'smile', tie: false });
      person(160, FEET - hop(1), { flip: true, shirt: P.violet, pants: P.blue, hairStyle: 'bald', hair: P.hair2, glasses: true, mood: lg ? 'laugh' : 'smile', tie: false });
    },
    over(lt, t) {
      const a = enter(t, tLaugh, 0.15), b = enter(t, tLaugh + 0.3, 0.15);
      if (t < tTen + 0.4) { bubble('HA HA!', 720, 1000, a, { right: true }); bubble('HA!', 940, 880, b, { right: true }); }
      const k = seg(t, tTen, Le(5) + 0.3);
      if (t > tTen - 0.1) { bar(150, 330, 780, k, 'LOADING', t); pt(String(1941 + Math.floor(k * 10)), 540, 520, 72, P.yellow); }
    } });
  cue(tLaugh, 'boing', { gain: 0.4 }); cue(tLaugh + 0.3, 'boing', { gain: 0.3 });
  for (let i = 0; i < 10; i++) cue(lerp(tTen, Le(5) + 0.3, i / 10), 'tock', { gain: 0.25 });

  // ═══ 7 · NYLON under the infrared lamp: a flat tape grows hooks ═══
  const tNylon = Wd('nylon', 6), tIR = Wd('infrared', 6);
  scene({ id: 'S7', at: L(6) - 0.1, in: 'dissolve', focus: [112, 190], note: 'NEW ITEM: NYLON, the lamp switches on, hooks form',
    draw(lt, t) {
      room(t, { window: false });
      desk(70, 204, 100);
      const on = t > tIR, k = seg(t, tIR + 0.1, Le(6) + 0.2);
      lamp(118, 120, on, t);
      strip(80, 196, 76, 'flat', P.white);
      if (k > 0) strip(80, 196, Math.max(4, Math.round(76 * k)), 'hook', P.white);
      person(40, FEET, { ...GEORGE(), armF: t > tNylon ? 'point' : 'down', mood: on ? 'wow' : 'think' });
    },
    over(lt, t) { banner('NEW ITEM:', 'NYLON', 540, 540, enter(t, tNylon, 0.3), t); } });
  cue(tNylon, 'pop', { gain: 0.5 }); cue(tIR, 'sizzle', { gain: 0.5, dur: 1.4 });

  // ═══ 8 · ITEM GET! VELCRO: a chest opens; the name splits into VELOURS + CROCHET ═══
  const tCalled = Wd('called', 7), tVel = Wd('velcro', 7), tVs = Wd('velours', 7), tCr = Wd('crochet', 7), tVv = Wd('velvet', 7), tHk = Wd('hook', 7);
  scene({ id: 'S8', at: L(7) - 0.1, in: 'iris', focus: [90, 190], note: 'chest opens, ITEM GET! VELCRO, VELOURS + CROCHET',
    draw(lt, t) {
      px(0, 0, LW, 320, P.night); for (let i = 0; i < 50; i++) if (blink(t + rnd(i) * 3, 1.5)) px(rnd(i + 1) * LW, rnd(i + 2) * 250, 1, 1, P.star[i % 2]);
      const open = eo(seg(t, tCalled, tVel));
      chest(90, 205, open, t);
      if (open > 0) { const y = lerp(196, 150, eob(seg(t, tVel - 0.2, tVel + 0.3))); strip(60, y, 60, 'hook', P.burr); strip(60, y - 6, 60, 'loop', P.pink); }
      if (t > tVel) sparkles(t, 33, 10, 20, 100, 140, 110);
    },
    over(lt, t) {
      banner('ITEM GET!', 'VELCRO', 540, 420, enter(t, tVel, 0.3), t);
      card('VELOURS', 'VELVET', 300, 1380, enter(t, tVs, 0.2), enter(t, tVv, 0.2));
      card('CROCHET', 'HOOK', 780, 1380, enter(t, tCr, 0.2), enter(t, tHk, 0.2));
      if (t > tCr) pt('+', 540, 1380, 48, P.white, P.ink);
    } });
  cue(L(7) - 0.45, 'whoosh', { gain: 0.5 }); cue(tCalled, 'zip', { gain: 0.4 }); cue(tVel, 'sparkle'); cue(tVs, 'pop', { gain: 0.4 }); cue(tCr, 'pop', { gain: 0.4 });

  // ═══ 9 · INVENTORY: shoes, a jacket, a NASA rocket drop into the slots ═══
  const tShoe = Wd('shoes', 8), tJack = Wd('jackets', 8), tNasa = Wd('nasa', 8), tSpace = Wd('space', 8);
  const SL = (i) => [24 + (i % 3) * 48 + 20, 110 + Math.floor(i / 3) * 48 + 32];
  scene({ id: 'S9', at: L(8) - 0.1, in: 'dissolve', focus: [90, 140], note: 'inventory screen: SHOES, JACKET, NASA',
    draw(lt, t) {
      const sel = t > tSpace ? 2 : t > tJack ? 1 : t > tShoe ? 0 : -1;
      slots(t, 24, 110, 3, 2, 40, 8, sel);
      const drop = (at) => Math.round(-12 * (1 - eob(enter(t, at, 0.25))));
      if (t > tShoe) { const [x, y] = SL(0); shoe(x, y - 4 + drop(tShoe), 2); }
      if (t > tJack) { const [x, y] = SL(1); jacket(x, y + drop(tJack), 2); }
      if (t > tNasa) { const [x, y] = SL(2); rocket(x, y + 4 + drop(tNasa), 1.5, t); }
      for (let i = 3; i < 6; i++) { const [x, y] = SL(i); if (blink(t + i, 1)) px(x - 1, y - 12, 2, 2, P.grey); }
    },
    over(lt, t) {
      pt('INVENTORY', 540, 470, 48, P.white);
      const lab = [['SHOES', tShoe], ['JACKET', tJack], ['NASA', tNasa]];
      lab.forEach(([s, at], i) => { if (t > at) pt(s, SL(i)[0] * S, (SL(i)[1] + 14) * S, 24, P.yellow, P.ink); });
    } });
  cue(tShoe, 'plop', { gain: 0.5 }); cue(tJack, 'plop', { gain: 0.5 }); cue(tNasa, 'plop', { gain: 0.5 }); cue(tSpace, 'sparkle', { gain: 0.4 });

  // ═══ 10 · THE END: back on the road, one muddy dog; GAME CLEAR! ═══
  const tMud = Wd('muddy', 9), tEnd = Le(9) + 0.25;
  scene({ id: 'S10', at: L(9) - 0.1, in: 'iris', focus: [92, 220], note: 'walk off into the sunset, muddy dog, GAME CLEAR!',
    draw(lt, t) {
      const scroll = (t - L(9)) * SPEED, f = walkF(t);
      synth(t, scroll + 400, { snow: true });
      const g = person(55, FEET, { ...GEORGE(), f, armF: 'hold' });
      const col = dog(128, FEET, { f, wag: blink(t, 8), mud: t > tMud, burrs: t > tMud ? 3 : 0 });
      leash(g.hand, col);
      if (t > tEnd) sparkles(t, 55, 14, 6, 10, 168, 160);
    },
    over(lt, t) {
      banner('THE END', 'GAME CLEAR!', 540, 470, enter(t, tEnd, 0.35), t);
      if (t > Le(9) + 0.9 && blink(t, 2)) pt('PRESS START', 540, 1730, 40, P.white, P.ink);
    } });
  cue(tMud, 'plop', { gain: 0.4 }); cue(tEnd, 'sparkle'); cue(tEnd + 0.1, 'stamp', { gain: 0.5 });

  // the typing blip: one soft tock per spoken word
  for (const w of T.words) CUES.push({ t: +w.s.toFixed(3), type: 'tock', gain: 0.08 });
  return { scenes, cues: CUES };
}

// small helpers that touch the full-size canvas
import { ctx } from './core/pixel.js';
function ctx_alpha(a) { ctx.globalAlpha = clamp(a); }
function ctx_box(x, y, w, h) { ctx.fillStyle = P.ink; ctx.fillRect(x - 6, y - 6, w + 12, h + 12); ctx.fillStyle = P.box; ctx.fillRect(x, y, w, h); ctx.strokeStyle = P.boxRim; ctx.lineWidth = 6; ctx.strokeRect(x + 6, y + 6, w - 12, h - 12); }
function card(word, meaning, x, y, p, q) {   // a word card that pops in; its meaning appears underneath
  if (p <= 0) return; const s = Math.round(eob(p) * 4) / 4; ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx_box(-200, -48, 400, 96); pt(word, 0, 0, 36, P.yellow, P.ink); ctx.restore();
  if (q > 0) pt('= ' + meaning, x, y + 100 - (q < 1 ? 12 : 0), 28, P.white, P.ink);
}
import { c } from './core/pixel.js';
function c_clip(cx, cy, r, fn) { c.save(); c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2); c.clip(); fn(); c.restore(); }
