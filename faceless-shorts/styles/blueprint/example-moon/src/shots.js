// HOW DO YOU LAND ON THE MOON?: the per-video file (Blueprint, nightcad).
// One drawing sheet (1080 x SH) with six figures; the camera travels down it. Every time comes from a spoken word (Wd).
import { L, Wd, T } from './core/timing.js';
import { ctx, C, clamp, lerp, eio, eob, rnd, prog, win, arc, circle, rrect, rect, close, pen, pens, txt, typed, dot, arrow, callout,
  hatch, wash, dim, stamp, border, titleBlock, figLabel } from './core/kit.js';

export const SH = 6720;

// ── small geometry helpers ──
const ell = (cx, cy, rx, ry, a0 = 0, a1 = Math.PI * 2, n = 40) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; });
const bez = (p0, p1, p2, p3, n = 48) => Array.from({ length: n + 1 }, (_, i) => { const k = i / n, u = 1 - k;
  return [0, 1].map((j) => u * u * u * p0[j] + 3 * u * u * k * p1[j] + 3 * u * k * k * p2[j] + k * k * k * p3[j]); });
function along(pts, f) {   // point + heading at fraction f of a polyline's length
  const seg = []; let tot = 0; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); tot += d; }
  let left = clamp(f) * tot; for (let i = 1; i < pts.length; i++) { if (left <= seg[i - 1] || i === pts.length - 1) { const k = seg[i - 1] ? Math.min(1, left / seg[i - 1]) : 0;
    return { x: lerp(pts[i - 1][0], pts[i][0], k), y: lerp(pts[i - 1][1], pts[i][1], k), a: Math.atan2(pts[i][1] - pts[i - 1][1], pts[i][0] - pts[i - 1][0]) }; } left -= seg[i - 1]; }
  return { x: pts[0][0], y: pts[0][1], a: 0 };
}
const fmt = (n) => Math.round(n).toLocaleString('en-US');
function readout(label, value, x, y, size, col, align = 'left') { txt(label, x, y - size * 0.95, size * 0.5, C.ink, align, 500); txt(value, x, y, size, col || C.hi, align); }
function craft(x, y, a, s = 1, col) {   // a tiny spacecraft arrow pointing along a
  ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(s, s); pen(close([[16, 0], [-10, -8], [-6, 0], [-10, 8]]), 1, { w: 3, col: col || C.hi, nib: false }); ctx.restore(); dot(x, y, 3, col || C.hi);
}
function flame(x, y, a, len, w, t) {   // a flickering exhaust flame from (x, y) pointing along a
  const l = len * (0.85 + 0.15 * Math.sin(t * 47) + 0.08 * Math.sin(t * 91)); ctx.save(); ctx.translate(x, y); ctx.rotate(a);
  pen([[0, -w], [l, 0], [0, w]], 1, { w: 3, col: C.hi, nib: false }); pen([[0, -w * 0.5], [l * 0.6, 0], [0, w * 0.5]], 1, { w: 2.5, col: C.ink, nib: false }); ctx.restore();
}
function moonBody(cx, cy, r, p, sw = 1) {
  pen(circle(cx, cy, r, 48), p, { w: 4 * sw }); if (p < 0.6) return;
  for (const [dx, dy, cr] of [[-0.35, -0.3, 0.18], [0.3, 0.1, 0.24], [-0.1, 0.45, 0.13], [0.42, -0.42, 0.1], [-0.55, 0.2, 0.09]]) pen(circle(cx + dx * r, cy + dy * r, cr * r, 18), 1, { w: 2.5 * sw, nib: false });
}
function earth(cx, cy, r, p, sw = 1) {
  pen(circle(cx, cy, r, 60), p, { w: 4 * sw }); if (p < 0.5) return; ctx.save(); ctx.globalAlpha *= 0.6;
  for (const k of [-0.55, 0, 0.55]) { const hw = r * Math.sqrt(1 - k * k); pen(ell(cx, cy + k * r, hw, hw * 0.16, 0, Math.PI), 1, { w: 2 * sw, nib: false }); }
  pen(ell(cx, cy, r * 0.45, r, -Math.PI / 2, Math.PI / 2), 1, { w: 2 * sw, nib: false }); pen(ell(cx, cy, r * 0.45, r, Math.PI / 2, Math.PI * 1.5), 1, { w: 2 * sw, nib: false }); ctx.restore();
}

// ── the Saturn V, in local units: nose at (0, 0), engine bells end at y 1058 ──
const BELLS = [-36, 0, 36].map((x) => [[x - 10, 1020], [x + 10, 1020], [x + 18, 1058], [x - 18, 1058], [x - 10, 1020]]);
const RK = {
  csm: [[[0, 0], [0, 26]], [[-6, 26], [6, 26], [14, 62], [-14, 62], [-6, 26]], [[-14, 62], [14, 62], [36, 120], [-36, 120], [-14, 62]], rect(-36, 120, 72, 60)],
  s3: [[[-36, 180], [36, 180], [46, 250], [-46, 250], [-36, 180]], rect(-46, 250, 92, 170)],
  s2: [[[-46, 420], [46, 420], [60, 470], [-60, 470], [-46, 420]], rect(-60, 470, 120, 210), rect(-60, 680, 120, 20)],
  s1: [rect(-60, 700, 120, 320), [[-60, 950], [-86, 1004], [-86, 1036], [-60, 1020]], [[60, 950], [86, 1004], [86, 1036], [60, 1020]], ...BELLS],
};
const TANKS = { s3: [[-36, 262, 72, 100], [-36, 368, 72, 44]], s2: [[-48, 482, 96, 132], [-48, 622, 96, 52]], s1: [[-48, 712, 96, 140], [-48, 870, 96, 140]] };
function rocket(parts, p, { sw = 1, fuel = {}, tankP = 0, hot = null } = {}) {
  const list = parts.flatMap((k) => RK[k]); pens(list, p, { w: 4 * sw });
  if (tankP > 0) for (const k of parts) for (const [x, y, w, h] of TANKS[k] || []) { const f = fuel[k] ?? 1;
    pen(rrect(x, y, w, h, Math.min(18, h / 3)), tankP, { w: 2.5 * sw, col: hot === k ? C.hi : C.ink, nib: false }); if (tankP >= 1 && f > 0) wash(rect(x + 4, y + 4 + (h - 8) * (1 - f), w - 8, (h - 8) * f), 0.22); }
}

export function setup() {
  const A = {
    moon0: Wd('moon', 0), land: Wd('land', 0), giant: Wd('giant', 1), saturn: Wd('saturn', 1), m110: Wd('110', 1), t3000: Wd('3,000', 1),
    fuel: Wd('fuel', 2), engines: Wd('engines', 2), t13: Wd('13', 2), second: Wd('second', 2),
    pushing: Wd('pushing', 3), down: Wd('down', 3), pushes: Wd('pushes', 3), up: Wd('up', 3),
    stage: Wd('stage', 4), dry: Wd('dry', 4), dropped: Wd('dropped', 4), tanks: Wd('tanks', 4),
    up5: Wd('up', 5), hard: Wd('hard', 5), space: Wd('space', 5), sideways: Wd('sideways', 5), fast: Wd('fast', 5),
    tilts: Wd('tilts', 6), racing: Wd('racing', 6), v28: Wd('28,000', 6),
    falling: Wd('falling', 7), around: Wd('around', 7), earth: Wd('earth', 7), orbit: Wd('orbit', 7),
    burn: Wd('burn', 8), v40: Wd('40,000', 8), head: Wd('head', 8),
    d384: Wd('384,000', 9), three: Wd('three', 9), days: Wd('days', 9), aim: Wd('aim', 9), moon9: Wd('moon', 9), where: Wd('where', 9), be: Wd('be', 9),
    arrive: Wd('arrive', 10), fire: Wd('fire', 10), against: Wd('against', 10), slow: Wd('slow', 10), caught: Wd('caught', 10),
    separates: Wd('separates', 11), noair: Wd('air', 11) - 0.25, parachutes: Wd('parachutes', 11), useless: Wd('useless', 11),
    point: Wd('point', 12), ground: Wd('ground', 12), fire12: Wd('fire', 12),
    probes: Wd('probes', 13), dust: Wd('dust', 13), light: Wd('light', 13), shuts: Wd('shuts', 13), off: Wd('off', 13),
    bump: Wd('bump', 14), standing: Wd('standing', 14), moonEnd: Wd('moon', 14) };

  // ── camera: [t, [cx, cy, zoom]]; a pair of keys = hold, then glide ──
  const cam = [[0, [540, 950, 1.0]], [L(2) - 0.3, [540, 950, 1.0]], [L(2) + 0.5, [600, 1250, 1.2]], [L(3) - 0.3, [600, 1250, 1.2]], [L(3) + 0.5, [540, 1150, 1.0]],
    [L(4) - 0.3, [540, 1120, 1.0]], [L(4) + 0.5, [540, 2140, 1.1]], [L(5) - 0.4, [540, 2140, 1.1]], [L(5) + 0.4, [540, 3170, 1.0]], [L(8) - 0.4, [540, 3170, 1.0]],
    [L(8) + 0.4, [540, 4180, 1.0]], [L(10) - 0.3, [540, 4180, 1.0]], [L(10) + 0.4, [540, 5120, 1.05]], [L(11) - 0.4, [540, 5120, 1.05]], [L(11) + 0.4, [540, 5980, 1.0]],
    [L(13) - 0.4, [540, 5980, 1.0]], [L(13) + 0.4, [540, 6140, 1.15]], [A.standing, [540, 6140, 1.15]], [A.standing + 1.6, [540, 3360, 0.285]], [T.dur, [540, 3360, 0.29]]];

  // ═══ hook + FIG. 1: the Saturn V on the pad ═══
  const RX = 540, RY = 520, GROUND = 1585;
  const rise = (t) => (t < A.up ? 0 : 260 * eio(prog(t, A.up, 3.2)) + 40 * Math.max(0, t - A.up - 3.2));
  const fuelS1 = (t) => (t < A.t13 ? 1 : 1 - 0.32 * prog(t, A.t13, L(3) + 3 - A.t13));
  function fig1(t) {
    if (t > L(5) + 1) return;   // off screen for good
    const d = prog(t, 0.2, 1.8);
    pen([[160, GROUND], [920, GROUND]], prog(t, 0.1, 0.5), { w: 5, nib: false }); hatch(new Path2D(`M160 ${GROUND}H920V${GROUND + 26}H160Z`), 160, GROUND, 920, GROUND + 26, prog(t, 0.4, 0.5) * 0.6);
    // launch tower + swing arms (they swing away before liftoff)
    const tp = prog(t, 0.5, 1.2); pen([[330, GROUND], [330, 640]], tp, { w: 4 }); pen([[372, GROUND], [372, 640]], tp, { w: 4 });
    if (tp >= 1) { const z = []; for (let y = GROUND; y > 650; y -= 42) z.push([330, y], [372, y - 21]); pen(z, prog(t, 1.0, 1.0), { w: 2, nib: false }); }
    const arm = 1 - eio(prog(t, A.pushing, 0.8)); if (arm > 0.02) for (const y of [700, 920, 1120]) pen([[372, y], [372 + 108 * arm, y]], tp, { w: 5, nib: false });
    // the rocket
    ctx.save(); ctx.translate(RX, RY - rise(t));
    rocket(['csm', 's3', 's2', 's1'], d, { tankP: prog(t, A.fuel - 0.2, 0.6), fuel: { s1: fuelS1(t) }, hot: win(t, A.fuel, L(3)) ? 's1' : null });
    if (t > A.engines && t < L(3)) for (const b of BELLS) pen(b, 1, { w: 4, col: C.hi, nib: false });
    if (t > A.pushing) { const k = eob(prog(t, A.pushing, 0.4)); for (const x of [-36, 0, 36]) flame(x, 1058, Math.PI / 2, (90 + 110 * prog(t, A.up - 0.5, 1)) * k, 18, t + x); }
    // callouts ride with the rocket
    callout(t, A.giant, [36, 95], [180, 60], 'CREW', undefined, 28);
    callout(t, A.saturn, [46, 335], [200, 300], 'STAGE 3', undefined, 30); callout(t, A.saturn + 0.25, [60, 575], [200, 540], 'STAGE 2', undefined, 30); callout(t, A.saturn + 0.5, [60, 860], [200, 820], 'STAGE 1', undefined, 30);
    ctx.restore();
    if (t > A.m110 && t < A.up) dim(960, RY, 960, RY + 1058, prog(t, A.m110 - 0.1, 0.6), '110 M', C.hi);
    if (t > A.t3000 && t < A.up) callout(t, A.t3000, [RX + 60, RY + 950], [740, RY + 1010], '≈3,000 T', C.hi, 30);
    // the fuel bill
    if (t > A.t13 && t < A.up + 1) { const n = Math.max(0, Math.floor(t - A.t13)) * 13 + 13; readout('BURN RATE', '13 T / S', 640, 1165, 46); readout('BURNED', `${fmt(n)} T`, 640, 1250, 34, C.ink); }
    // the push: gas down, rocket up
    if (t > A.down) { const p = prog(t, A.down, 0.5); for (const x of [-36, 0, 36]) arrow(RX + x, RY - rise(t) + 1100, RX + x, RY - rise(t) + 1260, p, C.hi, 5);
      if (p >= 1) txt('GAS DOWN', RX + 90, RY - rise(t) + 1220, 28, C.hi, 'left'); }
    if (t > A.pushes) { const p = prog(t, A.pushes, 0.5), y0 = RY - rise(t) + 950; arrow(430, y0, 430, y0 - 420, p, C.hi, 8); if (p >= 1) { ctx.save(); ctx.translate(410, y0 - 210); ctx.rotate(-Math.PI / 2); txt('ROCKET UP', 0, 0, 28, C.hi, 'center'); ctx.restore(); } }
    if (t > A.up) for (let i = 0; i < 14; i++) { const k = ((t - A.up) * 0.7 + rnd(i)) % 1, s = i % 2 ? 1 : -1; ctx.globalAlpha = (1 - k) * 0.8;   // exhaust clouds rolling out
      pen(circle(RX + s * (40 + k * 330 + rnd(i + 4) * 40), GROUND - 20 - k * 40 - rnd(i + 7) * 30, 16 + k * 30, 20), 1, { w: 3, nib: false }); } ctx.globalAlpha = 1;
  }
  // the hook: the Moon in the corner, a dashed path to it, a "?"
  function hook(t) {
    moonBody(900, 600, 46, prog(t, A.moon0 - 0.3, 0.5)); pen(bez([590, 640], [660, 470], [800, 470], [850, 585]), prog(t, A.moon0 - 0.1, 0.6), { w: 3, dash: [12, 10], nib: false });
    if (t > A.land) { const k = eob(prog(t, A.land, 0.3)); ctx.save(); ctx.translate(985, 520); ctx.scale(k, k); txt('?', 0, 0, 90, C.hi, 'center'); ctx.restore(); }
  }

  // ═══ FIG. 2: staging ═══
  const S = 0.42, SW = 1 / S, FY = 1900;
  function fig2(t) {
    if (t < L(4) - 0.6 || t > L(6)) return; figLabel(t, L(4) - 0.5, 80, 1830, 'FIG. 2  STAGING');
    const one = (x, parts, p) => { ctx.save(); ctx.translate(x, FY); ctx.scale(S, S); rocket(parts, p, { sw: SW }); ctx.restore(); };
    const p1 = prog(t, L(4) - 0.4, 0.8), p2 = prog(t, A.stage - 0.1, 0.8), p3 = prog(t, A.dropped - 0.2, 0.8);
    one(250, ['csm', 's3', 's2', 's1'], p1); if (p1 >= 1) txt('T+0:00', 250, 2420, 28, C.ink, 'center');
    // stage 1 runs dry and falls away
    one(540, ['csm', 's3', 's2'], p2); const e1 = eio(prog(t, A.dry, 1.6));
    ctx.save(); ctx.translate(540 - 30 * e1, FY + 200 * e1); ctx.rotate(-0.35 * e1); ctx.globalAlpha *= 1 - 0.6 * e1; ctx.scale(S, S); rocket(['s1'], p2, { sw: SW }); ctx.restore();
    if (t > A.dry) { ctx.save(); ctx.translate(540, FY); ctx.scale(S, S); for (const x of [-30, 30]) flame(x, 702, Math.PI / 2, 120, 14, t + x); ctx.restore(); }
    if (p2 >= 1) txt('T+2:42', 540, 2420, 28, C.ink, 'center');
    // stage 2 next
    one(830, ['csm', 's3'], p3); const e2 = eio(prog(t, A.dropped + 0.5, 1.6));
    ctx.save(); ctx.translate(830 + 30 * e2, FY + 160 * e2); ctx.rotate(0.3 * e2); ctx.globalAlpha *= 1 - 0.6 * e2; ctx.scale(S, S); rocket(['s2'], p3, { sw: SW }); ctx.restore();
    if (t > A.dropped + 0.5) { ctx.save(); ctx.translate(830, FY); ctx.scale(S, S); flame(0, 422, Math.PI / 2, 90, 12, t); ctx.restore(); }
    if (p3 >= 1) txt('T+9:09', 830, 2420, 28, C.ink, 'center');
    if (t > A.tanks) { ctx.globalAlpha = prog(t, A.tanks, 0.3); txt('EMPTY', 470, 2330, 26, C.hi, 'center'); txt('EMPTY', 900, 2240, 26, C.hi, 'center'); ctx.globalAlpha = 1; }
  }

  // ═══ FIG. 3: getting to orbit ═══
  const E = [540, 3200], ER = 220, OR = 330, TOP = [540, E[1] - ER];
  const TRAJ = Array.from({ length: 41 }, (_, i) => { const k = i / 40, th = (-90 + 80 * k) * Math.PI / 180, r = ER + (OR - ER) * (1 - (1 - k) * (1 - k)); return [E[0] + Math.cos(th) * r, E[1] + Math.sin(th) * r]; });
  const tArrive = A.v28 + 0.5, OMEGA = 0.42;
  const craftAt = (t) => { if (t < tArrive) return along(TRAJ, prog(t, A.tilts - 0.2, tArrive - A.tilts + 0.2));
    const th = -10 * Math.PI / 180 + OMEGA * (t - tArrive); return { x: E[0] + Math.cos(th) * OR, y: E[1] + Math.sin(th) * OR, a: th + Math.PI / 2 }; };
  function fig3(t) {
    if (t < L(5) - 0.6 || t > L(9)) return; figLabel(t, L(5) - 0.5, 80, 2550, 'FIG. 3  GETTING TO ORBIT');
    earth(E[0], E[1], ER, prog(t, L(5) - 0.3, 0.9)); dot(TOP[0], TOP[1], 7, C.hi);
    const dimmed = t > A.tilts ? 0.3 : 1;
    // straight up: it just falls back
    if (t > A.up5) { ctx.save(); ctx.globalAlpha *= dimmed; arrow(TOP[0], TOP[1], TOP[0], TOP[1] - 200, prog(t, A.up5, 0.5), C.ink, 5);
      pen(bez([TOP[0], TOP[1] - 200], [TOP[0] + 30, TOP[1] - 230], [TOP[0] + 60, TOP[1] - 120], [TOP[0] + 50, TOP[1] - 4]), prog(t, A.up5 + 0.5, 0.6), { w: 3, dash: [10, 8], nib: false });
      if (t > A.hard) txt('FALLS BACK', TOP[0] + 70, TOP[1] - 160, 26, C.ink, 'left'); ctx.restore(); }
    if (t > A.space) { ctx.save(); ctx.globalAlpha *= prog(t, A.space, 0.5) * 0.5; pen(circle(E[0], E[1], OR, 80), 1, { w: 2, dash: [6, 10], nib: false }); txt('SPACE', E[0] - OR - 10, E[1] - 40, 24, C.ink, 'right'); ctx.restore(); }
    if (t > A.sideways) { ctx.save(); ctx.globalAlpha *= dimmed; arrow(TOP[0], TOP[1] - 110, TOP[0] + 280, TOP[1] - 110, prog(t, A.sideways, 0.4), C.hi, 7);
      if (t > A.fast) { txt('SIDEWAYS, FAST', TOP[0] + 140, TOP[1] - 150, 28, C.hi, 'center'); for (let i = 0; i < 3; i++) pen([[TOP[0] - 20 - i * 30, TOP[1] - 125 + i * 15], [TOP[0] - 60 - i * 30, TOP[1] - 125 + i * 15]], 1, { w: 3, nib: false }); } ctx.restore(); }
    // the gravity turn, then the orbit
    if (t > A.tilts - 0.2) { pen(TRAJ, prog(t, A.tilts - 0.2, tArrive - A.tilts + 0.2), { w: 4, col: C.ink, nib: false }); const q = craftAt(t); craft(q.x, q.y, q.a, 1.6); }
    if (t > A.racing - 0.4) readout('SPEED', `${fmt(28000 * eio(prog(t, A.tilts, tArrive - A.tilts)))} KM/H`, 90, 2680, 50, t > tArrive ? C.hi : C.ink);
    // falling around: slow shots hit the ground, fast enough misses it forever
    if (t > A.falling - 0.2) { const p = prog(t, A.falling - 0.2, 0.5); const T0 = [E[0], E[1] - OR];
      pen(bez(T0, [T0[0] + 90, T0[1]], [640, 2960], [E[0] + ER * Math.cos(-1.05), E[1] + ER * Math.sin(-1.05)]), p, { w: 3, dash: [10, 8], nib: false });
      pen(bez(T0, [T0[0] + 200, T0[1]], [790, 3010], [E[0] + ER * Math.cos(-0.35), E[1] + ER * Math.sin(-0.35)]), prog(t, A.falling, 0.5), { w: 3, dash: [10, 8], nib: false });
      pen(arc(E[0], E[1], OR, -Math.PI / 2, Math.PI * 1.5, 90), prog(t, A.around, 1.8), { w: 5, col: C.hi });
      const q = craftAt(t); arrow(q.x, q.y, q.x + (E[0] - q.x) * 0.25, q.y + (E[1] - q.y) * 0.25, prog(t, A.falling, 0.4), C.ink, 4);
      if (t > A.earth) txt('GRAVITY', q.x + (E[0] - q.x) * 0.3, q.y + (E[1] - q.y) * 0.3 + 26, 22, C.ink, 'center'); }
    callout(t, A.orbit, [E[0] - OR * 0.7071, E[1] + OR * 0.7071], [150, 3500], 'ORBIT', C.hi, 34);
  }

  // ═══ FIG. 4: Earth to Moon (not to scale) ═══
  const E2 = [200, 4200], PR = 75, MR = 700, MOONR = 40;
  const deg = (d) => d * Math.PI / 180, moonPos = (a) => [E2[0] + Math.cos(deg(a)) * MR, E2[1] + Math.sin(deg(a)) * MR];
  const AEND = -12, FUT = moonPos(AEND), P0 = [E2[0], E2[1] + PR];
  const PATH = bez(P0, [520, 4300], [760, 4180], [FUT[0] - 48, FUT[1] + 14], 60);
  const tGo = A.d384, tMeet = A.be + 0.3;
  const moonAng = (t) => lerp(30, AEND, prog(t, tGo - 0.6, tMeet - tGo + 0.6));
  const shipF = (t) => eio(prog(t, tGo, tMeet - tGo));
  function fig4(t) {
    if (t < L(8) - 0.6 || t > L(11)) return; figLabel(t, L(8) - 0.5, 80, 3660, 'FIG. 4  EARTH TO MOON  (NOT TO SCALE)');
    const p = prog(t, L(8) - 0.3, 0.8); earth(E2[0], E2[1], 50, p); pen(circle(E2[0], E2[1], PR, 40), p, { w: 2, nib: false });
    pen(arc(E2[0], E2[1], MR, deg(-40), deg(40), 60), p, { w: 2, dash: [8, 10], nib: false }); if (p >= 1) txt("MOON'S PATH", moonPos(36)[0] + 6, moonPos(36)[1] + 40, 22, C.ink, 'center', 500);
    const mp = moonPos(moonAng(t)); moonBody(mp[0], mp[1], MOONR, p);
    if (t > A.burn && t < A.head) flame(P0[0] - 14, P0[1], Math.PI, 40, 9, t);
    if (t > L(8)) readout('SPEED', `${fmt(t < A.v40 - 0.4 ? 28000 : lerp(28000, 39000, eio(prog(t, A.v40 - 0.4, 1.2))))} KM/H`, 90, 3780, 46, t > A.v40 + 0.8 ? C.hi : C.ink);
    pen(PATH, prog(t, A.head - 0.1, 1.0), { w: 3, dash: [12, 9], nib: false });
    const q = t < tGo ? { x: P0[0], y: P0[1], a: 0 } : along(PATH, shipF(t)); craft(q.x, q.y, q.a, 1.4);
    if (t > A.d384 - 0.1) dim(E2[0], 4700, E2[0] + MR, 4700, prog(t, A.d384 - 0.1, 0.6), '384,000 KM', C.hi);
    [['DAY 1', 1 / 3, A.three], ['DAY 2', 2 / 3, A.three + 0.3], ['DAY 3', 1, A.days]].forEach(([s, f, t0]) => { if (t < t0) return; const r = along(PATH, f * 0.985);
      ctx.globalAlpha = prog(t, t0, 0.3); pen([[r.x, r.y - 14], [r.x, r.y + 14]], 1, { w: 3, nib: false }); txt(s, r.x, r.y - 34, 22, C.ink, 'center'); ctx.globalAlpha = 1; });
    // don't aim at the Moon ...
    if (win(t, A.aim, A.where + 0.4)) { const k = prog(t, A.aim, 0.4); ctx.save(); ctx.globalAlpha *= t > A.where ? 1 - prog(t, A.where, 0.4) : 1;
      pen([[q.x, q.y], [lerp(q.x, mp[0], k), lerp(q.y, mp[1], k)]], 1, { w: 3, dash: [6, 8], nib: false });
      if (t > A.moon9) { const mx = (q.x + mp[0]) / 2, my = (q.y + mp[1]) / 2, z = eob(prog(t, A.moon9, 0.25)) * 22; for (const s of [1, -1]) pen([[mx - z, my - z * s], [mx + z, my + z * s]], 1, { w: 6, col: C.hi, nib: false }); } ctx.restore(); }
    // ... aim where it will be
    if (t > A.where - 0.5) { pen(circle(FUT[0], FUT[1], MOONR + 10, 36), prog(t, A.where - 0.5, 0.5), { w: 3, col: C.hi, dash: [8, 8], nib: false });
      if (t > A.where) txt('WHERE IT WILL BE', FUT[0] - 10, FUT[1] - 78, 24, C.hi, 'center'); }
  }

  // ═══ FIG. 5: braking into lunar orbit ═══
  const M = [560, 5160], MOR = 230, AP = [M[0], M[1] - MOR], IN = [100, M[1] - MOR];
  function fig5(t) {
    if (t < L(10) - 0.6 || t > L(12)) return; figLabel(t, L(10) - 0.5, 80, 4840, 'FIG. 5  LUNAR ORBIT INSERTION');
    moonBody(M[0], M[1], 150, prog(t, L(10) - 0.3, 0.8));
    pen([IN, AP], prog(t, L(10) - 0.1, 0.8), { w: 3, dash: [12, 9], nib: false });
    if (t > A.arrive && t < A.caught + 0.4) { ctx.save(); ctx.globalAlpha *= 0.35 * (1 - prog(t, A.caught, 0.4)); pen([AP, [940, AP[1] + 60]], prog(t, A.arrive, 0.6), { w: 3, dash: [6, 10], nib: false });
      txt('WITHOUT A BURN', 860, AP[1] + 100, 20, C.ink, 'center', 500); ctx.restore(); }
    let q; const tOrb = A.slow + 0.6;
    if (t < A.fire) q = { x: lerp(IN[0], AP[0], eio(prog(t, L(10), A.fire - L(10)))), y: AP[1], a: 0 };
    else if (t < tOrb) q = { x: AP[0], y: AP[1], a: 0 };
    else { const th = -Math.PI / 2 + 0.55 * (t - tOrb); q = { x: M[0] + Math.cos(th) * MOR, y: M[1] + Math.sin(th) * MOR, a: th + Math.PI / 2 }; }
    if (win(t, A.fire, tOrb)) flame(q.x + 16, q.y, 0, 56, 10, t);   // the engine faces forward
    craft(q.x, q.y, q.a, 1.6);
    if (t > A.fire && t < tOrb + 0.6) { ctx.save(); ctx.globalAlpha *= 1 - prog(t, tOrb, 0.6); arrow(AP[0], AP[1] - 46, AP[0] + 170, AP[1] - 46, prog(t, A.fire, 0.4), C.ink, 4); txt('TRAVEL', AP[0] + 85, AP[1] - 76, 22, C.ink, 'center');
      if (t > A.against) { arrow(AP[0], AP[1] + 46, AP[0] - 170, AP[1] + 46, prog(t, A.against, 0.4), C.hi, 6); txt('THRUST', AP[0] - 85, AP[1] + 76, 22, C.hi, 'center'); } ctx.restore(); }
    if (t > A.slow) { ctx.globalAlpha = prog(t, A.slow, 0.3); txt('SLOWER', 830, 5060, 30, C.hi, 'left'); ctx.globalAlpha = 1; }
    if (t > A.caught) pen(arc(M[0], M[1], MOR, -Math.PI / 2, Math.PI * 1.5, 80), prog(t, A.caught, 1.4), { w: 4, col: C.hi });
    callout(t, A.caught + 0.6, [M[0] + MOR * 0.7071, M[1] + MOR * 0.7071], [880, 5370], 'LUNAR ORBIT', C.hi, 28);
  }

  // ═══ DETAIL C: the lander ═══
  const SURF = 6440, LX = 540;
  const padY = (t) => { if (t < A.fire12) return 5990; if (t < A.dust) return lerp(5990, SURF - 70, eio(prog(t, A.fire12, A.dust - A.fire12)));
    if (t < A.bump) return lerp(SURF - 70, SURF - 34, prog(t, A.dust, A.shuts - A.dust)); return SURF - 34 + 34 * eob(prog(t, A.bump, 0.35)); };
  const engineOn = (t) => win(t, A.fire12, A.off);
  const LANDER = [
    close([[-110, -210], [110, -210], [130, -180], [130, -110], [110, -90], [-110, -90], [-130, -110], [-130, -180]]),   // descent stage
    [[-26, -90], [26, -90], [40, -40], [-40, -40], [-26, -90]],                                                       // engine bell
    [[-90, -210], [-90, -290], [-60, -330], [50, -330], [95, -290], [95, -210]],                                       // cabin
    [[-70, -300], [-45, -322], [-45, -295], [-70, -300]], rect(-30, -262, 50, 42), [[60, -330], [78, -362]], circle(86, -372, 16, 16),
    [[-110, -190], [-200, -8]], [[-110, -120], [-185, -40]], [[110, -190], [200, -8]], [[110, -120], [185, -40]], rrect(-226, -10, 52, 10, 5), rrect(174, -10, 52, 10, 5),
  ];
  function fig6(t) {
    if (t < L(11) - 0.6) return; figLabel(t, L(11) - 0.5, 80, 5470, 'DETAIL C  LANDER');
    // the surface
    const sp = prog(t, L(11) - 0.3, 0.8); const surf = Array.from({ length: 49 }, (_, i) => [60 + i * 20, SURF + Math.sin(i * 1.3) * 3 + (i % 7 === 3 ? 6 : 0)]);
    pen(surf, sp, { w: 4, nib: false }); hatch(new Path2D(`M60 ${SURF}H1020V${SURF + 50}H60Z`), 60, SURF, 1020, SURF + 50, sp * 0.45, 16);
    for (const [x, r] of [[170, 34], [880, 26], [760, 14]]) pen(ell(x, SURF + 4, r, r * 0.22, 0, Math.PI), sp, { w: 2.5, nib: false });
    // separation: the mothership pulls away
    const e = eio(prog(t, A.separates, 1.4)); ctx.save(); ctx.translate(LX - 260 * e, 5710 - 70 * e); ctx.scale(0.8, -0.8); ctx.globalAlpha *= 1 - 0.5 * prog(t, A.parachutes, 1); pens(RK.csm.slice(1), prog(t, L(11) - 0.2, 0.6), { w: 5 }); ctx.restore();
    if (t > A.separates + 0.4) { ctx.globalAlpha = prog(t, A.separates + 0.4, 0.3) * (1 - 0.5 * prog(t, A.parachutes, 1)); txt('MOTHERSHIP', LX - 260, 5520, 22, C.ink, 'center'); ctx.globalAlpha = 1; }
    // the lander
    const py = padY(t), lp = prog(t, L(11) - 0.1, 1.0); ctx.save(); ctx.translate(LX, py);
    pens(LANDER, lp, { w: 4 }); if (lp >= 1) hatch(new Path2D('M-110 -210H110L130 -180V-110L110 -90H-110L-130 -110V-180Z'), -130, -210, 130, -90, 0.35, 12);
    const pl = Math.min(70, SURF - py); for (const s of [-1, 1]) { pen([[s * 200, 0], [s * 200, pl]], lp, { w: 3, nib: false }); if (pl < 70) pen([[s * 200, pl], [s * (200 + (70 - pl) * 0.8), pl]], 1, { w: 3, nib: false }); }
    if (engineOn(t)) flame(0, -40, Math.PI / 2, 80 + 40 * (1 - prog(t, A.dust, 2)), 22, t);
    ctx.restore();
    // no air, no parachute
    if (t > A.noair) stamp(t, A.noair, 'NO AIR', 860, 5700, 36, 0.08);
    if (t > A.parachutes - 0.1 && t < A.fire12) { ctx.save(); ctx.globalAlpha *= 1 - prog(t, A.point - 0.6, 0.6); const cp = prog(t, A.parachutes - 0.1, 0.6), top = 5470;
      pen(ell(LX, top + 60, 150, 70, Math.PI, Math.PI * 2, 30), cp, { w: 3, dash: [10, 7], nib: false }); for (const x of [-150, -60, 60, 150]) pen([[LX + x, top + 60], [LX + x * 0.25, 5655]], cp, { w: 2, dash: [6, 6], nib: false });
      if (t > A.useless) { const z = eob(prog(t, A.useless, 0.25)) * 60; for (const s of [1, -1]) pen([[LX - z, top + 30 - z * s], [LX + z, top + 30 + z * s]], 1, { w: 8, col: C.hi, nib: false }); } ctx.restore(); }
    // point the engine at the ground
    if (win(t, A.point, A.fire12 + 0.6)) { ctx.save(); ctx.globalAlpha *= 1 - prog(t, A.fire12, 0.6); arrow(LX, py - 30, LX, py + 170, prog(t, A.point, 0.6), C.hi, 5); if (t > A.ground) txt('ENGINE → GROUND', LX + 30, py + 150, 24, C.hi, 'left'); ctx.restore(); }
    if (t > A.fire12) { const k = prog(t, A.fire12, A.dust - A.fire12), alt = t < A.dust ? lerp(15000, 2, eio(k)) : 0, v = t < A.dust ? lerp(6000, 3, Math.pow(k, 0.6)) : 0;
      readout('ALTITUDE', `${fmt(alt)} M`, 90, 5730, 40, t > A.dust ? C.hi : C.ink); readout('SPEED', `${fmt(v)} KM/H`, 90, 5840, 40, t > A.dust ? C.hi : C.ink); }
    // dust blown out sideways near the ground
    if (engineOn(t) && py > 6150) { const a = prog(py, 6150, SURF - 6150 - 70); for (let i = 0; i < 18; i++) { const k = ((t * 1.3 + rnd(i)) % 1), s = i % 2 ? 1 : -1; ctx.globalAlpha = a * (1 - k) * 0.9;
      pen([[LX + s * (40 + k * 380), SURF - 6 - rnd(i + 3) * 26 * k], [LX + s * (70 + k * 380), SURF - 8 - rnd(i + 3) * 30 * k]], 1, { w: 3, nib: false }); } ctx.globalAlpha = 1; }
    if (t > A.probes) callout(t, A.probes, [LX + 200, Math.min(SURF, padY(t) + pl)], [880, 6300], 'PROBE', undefined, 26);
    // the contact light
    if (t > A.light - 0.4) { const on = t > A.light && (t > A.off || Math.floor(t * 7) % 2 === 0); ctx.strokeStyle = on ? C.hi : C.ink; ctx.lineWidth = 3; ctx.strokeRect(790, 5960, 210, 60);
      if (on) { ctx.save(); ctx.globalAlpha = 0.25; ctx.fillStyle = C.hi; ctx.fillRect(790, 5960, 210, 60); ctx.restore(); } txt('CONTACT', 895, 5991, 30, on ? C.hi : C.ink, 'center'); }
    if (t > A.off) { ctx.globalAlpha = prog(t, A.off, 0.3); txt('ENGINE STOP', 895, 6060, 24, C.ink, 'center'); ctx.globalAlpha = 1; }
    // the bump + a flag
    if (t > A.bump) { const k = prog(t, A.bump + 0.15, 0.8); for (let i = 0; i < 10; i++) { const s = i % 2 ? 1 : -1; ctx.globalAlpha = (1 - k) * 0.8; pen(circle(LX + s * (210 + k * 60 + rnd(i) * 20), SURF - 10 - k * 20 - rnd(i + 2) * 10, 8 + k * 10, 14), 1, { w: 2, nib: false }); } ctx.globalAlpha = 1;
      const fp = prog(t, A.bump + 0.4, 0.8); pen([[930, SURF], [930, SURF - 170]], fp, { w: 4 }); pen([[930, SURF - 170], [1004, SURF - 160], [1004, SURF - 110], [930, SURF - 120]], prog(t, A.bump + 0.9, 0.5), { w: 4, col: C.hi }); }
  }

  function draw(t) {
    border(t, 0.05, 40, 60, 1040, SH - 40);
    txt(typed('HOW DO YOU', t, 0.1, 30), 540, 180, 60, C.ink, 'center'); txt(typed('LAND ON', t, 0.45, 30), 540, 262, 60, C.ink, 'center'); txt(typed('THE MOON?', t, 0.75, 26), 540, 350, 76, C.hi, 'center');
    pen([[200, 405], [880, 405]], prog(t, 1.2, 0.5), { w: 3, nib: false }); if (t > 1.5) txt(typed('FIG. 1  SATURN V', t, 1.5, 40), 540, 440, 24, C.ink, 'center', 500);
    const end = t > A.standing - 0.1;   // the pull-back: every figure in its finished state (the rocket back on the pad)
    hook(t); fig1(end ? A.t3000 + 2 : t); fig2(end ? L(5) - 0.5 : t); fig3(end ? L(8) - 0.6 : t); fig4(end ? L(10) - 0.4 : t); fig5(end ? L(11) - 0.7 : t); fig6(t);
    titleBlock(t, 0.8, 664, SH - 150, 360, ['HOW TO LAND ON THE MOON', ['DWG 003', 'NOT TO SCALE']]);
    stamp(t, A.moonEnd, 'LANDED', 540, 3360, 300, -0.12);
  }

  const cues = [[0.15, 'scribble', 0.35, 1.8], [A.moon0, 'pop', 0.3], [A.land, 'pop', 0.4], [A.giant, 'pop', 0.3], [A.saturn, 'scribble', 0.3, 0.9], [A.m110, 'slide', 0.3, 0.6], [A.t3000, 'stamp', 0.45],
    [L(2) - 0.3, 'whoosh', 0.35], [A.fuel, 'bubbles', 0.3, 1.2], [A.engines, 'pop', 0.3], [A.t13, 'pop', 0.4], [A.second, 'tock', 0.3], [A.second + 1, 'tock', 0.25],
    [L(3) - 0.3, 'whoosh', 0.35], [A.pushing, 'sizzle', 0.4, 5.0], [A.down, 'whoosh', 0.35], [A.pushes, 'pop', 0.35], [A.up, 'thud', 0.6], [A.up + 0.1, 'sizzle', 0.5, 3.0],
    [L(4) - 0.3, 'whoosh', 0.4], [A.stage, 'scribble', 0.3, 0.8], [A.dry, 'pop', 0.35], [A.dropped, 'whoosh', 0.35], [A.dropped + 0.5, 'whoosh', 0.3],
    [L(5) - 0.4, 'whoosh', 0.4], [A.up5, 'zip', 0.35], [A.sideways, 'whoosh', 0.4], [A.fast, 'zip', 0.4], [A.tilts - 0.2, 'slide', 0.3, 3.0], [tArrive, 'pop', 0.45],
    [A.falling - 0.2, 'whoosh', 0.3], [A.around, 'sparkle', 0.35], [A.orbit, 'pop', 0.4],
    [L(8) - 0.4, 'whoosh', 0.4], [A.burn, 'sizzle', 0.45, 2.0], [A.v40 + 0.8, 'pop', 0.4], [A.head - 0.1, 'zip', 0.35], [A.d384 - 0.1, 'slide', 0.3, 0.6], [A.three, 'tock', 0.3], [A.three + 0.3, 'tock', 0.3], [A.days, 'tock', 0.3],
    [A.moon9, 'slam', 0.4], [A.where - 0.5, 'sparkle', 0.4], [tMeet, 'pop', 0.4],
    [L(10) - 0.3, 'whoosh', 0.4], [A.fire, 'sizzle', 0.45, 3.4], [A.slow, 'pop', 0.3], [A.caught, 'sparkle', 0.4],
    [L(11) - 0.4, 'whoosh', 0.4], [A.separates, 'whoosh', 0.35], [A.noair, 'stamp', 0.5], [A.parachutes, 'scribble', 0.3, 0.6], [A.useless, 'slam', 0.45],
    [A.point, 'zip', 0.3], [A.fire12, 'sizzle', 0.4, A.off - A.fire12], [L(13) - 0.4, 'whoosh', 0.3], [A.probes, 'pop', 0.35], [A.light, 'alarm', 0.2, 1.2], [A.off, 'thud', 0.4],
    [A.bump, 'thud', 0.6], [A.bump + 0.4, 'scribble', 0.25, 0.6], [A.standing, 'whoosh', 0.5], [A.moonEnd, 'stamp', 0.7]].map(([t, type, gain, dur]) => ({ t, type, gain, ...(dur ? { dur } : {}) }));
  const shots = [['S1', 0, 'hook: title, Saturn V draws, dashed path to the Moon, ?'], ['S2', L(1), 'FIG 1: stages, 110 M, 3,000 T'], ['S3', L(2), 'zoom on stage 1: fuel tanks, 13 T/S'],
    ['S4', L(3), 'flames, gas down / rocket up, liftoff'], ['S5', L(4), 'FIG 2: staging, stages fall away'], ['S6', L(5), 'FIG 3: straight up falls back; sideways, fast'],
    ['S7', L(6), 'gravity turn, speed to 28,000 km/h'], ['S8', L(7), 'falling around the Earth: orbit'], ['S9', L(8), 'FIG 4: burn to 39,000 km/h, path to the Moon'],
    ['S10', L(9), '384,000 km, 3 days, aim where it will be'], ['S11', L(10), 'FIG 5: burn against travel, caught in lunar orbit'], ['S12', L(11), 'DETAIL C: lander separates, no air, parachute X'],
    ['S13', L(12), 'engine at the ground, altitude falling'], ['S14', L(13), 'probes, CONTACT light, engine stop'], ['S15', L(14), 'bump, flag, pull back to the whole sheet, LANDED']]
    .map(([id, at, note], i, a) => ({ id, at: +at.toFixed(3), end: +(i < a.length - 1 ? a[i + 1][1] : T.dur).toFixed(3), note }));
  const shake = (t) => (t > A.up && t < A.up + 2.5 ? [Math.sin(t * 70) * 5 * (1 - prog(t, A.up, 2.5)), Math.sin(t * 53) * 3] : win(t, A.bump, A.bump + 0.3) ? [0, Math.sin(t * 80) * 6] : [0, 0]);
  return { cam, draw, cues, shots, shake };
}
