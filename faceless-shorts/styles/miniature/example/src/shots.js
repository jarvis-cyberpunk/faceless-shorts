// A PROMISE KEPT IN MARBLE (the Taj Mahal): the per-video file.
// Twelve paintings, one per album page. Each paints itself on its words (Wd): ink outline, then colour, then gold;
// the page turns to the next. Each scene has its own camera keys [cx, cy, zoom].
import { L, Le, Wd, T } from './core/timing.js';
import { ctx, TH, W, PI, TAU, clamp, lerp, eo, eob, eio, prog, rnd, mix, P2, paint, stroke, dot, fadeIn, sky, cloud, ground, sprig, water, cypress, tree, rocks,
  figure, worker, elephant, taj, fort, jharokha, cenotaph, canopy, carpet, lamp, sunDisc, moonDisc, ink, plaque, calli, archPath } from './core/kit.js';

export function setup() {
  const A = {}; const w = (k, word, line) => (A[k] = Wd(word, line));
  w('y1631', '1631', 0); w('mughal', 'mughal', 0); w('shah', 'shah', 0); w('jahan', 'jahan', 0); w('lost', 'lost', 0); w('wife', 'wife', 0); w('mumtaz', 'mumtaz', 0); w('mahal', 'mahal', 0);
  w('died', 'died', 1); w('birth', 'birth', 1); w('fourteenth', 'fourteenth', 1); w('child', 'child', 1);
  w('heartbroken', 'heartbroken', 2); w('promised', 'promised', 2); w('tomb', 'tomb', 2); w('world', 'world', 2); w('never', 'never', 2); w('seen', 'seen', 2);
  w('n20000', '20', 3); w('workers', 'workers', 3); w('came', 'came', 3); w('across', 'across', 3); w('empire', 'empire', 3); w('beyond', 'beyond', 3);
  w('thousand', 'thousand', 4); w('elephants', 'elephants', 4); w('hauled', 'hauled', 4); w('marble4', 'marble', 4); w('makrana', 'makrana', 4); w('m250', '250', 4); w('miles', 'miles', 4); w('away', 'away', 4);
  w('carvers', 'carvers', 5); w('flowers', 'flowers', 5); w('filled', 'filled', 5); w('n28', '28', 5); w('gems', 'gems', 5);
  w('arch', 'arch', 6); w('letters', 'letters', 6); w('bigger', 'bigger', 6); w('rise', 'rise', 6); w('ground', 'ground', 6); w('same', 'same', 6); w('size', 'size', 6);
  w('y22', '22', 7); w('years7', 'years', 7); w('dome', 'dome', 7); w('rose', 'rose', 7); w('yamuna', 'yamuna', 7); w('river', 'river', 7);
  w('son', 'son', 8); w('aurangzeb', 'aurangzeb', 8); w('seized', 'seized', 8); w('throne', 'throne', 8); w('locked', 'locked', 8); w('agra', 'agra', 8); w('fort', 'fort', 8);
  w('eight', 'eight', 9); w('watched', 'watched', 9); w('taj', 'taj', 9); w('window', 'window', 9);
  w('died10', 'died', 10); w('laid', 'laid', 10); w('beside', 'beside', 10); w('mumtaz10', 'mumtaz', 10);
  w('millions', 'millions', 11); w('people', 'people', 11); w('every', 'every', 11); w('see', 'see', 11);
  w('promise', 'promise', 12); w('kept', 'kept', 12); w('marble12', 'marble', 12);
  const bg = (col) => { ctx.fillStyle = col; ctx.fillRect(-400, -400, W + 800, 2800); };
  const SJ = { robe: TH.robes[3], turban: '#F4EEDF', beard: 'black', halo: true, crown: true, sash: TH.red };   // Shah Jahan
  const OLD = { ...SJ, beard: 'white', robe: '#F2E6C9' };                                                     // Shah Jahan, old
  const MM = { woman: true, robe: TH.robes[0], veil: '#FFFFFF', sash: TH.gold };                                // Mumtaz Mahal

  // ═══ 0: 1631, the emperor and his wife on a terrace; she is gone ═══
  function s0(t) {
    sky(-400, 1120, t); for (let i = 0; i < 7; i++) cypress(130 + i * 137, 1120, 0.55 + (i % 2) * 0.1, prog(t, 0.4 + i * 0.08, 0.8), t);
    tree(80, 1130, 0.9, prog(t, 0.6, 1), t); tree(1000, 1130, 0.9, prog(t, 0.7, 1), t);
    ctx.fillStyle = TH.marble; ctx.fillRect(-300, 1110, W + 600, 1200); ctx.strokeStyle = TH.marbleSh; ctx.lineWidth = 2; for (let y = 1160; y < 2000; y += 70) { ctx.beginPath(); ctx.moveTo(-300, y); ctx.lineTo(W + 300, y); ctx.stroke(); }
    for (let x = -40; x < 1200; x += 120) { ctx.beginPath(); ctx.moveTo(x, 1110); ctx.lineTo(x, 2000); ctx.stroke(); } ctx.fillStyle = TH.gold; ctx.fillRect(-300, 1104, W + 600, 8);
    canopy(540, 1560, 720, 700, prog(t, 0.8, 1.2)); carpet(540, 1600, 760, 90, prog(t, 1.0, 1.0));
    figure(370, 1570, 2.6, { ...SJ, sit: 1, hand: t > A.lost ? [48, -150] : 'forward', p: prog(t, A.mughal - 0.6, 1.0) });
    const go = prog(t, A.mahal + 0.1, 1.1); ctx.globalAlpha = 1 - go; figure(720, 1570, 2.6, { ...MM, sit: 1, dir: -1, hand: 'forward', p: prog(t, A.mughal - 0.3, 1.0) }); ctx.globalAlpha = 1;
    if (go > 0) for (let i = 0; i < 30; i++) { const k = clamp((t - A.mahal - 0.1 - rnd(i) * 0.5) / 1.6); if (k <= 0 || k >= 1) continue; dot(720 + (rnd(i + 3) - 0.5) * 160 + Math.sin(k * 5 + i) * 24, 1520 - rnd(i + 5) * 260 - k * 520, 5 * (1 - k), TH.gold); }
    const out0 = 1 - prog(t, A.mumtaz - 0.5, 0.3); plaque('THE TAJ MAHAL', 540, 230, 64, prog(t, 0.2, 0.9) * out0); plaque('1631', 540, 380, 58, prog(t, A.y1631 - 0.1, 0.5) * out0, { pad: 30 });
    plaque('SHAH JAHAN', 310, 1180, 40, prog(t, A.shah - 0.1, 0.5), { pad: 26, spacing: 3 }); plaque('MUMTAZ MAHAL', 770, 1180, 40, prog(t, A.mumtaz - 0.1, 0.5), { pad: 26, spacing: 3 });
  }
  const c0 = [[0, [540, 960, 1.0]], [A.lost - 0.3, [540, 960, 1.0]], [A.mumtaz - 0.2, [580, 1180, 1.12]]];

  // ═══ 1: the lamp goes out; fourteen stars; the child ═══
  function s1(t) {
    bg(mix(TH.marbleSh, '#000000', 0.5)); const win = archPath(540, 1260, 560, 900);
    ctx.save(); ctx.clip(win); sky(300, 1260, t, 1, false); for (let i = 0; i < 14; i++) { const pk = prog(t, A.fourteenth - 0.3 + i * 0.04, 0.3); if (pk <= 0) continue; const a = PI * (1.1 + i / 13 * 0.8);
      const x = 540 + Math.cos(a) * 200, y = 900 + Math.sin(a) * 300; dot(x, y, (i === 13 ? 9 : 5) * eob(pk), '#F6EBC8'); } moonDisc(700, 560, 26, 1); ctx.restore();
    paint(win, null, prog(t, L(1) - 0.3, 0.8), { ink: TH.gold, lw: 8, len: 2600 }); paint(archPath(540, 1270, 600, 950), null, prog(t, L(1) - 0.2, 0.8), { ink: TH.marble, lw: 5, len: 2800 });
    ctx.fillStyle = mix(TH.marbleSh, '#000000', 0.3); ctx.fillRect(-300, 1260, W + 600, 1000); carpet(540, 1560, 760, 110, prog(t, L(1) - 0.2, 0.8));
    paint(archPath(200, 1200, 150, 280), mix(TH.marbleSh, '#000000', 0.62), prog(t, L(1), 0.6), { ink: TH.gold, lw: 3, len: 800 }); lamp(186, 1180, 1.3, 1 - prog(t, A.died, 0.5), t);
    if (t > A.died) for (let i = 0; i < 6; i++) { const k = clamp((t - A.died - i * 0.15) / 1.4); if (k > 0 && k < 1) { ctx.globalAlpha = 0.5 * (1 - k); stroke([[230, 1120 - k * 200], [230 + Math.sin(k * 6 + i) * 20, 1090 - k * 230]], 6, 1, '#D9D2C2'); ctx.globalAlpha = 1; } }
    const pc = prog(t, A.child - 0.3, 0.7); paint(P2((r) => { r.moveTo(560, 1500); r.quadraticCurveTo(690, 1590, 820, 1500); r.closePath(); }), TH.wood, pc, { len: 600 });
    stroke([[580, 1556], [560, 1580]], 6, pc, TH.wood); stroke([[800, 1556], [820, 1580]], 6, pc, TH.wood);
    fadeIn(clamp(pc * 2 - 1), () => { const g = ctx.createRadialGradient(690, 1490, 10, 690, 1490, 150); g.addColorStop(0, 'rgba(255,236,190,0.5)'); g.addColorStop(1, 'rgba(255,236,190,0)'); ctx.fillStyle = g; ctx.fillRect(520, 1340, 340, 300);
      paint(P2((r) => r.ellipse(690, 1494, 70, 26, 0, 0, TAU)), '#F4EEDF', 1); dot(744, 1486, 16, TH.skin); });
  }
  const c1 = [[L(1) - 0.6, [540, 1000, 1.0]], [A.died, [400, 1140, 1.15]], [A.fourteenth - 0.4, [540, 980, 1.05]], [A.child - 0.2, [620, 1280, 1.15]]];

  // ═══ 2: he kneels; he promises; a tomb the world had never seen, drawn in gold in the sky ═══
  function s2(t) {
    sky(-400, 1320, t, 0.55); ground(1300, 1, 7); for (let i = 0; i < 6; i++) cypress(100 + i * 176, 1310, 0.5, 1, t);
    taj(610, 1220, 0.78, prog(t, A.tomb - 0.3, 1.6), { ghost: true });
    if (t > A.never) fadeIn(prog(t, A.never, 0.4) * (0.6 + 0.4 * Math.sin(t * 5)), () => { const g = ctx.createRadialGradient(610, 900, 20, 610, 900, 420); g.addColorStop(0, 'rgba(255,226,140,0.35)'); g.addColorStop(1, 'rgba(255,226,140,0)'); ctx.fillStyle = g; ctx.fillRect(100, 400, 1000, 900); });
    const up = eio(prog(t, A.promised - 0.2, 0.6)); figure(250, 1620, 2.4, { ...SJ, sit: 1, bow: 0.8 * (1 - up), hand: up > 0.5 ? 'raise' : 'chin', p: prog(t, L(2) - 0.3, 0.8) });
    if (t < A.promised) for (let i = 0; i < 3; i++) { const k = ((t - L(2)) * 0.7 + i / 3) % 1; dot(290 + i * 6, 1250 + k * 90, 4 * (1 - k), '#BFE0FF'); }
  }
  const c2 = [[L(2) - 0.6, [330, 1300, 1.25]], [A.promised, [360, 1240, 1.2]], [A.tomb + 0.2, [540, 1000, 1.0]]];

  // ═══ 3: 20,000 workers come, from across the empire and beyond ═══
  function s3(t) {
    sky(-400, 760, t); rocks(260, 780, 520, 260, prog(t, L(3), 0.8), 3); rocks(820, 780, 560, 300, prog(t, L(3) + 0.1, 0.8), 9); ground(760, 1, 3);
    for (const [y, s, n, dir, sp, carry] of [[930, 0.5, 12, 1, 60, 'basket'], [1180, 0.72, 9, -1, 80, 'block'], [1500, 1.0, 7, 1, 100, 'basket']]) {
      ctx.fillStyle = TH.ground2; ctx.globalAlpha = 0.35; ctx.fillRect(-300, y - 6, W + 600, 10); ctx.globalAlpha = 1;
      for (let i = 0; i < n; i++) { const x = ((i * (1300 / n) + (t - L(3)) * sp * dir) % 1300 + 1300) % 1300 - 110; worker(x, y, s, i + n, t, { dir, carry: i % 2 ? carry : null, woman: true, p: prog(t, A.workers - 0.5 + i * 0.05 + (s < 0.6 ? 0.3 : 0), 0.5) }); } }
    for (let i = 0; i < 10; i++) worker(620 + i * 40, 600 - Math.sin(i / 9 * PI) * 70, 0.24, i, t, { dir: -1, p: prog(t, A.beyond - 0.5 + i * 0.04, 0.4) });
    plaque('20,000', 540, 260, 110, prog(t, A.n20000 - 0.1, 0.5), { pad: 40 }); plaque('WORKERS', 540, 420, 48, prog(t, A.workers - 0.1, 0.5), { pad: 30 });
  }
  const c3 = [[L(3) - 0.6, [540, 900, 1.0]], [A.workers, [540, 1000, 1.04]], [A.beyond - 0.4, [640, 860, 1.12]]];

  // ═══ 4: a thousand elephants haul white marble from Makrana, 250 miles ═══
  function s4(t) {
    sky(-400, 900, t); rocks(860, 920, 460, 380, prog(t, A.makrana - 0.6, 0.9), 5); rocks(140, 920, 300, 200, prog(t, L(4), 0.8), 11); ground(900, 1, 5);
    const route = [[860, 1000], [700, 1040], [520, 1010], [340, 1050], [200, 1020]], pr = prog(t, A.m250 - 0.3, 1.0); ctx.setLineDash([14, 14]); stroke(route, 6, pr, TH.gold); ctx.setLineDash([]);
    for (let i = 0; i < 3; i++) elephant(1340 - (t - L(4)) * 110 - i * 400, 1580 - i * 60 * 0, 0.95, t + i, prog(t, A.elephants - 0.4 + i * 0.2, 0.8), { dir: -1 });
    plaque('1,000', 540, 240, 100, prog(t, A.thousand - 0.1, 0.5), { pad: 40 }); plaque('MAKRANA', 820, 470, 46, prog(t, A.makrana - 0.1, 0.5), { pad: 26 });
    plaque('AGRA', 230, 820, 46, prog(t, A.miles - 0.1, 0.5), { pad: 26 }); plaque('250 MILES', 540, 1120, 54, prog(t, A.m250 - 0.1, 0.5), { pad: 30 });
  }
  const c4 = [[L(4) - 0.6, [540, 1100, 1.0]], [A.marble4, [600, 1200, 1.08]], [A.makrana - 0.2, [700, 900, 1.12]], [A.m250 - 0.2, [540, 960, 1.0]]];

  // ═══ 5: carvers cut flowers into the marble and fill them with 28 kinds of gems ═══
  const GEMS = ['#B3261E', '#1E4FA0', '#2E8B57', '#E0A43A', '#7A3E9D', '#C2185B', '#0E7C86', '#E86A1A'];
  function s5(t) {
    bg(TH.marble); ctx.strokeStyle = TH.marbleSh; ctx.lineWidth = 3; ctx.globalAlpha = 0.6; for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.moveTo(-100, 200 + i * 200 + rnd(i) * 80); ctx.bezierCurveTo(300, 140 + i * 200, 700, 300 + i * 200, 1200, 220 + i * 200); ctx.stroke(); } ctx.globalAlpha = 1;
    paint(P2((r) => r.rect(140, 260, 800, 1240)), null, prog(t, L(5) - 0.3, 0.8), { ink: TH.marbleSh, lw: 14, len: 4100 }); paint(P2((r) => r.rect(170, 290, 740, 1180)), null, prog(t, L(5), 0.8), { ink: TH.gold, lw: 3, len: 3900 });
    const pf = prog(t, A.flowers - 0.3, 1.2), fill = (i) => prog(t, A.filled - 0.2 + i * 0.12, 0.35), cx = 540;
    const stem = P2((r) => { r.moveTo(cx - 8, 1380); r.bezierCurveTo(cx - 30, 1150, cx + 30, 1000, cx, 860); r.lineTo(cx + 10, 860); r.bezierCurveTo(cx + 40, 1000, cx - 18, 1150, cx + 8, 1380); r.closePath(); });
    paint(stem, fill(0) > 0 ? mix(TH.marble, GEMS[2], fill(0)) : null, pf, { ink: TH.marbleSh, lw: 4, len: 1200 });
    for (const [sx, y, a] of [[-1, 1180, 0.5], [1, 1080, -0.5], [-1, 980, 0.6], [1, 1260, -0.4]]) { const lf = P2((r) => { r.moveTo(cx, y); r.quadraticCurveTo(cx + sx * 120, y - 120, cx + sx * 220, y - 60 + a * 30); r.quadraticCurveTo(cx + sx * 110, y - 10, cx, y); r.closePath(); });
      paint(lf, fill(1) > 0 ? mix(TH.marble, GEMS[2], fill(1)) : null, pf * 1.2 - 0.2, { ink: TH.marbleSh, lw: 4, len: 700 }); }
    for (let i = 0; i < 5; i++) { const a = -PI / 2 + (i - 2) * 0.42, pet = P2((r) => { r.moveTo(cx, 860); r.quadraticCurveTo(cx + Math.cos(a - 0.35) * 210, 860 + Math.sin(a - 0.35) * 210, cx + Math.cos(a) * 270, 860 + Math.sin(a) * 270); r.quadraticCurveTo(cx + Math.cos(a + 0.35) * 210, 860 + Math.sin(a + 0.35) * 210, cx, 860); r.closePath(); });
      const g = GEMS[[0, 3, 4, 3, 0][i]]; paint(pet, fill(2 + i) > 0 ? mix(TH.marble, g, fill(2 + i)) : null, pf * 1.3 - 0.3 - i * 0.04, { ink: TH.marbleSh, lw: 4, len: 800 });
      if (fill(2 + i) > 0 && fill(2 + i) < 1) for (let k = 0; k < 6; k++) { const q = fill(2 + i), rr = 40 + q * 90; dot(cx + Math.cos(a) * 180 + Math.cos(k) * rr, 860 + Math.sin(a) * 180 + Math.sin(k) * rr, 5 * (1 - q), '#FFF6D0'); } }
    dot(cx, 860, 26 * eo(fill(7)), GEMS[1]);
    for (let i = 0; i < 28; i++) { const pk = prog(t, A.n28 - 0.2 + i * 0.03, 0.25); if (pk <= 0) continue; const k = i / 28, per = 2 * (740 + 1180), d = k * per; let x, y;
      if (d < 740) { x = 170 + d; y = 290; } else if (d < 740 + 1180) { x = 910; y = 290 + d - 740; } else if (d < 1480 + 1180) { x = 910 - (d - 1920); y = 1470; } else { x = 170; y = 1470 - (d - 2660); }
      ctx.save(); ctx.translate(x, y); ctx.rotate(PI / 4); ctx.scale(eob(pk), eob(pk)); ctx.fillStyle = GEMS[i % GEMS.length]; ctx.fillRect(-14, -14, 28, 28); ctx.strokeStyle = TH.gold; ctx.lineWidth = 3; ctx.strokeRect(-14, -14, 28, 28); ctx.restore(); }
    const cv = figure(250, 1560, 1.6, { robe: TH.robes[1], turban: TH.robes[0], beard: 'black', sit: 1, hand: [50, -150 + Math.sin(t * 14) * 4], p: prog(t, A.carvers - 0.4, 0.6) }); if (cv) stroke([cv.hand, [cv.hand[0] + 40, cv.hand[1] - 40]], 7, prog(t, A.carvers, 0.3), '#6B6B6B');
    plaque('28 KINDS OF GEMS', 540, 170, 50, prog(t, A.n28 - 0.1, 0.5), { pad: 30 });
  }
  const c5 = [[L(5) - 0.6, [540, 960, 1.0]], [A.flowers - 0.2, [540, 940, 1.08]], [A.n28 - 0.4, [540, 900, 1.0]]];

  // ═══ 6: the calligraphy round the great arch grows as it rises, so from the ground it reads the same size ═══
  function s6(t) {
    sky(-400, 400, t); ground(1600, 1, 9); ctx.fillStyle = TH.marble; ctx.fillRect(110, 120, 860, 1480);
    paint(P2((r) => r.rect(110, 120, 860, 1480)), null, prog(t, L(6) - 0.4, 0.8), { lw: 3, len: 4800 });
    paint(archPath(540, 1600, 560, 1220), TH.marbleSh, prog(t, A.arch - 0.6, 0.9), { lw: 3, len: 3600 }); paint(archPath(540, 1600, 360, 900), mix(TH.marbleSh, TH.ink, 0.35), prog(t, A.arch - 0.3, 0.9), { lw: 3, len: 2600 });
    // the band: up the left side, across the top, down the right; letters 30 px at the foot, 64 px at the top
    const pb = prog(t, A.arch - 0.2, 0.6); fadeIn(pb, () => { ctx.fillStyle = mix(TH.marble, TH.marbleSh, 0.5); ctx.fillRect(146, 156, 78, 1444); ctx.fillRect(146, 156, 788, 78); ctx.fillRect(856, 156, 78, 1444);
      ctx.strokeStyle = TH.ink; ctx.lineWidth = 2; ctx.strokeRect(146, 156, 788, 1444); ctx.strokeRect(224, 234, 632, 1366); });
    const Lv = 1366, Lh = 710, tot = 2 * Lv + Lh, seg = (k) => { const d = k * tot; if (d < Lv) return [185, 1580 - d, -PI / 2]; if (d < Lv + Lh) return [224 + d - Lv - 20, 195, 0]; return [895, 234 + d - Lv - Lh, PI / 2]; };
    const sizeAt = (y) => lerp(30, 64, clamp((1580 - y) / 1385)), pl = prog(t, A.letters - 0.3, 1.8), N = 92;
    for (let i = 0; i < N; i++) { const k = i / N; if (k > pl) break; const [x, y, a] = seg(k), h = sizeAt(y), lit = (i === 2 || i === 38) && t > A.same - 0.1;
      ctx.save(); ctx.translate(x, y); ctx.rotate(a); calli(-h * 0.3, h * 0.45, h, 1, 1, i * 3 + 1, lit ? TH.red : TH.ink); ctx.restore(); }
    if (t > A.bigger - 0.2) fadeIn(prog(t, A.bigger - 0.2, 0.5), () => { for (const y of [1480, 330]) { const h = sizeAt(y); stroke([[244, y - h / 2], [244, y + h / 2]], 4, 1, TH.red); stroke([[236, y - h / 2], [252, y - h / 2]], 4, 1, TH.red); stroke([[236, y + h / 2], [252, y + h / 2]], 4, 1, TH.red); } });
    const vw = figure(600, 1600, 1.2, { robe: TH.robes[2], turban: TH.robes[3], beard: 'black', dir: -1, hand: 'chin', p: prog(t, A.ground - 0.4, 0.6) });
    if (vw && t > A.same - 0.3) { const pk = prog(t, A.same - 0.3, 0.6); ctx.setLineDash([12, 10]); for (const i of [2, 38]) { const g = seg(i / N); stroke([vw.head, [g[0], g[1]]], 3, pk, TH.red); } ctx.setLineDash([]); }
  }
  const c6 = [[L(6) - 0.6, [540, 960, 1.0]], [A.letters, [540, 960, 1.0]], [A.bigger - 0.2, [380, 640, 1.3]], [A.rise + 0.3, [380, 640, 1.3]], [A.ground - 0.3, [540, 960, 1.0]]];

  // ═══ 7: 22 years; the dome rises beside the Yamuna ═══
  function s7(t) {
    const k = prog(t, L(7) - 0.2, A.river + 0.4 - L(7)), build = eio(k) * 0.97 + (k >= 1 ? 0.03 : 0);
    sky(-400, 1300, t); const sp = (t - L(7)) * 1.6; sunDisc(lerp(-100, 1180, sp % 1), 640 - Math.sin((sp % 1) * PI) * 300, 44, 1, t);
    ground(1260, 1, 2, 1310); ctx.fillStyle = TH.sand; ctx.fillRect(-300, 1290, W + 600, 50); water(1340, 1640, t, 1); ground(1640, 1, 8);
    taj(540, 1300, 0.98, 1, { build, scaffold: true, t });
    const yr = Math.round(lerp(1632, 1653, build)); plaque(String(yr), 540, 230, 80, prog(t, L(7) - 0.2, 0.5), { pad: 34 });
    plaque('22 YEARS', 540, 380, 52, prog(t, A.y22 - 0.1, 0.5), { pad: 30 }); plaque('YAMUNA', 540, 1500, 44, prog(t, A.yamuna - 0.1, 0.5), { pad: 26 });
    for (let i = 0; i < 3; i++) { const bx = ((t - L(7)) * 60 + i * 380) % 1300 - 100; paint(P2((r) => { r.moveTo(bx - 60, 1420 + i * 60); r.quadraticCurveTo(bx, 1446 + i * 60, bx + 60, 1420 + i * 60); r.closePath(); }), TH.wood, 1); }
  }
  const c7 = [[L(7) - 0.6, [540, 1000, 1.0]], [A.dome, [540, 900, 1.06]], [A.yamuna - 0.3, [540, 1000, 1.03]]];

  // ═══ 8: his son Aurangzeb seizes the throne and locks him in Agra Fort (two registers, like a chronicle page) ═══
  function s8(t) {
    bg(mix(TH.sand, '#000000', 0.15)); for (let x = 60; x < 1080; x += 240) paint(archPath(x + 60, 920, 160, 560), mix(TH.sand, '#000000', 0.4), 1, { ink: TH.gold, lw: 3 });
    carpet(540, 1000, 960, 90, 1); paint(P2((r) => r.rect(380, 820, 320, 90)), TH.gold, 1, { lw: 3 }); canopy(540, 830, 380, 470, 1);
    const sw = eio(prog(t, A.seized - 0.2, 0.7));
    ctx.globalAlpha = 1 - sw; figure(540, 830, 1.8, { ...OLD, sit: 1, p: 1 }); figure(lerp(1200, 790, prog(t, A.son - 0.6, 1.2)), 960, 1.8, { robe: TH.robes[2], turban: TH.robes[3], beard: 'black', sword: true, dir: -1, walk: 1 - prog(t, A.son + 0.4, 0.3), ph: t * 7, hand: 'forward' });
    ctx.globalAlpha = sw; figure(540, 830, 1.8, { robe: TH.robes[2], turban: TH.robes[3], beard: 'black', sword: true, crown: true, sit: 1, hand: 'forward' }); figure(230, 960, 1.8, { ...OLD, bow: 0.4, hand: 'chin' }); ctx.globalAlpha = 1;
    ctx.fillStyle = TH.gold; ctx.fillRect(-300, 1048, W + 600, 14);
    ctx.save(); ctx.beginPath(); ctx.rect(-300, 1062, W + 600, 1500); ctx.clip(); sky(1062, 1560, t, 0.2); ground(1540, 1, 4);
    fort(540, 1580, 0.82, prog(t, A.throne - 0.2, 1.0), eio(prog(t, A.locked - 0.1, 0.5)));
    const wk = prog(t, A.throne + 0.2, Math.max(0.3, A.locked - A.throne - 0.3)); figure(lerp(220, 540, wk), 1580, 1.0, { ...OLD, walk: wk < 1 ? 1 : 0, ph: t * 7, bow: 0.2, p: prog(t, A.throne, 0.4) * (1 - prog(t, A.locked + 0.05, 0.2)) });
    ctx.restore(); plaque('AGRA FORT', 540, 1150, 46, prog(t, A.agra - 0.1, 0.5), { pad: 26 }); plaque('AURANGZEB', 800, 560, 40, prog(t, A.aurangzeb - 0.1, 0.5), { pad: 24 });
  }
  const c8 = [[L(8) - 0.6, [540, 740, 1.2]], [A.throne + 0.3, [540, 740, 1.2]], [A.locked - 0.5, [540, 1320, 1.12]]];

  // ═══ 9: for eight years he watches the Taj from his window ═══
  function s9(t) {
    const cyc = clamp((t - L(9)) / (Le(9) + 0.4 - L(9))) * 8, n = Math.sin(cyc * TAU - PI / 2) * 0.5 + 0.5, nights = Math.min(8, Math.floor(cyc + 0.5));
    sky(-400, 1160, t, n * 0.9); moonDisc(880, 420, 30, n); sunDisc(220, 380, 36, 1 - n, t); water(1160, 1320, t, 1); ground(1100, 1, 6, 1170); taj(800, 1140, 0.42, 1, { glow: n });
    ctx.fillStyle = mix(TH.sand, '#000000', 0.25); ctx.fillRect(-300, 1320, W + 600, 1000); ctx.fillRect(-300, -400, 160, 2800);
    jharokha(330, 1360, 1.15, prog(t, L(9) - 0.3, 0.8)); figure(310, 1360, 1.7, { ...OLD, sit: 1, hand: 'chin', p: prog(t, L(9), 0.6) });
    plaque('8 YEARS', 540, 380, 64, prog(t, A.eight - 0.1, 0.5), { pad: 30 }); for (let i = 0; i < 8; i++) if (i < nights) { const x = 330 + i * 60; dot(x, 500, 13, '#F6EBC8'); dot(x + 7, 495, 11, mix(TH.sky[0], TH.night[0], n * 0.9)); }
  }
  const c9 = [[L(9) - 0.6, [540, 1000, 1.0]], [A.watched, [560, 1060, 1.05]], [A.taj - 0.2, [560, 1080, 1.1]]];

  // ═══ 10: they laid him beside Mumtaz ═══
  function s10(t) {
    bg(mix(TH.marbleSh, '#000000', 0.2)); for (let i = 0; i < 4; i++) paint(archPath(150 + i * 260, 1300, 200, 640), mix(TH.marbleSh, '#000000', 0.35), 1, { ink: TH.gold, lw: 3 });
    ctx.strokeStyle = TH.marble; ctx.lineWidth = 2; for (let i = 0; i < 4; i++) for (let y = 760; y < 1300; y += 40) for (let x = 80 + i * 260; x < 220 + i * 260; x += 40) { ctx.beginPath(); ctx.arc(x + 20, y + 20, 16, 0, TAU); ctx.stroke(); }
    ctx.fillStyle = TH.marble; ctx.fillRect(-300, 1300, W + 600, 1000); stroke([[540, -300], [540, 520]], 3, 1, TH.gold); lamp(500, 560, 1.4, 1, t);
    cenotaph(370, 1560, 1.6, prog(t, L(10) - 0.2, 0.9)); cenotaph(730, 1580, 1.75, prog(t, A.laid - 0.2, 1.0), true);
    for (let i = 0; i < 26; i++) { const k = clamp((t - A.mumtaz10 + 0.3 - rnd(i) * 0.8) / 2.2); if (k <= 0 || k >= 1) continue; const x = 300 + rnd(i + 1) * 560 + Math.sin(k * 6 + i) * 30, y = 700 + k * 820;
      ctx.save(); ctx.translate(x, y); ctx.rotate(k * 6 + i); ctx.fillStyle = i % 2 ? '#C4342A' : '#E0607A'; ctx.beginPath(); ctx.ellipse(0, 0, 9, 5, 0, 0, TAU); ctx.fill(); ctx.restore(); }
    plaque('MUMTAZ', 370, 1640, 38, prog(t, L(10), 0.5), { pad: 22 }); plaque('SHAH JAHAN', 730, 1640, 38, prog(t, A.beside - 0.1, 0.5), { pad: 22 });
  }
  const c10 = [[L(10) - 0.6, [540, 1100, 1.0]], [A.laid, [560, 1280, 1.1]], [A.mumtaz10 + 0.4, [560, 1260, 1.08]]];

  // ═══ 11-12: millions come every year; night falls: a promise, kept in marble ═══
  function s11(t) {
    const nt = eio(prog(t, A.promise - 0.4, 1.4)); sky(-400, 1040, t, nt * 0.95); moonDisc(860, 330, 34, nt); ground(1010, 1, 12);
    taj(540, 1030, 0.86, 1, { glow: nt });
    const pool = P2((r) => { r.moveTo(470, 1060); r.lineTo(610, 1060); r.lineTo(660, 2000); r.lineTo(420, 2000); r.closePath(); }); water(1040, 2000, t, 1); ctx.save(); ctx.clip(pool); ctx.restore();
    ctx.fillStyle = TH.ground; ctx.beginPath(); ctx.moveTo(-300, 1040); ctx.lineTo(470, 1040); ctx.lineTo(420, 2200); ctx.lineTo(-300, 2200); ctx.fill(); ctx.beginPath(); ctx.moveTo(610, 1040); ctx.lineTo(W + 300, 1040); ctx.lineTo(W + 300, 2200); ctx.lineTo(660, 2200); ctx.fill();
    ctx.save(); ctx.clip(pool); ctx.translate(540, 1060); ctx.scale(1, -0.55); ctx.globalAlpha = 0.35; taj(0, 0, 0.86, 1, { glow: nt }); ctx.restore();
    stroke([[470, 1060], [420, 2000]], 8, 1, TH.marble); stroke([[610, 1060], [660, 2000]], 8, 1, TH.marble);
    for (let i = 0; i < 6; i++) { const k = i / 5, s = lerp(0.4, 0.85, k), y = lerp(1080, 1820, k); cypress(lerp(400, 300, k), y, s, 1, t); cypress(lerp(680, 780, k), y, s, 1, t); }
    const crowd = 1 - nt; if (crowd > 0) { ctx.globalAlpha = crowd; for (let i = 0; i < 70; i++) { const pk = prog(t, A.millions - 0.4 + rnd(i + 2) * 1.6, 0.4); if (pk <= 0) continue; const side = i % 2 ? 1 : -1, k = rnd(i + 7), y = lerp(1090, 1780, k);
      const x = side > 0 ? lerp(700, 1000, rnd(i + 11)) + k * 40 : lerp(80, 380, rnd(i + 11)) - k * 40; worker(x, y, lerp(0.22, 0.5, k), i, t, { dir: side > 0 ? -1 : 1, walk: 0.4, p: pk, woman: true }); } ctx.globalAlpha = 1; }
    if (nt > 0) fadeIn(nt, () => { const g = ctx.createRadialGradient(540, 700, 40, 540, 700, 520); g.addColorStop(0, 'rgba(255,240,200,0.28)'); g.addColorStop(1, 'rgba(255,240,200,0)'); ctx.fillStyle = g; ctx.fillRect(0, 200, W, 1000); });
    plaque('MILLIONS A YEAR', 540, 240, 52, prog(t, A.millions - 0.1, 0.5) * (1 - prog(t, A.promise - 0.5, 0.3)), { pad: 30 });
    plaque('A PROMISE', 540, 200, 60, prog(t, A.promise - 0.1, 0.5), { pad: 30 }); plaque('KEPT IN MARBLE', 540, 340, 52, prog(t, A.marble12 - 0.1, 0.5), { pad: 30 });
  }
  const c11 = [[L(11) - 0.6, [540, 960, 1.0]], [A.millions, [540, 1120, 1.08]], [A.promise - 0.4, [540, 960, 1.0]], [T.dur, [540, 900, 1.02]]];

  const SC = [[0, s0, c0], [L(1), s1, c1], [L(2), s2, c2], [L(3), s3, c3], [L(4), s4, c4], [L(5), s5, c5], [L(6), s6, c6], [L(7), s7, c7], [L(8), s8, c8], [L(9), s9, c9], [L(10), s10, c10], [L(11), s11, c11]]
    .map(([at, draw, cam], i) => ({ at: i ? at - 0.08 : 0, draw, cam }));

  const cues = [[0.2, 'scribble', 0.3, 1.2], [0.5, 'sparkle', 0.25], [A.y1631 - 0.1, 'stamp', 0.5], [A.mughal - 0.6, 'scribble', 0.3, 1.2], [A.shah - 0.1, 'stamp', 0.35], [A.mumtaz - 0.1, 'stamp', 0.35], [A.mahal + 0.1, 'sparkle', 0.4],
    [A.died, 'inhale', 0.35], [A.died + 0.1, 'sizzle', 0.2, 0.4], [A.fourteenth - 0.3, 'sparkle', 0.4], [A.child - 0.3, 'pop', 0.3],
    [A.heartbroken - 0.2, 'heartbeat', 0.45], [A.promised - 0.2, 'whoosh', 0.3], [A.tomb - 0.3, 'scribble', 0.35, 1.6], [A.never, 'sparkle', 0.55],
    [A.n20000 - 0.1, 'stamp', 0.55], [A.workers - 0.4, 'thud', 0.25], [A.workers, 'thud', 0.25], [A.came, 'thud', 0.25], [A.beyond - 0.4, 'zip', 0.3],
    [A.thousand - 0.1, 'stamp', 0.55], [A.elephants - 0.3, 'thud', 0.45], [A.elephants + 0.4, 'thud', 0.4], [A.hauled + 0.3, 'thud', 0.4], [A.makrana - 0.1, 'stamp', 0.4], [A.m250 - 0.3, 'zip', 0.4], [A.m250 - 0.1, 'stamp', 0.45],
    [A.carvers - 0.3, 'tock', 0.3], [A.carvers, 'tock', 0.3], [A.flowers - 0.3, 'scribble', 0.35, 1.2], [A.filled - 0.2, 'pop', 0.3], [A.filled + 0.1, 'pop', 0.3], [A.filled + 0.4, 'pop', 0.3], [A.filled + 0.7, 'pop', 0.3], [A.n28 - 0.2, 'sparkle', 0.5], [A.n28 - 0.1, 'stamp', 0.4],
    [A.arch - 0.6, 'scribble', 0.3, 1.0], [A.letters - 0.3, 'scribble', 0.35, 1.6], [A.bigger - 0.2, 'zip', 0.35], [A.ground - 0.4, 'pop', 0.3], [A.same - 0.3, 'sparkle', 0.4],
    [L(7) - 0.2, 'stamp', 0.4], [A.y22 - 0.1, 'stamp', 0.5], [L(7), 'tock', 0.2], [L(7) + 0.6, 'tock', 0.2], [L(7) + 1.2, 'tock', 0.2], [L(7) + 1.8, 'tock', 0.2], [A.dome - 0.2, 'scribble', 0.3, 1.0], [A.yamuna - 0.2, 'bubbles', 0.3, 0.8],
    [A.son - 0.5, 'thud', 0.3], [A.aurangzeb - 0.1, 'stamp', 0.4], [A.seized - 0.2, 'slide', 0.4, 0.6], [A.throne - 0.2, 'scribble', 0.3, 1.0], [A.locked - 0.1, 'slam', 0.6], [A.agra - 0.1, 'stamp', 0.4],
    [A.eight - 0.1, 'stamp', 0.45], ...Array.from({ length: 8 }, (_, i) => [L(9) + (i + 0.5) * (Le(9) + 0.4 - L(9)) / 8, 'tock', 0.18]),
    [L(10) - 0.2, 'scribble', 0.25, 0.8], [A.laid - 0.2, 'scribble', 0.3, 1.0], [A.beside - 0.1, 'stamp', 0.35], [A.mumtaz10, 'sparkle', 0.4],
    [A.millions - 0.4, 'bubbles', 0.3, 1.4], [A.millions - 0.1, 'stamp', 0.4], [A.promise - 0.4, 'sparkle', 0.45], [A.promise - 0.1, 'stamp', 0.4], [A.marble12 - 0.1, 'stamp', 0.45], [A.marble12 + 0.4, 'sparkle', 0.5]];
  for (const s of SC.slice(1)) cues.push([s.at - 0.5, 'slide', 0.3, 0.5]);
  const shots = [['S1', 0, '1631: Shah Jahan and Mumtaz on a terrace under a canopy; she fades to gold'], ['S2', L(1), 'night chamber: the lamp goes out; fourteen stars; the child in a cradle'],
    ['S3', L(2), 'he kneels, then promises; a gold outline of the tomb draws in the sky'], ['S4', L(3), '20,000 workers walk in on three terraces; more over the hills'],
    ['S5', L(4), 'elephants haul marble from Makrana; 1,000; 250 miles route'], ['S6', L(5), 'a marble panel: a flower carved, then filled with gems; 28 gems round the border'],
    ['S7', L(6), 'the great arch: calligraphy grows as it rises; a viewer below sees it the same size'], ['S8', L(7), '22 years: the Taj rises in scaffolding beside the Yamuna, days racing'],
    ['S9', L(8), 'Aurangzeb takes the throne; the old emperor is led into Agra Fort; the doors shut'], ['S10', L(9), 'eight years at the window, nights cycling, the Taj across the river'],
    ['S11', L(10), 'two cenotaphs side by side; petals fall'], ['S12', L(11), 'millions in the garden; night falls: a promise, kept in marble']]
    .map(([id, at, note], i, a) => ({ id, at: +(+at).toFixed(3), end: +(i < a.length - 1 ? a[i + 1][1] : T.dur).toFixed(3), note }));
  return { SC, cues: cues.map(([t, type, gain, dur]) => ({ t, type, gain, ...(dur ? { dur } : {}) })), shots };
}
