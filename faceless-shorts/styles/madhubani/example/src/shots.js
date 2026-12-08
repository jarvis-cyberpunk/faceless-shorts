// THE EARTHQUAKE THAT REVEALED MADHUBANI: the per-video file.
// A tall painted scroll: nine framed panels stacked down the page (each drawn in its own local coords, 0..PH),
// the camera travels down them beat by beat, then rewinds to the broken wall. Every time comes from a spoken word (Wd).
import { L, Wd, T } from './core/timing.js';
import { ctx, C, clamp, lerp, eio, eob, rnd, prog, win, keyed, smooth, circ, ellP, rectP, poly, outline, line, limb, flood, pattern, shape, txt,
  panel, cartouche, fish, peacock, sun, lotus, leaf, tree, hut, crack, person, deity } from './core/kit.js';

export const PH = 1600, GAP = 50, N = 9, SH = N * (PH + GAP);
const top = (i) => i * (PH + GAP), mid = (i) => top(i) + PH / 2;

export function setup() {
  const A = {
    y1934: Wd('1934', 0), quake: Wd('earthquake', 0), shook: Wd('shook', 0), cracked: Wd('cracked', 0), open0: Wd('open', 0),
    officer: Wd('officer', 1), archer: Wd('archer', 1), walked: Wd('walked', 1), stopped: Wd('stopped', 1),
    inside: Wd('inside', 2), broken: Wd('broken', 2), covered: Wd('covered', 2), paintings: Wd('paintings', 2),
    fish: Wd('fish', 3), peacocks: Wd('peacocks', 3), suns: Wd('suns', 3), gods: Wd('gods', 3), bold: Wd('bold', 3), bright: Wd('bright', 3),
    women: Wd('women', 4), mithila: Wd('mithila', 4), painted: Wd('painted', 4), weddings: Wd('weddings', 4), festivals: Wd('festivals', 4), rains: Wd('rains', 4), wash: Wd('wash', 4), away: Wd('away', 4),
    photo: Wd('photographed', 5), outside: Wd('outside', 5), world: Wd('world', 5), first5: Wd('first', 5),
    y1960: Wd('1960s', 6), drought: Wd('drought', 6), crops: Wd('crops', 6), failed: Wd('failed', 6), families: Wd('families', 6), hungry: Wd('hungry', 6),
    new7: Wd('new', 7), moved: Wd('moved', 7), mud: Wd('mud', 7), paper: Wd('paper', 7), sold: Wd('sold', 7),
    y1975: Wd('1975', 8), jag: Wd('jagdamba', 8), first8: Wd('first', 8), padma: Wd('padma', 8), shri: Wd('shri', 8),
    stations: Wd('stations', 9), trains: Wd('trains', 9),
    began: Wd('began', 10), wall10: Wd('wall', 10), quake10: Wd('earthquake', 10), broke: Wd('broke', 10), open10: Wd('open', 10) };
  // when the camera arrives at each panel
  const AT = [0, L(1), L(3), L(4), L(5), L(6), L(7), L(8), L(9)];

  // ── camera ──
  const cam = [[0, [540, mid(0), 1.0]], [L(1) - 0.45, [540, mid(0), 1.0]], [L(1) + 0.25, [540, mid(1), 1.0]], [A.inside - 0.25, [540, mid(1), 1.0]], [A.inside + 0.6, [790, top(1) + 840, 1.32]],
    [L(3) - 0.5, [790, top(1) + 840, 1.32]], [L(3) + 0.15, [540, mid(2), 1.0]]];
  for (let i = 3; i <= 8; i++) cam.push([AT[i] - 0.45, [540, mid(i - 1), 1.0]], [AT[i] + 0.25, [540, mid(i), 1.0]]);
  cam.push([A.began - 0.25, [540, mid(8), 1.0]], [A.wall10 + 0.15, [700, top(1) + 820, 0.98]], [A.open10 + 0.4, [640, top(1) + 800, 0.92]], [T.dur, [630, top(1) + 800, 0.9]]);
  const shake = (t) => { let a = 0; if (t > A.quake && t < A.open0 + 1.2) a = 15 * (1 - prog(t, A.quake, A.open0 + 1.2 - A.quake)) + (win(t, A.cracked, A.cracked + 0.4) ? 10 : 0);
    if (win(t, A.quake10, A.quake10 + 0.7)) a = 9 * (1 - prog(t, A.quake10, 0.7)); if (win(t, A.hungry, A.hungry + 0.25)) a = 4;
    return [Math.sin(t * 61) * a, Math.cos(t * 47) * a * 0.7]; };

  // ═══ 0: the village, 1934 ═══
  const quakeTilt = (t, k) => (t > A.quake && t < A.open0 + 1.2 ? Math.sin(t * 17 + k) * 0.03 * (1 - prog(t, A.quake, 5.5)) : 0);
  function p0(t) {
    ctx.globalAlpha = prog(t, 0.05, 0.4); txt('THE EARTHQUAKE THAT REVEALED', 540, 150, 40, C.ink); ctx.globalAlpha = 1;
    const tk = eob(prog(t, 0.15, 0.45)); if (tk > 0) { ctx.save(); ctx.translate(540, 240); ctx.scale(tk, tk); txt('MADHUBANI', 0, 0, 104, C.title); ctx.restore(); }
    cartouche(t, A.y1934 - 0.1, '1934', 540, 410, 96);
    // ground
    line(smooth([[80, 1300], [1000, 1300]], false), prog(t, 0.2, 0.6), 940, 7);
    for (let i = 0; i < 14; i++) { const x = 110 + i * 64; line(smooth([[x, 1300], [x - 8, 1276], [x + 4, 1300], [x + 14, 1272], [x + 18, 1300]], false), prog(t, 0.6 + i * 0.03, 0.3), 120, 3); }
    hut(255, 1300, 300, 270, prog(t, 0.25, 1.1), prog(t, 0.9, 0.9), quakeTilt(t, 0));
    tree(560, 1300, t, prog(t, 0.45, 1.2), prog(t, 1.1, 0.9), 0.85, quakeTilt(t, 1.3) * 1.6);
    hut(830, 1300, 290, 290, prog(t, 0.35, 1.1), prog(t, 1.0, 0.9), quakeTilt(t, 2.1));
    // cracks race through the walls and the ground
    crack(190, 1060, 300, 1295, 11, prog(t, A.cracked - 0.1, 0.35)); crack(870, 1020, 780, 1295, 23, prog(t, A.cracked, 0.35)); crack(120, 1302, 980, 1318, 37, prog(t, A.cracked - 0.2, 0.6), 6);
    // a piece of wall falls on "open"
    if (t > A.open0 - 0.1) { const k = prog(t, A.open0 - 0.1, 0.7), y = lerp(1100, 1270, k * k); ctx.save(); ctx.translate(900 + k * 40, y); ctx.rotate(k * 1.4);
      const chunk = poly([[-40, -30], [36, -36], [44, 20], [-30, 34]]); flood(chunk, 'yellow', 1, 0, 0, 60); pattern(chunk, 'dots', 1, -44, -40, 44, 40, 26); outline(chunk, 1, 300, 6); ctx.restore();
      ctx.save(); const hole = poly([[865, 1062], [940, 1056], [948, 1112], [872, 1126]]); flood(hole, 'ink', 1, 905, 1090, 60); ctx.clip(hole); fish(905, 1092, 1, t, 1, 1, 0.3); ctx.restore(); }
    // dust
    if (t > A.cracked) for (let i = 0; i < 12; i++) { const k = ((t - A.cracked) * 0.8 + rnd(i) * 0.3), s = i % 2 ? 1 : -1; if (k > 1) continue; ctx.globalAlpha = (1 - k) * 0.6;
      const c = circ(lerp(140, 940, rnd(i + 3)) + s * k * 60, 1290 - k * 70, 14 + k * 26); outline(c, 1, 200, 3); } ctx.globalAlpha = 1;
  }

  // ═══ 1: the officer and the broken wall ═══
  const WALL = [560, 380, 1000, 1300], CR = Array.from({ length: 11 }, (_, i) => [790 + (rnd(i + 70) - 0.5) * 70, lerp(WALL[1], WALL[3], i / 10)]);
  const gap = (t) => (t < A.broken ? 0 : 70 * eob(prog(t, A.broken, 0.8))) + (t < A.broke ? 0 : 300 * eio(prog(t, A.broke, 0.9)));
  const offX = (t) => (t < A.walked ? 300 : lerp(300, 450, eio(prog(t, A.walked, A.stopped - A.walked))));
  function p1(t) {
    // ruins on the left
    hut(130, 1300, 190, 160, 1, 1, -0.16); for (const [x, y, r] of [[230, 1284, 0.4], [270, 1290, 1.1], [90, 1288, 2.2]]) { ctx.save(); ctx.translate(x, y); ctx.rotate(r);
      const ch = poly([[-30, -18], [26, -24], [32, 14], [-22, 22]]); shape(ch, 1, 1, { col: 'yellow', pat: 'dots', gap: 22, R: 50, len: 220, w: 6, box: [-34, -26, 34, 24] }); ctx.restore(); }
    line(smooth([[60, 1300], [1020, 1300]], false), 1, 960, 7);
    // inside the wall: the paintings, waiting
    const g = gap(t); ctx.save(); const inner = rectP(WALL[0], WALL[1], WALL[2] - WALL[0], WALL[3] - WALL[1]); ctx.clip(inner); flood(inner, 'sheet', 1, 780, 840, 700);
    sun(780, 560, t, 1, 1, 0.55); fish(780, 860, 1, t, 1, 1, 0.6); peacock(820, 1200, t, 1, 1, 1, 0.6); ctx.restore();
    if (t > A.covered && t < A.broke + 3) for (let i = 0; i < 10; i++) { const a = t * 2 + i * 0.63, k = 0.5 + 0.5 * Math.sin(t * 6 + i); ctx.globalAlpha = k * prog(t, A.covered, 0.4) * clamp(g / 40);
      ctx.fillStyle = i % 2 ? C.yellow : C.red; ctx.beginPath(); ctx.arc(790 + Math.cos(a) * g * 0.5, 840 + Math.sin(a * 1.7) * 380, 7, 0, 7); ctx.fill(); } ctx.globalAlpha = 1;
    // the two halves of the wall slide apart along the crack
    for (const sg of [-1, 1]) { const pts = sg < 0 ? [[WALL[0], WALL[1]], ...CR, [WALL[0], WALL[3]]] : [[WALL[2], WALL[1]], ...CR, [WALL[2], WALL[3]]];
      ctx.save(); ctx.translate(sg * g / 2, 0); const half = poly(pts); shape(half, 1, 1, { col: 'mud', pat: 'dots', gap: 34, patCol: C.ink, R: 600, cx: 780, cy: 840, len: 3000, w: 9, box: [WALL[0], WALL[1], WALL[2], WALL[3]] }); ctx.restore(); }
    // the officer walks in and stops
    const walking = win(t, A.walked, A.stopped); person(offX(t), 1300, t, { kind: 'officer', pLine: prog(t, A.officer - 0.2, 0.7), pFill: prog(t, A.officer + 0.2, 0.5), walk: walking ? (t - A.walked) * 7 : null });
    cartouche(t, A.archer, 'W. G. ARCHER', offX(t), 640, 44, 0.03);
    if (t > A.stopped) { const k = eob(prog(t, A.stopped, 0.3)); ctx.save(); ctx.translate(offX(t) + 70, 760); ctx.scale(k, k); txt('!', 0, 0, 120, C.title); ctx.restore(); }
    // the final title, written above the wall at the very end
    if (t > A.open10 - 0.2) { const k = eob(prog(t, A.open10 - 0.2, 0.45)); ctx.save(); ctx.translate(560, 230); ctx.scale(k, k); txt('मधुबनी', 0, -10, 130, C.title); ctx.restore();
      ctx.globalAlpha = prog(t, A.open10 + 0.3, 0.4); txt('MADHUBANI · MITHILA ART', 560, 320, 44, C.ink); ctx.globalAlpha = 1; }
  }

  // ═══ 2: inside the walls ═══
  function p2(t) {
    const L3 = L(3), f = (t0) => prog(t, A.bright + t0, 0.6);
    sun(300, 430, t, prog(t, A.suns - 0.1, 0.6), f(0.15), 0.95, prog(t, A.suns + 0.3, 0.5));
    deity(790, 470, t, prog(t, A.gods - 0.1, 0.7), f(0.3), 0.95);
    fish(290, 930, 1, t, prog(t, A.fish - 0.15, 0.5), f(0), 0.85); fish(320, 1100, -1, t, prog(t, A.fish + 0.05, 0.5), f(0.05), 0.85);
    peacock(840, 1360, t, prog(t, A.peacocks - 0.1, 0.6), f(0.1), prog(t, A.peacocks + 0.2, 0.9), 1.0);
    // "bold black lines": a pen sweeps a thick border line round the motifs
    if (t > A.bold - 0.1) { const pr = prog(t, A.bold - 0.1, 1.0); const r = new Path2D(); r.roundRect(110, 170, 860, 1300, 40); line(r, pr, 4400, 10); }
    if (t > A.bright) for (let i = 0; i < 14; i++) { const k = ((t - A.bright) * 0.9 + rnd(i)) % 1; ctx.globalAlpha = (1 - k) * 0.8 * prog(t, A.bright, 0.3);
      ctx.fillStyle = [C.red, C.yellow, C.green, C.pink][i % 4]; ctx.beginPath(); ctx.arc(150 + rnd(i + 5) * 780, 260 + rnd(i + 6) * 1100 - k * 40, 8, 0, 7); ctx.fill(); } ctx.globalAlpha = 1;
    void L3;
  }

  // ═══ 3: the women paint; the rain washes it away ═══
  const washA = (t) => 1 - 0.88 * eio(prog(t, A.wash - 0.1, A.away + 0.5 - A.wash));
  function p3(t) {
    cartouche(t, A.mithila, 'MITHILA', 560, 170, 60);
    // the painting on the wall (fades + smears in the rain)
    ctx.save(); ctx.globalAlpha *= washA(t); const sm = 30 * prog(t, A.wash, 1.2); ctx.translate(0, sm);
    const pt = A.painted - 0.1; lotus(680, 640, t, prog(t, pt, 0.9), prog(t, pt + 0.7, 0.6), 1.05, prog(t, pt, 0.9));
    for (const bx of [430, 930]) { const st = prog(t, A.weddings - 0.2, 0.7); limb([[bx, 1180], [bx + 6, 800], [bx - 4, 380]].map(([x, y]) => [x, lerp(1180, y, st)]), 'green', 16, st > 0 ? 1 : 0);
      for (let i = 0; i < 5 && st >= 1; i++) { line(smooth([[bx - 16, 1120 - i * 170], [bx + 16, 1120 - i * 170]], false), 1, 40, 6); leaf(bx, 1100 - i * 170, (i % 2 ? 1 : -1) * 0.9, 0.9, 1, 1); } }
    fish(560, 1060, 1, t, prog(t, A.weddings, 0.5), prog(t, A.weddings + 0.4, 0.5), 0.6, 'yellow'); fish(800, 1060, -1, t, prog(t, A.weddings + 0.1, 0.5), prog(t, A.weddings + 0.5, 0.5), 0.6, 'orange');
    for (let i = 0; i < 6; i++) { const x = 400 + i * 104, k = prog(t, A.festivals - 0.1 + i * 0.08, 0.3); if (k <= 0) continue; ctx.save(); ctx.translate(x, 1330); ctx.scale(eob(k), eob(k));
      const diya = smooth([[-34, -10], [34, -10], [20, 16], [-20, 16]]); shape(diya, 1, 1, { col: 'orange', pat: 'lines', gap: 8, R: 50, len: 200, w: 5, box: [-36, -12, 36, 18] });
      const fl = smooth([[0, -12], [12, -30], [0, -62 - Math.sin(t * 9 + i) * 6], [-12, -30]]); shape(fl, 1, 1, { col: 'yellow', R: 40, cy: -36, len: 140, w: 4 }); ctx.restore(); }
    if (t > A.wash) for (let i = 0; i < 18; i++) { const x = 380 + rnd(i + 40) * 600, l = 40 + 200 * prog(t, A.wash + rnd(i) * 0.5, 1.0); line(smooth([[x, 420 + rnd(i + 41) * 600], [x + 2, 420 + rnd(i + 41) * 600 + l]], false), 1, 300, 4, i % 2 ? C.red : C.pink); }
    ctx.restore();
    // the painter
    const armUp = win(t, A.painted - 0.2, A.weddings + 1.2) ? 0.6 + 0.4 * Math.sin(t * 5) : 0.15;
    person(190, 1400, t, { pLine: prog(t, L(4) - 0.3, 0.8), pFill: prog(t, L(4) + 0.2, 0.6), arm: armUp, s: 1.05 });
    if (t > A.women) { const k = eob(prog(t, A.women, 0.3)); ctx.save(); ctx.translate(190, 760); ctx.scale(k, k); for (let i = 0; i < 6; i++) { ctx.fillStyle = i % 2 ? C.red : C.yellow; ctx.beginPath(); ctx.arc(Math.cos(i + t * 2) * 70, Math.sin(i + t * 2) * 30, 7, 0, 7); ctx.fill(); } ctx.restore(); }
    // the rain
    if (t > A.rains - 0.1) { const k = prog(t, A.rains - 0.1, 0.4); ctx.save(); ctx.globalAlpha = k; ctx.strokeStyle = C.blue; ctx.lineWidth = 5; ctx.lineCap = 'round';
      for (let i = 0; i < 60; i++) { const x = (rnd(i) * 1100 + t * 140) % 1100, y = (rnd(i + 9) * 1700 + t * 1300) % 1600; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 14, y + 46); ctx.stroke(); } ctx.restore(); }
  }

  // ═══ 4: the photograph ═══
  function p4(t) {
    const cp = prog(t, L(5) - 0.4, 0.8), cf = prog(t, L(5) - 0.1, 0.6);
    person(190, 1340, t, { kind: 'officer', pLine: cp, pFill: cf });
    // camera on a tripod
    for (const [x1, y1] of [[350, 1340], [470, 1340], [580, 1340]]) line(smooth([[465, 930], [x1, y1]], false), cp, 420, 7);
    const box = rectP(370, 760, 190, 170); shape(box, cp, cf, { col: 'ink', R: 200, cx: 465, cy: 845, len: 720, w: 8 });
    const bell = poly([[560, 790], [640, 770], [640, 920], [560, 900]]); shape(bell, cp, cf, { col: 'red', pat: 'vlines', gap: 14, R: 140, cx: 600, cy: 845, len: 500, w: 6, box: [560, 760, 642, 930] });
    const lens = circ(660, 845, 40); shape(lens, cp, cf, { col: 'blue', R: 50, cx: 660, cy: 845, len: 260, w: 7 }); const l2 = circ(660, 845, 18); flood(l2, 'sheet', cf, 660, 845, 20); outline(l2, cp, 120, 4);
    if (win(t, A.photo, A.photo + 0.5)) { const k = prog(t, A.photo, 0.5); ctx.save(); ctx.translate(680, 845); ctx.rotate(k); for (let i = 0; i < 12; i++) { ctx.rotate(Math.PI / 6); line(smooth([[40, 0], [40 + 160 * (1 - k), 0]], false), 1, 200, 8, C.yellow); } ctx.restore(); }
    // the print slides out and grows
    if (t > A.photo + 0.1) { const k = eio(prog(t, A.photo + 0.1, 1.0)); ctx.save(); ctx.translate(lerp(560, 800, k), lerp(845, 500, k)); ctx.rotate(lerp(0, 0.06, k)); ctx.scale(lerp(0.3, 1, k), lerp(0.3, 1, k));
      const card = rectP(-150, -190, 300, 380); flood(card, 'sheet', 1, 0, 0, 400); outline(card, 1, 1400, 8); const pic = rectP(-120, -160, 240, 260); line(pic, 1, 1000, 3);
      ctx.save(); ctx.clip(pic); sun(0, -90, t, 1, 0, 0.5); fish(0, 40, 1, t, 1, 0, 0.6); ctx.restore(); txt('MITHILA, 1934', 0, 145, 30, C.ink); ctx.restore(); }
    // the outside world
    if (t > A.outside - 0.2) { const k = eob(prog(t, A.outside - 0.2, 0.5)), g = circ(780, 1150, 170 * k); flood(g, 'blue', 1, 780, 1150, 180); ctx.save(); ctx.clip(g);
      for (let i = -2; i <= 2; i++) { line(smooth([[600, 1150 + i * 60], [960, 1150 + i * 60]], false), 1, 400, 3, C.paper); const e = new Path2D(); e.ellipse(780, 1150, 170 * Math.abs(i) / 2.2 + 1, 170, 0, 0, 7); line(e, 1, 1200, 3, C.paper); }
      ctx.restore(); outline(g, 1, 1100, 9);
      if (t > A.world) for (let i = 0; i < 5; i++) { const a = (t - A.world) * 1.3 + i * 1.256, r = 250 * eob(prog(t, A.world + i * 0.08, 0.4)); ctx.save(); ctx.translate(780 + Math.cos(a) * r, 1150 + Math.sin(a) * r * 0.55); ctx.rotate(Math.sin(a) * 0.2);
        const cd = rectP(-34, -42, 68, 84); flood(cd, 'sheet', 1, 0, 0, 80); outline(cd, 1, 320, 5); ctx.fillStyle = [C.red, C.yellow, C.green, C.blue, C.pink][i]; ctx.fillRect(-22, -30, 44, 44); ctx.restore(); } }
    if (t > A.first5) { const k = eob(prog(t, A.first5, 0.35)); ctx.save(); ctx.translate(300, 300); ctx.rotate(-0.06); ctx.scale(k, k); txt('FIRST LOOK', 0, 0, 70, C.title); ctx.restore(); }
  }

  // ═══ 5: the drought ═══
  const CRACKS = Array.from({ length: 16 }, (_, i) => [lerp(110, 970, rnd(i + 200)), lerp(1080, 1440, rnd(i + 201)), lerp(110, 970, rnd(i + 202)), lerp(1080, 1440, rnd(i + 203))]);
  function p5(t) {
    cartouche(t, A.y1960 - 0.1, '1960s', 540, 190, 84);
    sun(540, 560, t, prog(t, A.drought - 0.15, 0.5), prog(t, A.drought + 0.15, 0.5), 1.15, prog(t, A.drought, 0.6), true);
    if (t > A.drought + 0.3) for (let i = 0; i < 5; i++) { const y = 840 + i * 40; line(smooth(Array.from({ length: 12 }, (_, k) => [200 + k * 62, y + Math.sin(k * 1.2 + t * 4 + i) * 10]), false), prog(t, A.drought + 0.3 + i * 0.1, 0.5), 700, 3, C.orange); }
    const g0 = prog(t, L(6) - 0.3, 0.7), gp = prog(t, A.drought, 0.9), ground = rectP(80, 1060, 920, 400); flood(ground, 'green', g0, 540, 1260, 700); pattern(ground, 'dots', g0, 80, 1070, 1000, 1460, 34, C.mode === 'fill' ? C.yellow : C.ink);
    flood(ground, 'mud', gp, 540, 1060, 700); outline(ground, g0, 2700, 7);
    CRACKS.forEach(([x0, y0, x1, y1], i) => crack(x0, y0, x1, y1, 300 + i * 7, prog(t, A.drought + 0.3 + i * 0.06, 0.5), 5));
    // crops stand, then wilt
    const wilt = eio(prog(t, A.failed, 1.0));
    for (let i = 0; i < 6; i++) { const x = 140 + i * 66, k = prog(t, L(6) + i * 0.08, 0.5); if (k <= 0) continue; const bend = wilt * (0.9 + rnd(i) * 0.4);
      const tip = [x + Math.sin(bend) * 170, 1080 - Math.cos(bend) * 170 * k]; limb([[x, 1080], [x + Math.sin(bend * 0.4) * 90, 1080 - 100 * k], tip], wilt > 0.5 ? 'orange' : 'green', 8, 1);
      for (let g = 0; g < 4; g++) { const q = [lerp(x, tip[0], 0.7 + g * 0.08), lerp(1080, tip[1], 0.7 + g * 0.08)]; const gr = ellP(q[0], q[1], 9, 15, bend); shape(gr, 1, 1, { col: wilt > 0.5 ? 'orange' : 'yellow', R: 20, cx: q[0], cy: q[1], len: 80, w: 4 }); } }
    // a mother and child, an empty bowl
    const fp = prog(t, A.families - 0.2, 0.6); person(720, 1420, t, { pLine: fp, pFill: prog(t, A.families + 0.1, 0.5), sit: true, s: 0.85, sari: 'blue', pallu: 'red' });
    person(905, 1420, t, { pLine: fp, pFill: prog(t, A.families + 0.2, 0.5), s: 0.5, dir: -1, sari: 'green', blouse: 'orange', pallu: 'yellow' });
    if (t > A.hungry - 0.1) { const k = eob(prog(t, A.hungry - 0.1, 0.35)); ctx.save(); ctx.translate(560, 1410); ctx.scale(k, k); ctx.rotate(Math.sin(t * 12) * 0.04 * (1 - prog(t, A.hungry, 1.2)));
      const bowl = new Path2D(); bowl.moveTo(-70, -30); bowl.lineTo(70, -30); bowl.quadraticCurveTo(64, 30, 0, 32); bowl.quadraticCurveTo(-64, 30, -70, -30); bowl.closePath();
      shape(bowl, 1, 1, { col: 'orange', pat: 'lines', gap: 10, R: 90, len: 360, w: 7, box: [-70, -30, 70, 32] }); const rim = ellP(0, -30, 70, 12); flood(rim, 'ink', 1, 0, -30, 80); outline(rim, 1, 300, 5); ctx.restore(); }
  }

  // ═══ 6: from mud walls to paper ═══
  function p6(t) {
    const st = L(7) - 0.3; person(170, 1420, t, { pLine: prog(t, st, 0.6), pFill: prog(t, st + 0.3, 0.5), sari: 'green', blouse: 'red', pallu: 'yellow', arm: t > A.paper ? 0.7 + 0.3 * Math.sin(t * 5) : 0.1 });
    if (t > A.new7 - 0.1) { const k = eob(prog(t, A.new7 - 0.1, 0.4)); ctx.save(); ctx.translate(230, 760); ctx.scale(k * 0.55, k * 0.55); lotus(0, 0, t, 1, 1, 1, 1); ctx.restore(); }
    // a slab of mud wall with a painted fish
    const wp = prog(t, A.moved - 0.2, 0.6), slab = rectP(80, 260, 380, 320); shape(slab, wp, wp, { col: 'mud', pat: 'dots', gap: 30, R: 300, cx: 270, cy: 420, len: 1400, w: 8, box: [80, 260, 460, 580] });
    // a sheet of paper slides in
    const sk = eio(prog(t, A.mud - 0.1, 0.7)), sx = lerp(1300, 520, sk); const sheet = rectP(sx, 300, 470, 560); if (sk > 0) { flood(sheet, 'sheet', 1, sx + 235, 580, 400); outline(sheet, 1, 2100, 8); line(rectP(sx + 22, 322, 426, 516), 1, 1900, 3); }
    // the fish flies from wall to paper
    const fk = eio(prog(t, A.mud + 0.3, A.paper - A.mud + 0.1)), fx = lerp(270, 755, fk), fy = lerp(420, 580, fk) - Math.sin(fk * Math.PI) * 160, fs = lerp(0.9, 1.4, fk);
    if (wp > 0) fish(fx, fy, 1, t, wp, wp, fs, 'yellow');
    if (fk >= 1) { ctx.globalAlpha = 0.25; fish(270, 420, 1, t, 1, 0, 0.9); ctx.globalAlpha = 1; }
    // sold: coins drop into a basket
    if (t > A.sold - 0.3) { const bk = prog(t, A.sold - 0.3, 0.4); const basket = new Path2D(); basket.moveTo(560, 1220); basket.lineTo(900, 1220); basket.lineTo(860, 1400); basket.lineTo(600, 1400); basket.closePath();
      shape(basket, bk, bk, { col: 'mud', pat: 'cross', gap: 18, R: 300, cx: 730, cy: 1310, len: 1000, w: 8, box: [560, 1220, 900, 1400] });
      for (let i = 0; i < 6; i++) { const k = prog(t, A.sold + i * 0.12, 0.45); if (k <= 0) continue; const x = 640 + i * 42, y = lerp(900, 1180 - (i % 3) * 18, k * k);
        const coin = circ(x, y, 30); shape(coin, 1, 1, { col: 'yellow', R: 40, cx: x, cy: y, len: 200, w: 6 }); txt('₹', x, y + 3, 34, C.ink); } }
  }

  // ═══ 7: 1975, the Padma Shri ═══
  function p7(t) {
    cartouche(t, A.y1975 - 0.1, '1975', 540, 190, 84);
    person(330, 1400, t, { s: 1.5, pLine: prog(t, A.jag - 0.3, 0.8), pFill: prog(t, A.jag + 0.2, 0.6), sari: 'red', blouse: 'yellow', pallu: 'blue', arm: 0.5 });
    if (t > A.jag + 0.3) { const k = prog(t, A.jag + 0.3, 0.5); ctx.globalAlpha = k; txt('JAGDAMBA DEVI', 330, 1460, 44, C.ink); ctx.globalAlpha = 1; }
    const fr = rectP(600, 380, 360, 440), fp = prog(t, L(8) - 0.2, 1.0); shape(fr, fp, fp, { col: 'sheet', R: 400, cx: 780, cy: 600, len: 1600, w: 9 }); ctx.save(); ctx.clip(fr); peacock(830, 790, t, fp, prog(t, L(8) + 0.6, 0.7), fp, 0.7); ctx.restore();
    if (t > A.first8 - 0.1) { const k = eob(prog(t, A.first8 - 0.1, 0.4)); ctx.save(); ctx.translate(780, 960); ctx.rotate(-0.04); ctx.scale(k, k);
      const rib = poly([[-190, -44], [190, -44], [160, 0], [190, 44], [-190, 44], [-160, 0]]); shape(rib, 1, 1, { col: 'red', R: 220, len: 1200, w: 8 }); txt('FIRST', 0, 4, 64, C.mode === 'fill' ? C.yellow : C.ink); ctx.restore(); }
    if (t > A.padma - 0.2) { const k = prog(t, A.padma - 0.2, 0.5), y = lerp(1000, 1230, eob(k)); line(smooth([[730, 1060], [780, y - 70]], false), k, 200, 10, C.blue); line(smooth([[830, 1060], [780, y - 70]], false), k, 200, 10, C.blue);
      ctx.save(); ctx.translate(780, y); ctx.rotate(Math.sin(t * 3) * 0.06); const md = circ(0, 0, 70); shape(md, 1, 1, { col: 'orange', R: 80, len: 450, w: 8 });
      for (let i = 0; i < 6; i++) { ctx.save(); ctx.rotate(i * Math.PI / 3); const pe = smooth([[0, 0], [12, -22], [0, -54], [-12, -22]]); shape(pe, 1, 1, { col: 'yellow', R: 60, cy: -26, len: 160, w: 4 }); ctx.restore(); } ctx.restore(); }
    if (t > A.shri) { const k = eob(prog(t, A.shri, 0.35)); ctx.save(); ctx.translate(780, 1380); ctx.scale(k, k); txt('PADMA SHRI', 0, 0, 62, C.title); ctx.restore();
      for (let i = 0; i < 10; i++) { const a = i * 0.628 + t, r = 120 + 12 * Math.sin(t * 5 + i); ctx.fillStyle = i % 2 ? C.yellow : C.red; ctx.beginPath(); ctx.arc(780 + Math.cos(a) * r, 1230 + Math.sin(a) * r, 7, 0, 7); ctx.fill(); } }
  }

  // ═══ 8: today, stations and trains ═══
  function coach(x, y, w, kind, t) {
    const body = new Path2D(); if (kind === 'engine') { body.moveTo(x + 60, y); body.lineTo(x + w, y); body.lineTo(x + w, y + 200); body.lineTo(x, y + 200); body.lineTo(x, y + 70); body.quadraticCurveTo(x + 6, y + 6, x + 60, y); body.closePath(); }
    else body.rect(x, y, w, 200);
    shape(body, 1, 1, { col: kind === 'engine' ? 'blue' : 'red', R: w, cx: x + w / 2, cy: y + 100, len: 2 * w + 400, w: 8 });
    const band = rectP(x + 6, y + 140, w - 12, 26); shape(band, 1, 1, { col: 'yellow', pat: 'cross', gap: 12, R: w, cx: x + w / 2, cy: y + 153, len: 2 * w, w: 4, box: [x, y + 138, x + w, y + 168] });
    if (kind === 'engine') { const ws = rectP(x + 20, y + 30, 70, 60); shape(ws, 1, 1, { col: 'sheet', R: 80, cx: x + 55, cy: y + 60, len: 260, w: 5 });
      line(smooth([[x + 160, y], [x + 190, y - 40], [x + 230, y - 10], [x + 270, y - 40], [x + 300, y]], false), 1, 300, 5); }
    else { for (let i = 0; i < 4; i++) { const wn = rectP(x + 30 + i * (w - 60) / 4, y + 34, (w - 60) / 4 - 24, 54); shape(wn, 1, 1, { col: 'sheet', R: 60, cx: x + 60 + i * 90, cy: y + 60, len: 260, w: 4 }); }
      ctx.save(); ctx.translate(x + w / 2, y + 118); fish(-60, 0, 1, t, 1, 1, 0.22); fish(60, 0, -1, t, 1, 1, 0.22); ctx.restore(); }
    for (const wx of [x + 60, x + w - 60]) { ctx.save(); ctx.translate(wx, y + 214); ctx.rotate(-t * 6); const wh = circ(0, 0, 30); shape(wh, 1, 1, { col: 'ink', R: 40, len: 200, w: 6 }); line(smooth([[-26, 0], [26, 0]], false), 1, 60, 4, C.paper); ctx.restore(); }
  }
  function p8(t) {
    const st = L(9) - 0.4, sp = prog(t, st, 0.8);
    // canopy + pillars + a painted wall
    const can = poly([[60, 420], ...Array.from({ length: 13 }, (_, i) => [60 + i * 80, i % 2 ? 360 : 300]), [1020, 420]]); shape(can, sp, sp, { col: 'green', pat: 'vlines', gap: 20, R: 700, cx: 540, cy: 380, len: 2600, w: 8, box: [60, 290, 1020, 420] });
    for (const px of [140, 940]) shape(rectP(px - 14, 420, 28, 560), sp, sp, { col: 'red', R: 300, cx: px, cy: 700, len: 1200, w: 6 });
    const wall = rectP(180, 440, 720, 520); shape(wall, sp, prog(t, st + 0.4, 0.6), { col: 'mud', R: 500, cx: 540, cy: 700, len: 2600, w: 7 });
    ctx.save(); ctx.clip(wall); sun(300, 820, t, sp, prog(t, st + 0.5, 0.6), 0.55); peacock(860, 930, t, sp, prog(t, st + 0.6, 0.6), 1, 0.55); fish(780, 790, 1, t, sp, prog(t, st + 0.7, 0.6), 0.5); ctx.restore();
    if (t > A.stations - 0.2) { const k = eob(prog(t, A.stations - 0.2, 0.4)); ctx.save(); ctx.translate(540, 590); ctx.scale(k, k); const bd = rectP(-210, -70, 420, 140);
      ctx.fillStyle = C.mode === 'fill' ? '#f6d21f' : C.sheet; ctx.fill(bd); outline(bd, 1, 1200, 8); txt('मधुबनी', 0, -24, 50, '#1b1410'); txt('MADHUBANI', 0, 34, 48, '#1b1410'); ctx.restore(); }
    // rails
    line(smooth([[40, 1330], [1040, 1330]], false), sp, 1000, 8); line(smooth([[40, 1360], [1040, 1360]], false), sp, 1000, 8); for (let i = 0; i < 16; i++) line(smooth([[60 + i * 64, 1322], [60 + i * 64, 1370]], false), sp, 60, 6);
    // the train rolls in and stops
    const tk = eio(prog(t, A.trains - 1.1, 2.0)), xf = lerp(1150, 110, tk); if (t > A.trains - 1.1) { coach(xf, 1080, 330, 'engine', t * (1 - tk)); coach(xf + 350, 1080, 430, 'coach', t * (1 - tk)); coach(xf + 800, 1080, 430, 'coach', t * (1 - tk)); }
  }

  const PANELS = [p0, p1, p2, p3, p4, p5, p6, p7, p8];
  function draw(t, viewY0, viewY1) {
    for (let i = 0; i < N; i++) { const y0 = top(i); if (y0 > viewY1 || y0 + PH < viewY0) continue; if (t < AT[i] - 0.7 && i > 0) continue;
      ctx.save(); ctx.translate(0, y0); panel(30, 30, 1050, PH - 30, i === 0 ? prog(t, 0.05, 2.0) : prog(t, AT[i] - 0.6, 1.4)); PANELS[i](t); ctx.restore(); }
  }

  const cues = [[0.1, 'scribble', 0.3, 2.0], [0.2, 'pop', 0.35], [A.y1934 - 0.1, 'stamp', 0.5], [A.quake, 'thud', 0.7], [A.quake + 0.1, 'slam', 0.35], [A.shook, 'thud', 0.5], [A.cracked, 'slam', 0.5], [A.open0, 'thud', 0.55],
    [L(1) - 0.45, 'whoosh', 0.4], [A.officer - 0.2, 'scribble', 0.3, 0.8], [A.archer, 'pop', 0.4], [A.walked, 'tock', 0.25], [A.walked + 0.4, 'tock', 0.25], [A.walked + 0.8, 'tock', 0.25], [A.stopped, 'boing', 0.4],
    [A.inside - 0.25, 'whoosh', 0.35], [A.broken, 'slam', 0.45], [A.covered, 'sparkle', 0.4],
    [L(3) - 0.5, 'whoosh', 0.4], [A.fish - 0.15, 'plop', 0.4], [A.peacocks - 0.1, 'pop', 0.35], [A.suns - 0.1, 'pop', 0.35], [A.gods - 0.1, 'pop', 0.35], [A.bold - 0.1, 'scribble', 0.35, 1.0], [A.bright, 'sparkle', 0.5],
    [L(4) - 0.45, 'whoosh', 0.4], [A.mithila, 'stamp', 0.45], [A.painted - 0.1, 'scribble', 0.3, 1.2], [A.weddings, 'pop', 0.35], [A.festivals - 0.1, 'sparkle', 0.35], [A.rains - 0.1, 'bubbles', 0.3, 1.6], [A.wash, 'slide', 0.3, 1.0],
    [L(5) - 0.45, 'whoosh', 0.4], [A.photo, 'pop', 0.6], [A.photo + 0.1, 'zip', 0.35], [A.outside - 0.2, 'whoosh', 0.35], [A.world, 'sparkle', 0.4], [A.first5, 'stamp', 0.4],
    [L(6) - 0.45, 'whoosh', 0.4], [A.y1960 - 0.1, 'stamp', 0.5], [A.drought, 'sizzle', 0.35, 1.6], [A.crops - 0.15, 'pop', 0.3], [A.failed, 'slide', 0.3, 0.9], [A.families - 0.2, 'scribble', 0.25, 0.6], [A.hungry - 0.1, 'thud', 0.4],
    [L(7) - 0.45, 'whoosh', 0.4], [A.new7 - 0.1, 'sparkle', 0.4], [A.moved - 0.2, 'scribble', 0.3, 0.6], [A.mud - 0.1, 'slide', 0.35, 0.7], [A.mud + 0.3, 'whoosh', 0.35], [A.paper, 'plop', 0.4],
    [A.sold, 'tock', 0.35], [A.sold + 0.12, 'tock', 0.3], [A.sold + 0.24, 'tock', 0.3], [A.sold + 0.36, 'tock', 0.3],
    [L(8) - 0.45, 'whoosh', 0.4], [A.y1975 - 0.1, 'stamp', 0.5], [A.jag - 0.3, 'scribble', 0.3, 0.9], [A.first8 - 0.1, 'pop', 0.45], [A.padma - 0.2, 'slide', 0.3, 0.5], [A.shri, 'sparkle', 0.55],
    [L(9) - 0.45, 'whoosh', 0.4], [A.stations - 0.2, 'pop', 0.4], [A.trains - 1.1, 'slide', 0.35, 2.0], [A.trains + 0.9, 'thud', 0.3],
    [A.began - 0.25, 'whoosh', 0.6], [A.quake10, 'thud', 0.5], [A.broke, 'slam', 0.45], [A.open10 - 0.2, 'stamp', 0.6], [A.open10 + 0.3, 'sparkle', 0.4]]
    .map(([t, type, gain, dur]) => ({ t, type, gain, ...(dur ? { dur } : {}) }));
  const shots = [['S1', 0, '1934: the village shakes, cracks, a wall piece falls'], ['S2', L(1), 'W. G. Archer walks through the ruins, stops'], ['S3', A.inside, 'push into the cracked wall: paintings inside'],
    ['S4', L(3), 'fish, peacock, sun, god drawn in black; colour floods on "bright"'], ['S5', L(4), 'women of Mithila paint a wedding wall; rain washes it away'], ['S6', L(5), 'the photo flash, the print, the world'],
    ['S7', L(6), '1960s drought: angry sun, cracked earth, crops wilt, empty bowl'], ['S8', L(7), 'the fish flies from mud wall to paper; coins'], ['S9', L(8), '1975: Jagdamba Devi, FIRST, Padma Shri'],
    ['S10', L(9), 'Madhubani station, a painted train'], ['S11', L(10), 'rewind to the wall; it breaks open; मधुबनी']]
    .map(([id, at, note], i, a) => ({ id, at: +at.toFixed(3), end: +(i < a.length - 1 ? a[i + 1][1] : T.dur).toFixed(3), note }));
  return { cam, draw, cues, shots, shake };
}
