# Sound for "Stubbs, the cat mayor": voice on top (-14 LUFS), real music ~10 LU under (ducked under speech, lowered for the
# death line, dropped for the last line), and real recorded foley: CC0 Oculus/Kenney packs, CC0 cat recordings
# (Kerzoven "Cat purr/meow", IgnasD "Meow", opengameart).
import json, re, glob, os, numpy as np, soundfile as sf, librosa, scipy.signal as ss
SR = 48000
META = "/home/claude/sfxlib/meta"; OC = META + "/corpora/oculus-audio-pack/ogg/"; KR = "/home/claude/sfxlib/rpg/"; KI = "/home/claude/sfxlib/impact/"
SND = "/home/claude/assets/snd/"
voice, _ = sf.read("/home/claude/stubbs/audio/voice48.wav", dtype="float32")
TOT = round((json.load(open("/home/claude/shorts/src/videos/stubbs/words.json"))["words"][-1]["e"] + 1.1) * 30) / 30  # = the video length
voice = np.concatenate([voice, np.zeros(max(0, int(TOT * SR) - len(voice)), np.float32)])[: int(TOT * SR)]
N = len(voice); T = N / SR
W = json.load(open("/home/claude/shorts/src/videos/stubbs/words.json"))["words"]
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
# ---- shot starts (same as Stubbs.tsx) ----
CAT = "/home/claude/assets/snd/cat/"
S = {"bar": ls(1), "kitchen": ls(2), "knob": ls(3), "truck": ls(4), "bb": ls(5), "steps": ls(6), "counter": 17.35, "tourists": ls(7), "tv": ls(8), "hated": ls(9),
     "sign": ls(10), "ballot": ls(11), "nob": ls(12), "office": ls(13), "aerial": ls(14), "told": ls(15), "dog": ls(16), "charge": 42.45, "vet": 43.3,
     "street2": 45.95, "senate": ls(18), "lost": ls(19), "back": ls(20), "home": ls(21), "store": ls(22), "end": ls(23) - 0.1}
# ---- ambience beds ----
loop(OC + "AMBForst_Forest_LOOP_01.ogg", 0, S["bar"], -27); loop(OC + "CRWDConv_Restaurant_LOOP_01.ogg", S["bar"], S["kitchen"], -31)
loop(OC + "AMBInd_RoomToneMachineRoom_LOOP_01.ogg", S["kitchen"], S["truck"], -33); loop(OC + "AMBForst_Forest_LOOP_01.ogg", S["truck"], S["counter"], -28)
loop(OC + "CRWDConv_Restaurant_LOOP_01.ogg", S["counter"], S["tourists"], -33); loop(OC + "CRWDConv_Restaurant_LOOP_01.ogg", S["tourists"], S["sign"], -27)
loop(OC + "AMBForst_Forest_LOOP_01.ogg", S["tourists"], S["sign"], -31); loop(OC + "WINDVege_LightWindTreesBirds_LOOP_01.ogg", S["sign"], S["ballot"], -26)
loop(OC + "AMBHome_RoomTone_LOOP_01.ogg", S["ballot"], S["aerial"], -30); loop(OC + "WINDVege_WindTreesBirdsFlies_LOOP_01.ogg", S["aerial"], S["told"], -25)
loop(OC + "AMBHome_RoomTone_LOOP_01.ogg", S["told"], S["dog"], -31); loop(OC + "AMBForst_Night_LOOP_01.ogg", S["dog"], S["vet"], -25)
loop(OC + "MACHHvac_HVAC_LOOP_01.ogg", S["vet"], S["street2"], -32); loop(OC + "AMBForst_Forest_LOOP_01.ogg", S["street2"], S["senate"], -28)
loop(OC + "WINDVege_LightWindTreesBirds_LOOP_01.ogg", S["senate"], S["back"], -26); loop(OC + "AMBHome_RoomTone_LOOP_01.ogg", S["back"], S["home"], -30)
loop(OC + "AMBHome_RoomTone_LOOP_01.ogg", S["home"], S["store"], -31); loop(OC + "CRWDConv_Restaurant_LOOP_01.ogg", S["store"], S["end"], -32); loop(OC + "AMBHome_RoomTone_LOOP_01.ogg", S["end"], T, -30)
# the porch: a contented mew
fx(CAT + "cat_mewpurr.wav", 1.0, -19)
# the margarita glass: lapping
for i in range(6): fx(OC + "WATRLap_WaterLapping_OS_0%d.ogg" % (i % 3 + 1) if glob.glob(OC + "WATRLap_WaterLapping_OS_0%d.ogg" % (i % 3 + 1)) else OC + "WATRLap_WaterLapping_LOOP_01.ogg", S["bar"] + 0.2 + i * 0.42, -25, dur=0.25)
fx(KI + "**/impact_glass_light_000.ogg", S["bar"] + 1.5, -24)
# the fryer: a hop, a clatter into the basket, an indignant meow; the dial clicks
fx(OC + "WHSH_WhooshSmall_OS_01.ogg", S["kitchen"] + 0.55, -20); fx(OC + "METLImpt_MetalObjDrop_OS_01.ogg", S["kitchen"] + 1.28, -12); fx(OC + "METLImpt_MetalHitSurface_OS_02.ogg", S["kitchen"] + 1.36, -18)
fx(CAT + "Meow.ogg", S["kitchen"] + 1.6, -15); fx(OC + "MECHSwtch_SwitchSmallOff_OS_01.ogg", S["knob"] + 0.2, -13)
# the garbage truck: engine, hydraulics, a rattle of bags
loop(OC + "VEHCar_CarEngineSlow_LOOP_01.ogg", S["truck"], S["bb"], -19); fx(OC + "MACHInd_Hydraulic_OS_01.ogg", S["truck"] + 0.4, -22); fx(OC + "PLASImpt_PlasticObjDrop_OS_01.ogg", S["truck"] + 1.6, -21)
# the BB: a crack on the post, the pellet rolling on the boards, a startled mew
fx(KI + "**/impact_wood_light_002.ogg", S["bb"] + 0.55, -8); fx(KI + "**/impact_plank_medium_000.ogg", S["bb"] + 0.6, -16); fx(CAT + "cat_mewfood.wav", S["bb"] + 0.75, -16)
for i in range(4): fx(KR + "**/metal_click.ogg", 14.6 + i * 0.22, -22 - 2 * i, dur=0.12)
# back to work: the shop door; the till
fx(OC + "DOORWood_FrontDoorOpen_OS_01.ogg", S["steps"] + 1.4, -20); fx(KR + "**/handle_coins.ogg", S["counter"] + 0.6, -19, dur=0.4); fx(OC + "UIClick_MetalConfirm_OS_01.ogg" if glob.glob(OC + "UIClick_MetalConfirm_OS_01.ogg") else KR + "**/metal_click.ogg", S["counter"] + 1.1, -22)
# tourists: shutters
for i, tt in enumerate([0.35, 0.9, 1.3, 2.05, 2.6, 3.2]): fx(KR + "**/metal_latch.ogg" if i % 2 else KR + "**/metal_click.ogg", S["tourists"] + tt, -18 - 2 * (i % 3), dur=0.15)
# the TV crew: gear; he gets up and walks off with a grumble
fx(OC + "CLOTHMvmt_MovementWithGear_OS_01.ogg", S["tv"] + 0.2, -20); fx(CAT + "Meow.ogg", S["hated"] + 0.25, -14)
# the ballot: paper, a pencil scratching
fx(OC + "PAPRHndl_BookPageTurns_OS_01.ogg", S["ballot"] + 0.2, -22, dur=0.4)
for i in range(6): fx(KR + "**/cloth*.ogg", 32.15 + i * 0.16, -26, dur=0.12)
# the empty chair: a creak
fx(OC + "WOODFric_CreaksCreepy_OS_01.ogg" if glob.glob(OC + "WOODFric_CreaksCreepy_OS_01.ogg") else KR + "**/creak*.ogg", S["office"] + 0.3, -26, dur=0.8)
# nobody told the cat: a purr
fx(CAT + "cat_purrsleepy_loop.wav", S["told"], -22, dur=1.7)
# the dog: growl, bark, the charge, the hit (cut away)
fx(OC + "ANMLDog_DogAttention_OS_01.ogg", S["dog"] + 0.3, -10); fx(OC + "ANMLDog_DogBark_OS_01.ogg", S["charge"] - 0.1, -6)
for i in range(5): fx(OC + "FEETHmn_ShoeDirtRun_OS_0%d.ogg" % (i % 5 + 1), S["charge"] + 0.05 + i * 0.16, -16, dur=0.15)
fx(KI + "**/impact_punch_medium_001.ogg", S["vet"] - 0.08, -12)
# the vet: a steel tray, a slow purr when he wakes
fx(KR + "**/metal_pot*.ogg", S["vet"] + 0.5, -24, dur=0.4); fx(CAT + "cat_mewpurr.wav", ls(17) + 0.4, -20)
# winter: the sign falls into the snow
fx(OC + "FEETHmn_ShoeSnowLand_OS_01.ogg", S["lost"] + 0.45, -9); fx(OC + "FEETHmn_ShoeSnowWalk_OS_02.ogg", S["lost"] + 0.55, -18)
# back to work: soft paws on wood, the blanket
for i in range(6): fx(KI + "**/footstep_carpet_00%d.ogg" % (i % 5), S["back"] + 0.1 + i * 0.22, -27, dur=0.15)
fx(OC + "CLOTHMvmt_ClothingMovement_OS_02.ogg", 52.7, -24)
# the last night: a sleepy purr that fades
fx(CAT + "cat_purrsleepy_loop.wav", S["home"] + 0.1, -21, fade=1.2)
# the store: the door, footsteps on boards
fx(OC + "DOORWood_FrontDoorOpen_OS_01.ogg", S["store"] + 0.1, -15)
for i in range(9): fx(OC + "FEETHmn_ShoeWoodWalk_OS_0%d.ogg" % (i % 5 + 1), S["store"] + 0.5 + i * 0.4, -21, dur=0.3)
sfx *= 10 ** (-5 / 20)
# ---- real music: Kevin MacLeod (CC BY 4.0) ----
MUSIC = os.environ["MUSIC"]
mus, _ = librosa.load(MUSIC, sr=SR, mono=True, offset=float(os.environ.get("MUSIC_OFF", "0")), duration=T + 1)
bed = np.zeros(N, np.float32); m = min(N, len(mus)); bed[:m] = mus[:m]
env = np.ones(N, np.float32); f = int(0.25 * SR)
for d0, d1 in [(S["home"] - 0.1, S["store"] - 0.1), (S["end"] - 0.05, T)]:   # low under the death line; silence under the last line
    i0, i1 = int(d0 * SR), min(N, int(d1 * SR)); env[i0:i1] = 0.0 if d1 >= T else 0.35; env[max(0, i0 - f):i0] = np.linspace(1, env[i0], min(f, i0)); 
    if i1 < N: env[i1:i1 + f] = np.linspace(env[i1 - 1], 1, min(f, N - i1))
bed *= env
ir = (np.random.default_rng(3).standard_normal(int(0.45 * SR)) * np.exp(-np.arange(int(0.45 * SR)) / (0.09 * SR))).astype(np.float32) * 0.05
sfx = sfx + 0.6 * ss.fftconvolve(sfx, ir)[:N]
import pyloudnorm as pyln
meter = pyln.Meter(SR)
Lv = meter.integrated_loudness(voice); Lb = meter.integrated_loudness(bed[: int((S["home"] - 0.2) * SR)])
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
sf.write("/home/claude/stubbs/audio/mix.wav", mix.astype(np.float32), SR)
print("mix LUFS", round(meter.integrated_loudness(mix), 2), "| voice", round(Lv, 1), "bed", round(meter.integrated_loudness(bed), 1), "sfx", round(meter.integrated_loudness(sfx), 1), "T", round(T, 2))
