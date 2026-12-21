import React, { useEffect, useRef, useState } from "react";
import { AbsoluteFill, useCurrentFrame, delayRender, continueRender, getInputProps } from "remotion";
import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { ShaderPass } from "three/examples/jsm/postprocessing/ShaderPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { BokehPass } from "three/examples/jsm/postprocessing/BokehPass.js";
import { build, World, pose, twist, Actor, BEACH, YARD, TENT, CAMP, OFFICE, VILLA, HUT, rnd, seed } from "./world";
import { FPS, TOTAL, HEADER, LINE, WORD } from "./story";
import { Captions } from "./captions";

export const CHIPS_FRAMES = TOTAL;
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
  const cam = new THREE.PerspectiveCamera(40, W / H, 0.03, 1500);
  const composer = new EffectComposer(renderer); composer.setSize(W, H);
  const render = new RenderPass(new THREE.Scene(), cam); composer.addPass(render);
  const bokeh = new BokehPass(new THREE.Scene(), cam, { focus: 5, aperture: 0.002, maxblur: 0.008 }); composer.addPass(bokeh);
  const bloom = new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), 0.35, 0.5, 0.9); composer.addPass(bloom);
  composer.addPass(new OutputPass());
  const grain = new ShaderPass({ uniforms: { tDiffuse: { value: null }, t: { value: 0 }, flash: { value: 0 }, warm: { value: 0 } }, vertexShader: "varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }",
    fragmentShader: "uniform sampler2D tDiffuse; uniform float t; uniform float flash; uniform float warm; varying vec2 v; float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233))+t)*43758.5453); } void main(){ vec4 c = texture2D(tDiffuse, v); float d = distance(v, vec2(.5)); c.rgb *= 1. - 0.42*smoothstep(.38,.9,d); c.rgb += (h(v*vec2(1080.,1920.))-.5)*0.035; c.rgb = mix(c.rgb, c.rgb*vec3(1.05,1.0,0.92), .5+warm); c.rgb = mix(c.rgb, vec3(1.), flash); gl_FragColor = c; }" });
  composer.addPass(grain);
  RIG = { renderer, composer, cam, grain, bokeh, bloom, render }; return RIG;
}

// ---------------- looks (light presets)
type Look = "dawn" | "day" | "night" | "tent" | "office" | "villa" | "dusk" | "yard" | "inside";
function applyLook(Wd: World, look: Look, at: THREE.Vector3) {
  const s = Wd.scene, sun = Wd.sun, hemi = Wd.hemi, fill = Wd.fill;
  const set = (bg: THREE.Texture | THREE.Color, env: THREE.Texture | null, fog: [string, number] | null, sunC: string, sunI: number, sunDir: THREE.Vector3, hemiSky: string, hemiG: string, hemiI: number, fillI: number, exp: number, bgI = 1, envI = 1) => {
    s.background = bg; s.environment = env; s.backgroundIntensity = bgI; s.environmentIntensity = envI; s.fog = fog ? new THREE.FogExp2(fog[0], fog[1]) : null;
    sun.color.set(sunC); sun.intensity = sunI; sun.position.copy(at).add(sunDir.clone().multiplyScalar(60)); sun.target.position.copy(at); sun.target.updateMatrixWorld();
    hemi.color.set(hemiSky); hemi.groundColor.set(hemiG); hemi.intensity = hemiI; fill.intensity = fillI; fill.position.copy(at).add(V(-sunDir.x, 0.6, -sunDir.z).multiplyScalar(40)); fill.target = sun.target;
    RIG!.renderer.toneMappingExposure = exp; };
  const E = Wd.env;
  if (look === "dawn") set(E.sunBg, E.sun, ["#d8b99a", 0.0065], "#ffc48a", 3.4, V(-0.45, 0.32, -0.85).normalize(), "#c8d0e0", "#7a6650", 0.65, 0.5, 0.95, 0.9, 0.7);
  if (look === "day") set(E.mornBg, E.morn, ["#cfd6dc", 0.004], "#fff0d8", 3.2, V(-0.5, 0.75, -0.4).normalize(), "#d2dcec", "#8a7a60", 0.8, 0.5, 0.95, 1, 0.8);
  if (look === "yard") set(E.mornBg, E.morn, ["#cfe0ee", 0.004], "#fff4e0", 3.3, V(0.55, 0.8, 0.6).normalize(), "#d8e6f6", "#6f8a4a", 0.9, 0.5, 1.0, 1, 0.9);
  if (look === "dusk") set(E.sunBg, E.sun, ["#c99a74", 0.006], "#ff9a55", 3.0, V(0.6, 0.18, -0.75).normalize(), "#b8a8b8", "#5a4636", 0.6, 0.4, 0.95, 0.85, 0.6);
  if (look === "night") set(new THREE.Color("#14223d"), E.mist, ["#16264a", 0.012], "#b4c8f4", 3.2, V(0.35, 0.6, 0.7).normalize(), "#4a5f8c", "#1c1610", 1.0, 0.7, 1.6, 1, 0.16);
  if (look === "villa") set(new THREE.Color("#0f1a30"), E.mist, ["#111c33", 0.01], "#a9c0f0", 1.8, V(-0.4, 0.7, 0.6).normalize(), "#3a4e78", "#18120e", 0.6, 0.3, 1.3, 1, 0.1);
  if (look === "tent") set(new THREE.Color("#1a140c"), E.mist, null, "#ffe2b0", 0.6, V(0.3, 0.9, 0.2).normalize(), "#7a6a50", "#2a2014", 0.6, 0.0, 1.3, 1, 0.25);
  if (look === "office") set(new THREE.Color("#2a241c"), E.morn, null, "#cfe0ff", 0.0, V(-0.3, 0.6, -0.8).normalize(), "#d6d0c4", "#3a2a1c", 0.3, 0.0, 0.8, 1, 0.2);
  if (look === "inside") set(E.sunBg, E.sun, ["#2a2018", 0.01], "#ffc48a", 3.2, V(-0.15, 0.35, 0.95).normalize(), "#8a7a68", "#3a3028", 0.6, 0.0, 1.25, 1, 0.45);
}

// ---------------- actors helpers
const place = (a: { root: THREE.Object3D }, p: THREE.Vector3, ry: number) => { a.root.position.copy(p); a.root.rotation.order = "XYZ"; a.root.rotation.set(0, ry, 0); a.root.visible = true; };
const handsUp = (a: Actor, k = 1) => { // arms raised: upper arms up beside the head, forearms bent back
  twist(a, "UpperArm.L", 0, 0, -1.45 * k); twist(a, "UpperArm.R", 0, 0, 1.45 * k); twist(a, "LowerArm.L", 0, 0, -0.75 * k); twist(a, "LowerArm.R", 0, 0, 0.75 * k); };
const DOGY = 0; // dog model forward = +z (checked in stills)
const face = (from: THREE.Vector3, to: THREE.Vector3) => Math.atan2(to.x - from.x, to.z - from.z);

// beach dog run: from the handler (behind sandbags) to the hut door
const RUN0 = V(1.5, 0, 11.2), RUN1 = V(HUT.x, 0, HUT.z + 0.6);
const runAt = (Wd: World, u: number) => { const p = lv(RUN0, RUN1, cl(u / 3.4)); p.x += 0.9 * Math.sin(u * 1.3) * (1 - cl(u / 3.4)); p.y = Wd.hBeach(p.x, p.z); return p; };

type Ctx = { Wd: World; t: number; f: number; lt: number; dur: number };
type Cam = { p: THREE.Vector3; l: THREE.Vector3; fov: number; focus?: number; ap?: number };
type Shot = { a: number; set: string; at: THREE.Vector3; look: Look; run: (c: Ctx) => Cam; flash?: boolean };

const hideAll = (Wd: World) => {
  for (const a of [...Wd.people.us, ...Wd.people.it, Wd.people.gen, Wd.people.mp]) a.root.visible = false;
  Wd.dog.root.visible = false; Wd.dog.ball.visible = false; Wd.dog.medals.visible = false; Wd.dog.ribbon.visible = false; Wd.dog.bandage.visible = false;
  Wd.fx.flashes.forEach((s) => (s.visible = false)); Wd.fx.puffs.forEach((s) => (s.visible = false)); Wd.fx.smokes.forEach((s) => (s.visible = false)); Wd.fx.cigar.forEach((s) => (s.visible = false)); Wd.fx.dust.visible = false;
};
const rear = (Wd: World, k: number) => { const r = Wd.dog.root; const ry = r.rotation.y; r.rotation.order = "YXZ"; r.rotation.set(-k, ry, 0); r.updateMatrixWorld(true); };
const dogPose = (Wd: World, clip: string, t: number, p: THREE.Vector3, ry: number, loop = true) => { const d = Wd.dog; place(d, p, ry + DOGY); d.root.rotation.order = "XYZ"; pose(d, clip, t, loop); };
const muzzle = (Wd: World, t: number, on: boolean, k = 1) => { // MG flashes at the hut slit
  const s = Wd.fx.flashes[0]; if (!on) return; const ph = Math.floor(t * 30) % 3; s.visible = ph !== 2; const w = (ph ? 1.1 : 0.7) * k;
  s.position.copy(HB(Wd)).add(V(1.55, 1.2, 0.5)); s.scale.set(w, w, 1); s.material.rotation = t * 7; };
const puffs = (Wd: World, t: number, around: THREE.Vector3, spread: number, rate = 9) => { // sand kicked up by bullets
  Wd.fx.puffs.forEach((s, i) => { const k = Math.floor(t * rate / Wd.fx.puffs.length * 1 + i / Wd.fx.puffs.length); const u = (t * rate / Wd.fx.puffs.length + i / Wd.fx.puffs.length) % 1;
    seed(1000 + i * 31 + k * 7); const x = around.x + (rnd() - 0.5) * spread, z = around.z + (rnd() - 0.5) * spread; s.visible = true;
    s.position.set(x, Wd.hBeach(x, z) + 0.15 + 0.9 * u, z); const sc = 0.25 + 1.3 * u; s.scale.set(sc, sc * 1.4, 1); s.material.opacity = 0.85 * (1 - u) * cl(u * 8); }); };
const smoke = (Wd: World, t: number, base: THREE.Vector3, night = false) => Wd.fx.smokes.forEach((s) => { const u = (t * 0.06 + s.userData.ph) % 1; s.visible = true;
  s.position.set(base.x + s.userData.x + 4 * u, base.y + 1 + 14 * u, base.z + s.userData.z); const k = 5 + 12 * u; s.scale.set(k, k, 1); s.material.opacity = (night ? 0.25 : 0.55) * Math.sin(Math.PI * u); });
const dustOn = (Wd: World, at: THREE.Vector3, t: number) => { Wd.fx.dust.visible = true; Wd.fx.dust.position.set(at.x + 0.2 * Math.sin(t * 0.3), at.y + 0.05 * t % 1, at.z); };
const waves = (Wd: World, t: number) => { Wd.fx.seaTex.offset.set(t * 0.01, t * 0.017); (Wd.props.foam as THREE.Mesh).position.z = 14.8 + 0.5 * Math.sin(t * 0.9); };
const wave = (Wd: World, t: number) => { const f = Wd.props.flag as THREE.Mesh; const p = f.geometry.attributes.position as THREE.BufferAttribute; const b = (f as any).base as Float32Array;
  for (let i = 0; i < p.count; i++) { const x = b[i * 3], y = b[i * 3 + 1]; const u = (x + 1.3) / 2.6; p.setZ(i, u * 0.22 * Math.sin(x * 2.4 - t * 6 + y * 0.8)); p.setY(i, y - u * 0.08 * Math.abs(Math.sin(t * 2))); } p.needsUpdate = true; f.geometry.computeVertexNormals(); };
// prone soldiers behind the sandbag line
const prone = (Wd: World, t: number) => { Wd.people.us.forEach((a, i) => { if (i > 6) return; const x = -8 + i * 2.5 + (i === 3 ? 1.1 : 0), z = 12.2 + 0.3 * Math.sin(i * 2); a.root.visible = true;
  a.root.position.set(x, Wd.hBeach(x, z) + 0.17, z); a.root.rotation.order = "YXZ"; a.root.rotation.set(Math.PI / 2 - 0.12, Math.PI + 0.15 * Math.sin(i * 5), 0); pose(a, "Idle_Gun", t + i * 0.7);
  twist(a, "Neck", -0.5, 0, 0); twist(a, "Head", -0.4 + 0.2 * Math.sin(t * 2 + i), 0, 0); }); };
const G = (Wd: World, x: number, y: number, z: number) => V(x, Wd.hBeach(x, z) + y, z);
const DH = (Wd: World) => { Wd.dog.root.updateMatrixWorld(true); return (Wd.dog.bones as any)["SnoutUpper_metarig"].getWorldPosition(V(0, 0, 0)) as THREE.Vector3; };
const HAND = (Wd: World) => { const g = Wd.people.gen; g.root.updateMatrixWorld(true); return (g.bones as any)["Wrist.R"].getWorldPosition(V(0, 0, 0)) as THREE.Vector3; };
const HB = (Wd: World) => (Wd.props.hut as THREE.Object3D).position.clone();

const L = LINE;
const SHOTS: Shot[] = [
  // 0  "This dog charged a machine gun alone." : the charge, low and in front of the dog; bullets kicking up sand; the sea and boats behind
  { a: 0, set: "beach", at: BEACH, look: "dawn", run: ({ Wd, t }) => { const u = 1.0 + t * 0.9; const d = runAt(Wd, u); dogPose(Wd, "RunCycle", t * 1.15, d, face(d, RUN1));
      puffs(Wd, t, d.clone().add(V(0.3, 0, -0.6)), 4.5, 10); smoke(Wd, t, BEACH); waves(Wd, t); prone(Wd, t);
      const dir = RUN1.clone().sub(RUN0).normalize(); const c = d.clone().add(dir.clone().multiplyScalar(2.3)).add(V(0.9, 0, 0)); return { p: G(Wd, c.x, 0.42, c.z), l: d.clone().add(V(-0.2, 0.5, 0.6)), fov: 36, focus: 2.4, ap: 0.0028 }; } },
  // 1  behind the dog: the hut on the rise, the gun flashing in the slit
  { a: 1.45, set: "beach", at: BEACH, look: "dawn", run: ({ Wd, t }) => { const u = 1.7 + (t - 1.45) * 0.9; const d = runAt(Wd, u); dogPose(Wd, "RunCycle", t * 1.15, d, face(d, RUN1));
      muzzle(Wd, t, true, 0.55); puffs(Wd, t + 3, d.clone().add(V(0, 0, -2.2)), 5, 10); smoke(Wd, t, BEACH);
      const c = d.clone().add(V(-0.6, 0, 2.6)); return { p: G(Wd, c.x, 0.6, c.z), l: HB(Wd).add(V(0.8, 1.5, 0)), fov: 34, focus: 2.7, ap: 0.0012 }; } },
  // 2  "It had his whole platoon pinned down on the beach." : low along the line of men behind the sandbags
  { a: L(1), set: "beach", at: BEACH, look: "dawn", run: ({ Wd, t, lt }) => { prone(Wd, t); puffs(Wd, t, V(-3, 0, 8.6), 10, 12); smoke(Wd, t, BEACH); waves(Wd, t);
      dogPose(Wd, "IdleLieDown", t, G(Wd, 1.5, 0.0, 11.2), Math.PI);
      return { p: G(Wd, -12.5 + lt * 0.3, 1.25, 12.9), l: G(Wd, -3, 0.25, 11.6), fov: 32, focus: 9.5, ap: 0.0010 }; } },
  // 3  wide: the landing beach seen from beside the hut (boats, ships, smoke)
  { a: 4.4, set: "beach", at: BEACH, look: "dawn", run: ({ Wd, t, lt }) => { prone(Wd, t); smoke(Wd, t, BEACH); waves(Wd, t); puffs(Wd, t, V(-1, 0, 8.6), 14, 14);
      dogPose(Wd, "IdleLieDown", t, G(Wd, 1.5, 0.0, 11.2), Math.PI);
      muzzle(Wd, t, true, 0.7); return { p: G(Wd, -1.5 + lt * 0.25, 1.7, 15.2), l: HB(Wd).add(V(0.5, 0.4, 0)), fov: 36, focus: 6, ap: 0.0006 }; } },
  // 4  "He tore free of his handler..." : the dog bursts over the sandbags past his handler
  { a: L(2), set: "beach", at: BEACH, look: "dawn", run: ({ Wd, t, lt }) => { prone(Wd, t); smoke(Wd, t, BEACH); waves(Wd, t); puffs(Wd, t, V(0, 0, 8.0), 6, 10);
      const u = Math.max(0, lt - 0.3); const d = u > 0 ? runAt(Wd, u * 0.9) : G(Wd, 1.5, 0, 11.2);
      if (u > 0) dogPose(Wd, u < 0.6 ? "Jump" : "RunCycle", u < 0.6 ? 0.35 + u * 1.2 : u * 1.15, d, face(d, RUN1), u >= 0.6); else dogPose(Wd, "IdleLieDown", t, d, Math.PI);
      if (u > 0 && u < 0.6) Wd.dog.root.position.y += 0.45 * Math.sin(Math.PI * u / 0.6);
      return { p: G(Wd, 3.0, 1.45, 14.6), l: G(Wd, 1.0, 0.5, 6.0), fov: 40, focus: 4.5, ap: 0.001 }; } },
  // 5  ...and ran straight into the hut it was firing from
  { a: 7.7, set: "beach", at: BEACH, look: "dawn", run: ({ Wd, t, lt }) => { const u = 1.0 + lt * 1.0; const d = runAt(Wd, Math.min(u, 3.4)); if (u > 3.4) d.z -= (u - 3.4) * 3.2;
      dogPose(Wd, "RunCycle", t * 1.15, d, face(d, RUN1.clone().add(V(0, 0, -3)))); if (u > 3.4) Wd.dog.root.position.y = HB(Wd).y;
      Wd.dog.root.visible = d.z > HUT.z - 1.0; muzzle(Wd, t, lt < 1.6, 1.0); smoke(Wd, t, BEACH); puffs(Wd, t, d.clone().add(V(0, 0, -0.5)), 4, lt < 1.6 ? 9 : 0.0001);
      const c = runAt(Wd, Math.min(u, 2.8)); const l = lv(d.clone().add(V(0, 0.5, 0)), HB(Wd).add(V(0, 1.2, 0)), 0.45); return { p: G(Wd, c.x + 0.5, 0.6, c.z + 3.0), l, fov: 36, focus: 4, ap: 0.0009 }; } },
  // 6  "He ripped the gun right off its mount." : inside, the gunners, the dog lands on the gun, it topples
  { a: L(3), set: "beach", at: BEACH, look: "inside", run: ({ Wd, t, lt }) => { const hb = HB(Wd);
      const g1 = Wd.people.it[0], g2 = Wd.people.it[1]; place(g1, hb.clone().add(V(1.2, 0.05, -1.55)), 0.1); pose(g1, lt < 0.9 ? "Idle_Gun_Shoot" : "HitRecieve", lt < 0.9 ? t : lt - 0.9, lt < 0.9);
      place(g2, hb.clone().add(V(0.1, 0.05, -2.7)), 0.7); pose(g2, lt < 1.1 ? "Idle_Gun" : "HitRecieve_2", lt < 1.1 ? t : lt - 1.1, lt < 1.1);
      const mg = Wd.props.mg, mount = Wd.props.mgMount; const k = ease((lt - 0.75) / 0.6);
      mg.position.set(1.55 - 0.5 * k, 1.2 - 1.05 * k, -0.7 - 0.5 * k); mg.rotation.set(-0.5 * k, 0.8 * k, 1.3 * k); mount.rotation.set(0.0, 0, 0.9 * ease((lt - 0.9) / 0.5)); mount.position.y = 1.1 - 0.45 * ease((lt - 0.9) / 0.5);
      const p0 = hb.clone().add(V(0, 0.05, 0.4)), p1 = hb.clone().add(V(1.3, 0.75, -0.55)), p2 = hb.clone().add(V(1.0, 0.05, -1.2));
      const dp = lt < 0.75 ? lv(p0, p1, ease(lt / 0.75)).add(V(0, 0.4 * Math.sin(Math.PI * cl(lt / 0.75)), 0)) : lv(p1, p2, ease((lt - 0.75) / 0.5));
      dogPose(Wd, lt < 1.25 ? "Jump" : "Idle1", lt < 1.25 ? 0.3 + lt * 0.8 : t, dp, lt < 0.75 ? face(p0, p1) : 2.5, lt >= 1.25); if (lt > 1.25) { twist(Wd.dog, "spine.011_metarig", 0.3, 0, 0); twist(Wd.dog, "SnoutLower_metarig", 0.5, 0, 0); }
      dustOn(Wd, hb.clone().add(V(0, 0, -2)), t);
      return { p: hb.clone().add(V(-1.9, 1.5, -2.2)), l: hb.clone().add(V(1.2, 0.9, -1.0)), fov: 50, focus: 3.2, ap: 0.001 }; } },
  // 7  "Then a soldier stumbled out the door, with the dog at his throat."
  { a: L(4), set: "beach", at: BEACH, look: "dawn", run: ({ Wd, t, lt }) => { const hb = HB(Wd);
      const s = Wd.people.it[0]; const fw = ease(lt / 1.8) * 2.0; const sp = hb.clone().add(V(0.1 + 0.2 * Math.sin(lt * 3), 0, 0.2 + fw)); sp.y = Math.max(hb.y, Wd.hBeach(sp.x, sp.z));
      place(s, sp, 0.15 + 0.15 * Math.sin(lt * 4)); pose(s, "HitRecieve", 0.25 + lt * 0.3, false); twist(s, "UpperArm.L", 0.9, 0, -0.5); twist(s, "UpperArm.R", 0.9, 0, 0.5);
      const dp = sp.clone().add(V(0.02, 0.32, 0.5)); dogPose(Wd, "Jump", 0.5, dp, Math.PI + 0.15, false); rear(Wd, 1.05); twist(Wd.dog, "SnoutLower_metarig", 0.35, 0, 0);
      smoke(Wd, t, BEACH); return { p: hb.clone().add(V(3.0, 1.15, 5.6)), l: sp.clone().add(V(0, 1.05, 0.2)), fov: 36, focus: 5.2, ap: 0.0012 }; } },
  // 8  closer: the stumble
  { a: 14.2, set: "beach", at: BEACH, look: "dawn", run: ({ Wd, t, lt }) => { const hb = HB(Wd);
      const s = Wd.people.it[0]; const sp = hb.clone().add(V(0.2 + lt * 0.1, 0, 2.2 + lt * 0.4)); sp.y = Math.max(hb.y, Wd.hBeach(sp.x, sp.z));
      place(s, sp, -0.2 + 0.1 * Math.sin(lt * 5)); pose(s, "HitRecieve_2", 0.2 + lt * 0.3, false); twist(s, "UpperArm.L", 0.9, 0, -0.5); twist(s, "UpperArm.R", 0.9, 0, 0.5);
      const dp = sp.clone().add(V(-0.06, 0.5, 0.42)); dogPose(Wd, "Jump", 0.5, dp, Math.PI - 0.2, false); rear(Wd, 1.2); twist(Wd.dog, "SnoutLower_metarig", 0.3 + 0.15 * Math.sin(t * 22), 0, 0);
      smoke(Wd, t, BEACH); return { p: sp.clone().add(V(1.5, 1.15, 2.1)), l: sp.clone().add(V(-0.1, 1.0, 0.35)), fov: 38, focus: 2.6, ap: 0.002 }; } },
  // 9  "Three more came out behind him, hands up."
  { a: L(5), set: "beach", at: BEACH, look: "dawn", run: ({ Wd, t, lt }) => { const hb = HB(Wd);
      const s0 = Wd.people.it[0]; const p0 = hb.clone().add(V(1.3, 0, 3.6)); p0.y = Math.max(hb.y, Wd.hBeach(p0.x, p0.z)); place(s0, p0, Math.PI - 0.4); pose(s0, "Idle", t); handsUp(s0, 0.9);
      const dp = hb.clone().add(V(0.6, 0, 4.6)); dp.y = Math.max(hb.y, Wd.hBeach(dp.x, dp.z)); dogPose(Wd, "Idle1", t, dp, Math.PI + 0.35); twist(Wd.dog, "SnoutLower_metarig", 0.25 + 0.1 * Math.sin(t * 9), 0, 0);
      [1, 2, 3].forEach((k) => { const a = Wd.people.it[k]; const tt = lt - (k - 1) * 0.6; const zz = Math.min(0.1 + Math.max(0, tt) * 1.2, 2.1); const xx = -1.2 + (k - 1) * 0.95;
        const p = hb.clone().add(V(lerp(0, xx, cl((zz - 0.6) / 1.2)), 0, zz)); p.y = Math.max(hb.y, Wd.hBeach(p.x, p.z)); place(a, p, Math.PI); a.root.visible = tt > -0.3;
        pose(a, zz < 2.1 && tt > 0 ? "Walk" : "Idle", t + k); handsUp(a, 1); });
      smoke(Wd, t, BEACH); return { p: hb.clone().add(V(-1.0, 1.4, 8.8)), l: hb.clone().add(V(0.3, 1.05, 2.4)), fov: 44, focus: 7, ap: 0.0008 }; } },
  // 10 "One dog." : hero shot, low
  { a: WORD("one", 0) - 0.05, set: "beach", at: BEACH, look: "dawn", run: ({ Wd, t, lt }) => { const dp = HB(Wd).add(V(0.6, 0, 4.6)); dp.y = Math.max(HB(Wd).y, Wd.hBeach(dp.x, dp.z)); dogPose(Wd, "Idle1", t, dp, 0.35); smoke(Wd, t, BEACH);
      return { p: dp.clone().add(V(0.5, 0.22, 2.1 - lt * 0.25)), l: dp.clone().add(V(0, 0.55, 0)), fov: 36, focus: 2.0, ap: 0.003 }; } },
  // 11 "Four prisoners." : the four Italians, hands up, the dog in front; GIs arriving
  { a: WORD("four", 0) - 0.05, set: "beach", at: BEACH, look: "dawn", run: ({ Wd, t, lt }) => { const base = HB(Wd).add(V(0, 0, 4.0));
      [0, 1, 2, 3].forEach((k) => { const a = Wd.people.it[k]; const p = base.clone().add(V(-1.8 + k * 1.2, 0, -0.3 + 0.2 * Math.sin(k * 3))); p.y = Math.max(HB(Wd).y, Wd.hBeach(p.x, p.z)); place(a, p, 0.1 * (k - 1.5)); pose(a, "Idle", t + k); handsUp(a, 1); });
      const dp = base.clone().add(V(0.1, 0, 1.5)); dp.y = Wd.hBeach(dp.x, dp.z); dogPose(Wd, "Idle1", t, dp, Math.PI + 0.1); smoke(Wd, t, BEACH);
      [0, 1].forEach((k) => { const a = Wd.people.us[k]; a.root.rotation.order = "XYZ"; const p = base.clone().add(V(3.2 + k * 1.1 - lt * 1.1, 0, 3.4 - lt * 0.5 + k * 0.6)); p.y = Wd.hBeach(p.x, p.z); place(a, p, -2.2); pose(a, "Walk", t + k); });
      return { p: base.clone().add(V(0.7, 1.15, 6.6)), l: base.clone().add(V(0.2, 0.9, 0.6)), fov: 44, focus: 5.5, ap: 0.0008 }; } },
  // 12 "A year earlier, Chips was a New York family's pet." : the lawn, the red ball (white flash in)
  { a: L(8), set: "yard", at: YARD, look: "yard", flash: true, run: ({ Wd, t, lt }) => { const Y = YARD; const bx = -2 + lt * 2.4; const bounce = Math.abs(Math.sin(lt * 4.2)) * 0.7 * Math.exp(-lt * 0.5);
      Wd.dog.ball.visible = true; Wd.dog.ball.position.set(Y.x + bx, 0.075 + bounce, 1.2 + 0.3 * lt); const dp = V(Y.x + bx - 1.5, 0, 1.1 + 0.3 * lt); dogPose(Wd, "RunCycle", t * 1.1, dp, Math.PI / 2 - 0.1);
      return { p: V(Y.x + bx - 0.5, 0.7, 5.2), l: V(Y.x + bx - 0.8, 0.55, 0.8), fov: 38, focus: 4.2, ap: 0.0012 }; } },
  // 13 the pet: sitting by the porch steps, the ball at his paws
  { a: 23.4, set: "yard", at: YARD, look: "yard", run: ({ Wd, t, lt }) => { const Y = YARD; const dp = V(Y.x + 0.8, 0, -2.4); dogPose(Wd, "IdleSit", t, dp, 0.15); twist(Wd.dog, "spine.011_metarig", 0, 0.15 * Math.sin(t * 1.3), 0.12);
      Wd.dog.ball.visible = true; Wd.dog.ball.position.set(Y.x + 0.72, 0.075, -1.8);
      return { p: V(Y.x + 1.1, 0.5, 0.4 - lt * 0.15), l: V(Y.x + 0.75, 0.75, -2.6), fov: 38, focus: 2.6, ap: 0.0022 }; } },
  // 14 "Medics found a scalp wound and powder burns." : the aid tent, bandaged, lantern light
  { a: L(9), set: "tent", at: TENT, look: "tent", run: ({ Wd, t, lt }) => { const T = TENT; const dp = V(T.x + 0.05, 0.56, -0.6); dogPose(Wd, "IdleLieDown", t, dp, Math.PI / 2); Wd.dog.bandage.visible = true;
      const m = Wd.people.us[6]; place(m, V(T.x - 0.2, 0, -1.6), 0.2); pose(m, "Idle_Neutral", t); twist(m, "Neck", 0.35, 0, 0);
      dustOn(Wd, V(T.x, 0, -1), t);
      return { p: V(T.x + 1.35 - lt * 0.1, 1.0, 0.1), l: V(T.x + 0.35, 0.78, -0.6), fov: 40, focus: 1.3, ap: 0.0025 }; } },
  // 15 "And that same night," : ears up in the dark
  { a: L(10), set: "beach", at: BEACH, look: "night", run: ({ Wd, t, lt }) => { const dp = G(Wd, -4, 0, 7.5); dogPose(Wd, "IdleEarTwitch", t, dp, 0.5); twist(Wd.dog, "spine.011_metarig", 0, -0.35 * ease(lt / 0.6), 0); Wd.dog.bandage.visible = true;
      waves(Wd, t); const sn = DH(Wd); return { p: sn.clone().add(V(0.75, 0.12, 1.25)), l: sn.clone().add(V(-0.05, 0.02, -0.15)), fov: 36, focus: 1.45, ap: 0.0025 }; } },
  // 16 "...he caught ten more." : ten prisoners, hands up, in the moonlight
  { a: 29.95, set: "beach", at: BEACH, look: "night", run: ({ Wd, t, lt }) => { waves(Wd, t);
      Wd.people.it.forEach((a, k) => { const p = G(Wd, -7.5 + (k % 5) * 1.25 + lt * 0.7, 0, 3.0 + Math.floor(k / 5) * 1.3 + 0.2 * Math.sin(k * 1.9)); place(a, p, Math.PI / 2 + 0.05 * Math.sin(k)); pose(a, "Walk", t * 0.8 + k * 0.37); handsUp(a, 1); });
      const dp = G(Wd, -1.2 + lt * 0.7, 0, 5.6); dogPose(Wd, "WalkCycle", t, dp, Math.PI / 2); Wd.dog.bandage.visible = true;
      const g = Wd.people.us[0]; const gp = G(Wd, -0.2 + lt * 0.7, 0, 6.4); place(g, gp, Math.PI / 2); pose(g, "Walk", t * 0.8);
      return { p: G(Wd, -2.5 + lt * 0.5, 1.2, 11.5), l: G(Wd, -3.2 + lt * 0.6, 0.8, 4.4), fov: 42 }; } },
  // 17 "His general gave him the Silver Star and a Purple Heart." : the camp, the general walks up to the sitting dog
  { a: L(11), set: "camp", at: CAMP, look: "day", run: ({ Wd, t, lt }) => { const C = CAMP; wave(Wd, t); const dp = V(C.x, 0, -1.0); dogPose(Wd, "IdleSit", t, dp, 0.5); Wd.dog.bandage.visible = false;
      const g = Wd.people.gen; const gp = V(C.x + 1.9 - ease(lt / 1.4) * 0.9, 0, 0.3 - ease(lt / 1.4) * 0.2); place(g, gp, -2.1); pose(g, lt < 1.4 ? "Walk" : "Idle", t); starCount(g, 2);
      Wd.people.us.slice(0, 5).forEach((a, k) => { place(a, V(C.x - 2.0 + k * 1.05, 0, -4.0 - 0.1 * k), 0.1); pose(a, "Idle", t + k * 0.4); });
      return { p: V(C.x + 0.7 + lt * 0.1, 1.45, 5.6), l: V(C.x + 0.55, 0.95, -0.8), fov: 42, focus: 6.0, ap: 0.0008 }; } },
  // 18 the medals on the cushion
  { a: WORD("star", 0) - 0.15, set: "camp", at: CAMP, look: "day", run: ({ Wd, lt }) => { const tb = (Wd.props.table as THREE.Object3D).getWorldPosition(V(0, 0, 0)); Wd.props.ssTable.visible = true; Wd.props.phTable.visible = true; Wd.props.ssTable.position.y = 0.905; Wd.props.phTable.position.y = 0.905; Wd.props.ribbonTable.visible = false;
      return { p: tb.clone().add(V(0.0, 1.38 - lt * 0.04, 0.42 - lt * 0.03)), l: tb.clone().add(V(0.0, 0.9, 0.02)), fov: 32, focus: 0.62, ap: 0.004 }; } },
  // 19 "No dog had ever received either." : proud close-up, the medals on his collar
  { a: L(12), set: "camp", at: CAMP, look: "day", run: ({ Wd, t, lt }) => { const C = CAMP; wave(Wd, t); const dp = V(C.x, 0, -1.0); dogPose(Wd, "IdleSit", t, dp, 0.5); Wd.dog.medals.visible = true; twist(Wd.dog, "spine.011_metarig", -0.12, 0, 0);
      return { p: dp.clone().add(V(0.45, 0.42, 1.25 - lt * 0.08)), l: dp.clone().add(V(0.1, 0.42, 0.25)), fov: 38, focus: 1.25, ap: 0.003 }; } },
  // 20 "Then a veterans' group wrote to President Roosevelt." : the envelope on a desk
  { a: L(13), set: "office", at: OFFICE, look: "office", run: ({ Wd, lt }) => { const O = OFFICE; dustOn(Wd, O, lt); const e = (Wd.props.envelope as THREE.Object3D).getWorldPosition(V(0, 0, 0));
      return { p: e.clone().add(V(0.05 + lt * 0.02, 0.42 - lt * 0.02, 0.22)), l: e.clone().add(V(0.0, 0, -0.01)), fov: 34, focus: 0.47, ap: 0.003 }; } },
  // 21 "Medals, it said, were meant for humans." : the letterhead
  { a: L(14) - 0.2, set: "office", at: OFFICE, look: "office", run: ({ Wd, lt }) => { const e = (Wd.props.letter as THREE.Object3D).getWorldPosition(V(0, 0, 0));
      return { p: e.clone().add(V(0.0, 0.5 - lt * 0.04, 0.12)), l: e.clone().add(V(0.0, 0, -0.08)), fov: 34, focus: 0.5, ap: 0.002 }; } },
  // 22 "Three months later, the Army took back every single one." : the medals lifted off the cushion
  { a: L(15), set: "camp", at: CAMP, look: "day", run: ({ Wd, lt }) => { const tb = (Wd.props.table as THREE.Object3D).getWorldPosition(V(0, 0, 0)); Wd.props.ribbonTable.visible = false;
      const k1 = ease((lt - 0.7) / 0.6), k2 = ease((lt - 1.05) / 0.6); Wd.props.ssTable.position.y = 0.905 + k1 * 0.7; Wd.props.phTable.position.y = 0.905 + k2 * 0.7;
      return { p: tb.clone().add(V(0.05, 1.3, 0.5)), l: tb.clone().add(V(0.0, 0.92, 0.0)), fov: 32, focus: 0.62, ap: 0.0035 }; } },
  // 23 the bare collar; he lies down
  { a: 45.75, set: "camp", at: CAMP, look: "day", run: ({ Wd, t, lt }) => { const C = CAMP; wave(Wd, t); const dp = V(C.x, 0, -1.0); dogPose(Wd, lt < 0.4 ? "IdleSit" : "LayDown", lt < 0.4 ? t : (lt - 0.4) * 0.8, dp, 0.5, lt < 0.4);
      twist(Wd.dog, "Ear.L_metarig", 0, 0, 0.5); twist(Wd.dog, "Ear.R_metarig", 0, 0, -0.5);
      return { p: dp.clone().add(V(0.75, 0.5, 1.5)), l: dp.clone().add(V(0.1, 0.42, 0.15)), fov: 36, focus: 1.6, ap: 0.003 }; } },
  // 24 "So his own soldiers made him a ribbon anyway..." : dusk, the men around him
  { a: L(16), set: "camp", at: CAMP, look: "dusk", run: ({ Wd, t, lt }) => { const C = CAMP; wave(Wd, t); const dp = V(C.x, 0, -1.0); dogPose(Wd, "IdleSit", t, dp, 0.5); Wd.dog.ribbon.visible = lt > 1.2;
      const ring = [[-1.2, -0.4], [-0.5, -1.7], [0.9, -1.9], [1.5, -0.5]];
      ring.forEach(([x, z], k) => { const a = Wd.people.us[k]; place(a, V(dp.x + x, 0, dp.z + z), face(V(x, 0, z), V(0, 0, 0))); pose(a, k === 3 ? "Interact" : "Idle", t + k * 0.5); });
      return { p: dp.clone().add(V(0.2 + lt * 0.1, 1.4, 4.6)), l: dp.clone().add(V(0.1, 0.85, -0.6)), fov: 40, focus: 4.6, ap: 0.0012 }; } },
  // 25 the ribbon: a bronze battle star for every campaign, counting to eight
  { a: 50.25, set: "camp", at: CAMP, look: "dusk", run: ({ Wd, t, lt }) => { const tb = (Wd.props.table as THREE.Object3D).getWorldPosition(V(0, 0, 0)); const r = Wd.props.ribbonTable as THREE.Group; r.visible = true; Wd.props.ssTable.visible = false; Wd.props.phTable.visible = false;
      const t8 = WORD("eight", 0) + 0.12; ((r as any).stars as THREE.Mesh[]).forEach((s, k) => { const ts = lerp(50.85, t8, k / 7); const u = cl((t - ts) * 8); s.visible = u > 0; const sc = u < 1 ? 1.6 - 0.6 * u : 1; s.scale.setScalar(sc); });
      return { p: tb.clone().add(V(0.0 + lt * 0.012, 1.5, 0.52)), l: tb.clone().add(V(0.0, 0.86, 0.2)), fov: 32, focus: 0.7, ap: 0.0025 }; } },
  // 26 "This was a dog who had stood guard over Roosevelt and Churchill at Casablanca." : the villa at night
  { a: L(18), set: "villa", at: VILLA, look: "villa", run: ({ Wd, t, lt }) => { const Vv = VILLA; const dp = V(Vv.x + 1.0, 0, 0.9); dogPose(Wd, "IdleSit", t, dp, 0.0);
      const m = Wd.people.mp; place(m, V(Vv.x - 1.25, 0, 0.8), 0.05); pose(m, "Idle", t);
      return { p: V(Vv.x - 0.1 + lt * 0.15, 1.5, 8.5 - lt * 0.3), l: V(Vv.x, 1.8, 0), fov: 42, focus: 8, ap: 0.0006 }; } },
  // 27 closer: on guard; cigar smoke drifting from the lit window
  { a: 56.85, set: "villa", at: VILLA, look: "villa", run: ({ Wd, t, lt }) => { const Vv = VILLA; const dp = V(Vv.x + 1.0, 0, 0.9); dogPose(Wd, "IdleEarTwitch", t, dp, -0.35);
      Wd.fx.cigar.forEach((s) => { const u = (t * 0.25 + s.userData.ph) % 1; s.visible = true; s.position.set(Vv.x + 4.5 + 0.4 * u + 0.15 * Math.sin(u * 9), 2.6 + 1.6 * u, -0.3 + 0.5 * u); const k = 0.3 + 0.9 * u; s.scale.set(k, k, 1); s.material.opacity = 0.35 * Math.sin(Math.PI * u); });
      const sn = DH(Wd); return { p: sn.clone().add(V(0.55, 0.2, 1.3 - lt * 0.1)), l: sn.clone().add(V(-0.1, 0.05, 0)), fov: 40, focus: 1.4, ap: 0.002 }; } },
  // 28 "Then General Eisenhower came to meet the hero." : four stars, walking in from the tents, past the waiting dog
  { a: L(19), set: "camp", at: CAMP, look: "day", run: ({ Wd, t, lt }) => { const C = CAMP; wave(Wd, t); const dp = V(C.x, 0, 1.5); dogPose(Wd, "IdleSit", t, dp, Math.PI);
      const g = Wd.people.gen; starCount(g, 4); const gp = V(C.x + 0.25, 0, -4.8 + 5.3 * ease(lt / 2.7)); place(g, gp, 0.0); pose(g, lt < 2.6 ? "Walk" : "Idle", t);
      Wd.people.us.slice(0, 3).forEach((a, k) => { place(a, V(C.x - 1.6 + k * 1.6 + (k === 1 ? 1.4 : 0), 0, -3.5 - 0.6 * k), 0.1 * k); pose(a, "Idle", t + k * 0.4); });
      return { p: dp.clone().add(V(-0.45, 0.85, 2.2)), l: V(C.x + 0.15, 1.05, -1.5), fov: 40, focus: 3.5, ap: 0.0012 }; } },
  // 29 "He reached down to pet him." : over the dog's shoulder, the general bends down
  { a: L(20), set: "camp", at: CAMP, look: "day", run: ({ Wd, t, lt }) => { const C = CAMP; const dp = V(C.x, 0, 1.5); dogPose(Wd, "IdleSit", t, dp, Math.PI); twist(Wd.dog, "spine.011_metarig", -0.25 * ease(lt / 1), 0, 0);
      const g = Wd.people.gen; starCount(g, 4); const gp = V(C.x + 0.35, 0, 0.6); place(g, gp, 0.0); pose(g, "Idle", t); reach(g, ease(lt / 1.3));
      return { p: dp.clone().add(V(0.55, 0.5, 1.25)), l: gp.clone().add(V(-0.1, 1.0, 0)), fov: 44, focus: 1.9, ap: 0.0015 }; } },
  // 30 "And, the story goes," : the hand comes down toward the dog's head
  { a: L(21), set: "camp", at: CAMP, look: "day", run: ({ Wd, t, lt }) => { const C = CAMP; const dp = V(C.x, 0, 1.5); dogPose(Wd, "IdleSit", t, dp, Math.PI);
      twist(Wd.dog, "Ear.L_metarig", 0, 0, 0.35); twist(Wd.dog, "Ear.R_metarig", 0, 0, -0.35);
      const g = Wd.people.gen; starCount(g, 4); const gp = V(C.x + 0.35, 0, 0.6); place(g, gp, 0.0); pose(g, "Idle", t); reach(g, 1);
      const sn = DH(Wd); const hw = HAND(Wd); const m = sn.clone().lerp(hw, 0.4); return { p: m.clone().add(V(-0.6, 0.05, -0.95)), l: m, fov: 44, focus: 1.1, ap: 0.0028 }; } },
  // 31 "Chips bit him." : SNAP - the dog springs up at the hand
  { a: WORD("chips", 1) - 0.05, set: "camp", at: CAMP, look: "day", run: ({ Wd, t, lt }) => { const C = CAMP; const dp = V(C.x, 0, 1.5);
      const tb = WORD("bit", 0) - WORD("chips", 1) + 0.05; const k = ease((lt - tb + 0.16) / 0.13), back = ease((lt - tb - 0.03) / 0.22), drop = ease((lt - tb - 0.25) / 0.3);
      const up = k * (1 - drop);
      dogPose(Wd, up > 0.05 ? "Jump" : "IdleSit", up > 0.05 ? 0.5 : t, dp.clone().add(V(0, 0.22 * up, -0.3 * up)), Math.PI, up <= 0.05); if (up > 0.05) rear(Wd, 0.95 * up);
      twist(Wd.dog, "SnoutLower_metarig", 0.75 * Math.sin(Math.PI * cl((lt - tb + 0.16) / 0.26)), 0, 0); twist(Wd.dog, "Ear.L_metarig", 0, 0, 0.45); twist(Wd.dog, "Ear.R_metarig", 0, 0, -0.45);
      const g = Wd.people.gen; starCount(g, 4); const gp = V(C.x + 0.35, 0, 0.6 - 0.4 * back); place(g, gp, 0.0); pose(g, back > 0 ? "HitRecieve" : "Idle", back > 0 ? 0.15 + (lt - tb) * 1.1 : t, back <= 0); reach(g, 1.0 * (1 - back));
      const sh = k > 0 && lt - tb < 0.3 ? 0.03 * Math.sin(lt * 90) : 0; const m = V(C.x, 0.72, 0.9);
      return { p: m.clone().add(V(-1.9 + sh, 0.4, -0.55)), l: m, fov: 48, focus: 2.0, ap: 0.0012 }; } },
];
function starCount(g: Actor, n: number) { g.root.traverse((o: any) => { if (o.isMesh && o.geometry?.type === "ExtrudeGeometry" && o.parent?.parent && o.position.y > 0.03 && o.position.z > 0.165) o.visible = n === 4 || Math.abs(o.position.x) < 0.03; }); }
function reach(g: Actor, k: number) { // bend forward and reach down with the right hand
  twist(g, "Torso", 0.55 * k, 0, 0); twist(g, "Chest", 0.3 * k, 0, 0); twist(g, "Neck", 0.15 * k, 0, 0);
  twist(g, "UpperArm.R", 1.3 * k, 0, 0.1 * k); twist(g, "LowerArm.R", 0.3 * k, 0, 0); }

const shotAt = (t: number) => { let i = 0; for (let k = 0; k < SHOTS.length; k++) if (t >= SHOTS[k].a) i = k; return i; };

const Header: React.FC = () => (
  <AbsoluteFill style={{ alignItems: "center", pointerEvents: "none" }}>
    <div style={{ position: "absolute", top: "8.5%", width: "86%", textAlign: "center", fontFamily: "'Inter Display', 'Inter', sans-serif",
      fontWeight: 900, fontSize: 66, lineHeight: 1.1, textTransform: "uppercase", color: "#ffffff",
      WebkitTextStroke: "12px #0c0a0e", paintOrder: "stroke fill", textShadow: "0 5px 0 rgba(0,0,0,0.7)" }}>{HEADER}</div>
  </AbsoluteFill>
);

export const ChipsShort: React.FC = () => {
  const f = useCurrentFrame(); const ref = useRef<HTMLCanvasElement>(null); const [h] = useState(() => delayRender("chips", { timeoutInMilliseconds: 240000 }));
  const ip = getInputProps() as { noText?: boolean };
  useEffect(() => {
    const R = rig();
    build(R.renderer).then((Wd) => {
      const t = f / FPS; const si = shotAt(t); const S = SHOTS[si]; const lt = t - S.a; const dur = (SHOTS[si + 1]?.a ?? TOTAL / FPS) - S.a;
      hideAll(Wd); for (const [k, g] of Object.entries(Wd.sets)) g.visible = k === S.set;
      applyLook(Wd, S.look, S.at);
      let c = S.run({ Wd, t, f, lt, dur });
      if ((ip as any).test) { hideAll(Wd); for (const [k, g] of Object.entries(Wd.sets)) g.visible = k === "camp"; applyLook(Wd, "day", CAMP);
        const V5: [number, number][] = [[1.2, -1.8], [-1.2, 1.8], [1.4, -2.2], [-1.4, 2.2]];
        V5.forEach(([u, l], k) => { const a = Wd.people.us[k]; place(a, V(CAMP.x, 0, -2.7 + k * 1.8), 0); pose(a, "Idle", 0); for (const sd of ["L", "R"]) { twist(a, "UpperLeg." + sd, u, 0, 0); twist(a, "LowerLeg." + sd, l, 0, 0); } });
        c = { p: V(CAMP.x + 12, 1.0, 0), l: V(CAMP.x, 0.9, 0), fov: 40 }; }
      if (S.set === "beach") c.p.y = Math.max(c.p.y, Wd.hBeach(c.p.x, c.p.z) + 0.25);
      // shadow camera follows the subject
      Wd.sun.target.position.copy(c.l); Wd.sun.position.copy(c.l).add(Wd.sun.position.clone().sub(S.at).normalize().multiplyScalar(60)); Wd.sun.target.updateMatrixWorld();
      R.cam.position.copy(c.p); R.cam.lookAt(c.l); R.cam.fov = c.fov; R.cam.updateProjectionMatrix();
      R.render.scene = Wd.scene; (R.bokeh as any).scene = Wd.scene;
      const u = (R.bokeh as any).uniforms; u.focus.value = c.focus ?? c.p.distanceTo(c.l); u.aperture.value = c.ap ?? 0.0; u.maxblur.value = 0.01; R.bokeh.enabled = (c.ap ?? 0) > 0 && !(ip as any).nobokeh; if ((ip as any).wide) { R.cam.fov = 80; R.cam.updateProjectionMatrix(); }
      const fl = S.flash && lt * FPS < 3 ? [0.85, 0.5, 0.2][Math.floor(lt * FPS)] : 0;
      (R.grain.uniforms as any).t.value = f * 0.731; (R.grain.uniforms as any).flash.value = fl;
      if ((ip as any).dbg) { const bb = new THREE.Box3().setFromObject(Wd.dog.root); const hp = (Wd.dog.bones as any)["SnoutUpper_metarig"]?.getWorldPosition(new THREE.Vector3()); console.log("CHIPS DBG", JSON.stringify({ head: hp?.toArray().map((x: number) => +x.toFixed(2)), hand: HAND(Wd).toArray().map((x) => +x.toFixed(2)), droot: Wd.dog.root.position.toArray().map((x) => +x.toFixed(2)), drot: Wd.dog.root.rotation.toArray().slice(0, 3), si, set: S.set, vis: Wd.dog.root.visible, gen: Wd.people.gen.root.visible, genP: Wd.people.gen.root.position.toArray().map((x) => +x.toFixed(1)), cam: c.p.toArray().map((x) => +x.toFixed(2)), look: c.l.toArray().map((x) => +x.toFixed(2)), dogMin: bb.min.toArray().map((x) => +x.toFixed(2)), dogMax: bb.max.toArray().map((x) => +x.toFixed(2)), ground: Wd.hBeach(c.p.x, c.p.z).toFixed(2) })); }
      R.composer.render(); const ctx = ref.current!.getContext("2d")!; ctx.drawImage(R.renderer.domElement, 0, 0, W, H); continueRender(h);
    }).catch((e) => { console.error("CHIPS ERR", e?.message || e, e?.stack); continueRender(h); });
  }, [f]);
  return <AbsoluteFill style={{ background: "#000" }}><canvas ref={ref} width={W} height={H} style={{ width: "100%", height: "100%" }} />
    {!ip.noText && <><Header /><Captions y={0.74} /></>}</AbsoluteFill>;
};
