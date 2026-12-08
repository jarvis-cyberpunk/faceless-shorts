// THE STATION KEPT OPEN FOR ONE GIRL? : the per-video file.
// Each shot = { at, end, cam: [[t, [cx, cy, zoom]], ...], draw(t) } in world space (1080 x 1920); main.js applies the
// camera, cross-fades where xf is set, then grain, captions and fades. Sound cues: cue(t, type, {dur, gain, pan}).
import { L, Le, Wd, T } from './core/timing.js';
import { X, W, H, PI, TAU, clamp, lerp, eo, eio, eob, prog, hash, theme, TNOW, setLight, sky, land, pine, snow, rails, platform, hut, nameboard, lamp, poles,
  train, girlBack, girlWindow, phone, heartShape, globe, newspaper, stamp, notice, calendar, school, speedLines, bloom, chrome, glint, glintAt, cel, flat, rr, ell, P } from './core/kit.js';

export function setup() {
  const cues = [], shots = [], SC = [];
  const cue = (t, type, o = {}) => cues.push({ t: +t.toFixed(3), type, ...o });
  const shot = (id, at, end, cam, draw, o = {}) => { SC.push({ id, at, end, cam, draw, ...o }); shots.push({ id, at, end, note: o.note || id }); };
  const A = (w, i) => Wd(w, i);

  // ── the station set (shared by several shots) ──
  const RY = 1430, PY = 1470;             // rail top, platform edge
  function station(t, o = {}) {
    theme(o.th || 'dusk'); setLight(o.th === 'dawn' ? -1 : 1, TNOW().rim);
    sky(o.th || 'dusk', o.drift || 0); land(o.th || 'dusk', 1120);
    poles(1300, [140, 620, 1100], 480);
    rails(RY);
    if (o.trainBehind) o.trainBehind();
    platform(40, 1120, PY, 90);
    lamp(660, PY - 22, o.lamp ?? 1);
    nameboard(250, PY - 24, o.boardSnow || 0);
    hut(790, PY - 18, o.lit ?? 1);
    if (o.front) o.front();
    snow(t, o.snow ?? .8, 30, 1);
  }

  // ── 0 · the snowy north, a tiny station (title) ──
  const t0 = 0, t1 = L(1);
  shot('wide', t0, t1, [[0, [540, 780, 1.25]], [3.4, [540, 1150, 1.25]]], (t) => {
    station(t, { lit: .3 });
    const a = 1 - prog(t, 3.0, .8); X.save(); X.setTransform(1, 0, 0, 1, 0, 0);   // the title sits still on screen while the camera sinks
    chrome('THE STATION', 540, 430, 104, prog(t, .55, .5), a); chrome('FOR ONE GIRL?', 540, 560, 104, prog(t, .95, .5), a);
    glintAt(t, 1.4, 860, 400, 70); glintAt(t, 1.9, 230, 590, 50); X.restore();
  }, { note: 'snowy dusk, the camera sinks from the title to the station' });
  cue(0, 'wind', { dur: T.dur, gain: .9 }); cue(.55, 'whoosh', { gain: .6 }); cue(1.35, 'sparkle', { gain: .6 });

  // ── 1 · one platform, one waiting room ──
  const plat = A('platform', 1), room = A('room', 1);
  shot('platform', t1, L(2), [[t1, [640, 1300, 1.55]], [L(2), [760, 1260, 1.75]]], (t) => {
    station(t, { lit: lerp(.3, 1, prog(t, room - .1, .35)) });
    glintAt(t, plat, 300, PY - 28, 60); glintAt(t, room + .1, 890, PY - 248, 70);
  }, { note: 'the platform glints, the hut window lights up' });
  cue(plat, 'pop', { gain: .6 }); cue(room, 'sparkle', { gain: .5 });

  // ── 2 · inside: almost no one waiting ──
  const noone = A('no', 2);
  shot('inside', L(2), L(3), [[L(2), [540, 900, 1.05]], [L(3), [540, 960, 1.18]]], (t) => {
    // back wall (planks), window with snow outside, a clock, an empty bench, a stove glowing
    const wg = X.createLinearGradient(0, 0, 0, H); wg.addColorStop(0, '#6e3e44'); wg.addColorStop(1, '#3e2030'); X.fillStyle = wg; X.fillRect(0, 0, W, H);
    X.strokeStyle = 'rgba(20,5,15,.35)'; X.lineWidth = 4; for (let x = 0; x < W; x += 90) { X.beginPath(); X.moveTo(x, 0); X.lineTo(x, 1300); X.stroke(); }
    X.save(); X.beginPath(); X.rect(250, 380, 580, 480); X.clip(); X.translate(-120, -560); X.scale(1, 1); theme('dusk'); sky('dusk'); land('dusk', 1120); X.restore();
    X.save(); X.beginPath(); X.rect(250, 380, 580, 480); X.clip(); snow(t, .5, 20, 4); X.restore();
    flat(() => X.rect(250, 380, 580, 480), 'rgba(0,0,0,0)', 0); X.strokeStyle = '#e8dcc8'; X.lineWidth = 20; X.strokeRect(250, 380, 580, 480); X.lineWidth = 10; X.beginPath(); X.moveTo(540, 380); X.lineTo(540, 860); X.moveTo(250, 620); X.lineTo(830, 620); X.stroke();
    X.strokeStyle = '#26193d'; X.lineWidth = 3; X.strokeRect(240, 370, 600, 500);
    X.fillStyle = 'rgba(255,255,255,.25)'; P([[290, 400], [340, 400], [270, 600], [260, 560]]); X.fill();
    // clock with a ticking second hand
    setLight(1, '#ffc27a'); cel(() => ell(900, 300, 80, 80), '#fffaf0', '#d8ccc0', { k: 10, rim: null });
    X.strokeStyle = '#26193d'; X.lineWidth = 6; X.beginPath(); X.moveTo(900, 300); X.lineTo(900, 250); X.moveTo(900, 300); X.lineTo(936, 318); X.stroke();
    const sec = Math.floor(t * 1) / 60 * TAU; X.strokeStyle = '#e0283c'; X.lineWidth = 3; X.beginPath(); X.moveTo(900, 300); X.lineTo(900 + Math.sin(sec) * 66, 300 - Math.cos(sec) * 66); X.stroke();
    // timetable poster
    cel(() => X.rect(100, 420, 110, 160), '#fbf8ef', '#d6cfc0', { k: 6, rim: null, inner: () => { X.fillStyle = '#3a6ad0'; X.fillRect(100, 420, 110, 26); X.fillStyle = '#a89c8c'; for (let i = 0; i < 5; i++) X.fillRect(112, 462 + i * 22, 86 - (i % 2) * 20, 8); } });
    // floor, bench, stove
    X.fillStyle = '#2a1626'; X.fillRect(0, 1300, W, 620);
    cel(() => rr(110, 1080, 860, 50, 10), '#c9844e', '#8a4a2a', { k: 10 }); cel(() => rr(110, 940, 860, 40, 10), '#c9844e', '#8a4a2a', { k: 8 });
    for (const lx of [150, 900]) flat(() => X.rect(lx, 1130, 30, 170), '#4a3040', 3);
    X.fillStyle = 'rgba(0,0,0,.35)'; ell(540, 1310, 480, 24); X.fill();
    cel(() => rr(860, 1150, 150, 150, 18), '#4a4a5a', '#2a2a3a', { k: 10, inner: () => { const fl = .7 + Math.sin(t * 9) * .15; X.fillStyle = `rgba(255,140,60,${fl})`; rr(890, 1200, 90, 50, 10); X.fill(); } });
    X.save(); X.globalAlpha = .25 + Math.sin(t * 9) * .05; const sg = X.createRadialGradient(935, 1225, 10, 935, 1225, 380); sg.addColorStop(0, 'rgba(255,150,70,.9)'); sg.addColorStop(1, 'rgba(255,120,50,0)'); X.fillStyle = sg; X.fillRect(500, 850, 900, 800); X.restore();
    glintAt(t, noone, 540, 1060, 50);
  }, { note: 'inside the hut: an empty bench, the clock ticks, snow at the window' });
  for (let s = Math.ceil(L(2)); s < L(3); s++) cue(s, 'tock', { gain: .5 });

  // ── 3 · 2016: the internet falls in love ──
  const yr = A('twenty', 3), love = A('love', 3);
  shot('phones', L(3), L(4), [[L(3), [540, 960, 1]], [L(4), [540, 960, 1.06]]], (t) => {
    const g = X.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1a1048'); g.addColorStop(1, '#5a2a78'); X.fillStyle = g; X.fillRect(0, 0, W, H);
    speedLines(540, 900, .12, '#ff8fd0', 50);
    chrome('2016', 540, 300, 190, prog(t, yr - .1, .45));
    const ph = [[280, 900, -.14, yr + .45, '8.1K'], [800, 840, .12, yr + .75, '23K'], [540, 1150, 0, love - .1, '120K']];
    for (const [x, y, r, at, likes] of ph) { const k = prog(t, at, .35); if (k <= 0) continue; phone(x, y + (1 - eob(k)) * 200, .95 * eob(k), likes, prog(t, love + .1, .3), r); }
    for (let i = 0; i < 16; i++) { const st = love + i * .12; if (t < st) continue; const k = (t - st) / 2.2; if (k > 1) continue;
      X.save(); X.globalAlpha = 1 - k; heartShape(140 + hash(i) * 800 + Math.sin(k * 6 + i) * 30, 1450 - k * 900, 16 + hash(i * 3) * 22, i % 3 ? '#ff3d6e' : '#ff8fc8'); X.restore(); }
  }, { note: '2016 in chrome, phones pop up, hearts float' });
  cue(yr, 'whoosh', { gain: .7 }); cue(yr + .45, 'pop'); cue(yr + .75, 'pop'); cue(love - .1, 'pop'); cue(love + .1, 'sparkle', { gain: .7 });

  // ── 4+5 · one girl waits; the train comes, she boards, it leaves ──
  const one = A('one', 4), school4 = A('school', 5);
  const arrive0 = L(4) + .2, stopAt = L(5) - .1, doorOpen = stopAt + .15, board = doorOpen + .35, doorClose = L(6) - .75, leave = L(6) - .55;
  const trainX = (t) => t < stopAt ? lerp(-200, 760, eo((t - arrive0) / (stopAt - arrive0))) : t < leave ? 760 : 760 + Math.pow(t - leave, 2) * 520;
  const doorK = (t) => clamp(prog(t, doorOpen, .3)) * (1 - prog(t, doorClose, .3));
  function girlAndTrain(t, freeze) {
    station(t, { lit: 1, snow: freeze ? 0 : .8, trainBehind: () => { if (t > arrive0) train(trainX(t), RY + 4, { door: doorK(t), lit: .3 }); },
      front: () => { const bk = prog(t, board, .55); if (bk >= 1) return; X.save(); X.globalAlpha = 1 - clamp((bk - .6) / .4); girlBack(lerp(420, 400, bk), PY - 8 - bk * 34, .62 - bk * .1, t, { breath: bk === 0, walk: bk > 0 }); X.restore(); } });
  }
  shot('girl', L(4), L(6), [[L(4), [470, 1160, 1.9]], [one + .4, [470, 1180, 2.1]], [stopAt - .3, [470, 1200, 1.5]], [L(6), [520, 1180, 1.4]]], (t) => {
    girlAndTrain(t); glintAt(t, one, 470, PY - 390, 46);
  }, { note: 'the girl waits on the platform; the train pulls in, she boards, it leaves' });
  cue(arrive0, 'train', { dur: stopAt - arrive0 + .3, gain: .9 }); cue(doorOpen, 'chime', { gain: .8 }); cue(doorClose, 'chime', { gain: .6 }); cue(leave, 'train', { dur: 1.6, gain: .7 });

  // ── 6 · viral around the world ──
  const viral = A('viral', 6), world = A('world', 6);
  shot('globe', L(6), L(7), [[L(6), [540, 900, 1]], [L(7), [540, 900, 1.08]]], (t) => {
    const g = X.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0e0a34'); g.addColorStop(1, '#3a1a5a'); X.fillStyle = g; X.fillRect(0, 0, W, H);
    for (let i = 0; i < 90; i++) { X.fillStyle = `rgba(255,255,255,${.2 + hash(i) * .6})`; X.fillRect(hash(i * 2) * W, hash(i * 5) * H, 2, 2); }
    globe(540, 900, 330, t * 1.4);
    chrome('VIRAL!', 540, 360, 150, prog(t, viral - .05, .4));
    for (let i = 0; i < 12; i++) { const st = L(6) + .2 + i * .1; if (t < st) continue; const k = eo((t - st) / .6), a = i / 12 * TAU + t * .6, r = 330 + k * 120;
      const x = 540 + Math.cos(a) * r, y = 900 + Math.sin(a) * r * .9; X.save(); X.globalAlpha = Math.min(1, k * 2);
      if (i % 2) heartShape(x, y, 22); else { cel(() => ell(x, y, 26, 26), '#3a6ad0', '#24489a', { k: 4, rim: null }); X.strokeStyle = '#fff'; X.lineWidth = 4; X.beginPath(); X.moveTo(x - 10, y + 6); X.lineTo(x + 8, y - 8); X.moveTo(x - 2, y - 8); X.lineTo(x + 8, y - 8); X.lineTo(x + 8, y + 2); X.stroke(); }
      X.restore(); }
    glintAt(t, world, 380, 700, 60);
  }, { note: 'a spinning globe, share icons orbit, VIRAL!' });
  cue(L(6), 'whoosh', { gain: .6 }); cue(viral, 'sparkle', { gain: .7 }); for (let i = 0; i < 6; i++) cue(L(6) + .2 + i * .2, 'pop', { gain: .45 });

  // ── 7 · but here's the thing (freeze) ──
  shot('freeze', L(7), L(8), [[L(7), [470, 1180, 1.5]], [L(8), [470, 1180, 1.75]]], (t) => {
    X.save(); X.filter = 'grayscale(1) contrast(1.15) brightness(.8)'; girlAndTrain(board + .1, true); X.restore();
    X.save(); X.setTransform(1, 0, 0, 1, 0, 0); X.fillStyle = 'rgba(60,20,90,.35)'; X.fillRect(0, 0, W, H); speedLines(540, 900, .55 * (1 - prog(t, L(7) + .6, .6) * .5), '#fff', 80);
    X.fillStyle = `rgba(255,255,255,${1 - prog(t, L(7), .18)})`; X.fillRect(0, 0, W, H); X.restore();
  }, { note: 'freeze-frame: grey, speed lines, a flash' });
  cue(L(7), 'sting', { gain: 1 }); cue(L(7), 'slam', { gain: .5 });

  // ── 8 · that part wasn't really true ──
  const tru = A('true', 8);
  shot('paper', L(8), L(9), [[L(8), [540, 900, 1]], [L(9), [540, 900, 1.08]]], (t) => {
    const g = X.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#4a2a3a'); g.addColorStop(1, '#2a1626'); X.fillStyle = g; X.fillRect(0, 0, W, H);
    X.strokeStyle = 'rgba(0,0,0,.25)'; X.lineWidth = 3; for (let y = 60; y < H; y += 140) { X.beginPath(); X.moveTo(0, y); X.lineTo(W, y + 30); X.stroke(); }
    const k = eob(prog(t, L(8) - .05, .45)); newspaper(540, lerp(-500, 880, k), 1.15, lerp(-.4, -.06, k));
    stamp(560, 980, 'NOT QUITE', prog(t, tru - .08, .22));
  }, { note: 'the viral newspaper; a red NOT QUITE stamp' });
  cue(L(8) - .05, 'whoosh', { gain: .6 }); cue(tru + .05, 'stamp', { gain: 1 });

  // ── 9 · closing anyway, for lack of passengers ──
  const anyway = A('anyway', 9), pass = A('passengers', 9);
  shot('notice', L(9), L(10), [[L(9), [540, 820, 1.2]], [L(10), [540, 860, 1.3]]], (t) => {
    theme('dusk'); setLight(1, '#ffc27a'); sky('dusk'); land('dusk', 1120); pine(120, 1500, 520); pine(960, 1480, 460);
    notice(540, 1470, prog(t, anyway, pass - anyway + .5));
    glintAt(t, anyway, 790, 360, 56); snow(t, .7, 30, 2);
  }, { note: 'a CLOSING notice; the passenger bars shrink' });
  cue(anyway, 'pop', { gain: .6 }); cue(anyway + .1, 'slide', { dur: pass - anyway + .5, gain: .6 });

  // ── 10 · when the timetable changes each March ──
  const march = A('march', 10);
  shot('calendar', L(10), L(11), [[L(10), [540, 860, 1.1]], [L(11), [540, 860, 1.18]]], (t) => {
    const wg = X.createLinearGradient(0, 0, 0, H); wg.addColorStop(0, '#6e3e44'); wg.addColorStop(1, '#3e2030'); X.fillStyle = wg; X.fillRect(0, 0, W, H);
    X.strokeStyle = 'rgba(20,5,15,.35)'; X.lineWidth = 4; for (let x = 0; x < W; x += 90) { X.beginPath(); X.moveTo(x, 0); X.lineTo(x, H); X.stroke(); }
    setLight(1, '#ffc27a'); calendar(540, 880, prog(t, L(10) + .1, march - L(10) - .05), 1.2);
    glintAt(t, march + .05, 790, 560, 70);
  }, { note: 'calendar pages fly off; MARCH lands' });
  cue(L(10) + .3, 'whoosh', { gain: .5 }); cue(L(10) + .3 + (march - L(10)) / 3, 'whoosh', { gain: .5 }); cue(march, 'pop', { gain: .8 });

  // ── 11 · which is also when Japanese schools finish ──
  const fin = A('finish', 11);
  shot('school', L(11), L(12), [[L(11), [540, 1000, 1.15]], [L(12), [540, 960, 1.25]]], (t) => {
    theme('dusk'); setLight(1, '#ffc27a'); sky('dusk', 0); land('dusk', 1200); school(540, 1380, prog(t, fin - .1, 1.6)); pine(90, 1520, 420); pine(1000, 1540, 380);
    glintAt(t, fin, 540, 800, 60); snow(t, .8, 30, 3);
  }, { note: 'a school at dusk; its bell rings on "finish"' });
  cue(fin - .1, 'bell', { gain: .8 });

  // ── 12 · what was true is quieter ──
  shot('quiet', L(12), L(13), [[L(12), [540, 1150, 1.25]], [L(13), [560, 1170, 1.35]]], (t) => {
    station(t, { lit: 1, snow: .5 }); bloom(.35);
  }, { note: 'the platform at dusk, very still', xf: .5 });

  // ── 13 · one of its last riders ──
  const last = A('last', 13);
  shot('alone', L(13), L(14), [[L(13), [440, 1160, 2.3]], [L(14), [440, 1140, 2.55]]], (t) => {
    station(t, { lit: 1, snow: .6, front: () => girlBack(420, PY - 8, .62, t, { breath: true }) }); bloom(.25);
    glintAt(t, last, 470, PY - 400, 34);
  }, { note: 'close: the girl alone on the platform, breath steaming' });

  // ── 14 · on the first of March, to her graduation ──
  const grad = A('graduation', 14);
  shot('window', L(14), L(15), [[L(14), [500, 1200, 2.2]], [grad, [445, 1236, 3.3]], [L(15), [440, 1238, 3.5]]], (t) => {
    theme('dusk'); setLight(1, '#ffc27a'); sky('dusk', -t * 20); land('dusk', 1120);
    for (let i = 0; i < 6; i++) { const x = ((i * 260 - t * 900) % 1560 + 1560) % 1560 - 240; pine(x, 1460, 300 + (i % 3) * 60); }
    rails(1430); const tx = 900; train(tx, 1434, { lit: .3, inside: { win: 2, draw: (cx, by) => girlWindow(cx, by, .5, t) } });
    for (let i = 0; i < 2; i++) { const x = ((i * 780 - t * 1500) % 1560 + 1560) % 1560 - 240; X.fillStyle = 'rgba(40,20,50,.85)'; X.fillRect(x, 700, 30, 1000); }
    snow(t, .6, -500, 5); bloom(.3 + .2 * prog(t, grad, .6));
    glintAt(t, grad, 452, 1210, 18);
  }, { note: 'her silhouette at the train window with flowers; fields rush by' });
  cue(L(14), 'train', { dur: Le(14) - L(14) + .4, gain: .55 }); cue(grad, 'sparkle', { gain: .6 });

  // ── 15 · a few weeks later, the last train passed (night) ──
  const lastT = A('last', 15), passed = A('passed', 15);
  shot('night', L(15), L(16), [[L(15), [540, 1180, 1.3]], [L(16), [560, 1190, 1.35]]], (t) => {
    const x = lerp(-300, 3700, prog(t, lastT - .7, 2.7));
    station(t, { th: 'night', lit: 1, lamp: 1, snow: .9, trainBehind: () => train(x, RY + 4, { lit: 1, headlight: 1 }) });
  }, { note: 'night: the last train rushes past without stopping', xf: .45 });
  cue(lastT - .6, 'train', { dur: 2.4, gain: 1 });

  // ── 16 · the little station closed for good ──
  const closed = A('closed', 16), good = A('good', 16);
  shot('dark', L(16), L(17), [[L(16), [640, 1240, 1.6]], [L(17), [600, 1250, 1.7]]], (t) => {
    const fl = t < good ? 1 : t < good + .5 ? (Math.sin((t - good) * 60) > 0 ? .8 : 0) : 0;
    station(t, { th: 'night', lit: 1 - prog(t, closed, .25), lamp: fl, snow: 1, boardSnow: prog(t, L(16), Le(16) - L(16) + .8) });
  }, { note: 'the hut window goes dark, the lamp flickers off, snow covers the sign' });
  cue(closed, 'click', { gain: .8 }); cue(good + .05, 'click', { gain: .6 });

  // ── 17 · the truth isn't a miracle (dawn) ──
  shot('dawn', L(17), L(18), [[L(17), [540, 1150, 1.25]], [L(18), [540, 1120, 1.3]]], (t) => {
    station(t, { th: 'dawn', lit: 0, lamp: 0, snow: .25, boardSnow: 1 }); bloom(.4, 'rgba(255,230,190,.6)');
  }, { note: 'dawn over the empty, snowed-in platform', xf: .7 });

  // ── 18 · just a girl, a train, and a goodbye ──
  const bye = A('goodbye', 18);
  shot('far', L(18), T.dur, [[L(18), [540, 1050, 1.15]], [T.dur, [540, 960, 1.0]]], (t) => {
    theme('dawn'); setLight(-1, '#fff0c0'); sky('dawn'); land('dawn', 1120);
    rails(1236); train(lerp(-100, 1500, prog(t, L(18) - .2, T.dur - L(18))), 1240, { s: .28, lit: .3 });
    pine(80, 1560, 560); pine(1010, 1600, 480);
    snow(t, .35, 20, 6); bloom(.35, 'rgba(255,230,190,.6)');
    const a = prog(t, bye + .5, .8); chrome('KYU-SHIRATAKI', 540, 560, 88, a); X.save(); X.globalAlpha = a; X.font = '700 52px Fredoka, sans-serif'; X.textAlign = 'center'; X.fillStyle = '#2a1d63'; X.fillText('1947 – 2016', 540, 670); X.textAlign = 'left'; X.restore();
  }, { note: 'a tiny train crosses the dawn snowfield; KYU-SHIRATAKI 1947-2016', xf: .5 });
  cue(bye + .5, 'sparkle', { gain: .5 });

  return { SC, shots, cues };
}
