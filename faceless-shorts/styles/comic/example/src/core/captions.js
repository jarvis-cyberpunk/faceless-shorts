// Captions = the comic's narration boxes: a yellow caption box low on screen, caps lettering, '*' words in red.
// script.json line "caps": "In *1941, | a Swiss engineer"   ("|" = next box). Without caps the line is split automatically.
// A box pops in 0.05 s before its first word and stays until the next one (or shortly after the line ends).
import { captionBox } from './comic.js';
import { T, lineWords } from './timing.js';

export const CAP = { y: 1690, size: 52, maxW: 900 };
let caps = [];
function autoChunks(text) {
  const out = [];
  for (const part of text.split(/(?<=[,;:?!.])\s+/)) {
    const ws = part.split(/\s+/).filter(Boolean); let cur = [];
    for (const w of ws) { if (cur.length && (cur.length >= 5 || (cur.join(' ') + ' ' + w).length > 26)) { out.push(cur.join(' ')); cur = []; } cur.push(w); }
    if (cur.length) out.push(cur.join(' '));
  }
  for (let i = out.length - 1; i > 0; i--) if (out[i].split(' ').length === 1 && out[i - 1].split(' ').length < 5) { out[i - 1] += ' ' + out[i]; out.splice(i, 1); }
  return out;
}
export function buildCaptions(script) {
  caps = [];
  script.lines.forEach((ln, i) => {
    const chunks = (ln.caps ? ln.caps.split('|') : autoChunks(ln.text)).map((s) => s.trim()).filter(Boolean);
    const ws = lineWords(i); if (!ws.length) return;
    const counts = chunks.map((c) => c.split(/\s+/).length), N = counts.reduce((a, b) => a + b, 0);
    const nm = (w) => String(w).toLowerCase().replace(/[^a-z0-9']+/g, '');
    let acc = 0, from = 0;
    chunks.forEach((c, j) => {
      const first = nm(c.split(/\s+/)[0].replace('*', ''));
      let idx = j === 0 ? 0 : ws.findIndex((w, k) => k > from && first && (nm(w.w) === first || (first.length > 2 && nm(w.w).startsWith(first))));
      if (idx < 0) idx = Math.max(from + (j ? 1 : 0), Math.min(ws.length - 1, Math.round((acc * ws.length) / N)));
      acc += counts[j]; from = Math.min(ws.length - 2, idx + counts[j] - 1);
      caps.push({ line: i, s: ws[idx].s - 0.05, text: c });
    });
  });
  caps.forEach((c, k) => { const next = caps[k + 1], lineEnd = T.lines[c.line].end; c.e = next ? (next.s - lineEnd > 0.7 && next.line !== c.line ? lineEnd + 0.35 : next.s) : Math.min(T.dur, lineEnd + 0.6); });
  return caps;
}
export const captionList = () => caps;
export function drawCaption(t) {
  const c = caps.find((c) => t >= c.s && t < c.e); if (!c) return;
  captionBox(c.text, 540, CAP.y, { size: CAP.size, maxW: CAP.maxW, p: (t - c.s) / 0.16 });
}
