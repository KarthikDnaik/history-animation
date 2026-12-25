# Clean mix: voice, music and a quiet room tone. No foley, no jingles, no crowd.
import json, numpy as np, soundfile as sf, librosa, scipy.signal as ss, pyloudnorm as pyln
from scipy.ndimage import maximum_filter1d, uniform_filter1d
SR = 48000; E = "/home/claude/history-animation/engine/src/videos/santa-bones/"; O = "/home/claude/work/snd/"
W = json.load(open(E + "words.json"))["words"]; FR = 2382; C0 = 41.45; D0 = 71.94; N = FR * SR // 30; T = N / SR; tt = np.arange(N) / SR
def st(p):
    y, _ = librosa.load(p, sr=SR, mono=False); return (y if y.ndim == 2 else np.stack([y, y])).T.astype(np.float32)
v0, _ = librosa.load(E + "voice.mp3", sr=SR, mono=True); voice = np.zeros(N, np.float32); e = min(N, len(v0)); voice[:e] = v0[:e]
meter = pyln.Meter(SR); L = lambda x: meter.integrated_loudness(x); Lv = L(voice); G = lambda d: 10 ** (d / 20)
env = lambda P: G(np.interp(tt, [a for a, _ in P], [b for _, b in P]))[:, None]
sp = np.zeros(N, np.float32)
for o in W: sp[int(o["s"] * SR):int(o["e"] * SR)] = 1
k = int(.15 * SR); sp = np.clip(ss.filtfilt(*ss.butter(2, 3, fs=SR), np.convolve(sp, np.ones(k) / k, "same")), 0, 1)
def lay(x, t0, off): x = x[int(off * SR):]; i = int(t0 * SR); y = np.zeros((N, 2), np.float32); n = min(N - i, len(x)); y[i:i + n] = x[:n]; return y
# ---- a quiet harp mystery for the theft; "Adeste Fideles" on a music box from "Because of what he did at night"; the harp again for Venice and the laboratory; Adeste's last bars to close
seg = lambda x, p, q: x[int(p * SR):int(q * SR)]; door = st(O + "TheOtherSideoftheDoor.mp3"); ade = st(O + "AdesteFidelesShorter.mp3")
a = lay(door, 0, .62); a *= G(Lv - 8.5 - L(seg(a, 2, 34)))
A = [(0, -40), (.12, 0), (3.0, 0), (15.6, -1), (18.6, 1), (20.4, -3), (24.8, -2), (32.0, 0), (35.6, -2), (36.5, -30), (37.0, -70), (T, -70)]
b = lay(ade, 36.05, .30); b *= G(Lv - 9.0 - L(seg(b, 38, 62))); B = [(0, -70), (36.0, -40), (36.15, 0), (61.0, 1), (63.6, 0), (64.6, -30), (65.2, -70), (T, -70)]
c = lay(door, 64.0, C0); c *= G(Lv - 9.0 - L(seg(c, 65, 72))); C = [(0, -70), (63.9, -40), (64.6, 0), (71.9, -1), (72.75, -30), (73.2, -70), (T, -70)]
d = lay(ade, 72.45, D0); d *= G(Lv - 8.0 - L(seg(d, 73, 78))); D = [(0, -70), (72.4, -40), (72.7, 0), (T, 1)]
bed = a * env(A) + b * env(B) + c * env(C) + d * env(D); bed *= G(-4.5 * sp)[:, None]
rt = st(O + "v0032.mp3"); rt = np.tile(rt, (N // len(rt) + 1, 1))[:N]; rt = ss.sosfilt(ss.butter(2, [70, 2200], "band", fs=SR, output="sos"), rt, axis=0).astype(np.float32); rt *= G(Lv - 33 - L(rt)); f = int(.1 * SR); rt[:f] *= np.linspace(0, 1, f)[:, None]
def comp(x, thr=-18., ratio=2.4, att=.008, rel=.12):
    lv = 20 * np.log10(np.abs(x) + 1e-7) - 20 * np.log10(np.abs(x).max()); gr = np.minimum(0, (thr - lv) * (1 - 1 / ratio)); a1, r1 = np.exp(-1 / (att * SR)), np.exp(-1 / (rel * SR)); out = np.empty_like(gr); g = 0.
    for i in range(len(gr)):
        c = gr[i]; g = a1 * g + (1 - a1) * c if c < g else r1 * g + (1 - r1) * c; out[i] = g
    return x * 10 ** (out / 20)
vo = comp(voice); vo *= G(Lv + 2 - L(vo)); mix = vo[:, None] + bed + rt; la = int(.005 * SR)
for _ in range(4):
    mix *= G(-14 - L(mix)); e2 = uniform_filter1d(maximum_filter1d(np.abs(ss.resample_poly(mix, 4, 1, axis=0)).reshape(-1, 4, 2).max(axis=(1, 2)), 2 * la + 1), la); mix *= np.minimum(1, .82 / (e2 + 1e-9))[:, None]
f = int(.08 * SR); mix[-f:] *= np.linspace(1, 0, f)[:, None]; sf.write(O + "mix.wav", mix.astype(np.float32), SR)
R = lambda x, p, q: round(float(20 * np.log10(np.sqrt((x[int(p * SR):int(q * SR)] ** 2).mean()) + 1e-9)), 1)
print("LUFS", round(L(mix), 2), "voice", round(L(vo), 1), "music", round(L(bed), 1), "TP", round(float(20 * np.log10(np.abs(ss.resample_poly(mix, 4, 1, axis=0)).max())), 2))
for p, q, nm in ((0.3, 2.9, "hook"), (3.0, 3.25, "gap"), (12, 14, "tomb"), (31.4, 32.1, "gap2"), (36.5, 38.5, "at night"), (45, 47, "gold"), (52, 55, "secret"), (61, 61.3, "gap3"), (68.5, 71.5, "scientist"), (72.7, 73.6, "same man"), (78.85, 79.3, "end")): print(nm, "voice", R(vo[:, None], p, q), "music", R(bed, p, q), "mix", R(mix, p, q))
