"""Whiteboard soundtrack: narration + soft procedural sound effects + a quiet music bed, all made here with numpy.
No samples, no AI audio, no downloads.

  python3 tools/mix.py [project=.]          → data/mix.wav (48 kHz stereo)

Reads data/cues.json (node tools/capture.mjs cues), data/narration.wav if it exists (voice.py or words.py --audio),
and script.json "music": "bed" (the procedural score, default) · "none" · "audio/your-track.mp3" (your own royalty-free
track, any format ffmpeg reads). The music ducks under the voice.

Sound rules (STYLE.md): every effect is soft and rounded, nothing above ~5 kHz, no ticks / hats / glitches / beeps.
Cue types: whoosh slide pop plop gulp boing bubbles sizzle sparkle thud slam tock zip alarm stamp scribble  (+ gain, dur)
Whiteboard adds: draw (dur) = the marker on the board while a drawing draws itself · erase (dur) = the eraser wiping the board
"""
import json, subprocess, sys
from pathlib import Path
import numpy as np
from scipy import signal
from scipy.io import wavfile

P = Path(sys.argv[1] if len(sys.argv) > 1 else '.')
SR = 48000
rng = np.random.default_rng(11)
cj = json.loads((P / 'data/cues.json').read_text())
script = json.loads((P / 'script.json').read_text(encoding='utf-8'))
DUR = float(cj['duration'])
N = int(DUR * SR) + SR // 10


def lp(x, f, o=2): b, a = signal.butter(o, min(f, SR / 2 - 100) / (SR / 2), 'low'); return signal.lfilter(b, a, x)
def hp(x, f, o=2): b, a = signal.butter(o, f / (SR / 2), 'high'); return signal.lfilter(b, a, x)
def bp(x, f0, f1, o=2): b, a = signal.butter(o, [f0 / (SR / 2), f1 / (SR / 2)], 'band'); return signal.lfilter(b, a, x)
def db(x): return 10 ** (x / 20)
def tt(d): return np.arange(int(d * SR)) / SR
def env(n, a=0.005, r=None):
    """attack a seconds then exponential release over the rest"""
    e = np.ones(n); na = max(1, int(a * SR)); e[:na] = np.linspace(0, 1, na)
    rest = n - na; e[na:] = np.exp(-np.linspace(0, r or 5, rest)) if rest > 0 else 1; return e
def sweep(f0, f1, d, shape='exp'):
    t = tt(d); f = f0 * (f1 / f0) ** (t / d) if shape == 'exp' else f0 + (f1 - f0) * t / d
    return np.sin(2 * np.pi * np.cumsum(f) / SR)
def noise(d): return rng.standard_normal(int(d * SR))


# ---------- the effects ----------
def whoosh(d=0.38, **_):
    n = noise(d); lo, hi = lp(n, 500), lp(n, 2200)
    k = np.sin(np.pi * np.linspace(0, 1, len(n))); x = (lo * (1 - k) + hi * k) * k ** 1.5
    return x / (np.abs(x).max() + 1e-9) * 0.5
def slide(d=1.0, **_):
    n = lp(noise(d), 700); e = np.sin(np.pi * np.linspace(0, 1, len(n))) ** 2
    return n / (np.abs(n).max() + 1e-9) * e * 0.35 + sweep(260, 120, d) * e * 0.08
def pop(**_): x = sweep(560, 240, 0.11) * env(int(0.11 * SR), 0.002, 6); return lp(x, 3000) * 0.7
def plop(**_): x = sweep(700, 180, 0.14) * env(int(0.14 * SR), 0.002, 5); return lp(x, 2500) * 0.6
def gulp(**_):
    a = sweep(320, 140, 0.16) * env(int(0.16 * SR), 0.01, 4); b = sweep(240, 90, 0.2) * env(int(0.2 * SR), 0.01, 4)
    x = np.concatenate([a, np.zeros(int(0.04 * SR)), b]); return lp(x, 1800) * 0.8
def boing(**_):
    d = 0.42; t = tt(d); f = 200 * (1 + 0.6 * t / d) * (1 + 0.08 * np.sin(2 * np.pi * 18 * t))
    return lp(np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(t), 0.004, 4), 2000) * 0.55
def bubbles(d=2.0, **_):
    x = np.zeros(int(d * SR))
    for _ in range(int(d * 7)):
        st = rng.integers(0, max(1, len(x) - int(0.08 * SR))); f = rng.uniform(380, 900); b = sweep(f, f * 1.6, 0.06) * env(int(0.06 * SR), 0.003, 5)
        x[st:st + len(b)] += b * rng.uniform(0.2, 0.5)
    return lp(x, 2500) * 0.5
def sizzle(d=1.0, **_):
    n = bp(noise(d), 1800, 4500); crack = (rng.random(len(n)) < 0.002).astype(float); crack = lp(crack, 300) * 40
    e = np.minimum(1, np.linspace(0, 6, len(n))) * np.linspace(1, 0.2, len(n)); return n * (0.4 + crack) * e * 0.12
def sparkle(d=1.2, **_):
    notes = [784, 880, 1047, 1175, 1319, 1568]; x = np.zeros(int(d * SR) + SR // 2)
    for k, f in enumerate(notes):
        st = int(k * d / len(notes) * SR); n = int(0.4 * SR); t = tt(0.4)
        x[st:st + n] += (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(4 * np.pi * f * t)) * env(n, 0.004, 6) * 0.22
    return lp(x, 4500)
def thud(**_):
    d = 0.35; t = tt(d); x = np.sin(2 * np.pi * (70 + 40 * np.exp(-t * 30)) * t) * env(len(t), 0.002, 7)
    return x * 0.9 + lp(noise(d), 220) * env(len(t), 0.001, 12) * 0.3
def slam(**_):
    d = 0.5; t = tt(d); x = np.sin(2 * np.pi * (60 + 60 * np.exp(-t * 25)) * t) * env(len(t), 0.002, 6)
    return np.tanh(1.6 * (x + lp(noise(d), 1200) * env(len(t), 0.001, 10) * 0.6)) * 0.9
def tock(**_): d = 0.09; t = tt(d); return (np.sin(2 * np.pi * 420 * t) + 0.3 * np.sin(2 * np.pi * 840 * t)) * env(len(t), 0.001, 9) * 0.35
def zip_(**_):
    d = 0.32; n = bp(noise(d), 400, 3000); k = np.linspace(0, 1, len(n))
    return (n / (np.abs(n).max() + 1e-9) * 0.35 + sweep(300, 1100, d) * 0.12) * np.sin(np.pi * k) ** 1.2
def alarm(d=2.0, **_):
    x = np.zeros(int(d * SR)); one = np.sin(2 * np.pi * 150 * tt(0.22)) * env(int(0.22 * SR), 0.02, 5)
    for st in np.arange(0, d - 0.25, 0.5): i = int(st * SR); x[i:i + len(one)] += one
    return lp(x, 900) * 0.55

def inhale(d=1.0, **_):
    n = bp(noise(d), 300, 2600); k = np.linspace(0, 1, len(n)); e = np.sin(np.pi * np.minimum(1, k * 1.15)) ** 1.5 * (0.6 + 0.4 * k)
    return n / (np.abs(n).max() + 1e-9) * e * 0.5
def heartbeat(**_):
    one = lambda d, f: np.sin(2 * np.pi * f * tt(d)) * env(int(d * SR), 0.004, 7)
    x = np.concatenate([one(0.16, 58), np.zeros(int(0.09 * SR)), one(0.2, 52) * 0.75]); return lp(x, 300) * 1.0

def stamp(**_):
    """rubber stamp: a short low thump + a dry paper slap"""
    d = 0.3; t = tt(d); body = np.sin(2 * np.pi * (95 + 50 * np.exp(-t * 40)) * t) * env(len(t), 0.001, 9)
    slap = bp(noise(d), 500, 2600) * env(len(t), 0.0005, 22)
    return body * 0.8 + slap * 0.5
def scribble(d=0.32, **_):
    """a felt-pen stroke (tick / cross / underline): soft filtered scratch with two strokes"""
    x = np.zeros(int(d * SR))
    for st, ln in [(0.0, 0.11), (0.13, 0.17)]:
        n = bp(noise(ln), 900, 3200) * np.sin(np.pi * np.linspace(0, 1, int(ln * SR))) ** 1.5
        i = int(st * SR); x[i:i + len(n)] += n[:len(x) - i]
    return x / (np.abs(x).max() + 1e-9) * 0.4

def draw(d=1.0, **_):
    """the felt marker on the board for d seconds: a faint soft hiss in short strokes (kept very quiet: it sits far under the voice)"""
    n = int(d * SR); x = np.zeros(n); t = 0.0
    while t < d:
        ln = 0.14 + rng.random() * 0.28; i = int(t * SR); m = min(int(ln * SR), n - i)
        if m <= 0: break
        e = np.sin(np.pi * np.linspace(0, 1, m)) ** 1.2; seg = bp(rng.standard_normal(m), 600, 2400)
        x[i:i + m] += seg * e * (0.6 + 0.4 * rng.random()); t += ln + 0.04 + rng.random() * 0.1
    return lp(x, 2400) / (np.abs(x).max() + 1e-9) * 0.5
def erase(d=0.8, **_):
    """an eraser rubbing a board: low broadband rub, back and forth ~6 times a second"""
    n = int(d * SR); tt_ = np.arange(n) / SR; x = bp(noise(d), 250, 1800)[:n] * (0.35 + 0.65 * np.abs(np.sin(2 * np.pi * 3.2 * tt_)))
    return x * np.minimum(1, tt_ / 0.05) * np.minimum(1, (d - tt_) / 0.12) * 0.6
FX = dict(inhale=inhale, heartbeat=heartbeat, whoosh=whoosh, slide=slide, pop=pop, plop=plop, gulp=gulp, boing=boing, bubbles=bubbles, sizzle=sizzle,
          sparkle=sparkle, thud=thud, slam=slam, tock=tock, zip=zip_, alarm=alarm, stamp=stamp, scribble=scribble, draw=draw, erase=erase)
LEVEL = dict(inhale=-15, heartbeat=-8, whoosh=-17, slide=-19, pop=-14, plop=-15, gulp=-11, boing=-15, bubbles=-21, sizzle=-18, sparkle=-17,
             thud=-11, slam=-9, tock=-18, zip=-14, alarm=-17, stamp=-10, scribble=-17, draw=-38, erase=-31)


# ---------- the music bed: soft pad + plucked arpeggio, 100 BPM, I–vi–IV–V ----------
def music_bed():
    bpm = 100; beat = 60 / bpm; bar = beat * 4
    chords = [[261.6, 329.6, 392.0], [220.0, 261.6, 329.6], [174.6, 220.0, 261.6], [196.0, 246.9, 293.7]]
    x = np.zeros(N)
    nb = int(np.ceil(DUR / bar)) + 1
    for b in range(nb):
        ch = chords[b % 4]; st = int(b * bar * SR); n = int(bar * SR)
        if st >= N: break
        t = tt(bar); e = np.minimum(1, t / 0.4) * np.minimum(1, (bar - t) / 0.4)
        pad = sum(np.sin(2 * np.pi * f / 2 * t) + 0.25 * np.sin(2 * np.pi * f * t) for f in ch) * e * 0.10
        x[st:st + n] += pad[:max(0, min(n, N - st))]
        for k in range(8):                                                       # eighth-note pluck arpeggio
            f = ch[[0, 1, 2, 1, 2, 0, 1, 2][k]] * (2 if k % 4 == 2 else 1); ps = st + int(k * beat / 2 * SR); pn = int(0.5 * SR)
            if ps + pn >= N: continue
            pt = tt(0.5); pl = (np.sin(2 * np.pi * f * pt) + 0.35 * np.sin(4 * np.pi * f * pt)) * env(pn, 0.003, 7) * 0.12
            x[ps:ps + pn] += pl
    x = lp(x, 3200)
    fade = np.ones(N); fo = int(1.2 * SR); fade[-fo:] = np.linspace(1, 0, fo)
    return x / (np.abs(x).max() + 1e-9) * fade

def music_tension():
    """low drone + slow minor pulse, for mysterious / tense explainers (script.json "music": "tension")"""
    t = np.arange(N) / SR; x = np.zeros(N)
    for f, g in [(55, 0.5), (82.4, 0.3), (110, 0.2), (130.8, 0.12)]: x += np.sin(2 * np.pi * f * t + np.sin(t * 0.3) * 0.5) * g
    x *= 0.55 + 0.45 * np.sin(2 * np.pi * t / 8) ** 2
    beat = 60 / 84; ping = lambda f: (np.sin(2 * np.pi * f * tt(1.2)) + 0.3 * np.sin(4 * np.pi * f * tt(1.2))) * env(int(1.2 * SR), 0.01, 5)
    seq = [220.0, 261.6, 196.0, 174.6]
    for k in range(int(DUR / (beat * 2))):
        i = int(k * beat * 2 * SR); pg = ping(seq[(k // 2) % 4]) * 0.35
        if i + len(pg) < N: x[i:i + len(pg)] += pg
    x = lp(x, 2200); fade = np.ones(N); fo = int(1.5 * SR); fade[-fo:] = np.linspace(1, 0, fo); fi = int(0.8 * SR); fade[:fi] *= np.linspace(0, 1, fi)
    return x / (np.abs(x).max() + 1e-9) * fade
# ---------- cel-anime-80s additions ----------
def wind(d=10.0, **_):
    """cold wind over snow: slow-breathing low noise, very soft"""
    n = int(d * SR); t = np.arange(n) / SR; x = lp(noise(d), 600)[:n] * (0.55 + 0.45 * np.sin(2 * np.pi * t / 6.5) ** 2)
    x += bp(noise(d), 900, 1800)[:n] * 0.08 * (0.5 + 0.5 * np.sin(2 * np.pi * t / 3.1 + 1))
    f = np.minimum(1, t / 1.5) * np.minimum(1, (d - t) / 1.5); return x * f * 0.5
def train(d=2.0, **_):
    """a one-car diesel railcar: engine drone + rail clacks (pairs), swelling in"""
    n = int(d * SR); t = np.arange(n) / SR
    eng = lp(np.sin(2 * np.pi * 52 * t) + 0.5 * np.sin(2 * np.pi * 104 * t + np.sin(t * 9)) + lp(noise(d)[:n], 300) * 2, 500)
    cl = np.zeros(n); one = lp(noise(0.05), 1500) * env(int(0.05 * SR), 0.001, 8)
    for st in np.arange(0.1, d - 0.1, 0.42):
        for o in (0, 0.09):
            i = int((st + o) * SR); cl[i:i + len(one)] += one[:max(0, n - i)]
    e = np.sin(np.pi * np.clip(t / d, 0, 1)) ** 0.7; x = (eng / (np.abs(eng).max() + 1e-9) * 0.6 + cl * 0.5) * e
    return x / (np.abs(x).max() + 1e-9) * 0.7
def chime(**_):
    """the two-tone door chime"""
    x = np.zeros(int(0.9 * SR))
    for k, f in enumerate([880, 698.5]):
        n = int(0.6 * SR); tt_ = np.arange(n) / SR; i = int(k * 0.28 * SR); x[i:i + n] += (np.sin(2 * np.pi * f * tt_) + 0.2 * np.sin(4 * np.pi * f * tt_)) * env(n, 0.003, 5)
    return x * 0.5
def bell(**_):
    """a soft school chime: four bell notes"""
    x = np.zeros(int(2.6 * SR))
    for k, f in enumerate([659.3, 523.3, 587.3, 392.0]):
        n = int(1.2 * SR); tt_ = np.arange(n) / SR; i = int(k * 0.45 * SR)
        tone = sum(a * np.sin(2 * np.pi * f * m * tt_) for m, a in [(1, 1), (2.01, .35), (3.0, .15)]) * env(n, 0.004, 4)
        x[i:i + n] += tone[:len(x) - i]
    return lp(x, 4000) * 0.4
def sting(**_):
    """an 80s synth stab for the twist: detuned saw chord, quick decay, a little reverb tail"""
    d = 1.4; n = int(d * SR); t = np.arange(n) / SR; x = np.zeros(n)
    for f in [146.8, 174.6, 220.0, 293.7]:
        for dt in (-1.5, 0, 1.5): ph = (f + dt) * t; x += (2 * (ph % 1) - 1)
    x = lp(x, 2600) * env(n, 0.004, 3.5); tail = np.convolve(x, np.exp(-np.arange(int(0.3 * SR)) / (0.08 * SR)) * 0.02)[:n]
    return (x + tail) / (np.abs(x + tail).max() + 1e-9) * 0.8
def click(**_):
    """a light switching off"""
    d = 0.08; t = tt(d); return (lp(noise(d), 2500) * env(len(t), 0.0005, 14) + np.sin(2 * np.pi * 900 * t) * env(len(t), 0.0005, 20) * 0.3) * 0.6
FX.update(wind=wind, train=train, chime=chime, bell=bell, sting=sting, click=click)
LEVEL.update(wind=-30, train=-17, chime=-19, bell=-18, sting=-12, click=-16)

def music_citypop():
    """slow 80s city-pop bed: Fmaj7 Em7 Dm7 Cmaj7 at 76 BPM, warm pad + electric-piano chords + a soft bass"""
    bpm = 76; beat = 60 / bpm; bar = beat * 4
    chords = [[174.6, 220.0, 261.6, 329.6], [164.8, 196.0, 246.9, 293.7], [146.8, 174.6, 220.0, 261.6], [130.8, 164.8, 196.0, 246.9]]
    x = np.zeros(N); nb = int(np.ceil(DUR / bar)) + 1
    for b in range(nb):
        ch = chords[b % 4]; st = int(b * bar * SR); n = int(bar * SR)
        if st >= N: break
        t = tt(bar); e = np.minimum(1, t / 0.8) * np.minimum(1, (bar - t) / 0.6)
        pad = sum(np.sin(2 * np.pi * f * t + 0.3 * np.sin(2 * np.pi * 5 * t)) for f in ch) * e * 0.07
        x[st:st + n] += pad[:max(0, min(n, N - st))]
        for k in (0, 3, 6):                                                      # EP chord hits (bell-ish FM)
            ps = st + int(k * beat / 2 * SR); pn = int(1.4 * SR)
            if ps + pn >= N: continue
            pt = tt(1.4); ep = sum(np.sin(2 * np.pi * f * 2 * pt + 1.2 * np.exp(-pt * 6) * np.sin(2 * np.pi * f * 2 * pt)) for f in ch) * env(pn, 0.004, 4) * 0.05
            x[ps:ps + pn] += ep
        bn = int(bar * SR); bt = tt(bar); bass = np.sin(2 * np.pi * ch[0] / 2 * bt) * np.minimum(1, bt / 0.02) * np.exp(-bt * 0.8) * 0.16
        x[st:st + bn] += bass[:max(0, min(bn, N - st))]
    x = lp(x, 3000); fade = np.ones(N); fo = int(2.0 * SR); fade[-fo:] = np.linspace(1, 0, fo); fi = int(1.0 * SR); fade[:fi] *= np.linspace(0, 1, fi)
    return x / (np.abs(x).max() + 1e-9) * fade


def load_audio(f):
    out = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(f), '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    a = np.frombuffer(out, dtype=np.float32).reshape(-1, 2).astype(np.float64); return a


mix = np.zeros((N, 2))
# voice
vf = P / 'data/narration.wav'
voice = None
if vf.exists():
    v = load_audio(vf)[:N]; voice = np.zeros((N, 2)); voice[:len(v)] = v
    rms = np.sqrt(np.mean(voice ** 2) + 1e-12); voice *= db(-19) / rms
    mix += voice
# music
mus = script.get('music', 'bed')
if mus and mus != 'none':
    m = music_bed() if mus == 'bed' else music_tension() if mus == 'tension' else music_citypop() if mus == 'citypop' else None
    if m is None:
        a = load_audio(P / mus)[:N]; m = np.zeros(N); m[:len(a)] = a.mean(1); m /= np.abs(m).max() + 1e-9
    m = np.stack([m, m], 1) * db(-24 if voice is not None else -20)
    if voice is not None:                                                        # duck under the voice
        lev = np.abs(voice.mean(1)); lev = signal.lfilter([1 - 0.9995], [1, -0.9995], lev); lev /= lev.max() + 1e-9
        m *= (1 - 0.55 * np.clip(lev * 3, 0, 1))[:, None]
    mix += m
# effects
for c in cj['cues']:
    fn = FX.get(c['type'])
    if not fn: print('unknown cue type, skipped:', c['type']); continue
    x = fn(**({'d': c['dur']} if c.get('dur') else {}))
    x = lp(x, 5000) * db(LEVEL[c['type']]) * c.get('gain', 1.0) / (np.abs(x).max() + 1e-9) * 0.9
    i = int(c['t'] * SR); n = min(len(x), N - i)
    if n > 0 and i >= 0: pan = c.get('pan', 0.0); mix[i:i + n, 0] += x[:n] * (1 - max(0, pan)); mix[i:i + n, 1] += x[:n] * (1 + min(0, pan))
# master: gentle soft-clip, peak -1 dBFS
mix = np.tanh(mix * 1.2) / 1.2
mix *= db(-1) / (np.abs(mix).max() + 1e-9)
wavfile.write(P / 'data/mix.wav', SR, (mix * 32767).astype(np.int16))
print(f"data/mix.wav: {DUR:.2f} s · voice: {'yes' if voice is not None else 'NO (captions-only)'} · music: {mus} · {len(cj['cues'])} cues")
