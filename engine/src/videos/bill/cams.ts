// Camera keys and lens blur per shot for the Cher Ami short (9:16) (cameras mostly on +z looking -z: +x = screen right).
// v2 "RicksClips pacing": 2-5 setups per line, hard cuts on words, every setup pushes in fast AND orbits the subject
// (parallax), low / dutch angles, big subjects.
import { tcam } from "./theatre";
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
// CAMP: trap at the origin (door x 2.16), sepoys SEP x -1.55/-1.1, platform PLAT (16,0,4), crib CRIB (-7,0,5).
// RAIL: railhead x 30, trap TRD (40,0,9), lions LIONG (4,0,13). STUDY: rug (0.2,0,0.4), ledger (1.6,0.8,-1.2).
// LAB: case (-0.6,0,-1.2), bench (2.4,0.9,0.2), report (2.2,0.91,0.35).
const WIDE: Record<number, number> = {1: 1.18, 2: 1.1, 4: 1.1, 6: 1.12, 7: 1.12, 8: 1.12, 9: 1.1, 11: 1.12, 12: 1.18, 13: 1.15, 15: 1.2, 16: 1.2, 17: 1.2, 18: 1.18, 24: 1.15, 28: 1.17, 29: 1.12, 30: 1.15, 32: 1.13, 35: 1.2, 37: 1.13};
const sv = (id: number, pos0: V3, look: V3, fov: number, cInf: number, focus: V3, d: V3 = [0.12, 0, -0.1]) => {
  const w = WIDE[id] ?? 1, pos: V3 = [look[0] + (pos0[0] - look[0]) * w, look[1] + (pos0[1] - look[1]) * w, look[2] + (pos0[2] - look[2]) * w];
  seq(id, [[S(id), still(id, pos, look, fov, { pos: nudge(pos, d) }), cInf, focus]]);
};
// COURT: dock at the origin, bench z -1.9, orderly room x 20, quarters x 40, immigration x 60. RAIL: Amesbury x 0, Broadview x 100.
// FRONT: trench x 0 (ground top y 1.1), camp yard x 60, crater x 120, no-man's-land x 180.
const OR = 20, QT = 40, IM = 60, BV = 100, YD = 60, CRA = 120, NM = 180;
sv(1, [0.35, 1.55, 4.3], [0.12, 1.28, 0], 44, 0.8, [0, 1.1, 0.2], [-0.12, 0, -0.1]);
sv(2, [OR + 0.15, 1.3, 4.0], [OR + 0.08, 1.0, 0.2], 42, 1.0, [OR, 0.9, 0.35], [-0.1, 0, -0.08]);
sv(3, [OR + 0.16, 1.3, 3.0], [OR + 0.14, 1.06, 0.1], 43, 1.8, [OR, 1.2, 0.1], [-0.05, 0, -0.08]);
sv(4, [QT + 0.2, 1.5, 4.4], [QT, 1.1, -0.2], 43, 0.8, [QT, 0.9, 0.2], [-0.12, 0, -0.1]);
sv(5, [QT + 0.06, 1.3, 2.1], [QT + 0.0, 0.34, 0.2], 43, 1.8, [QT, 0.45, 0.15], [-0.06, 0, -0.05]);
sv(6, [YD + 0.3, 1.35, 4.4], [YD + 0.02, 1.0, 0], 43, 0.7, [YD, 1.0, 0.1], [-0.25, 0, 0]);
sv(7, [YD + 0.3, 1.3, 4.6], [YD + 0.2, 1.0, 0.2], 44, 0.7, [YD + 0.2, 0.9, 0.2], [0.12, 0, -0.1]);
sv(8, [-0.2, 1.55, 4.4], [0.1, 1.2, 0], 45, 0.8, [0, 1.1, 0.3], [0.12, 0, -0.1]);
sv(9, [0.5, 1.45, 2.9], [0.28, 1.28, 0.2], 41, 1.5, [0.2, 1.4, 0.2], [-0.06, 0, -0.06]);
sv(10, [0.1, 1.7, 1.75], [0.02, 1.42, -2.1], 44, 1.0, [0, 1.6, -2.2], [0, 0, -0.12]);
sv(11, [-0.05, 1.2, 4.0], [0.0, 0.92, 1.0], 42, 1.3, [0, 0.8, 1.0], [0.06, 0, -0.1]);
sv(12, [NM + 0.25, 1.4, 4.2], [NM + 0.12, 1.1, -0.4], 45, 0.6, [NM, 1.0, -0.4], [-0.15, 0, -0.06]);
sv(13, [0.1, 1.45, 4.4], [0.1, 1.15, -0.2], 43, 0.7, [0, 1.1, 0.1], [0.15, 0, -0.06]);
sv(14, [0, 1.45, 2.9], [0.02, 1.26, 0.4], 43, 1.8, [0, 1.36, 0.4], [0.04, 0, -0.1]);
sv(15, [0.1, 1.4, 4.4], [0, 1.0, 0.1], 43, 0.8, [0, 0.8, 0.4], [-0.1, 0, -0.1]);
sv(16, [-0.1, 1.45, 4.2], [0, 1.0, 0.1], 43, 0.9, [0, 1.0, 0.2], [0.12, 0, -0.06]);
sv(17, [0.1, 1.4, 4.3], [0.02, 0.98, 0.1], 43, 0.8, [0, 0.9, 0.3], [-0.12, 0, 0]);
sv(18, [BV + 0.2, 1.35, 4.1], [BV, 1.05, 0], 43, 0.7, [BV, 1.0, 0.2], [-0.12, 0, -0.08]);
sv(19, [BV + 0.1, 1.6, 4.4], [BV + 0.1, 1.2, -1.0], 46, 0.4, [BV, 1.2, -0.8], [0.2, 0, 0]);
sv(20, [-0.95, 2.5, 5.4], [-1.05, 1.95, 0], 45, 0.6, [-0.9, 2.0, 0.2], [0.1, 0, -0.1]);
sv(21, [0.45, 2.5, 5.9], [0.2, 1.4, 0.2], 46, 0.5, [0, 1.4, 0.2], [-0.1, 0, -0.1]);
sv(22, [0.4, 2.1, 5.8], [0.2, 1.5, 0], 47, 0.4, [0.4, 1.5, 0], [-0.08, 0, 0.1]);
sv(23, [0.3, 2.35, 5.2], [0.14, 1.36, -0.1], 46, 0.6, [0.4, 1.2, 0], [0.1, 0, -0.1]);
sv(24, [NM + 0.15, 1.35, 4.0], [NM + 0.08, 1.05, 0], 43, 0.8, [NM, 1.0, 0.2], [-0.1, 0, -0.1]);
sv(25, [NM + 0.2, 1.3, 4.1], [NM + 0.04, 0.98, 0], 43, 0.7, [NM, 0.9, 0.2], [-0.1, 0, -0.06]);
sv(26, [NM + 0.1, 1.35, 4.4], [NM, 1.15, 0], 45, 0.6, [NM, 1.0, 0.2], [0.08, 0, 0]);
sv(27, [CRA + 0.1, 1.9, 4.5], [CRA + 0.06, 1.2, -0.9], 46, 0.4, [CRA, 1.0, -1.0], [-0.12, 0, -0.1]);
sv(28, [CRA + 0.2, 1.45, 4.0], [CRA + 0.08, 1.02, 0], 43, 0.8, [CRA, 1.0, 0.1], [-0.1, 0, -0.06]);
sv(29, [NM + 0.2, 1.35, 4.4], [NM + 0.1, 1.05, 0], 43, 0.7, [NM, 1.0, 0.2], [0.35, 0, 0], );
sv(30, [YD + 0.1, 1.4, 4.2], [YD + 0.02, 1.05, 0], 43, 0.7, [YD, 1.0, 0.2], [-0.1, 0, -0.06]);
sv(31, [YD + 0.12, 0.95, 2.9], [YD + 0.0, 0.74, 0.3], 42, 1.5, [YD, 0.8, 0.3], [0.05, 0, -0.06]);
sv(32, [IM + 0.15, 1.55, 4.3], [IM, 1.3, -0.5], 45, 0.7, [IM, 1.2, -0.2], [-0.12, 0, -0.06]);
sv(33, [IM, 1.45, 3.1], [IM + 0.02, 1.28, 0.6], 43, 1.8, [IM, 1.38, 0.6], [0.04, 0, -0.1]);
sv(34, [BV + 0.3, 1.4, 4.4], [BV + 0.1, 1.1, 0], 44, 0.6, [BV, 1.0, 0.3], [0.2, 0, 0]);
sv(35, [BV + 0.1, 1.4, 4.0], [BV, 1.06, 0.1], 43, 0.8, [BV, 1.0, 0.2], [-0.1, 0, -0.08]);
sv(36, [OR - 0.1, 1.6, 2.6], [OR - 0.22, 1.28, -1.2], 45, 0.9, [OR - 0.2, 1.2, -1.1], [0.1, 0, -0.06]);
sv(37, [OR + 0.15, 1.3, 3.5], [OR + 0.12, 1.1, 0.2], 42, 1.1, [OR, 1.0, 0.3], [-0.06, 0, -0.1]);
export const camAt = (id: number, f: number): Cam => applyKick(runKeys(CAMS[id], f), f / FPS);
export const dofAt = (id: number, f: number) => {
  const L = DOF[id];
  let i = 0; while (i + 1 < L.length && f >= L[i + 1].f) i++;
  const d = L[i], p = L[Math.max(0, i - 1)];
  const k = d.dur ? glide((f - d.f) / d.dur) : 1;
  return { cInf: p.cInf + (d.cInf - p.cInf) * k, focus: d.focus };
};
