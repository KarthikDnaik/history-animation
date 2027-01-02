# Mix: the voice; "Heavy Heart" (lute, cellos, a penny whistle) until the machine gun; then silence and air; then "Reawakening" (piano, cello) to the end.
# The one recorded event is gunfire: a single rifle shot on the flash of shot "sniper", a burst on the flashes of shot "mg". No foley, no footsteps, no crowd.
# needs in /home/claude/work/snd: HeavyHeart.mp3, Reawakening.mp3 (incompetech.com, CC BY 4.0), fs205901.mp3 (freesound 205901, CC0), rifle.mp3 (see RIFLE below)
import json, re, subprocess, numpy as np, soundfile as sf, librosa, scipy.signal as ss, pyloudnorm as pyln
from scipy.ndimage import maximum_filter1d, uniform_filter1d
SR = 48000; E = "/home/claude/history-animation/engine/src/videos/simpson-donkey/"; O = "/home/claude/work/snd/"
SH = {l.split()[1]: int(l.split()[2].split("-")[0]) / 30 for l in open("/tmp/shots-simpson-donkey.txt")}; FR = max(int(l.split()[2].split("-")[1]) for l in open("/tmp/shots-simpson-donkey.txt")) + 1
N = FR * SR // 30; T = N / SR; tt = np.arange(N) / SR; W = json.load(open(E + "words.json"))["words"]; m = pyln.Meter(SR); L = m.integrated_loudness; G = lambda d: 10 ** (d / 20)
def st(p):
    y, _ = librosa.load(p, sr=SR, mono=False); return (y if y.ndim == 2 else np.stack([y, y])).T.astype(np.float32)
v0, _ = librosa.load(E + "voice.mp3", sr=SR, mono=True); voice = np.zeros(N, np.float32); e = min(N, len(v0)); voice[:e] = v0[:e]; Lv = L(voice)
env = lambda P: G(np.interp(tt, [a for a, _ in P], [b for _, b in P]))[:, None]
sp = np.zeros(N, np.float32)
for o in W: sp[int(o["s"] * SR):int(o["e"] * SR)] = 1
k = int(.15 * SR); sp = np.clip(ss.filtfilt(*ss.butter(2, 3, fs=SR), np.convolve(sp, np.ones(k) / k, "same")), 0, 1)
def lay(x, t0, off): x = x[int(off * SR):]; i = int(t0 * SR); y = np.zeros((N, 2), np.float32); n = min(N - i, len(x)); y[i:i + n] = x[:n]; return y
seg = lambda x, p, q: x[int(p * SR):int(q * SR)]
MG = SH["mg"] + .22; AL = SH["alone"]
a = lay(st(O + "HeavyHeart.mp3"), 0, 1.75); a *= G(Lv - 8.0 - L(seg(a, 0.3, MG))); A = [(0, -14), (.15, 0), (SH["tally"], 0), (SH["name"], -2), (SH["map"], 0), (MG - .03, 0), (MG + .04, -60), (T, -70)]
B0 = AL + 1.35; b = lay(st(O + "Reawakening.mp3"), B0, 88.0); b *= G(Lv - 8.5 - L(seg(b, B0 + 1, T - .2))); Bn = [(0, -70), (B0 - .05, -70), (B0 + .6, 0), (SH["case"], 0), (SH["donkey"], 2), (T, 2)]
bed = (a * env(A) + b * env(Bn)) * G(-4.0 * sp)[:, None]
fx = np.zeros((N, 2), np.float32)
def put(y, at, db, ln, pan=0.):
    y = y / np.abs(y).max(); y = y[:int(ln * SR)].copy(); f = int(.35 * SR); y[-f:] *= np.linspace(1, 0, f)[:, None]; i = int(at * SR); n = min(N - i, len(y)); fx[i:i + n] += y[:n] * G(db) * np.array([1 - max(0, pan), 1 + min(0, pan)])
far = lambda x, hz: ss.sosfilt(ss.butter(2, hz, "low", fs=SR, output="sos"), x, axis=0).astype(np.float32)
fire = [o["s"] for o in W if o["line"] == 0 and o["w"].startswith("fire")][0] - .02
r = st(O + "rifle.mp3"); on = int(np.argmax(np.abs(r).max(1) > .3 * np.abs(r).max())); put(far(r[max(0, on - 40):], 7000), fire, -7, 1.3, -.1)
g = st(O + "fs205901.mp3"); on = int(np.argmax(np.abs(g).max(1) > .35 * np.abs(g).max())); put(far(g[max(0, on - 60):], 6500), MG, -6.5, AL - MG + .22, .1)
rt = np.random.default_rng(4).normal(0, .1, (N, 2)); rt = ss.sosfilt(ss.butter(1, 240, "low", fs=SR, output="sos"), rt, axis=0); rt = ss.sosfilt(ss.butter(2, [70, 2000], "band", fs=SR, output="sos"), rt, axis=0).astype(np.float32); rt *= G(Lv - 31 - L(rt)) * G(1.5 * np.sin(tt * .9) + 1.2 * np.sin(tt * .37 + 1))[:, None]; f = int(.1 * SR); rt[:f] *= np.linspace(0, 1, f)[:, None]
def comp(x, thr=-18., ratio=2.2, att=.008, rel=.12):
    lv = 20 * np.log10(np.abs(x) + 1e-7) - 20 * np.log10(np.abs(x).max()); gr = np.minimum(0, (thr - lv) * (1 - 1 / ratio)); a1, r1 = np.exp(-1 / (att * SR)), np.exp(-1 / (rel * SR)); out = np.empty_like(gr); q = 0.
    for i in range(len(gr)):
        c = gr[i]; q = a1 * q + (1 - a1) * c if c < q else r1 * q + (1 - r1) * c; out[i] = q
    return x * 10 ** (out / 20)
vo = comp(voice); vo *= G(Lv + 2 - L(vo)); mix = vo[:, None] + bed + fx + rt; la = int(.005 * SR)
for _ in range(4):
    mix *= G(-14 - L(mix)); e2 = uniform_filter1d(maximum_filter1d(np.abs(ss.resample_poly(mix, 4, 1, axis=0)).reshape(-1, 4, 2).max(axis=(1, 2)), 2 * la + 1), la); mix *= np.minimum(1, .82 / (e2 + 1e-9))[:, None]
f = int(.15 * SR); mix[-f:] *= np.linspace(1, 0, f)[:, None]; sf.write(O + "mix-donkey.wav", mix.astype(np.float32), SR)
R = lambda x, p, q: round(float(20 * np.log10(np.sqrt((x[int(p * SR):int(q * SR)] ** 2).mean()) + 1e-9)), 1)
print("LUFS", round(L(mix), 2), "voice", round(L(vo), 1), "music", round(L(bed), 1), "TP", round(float(20 * np.log10(np.abs(ss.resample_poly(mix, 4, 1, axis=0)).max())), 2), "voice ends", W[-1]["e"], "T", T)
for n in SH: print(n, "voice", R(vo[:, None], SH[n], SH[n] + 1), "music", R(bed, SH[n], SH[n] + 1), "fx", R(fx, SH[n], SH[n] + 1), end=" | ")
