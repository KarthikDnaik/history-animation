// Camera keys and lens blur per shot for the Cher Ami short (9:16) (cameras mostly on +z looking -z: +x = screen right).
// v2 "RicksClips pacing": 2-5 setups per line, hard cuts on words, every setup pushes in fast AND orbits the subject
// (parallax), low / dutch angles, big subjects.
import { tcam } from "./theatre";
import { TT, ENG, PACK, LAND, TREE1, WRECK, CAN, CHAIR, CERT } from "./sets";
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
// SKY (night): the Lancaster nose at -z, tail turret TT; Nick falls in free space (stage positions in sets.ts)
seq(1, [[S(1), still(1, [2.9, -3.0, 10.5], [2.6, -0.6, -6], 46, { pos: [2.85, -3.2, 10.3], look: [2.6, -0.8, -6] }), 1.0, [2.0, -1.6, 5.6]]]);
seq(2, [[S(2), still(2, [30, -24, 40], [2, -13, -6], 48, { pos: [29, -24.5, 39] }), 0.6, [2.4, -8, 5]]]);
seq(3, [[S(3), still(3, [0.45, -18.7, 3.6], [0, -19.3, 0], 40, { pos: [0.4, -18.8, 3.45] }), 2.0, [0, -19.2, 0]]]);
seq(4, [[S(4), still(4, [0.9, 0.4, 4.8], [0, -0.3, 0.3], 40, { pos: [0.82, 0.38, 4.6] }), 1.6, [TT[0], -0.3, TT[2]]]]);
seq(5, [[S(5), still(5, [0.3, 0.1, 2.5], [0, -0.22, 0.3], 36, { pos: [0.27, 0.1, 2.4] }), 2.4, [TT[0], -0.2, TT[2]]]]);
seq(6, [[S(6), still(6, [-1.6, 0.5, 2.2], [3, 1.3, 34], 26, { pos: [-1.5, 0.48, 2.3] }), 0.8, [3, 1.5, 34]]]);
seq(7, [[S(7), still(7, [7.6, 1.6, -7.6], [3.7, 0.2, -14.2], 42, { pos: [7.4, 1.55, -7.8] }), 1.4, [ENG[0], 0.2, ENG[2] + 1.5]]]);
seq(10, [[S(10), still(10, [-0.6, 0.15, 3.2], [0, -0.25, 0.3], 38, { pos: [-0.55, 0.14, 3.08] }), 2.0, [TT[0], -0.25, TT[2]]]]);
seq(11, [[S(11), still(11, [4.4, -0.5, 5.6], [1.2, -1.2, 0.3], 44, { pos: [4.3, -0.6, 5.5] }), 1.0, [1.2, -1.2, 0.5]]]);
seq(12, [[S(12), still(12, [0.6, -26.5, 5.2], [0, -32.5, 0], 40, { pos: [0.55, -26.6, 5.1] }), 0.8, [0, -32, 0]]]);
// FUSE (warm, fire-lit): the pack PACK on the starboard wall
seq(8, [[S(8), still(8, [-0.3, 1.28, 0.55], [0.58, 1.0, -0.9], 38, { pos: [-0.27, 1.27, 0.48] }), 5.0, [PACK[0], PACK[1], PACK[2]]]]);
seq(9, [[S(9), still(9, [0.02, 1.14, -0.1], [0.58, 1.0, -0.9], 34, { pos: [0.04, 1.13, -0.14] }), 5.5, [PACK[0], PACK[1], PACK[2]]]]);
// FOREST (night): Nick lands at LAND by the pine TREE1
seq(13, [[S(13), still(13, [0.3, 3.2, 3.2], [0.45, 3.0, -1.5], 50, { pos: [0.33, 3.1, 3.1] }), 2.2, [0.45, 3.0, -1.3]]]);
seq(14, [[S(14), still(14, [0.35, 1.25, 1.9], [0, 0.35, -1.2], 40, { pos: [0.32, 1.24, 1.8] }), 2.8, [LAND[0], 0.4, LAND[2]]]]);
seq(15, [[S(15), still(15, [-0.2, 0.95, 0.7], [0, 0.7, -1.2], 38, { pos: [-0.18, 0.95, 0.62] }), 3.0, [0, 0.7, -1.2]]]);
seq(16, [[S(16), still(16, [0.0, 1.0, 1.3], [0.35, 0.75, -1.4], 40, { pos: [0.04, 1.0, 1.2] }), 3.0, [0.35, 0.8, -1.3]]]);
// FOREST (day): the wreck WRECK and the canister CAN
seq(19, [[S(19), still(19, [41.6, 1.6, 4.6], [40.3, 0.9, -1.4], 46, { pos: [41.5, 1.6, 4.45] }), 2.2, [CAN[0] + 0.7, 1.0, CAN[2] - 0.3]]]);
seq(20, [[S(20), still(20, [39.45, 1.25, 1.25], [40.1, 0.2, -0.5], 36, { pos: [39.48, 1.24, 1.18] }), 5.5, [CAN[0] - 0.1, 0.2, CAN[2]]]]);
// OFFICE: Nick's chair CHAIR, the Gestapo men G1 / G2, the certificate CERT on the desk
seq(17, [[S(17), still(17, [0.1, 1.45, 3.0], [0.05, 1.0, -1.5], 44, { pos: [0.16, 1.45, 2.88] }), 2.4, [CHAIR[0], 1.0, CHAIR[2]]]]);
seq(18, [[S(18), still(18, [0.55, 1.3, 1.7], [0.35, 1.05, -1.5], 40, { pos: [0.5, 1.3, 1.6] }), 2.8, [0.4, 1.05, -1.5]]]);
seq(21, [[S(21), still(21, [0.1, 1.4, 2.6], [0.05, 1.05, -1.4], 42, { pos: [0.14, 1.4, 2.5] }), 2.4, [0.05, 1.05, -1.2]]]);
seq(22, [[S(22), still(22, [-1.18, 1.32, -0.38], [-1.25, 0.785, -0.8], 36, { pos: [-1.19, 1.3, -0.42] }), 5.0, [CERT[0], CERT[1], CERT[2]]]]);
seq(23, [[S(23), still(23, [0.3, 1.45, 1.8], [0.05, 1.3, -1.7], 40, { pos: [0.26, 1.45, 1.7] }), 2.6, [0.05, 1.3, -1.7]]]);
seq(24, [[S(24), still(24, [0.15, 1.25, 1.5], [0.05, 1.0, -1.2], 38, { pos: [0.14, 1.25, 1.4] }), 2.8, [0.05, 1.05, -1.2]]]);
void WRECK;

export const camAt = (id: number, f: number): Cam => applyKick(runKeys(CAMS[id], f), f / FPS);
export const dofAt = (id: number, f: number) => {
  const L = DOF[id];
  let i = 0; while (i + 1 < L.length && f >= L[i + 1].f) i++;
  const d = L[i], p = L[Math.max(0, i - 1)];
  const k = d.dur ? glide((f - d.f) / d.dur) : 1;
  return { cInf: p.cInf + (d.cInf - p.cInf) * k, focus: d.focus };
};
