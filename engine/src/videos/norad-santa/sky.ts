// Moonlit sky above the clouds: Sabres, the sleigh and eight reindeer, snowy peaks breaking through.
import * as THREE from "three";
import * as SkeletonUtils from "three/examples/jsm/utils/SkeletonUtils.js";
import { V, load, tex, smooth, lerp, hash, clamp01, rng, prop, makeRope, setRope, shadowy, Puff, wp } from "./kit";
import { stage, DSet, Frame, Lights } from "./stage";
import { std } from "./props"; import { fbm, moonDisc, nightDome, ridge } from "./night";
import { addRim } from "../../lib3d/cine";
// ---------------- reindeer ----------------
export type Deer = { root: THREE.Group; mx: THREE.AnimationMixer; act: Record<string, THREE.AnimationAction>; by: Record<string, THREE.Object3D>; dur: Record<string, number> };
export const makeDeer = async (tint = "#8a7060"): Promise<Deer> => { const g = await load("@props/elk.glb"); const root = new THREE.Group(); const m = SkeletonUtils.clone(g.scene) as THREE.Group; root.add(m); const by: Deer["by"] = {}; m.traverse((o: any) => { by[o.name] = o; if (o.isMesh) { o.frustumCulled = false; o.material = o.material.clone(); if (!/chifre/i.test(o.material.name)) o.material.color.set(tint); o.material.roughness = 0.85; o.material.metalness = 0; } }); shadowy(m); addRim(m); const mx = new THREE.AnimationMixer(m); const act: Deer["act"] = {}, dur: Deer["dur"] = {}; for (const a of g.animations as THREE.AnimationClip[]) { act[a.name] = mx.clipAction(a); dur[a.name] = a.duration; } return { root, mx, act, by, dur }; };
export const poseDeer = (D: Deer, clip: string, t: number) => { for (const k in D.act) if (k !== clip && D.act[k].isRunning()) D.act[k].stop(); const a = D.act[clip]; if (!a) throw new Error("deer clip " + clip + " of " + Object.keys(D.act).join(" ")); a.play(); D.mx.setTime(((t % D.dur[clip]) + D.dur[clip]) % D.dur[clip]); { /* gallop on the spot: the clip's own travel is taken out */ const b = D.by.RigRoot_01 as any; b.userData.p0 ??= {}; const k = b.userData.p0; if (!k[clip]) { const now = b.position.clone(); D.mx.setTime(0); k[clip] = b.position.clone(); D.mx.setTime(((t % D.dur[clip]) + D.dur[clip]) % D.dur[clip]); b.position.copy(now); } b.position.copy(k[clip]); } D.root.updateMatrixWorld(true); };
export { ridge, fbm, smooth, lerp, hash, clamp01, rng, prop, makeRope, setRope, std, moonDisc, nightDome, wp, tex }; export type { Puff, Frame, Lights };
export const buildSky = async (): Promise<DSet> => { const S = stage(); return S; };
