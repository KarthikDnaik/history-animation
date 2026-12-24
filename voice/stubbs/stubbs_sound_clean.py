# Clean mix (Karthik, 23 Dec: "sound effects are childish"): voice, music, quiet outdoor air or room tone. No foley at all.
import json, numpy as np, soundfile as sf, librosa, scipy.signal as ss, pyloudnorm as pyln
from scipy.ndimage import maximum_filter1d, uniform_filter1d
SR = 48000; E = "/home/claude/history-animation/engine/src/videos/stubbs/"; OUT = "/home/claude/work/snd/"
OC = "/home/claude/sfxlib/meta/corpora/oculus-audio-pack/ogg/"; MUS = OUT + "music.mp3"  # Kevin MacLeod, "Cattails"
W = json.load(open(E + "words.json"))["words"]; FR = 1951; N = FR * SR // 30; T = N / SR; tt = np.arange(N) / SR
S = {}; PL = {}
for l in open("/tmp/stubbs-shots.txt"):
    _, n, r, p = l.split(); a, b = r.split("-"); S[n] = int(a) / 30; PL[n] = (int(a) / 30, (int(b) + 1) / 30, p)
v0, _ = librosa.load(E + "voice.mp3", sr=SR, mono=True); voice = np.zeros(N, np.float32); voice[: min(N, len(v0))] = v0[:N]; f = int(.03 * SR); e = min(N, len(v0)); voice[e - f:e] *= np.linspace(1, 0, f)
def st(p): y, _ = librosa.load(p, sr=SR, mono=False); return y if y.ndim == 2 else np.stack([y, y])
sfx = np.zeros((N, 2), np.float32); LP = lambda hz: ss.butter(3, hz, fs=SR, output="sos"); HP = lambda hz: ss.butter(2, hz, "high", fs=SR, output="sos")
C = {}
def air(p, t0, t1, db, filt, off=0.0, fade=0.25):
    if p not in C: C[p] = st(p)
    y = C[p][:, int(off * SR):]; t0 = max(0, t0 - fade / 2); n = int((t1 + fade / 2 - t0) * SR); y = np.tile(y, (1, n // y.shape[1] + 1))[:, :n].copy()
    for q in filt: y = ss.sosfilt(q, y, axis=1)
    y = y / (np.sqrt((y ** 2).mean()) + 1e-9) * 10 ** (db / 20); f = min(int(fade * SR), n // 2); y[:, :f] *= np.linspace(0, 1, f); y[:, -f:] *= np.linspace(1, 0, f)
    i = int(t0 * SR); n = min(n, N - i); sfx[i:i + n] += y[:, :n].T.astype(np.float32)
wind, forest, night, room = (OC + x + ".ogg" for x in ("WINDVege_LightWindTreesBirds_LOOP_01", "AMBForst_Forest_LOOP_01", "AMBForst_Night_LOOP_01", "AMBHome_RoomTone_LOOP_01"))
# one ambience per place: neighbouring shots in one place share one bed
runs = []
for n, (a, b, p) in PL.items():
    p = "night" if n == "dog" else "snow" if n == "lost" else p
    if runs and runs[-1][2] == p: runs[-1][1] = b
    else: runs.append([a, b, p])
for i, (a, b, p) in enumerate(runs):
    if p == "street": air(forest, a, b, -42, [LP(5000), HP(110)], 3 + i * 2)
    elif p == "night": air(night, a, b, -40, [HP(120)], 4)
    elif p == "snow": air(wind, a, b, -41, [LP(900), HP(70)], 12)
    else: air(room, a, b, -46, [HP(60)], i % 5)
m = st(MUS); bed = np.zeros((N, 2), np.float32)
on = int(np.argmax(np.abs(m).max(0) > 0.02 * np.abs(m).max())); m = m[:, max(0, on - 200):]; n = min(N, m.shape[1]); bed[:n] = m[:, :n].T
P = [(0, 1), (S["bar"], 0), (S["noballot"] - .1, 0), (S["noballot"] + .2, -4), (S["aerial"], -2), (S["told"], 0), (S["dog"] - .3, 0), (S["dog"] + .35, -26), (S["through"] - .2, -26), (S["through"] + .9, -4), (S["senate"], 0), (S["lost"] - .05, 0), (S["lost"] + .3, -9), (S["back"] - .1, -8), (S["back"] + .5, 0), (S["home"] - .4, 0), (S["home"] + .5, -6), (S["visitors"] - .4, -9), (S["visitors"] + .7, -3), (S["ask"], -2), (S["end"] - .55, -4), (S["end"] - .08, -40), (T, -60)]
bed *= (10 ** (np.interp(tt, [a for a, _ in P], [b for _, b in P]) / 20))[:, None]
meter = pyln.Meter(SR); Lv = meter.integrated_loudness(voice); bed *= 10 ** ((Lv - 8.5 - meter.integrated_loudness(bed[: int(30 * SR)])) / 20)
sp = np.zeros(N, np.float32)
for o in W: sp[int(o["s"] * SR):int(o["e"] * SR)] = 1
k = int(0.15 * SR); sp = np.clip(ss.filtfilt(*ss.butter(2, 3, fs=SR), np.convolve(sp, np.ones(k) / k, "same")), 0, 1); bed *= (10 ** (-4.5 * sp / 20))[:, None]
def comp(x, thr=-18.0, ratio=2.4, att=0.008, rel=0.12):
    lv = 20 * np.log10(np.abs(x) + 1e-7) - 20 * np.log10(np.abs(x).max()); gr = np.minimum(0, (thr - lv) * (1 - 1 / ratio)); a1, r1 = np.exp(-1 / (att * SR)), np.exp(-1 / (rel * SR)); out = np.empty_like(gr); g = 0.0
    for i in range(len(gr)):
        c = gr[i]; g = a1 * g + (1 - a1) * c if c < g else r1 * g + (1 - r1) * c; out[i] = g
    return x * 10 ** (out / 20)
vo = comp(voice); vo *= 10 ** ((Lv + 2.0 - meter.integrated_loudness(vo)) / 20)
sfx *= 10 ** ((Lv + 20) / 20)      # levels above were written for a voice at -20 LUFS
mix = vo[:, None] + bed + sfx; la = int(0.005 * SR)
for _ in range(4):
    mix *= 10 ** ((-14 - meter.integrated_loudness(mix)) / 20); e2 = uniform_filter1d(maximum_filter1d(np.abs(ss.resample_poly(mix, 4, 1, axis=0)).reshape(-1, 4, 2).max(axis=(1, 2)), 2 * la + 1), la); mix *= np.minimum(1, 0.82 / (e2 + 1e-9))[:, None]
f = int(.12 * SR); mix[-f:] *= np.linspace(1, 0, f)[:, None]
sf.write(OUT + "mix.wav", mix.astype(np.float32), SR); sf.write(OUT + "bed.wav", bed.astype(np.float32), SR)
R = lambda x, a, b: round(20 * np.log10(np.sqrt((x[int(a * SR):int(b * SR)] ** 2).mean()) + 1e-9), 1)
print("LUFS mix", round(meter.integrated_loudness(mix), 2), "voice", round(meter.integrated_loudness(vo), 1), "music", round(meter.integrated_loudness(bed), 1), "air", round(meter.integrated_loudness(sfx), 1), "true peak", round(20 * np.log10(np.abs(ss.resample_poly(mix, 4, 1, axis=0)).max()), 2), "T", T)
print("runs", [(round(a, 2), round(b, 2), p) for a, b, p in runs]); print("music in gaps: 5.8-6.2", R(bed, 5.8, 6.2), "dog", R(bed, 41.5, 44), "end", R(bed, 63.2, 65), "voice", R(vo[:, None], 1, 2.5))
