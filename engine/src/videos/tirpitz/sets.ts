// Places and cast of "Simon the ship's cat" (HMS Amethyst, Yangtze 1949; 9:16 short), in a blocky brick-game style:
// 3D block avatars (rbx.ts), a blocky tuxedo cat and rats, studded baseplates and plastic colours.
// Direction sheet: quarterdeck ceremony / Hong Kong quay / the captain's cabin / the stores in the hold / the post room.
// Palette: navy + white sailors, grey ship, bright river blue, baseplate green, tuxedo black-white cat with green eyes.
// Numbers and words land on objects (chart DAY counter, chalk tally, ration crate, certificate, letter, plaque).
// Avoid: gore (a bandage, not burns), loud effects over the voice, background voices, music, any game logos.
import * as THREE from "three";
import { VfxRig, battle, forestAir, featherBurst } from "./vfx";
import { Avatar, Pig, PigPose, RLook, RPose, SALUTE, CHEER } from "./rbx";
import { Batch, boxGeo, V, lam, M4, plane, hills, beamBetween, palm } from "./props3d";
import { Kit, quad, tri } from "./build";
import { rep, ctex, rng } from "./paint";
import { Pen, SKINS, INK, fxPuff, fxConfetti, Outfit, FrontOpts, fxWord, fxBanner, fxCal, fxSay, fxScore, rrect, txt, fxDoc, fxThink, fxPlane, fxX, fxRing, fxSplash } from "./toon";
import { Stage, CamInfo, person, blob, lidAt, hh, q, Who, tier } from "./cast";
import { V3, smooth, clamp01, LEAD, SetId, at, atN, lineStart, SHOTS, FPS, TOTAL } from "./story";
type P2 = [number, number];
type Ctx = { cam: CamInfo; t: number; out: Stage };
const after = (t: number, c: number) => t >= c - LEAD;
type Act = { lean?: number; dy?: number };
const sway = (t: number, i: number, amp0 = 0.03, hz0 = 0.5) => { const amp = amp0 * 0.45, hz = hz0 * 0.7; return amp * Math.sin(2 * Math.PI * (hz * t + hh(i, 5))) + 0.4 * amp * Math.sin(2 * Math.PI * (1.7 * hz * t + hh(i, 6))); };
const jolt = (t: number, at0: number, amp: number) => { const u = (t - at0 + LEAD) / 0.12; return u < 0 ? 0 : 0.7 * amp * u * Math.exp(1 - u); };
const hop = (t: number, at0: number, h = 0.12, d = 0.3) => {
  const u = (t - at0 + LEAD) / d;
  if (u < -0.35 || u > 1.6) return 0;
  if (u < 0) return -0.25 * h * Math.sin(Math.PI * (u + 0.35) / 0.35);
  if (u <= 1) return h * Math.sin(Math.PI * u);
  return -0.12 * h * Math.sin(Math.PI * (u - 1) / 0.6);
};
const pose = (c: Ctx, i: number, o: Outfit, okey: string, x: number, z: number, fo: FrontOpts & Act, scale = 1, y = 0, shadow = true) => {
  const { lean = 0, dy = 0, ...f } = fo;
  const pl = person(c.cam, { i, o, okey } as Who, x, y + dy, z, { side: false, mirror: false }, { blink: lidAt(c.t, i), ...f }, {}, scale);
  pl.roll = sway(c.t, i) + lean;
  c.out.places.push(pl);
  if (shadow && f.mode !== "fall" && y < 0.05) blob(c.out, x, y, z, scale);
};
const card = (c: Ctx, key: string, cw: number, ch: number, draw: (p: Pen) => void, p: V3, w: number, h: number, extra: Partial<Stage["fx"][number]> = {}) =>
  c.out.fx.push({ key, cw, ch, draw, x: p[0], y: p[1], z: p[2], w, h, ...extra });
const beast = (c: Ctx, key: string, draw: (p: Pen) => void, x: number, z: number, scale = 1, mirror = false, y = 0, shadow = true) => {
  const d = c.cam.pos.distanceTo(new THREE.Vector3(x, 1, z)) / scale;
  c.out.places.push({ key: `${key}|${tier(d)[0]}`, draw, x, y, z, scale, mirror, size: tier(d) });
  if (shadow) blob(c.out, x, 0, z, scale * 1.2);
};
const pop = (t: number, at0: number) => { const u = clamp01((t - at0 + LEAD) / 0.18); return u <= 0 ? 0 : 1 + 0.25 * Math.sin(Math.PI * u) * (1 - u) + (u < 1 ? -0.3 * (1 - u) : 0); };
const puff = (c: Ctx, at0: number, p: V3, size = 0.5, life = 0.45) => { const u = (c.t - at0) / life; if (u < 0 || u >= 1) return; const k = q(u, 16); card(c, `puff${k}`, 300, 300, (pen) => fxPuff(pen, k), p, size, size); };
const word = (c: Ctx, at0: number, s: string, p: V3, w: number, life = 0.9, col = "#fff3b0") => { const u = c.t - at0 + LEAD; if (u < 0 || u > life) return; const k = pop(c.t, at0) * (u > life - 0.12 ? (life - u) / 0.12 : 1); card(c, `word${s}${col}`, 600, 300, (pen) => fxWord(pen, s, col), p, w * k, 0.5 * w * k, { rot: 0.06 * Math.sin(at0 * 7) }); };
const confetti = (c: Ctx, at0: number, p: V3, w: number) => { if (c.t < at0 - LEAD) return; const k = q(((c.t - at0) * 0.35) % 1, 30); card(c, `conf${k}`, 600, 600, (pen) => fxConfetti(pen, k), p, w, w); };
const banner = (c: Ctx, at0: number, s: string, p: V3, w: number, col = "#c0353a", life = 1.8) => { const u = c.t - at0 + LEAD; if (u < 0 || u > life) return; const k = pop(c.t, at0) * (u > life - 0.15 ? (life - u) / 0.15 : 1); card(c, `ban${s}${col}`, 1000, 240, (pen) => fxBanner(pen, s, col), p, w * k, 0.24 * w * k, { rot: 0.03 * Math.sin(at0 * 5) }); };
const stay = (c: Ctx, at0: number, key: string, cw: number, ch: number, draw: (p: Pen) => void, p: V3, w: number, h: number, rot = 0) => { if (!after(c.t, at0)) return; const k = pop(c.t, at0); card(c, key, cw, ch, draw, p, w * k, h * k, { rot }); };
const sayB = (c: Ctx, at0: number, s: string, p: V3, w = 1.0, life = 1.6) => { const u = c.t - at0 + LEAD; if (u < 0 || u > life) return; const k = pop(c.t, at0) * (u > life - 0.12 ? (life - u) / 0.12 : 1); card(c, `say${s}`, 600, 360, (pen) => fxSay(pen, s), p, w * k, 0.6 * w * k); };
const ramp = (t: number, a: number, d: number) => smooth((t - a + LEAD) / d);
const A = (l: number, w: string, n = 0) => (n ? atN(l, w, n) : at(l, w));
const LS = lineStart;
export type SetBuild = { b: Batch; root: THREE.Object3D; kit: Kit; dyn: Record<string, THREE.Object3D> };
const C = (col: string) => lam("c" + col, () => ({ color: col }));
const sub = (s: SetBuild, key: string, fill: (b: Batch) => void) => { const g = new THREE.Group(), b = new Batch(); fill(b); b.build(g); s.root.add(g); s.dyn[key] = g; return g; };
const flag = (s: SetBuild, key: string, x: number, y: number, z: number, w: number, h: number, tex: () => THREE.Texture, ry = 0) => {
  const geo = new THREE.PlaneGeometry(w, h, 14, 6).translate(w / 2, -h / 2, 0);
  const m = new THREE.Mesh(geo, lam("flag" + key, () => ({ map: tex(), side: THREE.DoubleSide })));
  m.position.set(x, y, z); m.rotation.y = ry; m.userData.base = Float32Array.from(geo.attributes.position.array as Float32Array); m.userData.w = w;
  s.root.add(m); s.dyn["flag" + key] = m;
};
const waveFlags = (s: SetBuild, t: number) => {
  for (const k in s.dyn) if (k.startsWith("flag")) {
    const m = s.dyn[k] as THREE.Mesh, base = m.userData.base as Float32Array, w = m.userData.w as number, pos = m.geometry.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) { const x = base[3 * i], y = base[3 * i + 1]; pos.setZ(i, (x / w) * 0.13 * w * Math.sin(x * 3.2 / w * 2 - t * 5 + y * 0.8)); pos.setY(i, y - 0.04 * w * (x / w) ** 2); }
    pos.needsUpdate = true; m.geometry.computeVertexNormals();
  }
};

// ---------------- textures ----------------
/** brick-game baseplate: flat colour with a grid of raised-stud circles */
const studs = (key: string, base: string, hi: string, lo: string, n = 8) => ctex("stud" + key, 512, 512, (g) => {
  g.fillStyle = base; g.fillRect(0, 0, 512, 512); const s = 512 / n;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const cx = (x + 0.5) * s, cy = (y + 0.5) * s; g.fillStyle = lo; g.beginPath(); g.arc(cx + 2, cy + 3, s * 0.3, 0, 6.3); g.fill(); g.fillStyle = hi; g.beginPath(); g.arc(cx, cy, s * 0.3, 0, 6.3); g.fill(); g.fillStyle = base; g.beginPath(); g.arc(cx, cy, s * 0.22, 0, 6.3); g.fill(); }
});
const waterTex = () => ctex("water", 1024, 1024, (g, r) => {
  g.fillStyle = "#3a8ac8"; g.fillRect(0, 0, 1024, 1024);
  for (let k = 0; k < 260; k++) { g.strokeStyle = r() < 0.5 ? "rgba(255,255,255,0.35)" : "rgba(20,60,120,0.25)"; g.lineWidth = 3 + 3 * r(); const x = 1024 * r(), y = 1024 * r(), L = 30 + 50 * r(); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + L / 2, y - 8, x + L, y); g.stroke(); }
});
const plankTex = () => ctex("planks", 512, 512, (g, r) => { for (let y = 0; y < 512; y += 32) { g.fillStyle = r() < 0.5 ? "#c89a62" : "#b8885a"; g.fillRect(0, y, 512, 30); g.fillStyle = "#8a6038"; g.fillRect(0, y + 30, 512, 2); for (let x = (y / 32) % 2 ? 0 : 128; x < 512; x += 256) g.fillRect(x, y, 2, 30); } });
const greyPlate = () => studs("deckG", "#9aa0a6", "#b4bac0", "#7a8086", 10);
const stencil = (key: string, w: number, h: number, lines: string[], bg: string | null, fg: string, size: number, font = '"Courier New", monospace') => ctex("st" + key, w, h, (g) => {
  if (bg) { g.fillStyle = bg; g.fillRect(0, 0, w, h); }
  g.fillStyle = fg; g.textAlign = "center"; g.font = `900 ${size}px ${font}`;
  lines.forEach((s, i) => g.fillText(s, w / 2, h / 2 + size * 0.36 + (i - (lines.length - 1) / 2) * size * 1.1));
});

const sack = (b: Batch, x: number, y: number, z: number, s = 1, col = "#d8c08a") => { b.add(new THREE.BoxGeometry(0.5 * s, 0.4 * s, 0.35 * s).translate(x, y + 0.2 * s, z), C(col)); b.add(new THREE.BoxGeometry(0.2 * s, 0.12 * s, 0.2 * s).translate(x, y + 0.44 * s, z), C(col)); };
const crateB = (b: Batch, x: number, y: number, z: number, s = 0.6, col = "#b8864a") => { b.add(boxGeo(V(x - s / 2, y, z - s / 2), V(x + s / 2, y + s, z + s / 2)), lam("crateP" + col, () => ({ map: plankTex(), color: col }))); };

const stencilT = (key: string, w: number, h: number, lines: string[], bg: string | null, fg: string, size: number, font?: string) => stencil(key, w, h, lines, bg, fg, size, font);

// ---------------- props ----------------
export const DECK = 1.6;
type ShipO = { hull: string; sup: string; funnels: number; band?: boolean; pen?: string };
/** a blocky early-1900s cruiser, bow to +x: hull, deck at y = DECK, bridge, n funnels, two masts, turrets */
const ship = (b: Batch, x0: number, z0: number, o: ShipO) => {
  const m = M4(x0, 0, z0, 0, 1), G = C(o.hull), Gd = C(o.sup), Dk = lam("deckP", () => ({ map: rep(plankTex(), 14, 3) }));
  b.add(boxGeo(V(-12, -0.6, -2.6), V(10, DECK, 2.6)), G, m);
  b.add(new THREE.CylinderGeometry(2.6, 2.6, 2.2, 3, 1).rotateY(Math.PI / 6).scale(1.4, 1, 1).translate(11.2, 0.5, 0), G, m);
  b.add(boxGeo(V(-12, -0.62, -2.62), V(10, 0.0, 2.62)), C("#b0303a"), m);
  b.add(boxGeo(V(-12, DECK - 0.01, -2.55), V(10, DECK, 2.55)), Dk, m);
  b.add(boxGeo(V(1.5, DECK, -1.8), V(6.5, DECK + 2.0, 1.8)), C("#d8dcde"), m);
  b.add(boxGeo(V(3.6, DECK + 2.0, -1.4), V(6.2, DECK + 3.2, 1.4)), C("#e4e8ea"), m);
  for (let k = 0; k < 4; k++) b.add(boxGeo(V(5.4, DECK + 2.5, -1.2 + 0.65 * k), V(6.22, DECK + 2.9, -0.8 + 0.65 * k)), C("#2a3a4a"), m);
  for (let k = 0; k < 5; k++) b.add(new THREE.CircleGeometry(0.16, 14).translate(2.0 + 0.9 * k, DECK + 1.2, 1.81), C("#2a3a4a"), m); // portholes
  for (let k = 0; k < o.funnels; k++) {
    const fx = -3.6 + (o.funnels > 1 ? (4.6 * k) / (o.funnels - 1) : 2);
    b.add(new THREE.CylinderGeometry(0.62, 0.66, 3.2, 18).translate(fx, DECK + 1.6, 0), Gd, m);
    b.add(new THREE.CylinderGeometry(0.63, 0.63, 0.3, 18).translate(fx, DECK + 3.1, 0), C("#1a1a1a"), m);
    if (o.band) { b.add(new THREE.CylinderGeometry(0.635, 0.635, 0.18, 18).translate(fx, DECK + 2.5, 0), C("#151515"), m); b.add(new THREE.CylinderGeometry(0.635, 0.635, 0.18, 18).translate(fx, DECK + 2.32, 0), C("#f4f4f0"), m); b.add(new THREE.CylinderGeometry(0.635, 0.635, 0.18, 18).translate(fx, DECK + 2.14, 0), C("#c0202a"), m); }
  }
  for (const mx of [4.4, -7.5]) { b.add(new THREE.CylinderGeometry(0.08, 0.1, 8, 8).translate(mx, DECK + 4, 0), C("#5a5e62"), m); b.add(boxGeo(V(mx - 1.2, DECK + 6.2, -0.05), V(mx + 1.2, DECK + 6.3, 0.05)), C("#5a5e62"), m); }
  for (const gx of [8.0, -10]) { b.add(new THREE.CylinderGeometry(0.9, 1.0, 0.7, 16).translate(gx, DECK + 0.35, 0), Gd, m); b.add(boxGeo(V(gx, DECK + 0.4, -0.12), V(gx + Math.sign(gx) * 2.4, DECK + 0.6, 0.12)), C("#4a4e52"), m); }
  for (let k = 0; k < 22; k++) for (const sz of [-1, 1]) b.add(boxGeo(V(-11.6 + k, DECK, sz * 2.5 - 0.03), V(-11.55 + k, DECK + 0.6, sz * 2.5 + 0.03)), C("#d8dcde"), m);
  for (const sz of [-1, 1]) b.add(boxGeo(V(-11.6, DECK + 0.58, sz * 2.5 - 0.03), V(10, DECK + 0.62, sz * 2.5 + 0.03)), C("#d8dcde"), m);
  if (o.pen) for (const sz of [-1, 1]) b.add(new THREE.PlaneGeometry(3.4, 0.7).translate(7.6, 0.95, 0).rotateY(sz < 0 ? Math.PI : 0).translate(0, 0, sz * 2.62), lam("pen" + o.pen, () => ({ map: stencilT("pen" + o.pen, 512, 110, [o.pen!], null, "#f4f4f0", 86), transparent: true })), m);
};
const GLASGOW: ShipO = { hull: "#a4acb4", sup: "#8a929a", funnels: 4, pen: "GLASGOW" };
const KENT: ShipO = { hull: "#98a0a8", sup: "#80888e", funnels: 3, pen: "KENT" };
const DRESDEN: ShipO = { hull: "#5e646c", sup: "#4e545a", funnels: 3, band: true, pen: "DRESDEN" };
const island = (b: Batch, cx: number, cz: number, s: number) => { // Robinson Crusoe Island: steep blocky green peaks over brown cliffs
  const G = ["#4a9a44", "#5aa84e", "#3e8a3c"], Br = ["#8a6a4a", "#7a5a3e"];
  for (let k = 0; k < 16; k++) { const x = cx + (hh(k, 1) - 0.5) * 160 * s, z = cz - 30 * s * hh(k, 2), w = (14 + 18 * hh(k, 3)) * s, h = (16 + 42 * hh(k, 4) * (1 - Math.abs(hh(k, 1) - 0.5))) * s;
    b.add(boxGeo(V(x - w / 2, -1, z - w / 2), V(x + w / 2, h * 0.45, z + w / 2)), C(Br[k % 2])); b.add(boxGeo(V(x - w * 0.42, h * 0.45, z - w * 0.42), V(x + w * 0.42, h, z + w * 0.42)), C(G[k % 3])); }
  b.add(boxGeo(V(cx - 90 * s, -1, cz - 10 * s), V(cx + 90 * s, 2.5 * s, cz + 8 * s)), C("#c8b07a")); // beach
};
const lifeboat = (b: Batch) => { // a ship's cutter, bow +x, floor at y 0.25
  const W = C("#8a5a34"), Wd = C("#6a4224");
  b.add(boxGeo(V(-2.2, -0.2, -0.8), V(2.2, 0.55, 0.8)), W); b.add(new THREE.CylinderGeometry(0.8, 0.8, 0.75, 3).rotateY(Math.PI / 6).scale(0.9, 1, 1).translate(2.5, 0.17, 0), W);
  b.add(boxGeo(V(-2.1, 0.25, -0.7), V(2.1, 0.3, 0.7)), Wd); b.add(boxGeo(V(-2.2, 0.55, -0.82), V(2.6, 0.62, 0.82)), C("#f4f0e6"));
  for (let k = 0; k < 3; k++) for (const sz of [-1, 1]) b.add(beamBetween(V(-1.2 + 1.2 * k, 0.65, sz * 0.8), V(-1.6 + 1.2 * k, -0.1, sz * 2.0), 0.04), C("#c8a070"));
};
const blockTree = (b: Batch, x: number, z: number, h: number, k: number) => {
  b.add(boxGeo(V(x - 0.3, 0, z - 0.3), V(x + 0.3, h * 0.45, z + 0.3)), C("#8a5a3a"));
  b.add(boxGeo(V(x - h * 0.3, h * 0.4, z - h * 0.3), V(x + h * 0.3, h, z + h * 0.3)), C(["#4aa84a", "#3a9a44", "#5ab450"][k % 3]));
};
const seaTex = () => ctex("sea", 1024, 1024, (g, r) => {
  g.fillStyle = "#2f7fc0"; g.fillRect(0, 0, 1024, 1024);
  for (let k = 0; k < 300; k++) { g.strokeStyle = r() < 0.55 ? "rgba(255,255,255,0.32)" : "rgba(16,50,110,0.28)"; g.lineWidth = 3 + 3 * r(); const x = 1024 * r(), y = 1024 * r(), L = 30 + 50 * r(); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + L / 2, y - 8, x + L, y); g.stroke(); }
});
const flagRN = () => ctex("flagRN", 256, 160, (g) => { g.fillStyle = "#f4f4f2"; g.fillRect(0, 0, 256, 160); g.fillStyle = "#c8202a"; g.fillRect(0, 66, 256, 28); g.fillRect(114, 0, 28, 160); g.fillStyle = "#1c2a6a"; g.fillRect(0, 0, 100, 60); });

// ---------------- builders ----------------
// SEA (Más a Tierra, March 1915): open blue sea, the island to the north (z -), and three moving ships (dyn groups):
// the Dresden, the Glasgow and the Kent, plus the German cutter. ACT3 places them per shot.
const sea = (s: SetBuild) => {
  const { b } = s;
  b.add(plane(-600, 600, -600, 600, 1, 0), lam("seaW", () => ({ map: rep(seaTex(), 40, 40) })));
  island(b, -10, -75, 0.7);
  sub(s, "dresden", (g) => ship(g, 0, 0, DRESDEN));
  sub(s, "glasgow", (g) => ship(g, 0, 0, GLASGOW));
  sub(s, "kent", (g) => ship(g, 0, 0, KENT));
  sub(s, "boat", (g) => lifeboat(g));
};
// DECK (HMS Glasgow): the ship along x (bow +x) on the open sea; the ceremony crate at CER on the quarterdeck.
export const CER: V3 = [-6.5, DECK, 0];
const deck = (s: SetBuild) => {
  const { b } = s;
  b.add(plane(-500, 500, -500, 500, 1, 0), lam("seaW", () => ({ map: rep(seaTex(), 34, 34) })));
  island(b, 20, -150, 0.9);
  ship(b, 0, 0, GLASGOW);
  crateB(b, CER[0], DECK, CER[2], 0.6, "#f2efe6");
  b.add(new THREE.CylinderGeometry(0.05, 0.05, 3, 8).translate(-11.4, DECK + 1.5, 0), C("#e8e8e4"));
  flag(s, "rn", -11.4, DECK + 2.9, 0, 1.3, 0.8, flagRN, Math.PI);
  for (let k = 0; k < 4; k++) b.add(new THREE.CylinderGeometry(0.3, 0.3, 0.12, 14).rotateX(Math.PI / 2).translate(-3 + 2 * k, DECK + 0.4, -2.45), C("#e8e0d0")); // life rings
  for (let k = 0; k < 3; k++) sack(b, -1.5 + 0.6 * k, DECK, 1.9, 0.9, "#c8b07a");
};
// HOLD (the Dresden's stores): steel bulkheads, shelves, the pig pen of planks with straw at PEN, DRESDEN stencilled on the wall.
export const PEN: V3 = [0.6, 0, 0.1], MENU: V3 = [1.7, 1.65, -1.98];
const hold = (s: SetBuild) => {
  const { b } = s, W = lam("bulk", () => ({ map: rep(studs("bulk", "#6a7078", "#7a8088", "#565c62", 6), 6, 2) }));
  b.add(boxGeo(V(-4, -0.05, -2), V(8, 0, 2.5)), lam("holdF", () => ({ map: rep(studs("hf", "#5a5e62", "#6a6e72", "#4a4e52", 6), 12, 5) })));
  b.add(boxGeo(V(-4, 0, -2.1), V(8, 3, -2.0)), W); b.add(boxGeo(V(-4.1, 0, -2.1), V(-4, 3, 2.5)), W);
  b.add(new THREE.PlaneGeometry(1.9, 0.37).translate(-0.6, 2.05, -1.99), lam("dresW", () => ({ map: stencilT("dresW2", 700, 130, ["S.M.S. DRESDEN"], null, "#e8e0c8", 70), transparent: true })));
  for (let k = 0; k < 5; k++) b.add(boxGeo(V(-3.6 + 1.3 * k, 1.2, -1.95), V(-2.5 + 1.3 * k, 1.26, -1.4)), C("#5a4a3a"));
  for (let k = 0; k < 9; k++) { const x = -3.4 + 0.55 * k; if (k % 3 === 0) sack(b, x, 1.26, -1.7, 0.8); else crateB(b, x, 0, -1.7, 0.5, ["#b8864a", "#a87a40"][k % 2]); }
  // the pen: plank rails on three sides, straw floor
  b.add(boxGeo(V(PEN[0] - 1.0, 0, PEN[2] - 0.9), V(PEN[0] + 1.0, 0.02, PEN[2] + 0.9)), C("#e0c060"));
  for (const [x0, z0, x1, z1] of [[-1, -0.9, 1, -0.9], [-1, -0.9, -1, 0.9], [1, -0.9, 1, 0.9]]) for (const y of [0.25, 0.55]) b.add(beamBetween(V(PEN[0] + x0, y, PEN[2] + z0), V(PEN[0] + x1, y, PEN[2] + z1), 0.05, 4), C("#a8784a"));
  for (const [x, z] of [[-1, -0.9], [1, -0.9], [-1, 0.9], [1, 0.9]]) b.add(boxGeo(V(PEN[0] + x - 0.05, 0, PEN[2] + z - 0.05), V(PEN[0] + x + 0.05, 0.7, PEN[2] + z + 0.05)), C("#8a5a34"));
  b.add(boxGeo(V(PEN[0] + 0.3, 0, PEN[2] + 0.4), V(PEN[0] + 0.9, 0.18, PEN[2] + 0.75)), C("#6a4a30")); // trough
  for (let k = 0; k < 4; k++) b.add(new THREE.CylinderGeometry(0.25, 0.25, 0.8, 14).translate(3.4 + 0.6 * k, 0.4, -1.5), C("#6a4a30"));
  b.add(boxGeo(V(MENU[0] - 0.62, MENU[1] - 0.45, -1.99), V(MENU[0] + 0.62, MENU[1] + 0.45, -1.97)), C("#5a3a20"));
  for (let k = 0; k < 2; k++) { const l = new THREE.PointLight("#ffe0b0", 5, 7, 1.5); l.position.set(-1 + 3.5 * k, 2.6, 0.6); s.root.add(l); }
};
// CABIN (HMS Glasgow's chart room): panelled walls, a chart table, the chart on the bulkhead at CHART.
export const CHART: V3 = [-0.6, 1.55, -1.49];
const cabin = (s: SetBuild) => {
  const { b } = s, P = lam("panel", () => ({ map: plankTex(), color: "#d8b888" }));
  b.add(boxGeo(V(-2.5, -0.05, -1.6), V(2.5, 0, 1.6)), lam("cabFloor", () => ({ map: rep(studs("cf", "#7a4a30", "#8a5a3a", "#6a3a24", 6), 4, 3) })));
  b.add(boxGeo(V(-2.5, 0, -1.6), V(2.5, 2.6, -1.5)), P); b.add(boxGeo(V(2.4, 0, -1.6), V(2.5, 2.6, 1.6)), P); b.add(boxGeo(V(-2.5, 0, -1.6), V(-2.4, 2.6, 1.6)), P);
  b.add(boxGeo(V(-2.5, 2.6, -1.6), V(2.5, 2.7, 1.6)), C("#e8e0d0"));
  b.add(boxGeo(V(-1.6, 0, -1.2), V(0.6, 0.85, -0.3)), C("#7a4a2a")); b.add(boxGeo(V(-1.65, 0.85, -1.25), V(0.65, 0.9, -0.25)), C("#5a3a20"));
  b.add(new THREE.TorusGeometry(0.28, 0.06, 8, 20).translate(1.6, 1.7, -1.49), C("#c8a048")); b.add(new THREE.CircleGeometry(0.27, 20).translate(1.6, 1.7, -1.48), C("#9ad0f0"));
  b.add(boxGeo(V(CHART[0] - 0.82, CHART[1] - 0.62, -1.5), V(CHART[0] + 0.82, CHART[1] + 0.62, -1.49)), C("#5a3a20"));
  const lamp = new THREE.PointLight("#ffd8a0", 6, 6, 1.6); lamp.position.set(0, 2.3, 0.2); s.root.add(lamp);
};
// HALL: x 0 the 1919 Red Cross auction (podium POD, the bid board BOARD on the back wall, the crowd rows at z 0.9..2);
// x 14 the museum room (glass case CASE with the mounted head, plaque, a visitor).
export const POD: V3 = [0, 0, -1.0], BOARD: V3 = [-1.4, 1.95, -1.94], CASE: V3 = [14, 0, -1.2];
const hall = (s: SetBuild) => {
  const { b } = s, W = lam("hallW", () => ({ map: rep(studs("hw", "#a83a3a", "#b84a4a", "#8a2e2e", 6), 8, 2) })), W2 = lam("musW", () => ({ map: rep(studs("mw", "#e8e0cc", "#f4ecd8", "#d0c8b4", 6), 6, 2) }));
  b.add(boxGeo(V(-5, -0.05, -2), V(19, 0, 4)), lam("hallF", () => ({ map: rep(studs("hfl", "#8a5a34", "#9a6a40", "#7a4a28", 6), 24, 6) })));
  b.add(boxGeo(V(-5, 0, -2.1), V(8, 3.4, -2.0)), W); b.add(boxGeo(V(-5.1, 0, -2.1), V(-5, 3.4, 4)), W);
  b.add(boxGeo(V(8, 0, -2.1), V(19, 3.4, -2.0)), W2); b.add(boxGeo(V(8, 0, -2.1), V(8.1, 3.4, 4)), W2); b.add(boxGeo(V(19, 0, -2.1), V(19.1, 3.4, 4)), W2);
  b.add(boxGeo(V(-0.5, 0, -1.4), V(0.5, 1.1, -0.7)), C("#6a3a1e")); b.add(boxGeo(V(-0.6, 1.1, -1.45), V(0.6, 1.16, -0.65)), C("#4a2a14")); // podium
  b.add(new THREE.PlaneGeometry(0.7, 0.5).translate(0, 0.65, -0.69), lam("rcross", () => ({ map: ctex("rcross", 128, 96, (g) => { g.fillStyle = "#f4f4f0"; g.fillRect(0, 0, 128, 96); g.fillStyle = "#d0202a"; g.fillRect(52, 12, 24, 72); g.fillRect(28, 36, 72, 24); }) })));
  b.add(boxGeo(V(BOARD[0] - 0.95, BOARD[1] - 0.6, -1.99), V(BOARD[0] + 0.95, BOARD[1] + 0.6, -1.97)), C("#2a1a10"));
  for (let k = 0; k < 4; k++) b.add(new THREE.CylinderGeometry(0.03, 0.03, 0.6, 8).translate(-3.5 + 2.4 * k, 3.1, -1.9), C("#e8c04a"));
  // museum: the case (wood plinth, glass box), a framed photo, the sign
  b.add(boxGeo(V(CASE[0] - 0.8, 0, CASE[2] - 0.5), V(CASE[0] + 0.8, 0.9, CASE[2] + 0.5)), C("#5a3a20"));
  b.add(boxGeo(V(CASE[0] - 0.78, 0.9, CASE[2] - 0.48), V(CASE[0] + 0.78, 2.1, CASE[2] + 0.48)), lam("glass", () => ({ color: "#cfe8f4", transparent: true, opacity: 0.22, depthWrite: false })));
  b.add(boxGeo(V(CASE[0] - 0.4, 1.0, CASE[2] - 0.45), V(CASE[0] + 0.4, 1.9, CASE[2] - 0.4)), C("#7a4a24")); // the wooden shield
  for (const dx of [-3, 3]) { b.add(boxGeo(V(CASE[0] + dx - 0.6, 1.2, -1.99), V(CASE[0] + dx + 0.6, 2.2, -1.97)), C("#3a2a1a")); b.add(boxGeo(V(CASE[0] + dx - 0.52, 1.28, -1.968), V(CASE[0] + dx + 0.52, 2.12, -1.96)), C(dx < 0 ? "#8aa0b0" : "#b0a080")); }
  b.add(new THREE.PlaneGeometry(2.3, 0.5).translate(CASE[0], 2.55, -1.95), lam("iwm", () => ({ map: stencilT("iwm", 1100, 240, ["IMPERIAL", "WAR MUSEUM"], null, "#2a2420", 96, "Georgia, serif"), transparent: true })));
  for (let k = 0; k < 3; k++) { const l = new THREE.PointLight("#ffe0b0", 6, 8, 1.5); l.position.set(-2 + 2.5 * k, 2.9, 0.6); s.root.add(l); }
  for (let k = 0; k < 2; k++) { const l = new THREE.PointLight("#fff0d8", 6, 8, 1.5); l.position.set(12 + 4 * k, 2.9, 0.4); s.root.add(l); }
};

export const BUILD: Record<SetId, (s: SetBuild) => void> = { sea, deck, hold, cabin, hall };

// ---------------- the 3D cast ----------------
const SAILOR = (v: number): RLook => ({ shirt: "#1c2440", pants: "#1c2440", kind: "sailor", hat: "sailor", skin: ["#f2c879", "#e8b070", "#d8a468"][v % 3] });
const OFFICER: RLook = { shirt: "#1a2236", pants: "#1a2236", kind: "officer", hat: "officer" };
const GERMAN = (v: number): RLook => ({ shirt: "#22263a", pants: "#22263a", kind: "sailor", hat: "german", skin: ["#f2c879", "#e8c090"][v % 2] });
const COOK: RLook = { shirt: "#f4f4f0", pants: "#3a3a44", kind: "plain", hat: "chef", skin: "#f0c080" };
const AUCT: RLook = { shirt: "#3a2a22", pants: "#2a201a", kind: "officer", hat: "none", hair: "#6a6a6a" };
const CIV = (v: number): RLook => ({ shirt: ["#5a3a2a", "#2a3a5a", "#4a4a3a", "#6a2a3a"][v % 4], pants: ["#2a2420", "#3a3a44"][v % 2], kind: "plain", hat: v % 3 === 0 ? "bowler" : "none", hair: ["#3a2a1a", "#8a6a3a", "#1a1a1a"][v % 3], skin: ["#f2c879", "#e8b070", "#f0c890"][v % 3] });
const KIDV: RLook = { shirt: "#e0a030", pants: "#2a3a6a", kind: "plain", hat: "none", hair: "#6a4a2a", skin: "#f4cc90" };
type Cast3 = { av: Map<string, Avatar>; pig: Pig; mount: THREE.Group; fork: THREE.Mesh; bino: THREE.Mesh; gavel: THREE.Mesh; paddles: THREE.Mesh[]; biscuit: THREE.Mesh };
const CAST = new WeakMap<SetBuild, Cast3>();
const shadowAll = (o: THREE.Object3D) => o.traverse((m) => { if ((m as THREE.Mesh).isMesh) { m.castShadow = true; m.receiveShadow = true; } });
const mountHead = () => { // the mounted head: just the blocky pig head on the shield (no gore)
  const g = new THREE.Group(), P = C("#e8a0ae"), S = C("#f0b4c0");
  g.add(new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.38, 0.3), P));
  const sn = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.14, 0.09), S); sn.position.set(0, -0.06, 0.19); g.add(sn);
  for (const sx of [-1, 1]) { const n = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.05, 0.01), C("#a84a60")); n.position.set(0.045 * sx, -0.06, 0.236); g.add(n);
    const e = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.04, 0.14), C("#d88898")); e.position.set(0.15 * sx, 0.2, 0.04); e.rotation.set(0.5, 0, 0.4 * sx); g.add(e);
    const ey = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.06, 0.01), C("#1a1012")); ey.position.set(0.09 * sx, 0.06, 0.152); g.add(ey); }
  return g;
};
const cast3 = (s: SetBuild): Cast3 => {
  let c = CAST.get(s);
  if (!c) {
    const pig = new Pig(1); shadowAll(pig.g); s.root.add(pig.g);
    const mount = mountHead(); mount.scale.setScalar(1.25); s.root.add(mount);
    const fork = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.9, 0.06), C("#c8ccd2")); s.root.add(fork);
    const bino = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.12, 0.16), C("#1a1a1a")); s.root.add(bino);
    const gavel = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.1, 0.1), C("#5a3218")); s.root.add(gavel);
    const paddles: THREE.Mesh[] = []; for (let k = 0; k < 10; k++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.22, 0.02), C("#f4f0e0")); s.root.add(m); paddles.push(m); }
    const biscuit = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.04, 0.14), C("#d8a860")); s.root.add(biscuit);
    c = { av: new Map(), pig, mount, fork, bino, gavel, paddles, biscuit }; CAST.set(s, c);
  }
  return c;
};
type Act3 = { s: SetBuild; t: number; c: Cast3 };
const av = (a: Act3, key: string, look: RLook, x: number, y: number, z: number, ry: number, p: RPose) => {
  let m = a.c.av.get(key); if (!m) { m = new Avatar(look); shadowAll(m.g); a.s.root.add(m.g); a.c.av.set(key, m); }
  m.g.visible = true; m.g.position.set(x, y, z); m.g.rotation.set(0, ry, 0); m.pose(p); return m;
};
const pig = (a: Act3, x: number, y: number, z: number, ry: number, p: PigPose, s = 1, rx = 0) => { const k = a.c.pig; k.g.visible = true; k.g.position.set(x, y, z); k.g.rotation.set(rx, ry, 0); k.g.scale.setScalar(s); k.pose(p, a.t); };
const crew = (a: Act3, x0: number, z0: number, nx: number, nz: number, dx: number, dz: number, ry: number, p: (i: number) => RPose) => {
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) av(a, `crew${i}_${j}`, SAILOR(i + j), x0 + i * dx, DECK, z0 + j * dz, ry, p(i + j * nx));
};
const T0s = (id: number) => SHOTS[id - 1].a / FPS;
const T1s = (id: number) => SHOTS[id - 1].b / FPS;
const place = (a: Act3, key: string, x: number, y: number, z: number, ry = 0, rx = 0, rz = 0) => { const g = a.s.dyn[key]; if (!g) return; g.visible = true; g.position.set(x, y, z); g.rotation.set(rx, ry, rz); };
const bob = (t: number, k = 0) => 0.05 * Math.sin(t * 2.2 + k) + 0.025 * Math.sin(t * 3.7 + 2 * k);
const PIG_Y = -0.36; // swimming: snout and eyes above the water line
/** where the pig sits on the hook crate */
const PIGC: V3 = [CER[0], DECK + 0.6, CER[2]];
const hook3 = (a: Act3, pin = 1) => {
  const t = a.t;
  pig(a, PIGC[0], PIGC[1], PIGC[2], Math.PI - 0.25, { face: pin > 0.5 ? "smug" : "wide", cross: pin > 0.9, nod: 0.05 * Math.sin(t * 2) });
  av(a, "off", OFFICER, CER[0] + 1.0, DECK, CER[2] - 0.5, -0.9, { face: "smile", armR: -1.4 * pin, lean: 0.15 * pin });
  crew(a, CER[0] - 1.6, CER[2] + 1.6, 4, 2, 1.05, 1.1, Math.PI - 0.15, () => SALUTE);
};

/** per-shot 3D action */
const ACT3: Record<number, (a: Act3) => void> = {
  // 1 In 1915, a pig ...   (the hook frame: the pig with her Iron Cross, the crew saluting) — locked for the loop
  1: (a) => hook3(a, 1),
  // 2 swam away from the German Navy   (she paddles toward us, the Dresden behind her)
  2: (a) => {
    const t = a.t, u = t - T0s(2);
    place(a, "dresden", 0, 0, 0, 0);
    pig(a, -2.2, PIG_Y + bob(t), 7 + 0.55 * u, 0.15, { swim: u * 1.6, face: "happy", tail: 0 });
  },
  // 3 and the British gave her an Iron Cross   (the officer pins it on)
  3: (a) => { const pin = smooth((a.t - A(0, "cross") + 0.35) / 0.4); hook3(a, pin); },
  // 4 She lived on the German cruiser Dresden   (in her pen)
  4: (a) => { const t = a.t; pig(a, PEN[0] - 0.2, 0, PEN[2], 0.5 + 0.2 * Math.sin(t * 1.3), { walk: t * 0.8, face: "happy", head: 0.2 * Math.sin(t * 1.7) }); },
  // 5 kept on board as future dinner   (the cook with the giant fork looms; she freezes)
  5: (a) => {
    const t = a.t, u = t - T0s(5);
    pig(a, PEN[0] - 0.1, 0, PEN[2], 0.75, { face: u > 0.25 ? "wide" : "happy", tail: u > 0.25 ? 0 : undefined });
    const ck = av(a, "cook", COOK, PEN[0] + 1.5, 0, PEN[2] - 0.1, -1.6, { face: "grin", armR: -1.5, lean: 0.08 * Math.sin(t * 3) });
    ck.g.updateMatrixWorld(true); const hp = ck.arms[1].localToWorld(V(0, -1.6 * 0.33, 0));
    a.c.fork.visible = true; a.c.fork.position.copy(hp).add(V(0, 0.25, 0)); a.c.fork.rotation.set(0, 0, 0.1);
  },
  // 6 two British warships cornered the Dresden off Robinson Crusoe Island   (wide: they steam in)
  6: (a) => {
    const t = a.t, u = t - T0s(6);
    place(a, "dresden", 0, 0, 0, 0.1);
    place(a, "glasgow", 38 - 5 * u, bob(t, 1) * 0.5, 32 - 4 * u, 2.45);
    place(a, "kent", 20 - 2.2 * u, bob(t, 2) * 0.5, 44 - 5.5 * u, 1.95);
  },
  7: () => {},
  // 8 Rather than surrender, the Germans blew up their own ship, and abandoned it.
  8: (a) => {
    const t = a.t, bl = A(3, "blew"), v = Math.max(0, t - bl);
    place(a, "dresden", 0, -0.25 * v, 0, 0.1, 0.012 * v, 0.004 * v);
    const bu = Math.max(0, t - A(3, "abandoned") + 0.4);
    place(a, "boat", 6 + 0.5 * bu, bob(t, 3), 5 + 1.4 * bu, -1.2);
    for (let i = 0; i < 6; i++) av(a, "g" + i, GERMAN(i), 6 + 0.5 * bu + (-1.5 + 0.6 * i) * Math.cos(1.2), 0.25 + bob(t, 3), 5 + 1.4 * bu + (-1.5 + 0.6 * i) * Math.sin(1.2) * 1 - (i % 2 ? 0.3 : -0.3), -1.2 + Math.PI / 2, { sit: true, face: "worry", armL: -1.3 + 0.5 * Math.sin(t * 5), armR: -1.3 + 0.5 * Math.sin(t * 5) });
  },
  // 9 Everyone got off.   (the cutter, packed, rowing hard away from the burning ship)
  9: (a) => {
    const t = a.t, u = t - T0s(9);
    place(a, "dresden", 0, -1.2 - 0.1 * u, 0, 0.1, 0.05, 0.02);
    const bx = 9 + 0.6 * u, bz = 14 + 1.6 * u;
    place(a, "boat", bx, bob(t, 3), bz, -1.2);
    const ca = Math.cos(-1.2), sa = Math.sin(-1.2);
    for (let i = 0; i < 6; i++) { const lx = -1.5 + 0.6 * i, lz = i % 2 ? 0.3 : -0.3; av(a, "g" + i, GERMAN(i), bx + lx * ca + lz * sa, 0.25 + bob(t, 3), bz - lx * sa + lz * ca, -1.2 - Math.PI / 2, { sit: true, face: i === 2 ? "grin" : "determined", armL: -1.3 + 0.6 * Math.sin(t * 6), armR: -1.3 + 0.6 * Math.sin(t * 6), lean: 0.15 * Math.sin(t * 6) }); }
  },
  // 10 Except the pig.   (alone on the tilting deck; a beat of silence)
  10: (a) => {
    const t = a.t, u = t - T0s(10);
    place(a, "dresden", 0, -1.2 - 0.1 * (T0s(10) - T0s(9)) - 0.08 * u, 0, 0.1, 0.05, 0.02);
    const d = a.s.dyn.dresden; d.updateMatrixWorld(true); const p = d.localToWorld(V(-7.5, DECK, 0.4));
    pig(a, p.x, p.y, p.z, -0.8, { face: u < 0.5 ? "calm" : "wide", head: u > 0.9 ? 0.5 * Math.sin((u - 0.9) * 6) : 0, tail: 0 }, 1, 0.05);
  },
  // 11 An hour later, British sailors spotted something   (the lookout at the rail, binoculars)
  11: (a) => {
    const t = a.t, pt = A(5, "spotted");
    const lk = av(a, "look", SAILOR(1), 0.5, DECK, -2.0, Math.PI, { armL: -2.6, armR: -2.6, armLz: 0.35, armRz: 0.35, face: t > pt ? "shock" : "flat", head: 0 });
    lk.g.updateMatrixWorld(true); const hp = lk.head.localToWorld(V(0, 0, 0.3));
    a.c.bino.visible = true; a.c.bino.position.copy(hp); a.c.bino.rotation.set(0, Math.PI, 0);
    av(a, "mate", SAILOR(2), -1.2, DECK, -1.4, Math.PI - 0.4, { face: t > pt + 0.3 ? "shock" : "smile", armR: t > pt + 0.3 ? -1.6 : 0 });
  },
  // 12 paddling toward them   (low on the water, she paddles at us)
  12: (a) => { const t = a.t, u = t - T0s(12); pig(a, 10, PIG_Y + bob(t), 19 + 0.5 * u, 0, { swim: u * 1.8, face: "happy", tail: 0 }); place(a, "dresden", -10, -2.6, -50, 0.1, 0.06, 0.03); },
  // 13 One sailor dived in to save her   (from Glasgow's rail, an arc into the sea)
  13: (a) => {
    const t = a.t, d0 = A(6, "dived") - 0.25, v = clamp01((t - d0) / 0.7);
    place(a, "glasgow", 12, bob(t, 1) * 0.3, 34, 0);
    pig(a, 11.0, PIG_Y + bob(t), 28.4, 0.6, { swim: t * 1.8, face: "wide", tail: 0 });
    const y = v <= 0 ? DECK : DECK + 1.2 * Math.sin(Math.PI * Math.min(1, v * 1.4)) * (1 - v) + (-1.3 - DECK) * v * v;
    av(a, "diver", SAILOR(0), 12.5, y, 31.4 - 2.2 * v, Math.PI, v <= 0 ? { armL: -0.6, armR: -0.6, face: "determined", lean: 0.2 } : { armL: Math.PI, armR: Math.PI, armLz: 0.1, armRz: 0.1, face: "determined", lean: 1.5 * v });
  },
  // 14 and the panicking pig nearly drowned him   (she scrambles onto his head)
  14: (a) => {
    const t = a.t;
    place(a, "glasgow", 12, bob(t, 1) * 0.3, 34, 0);
    const sink = 0.12 * Math.sin(t * 5), dz = 29.2;
    av(a, "diver", SAILOR(0), 12.3, -1.25 + sink, dz, Math.PI + 0.4, { armL: Math.PI - 0.4 + 0.5 * Math.sin(t * 9), armR: Math.PI - 0.4 + 0.5 * Math.sin(t * 9 + 1.5), armLz: 0.4, armRz: 0.4, face: "shock", tilt: 0.15 * Math.sin(t * 7) });
    pig(a, 12.3, -1.25 + sink + 1.72, dz, Math.PI + 0.4 + 0.3 * Math.sin(t * 4), { face: "panic", kick: 1, tail: 0 }, 0.85, 0.15 * Math.sin(t * 8));
  },
  // 15 They hauled her aboard HMS Glasgow   (dripping on the deck, two sailors with the rope)
  15: (a) => {
    const t = a.t, u = clamp01((t - T0s(15)) / 0.8);
    pig(a, -2.0, DECK + 0.35 * (1 - u) * (1 - u), -1.6, Math.PI - 0.3, { face: u < 1 ? "wide" : "happy", kick: u < 1 ? 0.6 : 0 });
    av(a, "h1", SAILOR(1), -3.2, DECK, -1.0, 2.3, { armL: -1.4, armR: -1.2, face: "grin", lean: -0.2 + 0.1 * u });
    av(a, "h2", SAILOR(2), -0.8, DECK, -0.9, -2.4, { armL: -1.2, armR: -1.4, face: "laugh", lean: -0.15 });
  },
  // 16 and named her Tirpitz, after the German admiral   (TIRPITZ behind her; the portrait)
  16: (a) => { const t = a.t; pig(a, -9.0, DECK, -1.75, Math.PI + 0.1, { face: t > A(7, "admiral") ? "smug" : "happy", nod: 0.08 * Math.sin(t * 3) }); },
  // 17 Then the crew awarded her the Iron Cross, for staying with her ship to the last.
  17: (a) => {
    const t = a.t, pin = smooth((t - A(8, "iron") + 0.3) / 0.45);
    pig(a, PIGC[0], PIGC[1], PIGC[2], Math.PI - 0.25, { face: pin > 0.6 ? "smug" : "calm", cross: pin > 0.9 });
    av(a, "off", OFFICER, CER[0] + 1.0, DECK, CER[2] - 0.5, -0.9, { face: "smile", armR: -1.4 * pin, lean: 0.15 * pin });
    crew(a, CER[0] - 1.6, CER[2] + 1.6, 4, 2, 1.05, 1.1, Math.PI - 0.15, (i) => (t > A(8, "crew") - 0.2 + 0.05 * i ? SALUTE : { face: "smile" }));
  },
  // 18 She became the ship's mascot for a whole year.   (trotting the deck in a sailor cap; the crew cheers)
  18: (a) => {
    const t = a.t, u = t - T0s(18);
    pig(a, -10.4 + 0.9 * u, DECK, -1.2, Math.PI / 2 - 0.5, { walk: u * 2.4, face: "happy", cap: true, cross: true });
    for (let i = 0; i < 4; i++) av(a, "ch" + i, SAILOR(i), -11 + 1.15 * i, DECK, 0.7 + 0.3 * (i % 2), Math.PI + 0.2 * (i - 1.5) * 0.3, CHEER(t + i * 0.4));
  },
  // 19 Later, she was auctioned for the Red Cross, and raised 1,785   (the auctioneer, the paddles)
  19: (a) => {
    const t = a.t, au = av(a, "auct", AUCT, POD[0], 0, POD[2] - 0.6, 0, { face: "grin", armR: -1.3 + (t > A(10, "raised") ? 0.6 * Math.max(0, Math.sin((t - A(10, "raised")) * 9)) : 0) });
    au.g.updateMatrixWorld(true); const gp = au.arms[1].localToWorld(V(0, -0.53, 0.05)); a.c.gavel.visible = true; a.c.gavel.position.copy(gp);
    for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) {
      const k = i + 5 * j, up = Math.sin(t * 2.3 + k * 1.9) > 0.35;
      const m = av(a, `civ${k}`, CIV(k), -2.2 + 1.1 * i + 0.3 * j, 0, 1.2 + 1.0 * j, Math.PI, { face: up ? "grin" : "smile", armR: up ? -2.9 : 0 });
      m.g.updateMatrixWorld(true); const hp = m.arms[1].localToWorld(V(0, -0.65, 0)); const pd = a.c.paddles[k]; pd.visible = up; pd.position.copy(hp).add(V(0, 0.15, 0)); pd.rotation.set(0, Math.PI, 0);
    }
  },
  // 20 And her head is still in the Imperial War Museum in London.   (the case; a kid stares)
  20: (a) => {
    const t = a.t; a.c.mount.visible = true; a.c.mount.position.set(CASE[0], 1.45, CASE[2] - 0.22);
    av(a, "kid", KIDV, CASE[0] + 0.95, 0, CASE[2] + 0.75, Math.PI + 0.5, { face: t > A(11, "museum") ? "shock" : "smile", head: -0.3, lift: -0.15 });
    av(a, "mum", CIV(1), CASE[0] - 1.05, 0, CASE[2] + 0.85, Math.PI - 0.5, { face: "smile", head: 0.2 });
  },
  // 21 Send this to the friend who would switch sides for snacks.   (a biscuit for the pig; then the hook frame)
  21: (a) => {
    const t = a.t; if (t >= (Math.round(A(12, "snacks") * FPS) - 2.5) / FPS) { hook3({ ...a, t: a.t - (TOTAL - 1) / FPS }); return; }
    pig(a, PIGC[0], PIGC[1], PIGC[2], Math.PI - 0.25, { face: t > A(12, "switch") ? "chew" : "happy", cross: true, cap: false, nod: 0.12 * Math.max(0, Math.sin(t * 8)) });
    const sl = av(a, "feed", SAILOR(2), CER[0] + 1.0, DECK, CER[2] - 0.5, -0.9, { face: "grin", armR: -1.5 });
    sl.g.updateMatrixWorld(true); const hp = sl.arms[1].localToWorld(V(0, -0.6, 0)); a.c.biscuit.visible = t < A(12, "switch"); a.c.biscuit.position.copy(hp);
    crew(a, CER[0] - 1.6, CER[2] + 1.6, 4, 2, 1.05, 1.1, Math.PI - 0.15, () => SALUTE);
  },
};

const RIGS = new WeakMap<SetBuild, Map<number, VfxRig>>();
const rig = (s: SetBuild, id: number, mk: () => ConstructorParameters<typeof VfxRig>[1]) => { let m = RIGS.get(s); if (!m) { m = new Map(); RIGS.set(s, m); } let r = m.get(id); if (!r) { r = new VfxRig(s.root, mk()); m.set(id, r); } return r; };
/** fires on the scuttled ship: booms along the hull, every ~0.7 s */
const FIRES = (t0: number, t1: number, base: V3, y = 2.5) => { const o: [number, V3][] = []; let k = 0; for (let t = t0; t < t1; t += 0.6 + 0.5 * hh(k, 1), k++) o.push([t, [base[0] - 8 + 16 * hh(k, 2), base[1] + y, base[2] + (hh(k, 3) - 0.5) * 3]]); return o; };
export const POSE: Partial<Record<SetId, (s: SetBuild, t: number, id: number) => void>> = {};
for (const sid of ["sea", "deck", "hold", "cabin", "hall"] as SetId[]) POSE[sid] = (s, t, id) => {
  const c = cast3(s); c.pig.g.visible = false; c.mount.visible = false; c.fork.visible = false; c.bino.visible = false; c.gavel.visible = false; c.biscuit.visible = false;
  c.paddles.forEach((m) => (m.visible = false)); c.av.forEach((m) => (m.g.visible = false));
  for (const k of ["dresden", "glasgow", "kent", "boat"]) if (s.dyn[k]) s.dyn[k].visible = false;
  ACT3[id]?.({ s, t, c });
  waveFlags(s, t);
  if (id === 8) rig(s, 8, () => battle([[A(3, "blew"), [2, 2.4, 0]], [A(3, "blew") + 0.25, [-5, 2.4, 0.5]], [A(3, "blew") + 0.5, [6, 2.4, -0.5]], ...FIRES(A(3, "blew") + 0.9, T1s(8), [0, 0, 0])], T0s(8))).step(t);
  if (id === 9) rig(s, 9, () => battle(FIRES(T0s(9) - 1, T1s(10), [0, -1.2, 0], 2.2), T0s(9))).step(t);
  if (id === 10) rig(s, 10, () => battle(FIRES(T0s(10) - 1.5, T1s(10), [6, -1.2, 0], 2.2), T0s(10))).step(t);
};

// ---------------- effect drawings (numbers and words on objects) ----------------
const fxBig = (p: Pen, s: string, col: string) => { txt(p, s, 600, 290, s.length > 6 ? 205 : 300, col, "900", "center", "'Inter Display','Inter',sans-serif"); };
/** the chart of the island: coastline, the Dresden marker, two arrows that draw in, MARCH 1915 / CORNERED, 1240 x 1000 */
const fxChart = (p: Pen, u: number, stamp: number) => {
  const g = p.g; p.poly(rrect(8, 8, 1232, 992, 10), "#ece2c4", 8);
  txt(p, "MARCH 1915", 620, 96, 70, "#3a2a1a", "900", "center", "Georgia, serif");
  p.poly([[330, 420], [420, 360], [560, 350], [700, 380], [820, 450], [800, 540], [660, 600], [480, 610], [360, 560], [300, 490]], "#9ac07a", 8);
  txt(p, "ROBINSON CRUSOE", 560, 470, 46, "#2a3a1a", "900", "center", '"Courier New", monospace'); txt(p, "ISLAND", 560, 525, 46, "#2a3a1a", "900", "center", '"Courier New", monospace');
  const dx = 600, dy = 680; p.ell(dx, dy, 46, 22, "#3a3e44", 6); txt(p, "DRESDEN", dx, dy + 80, 44, "#3a3e44", "900", "center", '"Courier New", monospace');
  const arrow = (x0: number, y0: number, x1: number, y1: number, k: number) => { if (k <= 0) return; const x = x0 + (x1 - x0) * k, y = y0 + (y1 - y0) * k; p.stroke([[x0, y0], [x, y]], 16, "#c0353a"); const a = Math.atan2(y1 - y0, x1 - x0); p.poly([[x + 40 * Math.cos(a), y + 40 * Math.sin(a)], [x + 30 * Math.cos(a + 2.3), y + 30 * Math.sin(a + 2.3)], [x + 30 * Math.cos(a - 2.3), y + 30 * Math.sin(a - 2.3)]], "#c0353a", 0); };
  arrow(1150, 900, dx + 70, dy + 30, clamp01(u * 1.6)); arrow(120, 920, dx - 70, dy + 30, clamp01(u * 1.6 - 0.25));
  txt(p, "GLASGOW", 1040, 960, 36, "#c0353a", "900", "center", '"Courier New", monospace'); txt(p, "KENT", 190, 975, 36, "#c0353a", "900", "center", '"Courier New", monospace');
  if (stamp > 0) { g.save(); g.translate(800, 235); g.rotate(-0.16); g.scale(0.85, 0.85); g.scale(stamp, stamp); p.poly(rrect(-250, -70, 250, 70, 12), null, 0); g.strokeStyle = "#c0353a"; g.lineWidth = 12; g.strokeRect(-250, -70, 500, 140); txt(p, "CORNERED", 0, 30, 92, "#c0353a", "900", "center"); g.restore(); }
};
/** chalk menu board in the Dresden's store, 900 x 640 (n chars of the dish revealed) */
const fxMenu = (p: Pen, n: number) => { p.poly(rrect(8, 8, 892, 632, 14), "#2a3a2e", 10); txt(p, "MENU", 450, 130, 96, "#f4f4ea", "900", "center", '"Courier New", monospace');
  const s = "PORK"; txt(p, s.slice(0, n), 450, 380, 220, "#f4f4ea", "900", "center", '"Courier New", monospace'); if (n >= 4) txt(p, "(SOON)", 450, 540, 70, "#ffd23a", "900", "center", '"Courier New", monospace'); };
/** the admiral's portrait in a gilt frame (picture-in-picture), 600 x 760 */
const fxPortrait = (p: Pen) => { p.poly(rrect(8, 8, 592, 752, 16), "#c8a048", 10); p.poly(rrect(50, 50, 550, 640, 8), "#3a4a5a", 6);
  p.poly(rrect(210, 160, 390, 330, 30), "#f2c879", 7); p.ell(255, 230, 12, 16, "#141414", 0); p.ell(345, 230, 12, 16, "#141414", 0);
  p.poly([[205, 300], [300, 320], [395, 300], [380, 470], [320, 560], [300, 470], [280, 560], [220, 470]], "#f4f4f0", 7); // the forked beard
  p.poly([[150, 640], [180, 470], [420, 470], [450, 640]], "#1a2236", 7); p.poly(rrect(200, 120, 400, 170, 10), "#1a2236", 6);
  txt(p, "ADMIRAL VON TIRPITZ", 300, 712, 40, "#3a2410", "900", "center", "Georgia, serif"); };
/** the citation scroll (handwriting), 900 x 600, n chars */
const CIT = ["Iron Cross,", "for staying with", "her ship to the last."];
const CIT_N = CIT.reduce((a, s) => a + s.length, 0);
const fxCitation = (p: Pen, n: number) => { const g = p.g; p.poly([[20, 30], [880, 10], [870, 580], [12, 570]], "#fbf3dc", 7);
  let left = n; g.font = "italic 700 70px 'Latin Modern Roman Slanted', Georgia, serif"; g.fillStyle = "#2a2a6a"; g.textAlign = "left";
  CIT.forEach((s, li) => { if (left <= 0) return; let x = 70; const y = 160 + 150 * li; for (let k = 0; k < s.length && left > 0; k++, left--) { g.save(); g.translate(x, y + 2 * Math.sin(k * 1.7 + li)); g.rotate(0.03 * Math.sin(k * 2.3)); g.fillText(s[k], 0, 0); g.restore(); x += g.measureText(s[k]).width + 0.5; } }); };
/** the calendar flipping through the year, 600 x 640 */
const MON = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
const fxMonth = (p: Pen, m: number) => { p.poly(rrect(10, 10, 590, 630, 18), "#f4f0e4", 8); p.poly(rrect(10, 10, 590, 170, 18), "#c0353a", 8);
  txt(p, m >= 12 ? "1916" : "1915", 300, 120, 90, "#ffffff", "900", "center"); txt(p, m >= 12 ? "1 YEAR" : MON[(m + 2) % 12], 300, m >= 12 ? 430 : 450, m >= 12 ? 120 : 210, "#1c2440", "900", "center");
  txt(p, "MASCOT", 300, 580, 60, "#c0353a", "900", "center"); };
/** the bid board: the total climbs to 1,785, 1000 x 640 */
const fxBoard = (p: Pen, v: number) => { p.poly(rrect(8, 8, 992, 632, 14), "#1a120c", 10); txt(p, "RED CROSS", 500, 120, 80, "#e8262f", "900", "center");
  txt(p, "£" + v.toLocaleString("en-GB"), 500, 400, v >= 1000 ? 230 : 250, "#ffd23a", "900", "center", '"Courier New", monospace'); txt(p, "LOT 1 · TIRPITZ", 500, 560, 54, "#f4f0e0", "900", "center", '"Courier New", monospace'); };
const fxPlaque = (p: Pen) => { p.poly(rrect(10, 10, 890, 330, 14), "#2a2a2e", 8); txt(p, "TIRPITZ", 450, 130, 100, "#ffd23a", "900", "center", "Georgia, serif"); txt(p, "H.M.S. GLASGOW · 1915", 450, 250, 56, "#f4f4ea", "700", "center", "Georgia, serif"); };
const fxLater = (p: Pen) => { p.poly(rrect(10, 10, 790, 250, 18), "#1a1a1a", 8); txt(p, "1 HOUR LATER", 400, 165, 110, "#ffd23a", "900", "center", '"Courier New", monospace'); };

// ---------------- staging (2D cards) ----------------
type StageFn = (c: Ctx) => void;
const ring = (c: Ctx, key: string, p: V3, t: number, w = 1.2) => { const k = q((t * 0.6) % 1, 16); card(c, key + k, 600, 600, (pen) => fxRing(pen, k), [p[0], 0.03, p[2]], w, w, { flat: true }); };
const splash = (c: Ctx, at0: number, p: V3, w = 2.2, life = 0.8) => { const u = (c.t - at0) / life; if (u < 0 || u >= 1) return; const k = q(u, 16); card(c, `spl${k}`, 800, 800, (pen) => fxSplash(pen, k), [p[0], p[1] + w * 0.35, p[2]], w, w); };
export const STAGE: Record<number, StageFn> = {
  1: () => {},
  2: (c) => { const u = c.t - T0s(2); ring(c, "r2", [-2.2, 0, 7 + 0.55 * u], c.t, 1.4); },
  3: () => {},
  4: () => {},
  5: (c) => { const t = c.t, n = Math.max(0, Math.min(4, Math.floor((t - A(1, "dinner") + 0.1) / 0.09))); card(c, "menu" + n, 900, 640, (p) => fxMenu(p, n), [MENU[0], MENU[1], MENU[2] + 0.03], 1.2, 0.853); },
  6: () => {},
  7: (c) => { const t = c.t, u = q(clamp01((t - T0s(7) - 0.1) / 1.3), 24), st = after(t, A(2, "island")) ? pop(t, A(2, "island")) : 0; card(c, `chart${u}_${q(st, 10)}`, 1240, 1000, (p) => fxChart(p, u, st), [CHART[0], CHART[1], CHART[2] + 0.02], 1.6, 1.29); },
  8: () => {}, 9: () => {}, 10: () => {},
  11: (c) => { const t = c.t, k = pop(t, T0s(11) + 0.05); if (t < A(5, "spotted") + 0.3) card(c, "later", 800, 260, fxLater, [0.4, DECK + 2.3, -1.6], 1.1 * k, 0.357 * k); },
  12: (c) => { const u = c.t - T0s(12); ring(c, "r12", [10, 0, 19 + 0.5 * u], c.t, 1.4); },
  13: (c) => { splash(c, A(6, "dived") + 0.42, [12.5, 0, 29.4], 2.6); ring(c, "r13", [11.0, 0, 28.4], c.t, 1.3); },
  14: (c) => { const t = c.t; for (let k = 0; k < 3; k++) splash(c, T0s(14) + 0.35 * k + 0.1 * (k % 2), [12.3 + 0.5 * (k - 1), 0, 29.2 + 0.25 * k], 1.6 + 0.3 * k, 0.6); ring(c, "r14", [12.3, 0, 29.2], t, 2.0); },
  15: (c) => { for (let k = 0; k < 3; k++) { const u = ((c.t * 1.4 + k / 3) % 1); card(c, `drip${q(u, 8)}`, 300, 300, (pen) => fxPuff(pen, q(u, 8)), [-2.0 + 0.2 * (k - 1), DECK + 0.4 - 0.4 * u, -1.6], 0.18, 0.18); } },
  16: (c) => { const t = c.t, k = pop(t, A(7, "tirpitz"));
    if (after(t, A(7, "tirpitz"))) card(c, "bigTIRPITZ", 1200, 380, (p) => fxBig(p, "TIRPITZ", "#ffd23a"), [-9.0, DECK + 1.02, -1.15], 2.0 * k, 0.633 * k);
    if (after(t, A(7, "admiral"))) { const k2 = pop(t, A(7, "admiral")); card(c, "portrait", 600, 760, fxPortrait, [-9.0, DECK + 1.56, -1.2], 0.4 * k2, 0.507 * k2, { rot: 0.06 }); } },
  17: (c) => { const t = c.t; if (after(t, A(8, "staying"))) { const n = Math.round(CIT_N * clamp01((t - A(8, "staying") + 0.1) / 1.6)), k = pop(t, A(8, "staying")); card(c, "cit" + n, 900, 600, (p) => fxCitation(p, n), [CER[0] + 0.35, DECK + 1.55, CER[2] - 0.6], 0.72 * k, 0.48 * k, { rot: -0.05 }); } },
  18: (c) => { const t = c.t, m = Math.max(0, Math.min(12, Math.floor(12 * clamp01((t - A(9, "mascot")) / Math.max(0.6, A(9, "year") - A(9, "mascot") + 0.2))))); card(c, "cal" + m, 600, 640, (p) => fxMonth(p, m), [-8.7, DECK + 1.7, -0.4], 0.75, 0.8); },
  19: (c) => { const t = c.t, v = Math.round(1785 * smooth(clamp01((t - A(10, "auctioned")) / Math.max(0.8, A(10, "£1,785") - A(10, "auctioned") + 0.2)))), vq = v >= 1785 ? 1785 : Math.round(v / 15) * 15; card(c, "board" + vq, 1000, 640, (p) => fxBoard(p, vq), [BOARD[0], BOARD[1], BOARD[2] + 0.03], 1.85, 1.184); },
  20: (c) => card(c, "plaque", 900, 340, fxPlaque, [CASE[0], 1.05, CASE[2] + 0.1], 0.66, 0.25),
  21: () => {},
};
void fxConfetti; void fxBanner; void confetti; void LS; void ramp; void beast; void lineStart; void atN; void fxScore; void jolt; void hop; void quad; void tri; void fxWord; void sway; void lidAt; void tier; void person; void at; void hills; void fxSay; void fxThink; void fxPlane; void fxX; void sayB; void fxDoc; void banner; void word; void palm; void stay; void blob; void pose; void puff; void SKINS; void INK; void forestAir; void featherBurst; void blockTree; void waterTex; void greyPlate; void KENT;
