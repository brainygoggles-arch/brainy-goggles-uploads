"""Checks how the first 2 seconds SOUND. Run after import_narration.py (add --video after the final render).
  <scripts>/py brainy-goggles/tools/open_check.py <project> [--video renders/x.mp4]
It measures only: start, length, pauses, pitch and loudness of line 1 (the first sentence) against the rest of the take."""
import json, re, subprocess, sys
from pathlib import Path
import numpy as np
from scipy import signal
P = Path(sys.argv[1]); SR = 24000; bad = 0
def load(p): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', str(p), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).astype(float)
def db(x): return 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9)
def voiced(x): return x[np.repeat(np.sqrt(np.mean(x[:len(x) // 240 * 240].reshape(-1, 240) ** 2, axis=1)) > 0.02, 240).nonzero()[0]]
def pitch(x):
    out = []
    for i in range(0, len(x) - 1200, 600):
        w = x[i:i + 1200]
        if np.sqrt(np.mean(w ** 2)) < 0.03: continue
        w = w - w.mean(); c = signal.correlate(w, w, 'full')[1199:]; k = np.argmax(c[60:300]) + 60
        if c[k] > 0.5 * c[0]: out.append(SR / k)
    return float(np.median(out)) if out else 0.0
def say(ok, name, got, want):
    global bad; bad += not ok; print(f"{'ok ' if ok else 'FIX'}  {name}: {got}  (want {want})")
v = load(P / 'data/narration.wav'); W = json.loads((P / 'data/words.json').read_text())
n = next((i for i, w in enumerate(W) if re.search(r'[.?!]["\')]*$', w['w'])), len(W) - 1) + 1            # first sentence
q = np.sqrt(np.mean(v[:len(v) // 240 * 240].reshape(-1, 240) ** 2, axis=1)) > 0.02; on = np.argmax(q) / 100
nxt = W[n]['s'] if n < len(W) else len(v) / SR; end = (np.where(q[:int((nxt - 0.15) * 100)])[0][-1] + 1) / 100   # -0.15: the next sentence's first breath is not line 1
gaps = [m.end() - m.start() for m in re.finditer('0+', ''.join('1' if x else '0' for x in q[int(on * 100):int(end * 100)]))]
a, b = v[int(on * SR):int(end * SR)], v[int(end * SR):]
print('line 1:', ' '.join(w['w'] for w in W[:n]))
say(on <= 0.15, 'voice starts', f'{on:.2f} s', '0.15 s or less')
say(n <= 8, 'words', n, '8 or fewer')
say(end <= 2.2, 'line 1 ends', f'{end:.2f} s', 'about 2 s')
say(max(gaps, default=0) <= 20, 'longest pause inside line 1', f'{max(gaps, default=0) / 100:.2f} s', '0.20 s or less')
pa, pb = pitch(a), pitch(b); say(pa >= 0.95 * pb, 'pitch against the rest', f'{pa:.0f} Hz, rest {pb:.0f} Hz', 'not lower: lower sounds flat')
d = db(voiced(a)) - db(voiced(b)); say(d >= -1, 'loudness against the rest', f'{d:+.1f} dB', 'not quieter')
if '--video' in sys.argv:
    m = load(P / sys.argv[sys.argv.index('--video') + 1]); d = db(m[:2 * SR]) - db(m); say(d >= -1, 'finished video, first 2 s against the whole', f'{d:+.1f} dB', 'not quieter')
print('OPENING SOUND OK' if not bad else f'{bad} thing(s) to fix before rendering')
