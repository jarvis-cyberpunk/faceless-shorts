
import { X, W, H, ctx, clamp, lerp, eio, prog, theme, sky, land, rails, platform, hut, nameboard, lamp, poles, snow, finish, glint, speedLines, chrome, setLight } from './core/kit.js';
import { personFront, LOOKS } from './core/people.js';
import { personTurn } from './core/turn.js';

export function drawTest(panel, t = 2.3) { X.setTransform(1, 0, 0, 1, 0, 0); X.globalAlpha = 1; X.filter = 'none';
  if (panel === 1) { // the girl, front view, waving on the platform at dusk
theme('dusk'); setLight(1, '#ffc27a'); sky('dusk'); land('dusk', 1120); poles(1300, [140, 620, 1100], 480); rails(1430); platform(40, 1120, 1470, 90);
lamp(660, 1448); nameboard(250, 1446); hut(790, 1452, 1);
personFront(480, 1452, .52, t, LOOKS.girl, { mood: 'smile', wave: 1, breath: true, wind: 10 });
snow(t, .7, 30, 1);
finish(t);
  } else if (panel === 5) { // motion test: arc shot round her → head turn + wave → profile walk → spin
const ease = (k) => eio(clamp(k));
let cam = 0, yaw = 0, head = null, walk = false, wave = 0, px = 540, scroll = 0, mood = 'calm';
if (t < 5) cam = lerp(-70, 70, ease(t / 5));
else if (t < 8) { cam = 70; head = lerp(-70, -15, ease((t - 5) / .6)); wave = t > 5.8 ? 1 : 0; mood = 'smile'; }
else if (t < 12) { cam = 0; yaw = 90; walk = true; scroll = (t - 8) * 260; mood = 'calm'; }
else { cam = 0; yaw = (t - 12) * 180; mood = 'smile'; }
const sh = (k) => -cam * k - scroll * k / 6;      // parallax: far layers move less
theme('dusk'); setLight(1, '#ffc27a');
X.save(); X.translate(540, 960); X.scale(1.25, 1.25); X.translate(-540 + clamp(sh(1.2), -120, 120), -960); sky('dusk'); X.restore();
X.save(); X.translate(540, 1120); X.scale(1.3, 1.3); X.translate(-540 + clamp(sh(1.8), -150, 150), -1120); land('dusk', 1120); X.restore();
X.save(); X.translate(((sh(8) + scroll) % 480 + 480) % 480 - 480, 0); poles(1300, [140, 620, 1100, 1580, 2060], 480); X.restore();
X.save(); X.translate(sh(9), 0); rails(1430); X.restore();
X.save(); X.translate(sh(11), 0); platform(-2000, 3000, 1470, 90); X.restore();
X.save(); X.translate(sh(12), 0); lamp(200, 1448); nameboard(900, 1446); hut(1300, 1452, 1); X.restore();
personTurn(px, 1452, .52, t, LOOKS.girl, { yaw: yaw - cam, headYaw: head ?? undefined, walk, wave, mood, breath: true, blink: true, wind: 8 });
snow(t, .6, 30, 1); finish(t);
X.font = '700 44px Fredoka'; X.fillStyle = '#fff'; X.strokeStyle = '#1e1236'; X.lineWidth = 8; X.textAlign = 'center';
const lab = t < 5 ? 'camera arcs round her' : t < 8 ? 'head turns, waves' : t < 12 ? 'profile walk, camera tracks' : 'full turn';
X.strokeText(lab, 540, 1700); X.fillText(lab, 540, 1700);
  } else if (panel === 6) { // the cast turnaround: 4 people x 4 yaws
X.save(); const bg = X.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#2a1a58'); bg.addColorStop(1, '#6a3a7a'); X.fillStyle = bg; X.fillRect(0, 0, W, H);
const cast = [[LOOKS.boy, 'smile'], [LOOKS.mother, 'calm'], [LOOKS.oldman, 'smile'], [LOOKS.girl, 'calm']], Y = [0, 45, 90, 180];
cast.forEach(([L, mood], r) => Y.forEach((yaw, i) => { const cx = 140 + i * 265, fy = 440 + r * 470;
  personTurn(cx, fy, .3, t, L, { yaw, mood, cane: L.old ? 'L' : null }); }));
Y.forEach((yaw, i) => { X.font = '700 40px Fredoka'; X.fillStyle = '#fff'; X.textAlign = 'center'; X.fillText(yaw + '°', 140 + i * 265, 1880); });
X.restore();
  } else if (panel === 7) { // the cast's heads at 0 / 45 / 90 / 160
X.save(); X.fillStyle = '#3a2a6a'; X.fillRect(0, 0, W, H);
const cast = [[LOOKS.boy, 'shock', '#ffe08a'], [LOOKS.mother, 'smile', '#c8f0d8'], [LOOKS.oldman, 'calm', '#e0d0ff']], Y = [0, 45, 90, 160];
cast.forEach(([L, mood, col], r) => Y.forEach((yaw, i) => { const x = 10 + i * 268, y = 20 + r * 630, w = 258, h = 610;
  X.save(); X.beginPath(); X.roundRect(x, y, w, h, 20); X.clip(); X.fillStyle = col; X.fillRect(x, y, w, h);
  personTurn(x + w / 2, y + 300 + 1196 * 1.05, 1.05, t, L, { yaw, mood: i === 3 ? 'calm' : mood }); X.restore();
  X.font = '700 32px Fredoka'; X.fillStyle = '#1e1236'; X.fillText(yaw + '°', x + 16, y + h - 18); }));
X.restore();
  } else if (panel === 3) { // turnaround: Yuki at 8 yaws, full body, model-sheet card
X.save(); const bg = X.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#2a1a58'); bg.addColorStop(1, '#6a3a7a'); X.fillStyle = bg; X.fillRect(0, 0, W, H);
const Y = [0, 45, 90, 135, 180, -135, -90, -45];
Y.forEach((yaw, i) => { const cx = 140 + (i % 4) * 265, fy = 880 + Math.floor(i / 4) * 900;
  X.fillStyle = 'rgba(255,255,255,.08)'; X.beginPath(); X.ellipse(cx, fy, 110, 22, 0, 0, Math.PI * 2); X.fill();
  personTurn(cx, fy, .55, t, LOOKS.girl, { yaw, mood: 'smile', blink: false });
  X.font = '700 40px Fredoka'; X.fillStyle = '#fff'; X.textAlign = 'center'; X.fillText(yaw + '°', cx, fy + 70); });
X.restore();
  } else if (panel === 4) { // heads: close busts at 6 yaws
X.save(); const bg = X.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#ffb3c8'); bg.addColorStop(1, '#7a5ac8'); X.fillStyle = bg; X.fillRect(0, 0, W, H);
const Y = [0, 30, 60, 90, 135, 180], moods = ['smile', 'calm', 'laugh', 'determined', 'calm', 'calm'];
Y.forEach((yaw, i) => { const x = 30 + (i % 2) * 520, y = 40 + Math.floor(i / 2) * 620, w = 500, h = 600;
  X.save(); X.beginPath(); X.roundRect(x, y, w, h, 26); X.clip(); X.fillStyle = i % 2 ? '#9fc0ff' : '#ffd0a0'; X.fillRect(x, y, w, h);
  personTurn(x + w / 2, y + 290 + 1196 * 1.45, 1.45, t, LOOKS.girl, { yaw, mood: moods[i], wind: 6 }); X.restore();
  X.strokeStyle = '#fff'; X.lineWidth = 6; X.beginPath(); X.roundRect(x, y, w, h, 26); X.stroke();
  X.font = '700 36px Fredoka'; X.fillStyle = '#fff'; X.strokeStyle = '#1e1236'; X.lineWidth = 8; X.strokeText(yaw + '°', x + 24, y + h - 26); X.fillText(yaw + '°', x + 24, y + h - 26); });
X.restore();
  } else { // expression sheet (busts on 80s eyecatch cards)
X.save();
const bg = X.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#1a1048'); bg.addColorStop(1, '#4a2268'); X.fillStyle = bg; X.fillRect(0, 0, W, H);
const cards = [
  [LOOKS.girl, 'laugh', 'laugh', '#ffb3c8', '#ff6fa0'], [LOOKS.girl, 'cry', 'cry', '#9fc0ff', '#4a5fbf'],
  [LOOKS.boy, 'shock', 'shock', '#ffe08a', '#ff9a4a'], [LOOKS.boy, 'determined', 'determined', '#ff8a8a', '#c02a4a'],
  [LOOKS.mother, 'smile', 'smile', '#c8f0d8', '#4aa07a'], [LOOKS.oldman, 'calm', 'calm', '#e0d0ff', '#7a5ac8']];
cards.forEach(([L, mood, label, c1, c2], i) => {
  const x = 30 + (i % 2) * 520, y = 40 + Math.floor(i / 2) * 620, w = 500, h = 600;
  X.save(); X.beginPath(); X.roundRect(x, y, w, h, 26); X.clip();
  const g = X.createRadialGradient(x + w / 2, y + h * .45, 30, x + w / 2, y + h * .45, 460); g.addColorStop(0, c1); g.addColorStop(1, c2); X.fillStyle = g; X.fillRect(x, y, w, h);
  if (mood === 'shock' || mood === 'determined') speedLines(x + w / 2, y + 260, .5, '#fff', 60);
  if (mood === 'cry') { X.strokeStyle = 'rgba(230,240,255,.5)'; X.lineWidth = 2; for (let k = 0; k < 60; k++) { const rx = x + ((k * 97) % w), ry = y + ((k * 61) % h); X.beginPath(); X.moveTo(rx, ry); X.lineTo(rx - 6, ry + 30); X.stroke(); } }
  personFront(x + w / 2, y + 290 + 1196 * 1.45, 1.45, t + i * .3, L, { mood, wind: mood === 'shock' ? 20 : 6, blush: mood === 'laugh' });
  X.restore();
  X.strokeStyle = '#fff'; X.lineWidth = 6; X.beginPath(); X.roundRect(x, y, w, h, 26); X.stroke();
  X.font = '700 36px Fredoka'; X.fillStyle = '#fff'; X.strokeStyle = '#1e1236'; X.lineWidth = 8; X.strokeText(label, x + 24, y + h - 26); X.fillText(label, x + 24, y + h - 26);
});
X.restore();
  }
}
