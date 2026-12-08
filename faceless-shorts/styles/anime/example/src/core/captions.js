// Captions = fansub subtitles: sentence case, Fredoka SemiBold, white with a thick navy edge and a soft drop shadow,
// ONE warm-yellow key word, lower third (y 1440). Each script line has "caps": "In *1924, | a professor | in *Tokyo"
// ("|" = next caption, "*" = the yellow word). Without "caps", the line is chunked automatically (2-3 words).
// A chunk appears 0.05 s before its first word (a quick rise + fade) and stays until the next chunk.
import { ctx, clamp, lerp, eo, seg } from './anime.js';
import { T, lineWords } from './timing.js';

export const CAP = { y: 1440, size: 96, maxW: 900, edge: '#191735', key: '#ffd54a' };
let caps = [];

function autoChunks(text) {
  const ws = text.split(/\s+/).filter(Boolean), out = [];
  for (let i = 0; i < ws.length;) { const n = ws.length - i === 4 ? 2 : Math.min(3, ws.length - i); out.push(ws.slice(i, i + n)); i += n; }
  return out.map((c) => { const k = c.reduce((b, w, j) => (w.replace(/[^A-Za-z]/g, '').length > c[b].replace(/[^A-Za-z]/g, '').length ? j : b), 0); return c.map((w, j) => (j === k ? '*' + w : w)).join(' '); });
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
      // find the chunk's first word in the spoken line (after the last chunk's start); else place it by word count
      const first = nm(c.split(/\s+/)[0]);
      let idx = j === 0 ? 0 : ws.findIndex((w, k) => k > from && first && (nm(w.w) === first || (first.length > 2 && nm(w.w).startsWith(first))));
      if (idx < 0) idx = Math.max(from + (j ? 1 : 0), Math.min(ws.length - 1, Math.round(acc * ws.length / N)));
      acc += counts[j]; from = idx;
      caps.push({ line: i, s: ws[idx].s - 0.05, text: c.replace(/\*/g, ''), words: c.split(/\s+/).map((w) => ({ txt: w.replace('*', ''), hi: w.startsWith('*') })) });
    });
  });
  caps.forEach((c, k) => {
    const next = caps[k + 1], lineEnd = T.lines[c.line].end;
    c.e = next ? (next.s - lineEnd > 0.7 && next.line !== c.line ? lineEnd + 0.35 : next.s) : Math.min(T.dur, lineEnd + 0.6);
  });
  return caps;
}
export const captionList = () => caps;

export function drawCaption(t) {
  const c = caps.find((c) => t >= c.s && t < c.e); if (!c) return;
  const lt = t - c.s, size = CAP.size;
  ctx.font = `600 ${size}px Fredoka`; ctx.letterSpacing = '0px';
  const sp = size * 0.27;
  c.words.forEach((w) => (w.w = ctx.measureText(w.txt).width));
  const width = (ws) => ws.reduce((a, w) => a + w.w, 0) + sp * (ws.length - 1);
  let lines = [c.words];
  if (width(c.words) > CAP.maxW && c.words.length > 1) {
    let best = null;
    for (let i = 1; i < c.words.length; i++) { const a = c.words.slice(0, i), b = c.words.slice(i), m = Math.max(width(a), width(b)); if (!best || m < best.m) best = { m, l: [a, b] }; }
    lines = best.l;
  }
  const fit = Math.min(1, CAP.maxW / Math.max(...lines.map(width))), k = eo(seg(lt, 0, 0.16));
  ctx.save(); ctx.translate(540, CAP.y + lerp(18, 0, k)); ctx.scale(fit, fit); ctx.globalAlpha = clamp(k * 1.4);
  ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.lineJoin = 'round';
  const lh = size * 1.12, y0 = -(lines.length - 1) * lh / 2;
  for (const pass of ['shadow', 'edge', 'fill']) lines.forEach((ln, li) => {
    let x = -width(ln) / 2; const y = y0 + li * lh;
    for (const w of ln) {
      if (pass === 'shadow') { ctx.lineWidth = 22; ctx.strokeStyle = 'rgba(8,6,24,0.35)'; ctx.strokeText(w.txt, x + 5, y + 9); }
      else if (pass === 'edge') { ctx.lineWidth = 18; ctx.strokeStyle = CAP.edge; ctx.strokeText(w.txt, x, y); }
      else { ctx.fillStyle = w.hi ? CAP.key : '#ffffff'; ctx.fillText(w.txt, x, y); }
      x += w.w + sp;
    }
  });
  ctx.restore();
}
