# Mix: the voice, a sly mystery piece that carries the story, and a carol that takes over inside the loud party and is heard through the wall. No effects, no crowds.
# needs in /home/claude/work/snd: Investigations.mp3, DecktheHallsB.mp3 (incompetech.com, CC BY 4.0)
import json, numpy as np, soundfile as sf, librosa, scipy.signal as ss, pyloudnorm as pyln
from scipy.ndimage import maximum_filter1d, uniform_filter1d
SR = 48000; E = "/home/claude/history-animation/engine/src/videos/papago-escape/"; O = "/home/claude/work/snd/"; FR = 2208; N = FR * SR // 30; T = N / SR; tt = np.arange(N) / SR
W = json.load(open(E + "words.json"))["words"]; m = pyln.Meter(SR); L = m.integrated_loudness; G = lambda d: 10 ** (d / 20)
def st(p):
    y, _ = librosa.load(p, sr=SR, mono=False); return (y if y.ndim == 2 else np.stack([y, y])).T.astype(np.float32)
v0, _ = librosa.load(E + "voice.mp3", sr=SR, mono=True); voice = np.zeros(N, np.float32); e = min(N, len(v0)); voice[:e] = v0[:e]; Lv = L(voice)
env = lambda P: G(np.interp(tt, [a for a, _ in P], [b for _, b in P]))[:, None]
sp = np.zeros(N, np.float32)
for o in W: sp[int(o["s"] * SR):int(o["e"] * SR)] = 1
k = int(.15 * SR); sp = np.clip(ss.filtfilt(*ss.butter(2, 3, fs=SR), np.convolve(sp, np.ones(k) / k, "same")), 0, 1)
def lay(x, t0, off=0.):
    x = x[int(off * SR):]; i = int(t0 * SR); y = np.zeros((N, 2), np.float32); n = min(N - i, len(x)); y[i:i + n] = x[:n]; return y
inv = st(O + "Investigations.mp3"); deck = st(O + "DecktheHallsB.mp3")
P0, P1, P2 = 776 / 30, 854 / 30, 903 / 30   # party in, outside the hut, back under the ground
a = lay(inv, 0); a *= G(Lv - 9 - L(a)); A = [(0, 0), (P0 - .15, 0), (P0 + .1, -60), (P2 - .2, -60), (P2 + .5, 0), (T - 1.2, 1), (T - .05, -30), (T, -50)]
d = lay(deck, P0 - .05); d *= G(Lv - 4.5 - L(d[int(P0 * SR):int((P0 + 6) * SR)])); D = [(0, -80), (P0 - .06, -80), (P0, 0), (P2 - .1, 0), (P2 + .5, -40), (P2 + .8, -80), (T, -80)]
d *= env(D); i1 = int(P1 * SR); mf = ss.sosfilt(ss.butter(3, 620, "low", fs=SR, output="sos"), d, axis=0).astype(np.float32) * G(2); w = np.clip((tt - P1) / .03, 0, 1)[:, None]; d = d * (1 - w) + mf * w
bed = (a * env(A) + d) * G(-4.5 * sp)[:, None]; mix = voice[:, None] * G(1) + bed; la = int(.005 * SR)
for _ in range(4):
    mix *= G(-14 - L(mix)); e2 = uniform_filter1d(maximum_filter1d(np.abs(ss.resample_poly(mix, 4, 1, axis=0)).reshape(-1, 4, 2).max(axis=(1, 2)), 2 * la + 1), la); mix *= np.minimum(1, .82 / (e2 + 1e-9))[:, None]
sf.write(O + "mix.wav", mix.astype(np.float32), SR)
print("LUFS", round(L(mix), 2), "TP", round(float(20 * np.log10(np.abs(ss.resample_poly(mix, 4, 1, axis=0)).max())), 2), "voice ends", W[-1]["e"], "T", T)
R = lambda x, p, q: round(float(20 * np.log10(np.sqrt((x[int(p * SR):int(q * SR)] ** 2).mean()) + 1e-9)), 1)
for p, q, n in ((0, 3, "hook"), (4.5, 5.2, "gap"), (P0, P1, "party"), (P1, P2, "outside"), (P2 + 1, P2 + 3, "under"), (T - 2, T - 1, "end")): print(n, "voice", R(voice[:, None], p, q), "music", R(bed, p, q))
