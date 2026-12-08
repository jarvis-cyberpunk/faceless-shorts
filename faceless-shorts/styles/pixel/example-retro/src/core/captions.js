// Captions = an RPG dialog box at the bottom: each narration line is typed out word by word as it is spoken (the letters
// of a word appear across that word's duration), ALL CAPS, '*' words in yellow. Long lines wrap into rows of 23
// characters; when a 4th row starts, the text scrolls up a row (the box shows 3). A ▼ blinks when the line is done.
// script.json line "caps": "In *1941, a Swiss engineer..." (same words as "text"; '|' is ignored here).
import { ctx, P, clamp, eob, blink } from './pixel.js';
import { T } from './timing.js';

export const BOX = { x: 60, y: 1600, w: 960, h: 260, size: 36, cols: 23, rows: 3, rowH: 60 };
let lines = [];
export function buildCaptions(script) {
  lines = script.lines.map((ln, i) => {
    const toks = (ln.caps || ln.text).replace(/\|/g, ' ').split(/\s+/).filter(Boolean), ws = T.words.filter((w) => w.line === i);
    let row = 0, col = 0;
    const words = toks.map((tk, k) => {
      const text = tk.replace(/\*/g, '').toUpperCase(), wd = ws[Math.min(k, ws.length - 1)] || { s: T.lines[i].start, e: T.lines[i].end };
      if (col && col + 1 + text.length > BOX.cols) { row++; col = 0; }
      const w = { text, hi: tk.includes('*'), s: wd.s, e: wd.e, row, col: col ? col + 1 : 0 }; col = w.col + text.length; return w;
    });
    return { i, s: T.lines[i].start - 0.12, e: i < script.lines.length - 1 ? T.lines[i + 1].start - 0.12 : Math.min(T.dur, T.lines[i].end + 0.7), words, text: ln.text };
  });
  return lines;
}
export const captionList = () => lines;
export function drawDialog(t) {
  const ln = lines.find((l) => t >= l.s && t < l.e); if (!ln) return;
  const pop = eob(clamp((t - ln.s) / 0.12)), cy = BOX.y + BOX.h / 2;
  ctx.save(); ctx.translate(540, cy); ctx.scale(1, Math.max(0.05, pop)); ctx.translate(-540, -cy);
  ctx.fillStyle = P.box; ctx.fillRect(BOX.x, BOX.y, BOX.w, BOX.h); ctx.lineWidth = 6;
  ctx.strokeStyle = P.boxRim; ctx.strokeRect(BOX.x + 12, BOX.y + 12, BOX.w - 24, BOX.h - 24); ctx.strokeStyle = P.boxRim2; ctx.strokeRect(BOX.x + 24, BOX.y + 24, BOX.w - 48, BOX.h - 48);
  ctx.restore(); if (pop < 0.9) return;
  ctx.font = `${BOX.size}px PS2P`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  const said = ln.words.filter((w) => w.s <= t), cur = said.length ? said[said.length - 1].row : 0, first = Math.max(0, cur - (BOX.rows - 1));
  for (const w of ln.words) {
    if (w.row < first || w.row > first + BOX.rows - 1) continue;
    const n = t >= w.e ? w.text.length : t < w.s ? 0 : Math.ceil(w.text.length * (t - w.s) / Math.max(0.05, w.e - w.s));
    if (n) { ctx.fillStyle = w.hi ? P.boxHi : P.boxText; ctx.fillText(w.text.slice(0, n), 120 + w.col * BOX.size, BOX.y + 80 + (w.row - first) * BOX.rowH); }
  }
  const last = ln.words[ln.words.length - 1];
  if (last && t > last.e && blink(t, 3)) { ctx.fillStyle = P.shadow; ctx.fillText('▼', 940, BOX.y + 200); }
}
