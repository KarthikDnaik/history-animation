# Sound for "The man lightning hit seven times" in the reference style: voice on top (-14 LUFS), a soft plucked bed (real Meta CC0
# nylon-guitar + piano samples) ~15 LU under the voice that drops out for the "doctors died first" beat, and short real
# recorded CC0 foley (Kenney / Meta Oculus packs) on the on-screen actions, ~12-16 dB under the voice peaks.
import json, re, glob, numpy as np, soundfile as sf, librosa, scipy.signal as ss
SR = 48000; FPS = 30
META = "/home/claude/sfxlib/meta"; OC = META + "/corpora/oculus-audio-pack/ogg/"; KR = "/home/claude/sfxlib/rpg/"; KI = "/home/claude/sfxlib/impact/"
voice, _ = sf.read("/home/claude/sullivan/audio/voice48.wav", dtype="float32")
N = len(voice); T = N / SR
W = json.load(open("/home/claude/shorts/src/videos/sullivan/words.json"))["words"]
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
# ---- cut times (same as tools/shots.py) ----
import sys, math; sys.path.insert(0, "/home/claude/sullivan/tools"); import shots
S = [0] + [a / FPS for a in shots.A] + [T]   # S[id] = start of shot id (1-based)
le = lambda i: [o for o in W if o["line"] == i][-1]["e"]
def hh(i, s=0):
    v = math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - math.floor(v)
def boom(t, rel_db, lp=900):
    parts = [load(KI + "**/impact_soft_heavy_001.ogg"), load(KI + "**/impact_punch_heavy_002.ogg"), load(OC + "METLImpt_MetalHitSurface_OS_03.ogg")]
    n = max(len(p) for p in parts); y = sum(np.pad(p, (0, n - len(p))) * g for p, g in zip(parts, (1.0, 0.8, 0.35)))
    y = librosa.resample(y, orig_sr=SR, target_sr=SR * 2)
    y = ss.sosfiltfilt(ss.butter(4, lp, fs=SR, output="sos"), y).astype(np.float32)
    ir = (np.random.default_rng(7).standard_normal(int(2.2 * SR)) * np.exp(-np.arange(int(2.2 * SR)) / (0.5 * SR))).astype(np.float32)
    ir = ss.sosfiltfilt(ss.butter(2, 400, fs=SR, output="sos"), ir).astype(np.float32)
    y = np.pad(y, (0, len(ir))); y = y + 0.15 * ss.fftconvolve(y, ir)[: len(y)].astype(np.float32)
    y = y / (np.abs(y).max() + 1e-9); f = int(0.3 * SR); y[-f:] *= np.linspace(1, 0, f)
    put(sfx, y * VP * 10 ** (rel_db / 20), max(0, t))
def loop(path, t0, t1, rel_db, fade=0.15):
    y = load(path); n = int((t1 - t0) * SR)
    if n <= 0: return
    y = np.tile(y, n // len(y) + 1)[:n].copy(); f = min(int(fade * SR), n // 2); y[:f] *= np.linspace(0, 1, f); y[-f:] *= np.linspace(1, 0, f)
    put(sfx, y * VP * 10 ** (rel_db / 20), t0)
def steps(t0, t1, rel_db, step=0.2, kind="ShoeDirtRun"):
    t, k = t0 + 0.05, 0
    while t < t1 - 0.05: fx(OC + "FEETHmn_%s_OS_0%d.ogg" % (kind, k % (2 if "Land" in kind else 4) + 1), t, rel_db - 3 * (k % 2), dur=0.3); t += step + 0.04 * hh(k, 9); k += 1
# thunder = real recorded impacts layered: a dry wood crack on top, a slowed low boom with a long tail underneath
def thunder(t, rel_db, far=False):
    if not far:
        y = load(OC + "WOODImpt_LargeWoodDrop_OS_01.ogg"); y = ss.sosfiltfilt(ss.butter(2, 1200, btype="high", fs=SR, output="sos"), y).astype(np.float32)
        put(sfx, y / (np.abs(y).max() + 1e-9) * VP * 10 ** ((rel_db - 2) / 20), max(0, t))
        fx(OC + "GOREBone_BonesBreaking_OS_01.ogg", max(0, t), rel_db - 3, dur=0.35)
    boom(t, rel_db, lp=350 if far else 1100)
OK = OC
rainloop = OC + "RAINVege_ForestRain_LOOP_01.ogg"
for a, b in [(1, 10), (12, 14), (19, 24), (27, 29)]: loop(rainloop, S[a], S[b], -30)
loop(OC + "RAINInt_ForestCabinRain_LOOP_01.ogg", S[14], S[17], -30)
loop(OC + "AMBForst_ForestBirds_OS_01.ogg", S[10], S[11], -30); loop(OC + "AMBForst_ForestBirds_OS_01.ogg", S[17], S[19], -30); loop(OC + "AMBForst_ForestBirds_OS_01.ogg", S[24], S[27], -32); loop(OC + "AMBForst_ForestBirds_OS_01.ogg", S[29], S[31], -30)
loop(OC + "AMBLake_LakeShore_LOOP_01.ogg", S[31], S[36], -29)
# ---- foley cues (sets.ts STAGE / HITS) ----
thunder(0.0, -9); thunder(0.42, -13)                                   # 1 hook
thunder(1.2, -19, far=True)
fx(OC + "WOODImpt_LargeWoodDrop_OS_01.ogg", S[2] + 0.02, -24, dur=0.4) # 2 the sign
loop(OC + "VEHCar_CarEngineSlow_LOOP_01.ogg", S[4], S[8] - 0.25, -25)  # 4-7 truck
thunder(at(2, "window") - 0.12, -10)
fx(OC + "VEHDoor_CarTrunkClose_OS_01.ogg", S[5] + 0.05, -20, dur=0.5)
fx(OC + "METLFric_ScratchCreepy_OS_01.ogg", S[7] + 0.15, -27, dur=0.6); steps(S[7] + 0.5, S[7] + 1.3, -24, 0.13, "ShoeDirtLand")
thunder(at(4, "got") - 0.1, -11); fx(KI + "**/impact_metal_heavy_00*.ogg", at(4, "got"), -18)   # 8 transformer
fx(OC + "FEETHmn_ShoeGrassLand_OS_01.ogg", S[9] + 0.02, -18)
fx(OC + "PAPRHndl_PaperCrumple_OS_01.ogg", S[11] + 0.05, -26, dur=0.4) # 11 record
thunder(S[12] + 0.1, -16, far=True); thunder(S[13] - 0.75, -12); steps(S[12], S[13] - 0.8, -22, 0.16)
thunder(at(7, "hit") - 0.1, -10); fx(OC + "CERMImpt_CeramicSmallImpact_OS_01.ogg", at(7, "hit") + 0.25, -20)   # 14 indoors, the cup
steps(S[15], S[16], -20, 0.17, "ShoeWoodRun")
for k in range(int((S[17] - S[16]) * 7.2 / 6.283 + 0.75)):                                                    # 16 bonk bonk
    tb = S[16] + (math.pi / 2 + 2 * math.pi * k) / 7.2
    if tb < S[17] - 0.1: fx(OC + "METLImpt_BucketDrop_OS_01.ogg", tb - 0.03, -19, dur=0.3)
loop(OC + "WATRPlmb_FaucetWaterRun_LOOP_01.ogg", S[16], S[17], -30)
steps(S[17], S[18], -25, 0.42, "ShoeDirtWalk"); fx(OC + "METLImpt_CanDrop_OS_01.ogg", S[18] + 0.08, -19, dur=0.5)
loop(OC + "VEHCar_CarEngineHigh_LOOP_01.ogg", S[19], S[20], -23); thunder(S[19] + 0.5, -21, far=True)
fx(OC + "VEHDoor_CarDoorClose_OS_01.ogg", S[20] + 0.03, -17)
thunder(at(10, "got") - 0.06, -10)
fx(OC + "WHSH_WhooshSmall_OS_01.ogg", S[22] + 0.05, -20)               # 22 the shoe
fx(OC + "FEETHmn_ShoeConcreteLand_OS_01.ogg", S[23] + 0.25, -14); fx(OC + "FEETHmn_ShoeConcreteLand_OS_02.ogg", S[23] + 0.6, -21)
steps(S[24], S[25], -25, 0.24, "ShoeDirtWalk")
thunder(at(12, "flash") + 0.1, -17, far=True)
steps(at(12, "later"), S[27] - 0.02, -20, 0.15)
steps(S[27], at(13, "hit") - 0.15, -19, 0.15); thunder(at(13, "hit") - 0.1, -10)
fx(OC + "CLOTHFlp_FlagFlapping_LOOP_01.ogg", S[29], -27, dur=1.2); thunder(at(14, "hit") - 0.1, -11)
thunder(at(15, "fishing") + 0.12, -10); fx(OC + "WATRLap_WaterLapping_LOOP_01.ogg", S[31], -24, dur=1.0)
g0 = load(OC + "CREAMnstr_CreatureCreepy_OS_01.ogg", dur=0.8); g0 = librosa.resample(g0, orig_sr=SR, target_sr=int(SR * 1.5)); g0 = ss.sosfiltfilt(ss.butter(4, 1400, fs=SR, output="sos"), g0).astype(np.float32)
put(sfx, g0 / np.abs(g0).max() * VP * 10 ** (-19 / 20), S[33] + 0.15)  # 33 the bear grumbles
steps(S[33], S[34], -24, 0.34, "ShoeGrassWalk")
fx(OC + "WHSH_WhooshSmall_OS_01.ogg", at(17, "hit") - 0.2, -18); fx(OC + "FGHTImpt_PunchHardest_OS_01.ogg", at(17, "hit") - 0.02, -10)   # 35 THE stick
fx(OC + "WOODImpt_LargeWoodDrop_OS_01.ogg", at(17, "hit") - 0.02, -18, dur=0.4)
thunder(T - 0.5, -20, far=True); thunder(T - 0.1, -12)                # 37 back into the first frame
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
# drop-outs: "Sparta won." beat, and the final twist (hair) to the end
env = np.ones(N, np.float32); f = int(0.08 * SR)
j0 = int((ls(18) - 0.05) * SR); env[j0:] = 0; env[j0 - f:j0] = np.linspace(1, 0, f)
for d0, d1 in [(at(17, "hit") - 0.1, at(17, "hit") + 0.8)]:
    i0, i1 = int(d0 * SR), int(d1 * SR); env[i0:i1] = 0; env[i0 - f:i0] = np.linspace(1, 0, f); env[i1:i1 + f] = np.linspace(0, 1, f)
end = int((T - 0.6) * SR); env[end:] *= np.linspace(1, 0, N - end)
bed *= env
# REAL MUSIC (growth rules, 9 Dec 2026): if MUSIC is set, a real composed track replaces the sampled bed — picked with
# voice/music/pick.py (Kevin MacLeod, incompetech.com, CC BY 4.0: put the credit line in every description).
import os
MUSIC = os.environ.get("MUSIC")
if MUSIC:
    mus, _ = librosa.load(MUSIC, sr=SR, mono=True, offset=float(os.environ.get("MUSIC_OFF", "0")), duration=T + 1)
    bed = np.zeros(N, np.float32); bed[:min(N, len(mus))] = mus[:N]
    bed *= env
# light room reverb on the bed + foley (short exponential IR), so they sit in the same warm space
ir = (np.random.default_rng(3).standard_normal(int(0.45 * SR)) * np.exp(-np.arange(int(0.45 * SR)) / (0.09 * SR))).astype(np.float32) * 0.05
bed = bed + (0 if MUSIC else ss.fftconvolve(bed, ir)[:N]); sfx = sfx + 0.6 * ss.fftconvolve(sfx, ir)[:N]
# levels: bed ~15 LU under the voice and ducked a further 3 dB while he speaks
import pyloudnorm as pyln
meter = pyln.Meter(SR)
Lv = meter.integrated_loudness(voice); Lb = meter.integrated_loudness(bed)
bed *= 10 ** ((Lv - (10.0 if MUSIC else 15.5) - Lb) / 20)   # real music sits ~10 LU under the voice, like the viral reference
sp = np.zeros(N, np.float32)
for o in W: sp[int(o["s"] * SR):int(o["e"] * SR)] = 1
sp = ss.filtfilt(*ss.butter(2, 3, fs=SR), np.convolve(sp, np.ones(int(0.15 * SR)) / int(0.15 * SR), "same"))
bed *= 10 ** (-(4 if MUSIC else 3) * np.clip(sp, 0, 1) / 20)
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
sf.write("/home/claude/sullivan/audio/mix.wav", mix.astype(np.float32), SR)
print("mix LUFS", round(meter.integrated_loudness(mix), 2), "| voice", round(Lv, 1), "bed", round(meter.integrated_loudness(bed), 1), "sfx", round(meter.integrated_loudness(sfx), 1))
