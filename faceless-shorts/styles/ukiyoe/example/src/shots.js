// THE 47 RONIN: the per-video file.
// Twelve prints. Each prints itself on its words (Wd): key block, then the colour blocks slip into register; a great
// wave carries each print away. Two-register prints are split by a band of gold mist. Camera keys [cx, cy, zoom].
import { L, Le, Wd, T } from './core/timing.js';
import { ctx, TH, W, PI, TAU, clamp, lerp, eo, eob, eio, prog, rnd, mix, P2, block, stroke, dot, fadeIn, bg, sky, dawn, ground, snow, rain, petals, water,
  fuji, pine, sakuraTree, roof, castle, wall, gate, shed, bridge, lantern, grave, smoke, scroll, seal, samurai, ink, cartouche } from './core/kit.js';

export function setup() {
  const A = {}; const w = (k, word, line) => (A[k] = Wd(word, line));
  w('y1701', '1701', 0); w('shogun', 'shogun', 0); w('castle', 'castle', 0); w('edo', 'edo', 0); w('official', 'official', 0); w('kira', 'kira', 0); w('mocked', 'mocked', 0); w('lord', 'lord', 0); w('asano', 'asano', 0); w('many', 'many', 0);
  w('drew', 'drew', 1); w('sword', 'sword', 1); w('crime', 'crime', 1); w('death', 'death', 1);
  w('sentenced', 'sentenced', 2); w('n300', '300', 2); w('samurai', 'samurai', 2); w('ronin', 'ronin', 2); w('warriors', 'warriors', 2); w('master', 'master', 2);
  w('walked', 'walked', 3); w('free', 'free', 3);
  w('leader', 'leader', 4); w('oishi', 'oishi', 4); w('moved', 'moved', 4); w('pretended', 'pretended', 4); w('drown', 'drown', 4); w('sake', 'sake', 4); w('spies', 'spies', 4); w('stop', 'stop', 4); w('watching', 'watching', 4);
  w('two', 'two', 5); w('years5', 'years', 5); w('waited', 'waited', 5);
  w('snowy', 'snowy', 6); w('y1703', '1703', 6); w('n47', '47', 6); w('gathered', 'gathered', 6); w('secret', 'secret', 6);
  w('stormed', 'stormed', 7); w('mansion', 'mansion', 7); w('found', 'found', 7); w('woodshed', 'woodshed', 7);
  w('dawn', 'dawn', 8); w('carried', 'carried', 8); w('snow8', 'snow', 8); w('grave', 'grave', 8);
  w('shogun9', 'shogun', 9); w('death9', 'death', 9); w('accepted', 'accepted', 9);
  w('buried', 'buried', 10); w('beside', 'beside', 10); w('lord10', 'lord', 10); w('sengakuji', 'sengakuji', 10);
  w('three', 'three', 11); w('later', 'later', 11); w('people', 'people', 11); w('incense', 'incense', 11);
  w('n47b', '47', 12); w('word', 'word', 12); w('loyalty', 'loyalty', 12);
  const KIRA = { robe: TH.robes[4], hakama: TH.hakama[1], hat: 'eboshi', old: true, swords: false }, ASANO = { robe: TH.robes[0], hakama: TH.hakama[2] };
  const RONIN = (i) => ({ raid: true, hat: 'band', robe: TH.robes[i % 6] });
  /** a band of gold mist between two registers (suyari-gasumi) */
  const mist = (y, h = 120, p = 1) => fadeIn(p, () => { ctx.fillStyle = TH.gold; ctx.beginPath(); ctx.moveTo(-400, y + h * 0.2); for (let x = -400; x <= W + 400; x += 120) { ctx.quadraticCurveTo(x + 30, y - 16, x + 60, y + h * 0.15); ctx.quadraticCurveTo(x + 90, y + h * 0.4, x + 120, y + h * 0.2); }
    ctx.lineTo(W + 400, y + h); for (let x = W + 400; x >= -400; x -= 120) { ctx.quadraticCurveTo(x - 30, y + h + 16, x - 60, y + h * 0.85); ctx.quadraticCurveTo(x - 90, y + h * 0.6, x - 120, y + h * 0.8); } ctx.closePath(); ctx.fill(); ctx.strokeStyle = TH.ink; ctx.lineWidth = 3; ctx.stroke(); });
  /** the gold sliding doors and tatami of the castle hall */
  const hall = (y0, y1, p = 1) => { for (let i = 0; i < 6; i++) { const x = -200 + i * 260; block(P2((r) => r.rect(x, y0, 260, y1 - y0)), mix(TH.gold, '#FFFFFF', 0.2), p, { reg: 0 }); }
    for (let i = 0; i < 3; i++) pine(-60 + i * 460, y1 - 30, 1.1, p * 1.2 - 0.2, i % 2 ? -1 : 1);
    ctx.fillStyle = mix(TH.ground, TH.green, 0.25); ctx.fillRect(-400, y1, W + 800, 1600); ctx.strokeStyle = TH.ink; ctx.lineWidth = 4; for (let x = -200; x < 1300; x += 300) { ctx.beginPath(); ctx.moveTo(x, y1); ctx.lineTo(x - 80, y1 + 1000); ctx.stroke(); }
    for (let y = y1 + 140; y < y1 + 1000; y += 160) { ctx.beginPath(); ctx.moveTo(-400, y); ctx.lineTo(W + 400, y); ctx.stroke(); } };

  // ═══ 0: 1701, the Shogun's castle at Edo; inside, Kira mocks young Asano ═══
  function s0(t) {
    sky(-400, 900); fuji(780, 880, 0.85, prog(t, 0.3, 1.0)); castle(340, 900, 0.85, prog(t, A.castle - 0.5, 1.2)); pine(80, 920, 0.9, prog(t, 0.8, 0.8)); ground(890, TH.ground2);
    mist(870, 150); hall(1010, 1520);
    const fanPh = t > A.mocked ? t * 9 : 0;
    samurai(380, 1690, 2.2, { ...KIRA, hand: t > A.mocked ? 'raise' : 'forward', fan: true, ph: fanPh, p: prog(t, A.kira - 0.5, 0.6) });
    if (t > A.mocked) for (let i = 0; i < 3; i++) { const k = ((t - A.mocked) * 2 + i / 3) % 1; stroke([[440 + k * 40, 1290 - i * 18], [470 + k * 40, 1282 - i * 22]], 5, 1, TH.red); }
    samurai(740, 1690, 2.2, { ...ASANO, dir: -1, pose: 'seiza', bow: 0.35, hand: 'knee', p: prog(t, A.lord - 0.6, 0.6) });
    cartouche('THE 47 RONIN', 540, 170, 66, prog(t, 0.2, 0.7)); cartouche('1701', 800, 330, 56, prog(t, A.y1701 - 0.1, 0.4), { tab: false });
    cartouche('EDO', 800, 460, 44, prog(t, A.edo - 0.1, 0.4), { tab: false }); cartouche('KIRA', 330, 1120, 46, prog(t, A.kira - 0.1, 0.4)); cartouche('ASANO', 760, 1120, 46, prog(t, A.asano - 0.1, 0.4));
  }
  const c0 = [[0, [540, 620, 1.25]], [A.official - 0.4, [540, 620, 1.25]], [A.kira - 0.1, [540, 1340, 1.2]]];

  // ═══ 1: Asano draws his sword; in the castle that meant death ═══
  function s1(t) {
    hall(700, 1420); const dk = prog(t, A.drew - 0.2, 0.3);
    if (dk > 0) { ctx.save(); ctx.globalAlpha = 0.6 * dk; ctx.strokeStyle = TH.ink; ctx.lineWidth = 3; for (let i = 0; i < 40; i++) { const a = i / 40 * TAU; ctx.beginPath(); ctx.moveTo(460 + Math.cos(a) * 340, 1100 + Math.sin(a) * 340); ctx.lineTo(460 + Math.cos(a) * 1400, 1100 + Math.sin(a) * 1400); ctx.stroke(); } ctx.restore(); }
    const up = eio(prog(t, A.drew - 0.1, 0.4)); samurai(400, 1640, 2.9, { ...ASANO, hand: up > 0.5 ? 'up' : 'grip', sword: lerp(0.1, -1.9, up), p: prog(t, L(1) - 0.3, 0.5) });
    const back = eio(prog(t, A.sword - 0.1, 0.4)); samurai(lerp(760, 820, back), 1640, 2.5, { ...KIRA, dir: -1, bow: -0.35 * back, hand: back > 0.5 ? 'up' : 'forward', p: 1 });
    const rk = prog(t, A.death - 0.25, 0.35); if (rk > 0) { ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = 0.85 * rk; ctx.fillStyle = TH.red; ctx.fillRect(-400, -400, W + 800, 2800); ctx.restore(); }
    cartouche('PUNISHED BY DEATH', 540, 330, 54, prog(t, A.death - 0.1, 0.4));
  }
  const c1 = [[L(1) - 0.6, [540, 1100, 1.0]], [A.drew, [470, 1200, 1.15]], [A.death - 0.3, [540, 1080, 1.02]]];

  // ═══ 2: sentenced that same day (white robe, falling blossom); 300 samurai become ronin ═══
  function s2(t) {
    sky(-400, 1000); ground(960, TH.ground2); sakuraTree(760, 980, 1.7, prog(t, L(2) - 0.3, 0.8), t); petals(t, 1);
    block(P2((r) => r.rect(240, 940, 360, 40)), '#F4F1EA', prog(t, L(2), 0.5)); samurai(420, 960, 1.9, { white: true, dir: 1, pose: 'seiza', bow: 0.25, hand: 'knee', p: prog(t, L(2), 0.6) });
    mist(1010, 140); ground(1150);
    const crest = t < A.ronin - 0.1, rp = prog(t, A.n300 - 0.5, 1.0);
    for (let r = 0; r < 5; r++) for (let i = 0; i < 11; i++) { const s = lerp(0.5, 0.78, r / 4), y = lerp(1300, 1790, r / 4), x = 120 + i * 86 + (r % 2) * 40;
      samurai(x, y, s, { robe: TH.robes[(i + r) % 6], hakama: TH.hakama[(i + r) % 3], crest, pose: 'seiza', bow: t > A.master - 0.2 ? 0.5 : 0.1, hand: 'knee', p: clamp(rp * 1.5 - (r * 11 + i) / 80) }); }
    cartouche('300 SAMURAI', 540, 1230, 50, prog(t, A.n300 - 0.1, 0.4) * (1 - prog(t, A.ronin - 0.3, 0.2))); cartouche('RONIN', 540, 1230, 56, prog(t, A.ronin - 0.1, 0.4));
    cartouche('NO MASTER', 540, 1360, 44, prog(t, A.master - 0.3, 0.4), { tab: false });
  }
  const c2 = [[L(2) - 0.6, [540, 760, 1.3]], [A.n300 - 0.6, [540, 760, 1.3]], [A.n300 - 0.1, [540, 1420, 1.15]]];

  // ═══ 3: Kira walks free (a sudden shower over a bridge) ═══
  function s3(t) {
    sky(-400, 1200, 0.3); fuji(300, 1150, 0.6, 1); water(1150, 2400, t); bridge(-120, 1200, 1300, 110, prog(t, L(3) - 0.5, 0.6));
    const k = (t - L(3) + 0.5) / 2.2, x = lerp(320, 640, clamp(k)), yb = 1300 - Math.sin(clamp((x + 120) / 1320) * PI) * 110;
    samurai(x, yb, 1.7, { ...KIRA, walk: 1, ph: t * 7, hand: 'forward', fan: true, p: 1 }); for (let i = 0; i < 2; i++) samurai(x - 250 - i * 160, 1300 - Math.sin(clamp((x - 250 - i * 160 + 120) / 1320) * PI) * 110, 1.3, { robe: TH.robes[5], walk: 1, ph: t * 7 + i, crest: false });
    rain(t, 1); cartouche('FREE', 540, 400, 64, prog(t, A.free - 0.1, 0.35));
  }
  const c3 = [[L(3) - 0.6, [540, 1150, 1.08]], [L(4), [600, 1120, 1.12]]];

  // ═══ 4: Oishi moves away and plays the drunkard; Kira's spies give up ═══
  function s4(t) {
    sky(-400, 900); fuji(700, 880, 0.7, 1); ground(860, TH.ground2); for (let i = 0; i < 4; i++) pine(100 + i * 300, 880, 0.55, 1, i % 2 ? 1 : -1);
    samurai(lerp(260, 700, prog(t, A.moved - 0.4, 1.6)), 860, 1.3, { robe: TH.robes[2], walk: 1, ph: t * 6, crest: false, hand: 'down' });
    mist(880, 140);
    // the tea house: lanterns, shoji, the drinker
    bg2(); function bg2() { ctx.fillStyle = mix(TH.wood, TH.ink, 0.5); ctx.fillRect(-400, 1020, W + 800, 1400); }
    for (let i = 0; i < 4; i++) block(P2((r) => r.rect(60 + i * 250, 1060, 230, 460)), mix(TH.plaster, TH.lamp, 0.12), 1, { reg: 0 });
    ctx.strokeStyle = TH.ink; ctx.lineWidth = 3; for (let i = 0; i < 4; i++) { for (let k = 1; k < 4; k++) { ctx.beginPath(); ctx.moveTo(60 + i * 250 + k * 57, 1060); ctx.lineTo(60 + i * 250 + k * 57, 1520); ctx.stroke(); } for (let k = 1; k < 6; k++) { ctx.beginPath(); ctx.moveTo(60 + i * 250, 1060 + k * 77); ctx.lineTo(290 + i * 250, 1060 + k * 77); ctx.stroke(); } }
    const sp = prog(t, A.spies - 0.3, 0.4) * (1 - prog(t, A.stop + 0.1, 0.5)); if (sp > 0) { ctx.save(); ctx.globalAlpha = 0.75 * sp; ctx.beginPath(); ctx.rect(560, 1060, 480, 460); ctx.clip(); samurai(700, 1520, 1.9, { robe: '#000000', hakama: '#000000', dir: -1, hand: 'point', crest: false }); samurai(900, 1520, 1.8, { robe: '#000000', hakama: '#000000', dir: -1, crest: false }); ctx.restore(); }
    ground(1520, mix(TH.ground, TH.green, 0.25)); lantern(160, 1160, 1.3, 1, t); lantern(920, 1160, 1.3, 1, t);
    for (let i = 0; i < 5; i++) { const x = 560 + i * 60, tilt = i % 2 ? 1.2 : 0; ctx.save(); ctx.translate(x, 1700); ctx.rotate(tilt); block(P2((r) => { r.moveTo(-14, 0); r.quadraticCurveTo(-26, -40, -6, -60); r.lineTo(6, -60); r.quadraticCurveTo(26, -40, 14, 0); r.closePath(); }), TH.plaster, prog(t, A.drown - 0.3 + i * 0.1, 0.4)); ctx.restore(); }
    const drink = t > A.sake - 0.3 && t < A.sake + 1.0; samurai(380, 1760, 2.2, { robe: TH.robes[2], hakama: TH.hakama[1], pose: 'seiza', crest: false, hand: drink ? 'cup' : 'forward', cup: true, bow: drink ? -0.15 : 0.05 + Math.sin(t * 2) * 0.05, p: prog(t, A.pretended - 0.5, 0.5) });
    cartouche('OISHI', 470, 560, 50, prog(t, A.oishi - 0.1, 0.4) * (1 - prog(t, A.pretended - 0.6, 0.3))); cartouche('SPIES', 800, 1120, 44, sp, { tab: false });
  }
  const c4 = [[L(4) - 0.6, [540, 640, 1.25]], [A.moved + 0.5, [560, 640, 1.25]], [A.pretended - 0.3, [540, 1380, 1.2]], [A.spies - 0.4, [600, 1360, 1.14]]];

  // ═══ 5: for almost two years they waited: the seasons turn over Fuji ═══
  const SEAS = [['#F6D5DC', '#C9DDB0', 'petal'], ['#9DB8CF', '#7FA65A', null], ['#E9B07A', '#C88A4A', 'maple'], ['#C9D2DC', '#FFFFFF', 'snow']];
  function s5(t) {
    const k = clamp((t - L(5) + 0.3) / (Le(5) + 0.6 - L(5))) * 3.99, i = Math.floor(k), f = k - i, a = SEAS[i % 4], b = SEAS[(i + 1) % 4], mx = eio(clamp((f - 0.6) / 0.4));
    sky(-400, 1100); fadeIn(0.55, () => { ctx.fillStyle = mix(a[0], b[0], mx); ctx.fillRect(-400, 500, W + 800, 600); }); fuji(540, 1150, 1.2, 1); ground(1100, mix(a[1], b[1], mx));
    pine(130, 1280, 1.0, 1); const cur = mx < 0.5 ? a[2] : b[2];
    if (cur === 'petal') petals(t, 1); if (cur === 'snow') snow(t, 0.8); if (cur === 'maple') for (let j = 0; j < 50; j++) { const x = (rnd(j) * 1400 + t * 30) % 1400 - 160, y = ((rnd(j * 5) * 2300 + t * 90) % 2300) - 200; ctx.save(); ctx.translate(x, y); ctx.rotate(t + j); ctx.fillStyle = j % 2 ? '#C0392B' : '#D9A441'; ctx.beginPath(); for (let q = 0; q < 5; q++) { const an = q / 5 * TAU; ctx.lineTo(Math.cos(an) * 10, Math.sin(an) * 10); ctx.lineTo(Math.cos(an + 0.6) * 4, Math.sin(an + 0.6) * 4); } ctx.fill(); ctx.restore(); }
    samurai(700, 1560, 1.8, { robe: TH.robes[2], hakama: TH.hakama[1], pose: 'seiza', dir: -1, crest: false, hand: 'knee', bow: 0.1 }); samurai(860, 1580, 1.6, { robe: TH.robes[3], pose: 'seiza', dir: -1, crest: false, hand: 'knee' });
    cartouche('2 YEARS', 540, 380, 64, prog(t, A.two - 0.1, 0.4));
  }
  const c5 = [[L(5) - 0.6, [540, 1000, 1.05]], [Le(5) + 0.6, [540, 1060, 1.1]]];

  // ═══ 6: a snowy night in 1703: 47 of them gather in secret ═══
  function s6(t) {
    sky(-400, 1100, 1); dot(820, 380, 60, '#F2EAD0'); for (let i = 0; i < 5; i++) { const x = -60 + i * 280; roof(x + 110, 1000, 300, 120, 1, TH.tile); block(P2((r) => r.rect(x - 20, 1000, 260, 200)), mix(TH.plaster, '#20263F', 0.55), 1, { reg: 0 }); fadeIn(0.9, () => { ctx.fillStyle = TH.snow; ctx.fillRect(x - 30, 960, 280, 18); }); }
    ground(1200, mix(TH.snow, '#B8C2D6', 0.3)); lantern(540, 1250, 1.2, 1, t);
    const pg = prog(t, A.n47 - 0.6, 1.6); for (let i = 0; i < 47; i++) { const r = Math.floor(i / 12), j = i % 12, s = lerp(0.5, 0.95, r / 3), x = 80 + j * 84 + (r % 2) * 40, y = lerp(1330, 1780, r / 3);
      if (i / 47 < pg) samurai(x, y, s, { ...RONIN(i), dir: x < 540 ? 1 : -1, p: 1, hand: i % 5 === 0 ? 'raise' : 'down' }); }
    snow(t, 1); cartouche('1703', 540, 330, 66, prog(t, A.y1703 - 0.1, 0.4), { tab: false }); seal('47', 540, 560, 170, prog(t, A.n47 - 0.15, 0.5));
  }
  const c6 = [[L(6) - 0.6, [540, 900, 1.1]], [A.y1703 + 0.3, [540, 900, 1.1]], [A.n47 - 0.4, [540, 1080, 1.05]]];

  // ═══ 7: they storm Kira's mansion and find him in a woodshed ═══
  function s7(t) {
    sky(-400, 1300, 1); roof(540, 1060, 900, 200, 1, TH.tile); fadeIn(0.9, () => { ctx.fillStyle = TH.snow; ctx.fillRect(140, 880, 800, 16); }); wall(-400, 1480, 1300, 230, 1); gate(380, 1300, 0.9, 1, prog(t, A.stormed - 0.1, 0.4));
    ground(1300, mix(TH.snow, '#B8C2D6', 0.3));
    for (const lx of [120, 640]) { stroke([[lx, 1300], [lx + 60, 1040]], 8, prog(t, A.stormed - 0.3, 0.3), TH.wood); stroke([[lx + 40, 1300], [lx + 100, 1040]], 8, prog(t, A.stormed - 0.3, 0.3), TH.wood); }
    for (let i = 0; i < 10; i++) { const k = prog(t, A.stormed - 0.4 + i * 0.08, 1.2), x = lerp(-80 + i * 40, 380 + (i % 3 - 1) * 30, k), y = 1560 + (i % 3) * 70;
      if (k < 1) samurai(x, y, 0.95, { ...RONIN(i), walk: 1, ph: t * 10 + i, hand: i % 2 ? 'raise' : 'forward', sword: i % 2 ? -1.2 : null }); }
    for (const [lx, k0] of [[150, 0.2], [670, 0.4]]) { const k = prog(t, A.stormed + k0, 1.2); if (k > 0 && k < 1) samurai(lx + 30 * k, lerp(1300, 1060, k), 0.85, { ...RONIN(3), hand: 'up' }); }
    // the woodshed: the door slides open on Kira
    const op = prog(t, A.woodshed - 0.3, 0.5); shed(880, 1700, 1.1, prog(t, A.found - 0.6, 0.5), op);
    if (op > 0) { const dw = 120 * (1 - eio(op)); ctx.save(); ctx.beginPath(); ctx.rect(880 + (-60 + dw) * 1.1, 1700 - 170 * 1.1, (120 - dw) * 1.1, 170 * 1.1); ctx.clip(); samurai(880, 1700, 0.85, { white: true, pose: 'seiza', bow: 0.5, old: true, dir: -1, hand: 'up' }); ctx.restore(); }
    samurai(700, 1760, 1.3, { ...RONIN(1), hand: 'point', p: prog(t, A.found - 0.4, 0.4) }); snow(t, 0.7);
  }
  const c7 = [[L(7) - 0.6, [480, 1220, 1.05]], [A.mansion, [480, 1240, 1.08]], [A.found - 0.3, [760, 1460, 1.3]]];

  // ═══ 8: at dawn they carry it through the snow to their master's grave ═══
  function s8(t) {
    sky(-400, 1200, lerp(0.6, 0.1, prog(t, A.dawn - 0.3, 2.0))); dawn(500, 1200, prog(t, A.dawn - 0.3, 1.5)); fuji(760, 1180, 0.7, 1); water(1200, 2400, t);
    bridge(-140, 1220, 1260, 130, 1); const yb = (x) => 1260 - Math.sin(clamp((x + 140) / 1360) * PI) * 130, k = (t - L(8)) * 70;
    for (let i = 0; i < 9; i++) { const x = 80 + i * 120 + k - 260; if (x < -200 || x > 1300) continue; samurai(x, yb(x), 1.0, { ...RONIN(i), walk: 1, ph: t * 6 + i, hand: i === 4 ? 'raise' : 'down' });
      if (i === 4) { const hx = x + 40, hy = yb(x) - 200; stroke([[hx - 60, hy + 60], [hx + 30, hy - 60]], 5, 1, TH.wood); block(P2((r) => r.ellipse(hx + 34, hy - 54, 20, 18, 0, 0, TAU)), '#F4F1EA', 1, { lw: 2.4 }); } }
    snow(t, 0.6); const pg = prog(t, A.grave - 0.6, 0.6); grave(900, 1700, 1.6, pg, true); smoke(900, 1700 - 30, t, pg); cartouche('DAWN', 540, 440, 60, prog(t, A.dawn - 0.1, 0.4), { tab: false });
  }
  const c8 = [[L(8) - 0.6, [540, 1150, 1.05]], [A.grave - 0.7, [560, 1200, 1.05]], [A.grave, [760, 1460, 1.2]]];

  // ═══ 9: the Shogun sentences them to death; they accept ═══
  function s9(t) {
    bg(mix(TH.wood, TH.ink, 0.45)); block(P2((r) => r.rect(140, 160, 800, 560)), mix(TH.ochre, '#FFFFFF', 0.4), 1, { reg: 0 });
    ctx.save(); ctx.globalAlpha = 0.8; samurai(540, 700, 2.4, { robe: '#000000', hakama: '#000000', pose: 'seiza', crest: false, swords: false, hat: 'eboshi', dir: -1 }); ctx.restore();
    ctx.strokeStyle = TH.ink; ctx.lineWidth = 2; for (let y = 170; y < 720; y += 10) { ctx.beginPath(); ctx.moveTo(140, y); ctx.lineTo(940, y); ctx.stroke(); } block(P2((r) => r.rect(130, 150, 820, 24)), TH.red, 1, { reg: 0 });
    ground(760, mix(TH.ground, TH.green, 0.25)); scroll(540, 1000, 700, 360, prog(t, A.shogun9 - 0.2, 0.9), 4); seal('', 760, 1080, 90, prog(t, A.death9 - 0.15, 0.4));
    for (let r = 0; r < 3; r++) for (let i = 0; i < 9; i++) { const s = lerp(0.6, 0.85, r / 2), y = lerp(1350, 1700, r / 2), x = 130 + i * 104 + (r % 2) * 50;
      samurai(x, y, s, { white: true, pose: 'seiza', bow: t > A.accepted - 0.2 ? 0.75 * eio(prog(t, A.accepted - 0.2 + i * 0.03, 0.4)) : 0, hand: 'knee', dir: -1, p: prog(t, L(9) - 0.3 + r * 0.1, 0.5) }); }
  }
  const c9 = [[L(9) - 0.6, [540, 760, 1.15]], [A.death9 - 0.4, [540, 1000, 1.15]], [A.accepted - 0.4, [540, 1300, 1.08]]];

  // ═══ 10: buried beside their lord at Sengakuji ═══
  function s10(t) {
    sky(-400, 1000); pine(80, 1000, 1.0, 1); pine(1000, 1000, 1.0, 1, -1); ground(980, TH.ground2); gate(540, 1000, 1.2, prog(t, L(10) - 0.3, 0.8), 1);
    grave(540, 1260, 1.5, prog(t, L(10) - 0.1, 0.6), true); smoke(540, 1236, t, 1);
    const pb = prog(t, A.beside - 0.3, 1.4); for (let r = 0; r < 4; r++) for (let i = 0; i < 12; i++) { const n = r * 12 + i; if (n >= 47) continue; const s = lerp(0.6, 1.0, r / 3), x = 90 + i * 82 + (r % 2) * 30, y = lerp(1360, 1760, r / 3);
      grave(x, y, s, clamp(pb * 1.6 - n / 47)); }
    cartouche('SENGAKU-JI', 540, 360, 60, prog(t, A.sengakuji - 0.1, 0.4));
  }
  const c10 = [[L(10) - 0.6, [540, 1150, 1.08]], [A.beside, [540, 1300, 1.05]], [A.sengakuji, [540, 1000, 1.0]]];

  // ═══ 11-12: three hundred years later people still burn incense; 47 graves, one word: loyalty ═══
  function s11(t) {
    sky(-400, 1000); pine(80, 1000, 1.0, 1); pine(1000, 1000, 1.0, 1, -1); ground(980, TH.ground2); gate(540, 1000, 1.2, 1, 1); grave(540, 1260, 1.5, 1, true);
    for (let r = 0; r < 4; r++) for (let i = 0; i < 12; i++) { const n = r * 12 + i; if (n >= 47) continue; const s = lerp(0.6, 1.0, r / 3), x = 90 + i * 82 + (r % 2) * 30, y = lerp(1360, 1760, r / 3);
      grave(x, y, s, 1); smoke(x, y - 26 * s, t + n, prog(t, A.incense - 0.4 + n * 0.02, 0.5), 200 * s); }
    for (let i = 0; i < 5; i++) { const x = 150 + i * 190; samurai(x, 1840, 1.3, { robe: TH.robes[(i + 2) % 6], hakama: TH.hakama[i % 3], crest: false, swords: false, bow: 0.4, hand: 'pray', dir: i % 2 ? -1 : 1, p: prog(t, A.people - 0.4 + i * 0.1, 0.5) }); }
    petals(t, TH.petals); cartouche('300 YEARS LATER', 540, 330, 54, prog(t, A.three - 0.1, 0.4) * (1 - prog(t, A.n47b - 0.5, 0.3)));
    seal('47', 540, 230, 210, prog(t, A.n47b - 0.15, 0.5)); cartouche('LOYALTY', 540, 395, 76, prog(t, A.loyalty - 0.1, 0.5));
  }
  const c11 = [[L(11) - 0.6, [540, 1300, 1.1]], [A.incense, [540, 1400, 1.12]], [A.n47b - 0.5, [540, 960, 1.0]], [T.dur, [540, 940, 1.0]]];

  const SC = [[0, s0, c0], [L(1), s1, c1], [L(2), s2, c2], [L(3), s3, c3], [L(4), s4, c4], [L(5), s5, c5], [L(6), s6, c6], [L(7), s7, c7], [L(8), s8, c8], [L(9), s9, c9], [L(10), s10, c10], [L(11), s11, c11]]
    .map(([at, draw, cam], i) => ({ at: i ? at - 0.08 : 0, draw, cam }));

  const cues = [[0.2, 'stamp', 0.4], [0.4, 'scribble', 0.25, 1.2], [A.y1701 - 0.1, 'stamp', 0.5], [A.castle - 0.5, 'scribble', 0.3, 1.0], [A.edo - 0.1, 'stamp', 0.35], [A.kira - 0.1, 'stamp', 0.4], [A.mocked, 'boing', 0.25], [A.mocked + 0.4, 'boing', 0.2], [A.asano - 0.1, 'stamp', 0.4],
    [A.drew - 0.2, 'zip', 0.55], [A.drew, 'whoosh', 0.45], [A.sword - 0.1, 'slam', 0.4], [A.death - 0.25, 'heartbeat', 0.55], [A.death - 0.1, 'stamp', 0.45],
    [L(2), 'inhale', 0.25], [A.n300 - 0.4, 'scribble', 0.25, 1.4], [A.n300 - 0.1, 'stamp', 0.45], [A.ronin - 0.1, 'stamp', 0.5], [A.master - 0.3, 'tock', 0.3],
    [L(3) - 0.2, 'bubbles', 0.25, 1.2], [A.free - 0.1, 'stamp', 0.45],
    [A.oishi - 0.1, 'stamp', 0.4], [A.moved - 0.3, 'whoosh', 0.25], [A.drown - 0.3, 'pop', 0.25], [A.drown, 'pop', 0.25], [A.sake - 0.3, 'gulp', 0.5], [A.spies - 0.3, 'slide', 0.35, 0.5], [A.stop + 0.1, 'slide', 0.3, 0.5],
    [A.two - 0.1, 'stamp', 0.45], [A.waited, 'tock', 0.25], [A.waited + 0.5, 'tock', 0.25],
    [A.snowy - 0.3, 'whoosh', 0.2], [A.y1703 - 0.1, 'stamp', 0.5], [A.n47 - 0.15, 'slam', 0.5], [A.n47, 'thud', 0.3], [A.gathered, 'thud', 0.3], [A.secret, 'thud', 0.3],
    [A.stormed - 0.3, 'zip', 0.4], [A.stormed - 0.1, 'slam', 0.6], [A.stormed + 0.3, 'thud', 0.4], [A.found - 0.6, 'scribble', 0.25, 0.6], [A.woodshed - 0.3, 'slide', 0.45, 0.5],
    [A.dawn - 0.1, 'stamp', 0.35], [A.dawn, 'sparkle', 0.3], [A.carried, 'thud', 0.2], [A.carried + 0.6, 'thud', 0.2], [A.grave - 0.6, 'scribble', 0.25, 0.6],
    [A.shogun9 - 0.2, 'slide', 0.35, 0.9], [A.death9 - 0.15, 'stamp', 0.6], [A.accepted - 0.2, 'inhale', 0.3],
    [L(10) - 0.3, 'scribble', 0.25, 0.8], [A.beside - 0.3, 'pop', 0.25], [A.beside, 'pop', 0.25], [A.beside + 0.3, 'pop', 0.25], [A.sengakuji - 0.1, 'stamp', 0.45],
    [A.three - 0.1, 'stamp', 0.4], [A.incense - 0.4, 'sizzle', 0.2, 1.2], [A.people - 0.4, 'tock', 0.2], [A.n47b - 0.15, 'slam', 0.55], [A.loyalty - 0.1, 'stamp', 0.5], [A.loyalty + 0.4, 'sparkle', 0.5]];
  for (const s of SC.slice(1)) cues.push([s.at - 0.55, 'whoosh', 0.4]);
  const shots = [['S1', 0, '1701: Edo castle under Fuji; inside the gold hall Kira mocks Asano'], ['S2', L(1), 'Asano draws his sword; speed lines; the print floods red on "death"'],
    ['S3', L(2), 'Asano in white under falling blossom; 300 samurai kneel; their crests go: ronin'], ['S4', L(3), 'Kira walks free over a bridge in a sudden shower'],
    ['S5', L(4), 'Oishi walks away; the tea house: sake, lanterns, spies behind the shoji give up'], ['S6', L(5), 'two years: the seasons turn over Fuji'],
    ['S7', L(6), 'snowy night 1703: 47 ronin in raid coats gather; red seal 47'], ['S8', L(7), 'the gate bursts, ladders, the woodshed door slides open on Kira'],
    ['S9', L(8), 'dawn procession over the bridge in snow to the grave'], ['S10', L(9), 'the Shogun behind the blind; a scroll and seal; they bow in white'],
    ['S11', L(10), 'Sengaku-ji: 47 graves around their lord'], ['S12', L(11), 'visitors burn incense; seal 47; LOYALTY']]
    .map(([id, at, note], i, a) => ({ id, at: +(+at).toFixed(3), end: +(i < a.length - 1 ? a[i + 1][1] : T.dur).toFixed(3), note }));
  return { SC, cues: cues.map(([t, type, gain, dur]) => ({ t, type, gain, ...(dur ? { dur } : {}) })), shots };
}
