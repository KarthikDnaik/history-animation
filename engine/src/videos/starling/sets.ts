// Places and cast of "Mozart's starling" (Vienna, 1784-1787; 9:16 short, reference "money haircut" house style).
import * as THREE from "three";
import { VfxRig, battle, forestAir, featherBurst } from "./vfx";
import { Batch, boxGeo, V, lam, M4, plane, hills, beamBetween, palm } from "./props3d";
import { Kit, quad, tri } from "./build";
import { rep, ctex, rng } from "./paint";
import { room2, bookcase, table2 } from "./decor";
import { fxNote, bearSide, BearOpts, dogSide, DogOpts, fxZ } from "./toon";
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


// ---------------- the starling (2D toon card): side view facing right, 400 x 320 drawn at 3x ----------------
type BO = { eye?: "calm" | "smug" | "happy" | "shock" | "sleep"; sing?: boolean; flip?: boolean; col?: string; col2?: string; tilt?: number; plain?: boolean };
const fxBird = (o: BO) => (p: Pen) => {
  const g = p.g; g.save(); g.scale(3, 3); if (o.flip) { g.translate(400, 0); g.scale(-1, 1); }
  if (o.tilt) { g.translate(200, 240); g.rotate(o.tilt); g.translate(-200, -240); }
  const B = o.col ?? "#2c2640", W2 = o.col2 ?? "#3c3456", leg = "#d0844e";
  p.stroke([[182, 212], [176, 252]], 7, leg); p.stroke([[208, 212], [212, 252]], 7, leg);
  p.stroke([[160, 254], [196, 254]], 5, leg); p.stroke([[194, 254], [230, 254]], 5, leg);
  p.poly([[132, 168], [36, 206], [46, 230], [140, 196]], W2, 7);                       // tail
  p.ell(192, 168, 88, 58, B, 8);                                                       // body
  p.ell(270, 120, 50, 46, B, 8);                                                       // head
  p.ell(228, 150, 36, 40, B, 0);                                                       // neck fill
  if (!o.plain) {
    p.ell(205, 140, 44, 18, "rgba(120,210,150,0.22)", 0); p.ell(262, 100, 22, 12, "rgba(190,120,230,0.30)", 0);
    for (const [x, y] of [[150, 150], [170, 185], [200, 196], [232, 180], [250, 160], [140, 180], [186, 140], [222, 204], [120, 172], [262, 140], [244, 132]]) p.ell(x, y, 4, 3.2, "#f4eedc", 0);
  }
  p.ell(172, 168, 62, 34, W2, 6, 0, 360, -12);                                         // wing
  for (let k = 0; k < 4; k++) p.stroke([[130 + 16 * k, 176 + 4 * k], [196 + 10 * k, 168 + 6 * k]], 3, "rgba(240,220,170,0.55)");
  const beak = "#f2c230";
  if (o.sing) { p.poly([[310, 104], [376, 98], [314, 120]], beak, 6); p.poly([[314, 126], [368, 144], [310, 136]], beak, 6); }
  else p.poly([[312, 110], [374, 122], [312, 134]], beak, 6);
  const ex = 290, ey = 106, eye = o.eye ?? "calm";
  if (eye === "happy") p.stroke([[ex - 11, ey + 3], [ex, ey - 6], [ex + 11, ey + 3]], 5, "#f4eedc");
  else if (eye === "sleep") p.stroke([[ex - 11, ey], [ex, ey + 6], [ex + 11, ey]], 5, "#f4eedc");
  else if (eye === "shock") { p.ell(ex, ey, 14, 14, "#ffffff", 4); p.ell(ex + 2, ey, 5, 5, INK, 0); }
  else { p.ell(ex, ey, 12, 12, "#fbf6ea", 4); p.ell(ex + 3, ey + 1, 6.5, 6.5, INK, 0); const lid = eye === "smug" ? 9 : 5; p.ell(ex, ey - 12 + lid, 15, 9, B, 0, 180, 360); p.stroke([[ex - 13, ey - 4 + lid * 0.5], [ex + 13, ey - 5 + lid * 0.5]], 4, INK); }
  g.restore();
};
const BW = 0.34; // bird card width (m): drawn bigger than life so it reads
/** the bird standing with its feet at (x, y, z) */
const bird = (c: Ctx, x: number, y: number, z: number, o: BO = {}, w = BW) => {
  const h = w * 0.8, k = `${o.eye ?? "c"}${o.sing ? "s" : ""}${o.flip ? "f" : ""}${o.col ?? ""}${o.plain ? "p" : ""}${q((o.tilt ?? 0) + 0.5, 10)}`;
  card(c, `bird${k}`, 1200, 960, fxBird(o), [x, y + 0.29 * h, z], w, h, { rot: 0.01 * Math.sin(c.t * 2.1) });
};
const singAt = (t: number, hz = 2.6) => Math.floor(t * hz * 2) % 3 !== 2;

// ---------------- 3D props ----------------
const BRASS = "#c9a24e";
/** a domed brass bird cage: base at (x, y, z), radius r, wall height h (dome on top), a perch at y + 0.17 */
const cage = (b: Batch, x: number, y: number, z: number, r = 0.2, h = 0.42) => {
  const Br = C(BRASS);
  b.add(new THREE.CylinderGeometry(r * 1.08, r * 1.12, 0.05, 24).translate(x, y + 0.025, z), lam("cageBase", () => ({ map: grainTex("cageB", "#5a3018") })));
  b.add(new THREE.TorusGeometry(r, 0.008, 6, 28).rotateX(Math.PI / 2).translate(x, y + 0.06, z), Br);
  b.add(new THREE.TorusGeometry(r, 0.008, 6, 28).rotateX(Math.PI / 2).translate(x, y + h, z), Br);
  const N = 14;
  for (let k = 0; k < N; k++) { const a = (k / N) * Math.PI * 2 + 0.11; b.add(new THREE.CylinderGeometry(0.005, 0.005, h - 0.05, 5).translate(x + r * Math.cos(a), y + 0.05 + (h - 0.05) / 2, z + r * Math.sin(a)), Br); }
  for (let k = 0; k < 3; k++) b.add(new THREE.TorusGeometry(r, 0.005, 5, 20, Math.PI).rotateY((k / 3) * Math.PI).translate(x, y + h, z), Br);
  b.add(new THREE.TorusGeometry(0.035, 0.008, 6, 14).translate(x, y + h + r + 0.035, z), Br);
  b.add(new THREE.CylinderGeometry(0.009, 0.009, 2 * r, 6).rotateZ(Math.PI / 2).translate(x, y + 0.17, z), lam("perch", () => ({ color: "#7a4a28" })));
};
const fortepiano = (b: Batch, x0: number, x1: number, zf: number, zb: number) => {
  const Wd = W_("fp", "#6a3a1e"), Dk = C("#2a160c"), Iv = C("#f4ecd8");
  b.add(boxGeo(V(x0, 0.56, zb), V(x1, 0.86, zf)), Wd);
  b.add(boxGeo(V(x0 - 0.01, 0.86, zb), V(x1 + 0.01, 0.89, zf - 0.22)), Wd);               // lid over the strings
  b.add(boxGeo(V(x0 + 0.06, 0.7, zf), V(x1 - 0.06, 0.74, zf + 0.16)), Iv);                // keys
  for (let k = 0; k < 22; k++) { if ([2, 6, 9, 13, 16, 20].includes(k)) continue; const kx = x0 + 0.1 + k * ((x1 - x0 - 0.2) / 22); b.add(boxGeo(V(kx - 0.008, 0.74, zf + 0.0), V(kx + 0.008, 0.765, zf + 0.09)), Dk); }
  b.add(boxGeo(V(x0, 0.56, zf), V(x0 + 0.06, 0.8, zf + 0.18)), Wd); b.add(boxGeo(V(x1 - 0.06, 0.56, zf), V(x1, 0.8, zf + 0.18)), Wd);
  for (const lx of [x0 + 0.08, x1 - 0.08]) for (const lz of [zf + 0.08, zb + 0.08]) b.add(new THREE.CylinderGeometry(0.035, 0.025, 0.56, 10).translate(lx, 0.28, lz), Wd);
  b.add(boxGeo(V((x0 + x1) / 2 - 0.25, 0.86, zf - 0.2), V((x0 + x1) / 2 + 0.25, 0.88, zf - 0.02)), Wd);  // music desk ledge
};
const sheetTex = () => ctex("sheetJoke", 720, 520, (g, r) => {
  g.fillStyle = "#f1e4c4"; g.fillRect(0, 0, 720, 520);
  for (let i = 0; i < 12; i++) blot(g, r() * 720, r() * 520, U2(r, 40, 120), "150,110,60", U2(r, 0.04, 0.09));
  g.fillStyle = "#2a1c14"; g.textAlign = "center"; g.font = "bold 66px Georgia, serif"; g.fillText("A Musical Joke", 360, 92);
  g.font = "italic 30px Georgia, serif"; g.fillText("K. 522  ·  Vienna, 1787", 360, 140);
  g.strokeStyle = "#2a1c14"; g.lineWidth = 2;
  for (let s = 0; s < 2; s++) { const y0 = 210 + s * 150; for (let l = 0; l < 5; l++) { g.beginPath(); g.moveTo(50, y0 + l * 16); g.lineTo(670, y0 + l * 16); g.stroke(); }
    for (let n = 0; n < 13; n++) { const nx = 90 + n * 45, ny = y0 + 64 - 8 * ((n * 5 + s * 3) % 9), bad = (n + s * 2) % 5 === 3; g.fillStyle = bad ? "#c0302a" : "#2a1c14"; g.beginPath(); g.ellipse(nx, ny, 10, 7.5, -0.4, 0, 6.3); g.fill(); g.strokeStyle = g.fillStyle; g.beginPath(); g.moveTo(nx + 9, ny); g.lineTo(nx + 9, ny - 44); g.stroke(); if (bad) { g.lineWidth = 3; g.beginPath(); g.ellipse(nx, ny - 10, 22, 34, 0, 0, 6.3); g.stroke(); g.lineWidth = 2; } } }
});
const bookTex = () => ctex("expBook", 1024, 700, (g, r) => {
  g.fillStyle = "#efe0bc"; g.fillRect(0, 0, 1024, 700);
  for (let i = 0; i < 16; i++) blot(g, r() * 1024, r() * 700, U2(r, 40, 140), "150,110,60", U2(r, 0.04, 0.1));
  const gr = g.createLinearGradient(470, 0, 554, 0); gr.addColorStop(0, "rgba(90,60,30,0)"); gr.addColorStop(0.5, "rgba(90,60,30,0.35)"); gr.addColorStop(1, "rgba(90,60,30,0)"); g.fillStyle = gr; g.fillRect(470, 0, 84, 700);
  g.fillStyle = "#2a1c14"; g.textAlign = "left";
  g.font = "italic 38px Georgia, serif"; g.fillText("27 May 1784", 50, 80);
  g.fillStyle = "rgba(42,28,20,0.4)"; g.font = "26px Georgia, serif";
  for (const [s, y] of [["Kerzen ....... 12 kr", 130], ["Kaffee ....... 20 kr", 168]] as [string, number][]) g.fillText(s, 50, y);
  for (let i = 0; i < 9; i++) { g.fillStyle = "rgba(42,28,20,0.25)"; g.fillRect(600, 90 + 60 * i, 300 - 40 * (i % 3), 6); }
  g.fillStyle = "#2a1c14"; g.font = "bold 52px Georgia, serif"; g.fillText("Vogel Stahrl", 50, 250); g.fillText("34 kr.", 290, 310);
  g.strokeStyle = "#2a1c14"; g.lineWidth = 2.4;
  const y0 = 380;
  for (let l = 0; l < 5; l++) { g.beginPath(); g.moveTo(40, y0 + l * 18); g.lineTo(470, y0 + l * 18); g.stroke(); }
  const mel = [3, 2, 1, 2, 3, 3, 3, -1, 2, 2, 2, -1, 3, 5, 5];
  mel.forEach((m, n) => { if (m < 0) return; const nx = 66 + n * 27, ny = y0 + 72 - 9 * m, bad = n === 9; g.fillStyle = bad ? "#c0302a" : "#2a1c14"; g.strokeStyle = g.fillStyle; g.beginPath(); g.ellipse(nx, ny, 9, 7, -0.4, 0, 6.3); g.fill(); g.beginPath(); g.moveTo(nx + 8, ny); g.lineTo(nx + 8, ny - 46); g.stroke(); if (bad) { g.font = "bold 34px Georgia, serif"; g.fillText("#", nx - 34, ny + 10); g.lineWidth = 3.5; g.beginPath(); g.ellipse(nx - 8, ny - 12, 34, 44, 0, 0, 6.3); g.stroke(); g.lineWidth = 2.2; } });
});
const schoenTex = () => ctex("schoen", 600, 140, (g) => { g.clearRect(0, 0, 600, 140); g.fillStyle = "#2a1c14"; g.font = "italic bold 76px Georgia, serif"; g.textAlign = "left"; g.fillText("Das war schön!", 10, 100); });
const portraitTex = () => ctex("birdPortrait", 512, 640, (g, r) => {
  g.fillStyle = "#3a4a3a"; g.fillRect(0, 0, 512, 640); for (let i = 0; i < 30; i++) blot(g, r() * 512, r() * 640, U2(r, 60, 200), r() < 0.5 ? "30,40,28" : "120,140,100", 0.12);
  g.save(); g.translate(20, 200); g.scale(0.4, 0.4); fxBird({ eye: "smug" })(new Pen(g) as Pen); g.restore();
});
const candleTall = (b: Batch, x: number, y: number, z: number) => candle(b, x, y, z, 0.28);

// ---------------- builders ----------------
// SHOP (a Vienna bird shop): warm green-ochre walls, three shelves of cages on the back wall, a counter on the right with
// the starling's cage CAGE, the coins COINS and the open expense book BOOK; the shopkeeper behind it at KEEP.
export const CAGE: V3 = [0.42, 0.95, -1.3], COINS: V3 = [-0.02, 0.955, -1.05], BOOK: V3 = [1.12, 0.958, -1.12], KEEP: V3 = [1.05, 0, -1.95], MOZ: V3 = [-0.5, 0, -1.05];
export const SHELF_CAGES: V3[] = [];
const shop = (s: SetBuild) => {
  const { b } = s;
  room2(b, { key: "shop", paper: ["#8a7a3e", "#7e6e36", "#706230"], wood: "#4a2a14", trim: "#c9a24e", floor: ["#9a6a3a", "#8a5a30", "#a87444", "#7a4e28"],
    drape: "#7a2a22", art: [-3.3, 3.3] } as Parameters<typeof room2>[1], -3, 3.8, 3.6, [], [1.0, 3.2]);
  grime(b, -3.8, 3.8, -2.69, 3.6);
  const Sh = W_("shelf", "#5a3418");
  for (const y of [1.05, 1.75, 2.45]) {
    b.add(boxGeo(V(-2.9, y - 0.04, -2.68), V(2.9, y, -2.3)), Sh);
    for (let k = 0; k < 8; k++) { const x = -2.55 + k * 0.72 + (y > 2 ? 0.3 : y > 1.5 ? 0.15 : 0); if (x > 2.7) continue; cage(b, x, y, -2.48, 0.14, 0.3); SHELF_CAGES.push([x, y, -2.48]); }
  }
  // counter
  const Cw = W_("counter", "#6a3c1c");
  b.add(boxGeo(V(-0.1, 0, -1.6), V(1.75, 0.9, -1.02)), Cw);
  b.add(boxGeo(V(-0.15, 0.9, -1.64), V(1.8, 0.955, -0.98)), W_("ctop", "#7a4a26"));
  cage(b, CAGE[0], CAGE[1], CAGE[2]);
  // the open expense book (pages + leather cover), the "Das war schön!" line is a separate plane (revealed in shot 9)
  const [bx, by, bz] = BOOK;
  b.add(boxGeo(V(bx - 0.235, by - 0.003, bz - 0.165), V(bx + 0.235, by + 0.008, bz + 0.165)), C("#5a2a1a"));
  const pg = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.3).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ map: bookTex() })); pg.position.set(bx, by + 0.012, bz); s.root.add(pg);
  const sc = new THREE.Mesh(new THREE.PlaneGeometry(0.17, 0.04).translate(0.085, 0, 0).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ map: schoenTex(), transparent: true, depthWrite: false }));
  sc.position.set(bx - 0.205, by + 0.014, bz + 0.085); s.root.add(sc); s.dyn.schoen = sc;
  candle(b, 1.62, 0.955, -1.45, 0.22);
  b.add(new THREE.CylinderGeometry(0.012, 0.004, 0.26, 6).rotateZ(1.1).translate(bx + 0.3, by + 0.06, bz - 0.05), C("#f4f0e4")); // quill
  // coins
  const g = new THREE.Group(); for (let k = 0; k < 3; k++) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.012, 20), new THREE.MeshLambertMaterial({ color: "#e0a050", emissive: "#5a3010" })); m.position.set(0.085 * k, 0.006 + 0.0 * k, 0.03 * (k % 2)); g.add(m); }
  g.position.set(COINS[0], COINS[1], COINS[2]); s.root.add(g); s.dyn.coins = g;
  // lanterns
  for (const x of [-1.6, 2.2]) { b.add(boxGeo(V(x - 0.1, 2.75, -2.6), V(x + 0.1, 3.05, -2.42)), C("#3a2a1a")); candle(b, x, 2.77, -2.51, 0.14); }
  b.add(new THREE.PlaneGeometry(10, 10).rotateX(Math.PI / 2).translate(0, 3.6, 1.5), W_("ceilShop", "#4a2c16"));
  const h = handMesh(); h.visible = false; s.root.add(h); s.dyn.hand = h;
};
// HOME (Mozart's Vienna rooms): pale blue-grey panelled walls, the fortepiano on the left (keyboard toward +z), the cage on
// a stand CSTAND at the right, the bird's portrait on the wall, the funeral table FT (only shown in shots 13-14).
export const PIANO = { x0: -1.55, x1: -0.45, zf: -1.55, zb: -2.55 }, SHEET: V3 = [-1.0, 1.0, -1.72], CSTAND: V3 = [0.85, 1.0, -1.75], FT: V3 = [0.15, 0, -1.05], MOZH: V3 = [0.05, 0, -1.5];
const home = (s: SetBuild) => {
  const { b } = s;
  room2(b, { key: "home", paper: ["#9aa8b0", "#8e9ca6", "#84929c"], wood: "#5a3a22", trim: "#d0a650", floor: ["#a8784a", "#98683e", "#b48656", "#8c6038"],
    drape: "#7a2a3a", art: [-3.3, 3.3], rug: ["#7a2a3a", "#d0a650", "#2a2a3a", "#4a5a6a"], rugW: 2.6, rugD: 2.6, rugZ: -1.0 } as Parameters<typeof room2>[1], -3, 3.8, 3.6, [], [1.0, 3.2]);
  grime(b, -3.8, 3.8, -2.69, 3.6);
  fortepiano(b, PIANO.x0, PIANO.x1, PIANO.zf, PIANO.zb);
  const sh = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.26), new THREE.MeshLambertMaterial({ map: sheetTex() })); sh.position.set(SHEET[0], SHEET[1], SHEET[2]); sh.rotation.x = -0.2; s.root.add(sh);
  candle(b, PIANO.x0 + 0.12, 0.89, PIANO.zf - 0.35, 0.22); candle(b, PIANO.x1 - 0.12, 0.89, PIANO.zf - 0.35, 0.22);
  // cage on a turned stand
  const [cx, cy, cz] = CSTAND, Wd = W_("stand", "#5a3018");
  b.add(new THREE.CylinderGeometry(0.035, 0.05, cy, 10).translate(cx, cy / 2, cz), Wd);
  b.add(new THREE.CylinderGeometry(0.22, 0.25, 0.04, 16).translate(cx, 0.02, cz), Wd);
  b.add(new THREE.CylinderGeometry(0.16, 0.12, 0.04, 16).translate(cx, cy - 0.02, cz), Wd);
  cage(b, cx, cy, cz);
  // the bird's portrait
  const pf = W_("pframe", "#b8862a");
  b.add(boxGeo(V(-0.05 - 0.3, 1.55, -2.7), V(-0.05 + 0.3, 2.3, -2.64)), pf);
  const pm = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.64), new THREE.MeshLambertMaterial({ map: portraitTex() })); pm.position.set(-0.05, 1.925, -2.63); s.root.add(pm);
  bookcase(b, 2.3, -2.3, 1.4, 2.3);
  // funeral table: a tiny coffin, candles, a few flowers (dynamic: shots 13-14)
  sub(s, "fun", (fb) => {
    const [fx, , fz] = FT, T = W_("ftab", "#4a2412");
    fb.add(new THREE.CylinderGeometry(0.42, 0.42, 0.05, 26).translate(fx, 0.78, fz), T);
    fb.add(new THREE.CylinderGeometry(0.05, 0.08, 0.78, 10).translate(fx, 0.39, fz), T);
    fb.add(new THREE.CylinderGeometry(0.46, 0.44, 0.03, 26).translate(fx, 0.76, fz), C("#1e1a24"));
    fb.add(boxGeo(V(fx - 0.15, 0.805, fz - 0.065), V(fx + 0.15, 0.88, fz + 0.065)), W_("coffin", "#3a1c0e"));
    fb.add(boxGeo(V(fx - 0.16, 0.88, fz - 0.075), V(fx + 0.16, 0.9, fz + 0.075)), W_("coffinL", "#5a2e16"));
    fb.add(boxGeo(V(fx - 0.01, 0.9, fz - 0.05), V(fx + 0.01, 0.902, fz + 0.05)), C(BRASS));
    candleTall(fb, fx - 0.28, 0.805, fz - 0.08); candleTall(fb, fx + 0.28, 0.805, fz - 0.08);
    for (let k = 0; k < 5; k++) fb.add(new THREE.SphereGeometry(0.022, 8, 6).translate(fx - 0.06 + 0.03 * k, 0.915, fz + 0.01 * (k % 2)), C(["#e8e0f0", "#c84a6a", "#f4eedc", "#c84a6a", "#e8e0f0"][k]));
  });
  b.add(new THREE.PlaneGeometry(10, 10).rotateX(Math.PI / 2).translate(0, 3.6, 1.5), W_("ceilHome", "#5a3a22"));
  const h = handMesh(); h.visible = false; s.root.add(h); s.dyn.hand = h;
};
export const BUILD: Record<SetId, (s: SetBuild) => void> = { shop, home };

// ---------------- dynamic objects per shot ----------------
const T0s = (id: number) => SHOTS[id - 1].a / FPS;
export const POSE: Partial<Record<SetId, (s: SetBuild, t: number, id: number) => void>> = {
  shop: (s, t, id) => {
    const hand = s.dyn.hand, coins = s.dyn.coins, sc = s.dyn.schoen; hand.visible = false;
    coins.position.set(COINS[0], COINS[1], COINS[2]); coins.visible = id === 6 || id === 7;
    if (id === 7) { // the plum hand slides the three coins across the counter
      const u = smooth((t - T0s(7) - 0.15) / 0.7); coins.position.x = COINS[0] + 0.16 * u;
      hand.visible = true; hand.scale.setScalar(0.3); hand.position.set(COINS[0] - 0.07 + 0.16 * u - 0.25 * (1 - smooth((t - T0s(7)) / 0.18)), COINS[1] + 0.025, COINS[2] + 0.01);
    }
    sc.visible = id === 10; sc.scale.x = 1;
    if (id === 10) { // "Das war schön!" writes itself on, the hand follows the pen tip
      const u = smooth((t - A(4, "that") + 0.1) / 1.0); sc.scale.x = Math.max(0.001, u);
      hand.visible = true; hand.scale.setScalar(0.22); hand.position.set(BOOK[0] - 0.205 + 0.17 * u, BOOK[1] + 0.04 + 0.01 * Math.sin(t * 30) * (u > 0 && u < 1 ? 1 : 0), BOOK[2] + 0.085);
    }
  },
  home: (s, t, id) => { s.dyn.hand.visible = false; s.dyn.fun.visible = id >= 14 && id <= 16; },
};

// ---------------- 2D effects ----------------
const notes = (c: Ctx, p: V3, ph = 0, col = "#2a1a30", size = 0.14, n = 2) => {
  for (let i = 0; i < n; i++) { const u = ((c.t * 0.6 + ph + i / n) % 1 + 1) % 1; card(c, `note${i % 2}${col}`, 300, 300, (pen) => fxNote(pen, i % 2, col), [p[0] + 0.12 * Math.sin(u * 5 + i) + 0.1 * u, p[1] + 0.45 * u, p[2]], size * Math.sin(Math.PI * u) + 0.02, size * Math.sin(Math.PI * u) + 0.02); }
};
/** one wrong note: red, wobbling, pops at at0 */
const badNote = (c: Ctx, at0: number, p: V3, w = 0.2) => { const u = c.t - at0 + LEAD; if (u < 0) return; const k = pop(c.t, at0); card(c, "badnote", 300, 300, (pen) => fxNote(pen, 0, "#c0302a"), [p[0] + 0.03 * u, p[1] + 0.06 * Math.min(u, 1.2), p[2]], w * k, w * k, { rot: 0.35 * Math.sin(u * 9) }); };
const sweat = (c: Ctx, p: V3) => { const u = (c.t * 1.4) % 1; card(c, "drop", 200, 300, (pen) => { pen.poly([[100, 30], [150, 190], [100, 260], [50, 190]], "#9ad4f4", 10); pen.ell(85, 170, 12, 22, "#e8f6ff", 0); }, [p[0], p[1] - 0.12 * u, p[2]], 0.08, 0.12); };
const tear = (c: Ctx, p: V3) => { const u = (c.t * 0.9) % 1; card(c, "drop", 200, 300, (pen) => { pen.poly([[100, 30], [150, 190], [100, 260], [50, 190]], "#9ad4f4", 10); pen.ell(85, 170, 12, 22, "#e8f6ff", 0); }, [p[0], p[1] - 0.18 * u, p[2]], 0.06 * (1 - 0.3 * u), 0.09 * (1 - 0.3 * u)); };
const glow = (c: Ctx, p: V3, w: number) => { const k = q(0.5 + 0.5 * Math.sin(c.t * 9) * Math.sin(c.t * 5.3 + 1), 8); card(c, `glow${k}`, 256, 256, (pen) => { const g = pen.g, gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, `rgba(255,190,90,${0.3 + 0.15 * k})`); gr.addColorStop(1, "rgba(255,150,60,0)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); }, p, w, w, { soft: true, glow: 1.2 } as Partial<Stage["fx"][number]>); };
const feather = (c: Ctx, p: V3, w = 0.12) => card(c, "feather", 300, 200, (pen) => { pen.ell(150, 100, 110, 34, "#2c2640", 6, 0, 360, -12); pen.stroke([[40, 124], [262, 78]], 5, "#4a4060"); pen.ell(170, 96, 5, 4, "#f4eedc", 0); pen.ell(120, 108, 4, 3, "#f4eedc", 0); }, p, w, w * 0.66, { rot: 0.1 });
/** canaries and finches in the shelf cages */
const shelfBirds = (c: Ctx) => { const cols = ["#f2d23a", "#e89a3a", "#7ab86a", "#f2d23a", "#c8d4e8"]; SHELF_CAGES.forEach((p, i) => { if (i % 2) return; bird(c, p[0], p[1] + 0.12, p[2], { col: cols[i % 5], col2: cols[(i + 2) % 5], plain: true, eye: (Math.floor(c.t * 0.7 + i) % 4) ? "calm" : "happy", sing: i % 4 === 0 && singAt(c.t + i, 1.7), flip: i % 3 === 0 }, 0.2); }); };
const STAR = (c: Ctx, o: BO = {}) => bird(c, CAGE[0] - 0.02, CAGE[1] + 0.17, CAGE[2] + 0.02, o);
const STARH = (c: Ctx, o: BO = {}) => bird(c, CSTAND[0] - 0.02, CSTAND[1] + 0.17, CSTAND[2] + 0.02, o);

// ---------------- cast ----------------
const MOZO: Outfit = { jacket: "#b8302a", pants: "#efe2c0", boots: "#2a1a12", hat: "wig", hair: "#ece6dc", buttons: GOLD, sash: "#efe8d6", skin: SKINS[1] } as Outfit;
const KEEPO: Outfit = { jacket: "#6a7a4a", pants: "#4a3a2a", boots: "#3a2a1a", hat: "cap", cap: "#4a5a3a", hair: "#5a3b2a", belt: "#e8dcc0", skin: SKINS[3], build: "stout" } as Outfit;
const MOURN = (v: number): Outfit => ({ jacket: "#1e1a24", pants: "#1e1a24", boots: "#1a1418", hat: "bonnet", hair: v ? "#5a3b2a" : "#2a1a12", skin: SKINS[v ? 2 : 1], dress: "#1e1a24" } as Outfit);
const moz = (c: Ctx, p: V3, fo: FrontOpts & Act = {}, scale = 1) => pose(c, 1, MOZO, "moz", p[0], p[2], { mode: "stand", expr: "neutral", look: 0, ...fo }, scale);
const who = (c: Ctx, i: number, o: Outfit, key: string, p: V3, fo: FrontOpts & Act = {}, scale = 1) => pose(c, i, o, key, p[0], p[2], { mode: "stand", expr: "neutral", look: 0, ...fo }, scale);
const P = (x: FrontOpts["prop"]) => x;

// ---------------- staging ----------------
export const STAGE: Record<number, StageFn> = {
  // 1 In 1784,   (the shelves: canaries and finches in their cages)
  1: (c) => { shelfBirds(c); glow(c, [-1.6, 2.85, -2.45], 0.6); },
  // 2 In 1784, Mozart walked into a pet shop in Vienna,   (the shop: Mozart strolls in from the left, cages everywhere)
  2: (c) => { const t = c.t, u = smooth((t - T0s(2) - 0.05) / 1.4); moz(c, [MOZ[0] - 0.9 * (1 - u), 0, MOZ[2]], { mode: u < 1 ? "stroll" : "stand", phase: t * 1.6, expr: "smile_closed", look: 0.3 }); shelfBirds(c); STAR(c, { eye: "calm", flip: true }); who(c, 2, KEEPO, "keep", KEEP, { expr: "smile_closed", look: -0.3 }); glow(c, [-1.6, 2.85, -2.45], 0.6); },
  // 3 and a bird in a cage   (close: the starling whistles, notes rise)
  3: (c) => { const t = c.t; STAR(c, { eye: "happy", sing: singAt(t), flip: true }); notes(c, [CAGE[0] - 0.05, CAGE[1] + 0.42, CAGE[2] + 0.05], 0, "#2a1a30", 0.1, 3); },
  // 4 was whistling his new piano concerto.   (over the cage: the bird in the foreground, Mozart stops dead behind it)
  4: (c) => { const t = c.t; STAR(c, { eye: "happy", sing: singAt(t) }); moz(c, [MOZ[0] + 0.1, 0, MOZ[2] - 0.1], { expr: t > A(1, "concerto") - 0.15 ? "awe" : "neutral", look: 0.6 }); notes(c, [CAGE[0] - 0.2, CAGE[1] + 0.45, CAGE[2]], 0.3, "#2a1a30", 0.1); shelfBirds(c); },
  // 5 A concerto he hadn't even published yet.   (Mozart, medium: shock, sweat)
  5: (c) => { const t = c.t; moz(c, MOZ, { expr: t > A(2, "published") - 0.2 ? "shock" : "awe", look: 0.5, prop: t > A(2, "published") - 0.2 ? P("handsUp") : null }); sweat(c, [MOZ[0] - 0.24, 1.85, MOZ[2] + 0.1]); shelfBirds(c); },
  // 6 So he bought the starling on the spot,   (two-shot at the counter: Mozart holds out a coin, the keeper grins)
  6: (c) => { const t = c.t; moz(c, [0.0, 0, -0.85], { expr: "grin", look: 0.6, prop: P("coin"), lean: 0.05 }); who(c, 2, KEEPO, "keep", KEEP, { expr: t > A(3, "spot") - 0.1 ? "grin" : "smile_closed", look: -0.5 }); STAR(c, { eye: "smug", flip: true }); shelfBirds(c); },
  // 7 for thirty-four kreuzer,   (close-up: the plum hand slides three copper coins across the counter)
  7: () => {},
  // 8 and wrote the tune in his expense book.   (close-up: the open expense book, "Vogel Stahrl 34 kr." and the tune)
  8: (c) => { glow(c, [1.62, 1.22, -1.45], 0.5); },
  // 9 The bird sang one note wrong.   (close: the starling sings, one red note wobbles out)
  9: (c) => { const t = c.t; STAR(c, { eye: t > A(4, "wrong") ? "smug" : "happy", sing: singAt(t) }); notes(c, [CAGE[0] - 0.1, CAGE[1] + 0.42, CAGE[2] + 0.05], 0.2, "#2a1a30", 0.09); badNote(c, A(4, "wrong") - 0.25, [CAGE[0] + 0.07, CAGE[1] + 0.37, CAGE[2] + 0.15], 0.12); },
  // 10 Mozart wrote underneath: that was beautiful.   (close-up: "Das war schön!" writes itself under the tune)
  10: () => {},
  // 11 For three years, it lived with him,   (white flash -> home: Mozart by the fortepiano, the bird singing on its stand)
  11: (c) => { const t = c.t; moz(c, MOZH, { expr: "smile_closed", look: 0.5, prop: P("quill") }); STARH(c, { eye: "happy", sing: singAt(t, 2), flip: true }); notes(c, [CSTAND[0] - 0.1, CSTAND[1] + 0.45, CSTAND[2]], 0, "#2a1a30", 0.1); notes(c, [MOZH[0] + 0.2, 1.9, MOZH[2]], 0.5, "#2a1a30", 0.09, 1); },
  // 12 and sang.   (close: the bird sings, eyes shut, Mozart blurred behind)
  12: (c) => { const t = c.t; STARH(c, { eye: "happy", sing: singAt(t, 2.4), flip: true }); moz(c, MOZH, { expr: "smile_closed", look: 0.6 }); notes(c, [CSTAND[0] - 0.12, CSTAND[1] + 0.45, CSTAND[2] + 0.05], 0.1, "#2a1a30", 0.1, 3); },
  // 13 When it died,   (close: the cage stands empty, one feather on its floor)
  13: (c) => { feather(c, [CSTAND[0], CSTAND[1] + 0.07, CSTAND[2] + 0.06], 0.11); },
  // 14 Mozart held a full funeral. Mourners in veils.   (wide: the tiny coffin on a table, three mourners in black bonnets)
  14: (c) => { const t = c.t; moz(c, [FT[0], 0, FT[2] - 0.75], { expr: "sad", look: 0 }); for (const [i, x, z] of [[3, -0.75, -1.35], [4, 1.05, -1.4], [5, -0.35, -2.05]] as [number, number, number][]) who(c, i, MOURN(i % 2), "mourn" + (i % 2), [x, 0, z], { expr: "sad", look: x > 0 ? -0.4 : 0.4, lean: 0.03 * Math.sin(t * 1.3 + i) }); glow(c, [FT[0] - 0.28, 1.15, FT[2] - 0.05], 0.45); glow(c, [FT[0] + 0.28, 1.15, FT[2] - 0.05], 0.45); },
  // 15 Mourners in veils.   (two mourners, close, heads bowed; a tear)
  15: (c) => { const t = c.t; who(c, 3, MOURN(1), "mourn1", [-0.75, 0, -1.35], { expr: "sad", look: 0.3, lean: 0.03 * Math.sin(t * 1.3) }); who(c, 5, MOURN(1), "mourn1", [-0.35, 0, -2.05], { expr: "sad", look: 0.2 }); tear(c, [-0.66, 1.58, -1.2]); },
  // 16 A poem he wrote himself.   (Mozart reads his poem, a tear rolls)
  16: (c) => { moz(c, [FT[0], 0, FT[2] - 0.75], { expr: "sad", look: 0.1, prop: P("leaflet") }); tear(c, [FT[0] + 0.07, 1.42, FT[2] - 0.6]); who(c, 3, MOURN(1), "mourn1", [-0.75, 0, -1.35], { expr: "sad", look: 0.4 }); },
  // 17 Ten days later, he finished a piece called A Musical Joke.   (close-up: the sheet on the fortepiano desk)
  17: (c) => { glow(c, [PIANO.x0 + 0.12, 1.2, PIANO.zf - 0.35], 0.45); glow(c, [PIANO.x1 - 0.12, 1.2, PIANO.zf - 0.35], 0.45); },
  // 18 It is full of wrong notes.   (Mozart beside the fortepiano, deadpan; red wrong notes wobble out of it; the portrait watches)
  18: (c) => { const t = c.t, t0 = LS(8); moz(c, MOZH, { expr: "neutral", look: 0 }); for (let k = 0; k < 3; k++) badNote(c, t0 + 0.2 + 0.3 * k, [-1.15 + 0.3 * k, 1.15 + 0.12 * k, -1.3], 0.3); void t; },
};
void fxPuff; void fxConfetti; void fxBanner; void lineStart; void fxScore; void quad; void tri; void fxWord; void lidAt; void tier; void person; void hills; void fxSay; void fxThink; void fxPlane; void fxX; void fxCal; void fxDoc; void palm; void rng; void rrect; void txt; void INK; void TOTAL; void after; void VfxRig; void battle; void forestAir; void featherBurst; void flag; void waveFlags; void word; void banner; void stay; void sayB; void ramp; void puff; void confetti; void beast; void hop; void jolt; void plankTable; void stool; void cup3; void coffeePot; void teaPot; void crownMesh; void table2; void plasterTex; void blockTex; void boardsTex; void bearSide; void dogSide; void strawTex; void atN; void clamp01; void fxZ;
export type { BearOpts, DogOpts };
