// HOW GANESHA GOT HIS ELEPHANT HEAD: the per-video file.
// One shadow screen, four sets (the palace on Kailash, the northern forest, the palace again, the final blessing).
// Puppets enter, act and leave on the spoken words (Wd); scene changes = the lamp dips; big moments = shake + flicker.
import { L, Wd, T } from './core/timing.js';
import { g, layer, TH, W, PI, GROUND, clamp, lerp, eio, eob, prog, win, rnd, circ, ell, smooth, fillP, hole,
  parvati, boy, boyHead, shiva, gana, elephant, mouse, elephantHead, kailash, doorway, tree, pot, bowl, diya, cutText, glow } from './core/kit.js';

/** draw fn on layer k at opacity a (back to the near layer after) */
const on = (k, a, fn) => { if (a <= 0) return; layer(k); g.globalAlpha = a; fn(); g.globalAlpha = 1; layer(2); };
/** a walk from x0 to x1 between t0 and t1: [x, walk phase or null when standing] */
const walkX = (t, t0, t1, x0, x1, rate = 9) => { const k = prog(t, t0, t1 - t0); return [lerp(x0, x1, eio(k)), k > 0 && k < 1 ? t * rate : null]; };

export function setup() {
  const A = {
    kailash: Wd('kailash', 0), parvati: Wd('parvati', 0), bath: Wd('bath', 0),
    no1: Wd('no', 1), guard: Wd('guard', 1), door1: Wd('door', 1),
    turmeric: Wd('turmeric', 2), shaped: Wd('shaped', 2), boy: Wd('boy', 2), breathed: Wd('breathed', 2), life: Wd('life', 2),
    son: Wd('son', 3), said: Wd('said', 3), door3: Wd('door', 3),
    soon: Wd('soon', 4), tall: Wd('tall', 4), stranger: Wd('stranger', 4), shiva: Wd('shiva', 4), home: Wd('home', 4),
    raised: Wd('raised', 5), staff: Wd('staff', 5), stop: Wd('stop', 5), inside: Wd('inside', 5),
    never: Wd('never', 6), anger: Wd('anger', 6), trident: Wd('trident', 6), flashed: Wd('flashed', 6), head6: Wd('head', 6), flew: Wd('flew', 6),
    ran: Wd('ran', 7), cry: Wd('cry', 7), shook: Wd('shook', 7), worlds: Wd('worlds', 7),
    right: Wd('right', 8), sent: Wd('sent', 8), helpers: Wd('helpers', 8), north: Wd('north', 8), first8: Wd('first', 8), creature: Wd('creature', 8),
    great: Wd('great', 9), elephant: Wd('elephant', 9),
    gave: Wd('gave', 10), eleHead: Wd('elephant', 10), head10: Wd('head', 10), opened: Wd('opened', 10), eyes: Wd('eyes', 10),
    ganapati: Wd('ganapati', 11), leader: Wd('leader', 11), blessed: Wd('blessed', 11), worshipped: Wd('worshipped', 11), first11: Wd('first', 11), god: Wd('god', 11),
    today: Wd('today', 12), beginning: Wd('beginning', 12), ganesha: Wd('ganesha', 12) };
  // the four sets
  const S1 = A.sent + 0.35, S2 = L(10) - 0.25, S3 = L(12) - 0.3, CUTS = [S1, S2, S3];
  const DOOR = 990, GD = GROUND, DS = 1.12;

  // ── camera [cx, cy, zoom] ──
  const cam = [[0, [540, 960, 1.0]], [A.kailash + 0.4, [540, 1000, 1.06]], [A.parvati + 0.6, [500, 1060, 1.14]], [A.turmeric - 0.3, [560, 1080, 1.2]], [A.life + 0.6, [600, 1090, 1.24]], [A.son, [620, 1040, 1.12]],
    [A.soon - 0.2, [540, 1020, 1.08]], [A.shiva + 0.3, [500, 1020, 1.1]], [A.stop - 0.3, [600, 1060, 1.18]], [A.never, [520, 1030, 1.1]], [A.anger, [500, 1020, 1.14]], [A.head6 + 0.2, [580, 1000, 1.06]],
    [A.cry - 0.2, [680, 1080, 1.2]], [A.worlds + 0.5, [600, 1000, 1.02]], [S1 - 0.01, [560, 1020, 1.06]], [S1, [540, 1040, 1.1]], [A.creature, [560, 1040, 1.08]], [A.elephant + 0.4, [640, 1000, 1.02]],
    [S2 - 0.01, [640, 1000, 1.02]], [S2, [560, 1060, 1.14]], [A.head10 + 0.2, [620, 1100, 1.22]], [A.eyes + 0.6, [600, 1040, 1.1]], [A.ganapati + 0.4, [540, 1000, 1.04]], [A.blessed, [560, 1030, 1.1]], [A.god + 0.5, [540, 1020, 1.06]],
    [S3 - 0.01, [540, 1020, 1.06]], [S3, [540, 1080, 1.16]], [A.ganesha + 0.5, [540, 1000, 1.06]], [T.dur, [540, 980, 1.02]]];
  const shake = (t) => { let a = 0;
    if (win(t, A.stop, A.stop + 0.3)) a = 6 * (1 - prog(t, A.stop, 0.3));
    if (win(t, A.flashed, A.flashed + 0.5)) a = Math.max(a, 12 * (1 - prog(t, A.flashed, 0.5)));
    if (win(t, A.cry, A.worlds + 1.0)) a = Math.max(a, 18 * (1 - prog(t, A.cry, A.worlds + 1.0 - A.cry)) + (win(t, A.worlds, A.worlds + 0.4) ? 8 : 0));
    if (win(t, A.eyes, A.eyes + 0.35)) a = Math.max(a, 5);
    return [Math.sin(t * 57) * a, Math.cos(t * 43) * a * 0.7]; };
  // ── the lamp: where it is, how dim, colour wash ──
  const light = (t) => { let dark = 0; for (const c of CUTS) dark = Math.max(dark, 1 - Math.abs(t - c) / 0.4);
    if (t > A.head6 + 0.3 && t < A.ran + 0.3) dark = Math.max(dark, 0.4 * prog(t, A.head6 + 0.3, 0.5) * (1 - prog(t, A.ran - 0.2, 0.5)));
    let tint = null; const ang = prog(t, A.anger - 0.2, 0.5) * (1 - prog(t, A.head6 + 0.6, 0.8)), cr = win(t, A.cry, A.worlds + 1.2) ? 0.7 * (1 - prog(t, A.cry, A.worlds + 1.2 - A.cry)) : 0, a = Math.max(ang * 0.55, cr);
    if (a > 0.01) tint = `rgba(255,70,40,${a.toFixed(3)})`;
    const fl = win(t, A.cry, A.worlds + 1) ? Math.sin(t * 41) * 40 : 0;
    return { x: 540 + fl, y: 760 - fl * 0.5, dark, tint }; };

  // ═══ set 1: the palace on Kailash (0 → S1) ═══
  function palace(t, t0, doorOpen) {
    on(0, prog(t, A.kailash - 0.2, 0.8), () => kailash(560, 1300, 1.25));
    on(1, 1, () => { tree(90, GD, 1.0, t); doorway(DOOR, GD, 0.88, doorOpen); });
    void t0;
  }
  function set1(t) {
    // title cards up on sticks, then down on "Kailash"
    const tp = Math.min(prog(t, 0.05, 0.5), 1 - prog(t, A.kailash + 0.2, 0.5)), tp2 = Math.min(prog(t, 0.25, 0.5), 1 - prog(t, A.kailash + 0.3, 0.5));
    let open = 0; if (t > A.door3 - 0.4) open = Math.min(eio(prog(t, A.door3 - 0.4, 0.4)), 1 - eio(prog(t, A.door3 + 1.0, 0.4)));
    if (t > A.ran - 0.6) open = Math.min(eio(prog(t, A.ran - 0.6, 0.4)), 1 - eio(prog(t, A.ran + 0.7, 0.4)));
    on(1, prog(t, A.door1 - 1.5, 0.6), () => doorway(DOOR, GD, DS, open));
    on(0, prog(t, A.kailash - 0.2, 0.8), () => kailash(560, 1300, 1.25));
    on(1, prog(t, 0.6, 0.8), () => tree(90, GD, 1.0, t));
    cutText('HOW GANESHA GOT', 540, 360, 74, tp); cutText('HIS ELEPHANT HEAD', 540, 500, 74, tp2);

    // the bath pot + steam on "bath"
    const potA = prog(t, A.bath - 0.3, 0.4) * (1 - prog(t, A.turmeric - 0.6, 0.4));
    on(2, potA, () => pot(600, GD, 1.3));
    if (potA > 0) for (let i = 0; i < 6; i++) { const k = ((t * 0.5 + i / 6) % 1); glow(540 + Math.sin(k * 6 + i) * 30, GD - 140 - k * 220, 40 + k * 30, potA * (1 - k) * 0.5); }
    // turmeric bowl and the boy shaped from it
    const bowlA = prog(t, A.turmeric - 0.3, 0.4) * (1 - prog(t, A.son - 0.5, 0.5));
    on(2, bowlA, () => bowl(540, GD, 1.3));
    const lump = prog(t, A.shaped - 0.4, 0.6) * (1 - prog(t, A.boy, 0.3)), grow = eob(prog(t, A.boy - 0.1, 0.6));
    if (lump > 0) on(2, 1, () => { const k = lump, r = 30 + 40 * k; fillP(smooth([[640 - r, GD], [640 - r * 0.8, GD - r * 1.4], [640, GD - r * 2.2], [640 + r * 0.8, GD - r * 1.4], [640 + r, GD]]), 'yellow'); });
    // the boy: grows on "boy", life motes on "breathed", walks to the door on "door"
    let bx = 640, bdir = -1, bph = null; if (t > A.door3 - 1.2) { [bx, bph] = walkX(t, A.door3 - 1.2, A.door3 - 0.1, 640, 660); bdir = t < A.door3 + 0.6 ? 1 : -1; }
    const head6 = A.head6, fallK = eio(prog(t, head6 + 0.1, 0.7));
    const staffA = t < A.raised ? null : t < A.raised + 0.5 ? lerp(0, 0.2, prog(t, A.raised, 0.5)) : t < A.stop - 0.15 ? 0.2 : t < A.head6 ? lerp(0.2, 1.35, eob(prog(t, A.stop - 0.15, 0.25))) : null;
    if (grow > 0) {
      const armF = staffA == null ? (t > A.son && t < A.door3 - 1.2 ? [0.2, 0.3] : [0.3, 0.4]) : staffA > 1 ? [1.3, 0.1] : [0.5, -0.4];
      const st = staffA == null && t > A.soon - 0.5 && t < A.raised ? 0 : staffA;   // holds the staff upright while he waits
      const bo = { s: 1.25 * grow, dir: bdir, walk: bph, staff: t > A.soon - 0.5 && t < A.head6 + 0.05 ? st : null, armF, head: t > head6 ? 'none' : 'human', rot: -fallK * 1.45 };
      if (t > A.door3 - 0.1 && t < A.soon - 0.5) bo.staff = null;
      const fallY = fallK * 200;
      const r = boy(bx, GD + fallY, t, bo);
      // the head flies away on "head ... flew away"
      if (t > head6 && t < head6 + 1.6) { const k = prog(t, head6, 1.4); const hx = r.neck[0] + k * 700, hy = r.neck[1] - Math.sin(k * PI * 0.8) * 420 + k * k * 300; boyHead(hx, hy, k * 9, 1.25); }
    }
    if (t > A.breathed - 0.2 && t < A.son) for (let i = 0; i < 14; i++) { const k = ((t - A.breathed) * 0.8 + i / 14) % 1; glow(lerp(470, 650, k) + Math.sin(k * 8 + i) * 20, lerp(GD - 330, GD - 260, k) - Math.sin(k * PI) * 80, 22, (1 - k) * prog(t, A.breathed - 0.2, 0.4) * (1 - prog(t, A.son - 0.6, 0.6))); }
    if (win(t, A.life, A.life + 1.2)) glow(650, GD - 260, 260 * eob(prog(t, A.life, 0.5)), 0.7 * (1 - prog(t, A.life + 0.3, 0.9)));

    // Parvati: walks in, looks around on "no one", kneels at the bowl, leads the boy, goes in; runs out on "ran"
    let pa = 1, px, pdir = 1, pph = null, sit = 0, armF = [0.3, 0.4], armB = [-0.2, 0.3];
    if (t < A.ran - 0.6) {
      [px, pph] = walkX(t, A.parvati - 0.6, A.parvati + 0.8, -150, 330);
      if (win(t, A.no1, A.guard)) pdir = -1;
      if (t > A.turmeric - 0.2 && t < A.son - 0.3) { sit = eio(prog(t, A.turmeric - 0.2, 0.5)) * (1 - eio(prog(t, A.son - 0.8, 0.5))); armF = [lerp(0.3, 1.25, sit), lerp(0.4, 0.2, sit)]; }
      if (win(t, A.breathed - 0.2, A.son - 0.6)) armF = [1.5, -0.1];
      if (win(t, A.son - 0.3, A.door3 - 1.2)) armF = [1.2, 0.3];
      if (win(t, A.said + 0.6, A.door3 - 1.2)) armF = [2.4, 0.4];
      if (t > A.door3 - 1.2) { [px, pph] = walkX(t, A.door3 - 0.5, A.door3 + 0.8, 330, DOOR); pa = 1 - prog(t, A.door3 + 0.6, 0.4); }
      if (t > A.door3 + 1.0) pa = 0;
    } else {
      [px, pph] = walkX(t, A.ran - 0.4, A.ran + 0.6, DOOR, 770, 12); pdir = -1; pa = prog(t, A.ran - 0.5, 0.3);
      if (t > A.ran + 0.6) { sit = eio(prog(t, A.ran + 0.6, 0.5)); armF = [0.9, 0.3]; armB = [0.5, 0.4]; }
      if (win(t, A.cry - 0.1, A.worlds + 0.9)) { armF = [2.8, 0.2]; armB = [2.5, 0.3]; sit = 0.6; }
    }
    on(2, pa, () => parvati(px, GD, t, { s: 1.3, dir: pdir, walk: pph, sit, armF, armB }));
    // the cry: rings through the three worlds
    if (t > A.cry - 0.1 && t < A.worlds + 1.6) { layer(3); for (let i = 0; i < 3; i++) { const k = prog(t, A.cry + i * 0.45, 1.6); if (k <= 0 || k >= 1) continue;
      g.strokeStyle = `rgba(255,200,140,${(1 - k) * 0.8})`; g.lineWidth = 16; g.beginPath(); g.arc(px - 20, GD - 400, 80 + k * 900, 0, PI * 2); g.stroke(); } layer(2); }
    if (t > A.worlds - 0.1 && t < A.worlds + 1.5) { const k = prog(t, A.worlds - 0.1, 0.4) * (1 - prog(t, A.worlds + 1.0, 0.5));
      ['HEAVEN', 'EARTH', 'UNDERWORLD'].forEach((w, i) => cutText(w, 230 + i * 310, 330 + (i % 2) * 100, 50, clamp(k * 1.2 - i * 0.1), false)); }

    // Shiva: a huge blurred shadow far from the screen that walks up and turns sharp on "Shiva"
    if (t > A.soon - 0.6) {
      const near = eio(prog(t, A.tall, A.shiva - A.tall)), [sx, sph] = walkX(t, A.soon - 0.6, A.shiva + 0.2, -300, 250, 6);
      const ang = t < A.anger ? 0.15 : t < A.trident ? 0.15 : t < A.flashed + 0.1 ? lerp(0.15, -0.5, eio(prog(t, A.trident, 0.4))) : t < A.head6 + 0.4 ? lerp(-0.5, 1.6, eob(prog(t, A.head6 - 0.2, 0.3))) : 1.6 - 1.45 * eio(prog(t, A.head6 + 0.6, 0.8));
      let armB2 = [-0.2, 0.3]; if (t > A.right - 0.3) armB2 = [lerp(-0.2, 2.6, eio(prog(t, A.right - 0.3, 0.5))), 0.2];
      const so = { dir: 1, walk: sph, trident: ang, armF: t > A.trident - 0.1 && t < A.head6 + 1 ? [1.6, 0.4] : [0.5, 0.3], armB: armB2 };
      on(0, 1 - near, () => shiva(sx + 80, GD + 150, t, { ...so, s: 2.4 }));
      on(2, near, () => shiva(sx, GD, t, { ...so, s: 1.35 }));
    }
    if (win(t, A.flashed - 0.05, A.flashed + 0.6)) { const k = prog(t, A.flashed - 0.05, 0.65); glow(480, GD - 760, 900 * (0.4 + k), (1 - k) * 0.95, '#fff6dc'); }
    // the ganas come for "helpers" and set off north
    if (t > A.helpers - 0.6) for (let i = 0; i < 3; i++) { const [x, ph] = walkX(t, A.helpers - 0.6 + i * 0.15, S1, -120 - i * 150, 1300 - i * 150, 10); gana(x, GD, t, { s: 1.15, walk: ph }); }
    if (t > A.north - 0.3) cutText('NORTH', 800, 360, 70, Math.min(prog(t, A.north - 0.3, 0.4), 1 - prog(t, S1 - 0.4, 0.3)));
  }

  // ═══ set 2: the northern forest (S1 → S2) ═══
  function set2(t) {
    const scroll = (t - S1) * 260, stopK = clamp((t - A.creature) / 0.6), sc = (t - S1) * 260 - (t > A.creature ? (t - A.creature) * 260 * stopK * 0.9 : 0);
    void scroll;
    on(0, 1, () => { kailash(900 - sc * 0.2, 1300, 1.0); });
    on(1, 1, () => { for (let i = 0; i < 6; i++) { const x = ((i * 520 - sc * 0.8) % 3120 + 3120) % 3120 - 400; tree(x, GD - 10, 0.75 + rnd(i + 9) * 0.3, t, 0.03); } });
    const walking = t < A.creature + 0.3;
    for (let i = 0; i < 3; i++) gana(330 - i * 140, GD, t, { s: 1.15, walk: walking ? t * 10 + i : null, bow: t > A.great + 0.4 ? eio(prog(t, A.great + 0.4 + i * 0.1, 0.5)) * 0.8 : 0, dir: 1 });
    // the elephant: a giant blurred shadow from the right that steps up to the screen on "elephant"
    if (t > A.great - 1.2) { const k = eio(prog(t, A.great - 1.2, A.elephant - A.great + 1.4)), [ex, eph] = walkX(t, A.great - 1.2, A.elephant + 0.4, 1500, 820, 4);
      on(0, 1 - k, () => elephant(ex + 120, GD + 200, t, { s: 1.9, dir: -1, walk: eph }));
      on(2, k, () => elephant(ex, GD, t, { s: 1.0, dir: -1, walk: eph })); }
    if (t > A.first8 - 0.2) cutText('THE FIRST CREATURE...', 540, 330, 54, Math.min(prog(t, A.first8 - 0.2, 0.4), 1 - prog(t, A.great - 0.3, 0.3)));
    cutText('THE NORTH', 540, 330, 60, Math.min(prog(t, S1 + 0.1, 0.4), 1 - prog(t, A.first8 - 0.5, 0.3)));
  }

  // ═══ set 3: the palace again: the elephant head, the new life, the name (S2 → S3) ═══
  function set3(t) {
    on(0, 1, () => kailash(560, 1300, 1.25)); on(1, 1, () => { tree(90, GD, 1.0, t); tree(1060, GD, 0.9, t + 2); });
    const attach = A.head10, upK = eio(prog(t, A.opened - 0.4, 0.8)), bx = 600;
    // the boy: lying, gets the head, rises
    const r = boy(bx, GD + (1 - upK) * 200, t, { s: 1.25, dir: -1, head: t > attach ? 'elephant' : 'none', rot: -(1 - upK) * 1.45, armF: t > A.eyes ? [0.8, 0.6] : [0.3, 0.4], armB: t > A.eyes ? [-0.4, 0.4] : [-0.2, 0.3],
      staff: null, bob: t > A.ganapati ? Math.abs(Math.sin(t * 2)) * 4 : 0 });
    // the head floats from Shiva's hand to the neck
    const sh = shiva(250, GD, t, { s: 1.35, trident: t < A.gave ? 0.15 : null, armF: t > A.gave - 0.3 && t < attach + 0.3 ? [1.4, 0.5] : [0.5, 0.3],
      armB: t > A.blessed - 0.3 && t < A.god + 0.6 ? [2.7, 0.2] : [-0.2, 0.3] });
    if (t > A.gave - 0.3 && t < attach) { const k = eio(prog(t, A.gave, attach - A.gave - 0.05)), x = lerp(sh.hand[0] + 40, r.neck[0], k), y = lerp(sh.hand[1] - 20, r.neck[1], k) - Math.sin(k * PI) * 200;
      g.save(); g.translate(x, y); g.rotate(-(1 - k) * 0.3 + (1 - upK) * 0); g.scale(-1, 1); elephantHead(t, 1.25 * 0.82 * (0.9 + 0.1 * k), true); g.restore();
      for (let i = 0; i < 6; i++) { const q = clamp(k - i * 0.04); glow(lerp(sh.hand[0], r.neck[0], q), lerp(sh.hand[1], r.neck[1], q) - Math.sin(q * PI) * 200, 40, 0.4 * (1 - i / 6)); } }
    if (win(t, attach - 0.05, attach + 0.9)) glow(r.neck[0], r.neck[1] - 60, 320 * eob(prog(t, attach - 0.05, 0.4)), 0.8 * (1 - prog(t, attach + 0.2, 0.7)));
    if (win(t, A.eyes - 0.1, A.eyes + 1.4)) glow(bx, GD - 380, 600 * eob(prog(t, A.eyes - 0.1, 0.5)), 0.7 * (1 - prog(t, A.eyes + 0.4, 1.0)));
    // Parvati, sitting by the door, rises with joy
    const pj = t > A.eyes; parvati(880, GD, t, { s: 1.3, dir: -1, sit: pj ? 1 - eio(prog(t, A.eyes, 0.6)) : 1, armF: pj ? [2.3, 0.3] : [1.1, 0.4], armB: pj ? [2.0, 0.4] : [0.6, 0.4] });
    // the name, the ganas bow to their leader, a blessing, "first"
    cutText('GANAPATI', 540, 360, 96, Math.min(prog(t, A.ganapati - 0.2, 0.5), 1 - prog(t, A.worshipped - 0.6, 0.4)));
    cutText('WORSHIPPED FIRST', 540, 360, 70, Math.min(prog(t, A.first11 - 0.4, 0.5), 1 - prog(t, S3 - 0.5, 0.3)));
    if (t > A.leader - 0.8) for (let i = 0; i < 2; i++) { const [x, ph] = walkX(t, A.leader - 0.8 + i * 0.2, A.leader + 0.2, 1300 + i * 150, 1000 + i * 130, 10); gana(x, GD, t, { s: 0.85, dir: -1, walk: ph, bow: eio(prog(t, A.leader + 0.3 + i * 0.15, 0.5)) }); }
    if (t > A.blessed - 0.2) { const k = prog(t, A.blessed - 0.2, 0.5) * (1 - prog(t, S3 - 0.6, 0.4)); glow(bx, GD - 520, 340, 0.55 * k); for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 2 + t * 0.5; glow(bx + Math.cos(a) * 200, GD - 520 + Math.sin(a) * 200, 30, 0.6 * k); } }
    if (t > A.god - 0.9) { const k = prog(t, A.god - 0.9, 0.5); for (let i = 0; i < 4; i++) diya(200 + i * 230, GD + 60, t, 0.9 * eob(clamp(k * 1.6 - i * 0.18))); }
  }

  // ═══ set 4: every beginning starts with Ganesha (S3 → end) ═══
  function set4(t) {
    on(0, 1, () => kailash(540, 1260, 1.3));
    on(1, 1, () => { tree(60, GD, 1.0, t); tree(1030, GD, 1.0, t + 1); });
    boy(560, GD, t, { s: 1.75, dir: 1, head: 'elephant', armF: [1.0 + Math.sin(t * 1.5) * 0.05, 0.9], armB: [-0.5, 0.5], bob: Math.abs(Math.sin(t * 1.8)) * 5 });
    mouse(300, GD, t, 1.4);
    const n = 7; for (let i = 0; i < n; i++) { const k = prog(t, lerp(A.today - 0.2, A.beginning + 0.3, i / (n - 1)), 0.35); if (k > 0) diya(130 + i * 136, GD + 70, t, 0.75 * eob(k)); }
    if (t > A.beginning - 0.2) glow(540, GD - 640, 520, 0.4 * prog(t, A.beginning - 0.2, 0.6));
    cutText('SHRI GANESHA', 540, 330, 96, prog(t, A.ganesha - 0.2, 0.5));
    if (t > A.ganesha) glow(540, 330, 600 * eob(prog(t, A.ganesha, 0.6)), 0.6 * (1 - prog(t, A.ganesha + 0.4, 1.2)));
  }

  function draw(t) { if (t < S1) set1(t); else if (t < S2) set2(t); else if (t < S3) set3(t); else set4(t); }
  void palace; void ell; void circ; void hole; void W;

  const cues = [[0.1, 'whoosh', 0.35], [0.35, 'tock', 0.3], [0.55, 'tock', 0.3], [A.kailash - 0.2, 'whoosh', 0.3], [A.parvati - 0.6, 'slide', 0.25, 1.2], [A.bath - 0.2, 'bubbles', 0.3, 1.4],
    [A.no1, 'tock', 0.3], [A.door1 - 1.5, 'slide', 0.3, 0.6], [A.door1, 'thud', 0.35],
    [A.turmeric - 0.2, 'plop', 0.4], [A.shaped - 0.3, 'scribble', 0.3, 0.9], [A.boy - 0.1, 'boing', 0.4], [A.breathed - 0.1, 'inhale', 0.45], [A.life, 'sparkle', 0.55],
    [A.son, 'pop', 0.3], [A.door3 - 0.4, 'slide', 0.3, 0.6], [A.door3 + 1.0, 'thud', 0.4],
    [A.soon - 0.4, 'heartbeat', 0.45, 2.2], [A.tall, 'thud', 0.35], [A.stranger + 0.3, 'thud', 0.35], [A.shiva, 'slam', 0.45],
    [A.raised, 'whoosh', 0.3], [A.stop - 0.1, 'stamp', 0.55], [A.stop, 'thud', 0.4],
    [A.anger - 0.1, 'sizzle', 0.35, 1.2], [A.trident, 'zip', 0.4], [A.flashed - 0.05, 'slam', 0.6], [A.flashed, 'sparkle', 0.4], [A.head6, 'whoosh', 0.5], [A.flew, 'whoosh', 0.35], [A.head6 + 0.8, 'thud', 0.4],
    [A.ran - 0.6, 'slide', 0.3, 0.5], [A.ran, 'tock', 0.25], [A.cry - 0.1, 'alarm', 0.4, 1.4], [A.cry, 'slam', 0.6], [A.shook, 'thud', 0.6], [A.worlds, 'thud', 0.5], [A.worlds + 0.1, 'stamp', 0.35],
    [A.right, 'sparkle', 0.35], [A.helpers - 0.6, 'tock', 0.25], [A.helpers - 0.3, 'tock', 0.25], [A.helpers, 'tock', 0.25], [A.north - 0.3, 'whoosh', 0.4],
    [S1, 'whoosh', 0.45], [A.creature, 'boing', 0.3], [A.great - 1.0, 'thud', 0.35], [A.great - 0.2, 'thud', 0.45], [A.elephant, 'thud', 0.6], [A.elephant + 0.2, 'stamp', 0.35],
    [S2, 'whoosh', 0.45], [A.gave, 'inhale', 0.4], [A.gave + 0.2, 'sparkle', 0.4], [A.head10 - 0.05, 'pop', 0.5], [A.opened - 0.3, 'whoosh', 0.3], [A.eyes, 'sparkle', 0.6], [A.eyes + 0.05, 'heartbeat', 0.35, 0.8],
    [A.ganapati - 0.2, 'stamp', 0.5], [A.leader - 0.6, 'tock', 0.25], [A.leader, 'pop', 0.3], [A.blessed - 0.1, 'sparkle', 0.5], [A.first11 - 0.4, 'stamp', 0.45],
    [A.god - 0.9, 'pop', 0.3], [A.god - 0.7, 'pop', 0.3], [A.god - 0.5, 'pop', 0.3], [A.god - 0.3, 'pop', 0.3],
    [S3, 'whoosh', 0.45], [A.today, 'pop', 0.3], [A.beginning - 0.3, 'sparkle', 0.45], [A.ganesha - 0.2, 'stamp', 0.55], [A.ganesha + 0.1, 'sparkle', 0.55]]
    .map(([t, type, gain, dur]) => ({ t, type, gain, ...(dur ? { dur } : {}) }));
  const shots = [['S1', 0, 'title cards on sticks; Kailash; Parvati walks in, the bath pot steams'], ['S2', L(1), 'no one at the door: she looks around; the door rises'],
    ['S3', L(2), 'turmeric bowl; a lump grows into the boy; life motes'], ['S4', L(3), 'my son; she leads him to the door and goes in'],
    ['S5', L(4), "Shiva's huge blurred shadow walks up and turns sharp"], ['S6', L(5), 'the boy raises his staff: STOP'],
    ['S7', L(6), 'red anger; the trident flashes; the head flies off-screen'], ['S8', L(7), 'Parvati runs out; her cry rings through three worlds'],
    ['S9', L(8), 'Shiva sends the ganas north'], ['S10', S1, 'the forest scrolls; the ganas stop'], ['S11', L(9), 'a giant elephant shadow steps up to the screen'],
    ['S12', S2, 'the elephant head floats to the boy; he rises; eyes open'], ['S13', L(11), 'GANAPATI; ganas bow; the blessing; diyas'], ['S14', S3, 'Ganesha with his mouse, a row of diyas lights, SHRI GANESHA']]
    .map(([id, at, note], i, a) => ({ id, at: +(+at).toFixed(3), end: +(i < a.length - 1 ? a[i + 1][1] : T.dur).toFixed(3), note }));
  return { cam, draw, cues, shots, shake, light };
}
