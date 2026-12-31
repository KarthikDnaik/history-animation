# Mix: voice, "Deck the Halls" until the captain is knocked down, a dark piece for the riot, a real drum cadence for the morning drums, a slow carol for the trial; one real flintlock shot.
# needs in /home/claude/work/snd: ItCameUponaMidnightClear.mp3, DecktheHallsB.mp3, PreludeandAction.mp3 (incompetech.com, CC BY 4.0), fs675618.mp3 fs457210.mp3 (freesound 675618, 457210, CC0); the room tone is filtered noise, 33 dB under the voice
import json, sys, numpy as np, soundfile as sf, librosa, scipy.signal as ss, pyloudnorm as pyln
from scipy.ndimage import maximum_filter1d, uniform_filter1d
SR = 48000; E = "/home/claude/history-animation/engine/src/videos/eggnog-riot/"; O = "/home/claude/work/snd/"
W = json.load(open(E + "words.json"))["words"]; FR = 2439; N = FR * SR // 30; T = N / SR; tt = np.arange(N) / SR
def st(p):
    y, _ = librosa.load(p, sr=SR, mono=False); return (y if y.ndim == 2 else np.stack([y, y])).T.astype(np.float32)
v0, _ = librosa.load(E + "voice.mp3", sr=SR, mono=True); voice = np.zeros(N, np.float32); e = min(N, len(v0)); voice[:e] = v0[:e]
meter = pyln.Meter(SR); L = lambda x: meter.integrated_loudness(x); Lv = L(voice); G = lambda d: 10 ** (d / 20)
env = lambda P: G(np.interp(tt, [a for a, _ in P], [b for _, b in P]))[:, None]
sp = np.zeros(N, np.float32)
for o in W: sp[int(o["s"] * SR):int(o["e"] * SR)] = 1
k = int(.15 * SR); sp = np.clip(ss.filtfilt(*ss.butter(2, 3, fs=SR), np.convolve(sp, np.ones(k) / k, "same")), 0, 1)
def lay(x, t0, off): x = x[int(off * SR):]; i = int(t0 * SR); y = np.zeros((N, 2), np.float32); n = min(N - i, len(x)); y[i:i + n] = x[:n]; return y
seg = lambda x, p, q: x[int(p * SR):int(q * SR)]; deck = st(O + "DecktheHallsB.mp3"); act = st(O + "PreludeandAction.mp3"); car = st(O + "ItCameUponaMidnightClear.mp3"); dr = st(O + "fs457210.mp3")
DO, AO, CO = [float(x) for x in (sys.argv[1:4] or (0.0, 0.0, 0.0))]; HIT = 819 / 30
a = lay(deck, 0, DO); a *= G(Lv - 6.5 - L(seg(a, 0.2, 26)))
A = [(0, -20), (.10, 0), (HIT - .02, 0), (HIT + .05, -60), (HIT + .1, -70), (T, -70)]
b = lay(act, 28.6, AO); b *= G(Lv - 6.5 - L(seg(b, 29, 48)))
B = [(0, -70), (28.55, -70), (28.7, -6), (30.0, 0), (47.4, 0), (48.6, -18), (49.4, -60), (T, -70)]
d = lay(dr, 1463 / 30, 3.25); d *= G(Lv - 9.0 - L(seg(d, 48.8, 53))); D = [(0, -70), (48.7, -70), (48.75, 0), (51.9, 0), (53.4, -8), (55.5, -70), (T, -70)]
c = lay(car, 54.0, CO); c *= G(Lv - 6.5 - L(seg(c, 56, T - .3))); C = [(0, -70), (53.95, -30), (55.4, 0), (T, 1)]
bed = (a * env(A) + b * env(B) + c * env(C) + d * env(D)) * G(-4.5 * sp)[:, None]
# ---- the real flintlock, on the flash of shot "pistol" (frame 1126 + 0.62 s)
s1 = st(O + "fs675618.mp3"); fx = np.zeros((N, 2), np.float32); S0 = 1126 / 30
def put(y, at, db, pan):
    y = y / np.abs(y).max(); on = int(np.argmax(np.abs(y).max(1) > .25)); y = y[max(0, on - 48):][:int(1.6 * SR)].copy(); f = int(.6 * SR); y[-f:] *= np.linspace(1, 0, min(f, len(y)))[:, None][-f:]; i = int(at * SR); n = min(N - i, len(y)); fx[i:i + n] += y[:n] * G(db) * np.array([1 - max(0, pan), 1 + min(0, pan)])
put(s1, S0 + .62, -4, .1)
fx = ss.sosfilt(ss.butter(2, 9000, "low", fs=SR, output="sos"), fx, axis=0).astype(np.float32) * G(-4.5 * sp)[:, None] * G(-1.5)
rt = np.random.default_rng(4).normal(0, .1, (N, 2)); rt = ss.sosfilt(ss.butter(1, 260, "low", fs=SR, output="sos"), rt, axis=0); rt = ss.sosfilt(ss.butter(2, [70, 2200], "band", fs=SR, output="sos"), rt, axis=0).astype(np.float32); rt *= G(Lv - 33 - L(rt)); f = int(.1 * SR); rt[:f] *= np.linspace(0, 1, f)[:, None]
def comp(x, thr=-18., ratio=2.4, att=.008, rel=.12):
    lv = 20 * np.log10(np.abs(x) + 1e-7) - 20 * np.log10(np.abs(x).max()); gr = np.minimum(0, (thr - lv) * (1 - 1 / ratio)); a1, r1 = np.exp(-1 / (att * SR)), np.exp(-1 / (rel * SR)); out = np.empty_like(gr); g = 0.
    for i in range(len(gr)):
        c = gr[i]; g = a1 * g + (1 - a1) * c if c < g else r1 * g + (1 - r1) * c; out[i] = g
    return x * 10 ** (out / 20)
vo = comp(voice); vo *= G(Lv + 2 - L(vo)); mix = vo[:, None] + bed + fx + rt; la = int(.005 * SR)
for _ in range(4):
    mix *= G(-14 - L(mix)); e2 = uniform_filter1d(maximum_filter1d(np.abs(ss.resample_poly(mix, 4, 1, axis=0)).reshape(-1, 4, 2).max(axis=(1, 2)), 2 * la + 1), la); mix *= np.minimum(1, .82 / (e2 + 1e-9))[:, None]
f = int(.12 * SR); mix[-f:] *= np.linspace(1, 0, f)[:, None]; sf.write(O + "mix-eggnog.wav", mix.astype(np.float32), SR)
R = lambda x, p, q: round(float(20 * np.log10(np.sqrt((x[int(p * SR):int(q * SR)] ** 2).mean()) + 1e-9)), 1)
print("LUFS", round(L(mix), 2), "voice", round(L(vo), 1), "music", round(L(bed), 1), "TP", round(float(20 * np.log10(np.abs(ss.resample_poly(mix, 4, 1, axis=0)).max())), 2), "voice ends", W[-1]["e"], "file", round(len(v0) / SR, 2), "T", T)
for p, q, nm in ((0, 2.9, "hook"), (5, 7, "nog"), (20, 22, "clock"), (26, 27.2, "before"), (27.4, 28.5, "silence"), (30, 34, "riot"), (38, 39.2, "shot"), (44, 47, "defend"), (48.8, 52, "drums"), (57, 60, "drunk"), (65, 68, "trial"), (75, 78, "davis"), (80.4, 81.2, "end")): print(nm, "voice", R(vo[:, None], p, q), "music", R(bed, p, q), "fx", R(fx, p, q), "mix", R(mix, p, q))
