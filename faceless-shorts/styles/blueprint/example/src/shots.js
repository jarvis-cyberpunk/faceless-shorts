// WHY DOES A PRESSURE COOKER WHISTLE?: the per-video file.
// One drawing sheet (1080 x SH world units) with four figures; the camera travels down it, beat by beat.
// setup() returns { SH, cam, draw(t), cues, shots }. Every time comes from a spoken word (Wd).
import { L, Wd, T } from './core/timing.js';
import { ctx, C, clamp, lerp, eio, eob, rnd, prog, win, bounce, arc, circle, quad, rrect, rect, close, U, section, pen, pens, txt, typed, dot, arrow, callout,
  hatch, wash, dim, stamp, thermo, gauge, border, titleBlock, figLabel } from './core/kit.js';

export const SH = 3520;   // sheet height (world units)

export function setup() {
  const A = {
    hook: Wd('whistle', 0), inside: Wd('inside', 1), steam: Wd('steam', 1), sealed: Wd('sealed', 1), nowhere: Wd('nowhere', 1), packs: Wd('packs', 2), climbs: Wd('climbs', 2),
    open: Wd('open', 3), t100: Wd('100', 3), boils: Wd('boils', 3), under: Wd('under', 4), liquid: Wd('liquid', 4), t120: Wd('120', 4),
    cooks: Wd('cooks', 5), faster: Wd('faster', 5), half: Wd('half', 5), press: Wd('pressure', 6), high: Wd('high', 6), lifts: Wd('lifts', 6), weight: Wd('weight', 6), rushes: Wd('rushes', 6),
    whistle: Wd('whistle', 7), safety: Wd('safety', 7), vent: Wd('vent', 8), blocked: Wd('blocked', 8), second: Wd('second', 8), pops: Wd('pops', 8),
    again: Wd('whistle', 9), limit: Wd('limit', 9), safely: Wd('safely', 9) };

  // ── camera: [t, [cx, cy, zoom]]; a pair of keys = hold, then glide ──
  const cam = [[0, [540, 820, 1.0]], [A.inside - 0.1, [540, 820, 1.0]], [A.inside + 0.6, [545, 1010, 1.12]], [L(2) - 0.3, [545, 1010, 1.12]], [L(2) + 0.4, [525, 1020, 1.08]],
    [L(3) - 0.5, [525, 1020, 1.08]], [L(3) + 0.3, [540, 1960, 1.1]], [L(5) - 0.6, [540, 1960, 1.1]], [L(5) + 0.1, [540, 2660, 1.08]], [L(6) - 0.5, [540, 2660, 1.08]],
    [L(6) + 0.2, [540, 3030, 1.08]], [L(9) - 0.4, [540, 3030, 1.08]], [L(9) + 0.8, [540, 1770, 0.53]], [T.dur, [540, 1770, 0.55]]];

  // ═══ FIG. 1: the cooker in section ═══
  const POT = U(300, 780, 830, 1300, 44), POTIN = U(316, 764, 830, 1284, 30), WALL = section(POT, POTIN);
  const LID = quad([282, 830], [540, 730], [798, 830], 30), LIDIN = quad([300, 830], [540, 750], [780, 830], 30), LIDSEC = section(LID, LIDIN);
  const whistling = (t) => win(t, A.hook, A.inside + 0.2) || win(t, A.again, A.again + 2.2);
  const nDots = (t) => Math.floor(t < A.steam ? 0 : t < A.nowhere + 0.6 ? lerp(0, 30, prog(t, A.steam, A.nowhere + 0.6 - A.steam)) : lerp(30, 90, prog(t, A.packs, A.climbs + 0.6 - A.packs)));
  function fig1(t) {
    const d = (t0, dd) => prog(t, t0, dd);   // the hook draws it fast
    pen([[250, 1352], [830, 1352]], d(0.3, 0.4), { w: 5 }); for (const x of [340, 470, 610, 740]) pen([[x, 1352], [x, 1388]], d(0.5, 0.2), { w: 4, nib: false });
    if (d(0.9, 0.3) > 0) for (let i = 0; i < 9; i++) { const x = 330 + i * 52, h = (34 + Math.sin(t * 13 + i * 1.7) * 9) * d(0.9, 0.3); pen([[x - 14, 1340], [x, 1340 - h], [x + 14, 1340]], 1, { w: 3, col: i % 2 ? C.ink : C.hi, nib: false }); }
    pen(POT, d(0.2, 0.8), { w: 5 }); pen(POTIN, d(0.3, 0.8), { w: 3 }); hatch(WALL, 280, 820, 800, 1310, d(1.0, 0.5) * 0.75);
    pen(LID, d(0.6, 0.5), { w: 5 }); pen(LIDIN, d(0.7, 0.5), { w: 3 }); hatch(LIDSEC, 280, 720, 800, 840, d(1.1, 0.4) * 0.75);
    const seal = win(t, A.sealed, A.sealed + 1.2) && Math.floor(t * 8) % 2 === 0; for (const x of [292, 788]) { ctx.globalAlpha = d(0.9, 0.3); dot(x, 832, 11, seal ? C.hi : C.ink); ctx.globalAlpha = 1; }
    pen(rrect(798, 838, 210, 30, 15), d(0.8, 0.5), { w: 4 }); pen(rrect(220, 860, 80, 24, 12), d(0.9, 0.4), { w: 4 });
    pen([[530, 752], [530, 716], [550, 716], [550, 752]], d(0.9, 0.3), { w: 4 });
    const lift = whistling(t) ? 22 + Math.sin(t * 60) * 4 : 0, wy = 640 - lift;
    pen(rrect(512, wy, 56, 72, 18), d(1.0, 0.4), { w: 4 }); pen([[524, wy + 26], [556, wy + 26]], d(1.2, 0.2), { w: 3, nib: false }); pen(rrect(532, wy - 22, 16, 24, 6), d(1.2, 0.3), { w: 3, nib: false });
    pen(rrect(400, 772, 26, 34, 8), d(1.1, 0.3), { w: 3 });
    // water + chana in a dish
    const wv = d(1.1, 0.5); if (wv > 0) { const wl = Array.from({ length: 41 }, (_, i) => [316 + i * 11.2, 1185 + Math.sin(i * 0.9 + t * 4) * 5]); wash([...wl, [764, 1284], [316, 1284]], 0.12 * wv); pen(wl, wv, { w: 3 }); }
    pen([[340, 1170], [740, 1170]], d(1.3, 0.3), { w: 3, nib: false }); pen(U(400, 680, 1040, 1165, 18), d(1.3, 0.4), { w: 4 });
    for (let i = 0; i < 16; i++) { ctx.globalAlpha = clamp(d(1.5, 0.4) * 8 - i * 0.4); ctx.strokeStyle = C.ink; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(425 + (i % 8) * 31 + (Math.floor(i / 8) % 2) * 15, 1140 - Math.floor(i / 8) * 26, 11, 0, 7); ctx.stroke(); } ctx.globalAlpha = 1;
    // steam: particles that bounce inside and can't get out; more and faster as the pressure climbs
    const n = nDots(t), sp = 1 + 1.6 * prog(t, A.packs, 3);
    if (t < A.open + 1) for (let i = 0; i < n; i++) { const x = bounce(330, 750, (90 + rnd(i) * 120) * sp, t, rnd(i + 10)), y = bounce(860, 1020, (70 + rnd(i + 20) * 110) * sp, t, rnd(i + 30)); dot(x, y, 6, i % 7 ? C.ink : C.hi); }
    if (t > A.nowhere) { const k = eob(prog(t, A.nowhere, 0.25)); ctx.save(); ctx.translate(600, 700); ctx.scale(k, k); pen([[-20, -20], [20, 20]], 1, { w: 6, col: C.hi, nib: false }); pen([[20, -20], [-20, 20]], 1, { w: 6, col: C.hi, nib: false }); ctx.restore(); }
    if (t > A.packs) for (const [x0, y0, x1, y1] of [[380, 930, 332, 930], [380, 1010, 332, 1010], [700, 930, 748, 930], [700, 1010, 748, 1010], [460, 870, 450, 822], [620, 870, 630, 822]]) arrow(x0, y0, x1, y1, prog(t, A.packs, 0.5), C.hi, 4);
    // gauge on a pipe from the lid
    const gp = prog(t, A.packs - 0.3, 0.6); pen([[165, 975], [165, 800], [330, 800], [330, 814]], gp, { w: 4 });
    gauge(165, 1060, 85, t < A.packs ? 0 : lerp(0.05, 0.52, eio(prog(t, A.packs, A.climbs + 0.6 - A.packs))) + (t > A.climbs + 0.6 ? Math.sin(t * 9) * 0.008 : 0), gp);
    // whistle jets (hook + ending)
    if (whistling(t)) { const k = t - (t < A.inside + 1 ? A.hook : A.again); for (let i = 0; i < 14; i++) { const a = -Math.PI / 2 + (rnd(i) - 0.5) * 0.9, r = 30 + ((k * 260 + rnd(i + 9) * 200) % 220);
      ctx.globalAlpha = clamp(1 - r / 220) * clamp(k * 5); pen([[540 + Math.cos(a) * r, wy - 22 + Math.sin(a) * r], [540 + Math.cos(a) * (r + 26), wy - 22 + Math.sin(a) * (r + 26)]], 1, { w: 4, nib: false }); } ctx.globalAlpha = 1; }
    if (win(t, A.hook, A.inside + 0.2)) { const k = eob(prog(t, A.hook, 0.3)); ctx.save(); ctx.translate(730, 600); ctx.rotate(0.1); ctx.scale(k, k); txt('?', 0, 0, 150, C.hi, 'center'); ctx.restore(); }
    callout(t, A.steam + 0.15, [480, 930], [860, 1010], 'STEAM');
    callout(t, A.sealed, [788, 832], [790, 740], 'SEALED LID');
    callout(t, A.climbs, [165, 1060], [60, 1220], 'PRESSURE ↑', C.hi, 30);
  }

  // ═══ FIG. 2: open pot vs cooker ═══
  const OPEN = U(130, 430, 1900, 2160, 30), CK = U(610, 870, 1900, 2160, 30), CKLID = quad([598, 1900], [740, 1846], [882, 1900], 20);
  function fig2(t) {
    if (t < A.open - 0.6) return; figLabel(t, A.open - 0.5, 80, 1610, 'FIG. 2  BOILING POINT');
    // open pot
    const po = prog(t, A.open - 0.2, 0.8); pen(OPEN, po, { w: 5 }); pen([[100, 2200], [460, 2200]], po, { w: 4, nib: false });
    for (let i = 0; i < 6; i++) { const x = 160 + i * 50, h = (26 + Math.sin(t * 13 + i) * 7) * po; pen([[x - 11, 2190], [x, 2190 - h], [x + 11, 2190]], 1, { w: 3, col: i % 2 ? C.ink : C.hi, nib: false }); }
    const ow = Array.from({ length: 28 }, (_, i) => [130 + i * 11.1, 1990 + Math.sin(i * 0.9 + t * 5) * (t > A.t100 ? 8 : 4)]); wash([...ow, [430, 2160], [130, 2160]], 0.12 * po); pen(ow, po, { w: 3, nib: false });
    if (t > A.t100) for (let i = 0; i < 10; i++) { const k = ((t - A.t100) * 0.9 + rnd(i)) % 1; dot(150 + rnd(i + 3) * 260, 2150 - k * 150, 5 * (1 - k), C.ink); }   // bubbles
    const Ylo = thermo(490, 1760, 380, 80, 130, t < A.open ? 80 : lerp(80, 100, eio(prog(t, A.open, A.t100 - A.open))), prog(t, A.open, 0.6));
    txt('OPEN POT', 280, 1720, 30, C.ink, 'center'); if (t > A.open + 0.3) txt(`${Math.round(t < A.open ? 80 : lerp(80, 100, eio(prog(t, A.open, A.t100 - A.open))))}°C`, 280, 1800, 64, t > A.t100 ? C.hi : C.ink, 'center');
    if (t > A.t100) pen([[510, Ylo(100)], [560, Ylo(100)]], 1, { w: 3, col: C.hi, dash: [8, 6], nib: false });
    if (t > A.boils) { ctx.globalAlpha = prog(t, A.boils, 0.4); for (const [i, x] of [180, 280, 380].entries()) pen(Array.from({ length: 26 }, (_, k) => [x + Math.sin(k * 0.4 + i + t * 2) * 16, 1960 - k * 9]), 1, { w: 3, dash: [14, 12], off: -t * 90, nib: false });
      ctx.globalAlpha = 1; callout(t, A.boils + 0.1, [280, 1800 - 40], [140, 1680], 'BOILS AWAY', C.hi, 28); }
    // cooker
    if (t < A.under - 0.5) return; const pc = prog(t, A.under - 0.4, 0.8); pen(CK, pc, { w: 5 }); pen(CKLID, pc, { w: 5 }); pen([[580, 2200], [900, 2200]], pc, { w: 4, nib: false });
    pen(rrect(726, 1808, 28, 36, 10), pc, { w: 3 });
    for (let i = 0; i < 6; i++) { const x = 640 + i * 46, h = (26 + Math.sin(t * 13 + i) * 7) * pc; pen([[x - 11, 2190], [x, 2190 - h], [x + 11, 2190]], 1, { w: 3, col: i % 2 ? C.ink : C.hi, nib: false }); }
    const cw = Array.from({ length: 24 }, (_, i) => [610 + i * 11.3, 1990 + Math.sin(i * 0.9 + t * 3) * 3]); wash([...cw, [870, 2160], [610, 2160]], 0.2 * pc); pen(cw, pc, { w: 3, nib: false });
    const lv = t < A.liquid - 0.4 ? 80 : lerp(80, 120, eio(prog(t, A.liquid - 0.4, A.t120 - A.liquid + 0.6)));
    const Yhi = thermo(940, 1760, 380, 80, 130, lv, prog(t, A.under, 0.6));
    txt('PRESSURE COOKER', 740, 1720, 28, C.ink, 'center'); if (t > A.under + 0.4) txt(`${Math.round(lv)}°C`, 740, 1800, 64, lv >= 119.5 ? C.hi : C.ink, 'center');
    if (t > A.t120 + 0.3) pen([[960, Yhi(120)], [1000, Yhi(120)]], 1, { w: 3, col: C.hi, dash: [8, 6], nib: false });
    callout(t, A.liquid, [740, 2060], [600, 2290], 'STAYS LIQUID', C.hi, 28);
  }

  // ═══ FIG. 3: cooking time ═══
  function fig3(t) {
    if (t < A.cooks - 1.4) return; figLabel(t, A.cooks - 1.3, 80, 2410, 'FIG. 3  COOKING TIME');
    const bar = (y, x1, p, label) => { txt(label, 80, y + 20, 28, C.ink, 'left'); const x = lerp(300, x1, eio(p)); if (p <= 0) return;
      const pts = rect(300, y, x - 300, 40); pen(pts, 1, { w: 4, nib: false }); hatch(new Path2D(`M300 ${y}H${x}V${y + 40}H300Z`), 300, y, x, y + 40, 0.8, 11); };
    bar(2490, 960, prog(t, A.cooks - 0.4, 1.4), 'OPEN POT'); bar(2590, 600, prog(t, A.faster - 0.1, 0.5), 'COOKER');
    if (t > A.faster + 0.4) { const k = prog(t, A.faster + 0.4, 0.3); ctx.globalAlpha = k; txt('FAST!', 620, 2610, 30, C.hi, 'left'); ctx.globalAlpha = 1; }
    dim(300, 2690, 630, 2690, prog(t, A.half - 0.1, 0.4), '1/2', C.hi); dim(300, 2470, 960, 2470, prog(t, A.half - 0.5, 0.4), null);
  }

  // ═══ DETAIL B: the weight valve, then the backup valve ═══
  const PLATE = [[120, 3240], [960, 3240], [960, 3272], [120, 3272], [120, 3240]];
  function fig4(t) {
    if (t < A.press - 1.2) return; figLabel(t, A.press - 1.1, 80, 2830, 'DETAIL B  WEIGHT VALVE  2:1');
    const pp = prog(t, A.press - 0.9, 0.9);
    pen(PLATE, pp, { w: 5 }); hatch(new Path2D('M120 3240H500V3272H120Z M580 3240H960V3272H580Z'), 120, 3240, 960, 3272, pp * 0.75);
    pen([[500, 3272], [500, 3060]], pp, { w: 5 }); pen([[580, 3272], [580, 3060]], pp, { w: 5 }); pen([[512, 3240], [512, 3060]], pp, { w: 2, nib: false }); pen([[568, 3240], [568, 3060]], pp, { w: 2, nib: false });
    // the weight: lifts on "lifts", vents until "safety valve", settles; stays down once the vent is blocked
    const up = win(t, A.lifts, A.vent - 0.3), lift = up ? lerp(0, 46, eob(prog(t, A.lifts, 0.25))) + Math.sin(t * 50) * 3 : 0, y = 2900 - lift;
    pen(rrect(430, y, 220, 150, 26), pp, { w: 5 }); pen(rrect(494, y + 70, 92, 92, 10), pp, { w: 3, nib: false }); hatch(new Path2D(`M440 ${y + 10}H640V${y + 70}H440Z`), 440, y + 10, 640, y + 70, pp * 0.5);
    pen(rrect(522, y - 40, 36, 42, 10), pp, { w: 4, nib: false });
    // pressure pushing up the pipe
    if (t > A.press) for (const x of [526, 554]) arrow(x, 3230, x, 3090, prog(t, A.press, 0.6), C.hi, 5);
    if (t > A.high) { ctx.globalAlpha = prog(t, A.high, 0.3); txt('P > LIMIT', 620, 3180, 30, C.hi, 'left'); ctx.globalAlpha = 1; }
    // steam rushing out under the lifted weight
    if (up && t > A.lifts + 0.15) { const k = t - A.lifts; for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const off = (k * 300 + i * 40) % 160;
      pen([[540 + s * (45 + off), 3058 - i * 6], [540 + s * (80 + off), 3040 - i * 10 - off * 0.3]], 1, { w: 4, col: i % 2 ? C.ink : C.hi, nib: false }); } }
    callout(t, A.weight, [650, 2950], [720, 2880], 'WEIGHT');
    callout(t, A.press - 0.4, [580, 3150], [720, 3110], 'VENT PIPE', undefined, 28);
    if (win(t, A.whistle, A.vent - 0.3)) { const k = eob(prog(t, A.whistle, 0.25)); ctx.save(); ctx.translate(250, 2960); ctx.rotate(-0.12); ctx.scale(k, k); txt('WHISTLE!', 0, 0, 56, C.hi, 'center'); ctx.restore(); }
    stamp(t, A.safety, 'SAFETY VALVE', 260, 3120, 34, -0.1);
    // backup valve: a rubber plug in a housing; pops out when the vent is blocked
    if (t > A.vent - 0.2) { const pv = prog(t, A.vent - 0.2, 0.6); pen(rect(800, 3150, 100, 90), pv, { w: 5 }); hatch(new Path2D('M800 3150H812V3240H800Z M888 3150H900V3240H888Z'), 800, 3150, 900, 3240, pv * 0.7);
      const pop = t > A.pops ? eob(prog(t, A.pops, 0.35)) : 0, py = 3170 - pop * 110 + (t > A.second && t < A.pops ? Math.sin(t * 60) * 2 : 0);
      ctx.save(); ctx.translate(850, py + 30); ctx.rotate(pop * 0.6); pen(rrect(-30, -30, 60, 60, 12), pv, { w: 4, nib: false }); hatch(new Path2D('M-30 -30H30V30H-30Z'), -30, -30, 30, 30, pv * 0.4, 9); ctx.restore();
      if (t > A.pops + 0.1) for (let i = 0; i < 8; i++) { const k = ((t - A.pops) * 1.4 + i / 8) % 1, a = -Math.PI / 2 + (rnd(i) - 0.5) * 0.8; ctx.globalAlpha = 1 - k;
        pen([[850 + Math.cos(a) * (20 + k * 120), 3150 + Math.sin(a) * (20 + k * 120)], [850 + Math.cos(a) * (40 + k * 120), 3150 + Math.sin(a) * (40 + k * 120)]], 1, { w: 4, nib: false }); } ctx.globalAlpha = 1;
      callout(t, A.second, [900, 3195], [830, 3000], 'VALVE 2', C.hi, 28); }
    if (t > A.blocked) { const k = eob(prog(t, A.blocked, 0.25)); ctx.save(); ctx.translate(540, 3070); ctx.scale(k, k); for (const s of [1, -1]) pen([[-34, -34 * s], [34, 34 * s]], 1, { w: 8, col: C.hi, nib: false }); ctx.restore();
      callout(t, A.blocked + 0.15, [500, 3090], [300, 3010], 'BLOCKED', C.hi, 28); }
  }

  function draw(t) {
    border(t, 0.05, 40, 60, 1040, SH - 40);
    txt(typed('WHY DOES A', t, 0.1, 30), 540, 180, 60, C.ink, 'center'); txt(typed('PRESSURE COOKER', t, 0.45, 30), 540, 262, 60, C.ink, 'center'); txt(typed('WHISTLE?', t, 0.95, 24), 540, 350, 76, C.hi, 'center');
    pen([[200, 405], [880, 405]], prog(t, 1.2, 0.5), { w: 3, nib: false }); if (t > 1.5) txt(typed('FIG. 1  SECTION A-A', t, 1.5, 40), 540, 440, 24, C.ink, 'center', 500);
    fig1(t); fig2(t); fig3(t); fig4(t);
    titleBlock(t, 0.8, 664, SH - 150, 360, ['WHY A COOKER WHISTLES', ['DWG 002', 'SCALE 1:4']]);
    stamp(t, A.safely, 'APPROVED', 540, 1770, 150, -0.15);
  }

  const cues = [[0.15, 'scribble', 0.35, 1.2], [A.hook, 'sizzle', 0.5, 1.2], [A.hook + 0.1, 'pop', 0.35], [A.steam, 'bubbles', 0.25, 2.5], [A.steam + 0.15, 'pop', 0.3], [A.sealed, 'pop', 0.35], [A.nowhere, 'stamp', 0.35],
    [A.packs, 'whoosh', 0.3], [A.climbs, 'pop', 0.35], [L(3) - 0.5, 'whoosh', 0.4], [A.open - 0.2, 'scribble', 0.3, 0.8], [A.t100, 'pop', 0.4], [A.boils, 'bubbles', 0.3, 1.2],
    [A.under - 0.4, 'scribble', 0.3, 0.8], [A.t120, 'stamp', 0.55], [L(5) - 0.6, 'whoosh', 0.4], [A.cooks - 0.4, 'slide', 0.3, 1.3], [A.faster - 0.1, 'zip', 0.4], [A.half, 'pop', 0.4],
    [L(6) - 0.5, 'whoosh', 0.4], [A.press - 0.9, 'scribble', 0.3, 0.9], [A.lifts, 'boing', 0.35], [A.lifts + 0.15, 'sizzle', 0.45, 2.2], [A.whistle, 'sizzle', 0.4, 1.4], [A.safety, 'stamp', 0.6],
    [A.vent - 0.2, 'scribble', 0.3, 0.6], [A.blocked, 'slam', 0.45], [A.second, 'pop', 0.35], [A.pops, 'boing', 0.5], [A.pops + 0.1, 'sizzle', 0.4, 1.0],
    [L(9) - 0.4, 'whoosh', 0.45], [A.again, 'sizzle', 0.45, 2.0], [A.safely, 'stamp', 0.7]].map(([t, type, gain, dur]) => ({ t, type, gain, ...(dur ? { dur } : {}) }));
  const shots = [['S1', 0, 'hook: the cooker draws itself, the whistle blows ?'], ['S2', L(1), 'FIG 1: steam trapped, SEALED LID'], ['S3', L(2), 'pressure arrows, gauge climbs'],
    ['S4', L(3), 'FIG 2: open pot stuck at 100 C, boils away'], ['S5', L(4), 'the cooker reaches 120 C, stays liquid'], ['S6', L(5), 'FIG 3: cooking-time bars, 1/2'],
    ['S7', L(6), 'DETAIL B: pressure lifts the weight, steam rushes out'], ['S8', L(7), 'WHISTLE! + SAFETY VALVE stamp'], ['S9', L(8), 'vent BLOCKED, valve 2 pops'], ['S10', L(9), 'pull back to the whole sheet, APPROVED']]
    .map(([id, at, note], i, a) => ({ id, at: +at.toFixed(3), end: +(i < a.length - 1 ? a[i + 1][1] : T.dur).toFixed(3), note }));
  return { cam, draw, cues, shots, shake: (t) => (win(t, A.blocked, A.blocked + 0.25) ? [Math.sin(t * 90) * 6, 0] : win(t, A.pops, A.pops + 0.25) ? [0, Math.sin(t * 80) * 6] : [0, 0]) };
}
void close; void arc; void circle; void pens; void dot;
