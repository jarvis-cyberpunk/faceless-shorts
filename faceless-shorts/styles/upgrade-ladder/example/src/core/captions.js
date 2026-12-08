// Subtitles, documentary style: the spoken words in plain sentence case, white on a dark rounded box, in the
// upper third (CAP.y), at most two rows. One script line = one subtitle; a line over ~11 words splits in two at a comma
// (or the middle), timed on the words. No highlighted word, no pop: they read like a film's subtitles.
// Optional "caps" on a line overrides the text shown ("|" = next subtitle).
import { ctx, clamp } from './lib.js';
import { T, lineWords } from './timing.js';

export const CAP = { y: 452, size: 50, maxW: 880, box: 'rgba(12,15,20,0.66)' };
let caps = [];

function split(text) {
  const ws = text.split(/\s+/); if (ws.length <= 11) return [text];
  let best = Math.round(ws.length / 2), bd = 99;
  ws.forEach((w, i) => { if (i > 2 && i < ws.length - 3 && /[,;.]$/.test(w) && Math.abs(i + 1 - ws.length / 2) < bd) { bd = Math.abs(i + 1 - ws.length / 2); best = i + 1; } });
  return [ws.slice(0, best).join(' '), ws.slice(best).join(' ')];
}
export function buildCaptions(script) {
  caps = [];
  script.lines.forEach((ln, i) => {
    const ws = lineWords(i); if (!ws.length) return;
    const parts = ln.caps ? ln.caps.split('|').map((s) => s.trim()) : split(ln.text);
    let k = 0;
    parts.forEach((p) => { const n = p.split(/\s+/).length; caps.push({ line: i, s: ws[Math.min(k, ws.length - 1)].s - 0.06, text: p }); k += n; });
  });
  caps.forEach((c, k) => { const nx = caps[k + 1], le = T.lines[c.line].end; c.e = nx ? (nx.s - le > 0.8 && nx.line !== c.line ? le + 0.4 : nx.s) : T.dur - 0.3; });
  return caps;
}
export const captionList = () => caps.map((c) => ({ ...c, words: [{ txt: c.text }] }));

function wrap(text, maxW) {
  const ws = text.split(' '); if (ctx.measureText(text).width <= maxW) return [text];
  let best = null; for (let i = 1; i < ws.length; i++) { const a = ws.slice(0, i).join(' '), b = ws.slice(i).join(' '), m = Math.max(ctx.measureText(a).width, ctx.measureText(b).width); if (!best || m < best.m) best = { m, l: [a, b] }; }
  return best.l;
}
export function drawCaption(t, y = CAP.y) {
  const c = caps.find((c) => t >= c.s && t < c.e); if (!c) return;
  const a = clamp((t - c.s) / 0.12) * clamp((c.e - t) / 0.1);
  ctx.save(); ctx.globalAlpha = a; ctx.font = `800 ${CAP.size}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const rows = wrap(c.text, CAP.maxW), lh = CAP.size * 1.28, w = Math.max(...rows.map((r) => ctx.measureText(r).width)) + 44, h = rows.length * lh + 22;
  ctx.fillStyle = CAP.box; ctx.beginPath(); ctx.roundRect(540 - w / 2, y - h / 2, w, h, 14); ctx.fill();
  ctx.fillStyle = '#FFFFFF'; rows.forEach((r, i) => ctx.fillText(r, 540, y - (rows.length - 1) * lh / 2 + i * lh + 2));
  ctx.restore();
}
