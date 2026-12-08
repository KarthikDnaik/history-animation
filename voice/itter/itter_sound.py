# Sound for "Castle Itter" in the reference style: voice on top (-14 LUFS), a soft plucked bed (real Meta CC0
# nylon-guitar + piano samples) ~15 LU under the voice that drops out for the "doctors died first" beat, and short real
# recorded CC0 foley (Kenney / Meta Oculus packs) on the on-screen actions, ~12-16 dB under the voice peaks.
import json, re, glob, numpy as np, soundfile as sf, librosa, scipy.signal as ss
SR = 48000; FPS = 30
META = "/home/claude/sfxlib/meta"; OC = META + "/corpora/oculus-audio-pack/ogg/"; KR = "/home/claude/sfxlib/rpg/"; KI = "/home/claude/sfxlib/impact/"
voice, _ = sf.read("/home/claude/itter/audio/voice48.wav", dtype="float32")
N = len(voice); T = N / SR
W = json.load(open("/home/claude/shorts/src/videos/itter/words.json"))["words"]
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
# ---- shot starts (shared with the timeline) ----
import sys, math; sys.path.insert(0, "/home/claude/itter/tools"); sys.path.insert(0, "/home/claude/history-animation/voice/itter"); from shots import S as SF
S = [None] + [f / FPS for f in SF]   # S[i] = start of shot i (1-based), S[37] = end
def hh(i, s=0):
    v = math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - math.floor(v)
def shot(t, rel_db, far=False):
    """a rifle: recorded Kenney heavy punch + metal hit, short, with a quick tail (distant ones low-passed)"""
    parts = [load(KI + "**/impact_punch_heavy_001.ogg"), load(OC + "METLImpt_MetalHitSurface_OS_02.ogg", dur=0.25)]
    n = max(len(p) for p in parts); y = sum(np.pad(p, (0, n - len(p))) * g for p, g in zip(parts, (1.0, 0.3)))
    ir = (np.random.default_rng(5).standard_normal(int(0.6 * SR)) * np.exp(-np.arange(int(0.6 * SR)) / (0.1 * SR))).astype(np.float32)
    y = np.pad(y, (0, len(ir))); y = y + 0.3 * ss.fftconvolve(y, ir)[: len(y)].astype(np.float32)
    if far: y = ss.sosfiltfilt(ss.butter(2, 1500, fs=SR, output="sos"), y).astype(np.float32)
    y /= np.abs(y).max() + 1e-9; put(sfx, y * VP * 10 ** (rel_db / 20), t)
def boom(t, rel_db, lp=700):
    parts = [load(KI + "**/impact_soft_heavy_001.ogg"), load(KI + "**/impact_punch_heavy_002.ogg"), load(OC + "METLImpt_MetalHitSurface_OS_03.ogg")]
    n = max(len(p) for p in parts); y = sum(np.pad(p, (0, n - len(p))) * g for p, g in zip(parts, (1.0, 0.8, 0.35)))
    y = librosa.resample(y, orig_sr=SR, target_sr=SR * 2)
    y = ss.sosfiltfilt(ss.butter(4, lp, fs=SR, output="sos"), y).astype(np.float32)
    ir = (np.random.default_rng(7).standard_normal(int(2.2 * SR)) * np.exp(-np.arange(int(2.2 * SR)) / (0.5 * SR))).astype(np.float32)
    ir = ss.sosfiltfilt(ss.butter(2, 400, fs=SR, output="sos"), ir).astype(np.float32)
    y = np.pad(y, (0, len(ir))); y = y + 0.15 * ss.fftconvolve(y, ir)[: len(y)].astype(np.float32)
    y = y / (np.abs(y).max() + 1e-9); f = int(0.3 * SR); y[-f:] *= np.linspace(1, 0, f)
    put(sfx, y * VP * 10 ** (rel_db / 20), max(0, t))
def loop(path, t0, t1, rel_db, semis=0, lp=None):
    y = load(path)
    if semis: y = librosa.effects.pitch_shift(y, sr=SR, n_steps=semis)
    if lp: y = ss.sosfiltfilt(ss.butter(2, lp, fs=SR, output="sos"), y).astype(np.float32)
    n = int((t1 - t0) * SR); z = np.tile(y, n // len(y) + 1)[:n]; f = min(int(0.15 * SR), n // 3)
    z[:f] *= np.linspace(0, 1, f); z[-f:] *= np.linspace(1, 0, f); put(sfx, z / (np.abs(z).max() + 1e-9) * VP * 10 ** (rel_db / 20), t0)
def volley(shot_id, i, rate, rel_db, far=False):
    """rifle shots in sync with sets.ts flashAt: fires when t*rate + hh(i,4) crosses an integer"""
    a, b = S[shot_id], S[shot_id + 1]
    n0 = math.ceil(a * rate + hh(i, 4))
    while True:
        t = (n0 - hh(i, 4)) / rate
        if t >= b: break
        shot(t, rel_db + (-3 if n0 % 2 else 0), far); n0 += 1
# ---- foley cues (match sets.ts STAGE / POSE timings) ----
shot(0.0, -12); shot(0.03, -15)                                                         # the hook: both fire on frame 0
volley(1, 1, 1.9, -15); volley(1, 2, 1.9, -17); volley(2, 2, 1.9, -15); volley(2, 1, 1.9, -22, True)
fx(OC + "PAPRHndl_BookPageTurns_OS_01.ogg", S[4] + 0.45, -24, dur=0.4)                                # pen circles the 5th
fx(KR + "**/book_flip_2.ogg", S[5] + 0.05, -20)                                                      # the newspaper
for k in range(3): fx(OC + "PAPRHndl_BookPageTurns_OS_01.ogg", S[6] + 0.25 + 0.3 * k, -26, dur=0.25)   # crosses
fx(OC + "AMBForst_ForestBirds_OS_01.ogg", S[7], -27, dur=S[8] - S[7], fade=0.3)                       # the Alps
fx(OC + "CERMImpt_CeramicSmallImpact_OS_01.ogg", S[8] + 0.6, -20)                                    # teacup
fx(OC + "CERMImpt_CeramicSmallImpact_OS_01.ogg", S[10] + 0.4, -22)
for k in range(5): fx(OC + "FEETHmn_ShoeDirtRun_OS_0%d.ogg" % (k + 1), S[13] + 0.1 + 0.22 * k, -22)  # the guards run
fx(KR + "**/metal_click.ogg", S[14] + 0.1, -24); fx(KR + "**/creak_1.ogg", S[14] + 0.3, -26)          # bike
fx(OC + "AMBForst_ForestBirds_OS_02.ogg", S[15], -28, dur=S[17] - S[15], fade=0.3)                   # village
fx(OC + "CLOTHFlp_FlagFlapping_LOOP_01.ogg", S[16] + 0.2, -22, dur=S[17] - S[16] - 0.2, fade=0.2)     # the white flag
loop(OC + "VEHCar_CarEngineSlow_LOOP_01.ogg", S[17], S[18], -24)                                     # car
loop(OC + "VEHCar_CarEngineSlow_LOOP_01.ogg", S[17], S[18], -24, semis=-10, lp=500)                    # the Sherman behind it
for k in range(14): fx(OC + "CLOTHMvmt_MovementWithGear_OS_0%d.ogg" % (k % 4 + 1), S[19] + 0.06 * k, -30, dur=0.3)  # 14 men line up
fx(OC + "AMBForst_ForestBirds_OS_03.ogg", S[21], -26, dur=S[22] - S[21], fade=0.2)                   # dawn, quiet
for i in range(22):
    if i % 3 == 0: volley(22, i + 50, 1.3, -24, True)
loop(OC + "FEETHmn_ShoeGrassRun_OS_01.ogg", S[22], S[23], -30)
fx(OC + "CLOTHMvmt_ClothingMovement_OS_01.ogg", S[23] + 0.1, -22, dur=0.5)
volley(24, 3, 1.9, -16); volley(24, 4, 1.9, -17)
boom(S[25] + 0.35, -6)                                                                               # the tank is hit
fx(OC + "METLHndl_ElectricBoxOpen_OS_01.ogg", S[26] + 0.5, -18)                                     # the radio dies
for k in range(4): fx(KR + "**/metal_click.ogg", S[26] + 0.05 + 0.16 * k, -25)
for k in range(2): shot(S[27] + 0.5 + 1.2 * k, -24, True)                                            # the sniper, far off
for k in range(5): fx(KI + "**/impact_generic_light_00%d.ogg" % k, S[28] + 0.2 + 0.38 * k, -22)      # rounds chip the stone
fx(OC + "CLOTHMvmt_MovementWithGear_OS_02.ogg", S[28] + 0.15, -18)
fx(OC + "BLLTShel_ShellCasingMetal_OS_01.ogg", S[30] + 0.2, -20); fx(OC + "BLLTShel_ShellCasingMetal_OS_02.ogg", S[30] + 0.9, -22)  # the ammo box
fx(OC + "CLOTHMvmt_ClothingMovement_OS_03.ogg", S[31] + 0.3, -18); fx(OC + "FEETHmn_ShoeGrassRun_OS_02.ogg", S[31] + 1.2, -16)  # the vault + landing
loop(OC + "FEETHmn_ShoeGrassRun_OS_03.ogg", S[32], S[33], -20)
for i in range(7):
    if i % 2: volley(32, i + 70, 1.6, -21, True)
for k in range(6): fx(KI + "**/impact_soft_medium_00%d.ogg" % (k % 5), S[32] + 0.1 + 0.22 * k, -24)  # dirt kicked up
loop(OC + "VEHCar_CarEngineSlow_LOOP_01.ogg", S[34], S[35], -30, semis=-12, lp=300)                   # distant engines
loop(OC + "VEHCar_CarEngineSlow_LOOP_01.ogg", S[35], S[37], -21, semis=-10, lp=450)                    # the relief column
for k in range(10): fx(KR + "**/metal_click.ogg", S[35] + 0.25 * k, -28)                             # track clank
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
# drop-outs: "That's the whole army." beat, the cap on the stones, and the final twist to the end
env = np.ones(N, np.float32); f = int(0.08 * SR)
for d0, d1 in [(S[20] - 0.05, S[21]), (S[29] - 0.05, S[30])]:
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
sf.write("/home/claude/itter/audio/mix.wav", mix.astype(np.float32), SR)
print("mix LUFS", round(meter.integrated_loudness(mix), 2), "| voice", round(Lv, 1), "bed", round(meter.integrated_loudness(bed), 1), "sfx", round(meter.integrated_loudness(sfx), 1))
