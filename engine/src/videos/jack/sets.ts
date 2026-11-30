// Places and cast of "Jack the signalman baboon" (Uitenhage, Cape Colony, 1881-1890; 9:16 short), in the blocky
// brick-game style: 3D block avatars (rbx.ts), a blocky chacma baboon, studded baseplates and plastic colours.
// Direction sheet: the yard (signal box, track, semaphore, the train) / inside the signal box (lever frame, window onto
// the line) / the 1881 market (ox cart) / the railway office (the test, the wages) + the museum case.
// Palette: Karoo ochre ground, railway navy, signal red, olive-tan baboon, cream.
// Numbers and words land on objects (MISTAKES board, name board, market sign, test board, wage board, calendar, plaque).
// Key moments: the lever yank on "pulled", the passenger's double-take on "saw", the inspector's jaw-drop on "Perfectly".
// Avoid: gore (the fall cuts away on a white flash; afterwards neat wooden legs), loud effects, voices, music, logos.
import * as THREE from "three";
import { Avatar, Baboon, BabPose, RLook, RPose } from "./rbx";
import { Batch, boxGeo, V, lam, M4, plane, hills, beamBetween, scrub } from "./props3d";
import { Kit } from "./build";
import { rep, ctex } from "./paint";
import { Pen, fxPuff, rrect, txt } from "./toon";
import { Stage, CamInfo, hh, q } from "./cast";
import { V3, smooth, clamp01, LEAD, SetId, at, atN, SHOTS, FPS, TOTAL } from "./story";
type Ctx = { cam: CamInfo; t: number; out: Stage };
const after = (t: number, c: number) => t >= c - LEAD;
const card = (c: Ctx, key: string, cw: number, ch: number, draw: (p: Pen) => void, p: V3, w: number, h: number, extra: Partial<Stage["fx"][number]> = {}) =>
  c.out.fx.push({ key, cw, ch, draw, x: p[0], y: p[1], z: p[2], w, h, ...extra });
const pop = (t: number, at0: number) => { const u = clamp01((t - at0 + LEAD) / 0.18); return u <= 0 ? 0 : 1 + 0.25 * Math.sin(Math.PI * u) * (1 - u) + (u < 1 ? -0.3 * (1 - u) : 0); };
const puff = (c: Ctx, at0: number, p: V3, size = 0.5, life = 0.45) => { const u = (c.t - at0) / life; if (u < 0 || u >= 1) return; const k = q(u, 16); card(c, `puff${k}`, 300, 300, (pen) => fxPuff(pen, k), [p[0], p[1] + 0.6 * size * u, p[2]], size * (0.6 + 0.6 * u), size * (0.6 + 0.6 * u)); };
const A = (l: number, w: string, n = 0) => (n ? atN(l, w, n) : at(l, w));
export type SetBuild = { b: Batch; root: THREE.Object3D; kit: Kit; dyn: Record<string, THREE.Object3D> };
const C = (col: string) => lam("c" + col, () => ({ color: col }));
const sub = (s: SetBuild, key: string, fill: (b: Batch) => void) => { const g = new THREE.Group(), b = new Batch(); fill(b); b.build(g); s.root.add(g); s.dyn[key] = g; return g; };
const T0s = (id: number) => SHOTS[id - 1].a / FPS;

// ---------------- textures ----------------
const studs = (key: string, base: string, hi: string, lo: string, n = 8) => ctex("stud" + key, 512, 512, (g) => {
  g.fillStyle = base; g.fillRect(0, 0, 512, 512); const s = 512 / n;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const cx = (x + 0.5) * s, cy = (y + 0.5) * s; g.fillStyle = lo; g.beginPath(); g.arc(cx + 2, cy + 3, s * 0.3, 0, 6.3); g.fill(); g.fillStyle = hi; g.beginPath(); g.arc(cx, cy, s * 0.3, 0, 6.3); g.fill(); g.fillStyle = base; g.beginPath(); g.arc(cx, cy, s * 0.22, 0, 6.3); g.fill(); }
});
const plankTex = () => ctex("planks", 512, 512, (g, r) => { for (let y = 0; y < 512; y += 32) { g.fillStyle = r() < 0.5 ? "#c89a62" : "#b8885a"; g.fillRect(0, y, 512, 30); g.fillStyle = "#8a6038"; g.fillRect(0, y + 30, 512, 2); for (let x = (y / 32) % 2 ? 0 : 128; x < 512; x += 256) g.fillRect(x, y, 2, 30); } });
const brickTex = () => ctex("bricks", 512, 512, (g, r) => { g.fillStyle = "#e8d8c0"; g.fillRect(0, 0, 512, 512); for (let y = 0; y < 512; y += 32) for (let x = (y / 32) % 2 ? -32 : 0; x < 512; x += 64) { g.fillStyle = ["#b0503a", "#a4472f", "#bc5a40"][Math.floor(r() * 3)]; g.fillRect(x + 2, y + 2, 60, 28); } });
const stencil = (key: string, w: number, h: number, lines: string[], bg: string | null, fg: string, size: number, font = "'Inter Display','Inter',sans-serif") => ctex("st" + key, w, h, (g) => {
  if (bg) { g.fillStyle = bg; g.fillRect(0, 0, w, h); }
  g.fillStyle = fg; g.textAlign = "center"; g.font = `900 ${size}px ${font}`;
  lines.forEach((s, i) => g.fillText(s, w / 2, h / 2 + size * 0.36 + (i - (lines.length - 1) / 2) * size * 1.1));
});
const sign = (b: Batch, key: string, x: number, y: number, z: number, w: number, h: number, lines: string[], bg: string, fg: string, size: number, ry = 0, font?: string) =>
  b.add(new THREE.PlaneGeometry(w, h).rotateY(ry).translate(x, y, z), lam("sign" + key, () => ({ map: stencil(key, Math.round(512 * w / h), 512, lines, bg, fg, size, font) })));
const GROUND = () => lam("karoo", () => ({ map: rep(studs("karoo", "#d2a46a", "#e0b47a", "#b88a54", 8), 120, 120) }));

// ---------------- props ----------------
const crateB = (b: Batch, x: number, y: number, z: number, s = 0.6, col = "#b8864a") => { b.add(boxGeo(V(x - s / 2, y, z - s / 2), V(x + s / 2, y + s, z + s / 2)), lam("crateP" + col, () => ({ map: plankTex(), color: col }))); };
const blockTree = (b: Batch, x: number, z: number, h: number, k: number) => {
  b.add(boxGeo(V(x - 0.25, 0, z - 0.25), V(x + 0.25, h * 0.5, z + 0.25)), C("#7a5232"));
  b.add(boxGeo(V(x - h * 0.45, h * 0.45, z - h * 0.45), V(x + h * 0.45, h * 0.75, z + h * 0.45)), C(["#6a9a3a", "#7aa444", "#5a8a36"][k % 3]));
  b.add(boxGeo(V(x - h * 0.3, h * 0.75, z - h * 0.3), V(x + h * 0.3, h * 0.95, z + h * 0.3)), C(["#7aa444", "#6a9a3a", "#88b04c"][k % 3]));
};
const aloe = (b: Batch, x: number, z: number, s: number) => { b.add(boxGeo(V(x - 0.12 * s, 0, z - 0.12 * s), V(x + 0.12 * s, 1.2 * s, z + 0.12 * s)), C("#6a5a3a")); for (let k = 0; k < 5; k++) { const a = k * 1.26; b.add(beamBetween(V(x, 1.2 * s, z), V(x + 0.5 * s * Math.cos(a), 1.9 * s, z + 0.5 * s * Math.sin(a)), 0.07 * s, 4), C("#5a8a5a")); } b.add(boxGeo(V(x - 0.05 * s, 1.8 * s, z - 0.05 * s), V(x + 0.05 * s, 2.4 * s, z + 0.05 * s)), C("#e0502a")); };
/** a straight track along x at z0 from x0 to x1 (ballast, sleepers, two rails; Cape gauge) */
const track = (b: Batch, z0: number, x0: number, x1: number, y = 0) => {
  b.add(boxGeo(V(x0, y, z0 - 0.95), V(x1, y + 0.08, z0 + 0.95)), lam("ballast", () => ({ map: rep(studs("bal", "#8a8278", "#9a9288", "#6e665e", 6), 60, 1) })));
  for (let x = x0; x < x1; x += 0.7) b.add(boxGeo(V(x, y + 0.08, z0 - 0.8), V(x + 0.28, y + 0.14, z0 + 0.8)), C("#6a4a30"));
  for (const s of [-1, 1]) { b.add(boxGeo(V(x0, y + 0.14, z0 + s * 0.53 - 0.04), V(x1, y + 0.24, z0 + s * 0.53 + 0.04)), C("#5e5e66")); b.add(boxGeo(V(x0, y + 0.24, z0 + s * 0.53 - 0.035), V(x1, y + 0.26, z0 + s * 0.53 + 0.035)), C("#c8c8d0")); }
};
/** the train, front to +x, wheels on the rail at y 0.26: loco (x -2.6..3.4), carriage 1 (-3.0..-10.4), carriage 2 (-11.0..-18.4) */
export const CAR1: [number, number] = [-10.4, -3.0], CAR2: [number, number] = [-18.4, -11.0], ROOF = 3.25;
const train = (b: Batch) => {
  const G = C("#2f5a3e"), K = C("#1c1c20"), R = C("#b02a2a"), Br = C("#d8a840"), y0 = 0.26;
  b.add(boxGeo(V(-2.6, y0 + 0.35, -0.95), V(3.2, y0 + 0.7, 0.95)), K);
  b.add(new THREE.CylinderGeometry(0.68, 0.68, 3.4, 20).rotateZ(Math.PI / 2).translate(1.1, y0 + 1.42, 0), G);
  b.add(new THREE.CylinderGeometry(0.7, 0.7, 0.5, 20).rotateZ(Math.PI / 2).translate(3.0, y0 + 1.42, 0), K);
  for (const x of [0.0, 1.0, 2.0]) b.add(new THREE.CylinderGeometry(0.69, 0.69, 0.08, 20).rotateZ(Math.PI / 2).translate(x, y0 + 1.42, 0), Br);
  b.add(new THREE.CylinderGeometry(0.2, 0.24, 0.9, 14).translate(2.8, y0 + 2.4, 0), K); b.add(new THREE.CylinderGeometry(0.28, 0.2, 0.18, 14).translate(2.8, y0 + 2.9, 0), K);
  b.add(new THREE.CylinderGeometry(0.26, 0.3, 0.45, 14).translate(1.3, y0 + 2.2, 0), Br);
  b.add(boxGeo(V(-2.6, y0 + 0.7, -1.0), V(-0.6, y0 + 3.0, 1.0)), G); b.add(boxGeo(V(-2.75, y0 + 3.0, -1.1), V(-0.45, y0 + 3.15, 1.1)), K);
  for (const s of [-1, 1]) b.add(boxGeo(V(-2.2, y0 + 1.9, s * 1.0 - 0.01), V(-1.0, y0 + 2.7, s * 1.0 + 0.01)), C("#f4e8b0"));
  b.add(boxGeo(V(3.2, y0 + 0.4, -0.95), V(3.4, y0 + 0.85, 0.95)), R);
  b.add(new THREE.CylinderGeometry(0.06, 0.06, 0.35, 8).translate(-0.7, y0 + 3.3, 0), Br);
  for (const s of [-1, 1]) {
    for (const x of [-1.9, -0.7, 0.5]) b.add(new THREE.CylinderGeometry(0.46, 0.46, 0.12, 18).rotateX(Math.PI / 2).translate(x, y0 + 0.46, s * 0.62), R);
    for (const x of [1.8, 2.7]) b.add(new THREE.CylinderGeometry(0.3, 0.3, 0.1, 14).rotateX(Math.PI / 2).translate(x, y0 + 0.3, s * 0.62), K);
    b.add(boxGeo(V(-1.95, y0 + 0.42, s * 0.72 - 0.03), V(0.55, y0 + 0.52, s * 0.72 + 0.03)), C("#c8c8c8"));
  }
  for (const [x0, x1] of [CAR1, CAR2]) {
    b.add(boxGeo(V(x0, y0 + 0.6, -1.1), V(x1, y0 + 1.8, 1.1)), C("#7a2a2a"));
    b.add(boxGeo(V(x0, y0 + 1.8, -1.1), V(x1, y0 + 2.75, 1.1)), C("#efe2c0"));
    b.add(boxGeo(V(x0 - 0.1, y0 + 2.75, -1.2), V(x1 + 0.1, ROOF - y0 + y0 - 0.0, 1.2)), C("#5a5a60"));
    for (let k = 0; k < 5; k++) { const wx = x1 - 0.9 - 1.4 * k; for (const s of [-1, 1]) b.add(boxGeo(V(wx - 0.45, y0 + 1.95, s * 1.1 - 0.012), V(wx + 0.45, y0 + 2.6, s * 1.1 + 0.012)), C("#3a4a5a")); }
    for (const s of [-1, 1]) for (const x of [x0 + 1.0, x0 + 1.7, x1 - 1.7, x1 - 1.0]) b.add(new THREE.CylinderGeometry(0.3, 0.3, 0.1, 14).rotateX(Math.PI / 2).translate(x, y0 + 0.3, s * 0.62), K);
  }
};
/** the passenger window: carriage 1, second window from the front, -z side (the signal-box side, train-local) */
export const PWIN: V3 = [CAR1[1] - 0.9 - 1.4, 0.26 + 2.28, -1.1];
const leverFrame = (b: Batch, x0: number, x1: number, z: number, dir = 1) => { // iron bed + number plate
  b.add(boxGeo(V(x0, 0, z - 0.25), V(x1, 0.16, z + 0.25)), C("#2a2a30"));
  b.add(boxGeo(V(x0, 0.16, z - 0.05), V(x1, 0.2, z + 0.05)), C("#4a4a52"));
  void dir;
};
const LCOL = ["#c0302a", "#c0302a", "#1c1c20", "#2a5aa8", "#c0302a", "#1c1c20", "#c0302a", "#e0b030"];
const lever = (s: SetBuild, key: string, x: number, z: number, col: string, h = 1.25) => sub(s, key, (b) => {
  b.add(boxGeo(V(-0.035, 0, -0.035), V(0.035, h, 0.035)), C("#8a8a92"));
  b.add(boxGeo(V(-0.045, 0.1, -0.045), V(0.045, 0.6, 0.045)), C(col));
  b.add(boxGeo(V(-0.05, h - 0.18, -0.05), V(0.05, h, 0.05)), C("#d8d8de"));
}).position.set(x, 0.16, z);
/** a semaphore signal: pole, ladder, and the red arm (dyn key) pivoting at the top; arm rotation.z 0 = stop, -0.75 = clear */
const semaphore = (s: SetBuild, key: string, x: number, z: number, h = 5.6) => {
  const { b } = s;
  b.add(boxGeo(V(x - 0.12, 0, z - 0.12), V(x + 0.12, h, z + 0.12)), C("#e8e4da"));
  for (let y = 0.4; y < h - 0.6; y += 0.35) b.add(boxGeo(V(x - 0.2, y, z + 0.14), V(x + 0.2, y + 0.04, z + 0.18)), C("#3a3a40"));
  b.add(new THREE.ConeGeometry(0.18, 0.3, 4).translate(x, h + 0.15, z), C("#1c1c20"));
  const g = sub(s, key, (bb) => {
    bb.add(boxGeo(V(0, -0.14, 0), V(1.5, 0.14, 0.06)), C("#c0302a"));
    bb.add(boxGeo(V(1.1, -0.15, 0.061), V(1.25, 0.15, 0.07)), C("#f4f4f0"));
    bb.add(boxGeo(V(-0.4, -0.2, 0), V(0, 0.2, 0.05)), C("#1c1c20"));
  });
  g.position.set(x + 0.12, h - 0.35, z + 0.14);
};
const capeHouse = (b: Batch, x: number, z: number, w: number, k: number) => { // Cape Dutch: whitewashed, thatch, curly gable
  b.add(boxGeo(V(x - w / 2, 0, z - 2), V(x + w / 2, 3.0, z + 2)), C("#f4f0e6"));
  b.add(new THREE.CylinderGeometry(2.5, 2.5, w + 0.3, 3).rotateZ(Math.PI / 2).rotateX(Math.PI / 6 + Math.PI).scale(1, 0.75, 1).translate(x, 3.0 + 0.6, z), C(["#8a6a3a", "#7a5a30"][k % 2]));
  b.add(boxGeo(V(x - 0.9, 0, z + 2), V(x + 0.9, 4.6, z + 2.12)), C("#f4f0e6"));
  b.add(new THREE.CylinderGeometry(0.9, 0.9, 0.12, 16, 1, false, 0, Math.PI).rotateX(Math.PI / 2).rotateZ(Math.PI / 2).translate(x, 4.6, z + 2.06), C("#f4f0e6"));
  b.add(boxGeo(V(x - 0.4, 0, z + 2.13), V(x + 0.4, 1.9, z + 2.15)), C("#3a5a3a"));
  for (const dx of [-w / 2 + 0.9, w / 2 - 0.9]) b.add(boxGeo(V(x + dx - 0.35, 1.1, z + 2.01), V(x + dx + 0.35, 2.1, z + 2.03)), C("#2a3a4a"));
};
const stall = (b: Batch, x: number, z: number, k: number) => {
  const col = ["#c0302a", "#2a5aa8", "#e0a030", "#3a8a4a"][k % 4];
  for (const [dx, dz] of [[-1, -0.6], [1, -0.6], [-1, 0.6], [1, 0.6]]) b.add(boxGeo(V(x + dx - 0.05, 0, z + dz - 0.05), V(x + dx + 0.05, 2.0, z + dz + 0.05)), C("#7a5232"));
  for (let s = 0; s < 6; s++) b.add(boxGeo(V(x - 1.15 + 0.383 * s, 2.0, z - 0.8), V(x - 1.15 + 0.383 * (s + 1), 2.08, z + 0.8)), C(s % 2 ? "#f4f0e6" : col));
  b.add(boxGeo(V(x - 1.0, 0.75, z - 0.5), V(x + 1.0, 0.85, z + 0.5)), C("#a8784a"));
  for (let k2 = 0; k2 < 5; k2++) b.add(new THREE.SphereGeometry(0.11, 10, 8).translate(x - 0.7 + 0.35 * k2, 0.96, z + 0.15 * ((k2 % 2) - 0.5)), C(["#e0502a", "#f0c030", "#7ab040", "#e0802a"][(k + k2) % 4]));
};

// ---------------- builders ----------------
// YARD (Uitenhage): the main line along x at z 0; the signal box at SB (base x -1.8..1.8, z -5.4..-2.6, cabin floor y
// 2.4, windows on the +z front), stairs on its +x side; the semaphore SIG at x 5.5; the platform x -19..-8 (z -3.4..-1.3)
// with a bench at BENCH; the station building behind. dyn: train, trolley, arm.
export const SB: V3 = [0, 0, -4], CABY = 2.4, SIG: V3 = [5.5, 0, -1.4], BENCH: V3 = [-11, 0.95, -2.8];
const yard = (s: SetBuild) => {
  const { b } = s;
  b.add(plane(-400, 400, -400, 400, 1, 0), GROUND());
  hills(b, 0, -40, 160, 14, 26, 7);
  track(b, 0, -120, 120);
  track(b, 3.2, -120, 120);
  // signal box
  const Bk = lam("brick", () => ({ map: rep(brickTex(), 3, 2) })), Cr = C("#efe2c0"), Gn = C("#2a5a3a");
  b.add(boxGeo(V(-1.8, 0, -5.4), V(1.8, CABY, -2.6)), Bk);
  b.add(boxGeo(V(-1.85, CABY - 0.05, -5.45), V(1.85, CABY + 0.05, -2.55)), Gn);
  b.add(boxGeo(V(-1.8, CABY, -5.4), V(1.8, CABY + 0.6, -5.3)), Cr); b.add(boxGeo(V(-1.8, CABY, -2.7), V(1.8, CABY + 0.6, -2.6)), Cr);
  for (const x of [-1.8, 1.7]) b.add(boxGeo(V(x, CABY, -5.4), V(x + 0.1, CABY + 2.0, -2.6)), Cr);
  b.add(boxGeo(V(-1.8, CABY + 1.85, -5.4), V(1.8, CABY + 2.0, -2.6)), Cr);
  for (let k = 0; k <= 6; k++) { const x = -1.8 + 0.6 * k; b.add(boxGeo(V(x - 0.04, CABY + 0.6, -2.66), V(x + 0.04, CABY + 1.85, -2.6)), Gn); }
  b.add(boxGeo(V(-1.8, CABY + 0.6, -5.4), V(1.8, CABY + 1.85, -5.35)), C("#f4ecd8"));
  b.add(new THREE.CylinderGeometry(1.9, 1.9, 4.2, 3).rotateZ(Math.PI / 2).rotateX(Math.PI / 6 + Math.PI).scale(1, 0.55, 1).translate(0, CABY + 2.55, -4.0), C("#b8392e"));
  sign(b, "uit", 0, CABY + 2.18, -2.5, 2.6, 0.36, ["UITENHAGE"], "#f4f0e6", "#1c1c20", 300);
  sign(b, "wide", 0, 1.45, -2.59, 2.4, 0.62, ["SIGNALMAN", "J. WIDE"], "#2a5a3a", "#f4e8b0", 190);
  for (let k = 0; k < 9; k++) b.add(boxGeo(V(1.85, 0.27 * k, -1.4 - 0.3 * k), V(2.65, 0.27 * (k + 1), -1.1 - 0.3 * k)), C("#8a6a4a"));
  b.add(boxGeo(V(1.85, CABY - 0.1, -4.2), V(2.65, CABY, -3.9)), C("#8a6a4a"));
  leverFrame(b, -1.5, 1.5, -3.4);
  for (let k = 0; k < 8; k++) b.add(beamBetween(V(-1.3 + 0.37 * k, CABY + 0.16, -3.45), V(-1.3 + 0.37 * k, CABY + 1.3, -3.6), 0.035, 4), C(LCOL[k]));
  const il = new THREE.PointLight("#ffe8c0", 9, 5, 1.5); il.position.set(0, CABY + 1.6, -3.4); s.root.add(il);
  semaphore(s, "arm", SIG[0], SIG[2]);
  // platform + station
  b.add(boxGeo(V(-19, 0, -3.4), V(-8, 0.95, -1.3)), lam("plat", () => ({ map: rep(studs("plat", "#c8c0b0", "#d8d0c0", "#a8a090", 8), 12, 2) })));
  b.add(boxGeo(V(-19, 0.95, -1.45), V(-8, 1.0, -1.3)), C("#f4f0e6"));
  b.add(boxGeo(V(BENCH[0] - 0.9, BENCH[1], BENCH[2] - 0.25), V(BENCH[0] + 0.9, BENCH[1] + 0.45, BENCH[2] + 0.25)), C("#7a5232"));
  b.add(boxGeo(V(BENCH[0] - 0.9, BENCH[1] + 0.45, BENCH[2] - 0.3), V(BENCH[0] + 0.9, BENCH[1] + 0.95, BENCH[2] - 0.22)), C("#7a5232"));
  b.add(boxGeo(V(-18, 0.95, -7.5), V(-9, 4.2, -3.6)), lam("stW", () => ({ map: rep(studs("stw", "#f0e6cc", "#f8eed8", "#d8ccb0", 6), 6, 2) })));
  b.add(new THREE.CylinderGeometry(3.0, 3.0, 9.6, 3).rotateZ(Math.PI / 2).rotateX(Math.PI / 6 + Math.PI).scale(1, 0.5, 1).translate(-13.5, 4.75, -5.55), C("#b8392e"));
  b.add(boxGeo(V(-18.8, 3.4, -3.6), V(-8.2, 3.55, -1.6)), C("#2a5a3a"));
  sign(b, "uit2", -13.5, 3.0, -3.58, 3.6, 0.5, ["UITENHAGE"], "#1c1c20", "#f4e8b0", 300);
  for (let k = 0; k < 3; k++) b.add(boxGeo(V(-16.5 + 2.8 * k, 0.95, -3.61), V(-15.6 + 2.8 * k, 2.8, -3.59)), C("#2a5a3a"));
  // scenery
  for (let k = 0; k < 14; k++) { const x = -60 + 9 * k + 4 * hh(k, 1), z = -10 - 14 * hh(k, 2); if (Math.abs(x) < 5 || (x > -22 && x < -6)) continue; blockTree(b, x, z, 2.4 + 2 * hh(k, 3), k); }
  for (let k = 0; k < 10; k++) { const x = -40 + 9 * k, z = 9 + 8 * hh(k, 4); if (k % 2) aloe(b, x, z, 1 + 0.4 * hh(k, 5)); else scrub(b, x, z, 1.4, k, "#8a9a4a"); }
  for (let k = 0; k < 10; k++) { const x = -50 + 12 * k; b.add(boxGeo(V(x - 0.08, 0, -1.7), V(x + 0.08, 5.2, -1.54)), C("#7a5232")); b.add(boxGeo(V(x - 0.6, 4.8, -1.7), V(x + 0.6, 4.9, -1.54)), C("#7a5232")); }
  sub(s, "train", (g) => train(g));
  sub(s, "trolley", (g) => { g.add(boxGeo(V(-0.7, 0.42, -0.62), V(0.7, 0.52, 0.62)), lam("trolP", () => ({ map: plankTex() })));
    for (const x of [-0.5, 0.5]) for (const z of [-0.53, 0.53]) g.add(new THREE.CylinderGeometry(0.17, 0.17, 0.08, 14).rotateX(Math.PI / 2).translate(x, 0.43, z), C("#2a2a30"));
    g.add(beamBetween(V(-0.7, 0.5, -0.5), V(-1.05, 1.15, -0.5), 0.03, 4), C("#7a5232")); g.add(beamBetween(V(-0.7, 0.5, 0.5), V(-1.05, 1.15, 0.5), 0.03, 4), C("#7a5232"));
    g.add(beamBetween(V(-1.05, 1.15, -0.55), V(-1.05, 1.15, 0.55), 0.035, 4), C("#7a5232")); });
};
// BOX (inside the signal box): floor y 0, room x -3..3, z -1.8..2; the window along the back wall (z -1.8) looks down on
// the line (outside ground y -2.4, the train on the track at z -8); the lever frame along x at z -1.0 (levers lev0..7 at
// x -1.75 + 0.5 k); Jumper's chair at CHAIR; the MISTAKES board on the right wall (x 2.95) at MIST; the calendar CAL.
export const LEVZ = -0.7, LX = (k: number) => -1.75 + 0.5 * k, CHAIR: V3 = [-2.1, 0, 0.5], MIST: V3 = [2.94, 1.75, 0.2], CAL: V3 = [1.25, 2.05, -1.74];
const box = (s: SetBuild) => {
  const { b } = s, P = lam("boxW", () => ({ map: rep(studs("bw", "#e8dcb8", "#f2e6c4", "#d4c8a4", 6), 6, 2) })), Gn = C("#2a5a3a");
  b.add(boxGeo(V(-3, -0.05, -1.8), V(3, 0, 2)), lam("boxF", () => ({ map: rep(plankTex(), 3, 2) })));
  b.add(boxGeo(V(-3, 0, -1.9), V(3, 0.55, -1.8)), P); b.add(boxGeo(V(-3, 2.5, -1.9), V(3, 3.2, -1.8)), P);
  for (let k = 0; k <= 6; k++) b.add(boxGeo(V(-3 + k - 0.05, 0.55, -1.9), V(-3 + k + 0.05, 2.5, -1.8)), Gn);
  b.add(boxGeo(V(-3, 1.72, -1.88), V(3, 1.78, -1.82)), Gn);
  b.add(boxGeo(V(-3.1, 0, -1.9), V(-3, 3.2, 2)), P); b.add(boxGeo(V(3, 0, -1.9), V(3.1, 3.2, 2)), P);
  b.add(boxGeo(V(-3.1, 3.2, -1.9), V(3.1, 3.3, 2)), C("#d8ccaa"));
  for (let k = 0; k < 6; k++) b.add(boxGeo(V(-2.6 + k, 2.62, -1.78), V(-2.25 + k, 2.9, -1.6)), C(k % 2 ? "#5a3a20" : "#2a2a30")); // block instruments
  for (let k = 0; k < 6; k++) b.add(new THREE.SphereGeometry(0.07, 10, 8, 0, 6.3, 0, Math.PI / 2).translate(-2.42 + k, 2.9, -1.69), C("#d8a840"));
  leverFrame(b, -2.1, 2.1, LEVZ);
  for (let k = 0; k < 8; k++) lever(s, "lev" + k, LX(k), LEVZ, LCOL[k]);
  // outside the window: the line below
  b.add(plane(-200, 200, -300, -1.9, 1, -1.4), GROUND());
  track(b, -12, -150, 150, -1.4);
  hills(b, 0, -60, 120, 12, 22, 3);
  for (let k = 0; k < 8; k++) blockTree(b, -40 + 11 * k + 3 * hh(k, 7), -16 - 10 * hh(k, 8), 3 + 2 * hh(k, 9), k);
  const sg = sub(s, "train", (g) => train(g)); sg.visible = false;
  // chair, mug, stove, key board
  b.add(boxGeo(V(CHAIR[0] - 0.3, 0.45, CHAIR[2] - 0.3), V(CHAIR[0] + 0.3, 0.52, CHAIR[2] + 0.3)), C("#7a5232"));
  for (const [dx, dz] of [[-0.25, -0.25], [0.25, -0.25], [-0.25, 0.25], [0.25, 0.25]]) b.add(boxGeo(V(CHAIR[0] + dx - 0.03, 0, CHAIR[2] + dz - 0.03), V(CHAIR[0] + dx + 0.03, 0.45, CHAIR[2] + dz + 0.03)), C("#5a3a20"));
  b.add(boxGeo(V(CHAIR[0] - 0.3, 0.52, CHAIR[2] - 0.3), V(CHAIR[0] - 0.24, 1.2, CHAIR[2] + 0.3)), C("#7a5232"));
  b.add(new THREE.CylinderGeometry(0.28, 0.3, 0.9, 16).translate(2.4, 0.45, 1.4), C("#2a2a30")); b.add(new THREE.CylinderGeometry(0.06, 0.06, 2.4, 8).translate(2.4, 2.1, 1.4), C("#2a2a30"));
  b.add(boxGeo(V(2.98, 1.2, -1.4), V(2.99, 1.4, -0.6)), C("#7a5232"));
  for (let k = 0; k < 4; k++) b.add(boxGeo(V(2.93, 1.0, -1.3 + 0.2 * k), V(2.97, 1.18, -1.25 + 0.2 * k)), C("#d8a840"));
  b.add(new THREE.CylinderGeometry(0.22, 0.22, 0.06, 20).rotateX(Math.PI / 2).translate(0, 2.88, -1.77), C("#f4f0e6")); // clock
  b.add(new THREE.TorusGeometry(0.22, 0.03, 6, 20).translate(0, 2.88, -1.74), C("#5a3a20"));
  for (const [x, z] of [[-1.5, 0.6], [1.5, 0.6]]) { const l = new THREE.PointLight("#ffe8c8", 5, 7, 1.5); l.position.set(x, 2.7, z); s.root.add(l); }
};
// MARKET (1881): a dusty square; stalls along z -4, Cape Dutch houses at z -10, the market sign MKT; the ox cart (dyn
// "oxcart") moves along +x at z 0.6; the owner walks beside it.
export const MKT: V3 = [-3.4, 2.9, -2.6];
const market = (s: SetBuild) => {
  const { b } = s;
  b.add(plane(-300, 300, -300, 300, 1, 0), GROUND());
  hills(b, 0, -40, 150, 12, 20, 11);
  for (let k = 0; k < 6; k++) stall(b, -9 + 3.6 * k, -4.2, k);
  for (let k = 0; k < 5; k++) capeHouse(b, -14 + 7.5 * k, -11, 5.5, k);
  for (let k = 0; k < 8; k++) crateB(b, -10 + 2.9 * k + hh(k, 1), 0, -2.6 - 0.5 * hh(k, 2), 0.45 + 0.2 * hh(k, 3), ["#b8864a", "#a87a40"][k % 2]);
  b.add(boxGeo(V(MKT[0] - 0.08, 0, MKT[2] - 0.08), V(MKT[0] + 0.08, MKT[1], MKT[2] + 0.08)), C("#7a5232"));
  b.add(boxGeo(V(MKT[0] + 1.6, 0, MKT[2] - 0.08), V(MKT[0] + 1.76, MKT[1], MKT[2] + 0.08)), C("#7a5232"));
  sign(b, "mkt", MKT[0] + 0.84, MKT[1] - 0.1, MKT[2] + 0.1, 2.0, 0.9, ["MARKET", "1881"], "#f4e8c8", "#7a2a2a", 210, 0, "Georgia, serif");
  for (let k = 0; k < 6; k++) aloe(b, -20 + 8 * k, 10 + 4 * hh(k, 1), 1.1);
  const oc = sub(s, "oxcart", (g) => oxcart(g)); let li = 0;
  for (const x of [-0.7, 0.6]) for (const sz of [-1, 1]) { const l = new THREE.Group(); l.position.set(x, 0.72, sz * 0.27); const m = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.72, 0.22).translate(0, -0.36, 0), C("#5a3420")); l.add(m); oc.add(l); s.dyn["oxleg" + li++] = l; }
  sub(s, "jackc", (g) => { for (let k = 0; k < 3; k++) crateB(g, 0, 0.6 * k, 0, 0.6, "#c89a5a"); g.add(new THREE.PlaneGeometry(0.58, 1.6).translate(0, 0.9, 0.305), lam("jackS", () => ({ map: stencil("jackS", 400, 1100, ["J", "A", "C", "K"], null, "#c0302a", 280), transparent: true }))); });
};
/** the ox (dyn sub-groups legs) + cart; ox faces +x; cart behind (x -1..-4) */
const oxcart = (b: Batch) => {
  const O = C("#7a4a2a"), Od = C("#5a3420"), Hn = C("#f0e6cc");
  b.add(boxGeo(V(-0.9, 0.7, -0.42), V(0.8, 1.5, 0.42)), O); b.add(boxGeo(V(0.8, 0.9, -0.28), V(1.35, 1.45, 0.28)), O); b.add(boxGeo(V(1.35, 0.85, -0.2), V(1.55, 1.15, 0.2)), C("#d8b8a0"));
  b.add(boxGeo(V(0.3, 1.5, -0.3), V(0.75, 1.72, 0.3)), Od);
  for (const s of [-1, 1]) { b.add(beamBetween(V(1.05, 1.42, s * 0.25), V(1.05, 1.75, s * 0.62), 0.05, 5), Hn); b.add(boxGeo(V(1.35, 1.2, s * 0.21 - 0.02), V(1.4, 1.28, s * 0.21 + 0.02)), C("#1a1a1a")); }
    b.add(boxGeo(V(0.82, 1.5, -0.6), V(0.98, 1.6, 0.6)), C("#8a6a4a")); // yoke
  for (const s of [-1, 1]) b.add(beamBetween(V(0.9, 1.5, s * 0.55), V(-1.4, 0.95, s * 0.55), 0.04, 4), C("#8a6a4a"));
  b.add(boxGeo(V(-4.0, 0.8, -0.8), V(-1.4, 0.92, 0.8)), lam("cartP", () => ({ map: plankTex() })));
  for (const s of [-1, 1]) { b.add(boxGeo(V(-4.0, 0.92, s * 0.8 - 0.04), V(-1.4, 1.25, s * 0.8 + 0.04)), C("#8a6a4a")); b.add(new THREE.CylinderGeometry(0.6, 0.6, 0.1, 12).rotateX(Math.PI / 2).translate(-2.7, 0.6, s * 0.9), C("#6a4a30")); b.add(new THREE.CylinderGeometry(0.12, 0.12, 0.14, 8).rotateX(Math.PI / 2).translate(-2.7, 0.6, s * 0.92), C("#2a2a2a")); }
  for (let k = 0; k < 4; k++) { const x = -3.6 + 0.6 * k; b.add(boxGeo(V(x, 0.92, -0.25), V(x + 0.5, 1.3, 0.25)), C(k % 2 ? "#d8c08a" : "#c8b07a")); }
};
// OFFICE (the railway's district office): x -4..6, back wall z -2; the inspector's desk at DESK, the test frame TF
// (4 levers tl0..3 along x, Jack stands behind it facing +z), the chalk board BOARD on the back wall; MUSEUM at x 14:
// the glass case CASE with the skull, the plaque, a kid and his mum.
export const DESK: V3 = [2.4, 0, -0.6], TF: V3 = [-1.4, 0, -0.7], BOARD: V3 = [0.4, 1.95, -1.96], CASE: V3 = [14, 0, -1.2];
const office = (s: SetBuild) => {
  const { b } = s, W = lam("offW", () => ({ map: rep(studs("ow", "#4a6a5a", "#5a7a6a", "#3a5a4a", 6), 8, 2) })), W2 = lam("musW", () => ({ map: rep(studs("mw", "#e8e0cc", "#f4ecd8", "#d0c8b4", 6), 6, 2) }));
  b.add(boxGeo(V(-5, -0.05, -2), V(19, 0, 4)), lam("offF", () => ({ map: rep(studs("ofl", "#8a5a34", "#9a6a40", "#7a4a28", 6), 24, 6) })));
  b.add(boxGeo(V(-5, 0, -2.1), V(8, 3.4, -2.0)), W); b.add(boxGeo(V(-5.1, 0, -2.1), V(-5, 3.4, 4)), W);
  b.add(boxGeo(V(-5, 0, -2.0), V(8, 0.9, -1.96)), C("#5a3a20"));
  b.add(boxGeo(V(8, 0, -2.1), V(19, 3.4, -2.0)), W2); b.add(boxGeo(V(8, 0, -2.1), V(8.1, 3.4, 4)), W2); b.add(boxGeo(V(19, 0, -2.1), V(19.1, 3.4, 4)), W2);
  // desk + papers + lamp
  b.add(boxGeo(V(DESK[0] - 1.0, 0, DESK[2] - 0.45), V(DESK[0] + 1.0, 0.8, DESK[2] + 0.45)), C("#6a3a1e")); b.add(boxGeo(V(DESK[0] - 1.05, 0.8, DESK[2] - 0.5), V(DESK[0] + 1.05, 0.86, DESK[2] + 0.5)), C("#4a2a14"));
  for (let k = 0; k < 3; k++) b.add(boxGeo(V(DESK[0] - 0.8 + 0.12 * k, 0.86 + 0.012 * k, DESK[2] - 0.2), V(DESK[0] - 0.4 + 0.12 * k, 0.87 + 0.012 * k, DESK[2] + 0.2)), C("#f4f0e0"));
  b.add(new THREE.CylinderGeometry(0.03, 0.06, 0.45, 8).translate(DESK[0] + 0.8, 1.08, DESK[2] - 0.25), C("#2a6a4a")); b.add(new THREE.ConeGeometry(0.16, 0.14, 12).translate(DESK[0] + 0.8, 1.34, DESK[2] - 0.25), C("#2a6a4a"));
  // test frame
  leverFrame(b, TF[0] - 1.0, TF[0] + 1.0, TF[2]);
  for (let k = 0; k < 4; k++) lever(s, "tl" + k, TF[0] - 0.75 + 0.5 * k, TF[2], LCOL[k * 2], 1.1);
  b.add(boxGeo(V(BOARD[0] - 1.15, BOARD[1] - 0.72, -1.99), V(BOARD[0] + 1.15, BOARD[1] + 0.72, -1.97)), C("#5a3a20"));
  sign(b, "crr", -3.4, 2.75, -1.95, 2.4, 0.5, ["CAPE GOVT. RAILWAYS"], "#f4e8c8", "#2a3a2a", 150, 0, "Georgia, serif");
  b.add(new THREE.CylinderGeometry(0.25, 0.25, 0.06, 20).rotateX(Math.PI / 2).translate(3.6, 2.6, -1.96), C("#f4f0e6"));
  // museum
  b.add(boxGeo(V(CASE[0] - 0.8, 0, CASE[2] - 0.5), V(CASE[0] + 0.8, 0.9, CASE[2] + 0.5)), C("#5a3a20"));
  b.add(boxGeo(V(CASE[0] - 0.78, 0.9, CASE[2] - 0.48), V(CASE[0] + 0.78, 2.0, CASE[2] + 0.48)), lam("glass", () => ({ color: "#cfe8f4", transparent: true, opacity: 0.2, depthWrite: false })));
  b.add(boxGeo(V(CASE[0] - 0.3, 0.9, CASE[2] - 0.2), V(CASE[0] + 0.3, 1.0, CASE[2] + 0.2)), C("#2a2a30"));
  // the skull (blocky, clean, museum-white)
  const Bn = C("#efe6cc"), Bd = C("#2a2420");
  b.add(boxGeo(V(CASE[0] - 0.17, 1.0, CASE[2] - 0.16), V(CASE[0] + 0.17, 1.3, CASE[2] + 0.14)), Bn);
  b.add(boxGeo(V(CASE[0] - 0.09, 1.0, CASE[2] + 0.14), V(CASE[0] + 0.09, 1.14, CASE[2] + 0.42)), Bn);
  for (const sx of [-1, 1]) b.add(boxGeo(V(CASE[0] + 0.1 * sx - 0.055, 1.15, CASE[2] + 0.13), V(CASE[0] + 0.1 * sx + 0.055, 1.24, CASE[2] + 0.15)), Bd);
  b.add(boxGeo(V(CASE[0] - 0.08, 1.0, CASE[2] + 0.3), V(CASE[0] + 0.08, 1.02, CASE[2] + 0.43)), C("#f8f2e0"));
  for (const dx of [-3, 3]) { b.add(boxGeo(V(CASE[0] + dx - 0.6, 1.2, -1.99), V(CASE[0] + dx + 0.6, 2.2, -1.97)), C("#3a2a1a")); b.add(boxGeo(V(CASE[0] + dx - 0.52, 1.28, -1.968), V(CASE[0] + dx + 0.52, 2.12, -1.96)), C(dx < 0 ? "#b0a080" : "#8a9a7a")); }
  sign(b, "mus", CASE[0], 2.6, -1.95, 2.0, 0.42, ["MUSEUM"], "#e8e0cc", "#2a2420", 260, 0, "Georgia, serif");
  for (let k = 0; k < 3; k++) { const l = new THREE.PointLight("#ffe0b0", 6, 8, 1.5); l.position.set(-2 + 2.5 * k, 2.9, 0.6); s.root.add(l); }
  for (let k = 0; k < 2; k++) { const l = new THREE.PointLight("#fff0d8", 6, 8, 1.5); l.position.set(12 + 4 * k, 2.9, 0.4); s.root.add(l); }
  sub(s, "bottle", (g) => { g.add(new THREE.CylinderGeometry(0.07, 0.07, 0.26, 14).translate(0, 0.13, 0), lam("btl", () => ({ color: "#3a6a2a", transparent: true, opacity: 0.8 }))); g.add(new THREE.CylinderGeometry(0.03, 0.06, 0.12, 12).translate(0, 0.32, 0), lam("btl", () => ({ color: "#3a6a2a", transparent: true, opacity: 0.8 }))); g.add(new THREE.CylinderGeometry(0.062, 0.062, 0.12, 14).translate(0, 0.07, 0), C("#e0a030")); g.add(new THREE.PlaneGeometry(0.1, 0.08).translate(0, 0.16, 0.072), C("#f4f0e0")); });
  sub(s, "coin", (g) => { for (let k = 0; k < 4; k++) g.add(new THREE.CylinderGeometry(0.06, 0.06, 0.015, 16).translate(0.02 * (k % 2), 0.0075 + 0.016 * k, 0), C("#c8c8d0")); });
};

export const BUILD: Record<SetId, (s: SetBuild) => void> = { yard, box, market, office };

// ---------------- the 3D cast ----------------
const JUMPER: RLook = { shirt: "#1a2a4a", pants: "#1a2a4a", kind: "officer", hat: "rail", tash: "#4a2a18", skin: "#f0c088" };
const JUMPERP: RLook = { ...JUMPER, pegs: true };
const INSP: RLook = { shirt: "#3a3a44", pants: "#2a2a30", kind: "officer", hat: "bowler", tash: "#d8d8d8", skin: "#f2c879" };
const CLERK: RLook = { shirt: "#5a3a2a", pants: "#2a2420", kind: "plain", hat: "rail", skin: "#e8b070" };
const LADY: RLook = { shirt: "#6a3a8a", pants: "#6a3a8a", kind: "plain", hat: "bonnet", hair: "#8a5a2a", skin: "#f4cc90" };
const FARMER: RLook = { shirt: "#8a6a3a", pants: "#4a3a2a", kind: "plain", hat: "bowler", beard: "#6a4a2a", skin: "#e0a870" };
const CIV = (v: number): RLook => ({ shirt: ["#5a3a2a", "#2a3a5a", "#4a4a3a", "#6a2a3a"][v % 4], pants: ["#2a2420", "#3a3a44"][v % 2], kind: "plain", hat: v % 3 === 0 ? "bowler" : "none", hair: ["#3a2a1a", "#8a6a3a", "#1a1a1a"][v % 3], skin: ["#f2c879", "#e8b070", "#f0c890"][v % 3] });
const KIDV: RLook = { shirt: "#e0a030", pants: "#2a3a6a", kind: "plain", hat: "none", hair: "#6a4a2a", skin: "#f4cc90" };
type Cast3 = { av: Map<string, Avatar>; jack: Baboon; whistle: THREE.Mesh; crutch: THREE.Mesh[]; mug: THREE.Mesh };
const CAST = new WeakMap<SetBuild, Cast3>();
const shadowAll = (o: THREE.Object3D) => o.traverse((m) => { if ((m as THREE.Mesh).isMesh) { m.castShadow = true; m.receiveShadow = true; } });
const cast3 = (s: SetBuild): Cast3 => {
  let c = CAST.get(s);
  if (!c) {
    const jack = new Baboon(1); shadowAll(jack.g); s.root.add(jack.g);
    const whistle = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.12, 10).rotateX(Math.PI / 2), C("#d8d8de")); s.root.add(whistle);
    const crutch = [0, 1].map(() => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.25, 0.05), C("#a8743e")); s.root.add(m); return m; });
    const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.12, 12), C("#f4f0e6")); s.root.add(mug);
    c = { av: new Map(), jack, whistle, crutch, mug }; CAST.set(s, c);
  }
  return c;
};
type Act3 = { s: SetBuild; t: number; c: Cast3 };
const av = (a: Act3, key: string, look: RLook, x: number, y: number, z: number, ry: number, p: RPose) => {
  let m = a.c.av.get(key); if (!m) { m = new Avatar(look); shadowAll(m.g); a.s.root.add(m.g); a.c.av.set(key, m); }
  m.g.visible = true; m.g.position.set(x, y, z); m.g.rotation.set(0, ry, 0); m.pose(p); return m;
};
const jack = (a: Act3, x: number, y: number, z: number, ry: number, p: BabPose, s = 1) => { const k = a.c.jack; k.g.visible = true; k.g.position.set(x, y, z); k.g.rotation.set(0, ry, 0); k.g.scale.setScalar(s); k.pose(p, a.t); return k; };
const place = (a: Act3, key: string, x: number, y: number, z: number, ry = 0, rx = 0, rz = 0) => { const g = a.s.dyn[key]; if (!g) return; g.visible = true; g.position.set(x, y, z); g.rotation.set(rx, ry, rz); };
const levR = (a: Act3, key: string, r: number) => { const g = a.s.dyn[key]; if (g) g.rotation.x = r; };
/** a lever throw: rest -0.28, pulled +0.5 (toward +z) with anticipation, overshoot and settle; t0 = the moment it moves */
const throwK = (t: number, t0: number) => {
  const u = t - t0;
  if (u < -0.18) return 0;
  if (u < 0) return -0.12 * Math.sin((Math.PI * (u + 0.18)) / 0.18);
  if (u < 0.14) return smooth(u / 0.14) * 1.12;
  if (u < 0.4) return 1.12 - 0.12 * smooth((u - 0.14) / 0.26);
  return 1;
};
const LREST = 0.28, LPULL = -0.5;
const levAt = (k: number) => LREST + (LPULL - LREST) * k;
/** Jack working lever k of the box frame (stands between the frame and the window, facing +z, into the room); pull 0..1 */
const jackAtLever = (a: Act3, k: number, pull: number, look = 0, face: BabPose["face"] = "focus", hat = false) => {
  jack(a, LX(k) + 0.02, 0, LEVZ - 0.62 + 0.06 * pull, 0, { up: 1, armL: -2.15 + 0.85 * pull, armR: -2.15 + 0.85 * pull, armLz: 0.18 - 0.3 * pull, armRz: 0.18 - 0.3 * pull, lean: -0.08 - 0.12 * pull, head: look, face, hat }, 1.2);
};
/** train x along the line (front at x): a smooth pass at speed v (m/s) through x = xc at time tc */
const trainX = (t: number, tc: number, xc: number, v: number) => xc + v * (t - tc);
const TRAIN_Y = 0;
/** shot helpers */
const T1s = (id: number) => SHOTS[id - 1].b / FPS;

// hook frame (box interior): Jack pulling lever 4, head turned to us, Jumper in his chair with a mug, train outside
const HOOK_TC = 0.0;
const hook3 = (a: Act3, t: number) => {
  const pull = clamp01(throwK(t, HOOK_TC + 0.55));
  levR(a, "lev4", levAt(pull)); for (const k of [0, 1, 2, 3, 5, 6, 7]) levR(a, "lev" + k, k === 1 || k === 6 ? LPULL : LREST);
  jackAtLever(a, 4, pull, 0.28 * smooth((t - HOOK_TC - 0.9) / 0.3), pull > 0.5 ? "smug" : "focus");
  const jp = av(a, "jumper", JUMPERP, CHAIR[0], 0.21, CHAIR[2], 1.9, { sit: true, face: "smile", armR: -1.2, head: 0.2 });
  jp.g.updateMatrixWorld(true); a.c.mug.visible = true; a.c.mug.position.copy(jp.arms[1].localToWorld(V(0, -0.55, 0.05)));
  place(a, "train", trainX(t, HOOK_TC + 1.2, 2, 5), -1.4, -12, 0);
};

/** per-shot 3D action */
const ACT3: Record<number, (a: Act3) => void> = {
  // 1 In South Africa, a baboon ran a railway signal box   (the hook: locked, loop frame)
  1: (a) => hook3(a, a.t),
  // 2 for nine years,   (outside: the train thunders past the box, the arm drops; Jack at the window)
  2: (a) => {
    const t = a.t, u = t - T0s(2);
    place(a, "train", trainX(t, T0s(2) + 0.35, 0, 9), TRAIN_Y, 0, 0);
    a.s.dyn.arm.rotation.z = -0.75 * smooth((u - 0.05) / 0.35);
    jack(a, 0.1, CABY, -3.1, 0.15, { up: 1, armL: -1.6, armR: -1.2, face: "happy", head: 0.3 });
  },
  // 3 and never made a single mistake.   (the MISTAKES board: 0; Jack smug in front of it)
  3: (a) => { const t = a.t; jack(a, 2.2, 0, 0.6, -1.2, { sit: true, face: t > A(0, "mistake") ? "smug" : "calm", head: 0.25 * smooth((t - A(0, "single")) / 0.4), nod: 0.06 * Math.sin(t * 3) }); levR(a, "lev4", LPULL); },
  // 4 It started with a signalman called Jumper Wide.   (Jumper, with legs, under his name board, waving)
  4: (a) => { const t = a.t, w = after(t, A(1, "jumper")); av(a, "jumper", JUMPER, 0.75, 0, -1.9, -0.1, { face: w ? "grin" : "smile", armR: w ? Math.PI - 0.2 + 0.25 * Math.sin(t * 9) : 0, armRz: w ? 0.3 : 0 }); },
  // 5 He got that nickname by jumping between moving trains.   (runs the roof, leaps the gap on "jumping", lands, runs on)
  5: (a) => {
    const t = a.t, X0 = trainX(t, T0s(5), -2, 4.5), tj = A(2, "jumping") - 0.15, gapX = X0 + (CAR1[0] + CAR2[1]) / 2;
    place(a, "train", X0, TRAIN_Y, 0, 0);
    const d = t - tj, jx = gapX + 2.2 * d, air = d > -0.22 && d < 0.22, jy = ROOF + (air ? 0.8 * Math.cos((Math.PI / 2) * d / 0.22) : 0);
    av(a, "jumper", JUMPER, jx, jy, 0, Math.PI / 2, air ? { armL: -2.6, armR: -2.6, armLz: 0.5, armRz: 0.5, legL: -0.9, legR: 0.5, face: "laugh" } : { walk: t * 2.4, stride: 0.8, face: "grin", lean: 0.15, armL: d < 0 && d > -0.4 ? -1.2 : undefined });
  },
  // 6 Until one day, he missed,   (the leap comes up short: he drops into the gap; white flash on the cut)
  6: (a) => {
    const t = a.t, X0 = trainX(t, T0s(6), 3, 4.5), d = Math.max(0.6, A(3, "missed") - T0s(6) + 0.25), u = clamp01((t - T0s(6) - 0.05) / d);
    place(a, "train", X0, TRAIN_Y, 0, 0);
    const gapX = X0 + (CAR1[0] + CAR2[1]) / 2, y = ROOF + 0.75 * Math.sin(Math.PI * Math.min(1, u / 0.55)) * (u < 0.55 ? 1 : 0) - (u > 0.55 ? 2.6 * ((u - 0.55) / 0.45) ** 2 : 0);
    av(a, "jumper", JUMPER, gapX - 1.4 + 1.4 * Math.min(1, u / 0.6), y, 0, Math.PI / 2, { armL: -2.8 + (u > 0.5 ? 0.6 * Math.sin(t * 25) : 0), armR: -2.6 - (u > 0.5 ? 0.6 * Math.sin(t * 25) : 0), armLz: 0.6, armRz: 0.6, legL: -0.9 + (u > 0.5 ? 0.5 : 0), legR: 0.5, face: u > 0.45 ? "shock" : "laugh", tilt: 0.25 * u });
  },
  // 7 and lost both his legs.   (later: on the platform bench, neat wooden legs, crutches; a quiet beat)
  7: (a) => {
    const t = a.t, m = av(a, "jumper", JUMPERP, BENCH[0], BENCH[1] + 0.14, BENCH[2] + 0.05, 1.05, { sit: true, face: "sad", head: -0.1 + 0.25 * smooth((t - A(3, "legs") + 0.2) / 0.5) });
    m.head.rotation.x = 0.35 * smooth((t - A(3, "legs") + 0.3) / 0.4);
    a.c.crutch.forEach((c, i) => { c.visible = true; c.position.set(BENCH[0] + 0.55 + 0.12 * i, BENCH[1] + 0.6, BENCH[2] - 0.1 + 0.1 * i); c.rotation.set(0, 0, 0.18); });
  },
  // 8 So in 1881, he bought a baboon he saw leading an ox cart at the market.
  8: (a) => {
    const t = a.t, u = t - T0s(8), ox = -4.5 + 0.9 * u;
    place(a, "oxcart", ox, 0, 0.6, 0);
    const wk = u * 1.6;
    for (let i = 0; i < 4; i++) { const l = a.s.dyn["oxleg" + i]; if (l) l.rotation.z = 0.35 * Math.sin(wk * Math.PI * 2 + (i % 2 ? Math.PI : 0) + (i > 1 ? 0.6 : 0)); }
    jack(a, ox + 1.4, 0, 1.45, Math.PI / 2, { up: 0.75, walk: wk * 1.3, armL: -0.7, face: "focus", head: 0.5 });
    av(a, "farmer", FARMER, ox - 0.3, 0, 1.6, Math.PI / 2, { walk: wk * 0.9, face: "smile" });
    const jp = av(a, "jumper", JUMPERP, 4.6, 0, 2.6, -2.2, { face: t > A(4, "bought") ? "grin" : "smile", armR: t > A(4, "bought") ? -1.5 : -0.3 });
    a.c.crutch.forEach((c, i) => { jp.g.updateMatrixWorld(true); const p = jp.arms[i].localToWorld(V(0, -0.5, 0)); c.visible = true; c.position.set(p.x, 0.62, p.z); c.rotation.set(0, 0, i ? -0.12 : 0.12); });
    for (let k = 0; k < 3; k++) av(a, "civ" + k, CIV(k), -7 + 4.5 * k, 0, -2.6 + 0.3 * k, 0.2 * (k - 1), { face: "smile", walk: k === 1 ? t * 0.8 : undefined, head: 0.3 * Math.sin(t + k) });
  },
  // 9 His name was Jack.   (close: Jack sits on the JACK crates, turns to us)
  9: (a) => { const t = a.t, u = smooth((t - A(5, "jack") + 0.35) / 0.4); place(a, "jackc", 1.0, 0, -1.2, 0); jack(a, 1.0, 1.8, -1.0, 0, { sit: true, face: u > 0.5 ? "smug" : "calm", head: 0.8 * (1 - u), nod: 0.08 * Math.sin(t * 3) }); place(a, "oxcart", -6, 0, 0.6, 0); },
  // 10 Jack pushed Jumper to work on a little rail trolley.
  10: (a) => {
    const t = a.t, u = t - T0s(10), x = -9 + 1.5 * u;
    place(a, "trolley", x, 0, 0, 0);
    av(a, "jumper", JUMPERP, x + 0.15, 0.21, 0, Math.PI / 2, { sit: true, face: "laugh", armR: Math.PI - 0.3 + 0.2 * Math.sin(t * 8), armRz: 0.2 });
    jack(a, x - 1.3, 0.14, 0, Math.PI / 2, { up: 0.75, walk: u * 2.6, armL: -1.3, armR: -1.3, face: "focus", lean: 0.1 });
  },
  // 11 Then he started watching the signal levers.   (Jumper works the frame; Jack on the floor, head tracking)
  11: (a) => {
    const t = a.t, p1 = clamp01(throwK(t, T0s(11) + 0.4)), p2 = clamp01(throwK(t, A(7, "levers") - 0.1));
    levR(a, "lev2", levAt(p1)); levR(a, "lev5", levAt(p2));
    for (const k of [0, 1, 3, 4, 6, 7]) levR(a, "lev" + k, LREST);
    const sw = smooth((t - A(7, "levers") + 0.5) / 0.4), lx = LX(2) + (LX(5) - LX(2)) * sw, pp = t > A(7, "levers") - 0.2 ? p2 : p1;
    av(a, "jumper", JUMPERP, lx, 0, LEVZ - 0.7, 0, { armL: -2.0 + 0.7 * pp, armR: -2.0 + 0.7 * pp, face: "determined", lean: -0.1 * pp });
    jack(a, 1.2, 0, -0.1, -Math.PI / 2 + 0.4, { sit: true, face: "wide", head: -0.5 + 0.55 * sw, nod: 0.05 * Math.sin(t * 6) });
  },
  // 12 When a train whistled,   (outside: the loco comes on, steam from the whistle)
  12: (a) => { const t = a.t; place(a, "train", trainX(t, T0s(12) + 1.5, 0, 6), TRAIN_Y, 0, 0); a.s.dyn.arm.rotation.z = 0; jack(a, 0.1, CABY, -3.1, 0.15, { up: 1, armL: -1.6, armR: -1.6, face: "wide", head: 0.5 }); },
  // 13 Jack pulled the right lever.   (the yank: anticipation, release, settle)
  13: (a) => {
    const t = a.t, p = clamp01(throwK(t, A(8, "pulled") - 0.05));
    levR(a, "lev4", levAt(p)); for (const k of [0, 1, 2, 3, 5, 6, 7]) levR(a, "lev" + k, LREST);
    jackAtLever(a, 4, p, 0, p > 0.95 ? "happy" : "focus");
    place(a, "train", trainX(t, A(8, "lever") + 0.4, 0, 6), -1.4, -12, 0);
    av(a, "jumper", JUMPERP, CHAIR[0], 0.21, CHAIR[2], 1.9, { sit: true, face: p > 0.9 ? "grin" : "smile", armR: p > 0.9 ? -1.4 : 0 });
  },
  // 14 (the arm drops, the train goes through)
  14: (a) => { const t = a.t; a.s.dyn.arm.rotation.z = -0.75 * smooth((t - T0s(14) + 0.05) / 0.3); place(a, "train", trainX(t, T0s(14) + 0.8, 1, 7), TRAIN_Y, 0, 0); },
  // 15 Then a passenger looked out of the window,   (the train slows past the box; the lady leans out)
  15: (a) => {
    const t = a.t, X = trainX(t, T0s(15) + 1.2, 2, 1.6), lean = smooth((t - T0s(15) + 0.1) / 0.7);
    place(a, "train", X, TRAIN_Y, 0, 0);
    av(a, "lady", LADY, X + PWIN[0], PWIN[1] - 1.55, -0.85, Math.PI, { face: "smile", head: 0, lean: 0.5 * lean, armR: 0, armL: 0 });
    jack(a, 0.3, CABY, -3.05, 0.25, { up: 1, armL: -1.9, armR: -1.9, face: "focus" });
  },
  // 16 and saw a baboon running the signals.   (her POV: Jack at the box window; then her double-take)
  16: (a) => {
    const t = a.t, X = trainX(t, T0s(15) + 1.2, 2, 1.6), rv = A(9, "signals") - 0.1;
    place(a, "train", X, TRAIN_Y, 0, 0);
    const wave = after(t, A(9, "baboon") + 0.3);
    jack(a, 0.3, CABY, -3.05, 0.25, { up: 1, armL: -1.9, armR: wave ? Math.PI - 0.3 + 0.3 * Math.sin(t * 10) : -1.9, armRz: wave ? 0.3 : 0.1, face: wave ? "happy" : "focus", head: wave ? 0.35 : 0 }, 1.2);
    av(a, "lady", LADY, X + PWIN[0], PWIN[1] - 1.55, -0.85, Math.PI, { face: t > rv ? "shock" : "smile", head: 0, lean: 0.5, armR: 0, armL: 0, tilt: t > rv ? 0.12 : 0 });
  },
  // 17 The railway investigated, and put Jack to the test.   (the inspector, then the test frame, the whistle)
  17: (a) => {
    const t = a.t, test = after(t, A(10, "test") - 0.3);
    av(a, "insp", INSP, DESK[0] - 0.1, 0, DESK[2] - 0.75, 0.0, { face: "determined", armR: -1.3, armL: -1.0, lean: 0.12 });
    const cl = av(a, "clerk", CLERK, TF[0] + 1.6, 0, TF[2] + 0.9, -0.9, { face: "determined", armR: test ? -2.0 : -0.2, armRz: 0.2 });
    if (test) { cl.g.updateMatrixWorld(true); a.c.whistle.visible = true; a.c.whistle.position.copy(cl.head.localToWorld(V(0.05, -0.12, 0.3))); a.c.whistle.rotation.set(0, cl.g.rotation.y, 0); }
    jack(a, TF[0] + 0.05, 0, TF[2] - 0.6, 0, { up: 1, face: test ? "focus" : "wide", armL: -1.0, armR: -1.0, head: test ? -0.4 : 0.2 });
    for (let k = 0; k < 4; k++) levR(a, "tl" + k, -LREST);
  },
  // 18 He passed. Perfectly.   (four throws on four whistles; the inspector's jaw drops)
  18: (a) => {
    const t = a.t, t0 = T0s(18) - 0.35, ord = [2, 0, 3, 1];
    const ps = ord.map((k, i) => clamp01(throwK(t, t0 + 0.32 * i)));
    ord.forEach((k, i) => levR(a, "tl" + k, -(LREST + (LPULL - LREST) * ps[i])));
    const cur = Math.min(3, Math.max(0, Math.floor((t - t0 + 0.1) / 0.32))), lx = TF[0] - 0.75 + 0.5 * ord[cur];
    jack(a, lx, 0, TF[2] - 0.6 - 0.06 * ps[cur], 0, { up: 1, face: t > A(11, "perfectly") ? "smug" : "focus", armL: -2.1 + 0.8 * ps[cur], armR: -2.1 + 0.8 * ps[cur], lean: 0.05 });
    av(a, "insp", INSP, DESK[0] - 0.1, 0, DESK[2] - 0.75, -0.35, { face: t > A(11, "perfectly") - 0.05 ? "shock" : "flat", armR: -1.0, lean: t > A(11, "perfectly") ? -0.12 : 0 });
    av(a, "clerk", CLERK, TF[0] + 1.6, 0, TF[2] + 0.9, -0.9, { face: t > A(11, "perfectly") ? "shock" : "determined", armR: -2.0, armRz: 0.2 });
  },
  // 19 So they hired him, for twenty cents a day, and half a bottle of beer every week.
  19: (a) => {
    const t = a.t, hired = after(t, A(12, "hired") + 0.1), beer = after(t, A(12, "half") - 0.1);
    jack(a, DESK[0] - 0.5, 0.86, DESK[2] + 0.1, 0.15, { sit: true, face: beer ? "happy" : hired ? "smug" : "wide", hat: hired, nod: 0.06 * Math.sin(t * 4), armR: beer ? -1.1 : undefined, armRz: 0.1 });
    av(a, "insp", INSP, DESK[0] + 0.6, 0, DESK[2] - 0.85, -0.25, { face: "smile", armL: hired && t < A(12, "twenty") ? -1.3 : 0 });
    place(a, "coin", DESK[0] + 0.15, 0.86, DESK[2] + 0.25, 0);
    if (beer) { const k = pop(t, A(12, "half") - 0.1); place(a, "bottle", DESK[0] - 0.15, 0.86 + 0.25 * Math.max(0, 1 - k), DESK[2] + 0.28, 0); }
  },
  // 20 He worked there until he died in 1890,   (the calendar runs; Jack at the levers, cap on)
  20: (a) => {
    const t = a.t, u = t - T0s(20), k = Math.floor(u / 0.5) % 2, p = clamp01(throwK(t, T0s(20) + 0.2 + 0.5 * Math.floor(u / 0.5)));
    for (let j = 0; j < 8; j++) levR(a, "lev" + j, j === 4 + k ? levAt(p) : j === 4 + (1 - k) ? LPULL : LREST);
    jackAtLever(a, 4 + k, p, 0.4, "focus", true);
  },
  // 21 and his skull is still kept in a museum.   (the case; a kid stares)
  21: (a) => {
    const t = a.t;
    av(a, "kid", KIDV, CASE[0] + 1.15, 0, CASE[2] + 0.8, 0.6, { face: t > A(13, "museum") - 0.3 ? "shock" : "smile", head: -0.3, lift: -0.15 });
    av(a, "mum", CIV(1), CASE[0] - 1.35, 0, CASE[2] + 0.7, Math.PI - 0.7, { face: "smile", head: 0.2 });
  },
  // 22 Send this to the coworker who could be replaced by a baboon.   (Jumper dozes; Jack runs the frame) -> hook
  22: (a) => {
    const t = a.t; if (t >= (Math.round(A(14, "baboon") * FPS) - 2.5) / FPS) { hook3(a, a.t - (TOTAL - 1) / FPS); return; }
    const p = clamp01(throwK(t, T0s(22) + 0.5));
    levR(a, "lev3", levAt(p)); for (const k of [0, 1, 2, 4, 5, 6, 7]) levR(a, "lev" + k, k === 1 || k === 6 ? LPULL : LREST);
    jackAtLever(a, 3, p, 0.6, p > 0.9 ? "smug" : "focus", true);
    av(a, "jumper", JUMPERP, CHAIR[0], 0.21, CHAIR[2], 1.9, { sit: true, face: "sleep", head: 0.2, tilt: 0.25 });
  },
};

export const POSE: Partial<Record<SetId, (s: SetBuild, t: number, id: number) => void>> = {};
for (const sid of ["yard", "box", "market", "office"] as SetId[]) POSE[sid] = (s, t, id) => {
  const c = cast3(s); c.jack.g.visible = false; c.whistle.visible = false; c.mug.visible = false; c.crutch.forEach((m) => (m.visible = false));
  c.av.forEach((m) => (m.g.visible = false));
  for (const k of ["train", "trolley", "oxcart", "jackc", "bottle", "coin"]) if (s.dyn[k]) s.dyn[k].visible = false;
  if (s.dyn.arm) s.dyn.arm.rotation.z = 0;
  ACT3[id]?.({ s, t, c });
  if (s.dyn.oxcart?.visible) { /* ox legs are static blocks; the cart glides */ }
};

// ---------------- effect drawings (numbers and words on objects) ----------------
const CHALK = "#f4f4ea", BOARDC = "#2a3a2e";
/** MISTAKES board, 900 x 700: the count stays 0, the years tick to 9 */
const fxMist = (p: Pen, yrs: number) => { p.poly(rrect(8, 8, 892, 692, 14), BOARDC, 10); txt(p, "YEARS: " + yrs, 450, 170, 96, CHALK, "900", "center", '"Courier New", monospace');
  txt(p, "MISTAKES", 450, 330, 110, "#ffd23a", "900", "center", '"Courier New", monospace'); txt(p, "0", 450, 620, 280, "#ff5a4a", "900", "center", '"Courier New", monospace'); };
/** the test board: whistle pattern + ticks (n ticks), 1100 x 700 */
const fxTest = (p: Pen, n: number, stamp: number) => { const g = p.g; p.poly(rrect(8, 8, 1092, 692, 14), BOARDC, 10); txt(p, "BABOON TEST", 550, 120, 92, CHALK, "900", "center", '"Courier New", monospace');
  const W = ["1 WHISTLE", "3 WHISTLES", "2 WHISTLES", "4 WHISTLES"];
  W.forEach((s, i) => { txt(p, s, 120, 250 + 110 * i, 64, CHALK, "700", "left", '"Courier New", monospace'); if (i < n) txt(p, "✓", 900, 262 + 110 * i, 96, "#7ae05a", "900", "center"); });
  if (stamp > 0) { g.save(); g.translate(760, 420); g.rotate(-0.2); g.scale(stamp, stamp); g.strokeStyle = "#ff5a4a"; g.lineWidth = 14; g.strokeRect(-260, -80, 520, 160); txt(p, "PASSED", 0, 36, 120, "#ff5a4a", "900", "center"); g.restore(); } };
/** the wage board, 1100 x 700 */
const fxWage = (p: Pen, a: number, b: number) => { p.poly(rrect(8, 8, 1092, 692, 14), BOARDC, 10); txt(p, "WAGES · JACK", 550, 120, 88, "#ffd23a", "900", "center", '"Courier New", monospace');
  if (a > 0) txt(p, "20c / DAY", 550, 340, 150 * a, CHALK, "900", "center", '"Courier New", monospace');
  if (b > 0) txt(p, "+ ½ BEER / WEEK", 550, 540, 96 * b, "#ffb84a", "900", "center", '"Courier New", monospace'); };
/** the wall calendar, 600 x 640 */
const fxCal = (p: Pen, y: number) => { p.poly(rrect(10, 10, 590, 630, 18), "#f4f0e4", 8); p.poly(rrect(10, 10, 590, 170, 18), "#c0302a", 8);
  txt(p, "UITENHAGE", 300, 118, 70, "#ffffff", "900", "center"); txt(p, String(y), 300, 440, 200, "#1a2a4a", "900", "center"); };
const fxPlaque = (p: Pen) => { p.poly(rrect(10, 10, 890, 330, 14), "#2a2a2e", 8); txt(p, "JACK", 450, 130, 110, "#ffd23a", "900", "center", "Georgia, serif"); txt(p, "SIGNALMAN · 1881–1890", 450, 250, 56, "#f4f4ea", "700", "center", "Georgia, serif"); };

// ---------------- staging (2D cards) ----------------
type StageFn = (c: Ctx) => void;
/** loco smoke from the chimney while the train moves: a puff every 0.22 s, trailing behind (train-local chimney 2.8, 3.2) */
const smoke = (c: Ctx, X: (t: number) => number, y0: number, z: number, from: number, size = 1.2) => {
  for (let k = 0; k < 8; k++) { const te = Math.floor((c.t - from) / 0.22) * 0.22 + from - 0.22 * k; if (te < from - 1.8) continue; puff(c, te, [X(te) + 2.8 - 1.0 * (c.t - te), y0 + 3.3, z], size, 1.6); }
};
const whistle = (c: Ctx, at0: number, X: (t: number) => number, y0: number, z: number) => { for (let k = 0; k < 4; k++) puff(c, at0 + 0.08 * k, [X(c.t) - 0.7, y0 + 3.6 + 0.1 * k, z], 0.5 + 0.1 * k, 0.6); };
export const STAGE: Record<number, StageFn> = {
  1: (c) => { card(c, "mist9", 900, 700, (p) => fxMist(p, 9), [MIST[0], MIST[1], MIST[2]], 0.95, 0.74, { yaw: -Math.PI / 2 }); card(c, "cal1890", 600, 640, (p) => fxCal(p, 1890), [CAL[0], CAL[1], CAL[2]], 0.5, 0.53, { yaw: 0 }); },
  2: (c) => smoke(c, (t) => trainX(t, T0s(2) + 0.35, 0, 9), 0, 0, T0s(2) - 1),
  3: (c) => { const t = c.t, y = Math.min(9, Math.floor(9 * clamp01((t - T0s(3)) / 0.9))); card(c, "mistb" + y, 900, 700, (p) => fxMist(p, y), [MIST[0], MIST[1], MIST[2]], 0.95, 0.74, { yaw: -Math.PI / 2 }); },
  4: () => {},
  5: (c) => smoke(c, (t) => trainX(t, T0s(5), -2, 4.5), 0, 0, T0s(5) - 1.5),
  6: (c) => smoke(c, (t) => trainX(t, T0s(6), 3, 4.5), 0, 0, T0s(6) - 1.5),
  7: () => {},
  8: () => {},
  9: () => {},
  10: () => {},
  11: (c) => { card(c, "mist0", 900, 700, (p) => fxMist(p, 0), [MIST[0], MIST[1], MIST[2]], 0.95, 0.74, { yaw: -Math.PI / 2 }); card(c, "cal81", 600, 640, (p) => fxCal(p, 1881), [CAL[0], CAL[1], CAL[2]], 0.5, 0.53, { yaw: 0 }); },
  12: (c) => { const X = (t: number) => trainX(t, T0s(12) + 1.5, 0, 6); smoke(c, X, 0, 0, T0s(12) - 1.5); whistle(c, A(8, "whistled") - 0.1, X, 0, 0); },
  13: (c) => { card(c, "mist1", 900, 700, (p) => fxMist(p, 1), [MIST[0], MIST[1], MIST[2]], 0.95, 0.74, { yaw: -Math.PI / 2 }); },
  14: (c) => smoke(c, (t) => trainX(t, T0s(14) + 0.8, 1, 7), 0, 0, T0s(14) - 1.5),
  15: (c) => smoke(c, (t) => trainX(t, T0s(15) + 1.2, 2, 1.6), 0, 0, T0s(15) - 1.5, 1.0),
  16: (c) => smoke(c, (t) => trainX(t, T0s(15) + 1.2, 2, 1.6), 0, 0, T0s(15) - 1.5, 1.0),
  17: (c) => { const t = c.t; card(c, "test0", 1100, 700, (p) => fxTest(p, 0, 0), [BOARD[0], BOARD[1], BOARD[2] + 0.03], 2.2, 1.4, { yaw: 0 }); if (after(t, A(10, "test") - 0.2)) for (let k = 0; k < 2; k++) puff(c, A(10, "test") - 0.2 + 0.5 * k, [TF[0] + 1.7, 1.9, TF[2] + 1.3], 0.2, 0.3); },
  18: (c) => { const t = c.t, t0 = T0s(18) - 0.35, n = Math.max(0, Math.min(4, Math.floor((t - t0 + 0.05) / 0.32) + 1)), st = after(t, A(11, "passed") + 0.3) ? pop(t, A(11, "passed") + 0.3) : 0;
    card(c, `test${n}_${q(st, 10)}`, 1100, 700, (p) => fxTest(p, n, st), [BOARD[0], BOARD[1], BOARD[2] + 0.03], 2.2, 1.4, { yaw: 0 }); },
  19: (c) => { const t = c.t, a = after(t, A(12, "twenty")) ? pop(t, A(12, "twenty")) : 0, b = after(t, A(12, "half")) ? pop(t, A(12, "half")) : 0;
    card(c, `wage${q(a, 10)}_${q(b, 10)}`, 1100, 700, (p) => fxWage(p, a, b), [BOARD[0], BOARD[1], BOARD[2] + 0.03], 2.2, 1.4, { yaw: 0 }); },
  20: (c) => { const t = c.t, y = 1881 + Math.min(9, Math.floor(9 * clamp01((t - T0s(20) - 0.2) / Math.max(0.8, A(13, "1890") - T0s(20))))), k = pop(t, T0s(20) + 0.2 + (y - 1881) * 0.01);
    card(c, "cal" + y, 600, 640, (p) => fxCal(p, y), [CAL[0], CAL[1], CAL[2]], 0.5 * k, 0.53 * k, { yaw: 0 }); card(c, "mist" + (y - 1881), 900, 700, (p) => fxMist(p, y - 1881), [MIST[0], MIST[1], MIST[2]], 0.95, 0.74, { yaw: -Math.PI / 2 }); },
  21: (c) => card(c, "plaque", 900, 340, fxPlaque, [CASE[0], 1.05, CASE[2] + 0.52], 0.66, 0.25, { yaw: 0 }),
  22: (c) => { card(c, "mist9", 900, 700, (p) => fxMist(p, 9), [MIST[0], MIST[1], MIST[2]], 0.95, 0.74, { yaw: -Math.PI / 2 }); card(c, "cal1890", 600, 640, (p) => fxCal(p, 1890), [CAL[0], CAL[1], CAL[2]], 0.5, 0.53, { yaw: 0 }); },
};
void T1s; void M4; void hh; void FPS;
