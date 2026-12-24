# Clean mix: voice, music, quiet room tone and one real telephone bell. No foley, no whooshes, no ringing under words.
import json, numpy as np, soundfile as sf, librosa, scipy.signal as ss, pyloudnorm as pyln
from scipy.ndimage import maximum_filter1d, uniform_filter1d
SR = 48000; E = "/home/claude/history-animation/engine/src/videos/norad-santa/"; O = "/home/claude/work/snd/"
W = json.load(open(E + "words.json"))["words"]; FR = 2238; N = FR * SR // 30; T = N / SR; tt = np.arange(N) / SR
def st(p):
    y, _ = librosa.load(p, sr=SR, mono=False); return (y if y.ndim == 2 else np.stack([y, y])).T.astype(np.float32)
v0, _ = librosa.load(E + "voice.mp3", sr=SR, mono=True); voice = np.zeros(N, np.float32); e = min(N, len(v0)); voice[:e] = v0[:e]
meter = pyln.Meter(SR); Lv = meter.integrated_loudness(voice); L = lambda x: meter.integrated_loudness(x); G = lambda d: 10 ** (d / 20)
env = lambda P: G(np.interp(tt, [a for a, _ in P], [b for _, b in P]))[:, None]
sp = np.zeros(N, np.float32)
for o in W: sp[int(o["s"] * SR):int(o["e"] * SR)] = 1
k = int(.15 * SR); sp = np.clip(ss.filtfilt(*ss.butter(2, 3, fs=SR), np.convolve(sp, np.ones(k) / k, "same")), 0, 1)
# ---- music: a cold celesta waltz until he takes his breath, then the carol from "Ho, ho, ho"
bed = np.zeros((N, 2), np.float32)
fr = st(O + "frost.mp3")[int(1.0 * SR):]; n = int(28.6 * SR); a = fr[:n].copy(); a *= G(Lv - 8.5 - L(a)); P1 = [(0, 0), (15.2, 0), (15.6, -5), (17.4, -7), (17.9, -2), (24.4, 0), (25.9, -4), (27.0, -16), (28.5, -60), (T, -60)]; bed[:n] += a
bed *= env(P1)
an = st(O + "angels.mp3"); off = 42.8; t0 = 28.75; m = an[int((off + t0) * SR):int((off + T) * SR)].copy(); m = np.pad(m, ((0, max(0, N - int(t0 * SR) - len(m))), (0, 0)))[: N - int(t0 * SR)]; m *= G(Lv - 6.5 - L(m)); b2 = np.zeros_like(bed); b2[int(t0 * SR):] = m
P2 = [(0, -60), (t0, -40), (t0 + .5, -1), (32, -1), (41.9, 0), (44.0, -1), (52.0, -4), (53.3, -4), (55.3, 0), (57.6, 1), (58.0, 4), (59.8, 4), (60.6, -3), (66.3, -3), (68.3, 0), (70.4, 2), (72.4, 1.5), (73.3, 0), (73.6, -9), (74.45, -20), (T, -60)]
bed += b2 * env(P2); bed *= G(-4.5 * sp)[:, None]
# ---- the bell: a real two-gong telephone (BigSoundBank 3302, CC0), only in the gaps between sentences, with its own decay
bell = st(O + "r3302.mp3"); on = int(np.argmax(np.abs(bell[:, 0]) > .1 * np.abs(bell).max())); bell = bell[on:]; bell /= np.abs(bell).max()
rs = np.random.default_rng(4); ir = np.exp(-np.arange(int(.5 * SR)) / (.10 * SR))[:, None] * rs.normal(size=(int(.5 * SR), 2)); ir /= np.sqrt((ir ** 2).sum(0)); ring = np.zeros((N, 2), np.float32)
def ringit(t, d, db, pitch=1.0, pan=0.0, start=0.0):
    x = bell[int(start * SR):int((start + d + .25) * SR * pitch) + int(start * SR)]
    if pitch != 1.0: x = ss.resample(x, int(len(x) / pitch), axis=0).astype(np.float32)
    h = int(d * SR); g = np.ones(len(x), np.float32); g[h:] = np.exp(-np.arange(len(x) - h) / (.045 * SR)); g[: int(.004 * SR)] *= np.linspace(0, 1, int(.004 * SR)); x = x * g[:, None]; x = np.pad(x, ((0, int(.4 * SR)), (0, 0))); wet = np.stack([ss.fftconvolve(x[:, c], ir[:, c])[: len(x)] for c in (0, 1)], 1); x = x * .85 + wet * .22; x = x * np.array([1 - max(0, pan), 1 + min(0, pan)]); i = int(t * SR); m2 = min(len(x), N - i); ring[i:i + m2] += (x[:m2] * G(db)).astype(np.float32)
ringit(3.42, .40, 0); ringit(17.46, .38, 0); ringit(37.14, .30, -2); ringit(38.78, .24, -4, 1.045, -.5); ringit(38.84, .20, -5, .955, .5); ringit(73.62, .74, 1)
pk = np.percentile(np.abs(voice[sp > .5]), 99.5); ring *= pk * .78 / np.abs(ring).max()
ring *= np.clip(1 - .9 * np.clip((sp[:, None] - .55) * 3, 0, 1), 0, 1)
rt = st(O + "v0032.mp3"); rt = np.tile(rt, (N // len(rt) + 1, 1))[:N]; rt = ss.sosfilt(ss.butter(2, [70, 2600], "band", fs=SR, output="sos"), rt, axis=0).astype(np.float32); rt *= G(Lv - 31 - L(rt)); f = int(.1 * SR); rt[:f] *= np.linspace(0, 1, f)[:, None]
def comp(x, thr=-18., ratio=2.4, att=.008, rel=.12):
    lv = 20 * np.log10(np.abs(x) + 1e-7) - 20 * np.log10(np.abs(x).max()); gr = np.minimum(0, (thr - lv) * (1 - 1 / ratio)); a1, r1 = np.exp(-1 / (att * SR)), np.exp(-1 / (rel * SR)); out = np.empty_like(gr); g = 0.
    for i in range(len(gr)):
        c = gr[i]; g = a1 * g + (1 - a1) * c if c < g else r1 * g + (1 - r1) * c; out[i] = g
    return x * 10 ** (out / 20)
vo = comp(voice); vo *= G(Lv + 2 - L(vo)); mix = vo[:, None] + bed + ring + rt; la = int(.005 * SR)
for _ in range(4):
    mix *= G(-14 - L(mix)); e2 = uniform_filter1d(maximum_filter1d(np.abs(ss.resample_poly(mix, 4, 1, axis=0)).reshape(-1, 4, 2).max(axis=(1, 2)), 2 * la + 1), la); mix *= np.minimum(1, .82 / (e2 + 1e-9))[:, None]
f = int(.06 * SR); mix[-f:] *= np.linspace(1, 0, f)[:, None]; sf.write(O + "mix.wav", mix.astype(np.float32), SR)
R = lambda x, a, b: round(float(20 * np.log10(np.sqrt((x[int(a * SR):int(b * SR)] ** 2).mean()) + 1e-9)), 1)
print("LUFS", round(L(mix), 2), "voice", round(L(vo), 1), "music", round(L(bed), 1), "TP", round(float(20 * np.log10(np.abs(ss.resample_poly(mix, 4, 1, axis=0)).max())), 2))
for a, b, n in ((2, 3.3, "hook"), (3.42, 3.85, "ring1"), (17.46, 17.85, "ring2"), (26.9, 28.4, "breath"), (28.7, 29.25, "carol in"), (57.95, 58.4, "sleigh gap"), (73.65, 74.4, "end ring")): print(n, "voice", R(vo[:, None], a, b), "music", R(bed, a, b), "ring", R(ring, a, b), "mix", R(mix, a, b))
