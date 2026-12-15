# Sound for "The submarine that sank a train" in the reference style: voice on top (-14 LUFS), a soft plucked bed (real Meta CC0
# nylon-guitar + piano samples) ~15 LU under the voice that drops out for the "doctors died first" beat, and short real
# recorded CC0 foley (Kenney / Meta Oculus packs) on the on-screen actions, ~12-16 dB under the voice peaks.
import json, re, glob, numpy as np, soundfile as sf, librosa, scipy.signal as ss
SR = 48000; FPS = 30
META = "/home/claude/sfxlib/meta"; OC = META + "/corpora/oculus-audio-pack/ogg/"; KR = "/home/claude/sfxlib/rpg/"; KI = "/home/claude/sfxlib/impact/"
voice, _ = sf.read("/home/claude/barb/audio/voice48.wav", dtype="float32")
N = len(voice); T = N / SR
W = json.load(open("/home/claude/shorts/src/videos/barb/words.json"))["words"]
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
import sys, math; sys.path.insert(0, "/home/claude/barb/tools"); import shots
S = [0] + [a / FPS for a in shots.A] + [T]   # S[id] = start of shot id (1-based)
le = lambda i: [o for o in W if o["line"] == i][-1]["e"]
TB = ls(13) - 0.05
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
def rows(t0, t1, rel_db, per=1.1):
    t, k = t0 + 0.1, 0
    while t < t1 - 0.3: fx(OC + "BOATRow_RowboatOarRowing_OS_0%d.ogg" % (k % 2 + 1), t, rel_db - 2 * (k % 2), dur=0.9); t += per; k += 1
def steps(t0, t1, rel_db, step=0.2):
    t, k = t0 + 0.05, 0
    while t < t1 - 0.05: fx(OC + "FEETHmn_ShoeDirtRun_OS_0%d.ogg" % (k % 5 + 1), t, rel_db - 3 * (k % 2), dur=0.3); t += step + 0.04 * hh(k, 9); k += 1
# ---- beds of ambience (real recordings) ----
loop(OC + "AMBSea_BeachWavesStonesBirds_LOOP_01.ogg", S[9], S[10], -30)          # day at sea
loop(OC + "AMBSea_BeachWavesStonesBirds_LOOP_01.ogg", S[12], S[17], -32)
# ---- foley cues (sets.ts STAGE / POSE) ----
boom(0.0, -12)                                                                    # 1 hook blast
fx(KI + "**/impact_metal_heavy_00*.ogg", S[2] + 0.4, -20)                         # 2 the engine clangs as it tumbles
rows(S[5], S[7], -24); rows(S[8], S[9], -26)                                      # 5-8 paddling
fx(OC + "OBJBag_ToolBagDrop_OS_01.ogg", S[6] + 0.15, -22, dur=0.5)                # 6 the charge in the boat
for k in range(6): fx(KI + "**/impact_punch_heavy_00%d.ogg" % (k % 3), S[12] + 0.15 + 0.22 * k, -24, dur=0.25)   # 12 rockets leave the rack
for k in range(6): boom(S[12] + 0.15 + 0.22 * k + 1.4, -21 - k % 2 * 2, lp=1400)  # 12-13 hits on the town
fx(OC + "TRNElec_TrainPassby_OS_01.ogg", S[15] + 0.2, -26)                        # 15 a train along the shore
fx(OC + "METLImpt_MetalObjDrop_OS_02.ogg", S[16] + 0.15, -22)                     # 16 the beached torpedo
fx(OC + "MECHSwtch_SwitchSmallOn_OS_01.ogg", S[18] + 0.3, -18)                    # 18 the switch
fx(OC + "METLImpt_MetalHitSurface_OS_04.ogg", S[19] + 1.33, -20)                  # 19 wheel onto the switch
steps(S[20], S[21], -24)                                                          # 20 up the embankment
for k in range(4): fx(OC + "FEETHmn_ShoeDirtLand_OS_0%d.ogg" % (k % 2 + 1), S[21] + 0.2 + 0.45 * k, -22, dur=0.3)   # 21 digging
fx(OC + "TRNElec_TrainPassby_OS_01.ogg", S[22], -30)                              # 22 the train approaches
fx(OC + "TRNSbwy_SubwayPassbyEnter_OS_01.ogg", S[23] - 0.2, -16)                  # 23 it thunders past
fx(OC + "VEGELeaf_MovementThroughBushes_OS_01.ogg", S[25] + 0.05, -20, dur=0.9)   # 25 into the bushes
fx(OC + "MECHSwtch_SwitchSmallOn_OS_02.ogg", S[26] + 0.6, -16)                    # 26 the switch is set
steps(S[27], S[28], -21, 0.14)                                                    # 27 run for the boats
rows(S[28], S[30], -24)                                                           # 28 paddling
fx(OC + "TRNElec_TrainPassby_OS_01.ogg", S[28], -27)
fx(OC + "METLImpt_MetalHitSurface_OS_04.ogg", TB - 0.3, -18)                      # 29 wheel hits the switch
boom(TB, -8)                                                                      # 30 THE blast
fx(KI + "**/impact_metal_heavy_00*.ogg", TB + 2.3, -20)                           # the engine lands
for k in range(5): fx(KI + "**/impact_metal_heavy_00%d.ogg" % (k % 4), S[32] + 0.2 + 0.35 * k, -24 - 2 * (k % 2))   # 32 the cars pile up
fx(OC + "PAPRHndl_PaperCrumple_OS_01.ogg", S[33] + 0.2, -26, dur=0.5)             # 33 mail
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
j0 = int((ls(16) - 0.05) * SR); env[j0:] = 0; env[j0 - f:j0] = np.linspace(1, 0, f)
i0 = int((TB - 0.05) * SR); i1 = int((TB + 1.6) * SR); env[i0:i1] = 0; env[i0 - f:i0] = np.linspace(1, 0, f); env[i1:i1 + f] = np.linspace(0, 1, f)
for d0, d1 in []:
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
sf.write("/home/claude/barb/audio/mix.wav", mix.astype(np.float32), SR)
print("mix LUFS", round(meter.integrated_loudness(mix), 2), "| voice", round(Lv, 1), "bed", round(meter.integrated_loudness(bed), 1), "sfx", round(meter.integrated_loudness(sfx), 1))
