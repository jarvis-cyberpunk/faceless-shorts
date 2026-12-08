// WHY ONIONS MAKE YOU CRY: the per-video file.
// Seven boards. Each drawing draws itself with the marker on its words (Wd); the eraser wipes the board between
// scenes. job(t0, dur) books a drawing's time and its marker sound; sk(parts, x, y, s, ...J) draws it.
import { L, Wd, T } from './core/timing.js';
import { ctx, W, PI, TAU, clamp, lerp, eo, eio, eob, prog, win, rnd, sk, write, arrow, pts, lib } from './core/kit.js';

export function setup() {
  const A = {}; const w = (k, word, line) => (A[k] = Wd(word, line));
  w('onion0', 'onion', 0); w('cry0', 'cry', 0); w('sadness', 'sadness', 1); w('chemistry', 'chemistry', 2); w('trap', 'trap', 2);
  w('packed', 'packed', 3); w('cells3', 'cells', 3); w('water', 'water', 3); w('balloons', 'balloons', 3);
  w('sulfur', 'sulfur', 4); w('kept', 'kept', 4); w('apart', 'apart', 4); w('enzyme', 'enzyme', 4);
  w('knife5', 'knife', 5); w('breaks', 'breaks', 5); w('cells5', 'cells', 5); w('two', 'two', 5); w('meet', 'meet', 5);
  w('gas6', 'gas', 6); w('floats', 'floats', 6); w('straight', 'straight', 6); w('eyes6', 'eyes', 6);
  w('touches', 'touches', 7); w('nerves', 'nerves', 7); w('eye7', 'eye', 7); w('shouts', 'shouts', 7); w('irritant', 'irritant', 7);
  w('tear', 'tear', 8); w('glands', 'glands', 8); w('flood', 'flood', 8); w('wash', 'wash', 8); w('away', 'away', 8);
  w('why9', 'why', 9); w('this', 'this', 9); w('stop', 'stop', 9); w('animals', 'animals', 9); w('eating', 'eating', 9);
  w('fewer10', 'fewer', 10); w('tears10', 'tears', 10); w('chill', 'chill', 10); w('half', 'half', 10); w('hour', 'hour', 10);
  w('sharp', 'sharp', 11); w('knife11', 'knife', 11); w('crushed', 'crushed', 11);
  w('onion12', 'onion', 12); w('cry12', 'cry', 12); w('remember', 'remember', 12); w('started', 'started', 12); w('fight', 'fight', 12);

  const cues = [], shots = [];
  /** book a drawing: [t0, dur] for sk(), and the marker sound on the board while it draws */
  const job = (t0, dur, gain = 1) => { cues.push({ t: t0, type: 'draw', dur: Math.max(0.15, dur), gain }); return [t0, dur]; };
  const cue = (t, type, o = {}) => cues.push({ t, type, ...o });

  // scene starts (the eraser runs in the 0.7 s before each)
  const S1 = 7.1, S2 = 15.45, S3 = 23.0, S4 = 30.0, S5 = 34.1, S6 = 40.9;
  for (const s of [S1, S2, S3, S4, S5, S6]) cue(s - 0.7, 'erase', { dur: 0.7 });

  // ═══ 0: the title, an onion, a crying face; not sadness, chemistry, a trap ═══
  const J0 = { t1: job(0.12, 0.7), t2: job(0.75, 0.65), onion: job(1.42, 0.8), face: job(2.22, 0.7), sad: job(3.2, 0.45), x: job(3.75, 0.3), flask: job(4.5, 0.75), chem: job(4.95, 0.5), trap: job(5.62, 0.42), ring: job(6.05, 0.3) };
  cue(J0.x[0], 'scribble'); cue(5.8, 'pop');
  function s0(t) {
    write('WHY ONIONS', 540, 200, 104, ...J0.t1); write('MAKE YOU CRY', 540, 316, 104, ...J0.t2, { role: 'red' });
    sk(lib.onion(), 300, 930, 1.15, ...J0.onion);
    sk(lib.face('cry'), 770, 690, 0.95, ...J0.face);
    if (t > J0.face[0] + J0.face[1]) for (const [i, ex] of [[0, 730], [1, 810]]) { const k = ((t - 2.9 + i * 0.4) % 1.1) / 1.1; sk(lib.tear(13), ex, 700 + k * 150, 1, 0, 0, { alpha: 1 - k * k, tool: false }); }
    write('sadness?', 770, 905, 64, ...J0.sad); sk([...lib.cross()], 770, 770, 3.4, ...J0.x);
    sk([...lib.flask(0.45, 'green'), { dot: [-20, -60, 9], role: 'green' }, { dot: [18, -90, 7], role: 'green' }], 300, 1290, 1.05, ...J0.flask);
    for (let i = 0; i < 4; i++) { const k = ((t - 5.2 + i * 0.3) % 1.2) / 1.2; if (t > 5.2) sk([{ s: pts.ell(0, 0, 9, 9) }], 300 + Math.sin(k * 7 + i) * 14, 1050 - k * 120, 1, 0, 0, { alpha: 1 - k, tool: false }); }
    write('chemistry', 300, 1365, 56, ...J0.chem);
    write('TRAP!', 770, 1180, 118, ...J0.trap, { role: 'red' }); sk([{ s: pts.ell(0, 0, 190, 92, -2.2, -2.2 + TAU * 1.05, 50), role: 'red' }], 770, 1180, 1, ...J0.ring);
  }
  const c0 = [[0, [540, 900, 1.0]], [3.0, [640, 820, 1.1]], [4.3, [540, 940, 1.0]]];

  // ═══ 1: the onion is made of cells (water balloons), sulfur in some, the enzyme kept apart in others ═══
  const R1 = 92, CX = 540, CY = 990, cellAt = (i, j) => [CX + (i - 1) * R1 * 1.9 + (j % 2) * R1 * 0.95 - R1 * 0.45, CY + (j - 1) * R1 * 1.7];
  const SUL = [[0, 0], [1, 1], [2, 0], [0, 2], [2, 2]], ENZ = [[1, 0], [0, 1], [2, 1], [1, 2]];
  const J1 = { half: job(S1, 0.75), arrow: job(S1 + 0.75, 0.35), cells: job(A.cells3 - 0.35, 1.5), water: job(A.water - 0.15, 0.7), sul: job(A.sulfur - 0.3, 0.8), sulL: job(A.sulfur + 0.4, 0.45), enz: job(A.kept - 0.2, 0.85), enzL: job(A.enzyme - 0.25, 0.45) };
  function s1(t) {
    sk(lib.onionHalf(), 230, 330, 0.78, ...J1.half); write('cut onion', 230, 490, 46, J1.half[0] + 0.4, 0.4);
    sk(arrow([360, 420], [450, 700], 26, 0.15), 0, 0, 1, ...J1.arrow);
    sk([{ s: pts.ell(20 + R1 * 0.45, 0, 420, 380) }, ...lib.cells(3, 3, R1, 'water')], CX - R1 * 0.45, CY, 1, ...J1.cells, { seed: 3 });
    write('little water balloons', 540, 1440, 58, ...J1.water, { role: 'blue' });
    SUL.forEach(([i, j], n) => { const [x, y] = cellAt(i, j); sk([...lib.sulfur(13), ...lib.sulfur(11).map((p) => p)], x - 22, y - 10, 1, J1.sul[0] + n * 0.12, 0.25, { tool: n === 0 });
      sk(lib.sulfur(11), x + 20, y + 18, 1, J1.sul[0] + n * 0.12 + 0.1, 0.2, { tool: false }); });
    write('sulfur', 210, 640, 60, ...J1.sulL); sk(arrow([250, 680], cellAt(0, 0).map((v, i) => v - (i ? 10 : 40)), 22, -0.2), 0, 0, 1, J1.sulL[0] + 0.3, 0.25, { tool: false });
    ENZ.forEach(([i, j], n) => { const [x, y] = cellAt(i, j); sk(lib.enzyme(30, 0.55 + 0.25 * Math.sin(t * 6 + n)), x, y, 1, J1.enz[0] + n * 0.18, 0.25, { tool: n === 0 }); });
    write('enzyme', 870, 640, 60, ...J1.enzL, { role: 'green' }); sk(arrow([840, 680], cellAt(1, 0).map((v, i) => v + (i ? -30 : 40)), 22, 0.2), 0, 0, 1, J1.enzL[0] + 0.3, 0.25, { tool: false });
  }
  const c1 = [[S1, [520, 860, 1.0]], [S1 + 1.2, [540, 960, 1.05]], [A.sulfur - 0.4, [560, 960, 1.12]], [A.enzyme + 0.5, [560, 980, 1.08]]];

  // ═══ 2: the knife breaks two cells, sulfur meets enzyme, a gas floats up to an eye ═══
  const LC = [360, 1160], RC = [720, 1160], MID = [540, 1160];
  const J2 = { cells: job(S2 + 0.02, 0.6), dots: job(S2 + 0.5, 0.45), knife: job(A.knife5 - 0.15, 0.35), crack: job(A.breaks + 0.22, 0.3), star: job(A.meet - 0.05, 0.3), gasL: job(A.gas6 + 0.2, 0.45), eye: job(A.straight - 0.1, 1.0) };
  cue(A.breaks, 'whoosh'); cue(A.breaks + 0.24, 'slam', { gain: 0.6 }); cue(A.meet, 'sparkle'); cue(A.gas6 - 0.1, 'sizzle', { dur: 1.6, gain: 0.5 });
  const sulH = [[-70, -50], [-20, 40], [-90, 50], [-40, -100], [-110, -10]], enzH = [[60, -60], [90, 40], [30, 70]];
  function s2(t) {
    const brk = t > A.breaks + 0.22;
    sk([{ s: pts.ell(LC[0], LC[1], 200, 175, -PI / 2, PI * 1.5, 40) }, { s: pts.ell(RC[0], RC[1], 200, 175, PI / 2, PI * 2.5, 40) }], 0, 0, 1, ...J2.cells, { alpha: brk ? 0.45 : 1 });
    // sulfur (left) and the enzyme (right) drift to the middle after the break, and meet
    const go = eio(prog(t, A.cells5, A.meet - A.cells5 - 0.05));
    sulH.forEach(([dx, dy], n) => { const x = lerp(LC[0] + dx, MID[0] - 30 + (n % 3) * 18, go), y = lerp(LC[1] + dy, MID[1] - 30 + Math.floor(n / 3) * 40, go); sk(lib.sulfur(17), x, y, 1, J2.dots[0] + n * 0.05, 0.2, { tool: n === 0 }); });
    enzH.forEach(([dx, dy], n) => { const x = lerp(RC[0] + dx, MID[0] + 30 + n * 6, go), y = lerp(RC[1] + dy, MID[1] - 20 + n * 30, go); sk(lib.enzyme(32, 0.5 + 0.3 * Math.sin(t * 7 + n)), x, y, 1, J2.dots[0] + 0.25 + n * 0.05, 0.2, { tool: false, flip: true }); });
    sk([{ s: pts.zigzag(540, 960, 540, 1360, 10, 18), role: 'red', w: 1.3 }], 0, 0, 1, ...J2.crack);
    // the knife: drawn above, chops down through the wall between them, then lifts away
    const ky = lerp(930, 1300, eio(prog(t, A.breaks, 0.24))) - eio(prog(t, A.breaks + 0.6, 0.5)) * 700, ka = 1 - prog(t, A.breaks + 0.9, 0.3);
    sk(lib.knife(), 431, ky - 535, 1.3, ...J2.knife, { rot: PI / 2 - 0.2, alpha: ka });   // tilted so the blade reads; its tip lands on the wall at x 540
    if (t > A.meet - 0.05) sk(lib.starD(52), MID[0], MID[1] - 90, 1, ...J2.star, { alpha: 1 - prog(t, A.gas6, 0.4) });
    // the gas: green curls rising from the meeting point up to the eye
    if (t > A.gas6 - 0.1) { const rise = (t - A.gas6) * 320; for (let i = 0; i < 3; i++) { const top = Math.max(560, 1060 - rise - i * 40); sk([{ s: pts.wiggle(MID[0] - 50 + i * 50, 1080, top, 22, 2, t * 4 + i * 2), role: 'green', w: 1.1 }], 0, 0, 1, A.gas6 - 0.1 + i * 0.1, 0.3, { tool: false }); } }
    write('GAS', 720, 860, 76, ...J2.gasL, { role: 'green' });
    sk(lib.eye(1, [0, 30]), 540, 400, 0.85, ...J2.eye);
  }
  const c2 = [[S2, [540, 1120, 1.22]], [A.breaks + 0.4, [540, 1140, 1.3]], [A.meet + 0.2, [540, 1120, 1.3]], [A.floats, [540, 900, 1.05]], [A.eyes6, [540, 760, 1.02]]];

  // ═══ 3: the eye: nerves fire (IRRITANT!), the tear glands flood it, the gas washes away ═══
  const E = [540, 780], ES = 2.2;
  const J3 = { eye: job(S3 + 0.02, 0.55), gas: job(S3 + 0.55, 0.4), nerves: job(A.nerves - 0.1, 0.55), bolts: job(A.shouts, 0.45), irr: job(A.irritant - 0.2, 0.6), gland: job(A.tear - 0.05, 0.4), glandL: job(A.glands + 0.1, 0.45), arrow: job(A.wash - 0.1, 0.35) };
  cue(A.shouts + 0.05, 'zip'); cue(A.irritant, 'stamp'); cue(A.wash, 'whoosh');
  for (let i = 0; i < 6; i++) cue(A.flood + 0.2 + i * 0.32, 'plop', { gain: 0.6 });
  const eyeTop = (x) => E[1] - Math.max(0, 1 - Math.pow((x - E[0]) / (180 * ES), 2)) * 132 * ES;
  function s3(t) {
    // the eye, then the same eye bloodshot fading in on "eye"
    sk(lib.eye(1, [0, 10]), E[0], E[1], ES, ...J3.eye);
    sk(lib.eye(1, [0, 10], true), E[0], E[1], ES, 0, 0, { tool: false, alpha: prog(t, A.eye7 - 0.1, 0.4) });
    // gas curls at the top of the eye, washed off to the right on "wash"
    const away = eio(prog(t, A.wash, 0.9)); for (let i = 0; i < 3; i++) sk([{ s: pts.wiggle(0, 0, -170, 20, 1.6, t * 3 + i * 2), role: 'green' }], 330 + i * 120 + away * 900, 560 + i * 12, 1, J3.gas[0] + i * 0.1, 0.25, { tool: i === 0, alpha: 1 - away });
    // nerves fire out from round the eye
    for (let i = 0; i < 6; i++) { const a = PI * (0.08 + i * 0.17) + PI, r0 = 430, x0 = E[0] + Math.cos(a) * r0, y0 = E[1] + Math.sin(a) * r0 * 0.65 + 240;
      sk([{ s: pts.zigzag(x0, y0, x0 + Math.cos(a) * 150, y0 + Math.sin(a) * 90, 6, 14), role: 'red' }], 0, 0, 1, J3.nerves[0] + i * 0.08, 0.15, { tool: i === 0 }); }
    [[170, 470], [910, 480], [880, 1130]].forEach(([x, y], i) => sk(lib.bolt(), x, y, 1.3 * (1 + 0.08 * Math.sin(t * 20 + i)), J3.bolts[0] + i * 0.12, 0.2, { tool: i === 0, rot: (i - 1) * 0.3 }));
    write('IRRITANT!', 540, 250, 130, ...J3.irr, { role: 'red' });
    // the tear gland (top outer corner), then tears flood out and fall
    sk([{ s: pts.ell(0, 0, 70, 40, -PI / 2, PI * 1.5, 24) }, { f: pts.ell(0, 0, 70, 40), role: 'water' }], 930, 470, 1, ...J3.gland, { rot: 0.4 });
    write('tear gland', 870, 370, 52, ...J3.glandL, { role: 'blue' });
    if (t > A.flood) for (let i = 0; i < 8; i++) { const t1 = A.flood + i * 0.3, k = (t - t1) / 1.1; if (k < 0) continue; const kk = k % 1, x = [380, 700, 520, 300, 760, 460, 640, 560][i];
      sk(lib.tear(18), x, eyeTop(x) + 300 * ES * 0.55 + kk * kk * 420, 1, 0, 0, { tool: false, alpha: 1 - kk }); }
    if (t > A.flood) sk([{ s: pts.wave(220, 1040, 860, 12, 5, t * 5), role: 'water', w: 1.2 }], 0, 0, 1, A.flood, 0.4, { tool: false });
    sk(arrow([260, 640], [470, 640], 30), 0, 0, 1, ...J3.arrow, { alpha: 1 - prog(t, A.away + 0.4, 0.4) });
  }
  const c3 = [[S3, [540, 800, 1.04]], [A.eye7, [540, 780, 1.1]], [A.irritant - 0.3, [540, 720, 1.0]], [A.tear, [640, 640, 1.12]], [A.flood + 0.1, [540, 800, 1.04]]];

  // ═══ 4: why? the onion's defence: an animal takes a bite and runs ═══
  const ON = [380, 1170];
  const J4 = { why: job(S4 + 0.02, 0.45), onion: job(S4 + 0.4, 0.7), face: job(A.this - 0.1, 0.4), def: job(A.stop - 0.15, 0.55), rabbit: job(A.animals - 0.1, 0.65), puff: job(A.eating + 0.2, 0.3) };
  cue(A.eating, 'boing'); cue(A.eating + 0.25, 'pop'); cue(A.eating + 0.45, 'whoosh');
  function s4(t) {
    write('WHY?', 540, 290, 120, ...J4.why); write('DEFENCE!', 540, 450, 104, ...J4.def, { role: 'red' });
    sk(lib.onion(), ON[0], ON[1], 1.3, ...J4.onion);
    sk([{ dot: [-34, -12, 9] }, { dot: [34, -12, 9] }, { s: [[-64, -50], [-18, -30]] }, { s: [[64, -50], [18, -30]] }, { s: pts.ell(0, 46, 28, 14, PI + 0.3, TAU - 0.3, 12) }], ON[0], ON[1] - 170, 1, ...J4.face);
    // the rabbit hops up for a bite, gets a puff of gas, runs off
    const hop = eio(prog(t, A.eating - 0.25, 0.3)), run = eio(prog(t, A.eating + 0.45, 0.55)), rx = lerp(lerp(860, 690, hop), 1300, run), ry = ON[1] - Math.abs(Math.sin(prog(t, A.eating - 0.25, 0.3) * PI)) * 60 - Math.abs(Math.sin(run * PI * 3)) * 50;
    sk(lib.rabbit(), rx, ry, 0.9, ...J4.rabbit, { flip: run <= 0 });
    if (t > A.eating + 0.2) for (let i = 0; i < 3; i++) sk([{ s: pts.wiggle(0, 0, -120, 16, 1.5, t * 4 + i), role: 'green' }], 560 + i * 40, 1010 - i * 10, 1, J4.puff[0] + i * 0.08, 0.2, { tool: i === 0, alpha: 1 - prog(t, A.eating + 1.2, 0.5) });
  }
  const c4 = [[S4, [540, 860, 1.0]], [A.animals, [600, 900, 1.06]], [A.eating + 0.5, [620, 900, 1.02]]];

  // ═══ 5: fewer tears: chill it half an hour; a sharp knife crushes fewer cells ═══
  const J5 = { title: job(S5 + 0.02, 0.6), n1: job(A.chill - 0.25, 0.2), fridge: job(A.chill - 0.05, 0.6), onion: job(A.chill + 0.5, 0.25), snow: job(A.half - 0.35, 0.3), clock: job(A.half - 0.05, 0.4), min: job(A.hour - 0.1, 0.35),
    n2: job(A.sharp - 0.4, 0.2), knife: job(A.sharp - 0.15, 0.45), shine: job(A.knife11 + 0.15, 0.25), sharpL: job(A.knife11 + 0.3, 0.35), cells: job(A.crushed - 0.7, 0.55), check: job(A.crushed, 0.25) };
  cue(A.knife11 + 0.2, 'sparkle'); cue(A.crushed + 0.05, 'scribble');
  function s5(t) {
    write('FEWER TEARS:', 540, 200, 96, ...J5.title);
    write('1.', 110, 400, 84, ...J5.n1, { role: 'red' });
    sk(lib.fridge('white'), 330, 980, 0.85, ...J5.fridge); sk(lib.onion(), 330, 900, 0.32, ...J5.onion);
    [[180, 520], [520, 560], [560, 820]].forEach(([x, y], i) => sk(lib.snowflake(30), x, y, 1, J5.snow[0] + i * 0.1, 0.1, { tool: i === 0, rot: t * 0.6 + i }));
    sk(lib.clock(86, prog(t, A.half, 0.9) * 0.5), 790, 680, 1, ...J5.clock); write('30 min', 790, 830, 62, ...J5.min, { role: 'blue' });
    write('2.', 110, 1100, 84, ...J5.n2, { role: 'red' });
    sk(lib.knife(), 190, 1240, 1.0, ...J5.knife); sk(lib.starD(30, 'yellow'), 620, 1200, 1 + 0.15 * Math.sin(t * 9), ...J5.shine); write('sharp!', 410, 1155, 58, ...J5.sharpL);
    sk(lib.cells(2, 2, 40, 'water'), 880, 1250, 1, ...J5.cells); sk(lib.check(), 880, 1370, 1.4, ...J5.check);
  }
  const c5 = [[S5, [540, 840, 1.0]], [A.chill, [470, 760, 1.08]], [A.sharp - 0.3, [540, 940, 1.02]], [A.crushed, [580, 960, 1.04]]];

  // ═══ 6: next time it makes you cry: it started the fight ═══
  const J6 = { onion: job(A.onion12 - 0.4, 0.7), face: job(A.cry12 - 0.2, 0.55), glove: job(A.remember, 0.5), star: job(A.fight + 0.05, 0.25), t1: job(A.fight + 0.5, 0.6), t2: job(A.fight + 1.05, 0.6) };
  cue(A.fight + 0.05, 'thud');
  function s6(t) {
    sk(lib.onion(), 330, 1180, 1.25, ...J6.onion);
    const punch = Math.sin(prog(t, A.fight - 0.15, 0.4) * PI), gx = 560 + punch * 90;
    sk([{ s: [[410, 1000], [gx - 70, 1000]] }], 0, 0, 1, J6.glove[0], 0.12, { tool: false });
    sk(lib.glove(), gx, 990, 1.05, ...J6.glove);
    const fx = 800 + punch * 20; sk(lib.face(t > A.fight ? 'shock' : 'cry'), fx, 830, 0.85, ...J6.face);
    if (t > J6.face[0] + 0.6) for (const [i, ex] of [[0, fx - 36], [1, fx + 36]]) { const k = ((t - J6.face[0] + i * 0.4) % 1.1) / 1.1; sk(lib.tear(12), ex, 840 + k * 130, 1, 0, 0, { alpha: 1 - k * k, tool: false }); }
    if (t > A.fight) sk(lib.starD(56, 'yellow'), 700, 900, 1 + 0.1 * Math.sin(t * 12), ...J6.star, { alpha: 1 - prog(t, A.fight + 1, 0.5) });
    write('THE ONION', 540, 250, 104, ...J6.t1); write('STARTED IT.', 540, 370, 104, ...J6.t2, { role: 'red' });
  }
  const c6 = [[S6, [540, 900, 1.0]], [A.remember, [600, 960, 1.1]], [A.fight + 0.4, [540, 820, 1.0]]];

  const SC = [{ at: 0, cam: c0, draw: s0 }, { at: S1, cam: c1, draw: s1 }, { at: S2, cam: c2, draw: s2 }, { at: S3, cam: c3, draw: s3 }, { at: S4, cam: c4, draw: s4 }, { at: S5, cam: c5, draw: s5 }, { at: S6, cam: c6, draw: s6 }];
  const notes = ['title, onion, crying face; not sadness: chemistry, a trap', 'cut onion → cells like water balloons; sulfur and the enzyme kept apart', 'the knife breaks the cells, the two meet, gas floats up to an eye',
    'IRRITANT!: nerves fire, the tear gland floods the eye, the gas washes away', 'why? defence: a rabbit takes a bite and runs', 'fewer tears: chill it 30 min, a sharp knife', 'the onion started the fight'];
  SC.forEach((s, i) => shots.push({ id: `s${i}`, at: s.at, end: i < SC.length - 1 ? SC[i + 1].at : T.dur, note: notes[i] }));
  void L; void W; void rnd; void win; void eo; void eob; void clamp; void ctx;
  return { SC, shots, cues };
}
