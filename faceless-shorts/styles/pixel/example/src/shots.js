// THE CANDY BAR THAT INVENTED THE MICROWAVE: the per-video file.
// setup() returns { world3d(t), world2d(t), overlay(t, an), cues, shots }. world3d / world2d draw the same beats in
// the two looks and return screen anchors (an.head, an.mag, ...) so the shared overlay can point at things.
import { L, Wd, T } from './core/timing.js';
import { ctx, W, H, clamp, lerp, eio, eob, rnd, blink, win, keyed, mkc, paint, spriteCanvas, ptx, panel, card, title, hud, sparkle, rings, iris, flash, shake, toss,
  YEL, GRN, RED, THREE, tex, P1, noise, rep, M, MB, MC, stage, LW, LH, px, c2, circ, bgCanvas, blit2d, toScreen } from './core/kit.js';

// ── cast + props (ASCII sprites: one char = one pixel) ──
const PAL = { O: '#2b1d2e', h: '#8d8d99', H: '#b8b8c4', s: '#f5c09a', S: '#d99a72', e: '#1b1420', m: '#b05a48',
  w: '#f7f5f0', W: '#c9c5d6', t: '#3b4fa8', T: '#2a3878', p: '#4a4a58', P: '#33333f', b: '#3a2a24', B: '#5a4438' };
const MAN_TOP = ['      OOOOO', '    OOhHHHhOO', '   OhhHHhhhhhO', '   OhhhhhhhhhhO', '   OhhhhsssssssO', '   OhhhSsssssssO', '   OhhSssssesssO',
  '   OhhSssssesssO', '    OSsssssssssO', '    OSssssssssO', '     OSsssmmsO', '      OOSsssO', '        OSSO', '     OOOOwwwwOOOO', '    OWwwwwwtwwwwwO',
  '   OWWwwwwwtTwwwwO', '   OWWwwwwwtTwwwWO', '   OWOwwwwwtTwwOWO', '   OWOWwwwwtTwwOWO', '   OSOWwwwwwtwwOsO', '   OsOWWwwwwwwWOsO', '    O OWWWWWWWWO O'];
const MAN_LEGS = [   // walk frames 0 / 1 (fixed 24x32 canvas so they line up)
  ['      OpppppppPO', '      OPpppOpppO', '      OPppO OppO', '      OPppO OppO', '      OPppO OppO', '      OPppO OppO', '      OPpO  OPpO', '     OBbbO  OBbbO', '     ObbbbO ObbbbO', '      OOOO   OOOO'],
  ['      OpppppppPO', '     OPppppOpppO', '     OPppO  OppO', '    OPppO    OppO', '    OPpO     OppO', '   OPpO       OpO', '   OPpO       OpPO', '  OBbbO       OBbbO', '  ObbbbO      ObbbbO', '   OOOO        OOOO'],
];
const IPAL = { O: '#2b1d2e', w: '#fbf3e4', W: '#e0cfb0', y: '#ffe08a', Y: '#fff6d0', r: '#d9363e' };
const EGGC = spriteCanvas(['  OOOO  ', ' OwwwwO ', 'OwwwwwwO', 'OwwwwwWO', 'OwwwwwWO', 'OwwwwWWO', ' OwwWWO ', '  OOOO  '], IPAL);
const BAGC = spriteCanvas([' OOOOOOOO ', ' OyYyyYyO ', 'OrwrwrwrwO', 'OrwrwrwrwO', 'OrwrwrwrwO', 'OrwrwrwrwO', 'OrwrwrwrwO', ' OOOOOOOO '], IPAL);
const BAGEC = spriteCanvas([' OOOOOOOO ', ' O      O ', 'OrwrwrwrwO', 'OrwrwrwrwO', 'OrwrwrwrwO', 'OrwrwrwrwO', 'OrwrwrwrwO', ' OOOOOOOO '], IPAL);
const PERCYC = mkc(24, 32);
function drawPercy(f) {   // grey hair, round glasses, lab coat
  const g = PERCYC.getContext('2d'); g.clearRect(0, 0, 24, 32); paint(g, MAN_TOP, PAL); paint(g, MAN_LEGS[f], PAL, 22);
  g.fillStyle = '#2b1d2e'; for (const [x, y] of [[9, 5], [10, 5], [11, 5], [9, 8], [10, 8], [11, 8], [8, 6], [8, 7], [12, 6], [12, 7], [13, 6]]) g.fillRect(x, y, 1, 1);
  g.fillStyle = '#cfe6ff'; g.fillRect(9, 6, 1, 1);
  g.fillStyle = '#2b1d2e'; g.fillRect(5, 22, 1, 4); g.fillRect(16, 22, 1, 4); g.fillRect(5, 26, 12, 1);
  g.fillStyle = '#f7f5f0'; g.fillRect(6, 22, 10, 4); g.fillStyle = '#c9c5d6'; g.fillRect(6, 25, 10, 1); g.fillRect(11, 22, 1, 3);
}
function candy(cx, cy, s, m) {   // full-size 18x7 candy bar icon; m = melt 0..1 (the chocolate end sags and drips)
  const Wc = 18, Hc = 7, x0 = cx - Wc * s / 2, y0 = cy - Hc * s / 2;
  for (let i = 0; i < Wc; i++) {
    const sag = Math.round(m * Math.sin(i / (Wc - 1) * Math.PI) * 1.6 + (i >= 12 ? m * (i - 11) * 0.5 : 0));
    for (let j = 0; j < Hc; j++) {
      const edge = j === 0 || j === Hc - 1 || i === 0 || i === Wc - 1; let col;
      if (edge) col = '#2b1d2e'; else if (i === 11) col = '#f7f5f0'; else if (i < 11) col = j === 3 ? YEL : j === 1 ? '#f06a6a' : '#d9363e';
      else col = (i === 14 || j === 3) && m < 0.5 ? '#4a2716' : j === 1 ? '#8a5434' : '#6b3a20';
      ctx.fillStyle = col; ctx.fillRect(x0 + i * s, y0 + (j + sag) * s, s, s);
    }
    if (m > 0 && i >= 12 && i < Wc - 1) { const len = Math.floor(m * (1 + rnd(i) * 5)); for (let k = 0; k < len; k++) { ctx.fillStyle = k === len - 1 ? '#4a2716' : '#6b3a20'; ctx.fillRect(x0 + i * s, y0 + (Hc + sag + k - 1) * s, s, s); } }
  }
}

export function setup() {
  // ── beats: every time comes from a spoken word ──
  const A = { titleOut: Wd('percy', 0) - 0.1, y1945: Wd('1945', 0), ray: Wd('raytheon', 0),
    card: L(1) - 0.15, left: Wd('left', 1), twelve: Wd('twelve', 1), mill: Wd('mill', 1), cardOut: L(2) - 0.2,
    walk0: L(2) + 0.1, walk1: Wd('magnetron', 2) + 0.1, mag: Wd('magnetron', 2),
    pocket: L(3) - 0.1, melt: Wd('melted', 3), pocketOut: L(4) - 0.15, shrug: Wd('shrug', 4), curious: Wd('curious', 4),
    kern: Wd('popcorn', 5), popped: Wd('popped', 6), egg: Wd('egg', 7), shook: Wd('shook', 7), boom: Wd('exploded', 7) + 0.12, heat: Wd('heating', 8),
    y1947: Wd('1947', 9), drop0: Wd('microwave', 9), itemGet: Wd('radarange', 9), six: Wd('six', 10), lb: Wd('750', 10),
    kitchen: L(11) - 0.05, ding: Wd('kitchen', 11), clear: Wd('thanks', 11) };
  A.land = A.drop0 + 0.55;
  const POP = Array.from({ length: 60 }, (_, i) => ({ t0: A.popped - 0.05 + (i / 60) * 1.3 + rnd(i + 500) * 0.08, ux: rnd(i + 600) * 2 - 1, uy: rnd(i + 700), uz: rnd(i + 800) }));
  const SPL = Array.from({ length: 30 }, (_, i) => ({ ux: rnd(i + 900) * 2 - 1, uy: rnd(i + 950), uz: rnd(i + 990) }));
  const percyK = (t) => eio((t - A.walk0) / (A.walk1 - A.walk0)), walking = (t) => win(t, A.walk0, A.walk1);
  const percyFrame = (t) => (walking(t) ? Math.floor(t * 6) % 2 : 0);
  const HITS = [[A.boom, 0.4, 22], [A.land, 0.3, 14]];

  // ═════════ diorama: a cutaway lab room + a kitchen far away (the camera cuts to it under the iris) ═════════
  const KX = 40;
  let R = null;
  function build3d() {
    const S = stage(), { add } = S;
    const TX = {
      tileA: tex((g, n) => { noise(g, n, '#e8e0c8', ['#ddd4bb', '#f0e9d4'], 1, 0.2); for (let i = 0; i < n; i++) { P1(g, i, 0, '#b9b09a'); P1(g, 0, i, '#b9b09a'); } }),
      tileB: tex((g, n) => { noise(g, n, '#9fb5a8', ['#94aa9d', '#aac0b3'], 2, 0.2); for (let i = 0; i < n; i++) { P1(g, i, 0, '#7f948a'); P1(g, 0, i, '#7f948a'); } }),
      wall: tex((g, n) => noise(g, n, '#a9cdb8', ['#9fc4ae', '#b4d6c2'], 3, 0.25)),
      wains: tex((g, n) => { noise(g, n, '#5f8f86', ['#56837a', '#6a9a90'], 4, 0.25); for (let y = 0; y < n; y++) P1(g, 0, y, '#4a766e'); }),
      planks: tex((g, n) => { noise(g, n, '#b07a46', ['#c08a52', '#a06c3c'], 17, 0.25); for (let y = 0; y < n; y += 4) for (let x = 0; x < n; x++) P1(g, x, y, '#7a4e2a'); }),
      metal: tex((g, n) => { noise(g, n, '#8f97a3', ['#848c98', '#9aa2ad'], 5, 0.3); for (const [x, y] of [[1, 1], [14, 1], [1, 14], [14, 14]]) { P1(g, x, y, '#c0c6ce'); P1(g, x + 1, y + 1, '#6a717c'); } }),
      dark: tex((g, n) => noise(g, n, '#4a4f5a', ['#3f444e', '#565b66'], 6, 0.3)),
      copper: tex((g, n) => { noise(g, n, '#c8742c', ['#b0601f', '#e08f45'], 7, 0.35); for (let x = 0; x < n; x++) P1(g, x, 0, '#f0b070'); }),
      cream: tex((g, n) => { noise(g, n, '#e6dcc2', ['#d8cdb0', '#efe6d0'], 8, 0.25); for (let i = 0; i < n; i++) { P1(g, i, 15, '#a89c80'); P1(g, 15, i, '#a89c80'); } }),
      sky: tex((g, n) => { const b = ['#6cb5f0', '#7fc1f3', '#93ccf6', '#a8d7f8']; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) P1(g, x, y, b[Math.floor(y / n * 4)]); for (const [x, y] of [[3, 4], [4, 4], [5, 3], [6, 4], [7, 4], [10, 9], [11, 8], [12, 9]]) P1(g, x, y, '#ffffff'); }),
      board: tex((g) => { g.fillStyle = '#2f4a3a'; g.fillRect(0, 0, 32, 16); for (let x = 2; x < 30; x++) P1(g, x, Math.round(8 + Math.sin(x / 2.2) * 3), '#e8eee0'); for (let a = 0; a < 6.3; a += 0.5) P1(g, Math.round(25 + Math.cos(a) * 3), Math.round(4 + Math.sin(a) * 2), '#e8eee0'); for (let x = 3; x < 6; x++) P1(g, x, 3, '#e8eee0'); }, 32, 16),
      clock: tex((g, n) => { g.fillStyle = '#2b1d2e'; g.fillRect(0, 0, n, n); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (Math.hypot(x - 7.5, y - 7.5) < 7) P1(g, x, y, '#f7f5f0'); for (let i = 0; i < 5; i++) P1(g, 7, 7 - i, '#2b1d2e'); for (let i = 0; i < 4; i++) P1(g, 7 + i, 7, '#2b1d2e'); P1(g, 7, 1, '#d9363e'); }),
      wood: tex((g, n) => { noise(g, n, '#c89a62', ['#b88a52', '#d8aa72'], 9, 0.3); for (let y = 0; y < n; y += 4) { for (let x = 0; x < n; x++) P1(g, x, y, '#94683a'); P1(g, (y * 5) % n, y + 1, '#94683a'); } }),
      wtile: tex((g, n) => { noise(g, n, '#f2f2ee', ['#e8e8e2'], 10, 0.15); for (let i = 0; i < n; i++) for (const k of [0, 8]) { P1(g, i, k, '#c8c8c0'); P1(g, k, i, '#c8c8c0'); } }),
      cab: tex((g, n) => { noise(g, n, '#7fa6c9', ['#749bbe', '#8ab1d4'], 11, 0.2); for (let i = 0; i < n; i++) { P1(g, i, 0, '#4f6f8f'); P1(g, 0, i, '#4f6f8f'); P1(g, 15, i, '#4f6f8f'); } P1(g, 12, 4, '#e8e8e8'); P1(g, 12, 5, '#e8e8e8'); }),
      counter: tex((g, n) => noise(g, n, '#d8d8d8', ['#c8c8c8', '#e8e8e8'], 12, 0.3)),
      leaves: tex((g, n) => noise(g, n, '#3f8a4a', ['#2f6e3a', '#5aa85a', '#76c06a'], 19, 0.45)),
      pot: tex((g, n) => { noise(g, n, '#c8643c', ['#b0552f', '#d8774c'], 13, 0.3); for (let x = 0; x < n; x++) P1(g, x, 2, '#8e3a20'); }),
      white: tex((g, n) => { noise(g, n, '#f2f2f2', ['#e2e2e2'], 14, 0.2); for (let y = 0; y < n; y++) P1(g, 14, y, '#b8b8b8'); }),
    };
    const scopeTex = tex(() => {}, 32), microTex = tex(() => {}, 32, 20);
    const mat = { tileA: M(TX.tileA), tileB: M(TX.tileB), planks: M(TX.planks), metal: M(TX.metal), dark: M(TX.dark), copper: M(TX.copper), cream: M(TX.cream), wood: M(TX.wood) };
    const legs = (cx, cz, w, d, h, m) => { for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) add(m, cx + dx * (w / 2 - 0.1), h / 2, cz + dz * (d / 2 - 0.1), 0.12, h, 0.12); };
    // the lab: checker floor, two walls (the room is cut away toward the camera), window, clock, chalkboard, shelf
    for (let x = -6; x < 6; x++) for (let z = -4; z < 4; z++) add((x + z) & 1 ? mat.tileB : mat.tileA, x + 0.5, -0.25, z + 0.5, 1, 0.5, 1);
    add(M(rep(TX.wall, 12.8, 4.5)), 0, 1.75, -4.2, 12.8, 4.5, 0.4); add(M(rep(TX.wall, 8.4, 4.5)), -6.2, 1.75, 0, 0.4, 4.5, 8.4);
    add(M(rep(TX.wains, 12, 1.2)), 0, 0.6, -3.98, 12, 1.2, 0.06); add(M(rep(TX.wains, 8, 1.2)), -5.98, 0.6, 0, 0.06, 1.2, 8);
    add(mat.dark, 0, 1.22, -3.95, 12, 0.08, 0.1); add(mat.dark, -5.95, 1.22, 0, 0.1, 0.08, 8);
    add(mat.dark, -0.6, 2.6, -3.98, 2.1, 1.5, 0.08); add(MB(TX.sky), -0.6, 2.6, -3.93, 1.9, 1.3, 0.04);
    add(mat.dark, -0.6, 2.6, -3.9, 0.08, 1.3, 0.04); add(mat.dark, -0.6, 2.6, -3.9, 1.9, 0.08, 0.04); add(mat.planks, -0.6, 1.83, -3.85, 2.2, 0.08, 0.25);
    add(M(TX.clock), -4.2, 3.0, -3.97, 0.8, 0.8, 0.06);
    add(mat.planks, -5.97, 2.5, 0.6, 0.08, 1.5, 2.9); add(M(TX.board), -5.92, 2.5, 0.6, 0.05, 1.3, 2.7);
    add(mat.planks, -5.75, 2.0, 2.9, 0.5, 0.08, 1.6); ['#7fc1f3', YEL, '#d9363e', GRN].forEach((c, i) => add(MC(c), -5.75, 2.2, 2.3 + i * 0.4, 0.22, 0.32, 0.22));
    // radar bench: desk, console with a live scope, spinning dish
    add(mat.planks, -2.5, 1.0, -3.1, 3.2, 0.14, 1.3); legs(-2.5, -3.1, 3.2, 1.3, 0.94, mat.dark);
    add(mat.metal, -2.3, 1.62, -3.35, 1.7, 1.1, 0.8); add(MB(scopeTex), -2.65, 1.65, -2.94, 0.62, 0.62, 0.02);
    for (let i = 0; i < 3; i++) add(mat.dark, -1.85, 1.38 + i * 0.22, -2.93, 0.12, 0.12, 0.06); const lamp = add(MB('#ff4a4a'), -1.75, 1.98, -2.93, 0.1, 0.1, 0.04);
    add(mat.dark, -2.3, 2.47, -3.35, 0.1, 0.6, 0.1); const dish = new THREE.Group(); dish.position.set(-2.3, 2.85, -3.35); S.scene.add(dish);
    add(mat.metal, 0, 0, 0, 0.08, 0.7, 0.6, dish); add(mat.metal, 0.12, 0, 0.42, 0.08, 0.7, 0.3, dish).rotation.y = -0.6; add(mat.metal, 0.12, 0, -0.42, 0.08, 0.7, 0.3, dish).rotation.y = 0.6;
    add(mat.dark, 0.3, 0, 0, 0.45, 0.05, 0.05, dish); add(mat.copper, 0.55, 0, 0, 0.1, 0.1, 0.1, dish);
    // magnetron bench: glowing core between copper fins, two magnets, horn, cable
    add(mat.metal, 2.2, 1.0, -3.1, 2.8, 0.14, 1.3); legs(2.2, -3.1, 2.8, 1.3, 0.94, mat.dark);
    const glow = MB('#ff6a2a'); add(glow, 2.2, 1.4, -3.2, 0.26, 0.6, 0.26);
    add(mat.dark, 1.72, 1.4, -3.2, 0.22, 0.65, 0.65); add(mat.dark, 2.68, 1.4, -3.2, 0.22, 0.65, 0.65);
    for (let i = 0; i < 6; i++) add(mat.copper, 2.2, 1.14 + i * 0.1, -3.2, 0.7, 0.045, 0.62);
    add(mat.copper, 2.2, 1.4, -2.8, 0.3, 0.3, 0.22); add(mat.dark, 2.2, 1.45, -3.75, 0.08, 0.08, 0.6); add(mat.dark, 2.2, 1.45, -3.97, 0.3, 0.3, 0.04);
    const plight = new THREE.PointLight('#ff8a3a', 0, 5, 1.5); plight.position.set(2.2, 1.7, -2.4); S.scene.add(plight);
    // the Radarange (drops in later)
    const RG = new THREE.Group(); RG.position.set(4.5, 0, -2.7); S.scene.add(RG);
    add(mat.cream, 0, 0.98, 0, 1.3, 1.96, 1.0, RG); add(mat.dark, 0, 1.4, 0.51, 0.95, 0.62, 0.04, RG); add(MB('#2b3040'), 0, 1.4, 0.535, 0.8, 0.46, 0.02, RG);
    add(mat.metal, 0, 0.72, 0.51, 1.0, 0.3, 0.04, RG); for (let i = 0; i < 3; i++) add(mat.dark, -0.3 + i * 0.3, 0.72, 0.545, 0.1, 0.1, 0.04, RG);
    add(mat.metal, 0, 1.99, 0, 1.2, 0.06, 0.9, RG); add(MB('#d9363e'), 0, 1.82, 0.52, 0.6, 0.1, 0.02, RG); add(mat.dark, 0, 0.04, 0, 1.2, 0.08, 0.9, RG); RG.visible = false;
    // the kitchen
    for (let x = -4; x < 4; x++) for (let z = -3; z < 2; z++) add(mat.wood, KX + x + 0.5, -0.25, z + 0.5, 1, 0.5, 1);
    add(M(rep(TX.wtile, 8.4, 4.5)), KX, 1.75, -3.2, 8.4, 4.5, 0.4); add(M(rep(TX.wtile, 5.4, 4.5)), KX - 4.2, 1.75, -0.6, 0.4, 4.5, 5.4);
    add(M(rep(TX.cab, 6, 1)), KX + 0.6, 0.5, -2.45, 6, 1.0, 1.0); add(M(TX.counter), KX + 0.6, 1.05, -2.42, 6.2, 0.1, 1.15);
    add(M(rep(TX.cab, 3, 1)), KX + 1.9, 3.0, -2.7, 3.2, 1.0, 0.6);
    add(mat.dark, KX - 1.7, 2.5, -2.98, 1.8, 1.3, 0.06); add(MB(TX.sky), KX - 1.7, 2.5, -2.94, 1.6, 1.1, 0.03); add(mat.dark, KX - 1.7, 2.5, -2.91, 0.06, 1.1, 0.02);
    add(M(TX.white), KX - 3.3, 1.4, -2.3, 1.1, 2.8, 1.1);
    add(mat.dark, KX + 1.0, 1.5, -2.5, 1.2, 0.8, 0.8); add(MB(microTex), KX + 1.0, 1.5, -2.09, 1.12, 0.7, 0.02);
    add(M(TX.pot), KX + 3.0, 1.3, -2.5, 0.4, 0.4, 0.4); add(M(TX.leaves), KX + 3.0, 1.75, -2.5, 0.6, 0.5, 0.6); add(M(TX.leaves), KX + 3.0, 2.1, -2.5, 0.35, 0.3, 0.35);
    add(MC('#d9363e'), KX - 0.6, 1.3, -2.5, 0.45, 0.4, 0.4); add(MC('#2b1d2e'), KX - 0.6, 1.55, -2.5, 0.2, 0.1, 0.2);
    // sprites + flying bits
    const percy = S.sprite(PERCYC, 0.06), bag = S.sprite(BAGC, 0.05), egg = S.sprite(EGGC, 0.05);
    const bagE = new THREE.CanvasTexture(BAGEC); bagE.magFilter = bagE.minFilter = THREE.NearestFilter; bagE.colorSpace = THREE.SRGBColorSpace;
    const pg = new THREE.BoxGeometry(0.13, 0.11, 0.13), pm = [MC('#fff8e6'), MC('#ffe9a8')], sm = [MC('#ffd23a'), MC('#fff8e6')];
    const bits = (list, mats, pick) => list.map((p, i) => { const o = new THREE.Mesh(pg, mats[pick(i)]); o.castShadow = true; o.visible = false; S.scene.add(o); return o; });
    S.setCam([
      { t: 0, look: [-1.6, 1.4, -1.6], r: 13, a: 0.6, el: 0.5 },            // the lab, Percy at the radar bench
      { t: L(1) - 0.25, look: [-3.3, 1.9, -2.0], r: 7, a: 0.42 },          // close on Percy under the player card
      { t: A.walk0, look: [-1.0, 1.5, -1.8], r: 10, a: 0.55 },             // follow the walk
      { t: A.mag - 0.3, look: [1.6, 1.5, -2.4], r: 7.2, a: 0.5 },          // the magnetron
      { t: L(3) - 0.1, look: [0.9, 2.0, -1.7], r: 5.4, a: 0.4 },           // Percy close (pocket panel above)
      { t: L(4) - 0.1, look: [1.4, 1.4, -2.2], r: 7.5, a: 0.62 },
      { t: L(5) - 0.1, look: [1.6, 1.3, -2.4], r: 6.6, a: 0.42 },          // the popcorn bag
      { t: A.popped - 0.05, look: [1.2, 1.0, -1.2], r: 10, a: 0.55, el: 0.6 },   // pull back: popcorn everywhere
      { t: L(7) - 0.1, look: [2.5, 1.2, -2.8], r: 5.2, a: 0.45 },          // the egg
      { t: L(8) - 0.1, look: [0.8, 1.5, -1.6], r: 11, a: 0.7 },
      { t: L(9) - 0.1, look: [3.0, 2.0, -2.2], r: 12, a: 0.5 },            // room for the Radarange to drop
      { t: L(10) - 0.1, look: [3.0, 1.8, -2.2], r: 8.5, a: 0.62 },
      { t: A.kitchen, look: [KX + 0.6, 1.5, -2.0], r: 7.4, a: 0.35, el: 0.42, cut: true },
    ]);
    R = { S, scopeTex, microTex, lamp, dish, glow, plight, RG, percy, bag, bagE, egg, pops: bits(POP, pm, (i) => i % 2), spl: bits(SPL, sm, (i) => (i % 3 ? 0 : 1)) };
  }
  function scopeDraw(g, n, t) {   // round radar screen with a sweeping arm (32 px texture)
    g.fillStyle = '#1b2a22'; g.fillRect(0, 0, n, n); const c = n / 2 - 0.5, Rr = n / 2 - 2;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const dx = x - c, dy = y - c, d = Math.hypot(dx, dy); if (d > Rr) continue;
      let ang = Math.atan2(dy, dx) - t * 3; ang = ((ang % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI); const tr = ang > 2 * Math.PI - 1.2 ? (ang - (2 * Math.PI - 1.2)) / 1.2 : 0;
      P1(g, x, y, tr > 0.85 ? '#a6ffb8' : tr > 0.5 ? '#5ad07a' : tr > 0 ? '#2f8a4e' : Math.abs(d - Rr * 0.5) < 0.6 || Math.abs(d - Rr) < 0.7 ? '#2f6a44' : '#123a24'); }
  }
  function microDraw(g, t) {   // modern microwave front (32x20 texture)
    g.fillStyle = '#2b1d2e'; g.fillRect(0, 0, 32, 20); g.fillStyle = '#3a3e48'; g.fillRect(1, 1, 30, 18); g.fillStyle = '#4a4f5a'; g.fillRect(1, 1, 30, 1);
    const run = t < A.ding; g.fillStyle = '#1b1d24'; g.fillRect(3, 3, 19, 14); g.fillStyle = run ? '#ffb347' : '#23262e'; g.fillRect(4, 4, 17, 12);
    if (run) { g.fillStyle = '#ffd27a'; for (let y = 4; y < 16; y += 2) for (let x = 4 + (y / 2) % 2; x < 21; x += 2) g.fillRect(x, y, 1, 1); }
    g.fillStyle = run ? '#e0a050' : '#555a66'; g.fillRect(6, 13, 13, 2);
    const bx = Math.round(12 + Math.cos(t * 3) * 4); g.fillStyle = '#f7f5f0'; g.fillRect(bx - 2, 9, 5, 4); g.fillStyle = '#d9363e'; g.fillRect(bx - 2, 11, 5, 1);
    g.fillStyle = '#0e1a12'; g.fillRect(23, 3, 7, 3); g.fillStyle = GRN; if (run || blink(t, 2)) { const n = run ? 1 + Math.floor((A.ding - t) * 2) % 5 : 5; for (let i = 0; i < n; i++) g.fillRect(24 + i, 4, 1, 1); }
    g.fillStyle = '#8f97a3'; for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) g.fillRect(24 + c * 3, 8 + r * 3, 2, 2);
  }
  function world3d(t) {
    if (!R) build3d();
    const kit = t >= A.kitchen;
    scopeDraw(R.scopeTex.image.getContext('2d'), 32, t); R.scopeTex.needsUpdate = true; microDraw(R.microTex.image.getContext('2d'), t); R.microTex.needsUpdate = true;
    R.dish.rotation.y = t * 1.6; R.lamp.visible = blink(t, 2);
    const on = t >= A.mag, fl = 0.5 + 0.5 * Math.sin(t * 22); R.glow.color.set(on ? (fl > 0.5 ? '#ffb05a' : '#ff6a2a') : '#a8452a'); R.plight.intensity = on ? 4 + fl * 3 : 0.6;
    const px3 = lerp(-4.0, 0.9, percyK(t)), pz = -1.7; drawPercy(percyFrame(t)); R.percy.t.needsUpdate = true;
    R.percy.at(px3, walking(t) ? Math.abs(Math.sin(t * Math.PI * 6)) * 0.04 : 0, pz); R.percy.show(!kit);
    const bagIn = eob((t - A.kern) / 0.25); R.bag.show(t >= A.kern && !kit); R.bag.at(1.55, 1.07, -2.75); R.bag.s.scale.set(0.5 * bagIn, 0.4 * bagIn, 1);
    R.bag.s.material.map = t >= A.popped + 0.3 ? R.bagE : R.bag.t;
    const es = t > A.shook ? Math.sin(t * 70) * 0.035 * clamp((t - A.shook) / 0.4 + 0.3) : 0, eIn = eob((t - A.egg) / 0.25);
    R.egg.show(win(t, A.egg, A.boom)); R.egg.at(2.85 + es, 1.07, -2.75); R.egg.s.scale.set(0.4 * eIn, 0.4 * eIn * (1 + Math.abs(es) * 2), 1);
    POP.forEach((p, i) => { const o = R.pops[i], dt = t - p.t0; o.visible = dt >= 0 && !kit; if (!o.visible) return;
      const r = toss([1.55, 1.3, -2.7], [-0.6 + p.ux * 1.8, 3.0 + p.uy * 2.2, 0.6 + p.uz * 2.6], 9.8, 0.055, dt); o.position.set(...r.p); o.rotation.set(r.landed ? 0 : dt * 9, p.ux * 3, r.landed ? 0 : dt * 7); });
    SPL.forEach((p, i) => { const o = R.spl[i], dt = t - A.boom; o.visible = dt >= 0 && !kit; if (!o.visible) return;
      const r = toss([2.85, 1.25, -2.75], [p.ux * 2.4, 1.5 + p.uy * 3, -0.3 + p.uz * 2.4], 9.8, 0.03, dt); o.position.set(...r.p); o.scale.set(r.landed ? 1.5 : 1, r.landed ? 0.25 : 1, r.landed ? 1.5 : 1); });
    R.RG.visible = t >= A.drop0 && !kit; if (R.RG.visible) { const d = (t - A.drop0) / (A.land - A.drop0); R.RG.position.y = d < 1 ? lerp(9, 0, d * d) : Math.abs(Math.sin((t - A.land) * 16)) * 0.22 * Math.exp(-(t - A.land) * 7); }
    const scr = R.S.render(t, shake(t, HITS));
    return { head: scr(px3, 2.1, pz), mag: scr(2.2, 1.4, -2.75), egg: scr(2.85, 1.3, -2.75), micro: scr(KX + 1.0, 2.0, -2.1) };
  }

  // ═════════ sidescroll: the same lab as a 480 px wide side view that pans, and the kitchen ═════════
  const G2 = 372;   // floor line (low-res y)
  let LAB = null, KIT = null;
  function build2d() {
    let [c, p, g] = bgCanvas(480); LAB = c;
    p(0, 0, 480, G2, '#a9cdb8'); for (let y = 0; y < G2; y++) for (let x = 0; x < 480; x++) if (rnd(x * 7 + y * 13) < 0.06) p(x, y, 1, 1, '#9fc4ae');
    p(0, 96, 480, 4, '#3e6b64'); p(0, 100, 480, 1, '#c4e0d0');
    p(0, G2 - 64, 480, 64, '#5f8f86'); for (let x = 0; x < 480; x += 24) p(x, G2 - 60, 1, 56, '#4a766e'); p(0, G2 - 66, 480, 3, '#3e6b64'); p(0, G2 - 4, 480, 4, '#3e6b64');
    for (let y = G2; y < LH; y += 12) for (let x = 0; x < 480; x += 12) { p(x, y, 12, 12, ((x + y) / 12) % 2 ? '#9fb5a8' : '#e8e0c8'); p(x, y, 12, 1, '#b9b09a'); p(x, y, 1, 12, '#b9b09a'); }
    p(194, 148, 60, 68, '#4a4f5a'); ['#6cb5f0', '#7fc1f3', '#93ccf6', '#a8d7f8'].forEach((col, i) => p(197, 151 + i * 16, 54, 16, col)); p(197, 199, 54, 14, '#a8d7f8');
    for (const [x, y, w] of [[203, 160, 10], [206, 157, 5], [231, 180, 12], [234, 177, 6]]) p(x, y, w, 3, '#ffffff'); p(223, 151, 2, 62, '#4a4f5a'); p(197, 181, 54, 2, '#4a4f5a'); p(190, 216, 68, 4, '#b07a46');
    circ(g, 44, 140, 13, '#2b1d2e'); circ(g, 44, 140, 11, '#f7f5f0'); p(44, 131, 1, 9, '#2b1d2e'); p(44, 140, 7, 1, '#2b1d2e'); p(44, 130, 1, 2, '#d9363e');
    p(260, 126, 114, 74, '#8a5a34'); p(264, 130, 106, 66, '#2f4a3a');
    for (let x = 270; x < 330; x++) p(x, Math.round(166 + Math.sin(x / 5) * 9), 1, 1, '#e8eee0'); for (let a = 0; a < 6.3; a += 0.2) p(Math.round(350 + Math.cos(a) * 10), Math.round(150 + Math.sin(a) * 8), 1, 1, '#e8eee0');
    p(270, 140, 12, 1, '#e8eee0'); p(270, 144, 8, 1, '#e8eee0'); p(343, 180, 16, 1, '#e8eee0');
    p(8, 236, 84, 4, '#8a5a34'); p(14, 240, 3, 6, '#5e3a20'); p(82, 240, 3, 6, '#5e3a20');
    [['#7fc1f3', 14, 16], [YEL, 32, 12], ['#d9363e', 50, 18], [GRN, 70, 14]].forEach(([col, x, h]) => { p(x - 1, 236 - h - 1, 12, h + 1, '#2b1d2e'); p(x, 236 - h, 10, h, col); p(x + 2, 236 - h + 2, 2, h - 4, '#ffffff'); p(x + 1, 236 - h - 3, 8, 3, '#5e3a20'); });
    p(92, G2 - 36, 120, 6, '#2b1d2e'); p(93, G2 - 35, 118, 4, '#b07a46'); p(93, G2 - 35, 118, 1, '#c99258');
    p(96, G2 - 30, 4, 30, '#4a4f5a'); p(204, G2 - 30, 4, 30, '#4a4f5a'); p(150, G2 - 30, 40, 16, '#2b1d2e'); p(151, G2 - 29, 38, 14, '#9c6a40'); p(166, G2 - 24, 8, 2, '#e8c070');
    p(118, G2 - 80, 70, 44, '#2b1d2e'); p(119, G2 - 79, 68, 42, '#8f97a3'); p(119, G2 - 79, 68, 2, '#b8bec8');
    for (let i = 0; i < 3; i++) { p(166, G2 - 72 + i * 10, 6, 6, '#2b1d2e'); p(167, G2 - 71 + i * 10, 4, 4, '#d0d4da'); } circ(g, 140, G2 - 58, 15, '#2b1d2e');
    p(152, G2 - 96, 3, 16, '#4a4f5a');
    p(266, G2 - 36, 108, 6, '#2b1d2e'); p(267, G2 - 35, 106, 4, '#8f97a3'); p(267, G2 - 35, 106, 1, '#b8bec8'); p(270, G2 - 30, 4, 30, '#4a4f5a'); p(366, G2 - 30, 4, 30, '#4a4f5a');
    p(318, G2 - 120, 2, 50, '#2b1d2e'); p(312, G2 - 124, 14, 6, '#4a4f5a');
    [c, p, g] = bgCanvas(LW); KIT = c;
    p(0, 0, LW, G2, '#f2f2ee'); for (let y = 0; y < G2; y += 10) p(0, y, LW, 1, '#d4d4cc'); for (let x = 0; x < LW; x += 10) p(x, 0, 1, G2, '#d4d4cc');
    p(66, 140, 74, 84, '#4a4f5a'); ['#6cb5f0', '#7fc1f3', '#93ccf6', '#a8d7f8'].forEach((col, i) => p(69, 143 + i * 20, 68, 20, col)); p(102, 143, 2, 78, '#4a4f5a'); p(69, 181, 68, 2, '#4a4f5a');
    for (const [x, y, w] of [[76, 156, 12], [79, 153, 6], [114, 196, 12]]) p(x, y, w, 3, '#ffffff'); p(60, 134, 86, 6, '#d9363e'); p(60, 140, 8, 50, '#e8736a'); p(138, 140, 8, 50, '#e8736a');
    p(150, 110, 120, 70, '#4f6f8f'); for (let i = 0; i < 3; i++) { p(152 + i * 39, 112, 37, 66, '#7fa6c9'); p(152 + i * 39 + 30, 140, 2, 10, '#e8e8e8'); }
    p(0, G2 - 50, LW, 50, '#4f6f8f'); for (let i = 0; i < 7; i++) { p(2 + i * 40, G2 - 46, 37, 44, '#7fa6c9'); p(2 + i * 40 + 30, G2 - 36, 2, 10, '#e8e8e8'); } p(0, G2 - 56, LW, 6, '#2b1d2e'); p(0, G2 - 55, LW, 4, '#d8d8d8'); p(0, G2 - 55, LW, 1, '#f0f0f0');
    p(4, G2 - 190, 54, 134, '#2b1d2e'); p(5, G2 - 189, 52, 132, '#f2f2f2'); p(5, G2 - 140, 52, 1, '#b8b8b8'); p(50, G2 - 180, 3, 30, '#b8b8b8'); p(50, G2 - 130, 3, 40, '#b8b8b8');
    for (let y = G2; y < LH; y += 6) { p(0, y, LW, 6, '#c89a62'); p(0, y, LW, 1, '#94683a'); for (let x = (y * 7) % 40; x < LW; x += 40) p(x, y, 1, 6, '#94683a'); }
    p(232, G2 - 74, 18, 18, '#2b1d2e'); p(233, G2 - 73, 16, 16, '#c8643c'); p(233, G2 - 73, 16, 3, '#8e3a20');
    for (const [x, y, w, h] of [[226, G2 - 96, 30, 22], [232, G2 - 108, 18, 14]]) { p(x, y, w, h, '#2f6e3a'); p(x + 2, y + 2, w - 4, h - 4, '#3f8a4a'); p(x + 4, y + 3, 4, 3, '#76c06a'); }
    p(110, G2 - 76, 18, 20, '#2b1d2e'); p(111, G2 - 75, 16, 18, '#d9363e'); p(114, G2 - 80, 10, 4, '#2b1d2e');
  }
  function lab2d(t) {
    const sx = Math.round(keyed(t, [[0, 0], [A.walk0, 0], [A.walk1 + 0.3, 150], [L(9) + 0.3, 150], [A.drop0, 200]])), X = (x) => x - sx;   // the pan
    c2.drawImage(LAB, -sx, 0);
    const scx = X(140), scy = G2 - 58;   // radar scope
    for (let y = -12; y <= 12; y++) for (let x = -12; x <= 12; x++) { const d = Math.hypot(x, y); if (d > 12) continue;
      let ang = Math.atan2(y, x) - t * 3; ang = ((ang % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI); const tr = ang > 2 * Math.PI - 1.2 ? (ang - (2 * Math.PI - 1.2)) / 1.2 : 0;
      px(scx + x, scy + y, 1, 1, tr > 0.85 ? '#a6ffb8' : tr > 0.5 ? '#5ad07a' : tr > 0 ? '#2f8a4e' : Math.abs(d - 6) < 0.6 || d > 11.3 ? '#2f6a44' : '#123a24'); }
    if (blink(t, 2)) px(X(176), G2 - 75, 5, 5, '#ff4a4a');
    const dw = Math.round(Math.abs(Math.cos(t * 1.6)) * 14) + 2;   // the dish turning
    px(X(153) - dw - 1, G2 - 113, dw * 2 + 3, 18, '#2b1d2e'); px(X(153) - dw, G2 - 112, dw * 2 + 1, 16, Math.cos(t * 1.6) > 0 ? '#c0c6ce' : '#8f97a3'); px(X(153), G2 - 106, Math.round(Math.sin(t * 1.6) * 10), 2, '#4a4f5a');
    const on = t >= A.mag, fl = 0.5 + 0.5 * Math.sin(t * 22);   // magnetron
    px(X(290), G2 - 68, 12, 34, '#2b1d2e'); px(X(291), G2 - 67, 10, 32, '#4a4f5a'); px(X(334), G2 - 68, 12, 34, '#2b1d2e'); px(X(335), G2 - 67, 10, 32, '#4a4f5a');
    px(X(301), G2 - 68, 33, 32, on ? (fl > 0.5 ? '#ffb05a' : '#ff6a2a') : '#a8452a');
    for (let i = 0; i < 8; i++) { px(X(301), G2 - 68 + i * 4, 33, 2, '#c8742c'); px(X(301), G2 - 68 + i * 4, 33, 1, '#f0b070'); }
    px(X(310), G2 - 78, 16, 10, '#2b1d2e'); px(X(311), G2 - 77, 14, 9, '#c8742c'); px(X(311), G2 - 77, 14, 1, '#f0b070');
    if (on) { c2.globalAlpha = 0.25 + 0.15 * fl; px(X(296), G2 - 74, 44, 40, '#ffb05a'); c2.globalAlpha = 1; }
    const f = percyFrame(t), pxw = lerp(80, 250, percyK(t)); drawPercy(f);   // Percy at k 2
    c2.imageSmoothingEnabled = false; c2.drawImage(PERCYC, Math.round(X(pxw) - 20), G2 - 62 - (walking(t) && f ? 1 : 0), 48, 64);
    if (t >= A.kern) { const s = eob((t - A.kern) / 0.25); c2.drawImage(t >= A.popped + 0.3 ? BAGEC : BAGC, Math.round(X(282) - 10 * s + 10), Math.round(G2 - 36 - 16 * s), Math.round(20 * s), Math.round(16 * s)); }
    if (win(t, A.egg, A.boom)) { const s = eob((t - A.egg) / 0.25), es = t > A.shook ? Math.round(Math.sin(t * 70) * 1.5) : 0; c2.drawImage(EGGC, Math.round(X(352) - 8 * s + es), Math.round(G2 - 36 - 16 * s), Math.round(16 * s), Math.round(16 * s)); }
    POP.forEach((p) => { const dt = t - p.t0; if (dt < 0) return; const r = toss([292, -(G2 - 50), 0], [p.ux * 130 - 30, 150 + p.uy * 140, 0], 520, -(G2 + 4 + p.uz * 22), dt);   // y up = -screen y
      const x = X(r.p[0]), y = -r.p[1]; px(x - 1, y - 1, 5, 4, '#2b1d2e'); px(x, y, 3, 2, p.ux > 0 ? '#fff8e6' : '#ffe9a8'); px(x, y, 1, 1, '#ffffff'); });
    SPL.forEach((p) => { const dt = t - A.boom; if (dt < 0) return; const r = toss([352, -(G2 - 44), 0], [p.ux * 150, 120 + p.uy * 160, 0], 520, -(G2 - 2 + p.uz * 24), dt);
      px(X(r.p[0]), -r.p[1], r.landed ? 5 : 3, r.landed ? 2 : 3, p.uz > 0.66 ? '#fff8e6' : '#ffd23a'); });
    if (t >= A.drop0) { const d = (t - A.drop0) / (A.land - A.drop0), ry = d < 1 ? -lerp(G2 + 20, 0, d * d) : -Math.abs(Math.sin((t - A.land) * 16)) * 6 * Math.exp(-(t - A.land) * 7);
      const x = X(382), y = Math.round(G2 - 72 + ry); px(x - 1, y - 1, 58, 74, '#2b1d2e'); px(x, y, 56, 72, '#e6dcc2'); px(x, y, 56, 2, '#efe6d0'); px(x + 52, y, 4, 72, '#c8bea4');
      px(x + 6, y + 10, 44, 28, '#4a4f5a'); px(x + 9, y + 13, 38, 22, '#2b3040'); px(x + 11, y + 15, 8, 2, '#5a6070'); px(x + 14, y + 3, 28, 4, '#d9363e');
      px(x + 4, y + 44, 48, 12, '#8f97a3'); for (let i = 0; i < 3; i++) px(x + 10 + i * 14, y + 47, 6, 6, '#2b1d2e'); px(x + 2, y + 68, 6, 4, '#2b1d2e'); px(x + 48, y + 68, 6, 4, '#2b1d2e'); }
    return { head: [X(pxw) + 2, G2 - 70], mag: [X(318), G2 - 52], egg: [X(356), G2 - 44] };
  }
  function kitchen2d(t) {
    c2.drawImage(KIT, 0, 0); const run = t < A.ding, x = 132, y = G2 - 100;
    px(x, y, 82, 46, '#2b1d2e'); px(x + 1, y + 1, 80, 44, '#3a3e48'); px(x + 1, y + 1, 80, 2, '#555a66'); px(x + 5, y + 6, 54, 34, '#1b1d24'); px(x + 7, y + 8, 50, 30, run ? '#ffb347' : '#23262e');
    if (run) for (let yy = y + 8; yy < y + 38; yy += 2) for (let xx = x + 7 + (yy % 4 ? 1 : 0); xx < x + 57; xx += 2) px(xx, yy, 1, 1, '#ffd27a');
    px(x + 12, y + 32, 40, 3, run ? '#e0a050' : '#555a66'); const bx = Math.round(x + 32 + Math.cos(t * 3) * 10); px(bx - 6, y + 20, 13, 12, '#2b1d2e'); px(bx - 5, y + 21, 11, 10, '#f7f5f0'); px(bx - 5, y + 26, 11, 2, '#d9363e');
    px(x + 63, y + 6, 15, 7, '#0e1a12'); if (run || blink(t, 2)) { const n = run ? 1 + Math.floor((A.ding - t) * 2) % 5 : 5; for (let i = 0; i < n; i++) px(x + 65 + i * 2, y + 8, 1, 3, GRN); }
    for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) px(x + 65 + c * 6, y + 18 + r * 7, 4, 4, '#8f97a3');
    if (!run) for (let i = 0; i < 4; i++) { const k = ((t - A.ding) * 0.7 + i / 4) % 1; px(x + 20 + i * 10 + Math.sin(k * 6 + i) * 3, y - 4 - k * 50, 4, 4, '#eef4fa'); }
    return { micro: [x + 41, y] };
  }
  function world2d(t) {
    if (!LAB) build2d(); c2.clearRect(0, 0, LW, LH);
    const an = t >= A.kitchen ? kitchen2d(t) : lab2d(t), sh = shake(t, HITS); blit2d(sh);
    return Object.fromEntries(Object.entries(an).map(([k, p]) => [k, toScreen(p, sh)]));
  }

  // ═════════ full-size layer, the same in both looks ═════════
  function overlay(t, an) {
    title(t, ['THE CANDY BAR', 'THAT INVENTED', '*THE MICROWAVE'], A.titleOut);
    const kit = t >= A.kitchen;
    hud(t, kit ? 'TODAY' : t >= A.y1947 ? '1947' : '1945', kit ? A.kitchen : t >= A.y1947 ? A.y1947 : A.y1945, 110, 470);
    hud(t, kit ? 'YOUR KITCHEN' : 'RAYTHEON LAB', kit ? A.kitchen : A.ray, 970, 470, 'right');
    if (t > A.mag && !kit) rings(t, A.mag, an.mag, { fade: clamp((A.kitchen - 0.4 - t) / 0.4) });
    if (win(t, A.mag, L(3) - 0.1)) { const k = eob((t - A.mag) / 0.3), x = clamp(an.mag[0], 230, 850), y = an.mag[1] - 150 - (1 - k) * 40;
      ptx('MAGNETRON', x, y, 40, YEL); ptx('▼', an.mag[0], y + 62 + (blink(t, 4) ? 0 : 8), 32, YEL); }
    if (win(t, A.card, A.cardOut + 0.3)) {   // player card slides in, then out
      const off = (1 - eob((t - A.card) / 0.35)) * -1100 + eio((t - A.cardOut) / 0.3) * 1100; ctx.save(); ctx.translate(Math.round(off / 6) * 6, 0);
      panel(80, 600, 920, 380); ctx.imageSmoothingEnabled = false; ctx.drawImage(PERCYC, 120, 650, 216, 288);
      ptx('PERCY SPENCER', 380, 670, 32, YEL, undefined, 'left');
      if (t > A.left) ptx('LEFT SCHOOL', 380, 760, 30, '#ffffff', undefined, 'left');
      if (t > A.twelve) ptx('AT AGE 12', 380, 830, 30, GRN, undefined, 'left');
      if (t > A.mill) ptx('JOB: MILL', 380, 910, 30, '#ffffff', undefined, 'left'); ctx.restore(); }
    card(t, A.pocket, A.pocketOut, 180, 600, 720, 400, () => {   // the candy bar melts
      ptx('POCKET', 540, 660, 32, YEL); const m = clamp((t - A.melt + 0.2) / 0.9); candy(540, 800 + (m > 0 ? 0 : Math.sin(t * 30) * 3), 22, m);
      if (t < A.melt) ptx('CANDY BAR', 540, 945, 32, '#ffffff'); else if (t - A.melt > 0.4 || blink(t, 8)) ptx('MELTED!', 540, 945, 40, RED); });
    if (win(t, A.shrug - 0.1, A.curious) && an.head) ptx('?', an.head[0], an.head[1] - 20 - (blink(t, 2) ? 0 : 6), 64, '#ffffff');
    if (win(t, A.curious, A.curious + 1.3) && an.head) ptx('!', an.head[0], an.head[1] - 20 - (t - A.curious < 0.12 ? 14 : 0), 72, YEL);
    card(t, A.curious + 0.1, L(5) + 0.45, 110, 600, 860, 240, () => { ptx('NEW QUEST!', 540, 670, 48, YEL); ptx('WHAT MELTED IT?', 540, 765, 34, '#ffffff'); });
    if (win(t, A.popped - 0.05, L(8))) ptx(`POPCORN x${POP.filter((p) => t >= p.t0).length}`, 540, 580, 40, '#ffe08a');
    if (win(t, A.boom, A.boom + 1.0)) { const k = (t - A.boom) / 1.0; ctx.globalAlpha = clamp((1 - k) * 3);
      ptx('BOOM!', clamp(an.egg[0], 260, 820), an.egg[1] - 150 - k * 50, Math.round(lerp(60, 96, eob(k * 4)) / 6) * 6, YEL); ctx.globalAlpha = 1; }
    flash(t, A.boom);
    card(t, A.heat - 0.1, L(9) - 0.1, 90, 600, 900, 250, () => { ptx('DISCOVERY!', 540, 670, 50, YEL); ptx('WAVES HEAT FOOD', 540, 770, 34, '#ffffff'); sparkle(540, 725, 470, 150, t, 8); });
    if (win(t, A.itemGet, L(10) - 0.1)) { const k = eob((t - A.itemGet) / 0.3); ptx('ITEM GET!', 540, 640 - (1 - k) * 60, 64, YEL); if (k > 0.6) ptx('RADARANGE', 540, 740, 48, '#ffffff'); sparkle(540, 690, 400, 110, t, 8); }
    card(t, L(10) - 0.1, A.kitchen - 0.4, 140, 600, 800, 320, () => { ptx('RADARANGE', 540, 665, 40, YEL);   // item stats
      if (t > A.six) ptx('HEIGHT: ~6 FT', 200, 765, 32, '#ffffff', undefined, 'left');
      if (t > A.lb) ptx(`WEIGHT: ${t - A.lb < 0.15 ? '???' : '750'} LB`, 200, 850, 32, t - A.lb < 0.6 ? RED : '#ffffff', undefined, 'left'); });
    if (win(t, A.ding, A.ding + 1.2) && an.micro) { const k = (t - A.ding) / 1.2; ctx.globalAlpha = clamp((1 - k) * 3); ptx('DING!', an.micro[0], an.micro[1] - 70 - k * 60, 56, '#ffffff'); ctx.globalAlpha = 1; }
    if (t > A.clear) { const drop = (i) => Math.round(-50 * (1 - eob((t - A.clear - i * 0.1) / 0.35)) / 6) * 6;
      ptx('GAME', 540, 640 + drop(0), 84, YEL); ptx('CLEAR', 540, 750 + drop(1), 84, YEL);
      if (t > A.clear + 0.35) { candy(540, 880, 12, 1); sparkle(540, 760, 420, 170, t, 8); } }
    iris(t, A.kitchen);
  }

  // ── sound ──
  const cues = [[0.05, 'pop', 0.5], [A.y1945, 'pop', 0.35], [A.ray, 'pop', 0.35], [A.card, 'whoosh', 0.4], [A.left, 'pop', 0.3], [A.twelve, 'pop', 0.35], [A.mill, 'pop', 0.3],
    [A.cardOut, 'whoosh', 0.3], [A.mag, 'sparkle', 0.35], [A.pocket, 'pop', 0.35], [A.shrug, 'pop', 0.3], [A.curious, 'sparkle', 0.5], [A.kern, 'plop', 0.4],
    [A.egg, 'plop', 0.4], [A.boom, 'slam', 0.7], [A.heat, 'sparkle', 0.5], [A.y1947, 'pop', 0.35], [A.drop0, 'whoosh', 0.45], [A.land, 'thud', 0.7],
    [A.itemGet, 'sparkle', 0.6], [A.six, 'stamp', 0.45], [A.lb, 'stamp', 0.5], [A.kitchen - 0.4, 'whoosh', 0.45], [A.ding, 'sparkle', 0.6], [A.clear, 'sparkle', 0.7]]
    .map(([t, type, gain]) => ({ t, type, gain }));
  cues.push({ t: A.melt - 0.15, type: 'sizzle', gain: 0.45, dur: 1.0 });
  for (let i = 0; i < 4; i++) cues.push({ t: A.shook + i * 0.12, type: 'tock', gain: 0.25 });
  POP.forEach((p, i) => { if (i % 3 === 0) cues.push({ t: p.t0, type: 'pop', gain: 0.3 }); });
  const shots = [['S1', 0, 'the lab, title'], ['S2', A.card, 'player card'], ['S3', A.walk0, 'walk to the magnetron'], ['S4', A.pocket, 'the candy bar melts'],
    ['S5', L(4), '? → NEW QUEST'], ['S6', L(5), 'popcorn'], ['S7', L(7), 'the egg'], ['S8', L(8), 'DISCOVERY'], ['S9', L(9), 'the Radarange drops in'],
    ['S10', L(10), 'item stats'], ['S11', A.kitchen, 'the kitchen today, GAME CLEAR']]
    .map(([id, at, note], i, a) => ({ id, at: +at.toFixed(3), end: +(i < a.length - 1 ? a[i + 1][1] : T.dur).toFixed(3), note }));
  return { world3d, world2d, overlay, cues, shots };
}
