# usage: python words.py <voice48.wav> <engine words.json>   (run in the tts folder with script.txt)
# word timings for the chosen take: faster-whisper word stamps aligned onto the canonical script words (line numbers kept)
import sys, json, re, difflib, numpy as np, soundfile as sf, librosa
from faster_whisper import WhisperModel
LINES = [l.strip() for l in open("script.txt") if l.strip()]
wav, out, lead = sys.argv[1], sys.argv[2], float(sys.argv[3]) if len(sys.argv) > 3 else 0.0
a, sr = sf.read(wav, dtype="float32")
if a.ndim > 1: a = a.mean(1)
y = librosa.resample(a, orig_sr=sr, target_sr=16000)
wm = WhisperModel("small.en", device="cpu", compute_type="int8")
segs, _ = wm.transcribe(y, language="en", word_timestamps=True)
H = [(w.word.strip(), w.start, w.end) for s in segs for w in s.words]
# whisper writes numbers as digits; map the ones in the script back to its words, e.g. {"1700s": ["seventeen", "hundreds"]}
NUMS = json.load(open("nums.json")) if __import__("os").path.exists("nums.json") else {}
norm = lambda s: re.sub(r"[^a-z0-9]", "", s.lower())
canon = [(w, li) for li, L in enumerate(LINES) for w in L.replace("-", " ").split()]
# expand whisper numerals so they match the spelled script
exp = []
for w, s, e in H:
    n = norm(w)
    rep = NUMS.get(n)
    if rep: d = (e - s) / len(rep); exp += [(r, s + i * d, s + (i + 1) * d) for i, r in enumerate(rep)]
    else: exp.append((n, s, e))
sm = difflib.SequenceMatcher(None, [norm(w) for w, _ in canon], [w for w, _, _ in exp], autojunk=False)
T = [None] * len(canon)
for tag, i1, i2, j1, j2 in sm.get_opcodes():
    if tag in ("equal", "replace"):
        for k in range(min(i2 - i1, j2 - j1)): T[i1 + k] = exp[j1 + k][1:]
for i in range(len(T)):
    if T[i] is None:
        p = next((T[j] for j in range(i - 1, -1, -1) if T[j]), (0, 0)); T[i] = (p[1], p[1] + 0.05)
words = [{"w": w, "s": round(T[i][0] + lead, 3), "e": round(T[i][1] + lead, 3), "line": li} for i, (w, li) in enumerate(canon)]
json.dump({"words": words, "duration": round(len(a) / sr + 0.0, 3)}, open(out, "w"), indent=0)
print(len(words), "words,", sum(1 for t in T if t), "timed; dur", len(a) / sr)
