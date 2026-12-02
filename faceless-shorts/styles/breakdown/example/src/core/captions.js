// Captions: small SUBTITLES, not big pop words. Sentence case, 2-6 words, low on screen. Two looks (by theme):
//   notebook (marker): bold Inter on a yellow highlighter stroke that wipes in.
//   classic (box): typewriter mono in a flat box: ink box on paper shots, paper box on ink shots.
// Each script line may have "caps": "Ten thousand steps | a *day."  ("|" = next subtitle, "*" = an orange word, optional).
// Without "caps", the line is split automatically at commas, then into chunks of <= 5 words / ~26 characters.
// A chunk appears 0.05 s before its first word and stays until the next chunk (or shortly after the line ends).
import { ctx, C, TH, mono, sans, clamp, seg, eo, lerp } from './lib.js';
import { T, lineWords } from './timing.js';

export const CAP = { y: 1585, size: 46, maxW: 940, padX: 22, padY: 16 };
let caps = [];

function autoChunks(text) {
  const out = [];
  for (const part of text.split(/(?<=[,;:?!.])\s+/)) {
    const ws = part.split(/\s+/).filter(Boolean);
    let cur = [];
    for (const w of ws) {
      if (cur.length && (cur.length >= 5 || (cur.join(' ') + ' ' + w).length > 26)) { out.push(cur.join(' ')); cur = []; }
      cur.push(w);
    }
    if (cur.length) out.push(cur.join(' '));
  }
  // never leave a lonely last word: merge it back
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
      if (idx < 0) idx = Math.max(from + (j ? 1 : 0), Math.min(ws.length - 1, Math.round(acc * ws.length / N)));
      acc += counts[j]; from = Math.min(ws.length - 2, idx + counts[j] - 1);   // next chunk is searched after this one's last word
      caps.push({ line: i, s: ws[idx].s - 0.05, words: c.split(/\s+/).map((w) => ({ txt: w.replace('*', ''), hi: w.startsWith('*') })) });
    });
  });
  caps.forEach((c, k) => {
    const next = caps[k + 1], lineEnd = T.lines[c.line].end;
    c.e = next ? (next.s - lineEnd > 0.7 && next.line !== c.line ? lineEnd + 0.35 : next.s) : T.dur;
  });
  return caps;
}
export const captionList = () => caps;

/** notebook theme: bold sans text on a highlighter-marker stroke that wipes in left → right (same on both grounds) */
function drawMarker(c, lt) {
  const size = 58; ctx.font = sans(size); ctx.letterSpacing = '0px';
  const sp = ctx.measureText(' ').width;
  c.words.forEach((w) => (w.w = ctx.measureText(w.txt).width));
  const tw = c.words.reduce((a, w) => a + w.w, 0) + sp * (c.words.length - 1), fit = Math.min(1, CAP.maxW / tw);
  const wipe = eo(seg(lt, 0, 0.16)), half = tw / 2 + 26;
  ctx.save(); ctx.translate(540, CAP.y); ctx.scale(fit, fit); ctx.rotate(-0.012);
  ctx.beginPath();                                                    // the marker stroke: slanted, slightly ragged ends
  ctx.moveTo(-half - 6, -size * 0.58); ctx.lineTo(lerp(-half, half + 8, wipe), -size * 0.62);
  ctx.lineTo(lerp(-half, half - 4, wipe), size * 0.56); ctx.lineTo(-half + 6, size * 0.6); ctx.closePath();
  ctx.fillStyle = C.marker; ctx.fill();
  ctx.beginPath(); ctx.rect(-half - 10, -size, lerp(0, 2 * half + 20, clamp(wipe * 1.15)), size * 2); ctx.clip();
  ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  let x = -tw / 2;
  for (const w of c.words) { ctx.fillStyle = w.hi ? C.accent : C.ink; ctx.fillText(w.txt, x, 3); x += w.w + sp; }
  ctx.restore();
}

/** midnight theme: white text in an accent pill that pops in */
function drawPill(c, lt) {
  const size = 52; ctx.font = sans(size); ctx.letterSpacing = '0px';
  const sp = ctx.measureText(' ').width, cp = 14; c.words.forEach((w) => (w.w = ctx.measureText(w.txt).width));   // cp = extra room each side of a chip
  const tw = c.words.reduce((a, w) => a + w.w + (w.hi ? 2 * cp : 0), 0) + sp * (c.words.length - 1), fit = Math.min(1, CAP.maxW / tw);
  const p = seg(lt, 0, 0.18), s = lerp(0.86, 1, eo(p));
  ctx.save(); ctx.translate(540, CAP.y); ctx.scale(fit * s, fit * s); ctx.globalAlpha = clamp(p * 3);
  const bw = tw + 64, bh = size * 1.7; ctx.beginPath(); ctx.roundRect(-bw / 2, -bh / 2, bw, bh, bh / 2); ctx.fillStyle = C.accent; ctx.fill();
  ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; let x = -tw / 2;
  for (const w of c.words) {
    if (w.hi) { x += cp; ctx.beginPath(); ctx.roundRect(x - 12, -size * 0.62, w.w + 24, size * 1.24, 14); ctx.fillStyle = C.white; ctx.fill(); }   // key word: a white chip
    ctx.fillStyle = w.hi ? C.subHi : C.white; ctx.fillText(w.txt, x, 2); x += w.w + sp + (w.hi ? cp : 0);
  }
  ctx.restore();
}

/** dark = the current shot is on the ink ground */
export function drawCaption(t, dark = false) {
  const c = caps.find((c) => t >= c.s && t < c.e); if (!c) return;
  if (TH.subs === 'marker') return drawMarker(c, t - c.s);
  if (TH.subs === 'pill') return drawPill(c, t - c.s);
  const lt = t - c.s, size = CAP.size;
  ctx.font = mono(size, 500); ctx.letterSpacing = '0px';
  const sp = ctx.measureText(' ').width;
  c.words.forEach((w) => (w.w = ctx.measureText(w.txt).width));
  const tw = c.words.reduce((a, w) => a + w.w, 0) + sp * (c.words.length - 1);
  const fit = Math.min(1, CAP.maxW / tw);
  const p = eo(seg(lt, 0, 0.12));
  ctx.save(); ctx.translate(540, CAP.y + lerp(10, 0, p)); ctx.scale(fit, fit); ctx.globalAlpha = clamp(p * 1.4);
  const bw = tw + CAP.padX * 2, bh = size + CAP.padY * 2;
  ctx.fillStyle = dark ? C.paper : C.ink; ctx.fillRect(-bw / 2, -bh / 2, bw, bh);
  ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  let x = -tw / 2;
  for (const w of c.words) { ctx.fillStyle = w.hi ? C.accent : dark ? C.ink : C.paper; ctx.fillText(w.txt, x, 2); x += w.w + sp; }
  ctx.restore();
}
