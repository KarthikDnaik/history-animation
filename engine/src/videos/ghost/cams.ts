// Camera keys and lens blur per shot for the Cher Ami short (9:16) (cameras mostly on +z looking -z: +x = screen right).
// v2 "RicksClips pacing": 2-5 setups per line, hard cuts on words, every setup pushes in fast AND orbits the subject
// (parallax), low / dutch angles, big subjects.
import { tcam } from "./theatre";
import { LIFT, TANK0, SIGNP, COMP, OBS, GGUN, GUARD } from "./sets";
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
// FIELD: the held tank TANK0 (0, 1.95, -1.6), Frenchmen FR on the lane (z ~3.5), guard GUARD, sign SIGNP, camp around EASEL;
// night corner COMP / INFT / INFK / INFG / SPK. GERMAN: observer OBS behind the hedge (z 0.35), gun GGUN.
const T0 = TANK0;
seq(1, [[S(1), still(1, [-0.75, 1.35, 8.6], [-0.3, 1.75, -1.0], 54, { pos: [-0.65, 1.35, 8.45] }), 1.4, [-1.0, 1.3, 3.4]]]);
seq(2, [[S(2), still(2, [1.6, 0.55, 4.6], [0.2, 2.3, -1.6], 52, { pos: [1.7, 0.55, 4.45] }), 2.0, [0.4, 1.6, -0.2]]]);
seq(3, [[S(3), still(3, [-1.05, 1.5, 6.6], [-1.15, 1.35, 3.4], 40, { pos: [-1.0, 1.5, 6.5] }), 3.2, [-1.15, 1.35, 3.5]]]);
seq(4, [[S(4), still(4, [6.5, 4.8, 15], [-1.5, 1.6, -7], 52, { pos: [6.8, 4.8, 14.8] }), 0.8, [0, 2, -2]]]);
seq(5, [[S(5), still(5, [SIGNP[0] - 0.4, 1.8, SIGNP[2] + 2.3], [SIGNP[0] + 0.05, 1.75, SIGNP[2]], 40, { pos: [SIGNP[0] - 0.36, 1.8, SIGNP[2] + 2.22] }), 3.5, [SIGNP[0], 1.85, SIGNP[2]]]]);
seq(6, [[S(6), still(6, [3.2, 1.55 + LIFT, 1.5], [1.55, 1.25 + LIFT, -1.35], 40, { pos: [3.15, 1.55 + LIFT, 1.42] }), 3.0, [1.71, 1.27 + LIFT, -1.18]]]);
seq(7, [[S(7), still(7, [0.9, 1.5, 7.2], [1.3, 1.45, 0.6], 48, { pos: [0.8, 1.5, 7.1] }), 2.2, [1.4, 1.5, 1.0]]]);
seq(8, [[S(8), still(8, [-6.35, 1.4, 3.6], [-6.85, 1.15, 1.1], 40, { pos: [-6.4, 1.4, 3.5] }), 3.2, [-6.85, 1.2, 1.15]]]);
seq(9, [[S(9), still(9, [-6.2, 1.9, 6.6], [-7.9, 1.0, -0.4], 50, { pos: [-6.3, 1.9, 6.45] }), 1.6, [-7.6, 1.0, 0.4]], [F(at(4, "designers")) - 4, (f: number) => ({ pos: [-8.6 + 0.0004 * (f - S(9)), 1.45, 3.2], look: [-9.9, 1.15, -0.3], fov: 40, roll: 0 }), 3.0, [-9.9, 1.2, -0.3]]]);
seq(10, [[S(10), still(10, [17.6, 1.4, 4.6], [19.0, 0.7, 0.0], 46, { pos: [17.65, 1.4, 4.5] }), 2.2, [COMP[0], 0.9, COMP[2]]]]);
seq(11, [[S(11), still(11, [19.0, 1.9, 6.6], [20.6, 1.0, -1.6], 52, { pos: [19.1, 1.9, 6.45] }), 1.6, [20.6, 1.2, -1.6]]]);
seq(12, [[S(12), still(12, [21, 2.6, 11], [21, 1.0, -3.0], 54, { pos: [21.1, 2.6, 10.8] }), 1.2, [21, 1.0, -3.0]]]);
seq(13, [[S(13), still(13, [31.6, 2.0, 7.6], [29.6, 2.1, -0.6], 50, { pos: [31.7, 2.0, 7.45] }), 1.8, [29.6, 2.0, -0.4]]]);
seq(14, [[S(14), still(14, [29.45, 3.0, 2.3], [28.9, 3.1, -0.2], 40, { pos: [29.42, 3.0, 2.22] }), 4.0, [28.9, 3.15, 0.2]]]);
seq(15, [[S(15), still(15, [34, 12, 12], [26, 1, -14], 55, { pos: [34.3, 12, 11.7] }), 0.6, [27, 2, -10]]]);
seq(16, [[S(16), still(16, [0.5, 1.45, 3.4], [0.2, 1.3, -0.5], 40, { pos: [0.47, 1.45, 3.32] }), 3.0, [OBS[0], 1.4, OBS[2]]]]);
seq(17, [[S(17), still(17, [0.8, 1.6, 3.8], [-1.4, 1.0, -3.0], 46, { pos: [0.75, 1.6, 3.7] }), 2.2, [GGUN[0], 1.0, GGUN[2]]]]);
seq(18, [[S(18), still(18, [19.6, 1.6, 6.4], [20.6, 1.0, -1.6], 50, { pos: [19.65, 1.6, 6.3] }), 1.8, [20.6, 1.0, -1.6]]]);
seq(19, [[S(19), still(19, [0.0, 1.5, 9.0], [-0.2, 1.4, 3.2], 42, { pos: [0.06, 1.5, 8.9] }), 2.2, [-0.3, 1.3, 3.3]]]);
seq(20, [[S(20), still(20, [1.2, 1.45, 5.8], [0.85, 1.35, 2.9], 36, { pos: [1.18, 1.45, 5.72] }), 3.2, [GUARD[0], 1.35, GUARD[2]]]]);
seq(21, [[S(21), still(21, [0.1, 1.3, 6.2], [0.55, 1.8, 1.4], 46, { pos: [0.14, 1.3, 6.1] }), 2.2, [GUARD[0], 1.4, GUARD[2]]]]);
seq(22, [[S(22), still(22, [0.95, 1.2, 7.6], [0.5, 2.0, 0.5], 50, { pos: [0.92, 1.2, 7.5] }), 1.8, [GUARD[0], 1.3, GUARD[2]]]]);
void T0;

export const camAt = (id: number, f: number): Cam => applyKick(runKeys(CAMS[id], f), f / FPS);
export const dofAt = (id: number, f: number) => {
  const L = DOF[id];
  let i = 0; while (i + 1 < L.length && f >= L[i + 1].f) i++;
  const d = L[i], p = L[Math.max(0, i - 1)];
  const k = d.dur ? glide((f - d.f) / d.dur) : 1;
  return { cInf: p.cInf + (d.cInf - p.cInf) * k, focus: d.focus };
};
