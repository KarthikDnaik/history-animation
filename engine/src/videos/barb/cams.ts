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
const sv = (id: number, pos: V3, look: V3, fov: number, cInf: number, focus: V3, d: V3 = [0.12, 0, -0.1]) =>
  seq(id, [[S(id), still(id, pos, look, fov, { pos: nudge(pos, d) }), cInf, focus]]);
// RIVER: hero capybara on the bank (0,0,0.6), swimmers ~(0.6,-0.42,-3.2), water edge z -1.6, chapel (-9,0,-0.5), stall (7.5,0,2.5).
// MISSION: table top (0,0.78,-0.7), monks behind it at z -1.45, letter (1.05,0.79,-0.45). ROME: desk (0.4,0.78,-1.0), doc (0.35,0.79,-0.85).
// FRONT: German parapet face z -8 (men at z -9, trees on top y 1.05), British face z +8 (men at z +9); pitch around the origin;
// barber stool BARB (1.2,0,-1.2), tin TIN (-0.25,0.6,-0.9). HQ: desk z -1.3 (top 0.78), general (0,0,-2), order (0.25,0.8,-1.05).
// COAST: track along x at z 0 (rails y ~1.2), sea +z, the Barb SUBC (14, 0, 30) bridge y 4, charge at x 0 z ~1.
// SUBINT: periscope at (0, 0, -0.4), curved wall behind at z ~-1.8.
const SX = 14, SZ = 30, BY = 4.0, E = 0.8;
sv(1, [22, 9, 52], [1, 4, 1], 46, 0.5, [1, 4, 1], [-0.6, 0, 0]);
sv(2, [8, 3, 16], [2, 4.5, 1], 46, 0.8, [2, 4, 1], [0.2, 0.1, 0]);
sv(3, [SX + 0.2, BY + 1.35, SZ + 4.6], [SX - 0.5, BY + 1.0, SZ], 42, 1.4, [SX - 0.5, BY + 1, SZ], [0.15, 0, 0]);
seq(4, [[S(4), still(4, [2.6, E + 0.6, 3.4], [-1, E + 0.7, 0], 40, { pos: [2.7, E + 0.6, 3.35] }), 1.6, [-0.5, E + 0.6, 0.2]],
  [W(1, "dry"), still(4, [-4, 1.3, 6.5], [0, 1.5, 0], 44, { pos: [-3.8, 1.3, 6.4] }), 1.0, [0, 1.4, 0.5]]]);
sv(5, [10.5, 2.4, 27.5], [5.5, 0.6, 16.5], 44, 1.0, [5.5, 0.6, 17], [0.3, 0, 0]);
sv(6, [5.4, 1.4, 20.6], [4.5, 0.3, 17.4], 38, 2.6, [4.5, 0.3, 17.5], [0.05, 0, -0.1]);
seq(7, [[S(7), still(7, [SX + 1.1, BY + 1.3, SZ + 4.6], [SX + 0.5, BY + 1.25, SZ], 44, { pos: [SX + 1.2, BY + 1.3, SZ + 4.55] }), 1.4, [SX + 0.2, BY + 1.1, SZ]],
  [W(3, "walk"), still(7, [SX - 0.6, BY + 1.1, SZ + 3.4], [SX + 0.5, BY + 1.3, SZ], 40, { pos: [SX - 0.55, BY + 1.1, SZ + 3.35] }), 1.6, [SX + 0.2, BY + 1.2, SZ]]]);
sv(8, [6.2, 1.5, 22.6], [5.1, 0.85, 18.6], 38, 2.0, [5.1, 0.9, 18.6], [0.04, 0, -0.06]);
sv(9, [42, 7, 60], [12, 2.6, 30], 44, 0.5, [12, 2.6, 30], [-0.5, 0, 0]);
seq(10, [[S(10), still(10, [0.35, 1.5, 2.6], [0, 1.3, -0.4], 46, { pos: [0.45, 1.5, 2.5] }), 1.2, [0, 1.3, -0.4]],
  [W(4, "japan"), still(10, [-1.5, 1.5, 2.9], [0.1, 1.35, -0.3], 42, { pos: [-1.45, 1.5, 2.85] }), 1.6, [0, 1.4, -0.1]]]);
sv(11, [0, 1.6, 3.2], [0, 1.6, 1.2], 40, 0.0, [0, 1.6, 1.2], [0, 0, -0.05]);
sv(12, [27, 9, 50], [2, 4, 4], 46, 0.5, [2, 4, 10], [-0.4, 0, 0]);
sv(13, [4, 3.2, 8], [2, 3.2, -20], 46, 0.6, [2, 3, -18], [0.25, 0, 0]);
sv(14, [SX - 0.2, BY + 1.3, SZ + 4.2], [SX - 0.6, BY + 1.15, SZ], 42, 1.4, [SX - 0.6, BY + 1.1, SZ], [0.1, 0, 0]);
sv(15, [8.6, 1.5, 22], [2.5, 1.9, 0], 44, 0.9, [6, 2.3, 16], [0.15, 0, 0]);
sv(16, [3.2, 1.45, 10.6], [2.1, 0.6, 5.8], 44, 1.4, [2.1, 0.6, 5.8], [0.12, 0, 0]);
sv(17, [0.9, 1.5, 2.9], [0.65, 1.4, -0.5], 46, 1.2, [0.7, 1.4, -0.5]);
sv(18, [0.9, E + 0.55, 2.0], [0, E + 0.3, 0.75], 36, 3.0, [0, E + 0.3, 0.75], [0.04, 0, -0.03]);
sv(19, [1.5, E + 0.75, 3.1], [0, E + 0.5, 0.8], 40, 2.6, [0, E + 0.5, 0.85], [0.05, 0, -0.03]);
sv(20, [4.2, 1.5, 9.2], [0, 0.9, 1.5], 46, 1.0, [0, 0.9, 2], [0.2, 0, 0]);
sv(21, [1.7, E + 1.1, 4.3], [0.2, E + 0.3, 1.2], 42, 1.8, [0.2, E + 0.3, 1.4], [0.06, 0, -0.04]);
sv(22, [3.2, 1.7, 5.2], [-20, 2.0, 0], 40, 1.0, [0, 1.6, 2], [0.06, 0, 0]);
sv(23, [2, 0.9, 7.8], [0, 1.6, 0], 50, 0.9, [0, 1.2, 3], [0.1, 0, 0]);
sv(24, [0.8, E + 0.7, 3.0], [0, E + 0.15, 1.3], 36, 3.0, [0, E + 0.15, 1.3], [0.04, 0, -0.03]);
sv(25, [0.2, 1.4, 1.8], [0, 0.85, -4], 44, 1.6, [0, 0.9, -3.9], [0.08, 0, 0]);
sv(26, [0.9, E + 0.6, 2.3], [0.05, E + 0.3, 0.8], 36, 3.0, [0.05, E + 0.3, 0.8], [0.03, 0, -0.02]);
sv(27, [8.2, 1.7, 14.5], [2, 0.8, 6], 46, 1.0, [2, 0.8, 6.5], [0.2, 0, 0]);
sv(28, [12, 1.3, 27.5], [2, 1.4, 6], 46, 1.0, [6, 0.6, 18], [0.2, 0, 0]);
sv(29, [1.5, E + 0.75, 3.1], [0, E + 0.5, 0.8], 40, 2.6, [0, E + 0.5, 0.85], [0.05, 0, -0.03]);
sv(30, [6, 2.5, 16.5], [0.5, 5, 0], 50, 0.8, [1, 4, 1], [0.2, 0, 0]);
sv(31, [14, 1.1, 30], [2, 6, 0], 50, 0.8, [3, 4, 1], [0.15, 0, 0]);
sv(32, [-2, 3.5, 14], [-10, 1.6, 2], 46, 1.0, [-10, 1.5, 2], [0.2, 0, 0]);
sv(33, [-9.5, 2.6, 9.5], [-11.5, 2.5, 3.6], 40, 1.8, [-11.5, 2.5, 3.8], [0.05, 0, 0]);
seq(34, [[S(34), still(34, [SX - 0.9, BY + 1.45, SZ + 4.2], [SX - 0.4, BY + 1.05, SZ], 42, { pos: [SX - 1.0, BY + 1.45, SZ + 4.15] }), 1.4, [SX - 0.4, BY + 1, SZ]],
  [W(15, "home"), still(34, [SX + 2.5, BY + 2.4, SZ + 7.5], [SX - 1, BY + 1.0, SZ - 2], 44, { pos: [SX + 2.3, BY + 2.4, SZ + 7.4] }), 0.9, [SX - 0.5, BY + 1, SZ]]]);
sv(35, [27, 8.5, 57], [2, 4.2, 2], 48, 0.5, [2, 4, 2], [-0.5, 0, 0.3]);
export const camAt = (id: number, f: number): Cam => applyKick(runKeys(CAMS[id], f), f / FPS);
export const dofAt = (id: number, f: number) => {
  const L = DOF[id];
  let i = 0; while (i + 1 < L.length && f >= L[i + 1].f) i++;
  const d = L[i], p = L[Math.max(0, i - 1)];
  const k = d.dur ? glide((f - d.f) / d.dur) : 1;
  return { cInf: p.cInf + (d.cInf - p.cInf) * k, focus: d.focus };
};
