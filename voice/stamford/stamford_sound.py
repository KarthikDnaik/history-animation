# Sound for "the axeman of Stamford Bridge" in the reference style: voice on top (-14 LUFS), a soft plucked bed (real Meta CC0
# nylon-guitar + piano samples) ~15 LU under the voice that drops out for the "doctors died first" beat, and short real
# recorded CC0 foley (Kenney / Meta Oculus packs) on the on-screen actions, ~12-16 dB under the voice peaks.
import json, re, glob, numpy as np, soundfile as sf, librosa, scipy.signal as ss
SR = 48000; FPS = 30
META = "/home/claude/sfxlib/meta"; OC = META + "/corpora/oculus-audio-pack/ogg/"; KR = "/home/claude/sfxlib/rpg/"; KI = "/home/claude/sfxlib/impact/"
voice, _ = sf.read("/home/claude/stamford/audio/voice48.wav", dtype="float32")
N = len(voice); T = N / SR
W = json.load(open("/home/claude/shorts/src/videos/stamford/words.json"))["words"]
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
# ---- cut times (from shots.py = story.ts DEF) ----
import sys; sys.path.insert(0, "/home/claude/stamford"); import shots
S = [0] + [a / FPS for a in shots.A] + [T]
I = KI + "**/"; R_ = KR + "**/"; SW = OC + "WEAPSwrd_SwordClash_OS_01.ogg"; MH = OC + "METLImpt_MetalHitSurface_OS_0%d.ogg"
def steps(t0, t1, rel, kind="ShoeDirtRun", dt=0.18):
    t, k = t0, 0
    while t < t1 - 0.08: fx(OC + "FEETHmn_%s_OS_0%d.ogg" % (kind, k % 5 + 1), t, rel - 2 * (k % 2)); t += dt * (0.85 + 0.3 * ((k * 7) % 5) / 4); k += 1
def gear(t0, t1, rel, dt=0.3):
    t, k = t0, 0
    while t < t1 - 0.1: fx(OC + "CLOTHMvmt_MovementWithGear_OS_0%d.ogg" % (k % 4 + 1), t, rel, dur=0.35); t += dt; k += 1
def swing(t, g=0): fx(OC + "WHSH_WhooshMedium_OS_01.ogg", max(0, t - 0.12), -14 + g); fx(MH % 2, t + 0.03, -12 + g, dur=0.6); fx(I + "impact_punch_heavy_001.ogg", t + 0.03, -12 + g)
WIND = OC + "WINDVege_LightWindTreesBirds_LOOP_01.ogg"; CREEK = OC + "WATRFlow_CreekInWoods_LOOP_01.ogg"
for a, b in [(1, 11), (13, 24)]: fx(WIND, S[a], -31, dur=S[b] - S[a], fade=0.3)
swing(0.0, -5); fx(OC + "METLImpt_MetalObjDrop_OS_01.ogg", 0.35, -19)                                   # 1 the axe
gear(S[2] + 0.05, S[3], -22, 0.22); fx(R_ + "metal_click.ogg", S[2] + 0.2, -22)                    # 2 the army bunches up
fx(R_ + "creak_1.ogg", S[3] + 0.02, -17, dur=0.4); fx(OC + "WHSH_WhooshSmall_OS_01.ogg", S[3] + 0.42, -13)  # 3 bow
fx(I + "impact_wood_light_002.ogg", S[4] + 0.16, -11); fx(I + "impact_metal_light_001.ogg", S[4] + 0.17, -14) # 4 thunk
fx(I + "impact_metal_light_003.ogg", S[5] + 1.0, -20)                                              # 5 the arrow drops
steps(S[6] + 0.03, S[7], -16, "ShoeWoodRun", 0.11); gear(S[6], S[7], -21, 0.25)                     # 6 the charge
fx(OC + "WEAPSwrd_SwordScrape_OS_01.ogg", S[7] + 0.02, -15, dur=0.6)                                # 7 the axe head
swing(S[8] + 0.16); fx(MH % 4, S[8] + 0.22, -14, dur=0.5)                                          # 8 swing two
steps(S[9], S[11], -24, "ShoeGrassRun", 0.13); gear(S[9], S[10], -25, 0.35)                         # 9-10 camp chaos
fx(I + "impact_plank_medium_001.ogg", S[10] + 0.5, -18); fx(OC + "METLImpt_BucketDrop_OS_01.ogg", S[10] + 1.0, -20)
fx(OC + "WATRLap_WaterLapping_LOOP_01.ogg", S[11], -26, dur=S[13] - S[11], fade=0.2); fx(R_ + "metal_click.ogg", S[11] + 0.4, -22); fx(R_ + "creak_2.ogg", S[12] + 0.2, -24)
fx(CREEK, S[13], -27, dur=S[14] - S[13], fade=0.3); steps(S[13] + 0.3, S[14], -30, "ShoeGrassRun", 0.2)
fx(OC + "CLOTHFlp_FlagFlapping_LOOP_01.ogg", S[14], -22, dur=S[15] - S[14], fade=0.15); fx(OC + "WEAPSwrd_Sword_OS_01.ogg", S[14] + 0.1, -18, dur=0.6)
fx(OC + "AMBForst_ForestBirds_OS_01.ogg", S[15], -24, dur=S[17] - S[15], fade=0.3)
steps(S[17], S[19], -24, "ShoeDirtWalk", 0.16); gear(S[17] + 0.2, S[20], -23, 0.28)                 # 17-19 the column
fx(OC + "MUSCChim_WindChimes_LOOP_01.ogg", S[18] + 0.35, -26, dur=1.3, fade=0.6)                    # glittering steel
steps(S[19], S[21], -19, "ShoeDirtWalk", 0.24)                                                      # marching
fx(OC + "ANMLHors_HorseNeigh_OS_01.ogg", S[21] + 0.75, -17, dur=1.6, fade=0.3)
t = S[22]
while t < S[23] - 0.1:                                                                              # 22 gallop: three-beat hooves
    for d in (0, 0.09, 0.18): fx(I + "impact_soft_medium_00%d.ogg" % (int(d * 11) % 5), t + d, -14 - 20 * d)
    t += 0.34
fx(R_ + "creak_3.ogg", S[23] + 0.9, -19)                                                            # 23 he just stood there
t = S[24] + 0.2
while t < S[25] - 0.15: fx(OC + "CLOTHMvmt_ClothingMovement_OS_02.ogg", t, -22, dur=0.16); t += 0.24   # quill strokes
fx(WIND, S[25], -27, dur=S[26] - S[25], fade=0.2); fx(R_ + "metal_click.ogg", S[25] + 0.3, -22); fx(I + "impact_bell_heavy_001.ogg", S[26] + 0.55, -18, dur=1.6, fade=0.8)
gear(S[27] + 0.3, S[28], -26, 0.7); fx(R_ + "creak_1.ogg", S[28] + 0.1, -16)                        # 27-28 the floor
fx(CREEK, S[28], -21, dur=S[35] - S[28], fade=0.2)                                                  # on the river
fx(OC + "BOATRow_RowboatOarRowing_OS_01.ogg", S[29], -14, dur=1.2, fade=0.2); fx(OC + "BOATRow_RowboatOarRowing_OS_03.ogg", S[30] + 0.4, -17, dur=1.2, fade=0.2)
fx(OC + "WOODFric_CreaksCreepy_OS_01.ogg", S[31] + 0.3, -20, dur=1.2, fade=0.3)
fx(OC + "WEAPSwrd_SwordScrape_OS_02.ogg", S[32] + 0.2, -16, dur=0.6)
fx(OC + "WHSH_WhooshMedium_OS_02.ogg", S[33] + 0.16, -10); fx(I + "impact_plank_medium_003.ogg", S[33] + 0.26, -11)  # straight up
fx(OC + "WOODImpt_LargeWoodDrop_OS_01.ogg", S[34] + 0.2, -11, dur=0.9, fade=0.3); fx(MH % 1, S[34] + 0.22, -14, dur=0.6)  # the axe falls
steps(S[35], S[36], -15, "ShoeWoodRun", 0.1); gear(S[35], S[36], -20, 0.25)                         # 35 across
steps(S[36], S[37], -19, "ShoeGrassRun", 0.12); gear(S[36], S[37], -18, 0.2)                        # 36 armour running
fx(I + "impact_soft_heavy_001.ogg", S[37] + 0.15, -15); fx(OC + "CLOTHMvmt_MovementWithGear_OS_02.ogg", S[37] + 0.4, -18, dur=0.6)
for k in range(4): fx(OC + "METLImpt_MetalObjDrop_OS_0%d.ogg" % (k + 1), S[38] + 0.35 + 0.2 * k, -17 - k, dur=0.8, fade=0.3)  # mail hits the ground
fx(WIND, S[39], -24, dur=S[40] - S[39], fade=0.3); fx(OC + "CLOTHMvmt_ClothingMovement_OS_02.ogg", S[40] + 0.5, -20, dur=0.3); fx(R_ + "book_flip_1.ogg", S[40] + 1.3, -18)
fx(WIND, S[41], -26, dur=S[42] - S[41], fade=0.3); fx(R_ + "cloth_2.ogg", at(16, "doubt") - 0.03, -13)   # gone
fx(OC + "AMBSea_BeachWavesStonesBirds_LOOP_01.ogg", S[42], -20, dur=T - S[42] - 0.05, fade=0.3)
fx(OC + "CLOTHFlp_FlagFlapping_LOOP_01.ogg", S[43], -22, dur=S[44] - S[43], fade=0.2); fx(OC + "WOODFric_CreaksCreepy_OS_02.ogg", S[45] + 0.2, -19, dur=1.4, fade=0.4)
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
for d0, d1 in [(S[23] + 0.1, S[24]), (S[32] + 1.0, S[34] + 0.18)]:
    i0, i1 = int(d0 * SR), int(d1 * SR); env[i0:i1] = 0; env[i0 - f:i0] = np.linspace(1, 0, f); env[i1:i1 + f] = np.linspace(0, 1, f)
end = int((T - 0.6) * SR); env[end:] = np.linspace(1, 0, N - end)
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
sf.write("/home/claude/stamford/audio/mix.wav", mix.astype(np.float32), SR)
print("mix LUFS", round(meter.integrated_loudness(mix), 2), "| voice", round(Lv, 1), "bed", round(meter.integrated_loudness(bed), 1), "sfx", round(meter.integrated_loudness(sfx), 1))
