# Sound for "Winnipeg the bear": the voice take on top, real music under it, recorded CC0 foley on the exact frame.
# CC0: Oculus Audio Pack, Kenney packs, and freesound.org previews (ids in engine/src/videos/winnipeg-bear/credits.md).
import json, re, glob, numpy as np, soundfile as sf, librosa, scipy.signal as ss, pyloudnorm as pyln
SR = 48000; E = "/home/claude/history-animation/engine/src/videos/winnipeg-bear/"
OC = "/home/claude/sfxlib/meta/corpora/oculus-audio-pack/ogg/"; KR = "/home/claude/sfxlib/rpg/**/"; KI = "/home/claude/sfxlib/impact/**/"; FS = "/home/claude/snd/"
J = json.load(open(E + "words.json")); W = J["words"]; N = int(round(J["duration"] * 30)) * SR // 30; T = N / SR
v0, _ = librosa.load(E + "voice.mp3", sr=SR, mono=True); voice = np.zeros(N, np.float32); voice[: min(N, len(v0))] = v0[:N]
SHOT = dict((m[0], (int(m[1]) / 30, int(m[2]) / 30)) for m in re.findall(r"\d+ (\w+) (\d+)-(\d+)", open("/home/claude/winnie/shots.txt").read()))
S = {k: a for k, (a, b) in SHOT.items()}; Z = {k: b for k, (a, b) in SHOT.items()}
norm = lambda s: re.sub(r"[^a-z0-9]", "", s.lower())
word = lambda w, line: next(o["s"] for o in W if o["line"] >= line and norm(o["w"]) == norm(w))
cache = {}
def load(path, dur=None, off=0.0, fade=0.03, trim=True):
    p = glob.glob(path, recursive=True)[0]
    if p not in cache:
        y, _ = librosa.load(p, sr=SR, mono=True); cache[p] = librosa.effects.trim(y, top_db=45)[0] if trim else y
    y = cache[p][int(off * SR):].copy()
    if dur: y = y[: int(dur * SR)]
    f = min(int(fade * SR), len(y) // 2); y[-f:] *= np.linspace(1, 0, f); y[: min(200, f)] *= np.linspace(0, 1, min(200, f))
    return (y / (np.abs(y).max() + 1e-9)).astype(np.float32)
sfx = np.zeros((N, 2), np.float32)
def put(y, t, db, pan=0.0):
    i = int(t * SR)
    if i >= N: return
    if i < 0: y = y[-i:]; i = 0
    n = min(len(y), N - i); g = 0.5 * 10 ** (db / 20); a = (pan + 1) * np.pi / 4
    sfx[i:i + n, 0] += y[:n] * g * np.cos(a) * 1.414; sfx[i:i + n, 1] += y[:n] * g * np.sin(a) * 1.414
def fx(path, t, db, pan=0.0, **k): put(load(path, **k), t, db, pan)
_fx = fx
def fx(path, t, db, pan=0.0, **k):  # clean mix (Karthik 23 Dec: "sound effects are childish"): no foley at all, only the far guns at the front
    if "boom" in path: _fx(path, t, db - 5, pan, **k)
def loop(path, t0, t1, db, fade=0.35, off=0.0, filt=None):
    if "CLOCK" in path: return
    db -= 3
    y = load(path, off=off); n = int((t1 - t0) * SR); y = np.tile(y, n // len(y) + 1)[:n]; f = min(int(fade * SR), n // 2)
    if filt is not None: y = ss.sosfilt(filt, y).astype(np.float32); y /= np.abs(y).max() + 1e-9
    y = y.copy(); y[:f] *= np.linspace(0, 1, f); y[-f:] *= np.linspace(1, 0, f); put(y, t0, db)
LP = lambda hz: ss.butter(3, hz, fs=SR, output="sos"); HP = lambda hz: ss.butter(3, hz, "high", fs=SR, output="sos")
def contacts(period, phases, rate, t0, t1, c0=0.0):
    """film times at which a clip running at `rate` clip-seconds per second puts a foot down"""
    out = []
    for p in phases:
        k = int(np.floor((c0 - p) / period))
        while True:
            t = t0 + (p + k * period - c0) / rate; k += 1
            if t > t1: break
            if t >= t0 - 0.02: out.append(t)
    return sorted(out)
WK = 1.50995; MAN = (0.9667, (0.200, 0.667)); BW = (1.6667, (1.2, 0.367, 0.867, 0.033)); BT = (0.6667, (0.0, 0.167, 0.333, 0.5))
def steps(kind, ts, db, pan=0.0, dur=0.3):
    for i, t in enumerate(ts): fx({"wood": OC + "FEETHmn_ShoeWoodWalk_OS_0%d.ogg", "grass": OC + "FEETHmn_ShoeGrassWalk_OS_0%d.ogg", "dirt": OC + "FEETHmn_ShoeDirtWalk_OS_0%d.ogg", "snow": OC + "FEETHmn_ShoeSnowWalk_OS_0%d.ogg", "stone": OC + "FEETHmn_ShoeConcreteWalk_OS_0%d.ogg"}[kind] % (i % 5 + 1), t - 0.02, db - 1.5 * (i % 2), pan, dur=dur)
def paws(kind, ts, db, pan=0.0):
    for i, t in enumerate(ts): fx(KI + {"wood": "footstep_wood_00%d.ogg", "grass": "footstep_grass_00%d.ogg", "snow": "footstep_snow_00%d.ogg", "carpet": "footstep_carpet_00%d.ogg"}[kind] % (i % 5), t - 0.01, db - 2 * (i % 2), pan, dur=0.16)
# ---- one background per place
st0, st1 = 0.0, S["cot"]; loop(OC + "AMBForst_Forest_LOOP_01.ogg", st0, st1, -27); None
loop(OC + "AMBForst_Night_LOOP_01.ogg", S["cot"], S["pole"], -23); loop(OC + "WINDVege_LightWindTreesBirds_LOOP_01.ogg", S["pole"], S["puppy"], -30)
loop(OC + "WINDVege_LightWindTreesBirds_LOOP_01.ogg", S["puppy"], S["front"], -25, off=3); loop(OC + "WINDVege_LightWindTreesBirds_LOOP_01.ogg", S["noplace"], S["zoo"], -31, filt=LP(1400))
wind = OC + "WINDVege_Wind*.ogg"; loop(wind, S["front"], S["noplace"], -20); loop(wind, S["zoo"], S["gentle"], -27)
loop(OC + "WINDVege_LightWindTreesBirds_LOOP_01.ogg", S["gentle"], S["teddy"], -25, off=6); loop(OC + "AMBHome_RoomTone_LOOP_01.ogg", S["teddy"], T, -34); 
# ---- station
r = 0.82 / WK; steps("wood", contacts(*MAN, r, 0, S["money"]), -15, -0.15); paws("wood", contacts(*BW, 0.82 / (1.1457 * 0.33), 0, S["money"]), -25, 0.1)
fx(FS + "whistle2.mp3", S["train"] + 0.1, -21, -0.5, dur=2.2, fade=1.0); fx(FS + "steam.mp3", S["stop"] + 0.1, -17, 0.4, dur=2.0, fade=0.8)
fx(OC + "CLOTHMvmt_ClothingMovement_OS_01.ogg", S["money"] + 0.1, -18, dur=0.6); fx(OC + "PAPRHndl_PaperCrumple_OS_01.ogg", S["money"] + 0.72, -17, dur=0.35); fx(OC + "CLOTHMvmt_ClothingMovement_OS_03.ogg", S["money"] + 1.05, -20, dur=0.5); fx(FS + "sniff2.mp3", S["money"] + 0.2, -21, dur=1.0)
fx(OC + "METLImpt_MetalObjDrop_OS_01.ogg", S["stop"] + 1.2, -30, -0.4); fx(OC + "AMBForst_ForestBirds_OS_01.ogg", S["stop"] + 0.5, -24, 0.5, dur=1.8)
# ---- tent
fx(OC + "HMNBrth_MaleBreathing_OS_01.ogg", S["cot"] + 0.15, -20, 0.3, dur=1.6, fade=0.3); fx(KR + "creak_1.ogg", S["cot"] + 0.9, -27)
for i, tt in enumerate((0.05, 0.6, 1.15, 1.65)): fx(KR + "creak_%d.ogg" % (i % 3 + 1), S["pole"] + tt, -19, 0.1); fx(KI + "impact_wood_light_00%d.ogg" % i, S["pole"] + tt + 0.18, -20)
fx(FS + "grunt.mp3", S["pole"] + 0.3, -20, dur=1.2, off=6.0)
# ---- camp
steps("grass", contacts(*MAN, 1.3 / WK, S["puppy"], S["mascot"]), -15, 0.2); paws("grass", contacts(*BT, 1.3 / (5.366 * 0.33), S["puppy"], S["mascot"]), -20, -0.2); fx(OC + "ANMLHors_HorseNeighAmbient_OS_01.ogg", S["puppy"] + 0.7, -27, 0.7)
fx(FS + "applause.mp3", S["mascot"] - 0.05, -13, dur=2.9, fade=0.5); fx(FS + "cheer2.mp3", S["mascot"] + 0.1, -20, dur=2.6, fade=0.6); paws("grass", [S["mascot"] + 0.5, S["mascot"] + 1.0], -17)
fx(OC + "CLOTHMvmt_ClothingMovement_OS_02.ogg", S["harry"] + 0.6, -20, dur=0.7); fx(FS + "sniff.mp3", S["harry"] + 0.9, -22, 0.3, dur=0.8)
fx(OC + "CLOTHMvmt_ClothingMovement_OS_04.ogg", S["sign"] + 0.1, -20, dur=0.6); fx(KI + "impact_plank_medium_001.ogg", S["sign"] + 0.79, -11); fx(KI + "impact_wood_medium_002.ogg", S["sign"] + 0.8, -15)
paws("grass", [S["winnie"] + 0.12, S["winnie"] + 0.3, S["winnie"] + 0.48], -17, 0.2); fx(FS + "sniff.mp3", S["winnie"] + 0.65, -18, dur=0.8, off=1.5)
# ---- the front: each flash has its boom on the frame, then the roll
for i, (k, db) in enumerate(((0.32, -9), (1.12, -7), (1.72, -10), (2.25, -9))): fx(FS + ("boom.mp3" if i % 2 else "boom2.mp3"), S["front"] + k, db, (-0.6, 0.5, -0.2, 0.7)[i], dur=2.6, fade=1.4)
for i in range(4): steps("dirt", contacts(*MAN, 1.15 / WK, S["front"], Z["front"], i * 0.37), -23, (-0.5, -0.1, 0.3, 0.6)[i])
fx(OC + "MUSCStngr_MarchingSnare_OS_01.ogg", S["front"] + 0.02, -20, dur=2.7, fade=0.6); fx(OC + "CLOTHMvmt_MovementWithGear_OS_02.ogg", S["front"] + 0.6, -22)
for i in range(3): steps("grass", contacts(*MAN, 1.25 / WK, S["noplace"], Z["noplace"], i * 0.31), -24 - i, -0.3)
fx(FS + "grunt.mp3", S["noplace"] + 0.7, -22, 0.2, dur=0.9, off=20.0)
# ---- zoo
steps("snow", contacts(*MAN, 1.15 / WK, S["zoo"], Z["zoo"]), -14, 0.2); paws("snow", contacts(*BW, 1.15 / (1.1457 * 0.34), S["zoo"], Z["zoo"]), -23, -0.2); fx(OC + "METLFric_ScratchCreepy_OS_01.ogg", S["zoo"] + 0.1, -31, 0.4, dur=0.8)
for tt in (0.35, 1.25, 2.2): fx(OC + "CLOTHMvmt_ClothingMovement_OS_0%d.ogg" % (1 + int(tt)), S["promise"] + tt, -21, dur=0.5)
fx(FS + "sniff.mp3", S["promise"] + 0.6, -19, -0.2, dur=1.2); fx(FS + "grunt.mp3", S["months"] + 0.5, -23, dur=0.9, off=33.0)
for i in range(4): fx(OC + "WHSH_WhooshSmall_OS_0%d.ogg" % (i % 3 + 1), S["years"] + 0.12 + i * 0.44, -21, (-0.4, 0.4)[i % 2])
fx(OC + "AMBForst_ForestBirds_OS_02.ogg", S["gentle"], -22, 0.4, dur=2.0); fx(FS + "sniff2.mp3", S["gentle"] + 0.5, -16, 0.2, dur=0.9)
paws("grass", contacts(*BW, 0.62 / (1.1457 * 0.62), S["ride"], Z["ride"]), -14); fx(OC + "VOXLaff_Female01Laugh_OS_01.ogg", S["ride"] + 0.5, -28, 0.4, dur=1.4, fade=0.4)
steps("dirt", [t for t in contacts(*MAN, 1.05 / WK, S["home"], S["home"] + 0.95, 0.2)], -15, -0.3); paws("grass", [S["home"] + 1.0, S["home"] + 1.3, S["home"] + 1.55], -16, 0.4); fx(FS + "grunt.mp3", S["home"] + 1.5, -18, 0.4, dur=1.1, off=6.0); fx(OC + "CLOTHMvmt_ClothingMovement_OS_03.ogg", S["home"] + 1.6, -21, dur=0.5)
fx(FS + "applause2.mp3", S["london"] - 0.05, -15, dur=1.9, fade=0.4); fx(FS + "cheer2.mp3", S["london"] + 0.05, -21, dur=1.75, fade=0.4, off=2.0)
steps("dirt", contacts(*MAN, 1.05 / WK, S["stay"], Z["stay"]), -13, -0.1); fx(OC + "OBJLug_CaseClose_OS_01.ogg", S["stay"] + 0.05, -29, dur=0.3)
fx(FS + "sniff.mp3", S["boy"] + 0.5, -15, 0.3, dur=1.5); fx(FS + "sniff2.mp3", S["boy"] + 1.7, -17, 0.3, dur=0.9); fx(OC + "AMBForst_ForestBirds_OS_03.ogg", S["boy"], -25, -0.4, dur=2.6)
# ---- nursery
loop(OC + "CLOCKTick_ClockCreepy_OS_01.ogg", S["teddy"], T, -31, off=0.0); fx(KR + "creak_2.ogg", S["teddy"] + 0.2, -24); fx(OC + "CLOTHMvmt_ClothingMovement_OS_02.ogg", S["teddy"] + 1.05, -19, dur=0.7); fx(OC + "CLOTHMvmt_ClothingMovement_OS_01.ogg", S["robin"] + 0.7, -23, dur=0.5)
fx(OC + "PAPRHndl_BookPageTurns_OS_01.ogg", S["pooh"] + 0.1, -18, dur=0.7); fx(KR + "creak_3.ogg", S["pooh"] + 1.0, -23, 0.3); fx(FS + "grunt.mp3", S["pooh"] + 1.25, -19, 0.35, dur=1.2, off=6.0)
ir = (np.random.default_rng(3).standard_normal(int(0.4 * SR)) * np.exp(-np.arange(int(0.4 * SR)) / (0.08 * SR))).astype(np.float32) * 0.04
sfx = 0.8 * sfx + 0.4 * np.stack([ss.fftconvolve(sfx[:, c], ir)[:N] for c in (0, 1)], 1)
g = np.interp(np.arange(N) / SR, [0, S["front"] - 0.02, S["front"], S["noplace"], S["noplace"] + 0.1, T], [4, 4, -1.5, -1.5, 3, 5]); sfx *= (10 ** (g / 20))[:, None]
# ---- music: thinned out at the front, back in for the zoo, whole again for the ending
m, _ = librosa.load("/home/claude/winnie/music.mp3", sr=SR, mono=False); m = m if m.ndim == 2 else np.stack([m, m]); bed = np.zeros((N, 2), np.float32); n = min(N, m.shape[1]); bed[:n] = m[:, :n].T
env = np.interp(np.arange(N) / SR, [0, S["front"] - 0.3, S["front"] + 0.05, S["noplace"], S["zoo"], S["zoo"] + 1.2, S["teddy"], S["pooh"], T - 0.45, T], [0, 0, -13, -9, -5, 0, 2, 5.5, 6.5, -24]); bed *= (10 ** (env / 20))[:, None]
meter = pyln.Meter(SR); Lv = meter.integrated_loudness(voice); Lb = meter.integrated_loudness(bed[: int(20 * SR)]); bed *= 10 ** ((Lv - 5.0 - Lb) / 20)
sp = np.zeros(N, np.float32)
for o in W: sp[int(o["s"] * SR):int(o["e"] * SR)] = 1
k = int(0.15 * SR); sp = np.clip(ss.filtfilt(*ss.butter(2, 3, fs=SR), np.convolve(sp, np.ones(k) / k, "same")), 0, 1); bed *= (10 ** (-5 * sp / 20))[:, None]; sfx *= (10 ** (-3 * sp / 20))[:, None]
def comp(x, thr=-18.0, ratio=2.6, att=0.008, rel=0.12):
    lv = 20 * np.log10(np.abs(x) + 1e-7) - 20 * np.log10(np.abs(x).max()); gr = np.minimum(0, (thr - lv) * (1 - 1 / ratio)); a1, r1 = np.exp(-1 / (att * SR)), np.exp(-1 / (rel * SR)); out = np.empty_like(gr); g = 0.0
    for i in range(len(gr)):
        c = gr[i]; g = a1 * g + (1 - a1) * c if c < g else r1 * g + (1 - r1) * c; out[i] = g
    return x * 10 ** (out / 20)
vo = comp(voice); vo *= 10 ** ((Lv + 2.0 - meter.integrated_loudness(vo)) / 20)
mix = vo[:, None] + bed + sfx
from scipy.ndimage import maximum_filter1d, uniform_filter1d
la = int(0.005 * SR)
for _ in range(3):
    mix *= 10 ** ((-14 - meter.integrated_loudness(mix)) / 20); e2 = uniform_filter1d(maximum_filter1d(np.abs(ss.resample_poly(mix, 4, 1, axis=0)).reshape(-1, 4, 2).max(axis=(1, 2)), 2 * la + 1), la); mix *= np.minimum(1, 0.82 / (e2 + 1e-9))[:, None]
for nme, x in (("mix", mix), ("voice", vo), ("music", bed), ("sfx", sfx)): sf.write(f"/home/claude/winnie/{nme}.wav", x.astype(np.float32), SR)
print("LUFS mix", round(meter.integrated_loudness(mix), 2), "voice", round(meter.integrated_loudness(vo), 1), "music", round(meter.integrated_loudness(bed), 1), "sfx", round(meter.integrated_loudness(sfx), 1), "peak", round(20 * np.log10(np.abs(ss.resample_poly(mix, 4, 1, axis=0)).max()), 2), "T", T)
