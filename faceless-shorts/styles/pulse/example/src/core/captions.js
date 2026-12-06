// Pulse captions: 1-3 words, sentence case, Inter Black, white with a slim dark edge + soft shadow, and ONE key word
// in dark teal on an amber box that snaps in. Lower third (y 1500).
// Each script line has "caps": "What *happens | if you *stop"  ("|" = next caption, "*" = the boxed word).
// Without "caps", the line is chunked automatically (2-3 words, the longest word gets the box).
// Dialogue: "speakers": { "maya": { "name": "MAYA", "color": "#FF8FB1" } } in script.json + "who" on a line puts a name tag in
// that colour over the caption and colours its box.
// A chunk appears 0.05 s before its first word and stays until the next chunk (or shortly after the line ends).
import { ctx, clamp, lerp, seg, eo, eob } from './lib.js';
import { PAL } from './scan.js';
import { T, lineWords } from './timing.js';

export const CAP = { y: 1500, size: 108, maxW: 920 };
let caps = [], SPK = {};

function autoChunks(text) {
  const ws = text.split(/\s+/).filter(Boolean), out = [];
  for (let i = 0; i < ws.length;) { const n = ws.length - i === 4 ? 2 : Math.min(3, ws.length - i); out.push(ws.slice(i, i + n)); i += n; }
  return out.map((c) => { const k = c.reduce((b, w, j) => (w.replace(/[^A-Za-z]/g, '').length > c[b].replace(/[^A-Za-z]/g, '').length ? j : b), 0); return c.map((w, j) => (j === k ? '*' + w : w)).join(' '); });
}

export function buildCaptions(script) {
  caps = []; SPK = script.speakers || {};
  script.lines.forEach((ln, i) => {
    const chunks = (ln.caps ? ln.caps.split('|') : autoChunks(ln.text)).map((s) => s.trim()).filter(Boolean);
    const ws = lineWords(i); if (!ws.length) return;
    const counts = chunks.map((c) => c.split(/\s+/).length), N = counts.reduce((a, b) => a + b, 0);
    const nm = (w) => String(w).toLowerCase().replace(/[^a-z0-9']+/g, '');
    let acc = 0, from = 0;
    chunks.forEach((c, j) => {
      // find the chunk's first word in the spoken line (from where the last chunk started); else place it by word count
      const first = nm(c.split(/\s+/)[0]);
      let idx = j === 0 ? 0 : ws.findIndex((w, k) => k > from && first && (nm(w.w) === first || (first.length > 2 && nm(w.w).startsWith(first))));
      if (idx < 0) idx = Math.max(from + (j ? 1 : 0), Math.min(ws.length - 1, Math.round(acc * ws.length / N)));
      acc += counts[j]; from = idx;
      caps.push({ line: i, who: ln.who, s: ws[idx].s - 0.05, words: c.split(/\s+/).map((w) => ({ txt: w.replace('*', ''), hi: w.startsWith('*') })) });
    });
  });
  caps.forEach((c, k) => {
    const next = caps[k + 1], lineEnd = T.lines[c.line].end;
    c.e = next ? (next.s - lineEnd > 0.7 && next.line !== c.line ? lineEnd + 0.35 : next.s) : T.dur;
  });
  return caps;
}
export const captionList = () => caps;

export function drawCaption(t) {
  const c = caps.find((c) => t >= c.s && t < c.e); if (!c) return;
  const lt = t - c.s, size = CAP.size;
  ctx.font = `900 ${size}px Inter`; ctx.letterSpacing = '-1px';
  const sp = size * 0.3;
  c.words.forEach((w) => (w.w = ctx.measureText(w.txt).width));
  const width = (ws) => ws.reduce((a, w) => a + w.w, 0) + sp * (ws.length - 1);
  let lines = [c.words];
  if (width(c.words) > CAP.maxW && c.words.length > 1) {
    let best = null;
    for (let i = 1; i < c.words.length; i++) { const a = c.words.slice(0, i), b = c.words.slice(i), m = Math.max(width(a), width(b)); if (!best || m < best.m) best = { m, l: [a, b] }; }
    lines = best.l;
  }
  const fit = Math.min(1, CAP.maxW / Math.max(...lines.map(width)));
  const sc = (lt < 0.16 ? lerp(0.8, 1, eo(seg(lt, 0, 0.16))) : 1) * fit, rise = lt < 0.16 ? (1 - eo(seg(lt, 0, 0.16))) * 30 : 0;
  ctx.save(); ctx.translate(540, CAP.y + rise); ctx.scale(sc, sc); ctx.globalAlpha = clamp(lt / 0.08);
  ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.lineJoin = 'round';
  const lh = size * 1.12, y0 = -(lines.length - 1) * lh / 2, box = eob(seg(lt, 0.02, 0.22)), sp0 = SPK[c.who];
  if (sp0) {                                           // who's talking: a name tag in their colour
    ctx.save(); ctx.font = '900 46px Inter'; ctx.letterSpacing = '2px'; const nm = sp0.name || c.who.toUpperCase(), nw = ctx.measureText(nm).width;
    ctx.translate(0, y0 - size * 0.98); ctx.fillStyle = sp0.color || PAL.amber; ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 4;
    ctx.beginPath(); ctx.roundRect(-nw / 2 - 20, -32, nw + 40, 64, 32); ctx.fill(); ctx.shadowColor = 'transparent';
    ctx.fillStyle = sp0.ink || '#0E1C22'; ctx.textAlign = 'center'; ctx.fillText(nm, 0, 3); ctx.restore();
  }
  lines.forEach((ln, li) => {
    let x = -width(ln) / 2; const y = y0 + li * lh;
    for (const w of ln) {
      if (w.hi) {
        ctx.save(); ctx.translate(x + w.w / 2, y); ctx.rotate(-0.025); ctx.scale(box, box);
        ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 20; ctx.shadowOffsetY = 6; ctx.fillStyle = sp0?.color || PAL.amber;
        ctx.beginPath(); ctx.roundRect(-w.w / 2 - 22, -size * 0.58, w.w + 44, size * 1.16, 16); ctx.fill(); ctx.restore();
        ctx.fillStyle = PAL.teal; ctx.fillText(w.txt, x, y + 4);
      } else {
        ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 6;
        ctx.lineWidth = 12; ctx.strokeStyle = 'rgba(9,20,24,0.9)'; ctx.strokeText(w.txt, x, y + 4);
        ctx.shadowColor = 'transparent'; ctx.fillStyle = PAL.white; ctx.fillText(w.txt, x, y + 4);
      }
      x += w.w + sp;
    }
  });
  ctx.letterSpacing = '0px'; ctx.restore();
}
