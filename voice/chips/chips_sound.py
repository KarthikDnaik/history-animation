# Sound for "Chips, the war dog": voice on top (-14 LUFS), real music ~10 LU under (ducked under speech, dropped for the
# punchline), and real recorded foley: CC0 Oculus/Kenney packs, CC0 gunshots (Tabasco, opengameart "Gunshot Sounds"),
# CC-BY 4.0 light machine gun (KuraiWolf, opengameart "Light Machine Gun").
import json, re, glob, os, numpy as np, soundfile as sf, librosa, scipy.signal as ss
SR = 48000
META = "/home/claude/sfxlib/meta"; OC = META + "/corpora/oculus-audio-pack/ogg/"; KR = "/home/claude/sfxlib/rpg/"; KI = "/home/claude/sfxlib/impact/"
SND = "/home/claude/assets/snd/"
voice, _ = sf.read("/home/claude/chips/audio/voice48.wav", dtype="float32")
N = len(voice); T = N / SR
W = json.load(open("/home/claude/shorts/src/videos/chips/words.json"))["words"]
norm = lambda s: re.sub(r"[^a-z0-9]", "", s.lower())
def word(w, n=0): return [o for o in W if norm(o["w"]) == norm(w)][n]["s"]
ls = lambda i: next(o["s"] for o in W if o["line"] == i)
def load(path, gain_db=0.0, dur=None, fade=0.02, off=0.0):
    p = glob.glob(path, recursive=True)[0]
    y, _ = librosa.load(p, sr=SR, mono=True, offset=off)
    y, _ = librosa.effects.trim(y, top_db=45)
    if dur: y = y[: int(dur * SR)]
    f = int(fade * SR); y[-f:] *= np.linspace(1, 0, f)
    return (y / (np.abs(y).max() + 1e-9) * 10 ** (gain_db / 20)).astype(np.float32)
sfx = np.zeros(N, np.float32)
def put(buf, y, t):
    i = int(t * SR)
    if i >= len(buf) or i < 0: return
    n = min(len(y), len(buf) - i); buf[i:i + n] += y[:n]
VP = 0.5
def fx(path, t, rel_db, **k): put(sfx, load(path, **k) * VP * 10 ** (rel_db / 20), t)
def loop(path, t0, t1, rel_db, fade=0.2):
    y = load(path); n = int((t1 - t0) * SR)
    if n <= 0: return
    y = np.tile(y, n // len(y) + 1)[:n].copy(); f = min(int(fade * SR), n // 2); y[:f] *= np.linspace(0, 1, f); y[-f:] *= np.linspace(1, 0, f)
    put(sfx, y * VP * 10 ** (rel_db / 20), t0)
def lp(y, hz): return ss.sosfiltfilt(ss.butter(4, hz, fs=SR, output="sos"), y).astype(np.float32)
# ---- shot starts (same as Chips.tsx) ----
S = {"beach": 0, "inside": ls(3), "stumble": ls(4), "three": ls(5), "one": word("one"), "yard": ls(8), "tent": ls(9), "night": ls(10), "camp": ls(11),
     "office": ls(13), "letter": ls(14) - 0.2, "takeback": ls(15), "dusk": ls(16), "ribbon": 50.25, "villa": ls(18), "ike": ls(19), "story": ls(21), "bite": word("bit")}
# ---- ambience beds ----
loop(OC + "WATRWave_OceanWaves_LOOP_01.ogg", 0, S["inside"], -26); loop(OC + "AMBSea_BeachWavesStonesBirds_LOOP_01.ogg", S["stumble"], S["yard"], -30)
loop(OC + "WINDVege_LightWindTreesBirds_LOOP_01.ogg", S["yard"], S["tent"], -27)
loop(OC + "AMBForst_Night_LOOP_01.ogg", S["night"], S["camp"], -26); loop(OC + "WATRWave_OceanWaves_LOOP_01.ogg", S["night"], S["camp"], -32)
loop(OC + "CLOTHFlp_FlagFlapping_LOOP_01.ogg", S["camp"], S["office"], -30); loop(OC + "CLOTHFlp_FlagFlapping_LOOP_01.ogg", S["dusk"], S["ribbon"], -31)
loop(OC + "CLOTHFlp_FlagFlapping_LOOP_01.ogg", S["ike"], T, -31); loop(OC + "AMBForst_Night_LOOP_01.ogg", S["villa"], S["ike"], -28)
# ---- the machine gun: bursts from the hut until the dog gets inside ----
lmg = load(SND + "lmg_fire01.mp3"); mos = load(SND + "gs/sounds/mosin.wav", dur=0.9)
t, k = 0.05, 0
while t < 9.35:
    near = 1.0 if t > 7.7 else 0.0
    g = -9 - 3 * (k % 3 == 1) + (3 if 1.45 <= t < 3.0 else 0) + 2 * near
    y = lmg if t < 3.0 or t > 6.0 else lp(lmg, 2500)
    put(sfx, y[: int(0.55 * SR)] * VP * 10 ** (g / 20), t); t += 0.42 + 0.18 * ((k * 7) % 3) / 2; k += 1
# rifle replies from the beach while the platoon is pinned
for tt in (3.4, 4.1, 5.2, 6.4): put(sfx, mos * VP * 10 ** (-17 / 20), tt)
# bullets kicking up sand
for i in range(18):
    tt = 0.2 + i * 0.5 + 0.13 * ((i * 5) % 3)
    if tt < 9.2: fx(KI + "**/footstep_snow_00%d.ogg" % (i % 5), tt, -17, dur=0.25)
# paws on sand while he runs (shots 0, 1, 4-5)
def paws(t0, t1, rel, gap=0.135):
    t, k = t0, 0
    while t < t1: fx(OC + "FEETHmn_ShoeDirtRun_OS_0%d.ogg" % (k % 5 + 1), t, rel - 3 * (k % 2), dur=0.18); t += gap; k += 1
paws(0.05, 3.0, -20); paws(6.4, 9.6, -21)
# inside: the leap, the gun torn off its mount, the crash
fx(OC + "ANMLDog_DogBark_OS_01.ogg", S["inside"] + 0.12, -9); fx(OC + "CLOTHMvmt_MovementWithGear_OS_02.ogg", S["inside"] + 0.45, -15)
fx(OC + "METLImpt_MetalObjDrop_OS_02.ogg", S["inside"] + 1.25, -8); fx(OC + "METLImpt_MetalHitSurface_OS_04.ogg", S["inside"] + 1.4, -12); fx(KI + "**/impact_wood_heavy_001.ogg", S["inside"] + 1.5, -14)
# the stumble: growls, gear, boots on dirt
fx(OC + "ANMLDog_DogAttention_OS_01.ogg", S["stumble"] + 0.1, -11); fx(OC + "CLOTHMvmt_MovementWithGear_OS_01.ogg", S["stumble"] + 0.3, -14)
for i in range(6): fx(OC + "FEETHmn_ShoeDirtRun_OS_0%d.ogg" % (i % 5 + 1), S["stumble"] + 0.25 + i * 0.4, -17, dur=0.25)
fx(OC + "ANMLDog_DogBark_OS_02.ogg", S["stumble"] + 2.1, -11); fx(OC + "CLOTHMvmt_ClothingMovement_OS_03.ogg", S["stumble"] + 2.5, -16)
for i in range(7): fx(OC + "FEETHmn_ShoeDirtWalk_OS_0%d.ogg" % (i % 5 + 1), S["three"] + 0.1 + i * 0.36, -19, dur=0.3)
# the yard: a bouncing ball and a happy bark
for i, tt in enumerate([0.15, 0.62, 1.02, 1.38, 1.7]): fx(KI + "**/impact_soft_medium_00%d.ogg" % (i % 3), S["yard"] + tt, -15 - 2 * i, dur=0.2)
fx(OC + "ANMLDog_DogBark_OS_01.ogg", S["yard"] + 1.1, -14)
# the tent: canvas, a medic's movement
fx(OC + "CLOTHMvmt_ClothingMovement_OS_02.ogg", S["tent"] + 0.4, -18); fx(OC + "CLOTHMvmt_ClothingMovement_OS_04.ogg", S["tent"] + 1.9, -20)
# night: prisoners marching
for i in range(12): fx(OC + "FEETHmn_ShoeDirtWalk_OS_0%d.ogg" % (i % 5 + 1), ls(10) + 1.55 + i * 0.13 * (1 + (i % 3)), -21, dur=0.3)
# medals: clinks on the cushion and on the collar
fx(KR + "**/metal_click.ogg", word("star") - 0.05, -12); fx(KR + "**/handle_coins.ogg", word("heart") - 0.05, -16, dur=0.3); fx(KR + "**/metal_click.ogg", ls(12) + 0.1, -14)
# the office: paper
fx(OC + "PAPRHndl_PaperCrumple_OS_01.ogg", S["office"] + 0.2, -20, dur=0.4); fx(OC + "PAPRHndl_BookPageTurns_OS_01.ogg", S["letter"] + 0.15, -18, dur=0.5)
# taken back: two medals lifted off the cushion; the dog lies down
fx(KR + "**/metal_click.ogg", S["takeback"] + 0.72, -13); fx(KR + "**/metal_click.ogg", S["takeback"] + 1.07, -14); fx(OC + "CLOTHMvmt_ClothingMovement_OS_01.ogg", 46.3, -19)
# the ribbon: a soft bronze tick for each battle star
t8 = word("eight") + 0.12
for kk in range(8): fx(KR + "**/metal_click.ogg", 50.85 + (t8 - 50.85) * kk / 7, -15 + (4 if kk == 7 else 0), dur=0.2)
# Eisenhower walks in: boots on dirt
for i in range(8): fx(OC + "FEETHmn_ShoeDirtWalk_OS_0%d.ogg" % (i % 5 + 1), S["ike"] + 0.15 + i * 0.34, -18 - 2 * (i % 2), dur=0.3)
fx(OC + "CLOTHMvmt_MovementWithGear_OS_03.ogg", ls(20) + 0.2, -18)
# THE BITE: snarl + snap + a yelp of cloth (kept louder than the rest of the foley)
sfx *= 10 ** (-7 / 20)
fx(OC + "ANMLDog_DogBark_OS_02.ogg", S["bite"] - 0.08, -4); fx(KI + "**/impact_punch_medium_000.ogg", S["bite"] - 0.02, -10); fx(OC + "CLOTHMvmt_ClothingMovement_OS_04.ogg", S["bite"] + 0.05, -12)
# ---- real music: Kevin MacLeod (CC BY 4.0) ----
MUSIC = os.environ["MUSIC"]
mus, _ = librosa.load(MUSIC, sr=SR, mono=True, offset=float(os.environ.get("MUSIC_OFF", "0")), duration=T + 1)
bed = np.zeros(N, np.float32); m = min(N, len(mus)); bed[:m] = mus[:m]
env = np.ones(N, np.float32); f = int(0.25 * SR)
for d0, d1 in [(S["yard"] - 0.05, S["yard"] + 0.25), (S["story"] - 0.1, T)]:   # a breath on the flash; silence under the punchline
    i0, i1 = int(d0 * SR), min(N, int(d1 * SR)); env[i0:i1] = 0.0 if d1 >= T else 0.35; env[max(0, i0 - f):i0] = np.linspace(1, env[i0], min(f, i0)); 
    if i1 < N: env[i1:i1 + f] = np.linspace(env[i1 - 1], 1, min(f, N - i1))
bed *= env
ir = (np.random.default_rng(3).standard_normal(int(0.45 * SR)) * np.exp(-np.arange(int(0.45 * SR)) / (0.09 * SR))).astype(np.float32) * 0.05
sfx = sfx + 0.6 * ss.fftconvolve(sfx, ir)[:N]
import pyloudnorm as pyln
meter = pyln.Meter(SR)
Lv = meter.integrated_loudness(voice); Lb = meter.integrated_loudness(bed[: int((S["story"] - 0.2) * SR)])
bed *= 10 ** ((Lv - 10.0 - Lb) / 20)
sp = np.zeros(N, np.float32)
for o in W: sp[int(o["s"] * SR):int(o["e"] * SR)] = 1
sp = ss.filtfilt(*ss.butter(2, 3, fs=SR), np.convolve(sp, np.ones(int(0.15 * SR)) / int(0.15 * SR), "same"))
bed *= 10 ** (-4 * np.clip(sp, 0, 1) / 20)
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
from scipy.ndimage import maximum_filter1d, uniform_filter1d
la = int(0.005 * SR); e2 = uniform_filter1d(maximum_filter1d(np.abs(mix[:, 0]), 2 * la + 1), la)
g = np.minimum(1, 0.84 / (e2 + 1e-9)); mix = mix * g[:, None]
sf.write("/home/claude/chips/audio/mix.wav", mix.astype(np.float32), SR)
print("mix LUFS", round(meter.integrated_loudness(mix), 2), "| voice", round(Lv, 1), "bed", round(meter.integrated_loudness(bed), 1), "sfx", round(meter.integrated_loudness(sfx), 1), "T", round(T, 2))
