"""Adds the Ticks & Tycoons "desk" music bed to a copy of the faceless-shorts mixer (mix.py).
Usage: python3 patch_mix.py <path/to/mix.py>   (idempotent)"""
import sys

DESK = '''
def music_desk():
    """Ticks & Tycoons bed: late-night desk. 80 BPM, i-VI-III-v in A minor (Am9 Fmaj7 Cmaj7 Em7), soft electric-piano
    voicings, warm sub, a gentle low pulse. Starts at full level (the hook needs it), short tail for the loop."""
    bpm = 80; beat = 60 / bpm; bar = beat * 4
    chords = [[110.0, 220.0, 261.6, 329.6, 493.9], [87.3, 174.6, 220.0, 261.6, 329.6], [65.4, 130.8, 196.0, 246.9, 329.6], [82.4, 164.8, 196.0, 246.9, 293.7]]
    x = np.zeros(N)
    def ep(f, d, g):
        t = tt(d); e = env(len(t), 0.006, 4.5) * (1 + 0.04 * np.sin(2 * np.pi * 4.5 * t))
        return (np.sin(2 * np.pi * f * t) + 0.22 * np.sin(4 * np.pi * f * t) * np.exp(-t * 3)) * e * g
    for b in range(int(np.ceil(DUR / bar)) + 1):
        ch = chords[b % 4]; st = int(b * bar * SR)
        if st >= N: break
        for hit, gain in [(0, 1.0), (1.5, 0.55), (2.5, 0.7)]:
            i = st + int(hit * beat * SR)
            for k, f in enumerate(ch[1:]):
                n = ep(f, 2.2, 0.06 * gain * (0.9 if k else 1)); j = i + int(k * 0.012 * SR)
                if j < N: x[j:j + len(n)] += n[:N - j]
        bt = tt(bar); sub = np.sin(2 * np.pi * ch[0] * bt) * np.minimum(1, bt / 0.05) * np.exp(-bt * 0.35) * 0.16
        x[st:st + len(sub)] += sub[:max(0, N - st)]
        for q in range(4):
            i = st + int(q * beat * SR); n = lp(noise(0.12), 260) * env(int(0.12 * SR), 0.004, 6) * 0.05
            if i < N: x[i:i + len(n)] += n[:N - i]
    x = lp(x, 2600)
    fade = np.ones(N); fo = int(0.4 * SR); fade[-fo:] = np.linspace(1, 0, fo)
    return x / (np.abs(x).max() + 1e-9) * fade
'''

p = sys.argv[1]
s = open(p).read()
if 'def music_desk' not in s:
    assert 'def load_audio(f):' in s, 'mix.py layout changed: cannot place music_desk'
    s = s.replace('def load_audio(f):', DESK + '\ndef load_audio(f):', 1)
old = "m = music_bed() if mus == 'bed' else music_tension() if mus == 'tension' else None"
if old in s:
    s = s.replace(old, "m = music_bed() if mus == 'bed' else music_tension() if mus == 'tension' else music_desk() if mus == 'desk' else None")
assert "music_desk() if mus == 'desk'" in s, 'mix.py layout changed: cannot wire the desk bed'
open(p, 'w').write(s)
print('mix.py patched with the desk bed')
