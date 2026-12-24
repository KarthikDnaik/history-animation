// The film: one renderer, one persistent canvas; render(f) draws frame f from nothing but its number.
import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { ShaderPass } from "three/examples/jsm/postprocessing/ShaderPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { CinePass, withDepth, RIM } from "../../lib3d/cine";
import { V, setBase, posePerson } from "./kit";
import { poseCat, catHead, BAND } from "./cat";
import { cast, Cast, poseDog } from "./cast";
import { DSet, Frame, applyLight, WIND } from "./world";
import { FPS, shotAt, Place } from "./story";
import { buildStreet } from "./street"; import { buildBar, buildKitchen } from "./pub"; import { buildStore } from "./store"; import { buildOffice, buildVet, buildHome } from "./rooms";

export const init = (base: (u: string) => string) => setBase(base);
const BUILD: Record<Place, () => Promise<DSet>> = { street: buildStreet, bar: buildBar, kitchen: buildKitchen, store: buildStore, office: buildOffice, vet: buildVet, home: buildHome };
const SETS: Partial<Record<Place, Promise<DSet>>> = {};
export const getSet = async (p: Place) => { await cast(); return (SETS[p] ??= BUILD[p]()); };
type Rig = { r: THREE.WebGLRenderer; comp: EffectComposer; rp: RenderPass; cam: THREE.PerspectiveCamera; grain: ShaderPass; cine: CinePass; W: number };
let RIG: Rig | null = null;
export const rig = (W = 1080, H = 1920): Rig => { if (RIG) return RIG; const canvas = document.createElement("canvas"); canvas.width = W; canvas.height = H; const r = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true }); r.setSize(W, H, false); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.toneMapping = THREE.ACESFilmicToneMapping; r.outputColorSpace = THREE.SRGBColorSpace; r.info.autoReset = false;
  const cam = new THREE.PerspectiveCamera(40, W / H, 0.03, 1400); const comp = new EffectComposer(r, new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 })); withDepth(comp); const rp = new RenderPass(new THREE.Scene(), cam); comp.addPass(rp); const cine = new CinePass(cam); comp.addPass(cine); comp.addPass(new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), 0.22, 0.55, 0.92)); comp.addPass(new OutputPass());
  const grain = new ShaderPass({ uniforms: { tDiffuse: { value: null }, t: { value: 0 }, g: { value: V(1, 1, 1) } }, vertexShader: "varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }", fragmentShader: "uniform sampler2D tDiffuse; uniform float t; uniform vec3 g; varying vec2 v; float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233))+t)*43758.5453); } void main(){ vec4 c = texture2D(tDiffuse, v); float d = distance(v, vec2(.5)); c.rgb *= 1. - 0.44*smoothstep(.40,.92,d); c.rgb = mix(c.rgb, c.rgb*c.rgb*(3.-2.*c.rgb), .22); c.rgb *= g; c.rgb += (h(floor(v*vec2(1080.,1920.)))-.5)*0.030; gl_FragColor = c; }" }); comp.addPass(grain);
  RIG = { r, comp, rp, cam, grain, cine, W }; return RIG; };

const pose = (S: DSet, C: Cast, F: Frame) => { const sc = S.scene; BAND.value = 0; C.cat.root.visible = C.dog.g.visible = false; for (const k in C.p) C.p[k].root.visible = false;
  const blob: { p: THREE.Vector3; sx: number; sz: number; yaw: number }[] = []; const into = (o: THREE.Object3D) => { if (o.parent !== sc) sc.add(o); };
  for (const q of F.cats ?? []) { const c = C.cat; into(c.root); poseCat(c, q); if (q.ground === false || (q.lift ?? 0) > 0.03) continue; const fw = V(Math.sin(q.yaw), 0, Math.cos(q.yaw)); for (const n of ["FrontLowerLeg_L", "FrontLowerLeg_R", "BackLowerLeg_L", "BackLowerLeg_R"]) { const w = c.by[n].getWorldPosition(V()); blob.push({ p: V(w.x, q.p.y, w.z), sx: 0.13, sz: 0.15, yaw: q.yaw }); } blob.push({ p: q.p.clone().addScaledVector(fw, -0.02), sx: 0.26, sz: 0.40, yaw: q.yaw }); }
  for (const q of F.dogs ?? []) { into(C.dog.g); poseDog(C.dog, q); blob.push({ p: V(q.p.x, S.H(q.p.x, q.p.z), q.p.z), sx: 0.5, sz: 0.95, yaw: q.yaw }); }
  for (const q of F.people ?? []) { const P = C.p[q.who]; into(P.root); posePerson(P, q); if (!q.lie) for (const n of ["L_Foot", "R_Foot"]) { const w = P.by[n].getWorldPosition(V()); blob.push({ p: V(w.x, q.p.y, w.z), sx: 0.3, sz: 0.42, yaw: q.yaw }); } }
  S.blobs.forEach((m, i) => { const b = blob[i]; m.visible = !!b; if (!b) return; m.position.copy(b.p).add(V(0, 0.004, 0)); m.rotation.y = b.yaw; m.scale.set(b.sx, 1, b.sz); });
  S.lamps.forEach((l, i) => { const q = F.lamps?.[i]; l.intensity = q?.k ?? 0; if (q) { l.position.copy(q.p); l.color.set(q.c ?? "#ffd0a0"); l.distance = q.d ?? 8; } });
  if (S.spot) { const q = F.spot; S.spot.intensity = q?.k ?? 0; if (q) { S.spot.position.copy(q.p); S.spot.target.position.copy(q.to); S.spot.target.updateMatrixWorld(); S.spot.color.set(q.c ?? "#fff"); S.spot.angle = q.a ?? 0.5; S.spot.penumbra = q.pen ?? 0.6; S.spot.distance = q.d ?? 14; } } };
export const lastInfo: any = {};
/** exposure trims measured on rendered frames */
export const GAIN: Record<string, number> = {};
export const render = async (f: number, W = 1080, H = 1920): Promise<HTMLCanvasElement> => { const s = shotAt(f), t = f / FPS, lt = (f - s.a) / FPS, u = (f - s.a) / Math.max(1, s.b - s.a); const S = await getSet(s.place), C = await cast(); const F = S.shots[s.name](lt, u, t); for (const m of [S.puffs, S.glow]) void m; const { L, dir } = await applyLight(S, F); const R = rig(W, H); const t0 = performance.now(); WIND.value = t;
  pose(S, C, F); S.scene.updateMatrixWorld(); F.after?.(S, t); S.puffs.set(F.puffs ?? []); S.glow.set(F.glow ?? []); for (const [l, q] of [[S.fire, F.fire], [S.fire2, F.fire2]] as const) { l.intensity = q?.k ?? 0; if (l.shadow) l.castShadow = l === S.fire; if (q) { l.position.copy(q.p); l.color.set(q.c ?? "#ff9a4a"); l.distance = q.d ?? 30; } }
  const k = F.shake ?? 0; const cam = R.cam; cam.position.copy(F.cam).add(V(Math.sin(t * 61) * 0.02 * k, Math.sin(t * 47 + 1) * 0.02 * k, 0)); const fl = S.H(cam.position.x, cam.position.z) + 0.05; if (cam.position.y < fl) cam.position.y = fl; cam.up.set(Math.sin(F.roll ?? 0), Math.cos(F.roll ?? 0), 0); cam.lookAt(F.look); cam.fov = F.fov; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  const fd0 = F.cam.distanceTo(F.look); const c = F.cam.clone().lerp(F.look, Math.min(1, 9 / fd0)); if (fd0 > 9) c.copy(F.look); const sb = F.sb ?? Math.max(2.2, Math.min(20, fd0 * 1.5)); const sc = S.sun.shadow.camera as THREE.OrthographicCamera; if (sc.right !== sb) { sc.left = -sb; sc.right = sb; sc.top = sb; sc.bottom = -sb; sc.updateProjectionMatrix(); } const tx = (2 * sb) / S.sun.shadow.mapSize.x; c.set(Math.round(c.x / tx) * tx, Math.round(c.y / tx) * tx, Math.round(c.z / tx) * tx); S.sun.position.copy(c).addScaledVector(dir, 70); S.sun.target.position.copy(c); S.sun.target.updateMatrixWorld(); (S.sky as THREE.Mesh).position.copy(cam.position);
  RIM.dir.value.copy(dir); RIM.col.value.set(L.rim); RIM.k.value = L.rimK;
  for (const q of S.cells) { const dc = Math.hypot(q.c.x - cam.position.x, q.c.z - cam.position.z); q.o.visible = dc < q.d + q.r && !S.x.offCells; q.o.castShadow = q.sh && Math.hypot(q.c.x - c.x, q.c.z - c.z) < sb + q.r + 14; }
  { /* drifting dust in the air */ const p = S.motes.geometry.attributes.position as THREE.BufferAttribute; S.motes.visible = (F.motes ?? 1) > 0; (S.motes.material as THREE.PointsMaterial).opacity = 0.16 * (F.motes ?? 1); (S.motes.material as THREE.PointsMaterial).color.set(L.sun); const B = 9, m = (a: number) => ((a % B) + B) % B; for (let i = 0; i < p.count; i++) { const h = (j: number) => { const q = Math.sin(i * 12.9 + j * 78.2) * 43758.5; return q - Math.floor(q); }; const x = cam.position.x + m(h(1) * B + t * 0.5 - cam.position.x) - B / 2, z = cam.position.z + m(h(2) * B + t * 0.22 - cam.position.z) - B / 2, y = cam.position.y - 1.6 + 4 * m(h(3) * B + 0.4 * Math.sin(t * 0.7 + i)) / B; const n = (x - cam.position.x) ** 2 + (y - cam.position.y) ** 2 + (z - cam.position.z) ** 2 < 1.0; p.setXYZ(i, x, n ? -500 : y, z); } p.needsUpdate = true; }
  let fd = fd0; if (typeof F.focus === "number") fd = F.focus; else if (F.focus) fd = F.focus.distanceTo(cam.position); else if (F.cats?.length) { const h = catHead(C.cat), q = h.clone().project(cam); if (q.z < 1 && Math.abs(q.x) < 0.9 && Math.abs(q.y) < 0.9) fd = h.distanceTo(cam.position); }
  const b = f > s.a ? S.shots[s.name]((f - 1 - s.a) / FPS, (f - 1 - s.a) / Math.max(1, s.b - s.a), (f - 1) / FPS) : null; const px = W / 1080; R.cine.shot({ focus: fd, ap: (F.ap ?? 10) * px, track: F.track ?? 0, tint: F.tint ?? 1, prev: b ? { pos: b.cam, look: b.look, fov: b.fov } : null });
  R.r.toneMappingExposure = (F.exp ?? 1) * L.exp * (GAIN[s.name] ?? 1); (R.grain.uniforms as any).t.value = (f % 977) * 0.731; (R.grain.uniforms as any).g.value.set(...(F.grade ?? [1.03, 1.0, 0.96])); R.rp.scene = S.scene; R.r.info.reset(); R.comp.render(); Object.assign(lastInfo, { tris: R.r.info.render.triangles, calls: R.r.info.render.calls, ms: Math.round(performance.now() - t0), shot: s.name }); return R.r.domElement; };
