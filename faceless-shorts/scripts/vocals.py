"""The sounds people make while acting (laugh, sob, gasp, sigh, oof, scream…), in each cast member's own Kokoro voice.

Kokoro reads text, and text like "Ha ha ha" or "Aaah!" comes out as random words. So:
  - words Kokoro says well stay text: "Hee hee hee!", "Oof!", "Ouch!", "Whoa!", "Hm?", "Yay!", "Yes!", "Ahem! Hem!", "Ugh..."
  - laugh is a REAL recorded laugh (laughs/laugh-f.wav, laugh-m.wav, CC BY: see laughs/CREDITS.txt and credit them),
    nudged in pitch per voice so two people don't laugh alike. Kokoro's "ha ha ha" sounds read, not laughed.
  - scream / yawn / sob are given as PHONEMES ("hˈɑhɑhɑ") so they come out as sounds, not words,
    then reshaped: pitch-shifted, sped up, given a tremble, joined with breaths
  - gasp / sigh / the breaths between are shaped noise (a real breath has no voice in it)
build(k, voice, lang) -> {kind: float64 array at 24 kHz}. voice.py writes them to data/vocals/<role>-<kind>.wav.
"""
from pathlib import Path
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt, resample

SR = 24000
KINDS = ['laugh', 'giggle', 'sob', 'gasp', 'sigh', 'scream', 'oof', 'ow', 'whoa', 'huh', 'yay', 'yes', 'yawn', 'cough', 'groan', 'brr', 'tsk']
TEXT = {'giggle': ('Hee hee hee!', 1.1), 'oof': ('Oof!', 1.0), 'ow': ('Ouch!', 1.0), 'whoa': ('Whoa!', 1.0), 'huh': ('Hm?', 1.0),
        'yay': ('Yay!', 1.0), 'yes': ('Yes!', 1.0), 'cough': ('Ahem! Hem!', 1.0), 'groan': ('Ugh...', 0.85)}


def _trim(x, thr=0.01):
    i = np.where(np.abs(x) > thr * (np.abs(x).max() + 1e-9))[0]
    return x[max(0, i[0] - 240):i[-1] + 480] if len(i) else x


def _norm(x, peak=0.9): return x / (np.abs(x).max() + 1e-9) * peak


def _pitch(x, f):
    """pitch AND tempo up by f (a tape-speed change: cheap, and fine for short non-word sounds)"""
    return resample(x, max(8, int(len(x) / f)))


def _band(x, lo, hi):
    return sosfilt(butter(2, [lo / (SR / 2), min(hi, SR / 2 - 100) / (SR / 2)], 'band', output='sos'), x)


def _breath(dur, lo, hi, attack, release, rng, sweep=0.0):
    """shaped breath noise: in-breath (sweep > 0, the hiss rises) or out-breath (sweep < 0, it falls)"""
    n = int(dur * SR); t = np.linspace(0, 1, n)
    x = np.zeros(n)
    for k in range(4):                                     # a few overlapping bands with a sweep = a moving mouth shape
        a, b = int(k * n / 4), int((k + 1.6) * n / 4); s = 1 + sweep * (k / 3 - 0.5)
        seg = _band(rng.standard_normal(min(n, b) - a), lo * s, hi * s); x[a:a + len(seg)] += seg * np.hanning(len(seg))
    env = np.minimum(1, t / max(attack, 1e-3)) * np.minimum(1, (1 - t) / max(release, 1e-3))
    return _norm(x * env, 0.35)


def _cat(*parts, gap=0.0):
    out = []
    for p in parts: out += [p, np.zeros(int(gap * SR))]
    return np.concatenate(out[:-1])


def build(k, voice, lang, female=True):
    rng = np.random.default_rng(sum(map(ord, voice)))
    ph = lambda p, sp=1.0: _trim(np.asarray(k.create(p, voice=voice, speed=sp, lang=lang, is_phonemes=True)[0], dtype=np.float64))
    tx = lambda t, sp=1.0: _trim(np.asarray(k.create(t, voice=voice, speed=sp, lang=lang)[0], dtype=np.float64))
    up = 1.08 if female else 1.0
    S = {kind: _norm(tx(t, sp)) for kind, (t, sp) in TEXT.items()}
    inhale = lambda d=0.32: _breath(d, 700, 3800, 0.25, 0.15, rng, sweep=0.4)
    exhale = lambda d=1.0, lo=300, hi=2400: _breath(d, lo, hi, 0.12, 0.6, rng, sweep=-0.5)

    # laugh: a real recorded laugh for the person's gender, pitched a few % up or down per voice (same voice = same laugh)
    sr, rec = wavfile.read(Path(__file__).parent / 'laughs' / f"laugh-{'f' if female else 'm'}.wav")
    S['laugh'] = _norm(_pitch(rec.astype(np.float64) / 32768, 0.95 + 0.1 * rng.random()))
    # scream: a long open "aah", pitched up a lot, louder in the middle
    sc = _pitch(ph('ˈæːːːː', 0.8), 1.35 * up); env = np.minimum(1, np.linspace(0, 6, len(sc))) * np.linspace(1, 0.55, len(sc))
    S['scream'] = _norm(sc * env)
    # yawn: a slow low "aah-mm", fading in and out, an in-breath first
    yw = _pitch(ph('ˈɑːːːːm', 0.6), 0.88); yw = yw * np.sin(np.linspace(0, np.pi, len(yw))) ** 0.6
    S['yawn'] = _norm(_cat(inhale(0.45) * 0.8, _norm(yw) * 0.8, exhale(0.5) * 0.5, gap=0.02))
    # sob: shaky catches of breath (in-breath in 3 stutters), then a trembling, falling "uh-huh-huh"
    stut = _cat(*[inhale(0.11) * (0.8 - 0.1 * i) for i in range(3)], gap=0.05)
    cry = _pitch(ph('hˈʌhʌhʌː', 0.75), 1.12 * up); tt = np.arange(len(cry)) / SR
    cry = cry * (0.65 + 0.35 * np.sin(2 * np.pi * 7.5 * tt)) * np.linspace(1, 0.5, len(cry))   # the tremble
    S['sob'] = _norm(_cat(stut, _norm(cry), inhale(0.25) * 0.8, exhale(0.5) * 0.5, gap=0.06))
    # gasp: a sharp in-breath with a hint of "hah" in it
    S['gasp'] = _norm(inhale(0.34))
    # sigh: a long out-breath, a soft voiced "haah" under the start
    hv = _pitch(ph('hˈɑː', 0.7), 0.92); hv = hv * np.linspace(1, 0, len(hv)) * 0.35
    ex = exhale(1.2); ex[:len(hv)] += _norm(hv) * 0.35
    S['sigh'] = _norm(_cat(inhale(0.35) * 0.6, ex, gap=0.05), 0.7)
    # brr: a lip trill = a voiced "uh" chopped 28 times a second
    br = _pitch(ph('ˈʌːː', 0.8), 1.0 * up); tt = np.arange(len(br)) / SR
    S['brr'] = _norm(br * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 28 * tt))) * np.linspace(1, 0.4, len(br)))
    # tsk: two tongue clicks
    click = lambda: _band(rng.standard_normal(int(0.012 * SR)), 1800, 6000) * np.exp(-np.linspace(0, 9, int(0.012 * SR)))
    S['tsk'] = _norm(_cat(click(), click() * 0.8, gap=0.16), 0.6)
    return S
