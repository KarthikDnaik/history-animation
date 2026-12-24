import React, { useEffect, useRef, useState } from "react";
import { AbsoluteFill, useCurrentFrame, delayRender, continueRender, getInputProps } from "remotion";
import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { ShaderPass } from "three/examples/jsm/postprocessing/ShaderPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { BokehPass } from "three/examples/jsm/postprocessing/BokehPass.js";
import { build, World, pose, twist, catFix, Actor, STREET, INSIDE, KITCHEN, VET, OFFICE, HOME, STORE } from "./world";
import { FPS, TOTAL, HEADER, LINE, WORD } from "./story";
import { Captions } from "./captions";

export const STUBBS_FRAMES = TOTAL;
const W = 1080, H = 1920;
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const cl = (u: number) => Math.max(0, Math.min(1, u));
const ease = (u: number) => { u = cl(u); return u * u * (3 - 2 * u); };
const lv = (a: THREE.Vector3, b: THREE.Vector3, u: number) => a.clone().lerp(b, u);

type Rig = { renderer: THREE.WebGLRenderer; composer: EffectComposer; cam: THREE.PerspectiveCamera; grain: ShaderPass; bokeh: BokehPass; bloom: UnrealBloomPass; render: RenderPass };
let RIG: Rig | null = null;
function rig(): Rig {
  if (RIG) return RIG; const canvas = document.createElement("canvas"); canvas.width = W; canvas.height = H;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
  renderer.setSize(W, H, false); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0; renderer.outputColorSpace = THREE.SRGBColorSpace;
  const cam = new THREE.PerspectiveCamera(40, W / H, 0.02, 4000);
  const composer = new EffectComposer(renderer); composer.setSize(W, H);
  const render = new RenderPass(new THREE.Scene(), cam); composer.addPass(render);
  const bokeh = new BokehPass(new THREE.Scene(), cam, { focus: 5, aperture: 0.002, maxblur: 0.008 }); composer.addPass(bokeh);
  const bloom = new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), 0.3, 0.5, 0.9); composer.addPass(bloom);
  composer.addPass(new OutputPass());
  const grain = new ShaderPass({ uniforms: { tDiffuse: { value: null }, t: { value: 0 }, flash: { value: 0 } }, vertexShader: "varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }",
    fragmentShader: "uniform sampler2D tDiffuse; uniform float t; uniform float flash; varying vec2 v; float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233))+t)*43758.5453); } void main(){ vec4 c = texture2D(tDiffuse, v); float d = distance(v, vec2(.5)); c.rgb *= 1. - 0.38*smoothstep(.4,.92,d); c.rgb += (h(v*vec2(1080.,1920.))-.5)*0.03; c.rgb = mix(c.rgb, c.rgb*vec3(1.05,1.0,0.93), .5); c.rgb = mix(c.rgb, vec3(1.), flash); gl_FragColor = c; }" });
  composer.addPass(grain);
  RIG = { renderer, composer, cam, grain, bokeh, bloom, render }; return RIG;
}

// ---------------- looks
type Look = "summer" | "winter" | "night" | "inside" | "insideW" | "kitchen" | "vet" | "office" | "home" | "aerial";
function applyLook(Wd: World, look: Look, at: THREE.Vector3) {
  const s = Wd.scene, sun = Wd.sun, hemi = Wd.hemi, fill = Wd.fill;
  const set = (bg: THREE.Texture | THREE.Color, env: THREE.Texture | null, fog: [string, number] | null, sunC: string, sunI: number, sunDir: THREE.Vector3, hemiSky: string, hemiG: string, hemiI: number, fillI: number, exp: number, bgI = 1, envI = 1) => {
    s.background = bg; s.environment = env; s.backgroundIntensity = bgI; s.environmentIntensity = envI; s.fog = fog ? new THREE.FogExp2(fog[0], fog[1]) : null;
    sun.color.set(sunC); sun.intensity = sunI; sun.position.copy(at).add(sunDir.clone().multiplyScalar(60)); sun.target.position.copy(at); sun.target.updateMatrixWorld();
    hemi.color.set(hemiSky); hemi.groundColor.set(hemiG); hemi.intensity = hemiI; fill.intensity = fillI; fill.position.copy(at).add(V(-sunDir.x, 0.6, -sunDir.z).multiplyScalar(40)); fill.target = sun.target;
    RIG!.renderer.toneMappingExposure = exp; };
  const E = Wd.env;
  if (look === "summer") set(E.mornBg, E.morn, ["#c9d6e0", 0.0016], "#fff0d8", 3.3, V(0.45, 0.7, 0.55).normalize(), "#d2dcec", "#6f7a4a", 0.85, 0.5, 0.95, 1, 0.8);
  if (look === "aerial") set(E.mornBg, E.morn, ["#c9d6e0", 0.0011], "#fff0d8", 3.3, V(0.45, 0.7, 0.55).normalize(), "#d2dcec", "#6f7a4a", 0.85, 0.5, 0.95, 1, 0.8);
  if (look === "winter") set(E.snowBg, E.snow, ["#d6dde6", 0.004], "#eef2ff", 1.4, V(0.4, 0.5, 0.6).normalize(), "#dfe6f0", "#b8c0cc", 0.9, 0.4, 0.8, 0.9, 0.8);
  if (look === "night") set(new THREE.Color("#101a30"), E.mist, ["#121c34", 0.02], "#9fb6e8", 1.8, V(-0.4, 0.7, 0.5).normalize(), "#3a4e78", "#14100c", 0.7, 0.3, 1.5, 1, 0.12);
  if (look === "inside") set(new THREE.Color("#2a2018"), E.morn, null, "#fff1dc", 0.0, V(0.6, 0.5, 0.3).normalize(), "#e8d8c0", "#4a3624", 0.55, 0.0, 1.0, 1, 0.35);
  if (look === "insideW") set(new THREE.Color("#2a2018"), E.snow, null, "#dfe8ff", 0.0, V(0.6, 0.5, 0.3).normalize(), "#d8dce8", "#3a3024", 0.5, 0.0, 1.0, 1, 0.3);
  if (look === "kitchen") set(new THREE.Color("#2a2622"), E.morn, null, "#ffffff", 0.0, V(0.3, 0.8, 0.5).normalize(), "#e8e4dc", "#5a4a3a", 0.7, 0.0, 1.0, 1, 0.45);
  if (look === "vet") set(new THREE.Color("#1c2624"), E.mist, null, "#ffffff", 0.0, V(0.3, 0.8, 0.5).normalize(), "#d8ecea", "#3a4a48", 0.55, 0.0, 1.0, 1, 0.3);
  if (look === "office") set(new THREE.Color("#1e1812"), E.morn, null, "#ffffff", 0.0, V(0.3, 0.8, 0.5).normalize(), "#c8b8a0", "#3a2a1c", 0.35, 0.0, 1.0, 1, 0.2);
  if (look === "home") set(new THREE.Color("#120e0a"), E.mist, null, "#9fb6e8", 0.0, V(0.3, 0.8, 0.5).normalize(), "#5a4a3a", "#1a1410", 0.25, 0.0, 1.2, 1, 0.1);
  const inside = look === "inside" || look === "insideW"; (Wd.props.sunIn as THREE.DirectionalLight).intensity = look === "insideW" ? 1.2 : 2.2;
  (Wd.props.window.material as THREE.MeshBasicMaterial).color.set(look === "insideW" ? "#dfe8f4" : "#f4f6f0"); void inside;
}

// ---------------- helpers
const CATY = Math.PI; // cat model forward = -z (checked in stills)
const face = (from: THREE.Vector3, to: THREE.Vector3) => Math.atan2(to.x - from.x, to.z - from.z);
const place = (a: { root: THREE.Object3D }, p: THREE.Vector3, ry: number) => { a.root.position.copy(p); a.root.rotation.order = "XYZ"; a.root.rotation.set(0, ry, 0); a.root.visible = true; };
const catPose = (Wd: World, clip: string, t: number, p: THREE.Vector3, ry: number, loop = true, shut = 0) => { const c = Wd.cat; place(c, p, ry + CATY);
  if (clip === "Sit") { pose(c, "SitDown", 1.49, false); twist(c, "Head_22", 0.04 * Math.sin(t * 1.1), 0.12 * Math.sin(t * 0.7), 0); twist(c, "UpperSpine_29", 0.015 * Math.sin(t * 2.4), 0, 0); } else pose(c, clip, t, loop); catFix(c, shut); };
const HEAD = (Wd: World) => { Wd.cat.root.updateMatrixWorld(true); return ((Wd.cat.bones as any)["Head_22"] as THREE.Bone).getWorldPosition(V(0, 0, 0)); };
const hideAll = (Wd: World) => {
  Wd.cat.root.visible = false; Wd.cat.bandage.visible = false; Wd.dog.root.visible = false; Wd.people.forEach((p) => (p.root.visible = false));
  for (const k of ["truck", "tvcam", "boom", "senate"]) Wd.props[k].visible = false; Wd.props.winter.visible = false; Wd.props.senate.rotation.x = 0;
  Wd.fx.snow.visible = false; Wd.fx.flakes.visible = false; Wd.fx.dust.visible = false; Wd.fx.puffs.forEach((s) => (s.visible = false)); (Wd.props as any).snow2 && ((Wd.props as any).snow2.visible = false);
  Wd.props.ballot.visible = true; Wd.props.pencil.visible = true; Wd.props.door.rotation.y = 0; Wd.props.pad.visible = true;
};
const snowfall = (Wd: World, t: number, at: THREE.Vector3, big = true) => { const s = big ? Wd.fx.snow : Wd.fx.flakes; const span = big ? 20 : 3; s.visible = true; s.position.set(at.x - (big ? 0 : 0), at.y - span * 0.5 - ((t * (big ? 1.1 : 0.25)) % span), at.z);
  if (!(Wd.props as any).snow2) { const c = Wd.fx.snow.clone(); Wd.scene.add(c); (Wd.props as any).snow2 = c; const c2 = Wd.fx.flakes.clone(); Wd.scene.add(c2); (Wd.props as any).flakes2 = c2; }
  const s2 = big ? (Wd.props as any).snow2 : (Wd.props as any).flakes2; s2.visible = true; s2.position.copy(s.position).add(V(0.31, span, -0.27)); };
const dustOn = (Wd: World, at: THREE.Vector3, t: number) => { Wd.fx.dust.visible = true; Wd.fx.dust.position.set(at.x - 0.2 * Math.sin(t * 0.3), at.y - 1 + 0.05 * t, at.z); };
/** people helpers */
const P = (Wd: World, i: number) => Wd.people[i];
const stand = (a: Actor, p: THREE.Vector3, ry: number, clip: string, t: number) => { place(a, p, ry); pose(a, clip, t); };
const photo = (a: Actor, k = 1) => { twist(a, "UpperArm.R", 0, 0, 0); twist(a, "Shoulder.R", 0, 0, 0); twist(a, "UpperArm.R", -1.25 * k, 0.0, 0.55 * k); twist(a, "LowerArm.R", 0, 0, 1.2 * k); twist(a, "Head", 0.15 * k, 0, 0); };
// street: the cat's spot on the store porch (porch top at y=0.45, front edge z = STORE.z+2.55)
const PORCH = V(0.0, 0.45, STORE.z + 1.9);
const truckAt = (Wd: World, x: number, t: number) => { const tr = Wd.props.truck as THREE.Group; tr.visible = true; tr.position.set(x, 0, 1.6); tr.rotation.y = 0; (tr as any).wheels.forEach((w: THREE.Group) => (w.rotation.z = -x / 0.56)); void t; return tr; };

type Ctx = { Wd: World; t: number; f: number; lt: number; dur: number };
type Cam = { p: THREE.Vector3; l: THREE.Vector3; fov: number; focus?: number; ap?: number };
type Shot = { a: number; set: string; at: THREE.Vector3; look: Look; run: (c: Ctx) => Cam; flash?: boolean };

const L = LINE; const S0 = STREET, IN = INSIDE, KI = KITCHEN, VE = VET, OF = OFFICE, HO = HOME;
const PAD = () => IN.clone().add(V(0.9, 1.13, -0.38)); // the cat's blanket on the counter
const MARG = () => IN.clone().add(V(0.3, 1.1, -0.3));
const tourists = (Wd: World, t: number, n: number, around: THREE.Vector3, k = 1) => { // a loose crowd facing the cat, photographing
  const spots = [[-1.1, 1.3], [-0.3, 1.75], [0.6, 1.4], [1.3, 1.95], [-1.7, 2.3], [0.95, 2.6], [0.1, 3.9]];
  for (let i = 0; i < n; i++) { const a = P(Wd, i); const [x, z] = spots[i]; const p = around.clone().add(V(x, 0, z)); p.y = 0; stand(a, p, face(p, around) , "Idle", t + i * 0.7); if (i % 2 === 0) photo(a, k); } };

const SHOTS: Shot[] = [
  // 0  "A cat ran this town for twenty years." : the mayor on his porch, low; the store sign above, tourists pass
  { a: 0, set: "street", at: S0, look: "summer", run: ({ Wd, t, lt }) => { catPose(Wd, "Sit", t, PORCH, 0.15);
      stand(P(Wd, 0), V(-3.2 + lt * 0.9, 0, -2.6), Math.PI / 2, "Walk", t); stand(P(Wd, 1), V(3.5 - lt * 0.8, 0, -1.6), -Math.PI / 2, "Walk", t + 0.4);
      return { p: PORCH.clone().add(V(0.22, 0.34, 1.0 - lt * 0.1)), l: PORCH.clone().add(V(0.0, 0.04, 0)), fov: 34, focus: 1.0, ap: 0.0022 }; } },
  // 1  wide: he walks down the middle of Main Street, people step aside
  { a: 1.35, set: "street", at: S0, look: "summer", run: ({ Wd, t, lt }) => { const p = V(-1.0 + lt * 0.55, 0, -1.0); catPose(Wd, "WalkClean", t, p, Math.PI / 2);
      stand(P(Wd, 2), V(-4.0, 0, -4.2), 0.4, "Idle", t); stand(P(Wd, 3), V(3.0, 0, -4.6), -0.5, "Idle", t + 1); photo(P(Wd, 3), 1); stand(P(Wd, 4), V(1.8, 0, 4.0), Math.PI + 0.3, "Idle", t + 2);
      return { p: p.clone().add(V(1.1, 0.35, 1.6)), l: p.clone().add(V(0.15, 0.2, 0)), fov: 44, focus: 1.95, ap: 0.0012 }; } },
  // 2  "He drank catnip water from a margarita glass." : close on the glass, leaves floating, the cat's head dipping in
  { a: L(1), set: "inside", at: IN, look: "inside", run: ({ Wd, t, lt }) => { const g = MARG(); const p = g.clone().add(V(0.0, 0.0, -0.24)); catPose(Wd, "Idle", t, p.setY(IN.y + 1.1), 0);
      twist(Wd.cat, "Neck_23", -0.7, 0, 0); twist(Wd.cat, "Head_22", -0.45 + 0.06 * Math.sin(t * 9), 0, 0);
      return { p: g.clone().add(V(0.28 - lt * 0.03, 0.2, 0.42)), l: g.clone().add(V(0, 0.15, 0)), fov: 34, focus: 0.5, ap: 0.003 }; } },
  // 3  side: the mayor at the bar, lamps behind
  { a: 4.45, set: "inside", at: IN, look: "inside", run: ({ Wd, t, lt }) => { const g = MARG(); const p = g.clone().add(V(0.0, 0.0, -0.24)).setY(IN.y + 1.1); catPose(Wd, "Idle", t, p, 0);
      twist(Wd.cat, "Neck_23", -0.7, 0, 0); twist(Wd.cat, "Head_22", -0.45 + 0.06 * Math.sin(t * 9), 0, 0); stand(P(Wd, 5), IN.clone().add(V(0.9, 0, 0.9)), Math.PI, "Idle", t);
      return { p: g.clone().add(V(-1.15 + lt * 0.08, 0.32, 0.75)), l: g.clone().add(V(0.15, 0.12, -0.2)), fov: 38, focus: 1.35, ap: 0.002 }; } },
  // 4  "He fell into a restaurant fryer." : off the counter, into the vat
  { a: L(2), set: "kitchen", at: KI, look: "kitchen", run: ({ Wd, t, lt }) => { const a0 = KI.clone().add(V(-0.95, 0.94, 0.0)), a1 = KI.clone().add(V(-0.2, 0.96 - 0.17, 0.0)); const u = ease((lt - 0.55) / 0.75);
      const p = lv(a0, a1, u); p.y += 0.28 * Math.sin(Math.PI * u); catPose(Wd, u > 0 && u < 1 ? "WalkClean" : u >= 1 ? "Sit" : "Idle", u > 0 && u < 1 ? 0.3 : t, p, Math.PI / 2 - 0.2 + 0.4 * u);
      if (u > 0 && u < 1) { Wd.cat.root.rotation.z = -0.5 * Math.sin(Math.PI * u); }
      return { p: KI.clone().add(V(-0.55 + lt * 0.05, 1.55, 2.3)), l: lv(a0, a1, 0.5).add(V(0, 0.1, 0)), fov: 40, focus: 2.4, ap: 0.0010 }; } },
  // 5  top-down into the vat: he looks up from the basket
  { a: 7.35, set: "kitchen", at: KI, look: "kitchen", run: ({ Wd, t, lt }) => { const p = KI.clone().add(V(-0.2, 0.79, 0.0)); catPose(Wd, "Sit", t, p, 0.2); twist(Wd.cat, "Head_22", -0.45, 0, 0);
      return { p: p.clone().add(V(0.05, 0.85 - lt * 0.05, 0.32)), l: p.clone().add(V(0, 0.15, 0)), fov: 40, focus: 0.8, ap: 0.002 }; } },
  // 6  "Luckily, it was switched off." : the dial at OFF
  { a: L(3), set: "kitchen", at: KI, look: "kitchen", run: ({ Wd, lt }) => { const k = (Wd.props.fryer as any).knobs[0] as THREE.Group; const kp = k.getWorldPosition(V(0, 0, 0));
      return { p: kp.clone().add(V(0.03 - lt * 0.02, 0.02, 0.24 - lt * 0.02)), l: kp, fov: 34, focus: 0.24, ap: 0.003 }; } },
  // 7  front, eye level: the cat in the cold basket, a slow blink
  { a: 9.4, set: "kitchen", at: KI, look: "kitchen", run: ({ Wd, t, lt }) => { const p = KI.clone().add(V(-0.2, 0.79, 0.0)); const bl = lt > 0.45 && lt < 0.75 ? 1 : 0; catPose(Wd, "Sit", t, p, 0.1, true, bl);
      return { p: p.clone().add(V(0.05, 0.28, 0.75 - lt * 0.06)), l: p.clone().add(V(0, 0.24, 0)), fov: 38, focus: 0.75, ap: 0.0025 }; } },
  // 8  "He got hauled away in a garbage truck." : tracking alongside the truck, the cat riding on the load
  { a: L(4), set: "street", at: S0, look: "summer", run: ({ Wd, t, lt }) => { const x = -6 + lt * 3.2; const tr = truckAt(Wd, x, t); const cp = V(x - 0.4, 2.95, 1.6); catPose(Wd, "Sit", t, cp, Math.PI / 2 + 0.5); void tr;
      return { p: V(x + 0.9, 3.55, 5.0), l: cp.clone().add(V(0.3, -0.25, 0)), fov: 46, focus: 3.5, ap: 0.0009 }; } },
  // 9  closer: the cat on the trash, looking back at the town
  { a: 11.85, set: "street", at: S0, look: "summer", run: ({ Wd, t, lt }) => { const x = -2.2 + lt * 3.2; truckAt(Wd, x, t); const cp = V(x - 0.4, 2.95, 1.6); catPose(Wd, "Sit", t, cp, Math.PI / 2 + 0.5); twist(Wd.cat, "Head_22", 0, -0.5 + 0.2 * Math.sin(t * 2), 0);
      return { p: cp.clone().add(V(1.2, 0.35, 1.5)), l: cp.clone().add(V(0, 0.25, 0)), fov: 38, focus: 1.9, ap: 0.0016 }; } },
  // 10 "Somebody shot him with a BB gun." : on the porch, a pellet slaps the post, splinters; he jumps up
  { a: L(5), set: "street", at: S0, look: "summer", run: ({ Wd, t, lt }) => { const hit = 0.55; const up = lt > hit + 0.05;
      catPose(Wd, up ? "StandUp" : "Sit", up ? (lt - hit) * 1.6 : t, PORCH.clone().add(V(1.65, 0, 0.25)), 0.6, !up); if (up) twist(Wd.cat, "Head_22", 0, 0.5, 0);
      const post = V(STORE.x + 4.5 * 0.97 / 2, 1.0, STORE.z + 2.45 + 0.1); Wd.fx.puffs.forEach((s, i) => { const u = (lt - hit) * 2.2 - i * 0.05; if (u < 0 || u > 1) return; s.visible = true; s.position.copy(post).add(V(-0.1 - 0.4 * u * Math.cos(i), 0.15 * Math.sin(i * 3) * u, 0.3 * u)); s.scale.setScalar(0.08 + 0.25 * u); s.material.opacity = 0.9 * (1 - u); });
      return { p: PORCH.clone().add(V(1.3, 0.42, 1.75)), l: PORCH.clone().add(V(1.72, 0.28, 0.25)), fov: 46, focus: 1.55, ap: 0.0012 }; } },
  // 11 the copper BB rolling on the boards
  { a: 14.55, set: "street", at: S0, look: "summer", run: ({ Wd, t, lt }) => { const b = Wd.props.bb as THREE.Mesh; b.visible = true; const bp = PORCH.clone().add(V(1.6 - lt * 0.06, 0.006, 0.55)); b.position.copy(bp); b.rotation.z = lt * 4;
            return { p: bp.clone().add(V(0.12, 0.05, 0.22)), l: bp.clone().add(V(-0.02, 0.02, 0)), fov: 34, focus: 0.25, ap: 0.003 }; } },
  // 12 "And every time, the mayor came back to work." : he walks up the porch steps to the door
  { a: L(6), set: "street", at: S0, look: "summer", run: ({ Wd, t, lt }) => { const p0 = V(-0.3, 0, STORE.z + 4.2), p1 = V(-0.1, 0.45, STORE.z + 1.0); const u = cl(lt / 1.5);
      const p = lv(p0, p1, u); p.y = u < 0.35 ? 0 : u < 0.6 ? 0.15 + (u - 0.35) / 0.25 * 0.3 : 0.45; catPose(Wd, "WalkClean", t, p, Math.PI + 0.05);
      return { p: V(0.7, 0.4, STORE.z + 4.9 - lt * 0.45), l: p.clone().add(V(0, 0.3, -0.3)), fov: 44, focus: 1.6, ap: 0.0014 }; } },
  // 13 on his blanket on the counter, a customer paying
  { a: 17.35, set: "inside", at: IN, look: "inside", run: ({ Wd, t, lt }) => { catPose(Wd, "Sit", t, PAD(), 0.3); stand(P(Wd, 6), IN.clone().add(V(1.9, 0, 0.75)), Math.PI + 0.2, "Interact", t);
      return { p: PAD().add(V(-0.55 + lt * 0.05, 0.12, 0.95)), l: PAD().add(V(0.05, 0.2, 0)), fov: 40, focus: 1.1, ap: 0.0022 }; } },
  // 14 "Tourists came to Talkeetna, Alaska, just to meet him." : a crowd at the porch with cameras
  { a: L(7), set: "street", at: S0, look: "summer", run: ({ Wd, t, lt }) => { catPose(Wd, "Sit", t, PORCH, 0.0); tourists(Wd, t, 6, V(0, 0, STORE.z + 2.2));
      return { p: V(0.3 + lt * 0.1, 2.15, STORE.z + 6.3), l: V(0, 0.6, STORE.z + 1.9), fov: 44, focus: 4.6, ap: 0.0009 }; } },
  // 15 wide: the little town under the mountains
  { a: 21.25, set: "street", at: S0, look: "summer", run: ({ Wd, t, lt }) => { catPose(Wd, "Sit", t, PORCH, 0.0); tourists(Wd, t, 7, V(0, 0, STORE.z + 2.2));
      return { p: V(7.5 - lt * 0.5, 2.6, 5.8), l: V(-1.0, 7.5, -60), fov: 52 }; } },
  // 16 "TV crews came too." : behind a news camera, the cat in the viewfinder's line
  { a: L(8), set: "street", at: S0, look: "summer", run: ({ Wd, t, lt }) => { catPose(Wd, "Sit", t, PORCH, 0.25); const c = Wd.props.tvcam as THREE.Group; c.visible = true; c.position.set(0.32, 0, STORE.z + 4.5); c.rotation.y = Math.PI - 0.05;
      const bm = Wd.props.boom as THREE.Group; bm.visible = true; bm.position.set(-1.6, 2.15, STORE.z + 2.4); bm.rotation.set(0, -0.2, -0.12); stand(P(Wd, 7), V(-3.2, 0, STORE.z + 3.0), Math.PI / 2 - 0.3, "Idle", t);
      return { p: V(0.3 - lt * 0.04, 2.3, STORE.z + 5.6), l: V(0.05, 0.6, STORE.z + 1.9), fov: 42, focus: 4.1, ap: 0.0012 }; } },
  // 17 "He hated the cameras." : he gets up and walks off, tail-stub to the lens
  { a: L(9), set: "street", at: S0, look: "summer", run: ({ Wd, t, lt }) => { const c = Wd.props.tvcam as THREE.Group; c.visible = true; c.position.set(0.5, 0, STORE.z + 4.9); c.rotation.y = Math.PI - 0.12;
      if (lt < 0.45) catPose(Wd, "StandUp", lt * 1.5, PORCH, 0.25, false); else { const p = PORCH.clone().add(V(-(lt - 0.45) * 0.5, 0, -(lt - 0.45) * 0.1)); catPose(Wd, "WalkClean", t, p, -Math.PI / 2 - 0.3); }
      return { p: PORCH.clone().add(V(0.35, 0.3, 1.5)), l: PORCH.clone().add(V(-0.2, 0.25, 0)), fov: 40, focus: 1.5, ap: 0.0018 }; } },
  // 18 "Which is strange, because Talkeetna doesn't have a mayor." : the welcome sign at the edge of town
  { a: L(10), set: "street", at: S0, look: "summer", run: ({ lt }) => ({ p: V(-40.5 + lt * 0.25, 1.7, -2.2 + lt * 0.1), l: V(-46, 1.95, -6.5), fov: 40, focus: 7, ap: 0.0004 }) },
  // 19 ...and the cat sitting on top of it
  { a: 28.3, set: "street", at: S0, look: "summer", run: ({ Wd, t, lt }) => { const p = V(-46, 3.11, -6.6); catPose(Wd, "Sit", t, p, Math.PI / 2 + 0.3);
      return { p: p.clone().add(V(1.5 - lt * 0.1, 0.25, 0.9)), l: p.clone().add(V(0, 0.2, 0)), fov: 40, focus: 1.75, ap: 0.0016 }; } },
  // 20 "Legend says the locals wrote him in on the ballot." : the ballot on the desk
  { a: L(11), set: "office", at: OF, look: "office", run: ({ Wd, lt }) => { (Wd.props.drawBallot as (k: number) => void)(0); const b = (Wd.props.ballot as THREE.Mesh).getWorldPosition(V(0, 0, 0)); const pc = Wd.props.pencil as THREE.Group; pc.position.copy(b).add(V(0.18, 0.03, 0.12)); pc.rotation.set(Math.PI / 2, 0, 0.6);
      dustOn(Wd, b, lt); return { p: b.clone().add(V(0.25 - lt * 0.04, 0.62, 0.55)), l: b.clone().add(V(0, 0, 0)), fov: 36, focus: 0.83, ap: 0.0018 }; } },
  // 21 close: the write-in, letter by letter
  { a: 32.0, set: "office", at: OF, look: "office", run: ({ Wd, lt, t }) => { const k = cl((t - 32.15) / 0.95); (Wd.props.drawBallot as (k: number) => void)(k);
      const b = (Wd.props.ballot as THREE.Mesh).getWorldPosition(V(0, 0, 0)); const pc = Wd.props.pencil as THREE.Group; const wx = -0.035 + 0.09 * k; pc.position.copy(b).add(V(wx, 0.075, -0.012 + 0.008 * Math.sin(t * 30))); pc.rotation.set(0.35, 0, -0.45);
      return { p: b.clone().add(V(0.02, 0.32 - lt * 0.02, 0.17)), l: b.clone().add(V(0.02, 0, -0.03)), fov: 34, focus: 0.36, ap: 0.0025 }; } },
  // 22 "There was no ballot." : the same desk, empty
  { a: L(12), set: "office", at: OF, look: "office", run: ({ Wd, lt }) => { Wd.props.ballot.visible = false; const b = (Wd.props.ballot as THREE.Mesh).getWorldPosition(V(0, 0, 0)); const pc = Wd.props.pencil as THREE.Group; pc.position.copy(b).add(V(0.18, 0.005, 0.12)); pc.rotation.set(Math.PI / 2, 0, 0.6);
      dustOn(Wd, b, lt); return { p: b.clone().add(V(0.25 - lt * 0.04, 0.62, 0.55)), l: b.clone().add(V(0, 0, 0)), fov: 36, focus: 0.83, ap: 0.0018 }; } },
  // 23 "There was no office." : an empty chair in a shaft of light
  { a: L(13), set: "office", at: OF, look: "office", run: ({ Wd, lt }) => { const c = (Wd.props.chair as THREE.Group).getWorldPosition(V(0, 0, 0)); dustOn(Wd, c.clone().add(V(0, 1, 0)), lt);
      return { p: c.clone().add(V(1.6 - lt * 0.12, 1.3, 2.4)), l: c.clone().add(V(0, 0.55, 0)), fov: 40, focus: 2.9, ap: 0.0012 }; } },
  // 24 "Talkeetna isn't even a city." : high above the town, the forest, the river and the range
  { a: L(14), set: "street", at: S0, look: "aerial", run: ({ lt }) => ({ p: V(-30 + lt * 3, 95 - lt * 2, 120), l: V(0, 0, -20), fov: 48 }) },
  // 25 "Nobody told the cat." : on his blanket, regal, a slow blink
  { a: L(15), set: "inside", at: IN, look: "inside", run: ({ Wd, t, lt }) => { const bl = lt > 0.55 && lt < 0.85 ? 1 : 0; catPose(Wd, "Sit", t, PAD(), 0.2, true, bl);
      return { p: PAD().add(V(0.08, 0.24, 0.7 - lt * 0.06)), l: PAD().add(V(0, 0.26, 0)), fov: 36, focus: 0.72, ap: 0.003 }; } },
  // 26 "Then a dog mauled him..." : night street, the dog comes out of the dark, low behind the cat
  { a: L(16), set: "street", at: S0, look: "night", run: ({ Wd, t, lt }) => { const cp = V(0.5, 0, 0.6); catPose(Wd, "Idle", t, cp, Math.PI - 0.1); twist(Wd.cat, "LowerSpine_13", 0, 0, 0); twist(Wd.cat, "UpperSpine_29", -0.25, 0, 0);
      const dp = V(-0.2 + 0.1 * Math.sin(lt), 0, -4.2 + lt * 1.0); place(Wd.dog, dp, face(dp, cp)); pose(Wd.dog, "Growl", t);
      return { p: cp.clone().add(V(0.35, 0.28, 1.2)), l: dp.clone().add(V(0, 0.55, 0)), fov: 40, focus: 4.5, ap: 0.0012 }; } },
  // 27 the dog's charge
  { a: 42.45, set: "street", at: S0, look: "night", run: ({ Wd, t, lt }) => { const cp = V(0.5, 0, 0.6); const dp = V(0.0, 0, -2.6 + lt * 3.2); place(Wd.dog, dp, face(dp, cp)); pose(Wd.dog, "RunCycle", t * 1.2);
      return { p: V(0.6, 0.35, 1.0), l: dp.clone().add(V(0, 0.5, 0)), fov: 44, focus: Math.max(0.6, 3.6 - lt * 3.2), ap: 0.0012 }; } },
  // 28 surgery: the lamp, the steel table, the bandaged cat
  { a: 43.3, set: "vet", at: VE, look: "vet", run: ({ Wd, t, lt }) => { const p = VE.clone().add(V(0, 1.005, 0.05)); catPose(Wd, "SittingIdle", t * 0.4, p, 0.6, true, 0.85);  twist(Wd.cat, "Head_22", 0.3, 0, 0);
      return { p: p.clone().add(V(0.85 - lt * 0.08, 0.45, 0.85)), l: p.clone().add(V(0, 0.12, 0)), fov: 38, focus: 1.2, ap: 0.0018 }; } },
  // 29 "The mayor pulled through." : eyes open, head up
  { a: L(17), set: "vet", at: VE, look: "vet", run: ({ Wd, t, lt }) => { const p = VE.clone().add(V(0, 1.005, 0.05)); catPose(Wd, "SittingIdle", t, p, 0.2, true, lt < 0.25 ? 0.85 * (1 - lt / 0.25) : 0); 
      return { p: p.clone().add(V(0.35, 0.2, 0.62 - lt * 0.05)), l: p.clone().add(V(0, 0.14, 0)), fov: 36, focus: 0.7, ap: 0.0025 }; } },
  // 30 back on Main Street in the sun, bandage and all
  { a: 45.95, set: "street", at: S0, look: "summer", run: ({ Wd, t, lt }) => { const p = V(-0.4, 0, STORE.z + 4.6 - lt * 0.5); catPose(Wd, "WalkClean", t, p, Math.PI); 
      return { p: p.clone().add(V(0.3, 0.25, -1.4)), l: p.clone().add(V(0, 0.22, 0)), fov: 40, focus: 1.4, ap: 0.0018 }; } },
  // 31 "A year later, he ran for the United States Senate." : winter, the write-in sign in the snow (white flash in)
  { a: L(18), set: "street", at: S0, look: "winter", flash: true, run: ({ Wd, t, lt }) => { Wd.props.winter.visible = true; Wd.props.senate.visible = true; snowfall(Wd, t, V(1.5, 1.5, -3));
      const s = (Wd.props.senate as THREE.Group).position; return { p: s.clone().add(V(0.4 - lt * 0.1, 0.9, 2.6 - lt * 0.15)), l: s.clone().add(V(0, 0.95, 0)), fov: 38, focus: 2.65, ap: 0.0012 }; } },
  // 32 the candidate beside his sign, snow on the porch
  { a: 48.15, set: "street", at: S0, look: "winter", run: ({ Wd, t, lt }) => { Wd.props.winter.visible = true; Wd.props.senate.visible = true; snowfall(Wd, t, V(1.5, 1.5, -3));
      const s = (Wd.props.senate as THREE.Group).position; const cp = s.clone().add(V(-0.75, 0.03, 0.15)); catPose(Wd, "Sit", t, cp, 0.25);
      return { p: cp.clone().add(V(0.3, 0.42, 1.6 - lt * 0.08)), l: cp.clone().add(V(0.2, 0.42, 0)), fov: 46, focus: 1.62, ap: 0.0016 }; } },
  // 33 "He lost." : the sign tips over into the snow
  { a: L(19), set: "street", at: S0, look: "winter", run: ({ Wd, t, lt }) => { Wd.props.winter.visible = true; const sg = Wd.props.senate as THREE.Group; sg.visible = true; sg.rotation.x = -1.45 * ease((lt - 0.12) / 0.38) + (lt > 0.5 ? 0.05 * Math.exp(-(lt - 0.5) * 8) * Math.sin((lt - 0.5) * 40) : 0); snowfall(Wd, t, V(1.5, 1.5, -3));
      const s = sg.position; return { p: s.clone().add(V(1.2, 0.7, 1.8)), l: s.clone().add(V(0, 0.4, 0)), fov: 40, focus: 2.2, ap: 0.0014 }; } },
  // 34 "So he went back to the job that didn't exist." : inside, winter light; he walks along the counter to his blanket
  { a: L(20), set: "inside", at: IN, look: "insideW", run: ({ Wd, t, lt }) => { const p = PAD().add(V(1.2 - Math.min(lt, 1.35) * 0.85, 0, 0.02)); catPose(Wd, lt < 1.35 ? "WalkClean" : "Idle", t, p, -Math.PI / 2);
      return { p: PAD().add(V(0.4, 0.22, 1.25)), l: p.clone().add(V(0, 0.2, 0)), fov: 40, focus: 1.3, ap: 0.002 }; } },
  // 35 he sits down on it; snow outside the window
  { a: 52.6, set: "inside", at: IN, look: "insideW", run: ({ Wd, t, lt }) => { catPose(Wd, lt < 1.0 ? "SitDown" : "Sit", lt < 1.0 ? lt * 1.1 : t, PAD(), -0.5, lt >= 1.0);
      return { p: PAD().add(V(-0.45, 0.25, 0.85 - lt * 0.05)), l: PAD().add(V(0.1, 0.2, 0)), fov: 38, focus: 1.0, ap: 0.0024 }; } },
  // 36 "He died in his sleep, at twenty years old." : the basket by the lamp, the blanket, eyes shut
  { a: L(21), set: "home", at: HO, look: "home", run: ({ Wd, t, lt }) => { const p = HO.clone().add(V(0, 0.07, 0.1)); catPose(Wd, "SittingIdle", t * 0.25, p, 0.4, true, 1); twist(Wd.cat, "Head_22", 0.15, 0, 0.15);
      return { p: p.clone().add(V(0.3 - lt * 0.03, 0.5, 0.6 - lt * 0.04)), l: p.clone().add(V(0, 0.12, 0)), fov: 38, focus: 0.8, ap: 0.0022 }; } },
  // 37 the window: snow falling in the dark
  { a: 56.05, set: "home", at: HO, look: "home", run: ({ Wd, t, lt }) => { const p = HO.clone().add(V(0, 0.07, 0.1)); catPose(Wd, "SittingIdle", 0, p, 0.4, true, 1); twist(Wd.cat, "Head_22", 0.15, 0, 0.15);
      snowfall(Wd, t, HO.clone().add(V(-1.2, 1.6, -2.6)), false);
      return { p: HO.clone().add(V(-0.6 - lt * 0.08, 1.2, 1.6)), l: HO.clone().add(V(-1.2, 1.5, -1.1)), fov: 40, focus: 2.9, ap: 0.001 }; } },
  // 38 "And at his store, three out of four visitors..." : summer again, the door opens, tourists come in
  { a: L(22), set: "inside", at: IN, look: "inside", run: ({ Wd, t, lt }) => { Wd.props.door.rotation.y = -1.2 * ease(lt / 0.6);
      [0, 2].forEach((k, i) => { const u = Math.max(0, lt - 0.3 - i * 0.5); const p = IN.clone().add(V(6.4 - u * 1.1, 0, 4.5 - u * 0.4 + i * 0.5)); stand(P(Wd, k), p, -Math.PI / 2 - 0.35, u > 0 && u < 1.9 ? "Walk" : "Idle", t + i); P(Wd, k).root.visible = u > 0; });
      return { p: IN.clone().add(V(3.3, 1.55, 2.5)), l: IN.clone().add(V(5.6, 1.2, 4.5)), fov: 48, focus: 3.1, ap: 0.0008 }; } },
  // 39 at the counter, looking around
  { a: 59.6, set: "inside", at: IN, look: "inside", run: ({ Wd, t, lt }) => { [0, 2].forEach((k, i) => { const p = IN.clone().add(V(0.4 + i * 1.1, 0, 1.05 + i * 0.2)); stand(P(Wd, k), p, Math.PI + 0.2 - i * 0.4, "Idle", t + i); twist(P(Wd, k), "Head", 0, 0.6 * Math.sin(t * 1.3 + i * 2), 0); });
      return { p: IN.clone().add(V(-0.4 + lt * 0.1, 1.25, -1.1)), l: IN.clone().add(V(1.0, 1.55, 1.1)), fov: 42, focus: 2.4, ap: 0.0012 }; } },
  // 40 the empty blanket, the margarita glass
  { a: 61.45, set: "inside", at: IN, look: "inside", run: ({ Wd, t, lt }) => { const a = P(Wd, 2); const p = IN.clone().add(V(1.5, 0, 1.25)); stand(a, p, Math.PI - 0.2, "Idle", t); twist(a, "Head", 0.1, 0.75 * Math.sin((lt + 0.4) * 2.2), 0);
      const hp = a.bones["Head"].getWorldPosition(V(0, 0, 0)); return { p: hp.clone().add(V(-0.35, -0.05, -1.05)), l: hp.clone().add(V(0, -0.05, 0)), fov: 38, focus: 1.1, ap: 0.002 }; } },
  // 41 "Where's the mayor?" : the porch step, empty; a tourist looks around
  { a: L(23) - 0.1, set: "inside", at: IN, look: "inside", run: ({ Wd, t, lt }) => { stand(P(Wd, 2), IN.clone().add(V(1.6, 0, 1.6)), Math.PI - 0.2, "Idle", t); stand(P(Wd, 0), IN.clone().add(V(0.2, 0, 1.9)), Math.PI + 0.3, "Idle", t + 1);
      return { p: PAD().add(V(-1.2 + lt * 0.05, 0.32, 0.3)), l: PAD().add(V(0, 0.04, 0)), fov: 38, focus: 1.22, ap: 0.002 }; } },
];

const shotAt = (t: number) => { let i = 0; for (let k = 0; k < SHOTS.length; k++) if (t >= SHOTS[k].a) i = k; return i; };

const Header: React.FC = () => (
  <AbsoluteFill style={{ alignItems: "center", pointerEvents: "none" }}>
    <div style={{ position: "absolute", top: "8.5%", width: "86%", textAlign: "center", fontFamily: "'Inter Display', 'Inter', sans-serif",
      fontWeight: 900, fontSize: 66, lineHeight: 1.1, textTransform: "uppercase", color: "#ffffff",
      WebkitTextStroke: "12px #0c0a0e", paintOrder: "stroke fill", textShadow: "0 5px 0 rgba(0,0,0,0.7)" }}>{HEADER}</div>
  </AbsoluteFill>
);

export const StubbsShort: React.FC = () => {
  const f = useCurrentFrame(); const ref = useRef<HTMLCanvasElement>(null); const [h] = useState(() => delayRender("stubbs", { timeoutInMilliseconds: 240000 }));
  const ip = getInputProps() as any;
  useEffect(() => {
    const R = rig();
    build(R.renderer).then((Wd) => {
      if (!Wd.props.bb) { const bb = new THREE.Mesh(new THREE.SphereGeometry(0.0045, 16, 12), new THREE.MeshStandardMaterial({ color: "#b87333", roughness: 0.25, metalness: 1 })); bb.castShadow = true; Wd.scene.add(bb); Wd.props.bb = bb; }
      const t = f / FPS; const si = shotAt(t); const S = SHOTS[si]; const lt = t - S.a; const dur = (SHOTS[si + 1]?.a ?? TOTAL / FPS) - S.a;
      hideAll(Wd); Wd.props.bb.visible = false; for (const [k, g] of Object.entries(Wd.sets)) g.visible = k === S.set;
      applyLook(Wd, S.look, S.at);
      let c = S.run({ Wd, t, f, lt, dur });
      if (ip.test) { // cat turntable: the clips side by side
        hideAll(Wd); for (const [k, g] of Object.entries(Wd.sets)) g.visible = k === "street"; applyLook(Wd, "summer", STREET);
        const clip = ["Idle", "WalkClean", "SitDown", "Sit", "StandUp"][Number(ip.test) - 1] || "Idle"; catPose(Wd, clip, Number(ip.tt ?? 0.5), V(0, 0, 0), 0, false);
        const ang = Number(ip.ang || 0); c = { p: V(1.3 * Math.sin(ang), 0.35, 1.3 * Math.cos(ang)), l: V(0, 0.18, 0), fov: 40 }; }
      Wd.sun.target.position.copy(c.l); Wd.sun.position.copy(c.l).add(Wd.sun.position.clone().sub(S.at).normalize().multiplyScalar(60)); Wd.sun.target.updateMatrixWorld();
      R.cam.position.copy(c.p); R.cam.lookAt(c.l); R.cam.fov = c.fov; R.cam.updateProjectionMatrix();
      R.render.scene = Wd.scene; (R.bokeh as any).scene = Wd.scene;
      const u = (R.bokeh as any).uniforms; u.focus.value = c.focus ?? c.p.distanceTo(c.l); u.aperture.value = c.ap ?? 0.0; u.maxblur.value = 0.01; R.bokeh.enabled = (c.ap ?? 0) > 0 && !ip.nobokeh;
      const fl = S.flash && lt * FPS < 3 ? [0.85, 0.5, 0.2][Math.floor(lt * FPS)] : 0;
      (R.grain.uniforms as any).t.value = f * 0.731; (R.grain.uniforms as any).flash.value = fl;
      if (ip.dbg) { const bb = new THREE.Box3().setFromObject(Wd.cat.root); console.log("STUBBS DBG", JSON.stringify({ si, set: S.set, cat: Wd.cat.root.visible, cmin: bb.min.toArray().map((x) => +x.toFixed(2)), cmax: bb.max.toArray().map((x) => +x.toFixed(2)), head: HEAD(Wd).toArray().map((x) => +x.toFixed(2)), cam: c.p.toArray().map((x) => +x.toFixed(2)) })); }
      R.composer.render(); const ctx = ref.current!.getContext("2d")!; ctx.drawImage(R.renderer.domElement, 0, 0, W, H); continueRender(h);
    }).catch((e) => { console.error("STUBBS ERR", e?.message || e, e?.stack); continueRender(h); });
  }, [f]);
  return <AbsoluteFill style={{ background: "#000" }}><canvas ref={ref} width={W} height={H} style={{ width: "100%", height: "100%" }} />
    {!ip.noText && <><Header /><Captions y={0.74} /></>}</AbsoluteFill>;
};
