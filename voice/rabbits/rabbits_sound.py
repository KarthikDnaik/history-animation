# Sound for "Napoleon vs the rabbits" in the reference style: voice on top (-14 LUFS), a soft plucked bed (real Meta CC0
# nylon-guitar + piano samples) ~15 LU under the voice that drops out for the "doctors died first" beat, and short real
# recorded CC0 foley (Kenney / Meta Oculus packs) on the on-screen actions, ~12-16 dB under the voice peaks.
import json, re, glob, numpy as np, soundfile as sf, librosa, scipy.signal as ss
SR = 48000; FPS = 30
META = "/home/claude/sfxlib/meta"; OC = META + "/corpora/oculus-audio-pack/ogg/"; KR = "/home/claude/sfxlib/rpg/"; KI = "/home/claude/sfxlib/impact/"
voice, _ = sf.read("/home/claude/rabbits/audio/voice48.wav", dtype="float32")
N = len(voice); T = N / SR
W = json.load(open("/home/claude/shorts/src/videos/rabbits/words.json"))["words"]
norm = lambda s: re.sub(r"[^a-z0-9]", "", s.lower())
def at(l, w, end=False):
    o = next(o for o in W if o["line"] >= l and norm(o["w"]) == norm(w)); return o["e"] if end else o["s"]
ls = lambda i: next(o["s"] for o in W if o["line"] == i)
def load(path, gain_db=0.0, dur=None, fade=0.02):
    p = glob.glob(path, recursive=True)[0]
    y, _ = librosa.load(p, sr=SR, mono=True)
    y, _ = librosa.effects.trim(y, top_db=45)
    if dur: y = y[: int(dur * SR)]
    f = int(fade * SR); y[-f:] *= np.linspace(1, 0, f)
    return (y / (np.abs(y).max() + 1e-9) * 10 ** (gain_db / 20)).astype(np.float32)
sfx = np.zeros(N, np.float32)
def put(buf, y, t):
    i = int(t * SR)
    if i >= len(buf): return
    n = min(len(y), len(buf) - i); buf[i:i + n] += y[:n]
VP = 0.5  # voice peak (voice48 is peak-normalised to 0.5)
def fx(path, t, rel_db, **k): put(sfx, load(path, **k) * VP * 10 ** (rel_db / 20), t)
# ---- cut times (story.ts DEF, cut = word - 0.12 s) ----
cut = lambda t: round((t - 0.12) * FPS) / FPS
D = [0, at(0, "is"), ls(1), at(1, "he"), at(1, "and"), ls(2), at(2, "three"), ls(3), at(3, "hunters"), ls(4), at(4, "they"), ls(5), ls(6), at(6, "swarm"), ls(7), at(7, "rabbits"), ls(8), ls(9), ls(10), at(10, "with")]
S = [0] + [cut(t) for t in D[1:]] + [T]
GR = KI + "**/footstep_grass_00"
def patter(t0, t1, rel, gap=0.11, seed=0):
    rng = np.random.default_rng(seed); t = t0
    while t < t1: fx(GR + str(int(rng.integers(0, 5))) + ".ogg", t, rel + rng.uniform(-3, 1), dur=0.25); t += gap * rng.uniform(0.6, 1.4)
# ---- foley cues (match sets.ts STAGE / POSE timings) ----
fx(OC + "FEETHmn_ShoeGrassRun_OS_01.ogg", 0.05, -19)                                                   # Napoleon runs
patter(0.0, S[2] - 0.05, -27, seed=1)                                                                  # the bunny wave
fx(KR + "**/book_place_*.ogg", S[2] + 0.15, -22)                                                         # the treaty on the table
fx(OC + "PAPRHndl_BookPageTurns_OS_01.ogg", S[3] + 0.25, -22, dur=0.7)                                 # he signs
fx(KI + "**/impact_glass_light_001.ogg", at(1, "celebrate") - 0.05, -17)                               # the glass raised
fx(KR + "**/creak_1.ogg", S[5] + 0.4, -24)                                                             # crates creak (park)
fx(KR + "**/metal_latch.ogg", S[7] + 0.15, -15)                                                        # the doors unlatch...
fx(KR + "**/creak_2.ogg", S[7] + 0.3, -19)                                                             # ...and swing open
fx(OC + "CLOTHMvmt_MovementWithGear_OS_01.ogg", S[8] + 0.1, -20, dur=0.8)                              # hunters get ready
patter(S[11], S[12] - 0.05, -21, gap=0.07, seed=2)                                                     # the charge
fx(OC + "CLOTHMvmt_ClothingMovement_OS_02.ogg", S[12] + 0.1, -18, dur=0.6)                             # up his boots
fx(OC + "CLOTHMvmt_ClothingMovement_OS_04.ogg", S[13] + 0.05, -17, dur=0.6)                            # over his coat
patter(S[12], S[14] - 0.05, -27, gap=0.12, seed=3)
for k in range(8):                                                                                     # whip cracks (sets.ts whip(): crack at phase 0.6)
    for ph in (0.0, 0.45):
        t = (k + 0.6 - ph) / 1.4
        if S[14] <= t < S[15] - 0.05: fx(KR + "**/drop_leather.ogg", t, -16)
fx(OC + "FEETHmn_ShoeGrassRun_OS_02.ogg", S[16] + 0.05, -19)                                           # he runs for the carriage
patter(S[16], S[18], -25, gap=0.1, seed=4)
fx(OC + "ANMLHors_HorseNeigh_OS_01.ogg", S[18] + 0.05, -19)                                            # the horses go
fx(KR + "**/creak_3.ogg", S[18] + 0.25, -19)                                                           # the carriage lurches
for k in range(int((T - S[18]) / 0.24)): fx(KI + "**/footstep_wood_00" + str(k % 5) + ".ogg", S[18] + 0.3 + 0.24 * k, -25, dur=0.2)   # hooves
# ---- bed: plucked nylon guitar + soft piano, A minor - F - C - G, 92 bpm, quirky and light ----
NOTE = {"C": 0, "Cs": 1, "D": 2, "Ds": 3, "E": 4, "F": 5, "Fs": 6, "G": 7, "Gs": 8, "A": 9, "As": 10, "B": 11}
def gtr(n, vel=1):
    fs = glob.glob(f"{META}/systems/instruments/meta-nylon-guitar/ogg/*Vel0{vel}Finger_{n}_01.ogg") or glob.glob(f"{META}/systems/instruments/meta-nylon-guitar/ogg/*_{n}_01.ogg")
    y, _ = librosa.load(fs[0], sr=SR); y = y[: int(1.6 * SR)]; y[-2400:] *= np.linspace(1, 0, 2400); return y / (np.abs(y).max() + 1e-9)
def pno(n, vel=1):
    y, _ = librosa.load(f"{META}/systems/instruments/meta-piano/ogg/INSPiano_Vel0{vel}_{n}_01.ogg", sr=SR); y = y[: int(2.2 * SR)]; y[-4800:] *= np.linspace(1, 0, 4800); return y / (np.abs(y).max() + 1e-9)
cache = {}
def note(kind, n, t, g):
    k = (kind, n)
    if k not in cache: cache[k] = gtr(n) if kind == "g" else pno(n)
    put(bed, cache[k] * g, t)
bed = np.zeros(N, np.float32)
beat = 60 / 92
CH = [("A2", ["A3", "C4", "E4", "C4"]), ("F2", ["F3", "A3", "C4", "A3"]), ("C3", ["C4", "E4", "G4", "E4"]), ("G2", ["G3", "B3", "D4", "B3"])]
MEL = ["E5", None, "C5", None, "D5", None, "A4", None, "G4", None, "E5", None, "D5", None, "B4", None]
t, bar = 0.0, 0
while t < T:
    root, arp = CH[bar % 4]
    note("p", root, t, 0.55)
    for i in range(8):                                   # eighth-note plucks, a little swing
        tt = t + i * beat / 2 + (0.03 if i % 2 else 0)
        if i in (1, 3, 4, 6, 7): note("g", arp[i % 4], tt, 0.42 if i % 2 else 0.5)
    m = MEL[(bar * 2) % 16]
    if m and bar % 2: note("g", m, t + 2 * beat, 0.35)
    t += 4 * beat; bar += 1
# comedic drop-out: silence under "The rabbits do not care." then back in on "Napoleon retreats..."
d0, d1 = S[15] - 0.05, S[16]
env = np.ones(N, np.float32); i0, i1, f = int(d0 * SR), int(d1 * SR), int(0.08 * SR)
env[i0:i1] = 0; env[i0 - f:i0] = np.linspace(1, 0, f); env[i1:i1 + f] = np.linspace(0, 1, f)
end = int((T - 0.6) * SR); env[end:] = np.linspace(1, 0, N - end)
bed *= env
# light room reverb on the bed + foley (short exponential IR), so they sit in the same warm space
ir = (np.random.default_rng(3).standard_normal(int(0.45 * SR)) * np.exp(-np.arange(int(0.45 * SR)) / (0.09 * SR))).astype(np.float32) * 0.05
bed = bed + ss.fftconvolve(bed, ir)[:N]; sfx = sfx + 0.6 * ss.fftconvolve(sfx, ir)[:N]
# levels: bed ~15 LU under the voice and ducked a further 3 dB while he speaks
import pyloudnorm as pyln
meter = pyln.Meter(SR)
Lv = meter.integrated_loudness(voice); Lb = meter.integrated_loudness(bed)
bed *= 10 ** ((Lv - 15.5 - Lb) / 20)
sp = np.zeros(N, np.float32)
for o in W: sp[int(o["s"] * SR):int(o["e"] * SR)] = 1
sp = ss.filtfilt(*ss.butter(2, 3, fs=SR), np.convolve(sp, np.ones(int(0.15 * SR)) / int(0.15 * SR), "same"))
bed *= 10 ** (-3 * np.clip(sp, 0, 1) / 20)
# gentle voice compression (3:1 above -18 dB re peak, 8 ms attack / 120 ms release) so -14 LUFS fits under -1 dBTP
def comp(x, thr_db=-18.0, ratio=3.0, att=0.008, rel=0.12):
    lv = 20 * np.log10(np.abs(x) + 1e-7) - 20 * np.log10(np.abs(x).max())
    gr = np.minimum(0, (thr_db - lv) * (1 - 1 / ratio))
    a1, r1 = np.exp(-1 / (att * SR)), np.exp(-1 / (rel * SR)); out = np.empty_like(gr); g = 0.0
    for i in range(len(gr)):
        c = gr[i]; g = a1 * g + (1 - a1) * c if c < g else r1 * g + (1 - r1) * c; out[i] = g
    return x * 10 ** (out / 20)
voice = comp(voice)
mix = voice + bed + sfx
mix = np.stack([mix, mix], 1)
L = meter.integrated_loudness(mix); mix *= 10 ** ((-14 - L) / 20)
# look-ahead peak limiter at -1.5 dBFS (5 ms)
la = int(0.005 * SR); env = np.abs(mix[:, 0]); env = ss.maximum_filter1d(env, 2 * la + 1) if hasattr(ss, "maximum_filter1d") else env
from scipy.ndimage import maximum_filter1d, uniform_filter1d
env = uniform_filter1d(maximum_filter1d(np.abs(mix[:, 0]), 2 * la + 1), la)
g = np.minimum(1, 0.84 / (env + 1e-9)); mix = mix * g[:, None]
sf.write("/home/claude/rabbits/audio/mix.wav", mix.astype(np.float32), SR)
print("mix LUFS", round(meter.integrated_loudness(mix), 2), "| voice", round(Lv, 1), "bed", round(meter.integrated_loudness(bed), 1), "sfx", round(meter.integrated_loudness(sfx), 1))
