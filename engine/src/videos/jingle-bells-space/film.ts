// The film: one renderer, one persistent canvas; render(f) draws frame f from nothing but its number.
import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { ShaderPass } from "three/examples/jsm/postprocessing/ShaderPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { CinePass, withDepth, RIM } from "../../lib3d/cine";
import { V, posePerson } from "./kit";
import { cast, Cast, wear } from "./cast";
import { DSet, Frame, applyLights, MISS } from "./stage";
import { FPS, shotAt, Place } from "./story";
import { bases } from "./cast"; import { buildOrbit } from "./orbit";
import { buildCabin } from "./cabin";
import { buildMocr } from "./mocr"; import { buildPrep } from "./prep";
import { buildSea } from "./sea"; import { buildMuseum } from "./museum";
/*SETS*/
let assetRoot = (u: string) => u;
export const init = (base: (u: string) => string) => { assetRoot = base; bases(base); };
const BUILD: Partial<Record<Place, () => Promise<DSet>>> = { orbit: buildOrbit, cabin: buildCabin, mocr: buildMocr, prep: buildPrep, sea: buildSea, museum: buildMuseum };
const SETS: Partial<Record<Place, Promise<DSet>>> = {}; let FONT: Promise<any> | null = null;
export const getSet = async (p: Place) => { await (FONT ??= (async () => { const f = new FontFace("Patrick Hand", `url(${assetRoot("fonts/PatrickHand.woff2")})`); (document as any).fonts.add(await f.load()); })()); return (SETS[p] ??= (async () => { const S = await BUILD[p]!(); if (S.env) { const g = new THREE.PMREMGenerator(rig().r); S.scene.environment = g.fromScene(S.env(), 0.03).texture; g.dispose(); } return S; })()); };
type Rig = { r: THREE.WebGLRenderer; comp: EffectComposer; rp: RenderPass; cam: THREE.PerspectiveCamera; grain: ShaderPass; cine: CinePass; bloom: UnrealBloomPass };
let RIG: Rig | null = null;
export const rig = (W = 1080, H = 1920): Rig => { if (RIG) return RIG; const canvas = document.createElement("canvas"); canvas.width = W; canvas.height = H; const r = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true }); r.setSize(W, H, false); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.toneMapping = THREE.ACESFilmicToneMapping; r.outputColorSpace = THREE.SRGBColorSpace; r.info.autoReset = false;
  const cam = new THREE.PerspectiveCamera(40, W / H, 0.05, 1400); const comp = new EffectComposer(r, new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 })); withDepth(comp); const rp = new RenderPass(new THREE.Scene(), cam); comp.addPass(rp); const cine = new CinePass(cam); { /* one pixel brighter than a half float can hold (a lamp mirrored in polished metal) must never spread as black over the picture */ const m = (cine as any).m as THREE.ShaderMaterial; m.fragmentShader = m.fragmentShader.replaceAll("texture2D(tC,", "SF(").replace("float lin(float d)", "vec4 SF(vec2 p){ vec4 c = texture2D(tC, p); if (!(c.r + c.g + c.b < 1e5) || !(c.r + c.g + c.b >= 0.)) c = vec4(.6,.45,.3,1.); return vec4(clamp(c.rgb, 0., 30.), 1.); }\n float lin(float d)"); } comp.addPass(cine); const bloom = new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), 0.22, 0.6, 0.85); comp.addPass(bloom); comp.addPass(new OutputPass());
  const grain = new ShaderPass({ uniforms: { tDiffuse: { value: null }, t: { value: 0 }, g: { value: V(1, 1, 1) }, vig: { value: 0.44 } }, vertexShader: "varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }", fragmentShader: "uniform sampler2D tDiffuse; uniform float t, vig; uniform vec3 g; varying vec2 v; float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233))+t)*43758.5453); } void main(){ vec4 c = texture2D(tDiffuse, v); float d = distance(v, vec2(.5)); c.rgb *= 1. - vig*smoothstep(.40,.92,d); c.rgb = mix(c.rgb, c.rgb*c.rgb*(3.-2.*c.rgb), .16); c.rgb *= g; c.rgb += (h(floor(v*vec2(1080.,1920.)))-.5)*0.026; gl_FragColor = c; }" }); comp.addPass(grain);
  RIG = { r, comp, rp, cam, grain, cine, bloom }; return RIG; };
const pose = (S: DSet, C: Cast, F: Frame) => { const sc = S.scene; for (const k in C.p) C.p[k].root.visible = false; const blob: { p: THREE.Vector3; yaw: number }[] = [];
  for (const q of F.people ?? []) { const P = C.p[q.who]; if (!P) throw new Error("who " + q.who); if (P.root.parent !== sc) sc.add(P.root); posePerson(P, q); wear(P, q.hold ?? ""); if (!q.lie && !q.noBlob) for (const n of ["L_Foot", "R_Foot"]) { const w = P.by[n].getWorldPosition(V()); blob.push({ p: V(w.x, S.floor(w.x, w.z) + (q.lift ?? 0), w.z), yaw: q.yaw }); } }
  S.blobs.forEach((m, i) => { const b = blob[i]; m.visible = !!b; if (!b) return; m.position.copy(b.p).add(V(0, 0.012, 0)); m.rotation.y = b.yaw; m.scale.set(0.3, 1, 0.42); }); };
export const lastInfo: any = {};
export const render = async (f: number, W = 1080, H = 1920): Promise<HTMLCanvasElement> => { const s = shotAt(f), t = f / FPS, lt = (f - s.a) / FPS, u = (f - s.a) / Math.max(1, s.b - s.a); const R = rig(W, H); const S = await getSet(s.place), F = S.shots[s.name](lt, u, t), C = await cast((F.people ?? []).map((q) => q.who)); const t0 = performance.now(); MISS.length = 0; applyLights(S, F.L);
  pose(S, C, F); S.scene.updateMatrixWorld(); S.tick?.(t, F); S.puffs.set(F.puffs ?? []); F.after?.(S, C, t); S.glow.set(F.glow ?? []); S.scene.updateMatrixWorld();
  const cam = R.cam; cam.near = 0.03; cam.far = S.far ?? 120; cam.position.copy(F.cam); cam.up.set(Math.sin(F.roll ?? 0), Math.cos(F.roll ?? 0), 0); cam.lookAt(F.look); cam.fov = F.fov; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  const rim = F.L.rim; if (rim) { RIM.dir.value.copy(rim.dir).normalize(); RIM.col.value.set(rim.col); RIM.k.value = rim.k; } else { RIM.dir.value.copy(F.L.key.p).sub(F.look).normalize(); RIM.col.value.set(F.L.key.c); RIM.k.value = 0.35; }
  { const [k, col] = F.motes ?? [0, "#ffffff"]; const p = S.motes.geometry.attributes.position as THREE.BufferAttribute; S.motes.visible = k > 0; if (k > 0) { const mm = S.motes.material as THREE.PointsMaterial; mm.opacity = k; mm.color.set(col); const B = 3.4, m = (a: number) => ((a % B) + B) % B; for (let i = 0; i < p.count; i++) { const h = (j: number) => { const q = Math.sin(i * 12.9 + j * 78.2) * 43758.5; return q - Math.floor(q); }; const x = cam.position.x + m(h(1) * B + t * 0.05 * (h(5) - 0.3) - cam.position.x) - B / 2, z = cam.position.z + m(h(2) * B + t * 0.04 * (h(6) - 0.5) - cam.position.z) - B / 2, y = cam.position.y - 1.6 + m(h(3) * B - t * 0.03 * h(4) - cam.position.y); const n = (x - cam.position.x) ** 2 + (y - cam.position.y) ** 2 + (z - cam.position.z) ** 2 < 0.12; p.setXYZ(i, x, n ? -500 : y, z); } p.needsUpdate = true; } }
  let fd = F.cam.distanceTo(F.look); if (typeof F.focus === "number") fd = F.focus; else if (F.focus) { const d = V(); cam.getWorldDirection(d); fd = F.focus.clone().sub(cam.position).dot(d); }
  const b = f > s.a ? S.shots[s.name]((f - 1 - s.a) / FPS, (f - 1 - s.a) / Math.max(1, s.b - s.a), (f - 1) / FPS) : null; const px = W / 1080; R.cine.shot({ focus: fd, ap: (F.ap ?? 10) * px, track: F.track ?? 0, tint: F.tint ?? 0.8, shutter: F.shutter ?? 0.5, prev: b && (b as any).seg === (F as any).seg ? { pos: b.cam, look: b.look, fov: b.fov } : null });
  R.bloom.strength = F.bloom ?? 0.22; R.bloom.threshold = F.bloomT ?? 0.85; R.r.toneMappingExposure = F.exp ?? 1; const gu = R.grain.uniforms as any; gu.t.value = (f % 977) * 0.731; gu.g.value.set(...(F.grade ?? [1, 1, 1])); gu.vig.value = F.vig ?? 0.44; R.rp.scene = S.scene; R.r.info.reset(); R.comp.render(); Object.assign(lastInfo, { tris: R.r.info.render.triangles, calls: R.r.info.render.calls, ms: Math.round(performance.now() - t0), shot: s.name, miss: MISS.map((x) => x.join(' ')).join(', ') }); return R.r.domElement; };
