// Chips (3D): every set lives in one scene, far apart; a shot shows one set (others hidden).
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
  const t = TL.load(staticFile(u), () => done(), undefined, () => { console.log("CHIPS ERR tex", u); done(); }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); t.anisotropy = 8;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace; return (texCache[k] = t);
};
/** polyhaven PBR material */
export const pbr = (name: string, rep: number, tint = "#ffffff", extra: Partial<THREE.MeshStandardMaterialParameters> = {}) =>
  new THREE.MeshStandardMaterial({ map: tx(`chips/tex/${name}_diff.jpg`, rep, true), normalMap: tx(`chips/tex/${name}_nor.jpg`, rep),
    roughnessMap: tx(`chips/tex/${name}_rough.jpg`, rep), color: new THREE.Color(tint), roughness: 1, ...extra });
const std = (color: string, rough = 0.85, metal = 0, extra: Partial<THREE.MeshStandardMaterialParameters> = {}) => new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, ...extra });
export const box = (o: THREE.Object3D) => new THREE.Box3().setFromObject(o);
export const shadowy = (o: THREE.Object3D, cast = true) => o.traverse((m: any) => { if (m.isMesh || m.isSkinnedMesh) { m.castShadow = cast; m.receiveShadow = true; m.frustumCulled = false; } });
/** scale so the longest horizontal side = len (or height = h), base on y=0, centred */
export const normalise = (o: THREE.Object3D, len: number, byHeight = false) => {
  o.updateMatrixWorld(true); let b = box(o); const s = b.getSize(new THREE.Vector3());
  o.scale.multiplyScalar(len / (byHeight ? s.y : Math.max(s.x, s.z))); o.updateMatrixWorld(true); b = box(o);
  const c = b.getCenter(new THREE.Vector3()); const g = new THREE.Group(); o.position.set(-c.x, -b.min.y, -c.z); g.add(o); return g;
};
let sd = 7; export const rnd = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
export const seed = (s: number) => { sd = s; };
const cl01 = (u: number) => Math.max(0, Math.min(1, u));

// ---------- canvas textures
const canvasTex = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, srgb = true) => {
  const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
};
export const softTex = (inner = "rgba(220,220,225,0.6)", mid = "rgba(180,180,188,0.25)") => canvasTex(256, 256, (g) => {
  const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, inner); gr.addColorStop(0.5, mid); gr.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256); }, false);
const flashTex = () => canvasTex(256, 256, (g) => {
  const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, "rgba(255,250,220,1)"); gr.addColorStop(0.25, "rgba(255,200,90,0.9)"); gr.addColorStop(1, "rgba(255,120,20,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  g.globalCompositeOperation = "lighter"; g.strokeStyle = "rgba(255,230,160,0.9)"; g.lineWidth = 10;
  for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + 0.3; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + 125 * Math.cos(a), 128 + 125 * Math.sin(a)); g.stroke(); } }, false);
const canvasCloth = (base: string, dark: string) => canvasTex(512, 512, (g) => {
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 9000; i++) { g.fillStyle = Math.random() < 0.5 ? dark : "rgba(255,255,240,0.05)"; g.globalAlpha = 0.18; g.fillRect(Math.random() * 512, Math.random() * 512, 2 + Math.random() * 6, 1); }
  g.globalAlpha = 0.25; for (let y = 0; y < 512; y += 4) { g.fillStyle = dark; g.fillRect(0, y, 512, 1); }
  g.globalAlpha = 0.5; for (let i = 0; i < 18; i++) { const x = Math.random() * 512, y = Math.random() * 512, r = 20 + Math.random() * 80; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, dark); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); } });

// ---------- sea
const seaNormal = () => canvasTex(512, 512, (g) => {
  const im = g.createImageData(512, 512);
  for (let y = 0; y < 512; y++) for (let x = 0; x < 512; x++) {
    const u = x / 512 * Math.PI * 2, v = y / 512 * Math.PI * 2;
    const dx = 0.5 * Math.cos(u * 3 + v * 2) + 0.3 * Math.cos(u * 7 - v * 5 + 1) + 0.2 * Math.cos(u * 13 + v * 11);
    const dy = 0.5 * Math.cos(v * 4 - u) + 0.3 * Math.cos(v * 9 + u * 3 + 2) + 0.2 * Math.cos(v * 15 - u * 7);
    const i = (y * 512 + x) * 4; im.data[i] = 128 + 60 * dx; im.data[i + 1] = 128 + 60 * dy; im.data[i + 2] = 255; im.data[i + 3] = 255; }
  g.putImageData(im, 0, 0); }, false);

// ---------- characters
export type Actor = { root: THREE.Group; inner: THREE.Object3D; mixer: THREE.AnimationMixer; clips: THREE.AnimationClip[]; bones: Record<string, THREE.Bone>; cur?: string; rest: Record<string, THREE.Quaternion> };
const mkActor = (src: any, scale: (o: THREE.Object3D) => THREE.Group): Actor => {
  const inner = SkeletonUtils.clone(src.scene); const root = scale(inner); shadowy(root);
  const bones: Record<string, THREE.Bone> = {}; inner.traverse((o: any) => { if (o.isBone || o.type === "Bone") bones[o.name.replace(/[.:\/\[\]]/g, "")] = o; });
  const bp = new Proxy(bones, { get: (b, k: string) => b[String(k).replace(/[.:\/\[\]]/g, "")] });
  const rest: Record<string, THREE.Quaternion> = {}; for (const [k, b] of Object.entries(bones)) rest[k] = b.quaternion.clone();
  const mixer = new THREE.AnimationMixer(inner); if (!bp["Head"] && !bp["spine011_metarig"]) console.log("CHIPS ERR bones", Object.keys(bones).join(",")); return { root, inner, mixer, clips: src.animations, bones: bp, rest };
};
/** deterministic pose: clip at local time t (loops) */
export const pose = (a: Actor, clip: string, t: number, loop = true) => {
  const win = (a as any).win?.[clip] as [number, number] | undefined;
  if (win) { const c = a.clips[0]; const raw = (a.bones as any); for (const k of Object.keys(a.rest)) { const b = raw[k]; if (b) b.quaternion.copy(a.rest[k]); }
    if (a.cur !== "_all") { a.mixer.stopAllAction(); a.mixer.clipAction(c).play(); a.cur = "_all"; }
    const L = win[1] - win[0]; a.mixer.clipAction(c).time = win[0] + (loop ? ((t % L) + L) % L : Math.min(Math.max(t, 0), L - 0.001));
    a.mixer.update(0); a.root.updateMatrixWorld(true); return; }
  const c = a.clips.find((x) => x.name === clip) || a.clips[0];
  const raw = (a.bones as any); for (const k of Object.keys(a.rest)) { const b = raw[k]; if (b) b.quaternion.copy(a.rest[k]); }
  if (a.cur !== clip) { a.mixer.stopAllAction(); a.mixer.clipAction(c).play(); a.cur = clip; }
  const act = a.mixer.clipAction(c); act.time = loop ? ((t % c.duration) + c.duration) % c.duration : Math.min(Math.max(t, 0), c.duration - 0.001);
  a.mixer.update(0); a.root.updateMatrixWorld(true);
};
/** extra rotation on a bone after the animation (local axes) */
export const twist = (a: Actor, bone: string, x: number, y = 0, z = 0) => {
  const b = a.bones[bone]; if (!b) return; b.quaternion.multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z)));
};
const recolor = (o: THREE.Object3D, map: Record<string, string>, hide: string[] = []) => o.traverse((m: any) => {
  if (!m.isMesh && !m.isSkinnedMesh) return;
  if (hide.some((h) => m.name.includes(h))) { m.visible = false; return; }
  const mats = Array.isArray(m.material) ? m.material : [m.material];
  const out = mats.map((mt: THREE.MeshStandardMaterial) => { const n = mt.name; const c = mt.clone(); if (map[n]) c.color.set(map[n]); c.roughness = 0.9; c.metalness = 0; return c; });
  m.material = Array.isArray(m.material) ? out : out[0]; });

// helmet: M1 (US) or M33 (Italian); stars for generals; MP letters
const helmet = (kind: "us" | "it" | "mp" | "gen", stars = 0) => {
  const g = new THREE.Group(); const col = kind === "it" ? "#5e604a" : kind === "mp" ? "#e9e6dc" : "#4d5236";
  const m = std(col, 0.75);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.155, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), m); dome.scale.set(1, kind === "it" ? 0.95 : 0.82, 1.1); g.add(dome);
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(kind === "it" ? 0.17 : 0.18, kind === "it" ? 0.16 : 0.17, 0.018, 28), m); rim.scale.z = 1.12; rim.position.y = 0.004; g.add(rim);
  if (kind === "us" || kind === "gen") { const net = new THREE.Mesh(new THREE.SphereGeometry(0.158, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: "#3b3f2a", wireframe: true, transparent: true, opacity: 0.35 })); net.scale.copy(dome.scale); if (kind === "us") g.add(net); }
  if (stars) for (let i = 0; i < stars; i++) { const s = new THREE.Mesh(new THREE.ExtrudeGeometry(starShape(0.016, 0.0065), { depth: 0.003, bevelEnabled: false }), std("#e8e8ee", 0.3, 0.9)); s.position.set((i - (stars - 1) / 2) * 0.034, 0.04, 0.172); s.rotation.x = -0.25; g.add(s); }
  if (kind === "mp") { const t = canvasTex(256, 64, (c) => { c.fillStyle = "rgba(0,0,0,0)"; c.clearRect(0, 0, 256, 64); c.fillStyle = "#151515"; c.font = "bold 52px sans-serif"; c.textAlign = "center"; c.fillText("MP", 128, 52); });
    const p = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 0.03), new THREE.MeshBasicMaterial({ map: t, transparent: true })); p.position.set(0, 0.07, 0.166); p.rotation.x = -0.4; g.add(p); }
  shadowy(g); return g;
};
export const starShape = (R: number, r: number) => { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5; const rr = i % 2 ? r : R; const x = rr * Math.cos(a), y = rr * Math.sin(a); if (i) s.lineTo(x, y); else s.moveTo(x, y); } s.closePath(); return s; };
const heartShape = (k: number) => { const s = new THREE.Shape(); s.moveTo(0, -1 * k); s.bezierCurveTo(-0.2 * k, -0.6 * k, -1.05 * k, -0.15 * k, -0.85 * k, 0.45 * k); s.bezierCurveTo(-0.7 * k, 0.95 * k, -0.1 * k, 0.95 * k, 0, 0.55 * k);
  s.bezierCurveTo(0.1 * k, 0.95 * k, 0.7 * k, 0.95 * k, 0.85 * k, 0.45 * k); s.bezierCurveTo(1.05 * k, -0.15 * k, 0.2 * k, -0.6 * k, 0, -1 * k); return s; };

export type People = { us: Actor[]; it: Actor[]; gen: Actor; mp: Actor };
const soldier = (src: any, kind: "us" | "it" | "gen" | "mp", skin: string, hair: string): Actor => {
  const a = mkActor(src, (o) => normalise(o, 1.78, true));
  const pal: Record<string, Record<string, string>> = {
    us: { Green: "#4f5034", LightGreen: "#5b5a3c", Brown: "#5d5a40", Brown2: "#4a4732", Grey: "#3b2a1c", Black: "#20160f", Gold: "#6b6650" },
    it: { Green: "#6a6a52", LightGreen: "#6f6f57", Brown: "#64644e", Brown2: "#55553f", Grey: "#2b2118", Black: "#1b140e", Gold: "#6b6650" },
    gen: { LightBrown: "#8c7a56", LightBlue: "#5b4a35", Red_Dark: "#2e1e12", White: "#22180f", Skin_Darker: "#b88a68" },
    mp: { Green: "#4f5034", LightGreen: "#5b5a3c", Brown: "#5d5a40", Brown2: "#4a4732", Grey: "#3b2a1c", Black: "#20160f", Gold: "#6b6650" } };
  recolor(a.inner, { ...pal[kind], Skin: skin, Hair: hair, Eyebrows: hair }, kind === "us" ? [] : ["Plane"]);
  // helmet on the head bone (fitted in bind pose)
  pose(a, "Idle", 0); const hb = a.bones["Head"]; const hp = hb.getWorldPosition(new THREE.Vector3());
  const top = box(a.root).max.y; const h = helmet(kind, kind === "gen" ? 4 : 0); h.position.set(hp.x, top - 0.15, hp.z + 0.012); a.root.add(h); a.root.updateMatrixWorld(true); hb.attach(h);
  if (kind === "mp") { // white armband
    const ub = a.bones["UpperArm.L"]; const p = ub.getWorldPosition(new THREE.Vector3()); const band = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.062, 0.07, 16, 1, true), std("#ecebe4", 0.8)); band.material.side = THREE.DoubleSide;
    band.position.copy(p).add(new THREE.Vector3(0.1, -0.12, 0)); band.rotation.z = Math.PI / 2 - 0.25; a.root.add(band); a.root.updateMatrixWorld(true); ub.attach(band); }
  return a;
};

// ---------- dog
export type Dog = Actor & { collar: THREE.Group; medals: THREE.Group; ribbon: THREE.Group; bandage: THREE.Group; ball: THREE.Mesh };
const mkDog = (src: any): Dog => {
  // KingKush99's German Shepherd (the same model as the 3D reference build): one long clip, cut into named windows
  const a = mkActor(src, (o) => normalise(o, 1.08)) as Dog;
  (a as any).win = { Idle1: [0.4, 3.3], Bark: [5.0, 6.6], Growl: [7.0, 9.8], IdleSit: [10.9, 13.3], LayDown: [13.3, 14.6], IdleLieDown: [14.7, 17.0],
    IdleEarTwitch: [19.8, 21.4], WalkCycle: [50.7, 51.75], RunCycle: [52.3, 52.9], Rear: [54.3, 55.0], Jump: [55.6, 56.9] };
  const raw = a.bones as any; const B = (n: string) => raw["GermanShepherd_" + n];
  const alias: Record<string, string> = { "spine011_metarig": "Head_07", "spine010_metarig": "Neck_06", "SnoutLower_metarig": "Jaw_010", "SnoutUpper_metarig": "Nose_015",
    "EarL_metarig": "L_Ear_08", "EarR_metarig": "R_Ear_09", "spine_metarig": "Spine_03", "spine008_metarig": "Neck_06" };
  const tgt: any = {}; for (const [k, v] of Object.entries(alias)) tgt[k] = B(v);
  a.bones = new Proxy(a.bones, { get: (b, k: string) => { const kk = String(k).replace(/[.:\/\[\]]/g, ""); return tgt[kk] ?? (b as any)[k]; } });
  a.inner.traverse((m: any) => { if (m.isMesh || m.isSkinnedMesh) { const mt = (m.material as THREE.MeshStandardMaterial).clone(); m.material = mt; mt.roughness = Math.max(mt.roughness, 0.75); } });
  pose(a, "Idle1", 0);
  const neck = B("Neck_06"), head = B("Head_07"); const np = (B("Tag_016") || neck).getWorldPosition(new THREE.Vector3());
  const collar = new THREE.Group();
  const medals = new THREE.Group(); medals.position.set(0, -0.06, 0.03); collar.add(medals);
  const ribbon = new THREE.Group(); ribbon.position.set(0, -0.0, 0.03); collar.add(ribbon);
  collar.position.copy(np); a.root.add(collar); a.root.updateMatrixWorld(true); neck.attach(collar); shadowy(collar);
  const hp = B("L_Ear_08").getWorldPosition(new THREE.Vector3()).add(B("R_Ear_09").getWorldPosition(new THREE.Vector3())).multiplyScalar(0.5);
  const bandage = new THREE.Group(); const bm = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.03, 8, 32), std("#f1eee6", 0.95)); bm.rotation.y = Math.PI / 2; bm.scale.set(1, 1.05, 1.5); bandage.add(bm);
  const spot = new THREE.Mesh(new THREE.CircleGeometry(0.013, 12), std("#7a1d18", 0.9)); spot.rotation.y = Math.PI / 2; spot.position.set(0.032, 0.155, 0.0); bandage.add(spot);
  bandage.position.copy(hp).add(new THREE.Vector3(0, -0.06, 0.02)); a.root.add(bandage); a.root.updateMatrixWorld(true); head.attach(bandage); bandage.visible = false;
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.075, 24, 16), std("#c8312a", 0.5)); shadowy(ball);
  a.collar = collar; a.medals = medals; a.ribbon = ribbon; a.bandage = bandage; a.ball = ball; return a;
};

// ---------- medals
export const silverStar = () => { const g = new THREE.Group();
  const gold = std("#c89a3a", 0.5, 0.75), silver = std("#d6d6da", 0.45, 0.75);
  const s = new THREE.Mesh(new THREE.ExtrudeGeometry(starShape(0.05, 0.022), { depth: 0.006, bevelEnabled: true, bevelThickness: 0.003, bevelSize: 0.002, bevelSegments: 2 }), gold); g.add(s);
  const s2 = new THREE.Mesh(new THREE.ExtrudeGeometry(starShape(0.016, 0.0072), { depth: 0.004, bevelEnabled: false }), silver); s2.position.z = 0.009; g.add(s2);
  const rib = ribbonBar(["#1f3a7a", 3, "#f2f2f0", 2, "#1f3a7a", 3, "#f2f2f0", 2, "#b8222c", 4, "#f2f2f0", 2, "#1f3a7a", 3, "#f2f2f0", 2, "#1f3a7a", 3], 0.06, 0.07);
  rib.position.y = 0.085; g.add(rib); shadowy(g); return g; };
export const purpleHeart = () => { const g = new THREE.Group();
  const gold = std("#c0913a", 0.5, 0.75), purple = std("#5b2a7a", 0.5, 0.1);
  const h = new THREE.Mesh(new THREE.ExtrudeGeometry(heartShape(0.045), { depth: 0.006, bevelEnabled: true, bevelThickness: 0.003, bevelSize: 0.003, bevelSegments: 2 }), gold); g.add(h);
  const h2 = new THREE.Mesh(new THREE.ExtrudeGeometry(heartShape(0.036), { depth: 0.004, bevelEnabled: false }), purple); h2.position.z = 0.007; g.add(h2);
  const bust = new THREE.Mesh(new THREE.CircleGeometry(0.014, 20), gold); bust.position.set(0, 0.004, 0.0115); g.add(bust);
  const rib = ribbonBar(["#f2f2f0", 2, "#5b2077", 20, "#f2f2f0", 2], 0.06, 0.07); rib.position.y = 0.08; g.add(rib); shadowy(g); return g; };
/** fabric ribbon: [colour, width, ...] stripes across w, height h */
export const ribbonBar = (stripes: (string | number)[], w: number, h: number) => {
  const tot = stripes.filter((x) => typeof x === "number").reduce((a: number, b) => a + (b as number), 0);
  const t = canvasTex(256, 128, (g) => { let x = 0; for (let i = 0; i < stripes.length; i += 2) { const ww = (stripes[i + 1] as number) / tot * 256; g.fillStyle = stripes[i] as string; g.fillRect(x, 0, ww + 1, 128); x += ww; }
    g.globalAlpha = 0.12; for (let y = 0; y < 128; y += 2) { g.fillStyle = y % 4 ? "#000" : "#fff"; g.fillRect(0, y, 256, 1); } });
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.004), new THREE.MeshStandardMaterial({ map: t, roughness: 0.75 })); return m;
};
// EAME theatre ribbon (brown, with US / Italian / German stripes), arrowhead + up to 8 bronze battle stars
export const theatreRibbon = () => { const g = new THREE.Group();
  const bar = ribbonBar(["#6b3f1f", 10, "#1d8a3a", 2, "#f2f2f0", 1, "#c22a2a", 2, "#6b3f1f", 6, "#1f3a7a", 1, "#f2f2f0", 1, "#c22a2a", 1, "#6b3f1f", 6, "#f2f2f0", 1, "#111111", 1, "#f2f2f0", 1, "#111111", 1, "#6b3f1f", 10], 0.36, 0.1);
  g.add(bar); const bronze = std("#a8743a", 0.3, 1);
  const arrow = new THREE.Shape(); arrow.moveTo(0, 0.03); arrow.lineTo(-0.018, 0.0); arrow.lineTo(-0.006, 0.0); arrow.lineTo(-0.006, -0.03); arrow.lineTo(0.006, -0.03); arrow.lineTo(0.006, 0.0); arrow.lineTo(0.018, 0.0); arrow.closePath();
  const ar = new THREE.Mesh(new THREE.ExtrudeGeometry(arrow, { depth: 0.004, bevelEnabled: true, bevelThickness: 0.002, bevelSize: 0.001, bevelSegments: 1 }), bronze); ar.position.set(-0.155, 0, 0.004); ar.rotation.z = -Math.PI / 2; g.add(ar);
  const stars: THREE.Mesh[] = []; for (let i = 0; i < 8; i++) { const s = new THREE.Mesh(new THREE.ExtrudeGeometry(starShape(0.016, 0.0066), { depth: 0.004, bevelEnabled: true, bevelThickness: 0.0015, bevelSize: 0.001, bevelSegments: 1 }), bronze);
    s.position.set(-0.11 + i * 0.034, 0, 0.004); g.add(s); stars.push(s); }
  (g as any).stars = stars; shadowy(g); return g; };

// ---------- shapes for sets
const plane = (w: number, h: number, m: THREE.Material) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), m);
const boxM = (w: number, h: number, d: number, m: THREE.Material | THREE.Material[]) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
export type Sets = Record<string, THREE.Group>;

export type World = {
  scene: THREE.Scene; sets: Sets; dog: Dog; people: People; env: Record<string, THREE.Texture>;
  sun: THREE.DirectionalLight; hemi: THREE.HemisphereLight; fill: THREE.DirectionalLight;
  fx: { flashes: THREE.Sprite[]; puffs: THREE.Sprite[]; smokes: THREE.Sprite[]; dust: THREE.Points; sea: THREE.Mesh; seaTex: THREE.Texture; cigar: THREE.Sprite[] };
  props: Record<string, THREE.Object3D>; hBeach: (x: number, z: number) => number;
};

export const BEACH = new THREE.Vector3(0, 0, 0), YARD = new THREE.Vector3(600, 0, 0), TENT = new THREE.Vector3(300, 0, 0), CAMP = new THREE.Vector3(900, 0, 0), OFFICE = new THREE.Vector3(1200, 0, 0), VILLA = new THREE.Vector3(1500, 0, 0);
export const HUT = new THREE.Vector3(1.5, 0, -24); // hut door centre (beach set)

let WORLD: Promise<World> | null = null;
export function build(renderer: THREE.WebGLRenderer): Promise<World> {
  if (WORLD) return WORLD;
  WORLD = (async () => {
    const [dg, adv, cas, sack, rifle, crate, ammo, rocks, boulder, hSun, hMorn, hMist] = await Promise.all([
      load("sf/dog2.glb"), load("chips/adventurer.gltf"), load("chips/casual2.gltf"), load("chips/sacktrench.gltf"),
      load("chips/bolt_action_rifle_7_62/bolt_action_rifle_7_62.gltf"), load("chips/wooden_military_crate/wooden_military_crate.gltf"),
      load("chips/ammo_box/ammo_box.gltf"), load("chips/coast_rocks_01/coast_rocks_01.gltf"), load("chips/boulder_01/boulder_01.gltf"),
      hdr("chips/qwantani_sunrise_puresky.hdr"), hdr("chips/qwantani_morning_puresky.hdr"), hdr("chips/kloofendal_misty_morning_puresky.hdr")]);
    const pm = new THREE.PMREMGenerator(renderer);
    const env: Record<string, THREE.Texture> = {};
    for (const [k, t] of [["sun", hSun], ["morn", hMorn], ["mist", hMist]] as [string, THREE.DataTexture][]) { t.mapping = THREE.EquirectangularReflectionMapping; env[k + "Bg"] = t; env[k] = pm.fromEquirectangular(t).texture; }
    const scene = new THREE.Scene(); const sets: Sets = {}; const props: Record<string, THREE.Object3D> = {};
    const addSet = (name: string, at: THREE.Vector3) => { const g = new THREE.Group(); g.position.copy(at); scene.add(g); sets[name] = g; return g; };

    // ================= BEACH (Sicily, dawn) =================
    const B = addSet("beach", BEACH);
    const hBeach = (x: number, z: number) => { // sea at z > 14; a gentle rise inland; the hut on a low plateau at z=-26
      let y = z < 10 ? (10 - z) * 0.03 : -(z - 10) * 0.06;
      y += 0.05 * Math.sin(x * 0.4 + z * 0.2) + 0.03 * Math.sin(x * 1.3 + z * 0.7) + 0.12 * Math.sin(x * 0.09 + 1) * cl01((6 - z) / 10);
      const hz = HUT.z - 2.5; const plat = (10 - hz) * 0.03; const dh = Math.hypot((x - HUT.x) * 0.8, z - hz); if (dh < 9) { const k = dh < 5 ? 1 : 1 - (dh - 5) / 4; y = y + (plat - y) * k * k * (3 - 2 * k); }
      return y; };
    { const geo = new THREE.PlaneGeometry(260, 260, 260, 260).rotateX(-Math.PI / 2); const pa = geo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < pa.count; i++) pa.setY(i, hBeach(pa.getX(i), pa.getZ(i))); geo.computeVertexNormals();
      const g = new THREE.Mesh(geo, pbr("coast_sand_01", 70, "#e9d2ad")); g.receiveShadow = true; B.add(g); }
    // sea
    const seaTex = seaNormal(); seaTex.wrapS = seaTex.wrapT = THREE.RepeatWrapping; seaTex.repeat.set(30, 30);
    const sea = new THREE.Mesh(new THREE.PlaneGeometry(900, 500), new THREE.MeshStandardMaterial({ color: "#2f4a55", roughness: 0.12, metalness: 0.1, normalMap: seaTex, normalScale: new THREE.Vector2(0.6, 0.6), envMapIntensity: 1.2 }));
    sea.rotation.x = -Math.PI / 2; sea.position.set(0, -0.12, 14 + 250); B.add(sea);
    const foam = new THREE.Mesh(new THREE.PlaneGeometry(300, 3), new THREE.MeshStandardMaterial({ color: "#f3f1ea", transparent: true, opacity: 0.55, roughness: 0.6, alphaMap: canvasTex(512, 64, (g) => { for (let i = 0; i < 3000; i++) { g.fillStyle = `rgba(255,255,255,${Math.random()})`; g.fillRect(Math.random() * 512, Math.random() * 64 * (0.3 + 0.7 * Math.random()), 6 + 14 * Math.random(), 2); } }, false) }));
    foam.rotation.x = -Math.PI / 2; foam.position.set(0, -0.08, 14.8); B.add(foam); props.foam = foam;
    // landing craft (LCVP) beached + more offshore
    const lcvp = () => { const g = new THREE.Group(); const hull = std("#5e6a5e", 0.8, 0.2), wood = pbr("wood_planks", 2, "#7a7466");
      const bottom = boxM(3.2, 0.5, 11, hull); bottom.position.y = 0.25; g.add(bottom);
      for (const s of [-1, 1]) { const side = boxM(0.12, 1.7, 11, hull); side.position.set(s * 1.6, 1.0, 0); g.add(side); }
      const back = boxM(3.2, 1.7, 0.15, hull); back.position.set(0, 1.0, 5.45); g.add(back);
      const deck = boxM(3.0, 0.08, 10.6, wood); deck.position.y = 0.52; g.add(deck);
      const ramp = boxM(3.0, 2.2, 0.15, hull); ramp.geometry.translate(0, 1.1, 0); ramp.position.set(0, 0.25, -5.5); ramp.rotation.x = -1.35; g.add(ramp); (g as any).ramp = ramp;
      const cockpit = boxM(1.0, 0.7, 1.1, hull); cockpit.position.set(0.9, 2.0, 4.2); g.add(cockpit);
      for (const s of [-1, 1]) { const gun = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.0, 8), std("#222", 0.5, 0.6)); gun.rotation.x = Math.PI / 2; gun.position.set(s * 1.2, 2.1, 3.6); g.add(gun); }
      shadowy(g); return g; };
    for (const [x, z, ry] of [[-14, 23, 0.12], [9.5, 24, -0.08], [-30, 28, 0.2], [24, 34, -0.15], [-4, 58, 0.0], [30, 72, 0.1]] as number[][]) { const l = lcvp(); l.position.set(x, -0.15, z); l.rotation.y = Math.PI + ry; B.add(l); }
    // ships on the horizon
    for (const [x, z, s] of [[-80, 260, 1], [-20, 300, 1.4], [60, 280, 1.1], [140, 320, 1.6], [-150, 330, 1.2]] as number[][]) { const g = new THREE.Group(); const m = std("#56606a", 0.9);
      const hull = boxM(60 * s, 7 * s, 9 * s, m); hull.position.y = 2 * s; g.add(hull); const sup = boxM(16 * s, 9 * s, 7 * s, m); sup.position.set(-4 * s, 9 * s, 0); g.add(sup);
      const fun = new THREE.Mesh(new THREE.CylinderGeometry(2 * s, 2.2 * s, 8 * s, 10), m); fun.position.set(8 * s, 11 * s, 0); g.add(fun); g.position.set(x, 0, z); B.add(g); }
    // the hut on the bluff: stone + plaster, tiled roof, door facing the beach, gun slit
    { const H = new THREE.Group(); H.position.copy(HUT); H.position.y = hBeach(HUT.x, HUT.z - 2.5) - 0.05; B.add(H); props.hut = H;
      const wall = pbr("plastered_stone_wall", 2, "#e3d6bf"); const W = 5.2, D = 4.4, Ht = 2.7, T = 0.3;
      const mk = (w: number, h: number, d: number, x: number, y: number, z: number) => { const m = boxM(w, h, d, wall); m.position.set(x, y, z); H.add(m); return m; };
      // front wall (z = 0 face) with door (1.0 x 2.0 at x=0) and slit window (at x=1.6)
      mk(1.6, Ht, T, -W / 2 + 0.8, Ht / 2, 0); mk(W / 2 - 0.5 - 0.6 - 0.9, Ht, T, 0.5 + (W / 2 - 0.5 - 1.5) / 2 + 0, Ht / 2, 0);
      mk(1.0, Ht - 2.0, T, 0, 2.0 + (Ht - 2.0) / 2, 0); // over door
      mk(0.9, 1.15, T, 1.55 + 0.0, 0.575, 0); mk(0.9, Ht - 1.55, T, 1.55, 1.55 + (Ht - 1.55) / 2, 0); mk(0.55, Ht, T, W / 2 - 0.275, Ht / 2, 0);
      mk(T, Ht, D, -W / 2, Ht / 2, -D / 2); mk(T, Ht, D, W / 2, Ht / 2, -D / 2); mk(W, Ht, T, 0, Ht / 2, -D);
      const back = mk(1.0, 0.5, T * 1.02, -1.2, 1.7, -D); back.visible = false; // small back window (light)
      const floor = boxM(W, 0.05, D, pbr("wood_planks", 2, "#8a7a62")); floor.position.set(0, 0.02, -D / 2); H.add(floor);
      const roofM = pbr("clay_roof_tiles", 2, "#d9a07a"); for (const s of [-1, 1]) { const r = boxM(W + 0.7, 0.12, D / 2 + 0.6, roofM); r.position.set(0, Ht + 0.55, -D / 2 + s * (D / 4 + 0.1)); r.rotation.x = s * 0.42; H.add(r); }
      const gable = new THREE.Shape(); gable.moveTo(-W / 2, 0); gable.lineTo(W / 2, 0); gable.lineTo(0, 0.95); gable.closePath();
      for (const z of [0, -D]) { const gm = new THREE.Mesh(new THREE.ExtrudeGeometry(gable, { depth: T, bevelEnabled: false }), wall); gm.position.set(0, Ht, z - T / 2); H.add(gm); }
      // inside: dark, a lamp-lit gun on a tripod by the slit
      const door = boxM(0.08, 2.0, 0.95, pbr("wood_planks", 1, "#6d5a44")); door.position.set(-0.5, 1.0, 0.5); door.rotation.y = 1.2; door.geometry.translate(0, 0, 0.47); door.position.set(-0.5, 1.0, 0.15); H.add(door);
      const mg = new THREE.Group(); const metal = std("#262626", 0.45, 0.7);
      const body = boxM(0.12, 0.14, 0.62, metal); mg.add(body); const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 0.95, 10), metal); barrel.rotation.x = Math.PI / 2; barrel.position.z = 0.72; mg.add(barrel);
      const jacket = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.45, 12), std("#303030", 0.5, 0.6)); jacket.rotation.x = Math.PI / 2; jacket.position.z = 0.45; mg.add(jacket);
      const mag = boxM(0.04, 0.16, 0.2, metal); mag.position.set(0.09, 0.02, 0.08); mag.rotation.z = -0.3; mg.add(mag);
      const stock = boxM(0.07, 0.12, 0.3, std("#4a3322", 0.7)); stock.position.set(0, -0.02, -0.42); mg.add(stock);
      const mount = new THREE.Group(); for (let i = 0; i < 3; i++) { const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1.15, 6), metal); const a = i * 2.1 + 0.4; leg.position.set(Math.sin(a) * 0.3, -0.5, Math.cos(a) * 0.3); leg.rotation.set(Math.cos(a) * 0.5, 0, -Math.sin(a) * 0.5); mount.add(leg); }
      mount.position.set(1.55, 1.1, -0.75); H.add(mount); mg.position.set(1.55, 1.2, -0.7); H.add(mg); props.mg = mg; props.mgMount = mount;
      const lampL = new THREE.PointLight("#ffb25a", 14, 9, 1.2); lampL.position.set(-1.2, 2.1, -3.0); H.add(lampL);
      const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 8), new THREE.MeshBasicMaterial({ color: "#ffd59a" })); lamp.position.copy(lampL.position); H.add(lamp);
      const cr = crate.scene.clone(); cr.scale.setScalar(1); cr.position.set(-1.6, 0.05, -3.4); H.add(cr);
      const am = ammo.scene.clone(); am.position.set(1.2, 0.05, -1.4); H.add(am); const am2 = ammo.scene.clone(); am2.position.set(1.0, 0.05, -1.7); am2.rotation.y = 0.6; H.add(am2);
      shadowy(H); }
    // sandbag line near the waterline + barbed wire
    for (let i = 0; i < 10; i++) { const s = sack.scene.clone(); const x = -11 + i * 2.15 + (i >= 6 ? 1.6 : 0); const z = 9.6 + 0.3 * Math.sin(i); s.position.set(x, hBeach(x, z) - 0.05, z); s.scale.setScalar(0.62); s.rotation.y = 0.05 * Math.sin(i * 3); shadowy(s); B.add(s);
      s.traverse((m: any) => { if (m.isMesh) { m.material = m.material.clone(); m.material.color.multiply(new THREE.Color("#d8caa6")); } }); }
    { const wireM = std("#3a3430", 0.6, 0.5); for (let i = 0; i < 16; i++) { const x = -20 + i * 2.6, z = -6 + 1.2 * Math.sin(i * 1.7); const y = hBeach(x, z);
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.035, 1.1, 6), std("#4a3a2a", 0.9)); post.position.set(x, y + 0.5, z); post.rotation.z = 0.1 * Math.sin(i); B.add(post);
        if (i < 15 && !(x > -3 && x < 6)) { const x2 = x + 2.6, z2 = -6 + 1.2 * Math.sin((i + 1) * 1.7), y2 = hBeach(x2, z2);
          const pts: THREE.Vector3[] = []; for (let k = 0; k <= 60; k++) { const u = k / 60; const a = u * Math.PI * 2 * 7; pts.push(new THREE.Vector3(x + (x2 - x) * u, y + 0.5 + (y2 - y) * u + 0.28 * Math.sin(a), z + (z2 - z) * u + 0.28 * Math.cos(a))); }
          const w = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 240, 0.008, 4), wireM); B.add(w); } } }
    // rocks, boulders, dune grass, debris
    { seed(11); const rk = rocks.scene, bd = boulder.scene; const grassM = std("#8b8a58", 1);
      for (let i = 0; i < 26; i++) { const x = -40 + 80 * rnd(), z = -40 + 44 * rnd(); if (Math.abs(x - 1) < 14 && z > -34) continue;
        const o = (rnd() < 0.5 ? rk : bd).clone(); const s = 0.25 + 0.5 * rnd(); o.scale.setScalar(s); o.position.set(x, hBeach(x, z) - 0.1, z); o.rotation.y = rnd() * 6; shadowy(o); B.add(o); }
      const blade = new THREE.ConeGeometry(0.04, 0.55, 3); blade.translate(0, 0.27, 0);
      const inst = new THREE.InstancedMesh(blade, grassM, 2600); const m4 = new THREE.Matrix4(); let n = 0;
      for (let i = 0; i < 2600; i++) { const x = -45 + 90 * rnd(), z = -45 + 50 * rnd(); if (z > -3 && rnd() < 0.85) continue; if (Math.abs(x - 1.5) < 2.5 && z > -24 && z < 10) continue;
        m4.compose(new THREE.Vector3(x, hBeach(x, z), z), new THREE.Quaternion().setFromEuler(new THREE.Euler((rnd() - 0.5) * 0.7, rnd() * 6, (rnd() - 0.5) * 0.7)), new THREE.Vector3(1, 0.6 + 0.9 * rnd(), 1)); inst.setMatrixAt(n++, m4); }
      inst.count = n; inst.castShadow = true; inst.receiveShadow = true; B.add(inst);
      // scattered crates and a jerrycan-ish ammo box near the boats
      for (const [x, z] of [[-6, 12], [4, 11.5], [12, 13]]) { const c = crate.scene.clone(); c.position.set(x, hBeach(x, z), z); c.rotation.y = rnd() * 3; shadowy(c); B.add(c); } }

    // ================= YARD (Pleasantville, New York) =================
    const Y = addSet("yard", YARD);
    { const lawn = plane(80, 80, pbr("leafy_grass", 26, "#b9c98a")); lawn.rotation.x = -Math.PI / 2; lawn.receiveShadow = true; Y.add(lawn);
      const house = new THREE.Group(); house.position.set(0, 0, -7); Y.add(house);
      const clap = new THREE.MeshStandardMaterial({ color: "#efebe2", roughness: 0.8, normalMap: tx("chips/tex/wood_plank_wall_nor.jpg", 3) }); const fW = 14, fH = 6;
      const front = boxM(fW, fH, 0.3, clap); front.position.set(0, fH / 2 + 0.6, 0); house.add(front);
      const found = boxM(fW + 0.2, 0.6, 0.5, pbr("plastered_stone_wall", 2, "#bdb5a8")); found.position.set(0, 0.3, 0); house.add(found);
      const roof = boxM(fW + 1.4, 0.25, 6, pbr("clay_roof_tiles", 3, "#55504c")); roof.position.set(0, fH + 1.6, -2.2); roof.rotation.x = 0.5; house.add(roof);
      const trim = std("#ffffff", 0.6), shut = std("#2f4a3a", 0.6), glass = std("#2a3640", 0.1, 0.3, { envMapIntensity: 1.5 });
      for (const [x, y] of [[-4.5, 3.0], [4.5, 3.0], [-4.5, 5.4], [4.5, 5.4], [0, 5.4]]) { const fr = boxM(1.3, 1.6, 0.12, trim); fr.position.set(x, y, 0.2); house.add(fr); const gl2 = boxM(1.1, 1.4, 0.13, glass); gl2.position.set(x, y, 0.21); house.add(gl2);
        const bar = boxM(0.05, 1.4, 0.14, trim); bar.position.set(x, y, 0.22); house.add(bar); const bar2 = boxM(1.1, 0.05, 0.14, trim); bar2.position.set(x, y, 0.22); house.add(bar2);
        for (const s of [-1, 1]) { const sh = boxM(0.5, 1.6, 0.08, shut); sh.position.set(x + s * 0.95, y, 0.2); house.add(sh); } }
      const doorF = boxM(1.3, 2.5, 0.12, trim); doorF.position.set(0, 1.85, 0.2); house.add(doorF); const doorP = boxM(1.05, 2.3, 0.14, std("#7a1f1f", 0.5)); doorP.position.set(0, 1.8, 0.22); house.add(doorP);
      const porch = boxM(4.5, 0.25, 2.4, pbr("wood_planks", 2, "#c9b9a0")); porch.position.set(0, 0.55, 1.3); house.add(porch);
      for (let i = 0; i < 3; i++) { const st = boxM(2.2, 0.18, 0.35, pbr("wood_planks", 1, "#c9b9a0")); st.position.set(0, 0.09 + i * 0.16, 2.7 - i * 0.3); house.add(st); }
      for (const x of [-2.1, 2.1]) { const col = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 2.6, 14), trim); col.position.set(x, 1.95, 2.3); house.add(col); }
      const pRoof = boxM(4.9, 0.15, 2.8, trim); pRoof.position.set(0, 3.3, 1.3); house.add(pRoof);
      // picket fence
      const fence = new THREE.Group(); for (let i = 0; i < 70; i++) { const x = -21 + i * 0.6; if (Math.abs(x) < 1.0) continue; const p = boxM(0.09, 1.0, 0.04, trim); p.position.set(x, 0.5, 6); fence.add(p);
        const tip = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.12, 4), trim); tip.position.set(x, 1.06, 6); tip.rotation.y = Math.PI / 4; fence.add(tip); }
      for (const y of [0.3, 0.75]) { const rail = boxM(42, 0.07, 0.05, trim); rail.position.set(0, y, 5.96); fence.add(rail); } Y.add(fence);
      // maple trees
      const tree = (x: number, z: number, s: number) => { const t = new THREE.Group(); const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22 * s, 0.35 * s, 4 * s, 10), std("#5a4433", 0.95)); trunk.position.y = 2 * s; t.add(trunk);
        const leafM = std("#4f7a33", 0.9); seed(Math.round(x * 13 + z)); for (let i = 0; i < 14; i++) { const b = new THREE.Mesh(new THREE.IcosahedronGeometry((0.9 + rnd() * 0.8) * s, 1), leafM.clone()); (b.material as THREE.MeshStandardMaterial).color.offsetHSL(0, 0, (rnd() - 0.5) * 0.08);
          b.position.set((rnd() - 0.5) * 3 * s, 4.2 * s + rnd() * 2.2 * s, (rnd() - 0.5) * 3 * s); t.add(b); } t.position.set(x, 0, z); shadowy(t); Y.add(t); };
      tree(-8.5, -2, 1.3); tree(9.5, 1, 1.1); tree(-15, 9, 1.2); tree(14, 12, 1.4);
      const bush = std("#3f6a2c", 0.95); for (let i = 0; i < 9; i++) { const b = new THREE.Mesh(new THREE.IcosahedronGeometry(0.6, 1), bush); b.position.set(-6.5 + i * 1.6 + (i > 3 ? 3.4 : 0), 0.4, -6.2); b.scale.y = 0.8; shadowy(b); Y.add(b); }
      shadowy(house); }

    // ================= AID TENT (inside) =================
    const T = addSet("tent", TENT);
    { const cloth = new THREE.MeshStandardMaterial({ map: canvasCloth("#6f6b4a", "#3c3a26"), roughness: 1, side: THREE.DoubleSide });
      const floor = plane(14, 14, pbr("coast_sand_01", 6, "#b9a586")); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; T.add(floor);
      for (const s of [-1, 1]) { const r = plane(9, 4.6, cloth); r.position.set(s * 2.0, 2.0, 0); r.rotation.set(0, s * Math.PI / 2, s * 0.5); r.rotation.order = "YXZ"; r.rotation.set(0, s * -Math.PI / 2, 0); r.rotateX(-0.48); T.add(r); r.receiveShadow = true; }
      const backW = plane(6, 4.3, cloth); backW.position.set(0, 2.1, -3.6); T.add(backW);
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 4.2, 8), std("#5c4a36", 0.9)); pole.position.set(0, 2.1, -3.3); T.add(pole);
      // cot (wood + canvas)
      const cot = new THREE.Group(); const wood = std("#6b5238", 0.85); for (const s of [-1, 1]) { const rail = boxM(0.06, 0.06, 2.0, wood); rail.position.set(s * 0.38, 0.5, 0); cot.add(rail); }
      for (const z of [-0.95, 0.95]) for (const s of [-1, 1]) { const leg = boxM(0.05, 0.5, 0.05, wood); leg.position.set(s * 0.38, 0.25, z); cot.add(leg); }
      const top = boxM(0.78, 0.03, 1.95, new THREE.MeshStandardMaterial({ map: canvasCloth("#7a7656", "#4a4630"), roughness: 1 })); top.position.y = 0.52; cot.add(top);
      const blanket = boxM(0.7, 0.04, 0.9, std("#5a3f3a", 1)); blanket.position.set(0, 0.555, 0.45); cot.add(blanket);
      cot.position.set(0, 0, -0.6); cot.rotation.y = Math.PI / 2; T.add(cot); props.cot = cot;
      const lanternL = new THREE.PointLight("#ffb35c", 16, 10, 1.3); lanternL.position.set(1.4, 1.9, -1.4); lanternL.castShadow = true; lanternL.shadow.mapSize.set(1024, 1024); T.add(lanternL);
      const lantern = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 0.2, 12), new THREE.MeshBasicMaterial({ color: "#ffd9a0" })); lantern.position.copy(lanternL.position); T.add(lantern);
      const box2 = crate.scene.clone(); box2.position.set(1.4, 0, -1.6); T.add(box2);
      // red cross kit
      const kit = boxM(0.4, 0.25, 0.3, std("#e8e4d8", 0.8)); kit.position.set(-1.3, 0.13, -1.0); T.add(kit);
      const rc = canvasTex(128, 128, (g) => { g.fillStyle = "#e8e4d8"; g.fillRect(0, 0, 128, 128); g.fillStyle = "#b51f1f"; g.fillRect(48, 20, 32, 88); g.fillRect(20, 48, 88, 32); });
      const rcp = plane(0.22, 0.22, new THREE.MeshStandardMaterial({ map: rc, roughness: 0.8 })); rcp.position.set(-1.3, 0.13, -0.849); T.add(rcp);
      shadowy(T); }

    // ================= CAMP (Sicily / Italy, day + dusk) =================
    const C = addSet("camp", CAMP);
    { const ground = plane(160, 160, pbr("coast_sand_01", 40, "#c8b48c")); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; C.add(ground);
      const grassP = plane(160, 160, pbr("sparse_grass", 30, "#c2b77e", { transparent: true, opacity: 0.0 })); grassP.visible = false; C.add(grassP);
      const cloth = new THREE.MeshStandardMaterial({ map: canvasCloth("#6a6646", "#3a3824"), roughness: 1, side: THREE.DoubleSide });
      const tent = (x: number, z: number, ry: number, s = 1) => { const g = new THREE.Group(); const sh = new THREE.Shape(); sh.moveTo(-2 * s, 0); sh.lineTo(2 * s, 0); sh.lineTo(0, 2.4 * s); sh.closePath();
        const body = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 4.5 * s, bevelEnabled: false }), cloth); body.position.z = -2.25 * s; g.add(body);
        const flap = new THREE.Mesh(new THREE.ShapeGeometry((() => { const f = new THREE.Shape(); f.moveTo(-0.7 * s, 0); f.lineTo(0.7 * s, 0); f.lineTo(0, 1.6 * s); f.closePath(); return f; })()), std("#1d1b12", 1)); f2(flap, 2.26 * s); g.add(flap);
        g.position.set(x, 0, z); g.rotation.y = ry; shadowy(g); C.add(g); return g; };
      const f2 = (o: THREE.Object3D, z: number) => { o.position.z = z; };
      tent(-7, -9, 0.2); tent(-1, -12, 0); tent(6, -10, -0.15); tent(12, -6, -0.5); tent(-13, -5, 0.6); tent(-4, -22, 0.1, 1.2); tent(9, -21, -0.1, 1.2);
      // flagpole + 48-star flag
      const fp = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 9, 10), std("#d8d4c8", 0.5)); fp.position.set(-2.8, 4.5, -5); C.add(fp);
      const flagTex = canvasTex(380, 200, (g) => { for (let i = 0; i < 13; i++) { g.fillStyle = i % 2 ? "#f4f2ec" : "#b22234"; g.fillRect(0, i * 200 / 13, 380, 200 / 13 + 1); }
        g.fillStyle = "#3c3b6e"; g.fillRect(0, 0, 152, 108); g.fillStyle = "#f4f2ec"; for (let r = 0; r < 6; r++) for (let c = 0; c < 8; c++) { g.beginPath(); g.arc(10 + c * 19, 9 + r * 18, 3.2, 0, 7); g.fill(); } });
      const fgeo = new THREE.PlaneGeometry(2.6, 1.37, 24, 8); const flag = new THREE.Mesh(fgeo, new THREE.MeshStandardMaterial({ map: flagTex, side: THREE.DoubleSide, roughness: 0.8 }));
      flag.position.set(-2.8 + 1.3, 8.2, -5); C.add(flag); props.flag = flag; (flag as any).base = Float32Array.from(fgeo.attributes.position.array as Float32Array);
      // a table with a crate, the medal cushion on it
      const table = new THREE.Group(); const tw = pbr("wood_planks", 1, "#a48a68"); const tt = boxM(1.6, 0.06, 0.8, tw); tt.position.y = 0.78; table.add(tt);
      for (const [x, z] of [[-0.72, -0.33], [0.72, -0.33], [-0.72, 0.33], [0.72, 0.33]]) { const l = boxM(0.06, 0.78, 0.06, tw); l.position.set(x, 0.39, z); table.add(l); }
      table.position.set(3.2, 0, -2.5); C.add(table); props.table = table;
      const cushion = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.06, 0.3, 8, 2, 8), pbr("velour_velvet", 1, "#3a2a56")); { const p = cushion.geometry.attributes.position as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) { if (p.getY(i) > 0) p.setY(i, 0.03 + 0.03 * (1 - (2 * p.getX(i) / 0.42) ** 4) * (1 - (2 * p.getZ(i) / 0.3) ** 4)); } cushion.geometry.computeVertexNormals(); }
      cushion.position.set(0, 0.84, 0); table.add(cushion); props.cushion = cushion;
      const ss = silverStar(); ss.position.set(-0.08, 0.905, 0.0); ss.rotation.x = -Math.PI / 2 + 0.12; table.add(ss); props.ssTable = ss;
      const ph = purpleHeart(); ph.position.set(0.09, 0.905, 0.0); ph.rotation.x = -Math.PI / 2 + 0.12; table.add(ph); props.phTable = ph;
      const tr = theatreRibbon(); tr.position.set(0, 0.86, 0.2); tr.rotation.x = -Math.PI / 2; table.add(tr); props.ribbonTable = tr; tr.visible = false;
      // crates, jerrycans, a jeep-ish shape far back
      seed(5); for (let i = 0; i < 9; i++) { const c = crate.scene.clone(); const x = -14 + 28 * rnd(), z = -3 - 14 * rnd(); c.position.set(x, 0, z); c.rotation.y = rnd() * 3; shadowy(c); C.add(c); }
      const bd = boulder.scene; for (let i = 0; i < 10; i++) { const o = bd.clone(); const x = -40 + 80 * rnd(), z = -30 - 20 * rnd(); o.scale.setScalar(1 + 2 * rnd()); o.position.set(x, -0.2, z); C.add(o); }
      // olive trees on the hills
      const olive = std("#6b7a4a", 0.95); for (let i = 0; i < 26; i++) { const g = new THREE.Group(); const x = -60 + 120 * rnd(), z = -28 - 40 * rnd(); const tr2 = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.25, 2, 7), std("#5a4a3a", 1)); tr2.position.y = 1; g.add(tr2);
        for (let k = 0; k < 5; k++) { const b = new THREE.Mesh(new THREE.IcosahedronGeometry(0.9 + rnd() * 0.5, 0), olive); b.position.set((rnd() - 0.5) * 1.8, 2.2 + rnd() * 0.8, (rnd() - 0.5) * 1.8); g.add(b); } g.position.set(x, 0, z); g.scale.setScalar(1 + rnd()); shadowy(g); C.add(g); }
      const hills = new THREE.Mesh(new THREE.PlaneGeometry(400, 120, 100, 30), pbr("coast_sand_01", 30, "#b8a37c")); { const p = hills.geometry.attributes.position as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, Math.max(0, (y + 60) / 120) * (8 + 6 * Math.sin(x * 0.03) + 3 * Math.sin(x * 0.09 + 1))); } hills.geometry.computeVertexNormals(); }
      hills.rotation.x = -Math.PI / 2; hills.position.set(0, -0.1, -120); C.add(hills);
      shadowy(C, true); }

    // ================= OFFICE (the letter) =================
    const O = addSet("office", OFFICE);
    { const wood = pbr("wood_planks", 1.5, "#7a5236"); const desk = boxM(2.2, 0.08, 1.1, wood); desk.position.set(0, 0.78, 0); O.add(desk);
      const body = boxM(2.1, 0.74, 1.0, pbr("wood_planks", 1, "#5e3e28")); body.position.set(0, 0.37, -0.02); O.add(body);
      const blotter = boxM(0.9, 0.01, 0.55, pbr("brown_leather", 1, "#3e5a3a")); blotter.position.set(0, 0.825, 0.12); O.add(blotter);
      const paper = (draw: (g: CanvasRenderingContext2D) => void, w: number, h: number) => new THREE.Mesh(new THREE.BoxGeometry(w, 0.002, h), new THREE.MeshStandardMaterial({ map: canvasTex(860, Math.round(860 * h / w), draw), roughness: 0.9 }));
      const typed = (g: CanvasRenderingContext2D, y0: number, lines: number, W: number) => { g.fillStyle = "#3a3a3a"; g.globalAlpha = 0.75; seed(3); for (let i = 0; i < lines; i++) { let x = 80; const y = y0 + i * 30; while (x < W - 80 - 40) { const wl = 20 + rnd() * 70; g.fillRect(x, y, wl, 9); x += wl + 12; if (rnd() < 0.08 && i % 5 === 4) break; } } g.globalAlpha = 1; };
      const letter = paper((g) => { g.fillStyle = "#f3eedf"; g.fillRect(0, 0, 860, 1110); g.fillStyle = "#4a1f5c"; g.font = "bold 40px 'Courier New', monospace"; g.textAlign = "center";
        g.fillText("MILITARY ORDER OF THE", 430, 110); g.fillText("PURPLE HEART", 430, 160); g.fillStyle = "#5b2a7a"; g.beginPath(); g.moveTo(430, 230); g.bezierCurveTo(390, 200, 380, 175, 410, 170); g.bezierCurveTo(425, 168, 430, 180, 430, 185); g.bezierCurveTo(430, 180, 435, 168, 450, 170); g.bezierCurveTo(480, 175, 470, 200, 430, 230); g.fill();
        g.fillStyle = "#2a2a2a"; g.font = "28px 'Courier New', monospace"; g.textAlign = "left"; g.fillText("To the President,", 80, 320); g.fillText("The White House", 80, 355); typed(g, 420, 16, 860);
        g.font = "28px 'Courier New', monospace"; g.fillStyle = "#2a2a2a"; }, 0.43, 0.555);
      letter.position.set(0.05, 0.832, 0.1); letter.rotation.y = 0.06; O.add(letter); props.letter = letter;
      const env2 = paper((g) => { g.fillStyle = "#e9dfc6"; g.fillRect(0, 0, 860, 430); g.fillStyle = "#222"; g.font = "bold 44px 'Courier New', monospace"; g.textAlign = "left";
        g.fillText("THE PRESIDENT", 300, 220); g.fillText("THE WHITE HOUSE", 300, 275); g.fillText("WASHINGTON, D.C.", 300, 330); g.fillStyle = "#8a2a2a"; g.fillRect(700, 40, 110, 130); g.fillStyle = "#e9dfc6"; g.fillRect(712, 52, 86, 106); g.fillStyle = "#8a2a2a"; g.font = "bold 30px serif"; g.fillText("3¢", 730, 120); }, 0.4, 0.2);
      env2.position.set(-0.55, 0.828, 0.25); env2.rotation.y = -0.18; O.add(env2); props.envelope = env2;
      // desk lamp + pen + inkwell
      const brass = std("#b08a42", 0.3, 1); const base = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.04, 20), brass); base.position.set(0.75, 0.84, -0.2); O.add(base);
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.5, 8), brass); arm.position.set(0.75, 1.08, -0.2); O.add(arm);
      const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.16, 0.16, 20, 1, true), std("#1f4a2e", 0.4, 0.2, { side: THREE.DoubleSide })); shade.position.set(0.68, 1.34, -0.12); shade.rotation.z = 0.6; O.add(shade);
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.04, 12, 8), new THREE.MeshBasicMaterial({ color: "#fff1c4" })); bulb.position.set(0.66, 1.31, -0.1); O.add(bulb);
      const lampL = new THREE.SpotLight("#ffd7a0", 5, 4, 0.9, 0.6, 1.2); lampL.position.set(0.66, 1.31, -0.1); lampL.target.position.set(0.1, 0.8, 0.15); lampL.castShadow = true; lampL.shadow.mapSize.set(1024, 1024); O.add(lampL); O.add(lampL.target);
      const pen = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.008, 0.15, 10), std("#111", 0.3, 0.4)); pen.rotation.set(Math.PI / 2, 0, 0.9); pen.position.set(0.38, 0.834, 0.25); O.add(pen);
      const ink = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.06, 16), std("#1b2430", 0.05, 0.2, { transparent: true, opacity: 0.85 })); ink.position.set(0.55, 0.86, -0.05); O.add(ink);
      // back wall with window + blinds; floor
      const wall = boxM(8, 4, 0.2, pbr("white_plaster_rough_01", 2, "#d9d2c0")); wall.position.set(0, 2, -1.6); O.add(wall);
      const win = boxM(1.6, 1.6, 0.05, new THREE.MeshBasicMaterial({ color: "#cfe0ee" })); win.position.set(-0.9, 1.9, -1.48); O.add(win);
      for (let i = 0; i < 16; i++) { const sl = boxM(1.62, 0.05, 0.02, std("#efe7d4", 0.7)); sl.position.set(-0.9, 1.15 + i * 0.1, -1.44); sl.rotation.x = 0.5; O.add(sl); }
      const fl = plane(12, 12, pbr("wood_planks", 5, "#6a4a32")); fl.rotation.x = -Math.PI / 2; O.add(fl);
      const winL = new THREE.DirectionalLight("#cfe0ff", 1.4); winL.position.set(-0.9, 2.4, -1.0); winL.target.position.set(0, 0.8, 0.3); O.add(winL); O.add(winL.target);
      shadowy(O); }

    // ================= VILLA (Casablanca, night) =================
    const V = addSet("villa", VILLA);
    { const plaster = pbr("white_plaster_rough_01", 3, "#efe6d6"); const g0 = plane(60, 60, pbr("coast_sand_01", 14, "#c9b08a")); g0.rotation.x = -Math.PI / 2; V.add(g0);
      const tiles = plane(8, 5, pbr("clay_roof_tiles", 4, "#b97a55")); tiles.rotation.x = -Math.PI / 2; tiles.position.set(0, 0.01, 1.5); V.add(tiles);
      const W = 16, Ht = 6.5; // facade with an arched door + two windows
      const sh = new THREE.Shape(); sh.moveTo(-W / 2, 0); sh.lineTo(W / 2, 0); sh.lineTo(W / 2, Ht); sh.lineTo(-W / 2, Ht); sh.closePath();
      const door = new THREE.Path(); door.moveTo(-0.9, 0); door.lineTo(0.9, 0); door.lineTo(0.9, 2.2); door.absarc(0, 2.2, 0.9, 0, Math.PI, false); door.lineTo(-0.9, 0); sh.holes.push(door);
      for (const x of [-4.5, 4.5]) { const w = new THREE.Path(); w.moveTo(x - 0.7, 1.4); w.lineTo(x + 0.7, 1.4); w.lineTo(x + 0.7, 2.9); w.absarc(x, 2.9, 0.7, 0, Math.PI, false); w.lineTo(x - 0.7, 1.4); sh.holes.push(w); }
      const fac = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.5, bevelEnabled: false }), plaster); fac.position.z = -0.5; V.add(fac);
      const inner = boxM(W, Ht, 0.1, new THREE.MeshStandardMaterial({ color: "#2a1a0c", emissive: "#ffae55", emissiveIntensity: 0.0 })); inner.position.set(0, Ht / 2, -3); V.add(inner);
      for (const x of [-4.5, 4.5]) { const glow = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 2.4), new THREE.MeshBasicMaterial({ color: "#ffc27a" })); glow.position.set(x, 2.5, -0.45); V.add(glow);
        for (let i = 0; i < 3; i++) { const bar = boxM(0.04, 2.3, 0.04, std("#1c1c1c", 0.5, 0.6)); bar.position.set(x - 0.35 + i * 0.35, 2.5, -0.05); V.add(bar); } }
      const doorD = boxM(1.8, 3.1, 0.1, pbr("wood_planks", 1, "#5a3c26")); doorD.position.set(0, 1.55, -0.7); V.add(doorD);
      const roofL = boxM(W + 1, 0.4, 1, plaster); roofL.position.set(0, Ht, 0.1); V.add(roofL);
      const warm = new THREE.PointLight("#ffb062", 6, 9, 1.6); warm.position.set(1.6, 2.6, 0.8); warm.castShadow = true; warm.shadow.mapSize.set(1024, 1024); V.add(warm);
      const lantern = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.32, 8), new THREE.MeshBasicMaterial({ color: "#ffd08a" })); lantern.position.set(1.6, 2.6, 0.05); V.add(lantern);
      // flags (US and UK) on poles by the door
      const ukTex = canvasTex(400, 200, (g) => { g.fillStyle = "#012169"; g.fillRect(0, 0, 400, 200); g.strokeStyle = "#fff"; g.lineWidth = 40; g.beginPath(); g.moveTo(0, 0); g.lineTo(400, 200); g.moveTo(400, 0); g.lineTo(0, 200); g.stroke();
        g.strokeStyle = "#c8102e"; g.lineWidth = 13; g.beginPath(); g.moveTo(0, 0); g.lineTo(400, 200); g.moveTo(400, 0); g.lineTo(0, 200); g.stroke(); g.fillStyle = "#fff"; g.fillRect(170, 0, 60, 200); g.fillRect(0, 70, 400, 60); g.fillStyle = "#c8102e"; g.fillRect(182, 0, 36, 200); g.fillRect(0, 82, 400, 36); });
      const usTex = (props.flag as any).material.map as THREE.Texture;
      for (const [x, t] of [[-2.2, usTex], [2.2, ukTex]] as [number, THREE.Texture][]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 4.5, 8), std("#ddd", 0.4)); p.position.set(x, 2.25, 0.3); V.add(p);
        const f = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 0.68, 12, 4), new THREE.MeshStandardMaterial({ map: t, side: THREE.DoubleSide, roughness: 0.8 })); f.position.set(x + (x < 0 ? -0.65 : 0.65), 4.1, 0.3); V.add(f); }
      // palms
      const palm = (x: number, z: number, s: number, lean: number) => { const g = new THREE.Group(); const trunkM = std("#7a6448", 1); let p = new THREE.Vector3();
        for (let i = 0; i < 12; i++) { const seg = new THREE.Mesh(new THREE.CylinderGeometry(0.17 * s, 0.2 * s, 0.6 * s, 9), trunkM); const np = p.clone().add(new THREE.Vector3(lean * 0.04 * i * s, 0.58 * s, 0)); seg.position.copy(p.clone().add(np).multiplyScalar(0.5)); seg.rotation.z = -lean * 0.07 * i; g.add(seg); p = np; }
        const leafM = std("#3f5f2a", 0.9, 0, { side: THREE.DoubleSide }); for (let k = 0; k < 9; k++) { const lg = new THREE.PlaneGeometry(0.5 * s, 3.2 * s, 1, 10); const lp = lg.attributes.position as THREE.BufferAttribute;
          for (let i = 0; i < lp.count; i++) { const y = lp.getY(i) + 1.6 * s; lp.setY(i, y); lp.setZ(i, -0.12 * y * y / s); lp.setX(i, lp.getX(i) * (1 - y / (3.4 * s))); } lg.computeVertexNormals();
          const leaf = new THREE.Mesh(lg, leafM); leaf.position.copy(p); leaf.rotation.set(-1.0, k * 0.7, 0, "YXZ"); g.add(leaf); }
        g.position.set(x, 0, z); shadowy(g); V.add(g); };
      palm(-6.5, 2.5, 1.2, 1); palm(6.8, 3.2, 1.1, -1); palm(-11, 6, 1.4, 0.5); palm(11, 7, 1.3, -0.6);
      for (const x of [-1.6, 3.4]) { const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.25, 0.6, 14), pbr("clay_roof_tiles", 1, "#b8653c")); pot.position.set(x, 0.3, 0.4); V.add(pot);
        const pl = new THREE.Mesh(new THREE.IcosahedronGeometry(0.4, 1), std("#3d5a2a", 0.9)); pl.position.set(x, 0.8, 0.4); V.add(pl); }
      shadowy(V); }

    // ---------- people
    const SK = ["#c48a60", "#b07a52", "#d39a72", "#9c6a46", "#c89270"], HR = ["#2a1a10", "#4a3018", "#1a1410", "#6a4a28", "#2e2014"];
    const us = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => soldier(adv, "us", SK[i % 5], HR[(i + 2) % 5]));
    const it = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => soldier(adv, "it", SK[(i + 3) % 5], HR[i % 5]));
    const gen = soldier(cas, "gen", "#c99470", "#8a8a8a"); const mp = soldier(adv, "mp", "#c48a60", "#2a1a10");
    for (const a of [...us, ...it, gen, mp]) scene.add(a.root);
    // rifles for the US soldiers (in the right hand)
    const rif = normalise(rifle.scene, 1.15); us.forEach((a, i) => { if (i > 5) return; const r = rif.clone(); const w = a.bones["Wrist.R"]; pose(a, "Idle", 0);
      const p = w.getWorldPosition(new THREE.Vector3()); r.position.copy(p).add(new THREE.Vector3(0, -0.02, 0)); r.rotation.set(0, Math.PI / 2, 0); a.root.add(r); a.root.updateMatrixWorld(true); w.attach(r); (a as any).rifle = r; shadowy(r); });
    const dog = mkDog(dg); scene.add(dog.root); scene.add(dog.ball);
    const ss2 = silverStar(), ph2 = purpleHeart(); ss2.scale.setScalar(1.3); ph2.scale.setScalar(1.3); ss2.position.x = -0.055; ph2.position.x = 0.055; dog.medals.add(ss2, ph2);
    const tr2 = theatreRibbon(); tr2.scale.setScalar(0.32); dog.ribbon.add(tr2); (dog as any).ribbonStars = (tr2 as any).stars;

    // ---------- lights
    const hemi = new THREE.HemisphereLight("#cfd8e6", "#6a5a44", 0.9); scene.add(hemi);
    const sun = new THREE.DirectionalLight("#ffd2a0", 3.0); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096);
    const sc = sun.shadow.camera as THREE.OrthographicCamera; sc.left = -18; sc.right = 18; sc.top = 18; sc.bottom = -18; sc.near = 1; sc.far = 200; sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03;
    scene.add(sun); scene.add(sun.target); const fill = new THREE.DirectionalLight("#b9c8e8", 0.8); scene.add(fill);

    // ---------- fx
    const ft = flashTex(), st = softTex(), dt = softTex("rgba(225,205,170,0.75)", "rgba(200,180,150,0.3)");
    const flashes = [0, 1, 2].map(() => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: ft, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); scene.add(s); return s; });
    const puffs = Array.from({ length: 14 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: dt, transparent: true, depthWrite: false })); scene.add(s); return s; });
    const smokes = Array.from({ length: 36 }, (_, i) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: st, transparent: true, depthWrite: false, color: i % 3 ? "#8d8a86" : "#5d5a58" })); s.userData = { x: [-30, 22, -8, 40][i % 4] + (i % 5) * 1.2, z: [-35, -40, -55, -30][i % 4] - (i % 5), ph: i * 0.37 }; scene.add(s); return s; });
    const cigar = Array.from({ length: 10 }, (_, i) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: st, transparent: true, depthWrite: false, color: "#c9c3ba" })); s.userData.ph = i / 10; scene.add(s); return s; });
    const dg2 = new THREE.BufferGeometry(); const dp: number[] = []; seed(99); for (let i = 0; i < 1500; i++) dp.push((rnd() - 0.5) * 30, rnd() * 6, (rnd() - 0.5) * 30);
    dg2.setAttribute("position", new THREE.Float32BufferAttribute(dp, 3));
    const dust = new THREE.Points(dg2, new THREE.PointsMaterial({ color: "#fff1d6", size: 0.03, transparent: true, opacity: 0.5, depthWrite: false })); scene.add(dust);
    await Promise.all(PENDING);
    // upload everything once so the first frame of each shot is complete
    renderer.compile(scene, new THREE.PerspectiveCamera());
    return { scene, sets, dog, people: { us, it, gen, mp }, env, sun, hemi, fill, fx: { flashes, puffs, smokes, dust, sea, seaTex, cigar }, props, hBeach };
  })();
  return WORLD;
}
