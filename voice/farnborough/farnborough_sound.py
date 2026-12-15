# Sound for "He let a torpedo hit his own ship" in the reference style: voice on top (-14 LUFS), real music ~10 LU under,
# nylon-guitar + piano samples) ~15 LU under the voice that drops out for the "doctors died first" beat, and short real
# recorded CC0 foley (Kenney / Meta Oculus packs) on the on-screen actions, ~12-16 dB under the voice peaks.
import json, re, glob, numpy as np, soundfile as sf, librosa, scipy.signal as ss
SR = 48000; FPS = 30
META = "/home/claude/sfxlib/meta"; OC = META + "/corpora/oculus-audio-pack/ogg/"; KR = "/home/claude/sfxlib/rpg/"; KI = "/home/claude/sfxlib/impact/"
voice, _ = sf.read("/home/claude/farnborough/audio/voice48.wav", dtype="float32")
N = len(voice); T = N / SR
W = json.load(open("/home/claude/shorts/src/videos/farnborough/words.json"))["words"]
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
import sys, math; sys.path.insert(0, "/home/claude/farnborough/tools"); import shots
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
def rows(t0, t1, rel_db, per=1.1):
    t, k = t0 + 0.1, 0
    while t < t1 - 0.3: fx(OC + "BOATRow_RowboatOarRowing_OS_0%d.ogg" % (k % 2 + 1), t, rel_db - 2 * (k % 2), dur=0.9); t += per; k += 1
def steps(t0, t1, rel_db, step=0.2):
    t, k = t0 + 0.05, 0
    while t < t1 - 0.05: fx(OC + "FEETHmn_ShoeDirtRun_OS_0%d.ogg" % (k % 5 + 1), t, rel_db - 3 * (k % 2), dur=0.3); t += step + 0.04 * hh(k, 9); k += 1
# ---- beds of ambience (real recordings) ----
SEA = OC + "WATRLap_WaterLapping_LOOP_01.ogg"
for i0, i1 in [(1, 7), (9, 16), (19, 22), (24, 25), (27, 36), (39, 41), (43, 45)]: loop(SEA, S[i0], S[i1] if i1 < 45 else T, -32)
loop(OC + "WATRFall_Waterfall_LOOP_01.ogg", S[22], S[24], -27); loop(OC + "WATRFall_Waterfall_LOOP_01.ogg", S[25], S[26], -27)
# ---- foley cues (sets.ts STAGE / POSE) ----
def torphit(t, rel):
    boom(t, rel); fx(OC + "WATRFall_Waterfall_LOOP_01.ogg", t + 0.25, rel - 12, dur=1.5, fade=1.0)
torphit(0.0, -14)                                                                 # 1 hook blast
rows(S[3], S[5], -23, 0.8)                                                        # 3-4 lifeboats
fx(OC + "WATRBubl_WaterBubbles_LOOP_01.ogg", S[5] + 0.1, -24, dur=2.0, fade=0.5)  # 5 periscope
fx(OC + "WOODFric_CreaksCreepy_OS_01.ogg", S[7] + 0.2, -24, dur=1.6, fade=0.3)    # 7 the gun house creaks
fx(OC + "WOODImpt_LargeWoodDrop_OS_01.ogg", S[10] + 0.4, -14)                     # 10 the wall drops
fx(OC + "FEETHmn_ShoeWoodLand_OS_01.ogg", S[12] + 0.2, -22, dur=0.3)              # 12 heels together
fx(OC + "PAPRHndl_PaperCrumple_OS_01.ogg", S[18] + 0.05, -24, dur=0.4)            # 18 the order book
fx(OC + "WATRBubl_WaterBubbles_LOOP_01.ogg", S[19], -20, dur=1.4, fade=0.2)       # 19 the torpedo runs
torphit(S[20], -11)                                                               # 20 the blast
fx(OC + "METLImpt_MetalHitSurface_OS_03.ogg", S[21] + 0.1, -22)                   # 21 torn plates
fx(OC + "CLOCKTick_ClockCreepy_OS_01.ogg", S[26] + 0.05, -17, dur=(S[28] - S[26]) - 0.1)   # 26-27 waiting
fx(OC + "WOODFric_CreaksCreepy_OS_02.ogg", S[27] + 0.1, -24, dur=1.4, fade=0.3)
fx(OC + "WATRFall_Waterfall_LOOP_01.ogg", S[28], -16, dur=1.8, fade=1.0)          # 28 she breaks the surface
fx(OC + "DOORMetl_HatchOpen_OS_01.ogg", S[29] + 0.02, -18)                        # 29 the hatch
DROP = at(13, "dropped") - 0.28
fx(OC + "WOODImpt_LargeWoodDrop_OS_01.ogg", DROP + 0.3, -10)                      # 30 the walls drop
fx(OC + "METLImpt_MetalObjDrop_OS_02.ogg", DROP + 0.34, -20)
g0 = at(13, "dropped") + 0.22
for k in range(14):
    t = g0 + 0.3 * k
    if t < S[34] - 0.5: boom(t, -15 - 2 * (k % 2), lp=1500)                       # 30-33 the guns
fx(OC + "WATRBubl_WaterBubbles_LOOP_01.ogg", S[33] + 0.7, -18, dur=1.4, fade=0.6) # 33 she goes under
fx(OC + "WOODFric_CreaksCreepyReverb_OS_01.ogg", S[34] + 0.05, -18, dur=2.2, fade=0.5)     # 34 the ship groans
for k in range(9): fx(OC + "MECHSwtch_SwitchSmallOn_OS_0%d.ogg" % (k % 2 + 1), S[36] + 0.25 + 0.22 * k + 0.08 * hh(k, 2), -22, dur=0.12)   # 36 the morse key
fx(OC + "PAPRHndl_PaperCrumple_OS_01.ogg", S[38] + 0.05, -22, dur=0.5)            # 38 the admiral
fx(OC + "WOODImpt_LargeWoodDrop_OS_01.ogg", S[40] + 0.1, -20)                     # 40 timber
fx(OC + "METLImpt_MetalObjDrop_OS_02.ogg", S[41] + 0.1, -24, dur=0.5)             # 41 the medal
fx(OC + "PAPRImpt_PaperBallDrop_OS_01.ogg", S[42] + 0.05, -16)                    # 42 the newspaper lands
fx(OC + "WATRBubl_WaterBubbles_LOOP_01.ogg", S[43] + 0.1, -20, dur=2.0, fade=0.3) # 43 another torpedo
torphit(S[45], -8)                                                                # 45 again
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
# drop-outs: the twenty silent minutes, and the last blast
env = np.ones(N, np.float32); f = int(0.08 * SR)
j0 = int((S[45] - 0.05) * SR); env[j0:] = 0; env[j0 - f:j0] = np.linspace(1, 0, f)
for d0, d1 in [(S[26], S[28] - 0.1)]:
    i0, i1 = int(d0 * SR), int(d1 * SR); env[i0:i1] = 0; env[i0 - f:i0] = np.linspace(1, 0, f); env[i1:i1 + f] = np.linspace(0, 1, f)
end = int((T - 0.6) * SR); env[end:] *= np.linspace(1, 0, N - end)
bed *= env
# REAL MUSIC (growth rules, 9 Dec 2026): if MUSIC is set, a real composed track replaces the sampled bed — picked with
# voice/music/pick.py (Kevin MacLeod, incompetech.com, CC BY 4.0: put the credit line in every description).
import os
MUSIC = os.environ.get("MUSIC")
if MUSIC:
    mus, _ = librosa.load(MUSIC, sr=SR, mono=True, offset=float(os.environ.get("MUSIC_OFF", "0")), duration=T + 1)
    # the track is 66 s: it stops for the twenty silent minutes (shots 26-27) and comes back in from 30 s
    c0, c1 = int(S[26] * SR), int((S[28] - 0.1) * SR); r = mus[int(30 * SR):][: N - c1]
    bed = np.zeros(N, np.float32); bed[:c0] = mus[:c0]; bed[c1:c1 + len(r)] = r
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
sf.write("/home/claude/farnborough/audio/mix.wav", mix.astype(np.float32), SR)
print("mix LUFS", round(meter.integrated_loudness(mix), 2), "| voice", round(Lv, 1), "bed", round(meter.integrated_loudness(bed), 1), "sfx", round(meter.integrated_loudness(sfx), 1))
