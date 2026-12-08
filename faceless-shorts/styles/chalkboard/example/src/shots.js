// WHY HOT TEA GOES COLD SO FAST: the per-video file.
// Eight boards. Each drawing draws itself in chalk on its words (Wd); the duster wipes the board between scenes.
// job(t0, dur) books a drawing's time and its chalk sound; sk(parts, x, y, s, ...J) draws it.
import { Wd, T } from './core/timing.js';
import { PI, TAU, clamp, lerp, eo, eio, prog, rnd, sk, write, arrow, pts, lib } from './core/kit.js';

export function setup() {
  const A = {}; const w = (k, word, line) => (A[k] = Wd(word, line));
  w('tea0', 'tea', 0); w('cold', 'cold', 0);
  w('tiny', 'tiny', 1); w('bits', 'bits', 1); w('still', 'still', 1); w('hotter', 'hotter', 2); w('faster', 'faster', 2); w('jiggle', 'jiggle', 2);
  w('jump', 'jump', 3); w('top', 'top', 3); w('steam3', 'steam', 3); w('leaves', 'leaves', 4); w('takes', 'takes', 4); w('heat4', 'heat', 4); w('away4', 'away', 4);
  w('cup5', 'cup', 5); w('leaks', 'leaks', 5); w('air5', 'air', 5); w('hands', 'hands', 5);
  w('blow', 'blow', 6); w('push', 'push', 6); w('warm', 'warm', 6); w('away6', 'away', 6); w('more7', 'more', 7); w('steam7', 'steam', 7); w('escape', 'escape', 7);
  w('saucer', 'saucer', 8); w('cools', 'cools', 8); w('faster8', 'faster', 8); w('surface', 'surface', 9); w('steam9', 'steam', 9);
  w('hot10', 'hot', 10); w('put', 'put', 10); w('lid', 'lid', 10); w('out', 'out', 11); w('heat11', 'heat', 11); w('stays', 'stays', 11);
  w('drink', 'drink', 12); w('now', 'now', 12); w('waits', 'waits', 12); w('one', 'one', 12);

  const cues = [], shots = [];
  /** book a drawing: [t0, dur] for sk(), and the chalk sound on the board while it draws */
  const job = (t0, dur, gain = 1) => { cues.push({ t: t0, type: 'draw', dur: Math.max(0.15, dur), gain }); return [t0, dur]; };
  const cue = (t, type, o = {}) => cues.push({ t, type, ...o });
  const steam = (x, y, s, h, n, t, o = {}) => sk(lib.steam(h, t * 2.2 + (o.ph || 0), n, o.lean || 0), x, y, s, o.t0 ?? 0, o.dur ?? 0, { tool: false, alpha: o.alpha ?? 0.85 });

  // scene starts (the duster runs in the 0.7 s before each)
  const S1 = 3.4, S2 = 9.3, S3 = 16.05, S4 = 19.95, S5 = 25.55, S6 = 30.4, S7 = 35.75;
  for (const s of [S1, S2, S3, S4, S5, S6, S7]) cue(s - 0.7, 'erase', { dur: 0.7 });

  // ═══ 0: the title; a teapot pours tea into a clay cup ═══
  const J0 = { t1: job(0.1, 0.5), t2: job(0.62, 0.42), pot: job(1.06, 0.55), cup: job(1.62, 0.42), pour: job(2.05, 0.18) };
  cue(2.1, 'bubbles', { dur: 1.0, gain: 0.5 });
  function s0(t) {
    write('WHY DOES TEA', 540, 200, 100, ...J0.t1); write('GO COLD?', 540, 315, 112, ...J0.t2, { role: 'yellow' });
    sk(lib.teapot(), 700, 800, 1.1, ...J0.pot, { rot: -0.45 });
    const lv = lerp(0.1, 0.85, eio(prog(t, 2.1, 1.1)));
    sk(lib.cup(lv), 409, 1330, 1.25, ...J0.cup);
    if (t > J0.pour[0]) { const top = 742, bot = 1330 + lerp(-30, -186, lv) * 1.25; sk(lib.stream(bot - top, t * 9), 409, top, 1, ...J0.pour, { tool: false }); }
    if (t > 2.5) steam(409, 1330 + lerp(-30, -186, lv) * 1.25, 1, 170, 3, t, { t0: 2.5, dur: 0.4 });
  }
  const c0 = [[0, [540, 960, 1.0]]];

  // ═══ 1: inside the tea: tiny bits that never sit still; hotter → they jiggle faster ═══
  const ZC = [620, 960], ZR = 300, BITS = Array.from({ length: 16 }, (_, i) => { const a = rnd(i + 1) * TAU, r = Math.sqrt(rnd(i + 30)) * (ZR - 60); return [ZC[0] + Math.cos(a) * r, ZC[1] + Math.sin(a) * r]; });
  const J1 = { cup: job(S1, 0.45), zoom: job(S1 + 0.45, 0.55), bits: job(A.tiny - 0.25, 0.7), bitsL: job(A.bits + 0.05, 0.4), thermo: job(A.hotter - 0.2, 0.5), fast: job(A.faster - 0.05, 0.4) };
  cue(A.tiny, 'pop', { gain: 0.5 }); cue(A.faster, 'sparkle', { gain: 0.6 });
  function s1(t) {
    sk(lib.cup(0.85), 230, 760, 0.75, ...J1.cup);
    sk([{ s: pts.ell(230, 630, 34, 34) }, { s: [[252, 604], [ZC[0] - 200, ZC[1] - 224]], w: 0.6 }, { s: [[244, 660], [ZC[0] - 200, ZC[1] + 224]], w: 0.6 }, { s: pts.ell(ZC[0], ZC[1], ZR, ZR) }], 0, 0, 1, ...J1.zoom);
    sk([{ f: pts.ell(ZC[0], ZC[1], ZR - 6, ZR - 6), role: 'tea', solid: true, flat: true }], 0, 0, 1, J1.zoom[0] + 0.3, 0.3, { tool: false, alpha: 0.22 });
    const heat = eio(prog(t, A.hotter, A.faster - A.hotter + 0.3)), amp = lerp(7, 24, heat), sp = lerp(9, 24, heat);
    BITS.forEach(([x, y], n) => sk(lib.bit(22), x + Math.sin(t * sp + n * 1.7) * amp, y + Math.cos(t * sp * 1.13 + n * 2.3) * amp, 1, J1.bits[0] + n * 0.035, 0.15, { tool: n === 0 }));
    write('tiny bits', 620, 1330, 62, ...J1.bitsL, { role: 'blue' });
    sk(lib.thermo(lerp(0.35, 0.9, heat)), 930, 1250, 0.75, ...J1.thermo);
    write('FASTER!', 620, 600, 84, ...J1.fast, { role: 'yellow' });
  }
  const c1 = [[S1, [540, 960, 1.0]], [A.tiny + 0.3, [620, 960, 1.12]], [A.hotter - 0.2, [600, 940, 1.04]]];

  // ═══ 2: the fastest jump out of the top as steam; each one takes heat away ═══
  const CB = [540, 1380], CS = 1.7, SURF2 = CB[1] + lerp(-30, -186, 0.85) * CS;
  const IN = Array.from({ length: 12 }, (_, i) => { const row = Math.floor(i / 4), col = i % 4, y = SURF2 + 60 + row * 62, half = lerp(150, 100, (y - SURF2) / (CB[1] - SURF2)); return [CB[0] + lerp(-half + 40, half - 40, col / 3) + (row % 2) * 18, y]; });
  const JUMP = [[480, SURF2], [545, SURF2 - 4], [612, SURF2]];
  const J2 = { cup: job(S2, 0.5), bits: job(S2 + 0.5, 0.6), steamL: job(A.steam3 - 0.1, 0.35), thermo: job(A.leaves - 0.2, 0.4), arrows: job(A.takes - 0.1, 0.5), heat: job(A.heat4 - 0.1, 0.35) };
  JUMP.forEach((_, i) => cue(A.jump + i * 0.12, 'whoosh', { gain: 0.35 }));
  function s2(t) {
    sk(lib.cup(0.85), CB[0], CB[1], CS, ...J2.cup);
    IN.forEach(([x, y], n) => sk(lib.bit(20), x + Math.sin(t * 20 + n * 1.9) * 10, y + Math.cos(t * 22 + n * 2.7) * 8, 1, J2.bits[0] + n * 0.04, 0.15, { tool: n === 0 }));
    JUMP.forEach(([x, y], i) => { const t0 = A.jump + i * 0.12, k = eo(prog(t, t0, 0.7));
      if (t < J2.bits[0] + 0.5) return; sk(lib.bit(20), x + Math.sin(k * 5 + i) * 20, lerp(y, 780, k), 1, 0, 0, { tool: false, alpha: 1 - prog(t, t0 + 0.6, 0.4) });
      if (t > t0 + 0.5) steam(x, 960, 1, 260, 1, t, { ph: i * 2, t0: t0 + 0.5, dur: 0.5 }); });
    write('steam', 820, 760, 64, ...J2.steamL);
    const drop = eio(prog(t, A.heat4, 1.2));
    sk(lib.thermo(lerp(0.85, 0.6, drop)), 900, 1370, 0.7, ...J2.thermo);
    sk([...arrow([475, 990], [430, 700], 26, 0.12), ...arrow([545, 985], [545, 680], 26, 0), ...arrow([615, 990], [660, 700], 26, -0.12)].map((p) => ({ ...p, role: 'red' })), 0, 0, 1, ...J2.arrows);
    write('HEAT', 545, 600, 100, ...J2.heat, { role: 'red' });
  }
  const c2 = [[S2, [540, 1150, 1.1]], [A.jump - 0.1, [540, 980, 1.0]]];

  // ═══ 3: the cup leaks heat too, into the air and into your hands ═══
  const J3 = { cup: job(S3, 0.5), leaks: job(A.leaks - 0.1, 0.7), air: job(A.air5 - 0.15, 0.3), handL: job(A.hands - 0.55, 0.25), handR: job(A.hands - 0.3, 0.25), into: job(A.hands - 0.05, 0.3) };
  function s3(t) {
    sk(lib.cup(0.85), 540, 1260, 1.5, ...J3.cup); steam(540, 1260 + lerp(-30, -186, 0.85) * 1.5, 1, 220, 3, t, { t0: S3 + 0.4, dur: 0.4 });
    const red = (P) => P.map((p) => ({ ...p, role: 'red' }));
    sk(red([...arrow([380, 1110], [170, 990], 26, -0.15), ...arrow([700, 1110], [910, 990], 26, 0.15), ...arrow([430, 930], [330, 690], 26, 0.1), ...arrow([650, 930], [750, 690], 26, -0.1)]), 0, 0, 1, ...J3.leaks);
    write('air', 200, 890, 66, ...J3.air, { role: 'blue' }); write('air', 880, 890, 66, J3.air[0] + 0.15, 0.25, { role: 'blue', tool: false });
    sk(lib.hand(), 415, 1200, 1, ...J3.handL); sk(lib.hand(), 665, 1200, 1, ...J3.handR, { flip: true });
    sk(red([...arrow([400, 1290], [300, 1330], 20, 0), ...arrow([680, 1290], [780, 1330], 20, 0)]), 0, 0, 1, ...J3.into);
  }
  const c3 = [[S3, [540, 1000, 1.0]], [A.hands - 0.7, [540, 1090, 1.08]]];

  // ═══ 4: blowing pushes the warm wet air away, so more steam escapes ═══
  const CUP4 = [760, 1300], SURF4 = CUP4[1] + lerp(-30, -186, 0.85) * 1.3;
  const J4 = { face: job(S4, 0.5), cup: job(S4 + 0.5, 0.4), wind: job(S4 + 0.95, 0.4), warm: job(A.warm - 0.1, 0.55), away: job(A.away6 - 0.15, 0.3), more: job(A.steam7 - 0.2, 0.45) };
  cue(A.blow + 0.05, 'whoosh', { gain: 0.5 }); cue(A.push, 'whoosh', { gain: 0.4 });
  function s4(t) {
    sk(lib.face('blow'), 245, 820, 1.1, ...J4.face);
    sk(lib.cup(0.85), CUP4[0], CUP4[1], 1.3, ...J4.cup);
    const W3 = [0, 1, 2].map((i) => pts.curve([[330, 880 + i * 30], [480, 900 + i * 34], [640, 980 + i * 30]], 8));
    sk(W3.map((P) => ({ s: P, role: 'water', w: 0.8 })), 0, 0, 1, ...J4.wind);
    if (t > J4.wind[0] + J4.wind[1]) W3.forEach((P, i) => { const k = ((t * 1.4 + i * 0.33) % 1), j = Math.floor(k * (P.length - 4)); sk([{ s: P.slice(j, j + 4), role: 'white', w: 1.3 }], 0, 0, 1, 0, 0, { tool: false, alpha: 0.8 }); });
    const lean = lerp(0, 0.9, eio(prog(t, A.push, 0.8)));
    if (t > J4.cup[0] + 0.3) steam(CUP4[0], SURF4, 1, 240, 3, t, { lean, t0: J4.cup[0] + 0.3, dur: 0.4 });
    write('warm wet air', 820, 700, 52, ...J4.warm, { role: 'blue' }); sk(arrow([690, 765], [985, 750], 24, -0.04), 0, 0, 1, ...J4.away);
    if (t > A.more7) for (let i = 0; i < 6; i++) { const k = ((t - A.more7) * 0.9 + i / 6) % 1; sk(lib.bit(16), CUP4[0] - 60 + i * 24 + k * 120, SURF4 - k * 300, 1, 0, 0, { tool: false, alpha: Math.sin(k * PI) }); }
    write('MORE STEAM!', 560, 480, 84, ...J4.more, { role: 'yellow' });
  }
  const c4 = [[S4, [540, 960, 1.0]]];

  // ═══ 5: a saucer cools it faster: more surface, more steam ═══
  const J5 = { cup: job(S5, 0.4), saucer: job(A.saucer - 0.3, 0.45), th1: job(A.cools - 0.2, 0.25), th2: job(A.cools + 0.05, 0.25), fast: job(A.faster8 - 0.1, 0.35), surf: job(A.surface - 0.2, 0.35), more: job(A.steam9 - 0.25, 0.4) };
  cue(A.faster8, 'sparkle', { gain: 0.5 });
  function s5(t) {
    sk(lib.cup(0.85), 290, 1060, 1.0, ...J5.cup); steam(290, 1060 + lerp(-30, -186, 0.85), 1, 190, 3, t, { t0: S5 + 0.35, dur: 0.4 });
    sk(lib.saucer(), 720, 1060, 1.0, ...J5.saucer);
    steam(720, 1050, 1, 210, 8, t, { t0: J5.saucer[0] + 0.45, dur: 0.4 });
    if (t > J5.more[0]) steam(720, 1040, 1, 260, 7, t, { ph: 1.3, t0: J5.more[0], dur: J5.more[1] });
    const k = prog(t, A.faster8, 2.4);
    sk(lib.thermo(lerp(0.8, 0.66, k)), 290, 1430, 0.6, ...J5.th1); sk(lib.thermo(lerp(0.8, 0.38, k)), 720, 1430, 0.6, ...J5.th2);
    write('faster!', 720, 700, 72, ...J5.fast, { role: 'yellow' });
    const a = arrow([560, 1135], [880, 1135], 22, 0), b = arrow([880, 1135], [560, 1135], 22, 0);
    sk([...a, b[1]].map((p) => ({ ...p, role: 'yellow' })), 0, 0, 1, ...J5.surf); write('surface', 720, 1185, 48, J5.surf[0] + 0.2, 0.25, { role: 'yellow', tool: false });
  }
  const c5 = [[S5, [520, 1000, 1.0]], [A.surface - 0.9, [520, 1000, 1.0]], [A.surface - 0.3, [600, 1080, 1.07]], [A.steam9 - 0.2, [540, 1000, 1.0]]];

  // ═══ 6: a lid: the steam can't get out, so the heat stays in ═══
  const RIM6 = 1300 - 190 * 1.5;
  const J6 = { cup: job(S6, 0.45), thermo: job(A.hot10 - 0.25, 0.4), lid: job(A.put - 0.15, 0.4), cross: job(A.out - 0.15, 0.3), stays: job(A.heat11 - 0.15, 0.5), check: job(A.stays + 0.3, 0.25) };
  cue(A.lid + 0.3, 'thud', { gain: 0.6 }); cue(A.stays + 0.3, 'scribble', { gain: 0.5 });
  function s6(t) {
    sk(lib.cup(0.85), 480, 1300, 1.5, ...J6.cup);
    const shut = prog(t, A.lid + 0.3, 0.3);
    if (t > S6 + 0.35 && shut < 1) steam(480, 1300 + lerp(-30, -186, 0.85) * 1.5, 1, 240, 3, t, { t0: S6 + 0.35, dur: 0.4, alpha: 0.85 * (1 - shut) });
    sk(lib.thermo(0.85), 870, 1300, 0.8, ...J6.thermo);
    const ly = lerp(640, RIM6, eo(prog(t, A.lid, 0.3)));
    sk(lib.lid(), 480, ly, 1.5, ...J6.lid);
    if (t > A.out - 0.6) { steam(480, RIM6 - 60, 1, 130, 1, t, { t0: A.out - 0.6, dur: 0.3, alpha: 0.6 }); sk(lib.cross(), 480, RIM6 - 130, 1.3, ...J6.cross); }
    write('HEAT STAYS IN', 540, 560, 84, ...J6.stays, { role: 'yellow' });
    sk(lib.check(), 870, 960, 1.2, ...J6.check);
  }
  const c6 = [[S6, [540, 980, 1.0]]];

  // ═══ 7: just drink it now: TEA WAITS FOR NO ONE ═══
  const J7 = { cup: job(S7, 0.4), drink: job(A.drink - 0.05, 0.5), clock: job(A.now + 0.1, 0.4), t1: job(A.waits - 0.1, 0.45), t2: job(A.one - 0.4, 0.5) };
  cue(A.now + 0.6, 'tock', { gain: 0.5 }); cue(A.now + 1.6, 'tock', { gain: 0.5 });
  function s7(t) {
    sk(lib.cup(0.85), 540, 1150, 1.45, ...J7.cup); steam(540, 1150 + lerp(-30, -186, 0.85) * 1.45, 1, 240, 3, t, { t0: S7 + 0.35, dur: 0.4 });
    write('drink it now!', 540, 1265, 72, ...J7.drink, { role: 'yellow' });
    sk(lib.clock(80, (t - A.now) * 0.35), 850, 780, 1, ...J7.clock);
    write('TEA WAITS', 540, 330, 110, ...J7.t1); write('FOR NO ONE', 540, 450, 110, ...J7.t2, { role: 'yellow' });
  }
  const c7 = [[S7, [540, 960, 1.0]]];

  const SC = [{ at: 0, cam: c0, draw: s0 }, { at: S1, cam: c1, draw: s1 }, { at: S2, cam: c2, draw: s2 }, { at: S3, cam: c3, draw: s3 }, { at: S4, cam: c4, draw: s4 }, { at: S5, cam: c5, draw: s5 }, { at: S6, cam: c6, draw: s6 }, { at: S7, cam: c7, draw: s7 }];
  const notes = ['title; a teapot pours tea into a clay cup', 'inside the tea: tiny bits; hotter → they jiggle faster', 'the fastest jump out as steam; each takes heat away',
    'the cup leaks heat into the air and your hands', 'blowing pushes the wet air away; more steam escapes', 'a saucer: more surface, more steam, cools faster', 'a lid: the steam can\'t get out, the heat stays in', 'drink it now: TEA WAITS FOR NO ONE'];
  SC.forEach((s, i) => shots.push({ id: `s${i}`, at: s.at, end: i < SC.length - 1 ? SC[i + 1].at : T.dur, note: notes[i] }));
  void clamp;
  return { SC, shots, cues };
}
