"""Make an accepted narration take the TIMING MASTER of a project. Audio in, timings out; it never changes the words.

  scripts/py import_narration.py <project> --audio take.mp3 [--words <folder>/words.py]          one full take
  scripts/py import_narration.py <project> --audio s01.mp3 s02.mp3 ... [--words ...]              one file per sentence
  scripts/py import_narration.py <project> --audio take.mp3 --times take1.words.txt               best without Whisper

--times: the word start times that came back with the take, as "word seconds" pairs in spoken order (tags are ignored):
  Why 0.16 does 0.44 metal 0.64 ...     Every script word must be there, in order, or it stops.

Writes data/narration.wav (24 kHz mono, trimmed, with the script's lead and outro silence) + data/lines.json, then runs
words.py for data/words.json. Re-run it after EVERY replacement take, then re-run lip sync, check, cues and QC.

Line times: with Whisper available, words.py aligns the spoken words and line times come from them. Without Whisper,
line ends are matched to the real pauses in the take (speech-time position + pause length), and words are spread
inside each line as words.py already does. That is close, not exact: data/lines.json says which method was used.
"""
import argparse, json, os, re, subprocess, sys
from pathlib import Path
import numpy as np
from scipy.io import wavfile

SR, HOP = 24000, 240                                             # 10 ms frames


def load(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(path), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'],
                         capture_output=True, check=True).stdout
    x = np.frombuffer(raw, dtype=np.float32).astype(np.float64)
    if not len(x) or np.abs(x).max() < 1e-4: sys.exit('the take is empty or silent')
    return x


def frames_rms(x):
    n = len(x) // HOP; return np.sqrt(np.mean(x[:n * HOP].reshape(n, HOP) ** 2, axis=1))


def quiet_mask(x):
    r = frames_rms(x); return r < 0.035 * np.percentile(r, 95)


def pauses(q, min_frames=6):
    """[(start, end)] in frames, inside speech"""
    out, st = [], None
    for f, v in enumerate(np.append(q, False)):
        if v and st is None: st = f
        if not v and st is not None:
            if f - st >= min_frames and st > 0 and f < len(q): out.append((st, f))
            st = None
    return out


def weight(text):
    """rough spoken length: letters, plus a little per word"""
    ws = re.findall(r"[A-Za-z0-9']+", text); return sum(len(w) for w in ws) + 1.5 * len(ws) + 1e-6


def line_weights(texts, words_py):
    """spoken length of each line, measured by having the local Kokoro voice say it (as voice.py does for its cuts);
    letter counts if that voice is not installed. Only the proportions are used, never this audio."""
    try:
        sys.path.insert(0, str(Path(words_py).parent)); import voice
        from kokoro_onnx import Kokoro
        k = Kokoro(str(voice.KDIR / 'kokoro-v1.0.onnx'), str(voice.KDIR / 'voices-v1.0.bin'))
        return np.array([max(0.05, float(np.sum(~quiet_mask(np.asarray(k.create(t, voice='am_michael', speed=1.0, lang='en-us')[0], dtype=np.float64))) * HOP / SR)) for t in texts])
    except Exception: return np.array([weight(t) for t in texts])


def match(expected, cand, sigma, need):
    """pick one pause per boundary, in order. expected: speech-time targets; cand: (speech_pos, length_s);
    need[j]: True = a sentence end (must be a pause), False = may fall between words (None)"""
    M, K, INF = len(expected), len(cand), 1e18
    miss = lambda j: 1e6 if need[j] else 1.2
    cost = np.full((M + 1, K + 1), INF); back = {}; cost[0, :] = 0
    for j in range(1, M + 1):
        for k in range(K + 1):
            best = cost[j - 1, k] + miss(j - 1); b = (j - 1, k, None)
            if k and cost[j, k - 1] < best: best = cost[j, k - 1]; b = (j, k - 1, 'skip')
            if k:
                pos, ln = cand[k - 1]
                c = cost[j - 1, k - 1] + ((pos - expected[j - 1]) / sigma) ** 2 - 4.0 * min(ln, 0.6)
                if c < best: best = c; b = (j - 1, k - 1, k - 1)
            cost[j, k] = best; back[j, k] = b
    pick, j, k = [None] * M, M, K
    while j:
        pj, pk, v = back[j, k]
        if v != 'skip': pick[j - 1] = v
        j, k = pj, pk
    return pick


def line_times(x, S, w):
    """[(start, end)] per script line, in seconds of x, from the pauses in the take"""
    texts = [l['text'] for l in S['lines']]; q = quiet_mask(x); P = pauses(q)
    speech = np.concatenate([[0], np.cumsum(~q)]) * HOP / SR       # speech time elapsed at each frame
    exp = np.cumsum(w)[:-1] / w.sum() * speech[-1]
    need = [bool(re.search(r'[.?!]["\')]*$', t.strip())) for t in texts[:-1]]
    cand = [(speech[a], (b - a) * HOP / SR) for a, b in P]
    if sum(need) > len(cand): sys.exit(f'{sum(need)} sentence ends but only {len(cand)} pauses: wrong take for this script?')
    sigma = 0.35; pick = match(exp, cand, sigma, need)
    # targets between words: re-placed inside the matched neighbours, by length
    T = lambda f: f * HOP / SR; n = len(x) / SR; cuts = [(0.0, 0.0)]; loose = []
    anchors = {j: P[k] for j, k in enumerate(pick) if k is not None}
    for j in range(len(texts) - 1):
        if j in anchors: cuts.append((T(anchors[j][0]), T(anchors[j][1]))); continue
        lo = max([a for a in anchors if a < j], default=None); hi = min([a for a in anchors if a > j], default=None)
        t0 = T(anchors[lo][1]) if lo is not None else 0.0; t1 = T(anchors[hi][0]) if hi is not None else n
        i0 = lo + 1 if lo is not None else 0; i1 = hi + 1 if hi is not None else len(texts)
        c = t0 + (t1 - t0) * w[i0:j + 1].sum() / w[i0:i1].sum(); cuts.append((c, c)); loose.append(j)
    cuts.append((n, n)); off = [abs(cand[k][0] - exp[j]) for j, k in enumerate(pick) if k is not None]
    return [(cuts[i][1], cuts[i + 1][0]) for i in range(len(texts))], loose, max(off, default=0.0)


def given_times(path, S, shift):
    """word times supplied with the take -> (lines, words); shift = seconds to add (lead minus trimmed silence)"""
    norm = lambda w: re.sub(r'[^a-z0-9]+', '', w.lower())
    raw = re.sub(r'\[[^\]]*\]\s*[\d.]*', ' ', Path(path).read_text()); got = [(w, float(t)) for w, t in re.findall(r'(\S+)\s+(\d+(?:\.\d+)?)(?=\s|$)', raw)]
    toks = [(w, i) for i, l in enumerate(S['lines']) for w in l['text'].split() if norm(w)]
    for k, (w, i) in enumerate(toks):
        if k >= len(got) or norm(got[k][0]) != norm(w): sys.exit(f'--times differs from the script at word {k + 1}: script "{w}", take "{got[k][0] if k < len(got) else "(end)"}"')
    if len(got) != len(toks): sys.exit(f'the take has {len(got) - len(toks)} extra word(s) after the script ends')
    st = [t + shift for _, t in got]; words = []
    for k, (w, i) in enumerate(toks):
        nxt = st[k + 1] if k + 1 < len(st) else st[k] + 0.6
        words.append({'w': w, 'line': i, 's': round(st[k], 3), 'e': round(min(nxt - 0.02, st[k] + 0.9), 3)})
    lines = [((ws := [x for x in words if x['line'] == i])[0]['s'], ws[-1]['e']) for i in range(len(S['lines']))]
    return lines, words


def whisper_host():
    """Whisper's file host must be reachable, or its download hangs on retries: then run offline (fails at once)"""
    os.environ['HF_HUB_DISABLE_XET'] = '1'
    r = subprocess.run(['curl', '-sS', '-o', '/dev/null', '-m', '10', 'https://us.aws.cdn.hf.co/'], capture_output=True)
    if r.returncode: os.environ['HF_HUB_OFFLINE'] = '1'


def whisper_ok():
    try:
        from faster_whisper import WhisperModel
        WhisperModel('small.en', device='cpu', compute_type='int8'); return True
    except Exception: return False


def main():
    ap = argparse.ArgumentParser(); ap.add_argument('project'); ap.add_argument('--audio', required=True, nargs='+')
    ap.add_argument('--words', help='path to words.py (default: next to this file, or <project>/../scripts)')
    ap.add_argument('--times', help='word start times returned with the take')
    ap.add_argument('--no-whisper', action='store_true'); a = ap.parse_args()
    P = Path(a.project).resolve(); S = json.loads((P / 'script.json').read_text())
    bad = [l['text'] for l in S['lines'] if re.search(r'\[[^\]]*\]|<[^>]*>', l['text'] + ' ' + str(l.get('caps', '')))]
    if bad: sys.exit('performance tags belong in VOICE-DIRECTION.md, not in script.json:\n  ' + '\n  '.join(bad))
    here = Path(__file__).resolve().parent
    words = next((p for p in [Path(a.words)] if p.exists()), None) if a.words else \
        next((p for p in [here / 'words.py', P.parent / 'scripts/words.py'] if p.exists()), None)
    if not words: sys.exit('words.py not found: pass --words <faceless-shorts>/scripts/words.py')
    L = S['lines']; groups, cur = [], []                              # whole sentences
    for i, l in enumerate(L):
        cur.append(i)
        if re.search(r'[.?!]["\')]*$', l['text'].strip()) or i == len(L) - 1: groups.append(cur); cur = []
    if len(a.audio) == 1: groups = [list(range(len(L)))]
    elif len(a.audio) != len(groups): sys.exit(f'{len(a.audio)} files for {len(groups)} sentences (or give one full take)')
    lead = float(S.get('lead', 0.35)); outro = float(S.get('outro', 0.9)); W = line_weights([l['text'] for l in L], words)
    parts, t, times, loose, off, clip = [np.zeros(int(lead * SR))], lead, [], [], 0.0, 0.0
    for n, (f, g) in enumerate(zip(a.audio, groups)):
        x = load(f); on = np.where(~quiet_mask(x))[0]; cut0 = max(0, on[0] * HOP - HOP) / SR; x = x[max(0, on[0] * HOP - HOP):min(len(x), (on[-1] + 4) * HOP)]
        clip = max(clip, float(np.mean(np.abs(x) > 0.995)))
        tt, lo, of = line_times(x, {'lines': [L[i] for i in g]}, W[g]) if len(g) > 1 else ([(0.0, len(x) / SR)], [], 0.0)
        times += [(t + u, t + v) for u, v in tt]; loose += [g[k] for k in lo]; off = max(off, of); parts.append(x); t += len(x) / SR
        if n < len(groups) - 1: gap = float(L[g[-1]].get('gap', S.get('gap', 0.3))); parts.append(np.zeros(int(gap * SR))); t += int(gap * SR) / SR
    parts.append(np.zeros(int(outro * SR))); y = np.concatenate(parts); y = y / np.abs(y).max() * 0.9
    (P / 'data').mkdir(exist_ok=True); wav = P / 'data/narration.wav'
    wavfile.write(wav, SR, (y * 32767).astype(np.int16)); dur = len(y) / SR
    if a.times:
        if len(a.audio) != 1: sys.exit('--times needs one full take')
        times, words_out = given_times(a.times, S, lead - cut0)
        if words_out[-1]['s'] > dur: sys.exit('--times runs past the end of the audio: wrong take?')
    whisper_host(); use_w = not a.no_whisper and not a.times and whisper_ok()
    meta = {'duration': round(dur, 3), 'voice': S.get('voice'), 'timing': 'given' if a.times else 'whisper' if use_w else 'pauses', 'audio': [Path(f).name for f in a.audio],
            'lines': [{'i': i, 'text': S['lines'][i]['text'], 'start': round(s, 3), 'end': round(e, 3)} for i, (s, e) in enumerate(times)]}
    (P / 'data/lines.json').write_text(json.dumps(meta, indent=1))
    for stale in ('words.json', 'mouth.json', 'level.json', 'cues.json', 'mix.wav'): (P / 'data' / stale).unlink(missing_ok=True)
    if a.times:
        (P / 'data/words.json').write_text(json.dumps(words_out, indent=1))
        for l in meta['lines']: print(f"{l['i']:2d} {l['start']:6.2f}-{l['end']:6.2f}  {l['text']}")
        print(f'narration {dur:.2f} s · timing: given with the take · {len(words_out)} words'); return
    cmd = [sys.executable, str(words), str(P)]
    if use_w: (P / 'data/_take.wav').write_bytes(wav.read_bytes()); cmd += ['--audio', str(P / 'data/_take.wav')]
    subprocess.run(cmd, check=True); (P / 'data/_take.wav').unlink(missing_ok=True)
    if use_w:
        m = json.loads((P / 'data/lines.json').read_text()); m.update(timing='whisper', voice=S.get('voice'), audio=[Path(f).name for f in a.audio])
        (P / 'data/lines.json').write_text(json.dumps(m, indent=1))
    for l in json.loads((P / 'data/lines.json').read_text())['lines']: print(f"{l['i']:2d} {l['start']:6.2f}-{l['end']:6.2f}  {l['text']}")
    print(f"narration {dur:.2f} s · timing: {meta['timing']} · clipped samples {clip:.4%}")
    if not use_w:
        print(f'largest pause drift {off:.2f} s · cuts with no pause (placed by length): {loose or "none"}')
        if off > 1.2: print('CHECK: a line end is far from where its text should fall. Confirm the take says this exact script.')


if __name__ == '__main__':
    main()
