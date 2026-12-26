# Mix: voice, one quiet mystery piece, silence for "the silence of space", our own tiny Jingle Bells (sampled harmonica, real sleigh bells), a music box bed, and the harmonica alone at the end.
# needs in /home/claude/work/snd: TheSnowQueen.mp3, BrittleRille.mp3 (incompetech.com, CC BY 4.0), v0032.mp3 and b1124.mp3 (BigSoundBank, CC0), hn/*.mp3 (FluidR3 GM harmonica, MIT)
import json, numpy as np, soundfile as sf, librosa, scipy.signal as ss, pyloudnorm as pyln
from scipy.ndimage import maximum_filter1d, uniform_filter1d
SR = 48000; E = "/home/claude/history-animation/engine/src/videos/jingle-bells-space/"; O = "/home/claude/work/snd/"
W = json.load(open(E + "words.json"))["words"]; FR = 1938; N = FR * SR // 30; T = N / SR; tt = np.arange(N) / SR
def st(p):
    y, _ = librosa.load(p, sr=SR, mono=False); return (y if y.ndim == 2 else np.stack([y, y])).T.astype(np.float32)
v0, _ = librosa.load(E + "voice.mp3", sr=SR, mono=True); voice = np.zeros(N, np.float32); e = min(N, len(v0)); voice[:e] = v0[:e]
meter = pyln.Meter(SR); L = lambda x: meter.integrated_loudness(x); Lv = L(voice); G = lambda d: 10 ** (d / 20)
env = lambda P: G(np.interp(tt, [a for a, _ in P], [b for _, b in P]))[:, None]
sp = np.zeros(N, np.float32)
for o in W: sp[int(o["s"] * SR):int(o["e"] * SR)] = 1
k = int(.15 * SR); sp = np.clip(ss.filtfilt(*ss.butter(2, 3, fs=SR), np.convolve(sp, np.ones(k) / k, "same")), 0, 1)
def lay(x, t0, off): x = x[int(off * SR):]; i = int(t0 * SR); y = np.zeros((N, 2), np.float32); n = min(N - i, len(x)); y[i:i + n] = x[:n]; return y
seg = lambda x, p, q: x[int(p * SR):int(q * SR)]; snow = st(O + "TheSnowQueen.mp3"); box = st(O + "BrittleRille.mp3")
a = lay(snow, 0, .05); a *= G(Lv - 8.5 - L(seg(a, 1, 27)))
A = [(0, -40), (.10, 0), (2.9, 0), (18.8, 0), (20, 2), (25.8, 1), (26.6, -2), (27.75, -26), (28.1, -70), (T, -70)]
b = lay(box, 35.0, .60); b *= G(Lv - 9.5 - L(seg(b, 38, 58))); B = [(0, -70), (34.9, -40), (35.6, 0), (45.6, 0), (47.2, 0), (51.6, 1), (60.6, 0), (61.9, -32), (62.3, -70), (T, -70)]
bed = (a * env(A) + b * env(B)) * G(-4.0 * sp)[:, None]
# ---- the duet: quarter note 0.25 s, first note after the word "harmonica"
T0 = 30.45; Q = .25; import re, os
def note(n, dur, vel=1.):
    y, _ = librosa.load(f"{O}hn/{n}.mp3", sr=SR, mono=True); i0 = int(np.argmax(np.abs(y) > .02 * np.abs(y).max())); y = y[i0:i0 + int((dur + .05) * SR)].copy(); f = int(.012 * SR); y[:f] *= np.linspace(0, 1, f); r = min(len(y), int(.06 * SR)); y[-r:] *= np.linspace(1, 0, r); v = 1 + .10 * np.sin(2 * np.pi * 5.6 * np.arange(len(y)) / SR) * np.clip(np.arange(len(y)) / SR / .25, 0, 1); return y * v * vel
TUNE = [("E5", 0, 1), ("E5", 1, 1), ("E5", 2, 2), ("E5", 4, 1), ("E5", 5, 1), ("E5", 6, 2), ("E5", 8, 1), ("G5", 9, 1), ("C5", 10, 1.5), ("D5", 11.5, .5), ("E5", 12, 3.6)]
def reed(tune, t0, q):
    y = np.zeros(N, np.float32)
    for n, b0, d in tune:
        x = note(n, d * q * .93, 1.0 if b0 % 2 == 0 else .85); i = int((t0 + b0 * q) * SR); m = min(N - i, len(x)); y[i:i + m] += x[:m]
    return ss.sosfilt(ss.butter(2, [380, 7000], "band", fs=SR, output="sos"), y).astype(np.float32)
def room(x, s=.10, mix=.16):
    r = np.random.default_rng(3); n = int(.5 * SR); ir = r.standard_normal((n, 2)) * np.exp(-np.arange(n) / (s * SR))[:, None]; ir /= np.sqrt((ir ** 2).sum(0)); return x[:, None] + mix * np.stack([ss.fftconvolve(x, ir[:, c])[:N] for c in (0, 1)], 1)
harp = room(reed(TUNE, T0, Q)); harp *= G(Lv - 1.0 - L(seg(harp, T0, T0 + 4)))
END = [("E5", 0, 1), ("E5", 1, 1), ("E5", 2, 2.4)]; last = room(reed(END, 63.36, .27), .22, .30); last *= G(Lv - 1.5 - L(seg(last, 63.0, T)))
sb, _ = librosa.load(O + "b1124.mp3", sr=SR, mono=True); hits = [.39, .70, 1.07, 1.35, 1.72, 2.02, 2.32, 2.65, 3.00, 3.27]; bl = np.zeros(N, np.float32)
for i in range(13):
    t0 = T0 + (4 + i) * Q - .012; h = hits[i % len(hits)]; x = sb[int((h - .02) * SR):int((h + .25) * SR)].copy(); x[-int(.08 * SR):] *= np.linspace(1, 0, int(.08 * SR)); x[:int(.004 * SR)] *= np.linspace(0, 1, int(.004 * SR)); j = int(t0 * SR); bl[j:j + len(x)] += x * (1. if i % 2 == 0 else .7)
bells = room(bl); bells *= G(Lv - 5.5 - L(seg(bells, T0 + 1, T0 + 4)))
story = (harp + bells) * G(-3.5 * sp)[:, None] + last
rt = st(O + "v0032.mp3"); rt = np.tile(rt, (N // len(rt) + 1, 1))[:N]; rt = ss.sosfilt(ss.butter(2, [70, 2200], "band", fs=SR, output="sos"), rt, axis=0).astype(np.float32); rt *= G(Lv - 33 - L(rt)); f = int(.1 * SR); rt[:f] *= np.linspace(0, 1, f)[:, None]
rt = rt * env([(0, 0), (27.0, 0), (28.0, -9), (30.3, -9), (31, 0), (T, 0)])
def comp(x, thr=-18., ratio=2.4, att=.008, rel=.12):
    lv = 20 * np.log10(np.abs(x) + 1e-7) - 20 * np.log10(np.abs(x).max()); gr = np.minimum(0, (thr - lv) * (1 - 1 / ratio)); a1, r1 = np.exp(-1 / (att * SR)), np.exp(-1 / (rel * SR)); out = np.empty_like(gr); g = 0.
    for i in range(len(gr)):
        c = gr[i]; g = a1 * g + (1 - a1) * c if c < g else r1 * g + (1 - r1) * c; out[i] = g
    return x * 10 ** (out / 20)
vo = comp(voice); vo *= G(Lv + 2 - L(vo)); mix = vo[:, None] + bed + story + rt; la = int(.005 * SR)
for _ in range(4):
    mix *= G(-14 - L(mix)); e2 = uniform_filter1d(maximum_filter1d(np.abs(ss.resample_poly(mix, 4, 1, axis=0)).reshape(-1, 4, 2).max(axis=(1, 2)), 2 * la + 1), la); mix *= np.minimum(1, .82 / (e2 + 1e-9))[:, None]
f = int(.10 * SR); mix[-f:] *= np.linspace(1, 0, f)[:, None]; sf.write(O + "mix.wav", mix.astype(np.float32), SR); sf.write(O + "story.wav", story.astype(np.float32), SR)
R = lambda x, p, q: round(float(20 * np.log10(np.sqrt((x[int(p * SR):int(q * SR)] ** 2).mean()) + 1e-9)), 1)
print("LUFS", round(L(mix), 2), "TP", round(float(20 * np.log10(np.abs(ss.resample_poly(mix, 4, 1, axis=0)).max())), 2), "T", T)
for p, q, nm in ((0.2, 2.5, "hook"), (2.5, 2.9, "gap"), (13, 18, "moving"), (28.3, 28.5, "silence"), (30.5, 31.0, "harp"), (31.8, 32.3, "bells"), (33.7, 34.5, "duet"), (38, 45, "weeks"), (53, 55, "sea"), (62.2, 63.2, "still"), (63.4, 64.5, "end")): print(nm, "voice", R(vo[:, None], p, q), "music", R(bed, p, q), "story", R(story, p, q), "mix", R(mix, p, q))
