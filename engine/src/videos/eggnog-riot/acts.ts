// Small helpers for acting: a standing or walking person, raised hands, a walk that never slides.
import * as THREE from "three"; import { V, PersonPose, Person, clip, wp, smooth } from "./kit";
export { FACE, blink, talk, grab, pointAt } from "../santa-robbery/stage";
export const man = (who: string, x: number, z: number, yaw: number, c: string, t: number, o: Partial<PersonPose> = {}): PersonPose => ({ who, p: V(x, 0, z), yaw, play: { c, t }, ...o });
/** walking or running along a line: distance d (m) sets the step, so the feet do not slide. s = body scale */
export const step = (c: "walk" | "run", d: number, s = 1, ph = 0) => ({ c, t: d / ((clip(c).speed ?? 1.4) * s) + ph });
export const lr = (yaw: number) => ({ l: V(Math.cos(yaw), 0, -Math.sin(yaw)), f: V(Math.sin(yaw), 0, Math.cos(yaw)) });
/** both hands in the air, palms forward; k = 0..1 */
export const up = (p: THREE.Vector3, yaw: number, k: number, o: { h?: number; s?: number; w?: number; only?: "L" | "R" } = {}): PersonPose["reach"] => { const { l, f } = lr(yaw), s = o.s ?? 1, h = o.h ?? 0; return (["L", "R"] as const).filter((a) => !o.only || a === o.only).map((a) => { const q = a === "L" ? 1 : -1; return { h: a, to: p.clone().addScaledVector(l, q * (0.33 + (o.w ?? 0)) * s).add(V(0, (1.74 + h) * s, 0)).addScaledVector(f, 0.17 * s), w: smooth(k), palm: f.clone().add(V(0, 0.1, 0)), pole: l.clone().multiplyScalar(q * 1.0).add(V(0, -0.8, 0)) }; }); };
export const chest = (P: Person) => wp(P.by.Spine2);
import { grab as _grab } from "../santa-robbery/stage";
/** a cup or bottle in the hand: at = middle of the cup, o.tilt leans it forward (radians), o.g is the object with its origin at the bottom */
export const cup = (P: Person, yaw: number, h: "L" | "R", o: THREE.Object3D, at: THREE.Vector3, k: { tilt?: number; side?: number; r?: number; hgt?: number; w?: number; pole?: THREE.Vector3 } = {}) => { const { l, f } = lr(yaw); const s = h === "L" ? 1 : -1; const ax = V(0, 1, 0).applyAxisAngle(l, k.tilt ?? 0).applyAxisAngle(f, k.side ?? 0); o.visible = true; o.quaternion.setFromUnitVectors(V(0, 1, 0), ax); o.position.copy(at).addScaledVector(ax, -(k.hgt ?? 0.05)); o.updateMatrixWorld(true); _grab(P, yaw, { h, at: at.clone(), palm: l.clone().multiplyScalar(-s).addScaledVector(f, 0.25), across: ax.clone().negate(), out: 0.026 + (k.r ?? 0.040), along: 0.070, w: k.w, pole: k.pole }); };
/** a hand held beside the mouth or a finger on the lips */
export const mouth = (P: Person) => wp(P.by.MUpperLip);
