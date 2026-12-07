# Sound for "The Coffee Experiment" in the reference style: voice on top (-14 LUFS), a soft plucked bed (real Meta CC0
# nylon-guitar + piano samples) ~15 LU under the voice that drops out for the "doctors died first" beat, and short real
# recorded CC0 foley (Kenney / Meta Oculus packs) on the on-screen actions, ~12-16 dB under the voice peaks.
import json, re, glob, numpy as np, soundfile as sf, librosa, scipy.signal as ss
SR = 48000; FPS = 30
META = "/home/claude/sfxlib/meta"; OC = META + "/corpora/oculus-audio-pack/ogg/"; KR = "/home/claude/sfxlib/rpg/"; KI = "/home/claude/sfxlib/impact/"
voice, _ = sf.read("/home/claude/garbo/audio/voice48.wav", dtype="float32")
N = len(voice); T = N / SR
W = json.load(open("/home/claude/shorts/src/videos/garbo/words.json"))["words"]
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
# ---- cut times (story.ts DEF, cut = word - 0.12 s); S[i] = start of shot i (1-based) ----
cut = lambda t: round((t - 0.12) * FPS) / FPS
T0 = [0, at(0, "never"), ls(1), at(1, "and"), ls(2), at(2, "turned"), at(2, "three"), ls(3), at(3, "planning"), ls(4), at(4, "he"), ls(5), at(5, "tourist"), at(5, "newsreels"), ls(6), at(6, "anything"), ls(7), ls(8), at(8, "and"), ls(9), at(9, "smuggled"), ls(10), at(10, "not"), ls(11), at(11, "allies"), ls(12), ls(13), at(13, "normandy"), at(13, "main"), ls(14), at(14, "fake"), ls(15), at(15, "waiting"), ls(16), ls(17), at(17, "for")]
S = [None, 0.0] + [cut(t) for t in T0[1:]]
# ---- foley cues (match sets.ts STAGE / POSE timings) ----
fx(OC + "PAPRHndl_BookPageTurns_OS_01.ogg", 0.25, -26, dur=0.7)                                        # quill on paper
fx(OC + "BIRDFowl_Chicken_OS_01.ogg", S[3] + 0.15, -20, dur=2.2, fade=0.3)                             # the hens
fx(KI + "**/impact_wood_medium_000.ogg", at(2, "turned") + 0.13, -13)                                  # REJECTED stamp
for k in range(3): fx(KI + "**/impact_wood_light_00%d.ogg" % k, S[7] + 0.1 + 0.3 * k, -16)             # three stamps
fx(OC + "CLOTHMvmt_ClothingMovement_OS_01.ogg", S[8] + 0.05, -21, dur=0.5)                             # salutes
fx(OC + "OBJBag_CanvasCaseDrop_OS_01.ogg", S[11] + 1.0, -18)                                           # suitcase down in Lisbon
fx(OC + "PAPRHndl_BookPageTurns_OS_01.ogg", S[13] + 0.05, -18, dur=0.9)                                # the Blue Guide
fx(KI + "**/impact_glass_light_001.ogg", S[16] + 0.35, -18)                                            # the wine glass
fx(KR + "**/book_flip_1.ogg", S[17] + 0.1, -20)                                                         # Berlin reads the report
for k in range(6): fx(KI + "**/impact_generic_light_00%d.ogg" % (k % 5), S[18] + 0.2 + 0.28 * k, -23)  # pinning portraits
fx(KR + "**/handle_coins.ogg", S[19] + 0.2, -19)                                                       # the wages
pop = at(9, "smuggled") + 0.1
fx(OC + "WOODImpt_LargeWoodDrop_OS_01.ogg", pop + 0.25, -15)                                           # crate lid flies off
fx(OC + "CLOCKTick_ClockCreepy_OS_01.ogg", S[24] + 0.1, -26, dur=1.2, fade=0.2)                        # 3 a.m.
for k in range(7): fx(KR + "**/metal_click.ogg", S[24] + 1.6 + 0.22 * k + (0.1 if k % 3 == 2 else 0), -24)  # the morse key
for k in range(6): fx(KR + "**/metal_click.ogg", S[25] + 0.2 + 0.2 * k, -23)
for k in range(5): fx(KR + "**/metal_click.ogg", S[27] + 0.3 + 0.22 * k, -24)
fx(KI + "**/impact_wood_light_003.ogg", S[28] + 0.35, -21)                                             # marker slid off Normandy
fx(KI + "**/impact_wood_heavy_000.ogg", at(13, "calais") - 0.1 + 0.12, -13)                            # finger slams Calais
fx(OC + "MACHMisc_MachineGeneric_LOOP_01.ogg", S[30], -27, dur=S[31] - S[30], fade=0.2)                  # compressor
fx(OC + "WATRWave_OceanWaves_LOOP_01.ogg", S[32], -27, dur=S[34] - S[32], fade=0.3)  # the empty sea
fx(OC + "OBJLug_CaseOpen_OS_01.ogg", S[34] + 0.15, -19)                                                # the medal case
fx(KR + "**/metal_click.ogg", at(17, "mbe") - 0.1, -18)                                                # the MBE pinned on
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
# comedic drop-outs: "Nobody in Madrid picked up." and the punchline "For the same job." to the end
env = np.ones(N, np.float32); f = int(0.08 * SR)
for d0, d1 in [(S[26] - 0.05, S[27])]:
    i0, i1 = int(d0 * SR), int(d1 * SR); env[i0:i1] = 0; env[i0 - f:i0] = np.linspace(1, 0, f); env[i1:i1 + f] = np.linspace(0, 1, f)
i0 = int((S[36] - 0.05) * SR); env[i0:] = 0; env[i0 - f:i0] = np.linspace(1, 0, f)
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
sf.write("/home/claude/garbo/audio/mix.wav", mix.astype(np.float32), SR)
print("mix LUFS", round(meter.integrated_loudness(mix), 2), "| voice", round(Lv, 1), "bed", round(meter.integrated_loudness(bed), 1), "sfx", round(meter.integrated_loudness(sfx), 1))
