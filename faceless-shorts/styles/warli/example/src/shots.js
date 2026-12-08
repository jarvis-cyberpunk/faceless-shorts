// THE BOY WHO PAINTED INSTEAD OF SPEAKING (Jivya Soma Mashe): the per-video file.
// Twelve scenes painted on one mud wall. Each scene paints itself on its words (Wd); a band of fresh mud washes the
// last scene away. Each scene has its own camera keys [cx, cy, zoom].
import { L, Wd, T } from './core/timing.js';
import { ctx, TH, C, W, PI, TAU, clamp, lerp, eo, eob, eio, prog, win, rnd, keyed, line, dot, tri, arcPts, ring, dotRow, paintText,
  person, ox, tiger, fish, bird, hut, tree, palm, sun, moon, hills, river, tarpa, chowk, boat, net, museum, eiffel, medal, paperSheet } from './core/kit.js';

export function setup() {
  const A = {}; const w = (k, word, line) => (A[k] = Wd(word, line));
  w('warli', 'warli', 0); w('village', 'village', 0); w('boy', 'boy', 0); w('lost', 'lost', 0); w('mother', 'mother', 0);
  w('stopped', 'stopped', 1); w('speaking', 'speaking', 1);
  w('drew', 'drew', 2); w('figures', 'figures', 2); w('dust', 'dust', 2); w('stick', 'stick', 2);
  w('jivya', 'jivya', 3); w('soma', 'soma', 3); w('mashe', 'mashe', 3);
  w('centuries', 'centuries', 4); w('women', 'women', 4); w('painted4', 'painted', 4); w('walls', 'walls', 4); w('rice', 'rice', 4); w('weddings4', 'weddings', 4);
  w('circles', 'circles', 5); w('triangles', 'triangles', 5); w('lines', 'lines', 5); w('sun', 'sun', 5); w('moon', 'moon', 5); w('people', 'people', 5); w('dancing', 'dancing', 5);
  w('men', 'men', 6); w('but', 'but', 6); w('painted6', 'painted', 6); w('every', 'every', 6); w('single', 'single', 6); w('day', 'day', 6);
  w('weddings7', 'weddings', 7); w('farmers', 'farmers', 7); w('fishermen', 'fishermen', 7); w('tiger', 'tiger', 7); w('forest', 'forest', 7); w('tarpa', 'tarpa', 7);
  w('y1970', '1970', 8); w('began', 'began', 8); w('paper', 'paper', 8); w('left', 'left', 8);
  w('y1976', '1976', 9); w('won', 'won', 9); w('national', 'national', 9); w('award', 'award', 9);
  w('y1989', '1989', 10); w('work', 'work', 10); w('museum', 'museum', 10); w('paris', 'paris', 10);
  w('y2011', '2011', 11); w('received', 'received', 11); w('padma', 'padma', 11); w('shri', 'shri', 11);
  w('boy12', 'boy', 12); w('told', 'told', 12); w('story', 'story', 12); w('whole', 'whole', 12); w('world', 'world', 12);
  const GD = 1500;   // the ground line most scenes stand on

  // ═══ 0: the village; the mother goes, the boy falls silent ═══
  function s0(t) {
    paintText('THE BOY WHO PAINTED', 540, 230, 74, prog(t, 0.1, 0.9)); paintText('INSTEAD OF SPEAKING', 540, 330, 74, prog(t, 0.5, 0.9)); dotRow([200, 400], [880, 400], 24, 4, prog(t, 0.9, 0.6));
    sun(850, 600, 52, prog(t, 0.6, 0.8), t); hills(1060, prog(t, 0.4, 1.1)); line([[90, 1060], [990, 1060]], 5, prog(t, 0.3, 0.6));
    hut(190, 1260, 1.2, prog(t, A.village - 0.4, 0.8)); hut(910, 1240, 1, prog(t, A.village - 0.2, 0.8)); tree(360, 1300, 0.9, prog(t, A.village, 0.9), t); tree(770, 1290, 0.85, prog(t, A.village + 0.2, 0.9), t);
    for (let i = 0; i < 3; i++) bird(430 + i * 90, 560 + (i % 2) * 30, 1, t, prog(t, 1.4 + i * 0.1, 0.4));
    line([[90, GD], [990, GD]], 5, prog(t, 1.6, 0.6));
    // mother and son; she fades into rising dots on "lost ... mother"
    const go = prog(t, A.lost, 1.3), pm = prog(t, 2.2, 0.8) * (1 - go);
    ctx.globalAlpha = 1 - go; person(450, GD, 2.0, { bun: true, sari: 'red', p: pm, reachR: [570, GD - 215] }); ctx.globalAlpha = 1;
    if (t > A.lost) for (let i = 0; i < 26; i++) { const k = clamp((t - A.lost - rnd(i) * 0.5) / 2.2); if (k <= 0) continue; dot(450 + (rnd(i + 3) - 0.5) * 120 + Math.sin(k * 6 + i) * 20, GD - 120 - rnd(i + 5) * 180 - k * 700, 4 * (1 - k * 0.5)); }
    const sit = eio(prog(t, A.stopped - 0.3, 0.6)), lone = t > A.lost + 0.8;
    const b = person(620, GD, 1.3, { p: prog(t, A.boy - 0.6, 0.6), reachL: !lone ? [570, GD - 212] : null, sit, bow: sit * 0.8 });
    // the little sound lines by his mouth wipe away on "stopped speaking"
    if (b.head && t > A.boy) { const q = 1 - prog(t, A.stopped, 0.5); for (let i = -1; i <= 1; i++) line([[b.head[0] + 26, b.head[1] + i * 10], [b.head[0] + 44, b.head[1] + i * 16]], 3, q); }
  }
  const c0 = [[0, [540, 960, 1.0]], [2.0, [540, 980, 1.02]], [A.boy, [560, 1200, 1.22]], [A.speaking + 0.5, [580, 1260, 1.32]]];

  // ═══ 1: little figures drawn in the dust with a stick ═══
  const TIP = [[L(2), [520, 1500]], [A.drew, [540, 1500]], [A.figures + 0.4, [660, 1500]], [A.dust, [780, 1500]], [A.stick - 0.3, [880, 1450]], [A.stick + 0.6, [900, 1440]]];
  function s1(t) {
    for (let i = 0; i < 420; i++) { ctx.globalAlpha = 0.25 + rnd(i) * 0.3; dot(90 + rnd(i + 1) * 900, 1180 + rnd(i + 2) * 420, 1.5 + rnd(i + 3) * 2.5); } ctx.globalAlpha = 1;
    line([[90, 1180], [990, 1180]], 4, prog(t, L(2) - 0.2, 0.5));
    const tip = keyed(t, TIP);
    person(540, 1505, 0.8, { p: prog(t, A.drew, 0.7) }); person(660, 1505, 0.8, { p: prog(t, A.figures, 0.7), bun: true }); person(780, 1505, 0.8, { p: prog(t, A.dust - 0.2, 0.7), up: 1 });
    sun(890, 1400, 24, prog(t, A.stick - 0.4, 0.6), t);
    if (t > A.dust - 0.1) for (let i = 0; i < 14; i++) { const k = clamp((t - A.dust) * 1.2 - rnd(i) * 0.2); if (k <= 0 || k >= 1) continue; ctx.globalAlpha = 1 - k; dot(tip[0] + (rnd(i) - 0.5) * 80 * k, tip[1] + 60 - k * 80 * rnd(i + 2), 3); ctx.globalAlpha = 1; }
    const hand = [400 + (tip[0] - 600) * 0.15, 1440 + Math.sin(t * 9) * 6]; person(220, 1560, 2.4, { sit: 1, bow: 0.5, reachR: hand, p: prog(t, L(2) - 0.2, 0.6) });
    line([hand, tip], 5, prog(t, L(2), 0.4));
    paintText('drawn in the dust', 560, 1080, 56, prog(t, A.dust - 0.2, 0.6), TH.hi);
  }
  const c1 = [[L(2) - 0.3, [560, 1320, 1.25]], [A.dust, [600, 1300, 1.18]], [A.stick + 0.6, [600, 1260, 1.08]]];

  // ═══ 2: his name ═══
  function s2(t) {
    for (let x = 160; x < 920; x += 30) { const k = prog(t, L(3) + (x - 160) / 2000, 0.3); if (k > 0) { tri([x, 300], [x + 15, 270 - 10 * k], [x + 30, 300]); tri([x, 1180], [x + 15, 1210 + 10 * k], [x + 30, 1180]); } }
    paintText('JIVYA', 540, 520, 150, prog(t, A.jivya - 0.1, 0.5), null, 'center', 14); paintText('SOMA', 540, 700, 130, prog(t, A.soma - 0.1, 0.4), null, 'center', 14); paintText('MASHE', 540, 880, 150, prog(t, A.mashe - 0.1, 0.4), null, 'center', 14);
    paintText('1934 - 2018', 540, 1060, 56, prog(t, A.mashe + 0.3, 0.5), TH.hi, 'center', 6);
    person(400, GD, 1.4, { sit: 1, bow: 0.4, reachR: [530, GD - 60], p: prog(t, L(3) + 0.2, 0.6) }); line([[520, GD - 70], [570, GD - 4]], 4, prog(t, L(3) + 0.4, 0.3));
    person(640, GD + 4, 0.5, { p: prog(t, L(3) + 0.8, 0.5) }); sun(740, GD - 70, 14, prog(t, L(3) + 1.1, 0.5), t);
    line([[150, GD + 10], [930, GD + 10]], 4, prog(t, L(3), 0.6));
  }
  const c2 = [[L(3), [540, 900, 1.0]], [A.mashe + 1, [540, 920, 1.04]]];

  // ═══ 3: Warli women paint the wedding chowk on the mud wall ═══
  function s3(t) {
    paintText('for centuries', 540, 240, 60, prog(t, A.centuries - 0.2, 0.6), TH.hi);
    const wp = prog(t, L(4), 1.0); line([[150, 1380], [150, 560], [930, 560], [930, 1380]], 6, wp); line([[110, 580], [540, 380], [970, 580]], 7, wp * 1.3 - 0.2);
    for (let i = 0; i < 11; i++) line([[180 + i * 72, 560], [200 + i * 72, 470 - Math.abs(i - 5) * 14]], 3, wp * 1.4 - 0.3 - i * 0.03);
    chowk(540, 950, 420, prog(t, A.painted4 - 0.1, 2.4), t);
    const reach = (x0, ph) => [x0 + Math.cos(t * 3 + ph) * 30, 1000 + Math.sin(t * 4 + ph) * 60];
    const pw = prog(t, A.women - 0.3, 0.6), brush = t > A.painted4 - 0.2 && t < A.weddings4 + 0.4;
    person(250, GD, 1.9, { bun: true, sari: 'red', p: pw, reachR: brush ? reach(330, 0) : null }); person(830, GD, 1.9, { bun: true, sari: 'green', dir: -1, p: prog(t, A.women - 0.1, 0.6), reachL: brush ? reach(750, 2) : null });
    // the rice-paste bowl
    const bp = prog(t, A.rice - 0.2, 0.5); line(arcPts(540, 1440, 70, 46, 0, PI, 20), 6, bp); line([[466, 1440], [614, 1440]], 6, bp); for (let i = 0; i < 6; i++) dot(500 + i * 16, 1428, 5 * eo(bp));
    // wedding toran (garland) across the top on "weddings"
    const tp = prog(t, A.weddings4 - 0.3, 0.8); for (let i = 0; i < 16; i++) if (i / 16 < tp) { const x = 190 + i * 47, y = 600 + Math.sin(i / 15 * PI) * 40; tri([x - 14, y], [x + 14, y], [x, y + 34], C('ochre')); dot(x, y - 6, 5); }
    line(Array.from({ length: 17 }, (_, i) => [180 + i * 47, 596 + Math.sin(i / 16 * PI) * 40]), 3, tp);
  }
  const c3 = [[L(4) - 0.3, [540, 900, 1.0]], [A.painted4, [540, 950, 1.06]], [A.weddings4 + 0.4, [540, 920, 1.0]]];

  // ═══ 4: the grammar: a circle, triangles and lines become the sun, the moon, a dancing person ═══
  function s4(t) {
    const x = 540, y = 1420, s = 4, hy = y - 600, nk = y - 512, waist = y - 340, hip = y - 200;
    const pc = prog(t, A.circles - 0.15, 0.45), pt1 = prog(t, A.triangles - 0.15, 0.3), pt2 = prog(t, A.triangles + 0.1, 0.3), pl = prog(t, A.lines - 0.15, 0.5), dance = prog(t, A.people - 0.1, 0.6);
    paintText('CIRCLES', 260, 300, 54, prog(t, A.circles - 0.1, 0.3), TH.hi); paintText('TRIANGLES', 540, 380, 54, prog(t, A.triangles - 0.1, 0.3), TH.hi); paintText('LINES', 830, 300, 54, prog(t, A.lines - 0.1, 0.3), TH.hi);
    if (dance <= 0) { ring(x, hy, 64, 8, pc); dot(x, hy, 58 * eo(prog(pc, 0.7, 0.3)));
      ctx.globalAlpha = eo(pt1); tri([x - 120, nk], [x + 120, nk], [x, waist]); ctx.globalAlpha = eo(pt2); tri([x, waist], [x - 96, hip], [x + 96, hip]); ctx.globalAlpha = 1;
      for (const [a, b] of [[[x - 112, nk + 16], [x - 220, nk + 150]], [[x + 112, nk + 16], [x + 220, nk + 150]], [[x - 40, hip], [x - 70, y]], [[x + 40, hip], [x + 70, y]]]) line([a, b], 20, pl); }
    else person(x, y, s, { ph: t * 5, walk: 0.7 * dance, up: Math.abs(Math.sin(t * 2.5)) * dance });
    sun(220, 640, 60, prog(t, A.sun - 0.2, 0.6), t); moon(870, 620, 60, prog(t, A.moon - 0.1, 0.4)); for (let i = 0; i < 6; i++) dot(760 + rnd(i) * 260, 480 + rnd(i + 4) * 260, 4 * prog(t, A.moon + i * 0.05, 0.3));
    for (let i = 0; i < 8; i++) { const k = prog(t, A.dancing + i * 0.06, 0.4); if (k > 0) person(150 + i * 112, 1560, 0.5, { ph: t * 6 + i, walk: 0.7, up: i % 2, p: k }); }
  }
  const c4 = [[L(5) - 0.3, [540, 980, 1.0]], [A.lines + 0.5, [540, 1000, 1.02]], [A.people, [540, 1000, 0.96]]];

  // ═══ 5: men didn't paint; Jivya painted every single day ═══
  function s5(t) {
    // the men walk off to the fields
    for (let i = 0; i < 3; i++) { const k = prog(t, A.men + 0.1, 2.2), x = lerp(320 + i * 130, -150 + i * 130, eio(k)); if (k < 1) person(x, GD, 1.2, { ph: t * 7 + i, walk: 1, dir: -1, holdR: -2.2, p: prog(t, L(6) - 0.2, 0.4) }); }
    // the days go by: sun and moon race over the sky on "every single day"
    const day = prog(t, A.every - 0.2, 1.4) * 3; if (day > 0) { const k = day % 1, isMoon = Math.floor(day) % 2 === 1, x = lerp(140, 940, k), y = 760 - Math.sin(k * PI) * 260; if (isMoon) moon(x, y, 46, 1); else sun(x, y, 40, 1, t); }
    else sun(860, 520, 44, prog(t, L(6), 0.6), t);
    // his panel fills with little scenes, a pile of paintings grows
    const pp = prog(t, A.but - 0.2, 0.6); line([[140, 860], [640, 860], [640, 1280], [140, 1280], [140, 860]], 6, pp);
    for (let i = 0; i < 8; i++) { const k = prog(t, A.painted6 + i * 0.22, 0.4); if (k > 0) person(190 + (i % 4) * 120, 1040 + Math.floor(i / 4) * 200, 0.6, { p: k, up: i % 3 === 0, bun: i % 2 === 1 }); }
    const n = Math.floor(clamp((t - A.every) / 0.25, 0, 8)); for (let i = 0; i < n; i++) line([[700, GD - 6 - i * 10], [860, GD - 6 - i * 10]], 5);
    person(860, GD, 1.9, { sit: 1, dir: -1, reachL: t > A.but ? [640 + Math.cos(t * 4) * 30, 1080 + Math.sin(t * 5) * 80] : null, p: prog(t, A.but - 0.4, 0.6) });
    paintText('EVERY DAY', 540, 300, 76, prog(t, A.every - 0.1, 0.6), TH.hi, 'center', 8);
  }
  const c5 = [[L(6) - 0.3, [400, 1200, 1.15]], [A.but, [520, 1100, 1.06]], [A.every, [540, 960, 1.0]]];

  // ═══ 6: what he painted: farmers, fishermen, a tiger, the Tarpa dance ═══
  function s6(t) {
    ctx.globalAlpha = 1 - prog(t, A.farmers - 0.6, 0.5); chowk(540, 940, 380, prog(t, L(7) - 0.2, 0.8), t); ctx.globalAlpha = 1;
    // farmers: an ox pulls a plough, the farmer sows
    const pf = prog(t, A.farmers - 0.3, 0.8); if (pf > 0) { line([[90, 720], [520, 720]], 4, pf); const ox0 = 230 + ((t - A.farmers) * 30); ox(ox0 + 160, 700, 0.9, t * 6, 1, pf);
      line([[ox0 + 80, 620], [ox0 + 30, 690]], 4, pf); person(ox0 + 10, 720, 0.9, { ph: t * 6, walk: 0.8, reachR: [ox0 + 70, 640], p: pf }); for (let i = 0; i < 8; i++) dot(120 + i * 30, 740, 3 * prog(t, A.farmers + i * 0.1, 0.2)); }
    // fishermen: river, boat, net, fish
    const pfi = prog(t, A.fishermen - 0.3, 0.8); if (pfi > 0) { river(690, pfi, t, 420, 560); boat(780, 700, 1, t, pfi); person(730, 674, 0.75, { reachR: [790, 540], p: pfi }); person(840, 674, 0.75, { reachL: [800, 540], p: pfi, bun: false });
      net(800, 560, 160, 70, prog(t, A.fishermen + 0.2, 0.6)); for (let i = 0; i < 4; i++) fish(620 + i * 110, 790, 0.6, t, prog(t, A.fishermen + 0.3 + i * 0.1, 0.4), C('blue') === TH.wh ? null : C('blue')); }
    // a tiger in the forest
    const pt = prog(t, A.tiger - 0.3, 0.8); if (pt > 0) { tree(180, 1170, 0.9, pt, t); tree(920, 1170, 0.9, pt, t); palm(760, 1170, 0.8, pt, t); tiger(470 + (t - A.tiger) * 18, 1170, 1.2, t, pt); line([[90, 1172], [990, 1172]], 4, pt); }
    // the Tarpa dance
    tarpa(540, 1460, 400, t, prog(t, A.tarpa - 0.4, 1.0), 0.5);
  }
  const c6 = [[L(7) - 0.3, [540, 940, 1.1]], [A.farmers - 0.3, [330, 680, 1.5]], [A.fishermen - 0.5, [330, 680, 1.5]], [A.fishermen - 0.2, [770, 660, 1.5]], [A.tiger - 0.45, [770, 660, 1.5]], [A.tiger - 0.15, [540, 1100, 1.35]], [A.tarpa - 0.45, [540, 1100, 1.35]], [A.tarpa - 0.1, [540, 1360, 1.25]], [L(8) - 0.5, [540, 1000, 0.98]]];

  // ═══ 7: the 1970s: the wall becomes paper and the paintings fly out of the village ═══
  function s7(t) {
    paintText('1970s', 540, 300, 150, prog(t, A.y1970 - 0.1, 0.5), TH.hi, 'center', 10);
    const lift = eio(prog(t, A.paper - 0.2, 0.6)), fly = prog(t, A.left - 0.3, 1.4);
    for (let j = 2; j >= 0; j--) { const ft = clamp(fly * 1.4 - j * 0.2), x = lerp(540, 1250 + j * 80, eio(ft)), y = lerp(900, 360 - j * 140, eio(ft)) - Math.sin(ft * PI) * 120, r = lerp(lerp(0, -0.06, lift), 0.5 + j * 0.2, ft), sc = lerp(1, 0.4, ft);
      if (j > 0 && lift < 0.5) continue;
      ctx.save(); ctx.translate(x, y); ctx.rotate(r); ctx.scale(sc * (1 - lift * 0.06), sc * (1 - lift * 0.06)); ctx.translate(-540, -900);
      paperSheet(540, 900, 600, 460, 0, j === 0 ? prog(t, A.paper - 0.3, 0.5) : 1, lift);
      hut(390, 1060, 0.8, j ? 1 : prog(t, A.began - 0.8, 0.8)); tree(520, 1070, 0.55, j ? 1 : prog(t, A.began - 0.6, 0.8), t); person(650, 1070, 0.8, { p: j ? 1 : prog(t, A.began - 0.4, 0.6), up: 1 }); person(740, 1070, 0.8, { p: j ? 1 : prog(t, A.began - 0.2, 0.6), bun: true, sari: 'red' });
      sun(700, 790, 26, j ? 1 : prog(t, A.began, 0.6), t); line([[280, 1072], [800, 1072]], 4, j ? 1 : prog(t, A.began - 0.9, 0.6)); ctx.restore(); }
    // the village below, waving
    hut(200, GD, 0.9, prog(t, L(8), 0.8)); hut(880, GD, 0.8, prog(t, L(8) + 0.2, 0.8)); line([[90, GD], [990, GD]], 4, prog(t, L(8), 0.6));
    for (let i = 0; i < 4; i++) person(360 + i * 110, GD, 0.9, { p: prog(t, L(8) + 0.3 + i * 0.1, 0.5), up: t > A.left ? Math.abs(Math.sin(t * 5 + i)) : 0, bun: i % 2 === 1 });
  }
  const c7 = [[L(8) - 0.3, [540, 900, 1.0]], [A.began, [540, 980, 1.08]], [A.left, [600, 860, 1.0]], [Wd('village', 8) + 0.6, [640, 820, 0.97]]];

  // ═══ 8: 1976: the National Award ═══
  function s8(t) {
    paintText('1976', 540, 300, 150, prog(t, A.y1976 - 0.1, 0.5), TH.hi, 'center', 10);
    paintText('NATIONAL AWARD', 540, 450, 66, prog(t, A.national - 0.1, 0.6), null, 'center', 6);
    line([[150, 1390], [930, 1390]], 6, prog(t, L(9), 0.6)); for (let i = 0; i < 12; i++) line([[180 + i * 64, 1390], [180 + i * 64, 1430]], 4, prog(t, L(9) + 0.2 + i * 0.03, 0.3));
    const give = eio(prog(t, A.award - 0.4, 0.8)), mx = lerp(660, 450, give), my = lerp(980, 1010, give);
    const pj = person(400, 1390, 2.0, { p: prog(t, L(9) + 0.2, 0.6), reachR: give > 0.6 ? [mx - 6, my + 70] : null });
    person(700, 1390, 2.0, { p: prog(t, L(9) + 0.4, 0.6), dir: -1, reachL: t > A.won - 0.2 && give < 0.9 ? [mx + 10, my + 64] : null }); void pj;
    medal(mx, my, 52, prog(t, A.won - 0.3, 0.6), t);
    for (let i = 0; i < 13; i++) person(120 + i * 70, 1600, 0.45, { p: prog(t, L(9) + 0.5 + i * 0.03, 0.4), up: t > A.award ? Math.abs(Math.sin(t * 7 + i)) : 0, bun: i % 2 === 0 });
  }
  const c8 = [[L(9) - 0.3, [540, 940, 1.0]], [A.won, [550, 1040, 1.08]], [A.award + 0.5, [540, 980, 1.02]]];

  // ═══ 9: 1989: his work hangs in a museum in Paris ═══
  function s9(t) {
    paintText('1989', 540, 300, 150, prog(t, A.y1989 - 0.1, 0.5), TH.hi, 'center', 10);
    const pw = prog(t, A.work - 0.2, 0.6); line([[540, 480], [420, 560]], 3, pw); line([[540, 480], [660, 560]], 3, pw); dot(540, 478, 7 * eo(pw));
    line([[380, 560], [700, 560], [700, 800], [380, 800], [380, 560]], 7, pw); tarpa(540, 760, 120, t, prog(t, A.work, 0.8), 0.22);
    museum(330, 1480, 1.05, prog(t, A.museum - 0.3, 0.9)); eiffel(810, 1490, 1.0, prog(t, A.museum + 0.25, 0.8)); line([[90, 1490], [990, 1490]], 4, prog(t, A.museum - 0.4, 0.6));
    for (let i = 0; i < 4; i++) person(420 + i * 70, 1490, 0.5, { p: prog(t, A.hung + 0.2 + i * 0.08, 0.4), bun: i % 2 === 0 });
    paintText('PARIS', 810, 690, 64, prog(t, A.paris - 0.15, 0.4), null, 'center', 8);
  }
  A.hung = Wd('hung', 10);
  const c9 = [[L(10) - 0.3, [540, 700, 1.15]], [A.work, [540, 700, 1.2]], [A.museum - 0.2, [560, 1050, 1.0]], [A.paris + 0.4, [600, 1060, 1.0]]];

  // ═══ 10: 2011: the Padma Shri ═══
  function s10(t) {
    paintText('2011', 540, 300, 150, prog(t, A.y2011 - 0.1, 0.5), TH.hi, 'center', 10);
    medal(540, 930, 160, prog(t, A.received - 0.4, 1.0), t, true);
    paintText('PADMA', 540, 1220, 96, prog(t, A.padma - 0.1, 0.4), null, 'center', 10); paintText('SHRI', 540, 1340, 96, prog(t, A.shri - 0.1, 0.4), null, 'center', 10);
    person(200, GD, 1.6, { bow: 0.35, holdR: 1.75, p: prog(t, L(11) + 0.2, 0.6) }); person(880, GD, 1.4, { bun: true, sari: 'red', up: t > A.shri ? 1 : 0, dir: -1, p: prog(t, L(11) + 0.5, 0.6) });
    line([[90, GD], [990, GD]], 4, prog(t, L(11), 0.6));
  }
  const c10 = [[L(11) - 0.3, [540, 920, 1.0]], [A.received, [540, 980, 1.06]], [A.shri + 0.5, [540, 1000, 1.0]]];

  // ═══ 11: the boy who stopped speaking told his people's story to the whole world ═══
  function s11(t) {
    const g = eio(prog(t, A.told - 0.2, 1.6)), gx = 540, gy = lerp(1300, 960, g), R = lerp(60, 300, g);
    // the boy in the dust again, his drawing grows into the world
    const bk = 1 - prog(t, A.story, 0.8); ctx.globalAlpha = bk; person(250, GD, 1.3, { sit: 1, bow: 0.4, reachR: [330, GD - 40], p: prog(t, L(12), 0.5) }); line([[324, GD - 46], [380, GD]], 4, prog(t, L(12) + 0.2, 0.3)); ctx.globalAlpha = 1;
    line([[90, GD], [990, GD]], 4, prog(t, L(12), 0.5) * bk);
    if (t > A.boy12) { ring(gx, gy, R, 7, prog(t, A.boy12, 0.8)); const pa = prog(t, A.told, 1.0); for (let k = 1; k <= 2; k++) { line(arcPts(gx, gy, R * Math.cos(k * 0.5), R * 0.28 * k, 0, TAU, 50).map(([x, y]) => [x, y - R * 0 ]), 3, pa); }
      line(arcPts(gx, gy, R * 0.45, R, -PI / 2, PI * 1.5, 50), 3, pa); line([[gx - R, gy], [gx + R, gy]], 3, pa);
      // dancers all round the world, holding hands
      const pd = prog(t, A.whole - 0.6, 1.0), n = 22; for (let i = 0; i < n; i++) { if (i / n > pd * 1.2) continue; const a = i / n * TAU + t * 0.25; ctx.save(); ctx.translate(gx + Math.cos(a) * R, gy + Math.sin(a) * R); ctx.rotate(a + PI / 2);
        person(0, 0, 0.55, { armsOut: 1, ph: t * 6 + i, walk: 0.4, bun: i % 2 === 0, sari: i % 3 === 0 ? 'red' : null }); ctx.restore(); } }
    sun(170, 520, 40, prog(t, A.story, 0.6), t); moon(920, 500, 40, prog(t, A.story + 0.2, 0.4));
    paintText('JIVYA SOMA MASHE', 540, 260, 74, prog(t, A.world + 0.6, 0.9), null, 'center', 8); paintText('1934 - 2018', 540, 360, 50, prog(t, A.world + 1.2, 0.6), TH.hi, 'center', 6);
  }
  const c11 = [[L(12) - 0.3, [400, 1320, 1.3]], [A.told, [540, 1100, 1.05]], [A.world, [540, 860, 0.92]], [T.dur, [540, 840, 0.9]]];

  const SC = [[0, s0, c0], [L(2), s1, c1], [L(3), s2, c2], [L(4), s3, c3], [L(5), s4, c4], [L(6), s5, c5], [L(7), s6, c6], [L(8), s7, c7], [L(9), s8, c8], [L(10), s9, c9], [L(11), s10, c10], [L(12), s11, c11]]
    .map(([at, draw, cam], i) => ({ at: i ? at - 0.08 : 0, draw, cam }));

  const cues = [[0.1, 'scribble', 0.35, 1.6], [0.6, 'sparkle', 0.25], [A.village - 0.4, 'scribble', 0.3, 1.0], [A.boy - 0.4, 'pop', 0.3], [A.lost, 'slide', 0.35, 1.5], [A.mother, 'sparkle', 0.3], [A.stopped, 'tock', 0.3],
    [A.drew, 'scribble', 0.35, 0.8], [A.figures, 'scribble', 0.35, 0.8], [A.dust - 0.1, 'bubbles', 0.25, 0.6], [A.stick - 0.4, 'scribble', 0.3, 0.8],
    [A.jivya - 0.1, 'stamp', 0.5], [A.soma - 0.1, 'stamp', 0.4], [A.mashe - 0.1, 'stamp', 0.5],
    [A.women - 0.3, 'pop', 0.3], [A.painted4 - 0.1, 'scribble', 0.35, 2.4], [A.rice - 0.2, 'plop', 0.4], [A.weddings4 - 0.2, 'sparkle', 0.45],
    [A.circles - 0.15, 'pop', 0.45], [A.triangles - 0.15, 'pop', 0.45], [A.triangles + 0.1, 'pop', 0.4], [A.lines - 0.15, 'zip', 0.4], [A.sun - 0.2, 'sparkle', 0.35], [A.moon - 0.1, 'plop', 0.35], [A.people - 0.1, 'boing', 0.4],
    [A.men, 'tock', 0.25], [A.men + 0.3, 'tock', 0.25], [A.men + 0.6, 'tock', 0.25], [A.but - 0.2, 'scribble', 0.35, 1.6], [A.every - 0.2, 'whoosh', 0.35], [A.single, 'whoosh', 0.3], [A.day, 'whoosh', 0.3],
    [A.farmers - 0.3, 'scribble', 0.3, 0.6], [A.fishermen - 0.3, 'bubbles', 0.3, 0.8], [A.tiger - 0.3, 'thud', 0.4], [A.tarpa - 0.3, 'sparkle', 0.35], [A.tarpa, 'boing', 0.3],
    [A.y1970 - 0.1, 'stamp', 0.5], [A.began - 0.8, 'scribble', 0.3, 1.5], [A.paper - 0.2, 'slide', 0.35, 0.6], [A.left - 0.3, 'whoosh', 0.45], [A.left, 'whoosh', 0.35],
    [A.y1976 - 0.1, 'stamp', 0.5], [A.won - 0.3, 'sparkle', 0.4], [A.national - 0.1, 'scribble', 0.3, 0.6], [A.award - 0.2, 'pop', 0.4], [A.award + 0.2, 'sparkle', 0.4],
    [A.y1989 - 0.1, 'stamp', 0.5], [A.work - 0.2, 'tock', 0.35], [A.museum - 0.3, 'scribble', 0.3, 0.9], [A.paris - 0.3, 'zip', 0.35],
    [A.y2011 - 0.1, 'stamp', 0.5], [A.received - 0.4, 'scribble', 0.3, 1.0], [A.padma - 0.1, 'stamp', 0.45], [A.shri - 0.1, 'sparkle', 0.55],
    [A.boy12, 'scribble', 0.3, 0.8], [A.told - 0.2, 'whoosh', 0.4], [A.whole - 0.6, 'boing', 0.3], [A.world, 'sparkle', 0.55], [A.world + 0.6, 'scribble', 0.35, 1.0]];
  for (const s of SC.slice(1)) cues.push([s.at - 0.1, 'whoosh', 0.35]);
  const shots = [['S1', 0, 'title; the village paints itself; mother and son; she rises as dots; he falls silent'], ['S2', L(2), 'little figures drawn in the dust with a stick'], ['S3', L(3), 'JIVYA SOMA MASHE'],
    ['S4', L(4), 'women paint the wedding chowk on a mud wall; rice paste; toran'], ['S5', L(5), 'circle + triangles + lines become a dancing person; sun; moon'], ['S6', L(6), 'men go to the fields; Jivya paints as days race by'],
    ['S7', L(7), 'farmers, fishermen, a tiger, the Tarpa dance'], ['S8', L(8), '1970s: the wall becomes paper; paintings fly away'], ['S9', L(9), '1976: the National Award'],
    ['S10', L(10), '1989: a museum in Paris'], ['S11', L(11), '2011: Padma Shri lotus medal'], ['S12', L(12), 'his dust drawing grows into a world ringed with dancers']]
    .map(([id, at, note], i, a) => ({ id, at: +(+at).toFixed(3), end: +(i < a.length - 1 ? a[i + 1][1] : T.dur).toFixed(3), note }));
  return { SC, cues: cues.map(([t, type, gain, dur]) => ({ t, type, gain, ...(dur ? { dur } : {}) })), shots };
}
