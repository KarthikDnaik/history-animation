# Mix: voice, "Angels We Have Heard on High" for 1952 and for the end, "We Wish You a Merry Christmas" for Guam; a real recording of bombers in formation when the plane passes and when the islands hear it.
# needs in /home/claude/work/snd: AngelsWeHaveHeard.mp3, WeWishyouaMerryChristmas.mp3 (incompetech.com, CC BY 4.0), fs437892.mp3 (freesound 437892, CC0); the room tone is filtered noise, 33 dB under the voice
import json, sys, numpy as np, soundfile as sf, librosa, scipy.signal as ss, pyloudnorm as pyln
from scipy.ndimage import maximum_filter1d, uniform_filter1d
SR = 48000; E = "/home/claude/history-animation/engine/src/videos/christmas-drop/"; O = "/home/claude/work/snd/"
W = json.load(open(E + "words.json"))["words"]; FR = 2460; N = FR * SR // 30; T = N / SR; tt = np.arange(N) / SR
def st(p):
    y, _ = librosa.load(p, sr=SR, mono=False); return (y if y.ndim == 2 else np.stack([y, y])).T.astype(np.float32)
v0, _ = librosa.load(E + "voice.mp3", sr=SR, mono=True); voice = np.zeros(N, np.float32); e = min(N, len(v0)); voice[:e] = v0[:e]
meter = pyln.Meter(SR); L = lambda x: meter.integrated_loudness(x); Lv = L(voice); G = lambda d: 10 ** (d / 20)
env = lambda P: G(np.interp(tt, [a for a, _ in P], [b for _, b in P]))[:, None]
sp = np.zeros(N, np.float32)
for o in W: sp[int(o["s"] * SR):int(o["e"] * SR)] = 1
k = int(.15 * SR); sp = np.clip(ss.filtfilt(*ss.butter(2, 3, fs=SR), np.convolve(sp, np.ones(k) / k, "same")), 0, 1)
def lay(x, t0, off): x = x[int(off * SR):]; i = int(t0 * SR); y = np.zeros((N, 2), np.float32); n = min(N - i, len(x)); y[i:i + n] = x[:n]; return y
seg = lambda x, p, q: x[int(p * SR):int(q * SR)]; ang = st(O + "AngelsWeHaveHeard.mp3"); wis = st(O + "WeWishyouaMerryChristmas.mp3"); pl = st(O + "fs437892.mp3")
a = lay(ang, 0, 0.05); a *= G(Lv - 4.5 - L(seg(a, 0.2, 30))); A = [(0, -20), (.10, 0), (34.0, 0), (36.2, -4), (38.8, -20), (39.8, -70), (T, -70)]
b = lay(wis, 38.4, 46.0); b *= G(Lv - 5 - L(seg(b, 40, 64))); B = [(0, -70), (38.4, -70), (39.4, -6), (40.2, 0), (62.5, 0), (66.4, -12), (67.6, -70), (T, -70)]
c = lay(ang, 66.6, 74.0); c *= G(Lv - 4.5 - L(seg(c, 68, T - .3))); C = [(0, -70), (66.5, -40), (68.0, 0), (T, 1)]
bed = (a * env(A) + b * env(B) + c * env(C)) * G(-4.5 * sp)[:, None]
fx = np.zeros((N, 2), np.float32)
def put(y, at, db, pan, dur=1.6, cut=48, fin=0.0, fo=.6):
    y = y / np.abs(y).max(); on = int(np.argmax(np.abs(y).max(1) > .25)) if cut is not None else 0; y = y[max(0, on - (cut or 0)):][:int(dur * SR)].copy(); f = int(fo * SR); y[-f:] *= np.linspace(1, 0, min(f, len(y)))[:, None][-f:]; g = int(fin * SR); y[:g] *= np.linspace(0, 1, g)[:, None]; i = int(at * SR); n = min(N - i, len(y)); fx[i:i + n] += y[:n] * G(db) * np.array([1 - max(0, pan), 1 + min(0, pan)])
put(pl, 0.0, -7, .0, 3.1, None, .05, 1.6); put(pl, 27.3, -10, -.2, 5.8, None, .8, 1.6); put(pl, 73.3, -8, .2, 5.6, None, 1.4, 2.2)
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
f = int(.12 * SR); mix[-f:] *= np.linspace(1, 0, f)[:, None]; sf.write(O + "mix-christmas-drop.wav", mix.astype(np.float32), SR)
R = lambda x, p, q: round(float(20 * np.log10(np.sqrt((x[int(p * SR):int(q * SR)] ** 2).mean()) + 1e-9)), 1)
print("LUFS", round(L(mix), 2), "voice", round(L(vo), 1), "music", round(L(bed), 1), "TP", round(float(20 * np.log10(np.abs(ss.resample_poly(mix, 4, 1, axis=0)).max())), 2), "voice ends", W[-1]["e"], "file", round(len(v0) / SR, 2), "T", T)
for p, q, nm in ((0, 2.9, "hook"), (5.5, 10, "island"), (20, 22, "all"), (27.4, 33, "turn"), (36.5, 38, "never"), (43, 47, "goods"), (54, 58, "land"), (59.5, 62.5, "four"), (67, 70, "longest"), (73.6, 78, "hear"), (80.4, 81.8, "end")): print(nm, "voice", R(vo[:, None], p, q), "music", R(bed, p, q), "fx", R(fx, p, q), "mix", R(mix, p, q))
