import React, { useEffect, useRef, useState } from "react";
import { AbsoluteFill, useCurrentFrame, delayRender, continueRender, staticFile } from "remotion";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { ShaderPass } from "three/examples/jsm/postprocessing/ShaderPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";

const DOGYAW = Math.PI, TANKYAW = Math.PI / 2;
export const DT_FRAMES = 180, FPS = 30;
const W = 1080, H = 1920;
const load = (u: string) => new Promise<any>((res, rej) => new GLTFLoader().load(staticFile(u), res, undefined, rej));
const box = (o: THREE.Object3D) => new THREE.Box3().setFromObject(o);
const shadowy = (o: THREE.Object3D) => o.traverse((m: any) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
/** scale o so its longest horizontal side = len, put its base on y=0, centred on x/z = 0 */
const normalise = (o: THREE.Object3D, len: number) => {
  let b = box(o); const s = b.getSize(new THREE.Vector3()); o.scale.multiplyScalar(len / Math.max(s.x, s.z));
  o.updateMatrixWorld(true); b = box(o); const c = b.getCenter(new THREE.Vector3());
  const g = new THREE.Group(); o.position.set(-c.x, -b.min.y, -c.z); g.add(o); return g;
};
// --- procedural mud/snow ground texture
const groundTex = () => {
  const N = 1024, c = document.createElement("canvas"); c.width = c.height = N; const g = c.getContext("2d")!;
  let sd = 11; const r = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
  const oct = (n: number) => { const t = document.createElement("canvas"); t.width = t.height = n; const x = t.getContext("2d")!; const im = x.createImageData(n, n);
    for (let i = 0; i < n * n; i++) { const v = r() * 255; im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = v; im.data[i * 4 + 3] = 255; } x.putImageData(im, 0, 0); return t; };
  const acc = document.createElement("canvas"); acc.width = acc.height = N; const a = acc.getContext("2d")!; a.imageSmoothingEnabled = true; a.imageSmoothingQuality = "high";
  a.fillStyle = "#808080"; a.fillRect(0, 0, N, N);
  for (const [n, w] of [[8, 0.5], [16, 0.35], [48, 0.25], [160, 0.18], [512, 0.12]] as number[][]) { a.globalAlpha = w; a.drawImage(oct(n), 0, 0, N, N); }
  const src = a.getImageData(0, 0, N, N), out = g.createImageData(N, N);
  for (let i = 0; i < N * N; i++) { const v = src.data[i * 4] / 255; // 0..1
    let R = 40 + 62 * v, G = 35 + 50 * v, B = 30 + 40 * v;            // mud
    const snow = Math.min(1, Math.max(0, (v - 0.6) / 0.08));            // snow on the high spots
    R += (215 - R) * snow; G += (218 - G) * snow; B += (224 - B) * snow;
    out.data[i * 4] = R; out.data[i * 4 + 1] = G; out.data[i * 4 + 2] = B; out.data[i * 4 + 3] = 255; }
  g.putImageData(out, 0, 0);
  for (let k = 0; k < 2; k++) { g.strokeStyle = "rgba(35,26,18,0.55)"; g.lineWidth = 26; g.beginPath(); g.moveTo(420 + k * 120, 0); g.bezierCurveTo(470 + k * 120, 300, 380 + k * 120, 700, 450 + k * 120, 1024); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(20, 20); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
};
const smokeTex = () => { const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d")!;
  const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, "rgba(200,200,205,0.55)"); gr.addColorStop(0.5, "rgba(170,170,178,0.25)"); gr.addColorStop(1, "rgba(150,150,160,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256); return new THREE.CanvasTexture(c); };
const noise = (x: number, z: number) => 0.35 * Math.sin(x * 0.21 + 1.3) * Math.cos(z * 0.17) + 0.18 * Math.sin(x * 0.53 + z * 0.41) + 0.08 * Math.sin(x * 1.7 - z * 1.3);

type World = { pack: THREE.Group; scene: THREE.Scene; dog: THREE.Group; mixer: THREE.AnimationMixer; tank: THREE.Group; smokes: THREE.Sprite[] };
type Rig = { renderer: THREE.WebGLRenderer; composer: EffectComposer; cam: THREE.PerspectiveCamera; grain: ShaderPass };
let RIG: Rig | null = null;
function rig(_c: HTMLCanvasElement, scene: THREE.Scene): Rig {
  if (RIG) return RIG; const canvas = document.createElement("canvas"); canvas.width = W; canvas.height = H;
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
    renderer.setSize(W, H, false); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.35; renderer.outputColorSpace = THREE.SRGBColorSpace;
    const cam = new THREE.PerspectiveCamera(40, W / H, 0.05, 900);
    const composer = new EffectComposer(renderer); composer.setSize(W, H);
    composer.addPass(new RenderPass(scene, cam));
    composer.addPass(new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), 0.25, 0.6, 0.85));
    composer.addPass(new OutputPass());
    const grain = new ShaderPass({ uniforms: { tDiffuse: { value: null }, t: { value: 0 } }, vertexShader: "varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }",
      fragmentShader: "uniform sampler2D tDiffuse; uniform float t; varying vec2 v; float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233))+t)*43758.5453); } void main(){ vec4 c = texture2D(tDiffuse, v); float d = distance(v, vec2(.5)); c.rgb *= 1. - 0.55*smoothstep(.35,.85,d); c.rgb += (h(v*vec2(1080.,1920.))-.5)*0.05; c.rgb = mix(c.rgb, c.rgb*vec3(1.04,1.0,0.94), .6); gl_FragColor = c; }" });
    composer.addPass(grain);
    RIG = { renderer, composer, cam, grain }; return RIG;
}
let WORLD: Promise<World> | null = null;
function build(): Promise<World> {
  if (WORLD) return WORLD;
  WORLD = (async () => {
    const [dg, tk] = await Promise.all([load("sf/dog2.glb"), load("sf/t34.glb")]);
    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#9aa3ad"); scene.fog = new THREE.FogExp2("#9aa3ad", 0.028);
    // sky dome gradient
    const sky = new THREE.Mesh(new THREE.SphereGeometry(400, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: {}, vertexShader: "varying vec3 p; void main(){ p = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }",
      fragmentShader: "varying vec3 p; void main(){ float h = normalize(p).y; vec3 c = mix(vec3(0.62,0.64,0.66), vec3(0.42,0.47,0.55), smoothstep(0.,0.5,h)); c = mix(c, vec3(0.85,0.72,0.55), smoothstep(0.12,0.,abs(h-0.02))*0.35); gl_FragColor = vec4(c,1.); }" }));
    scene.add(sky);
    // ground
    const geo = new THREE.PlaneGeometry(240, 240, 240, 240).rotateX(-Math.PI / 2);
    const pa = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pa.count; i++) { const x = pa.getX(i), z = pa.getZ(i); let y = noise(x, z);
      for (const [cx, cz, cr] of [[-4, -14, 2.4], [5, -22, 3], [-9, -30, 2.2], [3, -6, 1.6], [10, -10, 2.0]]) { const d = Math.hypot(x - cx, z - cz); if (d < cr) y -= 0.7 * (1 - (d / cr) ** 2); else if (d < cr * 1.4) y += 0.25 * Math.sin(Math.PI * (d - cr) / (0.4 * cr)); }
      pa.setY(i, y); }
    geo.computeVertexNormals();
    const ground = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: groundTex(), roughness: 0.95, metalness: 0 })); ground.receiveShadow = true; scene.add(ground);
    // tank (T-34), facing the camera side, 18 m out
    const tank = normalise(tk.scene, 8.1); shadowy(tank); tank.position.set(0.8, noise(0.8, -30) - 0.15, -30); tank.rotation.y = TANKYAW; scene.add(tank);
    // dog
    const dog = normalise(dg.scene, 1.1); shadowy(dog); scene.add(dog); const dh = box(dog).getSize(new THREE.Vector3()).y;
    // the mine pack on its back: canvas bag + wooden lever
    const pack = new THREE.Group();
    const bag = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.08, 0.22), new THREE.MeshStandardMaterial({ color: "#5d5a3c", roughness: 0.9 })); pack.add(bag);
    const lever = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.32, 6), new THREE.MeshStandardMaterial({ color: "#6b4a2a" })); lever.position.set(0, 0.16, -0.05); pack.add(lever);
    shadowy(pack); scene.add(pack); let spine: THREE.Object3D | null = null; const bones: THREE.Object3D[] = []; dg.scene.traverse((o: any) => { if (o.isBone && /spine|back|chest/i.test(o.name)) bones.push(o); }); spine = bones[Math.floor(bones.length / 2)] || null; (pack as any).userData.spine = spine; (pack as any).userData.dh = dh; console.log('bones', bones.map((b) => b.name).join(','));
    const mixer = new THREE.AnimationMixer(dg.scene);
    mixer.clipAction(dg.animations[0]).play();
    // smoke columns
    const st = smokeTex(); const smokes: THREE.Sprite[] = [];
    for (let i = 0; i < 40; i++) { const m = new THREE.SpriteMaterial({ map: st, transparent: true, depthWrite: false, opacity: 0.7, color: i % 3 ? "#8d8f94" : "#5d5f63" });
      const sp = new THREE.Sprite(m); sp.userData = { x: [-9, 8, -4, 12][i % 4] + (i % 5) * 0.6, z: [-26, -30, -38, -24][i % 4] - (i % 5), ph: i * 0.37 }; smokes.push(sp); scene.add(sp); }
    // light: low overcast sun, cool fill
    scene.add(new THREE.HemisphereLight("#c9d3e0", "#4a3c2c", 1.1));
    const sun = new THREE.DirectionalLight("#ffd9a8", 2.4); sun.position.set(-30, 22, -40); sun.castShadow = true;
    sun.shadow.mapSize.set(4096, 4096); const sc = sun.shadow.camera as THREE.OrthographicCamera; sc.left = -30; sc.right = 30; sc.top = 30; sc.bottom = -30; sc.near = 1; sc.far = 150; sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.02;
    scene.add(sun); scene.add(sun.target);
    const fill = new THREE.DirectionalLight("#c8d4e8", 2.2); fill.position.set(6, 5, 30); scene.add(fill);
    // debris: rocks, broken stakes, tufts of dead grass
    let sd2 = 3; const rr = () => ((sd2 = (sd2 * 16807) % 2147483647) / 2147483647);
    const rockM = new THREE.MeshStandardMaterial({ color: "#5d5850", roughness: 1 }), woodM = new THREE.MeshStandardMaterial({ color: "#4a3626", roughness: 1 }), grassM = new THREE.MeshStandardMaterial({ color: "#7d7350", roughness: 1 });
    for (let i = 0; i < 260; i++) { const x = -22 + 44 * rr(), z = 6 - 50 * rr(); if (Math.abs(x - 0.3) < 1.0 && z > -20) continue; const y = noise(x, z);
      const k = rr(); let m: THREE.Mesh;
      if (k < 0.55) { const sz = 0.05 + 0.25 * rr() ** 2; m = new THREE.Mesh(new THREE.DodecahedronGeometry(sz, 0), rockM); m.position.set(x, y + sz * 0.3, z); m.rotation.set(rr() * 3, rr() * 3, rr() * 3); m.scale.y = 0.6; }
      else if (k < 0.7) { m = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.6 + rr(), 5), woodM); m.position.set(x, y + 0.3, z); m.rotation.set((rr() - 0.5) * 0.8, 0, (rr() - 0.5) * 0.8); }
      else { m = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.25, 5), grassM); m.position.set(x, y + 0.1, z); }
      m.castShadow = true; m.receiveShadow = true; scene.add(m); }
    return { pack, scene, dog, mixer, tank, smokes } as any;
  })();
  return WORLD;
}
// dog runs from z=+2 toward the tank at 5.5 m/s (from 0 s), slightly curving
const dogAt = (t: number) => { const z = 2 - 4.0 * t; const x = 0.6 * Math.sin(t * 0.9); return new THREE.Vector3(x, noise(x, z), z); };
type Shot = { a: number; cam: (t: number, d: THREE.Vector3) => [THREE.Vector3, THREE.Vector3, number] };
const SHOTS: Shot[] = [
  // 1: low, behind the dog, the tank ahead in the fog
  { a: 0, cam: (_t, d) => [new THREE.Vector3(d.x - 0.1, d.y + 0.65, d.z + 2.9), new THREE.Vector3(d.x + 0.15, d.y + 0.7, d.z - 10), 40] },
  // 2: side tracking close-up of the running dog
  { a: 2.0, cam: (_t, d) => [new THREE.Vector3(d.x + 2.0, d.y + 0.45, d.z - 0.3), new THREE.Vector3(d.x, d.y + 0.45, d.z), 38] },
  // 3: ground-level in front of the tank, the dog running in toward us
  { a: 4.0, cam: (t, d) => [new THREE.Vector3(d.x + 0.2, d.y + 0.6, d.z + 2.6), new THREE.Vector3(d.x * 0.3 + 0.35, 0.7, -30), 40] },
];
export const DogTank: React.FC = () => {
  const f = useCurrentFrame(); const ref = useRef<HTMLCanvasElement>(null); const [h] = useState(() => delayRender("dogtank", { timeoutInMilliseconds: 120000 }));
  useEffect(() => {
    build().then((W0) => { const Wd: any = { ...W0, ...rig(ref.current!, W0.scene) };
      const t = f / FPS; const shot = [...SHOTS].reverse().find((s) => t >= s.a)!;
      const d = dogAt(t); Wd.dog.position.copy(d); Wd.dog.rotation.y = DOGYAW + Math.atan2(0.6 * 0.9 * Math.cos(t * 0.9), 4.0) * -1;
      Wd.mixer.setTime(52.3 + ((t * 1.0) % 0.6)); Wd.dog.updateMatrixWorld(true);
      const sp = (Wd.pack.userData as any).spine as THREE.Object3D | null; const dh = (Wd.pack.userData as any).dh as number;
      if (sp) { const wp = sp.getWorldPosition(new THREE.Vector3()); Wd.pack.position.copy(wp).add(new THREE.Vector3(0, 0.01, 0)); } else Wd.pack.position.copy(d).add(new THREE.Vector3(0, 0.5 * dh, 0));
      Wd.pack.rotation.y = Wd.dog.rotation.y;
      Wd.smokes.forEach((s, i) => { const u = ((t * 0.12 + s.userData.ph) % 1); s.position.set(s.userData.x + 2 * u, 1 + 9 * u, s.userData.z); const k = 3 + 9 * u; s.scale.set(k, k, 1); (s.material as THREE.SpriteMaterial).opacity = 0.65 * Math.sin(Math.PI * u); });
      const [p, l, fov] = shot.cam(t, d); Wd.cam.position.copy(p); Wd.cam.lookAt(l); Wd.cam.fov = fov; Wd.cam.updateProjectionMatrix();
      (Wd.grain.uniforms as any).t.value = f * 0.731;
      Wd.composer.render(); const ctx = ref.current!.getContext("2d")!; ctx.drawImage(Wd.renderer.domElement, 0, 0, W, H); continueRender(h);
    }).catch((e) => { console.error(e); continueRender(h); });
  }, [f]);
  return <AbsoluteFill><canvas ref={ref} width={W} height={H} style={{ width: "100%", height: "100%" }} /></AbsoluteFill>;
};
