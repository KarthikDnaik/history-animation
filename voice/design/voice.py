# usage: python voice.py <chosen take.wav> <words.json made from that take> <out voice48.wav>
# take -> clean voice track: 48 kHz, 0.10 s lead, breath/inhale gate in the pauses (timing untouched), gentle de-ess,
# 0.8 s tail. Writes voice48.wav; words.json is re-made from it with the same lead.
import sys, json, numpy as np, soundfile as sf, librosa, scipy.signal as ss
a, sr = sf.read(sys.argv[1], dtype="float32")
y = librosa.resample(a, orig_sr=sr, target_sr=48000); sr = 48000
W = json.load(open(sys.argv[2]))["words"]  # timings relative to take0 start
g = np.ones_like(y)
for i in range(len(W) - 1):
    s0, s1 = W[i]["e"] + 0.06, W[i + 1]["s"] - 0.05
    if s1 - s0 < 0.18: continue
    i0, i1, f = int(s0 * sr), int(s1 * sr), int(0.03 * sr)
    seg = np.full(i1 - i0, 0.06, np.float32)                       # -24 dB in the pause
    seg[:f] = np.linspace(1, 0.06, f); seg[-f:] = np.linspace(0.06, 1, f)
    g[i0:i1] = np.minimum(g[i0:i1], seg)
y = y * g
# gentle de-ess: compress 5-9 kHz band peaks
b, a2 = ss.butter(4, [5000, 9000], btype="band", fs=sr); hi = ss.filtfilt(b, a2, y)
env = np.abs(ss.hilbert(hi)); env = ss.filtfilt(*ss.butter(2, 40, fs=sr), env)
thr = np.percentile(env, 97); red = np.where(env > thr, thr / (env + 1e-9), 1.0) ** 0.6
y = y - hi + hi * red
lead, tail = 0.10, 0.8
out = np.concatenate([np.zeros(int(lead * sr)), y, np.zeros(int(tail * sr))]).astype(np.float32)
out *= 0.5 / (np.abs(out).max() + 1e-9)
sf.write(sys.argv[3], out, sr)
print("voice", len(out) / sr, "s")
