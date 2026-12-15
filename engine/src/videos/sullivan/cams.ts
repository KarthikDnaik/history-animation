// Camera keys and lens blur per shot for the Cher Ami short (9:16) (cameras mostly on +z looking -z: +x = screen right).
// v2 "RicksClips pacing": 2-5 setups per line, hard cuts on words, every setup pushes in fast AND orbits the subject
// (parallax), low / dutch angles, big subjects.
import { tcam } from "./theatre";
import { SHOTS, Key, Shot, V3, fr, runKeys, pushK, applyKick, KICKS, Cam, glide, FPS, at, atN } from "./story";
import { truckX } from "./sets";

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
const sv = (id: number, pos: V3, look: V3, fov: number, cInf: number, focus: V3, d: V3 = [0.12, 0, -0.1]) =>
  seq(id, [[S(id), still(id, pos, look, fov, { pos: nudge(pos, d) }), cInf, focus]]);
// PARK: road along x (z +-2.6), cliff edge x 18, tower (-31,0,-11), pond (-64,0,0) r 6 with Roy at (-64.55,.12,-6.7) and the
// bear at x -62.95. YARD: house z -6.5, pole (3,0,-4.2), laundry (-7,0,-1.6). STATION: desk (0,.78,-1.1), sink (5.3,.92,-1.85).
/** tracking setup: camera keeps its offset to a moving x */
const trk = (id: number, fx: (t: number) => number, off: V3, look: V3, fov: number, cInf: number, dz = -0.2) =>
  seq(id, [[S(id), (f: number): Shot => { const x = fx(f / FPS), u = Math.max(0, (f - S(id)) / FPS); return { pos: [x + off[0] + 0.1 * u, off[1], off[2] + dz * u], look: [x + look[0], look[1], look[2]], fov, roll: 0 }; }, cInf, (f: number): V3 => [fx(f / FPS), 1.2, 0.4]]]);
const TX = (id: number) => (t: number) => truckX(t, id) ?? 0;
sv(1, [0.55, 1.2, 5.5], [0.1, 1.62, 0], 44, 0.9, [0, 1.2, 0.3], [-0.1, 0, -0.25]);
sv(2, [0.35, 1.5, 2.0], [0.72, 1.42, -3.1], 46, 1.2, [0.8, 1.4, -3.0], [0.12, 0, -0.1]);
sv(3, [-0.35, 1.6, 3.7], [0, 1.45, 0.3], 40, 1.8, [0, 1.4, 0.3], [0.1, 0, -0.1]);
trk(4, TX(4), [1.6, 1.5, 7.6], [0.15, 1.55, 0.4], 42, 1.0);
trk(5, TX(5), [1.1, 1.75, 3.9], [0.15, 1.45, 0.4], 40, 1.8, -0.08);
trk(6, TX(6), [-5.2, 2.6, 6.2], [1.2, 1.1, 0], 46, 0.8, 0);
seq(7, [[S(7), still(7, [22.6, 1.7, 5.8], [17.2, 0.75, 0.3], 46, { pos: [22.3, 1.6, 5.7] }), 0.9, [17, 1, 0.6]]]);
sv(8, [0.9, 1.6, 3.9], [1.5, 1.95, -2.8], 50, 0.8, [1.2, 1.4, -2.2], [0.1, 0, -0.1]);
sv(9, [0.2, 1.25, 1.7], [1.25, 1.25, -2.4], 46, 1.3, [0.9, 0.9, -2.2], [0.1, 0, -0.08]);
seq(10, [[S(10), still(10, [13.6, 1.9, 4.4], [16.9, 1.35, -0.6], 46, { pos: [13.9, 1.9, 4.2] }), 0.35, [16.3, 1.3, -0.4]],
  [W(5, "ranger"), still(10, [15.0, 1.5, 3.4], [16.35, 1.4, -0.4], 42, { pos: [15.1, 1.5, 3.3] }), 0.8, [16.3, 1.3, -0.4]]]);
sv(11, [-3.05, 1.6, 0.2], [-3.2, 1.6, -2.2], 40, 1.2, [-3.2, 1.6, -2.2], [0.08, 0, -0.14]);
sv(12, [-29.6, 1.0, 3.6], [-30.5, 4.3, -8], 60, 0.6, [-30.3, 2, -5], [-0.2, 0, -0.1]);
sv(13, [-29.7, 0.85, 0.0], [-29.35, 0.27, -2.2], 38, 3.0, [-29.4, 0.35, -2.2], [0.06, 0, -0.04]);
sv(14, [0.35, 1.55, 2.9], [0.3, 1.5, -1.4], 46, 1.0, [0.1, 1.4, -1.35], [0.12, 0, -0.1]);
sv(15, [2.4, 1.6, 3.2], [2.3, 1.45, -1.2], 46, 1.0, [2.2, 1.4, -0.9], [0.2, 0, -0.1]);
seq(16, [[S(16), still(16, [5.1, 1.6, 2.1], [4.95, 1.25, -1.8], 46, { pos: [5.15, 1.6, 2.0] }), 1.0, [5, 1.2, -1.5]],
  [W(8, "fit"), still(16, [5.35, 1.55, 0.75], [5.15, 1.28, -1.7], 44, { pos: [5.3, 1.55, 0.7] }), 1.8, [5.1, 1.2, -1.5]]]);
trk(17, (t) => -7.2 + 0.75 * (t - S(17) / FPS), [0.3, 1.3, 5.2], [0.14, 1.25, 0.4], 42, 1.0, -0.06);
sv(18, [-4.4, 0.75, 2.9], [-4.5, 0.5, 0.6], 36, 2.8, [-4.5, 0.5, 0.6], [0.06, 0, -0.08]);
trk(19, TX(19), [3.2, 1.5, 9.4], [-0.9, 1.75, 0.2], 46, 0.8);
sv(20, [-11.1, 1.35, 6.4], [-12.4, 1.45, 1.5], 44, 1.0, [-12.1, 1.3, 2.0], [0.1, 0, -0.15]);
sv(21, [-12.5, 1.1, 7.2], [-12.0, 1.9, 1.6], 46, 0.9, [-12.1, 1.5, 2.0], [0.1, 0, -0.15]);
sv(22, [-11.4, 1.5, 7.4], [-11.45, 1.75, 2.0], 44, 1.1, [-11.8, 1.4, 2.2], [0.1, 0, -0.1]);
sv(23, [-10.0, 0.85, 4.9], [-10.2, 0.3, 2.6], 38, 2.8, [-10.2, 0.4, 2.6], [0.06, 0, -0.06]);
sv(24, [-7.8, 1.55, 5.9], [-7.95, 1.2, -0.4], 46, 1.0, [-8, 1.2, 0.2], [0.1, 0, -0.1]);
sv(25, [12.2, 2.0, 4.0], [17.0, 1.8, -0.3], 48, 0.3, [16, 1.4, 0.4], [0.1, 0, -0.05]);
sv(26, [15.0, 1.5, 5.1], [15.85, 1.4, 0.5], 46, 0.9, [15.8, 1.3, 0.5], [0.1, 0, -0.1]);
trk(27, (t) => -24 + 2.6 * (t - S(27) / FPS), [1.0, 1.15, 6.6], [-0.1, 1.75, 0.2], 44, 1.0);
trk(28, (t) => -17 + 2.6 * Math.min(t - S(28) / FPS, Math.max(0, at(13, "hit") - 0.1 - S(28) / FPS)), [0.5, 1.2, 5.6], [0, 1.85, 0.2], 46, 1.0);
sv(29, [-6.7, 1.6, 3.4], [-6.85, 1.5, -1.7], 48, 1.0, [-7, 1.3, -1.6], [0.1, 0, -0.12]);
sv(30, [-6.9, 1.5, 2.9], [-6.9, 1.35, -1.6], 46, 1.2, [-6.9, 1.3, -1.6], [0.08, 0, -0.08]);
sv(31, [-63.6, 1.35, -1.4], [-63.95, 1.35, -6.7], 46, 1.0, [-64.4, 1, -6.7], [0.1, 0, -0.12]);
sv(32, [-64.1, 1.15, -3.5], [-64.5, 1.05, -6.7], 40, 1.8, [-64.5, 1, -6.7], [0.06, 0, -0.06]);
sv(33, [-63.4, 1.35, -1.6], [-63.6, 1.2, -6.7], 46, 1.0, [-63.8, 1, -6.6], [0.1, 0, -0.1]);
sv(34, [-63.5, 1.35, -2.9], [-63.2, 1.15, -6.6], 44, 1.4, [-63, 1.1, -6.5], [0.06, 0, -0.06]);
sv(35, [-63.5, 1.5, -1.5], [-63.55, 1.3, -6.5], 46, 1.0, [-63.7, 1.3, -6.5], [0.04, 0, -0.1]);
sv(36, [-11.8, 1.6, 1.5], [-12.0, 1.5, -3.25], 41, 1.2, [-12, 1.6, -3.2], [0.08, 0, -0.14]);
sv(37, [0.55, 1.2, 5.5], [0.1, 1.62, 0], 44, 0.9, [0, 1.2, 0.3], [0, 0, -0.2]);
export const camAt = (id: number, f: number): Cam => applyKick(runKeys(CAMS[id], f), f / FPS);
export const dofAt = (id: number, f: number) => {
  const L = DOF[id];
  let i = 0; while (i + 1 < L.length && f >= L[i + 1].f) i++;
  const d = L[i], p = L[Math.max(0, i - 1)];
  const k = d.dur ? glide((f - d.f) / d.dur) : 1;
  return { cInf: p.cInf + (d.cInf - p.cInf) * k, focus: d.focus };
};
