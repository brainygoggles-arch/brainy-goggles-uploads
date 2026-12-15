"""UNSOLVED SHADOWS soundtrack: narration + procedural sound design, numpy only.
No samples, no downloads, no music. Restraint first: room tone, one motivated sound per action, real silence
before the reveal, a low drone under the push, one sub impact. Then ffmpeg loudnorm to -14 LUFS / -1.5 dBTP.

  python3 tools/mix.py [project=.]   → data/mix.wav (48 kHz stereo)
Cue types: roomtone rain bulbhum step flicker click drone impact (+ gain, dur, pan)
"""
import json, subprocess, sys
from pathlib import Path
import numpy as np
from scipy import signal
from scipy.io import wavfile

P = Path(sys.argv[1] if len(sys.argv) > 1 else '.')
SR = 48000
rng = np.random.default_rng(13)
cj = json.loads((P / 'data/cues.json').read_text())
DUR = float(cj['duration']); N = int(DUR * SR) + SR // 10
cues = cj['cues']

def lp(x, f, o=2): b, a = signal.butter(o, min(f, SR / 2 - 100) / (SR / 2), 'low'); return signal.lfilter(b, a, x)
def hp(x, f, o=2): b, a = signal.butter(o, f / (SR / 2), 'high'); return signal.lfilter(b, a, x)
def bp(x, f0, f1, o=2): b, a = signal.butter(o, [f0 / (SR / 2), f1 / (SR / 2)], 'band'); return signal.lfilter(b, a, x)
def tt(d): return np.arange(int(d * SR)) / SR
def noise(d): return rng.standard_normal(int(d * SR))
def db(x): return 10 ** (x / 20)
def norm(x): return x / (np.abs(x).max() + 1e-9)
def fades(x, a=0.3, r=0.3):
    n = len(x); e = np.ones(n); na, nr = min(n, int(a * SR)), min(n, int(r * SR))
    if na: e[:na] = np.linspace(0, 1, na)
    if nr: e[-nr:] *= np.linspace(1, 0, nr)
    return x * e

# ---------- effects (unsolved shadows: city wind, footsteps, the radio, a drone, one impact) ----------
def wind(dur=2, **_):
    t = tt(dur); x = lp(noise(dur), 400) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.4 * t)); return fades(norm(x), 0.2, 0.3)
def static(dur=10, **_):       # shortwave band noise: hiss + crackle + slow fading
    t = tt(dur); x = bp(noise(dur), 250, 3800); cr = (rng.random(len(x)) < 0.0015).astype(float); cr = bp(cr, 800, 4000) * 8
    fade = 0.7 + 0.3 * np.sin(2 * np.pi * 0.37 * t) * np.sin(2 * np.pi * 0.11 * t + 1)
    return fades(norm(x + cr) * fade * 0.6, 0.3, 0.3)
def tune(dur=1.5, **_):        # heterodyne whistles sliding past as the dial turns
    t = tt(dur); f = 300 + 2600 * np.abs(np.sin(2 * np.pi * 0.9 * t + 0.4)); x = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.25
    x += 0.5 * norm(bp(noise(dur), 300, 3000)) * (0.5 + 0.5 * np.sin(2 * np.pi * 3 * t) ** 2)
    return fades(lp(x, 3500), 0.1, 0.2)
def cutoff(**_):               # carrier drops: a short thump into near silence
    d = 0.25; t = tt(d); return lp(noise(d), 300) * np.exp(-t * 25) * 0.8
def radiovoice(dur=2, **_):    # a distant voice-like burst under the narration: formant-filtered pulses, unintelligible
    t = tt(dur); x = np.zeros(len(t)); syl = (np.floor(t * 6.5)).astype(int)
    on = np.array([1.0 if ((s * 1.7 + 3) * 127.1 % 1) > 0.28 else 0.0 for s in syl]); on = lp(on, 30)
    src = 2 * ((t * 105) % 1) - 1
    for f0, f1 in [(500, 900), (1100, 1700), (2300, 2900)]: x += bp(src, f0, f1)
    return norm(x) * on
def roomtone(dur=10, **_):     # concrete stairwell air: low rumble + faint hiss
    return fades(norm(lp(noise(dur), 160)) * 0.8 + norm(bp(noise(dur), 300, 2500)) * 0.08, 0.8, 1.0)
def step(gain=0.6, **_):       # shoe on concrete: low thump + grit scuff
    d = 0.32; t = tt(d); th = np.sin(2 * np.pi * (85 + 60 * np.exp(-t * 40)) * t) * np.exp(-t * 28)
    sc = lp(bp(noise(d), 600, 4000), 3000) * np.exp(-t * 35); return (th * 0.9 + norm(sc) * 0.35) * gain
def click(**_):                # phone torch switch
    d = 0.05; t = tt(d); return lp(bp(noise(d), 1500, 6000), 5000) * np.exp(-t * 180) * 2.5
def drone(dur=3, **_):         # low dissonant drone, swelling into the reveal
    t = tt(dur); x = np.sin(2 * np.pi * 55 * t) + 0.7 * np.sin(2 * np.pi * 58.3 * t) + 0.35 * np.sin(2 * np.pi * 82.4 * t + np.sin(2 * np.pi * 0.2 * t))
    x += 0.25 * norm(lp(noise(dur), 300)); e = (t / dur) ** 1.6
    return norm(lp(x, 400)) * e
def impact(**_):               # sub boom + low body + long tail
    d = 2.2; t = tt(d); sub = np.sin(2 * np.pi * (38 + 50 * np.exp(-t * 18)) * t) * np.exp(-t * 2.2)
    body = lp(noise(d), 500) * np.exp(-t * 6)
    return np.tanh(1.4 * (sub + 0.5 * norm(body))) * 0.95

def bell(gain=1, **_):         # a distant clock bell, heavily fogged
    d = 2.5; t = tt(d); x = sum(np.sin(2 * np.pi * f * t) * np.exp(-t * k) * a for f, k, a in [(220, 1.6, 1), (440.7, 2.4, 0.5), (563, 3, 0.35), (881, 4, 0.2)])
    return lp(x, 1800) * gain * 0.7

def whoosh(gain=1, **_):
    d = 0.6; n = noise(d); k = np.sin(np.pi * np.linspace(0, 1, len(n))); x = (lp(n, 500) * (1 - k) + lp(n, 2200) * k) * k ** 1.5
    return norm(x) * 0.5 * gain
def paper(gain=1, **_):
    d = 0.45; t = tt(d); return norm(bp(noise(d), 700, 5000) * np.sin(np.pi * t / d) ** 2) * 0.6 * gain
def stamp(gain=1, **_):
    d = 0.35; t = tt(d); return (np.sin(2 * np.pi * (95 + 60 * np.exp(-t * 40)) * t) * np.exp(-t * 22) + 0.5 * lp(noise(d), 1500) * np.exp(-t * 45)) * gain
def tick(gain=1, **_):
    d = 0.5; t = tt(d); return (np.sin(2 * np.pi * 880 * t) * 0.5 + np.sin(2 * np.pi * 1320 * t) * 0.3) * np.exp(-t * 9) * gain * 0.5
def rumble(dur=2, **_):
    t = tt(dur); return fades(norm(lp(noise(dur), 120)) * (t / dur) ** 0.7, 0.3, 0.3)
def flicker(dur=0.6, **_):
    t = tt(dur); gate = (np.floor(t * 24).astype(int) * 37 % 11 > 4).astype(float)
    return lp(norm(sum(np.sin(2 * np.pi * 100 * k * t) / k for k in range(1, 12)) * gate), 3500) * 0.5

def pad(dur=60, **_):          # a slow dark bed that breathes under the whole story
    t = tt(dur); x = np.zeros(len(t))
    for i, (f, a) in enumerate([(55, 1), (65.4, .55), (82.4, .5), (110.3, .28), (130.8, .16), (164.8, .12)]):
        x += a * np.sin(2 * np.pi * f * t + 0.6 * np.sin(2 * np.pi * 0.07 * t + i)) * (0.6 + 0.4 * np.sin(2 * np.pi * (0.031 + 0.013 * i) * t + i * 1.7))
    x += 0.5 * norm(bp(noise(dur), 180, 420)) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.05 * t)); return fades(norm(lp(x, 900)), 1.2, 1.5)
def crunch(gain=0.6, **_):     # boot pressing into snow
    d = 0.34; t = tt(d); e = np.minimum(1, t / 0.03) * np.exp(-t * 11); gr = (rng.random(len(t)) < 0.05 * np.exp(-t * 6)).astype(float) * rng.standard_normal(len(t)) * 3
    return norm(lp(bp(noise(d), 350, 3200) * 0.6 + bp(gr, 500, 4200), 3600) * e) * gain * 0.8
def creak(gain=1, **_):        # a board taking weight: thump, then a dry wooden groan
    d = 0.75; t = tt(d); f = 150 + 60 * np.sin(2 * np.pi * 1.6 * t) + 40 * t; p = np.cumsum(f) / SR; sl = (np.mod(p, 1) < 0.12).astype(float)
    g = sum(bp(sl, a, b) * w for a, b, w in [(420, 620, 1), (900, 1250, .8), (1800, 2300, .4)]) * np.sin(np.pi * np.clip((t - .1) / .62, 0, 1)) ** 1.4
    th = np.sin(2 * np.pi * (62 + 50 * np.exp(-t * 30)) * t) * np.exp(-t * 13) + 0.4 * lp(noise(d), 300) * np.exp(-t * 18); return (0.9 * norm(th) + 0.35 * norm(g)) * gain
def thud(gain=1, **_):         # heavy door shutting
    d = 0.9; t = tt(d); x = np.sin(2 * np.pi * (58 + 70 * np.exp(-t * 35)) * t) * np.exp(-t * 8) + 0.6 * lp(noise(d), 700) * np.exp(-t * 26) + 0.25 * bp(noise(d), 1500, 4000) * np.exp(-np.abs(t - 0.05) * 90); return np.tanh(1.5 * norm(x)) * gain
def knock(gain=1, **_):
    d = 0.22; t = tt(d); return norm(np.sin(2 * np.pi * 190 * t) * np.exp(-t * 42) + 0.6 * np.sin(2 * np.pi * 430 * t) * np.exp(-t * 60) + 0.4 * lp(noise(d), 1800) * np.exp(-t * 90)) * gain
def jingle(gain=1, **_):
    d = 0.9; t = tt(d); x = np.zeros(len(t))
    for i in range(7):
        s0 = rng.random() * 0.35; q = np.clip(t - s0, 0, None); f = 1900 + 2600 * rng.random(); x += (t > s0) * np.sin(2 * np.pi * f * q) * np.exp(-q * 14)
    return lp(norm(x), 5200) * gain * 0.6
def puffout(gain=1, **_):      # a flame going out
    d = 0.42; t = tt(d); return norm(bp(noise(d), 300, 1900) * np.minimum(1, t / 0.02) * np.exp(-t * 13)) * gain
def hay(gain=1, **_):
    d = 0.8; t = tt(d); return norm(bp(noise(d), 1200, 5200) * (rng.random(len(t)) < 0.4) * np.sin(np.pi * t / d) ** 1.5) * gain
def cloth(gain=1, **_):
    d = 0.7; t = tt(d); return norm(bp(noise(d), 500, 2600) * np.sin(np.pi * t / d) ** 2 * (0.6 + 0.4 * np.sin(2 * np.pi * 7 * t))) * gain

def firebed(dur=3, **_):       # a fire: low roar, hiss and random crackles
    t = tt(dur); x = norm(lp(noise(dur), 260)) * (0.7 + 0.3 * np.sin(2 * np.pi * 0.7 * t)) + 0.16 * norm(bp(noise(dur), 900, 5000)); cr = np.zeros(len(t))
    for _ in range(int(dur * 16)):
        i = rng.integers(0, max(1, len(t) - 2400)); n = rng.integers(200, 2000); cr[i:i + n] += rng.standard_normal(n) * np.exp(-np.arange(n) / (n / 6)) * rng.random() ** 2
    return fades(norm(x) * 0.6 + 0.9 * norm(bp(cr, 700, 6000)), 0.25, 0.4)
def roll(dur=1, **_):          # something heavy rolling down wooden shingles
    t = tt(dur); n = 9; x = norm(lp(noise(dur), 240)) * 0.5
    for k in range(n * 2):
        s0 = dur * (k / (n * 2)) ** 0.8; q = np.clip(t - s0, 0, None); x += (t > s0) * np.sin(2 * np.pi * (80 + 14 * (k % 3)) * q) * np.exp(-q * 30) * 0.8
    return fades(norm(x), 0.02, 0.08)
def crank(dur=0.95, **_):      # a cold engine turning over and dying
    t = tt(dur); f = 9.5 * (1 - 0.45 * t / dur); p = np.cumsum(f) / SR; pul = np.maximum(0, np.sin(2 * np.pi * p)) ** 3
    x = (norm(bp(noise(dur), 90, 700)) + 0.5 * np.sin(2 * np.pi * 74 * t) + 0.3 * np.sign(np.sin(2 * np.pi * 148 * t))) * (0.25 + pul); return fades(norm(lp(x, 2200)) * (1 - 0.7 * (t / dur) ** 2), 0.01, 0.12)
def icehit(gain=1, **_):       # metal on ice
    d = 0.6; t = tt(d); return norm(sum(np.sin(2 * np.pi * f * t) * np.exp(-t * k) * a for f, k, a in [(410, 16, 1), (1130, 20, .6), (1890, 26, .4), (2750, 34, .25)]) + 0.8 * lp(noise(d), 2600) * np.exp(-t * 70)) * gain
def tock(gain=1, **_):
    d = 0.09; t = tt(d); return norm(np.sin(2 * np.pi * 720 * t) * np.exp(-t * 90) + 0.5 * bp(noise(d), 1500, 4500) * np.exp(-t * 140)) * gain
def carpass(dur=1.4, **_):
    t = tt(dur); e = np.exp(-((t - dur * .5) / (dur * .2)) ** 2); return norm(lp(noise(dur), 900) * e + 0.5 * np.sin(2 * np.pi * np.cumsum(96 - 26 * t / dur) / SR) * e)
def scribble(dur=0.9, **_):
    t = tt(dur); return norm(bp(noise(dur), 1800, 6000) * (0.35 + 0.65 * np.abs(np.sin(2 * np.pi * 5.5 * t))) * np.sin(np.pi * t / dur) ** 0.4)
FX = dict(firebed=firebed, roll=roll, crank=crank, icehit=icehit, tock=tock, carpass=carpass, scribble=scribble, pad=pad, crunch=crunch, creak=creak, thud=thud, knock=knock, jingle=jingle, puffout=puffout, hay=hay, cloth=cloth, wind=wind, static=static, tune=tune, cutoff=cutoff, radiovoice=radiovoice, roomtone=roomtone, step=step, click=click, drone=drone, impact=impact, bell=bell, whoosh=whoosh, paper=paper, stamp=stamp, tick=tick, rumble=rumble, flicker=flicker)
LEVEL = dict(firebed=-27, roll=-15, crank=-18, icehit=-14, tock=-23, carpass=-25, scribble=-27, pad=-33, crunch=-19, creak=-15, thud=-11, knock=-14, jingle=-24, puffout=-23, hay=-25, cloth=-27, wind=-34, static=-30, tune=-27, cutoff=-18, radiovoice=-24, roomtone=-31, step=-20, click=-16, drone=-25, impact=-9, bell=-24, whoosh=-24, paper=-22, stamp=-14, tick=-26, rumble=-24, flicker=-24)
PAN = dict(bell=-0.3)

L = np.zeros(N); R = np.zeros(N)
for c in cues:
    f = FX.get(c['type'])
    if not f: print('skip cue', c['type']); continue
    x = f(**{k: v for k, v in c.items() if k in ('dur', 'gain')}) * db(LEVEL[c['type']]) * (c.get('gain', 1) if c['type'] not in ('step', 'bell', 'whoosh', 'paper', 'stamp', 'tick', 'crunch', 'creak', 'thud', 'knock', 'jingle', 'puffout', 'hay', 'cloth', 'icehit', 'tock') else 1)
    st = int(c['t'] * SR); x = x[:max(0, N - st)]; p = c.get('pan', PAN.get(c['type'], 0))
    L[st:st + len(x)] += x * np.sqrt(0.5 * (1 - p)) * 1.41; R[st:st + len(x)] += x * np.sqrt(0.5 * (1 + p)) * 1.41

nar = P / 'data/narration.wav'
if nar.exists():
    sr, v = wavfile.read(nar); v = v.astype(np.float64); v = v.mean(axis=1) if v.ndim > 1 else v; v /= (np.abs(v).max() + 1e-9)
    if sr != SR: v = signal.resample_poly(v, SR, sr)
    v = hp(v, 70) * db(-4); v = v[:N]; L[:len(v)] += v; R[:len(v)] += v

mix = np.stack([L, R], 1); mix /= max(1.0, np.abs(mix).max() / 0.95)
raw = P / 'data/mix_raw.wav'; wavfile.write(raw, SR, (mix * 32767).astype(np.int16))
out = P / 'data/mix.wav'
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', str(raw), '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', str(SR), str(out)], check=True)
print('wrote', out)
