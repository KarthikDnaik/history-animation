# Clean mix (Karthik, 23 Dec: "sound effects are childish"): voice, music, quiet outdoor air, and the real rifle shots the story is about. No foley.
import json, numpy as np, soundfile as sf, librosa, scipy.signal as ss, pyloudnorm as pyln, subprocess, os
from scipy.ndimage import maximum_filter1d, uniform_filter1d
SR = 48000; E = "/home/claude/history-animation/engine/src/videos/red-ghost-camel/"; HERE = os.path.dirname(os.path.abspath(__file__)) + "/"; OUT = "/home/claude/work/snd/"
OC = "/home/claude/sfxlib/meta/corpora/oculus-audio-pack/ogg/"; MUS = OUT + "music.mp3"  # Kevin MacLeod, "Southern Gothic"
W = json.load(open(E + "words.json"))["words"]; FR = 2358; N = FR * SR // 30; T = N / SR; tt = np.arange(N) / SR
os.system(f"cd {E}../../.. && node src/videos/red-ghost-camel/tools/shots.mjs list > /tmp/shots.txt")
S = {}; Z = {}
for l in open("/tmp/shots.txt"):
    _, n, r, _ = l.split(); a, b = r.split("-"); S[n] = int(a) / 30; Z[n] = (int(b) + 1) / 30
word = lambda w, line: next(o["s"] for o in W if o["line"] >= line and o["w"].lower().strip(".,:?") == w)
v0, _ = librosa.load(E + "voice.mp3", sr=SR, mono=True); voice = np.zeros(N, np.float32); voice[: min(N, len(v0))] = v0[:N]
def st(p): y, _ = librosa.load(p, sr=SR, mono=False); return y if y.ndim == 2 else np.stack([y, y])
sfx = np.zeros((N, 2), np.float32)
def put(y, t, db, pan=0.0):
    i = int(t * SR); n = min(y.shape[-1], N - i); a = (pan + 1) * np.pi / 4; y = y / (np.abs(y).max() + 1e-9); g = 10 ** (db / 20)
    for c, k in ((0, np.cos(a)), (1, np.sin(a))): sfx[i:i + n, c] += (y[c] if y.ndim == 2 else y)[:n] * g * k * 1.414
LP = lambda hz: ss.butter(3, hz, fs=SR, output="sos"); HP = lambda hz: ss.butter(2, hz, "high", fs=SR, output="sos")
def air(p, t0, t1, db, filt, off=0.0, fade=0.5):
    y = st(p)[:, int(off * SR):]; n = int((t1 - t0) * SR); y = np.tile(y, (1, n // y.shape[1] + 1))[:, :n]
    for f in filt: y = ss.sosfilt(f, y, axis=1)
    y = y / (np.sqrt((y ** 2).mean()) + 1e-9) * 10 ** (db / 20); f = min(int(fade * SR), n // 2); y[:, :f] *= np.linspace(0, 1, f); y[:, -f:] *= np.linspace(1, 0, f)
    i = int(t0 * SR); n = min(n, N - i); sfx[i:i + n] += y[:, :n].T.astype(np.float32)
wind = OC + "WINDVege_LightWindTreesBirds_LOOP_01.ogg"; night = OC + "AMBForst_Night_LOOP_01.ogg"; room = OC + "AMBHome_RoomTone_LOOP_01.ogg"; dry = [LP(900), HP(70)]
for a, b, p, db, f, off in ((0, S["story"], wind, -41, dry, 0), (S["story"], S["woman"], night, -43, [HP(120)], 2), (S["woman"], S["tent"], wind, -43, [LP(2600), HP(90)], 20), (S["tent"], S["rancher"], night, -42, [HP(120)], 9), (S["rancher"], S["army"], wind, -41, dry, 8), (S["army"], S["ten"], wind, -43, dry, 33), (S["ten"], S["paper"], wind, -42, dry, 45), (S["paper"], S["who"], room, -46, [HP(60)], 0), (S["who"], T, wind, -40, dry, 14)): air(p, a, b, db, f, off)
s1, s2 = st(HERE + "snd/freesound_49513.mp3"), st(HERE + "snd/freesound_46655.mp3")
def onset(y): e = np.abs(y).max(0); return y[:, max(0, int(np.argmax(e > 0.25 * e.max())) - 40):]
s1, s2 = onset(s1), onset(s2)
fire = word("fire", 9)
for d, y, db, pan in ((0, s1, -11, -0.35), (0.13, s2, -14, 0.1), (0.21, s1, -15, -0.1), (0.36, s2, -13, 0.4), (0.45, s1, -13, 0.25)): put(y, fire + d, db, pan)   # the flashes of shot "five"
put(s1, S["shot"] + 0.52, -6.5, 0.05)                                                                                                    # Hastings' shot, on its flash
# ---- music: in under the first line, out for the skull, thin while the straps are shown, whole for the last question
m = st(MUS)[:, int(0.95 * SR):]; bed = np.zeros((N, 2), np.float32); n = min(N, m.shape[1]); bed[:n] = m[:, :n].T
P = [(0, 0), (S["drop"] + 0.2, 0), (S["skull"] - 0.05, -24), (Z["skull"] - 0.25, -24), (S["kept"] + 0.15, 1), (S["ten"], 0), (S["rifle"], -3), (S["shot"] + 0.45, -16), (S["gone"] + 0.8, -12), (S["straps"], -6), (S["paper"], -3), (S["who"], 1), (S["tied"], 3), (77.9, 6), (T - 0.35, 5), (T, -40)]
bed *= (10 ** (np.interp(tt, [a for a, _ in P], [b for _, b in P]) / 20))[:, None]
meter = pyln.Meter(SR); Lv = meter.integrated_loudness(voice); bed *= 10 ** ((Lv - 11.0 - meter.integrated_loudness(bed[: int(30 * SR)])) / 20)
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
for nm, x in (("mix", mix), ("vo", vo), ("bed", bed), ("sfx", sfx)): sf.write(OUT + nm + ".wav", x.astype(np.float32), SR)
R = lambda x, a, b: round(20 * np.log10(np.sqrt((x[int(a * SR):int(b * SR)] ** 2).mean()) + 1e-9), 1)
print("LUFS mix", round(meter.integrated_loudness(mix), 2), "voice", round(meter.integrated_loudness(vo), 1), "music", round(meter.integrated_loudness(bed), 1), "sfx", round(meter.integrated_loudness(sfx), 1), "true peak", round(20 * np.log10(np.abs(ss.resample_poly(mix, 4, 1, axis=0)).max()), 2), "T", T)
print("air", R(sfx, 5, 6), "volley", R(sfx, fire, fire + 0.6), "shot", R(sfx, S["shot"] + 0.52, S["shot"] + 1), "voice", R(vo[:, None], 1, 2.5), "music", R(bed, 5.5, 6.1), "skull gap", R(bed, S["skull"], S["skull"] + 1))
