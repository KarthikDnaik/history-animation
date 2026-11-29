// Camera keys and lens blur per shot for the Tirpitz short (9:16) (cameras mostly on +z looking -z: +x = screen right).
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
// geography (sets.ts): DECK the ship along x (bow +x), deck y 1.6; the ceremony crate at CER (-6.5, 1.6, 0) with the cat
// on it (y 2.2) facing -z, the admiral at (-5.5, 1.6, -0.5), the crew ranks at z 1.6 / 2.7 facing -z, so cameras sit on
// the -z side. DOCK gangway GANG0 (-3, 0.9, 6) -> GANG1 (-3, 2.1, 2.7). CABIN bunk BUNK (0.6, 0.62, -0.8), blast wall x -2.4,
// chart CHART (-1, 1.55, -1.47). HOLD rats run +x along z -1.2..1, ration crate RATC (1.2, 0, 0.9), tally TALLY (-1.6, 1.5,
// -1.93), the giant rat at (1.6, 0, 0.3); the post room desk MAILD (14, 0, 0).
// Camera rule (learned 2026-11-23): the camera moves only on a story event. Gentle push / pan / pull (0.6-1.5 s,
// ease-in-out) for transitions; a fast push (~0.28 s, ease-out) only for a reveal or a key number, then pull out or pan.
const HOOK_POS: V3 = [-6.9, 3.0, -3.6], HOOK_LOOK: V3 = [-6.45, 2.62, 0.4];
const HOOK = (f0: number) => STILL(HOOK_POS, HOOK_LOOK, f0, 50);
const L = (line: number, w: string, n = 0) => (n ? atN(line, w, n) : at(line, w));
const r = (id: number, t: number) => t - S(id) / FPS;
type TK = Parameters<typeof tcam>[2][number];
const tc = (id: number, keys: TK[], name = "") => tcam("s" + id + name, S(id), keys);
const sh = (id: number) => r(id, SHOTS[id - 1].b / FPS);
/** two-key gentle drift: from a to b over the shot */
const two = (id: number, p0: V3, l0: V3, p1: V3, l1: V3, fov0 = 46, fov1 = fov0, cInf = 2, focus?: V3) =>
  seq(id, [[S(id), tc(id, [{ t: 0, pos: p0, look: l0, fov: fov0 }, { t: sh(id) + 0.6, pos: p1, look: l1, fov: fov1, ease: "io" }]), cInf, focus ?? l0]]);
void CR; void D; void W;

seq(1, [[S(1), HOOK(S(1)), 2, [-6.5, 2.5, 0]]]);
two(2, [-0.9, 0.95, 11.6], [-2.2, 0.55, 6.4], [-1.0, 0.85, 12.2], [-2.2, 0.5, 6.9], 46, 46, 1.5, [-2.2, 0.2, 7.5]);
seq(3, [[S(3), tc(3, [
  { t: 0, pos: [-5.6, 2.95, -3.1], look: [-6.4, 2.55, 0.2], fov: 48 },
  { t: r(3, L(0, "cross")) - 0.05, pos: [-5.7, 2.9, -2.8], look: [-6.4, 2.55, 0.2], fov: 48, ease: "io" },
  { t: r(3, L(0, "cross")) + 0.28, pos: [-6.0, 2.85, -2.25], look: [-6.5, 2.5, 0.0], fov: 46, ease: "out" },
  { t: sh(3) + 1, pos: [-5.9, 2.9, -2.6], look: [-6.5, 2.5, 0.1], fov: 47, ease: "io" },
]), 2, [-6.5, 2.5, 0]]]);
two(4, [1.7, 1.55, 3.3], [0.0, 0.7, -0.7], [1.4, 1.45, 3.0], [-0.1, 0.75, -0.8], 50, 50, 2, [0.4, 0.4, 0.1]);
seq(5, [[S(5), tc(5, [
  { t: 0, pos: [0.5, 1.3, 3.7], look: [1.3, 1.0, -0.5], fov: 56 },
  { t: r(5, L(1, "dinner")) + 0.05, pos: [0.5, 1.28, 3.6], look: [1.3, 1.0, -0.5], fov: 56, ease: "io" },
  { t: r(5, L(1, "dinner")) + 0.33, pos: [0.7, 1.2, 3.0], look: [1.3, 1.05, -0.6], fov: 54, ease: "out" },
  { t: sh(5) + 1, pos: [0.65, 1.22, 3.2], look: [1.3, 1.0, -0.6], fov: 55, ease: "io" },
]), 2, [1.0, 0.6, 0]]]);
two(6, [56, 15, 62], [10, 1, 6], [52, 14, 58], [8, 1, 4], 46, 46, 0.5);
two(7, [-0.6, 1.4, 1.35], [-0.6, 1.33, -1.49], [-0.55, 1.4, 1.2], [-0.6, 1.33, -1.49], 50, 50, 0);
two(8, [25, 7.5, 33], [1, 3.2, 0], [23, 7.0, 31], [2, 3.0, 1], 44, 44, 0.8);
two(9, [15.5, 2.7, 24.5], [9.6, 0.9, 15.4], [16.2, 2.6, 26.2], [10.4, 0.9, 17.4], 46, 46, 1.2, [9.6, 0.6, 15.4]);
seq(10, [[S(10), tc(10, [
  { t: 0, pos: [-9.9, 1.55, 3.7], look: [-7.5, 0.75, 1.15], fov: 44 },
  { t: sh(10) + 1, pos: [-9.7, 1.5, 3.5], look: [-7.5, 0.75, 1.15], fov: 42, ease: "io" },
]), 2, [-7.5, 0.6, 1.1]]]);
two(11, [1.8, 3.0, -7.2], [0.2, 2.55, -2.0], [1.6, 2.95, -6.8], [0.1, 2.55, -2.0], 46, 46, 2, [0.5, 2.9, -2.0]);
two(12, [10.5, 0.45, 23.2], [10, 0.15, 19.5], [10.4, 0.42, 23.6], [10, 0.12, 20.0], 46, 46, 1.5, [10, 0.1, 19.8]);
two(13, [19.5, 2.7, 22.5], [11.8, 1.2, 30], [18.5, 2.4, 22.0], [11.6, 0.9, 29.6], 46, 46, 1.2, [12, 0.8, 30]);
two(14, [13.9, 0.45, 26.2], [12.3, 0.4, 29.2], [13.7, 0.42, 26.5], [12.3, 0.4, 29.2], 46, 46, 2, [12.3, 0.4, 29.2]);
two(15, [-1.2, 2.65, -4.8], [-2.0, 2.0, -1.4], [-1.4, 2.6, -4.5], [-2.0, 2.0, -1.4], 48, 48, 2, [-2, 1.9, -1.6]);
seq(16, [[S(16), tc(16, [
  { t: 0, pos: [-9.0, 2.8, -5.6], look: [-8.9, 2.1, -0.6], fov: 46 },
  { t: r(16, L(7, "admiral")) - 0.05, pos: [-9.0, 2.8, -5.4], look: [-8.9, 2.1, -0.6], fov: 46, ease: "io" },
  { t: r(16, L(7, "admiral")) + 0.7, pos: [-8.85, 2.8, -5.3], look: [-8.8, 2.15, -1.0], fov: 46, ease: "io" },
  { t: sh(16) + 1, pos: [-8.85, 2.8, -5.2], look: [-8.8, 2.15, -1.0], fov: 46, ease: "lin" },
]), 2, [-9.0, 2.2, -1]]]);
seq(17, [[S(17), tc(17, [
  { t: 0, pos: [-4.9, 3.4, -4.8], look: [-6.4, 2.65, 0.8], fov: 50 },
  { t: r(17, L(8, "iron")) - 0.05, pos: [-5.0, 3.3, -4.4], look: [-6.4, 2.65, 0.8], fov: 50, ease: "io" },
  { t: r(17, L(8, "iron")) + 0.28, pos: [-5.5, 3.05, -2.9], look: [-6.3, 2.6, 0.2], fov: 48, ease: "out" },
  { t: sh(17) + 1, pos: [-5.3, 3.15, -3.4], look: [-6.3, 2.65, 0.3], fov: 49, ease: "io" },
]), 2, [-6.5, 2.5, 0]]]);
two(18, [-9.4, 2.8, -5.6], [-9.2, 2.55, -0.8], [-8.4, 2.8, -5.5], [-8.3, 2.6, -0.8], 50, 50, 2, [-9.5, 2, -1.2]);
two(19, [-0.4, 3.7, 6.0], [-0.7, 1.4, -1.2], [-0.5, 3.6, 5.6], [-0.8, 1.45, -1.3], 48, 48, 2, [-0.5, 1.6, -1.2]);
two(20, [13.5, 1.9, 3.4], [14.0, 1.3, -1.0], [13.6, 1.85, 3.0], [14.0, 1.32, -1.0], 46, 46, 2, [14, 1.4, -1.2]);
seq(21, [
  [S(21), tc(21, [
    { t: 0, pos: [-6.0, 2.8, -2.2], look: [-6.5, 2.5, 0.2], fov: 46 },
    { t: sh(21) + 1, pos: [-5.8, 2.95, -2.9], look: [-6.5, 2.5, 0.3], fov: 48, ease: "io" },
  ]), 2, [-6.5, 2.5, 0]],
  [W(12, "snacks"), HOOK(W(12, "snacks")), 2, [-6.5, 2.5, 0]],
]);
KICKS.push([at(3, "blew"), 0.06], [at(6, "dived") + 0.45, 0.03]);

for (const id in CAMS) for (const k of CAMS[id]) if (k.cut) CUTS.push(k.f);

export const camAt = (id: number, f: number): Cam => applyKick(runKeys(CAMS[id], f), f / FPS);
export const dofAt = (id: number, f: number) => {
  const L = DOF[id];
  let i = 0; while (i + 1 < L.length && f >= L[i + 1].f) i++;
  const d = L[i], p = L[Math.max(0, i - 1)];
  const k = d.dur ? glide((f - d.f) / d.dur) : 1;
  return { cInf: p.cInf + (d.cInf - p.cInf) * k, focus: d.focus };
};
