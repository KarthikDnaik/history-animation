# Mix: voice, a quiet carol that is cut off when the beard slips, a western suspense piece, the carol again for the end, and the real shots of the one shot where the gang fires.
# needs in /home/claude/work/snd: ItCameUponaMidnightClear.mp3, SmokingGun.mp3 (incompetech.com, CC BY 4.0), v0032.mp3 (BigSoundBank, CC0), g1.mp3 g2.mp3 (freesound 49513, 46655, CC0)
import json, sys, numpy as np, soundfile as sf, librosa, scipy.signal as ss, pyloudnorm as pyln
from scipy.ndimage import maximum_filter1d, uniform_filter1d
SR = 48000; E = "/home/claude/history-animation/engine/src/videos/santa-robbery/"; O = "/home/claude/work/snd/"
W = json.load(open(E + "words.json"))["words"]; FR = 2097; N = FR * SR // 30; T = N / SR; tt = np.arange(N) / SR
def st(p):
    y, _ = librosa.load(p, sr=SR, mono=False); return (y if y.ndim == 2 else np.stack([y, y])).T.astype(np.float32)
v0, _ = librosa.load(E + "voice.mp3", sr=SR, mono=True); voice = np.zeros(N, np.float32); e = min(N, len(v0)); voice[:e] = v0[:e]
meter = pyln.Meter(SR); L = lambda x: meter.integrated_loudness(x); Lv = L(voice); G = lambda d: 10 ** (d / 20)
env = lambda P: G(np.interp(tt, [a for a, _ in P], [b for _, b in P]))[:, None]
sp = np.zeros(N, np.float32)
for o in W: sp[int(o["s"] * SR):int(o["e"] * SR)] = 1
k = int(.15 * SR); sp = np.clip(ss.filtfilt(*ss.butter(2, 3, fs=SR), np.convolve(sp, np.ones(k) / k, "same")), 0, 1)
def lay(x, t0, off): x = x[int(off * SR):]; i = int(t0 * SR); y = np.zeros((N, 2), np.float32); n = min(N - i, len(x)); y[i:i + n] = x[:n]; return y
seg = lambda x, p, q: x[int(p * SR):int(q * SR)]; carol = st(O + "ItCameUponaMidnightClear.mp3"); gun = st(O + "SmokingGun.mp3")
CO, GO, CE = [float(x) for x in (sys.argv[1:4] or (0.0, 0.0, 60.0))]
a = lay(carol, 0, CO); a *= G(Lv - 9.0 - L(seg(a, 0.2, 7.5)))
A = [(0, -20), (.10, 0), (7.45, 0), (7.95, -30), (8.3, -70), (T, -70)]
b = lay(gun, 7.75, GO); b *= G(Lv - 9.5 - L(seg(b, 9, 60)))
B = [(0, -70), (7.7, -70), (7.75, 0), (23.0, 0), (30.7, 0), (31.4, -6), (32.9, -4), (34.2, 0), (53.6, 1), (56.5, 1), (60.6, 0), (61.6, -14), (62.6, -50), (63.0, -70), (T, -70)]
c = lay(carol, 61.0, CE); c *= G(Lv - 9.0 - L(seg(c, 62, T - .2))); C = [(0, -70), (60.95, -40), (61.9, 0), (69.2, 1), (T, 1)]
bed = (a * env(A) + b * env(B) + c * env(C)) * G(-4.5 * sp)[:, None]
# ---- the real shots, on the flashes of shot "shot" (frame 932)
s1, s2 = st(O + "g1.mp3"), st(O + "g2.mp3"); fx = np.zeros((N, 2), np.float32); S0 = 932 / 30
def put(y, at, db, pan):
    y = y / np.abs(y).max(); on = int(np.argmax(np.abs(y).max(1) > .25)); y = y[max(0, on - 48):][:int(1.6 * SR)].copy(); f = int(.6 * SR); y[-f:] *= np.linspace(1, 0, min(f, len(y)))[:, None][-f:]; i = int(at * SR); n = min(N - i, len(y)); fx[i:i + n] += y[:n] * G(db) * np.array([1 - max(0, pan), 1 + min(0, pan)])
for t0, y, db, pan in ((.10, s1, -9, -.2), (.28, s2, -11, .25), (.46, s1, -10, -.2), (.66, s2, -12, .25), (.84, s1, -11, -.2), (.98, s2, -13, .25)): put(y, S0 + t0, db, pan)
fx = ss.sosfilt(ss.butter(2, 9000, "low", fs=SR, output="sos"), fx, axis=0).astype(np.float32) * G(-4.5 * sp)[:, None] * G(-1.5)
rt = st(O + "v0032.mp3"); rt = np.tile(rt, (N // len(rt) + 1, 1))[:N]; rt = ss.sosfilt(ss.butter(2, [70, 2200], "band", fs=SR, output="sos"), rt, axis=0).astype(np.float32); rt *= G(Lv - 33 - L(rt)); f = int(.1 * SR); rt[:f] *= np.linspace(0, 1, f)[:, None]
def comp(x, thr=-18., ratio=2.4, att=.008, rel=.12):
    lv = 20 * np.log10(np.abs(x) + 1e-7) - 20 * np.log10(np.abs(x).max()); gr = np.minimum(0, (thr - lv) * (1 - 1 / ratio)); a1, r1 = np.exp(-1 / (att * SR)), np.exp(-1 / (rel * SR)); out = np.empty_like(gr); g = 0.
    for i in range(len(gr)):
        c = gr[i]; g = a1 * g + (1 - a1) * c if c < g else r1 * g + (1 - r1) * c; out[i] = g
    return x * 10 ** (out / 20)
vo = comp(voice); vo *= G(Lv + 2 - L(vo)); mix = vo[:, None] + bed + fx + rt; la = int(.005 * SR)
for _ in range(4):
    mix *= G(-14 - L(mix)); e2 = uniform_filter1d(maximum_filter1d(np.abs(ss.resample_poly(mix, 4, 1, axis=0)).reshape(-1, 4, 2).max(axis=(1, 2)), 2 * la + 1), la); mix *= np.minimum(1, .82 / (e2 + 1e-9))[:, None]
f = int(.12 * SR); mix[-f:] *= np.linspace(1, 0, f)[:, None]; sf.write(O + "mix.wav", mix.astype(np.float32), SR)
R = lambda x, p, q: round(float(20 * np.log10(np.sqrt((x[int(p * SR):int(q * SR)] ** 2).mean()) + 1e-9)), 1)
print("LUFS", round(L(mix), 2), "voice", round(L(vo), 1), "music", round(L(bed), 1), "TP", round(float(20 * np.log10(np.abs(ss.resample_poly(mix, 4, 1, axis=0)).max())), 2), "voice ends", W[-1]["e"], "file", round(len(v0) / SR, 2), "T", T)
for p, q, nm in ((0, 2.9, "hook"), (3.2, 4.1, "gap"), (5, 7, "kids"), (8, 10, "beard"), (14.5, 17, "cash"), (22.3, 23.2, "gap2"), (27, 30, "poster"), (30.4, 31.1, "gap3"), (31.1, 32.1, "shots"), (43.7, 44.6, "money"), (56.2, 57.2, "gap4"), (62, 63.1, "never home"), (67, 69, "boy"), (69.35, 69.85, "end")): print(nm, "voice", R(vo[:, None], p, q), "music", R(bed, p, q), "fx", R(fx, p, q), "mix", R(mix, p, q))
