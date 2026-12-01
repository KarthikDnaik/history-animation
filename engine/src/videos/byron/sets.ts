// Places and cast of "The Coffee Experiment" (Sweden, 1770s-1790s; 9:16 short, reference "money haircut" style).
import * as THREE from "three";
import { VfxRig, battle, forestAir, featherBurst } from "./vfx";
import { Batch, boxGeo, V, lam, M4, plane, hills, beamBetween, palm } from "./props3d";
import { Kit, quad, tri } from "./build";
import { rep, ctex, rng } from "./paint";
import { room2, bookcase, table2 } from "./decor";
import { fxNote, bearSide, BearOpts, dogSide, DogOpts } from "./toon";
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


// ---------------- the rule book (3D, open, with a page that can flip) ----------------
const pageTex = (key: string, right: boolean) => ctex("page" + key + right, 512, 700, (g, r) => {
  g.fillStyle = "#f1e4c4"; g.fillRect(0, 0, 512, 700);
  for (let i = 0; i < 14; i++) blot(g, r() * 512, r() * 700, U2(r, 40, 140), "150,110,60", U2(r, 0.04, 0.1));
  const gr = g.createLinearGradient(right ? 0 : 512, 0, right ? 90 : 422, 0); gr.addColorStop(0, "rgba(90,60,30,0.35)"); gr.addColorStop(1, "rgba(90,60,30,0)"); g.fillStyle = gr; g.fillRect(0, 0, 512, 700);
  g.fillStyle = "#2a1c14"; g.textAlign = "center";
  if (!right) {
    g.font = "bold 46px Georgia, serif"; g.fillText("STATUTES", 256, 120); g.font = "italic 30px Georgia, serif"; g.fillText("of Trinity College", 256, 170);
    g.font = "26px Georgia, serif"; ["I. Gowns at dinner.", "II. Chapel daily.", "III. No duels in", "the Great Court."].forEach((s, i) => g.fillText(s, 256, 270 + 52 * i));
    g.strokeStyle = "rgba(42,28,20,0.5)"; g.lineWidth = 2; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(80, 500 + 34 * i); g.lineTo(432, 500 + 34 * i); g.stroke(); }
  } else {
    g.font = "26px Georgia, serif"; g.fillText("IV. Gates shut at ten.", 256, 110);
    g.font = "bold 64px Georgia, serif"; g.fillStyle = "#8a1a1a"; g.fillText("V. No dogs.", 256, 250);
    g.strokeStyle = "#8a1a1a"; g.lineWidth = 6; g.beginPath(); g.moveTo(90, 275); g.lineTo(422, 275); g.stroke();
    g.fillStyle = "#2a1c14"; g.font = "26px Georgia, serif"; ["VI. No pistols.", "VII. Fellows dine", "at High Table."].forEach((s, i) => g.fillText(s, 256, 360 + 52 * i));
    g.strokeStyle = "rgba(42,28,20,0.5)"; g.lineWidth = 2; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(80, 560 + 34 * i); g.lineTo(432, 560 + 34 * i); g.stroke(); }
  }
});
const blankTex = () => ctex("pageBlank", 256, 350, (g, r) => { g.fillStyle = "#efe2c0"; g.fillRect(0, 0, 256, 350); g.strokeStyle = "rgba(42,28,20,0.45)"; g.lineWidth = 2; for (let i = 0; i < 12; i++) { g.beginPath(); g.moveTo(30, 40 + 25 * i); g.lineTo(226 - 40 * r(), 40 + 25 * i); g.stroke(); } });
/** open book centred on its spine (spine along z), pages 0.22 x 0.3 each; dyn "<key>Flip" = a page that turns about the spine */
const bookMesh = (s: SetBuild, key: string, p: V3, ry = 0) => {
  const g = new THREE.Group(), PW = 0.22, PD = 0.3;
  const cover = new THREE.Mesh(boxGeo(V(-PW - 0.015, 0, -PD / 2 - 0.015), V(PW + 0.015, 0.02, PD / 2 + 0.015)), new THREE.MeshLambertMaterial({ color: "#6a1e1a" })); g.add(cover);
  for (const right of [false, true]) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(PW, PD).rotateX(-Math.PI / 2).translate(right ? PW / 2 : -PW / 2, 0.035, 0), new THREE.MeshLambertMaterial({ map: pageTex(key, right) }));
    m.rotation.z = right ? -0.04 : 0.04; g.add(m);
  }
  const fl = new THREE.Group(), fm = new THREE.Mesh(new THREE.PlaneGeometry(PW, PD).rotateX(-Math.PI / 2).translate(PW / 2, 0, 0), new THREE.MeshLambertMaterial({ map: blankTex(), side: THREE.DoubleSide, emissive: "#6a5a40", emissiveIntensity: 0.6 }));
  fl.add(fm); fl.position.set(0, 0.04, 0); fl.visible = false; g.add(fl);
  g.position.set(...p); g.rotation.y = ry; s.root.add(g); s.dyn[key] = g; s.dyn[key + "Flip"] = fl;
};
/** stone fireplace with a glowing fire, centred at x on the back wall z */
const fireplace = (b: Batch, x: number, z: number) => {
  const St = lam("fpStone", () => ({ map: rep(blockTex(), 0.5, 0.5) }));
  b.add(boxGeo(V(x - 0.85, 0, z), V(x - 0.55, 1.15, z + 0.4)), St); b.add(boxGeo(V(x + 0.55, 0, z), V(x + 0.85, 1.15, z + 0.4)), St);
  b.add(boxGeo(V(x - 0.95, 1.15, z), V(x + 0.95, 1.3, z + 0.5)), W_("mantel", "#5a3420"));
  b.add(boxGeo(V(x - 0.55, 0.9, z), V(x + 0.55, 1.15, z + 0.38)), St);
  b.add(boxGeo(V(x - 0.55, 0, z), V(x + 0.55, 0.9, z + 0.05)), C("#1a1210"));
  b.add(boxGeo(V(x - 0.9, 0, z + 0.4), V(x + 0.9, 0.04, z + 0.75)), St);
  for (let k = 0; k < 3; k++) b.add(new THREE.CylinderGeometry(0.05, 0.05, 0.6, 8).rotateZ(Math.PI / 2).rotateY(0.3 * (k - 1)).translate(x, 0.08 + 0.05 * (k % 2), z + 0.2), W_("log", "#4a2a18"));
  b.add(new THREE.ConeGeometry(0.22, 0.45, 10).translate(x, 0.32, z + 0.2), lam("fireM", () => ({ color: "#ffb040", emissive: "#ff8a20", emissiveIntensity: 3.2 })));
  b.add(new THREE.ConeGeometry(0.12, 0.3, 8).translate(x + 0.15, 0.25, z + 0.22), lam("fireM2", () => ({ color: "#ffe080", emissive: "#ffc040", emissiveIntensity: 3.5 })));
  candle(b, x - 0.7, 1.3, z + 0.25, 0.2); candle(b, x + 0.7, 1.3, z + 0.25, 0.16);
  b.add(new THREE.SphereGeometry(0.09, 12, 8).scale(1, 1.25, 1).translate(x, 1.42, z + 0.25), C("#3a5a8a")); // a vase on the mantel
};
const armchair = (b: Batch, x: number, z: number, ry: number) => {
  const m = M4(x, 0, z, ry), F = lam("armF", () => ({ map: grainTex("armF", "#7a2a2a") })), Wd = W_("armW", "#4a2a18");
  b.add(boxGeo(V(-0.42, 0.12, -0.38), V(0.42, 0.5, 0.38)), F, m);
  b.add(boxGeo(V(-0.42, 0.5, -0.42), V(0.42, 1.25, -0.24)), F, m);
  for (const sx of [-1, 1]) b.add(boxGeo(V(sx * 0.42 - 0.1, 0.5, -0.38), V(sx * 0.42 + 0.1, 0.78, 0.38)), F, m);
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.add(boxGeo(V(sx * 0.36 - 0.04, 0, sz * 0.32 - 0.04), V(sx * 0.36 + 0.04, 0.12, sz * 0.32 + 0.04)), Wd, m);
};
const writingDesk = (b: Batch, dx: number, dz: number, wood = "#6a3a1e") => {
  const T = W_("desk" + wood, wood);
  b.add(boxGeo(V(dx - 0.85, 0.72, dz - 0.42), V(dx + 0.85, 0.79, dz + 0.42)), T);
  b.add(boxGeo(V(dx - 0.8, 0.4, dz - 0.38), V(dx + 0.8, 0.72, dz + 0.38)), T);
  for (const sx of [-1, 1]) b.add(boxGeo(V(dx + sx * 0.8 - 0.06, 0, dz - 0.38), V(dx + sx * 0.8 + 0.06, 0.4, dz + 0.38)), T);
  for (const sx of [-0.4, 0.4]) b.add(new THREE.SphereGeometry(0.025, 8, 6).translate(dx + sx, 0.56, dz + 0.39), C(GOLD));
};

// ---------------- builders ----------------
// STUDY (the Master's study, Trinity College): damask paper, panelling, a bookcase, the desk DESK with the rule book BOOK,
// the don behind it at DON; Byron at BYR and his dog at DOGP in front, left of the desk.
export const DESK: V3 = [0.35, 0, -1.0], DON: V3 = [0.35, 0, -1.6], BYR: V3 = [-0.8, 0, -0.55], DOGP: V3 = [-0.25, 0, -0.15], BOOK: V3 = [0.2, 0.8, -0.82];
const study = (s: SetBuild) => {
  const { b } = s;
  room2(b, { key: "lodge", paper: ["#7a5a3a", "#6e5034", "#634830"], wood: "#4e2e18", trim: "#c8ae7e", floor: ["#9a6638", "#8a5a30", "#a8743e", "#7c4e28"],
    drape: "#2a4a3a", art: [2.6] }, -3, 5, 4.4, [[-2.4, 1.5]], [1.0, 3.3]);
  grime(b, -5, 5, -2.69, 4.4);
  bookcase(b, 2.3, -2.65, 1.8, 2.7, "#4a2a16"); bookcase(b, -4.1, -2.65, 1.6, 2.6, "#4a2a16");
  writingDesk(b, DESK[0], DESK[2]);
  b.add(new THREE.CylinderGeometry(0.035, 0.04, 0.07, 12).translate(DESK[0] + 0.45, 0.825, DESK[2] - 0.2), C("#1e2238"));
  b.add(beamBetween(V(DESK[0] + 0.45, 0.85, DESK[2] - 0.2), V(DESK[0] + 0.55, 1.05, DESK[2] - 0.27), 0.006, 5), C("#f4f0e8"));
  candle(b, DESK[0] + 0.68, 0.79, DESK[2] - 0.22, 0.22);
  for (let k = 0; k < 3; k++) b.add(boxGeo(V(DESK[0] - 0.75, 0.79 + 0.06 * k, DESK[2] - 0.3), V(DESK[0] - 0.45, 0.84 + 0.06 * k, DESK[2] - 0.05)), C(["#3a4a2a", "#6a1e1a", "#2a3a5a"][k]));
  bookMesh(s, "book", BOOK, 0.05);
  // the don's tall chair
  b.add(boxGeo(V(DON[0] - 0.35, 0, DON[2] - 0.62), V(DON[0] + 0.35, 1.75, DON[2] - 0.52)), W_("chairB", "#4a2814"));
  b.add(boxGeo(V(DON[0] - 0.3, 0.75, DON[2] - 0.6), V(DON[0] + 0.3, 1.6, DON[2] - 0.5)), C("#2a3a2a"));
  const h = handMesh(); h.visible = false; s.root.add(h); s.dyn.hand = h;
};
// ROOMS (Byron's college rooms by candlelight): green panelling, a fireplace FIRE with a rug, an armchair ARM, a writing desk
// RDESK with the rule book RBOOK and a candle, the door DOOR in the back wall (the don appears there at DONR).
export const FIRE: V3 = [-1.3, 0, -2.75], ARM: V3 = [-2.15, 0, -1.4], BEARF: V3 = [-1.05, 0, -1.45], RDESK: V3 = [0.75, 0, -1.1], RBOOK: V3 = [0.6, 0.8, -0.95];
export const BYRD: V3 = [0.75, 0, -1.7], DOOR: V3 = [2.0, 0, -2.75], DONR: V3 = [2.0, 0, -2.0], BEARD: V3 = [0.75, 0, -1.72];
const rooms = (s: SetBuild) => {
  const { b } = s;
  room2(b, { key: "byron", paper: ["#4a5a3a", "#425234", "#3a4a2e"], wood: "#3e2614", trim: "#b89a6a", floor: ["#8a5a30", "#7a4e28", "#966638", "#6c4422"],
    drape: "#6e1a28", art: [-3.4], rug: ["#7a2a2a", "#3a2a4a", "#d8b46a", "#a8543a"], rugW: 3.2, rugD: 2.2, rugZ: -1.6 } as Parameters<typeof room2>[1], -3, 4.5, 4.2, [[3.5, 1.2]], [1.0, 3.2]);
  grime(b, -4.5, 4.5, -2.69, 4.2);
  fireplace(b, FIRE[0], FIRE[2] + 0.05);
  armchair(b, ARM[0], ARM[2], 0.5);
  bookcase(b, -3.6, -2.65, 1.2, 2.4, "#3a2212");
  writingDesk(b, RDESK[0], RDESK[2], "#5a3018");
  candle(b, RDESK[0] + 0.6, 0.79, RDESK[2] - 0.2, 0.2);
  b.add(new THREE.CylinderGeometry(0.035, 0.04, 0.07, 12).translate(RDESK[0] - 0.5, 0.825, RDESK[2] - 0.2), C("#1e2238"));
  b.add(beamBetween(V(RDESK[0] - 0.5, 0.85, RDESK[2] - 0.2), V(RDESK[0] - 0.4, 1.06, RDESK[2] - 0.28), 0.006, 5), C("#f4f0e8"));
  for (let k = 0; k < 4; k++) b.add(boxGeo(V(RDESK[0] - 0.8 + 0.03 * k, 0.79 + 0.055 * k, RDESK[2] - 0.32), V(RDESK[0] - 0.55 + 0.02 * k, 0.84 + 0.055 * k, RDESK[2] - 0.1)), C(["#6a1e1a", "#2a3a5a", "#3a4a2a", "#7a5a2a"][k]));
  bookMesh(s, "rbook", RBOOK, -0.05);
  // desk chair
  b.add(boxGeo(V(BYRD[0] - 0.3, 0, BYRD[2] - 0.5), V(BYRD[0] + 0.3, 1.45, BYRD[2] - 0.42)), W_("chairR", "#4a2814"));
  // the door in the back wall, ajar
  b.add(boxGeo(V(DOOR[0] - 0.6, 0, DOOR[2] - 0.05), V(DOOR[0] + 0.6, 2.35, DOOR[2] + 0.12)), W_("doorF", "#3a2210"));
  b.add(boxGeo(V(DOOR[0] - 0.5, 0, DOOR[2] + 0.08), V(DOOR[0] + 0.5, 2.25, DOOR[2] + 0.13)), C("#1c1410"));
  const leaf = new THREE.Group(), lb = new Batch();
  lb.add(boxGeo(V(0, 0, 0), V(0.98, 2.24, 0.06)), W_("doorL", "#6a4024"));
  for (const y of [0.35, 1.3]) lb.add(boxGeo(V(0.12, y, 0.06), V(0.86, y + 0.7, 0.08)), W_("doorP", "#5a3418"));
  lb.add(new THREE.SphereGeometry(0.035, 8, 6).translate(0.86, 1.05, 0.1), C(GOLD));
  lb.build(leaf); leaf.position.set(DOOR[0] - 0.5, 0, DOOR[2] + 0.13); leaf.rotation.y = 1.3; s.root.add(leaf);
  b.add(new THREE.PlaneGeometry(9, 9).rotateX(Math.PI / 2).translate(0, 4.2, 1.5), W_("ceilR", "#3a2414"));
  const h = handMesh(); h.visible = false; s.root.add(h); s.dyn.hand = h;
};
export const BUILD: Record<SetId, (s: SetBuild) => void> = { study, rooms };

// ---------------- dynamic objects per shot ----------------
const T0s = (id: number) => SHOTS[id - 1].a / FPS;
export const POSE: Partial<Record<SetId, (s: SetBuild, t: number, id: number) => void>> = {
  study: (s, t, id) => {
    const hand = s.dyn.hand; hand.visible = false;
    if (id === 3) { // the plum hand slides in from the right and taps "No dogs." twice
      const inn = smooth((t - T0s(3) - 0.1) / 0.45), tap = A(1, "clear") - 0.1, k = Math.max(0, Math.sin(Math.PI * clamp01((t - tap + 0.1) / 0.18))) + Math.max(0, Math.sin(Math.PI * clamp01((t - tap - 0.25) / 0.18)));
      hand.visible = true; hand.scale.setScalar(0.32); hand.position.set(BOOK[0] + 0.215 + 0.4 * (1 - inn), BOOK[1] + 0.06 + 0.04 * k, BOOK[2] - 0.035);
    }
  },
  rooms: (s, t, id) => {
    const hand = s.dyn.hand, fl = s.dyn.rbookFlip; hand.visible = false; fl.visible = false;
    if (id === 6) { // a finger slides slowly down the right page
      const u = smooth((t - T0s(6) - 0.1) / 1.6);
      hand.visible = true; hand.scale.setScalar(0.32); hand.position.set(RBOOK[0] + 0.215, RBOOK[1] + 0.06, RBOOK[2] - 0.11 + 0.2 * u);
    }
    if (id === 15) { // pages flip, faster and faster, looking for the rule
      fl.visible = true; const x = Math.max(0, t - T0s(15) - 0.15), ph = (x * (1.6 + 1.2 * x)) % 1;
      fl.rotation.z = Math.PI * smooth(ph) * 0.98 + 0.02;
    }
  },
};

// ---------------- 2D effects ----------------
const notes = (c: Ctx, p: V3, ph = 0) => {
  for (let i = 0; i < 2; i++) { const u = ((c.t * 0.6 + ph + i * 0.5) % 1 + 1) % 1; card(c, `note${i % 2}`, 300, 300, (pen) => fxNote(pen, i % 2, "#2a1a30"), [p[0] + 0.12 * Math.sin(u * 5 + i), p[1] + 0.5 * u, p[2]], 0.14 * Math.sin(Math.PI * u) + 0.02, 0.14 * Math.sin(Math.PI * u) + 0.02); }
};
const sweat = (c: Ctx, p: V3) => { const u = (c.t * 1.4) % 1; card(c, "drop", 200, 300, (pen) => { pen.poly([[100, 30], [150, 190], [100, 260], [50, 190]], "#9ad4f4", 10); pen.ell(85, 170, 12, 22, "#e8f6ff", 0); }, [p[0], p[1] - 0.12 * u, p[2]], 0.08, 0.12); };
const fxSteam = (k: number) => (p: Pen) => {
  const g = p.g;
  for (let i = 0; i < 7; i++) {
    const u = (i / 7 + k) % 1, y = 560 - 520 * u, x = 150 + 50 * Math.sin(u * 7 + i) * u, r = 26 + 60 * u, a = 0.42 * Math.sin(Math.PI * u);
    const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(255,252,246,${a})`); gr.addColorStop(1, "rgba(255,252,246,0)");
    g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
};
const steam = (c: Ctx, p: V3, w = 0.16, ph = 0) => { const k = q(((c.t * 0.55 + ph) % 1 + 1) % 1, 40); card(c, `steam${k}`, 300, 600, fxSteam(k), [p[0], p[1] + w, p[2]], w, 2 * w, { soft: true } as Partial<Stage["fx"][number]>); };
/** the fire's flicker glow (soft additive card) */
const glow = (c: Ctx, p: V3, w: number) => { const k = q(0.5 + 0.5 * Math.sin(c.t * 9) * Math.sin(c.t * 5.3 + 1), 8); card(c, `glow${k}`, 256, 256, (pen) => { const g = pen.g, gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, `rgba(255,190,90,${0.35 + 0.2 * k})`); gr.addColorStop(1, "rgba(255,150,60,0)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); }, p, w, w, { soft: true, glow: 1.2 } as Partial<Stage["fx"][number]>); };

// ---------------- cast ----------------
const BYRONO: Outfit = { jacket: "#2a2a44", pants: "#e6dcc0", boots: "#1e1a22", hat: "hair", hair: "#3a2216", buttons: GOLD, skin: SKINS[0] } as Outfit;
const DONO: Outfit = { jacket: "#1e1a22", pants: "#2a2a2e", boots: "#1e1a22", hat: "wig", hair: "#ece9e2", buttons: "#c9ccd2", skin: SKINS[2], build: "stout" } as Outfit;
const byron = (c: Ctx, p: V3, fo: FrontOpts & Act = {}, scale = 1) => pose(c, 1, BYRONO, "byron", p[0], p[2], { mode: "stand", expr: "neutral", look: 0, ...fo }, scale);
const don = (c: Ctx, p: V3, fo: FrontOpts & Act = {}) => pose(c, 2, DONO, "don", p[0], p[2], { mode: "stand", expr: "stern", look: 0, ...fo }, 1.04);
const blinkOf = (t: number, i: number) => { const f = Math.round(t * 30), s = Math.round(40 * hh(i, 9)); return (f + s) % Math.round(55 + 30 * hh(i, 3)) < 3; };
const tierA = (d: number): [number, number, number] => d < 3.2 ? [1800, 3000, 3.0] : d < 6.5 ? [1080, 1800, 1.8] : d < 16 ? [480, 800, 0.8] : [240, 400, 0.4];
/** the bear (side view, faces screen right unless mirror) */
const bear = (c: Ctx, p: V3, mirror: boolean, o: BearOpts & Act = {}, scale = 0.95, shadow = true) => {
  const { lean = 0, dy = 0, ...b } = o;
  const d = c.cam.pos.distanceTo(new THREE.Vector3(p[0], p[1] + 0.8, p[2])) / scale;
  const eye = b.eye ?? (blinkOf(c.t, 7) ? "blink" : "dot");
  const oo: BearOpts = { ...b, eye, phase: q(b.phase ?? 0, 16), toMouth: q(b.toMouth ?? 0, 12), light: light2D(c.cam, mirror) };
  c.out.places.push({ key: `bear|${JSON.stringify(oo)}`, x: p[0], y: p[1] + dy, z: p[2], scale, mirror, draw: (pen) => bearSide(pen, oo), size: tierA(d), roll: sway(c.t, 7, 0.02, 0.5) + lean * (mirror ? 1 : -1) });
  if (shadow) blob(c.out, p[0], 0, p[2], scale * 1.6);
};
const dog = (c: Ctx, p: V3, mirror: boolean, o: DogOpts = {}, scale = 0.55) => {
  const d = c.cam.pos.distanceTo(new THREE.Vector3(p[0], 0.3, p[2])) / scale;
  const eye = o.eye ?? (blinkOf(c.t, 5) ? "blink" : "dot");
  const oo: DogOpts = { ...o, eye, phase: q(o.phase ?? 0, 16), wag: q(o.wag ?? 0, 8), light: light2D(c.cam, mirror) };
  c.out.places.push({ key: `dog|${JSON.stringify(oo)}`, x: p[0], y: 0, z: p[2], scale, mirror, draw: (pen) => dogSide(pen, oo), size: tierA(d), roll: sway(c.t, 5, 0.02, 0.6) });
  blob(c.out, p[0], 0, p[2], scale * 1.7);
};
const wagAt = (t: number) => 0.5 + 0.5 * Math.sin(t * 14);
const P = (x: FrontOpts["prop"]) => x;

// ---------------- staging ----------------
export const STAGE: Record<number, StageFn> = {
  // 1 In eighteen oh seven, Trinity College told Lord Byron   (the study: the don behind his desk, Byron and his big dog)
  1: (c) => { const t = c.t; don(c, DON, { expr: "stern", look: -0.5, prop: t > A(0, "told") - 0.1 ? P("point") : null }); byron(c, BYR, { expr: "neutral", look: 0.5 }); dog(c, DOGP, true, { mode: "sit", wag: wagAt(t), tongue: true }); },
  // 2 ...he could not keep his dog.   (closer: the dog's tail stops, he lies down; Byron deflates)
  2: (c) => { const t = c.t, d0 = A(0, "dog") - 0.05; byron(c, BYR, { expr: t > d0 ? "sad" : "neutral", look: 0.3 }); dog(c, DOGP, true, t > d0 ? { mode: "lie" } : { mode: "sit", wag: wagAt(t) * 0.5 }); },
  // 3 The rules were very clear.   (close-up: the rule book, the plum hand taps "No dogs.")
  3: () => {},
  // 4 No dogs.   (the don, finger up, stern)
  4: (c) => { const t = c.t; don(c, DON, { expr: "stern", look: -0.2, prop: P("point"), lean: 0.03 * Math.sin(t * 9) * (t > A(1, "no") ? 1 : 0) }); },
  // 5 So Byron read the rules again,   (white flash -> his rooms by candlelight: Byron at his desk with the book)
  5: (c) => { byron(c, BYRD, { expr: "neutral", look: 0.1, prop: P("book") }); steam(c, [RDESK[0] - 0.2, 0.86, RDESK[2] + 0.15], 0.0001); glow(c, [FIRE[0], 0.4, FIRE[2] + 0.6], 1.2); },
  // 6 ...very carefully.   (close-up: a finger slides down the page)
  6: () => {},
  // 7 They said nothing about bears.   (Byron looks up; a slow smug smile on "bears")
  7: (c) => { const t = c.t; byron(c, BYRD, { expr: t > A(3, "bears") - 0.1 ? "smug" : "neutral", look: 0, prop: P("book") }); },
  // 8 So he bought a bear.   (the bear pops up next to Byron by the fire)
  8: (c) => { const t = c.t, b0 = A(4, "bear"), k = clamp01((t - b0 + 0.1) / 0.2); byron(c, [-0.2, 0, -1.3], { expr: t > b0 ? "smile" : "smug", look: -0.6 }); if (k > 0) bear(c, BEARF, false, { mode: "stand", eye: t < b0 + 0.6 ? "happy" : undefined, mouth: "grin", dy: 0.15 * (1 - k) * Math.sin(Math.PI * k) }); glow(c, [FIRE[0], 0.4, FIRE[2] + 0.6], 1.2); },
  // 9 A real, live bear.   (the bear, close: chews, blinks)
  9: (c) => { const t = c.t; bear(c, BEARF, false, { mode: "stand", mouth: Math.floor(t * 4) % 2 ? "chew" : "smile" }); glow(c, [FIRE[0], 0.4, FIRE[2] + 0.6], 1.2); },
  // 10 And he moved it into college.   (cosy: the bear sits on the rug by the fire, Byron in the armchair with tea)
  10: (c) => { const t = c.t, sp = (t - T0s(10)) % 2.0; bear(c, [-1.0, 0, -1.6], true, { mode: "sit", mouth: sp > 0.8 && sp < 1.6 ? (Math.floor(t * 5) % 2 ? "chew" : "smile") : "smile", eye: sp > 1.6 ? "happy" : undefined }, 0.9); byron(c, [ARM[0] + 0.05, 0, ARM[2] + 0.1], { mode: "sit", expr: "smile_closed", prop: P("tea"), look: 0.4 }); steam(c, [ARM[0] + 0.28, 1.0, ARM[2] + 0.2], 0.12); glow(c, [FIRE[0], 0.4, FIRE[2] + 0.6], 1.4); },
  // 11 When the college asked what exactly he meant to do with it,   (the don in the doorway, aghast; sweat)
  11: (c) => { const t = c.t; don(c, DONR, { expr: t > A(6, "exactly") ? "shock" : "stern", look: -0.5, prop: P("point") }); sweat(c, [DONR[0] + 0.2, 1.95, DONR[2] + 0.1]); bear(c, [0.6, 0, -1.2], false, { mode: "stand", mouth: "smile" }); },
  // 12 ...Byron had an answer.   (Byron, calm, finger up)
  12: (c) => { byron(c, BYRD, { expr: "smug", look: 0.3, prop: P("point") }); },
  // 13 The bear, he said, should sit for a fellowship.   (the bear seated at the desk behind the book, very dignified)
  13: (c) => { const t = c.t; bear(c, BEARD, false, { mode: "sit", eye: t > A(7, "fellowship") - 0.3 ? "proud" : undefined, mouth: "smile" }, 0.9, false); },
  // 14 ...fellowship.   (the don's reaction: frozen shock)
  14: (c) => { don(c, DONR, { expr: "shock", look: 0, prop: P("handsUp") }); sweat(c, [DONR[0] + 0.2, 1.95, DONR[2] + 0.1]); },
  // 15 Nobody could find a rule against that   (close-up: pages flip, faster and faster)
  15: () => {},
  // 16 ...either.   (the bear at the desk, Byron beside him, both smug; the bed is out, a beat of silence)
  16: (c) => { bear(c, BEARD, false, { mode: "sit", eye: "smug", mouth: "smile" }, 0.9, false); byron(c, [1.5, 0, -1.35], { expr: "smug", look: -0.4 }); notes(c, [0.95, 1.7, -1.6]); },
};
void fxPuff; void fxConfetti; void fxBanner; void lineStart; void fxScore; void quad; void tri; void fxWord; void lidAt; void tier; void person; void hills; void fxSay; void fxThink; void fxPlane; void fxX; void fxCal; void fxDoc; void palm; void rng; void rrect; void txt; void INK; void TOTAL; void after; void VfxRig; void battle; void forestAir; void featherBurst; void sub; void flag; void waveFlags; void word; void banner; void stay; void sayB; void ramp; void puff; void confetti; void beast; void hop; void jolt; void strawTex; void plankTable; void stool; void cup3; void coffeePot; void teaPot; void crownMesh; void table2; void LS; void plasterTex;
