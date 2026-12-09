# Sound for "The capybara declared a fish" in the reference style: voice on top (-14 LUFS), a soft plucked bed (real Meta CC0
# nylon-guitar + piano samples) ~15 LU under the voice that drops out for the "doctors died first" beat, and short real
# recorded CC0 foley (Kenney / Meta Oculus packs) on the on-screen actions, ~12-16 dB under the voice peaks.
import json, re, glob, numpy as np, soundfile as sf, librosa, scipy.signal as ss
SR = 48000; FPS = 30
META = "/home/claude/sfxlib/meta"; OC = META + "/corpora/oculus-audio-pack/ogg/"; KR = "/home/claude/sfxlib/rpg/"; KI = "/home/claude/sfxlib/impact/"
voice, _ = sf.read("/home/claude/capy/audio/voice48.wav", dtype="float32")
N = len(voice); T = N / SR
W = json.load(open("/home/claude/shorts/src/videos/capy/words.json"))["words"]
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
def atn(l, w, n):
    L = [o for o in W if o["line"] >= l and norm(o["w"]) == norm(w)]; return L[n]["s"]
DEF = [0, at(0, "rodent"), ls(1), atn(1, "a", 2), ls(2), at(2, "buck"), at(2, "no"), ls(3), at(3, "catholic"), ls(4), at(4, "couldnt"),
       ls(5), at(5, "eating"), ls(6), at(6, "hard"), ls(7), at(7, "has"), at(7, "lives"), ls(8), at(8, "basically"), ls(9), at(9, "rome"),
       ls(10), at(10, "never"), at(10, "said"), ls(11), at(11, "found"), at(11, "ham"), ls(12), at(12, "easter"), ls(13), ls(14), ls(15),
       at(15, "alligator"), ls(16), at(16, "considered"), at(16, "family")]
S = [0] + [cut(t) for t in DEF[1:]]
s = lambda i: S[i - 1]       # shot i start (1-based, like story.ts)
LEAD = 2 / FPS
# ---- foley cues (match sets.ts STAGE timings) ----
fx(KI + "**/impact_wood_heavy_00*.ogg", 0.42 - LEAD, -10)                                                  # 1 the stamp slams down
fx(KI + "**/impact_soft_medium_00*.ogg", 0.44, -18)
fx(OC + "WATRLap_WaterLapping*.ogg", s(3), -24, dur=s(5) - s(3), fade=0.3)                               # 3-4 the river
fx(OC + "WATRBubl_WaterBubbles*.ogg", s(7) + 0.25, -20, dur=0.7)                                         # 7 the fish leaps
fx(OC + "TOONBoing_BounceCartoony*.ogg", s(7) + 0.55, -22)                                               #   ...the capybara double-takes
fx(OC + "FEETHmn_ShoeGrassWalk*.ogg", s(8) + 0.1, -24, dur=s(9) - s(8) - 0.1)                            # 8 monks walk the bank
fx(OC + "CERMImpt_CeramicSmallImpact*.ogg", s(10) + 0.4, -20)                                            # 10 a plate set down
fx(OC + "MUSCStngr_LossMallet*.ogg", at(4, "meat") - 0.05, -18)                                          # 11 the red X
fx(OC + "WATRLap_WaterLapping*.ogg", s(16), -22, dur=s(17) - s(16), fade=0.2)                            # 16 it swims
fx(OC + "WATRLap_WaterLapping*.ogg", s(18), -26, dur=s(19) - s(18), fade=0.3)                            # 18 lounging
fx(KR + "**/book_flip*.ogg", s(20) + 0.15, -20)                                                          # 20 the monk writes
fx(OC + "PAPRHndl_BookPageTurns*.ogg", s(21) + 0.2, -22, dur=0.8)                                        # 21 the letter
fx(OC + "PAPRHndl_BookPageTurns*.ogg", s(23) + 0.1, -20, dur=0.6)                                        # 23 the cardinal unfolds it
yes = at(10, "yes") - 0.05
fx(KI + "**/impact_wood_heavy_00*.ogg", yes - LEAD, -11)                                                    # 25 YES stamp
fx(OC + "FEETHmn_ShoeGrassWalk*.ogg", s(26) + 0.1, -24, dur=s(27) - s(26) - 0.1)                         # 26 Humboldt walks
fx(OC + "CERMImpt_CeramicSmallImpact*.ogg", s(27) + 0.3, -20); fx(OC + "FOODTware_SpoonDrop*.ogg", s(27) + 0.9, -22)   # 27 the feast
fx(OC + "WATRLap_WaterLapping*.ogg", s(34), -24, dur=s(35) - s(34), fade=0.2)                            # 34 alligator
fx(KR + "**/book_place*.ogg", s(35) + 0.3, -21)                                                          # 35 the archbishop writes
fx(OC + "WATRLap_WaterLapping*.ogg", s(37), -24, dur=T - s(37), fade=0.2)                                # 37 the last shot
bed = np.zeros(N, np.float32)
env = np.ones(N, np.float32)
end = int((T - 0.6) * SR); env[end:] = np.linspace(1, 0, N - end)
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
sf.write("/home/claude/capy/audio/mix.wav", mix.astype(np.float32), SR)
print("mix LUFS", round(meter.integrated_loudness(mix), 2), "| voice", round(Lv, 1), "bed", round(meter.integrated_loudness(bed), 1), "sfx", round(meter.integrated_loudness(sfx), 1))
