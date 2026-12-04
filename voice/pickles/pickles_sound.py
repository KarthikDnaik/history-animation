# Sound for "The Coffee Experiment" in the reference style: voice on top (-14 LUFS), a soft plucked bed (real Meta CC0
# nylon-guitar + piano samples) ~15 LU under the voice that drops out for the "doctors died first" beat, and short real
# recorded CC0 foley (Kenney / Meta Oculus packs) on the on-screen actions, ~12-16 dB under the voice peaks.
import json, re, glob, numpy as np, soundfile as sf, librosa, scipy.signal as ss
SR = 48000; FPS = 30
META = "/home/claude/sfxlib/meta"; OC = META + "/corpora/oculus-audio-pack/ogg/"; KR = "/home/claude/sfxlib/rpg/"; KI = "/home/claude/sfxlib/impact/"
voice, _ = sf.read("/home/claude/pickles/audio/voice48.wav", dtype="float32")
N = len(voice); T = N / SR
W = json.load(open("/home/claude/shorts/src/videos/pickles/words.json"))["words"]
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
S = [0, 0, cut(at(0, "street")), cut(at(0, "inside")), cut(ls(1)), cut(at(1, "four")), cut(ls(2)), cut(at(2, "ignored")), cut(at(2, "took")),
     cut(ls(3)), cut(at(3, "piece")), cut(ls(4)), cut(at(4, "in")), cut(ls(5)), cut(ls(6)), cut(at(6, "pickles")), cut(at(6, "wrapped")),
     cut(ls(7)), cut(at(7, "treating")), cut(ls(8)), cut(ls(9)), cut(at(9, "pickles"))]   # S[k] = start of shot k (1-based)
# ---- foley cues (match sets.ts STAGE / POSE timings) ----
fx(OC + "PAPRHndl_PaperCrumple_OS_01.ogg", 0.12, -21, dur=0.8)                                           # nose in the newspaper
fx(OC + "PAPRHndl_PaperCrumple_OS_01.ogg", S[3] + 0.25, -23, dur=0.6)                                    # parcel close-up
for k in range(4): fx(KI + f"**/footstep_concrete_00{k}.ogg", S[4] + 0.3 + 0.55 * k, -25)                 # David + Pickles walk
for k in range(6): fx(KI + f"**/footstep_wood_00{k % 5}.ogg", S[6] + 0.25 + 0.6 * k, -25)                  # the thief strolls
fx(OC + "PAPRHndl_BookPageTurns_OS_01.ogg", S[9] + 0.3, -21, dur=0.6)                                   # the ransom note
fx(OC + "OBJLug_CaseClose_OS_01.ogg", S[11] + 0.35, -21)                                                 # the detective's suitcase
fx(OC + "OBJLug_CaseOpen_OS_01.ogg", S[12] + 0.05, -19)                                                  # suitcase of scrap paper
fx(OC + "VEHCar_CarEngineHigh_LOOP_01.ogg", S[13], -23, dur=S[14] - S[13] - 0.15, fade=0.5)               # the car speeds past
fx(OC + "VEHDoor_CarDoorOpen_OS_01.ogg", S[13] + 0.65, -20)                                              # door flung open
fx(OC + "FEETHmn_ShoeConcreteLand_OS_01.ogg", S[13] + 0.75 + 0.9, -15)                                   # the crook lands
for k in range(4): fx(KI + f"**/footstep_concrete_00{k}.ogg", S[14] + 0.05 + 0.22 * k, -26)              # Pickles drags David
fx(OC + "PAPRHndl_PaperCrumple_OS_01.ogg", S[16] + 0.15, -22, dur=0.7)                                   # newspaper and string
fx(KR + "**/creak_1.ogg", S[17] + 0.3, -22)                                                              # David's chair
fx(OC + "PAPRHndl_BookPageTurns_OS_01.ogg", S[17] + 0.9, -25, dur=0.5)                                   # the bobby's notebook
fx(KI + "**/impact_glass_light_001.ogg", S[19] + 0.35, -20)                                              # banquet glasses
fx(KI + "**/impact_glass_light_003.ogg", S[19] + 0.8, -22)
fx(OC + "OBJCoin_CoinDrop_OS_01.ogg", S[20] + 0.3, -24, dur=0.4)                                         # medals clink
fx(OC + "METLImpt_CanDrop_OS_01.ogg", at(9, "food", True) + 0.15, -20)                                    # a tin, deadpan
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
# comedic drop-out: the bed stops under the punchline "Pickles got a year of free dog food." and stays out
d0, d1 = S[21] - 0.05, T
env = np.ones(N, np.float32); i0, i1, f = int(d0 * SR), int(d1 * SR), int(0.08 * SR)
env[i0:i1] = 0; env[i0 - f:i0] = np.linspace(1, 0, f)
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
sf.write("/home/claude/pickles/audio/mix.wav", mix.astype(np.float32), SR)
print("mix LUFS", round(meter.integrated_loudness(mix), 2), "| voice", round(Lv, 1), "bed", round(meter.integrated_loudness(bed), 1), "sfx", round(meter.integrated_loudness(sfx), 1))
