// Places and cast of "The Coffee Experiment" (Sweden, 1770s-1790s; 9:16 short, reference "money haircut" style).
import * as THREE from "three";
import { VfxRig, battle, forestAir, featherBurst } from "./vfx";
import { Batch, boxGeo, V, lam, M4, plane, hills, beamBetween, palm } from "./props3d";
import { Kit, quad, tri } from "./build";
import { rep, ctex, rng } from "./paint";
import { room2, bookcase, table2 } from "./decor";
import { fxNote } from "./toon";
import { Pen, SKINS, INK, fxPuff, fxConfetti, Outfit, FrontOpts, fxWord, fxBanner, fxCal, fxSay, fxScore, rrect, txt, fxDoc, fxThink, fxPlane, fxX } from "./toon";
import { Stage, CamInfo, person, blob, lidAt, hh, q, Who, tier } from "./cast";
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

// ---------------- builders ----------------
// PALACE (Gustav III's study, Stockholm Palace): gold damask, raised panelling, herringbone parquet, red rug, a window with
// drapes, a portrait, a bookcase, the writing desk DESK with the coffee cup CUP and a candle.
export const DESK: V3 = [0.3, 0, -1.0], CUP: V3 = [0.62, 0.8, -0.78], KING: V3 = [0.05, 0, -1.55], CROWN0: V3 = [-0.45, 0, 0.6];
const palace = (s: SetBuild) => {
  const { b } = s;
  room2(b, { key: "royal", paper: ["#b39360", "#a5844f", "#9c7b48"], wood: "#5e3820", trim: "#d8c294", floor: ["#9a6638", "#8a5a30", "#a8743e", "#7c4e28"],
    drape: "#6e1a28", art: [2.6] }, -3, 5, 4.4, [[-2.4, 1.5]], [1.0, 3.3]);
  grime(b, -5, 5, -2.69, 4.4);
  bookcase(b, -4.1, -2.65, 1.6, 2.6, "#4a2a16");
  // writing desk
  const T = W_("desk", "#6a3a1e"), [dx, , dz] = DESK;
  b.add(boxGeo(V(dx - 0.85, 0.72, dz - 0.42), V(dx + 0.85, 0.79, dz + 0.42)), T);
  b.add(boxGeo(V(dx - 0.8, 0.4, dz - 0.38), V(dx + 0.8, 0.72, dz + 0.38)), T);
  for (const sx of [-1, 1]) b.add(boxGeo(V(dx + sx * 0.8 - 0.06, 0, dz - 0.38), V(dx + sx * 0.8 + 0.06, 0.4, dz + 0.38)), T);
  for (const sx of [-0.4, 0.4]) b.add(new THREE.SphereGeometry(0.025, 8, 6).translate(dx + sx, 0.56, dz + 0.39), C(GOLD));
  b.add(boxGeo(V(dx - 0.6, 0.79, dz - 0.2), V(dx - 0.2, 0.8, dz + 0.1)), C("#f2ead6"));                      // papers
  b.add(new THREE.CylinderGeometry(0.035, 0.04, 0.07, 12).translate(dx - 0.05, 0.825, dz - 0.25), C("#1e2238"));  // ink pot
  b.add(beamBetween(V(dx - 0.05, 0.85, dz - 0.25), V(dx + 0.05, 1.05, dz - 0.32), 0.006, 5), C("#f4f0e8"));      // quill
  candle(b, dx + 0.62, 0.79, dz - 0.25, 0.22);
  sub(s, "cup", (bb) => cup3(bb, 0, 0, 0, false, 1.05)); s.dyn.cup.position.set(CUP[0], CUP[1], CUP[2]);
  // the king's chair behind the desk
  b.add(boxGeo(V(KING[0] - 0.35, 0, KING[2] - 0.62), V(KING[0] + 0.35, 1.7, KING[2] - 0.52)), W_("chairB", "#5a3018"));
  b.add(boxGeo(V(KING[0] - 0.3, 0.75, KING[2] - 0.6), V(KING[0] + 0.3, 1.55, KING[2] - 0.5)), C("#7a1a2a"));
  b.add(new THREE.SphereGeometry(0.06, 10, 8).translate(KING[0] - 0.35, 1.74, KING[2] - 0.57), C(GOLD)); b.add(new THREE.SphereGeometry(0.06, 10, 8).translate(KING[0] + 0.35, 1.74, KING[2] - 0.57), C(GOLD));
  // side table with a silver coffee service near the window
  table2(b, -2.4, -1.9, 1.1, 0.6, 0.78, "#5a3018", undefined, false);
  coffeePot(b, -2.6, 0.78, -1.9, 1.0); cup3(b, -2.2, 0.78, -1.8, false, 0.9);
  const cr = crownMesh(); cr.visible = false; s.root.add(cr); s.dyn.crown = cr;
  const h = handMesh(); h.visible = false; s.root.add(h); s.dyn.hand = h;
};
// CELL (Stockholm, a prison cell turned laboratory): warm stone blocks, a high barred window, straw, a plank table TABLE with
// the copper coffee pot and the porcelain teapot, two stools; the coffee twin stands at TWC, the tea twin at TWT; the two
// doctors at DOC1 / DOC2 behind.
export const TABLE: V3 = [0, 0, 0], TWC: V3 = [-0.62, 0, -0.62], TWT: V3 = [0.62, 0, -0.62], DOC1: V3 = [-1.25, 0, -1.05], DOC2: V3 = [1.25, 0, -1.05];
export const POTC: V3 = [-0.3, 0.78, 0.05], POTT: V3 = [0.3, 0.78, 0.05], CUPC: V3 = [-0.62, 0.78, 0.2], CUPT: V3 = [0.62, 0.78, 0.2];
const cell = (s: SetBuild) => {
  const { b } = s, S = lam("blockW", () => ({ map: rep(blockTex(), 1, 1) })), H = 5.2;
  b.add(plane(-6, 6, -2.6, 6, 1, 0), lam("cellFloor", () => ({ map: rep(boardsTex("cellF", [150, 104, 64]), 3, 3) })));
  const wall = (x0: number, x1: number, z0: number, z1: number) => b.add(boxGeo(V(x0, 0, z0), V(x1, H, z1), 1.6), S);
  wall(-6, 6, -2.9, -2.6);
  wall(-4.3, -4.0, -2.6, 6); wall(4.0, 4.3, -2.6, 6);
  // high barred window with a bright sky pane
  const WX = 1.4, WY = 2.6;
  b.add(new THREE.PlaneGeometry(0.9, 0.6).translate(WX, WY, -2.59), lam("winSky", () => ({ color: "#fff2d0", emissive: "#ffe6b0", emissiveIntensity: 1.6 })));
  for (let k = 0; k < 4; k++) b.add(new THREE.CylinderGeometry(0.02, 0.02, 0.62, 8).translate(WX - 0.33 + 0.22 * k, WY, -2.56), C("#2a2420"));
  b.add(boxGeo(V(WX - 0.52, WY - 0.36, -2.6), V(WX + 0.52, WY - 0.3, -2.45)), C("#a8906a"));
  // straw on the floor, a bucket, a wall lantern, shackles on chains
  b.add(new THREE.CircleGeometry(1.3, 24).rotateX(-Math.PI / 2).scale(1.6, 1, 0.7).translate(-2.6, 0.01, -1.8), lam("straw", () => ({ map: strawTex(), transparent: true, opacity: 0.95 })));
  b.add(new THREE.CylinderGeometry(0.18, 0.15, 0.32, 14).translate(2.9, 0.16, -1.9), W_("bucket", "#6a4a2a"));
  b.add(new THREE.TorusGeometry(0.18, 0.012, 6, 18).rotateX(Math.PI / 2).translate(2.9, 0.3, -1.9), C("#3a3632"));
  b.add(boxGeo(V(-1.55, 2.05, -2.6), V(-1.45, 2.35, -2.5)), C("#2a2420"));
  b.add(new THREE.CylinderGeometry(0.09, 0.09, 0.2, 8).translate(-1.5, 2.2, -2.38), lam("lantern", () => ({ color: "#ffe2a0", emissive: "#ffb850", emissiveIntensity: 2.2 })));
  b.add(new THREE.CylinderGeometry(0.11, 0.1, 0.04, 8).translate(-1.5, 2.32, -2.38), C("#2a2420"));
  for (const x of [-3.2, -2.9]) for (let k = 0; k < 5; k++) b.add(new THREE.TorusGeometry(0.045, 0.012, 5, 10).rotateY(k % 2 ? Math.PI / 2 : 0).translate(x, 2.0 - 0.08 * k, -2.55), C("#3a3632"));
  // a heavy door on the right wall
  b.add(boxGeo(V(3.95, 0, 0.2), V(4.0, 2.2, 1.4)), W_("door", "#5a3a20"));
  for (const y of [0.4, 1.1, 1.8]) b.add(boxGeo(V(3.93, y, 0.15), V(3.96, y + 0.1, 1.45)), C("#2a2622"));
  b.add(new THREE.PlaneGeometry(9, 9).rotateX(Math.PI / 2).translate(0, H, 1.8), W_("ceil", "#3a2414"));
  // ceiling beams
  for (let k = 0; k < 4; k++) b.add(boxGeo(V(-4.3, H - 0.25, -2.6 + 2.2 * k), V(4.3, H, -2.35 + 2.2 * k)), W_("beam", "#4a2c18"));
  // the experiment table, pots, cups, stools
  plankTable(b, TABLE[0], TABLE[2], 1.9, 0.9, 0.78);
  coffeePot(b, POTC[0], POTC[1], POTC[2], 1.05, 0.3); teaPot(b, POTT[0], POTT[1], POTT[2], 1.0, -2.6);
  sub(s, "cupC", (bb) => cup3(bb, 0, 0, 0, false)); s.dyn.cupC.position.set(...CUPC);
  sub(s, "cupT", (bb) => cup3(bb, 0, 0, 0, true)); s.dyn.cupT.position.set(...CUPT);
  candle(b, 0.0, 0.78, -0.25, 0.16);
  stool(b, TWC[0] - 0.05, TWC[2] - 0.2); stool(b, TWT[0] + 0.05, TWT[2] - 0.2);
  // the doctors' writing stand with a ledger
  b.add(boxGeo(V(-2.05, 0, -1.95), V(-1.95, 1.05, -1.85)), W_("stand", "#5a3a20")); b.add(boxGeo(V(-2.6, 1.05, -2.05), V(-2.0, 1.09, -1.7)), W_("stand", "#5a3a20"));
  b.add(boxGeo(V(-2.5, 1.09, -2.0), V(-2.1, 1.11, -1.76)), C("#efe6cc"));
};
export const BUILD: Record<SetId, (s: SetBuild) => void> = { palace, cell };

// ---------------- dynamic objects per shot ----------------
/** the coffee cup's x on the desk in shot 2: shoved 0.32 m left over 0.5 s, landing on "poison" */
export const cupX = (t: number) => CUP[0] - 0.32 * smooth((t - A(0, "poison") + 0.45) / 0.45);
const T0s = (id: number) => SHOTS[id - 1].a / FPS;
export const POSE: Partial<Record<SetId, (s: SetBuild, t: number, id: number) => void>> = {
  palace: (s, t, id) => {
    const cr = s.dyn.crown, hand = s.dyn.hand, cup = s.dyn.cup;
    cr.visible = false; hand.visible = false; cup.position.set(...CUP); cup.rotation.set(0, 0, 0);
    if (id === 2) { // the hand comes in from the right and pushes the cup away across the desk at "poison"
      const x = cupX(t), inn = smooth((t - T0s(2) - 0.05) / 0.45), back = smooth((t - A(0, "poison") - 0.3) / 0.4);
      hand.visible = true; hand.position.set(x + 0.13 + 0.45 * (1 - inn) + 0.5 * back, CUP[1] + 0.07, CUP[2] + 0.02);
      cup.position.set(x, CUP[1], CUP[2]);
    }
    if (id === 11) { // the crown drops onto the parquet, bounces, rolls and wobbles to rest
      const t0 = A(5, "assassinated") + 0.22, v = Math.max(0, t - t0);
      cr.visible = true;
      const fall = Math.max(0, 1.4 - 4.9 * v * v), b1 = v > 0.53 ? Math.max(0, 0.12 * Math.sin(Math.PI * Math.min(1, (v - 0.53) / 0.3))) : 0;
      const roll = smooth((v - 0.5) / 1.2);
      cr.position.set(CROWN0[0] + 0.3 * roll, 0.1 + (v < 0.53 ? fall : b1), CROWN0[2] - 0.1 * roll);
      const wob = v > 0.83 ? 0.35 * Math.exp(-2.2 * (v - 0.83)) * Math.sin(16 * (v - 0.83)) : 0;
      cr.rotation.set(v < 0.53 ? 0.6 - v : 0.25 * (1 - roll) + wob, 2.2 * roll, v < 0.53 ? 0.3 : wob * 0.6);
    }
  },
  cell: (s, t, id) => {
    const cc = s.dyn.cupC, ct = s.dyn.cupT;
    cc.visible = ct.visible = true;
    if (id >= 12) ct.rotation.set(0, 0, 0);
    if (id === 12) { ct.position.set(CUPT[0] + 0.1, CUPT[1], CUPT[2] - 0.05); }
  },
};

// ---------------- 2D effects ----------------
/** soft curling steam, 300 x 600 canvas, k = phase 0..1 */
const fxSteam = (k: number) => (p: Pen) => {
  const g = p.g;
  for (let i = 0; i < 7; i++) {
    const u = (i / 7 + k) % 1, y = 560 - 520 * u, x = 150 + 50 * Math.sin(u * 7 + i) * u, r = 26 + 60 * u, a = 0.42 * Math.sin(Math.PI * u);
    const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(255,252,246,${a})`); gr.addColorStop(1, "rgba(255,252,246,0)");
    g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
};
const steam = (c: Ctx, p: V3, w = 0.16, ph = 0) => { const k = q(((c.t * 0.55 + ph) % 1 + 1) % 1, 40); card(c, `steam${k}`, 300, 600, fxSteam(k), [p[0], p[1] + w, p[2]], w, 2 * w, { soft: true } as Partial<Stage["fx"][number]>); };
/** music notes floating up (the twins whistle innocently) */
const notes = (c: Ctx, p: V3, ph = 0) => {
  for (let i = 0; i < 2; i++) { const u = ((c.t * 0.6 + ph + i * 0.5) % 1 + 1) % 1; card(c, `note${i % 2}`, 300, 300, (pen) => fxNote(pen, i % 2, "#2a1a30"), [p[0] + 0.12 * Math.sin(u * 5 + i), p[1] + 0.5 * u, p[2]], 0.14 * Math.sin(Math.PI * u) + 0.02, 0.14 * Math.sin(Math.PI * u) + 0.02); }
};
/** sweat drops above a nervous head */
const sweat = (c: Ctx, p: V3) => { const u = (c.t * 1.4) % 1; card(c, "drop", 200, 300, (pen) => { pen.poly([[100, 30], [150, 190], [100, 260], [50, 190]], "#9ad4f4", 10); pen.ell(85, 170, 12, 22, "#e8f6ff", 0); }, [p[0], p[1] - 0.12 * u, p[2]], 0.08, 0.12); };
/** a powdered wig lying on the floor (the doctors are gone) */
const fxWigDown = (p: Pen) => {
  p.ell(200, 150, 150, 70, "#e9e6e0", 10);
  for (const s of [-1, 1]) for (let r = 0; r < 2; r++) { p.ell(200 + s * (120 + 25 * r), 180 + 20 * r, 40, 30, "#e9e6e0", 8); p.arc(200 + s * (120 + 25 * r), 180 + 20 * r, 18, 12, 200, 520, 4); }
  for (let k = 0; k < 4; k++) p.stroke([[100 + 60 * k, 120], [130 + 60 * k, 95]], 4, "#b9b4ac");
};

// ---------------- cast ----------------
const KINGO: Outfit = { jacket: "#2a4a9a", pants: "#f2ead8", boots: "#1e1a22", hat: "crown", buttons: GOLD, sash: "#e0aa3a", skin: SKINS[0] } as Outfit;
const KINGNO: Outfit = { ...KINGO, hat: "hair", hair: "#e9e6e0" } as Outfit;
const twin = (coffee: boolean, old = false): Outfit => ({ jacket: coffee ? "#8a5a34" : "#4a6a4a", pants: "#5a4a3a", boots: "#3a2a1e", hat: "hair", hair: old ? "#d4d2cc" : "#4a3020", skin: SKINS[1], moustache: old ? "#e4e2dc" : "#4a3020" } as Outfit);
const DOCO = (v: number): Outfit => ({ jacket: v ? "#2a2a3a" : "#3a2a3a", pants: "#2a2a2e", boots: "#1e1a22", hat: "wig", hair: "#ece9e2", buttons: "#c9ccd2", skin: SKINS[v ? 2 : 0] } as Outfit);
const king = (c: Ctx, fo: FrontOpts & Act = {}, at0: V3 = KING, noCrown = false) => pose(c, 1, noCrown ? KINGNO : KINGO, noCrown ? "kingN" : "king", at0[0], at0[2], { mode: "stand", expr: "stern", look: 0, ...fo }, 1.05);
const tw = (c: Ctx, coffee: boolean, fo: FrontOpts & Act = {}, old = false, p: V3 = coffee ? TWC : TWT) => pose(c, coffee ? 2 : 3, twin(coffee, old), (coffee ? "twC" : "twT") + (old ? "o" : ""), p[0], p[2], { mode: "stand", expr: "neutral", look: coffee ? 0.35 : -0.35, ...fo });
const doc = (c: Ctx, v: number, fo: FrontOpts & Act = {}) => { const p = v ? DOC2 : DOC1; pose(c, 4 + v, DOCO(v), "doc" + v, p[0], p[2], { mode: "stand", expr: "stern", look: v ? -0.4 : 0.4, ...fo }, 1.02); };
const sip = (t: number, t0: number, every = 2.2) => { const u = ((t - t0) % every + every) % every; return u < 0.9; };

// ---------------- staging ----------------
export const STAGE: Record<number, StageFn> = {
  // 1 In the seventeen hundreds, the king of Sweden was convinced coffee was poison.   (the king glares at his coffee)
  1: (c) => {
    const t = c.t, sniff = A(0, "convinced") - 0.3;
    king(c, { expr: t > sniff ? "stern" : "neutral", look: t > sniff ? 0.45 : 0.1, lean: 0.03 * smooth((t - sniff) / 0.3) });
    steam(c, [CUP[0], CUP[1] + 0.06, CUP[2]], 0.16);
  },
  // 2 ...coffee was poison.   (close-up: steam curls off the cup, the plum hand pushes it away)
  2: (c) => steam(c, [cupX(c.t), CUP[1] + 0.06, CUP[2]], 0.14),
  // 3 So he ran an experiment.   (the king, finger up, a smug idea)
  3: (c) => { const t = c.t; king(c, { expr: t > A(1, "experiment") - 0.2 ? "smug" : "stern", prop: "point" as FrontOpts["prop"], look: 0 }); },
  // 4 On twins.   (white flash -> the cell: two identical prisoners, deadpan)
  4: (c) => { tw(c, true, { expr: "neutral", look: 0 }); tw(c, false, { expr: "neutral", look: 0 }); },
  // 5 Two convicted murderers.   (they whistle innocently; music notes float up)
  5: (c) => { tw(c, true, { expr: "whistle", look: -0.3 }); tw(c, false, { expr: "whistle", look: 0.3 }); notes(c, [TWC[0] + 0.2, 1.75, TWC[2] + 0.1]); notes(c, [TWT[0] - 0.2, 1.75, TWT[2] + 0.1], 0.3); },
  // 6 One had to drink three pots of coffee a day.   (close-up: the copper coffee pot steams)
  6: (c) => { steam(c, [POTC[0] + 0.26, POTC[1] + 0.3, POTC[2]], 0.2); steam(c, [CUPC[0], CUPC[1] + 0.06, CUPC[2]], 0.14, 0.4); },
  // 7 The other, three pots of tea.   (the tea twin sips, pinky out, pleased; the coffee twin sweats)
  7: (c) => {
    const t = c.t; tw(c, false, { expr: "smile_closed", prop: "tea" as FrontOpts["prop"], look: 0 }); tw(c, true, { expr: "nervous", prop: "coffee" as FrontOpts["prop"], look: 0.4 });
    sweat(c, [TWC[0] + 0.18, 1.82, TWC[2] + 0.1]); steam(c, [POTT[0] + 0.25, POTT[1] + 0.22, POTT[2]], 0.18, 0.2); void t;
  },
  // 8 Two doctors would watch, to see who died first.   (the doctors loom behind with the ledger; the twins drink)
  8: (c) => {
    const t = c.t;
    doc(c, 0, { prop: "book" as FrontOpts["prop"], expr: "stern" }); doc(c, 1, { prop: "quill" as FrontOpts["prop"], expr: t > A(3, "died") - 0.2 ? "smug" : "stern" });
    tw(c, true, { expr: sip(t, T0s(8)) ? "relief" : "nervous", prop: "coffee" as FrontOpts["prop"], look: 0.2 }); tw(c, false, { expr: "nervous", prop: "tea" as FrontOpts["prop"], look: -0.2 });
  },
  // 9 The doctors died first.   (the doctors' spots are empty: two wigs on the floor; the twins look at each other)
  9: (c) => {
    const t = c.t, lk = smooth((t - T0s(9) - 0.5) / 0.3);
    card(c, "wigD", 400, 260, fxWigDown, [DOC1[0], 0.2, DOC1[2] + 0.35], 0.62, 0.4);
    card(c, "wigD2", 400, 260, fxWigDown, [DOC2[0], 0.2, DOC2[2] + 0.35], 0.62, 0.4, { rot: 0.1 });
    tw(c, true, { expr: t > T0s(9) + 1.1 ? "awe" : "neutral", look: -0.6 * lk, prop: "coffee" as FrontOpts["prop"] }); tw(c, false, { expr: t > T0s(9) + 1.1 ? "awe" : "neutral", look: 0.6 * lk, prop: "tea" as FrontOpts["prop"] });
  },
  // 10 Then the king was assassinated.   (the palace: the king at his desk, sudden shock)
  10: (c) => { const t = c.t, hit = A(5, "assassinated") - 0.05; king(c, { expr: t > hit ? "shock" : "stern", prop: t > hit ? ("handsUp" as FrontOpts["prop"]) : null, lean: t > hit ? -0.08 * smooth((t - hit) / 0.2) : 0 }); },
  // 11 ...assassinated.   (close-up: the crown drops and wobbles on the parquet)
  11: () => {},
  // 12 The tea twin died next, at eighty-three.   (years later: the coffee twin, grey now, beside the tea twin's empty stool)
  12: (c) => { tw(c, true, { expr: "sad", look: 0.6, prop: "coffee" as FrontOpts["prop"] }, true); steam(c, [CUPT[0] + 0.1, CUPT[1] + 0.06, CUPT[2] - 0.05], 0.12, 0.3); },
  // 13 And nobody knows when the coffee twin died,   (he sips, alone, perfectly fine)
  13: (c) => { const t = c.t; tw(c, true, { expr: sip(t, T0s(13), 2.6) ? "relief" : "smile_closed", look: 0, prop: "coffee" as FrontOpts["prop"] }, true, [-0.2, 0, -0.62]); steam(c, [POTC[0] + 0.26, POTC[1] + 0.3, POTC[2]], 0.2); },
  // 14 ...because everyone keeping track was already dead.   (he raises his cup to us, smug; music notes)
  14: (c) => { tw(c, true, { expr: "smug", look: 0, prop: "coffee" as FrontOpts["prop"], wave: 0.5 }, true, [-0.2, 0, -0.62]); notes(c, [0.05, 1.8, -0.5]); },
};
void fxPuff; void fxConfetti; void fxBanner; void lineStart; void fxScore; void quad; void tri; void fxWord; void lidAt; void tier; void person; void M4; void hills; void fxSay; void fxThink; void fxPlane; void fxX; void fxCal; void fxDoc; void palm; void rng; void ctex; void rrect; void txt; void INK; void TOTAL; void clamp01; void after; void VfxRig; void battle; void forestAir; void featherBurst; void hh; void Who; void blob; void sub;
