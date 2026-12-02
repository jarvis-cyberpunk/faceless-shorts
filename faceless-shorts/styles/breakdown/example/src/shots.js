// WHERE DID 10,000 STEPS COME FROM?: the shot list (the only file that changes per video, with script.json).
// A shot: { id, at, dark, cam: [cx, cy], zoom, note, draw(lt, d, t, g) }
//   lt = time in shot, d = shot length, t = film time, g = the ground's colours ({ bg, fg, card, line, sub }).
//   dark: true = ink ground (paper text). Alternate paper / ink to mark a new beat (question, twist, data).
// It runs until the next shot's `at`; the last one ends at T.dur. Cut = L(i) - 0.08 (picture changes just before the line).
// Sound: cue(t, type, { gain, dur }): types tools/mix.py knows are listed in STYLE.md.
import { ctx, C, acc, W, H, clamp, lerp, seg, eo, eio, eob, rnd, enter, text, head, mono } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

export function buildShots(script) {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);

  // ── 1 · HOOK: the counter runs to 10,000 ────────────────────────────────
  {
    const st = cut(0), done = Wd('day', 0) - st;
    add({ id: 'S01', at: st, note: 'pedometer counts 0 → 10,000, footsteps walk in',
      draw(lt) {
        K.headline(['*10,000 STEPS'], 300, { p: enter(lt, 0.05, 0.5), size: 190 });
        const n = 10000 * eio(seg(lt, 0.15, done));
        K.pedometer(540, 900, 1.25, { value: n, p: enter(lt, 0, 0.4), rot: Math.sin(lt * 9) * 0.03 * (1 - seg(lt, done, done + 0.3)) });
        K.footsteps(80, 1380, 1000, 1380, 9, seg(lt, 0.1, done + 0.3));
        K.confetti(540, 900, lt - done, lt > done ? 1 - seg(lt, done + 0.9, done + 1.4) : 0, 460);
      } });
    for (let k = 0; k < 6; k++) cue(st + 0.2 + k * (done - 0.2) / 6, 'tock', { gain: 0.6 });
    cue(st + done, 'pop');
  }

  // ── 2 · everyone treats it like a doctor's rule ──────────────────────────
  {
    const st = cut(1), rule = Wd('doctor', 1) - st;
    add({ id: 'S02', at: st, note: 'prescription card "10,000 steps daily", pawns nod',
      draw(lt, d, t, g) {
        K.headline(["A DOCTOR'S", '*RULE?'], 280, { p: enter(lt, 0, 0.5), size: 150 });
        const p = enter(lt, 0.1, 0.4);
        K.card(540, 860, 640, 520, { p, rot: -0.03 });
        if (p > 0.6) {
          ctx.save(); ctx.translate(540, 860); ctx.rotate(-0.03);
          text('Rx', -240, -150, head(120), C.accent, 'left');
          K.label('Daily dose', 230, -170, 28, C.muted, 'right');
          ctx.fillStyle = C.ink; ctx.fillRect(-250, -70, 500, 4);
          text('10,000', 0, 30, head(150), C.ink); K.label('steps / every day', 0, 150, 30, C.ink);
          ctx.restore();
        }
        if (lt > rule) K.stamp('OFFICIAL?', 760, 620, 70, 0.16, enter(lt, rule, 0.22));
        const nod = (k) => Math.abs(Math.sin(lt * 5 + k)) * 14;
        K.pawn(250, 1440, 0.95, { tone: 'tan', p: enter(lt, 0.3), bob: nod(0) });
        K.pawn(830, 1440, 0.95, { tone: 'paper', fem: true, p: enter(lt, 0.4), bob: nod(1.3) });
      } });
    cue(st, 'whoosh'); cue(st + 0.15, 'pop', { gain: 0.6 }); cue(st + rule + 0.05, 'stamp');
  }

  // ── 3 · but where did that number come from? (ink) ──────────────────────
  {
    const st = cut(2), q = Wd('number', 2) - st;
    add({ id: 'S03', at: st, dark: true, note: 'big orange ?, two worried pawns',
      draw(lt, d, t, g) {
        K.headline(['WHERE DID IT', '*COME FROM?'], 290, { p: enter(lt, 0, 0.5), size: 140, dark: true });
        const p = enter(lt, q - 0.15, 0.4);
        if (p > 0) { ctx.save(); ctx.translate(540, 920 + Math.sin(lt * 3) * 12); ctx.rotate(Math.sin(lt * 2) * 0.06); ctx.scale(eob(p), eob(p)); text('?', 0, 0, head(560), acc(true)); ctx.restore(); }
        K.pawn(220, 1440, 0.9, { tone: 'paper', mood: 'worried', dark: true, p: enter(lt, 0.15), lean: 0.08 });
        K.pawn(860, 1440, 0.9, { tone: 'tan', fem: true, mood: 'o', dark: true, p: enter(lt, 0.25), lean: -0.08 });
      } });
    cue(st, 'whoosh'); cue(st + q - 0.1, 'boing', { gain: 0.5 });
  }

  // ── 4 · not from a lab, but from a pedometer ────────────────────────────
  {
    const st = cut(3), lab = Wd('lab', 3) - st, ped = Wd('pedometer', 3) - st;
    add({ id: 'S04', at: st, note: 'flask gets an X on "lab", pedometer pops in on "pedometer"',
      draw(lt) {
        K.headline(['NOT A LAB.'], 280, { p: enter(lt, 0, 0.45), size: 150 });
        K.headline(['*A PEDOMETER.'], 430, { p: enter(lt, ped - 0.1, 0.45), size: 150 });
        const fade = 1 - 0.55 * seg(lt, ped, ped + 0.3);
        ctx.save(); ctx.globalAlpha = fade; K.flask(300, 930, 1.1, { p: enter(lt, 0.1) }); ctx.restore();
        K.cross(300, 930, 3.2, enter(lt, lab + 0.05, 0.3));
        K.pedometer(770, 960, 0.95, { value: '10,000', p: enter(lt, ped, 0.4), rot: 0.06 });
      } });
    cue(st, 'whoosh'); cue(st + lab + 0.05, 'scribble'); cue(st + ped, 'pop');
  }

  // ── 5 · sold in Japan in 1965 ───────────────────────────────────────────
  {
    const st = cut(4), jp = Wd('japan', 4) - st, yr = Wd('nineteen', 4) - st;
    add({ id: 'S05', at: st, note: 'postcard: sun disc + JAPAN, the year counts to 1965 and gets stamped',
      draw(lt) {
        K.headline(['SOLD IN', '*JAPAN'], 280, { p: enter(lt, 0, 0.5), size: 150 });
        const p = enter(lt, 0.05, 0.4);
        K.card(540, 900, 820, 560, { p, rot: 0.02 });
        if (p > 0.6) {
          ctx.save(); ctx.translate(540, 900); ctx.rotate(0.02);
          K.disc(-210, -10, 150, { fill: C.sun, p: enter(lt, jp - 0.1, 0.4), mood: 'smile' });
          K.label('Made in', 40, -130, 28, C.muted, 'left'); text('JAPAN', 40, -50, head(110), C.ink, 'left');
          const y = Math.round(lerp(1950, 1965, eo(seg(lt, yr - 0.2, yr + 0.5))));
          text(String(lt > yr - 0.2 ? y : 1950), 40, 110, head(150), C.accent, 'left');
          ctx.restore();
        }
      } });
    cue(st, 'whoosh'); cue(st + jp - 0.1, 'pop'); for (let k = 0; k < 5; k++) cue(st + yr - 0.2 + k * 0.14, 'tock', { gain: 0.5 });
  }

  // ── 6 · its name: manpo-kei = 10,000 · step · meter (ink) ───────────────
  {
    const st = cut(5), hits = [Wd('ten', 5), Wd('step', 5), Wd('meter', 5)].map((x) => x - st);
    const parts = [['MAN', '10,000'], ['PO', 'STEP'], ['KEI', 'METER']];
    add({ id: 'S06', at: st, dark: true, note: 'three cards MAN / PO / KEI, meanings land on "ten", "step", "meter"',
      draw(lt) {
        K.headline(['ITS NAME:', '*MANPO-KEI'], 270, { p: enter(lt, 0, 0.5), size: 150, dark: true });
        parts.forEach(([jp, en], k) => {
          const x = 200 + k * 340, p = enter(lt, 0.25 + k * 0.12);
          K.card(x, 900, 290, 380, { p, dark: true });
          if (p > 0.6) {
            text(jp, x, 820, head(110), C.paper);
            const q = enter(lt, hits[k] - 0.05, 0.3);
            if (q > 0) { ctx.save(); ctx.globalAlpha = q; ctx.fillStyle = C.inkLine; ctx.fillRect(x - 100, 890, 200, 4);
              text(en, x, 985, head(en.length > 5 ? 70 : 84), acc(true)); ctx.restore(); }
          }
          if (k < 2) text('+', x + 170, 900, head(70), C.tan);
        });
        K.label('"ten-thousand-step meter"', 540, 1240, 32, C.tan);
      } });
    cue(st, 'whoosh'); hits.forEach((h) => cue(st + h, 'pop', { gain: 0.7 }));
  }

  // ── 7 · catchy number, great for sales ──────────────────────────────────
  {
    const st = cut(6), sale = Wd('sales', 6) - st;
    add({ id: 'S07', at: st, note: 'big 10,000, happy pawns hop, EASY TO SELL stamp on "sales"',
      draw(lt) {
        K.headline(['CATCHY NUMBER.'], 280, { p: enter(lt, 0, 0.45), size: 140 });
        const s = 1 + 0.04 * Math.sin(lt * 6);
        ctx.save(); ctx.translate(540, 790); ctx.scale(s * eob(enter(lt, 0.05)), s * eob(enter(lt, 0.05))); text('10,000', 0, 0, head(300), C.ink); ctx.restore();
        if (lt > sale) K.stamp('EASY TO SELL', 540, 1010, 84, -0.1, enter(lt, sale, 0.22));
        [190, 420, 660, 890].forEach((x, k) => K.pawn(x, 1450, 0.8, { tone: k % 2 ? 'tan' : 'paper', fem: k % 2 === 1, mood: 'grin', p: enter(lt, 0.15 + k * 0.08), bob: Math.max(0, Math.sin(lt * 7 + k * 1.3)) * 40 }));
      } });
    cue(st, 'whoosh'); cue(st + sale + 0.05, 'stamp');
  }

  // ── 8 · so what does the science say? (ink) ─────────────────────────────
  {
    const st = cut(7), sci = Wd('science', 7) - st;
    add({ id: 'S08', at: st, dark: true, note: 'open book, THE RESEARCH pill on "science"',
      draw(lt) {
        K.headline(['SO WHAT DOES', '*SCIENCE SAY?'], 290, { p: enter(lt, 0, 0.5), size: 140, dark: true });
        K.book(540, 860, 1.3, { p: enter(lt, 0.15, 0.4), dark: true });
        K.pill('the research', 540, 1100, 40, { p: enter(lt, sci, 0.3) });
      } });
    cue(st, 'whoosh'); cue(st + sci, 'pop');
  }

  // ── 9 · a 2022 review pooled fifteen studies ────────────────────────────
  {
    const st = cut(8), pool = Wd('pooled', 8) - st, end = Le(8) - st;
    add({ id: 'S09', at: st, note: '15 study cards pop in a grid, "47,471 adults" under it',
      draw(lt) {
        K.headline(['*15 STUDIES'], 280, { p: enter(lt, 0, 0.45), size: 170 });
        K.pill('2022 review', 540, 440, 36, { p: enter(lt, 0.1), fill: C.ink, fg: C.onInk });
        for (let i = 0; i < 15; i++) {
          const r = Math.floor(i / 5), c = i % 5, at = pool + (i / 15) * Math.max(0.6, end - pool - 0.2);
          K.doc(180 + c * 180, 690 + r * 210, 1, { p: enter(lt, at, 0.3), rot: (rnd(i) - 0.5) * 0.12, mark: i === 7 });
        }
        if (lt > end - 0.1) { ctx.globalAlpha = enter(lt, end - 0.1); text('47,471 ADULTS', 540, 1360, head(90), C.ink); ctx.globalAlpha = 1; }
      } });
    cue(st, 'whoosh'); for (let i = 0; i < 15; i += 3) cue(st + pool + (i / 15) * Math.max(0.6, end - pool - 0.2), 'pop', { gain: 0.45 });
  }

  // ── 10 · the benefit kept rising, then flattened ────────────────────────
  {
    const st = cut(9), rise = Wd('rising', 9) - st, flat = Wd('flattened', 9) - st;
    const vals = [0.16, 0.46, 0.7, 0.85, 0.9, 0.92];
    add({ id: 'S10', at: st, cam: [540, 900], note: 'bars grow, the last ones level off, PLATEAU line on "flattened"',
      draw(lt) {
        K.headline(['IT RISES…'], 280, { p: enter(lt, 0, 0.45), size: 140 });
        K.headline(['*THEN FLATTENS'], 420, { p: enter(lt, flat - 0.1, 0.45), size: 140 });
        K.label('benefit ↑  (curve shape)', 140, 640, 28, C.muted, 'left');
        K.bars(140, 1330, 800, 620, vals, { labels: ['2K', '4K', '6K', '8K', '10K', '12K'], p: seg(lt, 0.1, rise + 0.9), hi: lt > flat ? new Set([3, 4, 5]) : new Set() });
        const q = enter(lt, flat, 0.5);
        if (q > 0) { ctx.save(); ctx.setLineDash([18, 14]); K.arrow(560, 1330 - 0.85 * 620 - 40, lerp(560, 960, q), 1330 - 0.92 * 620 - 40, 1, C.accent, 7); ctx.restore();
          K.label('plateau', 960, 1330 - 0.92 * 620 - 90, 30, C.accent, 'right'); }
        K.label('daily steps', 540, 1420, 26, C.muted);
      } });
    cue(st, 'whoosh'); cue(st + 0.1, 'slide', { dur: rise + 0.8 }); cue(st + flat, 'scribble');
  }

  // ── 11 · where it levels off, by age (two lines, one board; ink) ────────
  {
    const st = cut(10), a = Wd('six', 10) - st, b = Wd('eight', 11) - st, row2 = L(11) - st;
    add({ id: 'S11', at: st, dark: true, note: '60+ band 6-8K on "six"; under 60 band 8-10K on "eight"',
      draw(lt) {
        K.headline(['WHERE IT', '*LEVELS OFF'], 270, { p: enter(lt, 0, 0.5), size: 140, dark: true });
        const fmt = (v) => v ? v / 1000 + 'K' : '0';
        // row 1: 60 and over
        K.pawn(160, 850, 0.85, { tone: 'tan', dark: true, p: enter(lt, 0.15) });
        if (enter(lt, 0.2) > 0) { text('60+', 330, 640, head(80), C.paper, 'left'); K.range(330, 780, 680, 0, 14000, 6000, 8000, { p: enter(lt, a, 0.5), dark: true, ticks: [0, 6000, 8000, 14000], fmt }); }
        // row 2: under 60
        K.pawn(160, 1310, 0.85, { tone: 'paper', fem: true, dark: true, p: enter(lt, row2) });
        if (enter(lt, row2 + 0.05) > 0) { text('UNDER 60', 330, 1100, head(80), C.paper, 'left'); K.range(330, 1240, 680, 0, 14000, 8000, 10000, { p: enter(lt, b, 0.5), dark: true, ticks: [0, 8000, 10000, 14000], fmt }); }
      } });
    cue(st, 'whoosh'); cue(st + a, 'slide', { dur: 0.5 }); cue(st + row2, 'pop', { gain: 0.6 }); cue(st + b, 'slide', { dur: 0.5 });
  }

  // ── 12 · ten thousand isn't wrong, it's just marketing ──────────────────
  {
    const st = cut(12), wrong = Wd('wrong', 12) - st, mk = Wd('marketing', 12) - st;
    add({ id: 'S12', at: st, note: 'pedometer, tick on "wrong", MARKETING stamp slams on "marketing"',
      draw(lt) {
        K.headline(["NOT WRONG."], 280, { p: enter(lt, 0, 0.45), size: 150 });
        K.headline(['*JUST MARKETING.'], 430, { p: enter(lt, mk - 0.1, 0.45), size: 150 });
        K.pedometer(540, 900, 0.95, { value: '10,000', p: enter(lt, 0.05), rot: lt > mk ? 0 : Math.sin(lt * 4) * 0.03 });
        K.tick(850, 700, 1.6, enter(lt, wrong, 0.35), C.ink);
        if (lt > mk) K.stamp('MARKETING', 540, 1300, 120, -0.08, enter(lt, mk, 0.22));
      } });
    cue(st, 'whoosh'); cue(st + wrong, 'scribble'); cue(st + mk + 0.05, 'stamp');
  }

  // ── 13 · the real rule: every step counts (end card) ────────────────────
  {
    const st = cut(13), cnt = Wd('counts', 13) - st;
    add({ id: 'S13', at: st, note: 'THE REAL RULE, pawn walks the footsteps, episode list',
      draw(lt, d) {
        K.headline(['THE REAL RULE:', '*EVERY STEP COUNTS'], 280, { p: enter(lt, 0, 0.6), size: 130 });
        const walk = seg(lt, 0.2, d);
        K.footsteps(100, 760, 980, 760, 10, walk, C.tanDark);
        K.pawn(lerp(100, 900, eio(walk)), 740, 0.75, { tone: 'accent', mood: 'grin', p: enter(lt, 0.1), bob: Math.abs(Math.sin(lt * 8)) * 26 });
        K.episodes([{ ep: 'EP. 01', title: '8 hours of sleep', state: 'done' }, { ep: 'EP. 02', title: '10,000 steps', state: 'now' }, { ep: 'EP. 03', title: 'Coming next', state: 'next' }],
          110, 1090, 860, { p: seg(lt, cnt - 0.2, cnt + 1.0) });
      } });
    cue(st, 'whoosh'); cue(st + cnt, 'pop');
  }

  return { shots: S, cues: CUES };
}
