# Voice direction: Your Burps Just Quit. Uh-Oh. (55.9 s)
Voice: Mike Mills – Engaging Social Media (`x2Mp3WLNhBEjiIBi4a4f`) · eleven_v4 · accepted take: take 1, 2026-12-17 (generation XPkPV20s1EgJQKcWYKmj)

Series: "It Just Stopped". Feeling: "ha, gross".
Do: guess how much gas hides in one can of soda (countdown on screen). Send: "So stop saying sorry for your burps. Say thank you." Answer: "Which drink would you give up?"
Look: the gas is a crowd of small green buddies; a grumpy pink gate muscle keeps them in; a CLOSED sign slams on the mouth; they find the BACK DOOR. The last frame meets frame 0 (mouth open, a burp on its way).
Word times: aligned offline with pocketsphinx (the take came back without word times); all 155 words found in order.
Sound: the project's mix.py got four extra effects (gurgle, toot, croak, ding); code below.

[shocked, fast] Your BURPS just QUIT! [playful] You chug a soda. The gas wants OUT. [tense] But the door is STUCK. [amused] So your neck starts to GURGLE. [whispering] Out loud. [laughing] Like you swallowed a FROG! [matter-of-fact] A tiny muscle in your throat should open to let gas out. [dryly] Yours won't. [whispering] Now you're in a quiet meeting. [surprised] Your chest goes BLORP! [whispering] Everyone looks. [dryly] You blame the chair. [cheerful] Lunch! You eat fast. [curious] Every bite sneaks in more air. [worried] Your belly blows up like a BALLOON! [dryly] Goodbye, button. [tense] But the gas STILL wants out. [mischievously] So it finds the OTHER door. [short pause] [dryly] In an elevator. [embarrassed] With SIX people. [matter-of-fact] What can't go up goes down. [tired] By bedtime, even your DOG moves out. [excited] Quick guess. How much gas hides in ONE can of soda? [amazed] Enough to fill about THREE cans! [sincere] And some people REALLY can't burp. Doctors don't know why yet. [warmly] So stop saying sorry for your burps. [playful] Say THANK you. [curious] Now, which drink would YOU give up?

## Extra effects for tools/mix.py (add to FX; LEVEL gurgle=-13, toot=-15, croak=-15, ding=-19)
```python
def gurgle(d=1.0, **_):
    """throat and tummy gurgle: low rising blips, close together"""
    x = np.zeros(int(d * SR) + SR // 4); t0 = 0.0
    while t0 < d - 0.05:
        f = rng.uniform(95, 210); u = rng.uniform(0.07, 0.15); b = sweep(f, f * rng.uniform(1.5, 2.3), u) * np.sin(np.pi * np.linspace(0, 1, int(u * SR))) ** 0.7
        i = int(t0 * SR); x[i:i + len(b)] += b * rng.uniform(0.6, 1); t0 += rng.uniform(0.05, 0.1)
    x = np.tanh(1.8 * x); return lp(x, 1500)[:int(d * SR)]
def toot(d=0.4, **_):
    """the other door: soft, buzzy, comic"""
    t = tt(d); f = 105 * (1 + 0.25 * np.sin(2 * np.pi * 2.1 * t)) * (1 - 0.25 * t / d); ph = np.cumsum(f) / SR
    x = signal.sawtooth(2 * np.pi * ph) * (0.6 + 0.4 * np.sign(np.sin(2 * np.pi * 27 * t))) ; e = np.minimum(1, t / 0.015) * np.minimum(1, (d - t) / 0.06)
    return lp(x, 750) * e
def croak(**_):
    one = lambda d, f: bp(signal.sawtooth(2 * np.pi * 62 * tt(d)), f, f * 2.6) * np.sin(np.pi * np.linspace(0, 1, int(d * SR))) ** 0.6
    return np.concatenate([one(0.12, 330), np.zeros(int(0.05 * SR)), one(0.24, 430)])
def ding(**_): return bell()[:int(0.9 * SR)] * 1.0
```

Mix note: the whispered lines came back about 10 dB quieter than the rest; they were lifted 7-8 dB (timing unchanged), and the gurgle was moved off "Out loud".
