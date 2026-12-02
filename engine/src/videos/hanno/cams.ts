// Camera keys and lens blur per shot for the Cher Ami short (9:16) (cameras mostly on +z looking -z: +x = screen right).
// v2 "RicksClips pacing": 2-5 setups per line, hard cuts on words, every setup pushes in fast AND orbits the subject
// (parallax), low / dutch angles, big subjects.
import { tcam } from "./theatre";
import { HP, CAL, HS, BOWL, PIT } from "./sets";
import { SHOTS, Key, Shot, V3, fr, runKeys, pushK, applyKick, KICKS, Cam, glide, FPS, at, atN } from "./story";

const S = (id: number) => SHOTS[id - 1].a;
const F = fr;
/** cut frame for a narration word: 2 f before its onset */
const W = (line: number, word: string, n = 0) => F(n ? atN(line, word, n) : at(line, word)) - 2;
type DKey = { f: number; dur?: number; cInf: number; focus?: (f: number) => V3 };
const CAMS: Record<number, Key[]> = {}, DOF: Record<number, DKey[]> = {};
type P = V3 | ((f: number) => V3);
const val = (p: P, f: number) => (typeof p === "function" ? p(f) : p);
type MO = { dmin?: number; fov?: number; push?: number; orbit?: number; rise?: number; roll?: number; punch?: number; T?: number; drift?: number };
const ease = (x: number, T: number) => T * (1 - Math.exp(-x / T));
/** moving camera: fast push-in toward `look` (subject grows ~1.4x in 1.5 s, easing out) + orbit about the vertical through
 *  `look` (rad/frame, + = camera swings toward screen right... i.e. counter-clockwise from above) + optional crane + a faint
 *  handheld roll drift. pos / look may be functions of the frame (tracking). */
/** v3 (after feedback "every frame is an eye or a head"): no punch-zoom, only a barely-there drift in, and a minimum
 *  distance so people are framed waist-up or wider (look lowered from face to chest) and Mike always has room around him.
 *  o.keep skips the clamp (text / object inserts). */
const M = (pos: P, look: P, f0: number, o: MO & { keep?: boolean } = {}) => (f: number): Shot => {
  let L = val(look, f), P0 = val(pos, f);
  if (!o.keep) {
    const person = L[1] >= 1.35, dmin = o.dmin ?? (person ? 2.8 : 1.9);
    if (person) { L = [L[0], L[1] - 0.3, L[2]]; P0 = [P0[0], P0[1] - 0.3, P0[2]]; }
    const d: V3 = [P0[0] - L[0], P0[1] - L[1], P0[2] - L[2]], n = Math.hypot(...d);
    if (n < dmin) P0 = [L[0] + (d[0] * dmin) / n, L[1] + (d[1] * dmin) / n, L[2] + (d[2] * dmin) / n];
  }
  const x = Math.max(0, f - f0), T = o.T ?? 60;
  // repo camera rule: every hold creeps in continuously (0.15 %/f), capped at -22 % distance so it never ends on a face
  const k = o.drift === 0 ? 1 : Math.max(0.78, Math.exp(-0.0015 * x)); // locked loop setups (STILL) stay put
  const a = (o.orbit ?? 0.005) * 0.6 * ease(x, T * 1.6);
  const dx = P0[0] - L[0], dz = P0[2] - L[2], ca = Math.cos(a), sa = Math.sin(a);
  return {
    pos: [L[0] + (dx * ca - dz * sa) * k, L[1] + (P0[1] - L[1]) * k + (o.rise ?? 0) * ease(x, T) / T, L[2] + (dx * sa + dz * ca) * k],
    look: L, fov: o.fov ?? 42, roll: (o.roll ?? 0) * 0.5, // repo: no hand-held float
  };
};
/** one setup: from frame f, camera fn, lens blur (cInf) and focus point */
type Setup = [number, (f: number) => Shot, number, P?, number?];
/** foreground framing element per setup: 0 none, +-1 = screen side (world.ts places a set-appropriate object there) */
const FG: Record<number, { f: number; side: number }[]> = {};
const seq = (id: number, list: Setup[]) => {
    CAMS[id] = list.map(([f, s], i) => (i ? { f, cut: true, s } : { f, s }));
  DOF[id] = list.map(([f, , cInf, fp]) => ({ f, cInf, focus: fp ? (g: number) => val(fp, g) : undefined }));
  FG[id] = list.map(([f, , , , fg]) => ({ f, side: fg ?? 0 }));
};
export const fgAt = (id: number, f: number) => { const L = FG[id] ?? []; let i = 0; while (i + 1 < L.length && f >= L[i + 1].f) i++; return L[i]?.side ?? 0; };
const gl = (u: number) => { const x = Math.max(0, Math.min(1, u)); return x * x * x * (x * (6 * x - 15) + 10); };
export const CUTS: number[] = [];
const K = { keep: true, drift: 0.003 };
/** static-ish setup: lateral drift d (m over 200 f) along x, optional rise */
const D = (pos: V3, look: V3, f0: number, o: { fov?: number; dx?: number; dy?: number; dz?: number; still?: boolean } = {}) =>
  M((f: number) => { const u = gl((f - f0) / 200); return [pos[0] + (o.dx ?? 0.25) * u, pos[1] + (o.dy ?? 0) * u, pos[2] + (o.dz ?? 0) * u]; }, look, f0, { fov: o.fov ?? 44, orbit: 0, push: 0, ...K, ...(o.still ? { drift: 0 } : {}) });
/** crane: from a to b over n frames (glide), looking at L */
const CR = (a: V3, b: V3, L: V3 | ((f: number) => V3), f0: number, n = 90, fov = 44) =>
  M((f: number) => { const u = gl((f - f0) / n); return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u]; }, L, f0, { fov, orbit: 0, push: 0, ...K });
/** locked-off setup (no drift, no roll): used for the loop frame */
const STILL = (pos: V3, look: V3, f0: number, fov = 46) => M(pos, look, f0, { fov, orbit: 0, push: 0, keep: true, drift: 0 });
// geography (sets.ts): FOREST funk holes HOLES around the origin (men sunk to y -0.62), the basket BASK (0.45, 0, 3.1) lid
// at y 0.42, the major WH (-0.35, 0, 3.6), the note insert NOTEP (-0.4, 0.4, 3.16), the bird's climb climbAt(), the ridge
// guns GUNS at z ~-14.5, the crash spot GR (1.6, 0, 4.6). SKY: the bird holds at FLY (0, 60, 0) flying at +z, land streams
// under her. LOFT: the wall map MAPB (-2.6, 1.6, 1.43), the medics' table TBL (1.6, 0.86, 2.2). MUSEUM: the case CASE
// (0, 1.05, 0), the record card REC (-0.62, 1.15, 0.1), the DNA monitor (1.22, 1.4, -0.6).
// Camera rule (learned 2026-11-23): the camera moves only on a story event. Gentle push / pan / pull (0.6-1.5 s,
// ease-in-out) for transitions; a fast push (~0.28 s, ease-out) only for a reveal or a key number, then pull out or pan.
const HOOK_POS: V3 = [0.75, 1.3, 6.6], HOOK_LOOK: V3 = [0.15, 0.62, 1.8];
const HOOK = (f0: number) => STILL(HOOK_POS, HOOK_LOOK, f0, 50);
const L = (line: number, w: string, n = 0) => (n ? atN(line, w, n) : at(line, w));
const r = (id: number, t: number) => t - S(id) / FPS; // narration time -> seconds into shot id
type TK = Parameters<typeof tcam>[2][number];
const tc = (id: number, keys: TK[], name = "") => tcam("s" + id + name, S(id), keys);
const sh = (id: number) => r(id, SHOTS[id - 1].b / FPS); // shot length in s
const lerp3 = (a: V3, b: V3, u: number): V3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
/** follow cam: fixed position (or path), look eased toward a moving target */
const follow = (pos: (t: number) => V3, look: (t: number) => V3, fov: number) => (f: number): Shot => ({ pos: pos(f / FPS), look: look(f / FPS), fov, roll: 0 });
void CR; void D; void W;

// Reference camera grammar: locked-off setups with a slow, steady drift (a few cm/s), hard cuts on sentence starts, object
// close-ups with a heavily blurred background between character shots. No push-ins to faces.
// direct linear drift (no Theatre: its object values went stale when one render tab crossed shot boundaries)
const still = (id: number, pos: V3, look: V3, fov: number, end: { pos?: V3; look?: V3; fov?: number } = {}) => {
  const f0 = S(id), T = sh(id) + 0.5, ep = end.pos ?? pos, el = end.look ?? look, ef = end.fov ?? fov;
  return (f: number): Shot => { const u = Math.max(0, Math.min(1, (f - f0) / FPS / T)); return { pos: lerp3(pos, ep, u), look: lerp3(look, el, u), fov: fov + (ef - fov) * u, roll: 0 }; };
};
void tc;
const nudge = (p: V3, d: V3): V3 => [p[0] + d[0], p[1] + d[1], p[2] + d[2]];
// PALACE (Hanno head ~[0.5, 1.0, -1.45], the Pope on the throne at CAL)
seq(1, [[S(1), still(1, [0.6, 1.5, 4.4], [0.55, 0.95, -1.6], 46, { pos: [0.66, 1.5, 4.2] }), 2.4, [0.3, 1.0, -1.6]]]);
seq(2, [[S(2), still(2, [0.62, 1.25, 1.45], [0.5, 1.12, -1.45], 36, { pos: [0.68, 1.25, 1.35] }), 3.4, [0.5, 1.05, HP[2]]]]);
seq(3, [[S(3), still(3, [0.15, 1.4, 2.4], [0.1, 1.1, -1.3], 42, { pos: [0.08, 1.4, 2.28] }), 2.8, [0.0, 1.15, -1.25]]]);
seq(4, [[S(4), still(4, [-0.7, 1.3, 3.9], [0.35, 0.92, -1.6], 46, { pos: [-0.62, 1.3, 3.75] }), 2.4, [0.2, 1.0, -1.6]]]);
seq(5, [[S(5), still(5, [-0.38, 1.35, 0.4], [-0.5, 1.22, -1.8], 36, { pos: [-0.42, 1.35, 0.3] }), 3.2, [CAL[0], 1.25, CAL[2]]]]);
seq(6, [[S(6), still(6, [-0.6, 1.45, 3.1], [-0.6, 1.2, -1.2], 46, { pos: [-0.53, 1.45, 2.98] }), 2.6, [-0.8, 1.3, -1.1]]]);
seq(7, [[S(7), still(7, [-0.85, 1.45, 1.6], [-0.85, 1.35, -1.05], 40, { pos: [-0.8, 1.45, 1.5] }), 3.0, [-0.85, 1.4, -1.05]]]);
seq(8, [[S(8), still(8, [0.25, 1.4, 2.3], [0.2, 1.1, -1.25], 42, { pos: [0.31, 1.4, 2.2] }), 2.8, [0.1, 1.15, -1.2]]]);
// HOUSE (Hanno head ~[0.77, 1.0, -1.75]; the bowl BOWL on the front-right table)
seq(9, [[S(9), still(9, [0.3, 1.5, 3.6], [0.3, 1.0, -1.8], 46, { pos: [0.22, 1.5, 3.45] }), 2.6, [0.3, 1.0, HS[2]]]]);
seq(10, [[S(10), still(10, [-0.3, 1.3, 2.6], [0.2, 1.1, -1.7], 44, { pos: [-0.22, 1.3, 2.5] }), 2.8, [0.2, 1.1, HS[2]]]]);
seq(11, [[S(11), still(11, [0.5, 1.3, 2.0], [0.4, 1.0, -1.75], 42, { pos: [0.44, 1.3, 1.9] }), 3.0, [0.45, 1.0, HS[2]]]]);
seq(12, [[S(12), still(12, [0.88, 1.2, 0.6], [0.75, 1.08, -1.75], 36, { pos: [0.84, 1.2, 0.52] }), 3.4, [0.75, 1.05, HS[2]]]]);
seq(13, [[S(13), still(13, [0.4, 1.45, 3.3], [0.4, 1.05, -1.4], 46, { pos: [0.33, 1.45, 3.2] }), 2.6, [0.1, 1.1, -1.2]]]);
seq(14, [[S(14), still(14, [1.42, 1.22, 0.42], [1.55, 0.88, -0.55], 32, { pos: [1.44, 1.21, 0.38] }), 5.5, [BOWL[0], BOWL[1] + 0.08, BOWL[2]]]]);
seq(15, [[S(15), still(15, [1.72, 1.15, 0.38], [1.55, 0.98, -0.55], 34, { pos: [1.7, 1.15, 0.33] }), 5.5, [BOWL[0], BOWL[1] + 0.1, BOWL[2]]]]);
seq(16, [[S(16), still(16, [0.1, 1.45, 2.0], [0.07, 1.3, -1.0], 40, { pos: [0.1, 1.45, 1.9] }), 3.0, [0.07, 1.35, -1.0]]]);
// CELLAR (workers W1 / W2, the bone at PIT)
seq(17, [[S(17), still(17, [0.2, 1.6, 3.2], [0.2, 0.95, -1.5], 46, { pos: [0.28, 1.6, 3.05] }), 2.6, [0.2, 1.0, -1.3]]]);
seq(18, [[S(18), still(18, [0.25, 1.2, 1.5], [0.2, 0.18, -1.05], 40, { pos: [0.24, 1.18, 1.38] }), 5.0, [PIT[0], 0.2, PIT[2]]]]);
seq(19, [[S(19), still(19, [0.2, 1.4, 2.5], [0.2, 1.0, -1.2], 44, { pos: [0.2, 1.4, 2.38] }), 2.8, [0.2, 1.1, -1.25]]]);
seq(20, [[S(20), still(20, [0.4, 1.5, 1.4], [0.8, 1.45, -1.6], 38, { pos: [0.44, 1.5, 1.32] }), 3.0, [0.75, 1.4, -1.35]]]);

export const camAt = (id: number, f: number): Cam => applyKick(runKeys(CAMS[id], f), f / FPS);
export const dofAt = (id: number, f: number) => {
  const L = DOF[id];
  let i = 0; while (i + 1 < L.length && f >= L[i + 1].f) i++;
  const d = L[i], p = L[Math.max(0, i - 1)];
  const k = d.dur ? glide((f - d.f) / d.dur) : 1;
  return { cInf: p.cInf + (d.cInf - p.cInf) * k, focus: d.focus };
};
