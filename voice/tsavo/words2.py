# words.py, but whisper runs on ~25 s pieces cut at silences (one long pass lost sync after ~70 s)
import sys, json, re, difflib, numpy as np, soundfile as sf, librosa
from faster_whisper import WhisperModel
LINES = [l.strip() for l in open("script.txt") if l.strip()]
wav, out, lead = sys.argv[1], sys.argv[2], float(sys.argv[3]) if len(sys.argv) > 3 else 0.0
a, sr = sf.read(wav, dtype="float32")
if a.ndim > 1: a = a.mean(1)
y = librosa.resample(a, orig_sr=sr, target_sr=16000)
fr = np.array([np.abs(y[i:i + 160]).max() for i in range(0, len(y) - 160, 160)])  # 10 ms frames
quiet = fr < 0.01
cuts = [0]
while True:
    t = cuts[-1] + 2500  # 25 s
    if t >= len(fr) - 500: break
    best = None
    for k in range(t - 600, min(t + 600, len(fr) - 30)):
        if quiet[k:k + 30].all(): best = k + 15; break
    if best is None: best = t
    cuts.append(best)
cuts.append(len(fr))
wm = WhisperModel("small.en", device="cpu", compute_type="int8")
H = []
for c0, c1 in zip(cuts, cuts[1:]):
    segs, _ = wm.transcribe(y[c0 * 160:c1 * 160], language="en", word_timestamps=True)
    H += [(w.word.strip(), w.start + c0 / 100, w.end + c0 / 100) for s in segs for w in s.words]
NUMS = json.load(open("nums.json"))
norm = lambda s: re.sub(r"[^a-z0-9]", "", s.lower())
canon = [(w, li) for li, L in enumerate(LINES) for w in L.replace("-", " ").split()]
exp = []
for w, s, e in H:
    n = norm(w); rep = NUMS.get(n)
    if rep: d = (e - s) / len(rep); exp += [(r, s + i * d, s + (i + 1) * d) for i, r in enumerate(rep)]
    else: exp.append((n, s, e))
sm = difflib.SequenceMatcher(None, [norm(w) for w, _ in canon], [w for w, _, _ in exp], autojunk=False)
T = [None] * len(canon)
for tag, i1, i2, j1, j2 in sm.get_opcodes():
    if tag in ("equal", "replace"):
        for k in range(min(i2 - i1, j2 - j1)): T[i1 + k] = exp[j1 + k][1:]
miss = sum(1 for t in T if t is None)
for i in range(len(T)):
    if T[i] is None:
        p = next((T[j] for j in range(i - 1, -1, -1) if T[j]), (0, 0)); T[i] = (p[1], p[1] + 0.05)
words = [{"w": w, "s": round(T[i][0] + lead, 3), "e": round(T[i][1] + lead, 3), "line": li} for i, (w, li) in enumerate(canon)]
json.dump({"words": words, "duration": round(len(a) / sr, 3)}, open(out, "w"), indent=0)
print(len(words), "words, missing", miss, "cuts", [c / 100 for c in cuts], " ".join(w for w, _, _ in H)[-200:])
