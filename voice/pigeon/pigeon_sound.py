# Sound for "The Coffee Experiment" in the reference style: voice on top (-14 LUFS), a soft plucked bed (real Meta CC0
# nylon-guitar + piano samples) ~15 LU under the voice that drops out for the "doctors died first" beat, and short real
# recorded CC0 foley (Kenney / Meta Oculus packs) on the on-screen actions, ~12-16 dB under the voice peaks.
import json, re, glob, numpy as np, soundfile as sf, librosa, scipy.signal as ss
SR = 48000; FPS = 30
META = "/home/claude/sfxlib/meta"; OC = META + "/corpora/oculus-audio-pack/ogg/"; KR = "/home/claude/sfxlib/rpg/"; KI = "/home/claude/sfxlib/impact/"
voice, _ = sf.read("/home/claude/pigeon/audio/voice48.wav", dtype="float32")
N = len(voice); T = N / SR
W = json.load(open("/home/claude/shorts/src/videos/pigeon/words.json"))["words"]
norm = lambda s: re.sub(r"[^a-z0-9]", "", s.lower())
def at(l, w, end=False):
    o = next(o for o in W if o["line"] >= l and norm(o["w"]) == norm(w)); return o["e"] if end else o["s"]
ls = lambda i: next(o["s"] for o in W if o["line"] == i)
def load(path, gain_db=0.0, dur=None, fade=0.02):
    p = glob.glob(path, recursive=True)[0]
    y, _ = librosa.load(p, sr=SR, mono=True)
    y, _ = librosa.effects.trim(y, top_db=45)
    if dur: y = y[: int(dur * SR)]
    f = min(int(fade * SR), len(y) // 2); y[-f:] *= np.linspace(1, 0, f)
    return (y / (np.abs(y).max() + 1e-9) * 10 ** (gain_db / 20)).astype(np.float32)
sfx = np.zeros(N, np.float32)
def put(buf, y, t):
    i = int(t * SR)
    if i >= len(buf): return
    n = min(len(y), len(buf) - i); buf[i:i + n] += y[:n]
VP = 0.5  # voice peak (voice48 is peak-normalised to 0.5)
def fx(path, t, rel_db, **k): put(sfx, load(path, **k) * VP * 10 ** ((rel_db - 3) / 20), t)
# ---- shot starts (story.ts DEF, cut = word - 0.12 s, snapped to frames) ----
cut = lambda t: round((t - 0.12) * FPS) / FPS
def atn(l, w, n):
    L = [o for o in W if o["line"] >= l and norm(o["w"]) == norm(w)]; return L[n]["s"]
DEF = [0, at(0, "pecking"), at(0, "enemy"), ls(1), at(1, "united"), ls(2), at(2, "psychologist"), ls(3), at(3, "pigeons"), ls(4), at(4, "then"),
       ls(5), at(5, "peck"), ls(6), at(6, "forty"), ls(7), at(7, "tiny"), ls(8), at(8, "pigeon"), at(8, "missile"), ls(9), at(9, "if"), at(9, "two"),
       ls(10), at(10, "neither"), ls(11), at(11, "birds"), ls(12), at(12, "can't"), ls(13), ls(14), ls(15), at(15, "project"), ls(16), at(16, "retired"), ls(17), at(17, "and")]
S = [0.0] + [cut(t) for t in DEF[1:]] + [T]
S = {i + 1: S[i] for i in range(len(S))}   # S[id] = start of shot id (1-based); S[38] = end
def tq(t): return round(t * FPS / 2) * 2 / FPS     # STAGE runs on twos
def pecks(a, b, rate, ph=0.0, rel=-25, f="impact_wood_light", t_off=0.0):
    """one wooden tap per peck cycle (contact at x = 0.15 of the cycle) between a and b"""
    k = 0
    n0 = int(np.floor((a + t_off) * rate + ph)) - 1
    for n in range(n0, n0 + int((b - a) * rate) + 3):
        tc = (n + 0.15 - ph) / rate - t_off
        if a <= tc < b: fx(KI + f"**/{f}_00{k % 5}.ogg", tc, rel + 2 * ((k * 7) % 3 - 1)); k += 1
OCP = OC
# 1-4 cone: three birds pecking (pk(t, 2.3, 0.33k)), then top + middle
for k in range(3): pecks(S[1], S[2], 2.3, 0.33 * k, -27)
pecks(S[2], S[3], 2.4, 0, -22); pecks(S[2], S[3], 2.4, 0.4, -28)
fx(OC + "WATRWave_OceanWaves_LOOP_01.ogg", S[3], -26, dur=S[4] - S[3], fade=0.15)                       # sea under the missile
fx(OC + "WHSH_WhooshMedium_OS_01.ogg", S[3] + 0.1, -24, dur=1.2, fade=0.3)
pecks(S[4], S[4] + 0.35, 2.4, 0, -24)
# 5 lab (flash): box pecking
pecks(S[5], S[6], 2.0, 0, -24)
fx(KR + "**/metal_latch.ogg", S[5] + 0.02, -20)
# 8 e-box: sparks crackle (switch clicks) + 9..
for k in range(4): fx(OC + f"MECHSwtch_SwitchSmallO{'n' if k % 2 else 'ff'}_OS_0{1 + k % 2}.ogg", S[8] + 0.05 + k / 3, -20)
fx(OC + "METLHndl_ElectricBoxOpen_OS_01.ogg", S[8] + 0.45, -22)
fx(OC + "CLOTHMvmt_ClothingMovement_OS_01.ogg", S[9] + 0.1, -24, dur=0.5)
# 11 cheque slides
fx(OC + "PAPRHndl_BookPageTurns_OS_01.ogg", S[11] + 0.2, -20, dur=0.6)
# 12-15 training
pecks(S[12], S[13], 1.6, 0, -24)
t1 = at(5, "peck"); t2 = at(5, "snack")
for tt in [t1 + 0.05, t1 + 1.05]:
    if tt < t2: fx(KI + "**/impact_wood_light_000.ogg", tt, -20)
fx(OC + "OBJCoin_CoinDrop_OS_01.ogg", t2 - 0.1, -24)                                                      # grain into the tin cup
fx(KR + "**/handle_coins.ogg", t2 - 0.05, -28)
pecks(t2, S[14], 3.0, 0, -22)
for k in range(int((S[15] - S[14]) * 8)): fx(KR + "**/metal_click.ogg", S[14] + k / 8, -28)          # counter clicks
pecks(S[14], S[15], 4.0, 0, -26)
fx(OC + "CLOCKTick_ClockCreepy_OS_01.ogg", S[15], -26, dur=S[16] - S[15], fade=0.1)
pecks(S[15], S[16], 3.0, 0, -26)
# 16 missile nose, 20 the bank
fx(OC + "WATRWave_OceanWaves_LOOP_01.ogg", S[16], -28, dur=S[17] - S[16], fade=0.15)
fx(OC + "WHSH_WhooshMedium_OS_01.ogg", S[20] + 0.3, -20, dur=1.4, fade=0.3)
fx(OC + "WATRWave_OceanWaves_LOOP_01.ogg", S[20], -28, dur=S[21] - S[20], fade=0.15)
# 17-23 cone
pecks(S[17], S[18], 1.4, 0.5, -22)
fx(OC + "MOTRSrvo_Servo_OS_01.ogg", S[18] + 0.2, -26, dur=1.0)
pecks(S[19], S[20], 2.4, 0, -20, t_off=-(S[19] + 0.15 - 0.05))
for k in range(3): pecks(S[21], S[22], 2.0, 0.3 * k, -26)
fx(OC + "CLOTHMvmt_ClothingMovement_OS_02.ogg", at(9, "distracted") - 0.05, -22, dur=0.6)               # preening ruffle
pecks(S[22], S[23], 2.0, 0, -27)
back = at(9, "outvote") + 0.25
pecks(back, S[24], 3.0, 0, -24)
# 24 noise: hammer on a pan by the box; 25 cold: wind
for k in range(int((S[25] - S[24]) * 3)): fx(KR + "**/metal_pot*.ogg", S[24] + 0.1 + k / 3, -16)
pecks(S[24], S[25], 2.2, 0, -26)
fx(OC + "WINDVege_LightWindTreesBirds_LOOP_01.ogg", S[25], -24, dur=S[26] - S[25], fade=0.2)
pecks(S[25], S[26], 2.2, 0, -26)
# 26-29 demonstration
fx(KI + "**/footstep_wood_00*.ogg", S[26] + 0.05, -24)
pecks(S[26], S[27], 2.2, 0, -26)
pecks(S[27], S[28], 2.6, 0, -19, t_off=-(S[27] + 0.1))
for k in range(int((S[28] - S[27]) * 2.6) + 1): fx(KI + "**/impact_glass_light_00*.ogg", S[27] + 0.1 + (k + 0.15) / 2.6, -30)
pecks(S[28], S[29], 2.2, 0, -27)
# 30 stamp
fx(KI + "**/impact_plank_medium_00*.ogg", S[30] + 0.7, -12)
fx(OC + "PAPRHndl_PaperCrumple_OS_01.ogg", S[30] + 0.78, -26, dur=0.3)
# 31 cage, 32 navy, 33 stamp, 34 cage door
fx(KR + "**/creak_1.ogg", S[31] + 0.2, -24)
fx(KI + "**/footstep_wood_00*.ogg", S[32] + 0.1, -26)
fx(KI + "**/impact_plank_medium_00*.ogg", S[33] + 0.3, -13)
fx(KR + "**/metal_latch.ogg", S[34] + 0.3, -20); fx(KR + "**/creak_1.ogg", S[34] + 0.45, -24)
# 36-37 the final pecks
t1 = at(17, "peck") - 0.05
pecks(t1, S[38], 3.2, 0, -18, t_off=-t1)
for k in range(int((S[38] - t1) * 3.2) + 1): fx(KI + "**/impact_glass_light_00*.ogg", t1 + (k + 0.15) / 3.2, -28)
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
# comedic drop-out under the officials laughing (shot 29) until the CANCELLED stamp
d0, d1 = S[29] - 0.05, S[30] + 0.7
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
L = meter.integrated_loudness(mix); mix *= 10 ** ((-13.72 - L) / 20)
# look-ahead peak limiter at -1.5 dBFS (5 ms)
la = int(0.005 * SR); env = np.abs(mix[:, 0]); env = ss.maximum_filter1d(env, 2 * la + 1) if hasattr(ss, "maximum_filter1d") else env
from scipy.ndimage import maximum_filter1d, uniform_filter1d
env = uniform_filter1d(maximum_filter1d(np.abs(mix[:, 0]), 2 * la + 1), la)
g = np.minimum(1, 0.84 / (env + 1e-9)); mix = mix * g[:, None]
sf.write("/home/claude/pigeon/audio/mix.wav", mix.astype(np.float32), SR)
print("mix LUFS", round(meter.integrated_loudness(mix), 2), "| voice", round(Lv, 1), "bed", round(meter.integrated_loudness(bed), 1), "sfx", round(meter.integrated_loudness(sfx), 1))
