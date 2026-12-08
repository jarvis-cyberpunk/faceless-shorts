"""Mouth track for talking people: data/narration.wav + data/lines.json -> data/mouth.json
{ fps: 30, open: [0..1 per frame] }. Loudness per frame (40 ms window), levelled per line, a little smoothing,
so lips open on syllables and close on pauses. Run after voice.py."""
import json, sys, numpy as np
from scipy.io import wavfile
P = sys.argv[1] if len(sys.argv) > 1 else '.'
sr, x = wavfile.read(f'{P}/data/narration.wav'); x = x.astype(np.float64); x = x if x.ndim == 1 else x.mean(1); x /= (np.abs(x).max() + 1e-9)
lines = json.load(open(f'{P}/data/lines.json'))['lines']; dur = len(x) / sr; fps = 30; n = int(dur * fps) + 1
rms = np.array([np.sqrt(np.mean(x[max(0, int((i / fps - .02) * sr)):int((i / fps + .02) * sr)] ** 2) + 1e-12) for i in range(n)])
out = np.zeros(n)
for ln in lines:
    a, b = int(ln['start'] * fps), int(ln['end'] * fps) + 1; seg = rms[a:b]
    if not len(seg): continue
    ref = np.percentile(seg, 90) + 1e-9; out[a:b] = np.clip((seg / ref - .12) / .8, 0, 1)
sm = out.copy(); sm[1:] = np.maximum(out[1:], out[:-1] * .55)   # fast open, softer close
json.dump({'fps': fps, 'open': [round(float(v), 2) for v in sm]}, open(f'{P}/data/mouth.json', 'w'))
print(f'data/mouth.json: {n} frames, {np.mean(sm > .1) * 100:.0f}% open')
