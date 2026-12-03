# Sound for "The airman who fell 18,000 feet" (Alkemade). Based on the Coffee Experiment sound: in the reference style: voice on top (-14 LUFS), a soft plucked bed (real Meta CC0
# nylon-guitar + piano samples) ~15 LU under the voice that drops out for the "doctors died first" beat, and short real
# recorded CC0 foley (Kenney / Meta Oculus packs) on the on-screen actions, ~12-16 dB under the voice peaks.
import json, re, glob, numpy as np, soundfile as sf, librosa, scipy.signal as ss
SR = 48000; FPS = 30
META = "/home/claude/sfxlib/meta"; OC = META + "/corpora/oculus-audio-pack/ogg/"; KR = "/home/claude/sfxlib/rpg/"; KI = "/home/claude/sfxlib/impact/"
voice, _ = sf.read("/home/claude/alkemade/audio/voice48.wav", dtype="float32")
N = len(voice); T = N / SR
W = json.load(open("/home/claude/shorts/src/videos/alkemade/words.json"))["words"]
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
DEFS = [0, at(0, "eighteen"), at(0, "without"), ls(1), at(1, "nick"), ls(2), at(2, "lancaster"), ls(3), at(3, "already"), ls(4), at(4, "rolled"),
        at(4, "into"), ls(5), at(5, "eighteen"), ls(6), at(6, "lit"), ls(7), at(7, "accused"), ls(8), at(8, "still"), ls(9), at(9, "confirming"), at(9, "really")]
S = [0] + [cut(t) for t in DEFS[1:]] + [T]
sh = lambda i: (S[i - 1], S[i])        # shot i (1-based) start / end
def loop(path, t0, t1, rel_db, rate=1.0, lp=None):
    p = glob.glob(path, recursive=True)[0]; y, _ = librosa.load(p, sr=SR, mono=True)
    if rate != 1.0: y = librosa.resample(y, orig_sr=SR, target_sr=int(SR / rate))
    if lp: y = ss.sosfiltfilt(ss.butter(4, lp, fs=SR, output="sos"), y).astype(np.float32)
    n = int((t1 - t0) * SR); y = np.tile(y, n // len(y) + 1)[:n]; y = y / (np.abs(y).max() + 1e-9)
    f = min(int(0.25 * SR), n // 3); y[:f] *= np.linspace(0, 1, f); y[-f:] *= np.linspace(1, 0, f)
    put(sfx, y * VP * 10 ** (rel_db / 20), t0)
OCG = OC
# ---- foley cues (match sets.ts STAGE / POSE timings) ----
# the bomber: a low engine drone (a recorded engine loop pitched down + low-passed) under every sky shot
for i in (1, 2, 3, 4, 5, 6, 7, 10, 11, 12):
    a0, a1 = sh(i); loop(OC + "VEHCar_CarEngineSlow_LOOP_01.ogg", a0, a1 + 0.05, -27 if i not in (3, 12) else -33, rate=1.7, lp=380)
fx(OC + "CLOTHMvmt_MovementWithGear_OS_01.ogg", 0.05, -19, dur=0.8)                                  # he tumbles out
fx(OC + "CLOTHMvmt_ClothingMovement_OS_03.ogg", sh(3)[0] + 0.45, -20, dur=0.5)                       # pats for the pack
fx(OC + "CLOTHMvmt_ClothingMovement_OS_02.ogg", sh(5)[0] + 0.2, -24, dur=0.4)                        # shifts in the turret
for k in range(5): fx(OC + f"BLLTShel_ShellCasingMetal_OS_0{1 + k % 3}.ogg", ls(2) + 0.35 + 0.22 * k, -24)  # the fighter's guns: brass
fx(KI + "**/impact_metal_heavy_00*.ogg", at(2, "fire") - 0.1, -14)                                  # the engine is hit
fx(OC + "PAPRHndl_PaperCrumple_OS_01.ogg", at(2, "fire") + 0.2, -24, dur=1.2, fade=0.4)               # flames crackle
fx(OC + "PAPRHndl_PaperCrumple_OS_01.ogg", sh(9)[0] + 0.05, -22, dur=1.4, fade=0.5)                   # the pack burning
fx(OC + "MOTRSrvo_Servo_OS_01.ogg", sh(11)[0] + 0.0, -20, dur=0.5)                                    # the turret swings round
fx(OC + "DOORMetl_HatchOpen_OS_01.ogg", sh(11)[0] + 0.3, -20, dur=0.6)                                # doors open
fx(OC + "WHSH_WhooshMedium_OS_01.ogg", sh(11)[0] + 0.45, -24, dur=0.7)                                # he drops away
for i in (13, 14, 15, 16):                                                                            # night pine wood
    a0, a1 = sh(i); loop(OC + "AMBForst_Night_LOOP_01.ogg", a0, a1, -30)
for k, y0 in enumerate([5.2, 4.0, 2.8]):                                                              # branches
    fx(OC + f"VEGELeaf_MovementThroughBushes_OS_0{1 + k % 3}.ogg", sh(13)[0] + (6.5 - y0) / 3.4 - 0.05, -15, dur=0.45)
fx(OC + "FEETHmn_ShoeSnowLand_OS_01.ogg", sh(14)[0] + 0.12, -10)                                     # into the snow
fx(KI + "**/impact_soft_heavy_00*.ogg", sh(14)[0] + 0.12, -16)
fx(KR + "**/metal_click.ogg", sh(16)[0] + 0.1, -18)                                                  # the lighter
fx(OC + "AMBHome_RoomTone_LOOP_01.ogg", sh(17)[0], -34, dur=sh(18)[1] - sh(17)[0], fade=0.2)          # the interrogation room
fx(KR + "**/creak_1.ogg", at(7, "hiding") + 0.05, -20)                                               # the chair as he shrugs
for k in range(3): fx(OC + f"FEETHmn_ShoeSnowWalk_OS_0{1 + k}.ogg", sh(19)[0] + 0.15 + 0.45 * k, -22)  # the officer in the snow
fx(OC + "METLImpt_CanDrop_OS_01.ogg", sh(20)[0] + 0.1, -20)                                          # the canister
fx(OC + "PAPRHndl_BookPageTurns_OS_01.ogg", sh(21)[0] + 0.1, -20, dur=0.6)                            # the certificate
fx(OC + "PAPRHndl_BookPageTurns_OS_01.ogg", sh(22)[0] + 0.05, -24, dur=0.5)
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
# comedic drop-out for the punchline beat: from "really" to the end
d0, d1 = S[22] - 0.05, T + 1
env = np.ones(N, np.float32); i0, i1, f = int(d0 * SR), int(d1 * SR), int(0.08 * SR)
i1 = min(i1, N); env[i0:i1] = 0; env[i0 - f:i0] = np.linspace(1, 0, f)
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
sf.write("/home/claude/alkemade/audio/mix.wav", mix.astype(np.float32), SR)
print("mix LUFS", round(meter.integrated_loudness(mix), 2), "| voice", round(Lv, 1), "bed", round(meter.integrated_loudness(bed), 1), "sfx", round(meter.integrated_loudness(sfx), 1))
