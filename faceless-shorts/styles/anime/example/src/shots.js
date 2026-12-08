// THE DOG WHO WAITED (Hachiko): the scene list, the only file that changes per video (with script.json).
// scene({ id, at, in: 'cut' | 'dissolve' | 'wipe' | 'white' | 'fade', note, draw(lt, t) }) paints the whole frame at full size.
// Start every draw with light('<preset>') so the cels shade for that scene's light. Use cam(cx, cy, z) for a camera move,
// and draw screen-fixed cards (placeCard, titleCard, yearRoll) after its restore. Keep moving things out of y 1330-1560
// (the captions) where you can. Everything is keyed to the narration: L(i), Le(i), Wd(word, line).
// Sound: cue(t, type, { gain, dur }). Types in STYLE.md (chime swell rain wind train + the shared ones).
import { W, H, ctx, clamp, lerp, eo, eio, eob, seg, enter, rnd, shake, wave, mix, rgba, light, L as LIGHT, sky, cloud, glow, sun, rays, flare,
  petals, rainFX, snowFX, motes, twinkle, focusLines, letterbox, emote, txt, titleCard, placeCard, yearRoll, akita, person, crowd, hand,
  blurLayer, bgTexture, haze, grass, houses, pole, wires, station, gate, trainCar, lampPost, cherryTree, fence, statue, bowl, newspaper, study, cityNight, cel, rectP, fillP, ellP, shadowBlob } from './core/anime.js';
import { L, Le, Wd, T } from './core/timing.js';

const cam = (cx, cy, z = 1) => { ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-cx, -cy); };
function ground(y, col, { far = null } = {}) {   // a ground plane: lit band near the horizon, darker toward the camera
  const g = ctx.createLinearGradient(0, y, 0, y + 900); g.addColorStop(0, far || mix(col, '#ffffff', 0.15)); g.addColorStop(1, mix(col, LIGHT.shadow, 0.35));
  ctx.fillStyle = g; ctx.fillRect(-W, y, W * 3, 3000);
}
const PROF = { coat: '#5b4a3c', hat: '#3d342e' };   // the professor keeps one look

export function buildShots() {
  const scenes = [], CUES = [];
  const cue = (t, type, o = {}) => CUES.push({ t: +Math.max(0, t).toFixed(3), type, ...o });
  const scene = (o) => scenes.push(o);

  // ═══ 1 · TOKYO, 1924: blue sky + title, the camera tilts down to the professor holding the puppy under a cherry tree ═══
  const tTokyo = Wd('tokyo', 0), tLittle = Wd('little', 0) - 0.12;
  scene({ id: 'S1', at: 0, in: 'cut', note: 'sky + title, tilt down: the professor holds the puppy, cherry tree',
    draw(lt, t) {
      light('day'); const tilt = eio(seg(t, 0.5, 2.9)), camY = lerp(-1150, 0, tilt);
      ctx.save(); ctx.translate(0, -camY);
      sky('day', { y0: -1400, y1: 1500 });
      sun(880, -900, 70); rays(880, -900, t, { a: 0.1 });
      cloud(300 + t * 12, -700, 620, 3); cloud(900 + t * 8, -260, 520, 7); cloud(140 + t * 10, 300, 420, 11, 'day', { a: 0.9 });
      haze(1430, 700, 0.35);
      ground(1420, '#8fbf6a');
      fence(-40, 1120, 1430, 200);
      cherryTree(860, 1520, 1.45, t);
      grass(1440, 1960, '#8fbf6a', 3, 150, t);
      bgTexture(0.6);
      shadowBlob(470, 1560, 170);
      person(470, 1560, 1.28, { ...PROF, arms: 'hold', look: 'smile', t, tilt: 0.04 * Math.sin(t * 1.3),
        between: (c) => akita(c[0] + 4, c[1] + 125, 0.74, { pose: 'puppy', t, wag: 1, mood: 'happy' }) });
      petals(t, 34, 1, { area: [-100, -1400, W + 200, 3000] });
      ctx.restore();
      titleCard(['The Dog', 'Who Waited'], 620, seg(t, 0.15, 1.1) * (1 - seg(t, 2.3, 2.7)), { sub: 'A TRUE STORY' });
      placeCard('Tokyo', '1924', (t - tTokyo + 0.1) / 0.8 * (t < tLittle - 0.3 ? 1 : 0));
    } });
  cue(0.1, 'swell', { dur: 1.0, gain: 0.7 }); cue(1.1, 'chime', { gain: 0.6 }); cue(tTokyo - 0.05, 'whoosh', { gain: 0.6 });

  // ═══ 2 · the puppy close-up: big glossy eyes, sparkles on "Hachi" ═══
  const tHachi = Wd('hachi', 0);
  scene({ id: 'S2', at: tLittle, in: 'cut', note: 'close-up: the puppy in the professor\'s hands, sparkles + heart on its name',
    draw(lt, t) {
      light('day');
      const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#ffd9e6'); g.addColorStop(1, '#ffeef2'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      for (let i = 0; i < 14; i++) glow(rnd(i) * W, rnd(i + 3) * H * 0.8, 90 + rnd(i + 5) * 120, i % 2 ? '#ffffff' : '#ffb8d0', 0.5);   // bokeh
      bgTexture(0.4);
      const z = lerp(1, 1.06, eo(seg(lt, 0, 1.4)));
      ctx.save(); ctx.translate(540, 1180); ctx.scale(z, z); ctx.translate(-540, -1180);
      cel(ellP(520, 1250, 430, 110), '#b8d8f4', { d: 26, line: true, lw: 5 });
      akita(470, 1250, 3.4, { pose: 'puppy', t, wag: 1, mood: t > tHachi ? 'happy' : 'calm', blink: lt > 0.5 && lt < 0.6, tilt: Math.sin(t * 1.7) * 0.05 });
      cel(ellP(520, 1265, 420, 95), '#9fc6ea', { d: 22, line: true, lw: 5 }); for (let i = 0; i < 7; i++) fillP(ellP(170 + i * 115, 1258 + (i % 2) * 14, 26, 12), rgba('#ffffff', 0.55));   // a soft blanket
      ctx.restore();
      if (t > tHachi) { emote('sparkle', 820, 560, (t - tHachi) / 0.4, t, 1.6); emote('heart', 280, 600, (t - tHachi - 0.15) / 0.4, t, 1.3); }
      petals(t, 16, 4, { size: 1.6 });
    } });
  cue(tHachi, 'chime', { gain: 0.8 }); cue(tHachi + 0.15, 'pop', { gain: 0.5 });

  // ═══ 3 · every evening: grown Hachi trots through an old Tokyo street at golden hour (the street scrolls past) ═══
  const t3 = L(1) - 0.15, tShib = Wd('shibuya', 1);
  scene({ id: 'S3', at: t3, in: 'wipe', note: 'golden hour: Hachi trots right, houses + poles scroll past, sun flare; SHIBUYA card',
    draw(lt, t) {
      light('golden'); const sc = lt * 260;
      sky('golden', { y0: 0, y1: 1300 }); sun(870, 640, 60, '#fff2c8'); rays(870, 640, t, { a: 0.14, dir: Math.PI * 0.75, spread: 1.6 });
      cloud(200 - sc * 0.05, 360, 520, 5, 'golden', { rim: '#ffe0a0' }); cloud(760 - sc * 0.05, 230, 380, 9, 'golden', { rim: '#ffe0a0' });
      haze(1300, 600, 0.4);
      ground(1300, '#b48a6a', { far: '#e8b88a' });
      houses(-260 - (sc * 0.55) % 1400, 1300, t, { n: 7, seed: 2, scale: 0.9 });
      const tops = []; for (let i = -1; i < 4; i++) tops.push(pole(((i * 620 - sc) % 2480 + 2480) % 2480 - 600, 1420, 1250));
      tops.sort((a, b) => a[0] - b[0]); wires(tops, 90);
      bgTexture(0.55);
      // long golden shadows on the road
      ctx.save(); ctx.globalAlpha = 0.22; fillP(ellP(320, 1452, 260, 18), LIGHT.shadow); ctx.restore();
      akita(470, 1450, 1.25, { pose: 'trot', phase: lt * 10, t, wag: 0.6, mood: 'happy' });
      flare(870, 640, 0.9);
      placeCard('Shibuya Station', 'every evening', (t - tShib + 0.1) / 0.8);
    } });
  cue(t3, 'whoosh', { gain: 0.6 }); cue(t3 + 0.2, 'wind', { dur: 3.2, gain: 0.5 });

  // ═══ 4 · the station at dusk: Hachi waits by the gate, the train pulls in, the professor walks out, Hachi jumps up ═══
  const t4 = L(2) - 0.12, tTrain = Wd('train', 2), tOut = Wd('came', 2), t5 = Wd('may', 3) - 0.3;
  scene({ id: 'S4', at: t4, in: 'dissolve', note: 'dusk station: Hachi sits at the gate; the train pulls in; the professor walks out; joy',
    draw(lt, t) {
      light('dusk');
      sky('dusk', { y0: 0, y1: 1250 }); cloud(250, 420, 560, 13, 'dusk', { rim: '#ffc0a0' }); cloud(860, 260, 420, 17, 'dusk', { rim: '#ffc0a0' });
      haze(1250, 520, 0.3);
      ground(1250, '#7a6a7a');
      const tx = lerp(1150, 610, eo(seg(t, tTrain - 0.8, tTrain + 0.15)));
      fillP(rectP(-50, 1150, W + 100, 16), '#3a3446'); trainCar(tx, 1160, 0.62, { glowK: 0.8 });
      station(400, 1260, 0.8, { glowK: 0.75, clock: 6.1 });
      gate(560, 1330, 1.0); bgTexture(0.55);
      const reunion = t > tOut, walk = seg(t, tOut, tOut + 0.6);
      // the professor walks out, then kneels and strokes Hachi's head
      const kneel = eio(seg(t, tOut + 0.5, tOut + 0.85)), px = lerp(620, 540, eo(walk));
      if (reunion) { shadowBlob(px, 1430, 70); person(px, 1430, 0.78, { ...PROF, flip: true, t, walk: walk < 1 ? lt * 7 : null, kneel,
        arms: walk < 1 ? undefined : kneel > 0.5 ? 'pet' : 'reach', nod: 0.12 * kneel, look: 'happy' }); }
      // Hachi: a crouch (anticipation), then joyful hops with a squash on each landing and a stretch in the air
      const up = t > tOut + 0.25, env = 1 - seg(t, tOut + 0.6, tOut + 1.2), h = up ? Math.abs(Math.sin((t - tOut - 0.25) * 9)) : 0, hop = h * 18 * env;
      const squash = up ? env * (0.1 * (1 - h) ** 4 - 0.05 * h) : 0.09 * eo(seg(t, tOut, tOut + 0.25));
      shadowBlob(210, 1512, 120 - hop * 1.5);
      akita(210, 1510 - hop, 1.0, { pose: up ? 'stand' : 'sit', t, squash, wag: up ? 1 : 0.15, mood: up ? 'happy' : 'calm', look: up ? 1 : 0 });
      if (up) emote('joy', 300, 1140, (t - tOut - 0.25) / 0.4, t, 1.2);
      petals(t, 10, 7, { a: 0.7 });
    } });
  cue(tTrain - 0.8, 'train', { dur: 2.2, gain: 0.8 }); cue(tOut + 0.25, 'pop', { gain: 0.5 }); cue(tOut + 0.3, 'chime', { gain: 0.5 });

  // ═══ 5 · May 1925: grey evening, the crowd streams out of the gate and thins out; Hachi waits; no professor ═══
  const tMay = Wd('may', 3), tDidnt = Wd("didn't", 3), t6 = Wd('come', 3) - 0.08;
  scene({ id: 'S5', at: t5, in: 'fade', note: 'overcast: crowds pour out, thin to nobody; Hachi keeps looking; MAY 1925 card; slow push-in',
    draw(lt, t) {
      light('overcast');
      ctx.save(); const z = lerp(1, 1.18, eio(seg(t, t5, t6 + 0.2))); cam(lerp(540, 380, eio(seg(t, t5, t6 + 0.2))), 1150, z);
      sky('overcast', { y0: 0, y1: 1250 }); cloud(300, 500, 700, 21, 'overcast'); cloud(900, 380, 560, 23, 'overcast');
      haze(1250, 520, 0.3);
      ground(1250, '#7d8290');
      fillP(rectP(-50, 1150, W + 100, 16), '#4a4c5a');
      station(400, 1260, 0.8, { glowK: 0.25, clock: 6.5 });
      gate(560, 1330, 1.0); bgTexture(0.55);
      const left = 1 - seg(t, tMay, tDidnt);   // the crowd thins
      ctx.save(); ctx.beginPath(); ctx.rect(-400, 0, W + 800, H); ctx.clip();
      crowd(t, 1420, 0.62, { n: Math.round(12 * left), speed: 170, dir: 1, col: '#4a5068', seed: 4, blur: 6 });
      ctx.restore();
      shadowBlob(210, 1512, 120);
      const turn = 0.55 * eio(seg(t, tDidnt - 0.3, tDidnt + 0.3));   // on "didn't": he turns and looks at us
      akita(210, 1510, 1.0, { pose: 'sit', t, turn, look: turn > 0.2 ? 0 : Math.sin(t * 1.3) > 0 ? 1 : -0.5, tilt: 0.04 * Math.sin(t) });
      ctx.restore();
      placeCard('May 1925', '', (t - tMay + 0.1) / 0.8);
    } });
  cue(t5 + 0.3, 'wind', { dur: 3, gain: 0.5 });

  // ═══ 6 · the eye shot: cinema bars, Hachi's eye fills the frame, looking for him ═══
  const t7 = L(4) - 0.1;
  scene({ id: 'S6', at: t6, in: 'cut', note: 'eye shot (letterbox): Hachi\'s eye searching, ears up',
    draw(lt, t) {
      light('overcast');
      blurLayer(7, () => { sky('overcast'); station(700, 1500, 1.6, { glowK: 0.2 }); for (let i = 0; i < 8; i++) glow(rnd(i + 30) * W, 500 + rnd(i + 40) * 900, 160, '#e8ecf4', 0.35); });
      akita(-324, 3120, 7.2, { pose: 'sit', t, look: lerp(-1, 1, 0.5 + 0.5 * Math.sin(lt * 4)), tilt: -0.05 });
      letterbox(seg(lt, 0, 0.2), 520);
    } });
  cue(t6, 'whoosh', { gain: 0.4 });

  // ═══ 7 · "he had died suddenly, at work": the empty desk, hat and glasses; rain starts; the light goes ═══
  const tSud = Wd('suddenly', 4), t8 = L(5) - 0.15;
  scene({ id: 'S7', at: t7, in: 'fade', note: 'quiet study: hat + glasses on the desk, rain on the window, the light dims; one petal falls',
    draw(lt, t) {
      light('study');
      ctx.save(); const z = lerp(1, 1.08, seg(lt, 0, 2.2)); ctx.translate(540, 1000); ctx.scale(z, z); ctx.translate(-540, -1000);
      study(t, { rainK: seg(t, tSud - 0.3, tSud + 0.8), dim: seg(t, tSud, tSud + 1.2) * 0.7 });
      bgTexture(0.55);
      ctx.restore();
      const pp = seg(t, tSud - 0.2, t8); if (pp > 0 && pp < 1) petals(t, 1, 9, { area: [700, 300, 200, 900], fall: 340, size: 1.6 });
    } });
  cue(t7 + 0.1, 'rain', { dur: 2.2, gain: 0.7 }); cue(tSud, 'chime', { gain: 0.35 });

  // ═══ 8 · "Hachi didn't know": a close-up head tilt + "?" ═══
  const tKnow = Wd('know', 5), t9 = Wd('so', 5) - 0.12;
  scene({ id: 'S8', at: t8, in: 'dissolve', note: 'close-up: Hachi tilts his head, "?"',
    draw(lt, t) {
      light('dusk');
      const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#5a4a8a'); g.addColorStop(0.6, '#d8889a'); g.addColorStop(1, '#ffb88a'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      blurLayer(8, () => { station(760, 1500, 1.4, { glowK: 0.8 }); for (let i = 0; i < 10; i++) glow(rnd(i + 60) * W, rnd(i + 70) * 1200, 120, '#ffd8b0', 0.4); });
      bgTexture(0.4);
      const tilt = lerp(0, 0.32, eob(seg(t, tKnow - 0.2, tKnow + 0.2)));
      akita(120, 2050, 3.6, { pose: 'sit', t, tilt, turn: tilt * 1.2 });
      emote('?', 820, 520, (t - tKnow) / 0.4, t, 1.4);
    } });
  cue(tKnow, 'pop', { gain: 0.5 });

  // ═══ 9 · night: Hachi trots back to the lamp-lit gate and sits down to wait ═══
  const tWait = Wd('wait', 5), t10 = L(6) - 0.12;
  scene({ id: 'S9', at: t9, in: 'wipe', note: 'night: stars, the lamp; Hachi trots in from the left and sits by the gate on "wait"',
    draw(lt, t) {
      light('lamp');
      sky('night', { y0: 0, y1: 1250, t }); glow(820, 300, 160, '#e8eeff', 0.5); fillP(ellP(820, 300, 50, 50), '#f4f6ff');
      haze(1250, 520, 0.3);
      ground(1250, '#3a3e5e');
      station(400, 1260, 0.8, { glowK: 1, clock: 9.3 });
      gate(560, 1330, 1.0); bgTexture(0.55);
      lampPost(760, 1460, 820, 1);
      const k = seg(t, t9, tWait - 0.15), x = lerp(-180, 230, eo(k)), sitting = t > tWait - 0.15;
      shadowBlob(x, 1512, 120);
      akita(x, 1510, 1.0, { pose: sitting ? 'sit' : 'trot', phase: lt * 10, t, look: sitting ? 0.5 : 0, squash: sitting ? 0.08 * (1 - eo(seg(t, tWait - 0.15, tWait + 0.25))) : 0 });
      motes(t, 14, 3, { area: [500, 600, 560, 900], col: '#ffe0a0', a: 0.5 });
    } });
  cue(t9, 'whoosh', { gain: 0.5 }); cue(tWait - 0.1, 'thud', { gain: 0.25 });

  // ═══ 10 · the seasons: the same spot through rain, snow, cherry blossom, ten years; the year rolls 1925 → 1935; Hachi grows old ═══
  const tNext = Wd('next', 6), tRain = Wd('rain', 6), tSnow = Wd('snow', 6), tCherry = Wd('cherry', 6), tTen = Wd('ten', 6), t11 = L(7) + 0.02;
  const SEASONS = [[t10, 'dusk'], [tRain - 0.3, 'rain'], [tSnow - 0.3, 'snow'], [tCherry - 0.3, 'day'], [tTen - 0.3, 'golden']];
  scene({ id: 'S10', at: t10, in: 'dissolve', note: 'seasons montage: dusk → rain → snow → blossom → golden; 1925 → 1935; Hachi ages',
    draw(lt, t) {
      let si = 0; SEASONS.forEach(([ts], i) => { if (t >= ts) si = i; });
      const [ts, name] = SEASONS[si]; light(name);
      const skyName = name === 'day' ? 'day' : name;
      sky(skyName, { y0: 0, y1: 1250, t });
      if (name === 'golden') { sun(860, 760, 60); rays(860, 760, t, { a: 0.14, dir: Math.PI * 0.8, spread: 1.4 }); }
      cloud(260, 520, 640, 31 + si, skyName); cloud(880, 330, 460, 37 + si, skyName);
      haze(1250, 520, 0.3);
      ground(1250, name === 'snow' ? '#e8eef8' : name === 'rain' ? '#4a5066' : name === 'day' ? '#9cc07a' : '#8a7070');
      station(400, 1260, 0.8, { glowK: name === 'day' ? 0 : name === 'snow' ? 0.4 : 0.7, clock: 6.2 });
      if (name === 'snow') { fillP(rectP(-80, 940, 1000, 14), '#ffffff'); }
      gate(560, 1330, 1.0); bgTexture(0.55);
      if (name === 'day') { cherryTree(900, 1300, 1.2, t); grass(1260, 1900, '#9cc07a', 5, 110, t); }
      bgTexture(0.55);
      if (name === 'rain') { ctx.save(); ctx.globalAlpha = 0.35; fillP(ellP(300, 1540, 360, 26), '#8a98c0'); ctx.restore(); }
      const age = seg(t, tRain, tTen);
      shadowBlob(210, 1512, 120);
      akita(210, 1510, 1.0, { pose: 'sit', t, age, snow: name === 'snow' ? 1 : 0, mood: name === 'rain' ? 'sad' : 'calm', look: 0.6 });
      if (name === 'rain') rainFX(t, 1);
      if (name === 'snow') snowFX(t, 1);
      if (name === 'day') petals(t, 50, 11, {});
      if (name === 'golden') flare(860, 760, 0.8);
      // a quick flash at each change of season
      const f = 1 - seg(t, ts, ts + 0.18); if (si > 0 && f > 0) { ctx.fillStyle = rgba('#ffffff', 0.7 * f); ctx.fillRect(0, 0, W, H); }
      yearRoll(1925, 1935, seg(t, tNext, tTen + 0.3), 540, 330, 170);
      if (t > tTen) txt('almost ten years', 540, 470, 60, '#ffffff', { weight: 600, stroke: '#1d1a3a', sw: 12, a: seg(t, tTen, tTen + 0.3) });
    } });
  for (const [ts] of SEASONS.slice(1)) cue(ts, 'whoosh', { gain: 0.45 });
  cue(tRain - 0.3, 'rain', { dur: 0.75, gain: 0.8 }); cue(tSnow - 0.3, 'wind', { dur: 0.75, gain: 0.6 }); cue(tCherry - 0.3, 'sparkle', { gain: 0.4 });
  for (let y = 1; y <= 10; y++) cue(lerp(tNext, tTen + 0.3, y / 10) - 0.02, 'tock', { gain: 0.35 });

  // ═══ 11 · commuters bring food: a hand sets down a bowl of rice balls; old Hachi looks up, a heart ═══
  const tBring = Wd('bringing', 7), tFood = Wd('food', 7), t12 = Wd('newspaper', 7) - 0.3;
  scene({ id: 'S11', at: t11, in: 'dissolve', note: 'warm evening close: old Hachi lying, a hand sets down a bowl of rice balls; heart',
    draw(lt, t) {
      light('golden');
      const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#c9906a'); g.addColorStop(0.55, '#e8b080'); g.addColorStop(1, '#a87a5a'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      blurLayer(5, () => {
        cel(rectP(-20, 300, W + 40, 920), '#8a6248', { d: 0, rim: 0 }); for (let i = 0; i < 12; i++) fillP(rectP(i * 96, 300, 6, 920), rgba('#4a3020', 0.4));
        ctx.save(); ctx.globalAlpha = 0.55; crowd(t, 1180, 1.2, { n: 5, speed: 160, dir: -1, col: '#5a3e40', seed: 8, blur: 8 }); ctx.restore();
      });
      ground(1180, '#b08868');
      bgTexture(0.5);
      const k = seg(t, tBring - 0.4, tFood), bx = lerp(1100, 800, eo(k)), by = lerp(800, 1230, eo(k));
      shadowBlob(380, 1240, 260, 30);
      akita(360, 1240, 1.55, { pose: 'lie', t, age: 1, tilt: t > tFood ? -0.12 : 0, wag: t > tFood ? 0.8 : 0, look: t > tFood ? 1 : 0, mood: t > tFood + 0.2 ? 'happy' : 'calm' });
      bowl(bx, by, 1.2);
      if (k < 1) hand(bx + 120, by - 70, 1.0, 2.9, { sleeve: '#4a5a7a' });
      else hand(lerp(920, 1300, seg(t, tFood, tFood + 0.5)), lerp(1160, 900, seg(t, tFood, tFood + 0.5)), 1.0, 2.9, { sleeve: '#4a5a7a' });
      if (t > tFood) emote('heart', 640, 720, (t - tFood) / 0.4, t, 1.2);
    } });
  cue(tFood - 0.05, 'plop', { gain: 0.5 }); cue(tFood + 0.1, 'pop', { gain: 0.45 });

  // ═══ 12 · the newspaper spins in on concentration lines and lands ═══
  const tLand = t12 + 0.7, t13 = L(8) - 0.12;
  scene({ id: 'S12', at: t12, in: 'white', note: 'the anime newspaper spin: it lands on "told", concentration lines',
    draw(lt, t) {
      light('day');
      const g = ctx.createRadialGradient(540, 900, 50, 540, 900, 1200); g.addColorStop(0, '#fff4d0'); g.addColorStop(1, '#ffb070'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      bgTexture(0.4);
      focusLines(540, 900, t, { col: '#ffffff', a: 0.75, r0: 520 });
      const sh = shake(t, tLand, 14, 0.3);
      newspaper(540 + sh, 880, lerp(1, 1.05, seg(t, tLand, t13)), seg(t, t12, tLand), { t });
    } });
  cue(t12 - 0.1, 'swell', { dur: 0.5, gain: 0.5 }); cue(tLand, 'slam', { gain: 0.7 });

  // ═══ 13 · 1934: the statue is unveiled (the cloth falls on "statue"), then the camera finds old Hachi beside it ═══
  const t1934 = Wd('thirty', 8), tStat = Wd('statue', 8), tThere = Wd('there', 8), t14 = L(9) - 0.15;
  scene({ id: 'S13', at: t13, in: 'wipe', note: '1934: the cloth falls off the bronze statue (glints, petals); pull back to old Hachi beside it',
    draw(lt, t) {
      light('day');
      const k = eio(seg(t, tThere - 0.4, tThere + 0.5));
      ctx.save(); cam(lerp(500, 600, k), lerp(980, 1050, k), lerp(1.22, 0.92, k));
      sky('day', { y0: -400, y1: 1400 }); cloud(200, 300, 620, 41); cloud(960, 120, 480, 43);
      haze(1350, 600, 0.3);
      ground(1350, '#9cc07a');
      cherryTree(-60, 1400, 1.4, t); cherryTree(1180, 1400, 1.3, t + 2);
      grass(1360, 2000, '#9cc07a', 7, 130, t);
      ctx.save(); ctx.globalAlpha = 0.9; crowd(t * 0.15, 1400, 0.72, { n: 9, speed: 50, dir: 1, col: '#3a4466', seed: 12, span: 1700 }); ctx.restore();
      bgTexture(0.5);
      const cover = 1 - eo(seg(t, tStat, tStat + 0.45));
      statue(520, 1500, 1.0, t, { cover, glint: t > tStat ? t - tStat : 0 });
      shadowBlob(880, 1512, 110);
      akita(880, 1510, 0.92, { pose: 'sit', t, age: 1, flip: true, look: 1 });
      if (t > tStat) petals(t, 40, 13, { area: [-200, -200, W + 400, 1800] });
      ctx.restore();
      placeCard('Shibuya', '1934', (t - t1934 + 0.1) / 0.8);
      if (t > tStat && t < tStat + 0.25) { ctx.fillStyle = rgba('#ffffff', 0.6 * (1 - (t - tStat) / 0.25)); ctx.fillRect(0, 0, W, H); }
    } });
  cue(t13, 'whoosh', { gain: 0.5 }); cue(tStat - 0.9, 'swell', { dur: 0.9, gain: 0.7 }); cue(tStat, 'sparkle', { gain: 0.8 }); cue(tThere - 0.2, 'chime', { gain: 0.5 });

  // ═══ 14 · today: Shibuya at night, neon and crowds, the statue still there ═══
  const tToday = Wd('today', 9), t15 = L(10) - 0.12;
  scene({ id: 'S14', at: t14, in: 'white', note: 'today: neon Shibuya at night, crowds across the crossing, the statue in front',
    draw(lt, t) {
      light('night');
      ctx.save(); const z = lerp(1.08, 1, eo(seg(lt, 0, 3.5))); ctx.translate(540, 1100); ctx.scale(z, z); ctx.translate(-540, -1100);
      cityNight(t, { ground: 1250, pan: -lt * 20 });
      bgTexture(0.45);
      crowd(t, 1330, 0.5, { n: 16, speed: 220, dir: 1, col: '#0e1024', seed: 21, kinds: [3, 3, 1, 3], blur: 7 });
      crowd(t, 1290, 0.42, { n: 12, speed: 200, dir: -1, col: '#1a1c36', seed: 25, kinds: [3, 1, 3], blur: 6 });
      statue(300, 1790, 0.9, t, { glint: (lt * 0.5) % 1 });
      ctx.restore();
      placeCard('Shibuya', 'today', (t - tToday + 0.1) / 0.8);
    } });
  cue(t14 + 0.1, 'swell', { dur: 0.6, gain: 0.4 });

  // ═══ 15 · the ending: under a sunset sky, the professor and Hachi walk together; tilt up to the clouds; the dates ═══
  const tEnd = Le(10) + 0.2;
  scene({ id: 'S15', at: t15, in: 'dissolve', note: 'sunset: the professor and young Hachi walk together, petals, flare; tilt up; "Hachiko 1923-1935"',
    draw(lt, t) {
      light('golden'); const up = eio(seg(t, tEnd, tEnd + 1.6)), sc = lt * 70;
      ctx.save(); ctx.translate(0, up * 700);
      sky('golden', { y0: -900, y1: 1350 }); sun(560, 980, 80); rays(560, 980, t, { a: 0.16, dir: -Math.PI / 2, spread: 3.2, n: 14 });
      cloud(240, 300, 680, 51, 'golden', { rim: '#ffe6b0' }); cloud(900, 100, 520, 53, 'golden', { rim: '#ffe6b0' }); cloud(520, -420, 600, 57, 'golden', { rim: '#ffe6b0' });
      haze(1350, 600, 0.35);
      ground(1350, '#a08060', { far: '#f0c090' });
      blurLayer(2, () => houses(-200 - sc * 0.4, 1350, t, { n: 6, seed: 9, scale: 0.55, glowK: 0.6 }));
      haze(1350, 260, 0.3);
      bgTexture(0.5);
      fillP(rectP(-W, 1350, W * 3, 20), rgba('#ffe0a0', 0.4));
      shadowBlob(420, 1452, 90); shadowBlob(700, 1452, 110);
      person(420, 1450, 0.92, { ...PROF, t, walk: lt * 6, look: 'happy' });
      akita(690, 1450, 0.82, { pose: 'trot', phase: lt * 6 + 1, t, wag: 1, mood: 'happy', look: -1 });
      petals(t, 30, 17, { area: [-200, -1000, W + 400, 2600] });
      flare(560, 980, 0.8);
      ctx.restore();
      const p = seg(t, tEnd + 0.6, tEnd + 1.4);
      if (p > 0) { txt('Hachiko', 540, 860, 130, '#ffffff', { weight: 700, stroke: '#2a1d48', sw: 20, a: p, shadow: 8 }); txt('1923 – 1935', 540, 990, 64, '#ffe9a8', { weight: 600, stroke: '#2a1d48', sw: 12, a: p, spacing: 6 }); }
    } });
  cue(t15, 'swell', { dur: 0.6, gain: 0.3 }); cue(tEnd + 0.6, 'chime', { gain: 0.6 });

  void T;
  return { scenes, cues: CUES };
}
