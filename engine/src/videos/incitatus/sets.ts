// Places and cast of "The Coffee Experiment" (Sweden, 1770s-1790s; 9:16 short, reference "money haircut" style).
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


// ---------------- Incitatus (2D toon card): a white Spanish horse, side view facing right, 600 x 480 drawn at 3x ----------------
type HO = { eye?: "calm" | "smug" | "happy" | "sleep" | "wide"; chew?: number; blanket?: boolean; collar?: boolean; laurel?: boolean; flip?: boolean; scroll?: boolean; head?: number };
const COAT = "#f2ece0", COAT2 = "#d6ccbc", MANE = "#8a7a6c", MUZ = "#cdbcae";
const fxInci = (o: HO) => (p: Pen) => {
  const g = p.g; g.save(); g.scale(3, 3); if (o.flip) { g.translate(600, 0); g.scale(-1, 1); }
  const hd = o.head ?? 0; // head dip (px) for eating / nodding
  const leg = (hx: number, hy: number, l: [number, number, number, number], col: string) => {
    const k: P2 = [hx + l[0], hy + l[1]], f: P2 = [hx + l[2], hy + l[3]];
    p.stroke([[hx, hy], k, f], 24, col); p.ell(f[0], f[1] + 5, 15, 9, "#3a2e2a", 4);
  };
  const LG: [number, number, number, number][] = [[4, 62, 6, 128], [-6, 62, -4, 128], [6, 62, 4, 128], [-4, 62, -8, 128]];
  leg(405, 270, LG[1], COAT2); leg(210, 270, LG[3], COAT2);
  p.stroke([[160, 205], [116, 236], [104, 300], [114, 324]], 32, MANE);                                  // tail
  p.ell(300, 232, 148, 64, COAT, 9);                                                                      // body
  p.ell(300, 262, 110, 24, "rgba(120,100,90,0.10)", 0);
  for (const [x, y, r] of [[250, 220, 9], [300, 200, 7], [340, 240, 8], [220, 250, 6]]) p.ell(x, y, r, r * 0.8, "rgba(150,140,130,0.16)", 0); // faint dapples
  const N = (x: number, y: number): P2 => [x, y + hd * Math.max(0, (x - 400) / 180)];
  p.poly([N(392, 210), N(440, 118), N(476, 96), N(505, 118), N(458, 250)], COAT, 9);                        // neck
  p.poly([N(462, 88), N(548, 104), N(584, 142), N(574, 170), N(506, 166), N(466, 130)], COAT, 9);            // head
  const [mx, my] = N(562, 152); p.ell(mx, my, 24, 18, MUZ, 5); p.ell(mx + 8, my - 6, 5, 4, "#5a4038", 0);  // muzzle, nostril
  p.poly([N(470, 82), N(482, 48), N(496, 86)], COAT, 7); p.poly([N(486, 84), N(504, 54), N(512, 92)], COAT2, 6); // ears
  for (let i = 0; i < 7; i++) { const t = i / 6, [qx, qy] = N(458 - 56 * t, 92 + 112 * t); p.ell(qx - 4, qy, 15, 19, MANE, 5, 0, 360, 30); } p.stroke([N(486, 86), N(500, 106)], 13, MANE); // mane + forelock
  if (o.laurel) for (let i = 0; i < 7; i++) { const [lx, ly] = N(466 + 7 * i, 86 - 2 * Math.sin(i)); p.ell(lx, ly - 4, 10, 5, i % 2 ? "#5a9a3a" : "#3f7a2a", 2.5, 0, 360, -30 + 12 * i); }
  // eye (sleepy-lidded house style)
  const [ex, ey] = N(516, 116), eye = o.eye ?? "calm";
  if (eye === "happy") p.stroke([[ex - 11, ey + 2], [ex, ey - 7], [ex + 11, ey + 2]], 5, INK);
  else if (eye === "sleep") { p.stroke([[ex - 12, ey], [ex, ey + 6], [ex + 12, ey]], 5, INK); }
  else if (eye === "wide") { p.ell(ex, ey, 15, 15, "#ffffff", 4); p.ell(ex + 3, ey, 6, 6, INK, 0); }
  else {
    p.ell(ex, ey, 11, 12, INK, 0); p.ell(ex + 4, ey - 3, 3.5, 3.5, "#ffffff", 0);
    const lid = eye === "smug" ? 4 : 1; p.ell(ex, ey - 12 + lid * 2.5, 15, 10, COAT, 0, 180, 360); p.stroke([[ex - 14, ey - 3 + lid * 1.6], [ex + 13, ey - 4 + lid * 1.6]], 4.5, INK);
  }
  // mouth
  const ch = o.chew ?? 0;
  if (o.scroll) { const [sx, sy] = N(574, 172); p.poly([[sx - 20, sy - 10], [sx + 60, sy - 22], [sx + 64, sy - 4], [sx - 16, sy + 8]], "#f4ead0", 4); p.ell(sx + 62, sy - 13, 8, 10, "#e4d6b4", 3); p.ell(sx + 24, sy - 2, 7, 7, "#b8202a", 2); }
  else if (ch > 0.5) { const [ax, ay] = N(560, 170); p.stroke([[ax - 12, ay - 2], [ax, ay + 4], [ax + 14, ay - 2]], 4, "#5a3e34"); }
  else { const [ax, ay] = N(548, 168), [bx, by] = N(574, eye === "smug" ? 160 : 166); p.stroke([[ax, ay], [bx, by]], 4, "#5a3e34"); }
  leg(385, 270, LG[0], COAT); leg(230, 270, LG[2], COAT);
  if (o.blanket) { // imperial purple blanket with gold border and tassels
    const bl: P2[] = [[214, 172], [386, 172], [396, 280], [204, 280]];
    p.poly(bl, "#6a2a7e", 8); p.band([[208, 268], [392, 268]], "#e8b43a", 12, 0, "butt"); p.band([[218, 182], [382, 182]], "#e8b43a", 8, 0, "butt");
    for (let k = 0; k < 7; k++) { const x = 214 + 28 * k; p.stroke([[x, 280], [x, 296]], 5, "#e8b43a"); p.ell(x, 298, 5, 5, "#e8b43a", 2); }
    p.ell(300, 226, 22, 22, "#e8b43a", 4); p.ell(300, 226, 11, 11, "#6a2a7e", 0);
  }
  if (o.collar) { // collar of precious stones at the base of the neck
    const c: P2[] = [N(406, 196), N(428, 168), N(452, 150), N(474, 152), N(462, 186), N(440, 210), N(418, 226)];
    p.stroke(c.slice(0, 4), 18, INK); p.stroke(c.slice(0, 4), 12, "#e8b43a");
    const gem = ["#2a6ad0", "#c4243a", "#2a9a5a", "#c4243a", "#2a6ad0"];
    for (let k = 0; k < 5; k++) { const t = k / 4, a = c[0], b = c[3]; p.ell(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, 7, 8, gem[k], 2.5); }
  }
  g.restore();
};
/** place the horse on the ground at (x, z); w = card width */
const HW = 2.6;
const horse = (c: Ctx, x: number, z: number, o: HO = {}, w = HW, shadow = true) => {
  const h = w * 0.8, k = `${o.eye ?? "c"}${q(o.chew ?? 0, 2)}${o.blanket ? "b" : ""}${o.collar ? "k" : ""}${o.laurel ? "l" : ""}${o.flip ? "f" : ""}${o.scroll ? "s" : ""}${q((o.head ?? 0) / 40, 8)}`;
  card(c, `inci${k}`, 1800, 1440, fxInci(o), [x, 0.354 * h, z], w, h, { rot: 0.004 * Math.sin(c.t * 1.3) });
  if (shadow) blob(c.out, x, 0, z, w * 0.5);
};
const chewAt = (t: number, hz = 3.2) => (Math.floor(t * hz * 2) % 2 ? 1 : 0);
const sparkle = (c: Ctx, p: V3, w: number, ph = 0) => { const u = ((c.t * 1.1 + ph) % 1 + 1) % 1; if (u > 0.5) return; const k = Math.sin(Math.PI * u / 0.5); card(c, `spk${q(k, 6)}`, 200, 200, (pen) => { const g = pen.g; g.fillStyle = "#fffbe8"; g.beginPath(); g.moveTo(100, 10); g.lineTo(115, 85); g.lineTo(190, 100); g.lineTo(115, 115); g.lineTo(100, 190); g.lineTo(85, 115); g.lineTo(10, 100); g.lineTo(85, 85); g.closePath(); g.fill(); }, p, w * k, w * k, { soft: true, glow: 1.4 } as Partial<Stage["fx"][number]>); };
const zzz = (c: Ctx, p: V3) => { for (let i = 0; i < 3; i++) { const u = ((c.t * 0.45 + i / 3) % 1 + 1) % 1, s = 0.06 + 0.1 * u; card(c, "zz", 200, 200, fxZ, [p[0] + 0.25 * u + 0.05 * Math.sin(u * 6), p[1] + 0.55 * u, p[2]], s, s); } };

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
  const G = lam("goldT", () => ({ map: grainTex("goldT", "#c8902a") })), Pu = lam("purT", () => ({ map: grainTex("purT", "#5e2470") }));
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
const decreeTex = () => ctex("decree", 512, 700, (g, r) => {
  g.fillStyle = "#f1e4c4"; g.fillRect(0, 0, 512, 700);
  for (let i = 0; i < 14; i++) blot(g, r() * 512, r() * 700, U2(r, 40, 140), "150,110,60", U2(r, 0.04, 0.1));
  g.fillStyle = "#2a1c14"; g.textAlign = "center";
  g.font = "bold 54px Georgia, serif"; g.fillText("S · P · Q · R", 256, 110);
  g.font = "italic 30px Georgia, serif"; g.fillText("by order of the Emperor", 256, 165);
  g.font = "28px Georgia, serif"; g.fillText("the horse Incitatus", 256, 250); g.fillText("is hereby named", 256, 292);
  g.font = "bold 84px Georgia, serif"; g.fillStyle = "#6a2a7e"; g.fillText("CONSUL", 256, 400);
  g.strokeStyle = "rgba(42,28,20,0.45)"; g.lineWidth = 2; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(80, 470 + 34 * i); g.lineTo(432, 470 + 34 * i); g.stroke(); }
});
const tableR = (b: Batch, x: number, z: number) => {
  const T = W_("tblR", "#5a3018");
  b.add(new THREE.CylinderGeometry(0.5, 0.5, 0.06, 28).translate(x, 0.8, z), T);
  b.add(new THREE.CylinderGeometry(0.06, 0.09, 0.8, 10).translate(x, 0.4, z), C(GOLD));
  b.add(new THREE.CylinderGeometry(0.28, 0.3, 0.04, 18).translate(x, 0.02, z), C(GOLD));
};

// ---------------- builders ----------------
// PALACE (Caligula's throne room): Pompeian red walls, marble columns, gold throne THRONE on a dais (Caligula sits at CAL),
// the horse stands right of the throne at HP (card faces left); a round table TBLP with the decree DEC; candelabra.
export const THRONE: V3 = [-0.5, 0, -1.95], CAL: V3 = [-0.5, 0.12, -1.8], HP: V3 = [1.05, 0, -1.5], TBLP: V3 = [2.3, 0, -0.6], DEC: V3 = [2.3, 0.835, -0.6];
export const SEN1: V3 = [-0.55, 0, -1.0], SEN2: V3 = [0.25, 0, -1.25];
const palace = (s: SetBuild) => {
  const { b } = s;
  room2(b, { key: "pal", paper: ["#8e2c22", "#82281e", "#74221a"], wood: "#3a1c10", trim: "#d0a650", floor: ["#d8ccb4", "#c8b89c", "#e2d6be", "#b8a888"],
    drape: "#5a2a6a", art: [-3.3, 3.3], rug: ["#6a2a7e", "#d0a650", "#2a1c3a", "#8e2c22"], rugW: 2.4, rugD: 3.6, rugZ: -0.6 } as Parameters<typeof room2>[1], -3, 4.6, 4.6, [], [1.0, 3.2]);
  grime(b, -4.6, 4.6, -2.69, 4.6);
  for (const x of [-2.1, 1.3, 3.4]) column(b, x, -2.55, 4.6);
  throne(b, THRONE[0], THRONE[2]);
  candelabrum(b, -1.55, -2.2); candelabrum(b, 0.55, -2.4, 1.6);
  tableR(b, TBLP[0], TBLP[2]);
  const d = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.41).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ map: decreeTex() })); d.position.set(DEC[0], DEC[1], DEC[2]); d.rotation.y = 0.12; s.root.add(d);
  const seal = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.012, 18), new THREE.MeshLambertMaterial({ color: "#b8202a" })); seal.position.set(DEC[0] + 0.08, DEC[1] + 0.006, DEC[2] + 0.145); seal.visible = false; s.root.add(seal); s.dyn.seal = seal;
  b.add(new THREE.CylinderGeometry(0.05, 0.05, 0.36, 10).rotateZ(Math.PI / 2).translate(DEC[0] - 0.05, 0.86, DEC[2] - 0.32), C("#e8dcc0")); // a rolled scroll
  candle(b, TBLP[0] - 0.28, 0.83, TBLP[2] - 0.15, 0.2);
  cup3(b, TBLP[0] + 0.3, 0.83, TBLP[2] - 0.2, false, 0.9);
  b.add(new THREE.PlaneGeometry(10, 10).rotateX(Math.PI / 2).translate(0, 4.6, 1.5), W_("ceilP", "#3a1c10"));
  const h = handMesh(); h.visible = false; s.root.add(h); s.dyn.hand = h;
};
// STABLE (Incitatus' marble stall): marble walls, marble partitions with gold caps at x -1.45 / 1.95, straw, the ivory manger
// MANGER at the right end (the horse's muzzle), lanterns; the horse at HS facing right.
export const HS: V3 = [0.1, 0, -1.7], MANGER: V3 = [1.5, 0, -1.85];
const stable = (s: SetBuild) => {
  const { b } = s;
  room2(b, { key: "stb", paper: ["#e6ddcc", "#ddd2be", "#d4c8b2"], wood: "#a89478", trim: "#d0a650", floor: ["#a88a5a", "#98794c", "#b4966a", "#8c6e44"],
    drape: "#6a2a7e", art: [-3.0, 3.0] } as Parameters<typeof room2>[1], -3, 4.2, 4.2, [], [1.0, 3.2]);
  grime(b, -4.2, 4.2, -2.69, 4.2);
  b.add(plane(-1.5, 2.0, -2.9, -0.6, 1, 0.012), lam("strawF", () => ({ map: rep(strawTex(), 2, 2), transparent: false })));
  for (const x of [-1.5, 2.0]) {
    b.add(boxGeo(V(x - 0.08, 0, -2.95), V(x + 0.08, 1.35, -0.75)), MB("part"));
    b.add(boxGeo(V(x - 0.11, 1.35, -2.95), V(x + 0.11, 1.42, -0.75)), C(GOLD));
    b.add(new THREE.CylinderGeometry(0.13, 0.13, 1.9, 16).translate(x, 0.95, -0.72), MB("post"));
    b.add(new THREE.SphereGeometry(0.15, 14, 10).translate(x, 1.98, -0.72), C(GOLD));
  }
  // the ivory manger on marble legs, full of golden barley
  const Iv = lam("ivory", () => ({ map: grainTex("ivory", "#f4ead2") }));
  const [mx, , mz] = MANGER;
  b.add(boxGeo(V(mx - 0.28, 0.72, mz - 0.4), V(mx + 0.28, 1.0, mz + 0.4)), Iv);
  for (const sx of [-1, 1]) { b.add(boxGeo(V(mx + sx * 0.295 - 0.03, 0.98, mz - 0.43), V(mx + sx * 0.295 + 0.03, 1.03, mz + 0.43)), C(GOLD)); b.add(boxGeo(V(mx - 0.31, 0.98, mz + sx * 0.415 - 0.03), V(mx + 0.31, 1.03, mz + sx * 0.415 + 0.03)), C(GOLD)); }
  b.add(boxGeo(V(mx - 0.22, 0.86, mz - 0.34), V(mx + 0.22, 0.99, mz + 0.34)), lam("barley", () => ({ map: rep(strawTex(), 1, 1), color: "#ffd870", emissive: "#6a4a10", emissiveIntensity: 0.25 })));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.add(boxGeo(V(mx + sx * 0.22 - 0.04, 0, mz + sz * 0.33 - 0.04), V(mx + sx * 0.22 + 0.04, 0.72, mz + sz * 0.33 + 0.04)), MB("leg"));
  // lanterns on the back wall
  for (const x of [-0.7, 1.0, -2.6, 2.9]) { b.add(boxGeo(V(x - 0.1, 2.0, -2.95), V(x + 0.1, 2.3, -2.75)), C("#3a2a1a")); candle(b, x, 2.02, -2.85, 0.14); }
  b.add(new THREE.PlaneGeometry(10, 10).rotateX(Math.PI / 2).translate(0, 4.2, 1.5), W_("ceilS", "#5a3a22"));
  const h = handMesh(); h.visible = false; s.root.add(h); s.dyn.hand = h;
};
export const BUILD: Record<SetId, (s: SetBuild) => void> = { palace, stable };

// ---------------- dynamic objects per shot ----------------
const T0s = (id: number) => SHOTS[id - 1].a / FPS;
export const POSE: Partial<Record<SetId, (s: SetBuild, t: number, id: number) => void>> = {
  palace: (s, t, id) => {
    const hand = s.dyn.hand, seal = s.dyn.seal; hand.visible = false; seal.visible = false;
    if (id === 14) { // the plum hand comes down and presses a red wax seal onto the decree
      const t0 = A(7, "consul") + 0.25, u = t - t0, down = u < 0 ? smooth((t - T0s(14)) / 0.3) * 0.12 : u < 0.12 ? 0.12 * (1 - u / 0.12) : 0.12 * smooth((u - 0.35) / 0.3);
      hand.visible = true; hand.scale.setScalar(0.32); hand.position.set(DEC[0] + 0.08, DEC[1] + 0.03 + down, DEC[2] + 0.145);
      seal.visible = u > 0.1;
    }
    if (id === 16) seal.visible = true;
  },
  stable: (s, t, id) => {
    const hand = s.dyn.hand; hand.visible = false;
    if (id === 6) { // the hand slides in and knocks twice on the marble post
      const inn = smooth((t - T0s(6)) / 0.15), k0 = T0s(6) + 0.2;
      const k = Math.max(0, Math.sin(Math.PI * clamp01((t - k0) / 0.16))) + Math.max(0, Math.sin(Math.PI * clamp01((t - k0 - 0.22) / 0.16)));
      hand.visible = true; hand.scale.setScalar(0.35); hand.position.set(2.02 + 0.35 * (1 - inn), 1.22, -0.72 + 0.21 + 0.05 * k);
    }
  },
};

// ---------------- 2D effects ----------------
const notes = (c: Ctx, p: V3, ph = 0) => {
  for (let i = 0; i < 2; i++) { const u = ((c.t * 0.6 + ph + i * 0.5) % 1 + 1) % 1; card(c, `note${i % 2}`, 300, 300, (pen) => fxNote(pen, i % 2, "#2a1a30"), [p[0] + 0.12 * Math.sin(u * 5 + i), p[1] + 0.5 * u, p[2]], 0.14 * Math.sin(Math.PI * u) + 0.02, 0.14 * Math.sin(Math.PI * u) + 0.02); }
};
const sweat = (c: Ctx, p: V3) => { const u = (c.t * 1.4) % 1; card(c, "drop", 200, 300, (pen) => { pen.poly([[100, 30], [150, 190], [100, 260], [50, 190]], "#9ad4f4", 10); pen.ell(85, 170, 12, 22, "#e8f6ff", 0); }, [p[0], p[1] - 0.12 * u, p[2]], 0.08, 0.12); };
const glow = (c: Ctx, p: V3, w: number) => { const k = q(0.5 + 0.5 * Math.sin(c.t * 9) * Math.sin(c.t * 5.3 + 1), 8); card(c, `glow${k}`, 256, 256, (pen) => { const g = pen.g, gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, `rgba(255,190,90,${0.3 + 0.15 * k})`); gr.addColorStop(1, "rgba(255,150,60,0)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); }, p, w, w, { soft: true, glow: 1.2 } as Partial<Stage["fx"][number]>); };

// ---------------- cast ----------------
const CALO: Outfit = { jacket: "#6a2a7e", pants: "#6a2a7e", boots: "#8a5a2a", hat: "laurel", hair: "#2a1a12", buttons: GOLD, sash: "#e8b43a", skin: SKINS[1], dress: "#6a2a7e" } as Outfit;
const SENO = (v: number): Outfit => ({ jacket: "#efe8d6", pants: "#efe8d6", boots: "#8a5a2a", hat: "hair", hair: v ? "#d8d4cc" : "#7a6a5a", sash: "#8e2c22", skin: SKINS[v ? 2 : 3], dress: "#efe8d6", build: v ? "stout" : undefined } as Outfit);
const SERVO = (v: number): Outfit => ({ jacket: v ? "#a8743e" : "#7a8a5a", pants: "#5a4a3a", boots: "#5a3b2a", hat: "hair", hair: v ? "#3a2216" : "#5a3b2a", belt: "#4a3020", skin: SKINS[v ? 3 : 0] } as Outfit);
const SOLDO: Outfit = { jacket: "#b8302a", pants: "#b8302a", boots: "#5a3b2a", hat: "galea", belt: "#c9a24e", buttons: "#c9ccd2", skin: SKINS[1] } as Outfit;
const cal = (c: Ctx, p: V3, fo: FrontOpts & Act = {}, y = 0) => pose(c, 1, CALO, "cal", p[0], p[2], { mode: "stand", expr: "smug", look: 0, ...fo }, 1, y);
const who = (c: Ctx, i: number, o: Outfit, key: string, p: V3, fo: FrontOpts & Act = {}, scale = 1) => pose(c, i, o, key, p[0], p[2], { mode: "stand", expr: "neutral", look: 0, ...fo }, scale);
const P = (x: FrontOpts["prop"]) => x;

// ---------------- staging ----------------
export const STAGE: Record<number, StageFn> = {
  // 1 Rome once came very close to being run by a horse.   (throne room: Caligula on the throne, the horse beside him)
  1: (c) => { const t = c.t; cal(c, CAL, { mode: "sit", expr: "smile_closed", look: 0.5 }, 0.12); horse(c, HP[0], HP[2], { flip: true, eye: "calm", chew: chewAt(t, 1.5) }); glow(c, [-1.55, 1.6, -2.1], 0.8); },
  // 2 ...run by a horse.   (the horse, close: slow smug blink, chewing)
  2: (c) => { const t = c.t; horse(c, HP[0], HP[2], { flip: true, eye: t > A(0, "horse") - 0.1 ? "smug" : "calm", chew: chewAt(t) }); },
  // 3 His name was Incitatus,   (Caligula stands by the horse's head, proud, hand up to it)
  3: (c) => { const t = c.t; horse(c, HP[0] + 0.1, HP[2], { flip: true, eye: "happy", chew: 0 }); cal(c, [-0.35, 0, -1.25], { expr: "smile_closed", look: 0.6, prop: t > A(1, "incitatus") - 0.1 ? P("point") : null }); notes(c, [0.15, 1.7, -1.4]); },
  // 4 ...and he belonged to the emperor Caligula.   (Caligula close on the throne, smug, finger up)
  4: (c) => { cal(c, CAL, { mode: "sit", expr: "smug", look: 0.1, prop: P("point") }, 0.12); glow(c, [-1.55, 1.6, -2.1], 0.8); },
  // 5 He slept in a stable made of marble,   (white flash -> the marble stall, the horse with the manger)
  5: (c) => { const t = c.t; horse(c, HS[0], HS[2], { eye: "calm", chew: chewAt(t, 1.2) }); for (const x of [-0.7, 1.0]) glow(c, [x, 2.15, -2.7], 0.7); },
  // 6 ...made of marble,   (close-up: the plum hand knocks on the marble post)
  6: () => {},
  // 7 ate from a manger made of ivory,   (close-up: the ivory manger, the muzzle dips and chews)
  7: (c) => { const t = c.t; horse(c, HS[0], HS[2], { eye: "happy", chew: chewAt(t, 3), head: 14 + 6 * Math.sin(t * 6) }); },
  // 8 and wore purple blankets   (a servant smooths the purple blanket)
  8: (c) => { const t = c.t; horse(c, HS[0], HS[2], { eye: "smug", blanket: true }); who(c, 3, SERVO(0), "serv0", [-0.35, 0, -1.05], { expr: "nervous", look: 0.4, lean: 0.03 * Math.sin(t * 5) }); },
  // 9 ...and a collar of precious stones.   (the horse's head and neck, the jewelled collar sparkles)
  9: (c) => { horse(c, HS[0], HS[2], { eye: "smug", blanket: true, collar: true }); sparkle(c, [0.75, 1.3, -1.6], 0.16); sparkle(c, [0.92, 1.42, -1.6], 0.12, 0.5); },
  // 10 He had his own house, with servants.   (two servants bow on either side of him)
  10: (c) => { const t = c.t, b = smooth((t - A(5, "servants") + 0.2) / 0.35); horse(c, HS[0], HS[2], { eye: "smug", blanket: true, collar: true }); who(c, 3, SERVO(0), "serv0", [-0.75, 0, -0.95], { expr: "smile_closed", look: 0.5, lean: 0.25 * b }); who(c, 4, SERVO(1), "serv1", [1.0, 0, -0.85], { expr: "smile_closed", look: -0.5, lean: -0.25 * b }); },
  // 11 The night before a race, soldiers ordered the whole neighborhood to be quiet,   (a legionary, stern, finger up)
  11: (c) => { soldier(c); },
  // 12 ...so he could sleep.   (the horse asleep on his feet; Z's)
  12: (c) => { horse(c, HS[0], HS[2], { eye: "sleep", blanket: true, collar: true, head: 6 }); zzz(c, [1.1, 1.55, -1.5]); for (const x of [-0.7, 1.0]) glow(c, [x, 2.15, -2.7], 0.6); },
  // 13 And Caligula planned to make him consul,   (throne room: Caligula announces, the horse beside him in a laurel wreath)
  13: (c) => { const t = c.t; cal(c, CAL, { mode: "sit", expr: t > A(7, "planned") ? "grin" : "smug", look: 0.4, prop: P("point") }, 0.12); horse(c, HP[0], HP[2], { flip: true, eye: "smug", laurel: true, collar: true }); glow(c, [-1.55, 1.6, -2.1], 0.8); },
  // 14 ...consul, the highest office in Rome.   (close-up: the decree, the hand presses a wax seal)
  14: () => {},
  // 15 Historians think it was an insult to the Senate.   (two senators in togas, frozen in shock)
  15: (c) => { const t = c.t; who(c, 5, SENO(0), "sen0", SEN1, { expr: "shock", look: 0.3, prop: t > A(8, "insult") - 0.1 ? P("handsUp") : null }); who(c, 6, SENO(1), "sen1", SEN2, { expr: t > A(8, "insult") - 0.1 ? "shock" : "stern", look: -0.3 }, 1.03); sweat(c, [SEN1[0] - 0.22, 1.9, SEN1[2] + 0.1]); },
  // 16 Basically, the horse could do their job.   (the horse between the senators with a scroll in his mouth, smug)
  16: (c) => { horse(c, 1.0, -1.55, { flip: true, eye: "smug", laurel: true, collar: true, scroll: true }); who(c, 5, SENO(0), "sen0", [-0.6, 0, -1.25], { expr: "dazed", look: 0.5 }); who(c, 6, SENO(1), "sen1", [1.15, 0, -2.0], { expr: "sad", look: -0.5 }, 1.03); },
};
const soldier = (c: Ctx) => { const t = c.t; who(c, 7, SOLDO, "sold", [0.35, 0, -1.0], { expr: "stern", look: 0.05, prop: t > A(6, "ordered") - 0.1 ? P("point") : null }); horse(c, HS[0] - 0.4, HS[2] - 0.4, { eye: "calm", blanket: true, collar: true }); };
void fxPuff; void fxConfetti; void fxBanner; void lineStart; void fxScore; void quad; void tri; void fxWord; void lidAt; void tier; void person; void hills; void fxSay; void fxThink; void fxPlane; void fxX; void fxCal; void fxDoc; void palm; void rng; void rrect; void txt; void INK; void TOTAL; void after; void VfxRig; void battle; void forestAir; void featherBurst; void sub; void flag; void waveFlags; void word; void banner; void stay; void sayB; void ramp; void puff; void confetti; void beast; void hop; void jolt; void plankTable; void stool; void cup3; void coffeePot; void teaPot; void crownMesh; void table2; void LS; void plasterTex; void bookcase; void blockTex; void boardsTex; void bearSide; void dogSide; void TBLP;
export type { BearOpts, DogOpts };
