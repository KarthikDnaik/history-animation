// Blocky "brick-game" avatars (classic six-part build: rounded cylinder head with a painted face decal, 2x2x1 torso,
// 1x2x1 arms and legs on shoulder/hip pivots) plus a blocky tuxedo cat and blocky rats. Real 3D meshes, posed per frame.
// Original designs: generic block-avatar style, no game logos or branded items.
import * as THREE from "three";
import { lam } from "./build";
import { ctex } from "./paint";

export const U = 0.33; // one stud: the avatar stands 5.2 studs = 1.72 m
const C = (col: string) => lam("rb" + col, () => ({ color: col }));
const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);
/** classic head: a cylinder with rounded top/bottom edges (lathe profile) */
const HEAD = (() => {
  const r = 0.62 * U, h = 1.18 * U, e = 0.18 * U, pts: THREE.Vector2[] = [new THREE.Vector2(0, -h / 2)];
  for (let k = 0; k <= 6; k++) { const a = -Math.PI / 2 + (k / 6) * (Math.PI / 2); pts.push(new THREE.Vector2(r - e + e * Math.cos(a), -h / 2 + e + e * Math.sin(a))); }
  for (let k = 0; k <= 6; k++) { const a = (k / 6) * (Math.PI / 2); pts.push(new THREE.Vector2(r - e + e * Math.cos(a), h / 2 - e + e * Math.sin(a))); }
  pts.push(new THREE.Vector2(0, h / 2));
  return new THREE.LatheGeometry(pts, 28);
})();

export type RFace = "smile" | "grin" | "shock" | "sad" | "worry" | "determined" | "sleep" | "laugh" | "flat";
const faceTex = (f: RFace) => ctex("rface" + f, 256, 256, (g) => {
  g.clearRect(0, 0, 256, 256); g.fillStyle = "#141414"; g.strokeStyle = "#141414"; g.lineCap = "round";
  const eye = (x: number, y: number, rx: number, ry: number) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 6.3); g.fill(); };
  if (f === "sleep") { g.lineWidth = 9; for (const x of [88, 168]) { g.beginPath(); g.arc(x, 104, 18, 0.2, Math.PI - 0.2); g.stroke(); } }
  else if (f === "laugh") { g.lineWidth = 9; for (const x of [88, 168]) { g.beginPath(); g.arc(x, 112, 18, Math.PI + 0.3, -0.3); g.stroke(); } }
  else if (f === "flat") { g.lineWidth = 9; for (const x of [88, 168]) { g.beginPath(); g.moveTo(x - 18, 104); g.lineTo(x + 18, 104); g.stroke(); } }
  else { const big = f === "shock"; eye(88, 100, big ? 16 : 12, big ? 22 : 18); eye(168, 100, big ? 16 : 12, big ? 22 : 18); }
  g.lineWidth = 8;
  if (f === "determined") { g.beginPath(); g.moveTo(66, 70); g.lineTo(108, 82); g.moveTo(190, 70); g.lineTo(148, 82); g.stroke(); }
  if (f === "worry" || f === "sad") { g.beginPath(); g.moveTo(66, 80); g.lineTo(106, 68); g.moveTo(190, 80); g.lineTo(150, 68); g.stroke(); }
  g.lineWidth = 9;
  if (f === "smile" || f === "determined") { g.beginPath(); g.arc(128, 132, 44, 0.35, Math.PI - 0.35); g.stroke(); }
  else if (f === "grin" || f === "laugh") { g.beginPath(); g.moveTo(80, 150); g.quadraticCurveTo(128, 222, 176, 150); g.closePath(); g.fill(); g.fillStyle = "#ffffff"; g.fillRect(96, 152, 64, 12); }
  else if (f === "shock") { g.beginPath(); g.ellipse(128, 176, 18, 24, 0, 0, 6.3); g.fill(); }
  else if (f === "sad") { g.beginPath(); g.arc(128, 196, 40, Math.PI + 0.5, -0.5); g.stroke(); }
  else if (f === "worry") { g.beginPath(); g.moveTo(92, 180); g.quadraticCurveTo(110, 166, 128, 180); g.quadraticCurveTo(146, 194, 164, 180); g.stroke(); }
  else if (f === "sleep" || f === "flat") { g.beginPath(); g.moveTo(104, 176); g.lineTo(152, 176); g.stroke(); }
});
const faceMat = new Map<RFace, THREE.Material>();
const FM = (f: RFace) => { let m = faceMat.get(f); if (!m) { m = new THREE.MeshBasicMaterial({ map: faceTex(f), transparent: true, depthWrite: false }); faceMat.set(f, m); } return m; };

export type RShirt = "sailor" | "officer" | "admiral" | "plain";
const shirtTex = (kind: RShirt, col: string) => ctex("rshirt" + kind + col, 256, 256, (g) => {
  g.fillStyle = col; g.fillRect(0, 0, 256, 256);
  if (kind === "sailor") {
    g.fillStyle = "#f4f4f0"; g.beginPath(); g.moveTo(60, 0); g.lineTo(128, 110); g.lineTo(196, 0); g.closePath(); g.fill();
    g.fillStyle = col; g.beginPath(); g.moveTo(84, 0); g.lineTo(128, 78); g.lineTo(172, 0); g.closePath(); g.fill();
    g.fillStyle = "#151515"; g.beginPath(); g.moveTo(104, 96); g.lineTo(152, 96); g.lineTo(128, 150); g.closePath(); g.fill();
  } else if (kind === "officer" || kind === "admiral") {
    g.fillStyle = "#f4f4f0"; g.beginPath(); g.moveTo(96, 0); g.lineTo(128, 70); g.lineTo(160, 0); g.closePath(); g.fill();
    g.fillStyle = "#151515"; g.fillRect(122, 10, 12, 60);
    g.fillStyle = "#e8c04a"; for (const y of [110, 160, 210]) for (const x of [100, 156]) { g.beginPath(); g.arc(x, y, 8, 0, 6.3); g.fill(); }
    if (kind === "admiral") { g.fillStyle = "#c0353a"; g.fillRect(40, 96, 40, 10); g.fillStyle = "#2a6aaa"; g.fillRect(40, 108, 40, 10); g.fillStyle = "#e8c04a"; g.fillRect(40, 120, 40, 10); }
  }
  g.fillStyle = "rgba(0,0,0,0.25)"; g.fillRect(0, 226, 256, 30);
});

export type RLook = { shirt: string; pants: string; skin?: string; kind?: RShirt; hat?: "sailor" | "officer" | "none" | "german" | "chef" | "bowler" | "rail" | "tophat" | "bonnet"; beard?: string; hair?: string; pegs?: boolean; tash?: string };
export type RPose = { walk?: number; stride?: number; armL?: number; armR?: number; armLz?: number; armRz?: number; legL?: number; legR?: number;
  face?: RFace; head?: number; tilt?: number; sit?: boolean; lift?: number; lean?: number };

/** one avatar = a group you place in the world; pose() sets limb angles and the face each frame */
export class Avatar {
  g = new THREE.Group(); hips = new THREE.Group(); head = new THREE.Group(); face: THREE.Mesh;
  arms: THREE.Group[] = []; legs: THREE.Group[] = [];
  constructor(look: RLook) {
    const skin = look.skin ?? "#f2c879", kind = look.kind ?? "plain";
    this.g.add(this.hips); this.hips.position.y = 2 * U;
    const torso = new THREE.Mesh(box(2 * U, 2 * U, 1 * U), [C(look.shirt), C(look.shirt), C(look.shirt), C(look.shirt), lam("rbs" + kind + look.shirt, () => ({ map: shirtTex(kind, look.shirt) })), C(look.shirt)]);
    torso.position.y = 1 * U; this.hips.add(torso);
    this.head.position.y = 2.62 * U; this.hips.add(this.head);
    this.head.add(new THREE.Mesh(HEAD, C(skin)));
    this.face = new THREE.Mesh(new THREE.PlaneGeometry(1.0 * U, 1.0 * U), FM("smile")); this.face.position.set(0, -0.02 * U, 0.625 * U); this.face.renderOrder = 2; this.head.add(this.face);
    if (look.hair) { const h = new THREE.Mesh(new THREE.CylinderGeometry(0.64 * U, 0.64 * U, 0.35 * U, 28, 1, false, Math.PI * 0.75, Math.PI * 1.5), C(look.hair)); h.position.y = 0.45 * U; this.head.add(h); }
    if (look.hat === "sailor") {
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.7 * U, 0.6 * U, 0.3 * U, 28), C("#f4f4f0")); cap.position.y = 0.66 * U; this.head.add(cap);
      const band = new THREE.Mesh(new THREE.CylinderGeometry(0.64 * U, 0.64 * U, 0.12 * U, 28), C("#1c2440")); band.position.y = 0.52 * U; this.head.add(band);
    } else if (look.hat === "officer") {
      const top = new THREE.Mesh(new THREE.CylinderGeometry(0.78 * U, 0.66 * U, 0.3 * U, 28), C("#f4f4f0")); top.position.y = 0.7 * U; this.head.add(top);
      const band = new THREE.Mesh(new THREE.CylinderGeometry(0.66 * U, 0.66 * U, 0.2 * U, 28), C("#151a2a")); band.position.y = 0.5 * U; this.head.add(band);
      const peak = new THREE.Mesh(box(0.9 * U, 0.06 * U, 0.4 * U), C("#151515")); peak.position.set(0, 0.42 * U, 0.68 * U); peak.rotation.x = 0.25; this.head.add(peak);
      const badge = new THREE.Mesh(box(0.22 * U, 0.18 * U, 0.04 * U), C("#e8c04a")); badge.position.set(0, 0.52 * U, 0.67 * U); this.head.add(badge);
    }
    else if (look.hat === "german") { // dark round cap with a band and two short ribbons behind
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.66 * U, 0.63 * U, 0.34 * U, 28), C("#14182a")); cap.position.y = 0.62 * U; this.head.add(cap);
      const band = new THREE.Mesh(new THREE.CylinderGeometry(0.645 * U, 0.645 * U, 0.1 * U, 28), C("#e8c04a")); band.position.y = 0.5 * U; this.head.add(band);
      for (const s of [-1, 1]) { const r = new THREE.Mesh(box(0.14 * U, 0.6 * U, 0.03 * U), C("#14182a")); r.position.set(0.12 * U * s, 0.25 * U, -0.64 * U); r.rotation.z = 0.15 * s; this.head.add(r); }
    } else if (look.hat === "chef") {
      const t = new THREE.Mesh(new THREE.CylinderGeometry(0.72 * U, 0.6 * U, 0.8 * U, 24), C("#fbfbf6")); t.position.y = 0.95 * U; this.head.add(t);
      const p = new THREE.Mesh(new THREE.SphereGeometry(0.75 * U, 20, 12), C("#fbfbf6")); p.position.y = 1.4 * U; p.scale.y = 0.55; this.head.add(p);
    } else if (look.hat === "bowler") {
      const t = new THREE.Mesh(new THREE.SphereGeometry(0.6 * U, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), C("#2a2420")); t.position.y = 0.5 * U; this.head.add(t);
      const br = new THREE.Mesh(new THREE.CylinderGeometry(0.9 * U, 0.9 * U, 0.05 * U, 24), C("#2a2420")); br.position.y = 0.5 * U; this.head.add(br);
    }
    else if (look.hat === "rail") { // railway cap: dark blue crown, black peak, brass badge
      const top = new THREE.Mesh(new THREE.CylinderGeometry(0.7 * U, 0.65 * U, 0.34 * U, 28), C("#1a2a4a")); top.position.y = 0.66 * U; this.head.add(top);
      const peak = new THREE.Mesh(box(0.9 * U, 0.06 * U, 0.4 * U), C("#121212")); peak.position.set(0, 0.48 * U, 0.66 * U); peak.rotation.x = 0.2; this.head.add(peak);
      const badge = new THREE.Mesh(box(0.26 * U, 0.16 * U, 0.04 * U), C("#e8c04a")); badge.position.set(0, 0.66 * U, 0.7 * U); this.head.add(badge);
    } else if (look.hat === "tophat") {
      const t = new THREE.Mesh(new THREE.CylinderGeometry(0.55 * U, 0.55 * U, 1.0 * U, 24), C("#1a1a1e")); t.position.y = 1.0 * U; this.head.add(t);
      const br = new THREE.Mesh(new THREE.CylinderGeometry(0.88 * U, 0.88 * U, 0.06 * U, 24), C("#1a1a1e")); br.position.y = 0.52 * U; this.head.add(br);
      const bd = new THREE.Mesh(new THREE.CylinderGeometry(0.56 * U, 0.56 * U, 0.14 * U, 24), C("#7a1a2a")); bd.position.y = 0.62 * U; this.head.add(bd);
    } else if (look.hat === "bonnet") {
      const t = new THREE.Mesh(new THREE.SphereGeometry(0.75 * U, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), C("#6a3a8a")); t.position.y = 0.3 * U; t.rotation.x = -0.35; this.head.add(t);
      const fl = new THREE.Mesh(new THREE.SphereGeometry(0.18 * U, 10, 8), C("#f4d04a")); fl.position.set(0.5 * U, 0.75 * U, 0.1 * U); this.head.add(fl);
    }
    if (look.tash) { const m = new THREE.Mesh(box(0.66 * U, 0.1 * U, 0.1 * U), C(look.tash)); m.position.set(0, -0.03 * U, 0.66 * U); this.head.add(m); }
    if (look.beard) { // a big forked beard (the admiral's famous one)
      for (const s of [-1, 1]) { const b = new THREE.Mesh(box(0.42 * U, 0.95 * U, 0.3 * U), C(look.beard)); b.position.set(0.2 * U * s, -0.75 * U, 0.42 * U); b.rotation.z = 0.25 * s; this.head.add(b); }
      const m = new THREE.Mesh(box(0.9 * U, 0.4 * U, 0.3 * U), C(look.beard)); m.position.set(0, -0.35 * U, 0.48 * U); this.head.add(m);
    }
    for (const sx of [-1, 1]) {
      const a = new THREE.Group(); a.position.set(1.5 * U * sx, 1.75 * U, 0); this.hips.add(a); this.arms.push(a);
      const m = new THREE.Mesh(box(1 * U, 2 * U, 1 * U), C(look.shirt)); m.position.y = -0.75 * U; a.add(m);
      const hand = new THREE.Mesh(box(0.98 * U, 0.4 * U, 0.98 * U), C(skin)); hand.position.y = -1.6 * U; a.add(hand);
      const l = new THREE.Group(); l.position.set(0.5 * U * sx, 0, 0); this.hips.add(l); this.legs.push(l);
      if (look.pegs) { // above-knee leg, then a wooden peg (no gore: a neat wooden leg)
        const lm = new THREE.Mesh(box(0.98 * U, 1.0 * U, 1 * U), C(look.pants)); lm.position.y = -0.5 * U; l.add(lm);
        const pg = new THREE.Mesh(new THREE.CylinderGeometry(0.2 * U, 0.14 * U, 1.0 * U, 10), C("#a8743e")); pg.position.y = -1.5 * U; l.add(pg);
      } else {
        const lm = new THREE.Mesh(box(0.98 * U, 2 * U, 1 * U), C(look.pants)); lm.position.y = -1 * U; l.add(lm);
        const shoe = new THREE.Mesh(box(1.0 * U, 0.3 * U, 1.04 * U), C("#1a1a1a")); shoe.position.y = -1.85 * U; l.add(shoe);
      }
    }
  }
  pose(p: RPose) {
    const w = p.walk, s = p.stride ?? 0.6, sw = w === undefined ? 0 : Math.sin(w * Math.PI * 2) * s;
    this.legs[0].rotation.x = p.legL ?? (p.sit ? -1.5 : sw); this.legs[1].rotation.x = p.legR ?? (p.sit ? -1.5 : -sw);
    this.arms[0].rotation.x = p.armL ?? -sw * 0.9; this.arms[1].rotation.x = p.armR ?? sw * 0.9;
    this.arms[0].rotation.z = -(p.armLz ?? 0); this.arms[1].rotation.z = p.armRz ?? 0;
    this.hips.position.y = 2 * U - (p.sit ? 1.05 * U : 0) + (p.lift ?? 0) + (w === undefined ? 0 : 0.04 * Math.abs(Math.cos(w * Math.PI * 2)));
    this.hips.rotation.x = p.lean ?? 0; this.head.rotation.y = p.head ?? 0; this.head.rotation.z = p.tilt ?? 0;
    this.face.material = FM(p.face ?? "smile");
  }
}
/** canned poses */
export const SALUTE: RPose = { armR: -2.5, armRz: -0.5, face: "determined" };
export const CHEER = (t: number): RPose => ({ armL: Math.PI, armR: Math.PI, armLz: 0.35 + 0.15 * Math.sin(t * 12), armRz: 0.35 + 0.15 * Math.sin(t * 12 + 1), face: "laugh", lift: 0.05 * Math.abs(Math.sin(t * 6)) });

// ---------------- the cat ----------------
export type CatPose = { walk?: number; crouch?: number; pounce?: number; sit?: boolean; sleep?: boolean; face?: "happy" | "calm" | "wide" | "sad" | "fierce" | "sleep" | "flat";
  bandage?: boolean; whiskers?: boolean; medal?: boolean; cap?: boolean; tail?: number };
const catFaceTex = (f: string, wh: boolean, band: boolean) => ctex(`cface${f}${wh ? 1 : 0}${band ? 1 : 0}`, 256, 256, (g) => {
  g.clearRect(0, 0, 256, 256);
  g.fillStyle = "#f4f4f0"; g.beginPath(); g.ellipse(128, 176, 62, 50, 0, 0, 6.3); g.fill();                 // white muzzle
  const eye = (x: number) => {
    if (f === "sleep") { g.strokeStyle = "#111"; g.lineWidth = 8; g.beginPath(); g.arc(x, 96, 18, 0.2, Math.PI - 0.2); g.stroke(); return; }
    if (f === "happy") { g.strokeStyle = "#b8e05a"; g.lineWidth = 10; g.beginPath(); g.arc(x, 104, 18, Math.PI + 0.3, -0.3); g.stroke(); return; }
    if (f === "flat") { g.fillStyle = "#7ac04a"; g.fillRect(x - 22, 92, 44, 16); g.fillStyle = "#111"; g.fillRect(x - 4, 92, 8, 16); return; }
    g.fillStyle = "#7ac04a"; g.beginPath(); g.ellipse(x, 98, 22, f === "wide" ? 26 : 20, 0, 0, 6.3); g.fill();
    g.fillStyle = "#111"; g.beginPath(); g.ellipse(x, 98, f === "wide" ? 12 : 5, f === "wide" ? 18 : 16, 0, 0, 6.3); g.fill();
    g.fillStyle = "#fff"; g.beginPath(); g.arc(x + 7, 90, 5, 0, 6.3); g.fill();
    if (f === "fierce") { g.strokeStyle = "#111"; g.lineWidth = 8; g.beginPath(); g.moveTo(x - 26, x < 128 ? 66 : 80); g.lineTo(x + 26, x < 128 ? 80 : 66); g.stroke(); }
    if (f === "sad") { g.strokeStyle = "#111"; g.lineWidth = 7; g.beginPath(); g.moveTo(x - 24, x < 128 ? 78 : 68); g.lineTo(x + 24, x < 128 ? 68 : 78); g.stroke(); }
  };
  eye(82); eye(174);
  g.fillStyle = "#e88a9a"; g.beginPath(); g.moveTo(114, 150); g.lineTo(142, 150); g.lineTo(128, 166); g.closePath(); g.fill();
  g.strokeStyle = "#111"; g.lineWidth = 6; g.beginPath(); g.moveTo(128, 166); g.lineTo(128, 182); g.moveTo(128, 182); g.quadraticCurveTo(112, 196, 100, 184); g.moveTo(128, 182); g.quadraticCurveTo(144, 196, 156, 184); g.stroke();
  if (wh) { g.strokeStyle = "#ffffff"; g.lineWidth = 4; for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(128 + s * 50, 170 + 8 * k); g.lineTo(128 + s * 126, 150 + 22 * k); g.stroke(); } }
  if (band) { g.fillStyle = "rgba(246,242,230,0.96)"; g.save(); g.translate(128, 40); g.rotate(-0.25); g.fillRect(-120, -16, 240, 34); g.restore(); g.fillStyle = "#c0353a"; g.fillRect(186, 26, 16, 16); }
});
export class Cat {
  g = new THREE.Group(); body = new THREE.Group(); head = new THREE.Group(); face: THREE.Mesh; legs: THREE.Group[] = []; tail: THREE.Group[] = [];
  medal: THREE.Group; cap: THREE.Group; whisk: boolean = true; band = false; private fkey = "";
  constructor(public s = 1) {
    const K = C("#1c1c22"), W = C("#f4f4f0");
    this.g.add(this.body); this.g.scale.setScalar(s);
    const torso = new THREE.Mesh(box(0.3, 0.26, 0.56), K); torso.position.y = 0.3; this.body.add(torso);
    const chest = new THREE.Mesh(box(0.22, 0.2, 0.05), W); chest.position.set(0, 0.27, 0.28); this.body.add(chest);
    const belly = new THREE.Mesh(box(0.2, 0.04, 0.4), W); belly.position.set(0, 0.17, 0.02); this.body.add(belly);
    this.head.position.set(0, 0.5, 0.3); this.body.add(this.head);
    this.head.add(new THREE.Mesh(box(0.34, 0.28, 0.28), K));
    for (const sx of [-1, 1]) { const e = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.14, 4).rotateY(Math.PI / 4), K); e.position.set(0.1 * sx, 0.19, -0.02); this.head.add(e);
      const ei = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.09, 4).rotateY(Math.PI / 4), C("#e88a9a")); ei.position.set(0.1 * sx, 0.18, 0.02); this.head.add(ei); }
    this.face = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.34), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false })); this.face.position.set(0, -0.01, 0.142); this.face.renderOrder = 2; this.head.add(this.face);
    for (const [x, z] of [[-0.1, 0.2], [0.1, 0.2], [-0.1, -0.2], [0.1, -0.2]] as [number, number][]) {
      const l = new THREE.Group(); l.position.set(x, 0.2, z); this.body.add(l); this.legs.push(l);
      const m = new THREE.Mesh(box(0.08, 0.2, 0.08), K); m.position.y = -0.1; l.add(m);
      const p = new THREE.Mesh(box(0.085, 0.05, 0.1), W); p.position.set(0, -0.19, 0.01); l.add(p);
    }
    let parent: THREE.Object3D = this.body;
    for (let k = 0; k < 4; k++) { const t = new THREE.Group(); t.position.set(0, k === 0 ? 0.38 : 0, k === 0 ? -0.28 : -0.1); parent.add(t); this.tail.push(t);
      const m = new THREE.Mesh(box(0.06, 0.06, 0.11), k === 3 ? W : K); m.position.z = -0.05; t.add(m); parent = t; }
    this.medal = new THREE.Group(); this.medal.position.set(0, 0.34, 0.31); this.body.add(this.medal);
    const rib = new THREE.Mesh(box(0.08, 0.1, 0.01), lam("rbRib", () => ({ map: ctex("dickinRib", 32, 64, (g) => { const c = ["#2a7a3a", "#5a4a8a", "#3a6aaa", "#5a4a8a", "#2a7a3a"]; c.forEach((s, i) => { g.fillStyle = s; g.fillRect(i * 6.4, 0, 6.4, 64); }); }) })));
    this.medal.add(rib); const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.015, 20).rotateX(Math.PI / 2), C("#b8864a")); disc.position.set(0, -0.09, 0.005); this.medal.add(disc);
    this.cap = new THREE.Group(); this.cap.position.set(0, 0.17, 0); this.head.add(this.cap);
    const cp = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.13, 0.07, 20), C("#f4f4f0")); this.cap.add(cp);
    const cb = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.135, 0.03, 20), C("#1c2440")); cb.position.y = -0.04; this.cap.add(cb);
  }
  pose(p: CatPose, t: number) {
    const w = p.walk, sw = w === undefined ? 0 : Math.sin(w * Math.PI * 2) * 0.7, cr = p.crouch ?? 0, po = p.pounce ?? 0;
    this.legs.forEach((l, i) => { l.rotation.x = (i === 0 || i === 3 ? sw : -sw) + (p.sit && i >= 2 ? -1.2 : 0) + (p.sleep ? (i < 2 ? -1.4 : 1.4) : 0) + po * (i < 2 ? -0.9 : 0.9); });
    this.body.position.y = -0.09 * cr - (p.sleep ? 0.16 : 0) + 0.25 * Math.sin(Math.PI * Math.min(1, po)) * (po > 0 && po < 1 ? 1 : 0);
    this.body.rotation.x = p.sit ? -0.45 : 0.25 * po * (po < 1 ? 1 : 0) - 0.1 * cr;
    this.head.rotation.x = p.sit ? 0.4 : 0.1 * cr; this.head.rotation.z = p.sleep ? 0.5 : 0;
    const tw = p.tail ?? 0.4 * Math.sin(t * 3);
    this.tail.forEach((s, i) => { s.rotation.x = p.sleep ? 0.1 : -0.5 + 0.12 * i; s.rotation.y = tw * (0.4 + 0.2 * i); });
    const key = `${p.face ?? "calm"}${p.whiskers !== false}${!!p.bandage}`;
    if (key !== this.fkey) { (this.face.material as THREE.MeshBasicMaterial).map = catFaceTex(p.face ?? "calm", p.whiskers !== false, !!p.bandage); (this.face.material as THREE.MeshBasicMaterial).needsUpdate = true; this.fkey = key; }
    this.medal.visible = !!p.medal; this.cap.visible = !!p.cap;
  }
}
/** a blocky rat: grey box body, round ears, pink tail; s = scale (the giant one is ~2.4) */
export class Rat {
  g = new THREE.Group(); legs: THREE.Group[] = []; tail: THREE.Mesh;
  constructor(s = 1, col = "#7a7470") {
    const K = C(col); this.g.scale.setScalar(s);
    const b = new THREE.Mesh(box(0.14, 0.11, 0.26), K); b.position.y = 0.09; this.g.add(b);
    const h = new THREE.Mesh(box(0.11, 0.09, 0.1), K); h.position.set(0, 0.11, 0.16); this.g.add(h);
    const n = new THREE.Mesh(box(0.05, 0.05, 0.05), C("#e88a9a")); n.position.set(0, 0.1, 0.23); this.g.add(n);
    for (const sx of [-1, 1]) { const e = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.015, 12).rotateX(Math.PI / 2), C("#c87a8a")); e.position.set(0.045 * sx, 0.17, 0.13); this.g.add(e);
      const ey = new THREE.Mesh(box(0.02, 0.02, 0.01), C("#c0202a")); ey.position.set(0.032 * sx, 0.125, 0.212); this.g.add(ey); }
    for (const [x, z] of [[-0.05, 0.08], [0.05, 0.08], [-0.05, -0.08], [0.05, -0.08]] as [number, number][]) { const l = new THREE.Group(); l.position.set(x, 0.05, z); this.g.add(l); this.legs.push(l); const m = new THREE.Mesh(box(0.03, 0.05, 0.03), C("#c87a8a")); m.position.y = -0.025; l.add(m); }
    this.tail = new THREE.Mesh(box(0.02, 0.02, 0.28), C("#d88a9a")); this.tail.position.set(0, 0.08, -0.26); this.g.add(this.tail);
  }
  pose(run: number) { this.legs.forEach((l, i) => (l.rotation.x = Math.sin(run * Math.PI * 2 + (i % 2) * Math.PI) * 0.8)); this.tail.rotation.y = 0.3 * Math.sin(run * 6); }
}

// ---------------- the pig (Tirpitz) ----------------
export type PigFace = "happy" | "calm" | "wide" | "sad" | "panic" | "smug" | "wink" | "chew";
export type PigPose = { walk?: number; swim?: number; face?: PigFace; cross?: boolean; cap?: boolean; wet?: boolean; tail?: number; head?: number; nod?: number; kick?: number };
const pigFaceTex = (f: PigFace) => ctex("pface" + f, 256, 256, (g) => {
  g.clearRect(0, 0, 256, 256);
  const eye = (x: number, right: boolean) => {
    if (f === "happy" || (f === "wink" && right)) { g.strokeStyle = "#1a1012"; g.lineWidth = 10; g.lineCap = "round"; g.beginPath(); g.arc(x, 96, 18, Math.PI + 0.3, -0.3); g.stroke(); return; }
    if (f === "smug") { g.fillStyle = "#1a1012"; g.fillRect(x - 20, 86, 40, 14); return; }
    const big = f === "wide" || f === "panic";
    g.fillStyle = "#ffffff"; g.beginPath(); g.ellipse(x, 92, big ? 24 : 18, big ? 28 : 21, 0, 0, 6.3); g.fill();
    g.fillStyle = "#1a1012"; g.beginPath(); g.ellipse(x + (f === "panic" ? (right ? 4 : -4) : 2), 94, big ? 9 : 10, big ? 11 : 13, 0, 0, 6.3); g.fill();
    g.fillStyle = "#fff"; g.beginPath(); g.arc(x + 6, 87, 4, 0, 6.3); g.fill();
    if (f === "sad" || f === "panic") { g.strokeStyle = "#1a1012"; g.lineWidth = 7; g.beginPath(); g.moveTo(x - 24, right ? 60 : 52); g.lineTo(x + 24, right ? 52 : 60); g.stroke(); }
  };
  eye(78, false); eye(178, true);
  g.strokeStyle = "#1a1012"; g.lineWidth = 7; g.lineCap = "round";
  if (f === "panic" || f === "wide") { g.fillStyle = "#5a1a22"; g.beginPath(); g.ellipse(128, 222, 26, f === "panic" ? 22 : 14, 0, 0, 6.3); g.fill(); }
  else if (f === "sad") { g.beginPath(); g.arc(128, 240, 26, Math.PI + 0.6, -0.6); g.stroke(); }
  else if (f === "chew") { g.beginPath(); g.moveTo(100, 222); g.quadraticCurveTo(128, 240, 156, 222); g.stroke(); }
  else { g.beginPath(); g.arc(128, 206, 30, 0.5, Math.PI - 0.5); g.stroke(); }
});
const pigFM = new Map<PigFace, THREE.Material>();
const PFM = (f: PigFace) => { let m = pigFM.get(f); if (!m) { m = new THREE.MeshBasicMaterial({ map: pigFaceTex(f), transparent: true, depthWrite: false }); pigFM.set(f, m); } return m; };
/** a blocky Iron Cross: black cross with a white rim, on a short black-white ribbon */
export const ironCross = (s = 1) => {
  const g = new THREE.Group();
  const rib = new THREE.Mesh(box(0.07 * s, 0.07 * s, 0.01 * s), lam("rbXrib", () => ({ map: ctex("xrib", 32, 32, (c) => { c.fillStyle = "#151515"; c.fillRect(0, 0, 32, 32); c.fillStyle = "#f4f4f0"; c.fillRect(6, 0, 4, 32); c.fillRect(22, 0, 4, 32); }) })));
  rib.position.y = 0.06 * s; g.add(rib);
  for (const [w, h, col, z] of [[0.15, 0.05, "#f4f4f0", 0], [0.05, 0.15, "#f4f4f0", 0], [0.13, 0.034, "#121212", 0.006], [0.034, 0.13, "#121212", 0.006]] as [number, number, string, number][]) {
    const m = new THREE.Mesh(box(w * s, h * s, 0.014 * s), C(col)); m.position.set(0, -0.04 * s, z * s); g.add(m);
  }
  return g;
};
export class Pig {
  g = new THREE.Group(); body = new THREE.Group(); head = new THREE.Group(); face: THREE.Mesh; legs: THREE.Group[] = []; tail: THREE.Group[] = [];
  cross: THREE.Group; cap: THREE.Group; private fk = "";
  constructor(s = 1) {
    const P = C("#f4a4b4"), Pd = C("#e0889c"), S = C("#f7b8c4");
    this.g.add(this.body); this.g.scale.setScalar(s);
    const torso = new THREE.Mesh(box(0.46, 0.4, 0.74), P); torso.position.y = 0.42; this.body.add(torso);
    const belly = new THREE.Mesh(box(0.4, 0.05, 0.6), Pd); belly.position.set(0, 0.215, 0); this.body.add(belly);
    this.head.position.set(0, 0.5, 0.42); this.body.add(this.head);
    this.head.add(new THREE.Mesh(box(0.42, 0.38, 0.32), P));
    const snout = new THREE.Mesh(box(0.2, 0.14, 0.09), S); snout.position.set(0, -0.06, 0.2); this.head.add(snout);
    for (const sx of [-1, 1]) { const n = new THREE.Mesh(box(0.035, 0.05, 0.01), C("#a84a60")); n.position.set(0.045 * sx, -0.06, 0.25); this.head.add(n);
      const e = new THREE.Mesh(box(0.13, 0.04, 0.14), Pd); e.position.set(0.15 * sx, 0.2, 0.04); e.rotation.set(0.5, 0, 0.4 * sx); this.head.add(e); }
    this.face = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.4), PFM("calm")); this.face.position.set(0, 0.0, 0.161); this.face.renderOrder = 2; this.head.add(this.face);
    for (const [x, z] of [[-0.14, 0.24], [0.14, 0.24], [-0.14, -0.24], [0.14, -0.24]] as [number, number][]) {
      const l = new THREE.Group(); l.position.set(x, 0.24, z); this.body.add(l); this.legs.push(l);
      const m = new THREE.Mesh(box(0.13, 0.22, 0.13), P); m.position.y = -0.1; l.add(m);
      const h = new THREE.Mesh(box(0.135, 0.05, 0.135), C("#6a4a40")); h.position.y = -0.21; l.add(h);
    }
    let parent: THREE.Object3D = this.body;
    for (let k = 0; k < 4; k++) { const t = new THREE.Group(); t.position.set(0, k === 0 ? 0.52 : 0.04, k === 0 ? -0.37 : -0.02); parent.add(t); this.tail.push(t);
      const m = new THREE.Mesh(box(0.035, 0.035, 0.06), Pd); m.position.z = -0.02; t.add(m); parent = t; }
    this.cross = ironCross(1.9); this.cross.position.set(0, 0.24, 0.6); this.body.add(this.cross);
    this.cap = new THREE.Group(); this.cap.position.set(0, 0.22, -0.02); this.head.add(this.cap);
    const cp = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.16, 0.08, 20), C("#f4f4f0")); this.cap.add(cp);
    const cb = new THREE.Mesh(new THREE.CylinderGeometry(0.165, 0.165, 0.04, 20), C("#1c2440")); cb.position.y = -0.05; this.cap.add(cb);
    this.cap.rotation.z = 0.18;
  }
  pose(p: PigPose, t: number) {
    const w = p.walk, sw = w === undefined ? 0 : Math.sin(w * Math.PI * 2) * 0.6, sv = p.swim;
    this.legs.forEach((l, i) => { l.rotation.x = sv !== undefined ? Math.sin(sv * Math.PI * 2 + (i % 2) * Math.PI + (i >= 2 ? 1.2 : 0)) * 0.9 : (i === 0 || i === 3 ? sw : -sw) + (p.kick ?? 0) * Math.sin(t * 30 + i) * 0.8; });
    this.body.position.y = w === undefined ? 0 : 0.03 * Math.abs(Math.cos(w * Math.PI * 2));
    this.body.rotation.x = sv !== undefined ? -0.12 + 0.05 * Math.sin(sv * Math.PI * 4) : 0;
    this.head.rotation.y = p.head ?? 0; this.head.rotation.x = (p.nod ?? 0) + (sv !== undefined ? -0.15 : 0);
    const tw = p.tail ?? 0.6 * Math.sin(t * 7);
    this.tail.forEach((s, i) => { s.rotation.x = -0.9 + 0.5 * i; s.rotation.y = tw * 0.5 + i * 0.9; });
    const f = p.face ?? "calm"; if (f !== this.fk) { this.face.material = PFM(f); this.fk = f; }
    this.cross.visible = !!p.cross; this.cap.visible = !!p.cap;
  }
}

// ---------------- the baboon (Jack) ----------------
// A blocky chacma baboon: olive-tan fur, a long dark muzzle, close-set eyes under a heavy brow, a "broken" tail that rises
// then droops. up = 0 on all fours, 1 upright (standing on the hind legs); sit drops the pelvis and folds the legs forward.
export type BabFace = "calm" | "happy" | "wide" | "focus" | "smug" | "shock" | "blink";
export type BabPose = { walk?: number; up?: number; sit?: boolean; armL?: number; armR?: number; armLz?: number; armRz?: number; face?: BabFace; head?: number; nod?: number; tail?: number; lean?: number; hat?: boolean };
const babEyeTex = (f: BabFace) => ctex("bface" + f, 256, 128, (g) => {
  g.clearRect(0, 0, 256, 128);
  for (const x of [86, 170]) {
    if (f === "happy" || f === "blink") { g.strokeStyle = "#1a1210"; g.lineWidth = 11; g.lineCap = "round"; g.beginPath(); if (f === "happy") g.arc(x, 78, 20, Math.PI + 0.35, -0.35); else { g.moveTo(x - 22, 70); g.lineTo(x + 22, 70); } g.stroke(); continue; }
    if (f === "smug") { g.fillStyle = "#f4e0b0"; g.fillRect(x - 24, 60, 48, 20); g.fillStyle = "#1a1210"; g.fillRect(x - 6, 62, 14, 18); g.fillRect(x - 26, 54, 52, 9); continue; }
    const big = f === "wide" || f === "shock";
    g.fillStyle = "#fff4d8"; g.beginPath(); g.ellipse(x, 70, big ? 32 : 28, big ? 36 : 28, 0, 0, 6.3); g.fill();
    g.fillStyle = "#c07a20"; g.beginPath(); g.ellipse(x + 2, 72, big ? 16 : 17, big ? 18 : 19, 0, 0, 6.3); g.fill();
    g.fillStyle = "#0a0806"; g.beginPath(); g.ellipse(x + 2, 72, 9, 10, 0, 0, 6.3); g.fill();
    g.fillStyle = "#fff"; g.beginPath(); g.arc(x + 8, 64, 5, 0, 6.3); g.fill();
    if (f === "focus") { g.fillStyle = "#4a3a28"; g.save(); g.translate(x, 44); g.rotate(x < 128 ? 0.22 : -0.22); g.fillRect(-30, -8, 60, 16); g.restore(); }
  }
});
const babMouthTex = (f: BabFace) => ctex("bmouth" + f, 128, 128, (g) => {
  g.clearRect(0, 0, 128, 128); g.fillStyle = "#1a1210";
  g.beginPath(); g.ellipse(44, 34, 10, 7, 0, 0, 6.3); g.fill(); g.beginPath(); g.ellipse(84, 34, 10, 7, 0, 0, 6.3); g.fill();
  g.strokeStyle = "#1a1210"; g.lineWidth = 7; g.lineCap = "round";
  if (f === "shock" || f === "wide") { g.beginPath(); g.ellipse(64, 92, 20, f === "shock" ? 22 : 14, 0, 0, 6.3); g.fill(); }
  else if (f === "happy" || f === "smug") { g.beginPath(); g.moveTo(30, 82); g.quadraticCurveTo(64, 118, 98, 82); g.closePath(); g.fill(); g.fillStyle = "#f4f0e0"; g.fillRect(40, 84, 48, 9); }
  else { g.beginPath(); g.moveTo(40, 92); g.lineTo(88, 92); g.stroke(); }
});
const BFM = new Map<string, THREE.Material>();
const bfm = (k: string, mk: () => THREE.Texture) => { let m = BFM.get(k); if (!m) { m = new THREE.MeshBasicMaterial({ map: mk(), transparent: true, depthWrite: false }); BFM.set(k, m); } return m; };
export class Baboon {
  g = new THREE.Group(); hips = new THREE.Group(); chest = new THREE.Group(); head = new THREE.Group(); eyes: THREE.Mesh; mouth: THREE.Mesh;
  arms: THREE.Group[] = []; legs: THREE.Group[] = []; tail: THREE.Group[] = []; cap: THREE.Group; private fk = "";
  constructor(s = 1) {
    const F = C("#8c8470"), Fd = C("#6c6454"), Fl = C("#aaa18a"), Mz = C("#3c3432"), H = C("#3a302c");
    this.g.add(this.hips); this.g.scale.setScalar(s);
    this.hips.add(this.chest);
    const belly = new THREE.Mesh(box(0.34, 0.3, 0.28), F); belly.position.y = 0.15; this.chest.add(belly);
    const torso = new THREE.Mesh(box(0.42, 0.3, 0.34), F); torso.position.y = 0.42; this.chest.add(torso);
    const mane = new THREE.Mesh(box(0.46, 0.16, 0.38), Fl); mane.position.set(0, 0.6, -0.01); this.chest.add(mane);
    const tum = new THREE.Mesh(box(0.24, 0.32, 0.02), Fl); tum.position.set(0, 0.28, 0.17); this.chest.add(tum);
    this.head.position.set(0, 0.66, 0.04); this.chest.add(this.head);
    const skull = new THREE.Mesh(box(0.34, 0.36, 0.3), F); skull.position.set(0, 0.14, 0); this.head.add(skull);
    const brow = new THREE.Mesh(box(0.32, 0.05, 0.06), Fd); brow.position.set(0, 0.285, 0.15); this.head.add(brow);
    const muz = new THREE.Mesh(box(0.17, 0.15, 0.3), Mz); muz.position.set(0, 0.0, 0.25); this.head.add(muz);
    const muzT = new THREE.Mesh(box(0.15, 0.04, 0.26), C("#4e4442")); muzT.position.set(0, 0.085, 0.23); this.head.add(muzT);
    for (const sx of [-1, 1]) { const e = new THREE.Mesh(box(0.06, 0.08, 0.04), Fd); e.position.set(0.18 * sx, 0.2, -0.03); this.head.add(e);
      const ch = new THREE.Mesh(box(0.07, 0.14, 0.18), Fl); ch.position.set(0.17 * sx, 0.02, 0.08); this.head.add(ch); }
    this.eyes = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.16), bfm("ecalm", () => babEyeTex("calm"))); this.eyes.position.set(0, 0.2, 0.152); this.eyes.renderOrder = 2; this.head.add(this.eyes);
    this.mouth = new THREE.Mesh(new THREE.PlaneGeometry(0.17, 0.17), bfm("mcalm", () => babMouthTex("calm"))); this.mouth.position.set(0, 0.0, 0.401); this.mouth.renderOrder = 2; this.head.add(this.mouth);
    for (const sx of [-1, 1]) {
      const a = new THREE.Group(); a.position.set(0.25 * sx, 0.52, 0); this.chest.add(a); this.arms.push(a);
      const m = new THREE.Mesh(box(0.11, 0.36, 0.12), F); m.position.y = -0.17; a.add(m);
      const h = new THREE.Mesh(box(0.12, 0.08, 0.14), H); h.position.set(0, -0.38, 0.01); a.add(h);
      const l = new THREE.Group(); l.position.set(0.12 * sx, 0.02, 0); this.hips.add(l); this.legs.push(l);
      const th = new THREE.Mesh(box(0.14, 0.2, 0.16), F); th.position.y = -0.09; l.add(th);
      const sh = new THREE.Mesh(box(0.11, 0.14, 0.12), Fd); sh.position.y = -0.24; l.add(sh);
      const ft = new THREE.Mesh(box(0.12, 0.05, 0.18), H); ft.position.set(0, -0.32, 0.03); l.add(ft);
    }
    let parent: THREE.Object3D = this.chest;
    for (let k = 0; k < 6; k++) { const t = new THREE.Group(); t.position.set(0, k === 0 ? 0.04 : 0, k === 0 ? -0.16 : -0.09); parent.add(t); this.tail.push(t);
      const m = new THREE.Mesh(box(0.06, 0.06, 0.1), k > 3 ? Fd : F); m.position.z = -0.045; t.add(m); parent = t; }
    this.cap = new THREE.Group(); this.cap.position.set(0, 0.36, -0.01); this.head.add(this.cap);
    const cp = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.155, 0.1, 20), C("#1a2a4a")); this.cap.add(cp);
    const pk = new THREE.Mesh(box(0.2, 0.02, 0.1), C("#121212")); pk.position.set(0, -0.04, 0.17); pk.rotation.x = 0.2; this.cap.add(pk);
    const bd = new THREE.Mesh(box(0.08, 0.05, 0.02), C("#e8c04a")); bd.position.set(0, 0.0, 0.16); this.cap.add(bd);
    this.cap.rotation.z = 0.12;
  }
  pose(p: BabPose, t: number) {
    const up = p.up ?? (p.sit ? 1 : 0), tip = 1.3 * (1 - up), w = p.walk, sw = w === undefined ? 0 : Math.sin(w * Math.PI * 2) * 0.55;
    const sit = !!p.sit;
    this.hips.position.y = sit ? 0.12 : 0.36 + (w === undefined ? 0 : 0.02 * Math.abs(Math.cos(w * Math.PI * 2)));
    this.hips.rotation.x = tip + (p.lean ?? 0) - (sit ? 0.12 : 0);
    this.head.rotation.x = -tip - (p.lean ?? 0) + (p.nod ?? 0) + (sit ? 0.12 : 0); this.head.rotation.y = p.head ?? 0;
    const legBase = sit ? -1.45 : -tip;
    this.legs[0].rotation.x = legBase + (sit ? 0 : sw); this.legs[1].rotation.x = legBase - (sit ? 0 : sw);
    this.arms[0].rotation.x = p.armL ?? (-tip + (up < 0.5 ? -sw : 0)); this.arms[1].rotation.x = p.armR ?? (-tip + (up < 0.5 ? sw : 0));
    this.arms[0].rotation.z = -(p.armLz ?? 0.08); this.arms[1].rotation.z = p.armRz ?? 0.08;
    const tw = p.tail ?? 0.25 * Math.sin(t * 2.2);
    this.tail.forEach((s, i) => { s.rotation.x = i === 0 ? (sit ? 1.1 : -0.7 + tip * 0.4) : i < 2 ? -0.1 : 0.55; s.rotation.y = tw * 0.3; });
    const f = p.face ?? "calm";
    if (f !== this.fk) { this.eyes.material = bfm("e" + f, () => babEyeTex(f)); this.mouth.material = bfm("m" + f, () => babMouthTex(f)); this.fk = f; }
    this.cap.visible = !!p.hat;
  }
}
