# Sound for "He sold a country that didn't exist" (MacGregor / Poyais) in the reference style: voice on top (-14 LUFS), real music ~10 LU under,
# nylon-guitar + piano samples) ~15 LU under the voice that drops out for the "doctors died first" beat, and short real
# recorded CC0 foley (Kenney / Meta Oculus packs) on the on-screen actions, ~12-16 dB under the voice peaks.
import json, re, glob, numpy as np, soundfile as sf, librosa, scipy.signal as ss
SR = 48000; FPS = 30
META = "/home/claude/sfxlib/meta"; OC = META + "/corpora/oculus-audio-pack/ogg/"; KR = "/home/claude/sfxlib/rpg/"; KI = "/home/claude/sfxlib/impact/"
voice, _ = sf.read("/home/claude/poyais/audio/voice48.wav", dtype="float32")
N = len(voice); T = N / SR
W = json.load(open("/home/claude/shorts/src/videos/poyais/words.json"))["words"]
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
import sys, math; sys.path.insert(0, "/home/claude/poyais/tools"); import shots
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
def march(t0, t1, rel_db, step=0.27, surf="Concrete", n=3):
    t = t0 + 0.05
    while t < t1 - 0.05:
        for k in range(n): fx(OC + "FEETHmn_Shoe%sWalk_OS_0%d.ogg" % (surf, (k + int(t * 7)) % 5 + 1), t + 0.018 * k * hh(k + int(t * 10), 3), rel_db - 2 * k, dur=0.3)
        t += step
def heels(t, rel): fx(OC + "FEETHmn_ShoeWoodLand_OS_01.ogg", t, rel, dur=0.3)
def coins(t, rel): fx(KR + "**/handle_coins.ogg", t, rel)
PEN = OC + "WEAPKnif_KnifeScrape_OS_01.ogg"
def pen(t0, t1, rel):
    k = 0; t = t0
    while t < t1: fx(KR + "**/book_flip_%d.ogg" % (k % 3 + 1), t, rel - 4 * (k % 2), dur=0.16); t += 0.16 + 0.05 * hh(k, 4); k += 1
# ---- beds of ambience (real recordings, no voices) ----
def amb(name, i0, i1, rel): loop(OC + name, S[i0], S[i1], rel)
SEAW, LAP, RN, JB, RV, BIRD = "WATRWave_OceanWaves_LOOP_01.ogg", "WATRLap_WaterLapping_LOOP_01.ogg", "RAINVege_ForestRain_LOOP_01.ogg", "AMBForst_ForestBirds_OS_01.ogg", "WATRFlow_CreekInWoods_LOOP_01.ogg", "WINDVege_LightWindTreesBirds_LOOP_01.ogg"
amb(LAP, 3, 4, -28); amb(SEAW, 4, 5, -25); amb(LAP, 7, 8, -30); amb(BIRD, 9, 14, -33); amb(RV, 17, 18, -24); amb(BIRD, 18, 21, -31)
amb(SEAW, 24, 25, -25); amb(JB, 25, 29, -23); amb(SEAW, 29, 32, -26); amb(RN, 32, 34, -22); amb(LAP, 34, 38, -30); amb(BIRD, 45, 47, -31); amb(BIRD, 48, 49, -30)
CR = KR + "**/handle_coins%s.ogg"
PAP, FLIP = OC + "PAPRHndl_PaperCrumple_OS_01.ogg", KR + "**/book_flip_%d.ogg"
def stamp(t, rel): fx(KR + "**/book_place_1.ogg", t, rel); fx(KI + "**/impact_wood_medium_001.ogg", t, rel - 5)
def steps(t0, t1, rel, surf="Concrete", gap=0.34):
    t, k = t0 + 0.05, 0
    while t < t1 - 0.08: fx(OC + "FEETHmn_Shoe%sWalk_OS_0%d.ogg" % (surf, k % 5 + 1), t, rel - 2 * (k % 2), dur=0.3); t += gap; k += 1
# ---- foley cues (sets.ts STAGE / POSE) ----
for k in range(4): fx(CR % ("" if k % 2 else "_2"), 0.04 + 0.42 * k, -15 - 2 * (k % 2)) if 0.42 * k < S[2] - 0.2 else None
fx(FLIP % 1, 0.3, -18); fx(FLIP % 2, 0.95, -19)
for d in (0.05, 0.32, 0.58): stamp(S[2] + d, -13)
fx(OC + "CLOTHFlp_FlagFlapping_LOOP_01.ogg", S[3] + 0.05, -24, dur=1.0, fade=0.4); fx(KR + "**/creak_1.ogg", S[3] + 0.3, -19); fx(KR + "**/creak_2.ogg", S[4] + 0.2, -19); fx(OC + "CLOTHFlp_FlagFlapping_LOOP_01.ogg", S[4] + 0.1, -23, dur=1.4, fade=0.5)
fx(CR % "", S[5] + 0.3, -14); fx(KR + "**/drop_leather.ogg", S[5] + 0.85, -14); fx(CR % "_2", S[5] + 0.9, -16)
for k in range(4): fx(FLIP % (k % 3 + 1), S[6] + 0.02 + 0.07 * k, -16)
heels(S[7] + 0.1, -17); fx(OC + "OBJLug_CaseClose_OS_01.ogg", S[7] + 0.25, -18, dur=0.5); pen(S[8] + 0.12, S[8] + 0.9, -18); stamp(S[8] + 1.0, -15) if S[9] - S[8] > 1.2 else None
heels(S[9] + 0.1, -15); fx(OC + "WEAPSwrd_SwordScrape_OS_01.ogg", S[10] + 0.02, -17, dur=0.8, fade=0.3); march(S[10], S[11], -20, 0.3, n=2); fx(KR + "**/cloth_1.ogg", S[11] + 0.1, -18)
steps(S[12], S[13], -16, gap=0.36); fx(KR + "**/metal_click.ogg", S[13] + 0.34, -15); fx(KR + "**/cloth_3.ogg", S[13] + 0.15, -18)
fx(KR + "**/knife_slice.ogg", S[14] + 0.26, -18); fx(KI + "**/impact_wood_medium_001.ogg", S[14] + 0.28, -17)
fx(OC + "OBJBook_BookOpen_OS_01.ogg", S[15] + 0.1, -16, dur=0.6); fx(KR + "**/book_place_2.ogg", S[16] + 0.18, -9); fx(KI + "**/impact_wood_medium_001.ogg", S[16] + 0.19, -12)
fx(CR % "", S[17] + 0.15, -16); fx(OC + "METLImpt_CanDrop_OS_01.ogg", S[17] + 0.5, -26, dur=0.4)
for k in range(3): fx(OC + "VEGELeaf_MovementThroughBushes_OS_01.ogg", S[18] + 0.02 + 0.16 * k, -17, dur=0.3, fade=0.1)
steps(S[19], S[20], -20, gap=0.3)
for k in range(3): fx(CR % ("" if k % 2 else "_2"), S[21] + 0.1 + 0.4 * k, -16) if S[21] + 0.4 * k < S[22] - 0.25 else None
fx(KR + "**/drop_leather.ogg", S[22] + 0.1, -12); coins(S[22] + 0.14, -13); coins(S[22] + 0.75, -16)
fx(KR + "**/cloth_4.ogg", S[23] + 0.1, -17); fx(KR + "**/book_place_3.ogg", S[23] + 0.06, -15)
fx(OC + "BOATRow_RowboatOarRowing_OS_01.ogg", S[24], -17, dur=1.1, fade=0.3); fx(KR + "**/creak_3.ogg", S[24] + 0.9, -18); steps(S[24] + 0.4, S[25], -19, "Dirt")
fx(FLIP % 1, S[25] + 0.05, -15); fx(FLIP % 2, S[26] + 0.05, -15); fx(BFD := OC + "BIRDFowl_Duck_OS_01.ogg", S[26] + 0.25, -24, dur=0.35, fade=0.1); fx(PAP, S[27] + 0.28, -18, dur=0.35)
steps(S[29], S[30], -18, "Dirt", 0.24); fx(KR + "**/creak_1.ogg", S[30] + 0.1, -18); fx(OC + "CLOTHFlp_FlagFlapping_LOOP_01.ogg", S[30] + 0.05, -22, dur=1.0, fade=0.4); heels(S[31] + 0.1, -19)
steps(S[34], S[35], -19, gap=0.46); fx(OC + "PAPRHndl_BookPageTurns_OS_01.ogg", S[35] + 0.2, -20, dur=0.4); heels(S[36] + 0.1, -16); fx(KR + "**/cloth_2.ogg", S[36] + 0.48, -17)
steps(S[37], S[38], -15, gap=0.33)
for k in range(2): fx(CR % ("" if k % 2 else "_2"), S[38] + 0.04 + 0.4 * k, -15) if S[38] + 0.4 * k < S[39] - 0.1 else None
stamp(S[39] + 0.06, -12); stamp(S[39] + 0.36, -12)
for k in range(3): fx(FLIP % (k % 3 + 1), S[40] + 0.2 + 0.35 * k, -18)
stamp(S[41] + 0.36, -16); fx(OC + "METLFric_ScratchCreepy_OS_01.ogg", S[42] + 0.02, -26, dur=0.5, fade=0.2); fx(KR + "**/creak_2.ogg", S[42] + 0.1, -20)
heels(S[43] + 0.12, -12); fx(KR + "**/cloth_belt.ogg", S[43] + 0.2, -15); fx(OC + "CHAINMvmt_ChainsCreepy_OS_01.ogg", S[43] + 0.35, -20, dur=0.9, fade=0.3)
fx(KR + "**/creak_3.ogg", S[44], -14); fx(OC + "DOORMetl_HatchOpen_OS_01.ogg", S[44] + 0.02, -20, dur=0.6, fade=0.2); steps(S[44] + 0.3, S[45], -16)
heels(S[45] + 0.48, -12); heels(S[45] + 0.52, -15); fx(OC + "CLOTHMvmt_MovementWithGear_OS_02.ogg", S[45] + 0.5, -20, dur=0.6, fade=0.2)
coins(S[46] + 0.55, -14); heels(S[47] + 0.15, -14); fx(OC + "CLOTHMvmt_MovementWithGear_OS_01.ogg", S[47] + 0.1, -21, dur=0.6, fade=0.2)
def bell(t, rel):  # a real anvil strike played two octaves down = a church bell
    y = load(OC + "METLImpt_HammerAnvilAmbient_OS_01.ogg"); y = librosa.resample(y, orig_sr=SR, target_sr=int(SR * 2.4)); y = ss.sosfiltfilt(ss.butter(3, 2600, fs=SR, output="sos"), y).astype(np.float32); n = min(len(y), int(2.6 * SR)); y = y[:n]; y[-int(0.6 * SR):] *= np.linspace(1, 0, int(0.6 * SR)); put(sfx, y / (np.abs(y).max() + 1e-9) * VP * 10 ** (rel / 20), t)
bell(S[20] + 0.1, -18); bell(S[48] + 0.08, -15); bell(S[48] + 0.95, -16)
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
# drop-outs: the fever and the graves (told straight, rain only), and the last line
env = np.ones(N, np.float32); f = int(0.25 * SR)
for d0, d1 in [(S[32] - 0.15, S[34] + 0.1)]:
    i0, i1 = int(d0 * SR), int(d1 * SR); env[i0:i1] = 0; env[i0 - f:i0] = np.linspace(1, 0, f); env[i1:i1 + f] = np.linspace(0, 1, f)
end = int((T - 0.6) * SR); env[end:] *= np.linspace(1, 0, N - end)
bed *= env
# REAL MUSIC (growth rules, 9 Dec 2026): if MUSIC is set, a real composed track replaces the sampled bed — picked with
# voice/music/pick.py (Kevin MacLeod, incompetech.com, CC BY 4.0: put the credit line in every description).
import os
MUSIC = os.environ.get("MUSIC")
if MUSIC:
    mus, _ = librosa.load(MUSIC, sr=SR, mono=True, offset=float(os.environ.get("MUSIC_OFF", "0")), duration=T + 1)
    bed = np.zeros(N, np.float32); m = min(N, len(mus)); bed[:m] = mus[:m]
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
sf.write("/home/claude/poyais/audio/mix.wav", mix.astype(np.float32), SR)
print("mix LUFS", round(meter.integrated_loudness(mix), 2), "| voice", round(Lv, 1), "bed", round(meter.integrated_loudness(bed), 1), "sfx", round(meter.integrated_loudness(sfx), 1))
