# shorten sentence pauses longer than MAX to MAX (cut from the middle of the silence, 20 ms crossfades)
import json, sys, numpy as np, soundfile as sf
a, sr = sf.read(sys.argv[1], dtype="float32"); W = json.load(open(sys.argv[2]))["words"]; MAX = float(sys.argv[4]) if len(sys.argv) > 4 else 0.62; X = int(0.02 * sr)
cuts = []
for i in range(len(W) - 1):
    g = W[i + 1]["s"] - W[i]["e"]
    if W[i+1]["e"] - W[i+1]["s"] < 0.05 or W[i]["e"] - W[i]["s"] < 0.05: continue
    if g > MAX + 0.05: m = (W[i]["e"] + W[i + 1]["s"]) / 2; d = g - MAX; cuts.append((int((m - d / 2) * sr), int((m + d / 2) * sr)))
out, p = [], 0
for c0, c1 in cuts:
    seg = a[p:c0].copy()
    out.append(seg); p = c1
out.append(a[p:])
for k in range(1, len(out)):  # crossfade joins
    prev, cur = out[k - 1], out[k]; f = min(X, len(prev), len(cur))
    cur[:f] = prev[-f:] * np.linspace(1, 0, f) + cur[:f] * np.linspace(0, 1, f); out[k - 1] = prev[:-f]
y = np.concatenate(out); sf.write(sys.argv[3], y, sr); print(len(cuts), "cuts", round(len(a) / sr, 2), "->", round(len(y) / sr, 2))
