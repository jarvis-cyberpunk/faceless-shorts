// Breakdown engine: canvas, palette, fonts, math and drawing primitives.
// Every drawing function in the kit uses the shared `ctx` exported here (set once by main.js).
export const W = 1080, H = 1920, FPS = 30;
export let ctx = null;
export function setCtx(c) { ctx = c; }

// THEMES. script.json "theme": "midnight" (default) | "notebook" | "classic", and optional "accent": "#hex" to recolour either one.
// Each theme = a palette (two grounds, ONE accent, a quiet second tone `tan`, a `sun` colour for warm icons) + how the
// page, people, subtitles and header look. Only the active palette (plus its derived shades) appears on screen.
export const THEMES = {
  notebook: {                       // graph paper + navy, cobalt accent, dot people, highlighter subtitles, file-tab header
    grid: true, people: 'dot', subs: 'marker', header: 'tab',
    colors: {
      paper: '#F4F2EC', ink: '#141B2D', accent: '#2F5BEA', tan: '#B9C6E0', white: '#FFFFFF', sun: '#FFD84D', marker: '#FFE066',
      paperDark: '#E4E8F0', paperLine: '#B4BDCC', inkSoft: '#1E2740', inkLine: '#3A4666', tanDark: '#8E9DBD', tanSpeck: '#6F7FA3',
      accentDark: '#1E3FB0', accentSoft: '#A9BCF7', accentInk: '#6F8FFF', muted: '#6B7385', grid: '#DCE2EC', gridInk: '#222C47', shadowInk: '#0A0F1C',
    },
  },
  classic: {                        // the first version: cream + black, orange accent, Mo the mascot, mono subtitle box, rule header
    grid: false, people: 'mo', subs: 'box', header: 'rule',
    colors: {
      paper: '#ECE3D0', ink: '#1B1916', accent: '#EA4A1E', tan: '#CDBE9E', white: '#FBF7EE', sun: '#EA4A1E', marker: '#EA4A1E',
      paperDark: '#DDD2BB', paperLine: '#B9AD94', inkSoft: '#2A2723', inkLine: '#4A453D', tanDark: '#A8987A', tanSpeck: '#8C7D62',
      accentDark: '#B8370F', accentSoft: '#F3A184', accentInk: '#EA4A1E', muted: '#7B7365', grid: '#DDD2BB', gridInk: '#2A2723', shadowInk: '#0C0B09',
    },
  },
};
THEMES.midnight = { grid: 'dots', people: 'dot', subs: 'pill', header: 'pill', allDark: true, colors: {} };
// MIDNIGHT: purple on black. script.json "themeOptions" (all optional; defaults = the chosen look):
//   font: 'A' (Unbounded + Space Grotesk, default) | 'B' (Archivo Black + JetBrains Mono)
//   second: 'plum' (default, all dark) | 'lavender' (light contrast page) · glow: false (default) | true · pop: true (default, hot-pink stamps) | false
function midnight(o = {}) {
  const lav = o.second === 'lavender';
  const fonts = o.font === 'B' ? { headF: 'Archivo Black', headW: 400, headScale: 0.85, monoF: 'JetBrains Mono', sansF: 'JetBrains Mono', sansW: 800 }
                               : { headF: 'Unbounded', headW: 900, headScale: 0.72, monoF: 'Space Grotesk', sansF: 'Space Grotesk', sansW: 700 };
  const grounds = [
    { bg: '#0E0B14', fg: '#F2EEF8', card: '#1C1430', line: '#3B2A5C', sub: '#9C8CB8' },
    lav ? { bg: '#EDE6FA', fg: '#140D22', card: '#FFFFFF', line: '#C9BCE6', sub: '#6E5C8F' }
        : { bg: '#24133D', fg: '#F2EEF8', card: '#2E1B4D', line: '#4A3470', sub: '#B3A3D1' },
  ];
  const colors = {
    ink: '#F2EEF8', paper: lav ? '#140D22' : '#F2EEF8', accent: '#8B5CF6', accentInk: lav ? '#6D28D9' : '#A98BFF',
    accentDark: '#5B32C9', accentSoft: '#C9B5FF', tan: '#6E5C8F', white: '#FFFFFF', sun: '#F7C948', marker: '#8B5CF6',
    paperDark: '#2A1F40', paperLine: '#4A3A6B', inkSoft: lav ? '#FFFFFF' : '#2E1B4D', inkLine: lav ? '#C9BCE6' : '#4A3470',
    tanDark: '#4E3F6B', tanSpeck: '#3B2F55', muted: '#9C8CB8', grid: '#2A2140', gridInk: lav ? '#D8CCF0' : '#3A2560',
    shadowInk: '#000000', onPaper: lav ? '#F2EEF8' : '#140D22', onInk: lav ? '#F2EEF8' : '#140D22', stamp: o.pop === false ? '#8B5CF6' : '#FF5FA2',
    subHi: '#140D22',
  };
  return { ...fonts, grounds, glow: !!o.glow, colors };
}
export const C = { ...THEMES.notebook.colors };            // the live palette (filled by setTheme)
export const TH = { name: 'notebook', ...THEMES.notebook };  // the live theme switches
const shade = (hex, k) => {                                  // k < 0 darker, k > 0 lighter
  const n = parseInt(hex.slice(1), 16), ch = [n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k));
  return '#' + ch.map((v) => v.toString(16).padStart(2, '0')).join('');
};
/** called once by main.js from script.json, before any shot is built */
export function setTheme(name = 'midnight', accent = null, opts = {}) {
  const th = name === 'midnight' ? { ...THEMES.midnight, ...midnight(opts) } : THEMES[name]; if (!th) throw new Error(`unknown theme "${name}" (themes: ${Object.keys(THEMES).join(', ')})`);
  for (const k of ['headScale', 'grounds', 'glow', 'headF', 'headW', 'monoF', 'sansF', 'sansW', 'allDark']) delete TH[k];
  Object.assign(TH, { name, ...th }); if (opts.people) TH.people = opts.people;   // themeOptions.people: dot | mo | pawn, any theme
  Object.assign(C, { onPaper: th.colors.ink, onInk: th.colors.paper, stamp: th.colors.accent, subHi: th.colors.accent }, th.colors);
  if (accent) { if (!/^#[0-9a-fA-F]{6}$/.test(accent)) throw new Error(`accent must look like "#2F5BEA", got "${accent}"`); C.accent = accent; C.accentDark = shade(accent, -0.3); C.accentSoft = shade(accent, 0.55); C.accentInk = name === 'classic' ? accent : shade(accent, 0.3); }
}
/** the ground of a shot: paper (light) or ink (dark). fg = text / outline colour on it */
/** the accent to use on this ground (a brighter tint on ink shots, so it keeps its contrast) */
export const acc = (dark) => (dark ? C.accentInk : C.accent);
export const ground = (dark) => TH.grounds ? TH.grounds[dark ? 1 : 0] : groundDefault(dark);
const groundDefault = (dark) => (dark ? { bg: C.ink, fg: C.paper, card: C.inkSoft, line: C.inkLine, sub: C.tan } : { bg: C.paper, fg: C.ink, card: C.white, line: C.paperLine, sub: C.muted });

export const FONT = { head: 'Anton', mono: 'Plex Mono' };
export const head = (px) => `${TH.headW || 400} ${Math.round(px * (TH.headScale || 1))}px "${TH.headF || FONT.head}"`;   // wide fonts draw smaller
export const mono = (px, w = 700) => `${w} ${px}px "${TH.monoF || FONT.mono}"`;
export const sans = (px) => `${TH.sansW || 900} ${px}px "${TH.sansF || 'Inter'}"`;            // the notebook theme's highlighter subtitles

// ---------- math ----------
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const seg = (t, a, b) => clamp((t - a) / ((b - a) || 1e-6));
export const eo = (t) => 1 - Math.pow(1 - t, 3);
export const eio = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const eob = (t) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
export const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const TAU = Math.PI * 2;
/** entrance progress for something that appears at time `at` (in shot time lt), over `dur` s */
export const enter = (lt, at, dur = 0.35) => seg(lt, at, at + dur);

// ---------- primitives ----------
export function rr(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
export function circle(x, y, r, fill) { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = fill; ctx.fill(); }
export function ell(x, y, rx, ry, fill, rot = 0) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, TAU); ctx.fillStyle = fill; ctx.fill(); }
export function line(pts, color, w) {
  ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke();
}
export function fillAll(color) { ctx.fillStyle = color; ctx.fillRect(-300, -300, W + 600, H + 600); }
/** plain text: font string, colour, align ('center' | 'left' | 'right'), baseline middle */
export function text(str, x, y, font, color, align = 'center', spacing = 0) {
  ctx.font = font; ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.letterSpacing = spacing + 'px'; ctx.fillText(str, x, y); ctx.letterSpacing = '0px';
}
export function textW(str, font, spacing = 0) { ctx.font = font; ctx.letterSpacing = spacing + 'px'; const w = ctx.measureText(str).width; ctx.letterSpacing = '0px'; return w; }
