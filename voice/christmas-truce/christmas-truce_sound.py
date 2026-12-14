# Sound for "The Christmas Truce" in the reference style: voice on top (-14 LUFS), a soft plucked bed (real Meta CC0
# nylon-guitar + piano samples) ~15 LU under the voice that drops out for the "doctors died first" beat, and short real
# recorded CC0 foley (Kenney / Meta Oculus packs) on the on-screen actions, ~12-16 dB under the voice peaks.
import json, re, glob, numpy as np, soundfile as sf, librosa, scipy.signal as ss
SR = 48000; FPS = 30
META = "/home/claude/sfxlib/meta"; OC = META + "/corpora/oculus-audio-pack/ogg/"; KR = "/home/claude/sfxlib/rpg/"; KI = "/home/claude/sfxlib/impact/"
voice, _ = sf.read("/home/claude/christmas-truce/audio/voice48.wav", dtype="float32")
N = len(voice); T = N / SR
W = json.load(open("/home/claude/shorts/src/videos/christmas-truce/words.json"))["words"]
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
atN = lambda l, w, n: [o["s"] for o in W if o["line"] >= l and norm(o["w"]) == norm(w)][n]
S = [0, 0, cut(at(0, "world")), cut(ls(1)), cut(at(1, "kickabout")), cut(ls(2)), cut(at(2, "lit")), cut(at(2, "trees")), cut(ls(3)), cut(at(3, "waited")),
     cut(ls(4)), cut(ls(5)), cut(ls(6)), cut(atN(6, "come", 1)), cut(ls(7)), cut(at(7, "shaking")), cut(ls(8)), cut(at(8, "wine")), cut(ls(9)),
     cut(at(9, "charged")), cut(at(9, "haircut")), cut(ls(10)), cut(ls(11)), cut(ls(12)), cut(at(12, "caps")), cut(ls(13)), cut(at(13, "ordered")),
     cut(ls(14)), cut(at(14, "raised")), cut(ls(15)), cut(ls(16)), cut(at(16, "climbed")), cut(at(16, "war")), T]
import math
def hh(i, s=0):
    v = math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - math.floor(v)
def shot(t, rel_db, far=False):
    parts = [load(KI + "**/impact_punch_heavy_001.ogg"), load(OC + "METLImpt_MetalHitSurface_OS_02.ogg", dur=0.25)]
    n = max(len(p) for p in parts); y = sum(np.pad(p, (0, n - len(p))) * g for p, g in zip(parts, (1.0, 0.3)))
    ir = (np.random.default_rng(5).standard_normal(int(0.6 * SR)) * np.exp(-np.arange(int(0.6 * SR)) / (0.1 * SR))).astype(np.float32)
    y = np.pad(y, (0, len(ir))); y = y + 0.3 * ss.fftconvolve(y, ir)[: len(y)].astype(np.float32)
    if far: y = ss.sosfiltfilt(ss.butter(2, 1500, fs=SR, output="sos"), y).astype(np.float32)
    y /= np.abs(y).max() + 1e-9; put(sfx, y * VP * 10 ** (rel_db / 20), t)
def volley(sid, i, rate, rel_db, far=False):
    a, b = S[sid], S[sid + 1]; n0 = math.ceil(a * rate + hh(i, 4))
    while True:
        t = (n0 - hh(i, 4)) / rate
        if t >= b: break
        shot(t, rel_db + (-3 if n0 % 2 else 0), far); n0 += 1
KICK = OC + "FGHTImpt_Kick_OS_0%d.ogg"
def bounces(sid, per, rel, off=0.0):
    t = S[sid] + per + off
    k = 0
    while t < S[sid + 1] - 0.05: fx(KICK % (1 + k % 3), t, rel - 2 * (k % 2), dur=0.3); t += per; k += 1
def run(sid, rel, step=0.17, kind="FEETHmn_ShoeSnowRun_OS_0%d.ogg"):
    t, k = S[sid] + 0.03, 0
    while t < S[sid + 1] - 0.05: fx(OC + kind % (k % 5 + 1 if "Run" in kind else k % 3 + 1), t, rel - 3 * (k % 2), dur=0.3); t += step + 0.05 * hh(k, 9); k += 1
# ---- foley cues (match sets.ts STAGE / POSE timings) ----
run(1, -23); bounces(1, 0.9, -18); run(2, -22, 0.2); bounces(2, 0.55, -17); bounces(3, 0.6, -16); run(3, -27, 0.22); bounces(4, 0.6, -19)
for k in range(6): fx(KR + "**/cloth_%d.ogg" % (k % 4 + 1), S[5] + 0.25 * k + 0.1, -30, dur=0.25)          # candles placed
fx(KR + "**/metal_click.ogg", S[8] + 0.2, -22); fx(KR + "**/metal_latch.ogg", S[8] + 0.9, -24)              # rifles ready
fx(OC + "CLOTHMvmt_MovementWithGear_OS_02.ogg", S[13] + 0.05, -18, dur=0.7)                                 # climbs onto the parapet
for k in range(10): fx(OC + "FEETHmn_ShoeSnowWalk_OS_0%d.ogg" % (k % 3 + 1), S[14] + 0.1 + 0.3 * k, -25 - 2 * (k % 2), dur=0.4)  # men walk out
fx(KR + "**/cloth_2.ogg", S[15] + 0.2, -20)                                                                 # handshake
fx(KI + "**/impact_glass_light_001.ogg", S[17] + 0.35, -22); fx(KI + "**/impact_glass_light_002.ogg", S[17] + 0.42, -25)  # glasses clink
for k in range(6): fx(KR + "**/metal_click.ogg", S[18] + 0.15 + 0.28 * k, -27)                              # scissors snip
for k in range(4): fx(KI + "**/impact_tin_medium_00%d.ogg" % (k % 4), S[19] + 0.45 * k + 0.42, -24)          # cigarettes into the tin
fx(KICK % 1, S[22] + 0.9, -15, dur=0.3); fx(KICK % 2, S[22] + 1.4, -20, dur=0.3)                              # ball lands
run(23, -19, 0.12); bounces(23, 0.8, -17)                                                                    # the big chase
fx(OC + "FEETHmn_ShoeSnowRun_OS_02.ogg", S[24] + 0.1, -22)
fx(OC + "PAPRHndl_BookPageTurns_OS_01.ogg", S[26] + 0.1, -20, dur=0.7)                                       # the order
for k in range(3): shot(at(14, "fired") + 0.2 + 0.5 * k, -10)                                                          # three shots in the air
fx(OC + "PAPRHndl_PaperCrumple_OS_01.ogg", S[28] + 0.12, -24, dur=0.4)                                       # sign up
fx(OC + "PAPRHndl_PaperCrumple_OS_01.ogg", S[29] + 0.12, -24, dur=0.4)
fx(OC + "CLOTHMvmt_MovementWithGear_OS_03.ogg", S[31] + 0.35, -18, dur=0.6)                                  # climbs down
for k in range(4): volley(32, k, 1.7, -9 - 2 * k)                                                             # the war again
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
i0 = int((S[32] - 0.05) * SR); env[i0:] = 0; env[i0 - f:i0] = np.linspace(1, 0, f)
for d0, d1 in []:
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
sf.write("/home/claude/christmas-truce/audio/mix.wav", mix.astype(np.float32), SR)
print("mix LUFS", round(meter.integrated_loudness(mix), 2), "| voice", round(Lv, 1), "bed", round(meter.integrated_loudness(bed), 1), "sfx", round(meter.integrated_loudness(sfx), 1))
