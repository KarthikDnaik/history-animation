# Sound for "Jack the signalman baboon" (1881-1890): NO MUSIC. Voice + synthesized sound design only: wind in dead trees, the distant barrage,
# shell whistles + bursts, wing beats, pigeon coos (synth, not voices), pencil, machine guns, whizzes, the hit, the gale
# aloft, boots, whittling, a museum hum, DNA beeps, the stamp. No background voices.
# usage: python3 simon_sound.py <voice48.wav>
import json, os, sys
import numpy as np
from scipy import ndimage, signal
from dsp import SR, ns, tt, rng, lp, hp, bp, pan, st, place, fades, dbg, make_ir, convolve_st, integrated, true_peak, read_wav, write_wav, phase, reson
import instruments as I
import sfx_gen as X

HERE = os.path.dirname(os.path.abspath(__file__))
D = json.load(open(os.path.join(HERE, "cues.json")))
FPS = D["FPS"]; DUR = D["TOTAL"] / FPS; N = ns(DUR)
SHOT = {s["id"]: (s["a"] / FPS, s["b"] / FPS) for s in D["SHOTS"]}
WORDS = D["words"]
F = I.m2f
R = rng(1912)
TAU = 2 * np.pi
norm = lambda s: "".join(ch for ch in s.lower() if ch.isalnum())
def A(line, w, n=0, end=False):
    l = [x for x in WORDS if x["line"] >= line and norm(x["w"]) == norm(w)]
    return l[n]["e" if end else "s"]
T = lambda k: SHOT[k][0]
E = lambda k: SHOT[k][1]
# ======================================================================== SFX
S = np.zeros((2, N))
def sfx(x, t, g_db=0.0, p=0.0):
    x = np.asarray(x)
    if x.ndim > 1 and x.shape[0] != 2: x = x.mean(0)
    place(S, pan(x, p) if x.ndim == 1 else x, t, dbg(g_db))
def mono(x):
    x = np.asarray(x, float); return x.mean(0) if x.ndim > 1 else x
def thud(f=90, d=0.35):
    t = tt(d)
    return fades(lp(R.standard_normal(len(t)), 300) * np.exp(-t / 0.05) * 2 + np.sin(TAU * f * t) * np.exp(-t / 0.07), 0.0005, 0.05)
def pop(t, g=-16, p=0.0):
    tt_ = tt(0.12); sfx(fades(np.sin(phase(500 + 900 * tt_ / 0.12)) * np.exp(-tt_ / 0.04) * 0.6, 0.001, 0.02), t, g, p)
def ding(t, g=-12, f=2100, p=0.0, d=1.4):
    tt_ = tt(d); sfx(fades((np.sin(TAU * f * tt_) + 0.4 * np.sin(TAU * 2.76 * f * tt_)) * np.exp(-tt_ / 0.45) * 0.5, 0.001, 0.1), t, g, p)
def bell(t, g=-14, f=330, d=3.5):
    tt_ = tt(d); x = sum(a * np.sin(TAU * f * k * tt_) * np.exp(-tt_ / (1.4 / k ** 0.5)) for k, a in [(1, 1), (2.0, 0.5), (2.4, 0.35), (3.0, 0.25), (4.2, 0.15)])
    sfx(fades(x * 0.3, 0.002, 0.3), t, g)
def rustle(t, dur=0.5, g=-18, p=0.0):
    n = ns(dur); tt_ = np.arange(n) / SR
    x = bp(R.standard_normal(n), 1500, 7000, 2) * (0.5 + 0.5 * np.abs(np.sin(TAU * 9 * tt_ + R.uniform(0, 6)))) * np.sin(np.pi * tt_ / dur)
    sfx(x * 0.5, t, g, p)
def stamp(t, g=-6): sfx(thud(130, 0.4), t, g); sfx(fades(bp(R.standard_normal(ns(0.05)), 1500, 6000, 2) * 0.5, 0.0005, 0.02), t, g - 6)
def scratch(t, g=-12):
    tl = tt(0.45); f = 900 + 700 * np.sin(TAU * 4.5 * tl)
    x = bp(R.standard_normal(len(tl)), 600, 5000, 2) * (0.5 + 0.5 * np.sin(phase(f))) * np.exp(-tl / 0.2)
    sfx(fades(x, 0.002, 0.05), t, g)
def feet(t0, t1, every=0.3, g=-20, p=0.0, n_=1):
    """dancing feet on cobbles: a stomp on every beat, a light scuff between"""
    t = t0; k = 0
    while t < t1 - 0.05:
        for j in range(n_): sfx(X.stroll_step(R, 0.3 + 0.4 * (k % 2)), t + 0.02 * j, g - (0 if k % 2 == 0 else 4) - 2 * j, p + R.uniform(-0.3, 0.3) * (n_ > 1))
        t += every; k += 1
def crowd_stomp(t0, t1, every=0.34, g=-17):
    t = t0; k = 0
    while t < t1 - 0.05:
        sfx(mono(X.column_stomp(R, 0.7, k % 2, 30)[0]), t, g, R.uniform(-0.3, 0.3)); t += every; k += 1

# ---------------------------------------------------------------- sound design (no music, no voices)
def rumble(t, d, g=-16, f=60):
    tl = tt(d); x = lp(R.standard_normal(len(tl)), f * 2) * (0.6 + 0.4 * np.sin(TAU * 0.7 * tl)) + 0.3 * np.sin(TAU * f * 0.6 * tl)
    sfx(fades(x, 0.3, 0.5), t, g)
def paper(t, g=-24):
    tl = tt(0.25); sfx(fades(bp(R.standard_normal(len(tl)), 1200, 7000, 2) * np.sin(np.pi * tl / 0.25) * 0.4, 0.01, 0.05), t, g)
def clunk(t, g=-14, p=0.0):   # an iron lever thrown home: a dull thud, a latch click
    sfx(thud(110, 0.3), t, g, p); sfx(mono(X.clink(R, 900, 0.08)), t + 0.01, g - 5, p); sfx(mono(X.clink(R, 2600, 0.04)), t - 0.12, g - 12, p)
def clank(t, g=-16, p=0.0):   # the semaphore arm dropping
    sfx(mono(X.clink(R, 700, 0.18)), t, g, p); sfx(mono(X.clink(R, 1300, 0.12)), t + 0.05, g - 4, p); sfx(thud(160, 0.2), t, g - 6, p)
def chuff(t0, t1, every=0.28, g=-20, p=0.0, gain_fn=None):   # steam exhaust beats
    t = t0; k = 0
    while t < t1:
        tl = tt(0.22); x = bp(R.standard_normal(len(tl)), 250, 2600, 2) * np.exp(-tl / 0.07)
        gg = g + (0 if k % 4 == 0 else -3) + (gain_fn(t) if gain_fn else 0)
        sfx(fades(x, 0.004, 0.05), t, gg, p); t += every; k += 1
def clack(t0, t1, every=0.55, g=-24, p=0.0, gain_fn=None):   # wheels over rail joints: a double clack
    t = t0
    while t < t1:
        gg = g + (gain_fn(t) if gain_fn else 0)
        for d in (0, 0.09): sfx(lp(mono(X.clink(R, 1100, 0.05)), 2500), t + d, gg, p)
        t += every
def roll(t, d, g=-22):  # steel wheels rolling: a low filtered roar
    tl = tt(d); x = bp(R.standard_normal(len(tl)), 80, 900, 2) * (0.7 + 0.3 * np.sin(TAU * 3.1 * tl))
    sfx(fades(x, 0.25, 0.35), t, g)
def steam_whistle(t, d=0.9, g=-17):
    tl = tt(d); x = sum(a * np.sin(TAU * f * tl + 0.4 * np.sin(TAU * 5 * tl)) for f, a in [(523, 1), (659, 0.8), (784, 0.6), (1046, 0.25)])
    env = np.minimum(1, tl / 0.06) * np.minimum(1, (d - tl) / 0.2)
    x = x * env * 0.3 + bp(R.standard_normal(len(tl)), 1500, 6000, 2) * env * 0.12
    sfx(fades(lp(x, 3500), 0.01, 0.1), t, g)
def tweet(t, d=0.32, g=-20):    # the inspector's pea whistle: a short trill
    tl = tt(d); f = 2700 * (1 + 0.04 * np.sign(np.sin(TAU * 28 * tl))); x = np.sin(phase(f)) * np.minimum(1, tl / 0.02) * np.minimum(1, (d - tl) / 0.05)
    sfx(fades(x * 0.3 + bp(R.standard_normal(len(tl)), 2000, 6000, 2) * 0.05, 0.005, 0.03), t, g)
def hoof(t0, t1, every=0.34, g=-24):
    t = t0; k = 0
    while t < t1: sfx(lp(mono(X.stroll_step(R, 0.2)), 1800), t, g - (k % 2) * 3); t += every; k += 1
def step(t0, t1, every=0.3, g=-24, p=0.0):
    t = t0
    while t < t1: sfx(mono(X.boot(R, 0.6)), t, g, p); t += every
def stamp(t, g=-12): sfx(thud(130, 0.4), t, g); sfx(fades(bp(R.standard_normal(ns(0.05)), 1500, 6000, 2) * 0.5, 0.0005, 0.02), t, g - 6)
def chalk(t, g=-28):
    tl = tt(0.09); sfx(fades(bp(R.standard_normal(len(tl)), 2500, 8000, 2) * 0.4, 0.002, 0.03), t, g)

# ---- beds (soft): Karoo wind outside, room tone inside, the market's breeze
def bedmask(ids):
    m = np.zeros(N)
    for i in ids: m[ns(T(i)):ns(E(i))] = 1
    return ndimage.uniform_filter1d(m, ns(0.08))
YARD = [2, 4, 5, 6, 7, 10, 12, 14, 15, 16]; BOX = [1, 3, 11, 13, 20, 22]; MKT = [8, 9]; OFF = [17, 18, 19, 21]
wind = mono(X.breeze(DUR + 0.5, R, 0.8, gust=0.2, bright=1200))[:N]; sfx(wind * bedmask(YARD + MKT), 0, -31)
room = lp(R.standard_normal(N), 160) * 0.6; sfx(room * bedmask(BOX + OFF), 0, -36)
sfx(wind * bedmask(BOX) * 0.5, 0, -38)
# 1 hook: the lever thrown home, the train beyond the glass
clunk(0.55, -14); chuff(0.0, T(2), 0.22, -30); clack(0.1, T(2), 0.45, -32)
# 2 close pass: roar, chuffs, clacks, the arm drops
roll(T(2) - 0.2, E(2) - T(2) + 0.6, -18); chuff(T(2), E(2), 0.16, -18); clack(T(2), E(2), 0.2, -20); clank(T(2) + 0.1, -18, 0.3)
# 3 the board: chalk ticks as the years count up
for k in range(9): chalk(T(3) + 0.1 * k, -30)
# 4 a wave
sfx(mono(X.whoosh(0.3, R, peak=0.12, f_lo=600, f_hi=2400, width=0.6, tail=0.08, air=0.3)), A(1, "jumper") - 0.05, -30)
# 5 roof running, the leap, the landing; the train under him
chuff(T(5), E(6), 0.26, -24); clack(T(5), E(6), 0.42, -26); roll(T(5), E(6) - T(5), -26)
step(T(5) + 0.1, A(2, "jumping") - 0.35, 0.28, -24)
sfx(mono(X.whoosh(0.4, R, peak=0.2, f_lo=400, f_hi=2600, width=0.7, tail=0.1, air=0.3)), A(2, "jumping") - 0.35, -22)
sfx(mono(X.boot(R, 1.0)), A(2, "jumping") + 0.07, -18); step(A(2, "jumping") + 0.35, E(5), 0.28, -24)
# 6 the leap that misses: a whoosh, then the cut (a soft low thump under the white flash, nothing else)
sfx(mono(X.whoosh(0.5, R, peak=0.25, f_lo=300, f_hi=2600, width=0.8, tail=0.12, air=0.3)), T(6) + 0.05, -22)
sfx(thud(55, 0.8), T(7) - 0.02, -20)
# 8 the market: hooves, cart creak, coins
hoof(T(8), E(8), 0.36, -25); sfx(mono(X.creak(1.2, R, 90, 140)), T(8) + 0.3, -30); sfx(mono(X.creak(1.0, R, 100, 160)), T(8) + 2.6, -31)
for k in range(3): sfx(mono(X.clink(R, 3200 + 300 * k, 0.06)), A(4, "bought") + 0.05 + 0.07 * k, -24)
# 9 Jack settles on the crates
sfx(mono(X.creak(0.4, R, 120, 160)), T(9) + 0.15, -30)
# 10 the trolley: wheels on the rail joints, a light rumble
roll(T(10), E(10) - T(10), -26); clack(T(10) + 0.1, E(10), 0.38, -24)
# 11 Jumper throws two levers; Jack watches
clunk(T(11) + 0.4, -18); clunk(A(7, "levers") - 0.1, -18)
# 12 the train, then the whistle
chuff(T(12), E(12), 0.2, -22); clack(T(12), E(12), 0.32, -26); steam_whistle(A(8, "whistled") - 0.15, 0.85, -19)
# 13 the yank
clunk(A(8, "pulled") - 0.05, -13); chuff(T(13), E(13), 0.2, -32)
# 14 the arm drops, the train goes through
clank(T(14) + 0.02, -17, 0.2); roll(T(14) - 0.1, E(14) - T(14) + 0.3, -20); chuff(T(14), E(14), 0.17, -20)
# 15-16 slow train: lazy chuffs, a window sliding down
chuff(T(15), E(16), 0.55, -26); clack(T(15), E(16), 1.1, -28); sfx(mono(X.creak(0.45, R, 140, 220)), A(9, "looked") - 0.2, -27)
# 17 the inspector's paper; the whistle
paper(T(17) + 0.3, -26); tweet(A(10, "test") - 0.2, 0.3, -21); tweet(A(10, "test") + 0.3, 0.3, -22)
# 18 four throws in a row, the PASSED stamp, then quiet on "Perfectly"
for i in range(4): clunk(T(18) - 0.35 + 0.32 * i + 0.14, -18, -0.2 + 0.13 * i)
stamp(A(11, "passed") + 0.3, -16)
# 19 hired: the cap, the coins, the bottle
sfx(thud(300, 0.15), A(12, "hired") + 0.1, -26)
for k in range(4): sfx(mono(X.clink(R, 3000 + 250 * k, 0.06)), A(12, "twenty") + 0.06 * k, -24)
sfx(mono(X.clink(R, 1900, 0.1)), A(12, "half") - 0.05, -20); sfx(mono(X.bubbles(0.3, R, 50, 300, 1500)), A(12, "half") + 0.05, -28)
# 20 the years go by: levers + calendar flips
for k in range(int((E(20) - T(20)) / 0.5) + 1): clunk(T(20) + 0.2 + 0.5 * k + 0.14, -24)
for k in range(9): paper(T(20) + 0.2 + 0.18 * k, -30)
# 21 museum: a quiet room tone
rumble(T(21), E(21) - T(21), -36, 50)
# 22 the CTA: one more lever, then the hook's lever on the loop
clunk(T(22) + 0.5 + 0.14, -18)

# ---- editing layer (edit.ts): a whoosh on every cut transition, a low boom + air drop on the black impact card
EDT = D.get("edit", {})
for tr_ in EDT.get("TRANS", []):
    tc = tr_["f"] / FPS
    if tr_["kind"] == "glitch":
        glitch(tc - 0.1, -22); continue
    if tr_["kind"] == "whip":
        sfx(mono(X.whoosh(0.34, R, peak=0.13, f_lo=500, f_hi=2600, width=0.7, tail=0.09, air=0.25)), tc - 0.13, -19, 0.35 * tr_["dir"])
    else:
        sfx(mono(X.whoosh(0.62, R, peak=0.2, f_lo=260, f_hi=3200, width=0.9, tail=0.16, air=0.3)), tc - 0.2, -16, 0.0)
for hc in EDT.get("HARD", []):
    if hc["place"]: sfx(mono(X.whoosh(0.22, R, peak=0.08, f_lo=900, f_hi=3200, width=0.6, tail=0.06, air=0.35)), hc["f"] / FPS - 0.08, -24, 0.0)
if "IMPACT" in EDT:
    ti = EDT["IMPACT"]["a"] / FPS
    sfx(thud(46, 1.2), ti, -12); sfx(thud(90, 0.5), ti, -17)


def speech_env(depth_db=-4.0, pre=0.08, post=0.15):
    ctrl = 1000; nc = int(DUR * ctrl) + 2; va = np.zeros(nc)
    for w in WORDS: va[max(0, int((w["s"] - pre) * ctrl)): int((w["e"] + post) * ctrl)] = 1
    va = ndimage.uniform_filter1d(ndimage.maximum_filter1d(va, 300), 120)
    return np.interp(np.arange(N) / SR, np.arange(nc) / ctrl, depth_db * va)
def limiter(x, ceil_db=-1.2, look=0.003):
    c = dbg(ceil_db)
    up = np.abs(signal.resample_poly(x, 4, 1, axis=-1)).max(0)
    pk = np.pad(up, (0, max(0, 4 * x.shape[1] - len(up))))[: 4 * x.shape[1]].reshape(x.shape[1], 4).max(1)
    gr = np.minimum(1.0, c / np.maximum(pk, 1e-12))
    La = max(1, ns(look))
    g = ndimage.minimum_filter1d(gr, 2 * La + 1)
    g = np.minimum(ndimage.uniform_filter1d(ndimage.minimum_filter1d(g, ns(0.05)), ns(0.02)), g * 0 + 1)
    g = np.minimum(g, ndimage.minimum_filter1d(gr, 2 * La + 1))
    return x * g[None, :]

def main():
    x, sr = read_wav(sys.argv[1]); assert sr == SR, f"voice must be {SR} Hz"
    v = st((x[0] if x.shape[0] == 1 else x.mean(0))[:N]); v = np.pad(v, ((0, 0), (0, N - v.shape[1])))
    vref = integrated(v)
    duck = speech_env(-7.0)
    # effects sit well under the voice (Nov 27 note: 'don't cover the video with high-volume sfx and background sound')
    s = S * dbg(vref - 17.0 - integrated(S) + 0.8 * duck)[None, :]
    mix = v + s
    G = -14.0 - integrated(mix)
    for _ in range(4):
        y = limiter(mix * dbg(G)); G += -14.0 - integrated(y)
    write_wav(os.path.join(HERE, os.environ.get("OUT", "mix.wav")), y)
    print(f"mix: {integrated(y):.2f} LUFS, TP {true_peak(y):.2f} dBTP, {y.shape[1] / SR:.3f} s (picture {DUR:.3f} s), sfx {integrated(s * dbg(G)):.1f} LUFS")

if __name__ == "__main__":
    main()
