// Soviet anti-tank dogs, full 3D. Models: Sketchfab CC-BY (credits in credits.json). One persistent WebGL canvas; every
// frame is a pure function of time (Remotion renders frames in any order).
import React, { useEffect, useRef, useState } from "react";
import { AbsoluteFill, useCurrentFrame, delayRender, continueRender, staticFile } from "remotion";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import * as SkeletonUtils from "three/examples/jsm/utils/SkeletonUtils.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { ShaderPass } from "three/examples/jsm/postprocessing/ShaderPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { RGBELoader } from "three/examples/jsm/loaders/RGBELoader.js";
import { CinePass, withDepth, addRim, RIM } from "../../lib3d/cine";
import { FPS, TOTAL, SHOTS, shotAt, flashAt, HEADER, at, ls } from "./story";
import { Captions } from "./captions";

export const DOGS_FRAMES = TOTAL;
const W = 1080, H = 1920;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const load = (u: string) => new Promise<any>((res, rej) => new GLTFLoader().load(staticFile(u), res, undefined, rej));
const box = (o: THREE.Object3D) => new THREE.Box3().setFromObject(o);
const shadowy = (o: THREE.Object3D, cast = true) => o.traverse((m: any) => { if (m.isMesh) { m.castShadow = cast; m.receiveShadow = true; m.frustumCulled = false; } });
const normalise = (o: THREE.Object3D, len: number, axis: "h" | "y" = "h") => {
  o.updateMatrixWorld(true); let b = box(o); const s = b.getSize(V());
  o.scale.multiplyScalar(len / (axis === "y" ? s.y : Math.max(s.x, s.z))); o.updateMatrixWorld(true); b = box(o); const c = b.getCenter(V());
  const g = new THREE.Group(); o.position.sub(V(c.x, b.min.y, c.z)); g.add(o); return g;
};
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const hash = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

const tex = (u: string, rx: number, ry: number, srgb = false) => new Promise<THREE.Texture>((res, rej) => new THREE.TextureLoader().load(staticFile(u), (t) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 16; if (srgb) t.colorSpace = THREE.SRGBColorSpace; res(t); }, undefined, rej));
/** Poly Haven (CC0) PBR material */
const pbr = async (n: string, rx: number, ry: number, tint = "#ffffff", nk = 1) => { const [map, normalMap, roughnessMap] = await Promise.all([tex(`dogs/${n}_d.jpg`, rx, ry, true), tex(`dogs/${n}_n.jpg`, rx, ry), tex(`dogs/${n}_r.jpg`, rx, ry)]); return new THREE.MeshStandardMaterial({ map, normalMap, roughnessMap, color: tint, normalScale: new THREE.Vector2(nk, nk) }); };

// ---------------- terrain ----------------
export const TRENCH_Z = 12, CAMP_X = 160;
const CRATERS: [number, number, number][] = [[-4, -14, 2.4], [5, -22, 3], [-9, -30, 2.2], [3, -6, 1.6], [10, -10, 2.0], [-12, -4, 2.6], [14, -32, 2.8], [-3, -40, 3.2], [8, 2, 1.4]];
export const ground = (x: number, z: number) => {
  let y = 0.35 * Math.sin(x * 0.21 + 1.3) * Math.cos(z * 0.17) + 0.18 * Math.sin(x * 0.53 + z * 0.41) + 0.08 * Math.sin(x * 1.7 - z * 1.3);
  if (x > CAMP_X - 45) y *= 0.25; // the camp is flat
  for (const [cx, cz, cr] of CRATERS) { const d = Math.hypot(x - cx, z - cz); if (d < cr) y -= 0.7 * (1 - (d / cr) ** 2); else if (d < cr * 1.4) y += 0.25 * Math.sin(Math.PI * (d - cr) / (0.4 * cr)); }
  if (Math.abs(x) < 34) { const d = Math.abs(z - TRENCH_Z - 0.9); if (d < 1.0) y = Math.min(y, -1.25 + 0.15 * d); else if (d < 1.25) y = Math.min(y, lerp(-1.1, y, (d - 1.0) / 0.25)); }
  return y;
};
const valueNoiseCanvas = (N: number, seed: number, pal: (v: number, i: number) => [number, number, number]) => {
  let sd = seed; const r = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
  const oct = (n: number) => { const t = document.createElement("canvas"); t.width = t.height = n; const x = t.getContext("2d")!; const im = x.createImageData(n, n); for (let i = 0; i < n * n; i++) { const v = r() * 255; im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = v; im.data[i * 4 + 3] = 255; } x.putImageData(im, 0, 0); return t; };
  const acc = document.createElement("canvas"); acc.width = acc.height = N; const a = acc.getContext("2d")!; a.imageSmoothingEnabled = true; a.imageSmoothingQuality = "high"; a.fillStyle = "#808080"; a.fillRect(0, 0, N, N);
  for (const [n, w] of [[8, 0.5], [16, 0.35], [48, 0.25], [160, 0.18], [512, 0.12]] as number[][]) { a.globalAlpha = w; a.drawImage(oct(n), 0, 0, N, N); }
  const src = a.getImageData(0, 0, N, N); const c = document.createElement("canvas"); c.width = c.height = N; const g = c.getContext("2d")!; const out = g.createImageData(N, N);
  for (let i = 0; i < N * N; i++) { const [R, G, B] = pal(src.data[i * 4] / 255, i); out.data[i * 4] = R; out.data[i * 4 + 1] = G; out.data[i * 4 + 2] = B; out.data[i * 4 + 3] = 255; }
  g.putImageData(out, 0, 0); return c;
};
const groundTex = () => {
  const c = valueNoiseCanvas(1024, 11, (v) => { let R = 40 + 62 * v, G = 35 + 50 * v, B = 30 + 40 * v; const s = clamp01((v - 0.58) / 0.08); return [R + (218 - R) * s, G + (222 - G) * s, B + (230 - B) * s]; });
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(36, 36); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
};
const burlapTex = () => { const c = valueNoiseCanvas(256, 5, (v) => [120 + 50 * v, 102 + 42 * v, 72 + 30 * v]); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
const radial = (stops: [number, string][]) => { const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d")!; const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); stops.forEach(([o, col]) => gr.addColorStop(o, col)); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); return new THREE.CanvasTexture(c); };
const starTex = () => { const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d")!; g.fillStyle = "#c81e1e"; g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 48 : 118, a = -Math.PI / 2 + (i * Math.PI) / 5; g.lineTo(128 + r * Math.cos(a), 132 + r * Math.sin(a)); } g.closePath(); g.fill(); g.strokeStyle = "#f2e6c8"; g.lineWidth = 8; g.stroke(); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };

/** instanced scatter: every frame only the instances in front of the camera (and near enough to be seen through the fog) are drawn */
const CULL: THREE.InstancedMesh[] = [];
const cull = (cam: THREE.PerspectiveCamera) => { cam.updateMatrixWorld(); const fr = new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); const sp = new THREE.Sphere(V(), 1.2); const c = cam.position;
  for (const I of CULL) { const all = I.userData.all as Float32Array, out = I.instanceMatrix.array as Float32Array, far2 = I.userData.far ** 2; let k = 0; for (let i = 0; i < all.length; i += 16) { sp.center.set(all[i + 12], all[i + 13], all[i + 14]); if (sp.center.distanceToSquared(c) > far2 || !fr.intersectsSphere(sp)) continue; out.set(all.subarray(i, i + 16), k); k += 16; } I.count = k / 16; I.instanceMatrix.needsUpdate = true; } };
// ---------------- world ----------------
type Dog = { g: THREE.Group; mixer: THREE.AnimationMixer; pack: THREE.Group; lever: THREE.Object3D; spine: THREE.Object3D | null; dh: number };
type Tank = { g: THREE.Group; star?: THREE.Object3D[] };
type FxPool = { sprites: THREE.Sprite[]; lights: THREE.PointLight[]; debris: THREE.InstancedMesh };
type World = {
  scene: THREE.Scene; dogs: Dog[]; t34: Tank[]; pz: Tank[]; soldiers: THREE.Group[]; sun: THREE.DirectionalLight; snow: THREE.Points; fx: FxPool;
  fires: { pos: THREE.Vector3; light: THREE.PointLight; spr: THREE.Sprite[] }[]; smokeCols: THREE.Sprite[]; crows: THREE.Sprite[]; flag: THREE.Mesh; bowl: THREE.Group; exhaust: THREE.Sprite[];
};
let WORLD: Promise<World> | null = null;
function build(): Promise<World> {
  if (WORLD) return WORLD;
  WORLD = (async () => {
    const [dg, t34g, pzg, sold, wire, tent] = await Promise.all(["sf/dog2", "dogs/t34", "sf/panzer", "sf/wsoldier", "sf/wire", "sf/tent"].map((n) => load(`${n}.glb`)));
    const [mudM, plankPM, rockPM, hessM, snowD, env] = await Promise.all([pbr("mud", 130, 80, "#b9aa9c", 1.3), pbr("plank", 1, 1, "#a58f7a"), pbr("rock", 1, 1, "#8b929c"), pbr("hess", 5, 3, "#a8926a"), tex("dogs/snow_d.jpg", 1, 1, true), 
      new Promise<THREE.DataTexture>((res, rej) => new RGBELoader().load(staticFile("chips/kloofendal_misty_morning_puresky.hdr"), res, undefined, rej))]);
    const scene = new THREE.Scene(); env.mapping = THREE.EquirectangularReflectionMapping; scene.environment = env; scene.environmentIntensity = 0.45;
    const FOG = new THREE.Color().setRGB(0.36, 0.385, 0.42); scene.background = FOG; scene.fog = new THREE.FogExp2(FOG, 0.016);
    scene.add(new THREE.Mesh(new THREE.SphereGeometry(600, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false,
      vertexShader: "varying vec3 p; void main(){ p = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }",
      fragmentShader: `varying vec3 p; float h1(vec2 q){ return fract(sin(dot(q, vec2(127.1,311.7)))*43758.5453); } float ns(vec2 q){ vec2 i=floor(q), f=fract(q); f=f*f*(3.-2.*f); return mix(mix(h1(i),h1(i+vec2(1,0)),f.x), mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x), f.y); } float fbm(vec2 q){ float a=.5, r=0.; for(int k=0;k<6;k++){ r+=a*ns(q); q=q*2.03+7.1; a*=.5; } return r; }
      void main(){ vec3 d = normalize(p); float h = max(d.y, 0.); vec2 q = d.xz/(h+0.16); float c1 = fbm(q*0.9+fbm(q*0.6)*1.6), c2 = fbm(q*2.1+11.); float cl = smoothstep(.32,.72,c1*0.75+c2*0.3);
      vec3 c = mix(vec3(0.42,0.47,0.55), vec3(0.17,0.21,0.28), smoothstep(0.,.6,h)); c = mix(c, mix(vec3(0.50,0.49,0.50), vec3(0.16,0.18,0.23), cl), 0.8*smoothstep(0.02,.2,h));
      float sd = max(dot(d, normalize(vec3(-0.45,0.16,-0.88))),0.); c += vec3(1.0,0.62,0.32)*(pow(sd,9.)*0.34 + pow(sd,60.)*0.4)*(1.-0.45*cl); c = mix(c, FOGC, smoothstep(0.11,0.,h)); gl_FragColor = vec4(c,1.); }`.replace("FOGC", "vec3(0.36,0.385,0.42)") })));
    // terrain
    const geo = new THREE.PlaneGeometry(420, 260, 420, 260).rotateX(-Math.PI / 2).translate(70, 0, 0);
    const pa = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pa.count; i++) pa.setY(i, ground(pa.getX(i), pa.getZ(i)));
    geo.computeVertexNormals();
    const groundM = mudM; { const mask = groundTex(); mask.repeat.set(1, 1);
      groundM.onBeforeCompile = (sh) => { sh.uniforms.sMask = { value: mask }; sh.uniforms.sSnow = { value: snowD }; sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec2 gw;").replace("#include <begin_vertex>", "#include <begin_vertex>\ngw = position.xz;");
        sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nuniform sampler2D sMask, sSnow; varying vec2 gw; float snowK;").replace("#include <map_fragment>", `#include <map_fragment>
          float m1 = texture2D(sMask, gw/23.).b, m2 = texture2D(sMask, gw.yx/5.3+.37).b, m3 = texture2D(sMask, gw/61.+.2).b; float lum = dot(diffuseColor.rgb, vec3(.33));
          snowK = smoothstep(.30,.50, m1*.42 + m2*.36 + m3*.36 - lum*.22); diffuseColor.rgb *= mix(.62, 1.05, m3); diffuseColor.rgb = mix(diffuseColor.rgb, texture2D(sSnow, gw/2.7).rgb*vec3(.80,.84,.92), snowK*.88);`)
          .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor = mix(max(.72, roughnessFactor), .95, snowK);"); }; }
    const gm = new THREE.Mesh(geo, groundM); gm.receiveShadow = true; scene.add(gm);
    // ---- light
    scene.add(new THREE.HemisphereLight("#b9c8de", "#3a2e24", 0.75));
    const sun = new THREE.DirectionalLight("#ffd0a0", 3.1); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096);
    const sc = sun.shadow.camera as THREE.OrthographicCamera; sc.left = -26; sc.right = 26; sc.top = 26; sc.bottom = -26; sc.near = 1; sc.far = 160; sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03;
    scene.add(sun); scene.add(sun.target);
    const fill = new THREE.DirectionalLight("#b4c8ea", 0.9); fill.position.set(8, 6, 40); scene.add(fill);
    const lamp = new THREE.PointLight("#ffe6c8", 0, 6, 1.5); lamp.name = "lamp"; scene.add(lamp);
    // ---- scatter: rocks, stakes, dead grass, burnt stumps
    let sd = 3; const rr = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
    const rockM = new THREE.MeshStandardMaterial({ color: "#5d5850", roughness: 1 }), woodM = plankPM, grassM = new THREE.MeshStandardMaterial({ color: "#8a7f58", roughness: 1 });
    const inTrench = (x: number, z: number) => Math.abs(x) < 35 && z > TRENCH_Z - 1.0 && z < TRENCH_Z + 2.4;
    const bMat = rockPM; const bGeo = (() => { const g = new THREE.SphereGeometry(0.5, 34, 22); const a = g.attributes.position as THREE.BufferAttribute; const n = (x: number, y: number, z: number) => Math.sin(x * 5.1 + 1.7 * Math.sin(y * 4.3 + z * 2.2)) * Math.cos(z * 4.7 + 1.3 * Math.sin(x * 3.9)) + 0.5 * Math.sin(y * 11 + x * 9 + 2 * Math.sin(z * 8));
      for (let i = 0; i < a.count; i++) { let x = a.getX(i), y = a.getY(i), z = a.getZ(i); const L = Math.hypot(x, y, z) || 1, k = 1 + 0.13 * n(x * 2, y * 2, z * 2); x *= k; y *= k; z *= k; for (const [nx, ny, nz, d] of [[0.8, 0.5, 0.3, 0.36], [-0.6, 0.7, 0.4, 0.34], [0.1, 0.9, -0.42, 0.33], [-0.3, 0.2, -0.93, 0.37], [0.9, -0.1, -0.42, 0.38], [-0.9, 0.1, 0.42, 0.39], [0.2, 0.3, 0.93, 0.36]]) { const q = x * nx + y * ny + z * nz - d; if (q > 0) { x -= nx * q * 0.88; y -= ny * q * 0.88; z -= nz * q * 0.88; } } void L; a.setXYZ(i, x, y * 0.72, z); } g.computeVertexNormals(); return g; })();
    // one tuft = 16 bent, tapered blades of dead grass
    const tuft = (() => { const P: number[] = [], C: number[] = []; for (let b = 0; b < 16; b++) { const a = rr() * 6.283, r0 = 0.07 * Math.sqrt(rr()), H1 = 0.16 + 0.26 * rr(), lean = 0.05 + 0.2 * rr(), wd = 0.005 + 0.004 * rr(); const dx = Math.cos(a), dz = Math.sin(a), nx = -dz * wd, nz = dx * wd; const pt = (u: number, sgn: number) => [dx * (r0 + lean * u * u) + nx * sgn * (1 - u * 0.95), H1 * u * (1 - 0.18 * u), dz * (r0 + lean * u * u) + nz * sgn * (1 - u * 0.95)]; const sh = 0.7 + 0.5 * rr();
        for (let q = 0; q < 4; q++) { const u0 = q / 4, u1 = (q + 1) / 4; const A = pt(u0, -1), B = pt(u0, 1), D = pt(u1, -1), E = pt(u1, 1); for (const v of [A, B, E, A, E, D]) P.push(...v); for (const u of [u0, u0, u1, u0, u1, u1]) { const k = sh * (0.45 + 0.65 * u); C.push(0.40 * k, 0.32 * k, 0.17 * k); } } }
      const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(C, 3)); g.computeVertexNormals(); const nn = g.attributes.normal as THREE.BufferAttribute; for (let i = 0; i < nn.count; i++) nn.setXYZ(i, 0, 1, 0); return g; })();
    const tuftM = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.95 });
    const scatter = (x0: number, x1: number, z0: number, z1: number, nRock: number, nGrass: number, nStake: number) => { const M = new THREE.Matrix4(), Q = new THREE.Quaternion();
      const inst = (g: THREE.BufferGeometry, m: THREE.Material, n: number, f: (i: number) => [THREE.Vector3, THREE.Euler, THREE.Vector3] | null) => { const I = new THREE.InstancedMesh(g, m, n); let k = 0; for (let i = 0; i < n; i++) { const r = f(i); if (!r) continue; M.compose(r[0], Q.setFromEuler(r[1]), r[2]); I.setMatrixAt(k++, M); } I.count = k; I.castShadow = g !== tuft; I.receiveShadow = true; I.frustumCulled = false; I.userData.all = (I.instanceMatrix.array as Float32Array).slice(0, k * 16); I.userData.far = g === tuft ? 42 : 75; CULL.push(I); scene.add(I); };
      inst(bGeo, bMat, nRock, () => { const x = lerp(x0, x1, rr()), z = lerp(z0, z1, rr()), s = 0.05 + 0.27 * rr() ** 3; if (inTrench(x, z)) return null; return [V(x, meshY(x, z) + s * 0.1, z), new THREE.Euler(rr() * 0.6, rr() * 6.28, rr() * 0.6), V(s, s * (0.7 + 0.5 * rr()), s)]; });
      let cx = 0, cz = 0; inst(tuft, tuftM, nGrass, (i) => { if (i % 9 === 0) { cx = lerp(x0, x1, rr()); cz = lerp(z0, z1, rr()); } const x = cx + (rr() - 0.5) * 1.5, z = cz + (rr() - 0.5) * 1.5, s = 0.6 + 0.8 * rr(); if (inTrench(x, z)) return null; return [V(x, meshY(x, z) - 0.015, z), new THREE.Euler((rr() - 0.5) * 0.25, rr() * 6.28, (rr() - 0.5) * 0.25), V(s, s, s)]; });
      inst(new THREE.CylinderGeometry(0.025, 0.045, 1, 7), woodM, nStake, () => { const x = lerp(x0, x1, rr()), z = lerp(z0, Math.min(z1, -4), rr()), h = 0.5 + 0.9 * rr(); return [V(x, ground(x, z) + h * 0.35, z), new THREE.Euler((rr() - 0.5) * 0.9, 0, (rr() - 0.5) * 0.9), V(1, h, 1)]; }); };
    scatter(-36, 60, -60, 30, 420, 5200, 60); scatter(CAMP_X - 30, CAMP_X + 30, -30, 30, 110, 1500, 0);
    // bare birches (white trunks, dark marks), around the field edges and the camp
    const barkC = document.createElement("canvas"); barkC.width = 64; barkC.height = 256; { const g = barkC.getContext("2d")!; g.fillStyle = "#e6e2d8"; g.fillRect(0, 0, 64, 256); for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(30,28,26,${0.5 + 0.4 * rr()})`; g.fillRect(rr() * 64, rr() * 256, 6 + rr() * 22, 2 + rr() * 4); } }
    const barkT = new THREE.CanvasTexture(barkC); barkT.colorSpace = THREE.SRGBColorSpace; const barkM = new THREE.MeshStandardMaterial({ map: barkT, roughness: 0.9 }), twigM = new THREE.MeshStandardMaterial({ color: "#3d3530", roughness: 1 });
    const birch = (x: number, z: number, h: number) => { if (x > 28 && x < 66 && z > -22 && z < 22 && Math.abs(x) < 80) return; const g = new THREE.Group(); const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.16, h, 7), barkM); tr.position.y = h / 2; g.add(tr);
      for (let k = 0; k < 9; k++) { const L = 0.8 + rr() * 1.6, b = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.04, L, 4), twigM); const y0 = h * (0.45 + 0.5 * rr()), a = rr() * 6.28; b.position.set(Math.cos(a) * L * 0.35, y0 + L * 0.3, Math.sin(a) * L * 0.35); b.rotation.set(Math.sin(a) * 0.8, 0, -Math.cos(a) * 0.8); g.add(b); }
      g.position.set(x, ground(x, z), z); g.rotation.y = rr() * 6; shadowy(g); scene.add(g); };
    for (let i = 0; i < 40; i++) birch(-40 + 80 * rr(), -70 - 20 * rr(), 6 + 5 * rr());
    for (let i = 0; i < 14; i++) birch((rr() < 0.5 ? -1 : 1) * (36 + 10 * rr()), -40 + 70 * rr(), 6 + 4 * rr());
    for (let i = 0; i < 26; i++) { const a = rr() * 6.28, r = 26 + 14 * rr(); birch(CAMP_X + r * Math.cos(a), r * Math.sin(a), 6 + 5 * rr()); }
    // ---- the Soviet trench: plank revetment + sandbag parapet + soldiers (only helmets show over the bags)
    { const bg = new THREE.BoxGeometry(2.44, 0.225, 0.05); const boards = new THREE.InstancedMesh(bg, plankPM, 2 * 7 * 29); let k = 0; const M = new THREE.Matrix4(), Q = new THREE.Quaternion(); const col = new THREE.Color();
      for (const z of [TRENCH_Z - 0.15, TRENCH_Z + 1.95]) for (let r = 0; r < 7; r++) for (let c = 0; c < 29; c++) { M.compose(V(-33.6 + c * 2.4 + (r % 2) * 0.7 + (rr() - 0.5) * 0.05, -1.32 + r * 0.205, z + (rr() - 0.5) * 0.035), Q.setFromEuler(new THREE.Euler((rr() - 0.5) * 0.06, 0, (rr() - 0.5) * 0.012)), V(1, 1, 1)); boards.setMatrixAt(k, M); const v = 0.55 + 0.55 * rr(); boards.setColorAt(k++, col.setRGB(v, v * 0.96, v * 0.9)); }
      boards.castShadow = boards.receiveShadow = true; boards.frustumCulled = false; scene.add(boards); }
    for (let x = -33; x <= 33; x += 1.6) for (const z of [TRENCH_Z - 0.12, TRENCH_Z + 1.9]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 1.6, 10), woodM); p.position.set(x, -0.5, z); p.castShadow = p.receiveShadow = true; scene.add(p); }
    const bagGeo = new THREE.SphereGeometry(1, 36, 22); { const a = bagGeo.attributes.position as THREE.BufferAttribute; const se = (v: number, e: number) => Math.sign(v) * Math.abs(v) ** e; for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i), z = a.getZ(i); const w = 1 + 0.05 * Math.sin(x * 9 + z * 5) + 0.03 * Math.sin(z * 14); a.setXYZ(i, se(x, 0.62) * 0.33, se(y, 0.72) * 0.115 * w * (1 - 0.25 * Math.abs(x) ** 4), se(z, 0.62) * 0.2 * w); } bagGeo.computeVertexNormals(); }
    const bagM = hessM;
    const bags = new THREE.InstancedMesh(bagGeo, bagM, 3 * 110); let bi = 0; const mtx = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    for (let row = 0; row < 3; row++) for (let i = 0; i < 110; i++) { const x = -33 + i * 0.6 + (row % 2) * 0.3 + (rr() - 0.5) * 0.06, z = TRENCH_Z - 0.55 + (rr() - 0.5) * 0.08 + row * 0.04; e.set((rr() - 0.5) * 0.1, (rr() - 0.5) * 0.3, (rr() - 0.5) * 0.08); q.setFromEuler(e);
      mtx.compose(V(x, ground(x, TRENCH_Z - 0.55) + 0.1 + row * 0.2, z), q, V(1, 1, 1)); bags.setMatrixAt(bi++, mtx); }
    bags.castShadow = true; bags.receiveShadow = true; scene.add(bags);
    const soldiers: THREE.Group[] = [];
    const SCLIP = [0, 1, 0, 1, 0, 1];
    for (let i = 0; i < 6; i++) { const s = normalise(SkeletonUtils.clone(sold.scene), 1.78, "y"); shadowy(s); addRim(s); s.position.set(-7 + i * 2.6 + (i % 2) * 0.4, -1.55, TRENCH_Z + 0.9); s.rotation.y = Math.PI; scene.add(s);
      const mx = new THREE.AnimationMixer(s); const cl = sold.animations[SCLIP[i]]; mx.clipAction(cl).play(); s.userData.mx = mx; s.userData.dur = cl.duration; soldiers.push(s); }
    // camp soldiers warming themselves around the fire (alive, breathing, glancing about)
    [[-2.6, -1.4, 0], [2.4, -1.8, 1], [-0.9, -3.0, 1], [3.4, -0.8, 0]].forEach(([dx, dz, c], i) => { const fx = CAMP_X - 13 + dx, fz = -1 + dz; const s = normalise(SkeletonUtils.clone(sold.scene), 1.78, "y"); shadowy(s); addRim(s); s.position.set(fx, ground(fx, fz), fz); s.rotation.y = Math.atan2(-dx, -dz) + (dz > 0 ? 0 : 0); scene.add(s);
      const mx = new THREE.AnimationMixer(s); const cl = sold.animations[c]; mx.clipAction(cl).play(); s.userData.mx = mx; s.userData.dur = cl.duration; s.userData.camp = { y: s.position.y, yaw: s.rotation.y }; soldiers.push(s); });
    // wire obstacles in no-man's-land
    for (let i = 0; i < 9; i++) { const w = normalise(wire.scene.clone(), 5.2); shadowy(w); const x = -24 + i * 6 + (i % 2) * 1.5; w.position.set(x, ground(x, 3), 3 + (i % 3) * 0.8); w.rotation.y = (i % 2 ? 0.1 : -0.12); scene.add(w); }
    // ---- tanks
    const t34: Tank[] = [], pz: Tank[] = [];
    const sm = new THREE.MeshBasicMaterial({ map: starTex(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 });
    for (let i = 0; i < 2; i++) { const g = normalise(i ? t34g.scene.clone() : t34g.scene, 8.1); shadowy(g); const holder = new THREE.Group(); holder.add(g); g.rotation.y = Math.PI / 2; // front -> +z
      const star: THREE.Object3D[] = []; for (const sx of [-1, 1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.62), sm); m.position.set(sx * 1.17, 2.05, -0.4); m.rotation.y = sx * Math.PI / 2; holder.add(m); star.push(m); }
      scene.add(holder); t34.push({ g: holder, star }); }
    for (let i = 0; i < 3; i++) { const g = normalise(i ? pzg.scene.clone() : pzg.scene, 7.0); shadowy(g); const holder = new THREE.Group(); holder.add(g); g.rotation.y = PZ_YAW; scene.add(holder); pz.push({ g: holder }); }
    // ---- camp: tents, kennels, fire, flag, fence
    for (const [x, z, r] of [[CAMP_X - 12, -10, 0.3], [CAMP_X + 13, -12, -0.4], [CAMP_X + 15, 6, -1.4]] as number[][]) { const t = normalise(tent.scene.clone(), 9); shadowy(t); t.position.set(x, 0, z); t.rotation.y = r; scene.add(t); }
    const kenM = new THREE.MeshStandardMaterial({ color: "#6b5236", roughness: 1 }), roofM = new THREE.MeshStandardMaterial({ color: "#4c3b2a", roughness: 1 });
    for (let i = 0; i < 6; i++) { const x = CAMP_X - 9 + i * 2.2, z = 9; const k = new THREE.Group(); const b = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.9, 1.1), kenM); b.position.y = 0.45; k.add(b);
      const rf = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.95, 0.5, 4, 1).rotateY(Math.PI / 4).scale(1, 1, 0.85), roofM); rf.position.y = 1.15; k.add(rf);
      const door = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.55), new THREE.MeshBasicMaterial({ color: "#100c08" })); door.position.set(0, 0.35, -0.56); door.rotation.y = Math.PI; k.add(door);
      k.position.set(x, 0, z); shadowy(k); scene.add(k); }
    for (let x = CAMP_X - 20; x <= CAMP_X + 20; x += 2.2) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 1.2, 5), woodM); p.position.set(x, 0.6, 18); scene.add(p); const rail = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.06, 0.06), woodM); rail.position.set(x + 1.1, 0.9, 18); scene.add(rail); }
    const flagPole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 8, 6), woodM); flagPole.position.set(CAMP_X + 6, 4, 3); scene.add(flagPole);
    const flag = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.1, 18, 8), new THREE.MeshStandardMaterial({ color: "#b31b1b", side: THREE.DoubleSide, roughness: 0.8 })); flag.position.set(CAMP_X + 6.95, 7.3, 3); flag.castShadow = true; scene.add(flag);
    (flag.userData as any).base = (flag.geometry.attributes.position as THREE.BufferAttribute).array.slice();
    const bowl = new THREE.Group(); const bw = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.12, 0.08, 16, 1, true), new THREE.MeshStandardMaterial({ color: "#7d8288", metalness: 0.6, roughness: 0.4, side: THREE.DoubleSide })); bw.position.y = 0.04; bowl.add(bw);
    const meat = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 6).scale(1, 0.4, 1), new THREE.MeshStandardMaterial({ color: "#8a3a2a", roughness: 0.7 })); meat.position.y = 0.06; bowl.add(meat); shadowy(bowl); scene.add(bowl);
    // ---- dogs: up to 6 clones, each with a mine pack (canvas bag, straps, wooden lever on a hinge)
    const dogs: Dog[] = [];
    const bagMat = hessM.clone(); bagMat.color.set("#6f6c48"); bagMat.normalScale.set(0.8, 0.8); const rbox = (w: number, h: number, d: number, r: number) => { const g = new RoundedBoxGeometry(w, h, d, 5, r); return g; }; const buckM = new THREE.MeshStandardMaterial({ color: "#8d8a80", metalness: 0.9, roughness: 0.4 }), strapM = new THREE.MeshStandardMaterial({ color: "#3a3226", roughness: 0.9 }), leverM = plankPM.clone(); leverM.color.set("#c79a68");
    for (let i = 0; i < 6; i++) { const raw = SkeletonUtils.clone(dg.scene); const g = normalise(raw, 1.1); shadowy(g); addRim(g); scene.add(g); const dh = box(g).getSize(V()).y;
      const mixer = new THREE.AnimationMixer(raw); mixer.clipAction(dg.animations[0]).play();
      const bones: THREE.Object3D[] = []; raw.traverse((o: any) => { if (o.isBone && /spine/i.test(o.name)) bones.push(o); });
      const pack = new THREE.Group();
      for (const sx of [-1, 1]) { const side = new THREE.Mesh(rbox(0.085, 0.15, 0.24, 0.022), bagMat); side.position.set(sx * 0.1, -0.03, 0); side.rotation.z = sx * 0.25; pack.add(side); }
      const top = new THREE.Mesh(rbox(0.19, 0.045, 0.25, 0.018), bagMat); top.position.y = 0.04; pack.add(top);
      for (const zz of [-0.065, 0.065]) { const over = new THREE.Mesh(rbox(0.205, 0.008, 0.026, 0.003), strapM); over.position.set(0, 0.064, zz); pack.add(over); for (const sx of [-1, 1]) { const dn = new THREE.Mesh(rbox(0.008, 0.165, 0.026, 0.003), strapM); dn.position.set(sx * 0.144, -0.024, zz); dn.rotation.z = sx * 0.25; pack.add(dn); const bk = new THREE.Mesh(rbox(0.008, 0.026, 0.036, 0.002), buckM); bk.position.set(sx * 0.15, -0.01, zz); bk.rotation.z = sx * 0.25; pack.add(bk); } }
      const hinge = new THREE.Group(); hinge.position.set(0, 0.055, 0.06); const lever = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.011, 0.24, 14), leverM); lever.position.y = 0.12; hinge.add(lever); pack.add(hinge);
      shadowy(pack); scene.add(pack); dogs.push({ g, mixer, pack, lever: hinge, spine: bones[Math.floor(bones.length / 2)] || null, dh }); }
    // ---- effects pools
    const fireT = radial([[0, "rgba(255,240,200,1)"], [0.25, "rgba(255,170,60,0.9)"], [0.6, "rgba(200,60,10,0.35)"], [1, "rgba(80,20,0,0)"]]);
    const flameT = (() => { const c = document.createElement("canvas"); c.width = 128; c.height = 256; const g = c.getContext("2d")!; g.globalCompositeOperation = "lighter"; for (const [w, h, col] of [[46, 235, "rgba(190,50,8,0.55)"], [32, 185, "rgba(255,120,24,0.75)"], [17, 120, "rgba(255,225,150,0.95)"]] as [number, number, string][]) { g.filter = "blur(7px)"; g.fillStyle = col; g.beginPath(); g.moveTo(64, 246); g.bezierCurveTo(64 - w * 1.4, 246, 64 - w * 1.1, 246 - h * 0.5, 64 + w * 0.15, 248 - h); g.bezierCurveTo(64 + w * 0.5, 246 - h * 0.55, 64 + w * 1.4, 246, 64, 246); g.fill(); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
    const smokeT = radial([[0, "rgba(255,255,255,0.6)"], [0.5, "rgba(255,255,255,0.25)"], [1, "rgba(255,255,255,0)"]]);
    const sprites: THREE.Sprite[] = []; for (let i = 0; i < 160; i++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: i < 50 ? fireT : smokeT, transparent: true, depthWrite: false, blending: i < 50 ? THREE.AdditiveBlending : THREE.NormalBlending })); sp.visible = false; scene.add(sp); sprites.push(sp); }
    const lights: THREE.PointLight[] = []; for (let i = 0; i < 3; i++) { const l = new THREE.PointLight("#ffb060", 0, 40, 1.6); scene.add(l); lights.push(l); }
    const debris = new THREE.InstancedMesh(bGeo.clone().scale(0.2, 0.2, 0.2), new THREE.MeshStandardMaterial({ color: "#2a211a", roughness: 1 }), 240); debris.castShadow = true; debris.count = 0; scene.add(debris);
    // burning wreck + camp fire (each with a flickering light)
    const fires = [V(-15, ground(-15, -24), -24), V(CAMP_X - 13, 0, -1), V(19, ground(19, -38), -38)].map((pos) => { const light = new THREE.PointLight("#ff9a40", 6, 26, 1.7); light.position.copy(pos).add(V(0, 1.2, 0)); scene.add(light);
      const spr: THREE.Sprite[] = []; for (let k = 0; k < 14; k++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: flameT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); scene.add(s); spr.push(s); } return { pos, light, spr }; });
    { const logs = new THREE.Group(); for (let k = 0; k < 5; k++) { const lg = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 1.0, 6), woodM); lg.rotation.set(Math.PI / 2 - 0.5, (k / 5) * Math.PI * 2, 0); lg.position.y = 0.2; logs.add(lg); } logs.position.copy(fires[1].pos); scene.add(logs); }
    const smokeCols: THREE.Sprite[] = []; for (let i = 0; i < 60; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeT, transparent: true, depthWrite: false, color: i % 3 ? "#7d7f84" : "#4a4c50" })); scene.add(s); smokeCols.push(s); }
    const exhaust: THREE.Sprite[] = []; for (let i = 0; i < 14; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeT, transparent: true, depthWrite: false, color: "#2a2826" })); s.visible = false; scene.add(s); exhaust.push(s); }
    // crows (2-frame flapping silhouettes)
    const crowC = (up: boolean) => { const c = document.createElement("canvas"); c.width = 128; c.height = 64; const g = c.getContext("2d")!; g.strokeStyle = "#151515"; g.lineWidth = 7; g.lineCap = "round"; g.beginPath(); g.moveTo(8, up ? 14 : 46); g.quadraticCurveTo(40, up ? 22 : 30, 64, 34); g.quadraticCurveTo(88, up ? 22 : 30, 120, up ? 14 : 46); g.stroke(); g.fillStyle = "#151515"; g.beginPath(); g.ellipse(64, 34, 10, 6, 0, 0, 7); g.fill(); return new THREE.CanvasTexture(c); };
    const crowUp = crowC(true), crowDn = crowC(false);
    const crows: THREE.Sprite[] = []; for (let i = 0; i < 9; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: crowUp, transparent: true, depthWrite: false, fog: false })); (s.userData as any).tex = [crowUp, crowDn]; scene.add(s); crows.push(s); }
    // falling snow around the camera
    const N = 5000, sp = new Float32Array(N * 3); for (let i = 0; i < N; i++) { sp[i * 3] = rr(); sp[i * 3 + 1] = rr(); sp[i * 3 + 2] = rr(); }
    const sg = new THREE.BufferGeometry(); sg.setAttribute("position", new THREE.BufferAttribute(new Float32Array(N * 3), 3)); (sg.userData as any).seed = sp;
    const snow = new THREE.Points(sg, new THREE.PointsMaterial({ color: "#f4f6fa", size: 0.03, map: radial([[0, "rgba(255,255,255,1)"], [0.5, "rgba(255,255,255,0.8)"], [1, "rgba(255,255,255,0)"]]), alphaTest: 0.02, transparent: true, opacity: 0.9, depthWrite: false })); snow.frustumCulled = false; scene.add(snow);
    return { scene, dogs, t34, pz, soldiers, sun, snow, fx: { sprites, lights, debris }, fires, smokeCols, crows, flag, bowl, exhaust };
  })();
  return WORLD;
}
const PZ_YAW = Math.PI; // Panzer front -> +z (checked on stills)

// ---------------- per-frame actors ----------------
const ANIM = { run: (t: number) => 52.3 + (t % 0.6), trot: (t: number) => 53.0 + (t % 0.9), idle: (t: number) => 0.2 + (t % 4.6), sit: (t: number) => 11.2 + (t % 1.6), sniff: (t: number) => 38.0 + (t % 1.4), leap: (u: number) => 54.0 + 0.95 * clamp01(u) };
type DogPose = { p: THREE.Vector3; yaw: number; a: number; from?: number; fw?: number; lever?: number; pack?: boolean };
type TankPose = { p: THREE.Vector3; yaw: number; v?: number };
type Blast = { t0: number; p: THREE.Vector3; s?: number };
type Frame = { cam: THREE.Vector3; look: THREE.Vector3; fov: number; dogs: DogPose[]; t34: TankPose[]; pz: TankPose[]; blasts: Blast[]; muzzle?: { t0: number; p: THREE.Vector3 }; exhaust?: { p: THREE.Vector3; dark: boolean }; bowl?: THREE.Vector3; duck?: number; shake?: number; lamp?: number; fog?: number; focus?: number; ap?: number };
/** height of the DRAWN terrain (1 m triangles), so feet sit on the mesh and not on the smoother formula */
const meshY = (x: number, z: number) => { const ix = Math.floor(x), iz = Math.floor(z), fx = x - ix, fz = z - iz; const a = ground(ix, iz), b = ground(ix, iz + 1), c = ground(ix + 1, iz + 1), d = ground(ix + 1, iz); return fx + fz <= 1 ? a + (d - a) * fx + (b - a) * fz : c + (b - c) * (1 - fx) + (d - c) * (1 - fz); };
const on = (x: number, z: number) => V(x, meshY(x, z), z);
const hd = (dx: number, dz: number) => Math.atan2(dx, dz);           // yaw that faces the direction (dx, dz)
/** a dog running along a straight line from a to b at speed v starting at time t0 */
const runLine = (t: number, t0: number, a: [number, number], b: [number, number], v: number): DogPose => {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]); const u = Math.min(1, (v * (t - t0)) / L); const x = lerp(a[0], b[0], u), z = lerp(a[1], b[1], u);
  return { p: on(x, z), yaw: hd(b[0] - a[0], b[1] - a[1]), a: u < 1 ? ANIM.run(t + t0 * 0.37) : ANIM.idle(t), ...(u >= 1 ? { from: ANIM.run(t0 + L / v + t0 * 0.37), fw: 1 - smooth((t - t0 - L / v) / 0.28) } : {}), pack: true };
};
const dogAhead = (d: DogPose, dist: number) => d.p.clone().add(V(Math.sin(d.yaw) * dist, 0, Math.cos(d.yaw) * dist));
const SH = (i: number) => SHOTS[i - 1].a / FPS;
const field = (t: number): Partial<Frame> => ({ pz: [{ p: on(-14 + 3.0 * t, -34), yaw: Math.PI / 2, v: 1 }, { p: on(-4 + 2.6 * t, -46), yaw: Math.PI / 2, v: 1 }], t34: [{ p: on(-9, TRENCH_Z + 9), yaw: Math.PI }, { p: on(8, TRENCH_Z + 10), yaw: Math.PI }] });
const CAMP_T34 = (): TankPose => ({ p: V(CAMP_X, 0, -3), yaw: 0 });
export function frameAt(f: number): Frame {
  const t = f / FPS, s = shotAt(f), u = (f - s.a) / Math.max(1, s.b - s.a), lt = t - s.a / FPS;
  const F: Frame = { cam: V(), look: V(), fov: 40, dogs: [], t34: [], pz: [], blasts: [] };
  const base = s.place === "field" ? field(t) : { t34: [CAMP_T34()], pz: [] as TankPose[] };
  Object.assign(F, base);
  switch (s.id) {
    case 1: { const d = runLine(t, -0.4, [0.3, -12], [0.6, 12], 4.2); F.dogs = [d]; F.blasts = [{ t0: 0.55, p: on(-3.5, -9), s: 1.2 }, { t0: 1.6, p: on(5, -16) }];
      F.cam = d.p.clone().add(V(0.25, 0.55, 2.4 - 0.5 * lt)); F.look = d.p.clone().add(V(0, 0.45, 0)); F.fov = 44; F.shake = 0.55; break; }
    case 2: { const p = on(-9 + 3.4 * lt, -11); F.pz = [{ p, yaw: Math.PI / 2, v: 1 }]; F.cam = p.clone().add(V(2.0 - 1.0 * u, 1.3 + 0.2 * u, 13.5 - 1.5 * u)); F.look = p.clone().add(V(0.8, 1.3, 0)); F.fov = 42; F.blasts = [{ t0: at(0, "tanks") - 0.05, p: p.clone().add(V(-4, 0, 3)) }]; break; }
    case 3: { const d = runLine(t, SH(3) - 1, [-10, 7], [16, 7], 4.2); F.dogs = [d]; F.cam = d.p.clone().add(V(-0.1, 0.5, 1.9)); F.look = d.p.clone().add(V(0.25, 0.45, 0)); F.fov = 38; break; }
    case 4: { const d: DogPose = { p: on(0, 7), yaw: -0.3, a: ANIM.idle(t), pack: true }; F.dogs = [d]; const a = d.yaw + Math.PI - 0.7 + 1.0 * u; F.cam = d.p.clone().add(V(Math.sin(a) * 0.95, 1.05, Math.cos(a) * 0.95)); F.look = d.p.clone().add(V(0, 0.62, 0)); F.fov = 32; break; }
    case 5: { const pzp = on(0, -8); F.pz = [{ p: pzp, yaw: 0 }]; const d = runLine(t, SH(5) - 0.2, [0.2, -1.5], [0.1, -6.6], 3.2); F.dogs = [d]; F.cam = pzp.clone().add(V(3.4 - 0.5 * u, 1.55, 9.0 - 1.2 * u)); F.look = pzp.clone().add(V(0.1, 0.75, 3.4)); F.fov = 44; break; }
    case 6: { const pzp = on(0, -8); F.pz = [{ p: pzp, yaw: 0 }]; const go = smooth(u * 2.2); const d: DogPose = { p: on(0.35, lerp(-3.7, -4.75, go)), yaw: Math.PI, a: go < 1 ? ANIM.run(t * 0.55) : ANIM.sniff(t), pack: true, lever: smooth(u * 3.2 - 0.9) }; if (go >= 1) { d.from = ANIM.run((SH(6) + (s.b - s.a) / FPS / 2.2) * 0.55); d.fw = 1 - smooth((u - 1 / 2.2) * 4); } F.dogs = [d];
      const c = on(0.35, -4.3); F.cam = c.clone().add(V(2.35 - 0.25 * u, 0.95, 1.75 - 0.3 * u)); F.look = c.clone().add(V(-0.05, 0.74, -0.85)); F.fov = 48; F.lamp = 1; break; }
    case 7: { const pzp = on(0, -8); F.pz = [{ p: pzp, yaw: 0 }]; F.blasts = [{ t0: SH(7) + 0.02, p: pzp.clone().add(V(0, 0.6, 1)), s: 2.2 }, { t0: SH(7) + 0.35, p: pzp.clone().add(V(1.5, 1.6, -1)), s: 1.3 }];
      F.cam = pzp.clone().add(V(9 + 2 * u, 2.2 + 0.6 * u, 15 + 3 * u)); F.look = pzp.clone().add(V(0, 1.5, 0)); F.fov = 40; F.shake = 1.0; break; }
    case 8: { // camp: hungry dogs sitting by the kennels, snow, the fire
      F.dogs = ([[-10.55, 2.75, 0.75, 0], [-9.55, 2.0, -2.35, 1], [-11.5, 0.9, 1.1, 2]] as number[][]).map(([x, z, yaw, i]) => ({ p: on(CAMP_X + x, z), yaw, a: i === 1 ? ANIM.idle(t + 1.3) : ANIM.sit(t + i * 0.6), pack: false }));
      F.cam = V(CAMP_X - 8.5 + 1.2 * u, 1.35, 5.6); F.look = V(CAMP_X - 13 + 1.5 * u, 1.0, -1); F.fov = 46; F.lamp = 0.6; break; }
    case 9: { const tp = CAMP_T34().p; F.bowl = tp.clone().add(V(0.05, 0, 3.55)); const d = runLine(t, SH(9) - 0.9, [CAMP_X - 3.2, 7.4], [CAMP_X - 0.15, 1.36], 4.0); const ar = d.a < 52; if (ar) { d.a = ANIM.sniff(t); d.yaw = lerp(d.yaw, Math.PI - 0.25, 1 - (d.fw ?? 0)); } F.dogs = [{ ...d, pack: false }];
      F.cam = tp.clone().add(V(3.3 - 0.7 * u, 0.7, 7.6 - 0.6 * u)); F.look = tp.clone().add(V(-0.1, 0.5, 3.0)); F.fov = 46; F.lamp = 1; break; }
    case 10: { // dogs leap out of the trench over the bags and race away
      F.dogs = [0, 1, 2].map((i) => { const t0 = SH(10) + i * 0.35, k = t - t0, x = [0.15, 0.95, -0.55][i]; if (k < 0.55) return { p: V(x, lerp(-1.2, ground(x, TRENCH_Z - 1.2), smooth(k / 0.55)) + Math.sin(Math.PI * clamp01(k / 0.55)) * 0.6, lerp(TRENCH_Z + 0.9, TRENCH_Z - 1.2, clamp01(k / 0.55))), yaw: Math.PI, a: ANIM.leap(k / 0.55), pack: true };
        return runLine(t, t0 + 0.55, [x, TRENCH_Z - 1.2], [x * 2, -20], 4.4); });
      F.cam = V(0.55 - 0.3 * u, 0.55 + 0.35 * u, TRENCH_Z + 1.75); F.look = V(0.1, 0.75, TRENCH_Z - 3); F.fov = 58; F.duck = 0; break; }
    case 11: { F.pz = [{ p: on(-12 + 3.2 * lt, -30), yaw: Math.PI / 2, v: 1 }, { p: on(-2 + 3.0 * lt, -38), yaw: Math.PI / 2, v: 1 }, { p: on(8 + 2.8 * lt, -46), yaw: Math.PI / 2, v: 1 }];
      F.cam = V(-8 + 3.1 * lt, 2.2 - 0.9 * smooth(u), -10); F.look = V(-2 + 3.1 * lt, 1.4, -36); F.fov = 40; F.muzzle = { t0: SH(11) + 0.8, p: F.pz[1].p.clone().add(V(4.6, 2.0, 0)) }; break; }
    case 12: { F.dogs = [0, 1, 2, 3].map((i) => runLine(t, SH(12) - 0.5 - [0.1, 0.45, 0, 0.3][i], [-1.9 + i * 1.25, 0.6], [-1.9 + i * 1.5, -34], 4.8)); const c = F.dogs[1].p;
      F.cam = c.clone().add(V(1.6 - 1.2 * u, 1.75 - 0.5 * u, 4.6 - 0.4 * u)); F.look = c.clone().add(V(0.25, 0.45, -3)); F.fov = 46; F.shake = 0.5; F.blasts = [{ t0: SH(12) + 0.4, p: on(-4.5, -16), s: 1.2 }]; break; }
    case 13: { // a dog races toward a tank (it is the Soviet one, parked: don't show its star yet)
      const tk = on(47, 0); F.t34 = [{ p: tk, yaw: -2.36 }]; const d = runLine(t, SH(13) - 0.3, [33.6, -12.2], [44.8, -2.2], 4.6); F.dogs = [d];
      F.cam = d.p.clone().add(V(-1.9, 0.85, -2.35)); F.look = d.p.clone().add(V(1.6, 0.75, 1.6)); F.fov = 44; break; }
    case 14: { const tk = on(47, 0); F.t34 = [{ p: tk, yaw: -2.36 }]; F.dogs = [{ p: on(45.2, -1.8), yaw: 0.8, a: ANIM.sniff(t), pack: true }]; const side = -2.36 + Math.PI / 2, a = side + 0.5 - 0.5 * smooth(u);
      F.cam = tk.clone().add(V(Math.sin(a) * 6.5, 1.4 + 0.6 * smooth(u), Math.cos(a) * 6.5)); F.look = tk.clone().add(V(0, 1.6, 0)); F.fov = 36; break; }
    case 15: { const tp = CAMP_T34().p; F.exhaust = { p: tp.clone().add(V(-0.6, 1.05, -4.15)), dark: true }; F.dogs = [{ p: tp.clone().add(V(-0.4, 0, -5.1)), yaw: 0, a: ANIM.sniff(t), pack: false }];
      F.cam = tp.clone().add(V(-3.2 + 0.8 * u, 1.0, -8.4)); F.look = tp.clone().add(V(-0.5, 0.8, -4.6)); F.fov = 40; F.lamp = 1; break; }
    case 16: { const tp = CAMP_T34().p; F.exhaust = { p: tp.clone().add(V(-0.6, 1.05, -4.15)), dark: true }; const dp = tp.clone().add(V(-0.4, 0, -5.1)); F.dogs = [{ p: dp, yaw: 0, a: ANIM.sniff(t), pack: false }];
      F.cam = dp.clone().add(V(-1.6 + 0.3 * u, 0.85, -0.9)); F.look = dp.clone().add(V(0.1, 0.75, 0.7)); F.fov = 34; F.lamp = 1; break; }
    case 17: { const pzp = on(2, -14); F.pz = [{ p: pzp, yaw: Math.PI }]; F.exhaust = { p: pzp.clone().add(V(0.6, 1.3, 3.6)), dark: false }; const d: DogPose = { p: pzp.clone().add(V(0.4, 0, 5.2)), yaw: Math.PI + 0.4 * Math.sin(t * 2.5), a: ANIM.idle(t * 1.4), pack: true }; F.dogs = [d];
      F.cam = d.p.clone().add(V(1.6 - 0.4 * u, 0.7, 2.4 - 0.6 * u)); F.look = d.p.clone().add(V(0.05, 0.85, -1.2)); F.fov = 46; break; }
    case 18: { F.dogs = [0, 1, 2, 3, 4].map((i) => ({ ...runLine(t, SH(18) - 1, [-2.6 + i * 1.3 , -1 - (i % 2) * 1.8], [-3.4 + i * 1.7, -30], 2.0), a: ANIM.trot(t + i) }));
      F.cam = V(-1.5 + 1.5 * u, 3.0 - 0.7 * u, 3.6 - 3.4 * u); F.look = V(0, 0.4, -9 - 2 * u); F.fov = 44; F.fog = 0.005; F.blasts = [{ t0: SH(18) + 0.3, p: on(-4.5, -27), s: 1.5 }, { t0: SH(18) + 1.1, p: on(3.8, -31), s: 1.8 }]; break; }
    case 19: { const tp = CAMP_T34().p; F.dogs = [0, 1].map((i) => ({ ...runLine(t, SH(19) + i * 0.6, [CAMP_X + 6 - i, 3], [CAMP_X - 6 - i, -7], 1.6), a: ANIM.trot(t + i * 0.3), pack: false }));
      F.cam = tp.clone().add(V(7 - 2 * u, 1.6, 8)); F.look = tp.clone().add(V(0, 0.9, 0)); F.fov = 42; break; }
    case 20: { const tp = CAMP_T34().p; F.cam = tp.clone().add(V(2.2 + 0.3 * u, 0.55, 3.2 - 0.4 * u)); F.look = tp.clone().add(V(1.2, 0.5, 1.2)); F.fov = 34; break; }
    case 21: { const pzp = on(-6 + 4.2 * lt, -9); F.pz = [{ p: pzp, yaw: Math.PI / 2, v: 1 }]; F.cam = V(pzp.x + 2.5, ground(0, -3) + 0.8, -1.0 + 0.4 * u); F.look = pzp.clone().add(V(1.2, 1.2, 0)); F.fov = 40; F.shake = 0.25; break; }
    case 22: { const pzp = on(-3, -10); F.pz = [{ p: pzp, yaw: 0.35 }]; const fire = SH(22) + 0.15; F.muzzle = { t0: fire, p: pzp.clone().add(V(Math.sin(0.35) * 4.8, 2.05, Math.cos(0.35) * 4.8)) };
      F.blasts = [{ t0: fire + 0.12, p: on(2.6, -4.2), s: 1.4 }]; const d: DogPose = { p: on(1.2, -2), yaw: Math.PI, a: t < fire + 0.15 ? ANIM.run(t) : ANIM.idle(t * 1.3), ...(t < fire + 0.15 ? {} : { from: ANIM.run(fire + 0.15), fw: 1 - smooth((t - fire - 0.15) / 0.28) }), pack: true }; F.dogs = [d];
      F.cam = V(3.6 - 0.6 * u, 1.2, 2.0 - 0.4 * u); F.look = V(-0.5, 1.0, -6); F.fov = 44; F.shake = t > fire + 0.12 ? 0.9 : 0; break; }
    case 23: { const p = on(1.2, -11); const turn = smooth((lt - 0.15) / 0.5); const d: DogPose = { p, yaw: Math.PI - Math.PI * turn, a: turn < 1 ? ANIM.trot(t) : ANIM.run(t), ...(turn >= 1 ? { from: ANIM.trot(SH(23) + 0.65), fw: 1 - smooth((lt - 0.65) / 0.2) } : {}), pack: true }; if (turn >= 1) { const k = lt - 0.65; d.p = on(1.2, -11 + 4.4 * Math.max(0, k)); }
      F.dogs = [d]; const cz = d.p.z + 4.0 - 1.1 * smooth(u); F.cam = V(1.85 - 0.35 * u, meshY(1.85, cz) + 0.62, cz); F.look = d.p.clone().add(V(0, 0.52, 0)); F.fov = 40; break; }
    case 24: { F.dogs = [0, 1, 2].map((i) => runLine(t, SH(24) - 0.8 - i * 0.25, [-3 + i * 2.6, -12], [-2 + i * 2, TRENCH_Z - 2], 4.8)); const c = F.dogs[0].p;
      F.cam = c.clone().add(V(0.6, 0.6, -2.8 + 0)); F.cam.z = c.z + 3.4; F.look = c.clone().add(V(0, 0.4, -6)); F.fov = 42; F.blasts = [{ t0: SH(24) + 0.2, p: on(-6, -16), s: 1.5 }, { t0: SH(24) + 1.0, p: on(6, -20), s: 1.3 }]; break; }
    case 25: { F.dogs = [0, 1].map((i) => runLine(t, SH(25) - 0.12 - i * 0.22, [-1.25 + i * 2.0, 5.7], [-1.0 + i * 1.5, TRENCH_Z - 1.15], 3.5)); F.duck = lerp(-0.75, 1, smooth((lt - 0.75) / 0.5));
      F.cam = V(-0.5 + 0.4 * u, meshY(0, 5) + 1.25 - 0.1 * u, 5.25 + 0.9 * smooth(u)); F.look = V(-0.15, 0.45, TRENCH_Z); F.fov = 48; F.shake = 0.5; F.blasts = [{ t0: SH(25) + 0.55, p: on(5.5, 9.2), s: 0.9 }]; break; }
    case 26: { // the last dog leaps the sandbags toward us, slow motion; hard cut to black at the end
      const k = lt / Math.max(0.5, (s.b - s.a) / FPS), kk = 0.1 + 0.62 * k; const x = -9.4, z = lerp(TRENCH_Z - 2.9, TRENCH_Z + 0.75, k), g0 = ground(x, TRENCH_Z - 2.9);
      F.dogs = [{ p: V(x, g0 + 0.9 * Math.sin(Math.PI * clamp01(0.06 + k * 0.72)), z), yaw: 0.05, a: 52.32 + 0.26 * k, pack: true, lever: 0.1 * Math.sin(t * 9) }];
      F.cam = V(x - 1.55 + 0.25 * k, 0.75 + 0.12 * k, TRENCH_Z + 2.75); F.look = V(x + 0.22, 0.95, TRENCH_Z - 0.5 + 0.3 * k); F.fov = 50; F.duck = 1; F.lamp = 1; F.blasts = [{ t0: SH(26) + 0.5, p: on(-6.5, -6), s: 1.5 }]; break; }
  }
  return F;
}

// ---------------- render ----------------
type Rig = { renderer: THREE.WebGLRenderer; composer: EffectComposer; cam: THREE.PerspectiveCamera; grain: ShaderPass; cine: CinePass };
let RIG: Rig | null = null;
function rig(scene: THREE.Scene): Rig {
  if (RIG) return RIG; const canvas = document.createElement("canvas"); canvas.width = W; canvas.height = H;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
  renderer.setSize(W, H, false); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.12; renderer.outputColorSpace = THREE.SRGBColorSpace;
  const cam = new THREE.PerspectiveCamera(40, W / H, 0.03, 1200);
  const composer = new EffectComposer(renderer); composer.setSize(W, H); withDepth(composer); composer.addPass(new RenderPass(scene, cam)); const cine = new CinePass(cam); composer.addPass(cine);
  composer.addPass(new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), 0.25, 0.5, 0.86)); composer.addPass(new OutputPass());
  const grain = new ShaderPass({ uniforms: { tDiffuse: { value: null }, t: { value: 0 } }, vertexShader: "varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }",
    fragmentShader: "uniform sampler2D tDiffuse; uniform float t; varying vec2 v; float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233))+t)*43758.5453); } void main(){ vec4 c = texture2D(tDiffuse, v); float d = distance(v, vec2(.5)); c.rgb *= 1. - 0.5*smoothstep(.38,.9,d); c.rgb += (h(v*vec2(1080.,1920.))-.5)*0.045; c.rgb = mix(c.rgb, c.rgb*vec3(1.05,1.0,0.93), .6); gl_FragColor = c; }" });
  composer.addPass(grain); RIG = { renderer, composer, cam, grain, cine }; return RIG;
}
/** loop windows whose first and last pose differ: the last 0.2 s is cross-faded into the lead-in, so the loop has no pop */
const LOOPS: [number, number][] = [[0.2, 4.8], [11.2, 12.8], [38.0, 39.4]];
function poseDog(d: Dog, P: DogPose) {
  const bones: THREE.Object3D[] = (d as any).bn ?? ((d as any).bn = (() => { const b: THREE.Object3D[] = []; d.g.traverse((o: any) => { if (o.isBone) b.push(o); }); return b; })());
  const mixIn = (tb: number, w: number) => { if (w <= 0.001) return; const q = bones.map((b) => b.quaternion.clone()), p = bones.map((b) => b.position.clone()); d.mixer.setTime(tb); bones.forEach((b, i) => { b.quaternion.copy(q[i].slerp(b.quaternion, w)); b.position.copy(p[i].lerp(b.position, w)); }); };
  d.mixer.setTime(P.a); const L = LOOPS.find(([a, b]) => P.a >= a && P.a < b); if (L && P.a > L[1] - 0.2) mixIn(L[0] - (L[1] - P.a), smooth(1 - (L[1] - P.a) / 0.2));
  if (P.from !== undefined && (P.fw ?? 0) > 0) mixIn(P.from, P.fw!);
}
function apply(Wd: World, F: Frame, t: number, f: number) {
  const { scene } = Wd;
  // dogs
  Wd.dogs.forEach((d, i) => { const P = F.dogs[i]; d.g.visible = !!P; d.pack.visible = !!P && P.pack !== false; if (!P) return;
    d.g.position.copy(P.p); d.g.rotation.y = P.yaw; poseDog(d, P); d.g.updateMatrixWorld(true);
    if (d.spine) { const wp = d.spine.getWorldPosition(V()); d.pack.position.copy(wp).add(V(0, 0.02, 0)); } else d.pack.position.copy(P.p).add(V(0, 0.5 * d.dh, 0));
    d.pack.rotation.set(0, P.yaw, 0); d.lever.rotation.x = -1.2 * (P.lever ?? 0); });
  const tt = t; const placeTanks = (list: Tank[], poses: TankPose[]) => list.forEach((k, i) => { const P = poses[i]; k.g.visible = !!P; if (P) { k.g.rotation.order = 'YXZ'; k.g.position.copy(P.p); const dv = P.v ?? 0.25; k.g.position.y += dv * 0.035 * Math.sin(tt * 17 + i); k.g.rotation.set(dv * 0.012 * Math.sin(tt * 6 + i), P.yaw, dv * 0.01 * Math.sin(tt * 9 + 2 * i)); } });
  placeTanks(Wd.t34, F.t34); placeTanks(Wd.pz, F.pz);
  Wd.bowl.visible = !!F.bowl; if (F.bowl) Wd.bowl.position.copy(F.bowl);
  Wd.soldiers.forEach((s, i) => { { const d = s.userData.dur, ph = ((t * 0.8 + i * 0.37) % (2 * d)); s.userData.mx.setTime(ph < d ? ph : 2 * d - ph); } if (s.userData.camp) { s.position.y = s.userData.camp.y; s.rotation.y = s.userData.camp.yaw + 0.1 * Math.sin(t * 0.5 + i); return; } s.position.y = -1.22 - 0.55 * (F.duck ?? 0) * (0.7 + 0.3 * hash(i)) + 0.03 * Math.sin(t * 1.3 + i); s.rotation.y = Math.PI; });
  // camera (+ shake)
  const sh = F.shake ?? 0; const shake = V(Math.sin(t * 61) * 0.03, Math.sin(t * 47 + 1) * 0.03, 0).multiplyScalar(sh * Math.max(0, ...F.blasts.map((b) => clamp01(1 - (t - b.t0) / 0.6) * (t > b.t0 ? 1 : 0)), F.muzzle ? clamp01(1 - (t - F.muzzle.t0) / 0.4) * (t > F.muzzle.t0 ? 1 : 0) : 0));
  { const fg: any = scene.fog; if (fg) fg.density = F.fog ?? 0.016; } const R = rig(scene); R.cam.position.copy(F.cam).add(shake); { const lamp = scene.getObjectByName("lamp") as THREE.PointLight; lamp.position.copy(F.cam).add(V(0.3, 0.4, 0)); lamp.intensity = 6 * (F.lamp ?? 0.35); } R.cam.lookAt(F.look); R.cam.fov = F.fov; R.cam.updateProjectionMatrix(); cull(R.cam);
  { // focus: the dog nearest the middle of the frame, else the look point; motion blur from the camera one frame earlier (never across a cut)
    let fd = F.focus ?? F.cam.distanceTo(F.look), near = 15, track = 0; const q = V(); if (F.focus === undefined) for (const d of F.dogs) { q.copy(d.p).add(V(0, 0.5, 0)); const dist = q.distanceTo(F.cam); q.project(R.cam); if (q.z < 1 && Math.abs(q.x) < 0.85 && Math.abs(q.y) < 0.8 && dist < near) { near = dist; fd = dist; track = 0.8; } }
    const a = frameAt(f), b = f > 0 ? frameAt(f - 1) : null; const same = b && Math.abs(a.fov - b.fov) < 3 && a.cam.distanceTo(b.cam) < 0.9 && a.look.distanceTo(b.look) < 1.6; R.cine.shot({ focus: fd, ap: F.ap ?? 11, track: track || (F.pz.some((p) => p.v) && F.focus === undefined ? 2.8 : 0), prev: same ? { pos: b!.cam, look: b!.look, fov: b!.fov } : null }); }
  // sun + shadow box follow what we look at
  const focus = F.cam.clone().lerp(F.look, 0.5); Wd.sun.position.copy(focus).add(V(-28, 26, -52)); Wd.sun.target.position.copy(focus); Wd.sun.target.updateMatrixWorld();
  // effects: blasts (fireball, smoke, light, debris) + muzzle flash
  let si = 0, li = 0, di = 0; const spr = Wd.fx.sprites; spr.forEach((s) => (s.visible = false)); Wd.fx.lights.forEach((l) => (l.intensity = 0));
  const fire = (p: THREE.Vector3, size: number, op: number) => { if (si >= 50) return; const s = spr[si++]; s.visible = true; s.position.copy(p); s.scale.set(size, size, 1); (s.material as THREE.SpriteMaterial).opacity = op; };
  let smk = 50; const smoke = (p: THREE.Vector3, size: number, op: number, col: string) => { if (smk >= 160) return; const s = spr[smk++]; s.visible = true; s.position.copy(p); s.scale.set(size, size, 1); const m = s.material as THREE.SpriteMaterial; m.opacity = op; m.color.set(col); };
  const mtx = new THREE.Matrix4(), q = new THREE.Quaternion();
  for (const b of F.blasts) { const k = t - b.t0, S = b.s ?? 1; if (k < 0 || k > 4) continue;
    if (k < 0.7) { for (let j = 0; j < 6; j++) fire(b.p.clone().add(V((hash(j) - 0.5) * S, 0.5 * S + k * 2.2 * S * hash(j + 3), (hash(j + 7) - 0.5) * S)), S * (1.6 + 3.2 * Math.sqrt(k / 0.7)) * (0.7 + 0.5 * hash(j + 1)), 1 - k / 0.7); }
    for (let j = 0; j < 14; j++) { const kk = k - 0.08 * j * 0.3; if (kk < 0) continue; smoke(b.p.clone().add(V((hash(j + 9) - 0.5) * 2 * S + 0.4 * kk, 0.6 * S + kk * (1.2 + hash(j) * 1.6) * S, (hash(j + 4) - 0.5) * 2 * S)), S * (1.5 + 2.4 * Math.sqrt(kk)), 0.75 * clamp01(1 - kk / 4), j % 2 ? "#3c3a38" : "#6a6764"); }
    if (li < 3 && k < 0.6) { const l = Wd.fx.lights[li++]; l.position.copy(b.p).add(V(0, 1.2, 0)); l.intensity = 260 * S * (1 - k / 0.6) ** 2; }
    if (k < 2.2) for (let j = 0; j < 30 && di < 240; j++) { const vx = (hash(j * 3 + b.t0) - 0.5) * 9, vy = 4 + 7 * hash(j * 5 + b.t0), vz = (hash(j * 7 + b.t0) - 0.5) * 9; const p = b.p.clone().add(V(vx * k, Math.max(-0.2, vy * k - 4.9 * k * k) + 0.2, vz * k));
      mtx.compose(p, q.setFromEuler(new THREE.Euler(k * 9 + j, k * 7, 0)), V(1, 1, 1).multiplyScalar(S * (0.25 + 0.5 * hash(j)))); Wd.fx.debris.setMatrixAt(di++, mtx); } }
  if (F.muzzle) { const k = t - F.muzzle.t0; if (k >= 0 && k < 0.18) { fire(F.muzzle.p, 2.4 * (1 - k / 0.18) + 0.6, 1); if (li < 3) { const l = Wd.fx.lights[li++]; l.position.copy(F.muzzle.p); l.intensity = 320 * (1 - k / 0.18); } }
    if (k >= 0 && k < 3) for (let j = 0; j < 8; j++) smoke(F.muzzle.p.clone().add(V((hash(j) - 0.5) * 0.8, 0.3 * k + j * 0.05, 0.6 * k * (1 + hash(j + 2)))), 1.0 + 1.8 * Math.sqrt(k), 0.6 * clamp01(1 - k / 3), "#8a8784"); }
  Wd.fx.debris.count = di; Wd.fx.debris.instanceMatrix.needsUpdate = true;
  // exhaust puffs
  Wd.exhaust.forEach((s, j) => { s.visible = !!F.exhaust; if (!F.exhaust) return; const u = ((t * 1.4 + j / 14) % 1); s.position.copy(F.exhaust.p).add(V(0.15 * Math.sin(j * 2.1 + t), 0.2 + 1.4 * u, -0.9 * u)); const k = 0.25 + 1.1 * u; s.scale.set(k, k, 1); const m = s.material as THREE.SpriteMaterial; m.opacity = (F.exhaust.dark ? 0.8 : 0.35) * Math.sin(Math.PI * u); m.color.set(F.exhaust.dark ? "#1e1c1a" : "#9aa0a8"); });
  // fires flicker
  Wd.fires.forEach((fr, j) => { fr.light.intensity = 5 + 2.5 * Math.sin(t * 23 + j) + 1.5 * Math.sin(t * 37 + j * 2); fr.spr.forEach((s, k) => { const u = ((t * (1.3 + 0.5 * hash(k)) + k * 0.381 + j * 0.3) % 1); const S = j === 1 ? 1 : 2.6; s.position.copy(fr.pos).add(V(S * 0.26 * Math.sin(k * 2.3), S * (0.38 + 0.5 * u), S * 0.22 * Math.cos(k * 1.7))); const sz = S * (0.62 - 0.38 * u) * (0.7 + 0.5 * hash(k + 5)); s.scale.set(sz * (0.8 + 0.12 * Math.sin(t * 19 + k * 3)), sz * 1.9, 1); (s.material as THREE.SpriteMaterial).rotation = 0.14 * Math.sin(t * 7 + k * 2.1); (s.material as THREE.SpriteMaterial).opacity = 0.75 * Math.sin(Math.PI * Math.min(1, u * 1.05)); }); });
  // smoke columns from the wrecks
  Wd.smokeCols.forEach((s, j) => { const src = Wd.fires[j % 3 === 1 ? 0 : (j % 3)].pos; const u = ((t * 0.09 + j * 0.0617) % 1); s.position.copy(src).add(V(3 * u + 0.4 * Math.sin(j), 1 + 14 * u, 0.4 * Math.cos(j))); const k = 1.5 + 8 * u; s.scale.set(k, k, 1); (s.material as THREE.SpriteMaterial).opacity = 0.55 * Math.sin(Math.PI * Math.min(1, u * 1.2)); });
  // crows circling over the field
  Wd.crows.forEach((c, j) => { const a = t * 0.25 + j * 0.7, r = 12 + 4 * hash(j); c.position.set(-4 + r * Math.cos(a), 16 + 3 * hash(j + 1) + Math.sin(t + j), -18 + r * 0.6 * Math.sin(a)); c.scale.set(1.0, 0.5, 1); (c.material as THREE.SpriteMaterial).map = (c.userData as any).tex[Math.floor(t * 6 + j) % 2]; });
  // flag waves
  { const g = Wd.flag.geometry as THREE.PlaneGeometry; const pa = g.attributes.position as THREE.BufferAttribute; const base = (Wd.flag.userData as any).base as Float32Array; for (let i = 0; i < pa.count; i++) { const x = base[i * 3], y = base[i * 3 + 1]; const k = (x + 0.9) / 1.8; pa.setXYZ(i, x, y + 0.04 * k * Math.sin(t * 5 + x * 3), 0.22 * k * Math.sin(t * 4.2 - x * 2.8 + y)); } pa.needsUpdate = true; g.computeVertexNormals(); }
  // snow box around the camera (deterministic, falls + drifts)
  { const pos = Wd.snow.geometry.attributes.position as THREE.BufferAttribute; const seed = (Wd.snow.geometry.userData as any).seed as Float32Array; const c = R.cam.position; const B = 14;
    for (let i = 0; i < pos.count; i++) { const sx = seed[i * 3], sy = seed[i * 3 + 1], sz = seed[i * 3 + 2]; const fall = (sy - t * (0.06 + 0.03 * sx)) % 1; const yy = ((fall + 1) % 1) * 9;
      pos.setXYZ(i, c.x - B / 2 + ((sx * B + 0.6 * Math.sin(t * 0.7 + i) + t * 0.5) % B + B) % B, c.y - 3 + yy, c.z - B / 2 + ((sz * B) % B)); const nx = pos.getX(i) - c.x, ny = pos.getY(i) - c.y, nz = pos.getZ(i) - c.z; if (nx * nx + ny * ny + nz * nz < 2.2) pos.setY(i, -500); } pos.needsUpdate = true; }
  (R.grain.uniforms as any).t.value = f * 0.731;
}

const Header: React.FC = () => (
  <AbsoluteFill style={{ alignItems: "center", pointerEvents: "none" }}>
    <div style={{ position: "absolute", top: "8.5%", width: "86%", textAlign: "center", fontFamily: "'Inter Display', 'Inter', sans-serif", fontWeight: 900, fontSize: 64, lineHeight: 1.1, textTransform: "uppercase", color: "#ffffff",
      WebkitTextStroke: "12px #0c0a0e", paintOrder: "stroke fill", textShadow: "0 5px 0 rgba(0,0,0,0.7)" }}>{HEADER}</div>
  </AbsoluteFill>
);
export const Dogs: React.FC = () => {
  const f = useCurrentFrame(); const ref = useRef<HTMLCanvasElement>(null); const [h] = useState(() => delayRender("dogs", { timeoutInMilliseconds: 240000 }));
  useEffect(() => {
    build().then((Wd) => { const R = rig(Wd.scene); apply(Wd, frameAt(f), f / FPS, f); const t0 = performance.now(); R.renderer.info.autoReset = false; R.renderer.info.reset(); R.composer.render(); (window as any).__tri = R.renderer.info.render.triangles; if (f % 10 === 0) console.log("DOGS tris", f, (window as any).__tri, Math.round(performance.now() - t0)); ref.current!.getContext("2d")!.drawImage(R.renderer.domElement, 0, 0, W, H); continueRender(h); })
      .catch((e) => { console.error("DOGS", e); continueRender(h); });
  }, [f]);
  const fl = flashAt(f);
  return (<AbsoluteFill style={{ background: "#000" }}>
    <canvas ref={ref} width={W} height={H} style={{ width: "100%", height: "100%" }} />
    {fl > 0 && <AbsoluteFill style={{ background: "#fff", opacity: fl }} />}
    <Header /><Captions y={0.74} />
  </AbsoluteFill>);
};
void ls;
