// The film: one renderer, one persistent canvas; render(f) draws frame f from nothing but its number.
import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { ShaderPass } from "three/examples/jsm/postprocessing/ShaderPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { CinePass, withDepth, RIM } from "../../lib3d/cine";
import { V, setBase, loadClips, posePerson, poseBear, bearHead, B0 } from "./kit";
import { cast, setHdrBase, SetT, Frame, Cast } from "./set";
import { FPS, shotAt, SHOTS, Place } from "./story";
import { buildStation } from "./station";
import { buildCamp } from "./camp";
import { buildTent } from "./tent";
import { buildFront } from "./front";
import { buildZoo } from "./zoo";
import { buildNursery } from "./nursery";

export const init = (base: (u: string) => string) => { setBase(base); setHdrBase(base); };
const BUILD: Record<Place, () => Promise<SetT>> = { station: buildStation, camp: buildCamp, tent: buildTent, front: buildFront, zoo: buildZoo, nursery: buildNursery };
const SETS: Partial<Record<Place, Promise<SetT>>> = {}; let CL: Promise<void> | null = null;
export const getSet = async (p: Place) => { await (CL ??= loadClips()); await cast(); return (SETS[p] ??= BUILD[p]()); };

type Rig = { r: THREE.WebGLRenderer; comp: EffectComposer; rp: RenderPass; cam: THREE.PerspectiveCamera; grain: ShaderPass; cine: CinePass; w: number };
let RIG: Rig | null = null;
export const rig = (W = 1080, H = 1920): Rig => { if (RIG) return RIG; const canvas = document.createElement("canvas"); canvas.width = W; canvas.height = H; const r = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true }); r.setSize(W, H, false); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.toneMapping = THREE.ACESFilmicToneMapping; r.outputColorSpace = THREE.SRGBColorSpace; r.info.autoReset = false;
  const cam = new THREE.PerspectiveCamera(40, W / H, 0.05, 1200); const comp = new EffectComposer(r, new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 })); withDepth(comp); const rp = new RenderPass(new THREE.Scene(), cam); comp.addPass(rp); const cine = new CinePass(cam); comp.addPass(cine); comp.addPass(new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), 0.2, 0.5, 0.9)); comp.addPass(new OutputPass());
  const grain = new ShaderPass({ uniforms: { tDiffuse: { value: null }, t: { value: 0 }, g: { value: V(1, 1, 1) } }, vertexShader: "varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }", fragmentShader: "uniform sampler2D tDiffuse; uniform float t; uniform vec3 g; varying vec2 v; float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233))+t)*43758.5453); } void main(){ vec4 c = texture2D(tDiffuse, v); float d = distance(v, vec2(.5)); c.rgb *= 1. - 0.42*smoothstep(.40,.92,d); c.rgb = mix(c.rgb, c.rgb*c.rgb*(3.-2.*c.rgb), .22); c.rgb *= g; c.rgb += (h(v*vec2(1080.,1920.))-.5)*0.032; gl_FragColor = c; }" }); comp.addPass(grain);
  RIG = { r, comp, rp, cam, grain, cine, w: W }; return RIG; };

const place = (S: SetT, C: Cast, F: Frame, s0: { name: string; place: string }) => { for (const k in C.p) C.p[k].root.visible = false; C.bear.root.visible = C.bear2.root.visible = false; const blob: { p: THREE.Vector3; sx: number; sz: number; yaw: number; o: number }[] = [];
  (F.bears ?? []).forEach((q, i) => { const B = i ? C.bear2 : C.bear; if (B.root.parent !== S.scene) S.scene.add(B.root); poseBear(B, s0.place === "zoo" && !["zoo", "promise"].includes(s0.name) ? { ...q, collar: false } : q); for (const m of [...B.base, ...B.shells]) { const mt = m.material as THREE.Material; mt.colorWrite = !q.shadowOnly; mt.depthWrite = !q.shadowOnly; } B.root.traverse((o) => { if (o.name === "eye") o.visible = !q.shadowOnly; }); if (q.shadowOnly) { B.shells.forEach((s) => (s.visible = false)); B.collar.visible = false; } else B.shells.forEach((s) => (s.visible = true)); if (q.ground !== false && !q.shadowOnly) blob.push({ p: q.p.clone().add(V(Math.sin(q.yaw), 0, Math.cos(q.yaw)).multiplyScalar(0)), sx: 1.3 * q.s, sz: 2.5 * q.s, yaw: q.yaw, o: 1 }); });
  for (const q of F.people ?? []) { const P = C.p[q.who]; if (!P) throw new Error("cast " + q.who); if (P.root.parent !== S.scene) S.scene.add(P.root); posePerson(P, { ...q, ...(q.on ? { pelvisAt: q.on(C.bear) } : {}), reach: q.reach?.map((r) => (r.on ? { ...r, to: r.on(C.bear) } : r)), feet: q.feet?.map((r) => ({ ...r, to: r.on(C.bear) })) }); if (!q.lie && !q.on && !q.pelvisAt && q.lift === undefined) for (const f of ["L_Foot", "R_Foot"]) { const w = P.by[f].getWorldPosition(V()); blob.push({ p: V(w.x, q.p.y, w.z), sx: 0.3, sz: 0.42, yaw: q.yaw, o: 1 }); } }
  C.blobs.forEach((m, i) => { const b = blob[i]; m.visible = !!b; if (!b) return; if (m.parent !== S.scene) S.scene.add(m); m.position.copy(b.p).add(V(0, 0.012, 0)); m.rotation.y = b.yaw; m.scale.set(b.sx, 1, b.sz); }); };
/** exposure trims measured on the rendered frames (median of a day exterior 115-150) */
const GAIN: Record<string, number> = { hook: 1.2, train: 1.32, money: 1.32, puppy: 0.84, sign: 0.95, winnie: 0.88, months: 0.72, gentle: 1.22, ride: 1.22, london: 1.25, boy: 1.22, home: 1.08, stay: 1.08, teddy: 0.72, robin: 0.72, pooh: 0.68 };
export const lastInfo: any = {};
export const render = async (f: number, W = 1080, H = 1920): Promise<HTMLCanvasElement> => { const s = shotAt(f), t = f / FPS, dur = (s.b - s.a) / FPS, lt = (f - s.a) / FPS, u = lt / dur; const S = await getSet(s.place), C = await cast(); const F = S.shots[s.name](lt, u, t); const R = rig(W, H); const t0 = performance.now();
  place(S, C, F, s); S.scene.updateMatrixWorld(); S.tick?.(t, F, s.name); F.after?.(S); S.puffs.set(F.puffs ?? []);
  const k = F.shake ?? 0; const cam = R.cam; cam.position.copy(F.cam).add(V(Math.sin(t * 61) * 0.02 * k, Math.sin(t * 47 + 1) * 0.02 * k, 0)); cam.up.set(Math.sin(F.roll ?? 0), Math.cos(F.roll ?? 0), 0); cam.lookAt(F.look); cam.fov = F.fov; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  // sun box follows what we look at
  const fd0 = F.cam.distanceTo(F.look); const c = F.cam.clone().lerp(F.look, Math.min(1, 6 / fd0)); const sb = F.sb ?? Math.max(5, Math.min(16, fd0 * 1.7)); const sc = S.sun.shadow.camera as THREE.OrthographicCamera; if (sc.right !== sb) { sc.left = -sb; sc.right = sb; sc.top = sb; sc.bottom = -sb; sc.updateProjectionMatrix(); } const tx = (2 * sb) / S.sun.shadow.mapSize.x; c.set(Math.round(c.x / tx) * tx, Math.round(c.y / tx) * tx, Math.round(c.z / tx) * tx); S.sun.position.copy(c).addScaledVector(S.sunDir, 60); S.sun.target.position.copy(c); S.sun.target.updateMatrixWorld();
  RIM.dir.value.copy(S.sunDir); RIM.col.value.set(S.rim); RIM.k.value = S.rimK ?? 0.45;
  // focus: the bear when she is in frame, else the look point
  let fd = F.focus; if (fd === undefined) { fd = fd0; if (F.bears?.length && !F.bears[0].shadowOnly) { const h = bearHead(C.bear); const q = h.clone().project(cam); if (q.z < 1 && Math.abs(q.x) < 0.9 && Math.abs(q.y) < 0.9) fd = h.distanceTo(cam.position); } }
  const b = f > s.a ? S.shots[s.name]((f - 1 - s.a) / FPS, (f - 1 - s.a) / (s.b - s.a), (f - 1) / FPS) : null; const px = W / 1080; R.cine.shot({ focus: fd, ap: (F.ap ?? 11) * px, track: F.track ?? 0, tint: F.tint ?? 1, prev: b ? { pos: b.cam, look: b.look, fov: b.fov } : null });
  R.r.toneMappingExposure = (F.exp ?? S.exp ?? 1.0) * (GAIN[s.name] ?? 1); (R.grain.uniforms as any).t.value = f * 0.731; (R.grain.uniforms as any).g.value.set(...(F.grade ?? [1.03, 1.0, 0.96])); R.rp.scene = S.scene; R.r.info.reset(); R.comp.render(); Object.assign(lastInfo, { eye: B0.eye, tris: R.r.info.render.triangles, calls: R.r.info.render.calls, ms: Math.round(performance.now() - t0), shot: s.name }); return R.r.domElement; };
export { SHOTS };
