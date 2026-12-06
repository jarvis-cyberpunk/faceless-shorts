// Actor: a stylized 3D person sculpted from SDFs, with a full rig so it can ACT: hands that open / grip / point,
// wrists, ankles, a face with brows, lids, eyes and a mouth that opens and smiles. Every look is built from a spec,
// so each video has its own cast (see cast.js).
//   const a = new Actor(spec); scene.add(a.group); a.pose(P)
// spec = { skin, eyes, hair: { style, color }, beard, top: { type, color, color2 }, bottom: { type, color }, shoes,
//          build 0..1 (slim → heavy), fem 0..1 (body shape), age: 'kid'|'adult'|'elder', height (m), glasses, cap }
//   hair.style: short · quiff · buzz · long · bob · ponytail · bun · curly · bald
//   top.type: tee · tank · long · shirt (collar + buttons) · sweater · hoodie · jacket · coat · dress   top.pattern: solid · stripes · plaid (uses color2)
//   lips (colour), earrings (colour or false)
//   bottom.type: pants · shorts · skirt
// pose P (degrees; all optional, missing = rest):
//   root: { x, y, z, ry, rx, rz } (whole body; rx/rz tip the body over, e.g. lying down) · hipsY (metres, sit/crouch)
//   spine [x fwd, y twist, z side] · head [x down, y turn, z tilt]
//   shL/shR [x forward, y twist, z out] · elL/elR bend · wrL/wrR [x, y, z] · handL/handR: 'relax' | 'fist' | 'grip' | 'point' | 'open' | 0..1 curl
//   idxL/idxR: index-finger curl override (0 = straight)
//   hipL/hipR [x forward, y, z out] · knL/knR bend · ankL/ankR [x]
//   face: 'neutral' | 'happy' | 'sad' | 'worried' | 'pain' | 'shock' | 'tired' | 'angry' (then fine-tune with:)
//   lid (-0.4 wide … 1 closed) · look [x, y] · brow (-1 down … 1 up) · tilt (-1 sad inner-up … 1 angry) · open 0..1 · smile -1..1
import * as THREE from 'three';
import { sphere, ellipsoid, capsule, rbox, torus, smin, smax, ssub, noise3, mesh, rgb } from './sdf.js';

const D = THREE.MathUtils.degToRad;
const cache = new Map();
const mixc = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const sstep = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
function sculpt(key, f, bounds, step, color) { if (!cache.has(key)) cache.set(key, mesh(f, bounds, step, color)); return cache.get(key); }

export const FACES = {
  neutral: { brow: 0, tilt: 0, lid: 0, open: 0, smile: 0.1 },
  happy: { brow: 0.25, tilt: 0, lid: 0.15, open: 0.25, smile: 1 },
  sad: { brow: 0.1, tilt: -1, lid: 0.3, open: 0, smile: -0.8 },
  worried: { brow: 0.45, tilt: -0.8, lid: -0.1, open: 0.12, smile: -0.45 },
  pain: { brow: -0.4, tilt: -1, lid: 0.65, open: 0.4, smile: -0.7 },
  shock: { brow: 1, tilt: 0, lid: -0.45, open: 0.95, smile: 0 },
  tired: { brow: -0.15, tilt: -0.3, lid: 0.55, open: 0, smile: -0.25 },
  angry: { brow: -0.5, tilt: 1, lid: 0.1, open: 0.1, smile: -0.5, squint: 0.3, sneer: 0.3, press: 0.4 },
  // more acting (the realistic cast shows all of these; the code-built cast shows brow / lid / mouth)
  surprised: { brow: 0.85, lid: -0.35, open: 0.45, smile: 0.1 },
  scared: { brow: 0.9, tilt: -0.9, lid: -0.5, open: 0.35, smile: -0.6 },
  disgust: { brow: -0.3, tilt: 0.6, lid: 0.2, smile: -0.4, sneer: 1, squint: 0.4 },
  smug: { brow: 0.1, lid: 0.35, smile: 0.25, smirk: 0.9, press: 0.2 },
  confused: { brow: 0.5, tilt: -0.6, smirk: -0.75, press: 0.3, squint: 0.25 },
  embarrassed: { brow: 0.35, tilt: -0.7, lid: 0.35, smile: 0.7, press: 0.15, smirk: 0.25 },
  excited: { brow: 0.6, lid: -0.3, open: 0.6, smile: 1 },
  laugh: { brow: 0.3, lid: 0.6, open: 0.75, smile: 1, squint: 0.6 },
  bored: { brow: -0.1, lid: 0.5, smile: -0.15, press: 0.35 },
  suspicious: { brow: -0.4, tilt: 0.4, lid: 0.25, squint: 0.8, smirk: -0.25, press: 0.4 },
  determined: { brow: -0.45, tilt: 0.6, squint: 0.35, press: 0.8 },
  crying: { brow: 0.2, tilt: -1, lid: 0.6, open: 0.35, smile: -1, squint: 0.4 },
  grimace: { brow: -0.2, tilt: 0.5, lid: 0.3, smile: -0.5, squint: 0.8, sneer: 0.35, press: 0.3 },
  love: { brow: 0.4, tilt: -0.4, lid: 0.35, smile: 0.8 },
  kiss: { lid: 0.5, pucker: 1, brow: 0.2 },
  puffed: { brow: -0.2, tilt: 0.3, puff: 1, press: 0.5 },
  sleepy: { brow: -0.1, lid: 0.75, smile: 0 },
};
export const FACE_KEYS = ['brow', 'tilt', 'lid', 'open', 'smile', 'sneer', 'puff', 'pucker', 'squint', 'smirk', 'press'];
for (const f of Object.values(FACES)) for (const k of FACE_KEYS) f[k] ??= 0;   // every preset sets every channel (no leftovers when switching)
export const HANDS = { relax: 0.3, fist: 1, grip: 0.62, point: 1, open: 0 };

export const DEFAULT_SPEC = {
  skin: '#C68E6B', eyes: '#3B2A1E', hair: { style: 'short', color: '#1E1510' }, beard: false,
  top: { type: 'tee', color: '#2F8F83', color2: '#F2F2F2' }, bottom: { type: 'pants', color: '#2D2F3A' }, shoes: '#EDEDED',
  build: 0.3, fem: 0, age: 'adult', height: 1.78, glasses: false, cap: null,
};

export class Actor {
  constructor(spec = {}) {
    const s = { ...DEFAULT_SPEC, ...spec, hair: { ...DEFAULT_SPEC.hair, ...(spec.hair || {}) }, top: { ...DEFAULT_SPEC.top, ...(spec.top || {}) }, bottom: { ...DEFAULT_SPEC.bottom, ...(spec.bottom || {}) } };
    this.spec = s;
    const b = s.build, f = s.fem, kid = s.age === 'kid', K = JSON.stringify(s);
    const SK = rgb(s.skin), TOP = rgb(s.top.color), TOP2 = rgb(s.top.color2 || '#F2F2F2'), BOT = rgb(s.bottom.color), SHOE = rgb(s.shoes), HAIR = rgb(s.hair.color);
    const tt = s.top.type, bt = s.bottom.type, dress = tt === 'dress';
    const longSleeve = ['long', 'hoodie', 'jacket', 'coat', 'shirt', 'sweater'].includes(tt), noSleeve = tt === 'tank';
    const PAT = s.top.pattern || 'solid', LIP = rgb(s.lips || (f > 0.5 ? '#B4545C' : s.skin)), BLUSH = rgb('#E0857A');
    const fract = (x) => x - Math.floor(x);
    /** fabric pattern over a base colour (position-based, so it stays put on the body) */
    const pat = (p, base) => {
      if (PAT === 'stripes') return Math.sin(p[1] * 150) > 0.3 ? TOP2 : base;
      if (PAT === 'plaid') {
        let c = base; const a = Math.abs(Math.sin(p[0] * 90)), e = Math.abs(Math.sin(p[1] * 90));
        if (a > 0.86) c = mixc(c, TOP2, 0.6); if (e > 0.86) c = mixc(c, TOP2, 0.6);
        if (Math.abs(Math.sin(p[0] * 90 + 1.57)) > 0.99 || Math.abs(Math.sin(p[1] * 90 + 1.57)) > 0.99) c = mixc(c, [0.95, 0.93, 0.88], 0.45);
        return c;
      }
      return base;
    };
    this.mat = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.6, sheen: 0.3, sheenRoughness: 0.7, sheenColor: new THREE.Color('#ffe0cc') });
    this.parts = [];
    const add = (parent, geo, pos = [0, 0, 0], mat = this.mat) => { const m = new THREE.Mesh(geo, mat); m.castShadow = true; m.receiveShadow = true; m.position.set(...pos); parent.add(m); this.parts.push(m); return m; };
    const G = (parent, pos = [0, 0, 0]) => { const g = new THREE.Group(); g.position.set(...pos); parent.add(g); return g; };

    // proportions: kids have big heads and short bodies; height scales the rest
    const bodyH = kid ? 1.86 : 1.78;
    this.group = new THREE.Group(); this.group.rotation.order = 'YXZ'; this.root = G(this.group); this.root.scale.setScalar(s.height / bodyH);
    const W = (1 + 0.2 * b), Z = (1 + 0.28 * b);
    this.hips = G(this.root, [0, 0.93, 0]); this.hipsY = 0.93;
    this.spine = G(this.hips, [0, 0.04, 0]);
    const shX = 0.165 * (1 - 0.09 * f) * (1 + 0.12 * b);

    // ── torso (vertex colours = clothes) ──
    add(this.spine, sculpt('torso' + K, (p) => {
      let d = ellipsoid(p, [0, 0.34, 0], [0.185 * (1 - 0.08 * f) * W, 0.165, 0.118 * Z]);
      d = smin(d, ellipsoid(p, [0, 0.13, 0.008], [0.158 * (1 - 0.17 * f) * W * (1 + 0.1 * b), 0.17, 0.112 * Z * (1 - 0.08 * f)]), 0.08);
      d = smin(d, ellipsoid(p, [0, -0.04, -0.008 * f], [0.165 * (1 + 0.17 * f) * W, 0.11, 0.108 * Z * (1 + 0.08 * f)]), 0.07);
      if (b > 0.35 && (f < 0.5 || b > 0.7)) d = smin(d, ellipsoid(p, [0, 0.1, 0.05 + 0.04 * b], [0.14 * W, 0.13, 0.08 * b + 0.02]), 0.07);
      if (f > 0.3) for (const sx of [-1, 1]) d = smin(d, ellipsoid(p, [sx * 0.066, 0.315, 0.082 * Z], [0.066, 0.062, 0.06 * f]), 0.05);
      d = smin(d, capsule(p, [-shX, 0.43, -0.005], [shX, 0.43, -0.005], 0.062 * (1 + 0.1 * b)), 0.07);
      d = smin(d, capsule(p, [0, 0.46, -0.005], [0, 0.6, 0], 0.05 * (1 - 0.1 * f), 0.047 * (1 - 0.1 * f)), 0.05);
      if (tt === 'hoodie') d = smin(d, ellipsoid(p, [0, 0.5, -0.11], [0.13, 0.075, 0.075]), 0.04);
      if (tt === 'jacket' || tt === 'coat') d = smin(d, capsule(p, [-0.07, 0.5, 0.07], [0.07, 0.5, 0.07], 0.03), 0.03);
      if (tt === 'shirt') d = smin(d, smax(torus(p, [0, 0.525, -0.004], 0.06, 0.013), -Math.max(Math.abs(p[0]) - 0.028, 0.025 - p[2]), 0.004), 0.008);
      if (tt === 'sweater') d = smin(d, torus(p, [0, 0.535, -0.004], 0.056, 0.012), 0.01);
      return d;
    }, [[-0.32, -0.18, -0.2], [0.32, 0.65, 0.24]], 0.0065, (p) => {
      const collar = ellipsoid(p, [0, 0.555, 0.03], [0.078, 0.085, 0.085]);
      let top = pat(p, TOP);
      if ((tt === 'jacket' || tt === 'coat') && Math.abs(p[0]) < 0.05 && p[2] > 0.02) top = TOP2;
      if (tt === 'shirt') {
        if (torus(p, [0, 0.525, -0.004], 0.06, 0.013) < 0.008) return top;
        if (Math.abs(p[0]) < 0.008 && p[2] > 0.04 && p[1] > 0.0 && p[1] < 0.49) top = fract(p[1] / 0.075) < 0.22 ? [0.92, 0.9, 0.86] : mixc(top, [0, 0, 0], 0.12);
      }
      if (tt === 'sweater' && ((p[1] < 0.05 && p[1] > -0.01) || torus(p, [0, 0.535, -0.004], 0.056, 0.012) < 0.008)) top = mixc(top, [0, 0, 0], Math.sin(Math.atan2(p[0], p[2]) * 60) > 0 ? 0.16 : 0.06);
      if (tt === 'tank') { const hole = ellipsoid([Math.abs(p[0]), p[1], p[2]], [0.2, 0.43, 0], [0.085, 0.14, 0.2]), scoop = ellipsoid(p, [0, 0.5, 0.1], [0.08, 0.1, 0.14]); top = mixc(top, SK, Math.max(sstep(0.004, -0.004, hole), sstep(0.004, -0.004, scoop))); }
      top = mixc(top, SK, sstep(0.006, -0.006, collar));
      if (dress) return top;
      return mixc(BOT, top, sstep(0.0, 0.03, p[1]));
    }));
    // skirt / dress / coat tails hang from the hips
    if (dress || bt === 'skirt' || tt === 'coat') {
      const len = tt === 'coat' ? 0.5 : dress ? 0.42 : 0.3, col = tt === 'coat' ? TOP : dress ? TOP : BOT, colF = dress ? (p) => pat(p, col) : () => col;
      add(this.hips, sculpt('skirt' + K, (p) => {
        const k = Math.max(0, Math.min(1, -p[1] / len)), r = 0.17 * W + 0.09 * k;
        let d = Math.max(Math.hypot(p[0], (p[2] - 0.004) * 1.25) - r, -p[1] - len, p[1] - 0.02);
        if (tt === 'coat') d = smax(d, -(Math.abs(p[0]) - 0.035 - 0.05 * k + (p[2] > 0 ? 0 : 1)), 0.01);
        return d - 0.008;
      }, [[-0.32, -len - 0.04, -0.3], [0.32, 0.06, 0.3]], 0.008, colF));
    }
    // ── head ──
    this.neck = G(this.spine, [0, 0.56, 0]);
    this.head = G(this.neck, [0, 0.02, 0]);
    if (kid) this.head.scale.setScalar(1.16);
    add(this.head, sculpt('head' + s.skin + f + LIP, (p) => {
      let d = ellipsoid(p, [0, 0.15, -0.005], [0.108, 0.128, 0.118]);
      d = smin(d, ellipsoid(p, [0, 0.072, 0.03], [0.094 * (1 - 0.06 * f), 0.082, 0.092]), 0.05);
      d = smin(d, ellipsoid(p, [0, 0.018, 0.058], [0.043 * (1 - 0.15 * f), 0.033, 0.038]), 0.04);
      for (const sx of [-1, 1]) { d = smin(d, ellipsoid(p, [sx * 0.052, 0.075, 0.068], [0.038, 0.032, 0.032]), 0.03); d = smin(d, ellipsoid(p, [sx * 0.108, 0.105, -0.005], [0.017, 0.033, 0.024]), 0.012); d = ssub(d, sphere(p, [sx * 0.041, 0.124, 0.112], 0.026), 0.018); }
      d = smin(d, capsule(p, [0, 0.12, 0.104], [0, 0.088, 0.117], 0.009, 0.013 * (1 - 0.15 * f)), 0.02);
      d = smin(d, sphere(p, [0, 0.082, 0.113], 0.016 * (1 - 0.15 * f)), 0.016);
      return smin(d, capsule(p, [0, -0.06, -0.005], [0, 0.05, 0.005], 0.048 * (1 - 0.1 * f)), 0.04);
    }, [[-0.14, -0.08, -0.14], [0.14, 0.3, 0.16]], 0.0038, (p) => {
      let c = mixc(SK, LIP, sstep(0.004, -0.004, ellipsoid(p, [0, 0.047, 0.11], [0.025, 0.012, 0.022])) * (f > 0.5 ? 0.9 : 0.3));
      if (f > 0.5) for (const sx of [-1, 1]) c = mixc(c, BLUSH, 0.22 * sstep(0.012, -0.012, ellipsoid(p, [sx * 0.06, 0.085, 0.085], [0.028, 0.02, 0.03])));
      return c;
    }));
    // eyes + lids
    const white = new THREE.MeshPhysicalMaterial({ color: '#F7F4EF', roughness: 0.2, clearcoat: 1 }), iris = new THREE.MeshStandardMaterial({ color: s.eyes, roughness: 0.3 });
    const pupil = new THREE.MeshBasicMaterial({ color: '#0B0907' }), lidM = new THREE.MeshPhysicalMaterial({ color: s.skin, roughness: 0.6, sheen: 0.3, sheenColor: new THREE.Color('#ffe0cc') });
    this.eyes = []; this.lids = [];
    for (const sx of [-1, 1]) {
      const e = G(this.head, [sx * 0.041, 0.124, 0.091]); this.eyes.push(e);
      e.add(new THREE.Mesh(new THREE.SphereGeometry(0.022, 32, 24), white));
      const ir = new THREE.Mesh(new THREE.CircleGeometry(0.0108, 32), iris); ir.position.z = 0.0222; e.add(ir);
      const pu = new THREE.Mesh(new THREE.CircleGeometry(0.0052, 24), pupil); pu.position.z = 0.0224; e.add(pu);
      const hl = new THREE.Mesh(new THREE.CircleGeometry(0.0022, 12), new THREE.MeshBasicMaterial({ color: '#FFFFFF' })); hl.position.set(0.0035, 0.004, 0.0226); e.add(hl);
      const lid = new THREE.Mesh(new THREE.SphereGeometry(0.0246, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.36), lidM); lid.position.set(sx * 0.041, 0.124, 0.091); this.head.add(lid); this.lids.push(lid);
      const lashM = new THREE.MeshStandardMaterial({ color: '#16100C', roughness: 0.6 });
      const lash = new THREE.Mesh(new THREE.TorusGeometry(0.0224, f > 0.5 ? 0.0021 : 0.0011, 6, 32, Math.PI), lashM);
      lash.rotation.x = Math.PI / 2; lash.position.y = 0.0103; lid.add(lash);
      if (f > 0.5) { const flick = new THREE.Mesh(new THREE.CapsuleGeometry(0.0018, 0.006, 3, 6), lashM); flick.position.set(sx * 0.021, 0.011, 0.004); flick.rotation.z = -sx * 1.0; lid.add(flick); }
      const low = new THREE.Mesh(new THREE.SphereGeometry(0.0244, 32, 16, 0, Math.PI * 2, Math.PI * 0.78, Math.PI * 0.22), lidM); low.rotation.x = -0.25; low.position.copy(lid.position); this.head.add(low);
    }
    // brows (own meshes so they can act)
    const browM = new THREE.MeshStandardMaterial({ color: s.hair.style === 'bald' ? '#2A1E16' : s.hair.color, roughness: 0.8 });
    const browGeo = new THREE.CapsuleGeometry(f > 0.5 ? 0.0042 : 0.0062, f > 0.5 ? 0.04 : 0.036, 4, 10); browGeo.rotateZ(Math.PI / 2);
    this.brows = [-1, 1].map((sx) => { const g = G(this.head, [sx * 0.042, 0.161, 0.115]); const m = new THREE.Mesh(browGeo, browM); m.rotation.y = sx * -0.25; g.add(m); return g; });
    // mouth: two dark halves that open (scale) and curve (rotate) for smiles / frowns
    const mouthM = new THREE.MeshStandardMaterial({ color: '#4A1C1E', roughness: 0.7 });
    this.mouth = G(this.head, [0, 0.048, 0.117]);
    this.mouthMid = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 14), mouthM); this.mouth.add(this.mouthMid);
    this.mouthHalves = [-1, 1].map((sx) => { const g = G(this.mouth, [sx * 0.006, 0, 0]); const m = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 12), mouthM); m.position.x = sx * 0.007; g.add(m); g.userData.m = m; return g; });
    // hair, beard, glasses, cap
    const hs = s.hair.style;
    const fringe = (p) => capsule(p, [-0.085, 0.245, 0.062], [0.08, 0.212, 0.097], 0.03, 0.021);
    const locks = (p, y1, r = 0.034) => Math.min(capsule(p, [-0.104, 0.19, 0.02], [-0.114, y1, 0.012], r, r * 0.8), capsule(p, [0.104, 0.19, 0.02], [0.114, y1, 0.012], r, r * 0.8));
    const back = (p, y1, r = 0.09) => smin(capsule(p, [-0.05, 0.17, -0.06], [-0.065, y1, -0.07], r, r * 0.82), capsule(p, [0.05, 0.17, -0.06], [0.065, y1, -0.07], r, r * 0.82), 0.06);
    const faceCut = (p, d) => smax(d, -ellipsoid(p, [0, 0.1, 0.122], [0.088, 0.112, 0.07]), 0.012);
    const fem = f > 0.5;
    if (hs !== 'bald') add(this.head, sculpt('hair' + hs + s.hair.color + fem, (p) => {
      const cap = ellipsoid(p, [0, 0.168, -0.014], [0.118, 0.138, 0.13]);
      const line = 0.05 + 0.16 * Math.min(1, Math.max(0, (p[2] + 0.04) / 0.14));
      let d = smax(cap, -(p[1] - line), 0.02);
      if (hs === 'buzz') d = smax(ellipsoid(p, [0, 0.163, -0.01], [0.112, 0.13, 0.123]), -(p[1] - line - 0.02), 0.015);
      if (hs === 'quiff') d = smin(d, ellipsoid(p, [0.02, 0.262, 0.05], [0.085, 0.045, 0.075]), 0.04);
      if (hs === 'short') d = smin(d, ellipsoid(p, [0.0, 0.255, 0.02], [0.1, 0.04, 0.09]), 0.03);
      if (hs === 'curly') { d = smin(d, ellipsoid(p, [0, 0.21, -0.01], [0.135, 0.12, 0.14]), 0.03); d = smax(d, -(p[1] - line + 0.01), 0.02); if (fem) d = faceCut(p, smin(smin(d, back(p, -0.1, 0.1), 0.04), locks(p, -0.06, 0.04), 0.03)); d += 0.012 * noise3(p[0] * 60, p[1] * 60, p[2] * 60); }
      if (hs === 'long') d = faceCut(p, smin(smin(smin(d, back(p, -0.17), 0.04), locks(p, -0.14), 0.03), fringe(p), 0.03));
      if (hs === 'bob') d = faceCut(p, smin(smin(smin(d, back(p, -0.01, 0.1), 0.04), locks(p, 0.0, 0.04), 0.03), fringe(p), 0.03));
      if (hs === 'ponytail') { d = smin(d, capsule(p, [0, 0.2, -0.12], [0.01, -0.02, -0.18], 0.04, 0.028), 0.03); if (fem) d = faceCut(p, smin(smin(d, fringe(p), 0.03), locks(p, 0.09, 0.022), 0.02)); }
      if (hs === 'bun') { d = smin(d, sphere(p, [0, 0.285, -0.08], 0.06), 0.025); if (fem) d = faceCut(p, smin(d, fringe(p), 0.03)); }
      return d + (hs === 'curly' ? 0 : 0.004 * noise3(p[0] * 45, p[1] * 25, p[2] * 45));
    }, [[-0.19, -0.25, -0.26], [0.19, 0.36, 0.19]], 0.004, (p) => mixc(HAIR, [1, 0.95, 0.85], 0.05 + 0.05 * Math.sin(p[0] * 140 + p[1] * 40))));
    if (s.earrings) for (const sx of [-1, 1]) add(this.head, new THREE.SphereGeometry(0.0075, 12, 10), [sx * 0.112, 0.072, -0.004], new THREE.MeshStandardMaterial({ color: s.earrings === true ? '#D9B25A' : s.earrings, metalness: 0.9, roughness: 0.25 }));
    if (s.beard) add(this.head, sculpt('beard' + s.hair.color + s.skin, (p) => {
      let d = ellipsoid(p, [0, 0.045, 0.045], [0.1, 0.085, 0.085]);
      d = smax(d, p[1] - 0.085, 0.01); d = smax(d, -(p[2] - 0.0), 0.02);
      d = ssub(d, ellipsoid(p, [0, 0.042, 0.11], [0.026, 0.014, 0.03]), 0.006);
      return d + 0.003 * noise3(p[0] * 80, p[1] * 80, p[2] * 80);
    }, [[-0.13, -0.06, -0.03], [0.13, 0.12, 0.15]], 0.0035, () => HAIR));
    if (s.glasses) {
      const gm = new THREE.MeshStandardMaterial({ color: s.glasses === true ? '#16181B' : s.glasses, roughness: 0.35, metalness: 0.3 });
      for (const sx of [-1, 1]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.024, 0.0028, 8, 32), gm); r.position.set(sx * 0.042, 0.124, 0.118); this.head.add(r); const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.0022, 0.0022, 0.11, 6), gm); arm.rotation.x = Math.PI / 2; arm.position.set(sx * 0.068, 0.128, 0.064); this.head.add(arm); }
      const br = new THREE.Mesh(new THREE.CylinderGeometry(0.0022, 0.0022, 0.02, 6), gm); br.rotation.z = Math.PI / 2; br.position.set(0, 0.128, 0.12); this.head.add(br);
    }
    if (s.cap) add(this.head, sculpt('cap' + s.cap, (p) => smin(smax(ellipsoid(p, [0, 0.19, -0.01], [0.122, 0.11, 0.132]), -(p[1] - 0.2), 0.01), rbox(p, [0, 0.205, 0.13], [0.085, 0.006, 0.06], 0.005), 0.01), [[-0.15, 0.17, -0.16], [0.15, 0.32, 0.21]], 0.004, () => rgb(s.cap)));

    // ── arms + hands ──
    this.arm = {}; this.hand = {};
    const armR = (1 + 0.22 * b) * (1 - 0.1 * f);
    for (const sx of [-1, 1]) {
      const k = sx < 0 ? 'L' : 'R', sh = G(this.spine, [sx * (shX + 0.035), 0.43, -0.005]);
      add(sh, sculpt('uarm' + K, (p) => smin(capsule(p, [0, 0, 0], [0, -0.27, 0], 0.048 * armR, 0.04 * armR), capsule(p, [0, 0, 0], [0, -0.13, 0], 0.062 * armR, 0.056 * armR), 0.02),
        [[-0.09, -0.33, -0.09], [0.09, 0.08, 0.09]], 0.005, (p) => (noSleeve ? SK : longSleeve ? pat(p, TOP) : mixc(SK, pat(p, TOP), sstep(-0.142, -0.128, p[1])))));
      const el = G(sh, [0, -0.27, 0]);
      add(el, sculpt('farm' + K, (p) => capsule(p, [0, 0, 0], [0, -0.235, 0.004], 0.039 * armR, 0.03 * armR),
        [[-0.07, -0.28, -0.07], [0.07, 0.06, 0.07]], 0.005, (p) => (longSleeve ? mixc(SK, tt === 'sweater' && p[1] < -0.17 ? mixc(TOP, [0, 0, 0], 0.14) : pat(p, TOP), sstep(-0.21, -0.19, p[1])) : SK)));
      const wr = G(el, [0, -0.245, 0.004]);
      // hand: palm faces the body (normal -sx·x), width along z, fingers down (-y), thumb at the front
      add(wr, sculpt('palm' + sx + s.skin + kid, (p) => smin(ellipsoid(p, [0, -0.045, 0], [0.017, 0.047, 0.037]), capsule(p, [0, 0.005, 0], [0, -0.02, 0], 0.024), 0.02), [[-0.04, -0.1, -0.06], [0.04, 0.04, 0.06]], 0.0035, () => SK));
      const fingerGeo = (n) => sculpt('fing' + n + s.skin, (p) => { let d = 1; for (let i = 0; i < n; i++) d = Math.min(d, capsule(p, [0, 0, -i * 0.0175], [0, -0.042, -i * 0.0175], 0.0085, 0.008)); return d; }, [[-0.02, -0.06, -0.06], [0.02, 0.015, 0.02]], 0.003, () => SK);
      const tipGeo = (n) => sculpt('tip' + n + s.skin, (p) => { let d = 1; for (let i = 0; i < n; i++) d = Math.min(d, capsule(p, [0, 0, -i * 0.0175], [0, -0.03, -i * 0.0175], 0.008, 0.0072)); return d; }, [[-0.02, -0.045, -0.06], [0.02, 0.015, 0.02]], 0.003, () => SK);
      const finger = (n, z) => { const g = G(wr, [0, -0.088, z]); add(g, fingerGeo(n)); const t = G(g, [0, -0.042, 0]); add(t, tipGeo(n)); return { g, t }; };
      const index = finger(1, 0.026), rest = finger(3, 0.007);
      const th = G(wr, [-sx * 0.01, -0.03, 0.03]); th.rotation.set(-0.5, 0, sx * 0.3);
      add(th, sculpt('thumb' + s.skin, (p) => capsule(p, [0, 0, 0], [0, -0.048, 0.004], 0.011, 0.0085), [[-0.02, -0.065, -0.02], [0.02, 0.02, 0.025]], 0.003, () => SK));
      const grip = G(wr, [-sx * 0.035, -0.07, 0.005]);         // props held in the hand go here
      this.arm[k] = { sh, el, wr }; this.hand[k] = { index, rest, th, grip, sx };
    }
    // ── legs ──
    this.leg = {};
    const legR = (1 + 0.28 * b) * (1 + 0.06 * f);
    const thighCol = (p) => (bt === 'shorts' ? mixc(SK, BOT, sstep(-0.24, -0.2, p[1])) : (bt === 'skirt' || dress) ? SK : BOT);
    for (const sx of [-1, 1]) {
      const k = sx < 0 ? 'L' : 'R', hip = G(this.hips, [sx * 0.088 * (1 + 0.15 * b), -0.03, 0]);
      add(hip, sculpt('thigh' + K, (p) => capsule(p, [0, 0, 0], [0, -0.42, 0.005], 0.082 * legR, 0.058 * legR), [[-0.12, -0.5, -0.12], [0.12, 0.12, 0.12]], 0.007, thighCol));
      const kn = G(hip, [0, -0.42, 0.005]);
      add(kn, sculpt('shin' + K, (p) => capsule(p, [0, 0, 0], [0, -0.39, -0.005], 0.057 * legR, 0.043), [[-0.09, -0.45, -0.09], [0.09, 0.07, 0.09]], 0.006, (p) => (bt === 'pants' && !dress ? BOT : mixc(SK, rgb('#F1F1F1'), sstep(-0.33, -0.36, p[1])))));
      const an = G(kn, [0, -0.4, -0.005]);
      add(an, sculpt('shoe' + s.shoes, (p) => { let d = smin(ellipsoid(p, [0, -0.035, 0.045], [0.052, 0.045, 0.118]), capsule(p, [0, 0.02, 0], [0, -0.03, 0], 0.045), 0.03); return smax(d, -(p[1] + 0.078), 0.01); }, [[-0.08, -0.1, -0.1], [0.08, 0.07, 0.2]], 0.005, (p) => (p[1] < -0.066 ? mixc(SHOE, [0.95, 0.95, 0.95], 0.6) : SHOE)));
      this.leg[k] = { hip, kn, an };
    }
    this.pose({});
  }

  /** set the whole pose (see the header). Unspecified joints go to rest. */
  pose(q = {}) {
    const r3 = (g, a = [0, 0, 0], base = [0, 0, 0]) => g.rotation.set(D(a[0] + base[0]), D(a[1] + base[1]), D(a[2] + base[2]));
    const elder = this.spec.age === 'elder';
    const ro = q.root || {}; this.group.position.set(ro.x || 0, ro.y || 0, ro.z || 0); this.group.rotation.set(D(ro.rx || 0), D(ro.ry || 0), D(ro.rz || 0));
    this.hips.position.y = this.hipsY + (q.hipsY || 0);
    r3(this.spine, q.spine, elder ? [7, 0, 0] : [0, 0, 0]);
    const hd = q.head || [0, 0, 0]; r3(this.neck, [hd[0] * 0.4, hd[1] * 0.4, hd[2] * 0.4], elder ? [-4, 0, 0] : [0, 0, 0]); r3(this.head, [hd[0] * 0.6, hd[1] * 0.6, hd[2] * 0.6]);
    for (const [k, s] of [['L', -1], ['R', 1]]) {
      const sh = q['sh' + k] || [0, 0, 6], A = this.arm[k];
      A.sh.rotation.set(-D(sh[0]), D(sh[1] || 0) * s, D(sh[2] ?? 6) * s);
      A.el.rotation.set(-D(q['el' + k] ?? 10), 0, 0);
      const wr = q['wr' + k] || [0, 0, 0]; A.wr.rotation.set(-D(wr[0]), D(wr[1]) * s, D(wr[2]) * s);
      this.setHand(k, q['hand' + k] ?? 'relax', q['idx' + k]);
      const hp = q['hip' + k] || [0, 0, 2], Lg = this.leg[k];
      Lg.hip.rotation.set(-D(hp[0]), D(hp[1] || 0) * s, D(hp[2] ?? 2) * s);
      Lg.kn.rotation.set(D(q['kn' + k] ?? 2), 0, 0);
      Lg.an.rotation.set(D(q['ank' + k] ?? 0), 0, 0);
    }
    // face
    const F = { ...FACES[q.face || 'neutral'] }; for (const key of ['brow', 'tilt', 'lid', 'open', 'smile']) if (q[key] != null) F[key] = q[key];
    this.lids.forEach((l) => (l.rotation.x = 0.12 + F.lid * 1.25));
    const lk = q.look || [0, 0]; this.eyes.forEach((e) => e.rotation.set(D(lk[1]), D(lk[0]), 0));
    this.brows.forEach((g, i) => { const sx = i ? 1 : -1; g.position.y = 0.161 + F.brow * 0.011; g.rotation.z = sx * F.tilt * 0.32; });
    this.mouthHalves.forEach((g, i) => { const sx = i ? 1 : -1; g.rotation.z = sx * F.smile * 0.45; g.userData.m.scale.set(0.009, 0.0028 + F.open * 0.004, 0.005); });
    this.mouthMid.scale.set(0.011 + F.open * 0.004, 0.003 + F.open * 0.021, 0.0055 + F.open * 0.003); this.mouthMid.position.y = -Math.max(0, F.smile) * 0.002;
    this.mouth.position.y = 0.048 - F.open * 0.007;
    this.group.updateMatrixWorld(true);
  }
  /** hand shape: name or curl 0..1 */
  setHand(k, h, idx) {
    const H = this.hand[k], c = typeof h === 'number' ? h : HANDS[h] ?? 0.3, s = H.sx, ic = idx ?? (h === 'point' ? 0 : c);
    H.index.g.rotation.z = -s * ic * 1.4; H.index.t.rotation.z = -s * ic * 1.5;
    H.rest.g.rotation.z = -s * c * 1.4; H.rest.t.rotation.z = -s * c * 1.5;
    H.th.rotation.set(-0.5 - c * 0.3, 0, s * (0.3 + c * 0.6));
  }
  /** attach a prop (Object3D) to a hand's grip point */
  hold(k, obj) { this.hand[k].grip.add(obj); return obj; }
  /** world position of a joint group, e.g. a.at(a.head) */
  at(g) { return g.getWorldPosition(new THREE.Vector3()); }
}
