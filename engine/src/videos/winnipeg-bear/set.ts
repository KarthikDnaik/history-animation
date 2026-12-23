// Common types for the sets, the cast (one global copy of every actor, moved into the scene that needs it) and scene light helpers.
import * as THREE from "three";
import { RGBELoader } from "three/examples/jsm/loaders/RGBELoader.js";
import { V, pbr, makePerson, makeBear, hats, skirt, attach, mesh, Person, Bear, PersonPose, BearPose, Puff, puffPool, contact, tex, canvasTex, rng } from "./kit";

export type Frame = { cam: THREE.Vector3; look: THREE.Vector3; fov: number; people?: PersonPose[]; bears?: BearPose[]; focus?: number; ap?: number; track?: number; roll?: number; puffs?: Puff[]; rope?: { hand: string; h: "L" | "R"; slack?: number }[]; after?: (S: SetT) => void; sb?: number; exp?: number; grade?: [number, number, number]; tint?: number; shake?: number; sunK?: number; still?: boolean };
export type SetT = { scene: THREE.Scene; sun: THREE.DirectionalLight; sunDir: THREE.Vector3; rim: string; rimK?: number; shots: Record<string, (lt: number, u: number, t: number) => Frame>; tick?: (t: number, F: Frame, shot: string) => void; puffs: ReturnType<typeof puffPool>; exp?: number };
export type Cast = { p: Record<string, Person>; bear: Bear; bear2: Bear; blobs: THREE.Mesh[]; ropeM: THREE.Material };
let HDR: Promise<THREE.DataTexture> | null = null; let HB: (u: string) => string = (u) => u;
export const setHdrBase = (f: (u: string) => string) => { HB = f; };
export const hdr = () => (HDR ??= new RGBELoader().loadAsync(HB("chips/qwantani_morning_puresky.hdr")).then((t) => { t.mapping = THREE.EquirectangularReflectionMapping; return t; }));
export const mkSun = (scene: THREE.Scene, color: string, k: number, size = 2048) => { const s = new THREE.DirectionalLight(color, k); s.castShadow = true; s.shadow.mapSize.set(size, size); s.shadow.bias = -0.0004; s.shadow.normalBias = 0.025; const c = s.shadow.camera as THREE.OrthographicCamera; c.near = 1; c.far = 140; scene.add(s, s.target); return s; };

let CAST: Promise<Cast> | null = null;
export const cast = () => (CAST ??= (async () => {
  const L: [string, string][] = [["harry", "harry"], ["sgt", "sgt"], ["trapper", "trapper"], ["priv1", "priv1"], ["priv2", "priv2"], ["priv3", "priv1"], ["priv4", "priv2"], ["priv5", "priv1"], ["priv6", "priv2"], ["sgt2", "sgt"], ["robin", "robin"], ["boy2", "boy2"], ["girl1", "girl1"], ["girl2", "girl2"], ["lady1", "lady1"], ["lady2", "lady2"], ["gent1", "gent1"], ["gent2", "gent2"], ["gent3", "gent3"]];
  const p: Record<string, Person> = {}; for (const [id, m] of L) p[id] = await makePerson(m, id);
  const [felt, wool, straw, tweed] = await Promise.all([pbr("poly_wool_herringbone", 2, 1, "#4a4642"), pbr("poly_wool_herringbone", 6, 3, "#8c8478"), pbr("hess", 3, 1, "#e6d6a4"), pbr("poly_wool_herringbone", 3, 2, "#a8987c")]);
  const band = new THREE.MeshStandardMaterial({ color: "#1c1a22", roughness: 0.6 }), red = new THREE.MeshStandardMaterial({ color: "#7c2430", roughness: 0.7 });
  const H = hats(felt, band), HS = hats(straw, red), HT = hats(tweed, band);
  // hat height: the top of each skull, measured on the model
  const skull = (q: Person) => { q.root.position.set(0, 0, 0); q.root.rotation.set(0, 0, 0); q.root.scale.setScalar(1); q.root.updateMatrixWorld(true); return new THREE.Box3().setFromObject(q.root, true).max.y; };
  const hat = (id: string, o: THREE.Object3D, dy: number, dz = 0.02, s = 1, rx = -0.08) => { const y = skull(p[id]); o.scale.multiplyScalar(s); attach(p[id], "Head", o, V(0, y + dy, dz), new THREE.Euler(rx, 0, 0)); };
  hat("gent1", H.bowler(), -0.095, 0.0); hat("gent2", HS.boater(), -0.062, 0.0); hat("gent3", HT.flat(), -0.06, 0.0, 1); hat("lady1", hats(wool, red).wide(), -0.075, -0.01, 0.98); hat("lady2", HS.wide(), -0.075, -0.01, 0.98); hat("boy2", HT.flat(), -0.055, 0.0, 0.9); hat("girl2", HS.boater(), -0.06, -0.01, 0.92);
  // ankle-length skirts of 1914-1925 hang from the hips
  const navy = await pbr("poly_wool_herringbone", 5, 3, "#3c4256"), brown = await pbr("poly_wool_herringbone", 5, 3, "#6a5444"), cream = await pbr("poly_wool_herringbone", 4, 2, "#e8dcc6"), blue = await pbr("poly_wool_herringbone", 4, 2, "#5d7898");
  for (const [m] of [[navy], [brown], [cream], [blue]] as THREE.MeshStandardMaterial[][]) m.side = THREE.DoubleSide;
  attach(p.lady1, "Pelvis", skirt(navy, 0.93, 0.165, 0.33), V(0, 1.06, 0.0)); attach(p.lady2, "Pelvis", skirt(brown, 0.93, 0.165, 0.33), V(0, 1.06, 0.0)); attach(p.girl1, "Pelvis", skirt(blue, 0.42, 0.135, 0.27, 18), V(0, 0.86, 0)); attach(p.girl2, "Pelvis", skirt(cream, 0.42, 0.135, 0.27, 18), V(0, 0.86, 0));
  const bear = await makeBear(12), bear2 = await makeBear(8); const blobs = Array.from({ length: 16 }, contact); const rt = await tex("tex/hess_d.jpg", 8, 1, true);
  return { p, bear, bear2, blobs, ropeM: new THREE.MeshStandardMaterial({ map: rt, color: "#c8a878", roughness: 1 }) };
})());
export const banknote = () => { const t = canvasTex(256, 128, (g) => { g.fillStyle = "#cfd2b4"; g.fillRect(0, 0, 256, 128); g.strokeStyle = "#3f6248"; g.lineWidth = 7; g.strokeRect(9, 9, 238, 110); g.lineWidth = 1.5; for (let i = 0; i < 16; i++) g.strokeRect(16 + i * 1.6, 16 + i * 1.6, 224 - i * 3.2, 96 - i * 3.2); g.fillStyle = "#35543e"; g.font = "700 46px Georgia"; g.textAlign = "center"; g.textBaseline = "middle"; g.beginPath(); g.ellipse(128, 64, 42, 34, 0, 0, 7); g.fillStyle = "#dfe0c8"; g.fill(); g.fillStyle = "#35543e"; g.fillText("10", 128, 66); g.font = "700 20px Georgia"; for (const [x, y] of [[32, 30], [224, 30], [32, 98], [224, 98]]) g.fillText("10", x, y); }); const g = new THREE.Group(); const m = new THREE.MeshStandardMaterial({ map: t, side: THREE.DoubleSide, roughness: 0.85 }); for (let i = 0; i < 2; i++) { const pg = new THREE.PlaneGeometry(0.17, 0.08, 10, 3); const a = pg.attributes.position as THREE.BufferAttribute; for (let k = 0; k < a.count; k++) a.setZ(k, 0.018 * Math.sin((a.getX(k) + i * 0.02) * 26)); pg.computeVertexNormals(); const q = mesh(pg, m); q.rotation.z = 0.22 * (i - 0.5); q.position.z = i * 0.006; g.add(q); } return g; };
export const hill = (r: () => number, w: number, h: number, n = 60) => { const s = new THREE.Shape(); s.moveTo(-w / 2, -5); const a = Array.from({ length: 6 }, () => [r() * 6.28, 1 + r() * 5, r()] as number[]); for (let i = 0; i <= n; i++) { const u = i / n; let y = 0; a.forEach(([p, f, k], j) => { y += (k * Math.sin(p + f * (j + 1) * u * 2)) / (j + 1); }); s.lineTo(-w / 2 + w * u, h * (0.6 + 0.25 * y)); } s.lineTo(w / 2, -5); return new THREE.ShapeGeometry(s); };
export { rng };
