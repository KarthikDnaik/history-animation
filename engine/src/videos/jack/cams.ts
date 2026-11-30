// Camera setups per shot for the Jack short (9:16). 2026-11-30 reference editing: hard cuts about every 2 s on sentence
// starts (wide -> closer cut of the same action), mostly locked camera with a slow drift / push, object close-ups between
// character shots. Cameras mostly on +z looking -z (+x = screen right).
import { SHOTS, Key, Shot, V3, fr, runKeys, applyKick, KICKS, Cam, glide, FPS, at, atN } from "./story";
import { CAR1, CAR2, PWIN, LX, LEVZ, CABY, SIG, BENCH, MKT, DESK, TF, BOARD, CASE, MIST, CAL } from "./sets";

const S = (id: number) => SHOTS[id - 1].a;
/** cut frame for a narration word: 2 f before its onset */
const W = (line: number, word: string, n = 0) => fr(n ? atN(line, word, n) : at(line, word)) - 2;
type DKey = { f: number; dur?: number; cInf: number; focus?: (f: number) => V3 };
const CAMS: Record<number, Key[]> = {}, DOF: Record<number, DKey[]> = {};
type P = V3 | ((f: number) => V3);
const val = (p: P, f: number) => (typeof p === "function" ? p(f) : p);
/** a near-locked setup: slow push toward look (push = fraction of the distance over 4 s) plus a lateral drift */
const DR = (pos: P, look: P, f0: number, fov = 46, push = 0.06, drift: V3 = [0.12, 0, 0]) => (f: number): Shot => {
  const u = glide(Math.min(1, (f - f0) / 120)) * 0.6 + 0.4 * Math.min(1, (f - f0) / 120), L = val(look, f), P0 = val(pos, f), k = 1 - push * u;
  return { pos: [L[0] + (P0[0] - L[0]) * k + drift[0] * u, L[1] + (P0[1] - L[1]) * k + drift[1] * u, L[2] + (P0[2] - L[2]) * k + drift[2] * u], look: L, fov, roll: 0 };
};
type Setup = [number, (f: number) => Shot, number, P?];
const seq = (id: number, list: Setup[]) => {
  CAMS[id] = list.map(([f, s], i) => (i ? { f, cut: true, s } : { f, s }));
  DOF[id] = list.map(([f, , cInf, fp]) => ({ f, cInf, focus: fp ? (g: number) => val(fp, g) : undefined }));
};
export const fgAt = (_id: number, _f: number) => 0;
export const CUTS: number[] = [];
const t_ = (f: number) => f / FPS;
const T0 = (id: number) => S(id) / FPS;
const trainX = (t: number, tc: number, xc: number, v: number) => xc + v * (t - tc);

// the hook / loop frame: inside the box, Jack behind the lever frame facing us, the window and the line behind him
const HOOK_POS: V3 = [0.8, 2.05, 1.75], HOOK_LOOK: V3 = [0.2, 1.1, -1.3];
const HOOK = (f0: number) => DR(HOOK_POS, HOOK_LOOK, f0, 48, 0, [0, 0, 0]);
const JK: V3 = [LX(4) + 0.02, 1.0, LEVZ - 0.66];

seq(1, [[S(1), HOOK(S(1)), 1.2, JK]]);
seq(2, [[S(2), DR([7.5, 2.0, 8.5], [0.5, 2.8, -3], S(2), 46, 0.05), 0.6, [0, 3, -3]]]);
seq(3, [[S(3), DR([0.35, 1.45, 2.0], [2.5, 1.3, 0.35], S(3), 46, 0.08), 1.5, [2.4, 1.2, 0.5]]]);
seq(4, [
  [S(4), DR([0.4, 1.3, 3.4], [0.1, 1.25, -2.2], S(4), 46, 0.06), 1.2, [0.1, 1.2, -1.9]],
  [W(1, "jumper"), DR([1.2, 1.45, 1.7], [0.3, 1.35, -2.3], W(1, "jumper"), 44, 0.05, [-0.1, 0, 0]), 1.5, [0.1, 1.4, -1.9]],
]);
{ const X5 = (f: number) => trainX(t_(f), T0(5), -2, 4.5) + (CAR1[0] + CAR2[1]) / 2, tj = W(2, "jumping") - 10;
  seq(5, [
    [S(5), DR((f) => [X5(f) + 2.2 * (t_(f) - t_(tj + 10)) + 1.0, 4.4, 9], (f) => [X5(f) + 2.2 * (t_(f) - t_(tj + 10)) + 0.6, 3.5, 0], S(5), 44, 0.04), 0.6, (f) => [X5(f) + 2.2 * (t_(f) - t_(tj + 10)), 3.6, 0]],
    [tj, DR((f) => [X5(f) + 2.2 * (t_(f) - t_(tj + 10)) + 2.0, 3.0, 6.2], (f) => [X5(f) + 2.2 * (t_(f) - t_(tj + 10)), 4.15, 0], tj, 48, 0.04), 1.0, (f) => [X5(f) + 2.2 * (t_(f) - t_(tj + 10)), 3.8, 0]],
  ]); }
{ const X6 = (f: number) => trainX(t_(f), T0(6), 3, 4.5) + (CAR1[0] + CAR2[1]) / 2;
  seq(6, [[S(6), DR((f) => [X6(f) + 0.3, 3.5, 6.8], (f) => [X6(f) - 0.3, 2.9, 0], S(6), 50, 0.05), 0.8, (f) => [X6(f), 3.0, 0]]]); }
seq(7, [[S(7), DR([BENCH[0] + 0.9, 2.1, 2.3], [BENCH[0] + 0.1, 1.55, BENCH[2]], S(7), 42, 0.1), 1.5, [BENCH[0], 1.6, BENCH[2]]]]);
{ const OX = (f: number) => -4.5 + 0.9 * (t_(f) - T0(8));
  seq(8, [
    [S(8), DR([0.2, 2.5, 9.0], [-1.8, 1.6, -1.2], S(8), 46, 0.05), 0.8, [-2, 1.4, 0]],
    [W(4, "baboon"), DR((f) => [OX(f) + 2.3, 1.0, 4.4], (f) => [OX(f) + 1.3, 0.75, 1.45], W(4, "baboon"), 44, 0.03), 1.4, (f) => [OX(f) + 1.4, 0.7, 1.45]],
    [W(4, "ox"), DR([8.0, 1.9, 7.8], [2.6, 1.15, 1.6], W(4, "ox"), 46, 0.05), 0.8, [4.6, 1.3, 2.6]],
  ]); }
seq(9, [[S(9), DR([1.25, 2.05, 2.7], [1.0, 1.95, -1.0], S(9), 44, 0.1), 1.5, [1.0, 2.2, -1.0]]]);
{ const TX = (f: number) => -9 + 1.5 * (t_(f) - T0(10));
  seq(10, [
    [S(10), DR((f) => [TX(f) + 1.2, 1.7, 6.5], (f) => [TX(f) - 0.1, 0.9, 0], S(10), 46, 0.04), 0.8, (f) => [TX(f), 0.9, 0]],
    [W(6, "little"), DR((f) => [TX(f) + 0.2, 0.7, 2.6], (f) => [TX(f) - 0.9, 0.85, 0], W(6, "little"), 46, 0.03), 1.4, (f) => [TX(f), 0.8, 0]],
  ]); }
seq(11, [
  [S(11), DR([0.4, 1.6, 3.2], [0.3, 1.0, -0.6], S(11), 54, 0.06), 1.2, [0.3, 1.1, -1.3]],
  [W(7, "signal"), DR([1.4, 0.95, 1.7], [0.55, 0.95, -0.8], W(7, "signal"), 44, 0.05), 1.5, [1.9, 0.6, -0.1]],
]);
seq(12, [[S(12), DR([6.5, 1.1, 3.8], [-4, 2.1, 0], S(12), 44, 0.04), 0.7, [-3, 2, 0]]]);
seq(13, [[S(13), DR([0.8, 1.45, 1.05], [JK[0], 1.0, JK[2] + 0.1], S(13), 44, 0.05), 1.8, JK]]);
seq(14, [[S(14), DR([3.4, 4.0, 4.6], [SIG[0] + 0.5, 5.0, SIG[2]], S(14), 44, 0.06), 1.0, [SIG[0], 5, SIG[2]]]]);
{ const WX = (f: number) => trainX(t_(f), T0(15) + 1.2, 2, 1.6) + PWIN[0];
  seq(15, [[S(15), DR((f) => [WX(f) - 1.3, 2.9, -3.7], (f) => [WX(f), 2.7, -1.2], S(15), 40, 0.04), 1.6, (f) => [WX(f), 2.6, -1.2]]]);
  seq(16, [
    [S(16), DR([0.3, 3.6, -1.0], [0.3, CABY + 1.3, -2.95], S(16), 42, 0.06), 1.4, [0.3, CABY + 1.3, -2.95]],
    [W(9, "signals"), DR((f) => [WX(f) - 0.45, 2.85, -2.75], (f) => [WX(f) - 0.05, 2.7, -1.2], W(9, "signals"), 40, 0.04), 1.8, (f) => [WX(f), 2.6, -1.3]],
  ]); }
seq(17, [
  [S(17), DR([DESK[0] - 0.1, 1.55, 2.0], [DESK[0] - 0.1, 1.25, DESK[2] - 0.7], S(17), 44, 0.06), 1.5, [DESK[0], 1.4, DESK[2] - 0.75]],
  [W(10, "put"), DR([-0.3, 1.75, 2.9], [-0.3, 1.4, -1.0], W(10, "put"), 52, 0.05), 1.0, [TF[0], 1.0, TF[2] - 0.6]],
]);
seq(18, [
  [S(18), DR([-1.0, 1.65, 2.6], [-1.35, 1.25, -1.2], S(18), 50, 0.05), 1.0, [TF[0], 1.0, TF[2] - 0.6]],
  [W(11, "perfectly"), DR([DESK[0] - 0.35, 1.6, 0.8], [DESK[0] - 0.1, 1.45, DESK[2] - 0.75], W(11, "perfectly"), 40, 0.03), 1.8, [DESK[0] - 0.1, 1.45, DESK[2] - 0.75]],
]);
seq(19, [
  [S(19), DR([1.8, 1.5, 2.3], [2.0, 1.2, -0.6], S(19), 46, 0.06), 1.4, [DESK[0] - 0.5, 1.3, DESK[2] + 0.1]],
  [W(12, "twenty"), DR([BOARD[0] + 0.1, BOARD[1] - 0.1, 2.3], [BOARD[0], BOARD[1], BOARD[2]], W(12, "twenty"), 46, 0.05), 0.8, [BOARD[0], BOARD[1], BOARD[2]]],
  [W(12, "half"), DR([DESK[0] - 0.15, 1.6, 1.35], [DESK[0] - 0.35, 1.3, DESK[2] + 0.15], W(12, "half"), 44, 0.05), 1.6, [DESK[0] - 0.15, 1.05, DESK[2] + 0.28]],
]);
seq(20, [[S(20), DR([1.5, 1.75, 1.6], [0.9, 1.4, -1.3], S(20), 48, 0.05), 1.0, [1.2, 1.5, -1.5]]]);
seq(21, [
  [S(21), DR([CASE[0] + 0.1, 2.1, 2.2], [CASE[0], 1.2, CASE[2]], S(21), 44, 0.05), 1.2, [CASE[0], 1.2, CASE[2]]],
  [W(13, "still"), DR([CASE[0] + 0.7, 1.6, 0.35], [CASE[0], 1.12, CASE[2]], W(13, "still"), 40, 0.05), 1.6, [CASE[0], 1.15, CASE[2]]],
]);
seq(22, [
  [S(22), DR([-1.5, 1.7, 3.0], [-1.55, 1.0, -0.4], S(22), 62, 0.05), 1.4, [-2.1, 0.9, 0.5]],
  [W(14, "coworker"), DR([0.6, 1.6, 1.3], [JK[0] - 0.4, 1.05, JK[2] + 0.1], W(14, "coworker"), 46, 0.05), 1.6, JK],
  [W(14, "baboon"), HOOK(W(14, "baboon")), 1.2, JK],
]);
KICKS.push();

for (const id in CAMS) for (const k of CAMS[id]) if (k.cut) CUTS.push(k.f);
void MKT; void MIST; void TF;

export const camAt = (id: number, f: number): Cam => applyKick(runKeys(CAMS[id], f), f / FPS);
export const dofAt = (id: number, f: number) => {
  const L = DOF[id];
  let i = 0; while (i + 1 < L.length && f >= L[i + 1].f) i++;
  const d = L[i], p = L[Math.max(0, i - 1)];
  const k = d.dur ? glide((f - d.f) / d.dur) : 1;
  return { cInf: p.cInf + (d.cInf - p.cInf) * k, focus: d.focus };
};
