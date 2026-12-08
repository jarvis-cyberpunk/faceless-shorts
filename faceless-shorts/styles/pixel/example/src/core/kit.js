// Pixel kit for the `diorama` (3D) and `sidescroll` (2D) looks: everything that is not the story.
// Full-size lettering + panels + dialog box, ASCII sprites, 3D pixel textures / boxes / sprites / camera rig, 2D low-res canvas.
import * as THREE from 'three';
import { T } from './timing.js';

export const cv = document.getElementById('cv'), ctx = cv.getContext('2d');
export const W = 1080, H = 1920;
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k;
export const eio = (k) => { k = clamp(k); return k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; };
export const eob = (k) => { k = clamp(k); const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2); };
export const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const blink = (t, r) => Math.floor(t * r) % 2 === 0;
export const win = (t, a, b) => t >= a && t < b;
/** keys [[t, value], ...] → value eased between keys, held after the last */
export function keyed(t, keys) { let i = 0; while (i < keys.length - 1 && keys[i + 1][0] <= t) i++; if (i === keys.length - 1 || t < keys[0][0]) return keys[i][1];
  return lerp(keys[i][1], keys[i + 1][1], eio((t - keys[i][0]) / (keys[i + 1][0] - keys[i][0]))); }

// ── sprites: ASCII rows, one char = one pixel, `pal` maps chars to colours (space = clear) ──
export const mkc = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
export function paint(g, rows, pal, oy = 0, ox = 0) { rows.forEach((r, y) => [...r].forEach((ch, x) => { if (pal[ch]) { g.fillStyle = pal[ch]; g.fillRect(x + ox, y + oy, 1, 1); } })); }
export function spriteCanvas(rows, pal) { const c = mkc(Math.max(...rows.map((r) => r.length)), rows.length); paint(c.getContext('2d'), rows, pal); return c; }

// ── full-size lettering, panels, the dialog box ──
export const NAVY = '#1d2547', YEL = '#ffd84a', GRN = '#7dff9a', RED = '#ff5a5a';
export function ptx(s, x, y, size, fill, outline = NAVY, align = 'center') {   // Press Start 2P with a dark outline + drop
  ctx.font = `${size}px PS2P`; ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.lineJoin = 'miter'; ctx.lineWidth = Math.max(8, size / 4); ctx.strokeStyle = outline;
  const d = size / 10; ctx.strokeText(s, x + d, y + d); ctx.fillStyle = outline; ctx.fillText(s, x + d, y + d); ctx.strokeText(s, x, y); ctx.fillStyle = fill; ctx.fillText(s, x, y);
}
export function panel(x, y, w, h, pop = 1) {   // navy box, white stepped-corner rim; pop < 1 = opening (vertical squash)
  const st = 12; ctx.save();
  if (pop < 1) { ctx.translate(x + w / 2, y + h / 2); ctx.scale(1, Math.max(0.05, pop)); ctx.translate(-(x + w / 2), -(y + h / 2)); }
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(x + st, y); ctx.lineTo(x + w - st, y); ctx.lineTo(x + w - st, y + st); ctx.lineTo(x + w, y + st); ctx.lineTo(x + w, y + h - st); ctx.lineTo(x + w - st, y + h - st);
  ctx.lineTo(x + w - st, y + h); ctx.lineTo(x + st, y + h); ctx.lineTo(x + st, y + h - st); ctx.lineTo(x, y + h - st); ctx.lineTo(x, y + st); ctx.lineTo(x + st, y + st); ctx.closePath(); ctx.fill();
  ctx.fillStyle = NAVY; ctx.fillRect(x + 10, y + 10, w - 20, h - 20); ctx.fillStyle = '#2b3566'; ctx.fillRect(x + 10, y + 10, w - 20, 8); ctx.restore();
}
/** a panel that pops open at t0 and shuts at t1; body() draws its contents once it is open */
export function card(t, t0, t1, x, y, w, h, body) { if (!win(t, t0, t1)) return; const pop = eob((t - t0) / 0.25); panel(x, y, w, h, pop); if (pop > 0.9) body(); }
let LINES = [];
export function buildLines(script) {   // words typed out over their spoken time; 23 columns, scrolls past 3 rows
  LINES = script.lines.map((ln, i) => {
    const toks = (ln.caps || ln.text).split(/\s+/).filter(Boolean), ws = T.words.filter((w) => w.line === i); let row = 0, col = 0;
    const words = toks.map((tk, k) => { const text = tk.replace(/[*|]/g, '').toUpperCase(), wd = ws[Math.min(k, ws.length - 1)]; if (col && col + 1 + text.length > 23) { row++; col = 0; }
      const w = { text, hi: tk.includes('*'), s: wd.s, e: wd.e, row, col: col ? col + 1 : 0 }; col = w.col + text.length; return w; });
    return { s: T.lines[i].start - 0.12, e: i < script.lines.length - 1 ? T.lines[i + 1].start - 0.12 : T.dur, words, text: ln.text };
  });
  return LINES;
}
export function dialog(t) {
  const ln = LINES.find((l) => t >= l.s && t < l.e); if (!ln) return;
  const y = 1600, pop = eob((t - ln.s) / 0.12); panel(60, y, 960, 250, pop); if (pop < 0.9) return;
  const cur = Math.max(0, ...ln.words.filter((w) => t >= w.s).map((w) => w.row)), base = Math.max(0, cur - 2);
  ctx.font = '36px PS2P'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  for (const wd of ln.words) { if (wd.row < base || wd.row > base + 2) continue; const n = t >= wd.e ? wd.text.length : t < wd.s ? 0 : Math.ceil(wd.text.length * (t - wd.s) / Math.max(0.05, wd.e - wd.s));
    if (n) { ctx.fillStyle = wd.hi ? YEL : '#ffffff'; ctx.fillText(wd.text.slice(0, n), 110 + wd.col * 36, y + 70 + (wd.row - base) * 58); } }
  const last = ln.words[ln.words.length - 1]; if (t > last.e && blink(t, 3)) { ctx.fillStyle = YEL; ctx.fillText('▼', 950, y + 200); }
}
export const captions = () => LINES.map((l) => ({ s: +l.s.toFixed(3), e: +l.e.toFixed(3), text: l.text }));
/** title lines drop in one by one and fade at tOut; '*TEXT' = big yellow */
export function title(t, lines, tOut, y0 = 160) {
  if (t >= tOut) return; ctx.globalAlpha = clamp((tOut - t) / 0.35); let y = y0;
  lines.forEach((s, i) => { const big = s.startsWith('*'), size = big ? 72 : 56, drop = Math.round(-40 * (1 - eob((t - 0.05 - i * 0.12) / 0.35)) / 6) * 6;
    ptx(big ? s.slice(1) : s, 540, y + drop + (big ? 12 : 0), size, big ? YEL : '#ffffff'); y += big ? 108 : 88; });
  ctx.globalAlpha = 1;
}
/** HUD label that blinks for 0.5 s when it appears or changes */
export function hud(t, text, since, x, y, align = 'left', col = '#ffffff') { if (t < since) return; if (t - since > 0.5 || blink(t, 10)) ptx(text, x, y, 30, col, NAVY, align); }
export function sparkle(cx, cy, rx, ry, t, n = 6) {
  for (let i = 0; i < n; i++) { const ph = (t * 1.5 + i / n) % 1, a = i / n * Math.PI * 2 + 0.3, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry, s = Math.round((ph < 0.5 ? ph : 1 - ph) * 6) * 6 + 6;
    ctx.fillStyle = i % 2 ? YEL : '#ffffff'; ctx.fillRect(x - s / 2, y - 3, s, 6); ctx.fillRect(x - 3, y - s / 2, 6, s); }
}
/** "+1" style popup rising from (x, y) between t0 and t0 + d */
export function popup(t, t0, text, x, y, col = GRN, d = 0.6) { const k = (t - t0) / d; if (k <= 0 || k >= 1) return; ctx.globalAlpha = 1 - k; ptx(text, x, y - k * 110, 34, col); ctx.globalAlpha = 1; }
/** pixel rings spreading from a screen point (radio waves, a hum, a signal) */
export function rings(t, t0, [x, y], { col = '255,170,60', alpha = 0.5, every = 0.4, life = 1.6, grow = 240, fade = 1 } = {}) {
  const st = 12;
  for (let i = 0; i < 4; i++) { const age = ((t - t0) + i * every) % life, r = 40 + age * grow, a = (1 - age / life) * alpha * fade * clamp((t - t0) / 0.4); if (a <= 0) continue;
    ctx.fillStyle = `rgba(${col},${a})`; const n = Math.ceil(2 * Math.PI * r / st);
    for (let k = 0; k < n; k++) { const an = k / n * 2 * Math.PI; ctx.fillRect(Math.round((x + Math.cos(an) * r) / st) * st, Math.round((y + Math.sin(an) * r * 0.8) / st) * st, st, st); } }
}
/** stepped iris closing into `at`, opening after it (use it to change places) */
export function iris(t, at, d = 0.4, cx = 540, cy = 960) {
  let k; if (win(t, at - d, at)) k = 1 - (t - (at - d)) / d; else if (win(t, at, at + d)) k = (t - at) / d; else return;
  const r = eio(k) * 1200, st = 24; ctx.fillStyle = '#000';
  for (let y = 0; y < H; y += st) { const dy = y + st / 2 - cy, half = r * r > dy * dy ? Math.sqrt(r * r - dy * dy) : 0, hx = Math.round(half / st) * st;
    ctx.fillRect(0, y, Math.max(0, cx - hx), st); ctx.fillRect(cx + hx, y, Math.max(0, W - (cx + hx)), st); }
}
export function flash(t, at, d = 0.15, a = 0.7) { if (win(t, at, at + d)) { ctx.fillStyle = `rgba(255,255,255,${a * (1 - (t - at) / d)})`; ctx.fillRect(0, 0, W, H); } }
/** screen shake: hits = [[t0, dur, amp px], ...] → [dx, dy] snapped to 6 px */
export function shake(t, hits) { let a = 0; for (const [t0, d, amp] of hits) if (win(t, t0, t0 + d)) a = Math.max(a, amp * (1 - (t - t0) / d)); if (!a) return [0, 0];
  const i = Math.floor(t * 40); return [Math.round((rnd(i) - 0.5) * 2 * a / 6) * 6, Math.round((rnd(i + 99) - 0.5) * 2 * a / 6) * 6]; }
/** thrown thing: origin o, velocity v (y up), gravity g, floor y, time since throw → { p, landed } */
export function toss(o, v, g, floor, dt) { const tl = (v[1] + Math.sqrt(v[1] * v[1] + 2 * g * Math.max(0, o[1] - floor))) / g, d = Math.min(dt, tl);
  return { p: [o[0] + v[0] * d, Math.max(floor, o[1] + v[1] * d - g * d * d / 2), o[2] + v[2] * d], landed: dt >= tl }; }

// ═════════ diorama (3D) ═════════
export { THREE };
/** a 16x16 (or n x m) pixel texture: draw(g, n, m) paints it, nearest filtering, repeat wrap */
export function tex(draw, n = 16, m = n) { const c = mkc(n, m), g = c.getContext('2d'); draw(g, n, m); const t = new THREE.CanvasTexture(c); t.magFilter = t.minFilter = THREE.NearestFilter; t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; }
export const P1 = (g, x, y, c) => { g.fillStyle = c; g.fillRect(x, y, 1, 1); };
/** base colour + scattered pixels from `list` (k = how many) */
export const noise = (g, n, base, list, seed, k = 0.35) => { g.fillStyle = base; g.fillRect(0, 0, n, n); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const r = rnd(seed + x * 31 + y * 17); if (r < k) P1(g, x, y, list[Math.floor(r / k * list.length)]); } };
/** the same texture tiled rx x ry times (one tile per world unit on a box face) */
export const rep = (t, rx, ry) => { const c = t.clone(); c.repeat.set(rx, ry); c.needsUpdate = true; return c; };
export const M = (t) => new THREE.MeshLambertMaterial({ map: t }), MB = (c) => new THREE.MeshBasicMaterial(typeof c === 'string' ? { color: c } : { map: c }), MC = (c) => new THREE.MeshLambertMaterial({ color: c });
/** renderer + scene + camera + hemisphere light + a shadow-casting sun that follows the camera's look point */
export function stage({ bg = ['#3a4682', '#34407a', '#2e3a70', '#2b3566', '#26305c', '#212a52', '#1d2547', '#1a2140'], fov = 42 } = {}) {
  const glc = mkc(W, H), renderer = new THREE.WebGLRenderer({ canvas: glc, antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1); renderer.setSize(W, H, false); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene();
  scene.background = tex((g, n) => { for (let y = 0; y < n; y++) { const k = y / n * bg.length, i = Math.floor(k); for (let x = 0; x < n; x++) P1(g, x, y, (k % 1 > 0.7 && (x + y) % 2) ? bg[Math.min(bg.length - 1, i + 1)] : bg[i]); } }, 64);
  const camera = new THREE.PerspectiveCamera(fov, W / H, 0.1, 200);
  scene.add(new THREE.HemisphereLight('#fff4e0', '#5a6a8a', 1.15));
  const sun = new THREE.DirectionalLight('#fff2dc', 2.0); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 0.5, far: 40 }); sun.shadow.bias = -0.0005; scene.add(sun); scene.add(sun.target);
  const box = new THREE.BoxGeometry(1, 1, 1);
  /** add(material, x, y, z, sx, sy, sz, parent): a box centred at (x, y, z), casting + receiving shadows */
  const add = (m, x, y, z, sx = 1, sy = 1, sz = 1, par = scene) => { const o = new THREE.Mesh(box, m); o.position.set(x, y, z); o.scale.set(sx, sy, sz); o.castShadow = o.receiveShadow = true; par.add(o); return o; };
  /** a standing sprite (feet at its position) from a pixel canvas, k world units per pixel, + a soft round shadow */
  const sprite = (c, k) => { const t = new THREE.CanvasTexture(c); t.magFilter = t.minFilter = THREE.NearestFilter; t.colorSpace = THREE.SRGBColorSpace;
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, alphaTest: 0.5 })); s.center.set(0.5, 0); s.scale.set(c.width * k, c.height * k, 1); scene.add(s);
    const sh = new THREE.Mesh(new THREE.CircleGeometry(c.width * k * 0.4, 16), new THREE.MeshBasicMaterial({ color: '#000', transparent: true, opacity: 0.25 })); sh.rotation.x = -Math.PI / 2; scene.add(sh);
    return { s, t, sh, at(x, y, z) { s.position.set(x, y, z); sh.position.set(x, y + 0.01, z); }, show(v) { s.visible = sh.visible = v; } }; };
  let CAM = [];
  const camKey = (k, t) => ({ look: k.look, r: k.r * (1 - 0.012 * (t - k.t)), a: k.a + 0.01 * (t - k.t), el: k.el ?? 0.45 });
  /** camera keys [{ t, look: [x,y,z], r (distance), a (orbit angle), el (height/r), cut }]: each eases in from the previous over 0.9 s and drifts slowly */
  function camAt(t) { let i = 0; while (i < CAM.length - 1 && CAM[i + 1].t <= t) i++;
    const cur = camKey(CAM[i], t); if (i === 0 || CAM[i].cut) return cur;
    const prev = camKey(CAM[i - 1], CAM[i].t), k = eio((t - CAM[i].t) / 0.9);
    return { look: prev.look.map((v, j) => lerp(v, cur.look[j], k)), r: lerp(prev.r, cur.r, k), a: lerp(prev.a, cur.a, k), el: lerp(prev.el, cur.el, k) }; }
  /** place the camera for time t, render, copy onto the main canvas (shifted by shake); returns scr(x,y,z) → screen [x, y] */
  function render(t, [shx, shy] = [0, 0]) {
    const c = camAt(t), look = new THREE.Vector3(...c.look);
    camera.position.set(look.x + Math.sin(c.a) * c.r, look.y + c.r * c.el, look.z + Math.cos(c.a) * c.r); camera.lookAt(look);
    sun.position.set(look.x + 4, look.y + 9, look.z + 6); sun.target.position.copy(look);
    renderer.render(scene, camera); ctx.drawImage(glc, shx, shy);
    return (x, y, z) => { const v = new THREE.Vector3(x, y, z).project(camera); return [(v.x + 1) / 2 * W + shx, (1 - v.y) / 2 * H + shy]; };
  }
  return { scene, camera, sun, add, sprite, render, setCam: (keys) => { CAM = keys; } };
}

// ═════════ sidescroll (2D) ═════════
// The world is painted on a 270 x 480 low-res canvas; a 216 x 384 window of it (from CX, CY) is shown at 5x.
export const LW = 270, LH = 480, CX = 27, CY = 96, Z = 5;
export const low = mkc(LW, LH), c2 = low.getContext('2d');
export const px = (x, y, w, h, col) => { c2.fillStyle = col; c2.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
export function circ(g, cx, cy, r, col) { g.fillStyle = col; for (let y = -r; y <= r; y++) { const w = Math.round(Math.sqrt(r * r - y * y)); g.fillRect(cx - w, cy + y, 2 * w + 1, 1); } }
/** a painter for a static background canvas: const [bg, p] = bgCanvas(480); p(x, y, w, h, col) */
export function bgCanvas(w = LW, h = LH) { const c = mkc(w, h), g = c.getContext('2d'); return [c, (x, y, ww, hh, col) => { g.fillStyle = col; g.fillRect(x, y, ww, hh); }, g]; }
export function blit2d([shx, shy] = [0, 0]) { ctx.imageSmoothingEnabled = false; ctx.drawImage(low, CX, CY, LW - 2 * CX, LH - CY, shx, shy, W, H); ctx.imageSmoothingEnabled = true; }
/** low-res point → screen point */
export const toScreen = (p, [shx, shy] = [0, 0]) => p && [(p[0] - CX) * Z + shx, (p[1] - CY) * Z + shy];
