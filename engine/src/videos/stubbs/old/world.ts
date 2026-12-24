// Stubbs (3D): Talkeetna, Alaska. Every set lives in one scene, far apart; a shot shows one set (others hidden).
// Engine helpers follow the Chips build (engine/src/videos/chips/world.ts).
import * as THREE from "three";
import { staticFile } from "remotion";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { RGBELoader } from "three/examples/jsm/loaders/RGBELoader.js";
import * as SkeletonUtils from "three/examples/jsm/utils/SkeletonUtils.js";

const gl = new GLTFLoader();
export const load = (u: string) => new Promise<any>((res, rej) => gl.load(staticFile(u), res, undefined, rej));
const hdr = (u: string) => new Promise<THREE.DataTexture>((res, rej) => new RGBELoader().load(staticFile(u), res, undefined, rej));
const TL = new THREE.TextureLoader();
const texCache: Record<string, THREE.Texture> = {};
const PENDING: Promise<void>[] = [];
const tx = (u: string, rep: number, srgb = false) => {
  const k = u + rep; if (texCache[k]) return texCache[k];
  let done: () => void = () => {}; PENDING.push(new Promise<void>((r) => (done = r)));
  const t = TL.load(staticFile(u), () => done(), undefined, () => { console.log("STUBBS ERR tex", u); done(); }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); t.anisotropy = 8;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace; return (texCache[k] = t);
};
/** polyhaven PBR material (dir = chips/tex or stubbs/tex) */
export const pbr = (name: string, rep: number, tint = "#ffffff", extra: Partial<THREE.MeshStandardMaterialParameters> = {}, dir = "chips/tex") =>
  new THREE.MeshStandardMaterial({ map: tx(`${dir}/${name}_diff.jpg`, rep, true), normalMap: tx(`${dir}/${name}_nor.jpg`, rep),
    roughnessMap: tx(`${dir}/${name}_rough.jpg`, rep), color: new THREE.Color(tint), roughness: 1, ...extra });
const spbr = (name: string, rep: number, tint = "#ffffff", extra: Partial<THREE.MeshStandardMaterialParameters> = {}) => pbr(name, rep, tint, extra, "stubbs/tex");
export const std = (color: string, rough = 0.85, metal = 0, extra: Partial<THREE.MeshStandardMaterialParameters> = {}) => new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, ...extra });
export const box = (o: THREE.Object3D) => new THREE.Box3().setFromObject(o);
export const shadowy = (o: THREE.Object3D, cast = true) => o.traverse((m: any) => { if (m.isMesh || m.isSkinnedMesh) { m.castShadow = cast; m.receiveShadow = true; m.frustumCulled = false; } });
export const normalise = (o: THREE.Object3D, len: number, byHeight = false) => {
  o.updateMatrixWorld(true); let b = box(o); const s = b.getSize(new THREE.Vector3());
  o.scale.multiplyScalar(len / (byHeight ? s.y : Math.max(s.x, s.z))); o.updateMatrixWorld(true); b = box(o);
  const c = b.getCenter(new THREE.Vector3()); const g = new THREE.Group(); o.position.set(-c.x, -b.min.y, -c.z); g.add(o); return g;
};
let sd = 7; export const rnd = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
export const seed = (s: number) => { sd = s; };

// ---------- canvas textures
export const canvasTex = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, srgb = true) => {
  const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; (t as any).canvas = c; return t;
};
export const softTex = (inner = "rgba(220,220,225,0.6)", mid = "rgba(180,180,188,0.25)") => canvasTex(256, 256, (g) => {
  const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, inner); gr.addColorStop(0.5, mid); gr.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256); }, false);
/** painted sign board: text lines on a coloured board */
const signTex = (lines: [string, number, string][], bg: string, w = 1024, h = 256, border = "") => canvasTex(w, h, (g) => {
  g.fillStyle = bg; g.fillRect(0, 0, w, h);
  seed(w + h); for (let i = 0; i < 1600; i++) { g.fillStyle = rnd() < 0.5 ? "rgba(0,0,0,0.05)" : "rgba(255,255,255,0.04)"; g.fillRect(rnd() * w, rnd() * h, 2 + rnd() * 30, 1 + rnd() * 2); }
  if (border) { g.strokeStyle = border; g.lineWidth = h * 0.04; g.strokeRect(h * 0.05, h * 0.05, w - h * 0.1, h - h * 0.1); }
  g.textAlign = "center"; g.textBaseline = "middle"; const tot = lines.reduce((a, l) => a + l[1] * 1.15, 0); let y = h / 2 - tot / 2;
  for (const [s, px, col] of lines) { g.font = `bold ${px}px Georgia, 'Times New Roman', serif`; g.fillStyle = col; y += px * 0.575; g.fillText(s, w / 2, y); y += px * 0.575; } });

// ---------- characters
export type Actor = { root: THREE.Group; inner: THREE.Object3D; mixer: THREE.AnimationMixer; clips: THREE.AnimationClip[]; bones: Record<string, THREE.Bone>; cur?: string; rest: Record<string, THREE.Quaternion> };
const mkActor = (src: any, scale: (o: THREE.Object3D) => THREE.Group): Actor => {
  const inner = SkeletonUtils.clone(src.scene); const root = scale(inner); shadowy(root);
  const bones: Record<string, THREE.Bone> = {}; inner.traverse((o: any) => { if (o.isBone || o.type === "Bone") bones[o.name.replace(/[.:\/\[\]]/g, "")] = o; });
  const bp = new Proxy(bones, { get: (b, k: string) => b[String(k).replace(/[.:\/\[\]]/g, "")] });
  const rest: Record<string, THREE.Quaternion> = {}; for (const [k, b] of Object.entries(bones)) rest[k] = b.quaternion.clone();
  const mixer = new THREE.AnimationMixer(inner); return { root, inner, mixer, clips: src.animations, bones: bp, rest };
};
/** deterministic pose: clip at local time t (loops); windows cut one long clip into named parts */
export const pose = (a: Actor, clip: string, t: number, loop = true) => {
  const raw = (a.bones as any); for (const k of Object.keys(a.rest)) { const b = raw[k]; if (b) b.quaternion.copy(a.rest[k]); }
  const win = (a as any).win?.[clip] as [number, number] | undefined;
  if (win) { const c = a.clips[0];
    if (a.cur !== "_all") { a.mixer.stopAllAction(); a.mixer.clipAction(c).play(); a.cur = "_all"; }
    const L = win[1] - win[0]; const tt = win[0] + (loop ? ((t % L) + L) % L : Math.min(Math.max(t, 0), L - 0.001));
    for (let k = 0; k < 2; k++) { a.mixer.clipAction(c).time = tt; a.mixer.update(0); } a.root.updateMatrixWorld(true); return; }
  const c = a.clips.find((x) => x.name === clip) || a.clips[0];
  if (a.cur !== clip) { a.mixer.stopAllAction(); a.mixer.clipAction(c).play(); a.cur = clip; }
  const act = a.mixer.clipAction(c); const tt = loop ? ((t % c.duration) + c.duration) % c.duration : Math.min(Math.max(t, 0), c.duration - 0.001);
  // a freshly started action is only applied on its second update: always update twice (the first frame after a clip switch kept the old pose)
  for (let k = 0; k < 2; k++) { for (const k2 of Object.keys(a.rest)) { const bn = (a.bones as any)[k2]; if (bn) bn.quaternion.copy(a.rest[k2]); } act.time = tt; a.mixer.update(0); } a.root.updateMatrixWorld(true);
};
export const twist = (a: Actor, bone: string, x: number, y = 0, z = 0) => { const b = a.bones[bone]; if (!b) return; b.quaternion.multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z))); };
const recolor = (o: THREE.Object3D, map: Record<string, string>) => o.traverse((m: any) => {
  if (!m.isMesh && !m.isSkinnedMesh) return;
  const mats = Array.isArray(m.material) ? m.material : [m.material];
  const out = mats.map((mt: THREE.MeshStandardMaterial) => { const n = mt.name; const c = mt.clone(); if (map[n]) c.color.set(map[n]); c.roughness = 0.9; c.metalness = 0; return c; });
  m.material = Array.isArray(m.material) ? out : out[0]; });

// ---------- the cat (DreamNoms "Somali Cat Animated", CC BY 4.0): ginger, tail cut to a Manx stub
export type Cat = Actor & { bandage: THREE.Group; eyes: THREE.Object3D[]; lids: THREE.Mesh[] };
const mkCat = (src: any): Cat => {
  const a = mkActor(src, (o) => { o.traverse((m: any) => { if (/Cube|Object_54|^Tail/.test(m.name)) m.visible = false; }); return normalise(o, 0.62); }) as Cat;
  a.eyes = []; a.inner.traverse((m: any) => {
    if (/^Eye/.test(m.name)) a.eyes.push(m);
    if (!m.isMesh && !m.isSkinnedMesh) return; const mt = (m.material as THREE.MeshStandardMaterial).clone(); m.material = mt;
    if (mt.name === "SomaliTexture") { mt.color.set("#f2c9a4"); mt.roughness = 0.85; } });
  pose(a, "Idle", 0); a.root.updateMatrixWorld(true);
  const sp = (a.bones as any)["LowerSpine_13"] as THREE.Bone; const up = (a.bones as any)["UpperSpine_29"] as THREE.Bone;
  const p0 = sp.getWorldPosition(new THREE.Vector3()), p1 = up.getWorldPosition(new THREE.Vector3());
  const bandage = new THREE.Group(); const bm = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.11, 28, 1, true), std("#f3f0e8", 0.95, 0, { side: THREE.DoubleSide })); bm.rotation.x = Math.PI / 2; bandage.add(bm);
  for (const k of [-1, 1]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.006, 6, 28), std("#e6e1d6", 0.9)); r.position.z = k * 0.055; bandage.add(r); }
  bandage.position.copy(p0.clone().lerp(p1, 0.5)); a.root.add(bandage); a.root.updateMatrixWorld(true); up.attach(bandage); bandage.visible = false; shadowy(bandage); a.bandage = bandage;
  // eyelids: fur-coloured caps over each eyeball, shown when the eyes close
  const hd = (a.bones as any)["Head_22"] as THREE.Bone; const eL = (a.bones as any)["EyeL_18"] as THREE.Bone, eR = (a.bones as any)["EyeR_19"] as THREE.Bone;
  void eL; void eR; const eyeBox = (nms: string[]) => { const bb = new THREE.Box3(); a.inner.traverse((m: any) => { if (m.isSkinnedMesh && nms.includes(m.name)) { m.computeBoundingBox(); bb.union(m.boundingBox.clone().applyMatrix4(m.matrixWorld)); } }); return bb; };
  const bL = eyeBox(["Object_7", "Object_8", "Object_9"]), bR = eyeBox(["Object_11", "Object_12", "Object_13"]); const pL = bL.getCenter(new THREE.Vector3()), pR = bR.getCenter(new THREE.Vector3()); const sz = bL.getSize(new THREE.Vector3()); const dd = Math.max(sz.x, sz.y, sz.z);
  const lidM = new THREE.MeshStandardMaterial({ roughness: 0.95, map: canvasTex(128, 128, (g) => { g.fillStyle = "#c97a46"; g.fillRect(0, 0, 128, 128); g.fillStyle = "#b5663a"; g.fillRect(0, 0, 128, 60); g.fillStyle = "#3a1f12"; g.fillRect(0, 62, 128, 5); }) });
  a.lids = [pL, pR].map((pp) => { const m = new THREE.Mesh(new THREE.SphereGeometry(dd * 0.5, 24, 16), lidM); m.scale.set(1.0, 0.85, 0.9); m.position.copy(pp).add(new THREE.Vector3(0, 0, -dd * 0.1)); a.root.add(m); a.root.updateMatrixWorld(true); hd.attach(m); m.visible = false; return m; });
  console.log("STUBBS DBG eyes", dd.toFixed(4), pL.toArray().map((x) => x.toFixed(3)).join(","), pR.toArray().map((x) => x.toFixed(3)).join(","));
  return a;
};
/** Manx stub + eyes shut; call after pose() */
export const catFix = (c: Cat, eyesShut = 0) => {
  const B = c.bones as any; const tb = B["TailBaseMiddle_10"] as THREE.Bone; if (tb) tb.scale.setScalar(0.02); const t0 = B["TailBase_11"] as THREE.Bone; if (t0) t0.scale.setScalar(0.2); for (const k of ["TailTipMiddle_9", "TailTip_8"]) { const b = B[k] as THREE.Bone; if (b) b.scale.setScalar(0.05); }
  c.lids.forEach((l) => { l.visible = eyesShut > 0.5; });
  c.root.updateMatrixWorld(true);
};

// ---------- dog (KingKush99's German Shepherd, CC BY 4.0) - one long clip cut into windows (see Chips)
const mkDog = (src: any): Actor => {
  const a = mkActor(src, (o) => normalise(o, 1.05));
  (a as any).win = { Idle1: [0.4, 3.3], Bark: [5.0, 6.6], Growl: [7.0, 9.8], WalkCycle: [50.7, 51.75], RunCycle: [52.3, 52.9] };
  a.inner.traverse((m: any) => { if (m.isMesh || m.isSkinnedMesh) { const mt = (m.material as THREE.MeshStandardMaterial).clone(); m.material = mt; mt.roughness = Math.max(mt.roughness, 0.75); } });
  return a;
};

const person = (src: any, pal: Record<string, string>, h = 1.76): Actor => { const a = mkActor(src, (o) => normalise(o, h, true)); recolor(a.inner, pal); return a; };

// ---------- props
const plane = (w: number, h: number, m: THREE.Material) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), m);
const boxM = (w: number, h: number, d: number, m: THREE.Material | THREE.Material[]) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
const cyl = (r1: number, r2: number, h: number, m: THREE.Material, seg = 16) => new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), m);

/** margarita glass with catnip water (base at y=0, ~0.19 m tall) */
const margarita = () => { const g = new THREE.Group();
  const prof = [[0.0, 0], [0.042, 0.0], [0.043, 0.006], [0.008, 0.012], [0.005, 0.09], [0.02, 0.1], [0.04, 0.12], [0.085, 0.165], [0.088, 0.172]].map(([x, y]) => new THREE.Vector2(x, y));
  const glass = new THREE.Mesh(new THREE.LatheGeometry(prof, 40), new THREE.MeshPhysicalMaterial({ color: "#e8f4ee", roughness: 0.05, metalness: 0, transparent: true, opacity: 0.28, envMapIntensity: 2.2, side: THREE.DoubleSide, clearcoat: 1 }));
  g.add(glass);
  const water = new THREE.Mesh(new THREE.CircleGeometry(0.072, 36), new THREE.MeshStandardMaterial({ color: "#a9c9a0", roughness: 0.05, transparent: true, opacity: 0.7, envMapIntensity: 1.8 })); water.rotation.x = -Math.PI / 2; water.position.y = 0.152; g.add(water);
  const body = new THREE.Mesh(new THREE.LatheGeometry([[0.012, 0.1], [0.03, 0.115], [0.071, 0.151], [0.0, 0.151]].map(([x, y]) => new THREE.Vector2(x, y)), 32), new THREE.MeshStandardMaterial({ color: "#b8d4ae", transparent: true, opacity: 0.45, roughness: 0.1 })); g.add(body);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.087, 0.004, 6, 48), std("#f4f2ee", 1)); rim.rotation.x = Math.PI / 2; rim.position.y = 0.171; g.add(rim);
  const leafM = std("#4e7a2e", 0.7, 0, { side: THREE.DoubleSide }); seed(17); for (let i = 0; i < 7; i++) { const l = new THREE.Mesh(new THREE.CircleGeometry(0.011, 8), leafM); l.scale.set(1, 1.7, 1); l.rotation.set(-Math.PI / 2, 0, rnd() * 6); l.position.set((rnd() - 0.5) * 0.09, 0.153, (rnd() - 0.5) * 0.09); g.add(l); }
  return g; };

/** stainless twin-vat deep fryer (front at +z) */
const fryer = () => { const g = new THREE.Group(); const steel = std("#b9bcc0", 0.32, 0.9), dark = std("#3a3c40", 0.4, 0.8);
  const W = 0.8, H = 0.92, D = 0.75; const sides: [number, number, number, number, number, number][] = [[W, H - 0.25, D, 0, (H - 0.25) / 2, 0]];
  for (const [w, h, d, x, y, z] of sides) { const m = boxM(w, h, d, steel); m.position.set(x, y, z); g.add(m); }
  // top rim with two open vats
  const rimT = 0.03; for (const [w, d, x, z] of [[W, 0.06, 0, D / 2 - 0.03], [W, 0.06, 0, -D / 2 + 0.03], [0.04, D, -W / 2 + 0.02, 0], [0.04, D, W / 2 - 0.02, 0], [0.05, D, 0, 0]] as number[][]) { const m = boxM(w, 0.25, d, steel); m.position.set(x, H - 0.125, z); g.add(m); }
  for (const x of [-0.2, 0.2]) { const vat = boxM(0.34, 0.25, 0.62, new THREE.MeshStandardMaterial({ color: "#2a2620", roughness: 0.15, metalness: 0.2, side: THREE.BackSide })); vat.position.set(x, H - 0.13, 0); g.add(vat);
    const oil = boxM(0.34, 0.01, 0.62, new THREE.MeshStandardMaterial({ color: "#6a4a14", roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.9 })); oil.position.set(x, H - 0.2, 0); g.add(oil);
    // wire basket
    const bk = new THREE.Group(); const wire = std("#d0d2d4", 0.3, 0.9); for (let i = 0; i <= 6; i++) { const r = boxM(0.003, 0.004, 0.5, wire); r.position.set(-0.14 + i * 0.047, -0.11, 0); bk.add(r); }
    for (let i = 0; i <= 8; i++) { const r = boxM(0.29, 0.004, 0.003, wire); r.position.set(0, -0.11, -0.25 + i * 0.0625); bk.add(r); }
    for (const [w, d, xx, zz] of [[0.29, 0.003, 0, 0.25], [0.29, 0.003, 0, -0.25], [0.003, 0.5, 0.145, 0], [0.003, 0.5, -0.145, 0]] as number[][]) { const r = boxM(w, 0.11, d, wire); r.position.set(xx, -0.055, zz); bk.add(r); }
    const handle = cyl(0.008, 0.008, 0.3, std("#1a1a1a", 0.6)); handle.rotation.x = Math.PI / 2 - 0.5; handle.position.set(0, 0.05, 0.38); bk.add(handle);
    bk.position.set(x, H - 0.02, 0); g.add(bk); }
  const panel = boxM(W, 0.25, 0.02, steel); panel.position.set(0, H - 0.35, D / 2 + 0.005); g.add(panel);
  const knobs: THREE.Group[] = []; for (const x of [-0.2, 0.2]) { const k = new THREE.Group(); const dial = new THREE.Mesh(new THREE.CircleGeometry(0.055, 32), new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, (c) => { c.fillStyle = "#e8e6e0"; c.beginPath(); c.arc(128, 128, 126, 0, 7); c.fill();
      c.fillStyle = "#1a1a1a"; c.font = "bold 30px sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("OFF", 128, 34); c.font = "bold 22px sans-serif"; ["250", "300", "350", "400"].forEach((s, i) => { const an = -Math.PI / 2 + (i + 1) * 0.75; c.fillText(s, 128 + 92 * Math.cos(an), 128 + 92 * Math.sin(an)); }); }), roughness: 0.6 }));
    k.add(dial); const kn = cyl(0.03, 0.034, 0.03, std("#111111", 0.5)); kn.rotation.x = Math.PI / 2; kn.position.z = 0.016; k.add(kn); const ptr = boxM(0.008, 0.04, 0.006, std("#d23a2a", 0.5)); ptr.position.set(0, 0.012, 0.033); k.add(ptr);
    k.position.set(x, H - 0.35, D / 2 + 0.017); g.add(k); knobs.push(k); }
  const legs = dark; for (const x of [-W / 2 + 0.05, W / 2 - 0.05]) for (const z of [-D / 2 + 0.05, D / 2 - 0.05]) { const l = cyl(0.02, 0.02, 0.1, legs); l.position.set(x, -0.05, z); g.add(l); }
  g.position.y = 0.1; (g as any).knobs = knobs; shadowy(g); return g; };

/** garbage truck (front at +x) */
const garbageTruck = () => { const g = new THREE.Group(); const green = std("#2f6b3a", 0.55, 0.3), white = std("#e9e7e0", 0.6, 0.2), black = std("#161616", 0.8), chrome = std("#c8c8c8", 0.25, 0.9), glassM = std("#22313a", 0.08, 0.4, { envMapIntensity: 1.6 });
  const chassis = boxM(7.0, 0.35, 1.9, black); chassis.position.set(0, 0.85, 0); g.add(chassis);
  const cab = boxM(1.7, 1.75, 2.3, white); cab.position.set(2.75, 1.95, 0); g.add(cab);
  const ws = boxM(0.04, 0.8, 2.0, glassM); ws.position.set(3.61, 2.35, 0); g.add(ws); for (const s of [-1, 1]) { const sw = boxM(0.9, 0.7, 0.04, glassM); sw.position.set(2.9, 2.35, s * 1.151); g.add(sw); }
  const grill = boxM(0.05, 0.55, 1.6, chrome); grill.position.set(3.62, 1.45, 0); g.add(grill); const bumper = boxM(0.2, 0.22, 2.3, chrome); bumper.position.set(3.7, 1.0, 0); g.add(bumper);
  for (const s of [-1, 1]) { const hl = cyl(0.12, 0.12, 0.06, new THREE.MeshStandardMaterial({ color: "#fff6d8", emissive: "#fff0c0", emissiveIntensity: 0.4 })); hl.rotation.z = Math.PI / 2; hl.position.set(3.66, 1.5, s * 0.92); g.add(hl); }
  // body: an open-top hopper
  const bodyL = 4.6, bodyH = 2.0, x0 = -0.75; const wallT = 0.08;
  for (const [w, h, d, x, y, z] of [[bodyL, bodyH, wallT, x0, 1.02 + bodyH / 2, 1.1], [bodyL, bodyH, wallT, x0, 1.02 + bodyH / 2, -1.1], [wallT, bodyH, 2.28, x0 - bodyL / 2, 1.02 + bodyH / 2, 0], [wallT, bodyH, 2.28, x0 + bodyL / 2, 1.02 + bodyH / 2, 0], [bodyL, wallT, 2.28, x0, 1.06, 0]] as number[][]) { const m = boxM(w, h, d, green); m.position.set(x, y, z); g.add(m); }
  for (const z of [-1.15, 1.15]) { const stripe = boxM(bodyL, 0.14, 0.02, white); stripe.position.set(x0, 1.45, z); g.add(stripe); const rib = boxM(bodyL + 0.02, 0.06, 0.04, std("#24542d", 0.6, 0.3)); rib.position.set(x0, 2.98, z); g.add(rib); }
  // the load: bags + boxes heaped to near the rim
  seed(41); const bagM = [std("#1c1c1e", 0.35, 0.1), std("#2b2b30", 0.4), std("#3a3f2a", 0.5), std("#6b5a3a", 0.9)];
  for (let i = 0; i < 46; i++) { const bx = x0 - bodyL / 2 + 0.35 + rnd() * (bodyL - 0.7), bz = (rnd() - 0.5) * 1.8; const m = rnd() < 0.8 ? new THREE.Mesh(new THREE.IcosahedronGeometry(0.28 + 0.12 * rnd(), 1), bagM[Math.floor(rnd() * 3)]) : boxM(0.4, 0.3, 0.4, bagM[3]);
    m.position.set(bx, 2.35 + 0.35 * rnd(), bz); m.scale.y = 0.75; m.rotation.set(rnd(), rnd() * 6, rnd()); g.add(m); }
  // wheels
  const wheels: THREE.Group[] = []; for (const x of [2.6, -1.5, -2.6]) for (const s of [-1, 1]) { const w = new THREE.Group(); const tire = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.16, 12, 28), black); w.add(tire); const hub = cyl(0.26, 0.26, 0.2, chrome, 20); hub.rotation.x = Math.PI / 2; w.add(hub);
    for (let k = 0; k < 6; k++) { const n = cyl(0.025, 0.025, 0.22, std("#555", 0.4, 0.8), 6); n.rotation.x = Math.PI / 2; n.position.set(0.15 * Math.cos(k), 0.15 * Math.sin(k), 0); w.add(n); }
    w.position.set(x, 0.56, s * 1.0); g.add(w); wheels.push(w); }
  const sign = plane(1.6, 0.4, new THREE.MeshStandardMaterial({ map: signTex([["SANITATION", 120, "#f2efe6"]], "#2f6b3a", 1024, 256), roughness: 0.6 })); sign.position.set(-0.75, 2.3, 1.15); g.add(sign);
  (g as any).wheels = wheels; shadowy(g); return g; };

/** lawn sign on wire legs (face +z) */
const lawnSign = (lines: [string, number, string][], bg: string) => { const g = new THREE.Group(); const t = signTex(lines, bg, 768, 512, "#f4f1ea");
  const b = boxM(0.62, 0.42, 0.01, [std("#ddd", 0.7), std("#ddd", 0.7), std("#ddd", 0.7), std("#ddd", 0.7), new THREE.MeshStandardMaterial({ map: t, roughness: 0.55 }), new THREE.MeshStandardMaterial({ map: t, roughness: 0.55 })]); b.position.y = 0.62; g.add(b);
  for (const x of [-0.22, 0.22]) { const l = cyl(0.004, 0.004, 0.7, std("#555", 0.4, 0.8), 6); l.position.set(x, 0.32, 0); g.add(l); } shadowy(g); return g; };

/** broadcast camera on a tripod (lens toward +z) */
const tvCamera = () => { const g = new THREE.Group(); const body = std("#202226", 0.45, 0.4), grey = std("#5a5d62", 0.4, 0.7);
  for (let i = 0; i < 3; i++) { const a = i * 2.094 + 0.5; const l = cyl(0.015, 0.015, 1.45, grey, 8); l.position.set(Math.sin(a) * 0.28, 0.7, Math.cos(a) * 0.28); l.rotation.set(Math.cos(a) * 0.36, 0, -Math.sin(a) * 0.36); g.add(l); }
  const head = new THREE.Group(); head.position.y = 1.42; g.add(head);
  const cb = boxM(0.2, 0.24, 0.46, body); cb.position.y = 0.14; head.add(cb); const lens = cyl(0.075, 0.09, 0.24, std("#111", 0.3, 0.5), 24); lens.rotation.x = Math.PI / 2; lens.position.set(0, 0.15, 0.34); head.add(lens);
  const glassL = new THREE.Mesh(new THREE.CircleGeometry(0.07, 24), std("#2a3a6a", 0.05, 0.6, { envMapIntensity: 2 })); glassL.position.set(0, 0.15, 0.461); head.add(glassL);
  const vf = boxM(0.08, 0.08, 0.14, body); vf.position.set(-0.13, 0.25, 0.05); head.add(vf); const handle = boxM(0.04, 0.06, 0.3, grey); handle.position.set(0, 0.3, 0.02); head.add(handle);
  const tally = new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 6), new THREE.MeshBasicMaterial({ color: "#ff2020" })); tally.position.set(0.06, 0.27, 0.2); head.add(tally);
  const logo = plane(0.18, 0.06, new THREE.MeshStandardMaterial({ map: signTex([["NEWS 2", 150, "#ffffff"]], "#b31d1d", 512, 170), roughness: 0.6 })); logo.position.set(0.101, 0.14, 0); logo.rotation.y = Math.PI / 2; head.add(logo);
  shadowy(g); return g; };

// ---------- sets
export type Sets = Record<string, THREE.Group>;
export type World = {
  scene: THREE.Scene; sets: Sets; cat: Cat; dog: Actor; people: Actor[]; env: Record<string, THREE.Texture>;
  sun: THREE.DirectionalLight; hemi: THREE.HemisphereLight; fill: THREE.DirectionalLight;
  fx: { snow: THREE.Points; dust: THREE.Points; puffs: THREE.Sprite[]; flakes: THREE.Points };
  props: Record<string, any>;
};
export const STREET = new THREE.Vector3(0, 0, 0), INSIDE = new THREE.Vector3(400, 0, 0), KITCHEN = new THREE.Vector3(700, 0, 0), VET = new THREE.Vector3(1000, 0, 0), OFFICE = new THREE.Vector3(1300, 0, 0), HOME = new THREE.Vector3(1600, 0, 0);
export const STORE = new THREE.Vector3(0, 0, -9); // Nagley's front wall centre (street set)

let WORLD: Promise<World> | null = null;
export function build(renderer: THREE.WebGLRenderer): Promise<World> {
  if (WORLD) return WORLD;
  WORLD = (async () => {
    const [ct, dg, adv, cas, wkr, crate, rocks, boulder, hMorn, hSnow, hMist] = await Promise.all([
      load("sf/cat.glb"), load("sf/dog2.glb"), load("chips/adventurer.gltf"), load("chips/casual2.gltf"), load("chips/worker.gltf"),
      load("chips/wooden_military_crate/wooden_military_crate.gltf"), load("chips/coast_rocks_01/coast_rocks_01.gltf"), load("chips/boulder_01/boulder_01.gltf"),
      hdr("chips/qwantani_morning_puresky.hdr"), hdr("stubbs/snowy_park_01.hdr"), hdr("chips/kloofendal_misty_morning_puresky.hdr")]);
    const pm = new THREE.PMREMGenerator(renderer);
    const env: Record<string, THREE.Texture> = {};
    for (const [k, t] of [["morn", hMorn], ["snow", hSnow], ["mist", hMist]] as [string, THREE.DataTexture][]) { t.mapping = THREE.EquirectangularReflectionMapping; env[k + "Bg"] = t; env[k] = pm.fromEquirectangular(t).texture; }
    const scene = new THREE.Scene(); const sets: Sets = {}; const props: Record<string, any> = {};
    const addSet = (name: string, at: THREE.Vector3) => { const g = new THREE.Group(); g.position.copy(at); scene.add(g); sets[name] = g; return g; };
    const wood = (rep: number, tint: string) => pbr("wood_planks", rep, tint); const plankWall = (rep: number, tint: string) => pbr("wood_plank_wall", rep, tint);

    // ================= STREET (Talkeetna main street; summer, with a winter snow layer) =================
    const S = addSet("street", STREET);
    { const ground = plane(900, 900, pbr("leafy_grass", 260, "#8f9a62")); ground.rotation.x = -Math.PI / 2; ground.position.y = -0.02; ground.receiveShadow = true; S.add(ground);
      const road = plane(260, 9, spbr("gravel_floor_02", 1, "#c9bba3")); (road.material as any).map.repeat.set(52, 1.8); (road.material as any).normalMap.repeat.set(52, 1.8); (road.material as any).roughnessMap.repeat.set(52, 1.8);
      road.rotation.x = -Math.PI / 2; road.position.y = 0.005; road.receiveShadow = true; S.add(road);
      // false-front wooden buildings along both sides
      const building = (x: number, z: number, face: 1 | -1, w: number, h: number, col: string, trim: string, sign: [string, number, string][] | null, signBg: string, porch = true, logs = false) => {
        const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = face === 1 ? 0 : Math.PI; S.add(g);
        const wallM = logs ? pbr("wood_plank_wall", 2, col) : plankWall(2, col); const D = 9;
        const body = boxM(w, h, D, wallM); body.position.set(0, h / 2, -D / 2); g.add(body);
        const roof = boxM(w + 0.4, 0.2, D + 0.6, std("#4a4440", 0.8, 0.2)); roof.position.set(0, h + 0.4, -D / 2); roof.rotation.x = 0.0; g.add(roof);
        const front = boxM(w + 0.3, h + 1.6, 0.18, wallM); front.position.set(0, (h + 1.6) / 2, 0.05); g.add(front);
        const trimM = std(trim, 0.6); const cap = boxM(w + 0.6, 0.18, 0.35, trimM); cap.position.set(0, h + 1.65, 0.1); g.add(cap);
        for (const s of [-1, 1]) { const c = boxM(0.16, h + 1.6, 0.24, trimM); c.position.set(s * (w / 2 + 0.07), (h + 1.6) / 2, 0.1); g.add(c); }
        if (sign) { const sg = plane(w * 0.82, 1.0, new THREE.MeshStandardMaterial({ map: signTex(sign, signBg, 1024, Math.round(1024 / (w * 0.82)), trim), roughness: 0.7 })); sg.position.set(0, h + 0.75, 0.15); g.add(sg); }
        const glass = std("#253039", 0.08, 0.3, { envMapIntensity: 1.4 });
        const door = boxM(1.1, 2.2, 0.08, wood(1, "#5a3a26")); door.position.set(0, 1.1 + (porch ? 0.45 : 0), 0.17); g.add(door);
        const dfr = boxM(1.35, 2.4, 0.06, trimM); dfr.position.set(0, 1.2 + (porch ? 0.45 : 0), 0.15); g.add(dfr);
        for (const s of [-1, 1]) { const wx = s * Math.min(w / 2 - 1.3, 2.4); const fr = boxM(1.7, 1.5, 0.08, trimM); fr.position.set(wx, 1.9 + (porch ? 0.45 : 0), 0.15); g.add(fr);
          const gl2 = boxM(1.5, 1.3, 0.09, glass); gl2.position.set(wx, 1.9 + (porch ? 0.45 : 0), 0.16); g.add(gl2);
          const bar = boxM(0.05, 1.3, 0.1, trimM); bar.position.set(wx, 1.9 + (porch ? 0.45 : 0), 0.17); g.add(bar); }
        if (porch) { const deck = boxM(w + 0.3, 0.45, 2.4, wood(2, "#9a8466")); deck.position.set(0, 0.225, 1.35); g.add(deck);
          for (let i = 0; i < 2; i++) { const st = boxM(1.6, 0.15, 0.32, wood(1, "#9a8466")); st.position.set(0, 0.075 + i * 0.15, 2.7 - i * 0.28); g.add(st); }
          for (const px of [-w / 2, -w / 4, w / 4, w / 2]) { const p = boxM(0.18, 2.9, 0.18, wood(1, "#7a6448")); p.position.set(px * 0.97, 1.45 + 0.45, 2.45); g.add(p); }
          const awn = boxM(w + 0.5, 0.12, 2.7, std("#5a524a", 0.8)); awn.position.set(0, 3.45, 1.35); awn.rotation.x = -0.12; g.add(awn);
          const rail = boxM(w * 0.32, 0.08, 0.08, trimM); for (const s of [-1, 1]) { const r = rail.clone(); r.position.set(s * w * 0.32, 1.35, 2.45); g.add(r); } }
        shadowy(g); return g; };
      props.store = building(0, -9, 1, 9, 4.2, "#c4523c", "#f0ead8", [["NAGLEY'S STORE", 150, "#f4ecd6"], ["EST. 1921 · GROCERIES · GAS", 54, "#f4ecd6"]], "#2f4a36");
      building(-11.5, -9, 1, 8, 3.8, "#9fb4bc", "#ece6d6", [["WEST RIB PUB & GRILL", 108, "#2b2620"]], "#e8d9b0");
      building(-21.5, -9.5, 1, 9, 3.2, "#c09a70", "#e9e2cf", [["ROADHOUSE", 130, "#f3e8cf"]], "#5a2f22", true, true);
      building(11, -9, 1, 8, 3.6, "#d9c7a1", "#7a3a2a", [["GENERAL MERCHANDISE", 92, "#7a3a2a"]], "#f1e7cd");
      building(21, -9.5, 1, 9, 3.4, "#5b6e52", "#eee8d6", [["FLYING SERVICE", 110, "#f1ead8"]], "#3a2a1e", false);
      building(-14, 9.5, -1, 10, 3.6, "#b07b4a", "#efe8d6", [["OUTFITTERS", 130, "#2b2016"]], "#e6d3a8", true, true);
      building(-2, 9.5, -1, 8, 3.4, "#e2dccb", "#3c5a6a", [["CAFE", 150, "#f3efe4"]], "#3c5a6a");
      building(9, 9.5, -1, 9, 3.6, "#7c4a3a", "#efe8d6", [["GIFTS", 150, "#f3e8d0"]], "#2a3a46");
      building(20, 9.5, -1, 8, 3.2, "#8f8a78", "#e9e3d2", null, "#000", false, true);
      // wooden boardwalk posts, a bench, barrels, flower boxes
      seed(3); for (let i = 0; i < 6; i++) { const c = crate.scene.clone(); c.scale.setScalar(0.8); c.position.set((rnd() < 0.5 ? -1 : 1) * (7 + rnd() * 20), 0, (rnd() < 0.5 ? -5.2 : 5.6) + rnd() * 0.4); c.rotation.y = rnd() * 3; shadowy(c); S.add(c); }
      const bench = new THREE.Group(); const bw = wood(1, "#8a6a48"); const seat = boxM(1.8, 0.06, 0.45, bw); seat.position.y = 0.45; bench.add(seat); const back = boxM(1.8, 0.4, 0.05, bw); back.position.set(0, 0.75, -0.2); bench.add(back);
      for (const x of [-0.8, 0.8]) { const l = boxM(0.06, 0.45, 0.4, bw); l.position.set(x, 0.22, 0); bench.add(l); } bench.position.set(2.7, 0.45, -7.0); S.add(bench); shadowy(bench); props.bench = bench;
      // the welcome sign at the edge of town (faces +x, toward the road in)
      const ws = new THREE.Group(); const wsM = new THREE.MeshStandardMaterial({ map: signTex([["WELCOME TO", 90, "#f3e6c4"], ["TALKEETNA", 190, "#f7efd9"], ["ALASKA", 80, "#f3e6c4"]], "#5a3b26", 1024, 600, "#e8d3a2"), roughness: 0.7 });
      const wsb = boxM(0.12, 2.0, 3.4, [wsM, wsM, std("#4a3020"), std("#4a3020"), std("#4a3020"), std("#4a3020")]); wsb.position.y = 1.9; ws.add(wsb);
      for (const z of [-1.4, 1.4]) { const p = cyl(0.12, 0.14, 3.2, pbr("wood_planks", 1, "#6a4a30"), 10); p.position.set(0, 1.6, z); ws.add(p); }
      const wsRoof = boxM(0.7, 0.12, 3.9, std("#3a2c22", 0.8)); wsRoof.position.y = 3.05; ws.add(wsRoof); ws.position.set(-46, 0, -6.5); ws.rotation.y = Math.PI / 2; shadowy(ws); S.add(ws); props.welcome = ws;
      // spruce forest (instanced cones), the Talkeetna river flats + the Alaska Range
      const spruceM = std("#2c4a2e", 0.95), trunkM = std("#4a3626", 1); const cone = new THREE.ConeGeometry(1, 1, 7); const N = 5200;
      const inst = new THREE.InstancedMesh(cone, spruceM, N * 3); const tr = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.12, 0.16, 1, 6), trunkM, N); const m4 = new THREE.Matrix4(); let n = 0, nt = 0; seed(77);
      for (let i = 0; i < N; i++) { const r = 34 + Math.pow(rnd(), 0.8) * 420, a = rnd() * Math.PI * 2; const x = r * Math.cos(a), z = r * Math.sin(a) * 0.9; if (Math.abs(z) < 16 && Math.abs(x) < 60) continue; if (z < -330) continue;
        const hgt = 8 + 10 * rnd(), wd = hgt * (0.22 + 0.06 * rnd()); for (let k = 0; k < 3; k++) { m4.compose(new THREE.Vector3(x, hgt * (0.35 + k * 0.22), z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, rnd() * 6, 0)), new THREE.Vector3(wd * (1 - k * 0.27), hgt * (0.55 - k * 0.1), wd * (1 - k * 0.27))); inst.setMatrixAt(n++, m4); }
        m4.compose(new THREE.Vector3(x, hgt * 0.15, z), new THREE.Quaternion(), new THREE.Vector3(1, hgt * 0.3, 1)); tr.setMatrixAt(nt++, m4); }
      inst.count = n; tr.count = nt; inst.castShadow = true; inst.receiveShadow = true; S.add(inst); S.add(tr);
      const col = new THREE.Color(); for (let i = 0; i < n; i++) { col.setHSL(0.33 + 0.03 * Math.sin(i), 0.32, 0.17 + 0.05 * ((i * 7919) % 13) / 13); inst.setColorAt(i, col); } inst.instanceColor!.needsUpdate = true;
      const river = plane(900, 60, new THREE.MeshStandardMaterial({ color: "#7d9aa3", roughness: 0.15, metalness: 0.1, envMapIntensity: 1.2 })); river.rotation.x = -Math.PI / 2; river.position.set(0, 0.02, -190); S.add(river);
      const bar2 = plane(900, 26, spbr("gravel_floor_02", 60, "#b8b0a0")); bar2.rotation.x = -Math.PI / 2; bar2.position.set(0, 0.025, -170); S.add(bar2);
      // mountains: a displaced band far north with snow on the tops (Denali the big one)
      const mg = new THREE.PlaneGeometry(3600, 900, 360, 90); const mp = mg.attributes.position as THREE.BufferAttribute; const cols: number[] = [];
      for (let i = 0; i < mp.count; i++) { const x = mp.getX(i), y = mp.getY(i); const u = (y + 450) / 900; // 0 near .. 1 far
        let h = 120 * Math.pow(u, 0.7) + 80 * Math.sin(x * 0.006 + 1.3) * u + 45 * Math.sin(x * 0.017) * u + 22 * Math.sin(x * 0.043 + y * 0.02) + 10 * Math.sin(x * 0.11 + y * 0.07);
        h += 520 * Math.exp(-(((x - 260) / 300) ** 2 + ((y - 150) / 260) ** 2)); h = Math.max(0, h * Math.min(1, u * 3));
        mp.setZ(i, h); const snow = h > 170 + 30 * Math.sin(x * 0.05) ? 1 : 0; const c = snow ? new THREE.Color("#f2f4f8") : new THREE.Color("#5c6656").lerp(new THREE.Color("#8a8a86"), Math.min(1, h / 200)); cols.push(c.r, c.g, c.b); }
      mg.setAttribute("color", new THREE.Float32BufferAttribute(cols, 3)); mg.computeVertexNormals();
      const mtn = new THREE.Mesh(mg, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 })); mtn.rotation.x = -Math.PI / 2; mtn.position.set(0, -2, -900); S.add(mtn); props.mountains = mtn;
      // winter layer: snow on the ground, the road and the roofs
      const W = new THREE.Group(); W.visible = false; S.add(W); props.winter = W; const snowM = spbr("snow_02", 120, "#ffffff", { roughness: 0.9 });
      const sg = plane(900, 900, snowM); sg.rotation.x = -Math.PI / 2; sg.position.y = 0.03; sg.receiveShadow = true; W.add(sg);
      const sroad = plane(260, 9, spbr("snow_02", 30, "#e8e6e2")); sroad.rotation.x = -Math.PI / 2; sroad.position.y = 0.035; sroad.receiveShadow = true; W.add(sroad);
      for (const [x, z, w] of [[0, -13.5, 9.4], [-11.5, -13.5, 8.4], [-21.5, -14, 9.4], [11, -13.5, 8.4], [21, -14, 9.4], [-14, 14, 10.4], [-2, 14, 8.4], [9, 14, 9.4], [20, 14, 8.4]]) { const r = boxM(w, 0.25, 9.5, std("#f4f6f8", 0.9)); const hh = Math.abs(x) < 1 ? 4.2 : 3.6; r.position.set(x, hh + 0.62, z); r.receiveShadow = true; W.add(r); }
      const snowTrees = new THREE.InstancedMesh(cone, std("#e9eef2", 0.9), n); for (let i = 0; i < n; i += 3) { inst.getMatrixAt(i + 2, m4); const p = new THREE.Vector3(), q = new THREE.Quaternion(), s2 = new THREE.Vector3(); m4.decompose(p, q, s2); m4.compose(p.add(new THREE.Vector3(0, s2.y * 0.08, 0)), q, s2.multiplyScalar(1.03)); snowTrees.setMatrixAt(i / 3, m4); } snowTrees.count = Math.floor(n / 3); W.add(snowTrees);
      // the Senate sign (winter) in front of the store
      const ls = lawnSign([["WRITE IN", 70, "#f4f1ea"], ["STUBBS", 170, "#ffffff"], ["U.S. SENATE", 74, "#f4f1ea"]], "#1f3f86"); ls.position.set(1.8, 0, -4.6); ls.rotation.y = -0.15; ls.scale.setScalar(1.6); S.add(ls); props.senate = ls; ls.visible = false;
      // the garbage truck + the TV camera
      const truck = garbageTruck(); truck.visible = false; S.add(truck); props.truck = truck;
      const cam = tvCamera(); cam.visible = false; S.add(cam); props.tvcam = cam;
      const boom = new THREE.Group(); const pole = cyl(0.015, 0.015, 3.2, std("#333", 0.4, 0.7), 8); pole.rotation.z = Math.PI / 2; boom.add(pole); const fuzz = new THREE.Mesh(new THREE.CapsuleGeometry(0.07, 0.25, 6, 12), std("#5a5650", 1)); fuzz.rotation.z = Math.PI / 2; fuzz.position.x = 1.7; boom.add(fuzz); boom.visible = false; S.add(boom); props.boom = boom; shadowy(boom);
      // rocks scattered in the grass
      seed(12); for (let i = 0; i < 18; i++) { const o = (rnd() < 0.5 ? rocks : boulder).scene.clone(); const x = -60 + 120 * rnd(), z = (rnd() < 0.5 ? -1 : 1) * (15 + 15 * rnd()); o.scale.setScalar(0.3 + 0.5 * rnd()); o.position.set(x, -0.1, z); shadowy(o); S.add(o); }
    }

    // ================= INSIDE (Nagley's counter / the West Rib bar; one long counter) =================
    const I = addSet("inside", INSIDE);
    { const fl = plane(20, 20, wood(6, "#8a6a4a")); fl.rotation.x = -Math.PI / 2; I.add(fl);
      const backW = boxM(14, 4.2, 0.2, plankWall(3, "#b89a72")); backW.position.set(0, 2.1, -2.4); I.add(backW);
      const sideW = boxM(0.2, 4.2, 10, plankWall(3, "#b89a72")); sideW.position.set(-6, 2.1, 1.5); I.add(sideW);
      const ceil = plane(14, 10, wood(4, "#6a5038")); ceil.rotation.x = Math.PI / 2; ceil.position.set(0, 4.1, 1.5); I.add(ceil);
      // counter (bar): top at y=1.05, along x, front face at z=0.0
      const top = boxM(7.5, 0.08, 0.75, wood(2, "#6a3f24")); top.position.set(0, 1.06, -0.35); I.add(top);
      const front = boxM(7.5, 1.0, 0.08, plankWall(2, "#7a5034")); front.position.set(0, 0.5, 0.0); I.add(front);
      const rail = cyl(0.03, 0.03, 7.4, std("#b48a3a", 0.25, 1), 10); rail.rotation.z = Math.PI / 2; rail.position.set(0, 0.2, 0.25); I.add(rail);
      for (let i = 0; i < 5; i++) { const st = new THREE.Group(); const s = cyl(0.2, 0.2, 0.07, std("#7a2a22", 0.6), 20); s.position.y = 0.78; st.add(s); const p = cyl(0.03, 0.03, 0.75, std("#333", 0.35, 0.8)); p.position.y = 0.38; st.add(p); const b = cyl(0.18, 0.2, 0.03, std("#333", 0.35, 0.8)); b.position.y = 0.015; st.add(b); st.position.set(-2.4 + i * 1.2, 0, 0.75); I.add(st); }
      // shelves with goods + bottles
      seed(9); const shelfM = wood(1, "#5a3a24"); for (let r = 0; r < 4; r++) { const sh = boxM(6.5, 0.05, 0.35, shelfM); sh.position.set(0, 1.4 + r * 0.55, -2.1); I.add(sh);
        for (let k = 0; k < 26; k++) { const x = -3.1 + k * 0.24 + rnd() * 0.04; if (rnd() < 0.55) { const b = cyl(0.04, 0.045, 0.28 + 0.06 * rnd(), new THREE.MeshStandardMaterial({ color: ["#3b5a2a", "#6a3a1a", "#2a3a5a", "#a88a3a", "#7a1a1a"][Math.floor(rnd() * 5)], roughness: 0.08, metalness: 0.1, transparent: true, opacity: 0.85, envMapIntensity: 1.5 }), 12); b.position.set(x, 1.4 + r * 0.55 + 0.17, -2.05); I.add(b); }
          else { const c = boxM(0.16, 0.2 + 0.1 * rnd(), 0.14, std(["#d9a03a", "#b83a2a", "#3a6a8a", "#e8e2d0", "#4a7a3a"][Math.floor(rnd() * 5)], 0.7)); c.position.set(x, 1.4 + r * 0.55 + 0.13, -2.05); I.add(c); } } }
      // cash register at the right end
      const reg = new THREE.Group(); const brass = std("#b08a42", 0.3, 0.9); const rb = boxM(0.5, 0.3, 0.45, brass); rb.position.y = 0.15; reg.add(rb); const rt = boxM(0.45, 0.22, 0.12, brass); rt.position.set(0, 0.38, -0.12); rt.rotation.x = -0.3; reg.add(rt);
      for (let i = 0; i < 12; i++) { const k = cyl(0.018, 0.018, 0.03, std("#f0ead8", 0.5), 10); k.position.set(-0.17 + (i % 4) * 0.11, 0.32, 0.05 + Math.floor(i / 4) * 0.06); reg.add(k); } reg.position.set(2.6, 1.1, -0.45); reg.rotation.y = -0.3; I.add(reg);
      // the margarita glass + a little dish
      const mg = margarita(); mg.position.set(0.3, 1.1, -0.3); I.add(mg); props.marg = mg;
      // the mayor's blanket spot on the counter
      const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.03, 32), new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, (g) => { g.fillStyle = "#7a2a2a"; g.fillRect(0, 0, 256, 256); g.fillStyle = "#d8c08a"; for (let i = 0; i < 256; i += 32) { g.fillRect(i, 0, 10, 256); g.fillRect(0, i, 256, 10); } }), roughness: 1 }));
      pad.position.set(0.9, 1.115, -0.38); I.add(pad); props.pad = pad;
      // window (right wall) with daylight + a door
      const win = boxM(0.05, 1.7, 2.2, new THREE.MeshBasicMaterial({ color: "#eaf2f8" })); win.position.set(5.9, 2.0, 1.2); I.add(win); props.window = win;
      const rwall = boxM(0.2, 4.2, 10, plankWall(3, "#b89a72")); rwall.position.set(6.0, 2.1, 1.5); I.add(rwall); win.position.x = 5.88;
      const doorF = boxM(0.12, 2.5, 1.3, std("#e9e3d2", 0.6)); doorF.position.set(5.9, 1.25, 4.2); I.add(doorF); const door = boxM(0.08, 2.3, 1.1, wood(1, "#5a3a26")); door.geometry.translate(0, 0, -0.55); door.position.set(5.85, 1.15, 4.75); I.add(door); props.door = door;
      const sunIn = new THREE.DirectionalLight("#fff1dc", 2.2); sunIn.position.set(14, 6, 1.2); sunIn.target.position.set(0, 1, -0.5); sunIn.castShadow = true; sunIn.shadow.mapSize.set(2048, 2048); const sc = sunIn.shadow.camera as THREE.OrthographicCamera; sc.left = -6; sc.right = 6; sc.top = 5; sc.bottom = -5; I.add(sunIn); I.add(sunIn.target); props.sunIn = sunIn;
      for (const x of [-2.5, 0, 2.5]) { const lampL = new THREE.PointLight("#ffbf74", 6, 7, 1.4); lampL.position.set(x, 3.3, 0.2); I.add(lampL); const shade = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.2, 20, 1, true), std("#2f4a36", 0.5, 0.3, { side: THREE.DoubleSide })); shade.position.set(x, 3.45, 0.2); I.add(shade);
        const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 8), new THREE.MeshBasicMaterial({ color: "#ffe2b0" })); bulb.position.set(x, 3.36, 0.2); I.add(bulb); const cord = cyl(0.006, 0.006, 0.7, std("#111")); cord.position.set(x, 3.8, 0.2); I.add(cord); }
      shadowy(I); }

    // ================= KITCHEN (the fryer) =================
    const K = addSet("kitchen", KITCHEN);
    { const tile = canvasTex(512, 512, (g) => { g.fillStyle = "#b8b2a6"; g.fillRect(0, 0, 512, 512); for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = (x + y) % 2 ? "#e9e5dc" : "#e2ddd2"; g.fillRect(x * 64 + 2, y * 64 + 2, 60, 60); } });
      tile.wrapS = tile.wrapT = THREE.RepeatWrapping; tile.repeat.set(6, 3);
      const fl = plane(14, 14, new THREE.MeshStandardMaterial({ map: canvasTex(512, 512, (g) => { for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = (x + y) % 2 ? "#7a2a22" : "#d8d0c0"; g.fillRect(x * 64, y * 64, 64, 64); } }), roughness: 0.5 }));
      ((fl.material as any).map as THREE.Texture).wrapS = ((fl.material as any).map as THREE.Texture).wrapT = THREE.RepeatWrapping; ((fl.material as any).map as THREE.Texture).repeat.set(5, 5); fl.rotation.x = -Math.PI / 2; K.add(fl);
      const wall = boxM(10, 3.4, 0.2, new THREE.MeshStandardMaterial({ map: tile, roughness: 0.35 })); wall.position.set(0, 1.7, -0.6); K.add(wall);
      const steel = std("#b5b8bc", 0.3, 0.9);
      const fr = fryer(); fr.position.set(0, 0, 0); K.add(fr); props.fryer = fr;
      for (const x of [-1.3, 1.3]) { const c = boxM(1.6, 0.9, 0.75, steel); c.position.set(x * 1.12, 0.45, 0.0); K.add(c); const ct = boxM(1.6, 0.04, 0.78, std("#c9ccd0", 0.25, 0.9)); ct.position.set(x * 1.12, 0.92, 0.0); K.add(ct); }
      const hood = boxM(4.5, 0.6, 1.1, steel); hood.position.set(0, 2.7, 0.0); K.add(hood);
      const lamp = new THREE.PointLight("#ffe9c8", 8, 6, 1.3); lamp.position.set(0, 2.3, 0.8); lamp.castShadow = true; lamp.shadow.mapSize.set(1024, 1024); K.add(lamp);
      // pans + utensils on the counters
      for (const [x, r] of [[-1.7, 0.16], [1.6, 0.2]]) { const p = cyl(r, r * 0.9, 0.09, std("#2a2a2a", 0.4, 0.8), 24); p.position.set(x, 0.99, 0.05); K.add(p); }
      for (let i = 0; i < 5; i++) { const u = boxM(0.04, 0.35, 0.02, std("#9a9da0", 0.3, 0.9)); u.position.set(-1.0 + i * 0.12, 1.7, -0.48); K.add(u); }
      const rack = cyl(0.01, 0.01, 1.0, steel); rack.rotation.z = Math.PI / 2; rack.position.set(-0.76, 1.9, -0.47); K.add(rack);
      shadowy(K); }

    // ================= VET (surgery) =================
    const Vt = addSet("vet", VET);
    { const fl = plane(14, 14, new THREE.MeshStandardMaterial({ color: "#9fb2b0", roughness: 0.4 })); fl.rotation.x = -Math.PI / 2; Vt.add(fl);
      const wall = boxM(10, 3.2, 0.2, std("#cfe0dc", 0.7)); wall.position.set(0, 1.6, -1.8); Vt.add(wall);
      const table = new THREE.Group(); const steel = std("#c4c8cc", 0.22, 0.9); const tt = boxM(1.2, 0.05, 0.6, steel); tt.position.y = 0.95; table.add(tt); const col = cyl(0.06, 0.08, 0.9, steel); col.position.y = 0.47; table.add(col); const base = cyl(0.3, 0.35, 0.05, steel, 24); base.position.y = 0.025; table.add(base);
      const towel = boxM(0.7, 0.03, 0.45, std("#5fa3a8", 1)); towel.position.set(0, 0.99, 0); table.add(towel); Vt.add(table); props.vtable = table;
      const lampG = new THREE.Group(); const arm = cyl(0.02, 0.02, 1.6, steel); arm.position.set(0, 2.6, -0.6); lampG.add(arm); const head = cyl(0.35, 0.28, 0.12, std("#e8eaec", 0.4, 0.4), 32); head.position.set(0, 2.25, -0.35); head.rotation.x = 0.35; lampG.add(head);
      const glowL = new THREE.Mesh(new THREE.CircleGeometry(0.26, 32), new THREE.MeshBasicMaterial({ color: "#fdfcf6" })); glowL.position.set(0, 2.19, -0.33); glowL.rotation.x = Math.PI / 2 + 0.35; lampG.add(glowL); Vt.add(lampG);
      const spot = new THREE.SpotLight("#ffffff", 30, 6, 0.6, 0.5, 1.2); spot.position.set(0, 2.2, -0.35); spot.target.position.set(0, 0.95, 0.1); spot.castShadow = true; spot.shadow.mapSize.set(1024, 1024); Vt.add(spot); Vt.add(spot.target);
      const cab = boxM(1.4, 1.9, 0.45, std("#e9ecec", 0.5)); cab.position.set(-2.2, 0.95, -1.45); Vt.add(cab); for (let i = 0; i < 3; i++) { const sh = boxM(1.2, 0.02, 0.4, std("#aab", 0.3, 0.7)); sh.position.set(-2.2, 0.6 + i * 0.45, -1.2); Vt.add(sh); }
      seed(4); for (let i = 0; i < 10; i++) { const b = cyl(0.04, 0.04, 0.14, new THREE.MeshStandardMaterial({ color: ["#7a4a2a", "#e8e8e8", "#3a6a8a"][i % 3], roughness: 0.1, transparent: true, opacity: 0.85 }), 10); b.position.set(-2.7 + (i % 5) * 0.24, 0.68 + Math.floor(i / 5) * 0.45, -1.2); Vt.add(b); }
      const door = boxM(1.1, 2.2, 0.06, std("#dfe8e4", 0.6)); door.position.set(2.4, 1.1, -1.68); Vt.add(door); const dwin = boxM(0.5, 0.5, 0.07, new THREE.MeshBasicMaterial({ color: "#fff8e8" })); dwin.position.set(2.4, 1.6, -1.66); Vt.add(dwin);
      shadowy(Vt); }

    // ================= OFFICE (ballot, ballot box, the empty room) =================
    const O = addSet("office", OFFICE);
    { const fl = plane(14, 14, wood(5, "#7a5a3e")); fl.rotation.x = -Math.PI / 2; O.add(fl);
      const wall = boxM(10, 3.4, 0.2, pbr("white_plaster_rough_01", 2, "#d6ccb6")); wall.position.set(0, 1.7, -1.6); O.add(wall);
      const sw = boxM(0.2, 3.4, 8, pbr("white_plaster_rough_01", 2, "#d6ccb6")); sw.position.set(-3.5, 1.7, 2.2); O.add(sw);
      const desk = new THREE.Group(); const dt = boxM(1.6, 0.06, 0.8, wood(1, "#6a4428")); dt.position.y = 0.76; desk.add(dt); for (const x of [-0.72, 0.72]) for (const z of [-0.33, 0.33]) { const l = boxM(0.06, 0.76, 0.06, wood(1, "#5a3a22")); l.position.set(x, 0.38, z); desk.add(l); } O.add(desk); props.desk = desk;
      // ballot paper: canvas redrawn per frame with the write-in name revealed letter by letter
      const bc = document.createElement("canvas"); bc.width = 820; bc.height = 1060; const btx = new THREE.CanvasTexture(bc); btx.colorSpace = THREE.SRGBColorSpace; btx.anisotropy = 8;
      const drawBallot = (k: number) => { const g = bc.getContext("2d")!; g.fillStyle = "#f4f0e2"; g.fillRect(0, 0, 820, 1060); g.fillStyle = "#1c1c1c"; g.textAlign = "center"; g.font = "bold 54px Georgia, serif"; g.fillText("OFFICIAL BALLOT", 410, 100);
        g.font = "30px Georgia, serif"; g.fillText("TALKEETNA · ALASKA", 410, 150); g.fillRect(60, 180, 700, 5); g.textAlign = "left"; g.font = "bold 36px Georgia, serif"; g.fillText("FOR MAYOR  (vote for one)", 70, 250);
        ["CANDIDATE A", "CANDIDATE B"].forEach((s, i) => { const y = 340 + i * 110; g.strokeStyle = "#1c1c1c"; g.lineWidth = 4; g.beginPath(); g.ellipse(110, y - 12, 30, 20, 0, 0, 7); g.stroke(); g.font = "34px Georgia, serif"; g.fillText(s, 170, y); });
        const y = 560; g.beginPath(); g.ellipse(110, y - 12, 30, 20, 0, 0, 7); g.stroke(); if (k > 0) { g.fillStyle = "#1c1c1c"; g.beginPath(); g.ellipse(110, y - 12, 26, 16, 0, 0, 7); g.fill(); }
        g.font = "italic 30px Georgia, serif"; g.fillStyle = "#555"; g.fillText("write-in:", 170, y); g.fillRect(310, y + 8, 420, 3);
        const name = "Stubbs"; const nch = Math.floor(Math.max(0, Math.min(1, k)) * name.length + 1e-6); g.fillStyle = "#1d2a6a"; g.font = "italic bold 78px 'Brush Script MT', 'Comic Sans MS', cursive"; g.fillText(name.slice(0, nch), 330, y - 2);
        g.fillStyle = "#1c1c1c"; g.fillRect(60, 700, 700, 3); g.font = "26px Georgia, serif"; for (let i = 0; i < 6; i++) g.fillRect(70, 760 + i * 44, 300 + (i * 97) % 380, 10); btx.needsUpdate = true; };
      drawBallot(0); props.drawBallot = drawBallot;
      const ballot = new THREE.Mesh(new THREE.BoxGeometry(0.31, 0.002, 0.4), new THREE.MeshStandardMaterial({ map: btx, roughness: 0.9 })); ballot.position.set(0, 0.792, 0.05); ballot.rotation.y = 0.08; O.add(ballot); props.ballot = ballot;
      const pencil = new THREE.Group(); const pb = cyl(0.0045, 0.0045, 0.17, std("#e2b62a", 0.5), 6); pencil.add(pb); const tip = new THREE.Mesh(new THREE.ConeGeometry(0.0045, 0.02, 6), std("#e9cfa0", 0.8)); tip.position.y = -0.095; pencil.add(tip); const er = cyl(0.0048, 0.0048, 0.015, std("#e58a8a", 0.8), 8); er.position.y = 0.092; pencil.add(er);
      O.add(pencil); props.pencil = pencil; shadowy(pencil);
      const bbox = new THREE.Group(); const bw = wood(1, "#7a5a3a"); const bxb = boxM(0.5, 0.45, 0.4, bw); bxb.position.y = 0.225; bbox.add(bxb); const lid = boxM(0.52, 0.03, 0.42, std("#3a2a1a", 0.7)); lid.position.y = 0.46; bbox.add(lid);
      const slot = boxM(0.22, 0.032, 0.03, std("#050505", 1)); slot.position.y = 0.462; bbox.add(slot); const lab = plane(0.4, 0.16, new THREE.MeshStandardMaterial({ map: signTex([["BALLOTS", 140, "#1c1c1c"]], "#efe8d4", 640, 256), roughness: 0.8 })); lab.position.set(0, 0.24, 0.201); bbox.add(lab);
      bbox.position.set(2.2, 0.0, 0.2); O.add(bbox); props.bbox = bbox; const stool = boxM(0.6, 0.7, 0.5, wood(1, "#5a3a22")); stool.position.set(2.2, -0.35, 0.2); O.add(stool); bbox.position.y = 0.7; stool.position.y = 0.35;
      // the empty room: a lone chair in a shaft of light
      const chair = new THREE.Group(); const cw = wood(1, "#5a3a22"); const seat = boxM(0.5, 0.05, 0.5, cw); seat.position.y = 0.48; chair.add(seat); const bk = boxM(0.5, 0.6, 0.05, cw); bk.position.set(0, 0.8, -0.23); chair.add(bk);
      for (const x of [-0.22, 0.22]) for (const z of [-0.22, 0.22]) { const l = boxM(0.04, 0.48, 0.04, cw); l.position.set(x, 0.24, z); chair.add(l); } chair.position.set(-2.4, 0, -0.6); chair.rotation.y = 0.3; O.add(chair); props.chair = chair;
      const shaft = new THREE.SpotLight("#fff0d4", 25, 9, 0.35, 0.6, 1.0); shaft.position.set(-1.0, 3.3, 1.6); shaft.target.position.set(-2.4, 0.3, -0.6); shaft.castShadow = true; shaft.shadow.mapSize.set(1024, 1024); O.add(shaft); O.add(shaft.target);
      const lampL = new THREE.PointLight("#ffd7a0", 5, 5, 1.3); lampL.position.set(0.6, 1.6, 0.3); O.add(lampL);
      shadowy(O); }

    // ================= HOME (the last night: a basket by the window) =================
    const Hm = addSet("home", HOME);
    { const fl = plane(12, 12, wood(5, "#6a4a32")); fl.rotation.x = -Math.PI / 2; Hm.add(fl);
      const wall = boxM(8, 3.2, 0.2, plankWall(2, "#a98a68")); wall.position.set(0, 1.6, -1.2); Hm.add(wall);
      const rug = new THREE.Mesh(new THREE.CircleGeometry(1.2, 40), new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, (g) => { for (let r = 128; r > 0; r -= 12) { g.fillStyle = (r / 12) % 2 ? "#7a3a2a" : "#c8a46a"; g.beginPath(); g.arc(128, 128, r, 0, 7); g.fill(); } }), roughness: 1 }));
      rug.rotation.x = -Math.PI / 2; rug.position.set(0, 0.01, 0.2); Hm.add(rug);
      const basket = new THREE.Group(); const wick = std("#a07a48", 0.9); const ring = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.07, 12, 40), wick); ring.rotation.x = Math.PI / 2; ring.position.y = 0.14; basket.add(ring);
      const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.33, 0.14, 40, 1, true), std("#8a6438", 0.9, 0, { side: THREE.DoubleSide })); bowl.position.y = 0.07; basket.add(bowl); const cush = cyl(0.34, 0.34, 0.06, std("#b8483a", 1), 40); cush.position.y = 0.05; basket.add(cush);
      basket.position.set(0, 0, 0.1); Hm.add(basket); props.basket = basket;
      const blanket = new THREE.Mesh(new THREE.SphereGeometry(0.3, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, (g) => { g.fillStyle = "#3f5a7a"; g.fillRect(0, 0, 256, 256); g.fillStyle = "#e8dcc0"; for (let i = 0; i < 256; i += 40) { g.fillRect(i, 0, 8, 256); g.fillRect(0, i, 256, 8); } }), roughness: 1, side: THREE.DoubleSide }));
      blanket.scale.set(1.15, 0.35, 0.9); blanket.rotation.y = 0.4; blanket.position.set(0.08, 0.08, 0.16); Hm.add(blanket); props.blanket = blanket;
      const win = boxM(1.4, 1.5, 0.05, new THREE.MeshBasicMaterial({ color: "#1c2a48" })); win.position.set(-1.2, 1.6, -1.08); Hm.add(win); props.homeWin = win;
      for (const [w, h, x, y] of [[1.6, 0.08, -1.2, 2.39], [1.6, 0.08, -1.2, 0.81], [0.08, 1.6, -2.0, 1.6], [0.08, 1.6, -0.4, 1.6], [0.05, 1.5, -1.2, 1.6], [1.5, 0.05, -1.2, 1.6]] as number[][]) { const f = boxM(w, h, 0.1, std("#e9e2d2", 0.6)); f.position.set(x, y, -1.04); Hm.add(f); }
      const lamp = new THREE.PointLight("#ffb766", 9, 6, 1.3); lamp.position.set(1.3, 1.2, 0.4); lamp.castShadow = true; lamp.shadow.mapSize.set(1024, 1024); Hm.add(lamp);
      const lampM = new THREE.Group(); const base = cyl(0.12, 0.14, 0.04, std("#3a2a1a")); base.position.y = 0.72; lampM.add(base); const st = cyl(0.015, 0.015, 0.35, std("#b08a42", 0.3, 0.9)); st.position.y = 0.9; lampM.add(st);
      const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.2, 0.22, 24, 1, true), new THREE.MeshStandardMaterial({ color: "#f0d8a8", emissive: "#ffb766", emissiveIntensity: 0.6, side: THREE.DoubleSide })); sh.position.y = 1.15; lampM.add(sh);
      const tbl = boxM(0.6, 0.7, 0.5, wood(1, "#5a3a22")); tbl.position.y = 0.35; lampM.add(tbl); lampM.position.set(1.3, 0, 0.3); Hm.add(lampM);
      shadowy(Hm); }

    // ---------- the cast
    const cat = mkCat(ct); scene.add(cat.root);
    const dog = mkDog(dg); scene.add(dog.root);
    const SK = ["#e0b08a", "#c48a60", "#9c6a46", "#f0c8a0", "#d39a72", "#7a4a30"], HR = ["#2a1a10", "#6a4a28", "#c8a060", "#1a1410", "#8a4a20", "#d8d0c0"];
    const shirts = ["#c0392b", "#2e6da4", "#e0a030", "#3a7a4a", "#7a3a8a", "#e86a4a", "#2a8a8a", "#d4c6a8"];
    const people: Actor[] = [];
    for (let i = 0; i < 9; i++) { const src = i % 3 === 0 ? cas : i % 3 === 1 ? adv : wkr; let pal: Record<string, string>;
      if (src === cas) pal = { LightBrown: shirts[i % 8], LightBlue: "#3a4a6a", Red_Dark: "#2a2a2e", White: "#f0ece4", Skin: SK[i % 6], Skin_Darker: SK[(i + 1) % 6], Hair: HR[i % 6], Eyebrows: HR[i % 6] };
      else if (src === adv) pal = { Green: shirts[(i + 3) % 8], LightGreen: shirts[(i + 5) % 8], Brown: "#3a3e4a", Brown2: "#2a2a2e", Grey: "#4a3a2a", Black: "#1a1614", Gold: "#c8c0a8", Skin: SK[(i + 2) % 6], Hair: HR[(i + 1) % 6], Eyebrows: HR[(i + 1) % 6] };
      else pal = { Worker_Vest: shirts[(i + 1) % 8], Worker_Yellow: "#e8dcc0", Brown: "#3a3e4a", Brown2: "#2a2a2e", Grey: "#4a3a2a", Black: "#1a1614", LightBrown: "#8a6a4a", Skin: SK[(i + 4) % 6], Hair: HR[(i + 3) % 6], Eyebrows: HR[(i + 3) % 6], Moustache: HR[(i + 3) % 6] };
      const a = person(src, pal, 1.66 + 0.16 * ((i * 37) % 10) / 10); scene.add(a.root); people.push(a); }
    // phones/cameras for tourists (in the right hand)
    people.forEach((a, i) => { if (i > 6) return; pose(a, "Idle", 0); const w = a.bones["Wrist.R"]; if (!w) return; const p = w.getWorldPosition(new THREE.Vector3());
      const cm = new THREE.Group(); const b = boxM(0.12, 0.08, 0.06, std("#1a1a1a", 0.4, 0.3)); cm.add(b); const l = cyl(0.028, 0.03, 0.06, std("#111", 0.3, 0.5), 16); l.rotation.x = Math.PI / 2; l.position.z = 0.05; cm.add(l);
      cm.position.copy(p).add(new THREE.Vector3(0, 0.02, 0.06)); a.root.add(cm); a.root.updateMatrixWorld(true); w.attach(cm); (a as any).cam = cm; shadowy(cm); });

    // ---------- lights
    const hemi = new THREE.HemisphereLight("#cfd8e6", "#6a5a44", 0.9); scene.add(hemi);
    const sun = new THREE.DirectionalLight("#ffd2a0", 3.0); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096);
    const sc = sun.shadow.camera as THREE.OrthographicCamera; sc.left = -14; sc.right = 14; sc.top = 14; sc.bottom = -14; sc.near = 1; sc.far = 200; sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03;
    scene.add(sun); scene.add(sun.target); const fill = new THREE.DirectionalLight("#b9c8e8", 0.8); scene.add(fill);

    // ---------- fx: falling snow (points around the camera), dust motes, splinter puffs
    const mkPts = (n: number, size: number, color: string, op: number, spread: number) => { const g = new THREE.BufferGeometry(); const p: number[] = []; seed(n); for (let i = 0; i < n; i++) p.push((rnd() - 0.5) * spread, rnd() * spread * 0.5, (rnd() - 0.5) * spread);
      g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); return new THREE.Points(g, new THREE.PointsMaterial({ color, size, transparent: true, opacity: op, depthWrite: false, map: softTex("rgba(255,255,255,1)", "rgba(255,255,255,0.6)") })); };
    const snow = mkPts(9000, 0.07, "#ffffff", 0.9, 40); snow.visible = false; scene.add(snow);
    const flakes = mkPts(2500, 0.02, "#ffffff", 0.9, 6); flakes.visible = false; scene.add(flakes);
    const dust = mkPts(1500, 0.02, "#fff1d6", 0.45, 12); dust.visible = false; scene.add(dust);
    const pt = softTex("rgba(210,180,140,0.8)", "rgba(180,150,110,0.3)");
    const puffs = Array.from({ length: 8 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: pt, transparent: true, depthWrite: false })); s.visible = false; scene.add(s); return s; });
    await Promise.all(PENDING);
    renderer.compile(scene, new THREE.PerspectiveCamera());
    return { scene, sets, cat, dog, people, env, sun, hemi, fill, fx: { snow, dust, puffs, flakes }, props };
  })();
  return WORLD;
}
