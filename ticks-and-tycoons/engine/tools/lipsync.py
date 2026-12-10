"""Mouth-shape timing (Rhubarb) + voice loudness per frame, for the presenter.
Usage: python3 lipsync.py <engine-dir> <rhubarb-binary>
Writes data/mouth.json (visemes A-H, X) and data/level.json (0..1 loudness at 30 fps)."""
import json, subprocess, sys
import numpy as np
from scipy.io import wavfile

eng, rhubarb = sys.argv[1], sys.argv[2]
script = json.load(open(f'{eng}/script.json'))
open(f'{eng}/data/dialog.txt', 'w').write(' '.join(l['text'] for l in script['lines']))
subprocess.run([rhubarb, '-q', '-f', 'json', '--extendedShapes', 'GHX', '-d', f'{eng}/data/dialog.txt',
                '-o', f'{eng}/data/mouth.json', f'{eng}/data/narration.wav'], check=True)
sr, x = wavfile.read(f'{eng}/data/narration.wav')
x = x.astype(np.float32); x = x if x.ndim == 1 else x.mean(1); x /= (np.abs(x).max() + 1e-9)
hop = sr // 30; n = len(x) // hop
rms = np.sqrt((x[:n * hop].reshape(n, hop) ** 2).mean(1)); rms = rms / (np.percentile(rms, 98) + 1e-9)
sm = np.convolve(np.clip(rms, 0, 1), np.ones(3) / 3, 'same')
json.dump({'fps': 30, 'v': [round(float(v), 3) for v in sm]}, open(f'{eng}/data/level.json', 'w'))
cues = json.load(open(f'{eng}/data/mouth.json'))['mouthCues']
print(f'lipsync ok: {len(cues)} mouth cues, {n} level frames')
