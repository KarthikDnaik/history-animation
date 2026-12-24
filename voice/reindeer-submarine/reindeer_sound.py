# Clean mix: voice, music, quiet room tone and one real siren (the thing the ending is about). No foley, no jingles, no crowd.
import json, numpy as np, soundfile as sf, librosa, scipy.signal as ss, pyloudnorm as pyln
from scipy.ndimage import maximum_filter1d, uniform_filter1d
SR = 48000; E = "/home/claude/history-animation/engine/src/videos/reindeer-submarine/"; O = "/home/claude/work/snd/"
W = json.load(open(E + "words.json"))["words"]; FR = 2184; N = FR * SR // 30; T = N / SR; tt = np.arange(N) / SR
def st(p):
    y, _ = librosa.load(p, sr=SR, mono=False); return (y if y.ndim == 2 else np.stack([y, y])).T.astype(np.float32)
v0, _ = librosa.load(E + "voice.mp3", sr=SR, mono=True); voice = np.zeros(N, np.float32); e = min(N, len(v0)); voice[:e] = v0[:e]
meter = pyln.Meter(SR); L = lambda x: meter.integrated_loudness(x); Lv = L(voice); G = lambda d: 10 ** (d / 20)
env = lambda P: G(np.interp(tt, [a for a, _ in P], [b for _, b in P]))[:, None]
sp = np.zeros(N, np.float32)
for o in W: sp[int(o["s"] * SR):int(o["e"] * SR)] = 1
k = int(.15 * SR); sp = np.clip(ss.filtfilt(*ss.butter(2, 3, fs=SR), np.convolve(sp, np.ones(k) / k, "same")), 0, 1)
def lay(x, t0, off): x = x[int(off * SR):]; i = int(t0 * SR); y = np.zeros((N, 2), np.float32); n = min(N - i, len(x)); y[i:i + n] = x[:n]; return y
# ---- the celesta enters on "live reindeer"; strings join as the boat dives (27.5 s); Silent Night on a music box for the zoo
a = lay(st(O + "sugar.mp3"), 0, 8.65); seg = lambda x, p, q: x[int(p * SR):int(q * SR)]
a *= G(Lv - 7.3 - L(seg(a, 2, 26)))
A = [(0, -40), (.25, 0), (26.0, 0), (27.4, -1), (28.8, -4.5), (43.8, -4.5), (44.4, -9), (46.3, -8), (48.4, -5), (52.7, -5), (53.6, -3), (54.7, -6), (58.2, -6), (60.4, -5), (62.4, -4), (63.4, -20), (64.2, -70), (T, -70)]
b = lay(st(O + "silent.mp3"), 63.05, 12.45); b *= G(Lv - 7.0 - L(seg(b, 63.4, 72.3))); B = [(0, -70), (63.0, -40), (63.2, 0), (66.9, 0), (68.0, -2), (69.8, 0), (71.9, 2), (72.4, -3), (72.78, -30), (T, -40)]
bed = a * env(A) + b * env(B); bed *= G(-4.5 * sp)[:, None]
# ---- the siren: a real one winding up and down, far away (BigSoundBank 3257, CC0)
s0 = st(O + "siren.mp3"); x = s0[int(.9 * SR):int(4.6 * SR)].copy(); d = s0[int(48.2 * SR):int(53.5 * SR)].copy(); f = int(.5 * SR); r = np.linspace(0, 1, f)[:, None]; x[-f:] = x[-f:] * np.sqrt(1 - r) + d[:f] * np.sqrt(r); x = np.concatenate([x, d[f:]])
x = ss.sosfilt(ss.butter(2, [260, 2100], "band", fs=SR, output="sos"), x, axis=0); rs = np.random.default_rng(4); n = int(1.6 * SR); ir = np.exp(-np.arange(n) / (.42 * SR))[:, None] * rs.normal(size=(n, 2)); ir /= np.sqrt((ir ** 2).sum(0)); wet = np.stack([ss.fftconvolve(x[:, c], ir[:, c])[: len(x)] for c in (0, 1)], 1); x = (x * .45 + wet * .7).astype(np.float32)
sir = lay(x, 66.55, 0); sir *= G(Lv - 10.5 - L(seg(sir, 67.2, 71.0))) ; sir *= env([(0, 0), (66.5, -12), (67.4, -2), (68.2, 0), (69.8, -1), (71.2, -5), (72.3, -10), (T, -30)]); sir *= G(-5.0 * sp)[:, None]
rt = st(O + "v0032.mp3"); rt = np.tile(rt, (N // len(rt) + 1, 1))[:N]; rt = ss.sosfilt(ss.butter(2, [70, 2200], "band", fs=SR, output="sos"), rt, axis=0).astype(np.float32); rt *= G(Lv - 33 - L(rt)); f = int(.1 * SR); rt[:f] *= np.linspace(0, 1, f)[:, None]
def comp(x, thr=-18., ratio=2.4, att=.008, rel=.12):
    lv = 20 * np.log10(np.abs(x) + 1e-7) - 20 * np.log10(np.abs(x).max()); gr = np.minimum(0, (thr - lv) * (1 - 1 / ratio)); a1, r1 = np.exp(-1 / (att * SR)), np.exp(-1 / (rel * SR)); out = np.empty_like(gr); g = 0.
    for i in range(len(gr)):
        c = gr[i]; g = a1 * g + (1 - a1) * c if c < g else r1 * g + (1 - r1) * c; out[i] = g
    return x * 10 ** (out / 20)
vo = comp(voice); vo *= G(Lv + 2 - L(vo)); mix = vo[:, None] + bed + sir + rt; la = int(.005 * SR)
for _ in range(4):
    mix *= G(-14 - L(mix)); e2 = uniform_filter1d(maximum_filter1d(np.abs(ss.resample_poly(mix, 4, 1, axis=0)).reshape(-1, 4, 2).max(axis=(1, 2)), 2 * la + 1), la); mix *= np.minimum(1, .82 / (e2 + 1e-9))[:, None]
f = int(.08 * SR); mix[-f:] *= np.linspace(1, 0, f)[:, None]; sf.write(O + "mix.wav", mix.astype(np.float32), SR)
R = lambda x, p, q: round(float(20 * np.log10(np.sqrt((x[int(p * SR):int(q * SR)] ** 2).mean()) + 1e-9)), 1)
print("LUFS", round(L(mix), 2), "voice", round(L(vo), 1), "music", round(L(bed), 1), "TP", round(float(20 * np.log10(np.abs(ss.resample_poly(mix, 4, 1, axis=0)).max())), 2))
for p, q, nm in ((1, 3.4, "hook"), (3.5, 4.05, "gap"), (15, 16.3, "admiral"), (28.6, 29.2, "dive gap"), (44.4, 45.9, "moss ran out"), (53, 54.2, "war"), (63.4, 64.8, "zoo"), (67.6, 68.3, "siren gap"), (69.5, 69.9, "gap2"), (72, 72.7, "end")): print(nm, "voice", R(vo[:, None], p, q), "music", R(bed, p, q), "siren", R(sir, p, q), "mix", R(mix, p, q))
