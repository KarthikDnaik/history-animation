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
sv(1, [-0.3, 1.5, 4.4], [-0.45, 1.25, 0], 52, 1.0, [0, 1.2, 0.3]);
sv(2, [0.35, 1.7, 2.6], [-0.3, 1.5, 0], 42, 2.4, [-0.4, 1.5, 0.2], [0.05, 0, -0.05]);
sv(3, [-1.3, 1.6, 2.7], [-1.3, 1.45, 0], 40, 2.6, [-1.3, 1.5, 0], [0.05, 0, -0.05]);
sv(4, [25, 3.4, 14], [22, 0.8, 0], 50, 0.8, [22, 0.8, 1]);
sv(5, [5, 1.4, 19], [5, 0.7, 8], 44, 1.6, [5, 0.8, 13.3]);
sv(6, [-8.2, 1.1, -3.0], [-5.2, 0.8, -8.0], 46, 1.2, [-4.6, 0.8, -7.5]);
sv(7, [2.8, 1.3, -6.8], [0.9, 0.9, -10.6], 44, 1.4, [1.4, 0.9, -10]);
sv(8, [3.6, 2.3, 5.6], [3.6, 0.5, -1.2], 50, 1.0, [2, 0.4, 0.5]);
sv(9, [0.8, 0.7, 4.5], [-8, 1.6, 0], 50, 0.8, [-8, 1.6, 0], [0.1, 0, 0.05]);
sv(10, [-17, 3.2, 11], [-24, 1.6, 0], 50, 0.7, [-24, 1.6, 0], [0.3, 0, -0.1]);
sv(11, [27.8, 0.75, 2.8], [26.5, 0.35, 1.0], 40, 2.4, [26.5, 0.35, 1.0], [0.04, 0, -0.04]);
sv(12, [37.5, 1.5, 15], [37.0, 1.2, 10], 42, 1.8, [36.6, 1.2, 10.6]);
sv(13, [41, 2.0, 17], [40, 1.1, 9.5], 48, 1.0, [40.4, 1.1, 10.5]);
sv(14, [42.2, 1.6, 14.5], [41.6, 1.1, 9], 44, 1.4, [41.5, 1.1, 9]);
sv(15, [39.5, 1.7, 15.5], [38.8, 1.0, 9.5], 46, 1.2, [38.6, 1.0, 10]);
sv(16, [4.6, 1.3, 2.2], [2.16, 1.0, 0], 46, 2.0, [2.16, 1.0, 0.3], [0.05, 0, -0.05]);
sv(17, [-0.5, 2.2, 5.2], [0.2, 1.1, 0], 50, 1.0, [0.3, 1.1, 0.2]);
sv(18, [-1.25, 1.5, 2.9], [-1.3, 1.4, 0], 42, 2.6, [-1.3, 1.45, 0], [0.04, 0, -0.04]);
sv(19, [1.5, 1.6, 2.7], [-0.6, 1.4, 0], 42, 2.0, [-0.6, 1.4, 0]);
sv(20, [0.3, 1.5, 4.2], [-0.4, 1.3, 0], 48, 1.4, [-0.6, 1.3, 0]);
sv(21, [-6.6, 1.2, 9.0], [-7, 0.9, 5], 42, 1.8, [-7, 0.9, 4.6]);
sv(22, [4.8, 1.4, 2.0], [2.3, 1.2, 0.2], 48, 1.8, [2.2, 1.2, 0.2]);
sv(23, [5.6, 1.3, 1.9], [2.6, 1.0, 0.6], 50, 1.2, [3.6, 1.0, 0.9]);
sv(24, [17.5, 2.6, 13], [16.3, 2.6, 4.5], 48, 0.9, [16, 2.6, 4]);
sv(25, [18.5, 0.8, 11.5], [18.2, 0.7, 6.5], 46, 1.4, [18.2, 0.7, 6.8]);
sv(26, [19, 0.5, 10], [16, 2.8, 4.5], 55, 0.8, [16.5, 1.5, 5.5]);
sv(27, [17.0, 5.0, 7.0], [16.0, 4.6, 4.1], 42, 2.2, [16.0, 4.6, 4.2], [0.04, 0, -0.04]);
sv(28, [17.5, 4.6, 10], [15.5, 4.8, 4.1], 46, 1.4, [15.8, 4.8, 4.2]);
sv(29, [16.8, 5.0, 6.6], [16.0, 4.7, 4.1], 40, 2.4, [16.0, 4.7, 4.2], [0.03, 0, -0.03]);
sv(30, [16.5, 4.6, 7.2], [16.15, 4.4, 4.2], 40, 2.4, [16.15, 4.4, 4.25], [0.03, 0, -0.03]);
sv(31, [20.5, 2.0, 13], [17.2, 2.5, 4.5], 52, 0.8, [17, 2.5, 4.8]);
sv(32, [0.8, 2.4, 5.0], [0.0, 0.6, 0.0], 48, 1.4, [0.0, 0.6, 0.2]);
sv(33, [1.2, 1.5, 3.5], [0.9, 1.2, -0.8], 42, 1.8, [0.8, 1.2, -0.4]);
sv(34, [1.62, 1.45, -0.7], [1.6, 0.8, -1.2], 40, 3.0, [1.6, 0.8, -1.2], [0.02, 0, -0.02]);
sv(35, [0.5, 1.5, 4.6], [0.2, 1.2, -0.8], 48, 1.2, [-0.6, 1.2, -1.0]);
sv(36, [2.25, 1.35, 0.85], [2.1, 0.93, 0.25], 40, 3.0, [2.1, 0.93, 0.3], [0.02, 0, -0.02]);
sv(37, [2.2, 1.55, 0.62], [2.2, 0.91, 0.36], 40, 3.0, [2.2, 0.91, 0.36], [0.0, 0, -0.03]);
sv(38, [-1.0, 1.4, 1.6], [-1.1, 1.2, -1.2], 36, 2.2, [-1.1, 1.2, -1.2], [0.03, 0, -0.04]);
export const camAt = (id: number, f: number): Cam => applyKick(runKeys(CAMS[id], f), f / FPS);
export const dofAt = (id: number, f: number) => {
  const L = DOF[id];
  let i = 0; while (i + 1 < L.length && f >= L[i + 1].f) i++;
  const d = L[i], p = L[Math.max(0, i - 1)];
  const k = d.dur ? glide((f - d.f) / d.dur) : 1;
  return { cInf: p.cInf + (d.cInf - p.cInf) * k, focus: d.focus };
};
