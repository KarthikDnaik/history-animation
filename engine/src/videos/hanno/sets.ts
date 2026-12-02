// Places and cast of "The Pope's elephant" (Hanno, Rome 1514-16; 9:16 short, reference "money haircut" house style).
import * as THREE from "three";
import { VfxRig, battle, forestAir, featherBurst } from "./vfx";
import { Batch, boxGeo, V, lam, M4, plane, hills, beamBetween, palm } from "./props3d";
import { Kit, quad, tri } from "./build";
import { rep, ctex, rng } from "./paint";
import { room2, bookcase, table2 } from "./decor";
import { fxNote, bearSide, BearOpts, dogSide, DogOpts, fxZ } from "./toon";
import { fxHeartFx } from "./toon";
import { Pen, SKINS, INK, fxPuff, fxConfetti, Outfit, FrontOpts, fxWord, fxBanner, fxCal, fxSay, fxScore, rrect, txt, fxDoc, fxThink, fxPlane, fxX } from "./toon";
import { Stage, CamInfo, person, blob, lidAt, hh, q, Who, tier, light2D } from "./cast";
import { V3, smooth, clamp01, LEAD, SetId, at, atN, lineStart, SHOTS, FPS, TOTAL } from "./story";
type P2 = [number, number];
type Ctx = { cam: CamInfo; t: number; out: Stage };
const after = (t: number, c: number) => t >= c - LEAD;
type Act = { lean?: number; dy?: number };
type StageFn = (c: Ctx) => void;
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

// ---------------- painted textures (reference look: warm, grungy, hand-painted) ----------------
const U2 = (r: () => number, a: number, b: number) => a + (b - a) * r();
const blot = (g: CanvasRenderingContext2D, x: number, y: number, rad: number, rgb: string, a: number) => {
  const gr = g.createRadialGradient(x, y, 0, x, y, rad); gr.addColorStop(0, `rgba(${rgb},${a})`); gr.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = gr; g.fillRect(x - rad, y - rad, 2 * rad, 2 * rad);
};
const speck = (g: CanvasRenderingContext2D, r: () => number, W: number, H: number, n: number, a = 0.05) => {
  for (let i = 0; i < n; i++) { g.fillStyle = r() < 0.5 ? `rgba(255,246,225,${a})` : `rgba(40,24,12,${a})`; g.fillRect(r() * W, r() * H, 1 + r() * 2.5, 1 + r() * 2.5); }
};
/** warm painted plaster with grime blotches and a darker skirt (reference shop walls) */
const plasterTex = (key: string, base: string, grime: string) => ctex("plaster" + key, 1024, 1024, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 70; i++) blot(g, r() * 1024, r() * 1024, U2(r, 60, 260), r() < 0.7 ? grime : "255,244,214", U2(r, 0.05, 0.16));
  for (let i = 0; i < 26; i++) { const x = r() * 1024, gr = g.createLinearGradient(0, 0, 0, 1024); gr.addColorStop(0, `rgba(${grime},0)`); gr.addColorStop(1, `rgba(${grime},0.18)`); g.fillStyle = gr; g.fillRect(x, 400 + 300 * r(), U2(r, 20, 90), 1024); }
  speck(g, r, 1024, 1024, 9000, 0.05);
});
/** warm blocky prison stone (reference: beige blocks, dark mortar, mossy grime) */
const blockTex = () => ctex("blockWarm", 1024, 1024, (g, r) => {
  g.fillStyle = "#5c4a38"; g.fillRect(0, 0, 1024, 1024);
  const RH = 128;
  for (let row = 0; row < 8; row++) {
    let x = row % 2 ? -110 : 0;
    while (x < 1024) {
      const w = U2(r, 170, 290), l = 0.85 + 0.25 * r();
      const c = `rgb(${Math.round(196 * l)},${Math.round(172 * l)},${Math.round(132 * l)})`;
      const draw = (ox: number) => {
        g.fillStyle = c; g.fillRect(ox + 6, row * RH + 6, w - 12, RH - 12);
        g.fillStyle = "rgba(255,246,220,0.16)"; g.fillRect(ox + 6, row * RH + 6, w - 12, 7);
        g.fillStyle = "rgba(40,28,16,0.22)"; g.fillRect(ox + 6, row * RH + RH - 16, w - 12, 10);
        g.fillStyle = "rgba(40,28,16,0.14)"; g.fillRect(ox + w - 16, row * RH + 6, 10, RH - 12);
        for (let k = 0; k < 4; k++) blot(g, ox + w * r(), row * RH + RH * r(), U2(r, 15, 50), r() < 0.5 ? "70,60,30" : "255,240,210", 0.12);
      };
      draw(x); if (x + w > 1024) draw(x - 1024);
      x += w;
    }
  }
  for (let i = 0; i < 40; i++) blot(g, r() * 1024, r() * 1024, U2(r, 60, 200), r() < 0.6 ? "60,52,26" : "40,30,20", U2(r, 0.08, 0.2));
  speck(g, r, 1024, 1024, 12000, 0.07);
});
/** wide warm floorboards with grain (reference shop floors) */
const boardsTex = (key: string, base: [number, number, number]) => ctex("boards" + key, 1024, 1024, (g, r) => {
  const N = 6, BW = 1024 / N;
  for (let i = 0; i < N; i++) {
    const l = 0.86 + 0.24 * r(), c = `rgb(${Math.round(base[0] * l)},${Math.round(base[1] * l)},${Math.round(base[2] * l)})`;
    g.fillStyle = c; g.fillRect(i * BW, 0, BW, 1024);
    for (let k = 0; k < 26; k++) { g.strokeStyle = `rgba(60,30,12,${U2(r, 0.08, 0.22)})`; g.lineWidth = U2(r, 1, 3.5); const x0 = i * BW + BW * r(); g.beginPath(); g.moveTo(x0, 0); for (let y = 0; y <= 1024; y += 32) g.lineTo(x0 + 6 * Math.sin(y / 90 + k) + 3 * Math.sin(y / 23 + i), y); g.stroke(); }
    for (let k = 0; k < 2; k++) { const y = 1024 * r(); g.fillStyle = "rgba(40,20,8,0.5)"; g.beginPath(); g.ellipse(i * BW + BW * r(), y, 10, 16, 0, 0, 6.3); g.fill(); }
    g.fillStyle = "rgba(30,14,6,0.6)"; g.fillRect(i * BW, 0, 4, 1024);
    const sy = 1024 * r(); g.fillRect(i * BW, sy, BW, 3);
  }
  for (let i = 0; i < 30; i++) blot(g, r() * 1024, r() * 1024, U2(r, 80, 220), r() < 0.6 ? "40,20,8" : "255,230,180", U2(r, 0.05, 0.12));
  speck(g, r, 1024, 1024, 8000, 0.05);
});
/** small wood-grain swatch for furniture */
const grainTex = (key: string, base: string) => ctex("grain" + key, 512, 512, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  for (let k = 0; k < 60; k++) { g.strokeStyle = `rgba(50,24,10,${U2(r, 0.06, 0.2)})`; g.lineWidth = U2(r, 1, 3); const y0 = 512 * r(); g.beginPath(); g.moveTo(0, y0); for (let x = 0; x <= 512; x += 24) g.lineTo(x, y0 + 5 * Math.sin(x / 70 + k) + 2 * Math.sin(x / 17 + k)); g.stroke(); }
  for (let i = 0; i < 14; i++) blot(g, r() * 512, r() * 512, U2(r, 40, 120), r() < 0.5 ? "40,20,8" : "255,230,180", 0.08);
  speck(g, r, 512, 512, 3000, 0.05);
});
const strawTex = () => ctex("straw", 512, 512, (g, r) => {
  g.fillStyle = "#b08a48"; g.fillRect(0, 0, 512, 512);
  for (let k = 0; k < 2600; k++) { const x = 512 * r(), y = 512 * r(), a = r() * 6.3, L = U2(r, 8, 26); g.strokeStyle = ["rgba(232,196,110,0.8)", "rgba(150,110,50,0.7)", "rgba(206,168,86,0.8)"][k % 3]; g.lineWidth = U2(r, 1, 2.4); g.beginPath(); g.moveTo(x, y); g.lineTo(x + L * Math.cos(a), y + L * Math.sin(a)); g.stroke(); }
});
const W_ = (key: string, base: string) => lam("w" + key, () => ({ map: grainTex(key, base) }));
const C = (col: string) => lam("c" + col, () => ({ color: col }));
export type SetBuild = { b: Batch; root: THREE.Object3D; kit: Kit; dyn: Record<string, THREE.Object3D> };
const sub = (s: SetBuild, key: string, fill: (b: Batch) => void) => { const g = new THREE.Group(), b = new Batch(); fill(b); b.build(g); s.root.add(g); s.dyn[key] = g; return g; };

// ---------------- props ----------------
const GOLD = "#e0aa3a";
/** a porcelain cup on a saucer (coffee: cream cup, black coffee; tea: white cup with a blue band, amber tea) */
const cup3 = (b: Batch, x: number, y: number, z: number, tea: boolean, s = 1, ry = 0) => {
  const m = M4(x, y, z, ry, s), P = C(tea ? "#f4f6fa" : "#f2ead8");
  b.add(new THREE.CylinderGeometry(0.11, 0.1, 0.014, 22).translate(0, 0.007, 0), P, m);
  b.add(new THREE.CylinderGeometry(0.06, 0.042, 0.075, 18, 1, true).translate(0, 0.052, 0), lam(tea ? "cupT" : "cupC", () => ({ color: tea ? "#f4f6fa" : "#f2ead8", side: THREE.DoubleSide })), m);
  b.add(new THREE.CircleGeometry(0.056, 18).rotateX(-Math.PI / 2).translate(0, 0.078, 0), C(tea ? "#b8742c" : "#2e1a10"), m);
  b.add(new THREE.TorusGeometry(0.022, 0.006, 6, 12, Math.PI * 1.3).rotateZ(-Math.PI * 0.65).translate(0.064, 0.055, 0), P, m);
  if (tea) b.add(new THREE.CylinderGeometry(0.061, 0.058, 0.01, 18, 1, true).translate(0, 0.075, 0), C("#4a72c0"), m);
};
/** a Swedish copper coffee pot (tall, tapered, long spout) */
const coffeePot = (b: Batch, x: number, y: number, z: number, s = 1, ry = 0) => {
  const m = M4(x, y, z, ry, s), Cu = lam("copper2", () => ({ map: grainTex("cu", "#8a4a2c") })), D = C("#3a2418");
  const pr: THREE.Vector2[] = [[0, 0], [0.13, 0], [0.14, 0.02], [0.13, 0.16], [0.1, 0.28], [0.085, 0.31], [0.09, 0.33], [0, 0.33]].map(([a, c]) => new THREE.Vector2(a, c));
  b.add(new THREE.LatheGeometry(pr, 24), Cu, m);
  b.add(new THREE.SphereGeometry(0.075, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2).translate(0, 0.33, 0), Cu, m);
  b.add(new THREE.SphereGeometry(0.022, 8, 6).translate(0, 0.41, 0), D, m);
  b.add(beamBetween(V(0.1, 0.08, 0), V(0.25, 0.3, 0), 0.016, 8), Cu, m);
  b.add(new THREE.TorusGeometry(0.07, 0.014, 6, 14, Math.PI).rotateZ(Math.PI / 2).translate(-0.13, 0.17, 0), D, m);
};
/** a round porcelain teapot with a blue band */
const teaPot = (b: Batch, x: number, y: number, z: number, s = 1, ry = 0) => {
  const m = M4(x, y, z, ry, s), P = C("#f4f6fa"), Bl = C("#4a72c0");
  b.add(new THREE.SphereGeometry(0.15, 22, 14).scale(1, 0.82, 1).translate(0, 0.13, 0), P, m);
  b.add(new THREE.CylinderGeometry(0.152, 0.152, 0.03, 22).translate(0, 0.13, 0), Bl, m);
  b.add(new THREE.CylinderGeometry(0.075, 0.08, 0.03, 18).translate(0, 0.255, 0), P, m);
  b.add(new THREE.SphereGeometry(0.025, 8, 6).translate(0, 0.285, 0), Bl, m);
  b.add(beamBetween(V(0.12, 0.1, 0), V(0.25, 0.22, 0), 0.02, 8), P, m);
  b.add(new THREE.TorusGeometry(0.075, 0.016, 6, 14, Math.PI * 1.2).rotateZ(Math.PI * 0.4).translate(-0.15, 0.14, 0), P, m);
};
const candle = (b: Batch, x: number, y: number, z: number, h = 0.2) => {
  b.add(new THREE.CylinderGeometry(0.08, 0.09, 0.02, 14).translate(x, y + 0.01, z), C("#b88a3a"));
  b.add(new THREE.CylinderGeometry(0.025, 0.025, h, 10).translate(x, y + 0.02 + h / 2, z), C("#f2ead0"));
  b.add(new THREE.SphereGeometry(0.02, 8, 6).scale(1, 1.8, 1).translate(x, y + h + 0.06, z), lam("flameC", () => ({ color: "#ffd890", emissive: "#ffa030", emissiveIntensity: 3.0 })));
};
/** rough plank table */
const plankTable = (b: Batch, x: number, z: number, w: number, d: number, h: number) => {
  const T = W_("tbl", "#8a5a32");
  for (let k = 0; k < 4; k++) b.add(boxGeo(V(x - w / 2, h - 0.06, z - d / 2 + (k * d) / 4 + 0.004), V(x + w / 2 + 0.02 * Math.sin(k * 3), h, z - d / 2 + ((k + 1) * d) / 4 - 0.004)), T);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.add(boxGeo(V(x + sx * (w / 2 - 0.12) - 0.05, 0, z + sz * (d / 2 - 0.1) - 0.05), V(x + sx * (w / 2 - 0.12) + 0.05, h - 0.06, z + sz * (d / 2 - 0.1) + 0.05)), T);
  b.add(boxGeo(V(x - w / 2 + 0.1, 0.18, z - 0.03), V(x + w / 2 - 0.1, 0.25, z + 0.03)), T);
};
const stool = (b: Batch, x: number, z: number) => {
  const T = W_("stool", "#7a4a28");
  b.add(new THREE.CylinderGeometry(0.2, 0.2, 0.05, 16).translate(x, 0.48, z), T);
  for (let k = 0; k < 3; k++) { const a = (k / 3) * 6.28; b.add(beamBetween(V(x + 0.1 * Math.cos(a), 0.46, z + 0.1 * Math.sin(a)), V(x + 0.2 * Math.cos(a), 0, z + 0.2 * Math.sin(a)), 0.022, 6), T); }
};
/** a royal crown (dynamic object in the palace: it falls in shot 11) */
const crownMesh = () => {
  const g = new THREE.Group(), G = new THREE.MeshLambertMaterial({ color: GOLD });
  g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.15, 0.1, 28, 1, true), G));
  g.add(new THREE.Mesh(new THREE.SphereGeometry(0.145, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.9, 1).translate(0, 0.03, 0), new THREE.MeshLambertMaterial({ color: "#a8243a" })));
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2;
    const c = new THREE.Mesh(new THREE.ConeGeometry(0.035, k % 2 ? 0.08 : 0.14, 6).translate(0, 0.05 + (k % 2 ? 0.04 : 0.07), 0), G); c.position.set(0.155 * Math.cos(a), 0, 0.155 * Math.sin(a)); g.add(c);
    if (k % 2 === 0) { const p = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 6), new THREE.MeshLambertMaterial({ color: "#fbf6ea" })); p.position.set(0.155 * Math.cos(a), 0.2, 0.155 * Math.sin(a)); g.add(p); }
    const j = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 6).scale(1, 1.2, 0.6), new THREE.MeshLambertMaterial({ color: ["#2a6ad0", "#c4243a", "#2a9a5a", "#c4243a"][k % 4] })); j.position.set(0.162 * Math.cos(a + 0.4), 0, 0.162 * Math.sin(a + 0.4)); j.lookAt(0, 0, 0); g.add(j);
  }
  return g;
};
/** the reference's close-up hand: a dark plum ball on a stick arm */
const handMesh = () => {
  const g = new THREE.Group(), M = new THREE.MeshLambertMaterial({ color: "#2a1838" });
  g.add(new THREE.Mesh(new THREE.SphereGeometry(0.075, 20, 14), M));
  const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 1.4, 10).translate(0, 0.7, 0), M); arm.rotation.z = -1.25; g.add(arm);
  return g;
};

/** transparent grime overlay (dark blotches, drips, darker floor line) hung just in front of a wall */
const grimeTex = () => ctex("grime", 1024, 512, (g, r) => {
  g.clearRect(0, 0, 1024, 512);
  for (let i = 0; i < 55; i++) blot(g, r() * 1024, r() * 512, U2(r, 50, 200), r() < 0.8 ? "50,30,14" : "255,236,200", U2(r, 0.06, 0.2));
  for (let i = 0; i < 30; i++) { const x = r() * 1024, y0 = 200 + 200 * r(), gr = g.createLinearGradient(0, y0, 0, 512); gr.addColorStop(0, "rgba(50,30,14,0)"); gr.addColorStop(1, "rgba(50,30,14,0.22)"); g.fillStyle = gr; g.fillRect(x, y0, U2(r, 14, 60), 512 - y0); }
  const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, "rgba(40,24,10,0.35)"); gr.addColorStop(0.25, "rgba(40,24,10,0)"); gr.addColorStop(0.8, "rgba(40,24,10,0)"); gr.addColorStop(1, "rgba(40,24,10,0.3)");
  g.fillStyle = gr; g.fillRect(0, 0, 1024, 512);
});
const grime = (b: Batch, x0: number, x1: number, z: number, H: number) =>
  b.add(new THREE.PlaneGeometry(x1 - x0, H).translate((x0 + x1) / 2, H / 2, z), lam("grimeM", () => ({ map: grimeTex(), transparent: true, depthWrite: false })));



// ---------------- Hanno (2D toon card): a young white elephant, side view facing right, 600 x 480 drawn at 3x ----------------
// ground at y 410 (card placed at [x, 0.354 h, z]); head right, trunk at x ~500-560.
type HO = { eye?: "calm" | "smug" | "happy" | "sleep" | "wide" | "pained"; kneel?: number; trunk?: "down" | "up" | "curl" | "droop"; bow?: boolean;
  parade?: boolean; flip?: boolean; ear?: number; sweat?: boolean; mouth?: "smile" | "o" | "wave" | "flat" };
const HIDE = "#ebe6e2", HIDE2 = "#cfc7c2", EARIN = "#f0c8c2", NAIL = "#f6f0e2";
const fxHanno = (o: HO) => (p: Pen) => {
  const g = p.g; g.save(); g.scale(3, 3); if (o.flip) { g.translate(600, 0); g.scale(-1, 1); }
  const kn = o.kneel ?? 0, dy = 46 * kn, GY = 410;
  const leg = (x: number, top: number, col: string, w = 46) => {
    p.poly([[x - w / 2, top], [x + w / 2, top], [x + w / 2 + 2, GY], [x - w / 2 - 2, GY]], col, 7);
    for (const k of [-1, 0, 1]) p.ell(x + k * 13, GY - 5, 7, 6, NAIL, 2.5);
  };
  // far legs (darker); when kneeling the front pair folds (shorter, knees forward)
  leg(188, 300 + dy * 0.6, HIDE2); leg(372, 300 + dy, HIDE2);
  p.line([[118, 230 + dy * 0.5], [100, 290 + dy * 0.5], [104, 330 + dy * 0.5]], HIDE2, 9);            // tail
  p.ell(100, 336 + dy * 0.5, 9, 13, "#8a7d76", 3);
  g.save(); g.translate(0, dy * 0.75); g.translate(270, 260); g.rotate(0.07 * kn); g.translate(-270, -260);
  p.ell(268, 248, 158, 108, HIDE, 9);                                                                   // body
  p.ell(268, 300, 120, 30, "rgba(110,90,90,0.10)", 0);
  for (const [x, y, r] of [[210, 210, 10], [300, 190, 8], [330, 270, 7], [180, 270, 6]]) p.ell(x, y, r, r * 0.6, "rgba(150,130,125,0.18)", 0);
  if (o.parade) { // red and gold caparison, gem collar
    const bl: P2[] = [[178, 168], [350, 160], [372, 300], [160, 306]];
    p.poly(bl, "#b8202a", 8); p.band([[164, 292], [370, 286]], "#e8b43a", 12, 0, "butt"); p.band([[182, 178], [348, 170]], "#e8b43a", 8, 0, "butt");
    for (let k = 0; k < 8; k++) { const x = 168 + 28 * k; p.stroke([[x, 304], [x, 320]], 5, "#e8b43a"); p.ell(x, 322, 5, 5, "#e8b43a", 2); }
    p.ell(266, 232, 24, 24, "#e8b43a", 4); p.ell(266, 232, 11, 11, "#b8202a", 0);
    // little gold tower (howdah)
    p.poly([[222, 160], [312, 156], [306, 104], [228, 108]], "#e0aa3a", 7); p.poly([[216, 108], [318, 104], [300, 82], [234, 86]], "#b8202a", 6);
    for (let k = 0; k < 3; k++) p.ell(246 + 22 * k, 132, 6, 9, "#5a2a6a", 2);
  }
  // head + ear
  const hx = 448, hy = 196, eo = o.ear ?? 0;
  p.ell(hx, hy, 84, 86, HIDE, 9);
  const ear: P2[] = [[hx - 34, hy - 70], [hx - 112 - 8 * eo, hy - 52], [hx - 124 - 10 * eo, hy + 20], [hx - 96 - 6 * eo, hy + 86], [hx - 44, hy + 66], [hx - 26, hy]];
  p.poly(ear, HIDE, 8); p.poly([[hx - 44, hy - 52], [hx - 100 - 7 * eo, hy - 38], [hx - 108 - 8 * eo, hy + 16], [hx - 86 - 5 * eo, hy + 66], [hx - 50, hy + 50]], EARIN, 0);
  if (o.parade) { p.poly([[hx - 30, hy - 72], [hx + 50, hy - 84], [hx + 66, hy - 30], [hx - 10, hy - 20]], "#b8202a", 6); p.band([[hx - 24, hy - 26], [hx + 62, hy - 34]], "#e8b43a", 8, 0, "butt"); p.ell(hx + 20, hy - 58, 10, 12, "#2a6ad0", 3); }
  if (o.bow) { // a big red gift ribbon on top of the head
    const bx = hx + 4, by = hy - 84;
    p.poly([[bx, by], [bx - 62, by - 40], [bx - 70, by + 8], [bx - 8, by + 8]], "#d0303a", 6); p.poly([[bx, by], [bx + 62, by - 44], [bx + 74, by + 6], [bx + 8, by + 8]], "#d0303a", 6);
    p.poly([[bx - 6, by + 6], [bx - 30, by + 50], [bx - 14, by + 52], [bx + 2, by + 14]], "#b8202a", 5); p.poly([[bx + 6, by + 6], [bx + 30, by + 46], [bx + 44, by + 40], [bx + 12, by + 10]], "#b8202a", 5);
    p.ell(bx, by + 2, 15, 13, "#e84850", 5);
  }
  // trunk
  const tm = o.trunk ?? "down", sx = hx + 62, sy = hy + 34;
  const T: P2[] = tm === "up" ? [[sx, sy], [sx + 40, sy - 22], [sx + 66, sy - 76], [sx + 74, sy - 132], [sx + 92, sy - 150]]
    : tm === "curl" ? [[sx, sy], [sx + 30, sy + 40], [sx + 40, sy + 96], [sx + 22, sy + 126], [sx - 2, sy + 112], [sx + 8, sy + 92]]
    : tm === "droop" ? [[sx - 6, sy], [sx + 6, sy + 60], [sx + 4, sy + 120], [sx - 6, sy + 158], [sx + 4, sy + 166]]
    : [[sx, sy], [sx + 26, sy + 50], [sx + 30, sy + 110], [sx + 46, sy + 150], [sx + 62, sy + 150]];
  p.line(T.slice(0, 3), HIDE, 38); p.line(T.slice(2), HIDE, 26); p.stroke(T.slice(0, 3), 38, HIDE);
  for (let i = 1; i < 6; i++) { const a = T[Math.min(T.length - 1, Math.floor(i * (T.length - 1) / 6))], b = T[Math.min(T.length - 1, Math.floor(i * (T.length - 1) / 6) + 1)]; const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2; p.stroke([[mx - 9, my - 3], [mx + 9, my + 3]], 2.5, "rgba(36,23,38,0.35)"); }
  const tip = T[T.length - 1]; p.ell(tip[0], tip[1], 13, 11, HIDE, 5);
  // small tusk
  // mouth
  const mo = o.mouth ?? "smile", ax = hx + 22, ay = hy + 52;
  if (mo === "o") p.ell(ax, ay, 9, 11, "#5a2a34", 4);
  else if (mo === "wave") p.stroke([[ax - 18, ay], [ax - 9, ay - 5], [ax, ay], [ax + 9, ay - 5], [ax + 16, ay]], 4, INK);
  else if (mo === "flat") p.stroke([[ax - 14, ay], [ax + 14, ay]], 4, INK);
  else p.stroke([[ax - 16, ay - 4], [ax - 2, ay + 6], [ax + 14, ay - 2]], 4, INK);
  // eye (sleepy-lidded house style)
  const ex = hx + 30, ey = hy - 14, eye = o.eye ?? "calm";
  if (eye === "happy") p.stroke([[ex - 12, ey + 3], [ex, ey - 7], [ex + 12, ey + 3]], 5, INK);
  else if (eye === "sleep") p.stroke([[ex - 12, ey], [ex, ey + 6], [ex + 12, ey]], 5, INK);
  else if (eye === "pained") { p.stroke([[ex - 12, ey - 8], [ex + 8, ey], [ex - 12, ey + 8]], 5, INK); p.stroke([[ex - 18, ey - 20], [ex + 8, ey - 12]], 4.5, INK); }
  else if (eye === "wide") { p.ell(ex, ey, 15, 16, "#ffffff", 4); p.ell(ex + 3, ey + 1, 6, 6, INK, 0); }
  else {
    p.ell(ex, ey, 11, 12, INK, 0); p.ell(ex + 4, ey - 3, 3.5, 3.5, "#ffffff", 0);
    const lid = eye === "smug" ? 4 : 1; p.ell(ex, ey - 12 + lid * 2.5, 15, 10, HIDE, 0, 180, 360); p.stroke([[ex - 14, ey - 3 + lid * 1.6], [ex + 13, ey - 4 + lid * 1.6]], 4.5, INK);
  }
  p.ell(hx + 12, hy + 22, 13, 7, "rgba(240,150,150,0.35)", 0);                                         // cheek
  if (o.sweat) { p.poly([[hx - 20, hy - 66], [hx - 6, hy - 30], [hx - 20, hy - 18], [hx - 34, hy - 30]], "#9ad4f4", 4); }
  g.restore();
  // near legs
  leg(220, 300 + dy * 0.6, HIDE); leg(402, 300 + dy, HIDE);
  g.restore();
};
/** place Hanno on the ground at (x, z); w = card width */
const HW = 2.7;
const hanno = (c: Ctx, x: number, z: number, o: HO = {}, w = HW, shadow = true) => {
  const h = w * 0.8, k = `${o.eye ?? "c"}${q(o.kneel ?? 0, 6)}${o.trunk ?? "d"}${o.bow ? "b" : ""}${o.parade ? "p" : ""}${o.flip ? "f" : ""}${q(o.ear ?? 0, 4)}${o.sweat ? "s" : ""}${o.mouth ?? "m"}`;
  card(c, `hanno${k}`, 1800, 1440, fxHanno(o), [x, 0.354 * h, z], w, h, { rot: 0.004 * Math.sin(c.t * 1.3) });
  if (shadow) blob(c.out, x, 0, z, w * 0.5);
};
const earAt = (t: number) => 0.5 + 0.5 * Math.sin(t * 2.4);
const sparkle = (c: Ctx, p: V3, w: number, ph = 0) => { const u = ((c.t * 1.1 + ph) % 1 + 1) % 1; if (u > 0.5) return; const k = Math.sin(Math.PI * u / 0.5); card(c, `spk${q(k, 6)}`, 200, 200, (pen) => { const g = pen.g; g.fillStyle = "#fffbe8"; g.beginPath(); g.moveTo(100, 10); g.lineTo(115, 85); g.lineTo(190, 100); g.lineTo(115, 115); g.lineTo(100, 190); g.lineTo(85, 115); g.lineTo(10, 100); g.lineTo(85, 85); g.closePath(); g.fill(); }, p, w * k, w * k, { soft: true, glow: 1.4 } as Partial<Stage["fx"][number]>); };
/** water spray: an arc of droplets from the trunk tip (right) falling to the left; u = 0..1 progress, 800 x 500 */
const fxSpray = (u: number, ph: number) => (p: Pen) => {
  for (let k = 0; k < 60; k++) {
    const along = ((ph + rnd2(k, 1)) % 1) * Math.min(1, u * 1.4); if (along <= 0.02) continue;
    const x = 760 - 700 * along, y = 90 + 380 * along * along - 260 * along + 26 * (rnd2(k, 2) - 0.5) + 50 * along * (rnd2(k, 3) - 0.5);
    const r = 9 + 11 * rnd2(k, 4);
    p.ell(x, y, r, r * 1.3, k % 3 ? "#bfe8ff" : "#8ed0f6", 3);
  }
};
const rnd2 = (k: number, s: number) => { const x = Math.sin(k * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); };
const drips = (c: Ctx, p: V3, ph = 0) => { for (let i = 0; i < 2; i++) { const u = ((c.t * 1.3 + ph + i * 0.5) % 1 + 1) % 1; card(c, "drip", 200, 300, (pen) => { pen.poly([[100, 30], [150, 190], [100, 260], [50, 190]], "#9ad4f4", 10); pen.ell(85, 170, 12, 22, "#e8f6ff", 0); }, [p[0] + 0.18 * i - 0.09, p[1] - 0.35 * u, p[2]], 0.06, 0.09); } };
const hearts = (c: Ctx, p: V3) => { for (let i = 0; i < 2; i++) { const u = ((c.t * 0.5 + i * 0.5) % 1 + 1) % 1, s = 0.16 * Math.sin(Math.PI * u) + 0.03; card(c, "heartfx", 300, 300, fxHeartFx, [p[0] + 0.15 * Math.sin(u * 5 + i * 2), p[1] + 0.45 * u, p[2]], s, s); } };
/** gold flakes falling from the plum hand into the bowl (300 x 600) */
const fxFlakes = (t: number) => (p: Pen) => { for (let k = 0; k < 26; k++) { const y = (600 * rnd2(k, 5) + 520 * t) % 600, x = 150 + 70 * (rnd2(k, 6) - 0.5) + 10 * Math.sin(t * 6 + k); p.poly([[x, y - 8], [x + 9, y], [x, y + 8], [x - 9, y]], k % 2 ? "#f6c83a" : "#ffe58a", 2); } };
/** a big old bone and a tooth in the dirt, 600 x 300 */
const fxBone = (p: Pen) => {
  const B = "#efe2c4";
  p.ell(300, 230, 280, 50, "rgba(60,40,24,0.35)", 0);
  p.poly([[110, 150], [480, 120], [486, 160], [116, 190]], B, 8);
  for (const [x, y] of [[100, 150], [104, 196], [492, 116], [498, 160]] as P2[]) p.ell(x, y, 38, 34, B, 8);
  p.stroke([[180, 160], [420, 138]], 4, "rgba(120,100,70,0.4)");
  p.poly([[520, 230], [560, 200], [590, 236], [576, 270], [534, 268]], "#f4ead2", 6);
  for (let k = 0; k < 4; k++) p.stroke([[532 + 12 * k, 214 + 3 * k], [530 + 12 * k, 262]], 3, "rgba(120,100,70,0.5)");
  for (let k = 0; k < 18; k++) p.ell(60 + 480 * rnd2(k, 7), 220 + 50 * rnd2(k, 8), 6 + 10 * rnd2(k, 9), 4 + 5 * rnd2(k, 10), k % 2 ? "#6a4a30" : "#7c5a3a", 2);
};

// ---------------- 3D props ----------------
const MARBLE = "#ece6da";
const marbleTex = (key: string, base: string) => ctex("marble" + key, 1024, 1024, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 40; i++) blot(g, r() * 1024, r() * 1024, U2(r, 60, 220), r() < 0.6 ? "120,104,90" : "255,250,240", U2(r, 0.04, 0.1));
  for (let k = 0; k < 18; k++) { g.strokeStyle = `rgba(110,96,92,${U2(r, 0.12, 0.3)})`; g.lineWidth = U2(r, 1, 3); let x = 1024 * r(), y = 0; g.beginPath(); g.moveTo(x, y); while (y < 1024) { x += U2(r, -40, 40); y += U2(r, 20, 60); g.lineTo(x, y); } g.stroke(); }
  speck(g, r, 1024, 1024, 6000, 0.04);
});
const MB = (key = "a", base = MARBLE) => lam("mb" + key, () => ({ map: marbleTex(key, base) }));
const column = (b: Batch, x: number, z: number, H: number, r = 0.22) => {
  b.add(new THREE.CylinderGeometry(r, r * 1.08, H - 0.5, 20).translate(x, 0.25 + (H - 0.5) / 2, z), MB("col"));
  b.add(boxGeo(V(x - r * 1.4, 0, z - r * 1.4), V(x + r * 1.4, 0.25, z + r * 1.4)), MB("col"));
  b.add(boxGeo(V(x - r * 1.5, H - 0.25, z - r * 1.5), V(x + r * 1.5, H, z + r * 1.5)), C(GOLD));
  for (let k = 0; k < 10; k++) { const a = (k / 10) * 6.283; b.add(boxGeo(V(x + r * Math.cos(a) - 0.012, 0.3, z + r * Math.sin(a) - 0.012), V(x + r * Math.cos(a) + 0.012, H - 0.3, z + r * Math.sin(a) + 0.012)), C("#cfc6b6")); }
};
const throne = (b: Batch, x: number, z: number) => {
  const G = lam("goldT", () => ({ map: grainTex("goldT", "#c8902a") })), Pu = lam("redT", () => ({ map: grainTex("redT", "#9a1e26") }));
  b.add(boxGeo(V(x - 0.85, 0, z - 0.5), V(x + 0.85, 0.12, z + 0.75)), MB("dais", "#d8cfc0"));
  b.add(boxGeo(V(x - 0.45, 0.12, z - 0.38), V(x + 0.45, 0.55, z + 0.4)), G);
  b.add(boxGeo(V(x - 0.4, 0.55, z - 0.34), V(x + 0.4, 0.64, z + 0.36)), Pu);
  b.add(boxGeo(V(x - 0.45, 0.55, z - 0.48), V(x + 0.45, 1.9, z - 0.36)), G);
  b.add(boxGeo(V(x - 0.36, 0.7, z - 0.37), V(x + 0.36, 1.75, z - 0.33)), Pu);
  for (const sx of [-1, 1]) { b.add(boxGeo(V(x + sx * 0.45 - 0.07, 0.55, z - 0.38), V(x + sx * 0.45 + 0.07, 0.85, z + 0.4)), G); b.add(new THREE.SphereGeometry(0.08, 12, 8).translate(x + sx * 0.45, 1.95, z - 0.42), C(GOLD)); }
};
const candelabrum = (b: Batch, x: number, z: number, h = 1.5) => {
  b.add(new THREE.CylinderGeometry(0.03, 0.05, h, 10).translate(x, h / 2, z), C("#b8862a"));
  b.add(new THREE.CylinderGeometry(0.18, 0.2, 0.05, 14).translate(x, 0.025, z), C("#b8862a"));
  for (const dx of [-0.16, 0, 0.16]) candle(b, x + dx, h - (dx ? 0.06 : 0), z, 0.16);
  b.add(boxGeo(V(x - 0.17, h - 0.08, z - 0.015), V(x + 0.17, h - 0.05, z + 0.015)), C("#b8862a"));
};
const tableR = (b: Batch, x: number, z: number) => {
  const T = W_("tblR", "#5a3018");
  b.add(new THREE.CylinderGeometry(0.5, 0.5, 0.06, 28).translate(x, 0.8, z), T);
  b.add(new THREE.CylinderGeometry(0.06, 0.09, 0.8, 10).translate(x, 0.4, z), C(GOLD));
  b.add(new THREE.CylinderGeometry(0.28, 0.3, 0.04, 18).translate(x, 0.02, z), C(GOLD));
};
/** a silver bowl of medicine (liquid is a dynamic mesh so it can turn gold) */
const bowl = (b: Batch, x: number, y: number, z: number) => {
  const pr = [[0, 0], [0.07, 0], [0.08, 0.01], [0.14, 0.06], [0.17, 0.11], [0.175, 0.12]].map(([a, c]) => new THREE.Vector2(a, c));
  b.add(new THREE.LatheGeometry(pr, 28).translate(x, y, z), lam("silver", () => ({ color: "#c8c4cc", side: THREE.DoubleSide })));
  b.add(new THREE.TorusGeometry(0.175, 0.008, 6, 28).rotateX(Math.PI / 2).translate(x, y + 0.12, z), C("#e0aa3a"));
};
const bottle = (b: Batch, x: number, y: number, z: number, col: string, s = 1) => {
  const m = M4(x, y, z, 0, s);
  b.add(new THREE.CylinderGeometry(0.06, 0.07, 0.18, 14).translate(0, 0.09, 0), C(col), m);
  b.add(new THREE.CylinderGeometry(0.022, 0.03, 0.08, 10).translate(0, 0.22, 0), C(col), m);
  b.add(new THREE.CylinderGeometry(0.026, 0.026, 0.03, 10).translate(0, 0.27, 0), C("#8a5a32"), m);
};

// ---------------- builders ----------------
// PALACE (Leo X's hall): crimson walls, marble columns, gold throne THRONE on a dais (the Pope sits at CAL); Hanno stands
// right of the throne at HP (card faces left); two cardinals SEN1/SEN2 at the front left.
export const THRONE: V3 = [-0.5, 0, -1.95], CAL: V3 = [-0.5, 0.12, -1.8], HP: V3 = [1.2, 0, -1.45];
export const SEN1: V3 = [-0.75, 0, -0.95], SEN2: V3 = [-0.2, 0, -1.2], CS1: V3 = [-1.1, 0, -0.95], CS2: V3 = [-0.55, 0, -1.15];
const palace = (s: SetBuild) => {
  const { b } = s;
  room2(b, { key: "pal", paper: ["#8e2c22", "#82281e", "#74221a"], wood: "#3a1c10", trim: "#d0a650", floor: ["#d8ccb4", "#c8b89c", "#e2d6be", "#b8a888"],
    drape: "#b8202a", art: [-3.3, 3.3], rug: ["#9a1e26", "#d0a650", "#2a1c3a", "#8e2c22"], rugW: 2.4, rugD: 3.6, rugZ: -0.6 } as Parameters<typeof room2>[1], -3, 4.6, 4.6, [], [1.0, 3.2]);
  grime(b, -4.6, 4.6, -2.69, 4.6);
  for (const x of [-2.1, 2.4, 3.6]) column(b, x, -2.55, 4.6);
  throne(b, THRONE[0], THRONE[2]);
  candelabrum(b, -1.55, -2.2); candelabrum(b, 0.55, -2.4, 1.6);
  b.add(new THREE.PlaneGeometry(10, 10).rotateX(Math.PI / 2).translate(0, 4.6, 1.5), W_("ceilP", "#3a1c10"));
};
// HOUSE (Hanno's own house): warm plaster, marble partitions with gold caps at x -1.5 / 2.0, straw, the ivory manger
// MANGER at the right end, lanterns; Hanno at HS facing right. The doctors' round table TBL with the bowl BOWL at the front right.
export const HS: V3 = [0.1, 0, -1.75], MANGER: V3 = [1.5, 0, -1.9], TBL: V3 = [1.55, 0, -0.55], BOWL: V3 = [1.55, 0.83, -0.55];
const house = (s: SetBuild) => {
  const { b } = s;
  room2(b, { key: "stb", paper: ["#e6c99a", "#ddbd8a", "#d4b27e"], wood: "#7a5434", trim: "#d0a650", floor: ["#a88a5a", "#98794c", "#b4966a", "#8c6e44"],
    drape: "#b8202a", art: [-3.0, 3.0] } as Parameters<typeof room2>[1], -3, 4.2, 4.2, [], [1.0, 3.2]);
  grime(b, -4.2, 4.2, -2.69, 4.2);
  b.add(plane(-1.6, 2.1, -2.9, -0.9, 1, 0.012), lam("strawF", () => ({ map: rep(strawTex(), 2, 2), transparent: false })));
  for (const x of [-1.6, 2.1]) {
    b.add(boxGeo(V(x - 0.08, 0, -2.95), V(x + 0.08, 1.35, -0.95)), MB("part"));
    b.add(boxGeo(V(x - 0.11, 1.35, -2.95), V(x + 0.11, 1.42, -0.95)), C(GOLD));
    b.add(new THREE.CylinderGeometry(0.13, 0.13, 1.9, 16).translate(x, 0.95, -0.92), MB("post"));
    b.add(new THREE.SphereGeometry(0.15, 14, 10).translate(x, 1.98, -0.92), C(GOLD));
  }
  const Iv = lam("ivory", () => ({ map: grainTex("ivory", "#f4ead2") }));
  const [mx, , mz] = MANGER;
  b.add(boxGeo(V(mx - 0.28, 0.72, mz - 0.4), V(mx + 0.28, 1.0, mz + 0.4)), Iv);
  b.add(boxGeo(V(mx - 0.22, 0.86, mz - 0.34), V(mx + 0.22, 0.99, mz + 0.34)), lam("hay", () => ({ map: rep(strawTex(), 1, 1), color: "#d8c070" })));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.add(boxGeo(V(mx + sx * 0.22 - 0.04, 0, mz + sz * 0.33 - 0.04), V(mx + sx * 0.22 + 0.04, 0.72, mz + sz * 0.33 + 0.04)), MB("leg"));
  for (const x of [-0.7, 1.0, -2.6, 2.9]) { b.add(boxGeo(V(x - 0.1, 2.0, -2.95), V(x + 0.1, 2.3, -2.75)), C("#3a2a1a")); candle(b, x, 2.02, -2.85, 0.14); }
  // the doctors' table: bowl, bottles, a book, a candle
  tableR(b, TBL[0], TBL[2]);
  bowl(b, BOWL[0], BOWL[1], BOWL[2]);
  bottle(b, TBL[0] - 0.3, 0.83, TBL[2] - 0.18, "#3a6a4a"); bottle(b, TBL[0] - 0.16, 0.83, TBL[2] - 0.32, "#6a3a2a", 0.8); bottle(b, TBL[0] + 0.3, 0.83, TBL[2] - 0.22, "#2a4a7a", 0.9);
  candle(b, TBL[0] + 0.28, 0.83, TBL[2] + 0.18, 0.18);
  const liq = new THREE.Mesh(new THREE.CircleGeometry(0.15, 28).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: "#6a5a3a" }));
  liq.position.set(BOWL[0], BOWL[1] + 0.09, BOWL[2]); s.root.add(liq); s.dyn.liq = liq;
  b.add(new THREE.PlaneGeometry(10, 10).rotateX(Math.PI / 2).translate(0, 4.2, 1.5), W_("ceilS", "#5a3a22"));
  const h = handMesh(); h.visible = false; s.root.add(h); s.dyn.hand = h;
};
// CELLAR (under the Vatican, 1962): grey-brown stone walls, a big tin air-conditioning duct along the back wall, a dug pit PIT
// in the floor with the bone, work lamps; two workers W1 / W2.
export const PIT: V3 = [0.2, 0, -1.05], W1: V3 = [-0.55, 0, -1.25], W2: V3 = [0.95, 0, -1.35];
const cellar = (s: SetBuild) => {
  const { b } = s;
  room2(b, { key: "cel", paper: ["#8a7c6a", "#7e705e", "#726452"], wood: "#4a3a2a", trim: "#6a5a48", floor: ["#7a6a54", "#6e5e48", "#86765e", "#625240"],
    art: [] } as Parameters<typeof room2>[1], -3, 4.2, 3.6, [], [1.0, 3.2]);
  grime(b, -4.2, 4.2, -2.69, 3.6); grime(b, -4.2, 4.2, -2.68, 3.6);
  const Tin = lam("tin", () => ({ map: grainTex("tin", "#a8b0b4") }));
  b.add(new THREE.CylinderGeometry(0.28, 0.28, 7, 24).rotateZ(Math.PI / 2).translate(0, 2.5, -2.4), Tin);
  for (let k = -3; k <= 3; k++) b.add(new THREE.CylinderGeometry(0.295, 0.295, 0.05, 24).rotateZ(Math.PI / 2).translate(k, 2.5, -2.4), C("#8a9296"));
  b.add(new THREE.CylinderGeometry(0.24, 0.24, 2.3, 20).translate(1.8, 1.25, -2.4), Tin);
  b.add(boxGeo(V(1.4, 0, -2.0), V(2.2, 0.4, -1.6)), C("#8a9296"));                                      // a duct section on the floor
  // the pit: a dark hole with a dirt rim
  b.add(new THREE.CircleGeometry(0.62, 32).scale(1.4, 1, 1).rotateX(-Math.PI / 2).translate(PIT[0], 0.006, PIT[2]), C("#3a2a1c"));
  b.add(new THREE.TorusGeometry(0.64, 0.06, 6, 32).scale(1.4, 1, 1).rotateX(-Math.PI / 2).translate(PIT[0], 0.01, PIT[2]), C("#6a4a30"));
  b.add(new THREE.SphereGeometry(0.4, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2).scale(1.2, 0.5, 1).translate(-1.5, 0, -1.9), C("#6a4a30")); // dirt heap
  // a shovel against the wall, a work lamp
  b.add(beamBetween(V(-2.2, 0.05, -2.55), V(-2.0, 1.3, -2.62), 0.02, 6), C("#7a5a3a"));
  b.add(boxGeo(V(-2.32, 0.0, -2.58), V(-2.08, 0.32, -2.52)), C("#5a5e62"));
  for (const x of [-0.9, 1.1]) { b.add(boxGeo(V(x - 0.1, 2.05, -2.9), V(x + 0.1, 2.25, -2.8)), C("#2a2a2a")); b.add(new THREE.SphereGeometry(0.07, 10, 8).translate(x, 2.0, -2.78), lam("bulb", () => ({ color: "#fff0c0", emissive: "#ffc060", emissiveIntensity: 2.5 }))); }
  b.add(new THREE.PlaneGeometry(10, 10).rotateX(Math.PI / 2).translate(0, 3.6, 1.5), W_("ceilC", "#4a3a2a"));
};
export const BUILD: Record<SetId, (s: SetBuild) => void> = { palace, house, cellar };

// ---------------- dynamic objects per shot ----------------
const T0s = (id: number) => SHOTS[id - 1].a / FPS;
export const POSE: Partial<Record<SetId, (s: SetBuild, t: number, id: number) => void>> = {
  house: (s, t, id) => {
    const hand = s.dyn.hand, liq = s.dyn.liq as THREE.Mesh; hand.visible = false;
    const mat = liq.material as THREE.MeshLambertMaterial;
    const gold = id === 15 ? smooth((t - A(7, "gold") + 0.1) / 0.5) : id > 15 ? 1 : 0;
    mat.color.set("#6a5a3a").lerp(new THREE.Color("#f0b830"), gold); mat.emissive.set("#000000").lerp(new THREE.Color("#8a5a10"), gold * 0.8);
    if (id === 15) { const inn = smooth((t - T0s(15)) / 0.3); hand.visible = true; hand.scale.setScalar(0.34); hand.position.set(BOWL[0] + 0.05 + 0.4 * (1 - inn), BOWL[1] + 0.42 + 0.02 * Math.sin(t * 9), BOWL[2]); }
  },
};

// ---------------- 2D effects ----------------
const notes = (c: Ctx, p: V3, ph = 0) => {
  for (let i = 0; i < 2; i++) { const u = ((c.t * 0.6 + ph + i * 0.5) % 1 + 1) % 1; card(c, `note${i % 2}`, 300, 300, (pen) => fxNote(pen, i % 2, "#2a1a30"), [p[0] + 0.12 * Math.sin(u * 5 + i), p[1] + 0.5 * u, p[2]], 0.14 * Math.sin(Math.PI * u) + 0.02, 0.14 * Math.sin(Math.PI * u) + 0.02); }
};
const sweat = (c: Ctx, p: V3) => { const u = (c.t * 1.4) % 1; card(c, "drop", 200, 300, (pen) => { pen.poly([[100, 30], [150, 190], [100, 260], [50, 190]], "#9ad4f4", 10); pen.ell(85, 170, 12, 22, "#e8f6ff", 0); }, [p[0], p[1] - 0.12 * u, p[2]], 0.08, 0.12); };
const glow = (c: Ctx, p: V3, w: number) => { const k = q(0.5 + 0.5 * Math.sin(c.t * 9) * Math.sin(c.t * 5.3 + 1), 8); card(c, `glow${k}`, 256, 256, (pen) => { const g = pen.g, gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, `rgba(255,190,90,${0.3 + 0.15 * k})`); gr.addColorStop(1, "rgba(255,150,60,0)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); }, p, w, w, { soft: true, glow: 1.2 } as Partial<Stage["fx"][number]>); };
const steam = (c: Ctx, p: V3) => { for (let i = 0; i < 3; i++) { const u = ((c.t * 0.5 + i / 3) % 1 + 1) % 1; const k = q(u, 16); card(c, `puff${k}`, 300, 300, (pen) => fxPuff(pen, 0.3 + 0.4 * u), [p[0] + 0.05 * Math.sin(u * 6 + i), p[1] + 0.35 * u, p[2]], (0.12 + 0.1 * u) * Math.sin(Math.PI * u), (0.12 + 0.1 * u) * Math.sin(Math.PI * u), { soft: true }); } };

// ---------------- cast ----------------
const POPE: Outfit = { jacket: "#f4f0e6", pants: "#f4f0e6", boots: "#b8202a", hat: "cap", cap: "#b8202a", sash: "#b8202a", buttons: GOLD, skin: SKINS[0], dress: "#f4f0e6", build: "stout" } as Outfit;
const CARD = (v: number): Outfit => ({ jacket: "#b8202a", pants: "#b8202a", boots: "#3a2a2a", hat: "cap", cap: "#a01a22", sash: "#f4f0e6", skin: SKINS[v ? 2 : 1], dress: "#b8202a", build: v ? "stout" : undefined } as Outfit);
const DOC = (v: number): Outfit => ({ jacket: "#2a2430", pants: "#2a2430", boots: "#3a2a2a", hat: "beret", hatCol: v ? "#2a2430" : "#5a1a2a", sash: v ? "#7a5a2a" : "#4a3a5a", skin: SKINS[v ? 3 : 1], dress: "#2a2430", moustache: v ? undefined : "#d8d4cc" } as Outfit);
const WORK = (v: number): Outfit => ({ jacket: v ? "#3a5a8a" : "#5a6a4a", pants: "#3a3f4a", boots: "#3a2a1a", hat: "pith", hatCol: "#e8b43a", belt: "#4a3020", skin: SKINS[v ? 1 : 3], moustache: v ? "#3a2a1a" : undefined } as Outfit);
const pope = (c: Ctx, p: V3, fo: FrontOpts & Act = {}, y = 0) => pose(c, 1, POPE, "pope", p[0], p[2], { mode: "stand", expr: "smile_closed", look: 0, ...fo }, 1, y);
const who = (c: Ctx, i: number, o: Outfit, key: string, p: V3, fo: FrontOpts & Act = {}, scale = 1) => pose(c, i, o, key, p[0], p[2], { mode: "stand", expr: "neutral", look: 0, ...fo }, scale);
const P = (x: FrontOpts["prop"]) => x;
const kneelAt = (t: number) => { // three kneels, starting on "knelt"
  const t0 = A(2, "knelt") - 0.1; let k = 0;
  for (let i = 0; i < 3; i++) { const u = (t - t0 - 0.55 * i) / 0.5; if (u > 0 && u < 1) k = Math.max(k, Math.sin(Math.PI * u)); }
  return k;
};

// ---------------- staging ----------------
export const STAGE: Record<number, StageFn> = {
  // 1 In 1514, the Pope got a white elephant as a gift.   (hall: the Pope on his throne, Hanno beside him with a red bow)
  1: (c) => { const t = c.t; pope(c, CAL, { mode: "sit", expr: t > A(0, "elephant") - 0.1 ? "grin" : "smile_closed", look: 0.5 }, 0.12); hanno(c, HP[0], HP[2], { flip: true, bow: true, eye: "calm", ear: earAt(t) }); glow(c, [-1.55, 1.6, -2.1], 0.8); },
  // 2 ...white elephant as a gift.   (Hanno close with the bow: slow smug blink)
  2: (c) => { const t = c.t; hanno(c, HP[0], HP[2], { flip: true, bow: true, eye: t > A(0, "gift") - 0.1 ? "smug" : "calm", ear: earAt(t), trunk: t > A(0, "gift") ? "curl" : "down" }); },
  // 3 His name was Hanno.   (the Pope stands by Hanno's head, proud, pointing; music notes)
  3: (c) => { const t = c.t; hanno(c, HP[0] + 0.15, HP[2], { flip: true, eye: "happy", ear: earAt(t), trunk: "curl" }); pope(c, [-0.35, 0, -1.15], { expr: "smile_closed", look: 0.6, prop: t > A(1, "hanno") - 0.1 ? P("point") : null }); notes(c, [0.25, 1.75, -1.3]); },
  // 4 At their first meeting, Hanno knelt three times before the Pope,   (wide: Hanno kneels to the throne three times)
  4: (c) => { const t = c.t; pope(c, CAL, { mode: "sit", expr: kneelAt(t) > 0.3 ? "awe" : "smile_closed", look: 0.5 }, 0.12); hanno(c, HP[0], HP[2], { flip: true, eye: kneelAt(t) > 0.3 ? "sleep" : "calm", kneel: kneelAt(t), ear: earAt(t) }); glow(c, [-1.55, 1.6, -2.1], 0.8); },
  // 5 ...three times before the Pope,   (the Pope close: delighted)
  5: (c) => { const t = c.t; pope(c, CAL, { mode: "sit", expr: t > A(2, "pope") - 0.2 ? "laugh" : "awe", look: 0.4 }, 0.12); hearts(c, [-0.2, 1.75, -1.6]); },
  // 6 then sprayed the whole crowd with water.   (trunk up: the spray arcs over two cardinals)
  6: (c) => { const t = c.t, t0 = A(3, "sprayed") - 0.05, u = clamp01((t - t0) / 0.7);
    hanno(c, HP[0] - 0.1, HP[2], { flip: true, eye: t > t0 ? "smug" : "calm", trunk: t > t0 - 0.25 ? "up" : "down", ear: earAt(t) });
    if (u > 0) { const ph = q((t * 1.6) % 1, 12), uu = q(u, 10); card(c, `spray${uu}_${ph}`, 800, 500, fxSpray(uu, ph), [-0.845, 1.236, -0.9], 1.3, 0.8125); }
    who(c, 5, CARD(0), "card0", CS1, { expr: u > 0.7 ? "shock" : "smile_closed", look: 0.4 }); who(c, 6, CARD(1), "card1", CS2, { expr: u > 0.8 ? "shock" : "neutral", look: 0.3 }, 1.03); },
  // 7 ...the whole crowd with water.   (the two cardinals, dripping, deadpan)
  7: (c) => { who(c, 5, CARD(0), "card0", CS1, { expr: "dazed", look: 0.2 }); who(c, 6, CARD(1), "card1", CS2, { expr: "sad", look: -0.2 }, 1.03); drips(c, [CS1[0], 1.75, CS1[2] + 0.12]); drips(c, [CS2[0], 1.8, CS2[2] + 0.12], 0.3); },
  // 8 The Pope adored him.   (the Pope hugs Hanno's trunk, hearts)
  8: (c) => { const t = c.t; hanno(c, HP[0] + 0.15, HP[2], { flip: true, eye: "happy", trunk: "curl", ear: earAt(t) }); pope(c, [-0.3, 0, -1.1], { expr: "smile_closed", look: 0.7, prop: P("heart"), lean: 0.05 }); hearts(c, [0.05, 1.7, -1.2]); },
  // 9 Hanno got his own house,   (white flash -> his house: Hanno in his stall, lanterns)
  9: (c) => { const t = c.t; hanno(c, HS[0], HS[2], { eye: "happy", trunk: "curl", ear: earAt(t) }); for (const x of [-0.7, 1.0]) glow(c, [x, 2.15, -2.7], 0.7); },
  // 10 ...and starred in every parade.   (Hanno in parade dress, confetti)
  10: (c) => { const t = c.t; hanno(c, HS[0], HS[2], { eye: "smug", parade: true, trunk: "up", ear: earAt(t) }); card(c, `conf${q((t * 0.35) % 1, 30)}`, 600, 600, (pen) => fxConfetti(pen, q((t * 0.35) % 1, 30)), [0.3, 1.5, -1.0], 2.0, 2.0); },
  // 11 Two years later, Hanno got constipated.   (Hanno alone, uneasy, sweating)
  11: (c) => { const t = c.t, bad = t > A(5, "constipated") - 0.1; hanno(c, HS[0], HS[2], { eye: bad ? "pained" : "calm", trunk: "droop", sweat: bad, mouth: bad ? "wave" : "flat", ear: 0.3 * earAt(t) }); for (const x of [-0.7, 1.0]) glow(c, [x, 2.15, -2.7], 0.6); },
  // 12 ...constipated.   (Hanno's face close: straining)
  12: (c) => { const t = c.t; hanno(c, HS[0], HS[2], { eye: Math.floor(t * 2.5) % 2 ? "pained" : "wide", trunk: "droop", sweat: true, mouth: "wave", ear: 0.2 }); sweat(c, [0.95, 1.6, -1.6]); },
  // 13 So the Pope's doctors gave him...   (two doctors in black flank Hanno; one raises a flask)
  13: (c) => { const t = c.t; hanno(c, HS[0], HS[2], { eye: "pained", trunk: "droop", mouth: "wave", ear: 0.2 }); who(c, 3, DOC(0), "doc0", [-0.6, 0, -0.95], { expr: "stern", look: 0.4, prop: P("book") }); who(c, 4, DOC(1), "doc1", [1.2, 0, -1.15], { expr: "smug", look: -0.4, prop: t > A(6, "doctors") ? P("flask") : null }); },
  // 14 ...the finest medicine in Rome:   (close-up: the silver bowl on the table, steam, background blurred)
  14: (c) => { steam(c, [BOWL[0], BOWL[1] + 0.16, BOWL[2]]); },
  // 15 a laxative, laced with gold.   (close-up: the plum hand sprinkles gold flakes in; the medicine turns gold)
  15: (c) => { const t = c.t, t0 = A(7, "laced") - 0.2; if (t > t0) card(c, `flk${q((t * 0.9) % 1, 20)}`, 300, 600, fxFlakes(q((t * 0.9) % 1, 20)), [BOWL[0] + 0.03, BOWL[1] + 0.26, BOWL[2]], 0.12, 0.3); if (t > A(7, "gold")) { sparkle(c, [BOWL[0] - 0.06, BOWL[1] + 0.15, BOWL[2] + 0.05], 0.08); sparkle(c, [BOWL[0] + 0.09, BOWL[1] + 0.17, BOWL[2]], 0.06, 0.5); } steam(c, [BOWL[0], BOWL[1] + 0.16, BOWL[2]]); },
  // 16 It did not work.   (the two doctors look at each other; silence)
  16: (c) => { const t = c.t, t0 = lineStart(8); who(c, 3, DOC(0), "doc0", [-0.3, 0, -1.0], { expr: t > t0 + 0.5 ? "sad" : "neutral", look: 0.6, prop: P("book") }); who(c, 4, DOC(1), "doc1", [0.45, 0, -1.05], { expr: t > t0 + 0.35 ? "nervous" : "neutral", look: -0.6 }); sweat(c, [0.62, 1.95, -0.95]); },
  // 17 Over four hundred years later, his bones turned up under the Vatican,   (the cellar, 1962: two workers by the duct and the pit)
  17: (c) => { const t = c.t; who(c, 7, WORK(0), "wk0", W1, { expr: "neutral", look: 0.4, lean: 0.03 * Math.sin(t * 3) }); who(c, 8, WORK(1), "wk1", W2, { expr: "neutral", look: -0.4 }); card(c, "bone", 600, 300, fxBone, [PIT[0], 0.14, PIT[2]], 1.3, 0.65); for (const x of [-0.9, 1.1]) glow(c, [x, 1.95, -2.7], 0.9); },
  // 18 ...his bones   (close-up: the giant bone and a tooth in the dirt, a sparkle)
  18: (c) => { card(c, "bone", 600, 300, fxBone, [PIT[0], 0.14, PIT[2]], 1.0, 0.5, { rot: 0.25 }); sparkle(c, [PIT[0] - 0.25, 0.22, PIT[2] + 0.05], 0.1); sparkle(c, [PIT[0] + 0.3, 0.2, PIT[2]], 0.07, 0.5); },
  // 20 ...air conditioning.   (worker 2 alone, deadpan shrug, the duct behind him; HVAC hum)
  20: (c) => { const t = c.t; who(c, 8, WORK(1), "wk1", [0.75, 0, -1.35], { expr: t > A(10, "conditioning") + 0.4 ? "dazed" : "neutral", look: -0.2, prop: t > A(10, "conditioning") ? P("shrug") : null }); for (const x of [-0.9, 1.1]) glow(c, [x, 1.95, -2.7], 0.9); },
  // 19 found by workers installing air conditioning.   (the two workers stare at the bone, deadpan; the duct behind)
  19: (c) => { who(c, 7, WORK(0), "wk0", [-0.35, 0, -1.25], { expr: "shock", look: 0.3 }); who(c, 8, WORK(1), "wk1", [0.75, 0, -1.35], { expr: "neutral", look: -0.3 }); card(c, "bone", 600, 300, fxBone, [PIT[0], 0.14, PIT[2]], 1.3, 0.65); for (const x of [-0.9, 1.1]) glow(c, [x, 1.95, -2.7], 0.9); },
};
void fxPuff; void fxConfetti; void fxBanner; void lineStart; void fxScore; void quad; void tri; void fxWord; void lidAt; void tier; void person; void hills; void fxSay; void fxThink; void fxPlane; void fxX; void fxCal; void fxDoc; void palm; void rng; void rrect; void txt; void INK; void TOTAL; void after; void VfxRig; void battle; void forestAir; void featherBurst; void sub; void flag; void waveFlags; void word; void banner; void stay; void sayB; void ramp; void puff; void confetti; void beast; void hop; void jolt; void plankTable; void stool; void cup3; void coffeePot; void teaPot; void crownMesh; void table2; void LS; void plasterTex; void bookcase; void blockTex; void boardsTex; void bearSide; void dogSide; void column; void fxZ; void atN; void light2D; void MANGER; void TBL;
export type { BearOpts, DogOpts };
