// Places and cast of "The Rats of Autun" (Burgundy, 1500s; 9:16 short, reference "money haircut" style).
import * as THREE from "three";
import { VfxRig, battle, forestAir, featherBurst } from "./vfx";
import { Batch, boxGeo, V, lam, M4, plane, hills, beamBetween, palm } from "./props3d";
import { Kit, quad, tri } from "./build";
import { rep, ctex, rng } from "./paint";
import { room2, bookcase, table2 } from "./decor";
import { fxNote, ratSide, catSide, RatOpts, CatOpts } from "./toon";
import { Pen, SKINS, INK, fxPuff, fxConfetti, Outfit, FrontOpts, fxWord, fxBanner, fxCal, fxSay, fxScore, rrect, txt, fxDoc, fxThink, fxPlane, fxX } from "./toon";
import { Stage, CamInfo, person, blob, lidAt, hh, q, Who, tier } from "./cast";
import { V3, smooth, clamp01, LEAD, SetId, at, atN, lineStart, lineEnd, SHOTS, FPS, TOTAL } from "./story";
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

// ---------------- extra textures ----------------
const burlapTex = () => ctex("burlap", 512, 512, (g, r) => {
  g.fillStyle = "#b39466"; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 6) { g.fillStyle = `rgba(80,56,28,${0.12 + 0.08 * r()})`; g.fillRect(0, y, 512, 2); }
  for (let x = 0; x < 512; x += 6) { g.fillStyle = `rgba(80,56,28,${0.1 + 0.08 * r()})`; g.fillRect(x, 0, 2, 512); }
  for (let i = 0; i < 26; i++) blot(g, r() * 512, r() * 512, U2(r, 30, 120), r() < 0.7 ? "70,46,20" : "255,240,200", U2(r, 0.06, 0.16));
  speck(g, r, 512, 512, 3000, 0.06);
});
const barleyTex = () => ctex("barley", 512, 512, (g, r) => {
  g.clearRect(0, 0, 512, 512);
  for (let k = 0; k < 2400; k++) {
    const a = r() * 6.3, d = Math.sqrt(r()) * 250, x = 256 + d * Math.cos(a), y = 256 + d * Math.sin(a);
    g.save(); g.translate(x, y); g.rotate(r() * 6.3);
    g.fillStyle = ["#e8c46a", "#d4a850", "#f2d88a", "#b88a3a"][k % 4]; g.beginPath(); g.ellipse(0, 0, 7, 3.4, 0, 0, 6.3); g.fill();
    g.strokeStyle = "rgba(90,60,20,0.5)"; g.lineWidth = 1; g.stroke(); g.restore();
  }
});
/** the parchment map of the diocese: villages (houses + spires) joined by dotted roads, a little rat at each */
const fxMap = (p: Pen) => {
  const g = p.g;
  g.fillStyle = "#ecdcb4"; g.fillRect(20, 20, 760, 560);
  for (let i = 0; i < 30; i++) { const gr = g.createRadialGradient(60 + 680 * hh(i, 1), 60 + 480 * hh(i, 2), 0, 60 + 680 * hh(i, 1), 60 + 480 * hh(i, 2), 80); gr.addColorStop(0, "rgba(150,110,60,0.14)"); gr.addColorStop(1, "rgba(150,110,60,0)"); g.fillStyle = gr; g.fillRect(0, 0, 800, 600); }
  p.poly([[20, 20], [780, 20], [780, 580], [20, 580]], null, 8);
  const V2: P2[] = [[140, 130], [400, 110], [650, 150], [230, 320], [520, 300], [130, 480], [400, 470], [660, 450]];
  g.setLineDash([10, 12]);
  for (const [a, b2] of [[0, 1], [1, 2], [0, 3], [1, 4], [2, 4], [3, 4], [3, 5], [3, 6], [4, 6], [4, 7], [6, 7], [5, 6]]) p.stroke([V2[a], V2[b2]], 4, "#8a6a3a");
  g.setLineDash([]);
  V2.forEach(([x, y], i) => {
    p.poly([[x - 30, y + 20], [x - 30, y - 6], [x - 14, y - 22], [x + 2, y - 6], [x + 2, y + 20]], "#d8b080", 4);
    p.poly([[x + 6, y + 20], [x + 6, y - 20], [x + 16, y - 48], [x + 26, y - 20], [x + 26, y + 20]], "#c89a6a", 4);
    // a tiny rat beside each village
    const rx = x + 40, ry = y + 26 + 6 * hh(i, 3);
    p.ell(rx, ry, 16, 9, "#7a7480", 3); p.ell(rx + 15, ry - 4, 8, 6, "#7a7480", 3); p.stroke([[rx - 15, ry], [rx - 30, ry - 8]], 2.5, "#c47a8a");
  });
};

// ---------------- props ----------------
const GOLD = "#e0aa3a";
const candle = (b: Batch, x: number, y: number, z: number, h = 0.2) => {
  b.add(new THREE.CylinderGeometry(0.08, 0.09, 0.02, 14).translate(x, y + 0.01, z), C("#b88a3a"));
  b.add(new THREE.CylinderGeometry(0.025, 0.025, h, 10).translate(x, y + 0.02 + h / 2, z), C("#f2ead0"));
  b.add(new THREE.SphereGeometry(0.02, 8, 6).scale(1, 1.8, 1).translate(x, y + h + 0.06, z), lam("flameC", () => ({ color: "#ffd890", emissive: "#ffa030", emissiveIntensity: 3.0 })));
};
const candleStand = (b: Batch, x: number, z: number, h = 1.3) => {
  const I = C("#2e2620");
  b.add(new THREE.CylinderGeometry(0.16, 0.2, 0.05, 12).translate(x, 0.025, z), I);
  b.add(new THREE.CylinderGeometry(0.025, 0.025, h, 8).translate(x, h / 2, z), I);
  candle(b, x, h, z, 0.3);
};
const plankTable = (b: Batch, x: number, z: number, w: number, d: number, h: number) => {
  const T = W_("tbl", "#8a5a32");
  for (let k = 0; k < 4; k++) b.add(boxGeo(V(x - w / 2, h - 0.06, z - d / 2 + (k * d) / 4 + 0.004), V(x + w / 2 + 0.02 * Math.sin(k * 3), h, z - d / 2 + ((k + 1) * d) / 4 - 0.004)), T);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.add(boxGeo(V(x + sx * (w / 2 - 0.12) - 0.05, 0, z + sz * (d / 2 - 0.1) - 0.05), V(x + sx * (w / 2 - 0.12) + 0.05, h - 0.06, z + sz * (d / 2 - 0.1) + 0.05)), T);
  b.add(boxGeo(V(x - w / 2 + 0.1, 0.18, z - 0.03), V(x + w / 2 - 0.1, 0.25, z + 0.03)), T);
};
const stool = (b: Batch, x: number, z: number, s = 1) => {
  const T = W_("stool", "#7a4a28");
  b.add(new THREE.CylinderGeometry(0.2 * s, 0.2 * s, 0.05 * s, 16).translate(x, 0.48 * s, z), T);
  for (let k = 0; k < 3; k++) { const a = (k / 3) * 6.28 + 0.5; b.add(beamBetween(V(x + 0.1 * s * Math.cos(a), 0.46 * s, z + 0.1 * s * Math.sin(a)), V(x + 0.2 * s * Math.cos(a), 0, z + 0.2 * s * Math.sin(a)), 0.022 * s, 6), T); }
};
const book = (b: Batch, x: number, y: number, z: number, col: string, ry = 0) => {
  const m = M4(x, y, z, ry);
  b.add(boxGeo(V(-0.13, 0, -0.09), V(0.13, 0.05, 0.09)), C(col), m);
  b.add(boxGeo(V(-0.12, 0.005, -0.085), V(0.125, 0.045, 0.085)), C("#efe6cc"), m);
};
/** a burlap sack of barley: body + tied neck (open = cut top with grain showing) */
const sack = (b: Batch, x: number, y: number, z: number, s = 1, ry = 0, lie = 0, open = false) => {
  const m = new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(lie, ry, 0)), V(s, s, s));
  const Bm = lam("burlap", () => ({ map: burlapTex() }));
  b.add(new THREE.SphereGeometry(0.3, 18, 12).scale(1, 1.25, 0.85).translate(0, 0.33, 0), Bm, m);
  if (open) b.add(new THREE.CircleGeometry(0.2, 18).rotateX(-Math.PI / 2).translate(0, 0.62, 0), lam("grainTop", () => ({ color: "#d8b050" })), m);
  else { b.add(new THREE.CylinderGeometry(0.05, 0.12, 0.14, 10).translate(0, 0.68, 0), Bm, m); b.add(new THREE.TorusGeometry(0.06, 0.015, 6, 12).rotateX(Math.PI / 2).translate(0, 0.66, 0), C("#6a4a24"), m); b.add(new THREE.ConeGeometry(0.09, 0.1, 10).rotateX(Math.PI).translate(0, 0.78, 0), Bm, m); }
};
/** the dark plum close-up hand (ball on a stick arm) */
const handMesh = () => {
  const g = new THREE.Group(), M = new THREE.MeshLambertMaterial({ color: "#2a1838" });
  g.add(new THREE.Mesh(new THREE.SphereGeometry(0.05, 20, 14), M));
  const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.4, 10).translate(0, 0.7, 0), M); arm.rotation.z = -1.0; g.add(arm);
  return g;
};
const grimeTex = () => ctex("grime", 1024, 512, (g, r) => {
  g.clearRect(0, 0, 1024, 512);
  for (let i = 0; i < 55; i++) blot(g, r() * 1024, r() * 512, U2(r, 50, 200), r() < 0.8 ? "50,30,14" : "255,236,200", U2(r, 0.06, 0.2));
  for (let i = 0; i < 30; i++) { const x = r() * 1024, y0 = 200 + 200 * r(), gr = g.createLinearGradient(0, y0, 0, 512); gr.addColorStop(0, "rgba(50,30,14,0)"); gr.addColorStop(1, "rgba(50,30,14,0.22)"); g.fillStyle = gr; g.fillRect(x, y0, U2(r, 14, 60), 512 - y0); }
  const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, "rgba(40,24,10,0.35)"); gr.addColorStop(0.25, "rgba(40,24,10,0)"); gr.addColorStop(0.8, "rgba(40,24,10,0)"); gr.addColorStop(1, "rgba(40,24,10,0.3)");
  g.fillStyle = gr; g.fillRect(0, 0, 1024, 512);
});
const grime = (b: Batch, x0: number, x1: number, z: number, H: number) =>
  b.add(new THREE.PlaneGeometry(x1 - x0, H).translate((x0 + x1) / 2, H / 2, z), lam("grimeM", () => ({ map: grimeTex(), transparent: true, depthWrite: false })));
const lantern = (b: Batch, x: number, y: number, z: number) => {
  b.add(new THREE.CylinderGeometry(0.09, 0.09, 0.2, 8).translate(x, y, z), lam("lantern", () => ({ color: "#ffe2a0", emissive: "#ffb850", emissiveIntensity: 2.2 })));
  b.add(new THREE.CylinderGeometry(0.11, 0.1, 0.04, 8).translate(x, y + 0.12, z), C("#2a2420"));
  b.add(new THREE.CylinderGeometry(0.1, 0.11, 0.03, 8).translate(x, y - 0.11, z), C("#2a2420"));
};

// ---------------- builders ----------------
// COURT (the bishop's court at Autun, a stone hall): warm stone blocks, a red cloth of honour and a tall window behind the
// judge's raised bench, a tiny empty dock DOCK for the defendants in front, the lawyer's table (left) and the town's table
// (right), a wooden pulpit with the priest at far left, candles everywhere.
export const JUDGE: V3 = [0, 0.4, -1.75], DOCK: V3 = [0, 0, 0.35], LAW: V3 = [-1.15, 0, -0.15], LTAB: V3 = [-1.15, 0, 0.3], TOWN: V3 = [1.15, 0, -0.15], TTAB: V3 = [1.15, 0, 0.3];
export const PRIEST: V3 = [-2.55, 0.55, -1.75], MAPP: V3 = [-1.05, 0.785, 0.33];
const court = (s: SetBuild) => {
  const { b } = s, S = lam("blockW", () => ({ map: rep(blockTex(), 1, 1) })), H = 5.4;
  b.add(plane(-6, 6, -2.6, 7, 1, 0), lam("courtF", () => ({ map: rep(boardsTex("courtF", [140, 92, 54]), 3, 3) })));
  const wall = (x0: number, x1: number, z0: number, z1: number) => b.add(boxGeo(V(x0, 0, z0), V(x1, H, z1), 1.6), S);
  wall(-6, 6, -2.9, -2.6); wall(-4.3, -4.0, -2.6, 7); wall(4.0, 4.3, -2.6, 7);
  grime(b, -4, 4, -2.58, H);
  // tall arched window (right of the judge) with warm daylight
  const WX = 1.75;
  b.add(new THREE.PlaneGeometry(0.8, 1.7).translate(WX, 2.75, -2.58), lam("winSky", () => ({ color: "#fff2d0", emissive: "#ffe0a8", emissiveIntensity: 1.7 })));
  b.add(new THREE.CircleGeometry(0.4, 18, 0, Math.PI).translate(WX, 3.6, -2.58), lam("winSky", () => ({ color: "#fff2d0", emissive: "#ffe0a8", emissiveIntensity: 1.7 })));
  b.add(boxGeo(V(WX - 0.03, 1.9, -2.57), V(WX + 0.03, 3.95, -2.52)), C("#3a2a20")); b.add(boxGeo(V(WX - 0.4, 2.75, -2.57), V(WX + 0.4, 2.8, -2.52)), C("#3a2a20"));
  b.add(boxGeo(V(WX - 0.55, 1.82, -2.6), V(WX + 0.55, 1.9, -2.42)), C("#a8906a"));
  // red cloth of honour behind the judge, gold fringe, a wooden cross above
  b.add(new THREE.PlaneGeometry(1.7, 2.3).translate(0, 2.35, -2.57), lam("honour", () => ({ color: "#8a1e2a" })));
  b.add(boxGeo(V(-0.88, 3.48, -2.58), V(0.88, 3.56, -2.5)), C(GOLD)); b.add(boxGeo(V(-0.85, 1.18, -2.58), V(0.85, 1.24, -2.52)), C(GOLD));
  b.add(boxGeo(V(-0.05, 3.75, -2.58), V(0.05, 4.45, -2.5)), W_("cross", "#5a3a20")); b.add(boxGeo(V(-0.25, 4.15, -2.58), V(0.25, 4.25, -2.5)), W_("cross", "#5a3a20"));
  // the dais and the judge's bench
  const T = W_("bench", "#5a3218");
  b.add(boxGeo(V(-1.4, 0, -2.6), V(1.4, 0.4, -1.15)), W_("dais", "#6a3e22"));
  b.add(boxGeo(V(-1.15, 0, -1.32), V(1.15, 1.25, -1.12)), T);
  b.add(boxGeo(V(-1.2, 1.25, -1.5), V(1.2, 1.31, -1.06)), T);
  for (const x of [-0.75, 0, 0.75]) b.add(boxGeo(V(x - 0.3, 0.25, -1.12), V(x + 0.3, 1.05, -1.09)), W_("benchP", "#6e4222"));
  candle(b, -0.85, 1.31, -1.25, 0.22); candle(b, 0.85, 1.31, -1.25, 0.18);
  book(b, 0.45, 1.31, -1.3, "#6a2a2a", 0.2); b.add(boxGeo(V(-0.4, 1.31, -1.35), V(-0.05, 1.315, -1.15)), C("#efe6cc"));
  // the judge's tall chair
  b.add(boxGeo(V(-0.4, 0.4, -2.45), V(0.4, 2.6, -2.33)), W_("chairB", "#4a2814"));
  b.add(new THREE.SphereGeometry(0.07, 10, 8).translate(-0.4, 2.66, -2.39), C(GOLD)); b.add(new THREE.SphereGeometry(0.07, 10, 8).translate(0.4, 2.66, -2.39), C(GOLD));
  // the tiny dock: a knee-high railed box with a tiny stool
  const [dx, , dz] = DOCK, Dk = W_("dock", "#7a4a26");
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.add(boxGeo(V(dx + sx * 0.26 - 0.025, 0, dz + sz * 0.2 - 0.025), V(dx + sx * 0.26 + 0.025, 0.4, dz + sz * 0.2 + 0.025)), Dk);
  b.add(boxGeo(V(dx - 0.29, 0.38, dz + 0.17), V(dx + 0.29, 0.42, dz + 0.23)), Dk); b.add(boxGeo(V(dx - 0.29, 0.38, dz - 0.23), V(dx + 0.29, 0.42, dz - 0.17)), Dk);
  b.add(boxGeo(V(dx - 0.29, 0.38, dz - 0.2), V(dx - 0.23, 0.42, dz + 0.2)), Dk); b.add(boxGeo(V(dx + 0.23, 0.38, dz - 0.2), V(dx + 0.29, 0.42, dz + 0.2)), Dk);
  b.add(boxGeo(V(dx - 0.26, 0, dz + 0.19), V(dx + 0.26, 0.2, dz + 0.21)), Dk);
  stool(b, dx, dz - 0.03, 0.32);
  // the lawyer's table (map, ink, books) and the town's table (ledger, candle)
  plankTable(b, LTAB[0], LTAB[2], 0.95, 0.55, 0.78); plankTable(b, TTAB[0], TTAB[2], 0.95, 0.55, 0.78);
  b.add(new THREE.CylinderGeometry(0.035, 0.04, 0.07, 12).translate(LTAB[0] - 0.35, 0.815, LTAB[2] - 0.12), C("#1e2238"));
  b.add(beamBetween(V(LTAB[0] - 0.35, 0.84, LTAB[2] - 0.12), V(LTAB[0] - 0.28, 1.02, LTAB[2] - 0.18), 0.006, 5), C("#f4f0e8"));
  book(b, LTAB[0] + 0.33, 0.78, LTAB[2] - 0.1, "#3a4a6a", 0.3); book(b, LTAB[0] + 0.33, 0.83, LTAB[2] - 0.1, "#6a2a2a", 0.1);
  book(b, TTAB[0] - 0.2, 0.78, TTAB[2] - 0.05, "#4a5a2a", -0.2); candle(b, TTAB[0] + 0.32, 0.78, TTAB[2] - 0.1, 0.16);
  stool(b, LAW[0] + 0.45, LAW[2] - 0.25); stool(b, TOWN[0] - 0.45, TOWN[2] - 0.25);
  // the pulpit (octagonal wooden tub on a post) with a book rest; candle stands around the hall
  const [px, , pz] = PRIEST, Pw = W_("pulpit", "#6a3a1e");
  b.add(new THREE.CylinderGeometry(0.42, 0.36, 0.75, 8).translate(px, 1.05, pz + 0.1), Pw);
  b.add(new THREE.CylinderGeometry(0.46, 0.46, 0.06, 8).translate(px, 1.45, pz + 0.1), Pw);
  b.add(new THREE.CylinderGeometry(0.12, 0.16, 0.68, 8).translate(px, 0.34, pz + 0.1), Pw);
  b.add(boxGeo(V(px - 0.2, 1.45, pz + 0.34), V(px + 0.2, 1.5, pz + 0.52)), Pw);
  candleStand(b, px + 0.75, pz + 0.3, 1.35); candleStand(b, -1.75, -2.2, 1.5); candleStand(b, 2.6, -1.8, 1.5);
  // wall lanterns, ceiling beams, benches along the walls
  b.add(boxGeo(V(-3.05, 2.05, -2.6), V(-2.95, 2.35, -2.5)), C("#2a2420")); lantern(b, -3.0, 2.2, -2.38);
  b.add(boxGeo(V(2.95, 2.05, -2.6), V(3.05, 2.35, -2.5)), C("#2a2420")); lantern(b, 3.0, 2.2, -2.38);
  b.add(new THREE.PlaneGeometry(9, 10).rotateX(Math.PI / 2).translate(0, H, 2), W_("ceil", "#3a2414"));
  for (let k = 0; k < 4; k++) b.add(boxGeo(V(-4.3, H - 0.25, -2.6 + 2.2 * k), V(4.3, H, -2.35 + 2.2 * k)), W_("beam", "#4a2c18"));
  for (const sd of [-1, 1]) b.add(boxGeo(V(sd * 3.0 - 0.7, 0.42, -0.6), V(sd * 3.0 + 0.7, 0.48, -0.2)), W_("pew", "#6a4224"));
  const h = handMesh(); h.visible = false; s.root.add(h); s.dyn.hand = h;
};
// BARN (the town granary): plank walls, straw, a pile of burlap barley sacks SACKS (some split, grain spilled) where the rats
// feast, a doorway on the right with daylight where the town's cats sit (CATS), a hanging lantern.
export const SACKS: V3 = [-0.35, 0, -1.2], DOOR: V3 = [1.6, 0, -2.6];
const barn = (s: SetBuild) => {
  const { b } = s, H = 4.6;
  const Pk = lam("barnW", () => ({ map: rep(boardsTex("barnW", [124, 82, 48]), 1, 1) }));
  b.add(plane(-6, 6, -2.6, 7, 1, 0), lam("barnF", () => ({ map: rep(boardsTex("barnF", [150, 108, 64]), 3, 3) })));
  const wall = (x0: number, x1: number, z0: number, z1: number, y0 = 0, y1 = H) => b.add(boxGeo(V(x0, y0, z0), V(x1, y1, z1), 1.6), Pk);
  // back wall with a doorway at x 1.0..2.2
  wall(-6, 1.0, -2.9, -2.6); wall(2.2, 6, -2.9, -2.6); wall(1.0, 2.2, -2.9, -2.6, 2.3, H);
  wall(-4.3, -4.0, -2.6, 7); wall(4.0, 4.3, -2.6, 7);
  grime(b, -4, 1.0, -2.58, H); grime(b, 2.2, 4, -2.58, H);
  const Fr = W_("doorF", "#4a2c18");
  b.add(boxGeo(V(0.9, 0, -2.62), V(1.02, 2.4, -2.5)), Fr); b.add(boxGeo(V(2.18, 0, -2.62), V(2.3, 2.4, -2.5)), Fr); b.add(boxGeo(V(0.9, 2.3, -2.62), V(2.3, 2.42, -2.5)), Fr);
  // outside: bright warm daylight, a hint of a cobbled lane and a wall
  b.add(new THREE.PlaneGeometry(3, 3).translate(1.6, 1.5, -4.2), lam("outside", () => ({ color: "#fff0cc", emissive: "#ffe2a8", emissiveIntensity: 1.5 })));
  b.add(plane(0.5, 2.8, -4.2, -2.6, 1, 0.0), lam("lane", () => ({ color: "#d8c09a", emissive: "#a08060", emissiveIntensity: 0.6 })));
  // the open door leaf swung inward against the wall
  b.add(boxGeo(V(2.3, 0, -2.5), V(2.36, 2.25, -1.4)), W_("leaf", "#6a4224"));
  // straw, hay bales, a ladder, beams, a lantern
  b.add(new THREE.CircleGeometry(1.4, 24).rotateX(-Math.PI / 2).scale(1.6, 1, 0.7).translate(-2.4, 0.01, -1.6), lam("straw", () => ({ map: strawTex(), transparent: true, opacity: 0.95 })));
  b.add(new THREE.CircleGeometry(1.0, 24).rotateX(-Math.PI / 2).scale(1.4, 1, 0.6).translate(2.6, 0.01, -0.6), lam("straw", () => ({ map: strawTex(), transparent: true, opacity: 0.95 })));
  const St = lam("bale", () => ({ map: strawTex() }));
  b.add(boxGeo(V(-3.6, 0, -2.5), V(-2.4, 0.5, -1.9)), St); b.add(boxGeo(V(-3.5, 0.5, -2.5), V(-2.5, 1.0, -1.95)), St); b.add(boxGeo(V(-2.35, 0, -2.5), V(-1.4, 0.5, -1.95)), St);
  for (const x of [-1.2, -0.75]) b.add(boxGeo(V(x - 0.03, 0, -2.5), V(x + 0.03, 3.2, -2.42)), W_("ladder", "#7a5230"));
  for (let k = 0; k < 9; k++) b.add(boxGeo(V(-1.2, 0.3 + 0.33 * k, -2.48), V(-0.75, 0.34 + 0.33 * k, -2.42)), W_("ladder", "#7a5230"));
  b.add(new THREE.PlaneGeometry(9, 10).rotateX(Math.PI / 2).translate(0, H, 2), W_("ceil", "#3a2414"));
  for (let k = 0; k < 4; k++) b.add(boxGeo(V(-4.3, H - 0.6, -2.6 + 2.2 * k), V(4.3, H - 0.35, -2.35 + 2.2 * k)), W_("beam", "#4a2c18"));
  b.add(beamBetween(V(0.3, H - 0.6, -1.0), V(0.3, 2.55, -1.0), 0.01, 5), C("#2a2420")); lantern(b, 0.3, 2.42, -1.0);
  b.add(beamBetween(V(-2.6, H - 0.6, 0.6), V(-2.6, 2.6, 0.6), 0.01, 5), C("#2a2420")); lantern(b, -2.6, 2.47, 0.6);
  // the sack pile
  const [sx, , sz] = SACKS;
  sack(b, sx - 0.55, 0, sz - 0.25, 1.1, 0.4); sack(b, sx + 0.05, 0, sz - 0.4, 1.15, -0.3); sack(b, sx + 0.65, 0, sz - 0.2, 1.05, 0.9, 0, true);
  sack(b, sx - 0.25, 0.62, sz - 0.4, 0.95, 1.2, 0, true); sack(b, sx + 0.35, 0.6, sz - 0.45, 0.9, 0.2);
  sack(b, sx - 0.85, 0.05, sz + 0.3, 0.95, 0.9, 1.35, true); // a split sack lying on its side, grain pouring out
  b.add(new THREE.CircleGeometry(0.75, 30).rotateX(-Math.PI / 2).scale(1.3, 1, 0.8).translate(sx + 0.1, 0.012, sz + 0.75), lam("barleyM", () => ({ map: barleyTex(), transparent: true, depthWrite: false })));
  b.add(new THREE.CircleGeometry(0.4, 24).rotateX(-Math.PI / 2).translate(sx + 0.9, 0.014, sz + 0.5), lam("barleyM", () => ({ map: barleyTex(), transparent: true, depthWrite: false })));
  // a wooden scoop and a basket
  b.add(new THREE.CylinderGeometry(0.22, 0.18, 0.3, 14, 1, true).translate(sx + 1.4, 0.15, sz + 0.2), lam("basket", () => ({ map: strawTex(), side: THREE.DoubleSide })));
};
export const BUILD: Record<SetId, (s: SetBuild) => void> = { court, barn };

// ---------------- dynamic objects per shot ----------------
const T0s = (id: number) => SHOTS[id - 1].a / FPS;
export const POSE: Partial<Record<SetId, (s: SetBuild, t: number, id: number) => void>> = {
  court: (s, t, id) => {
    const hand = s.dyn.hand; hand.visible = false;
    if (id === 6) { // the hand slides in from the right and taps village after village on the map
      const inn = smooth((t - T0s(6) - 0.05) / 0.4), k = Math.max(0, t - T0s(6) - 0.45), step = Math.floor(k / 0.42), u = (k / 0.42) % 1;
      const spots: P2[] = [[-0.16, -0.08], [0.0, -0.1], [0.14, -0.06], [-0.1, 0.02], [0.08, 0.01], [-0.16, 0.1], [0.0, 0.1], [0.15, 0.09]];
      const sp = spots[Math.min(spots.length - 1, step % spots.length)], tap = step < 1 && k <= 0 ? 0 : 0.04 * Math.max(0, Math.sin(Math.PI * Math.min(1, u * 2.5)));
      hand.visible = true;
      hand.position.set(MAPP[0] + sp[0] + 0.6 * (1 - inn), MAPP[1] + 0.05 + tap, MAPP[2] + sp[1]);
    }
  },
};

// ---------------- 2D effects ----------------
const notes = (c: Ctx, p: V3, ph = 0) => {
  for (let i = 0; i < 2; i++) { const u = ((c.t * 0.6 + ph + i * 0.5) % 1 + 1) % 1; card(c, `note${i % 2}`, 300, 300, (pen) => fxNote(pen, i % 2, "#2a1a30"), [p[0] + 0.12 * Math.sin(u * 5 + i), p[1] + 0.5 * u, p[2]], 0.14 * Math.sin(Math.PI * u) + 0.02, 0.14 * Math.sin(Math.PI * u) + 0.02); }
};
const sweat = (c: Ctx, p: V3) => { const u = (c.t * 1.4) % 1; card(c, "drop", 200, 300, (pen) => { pen.poly([[100, 30], [150, 190], [100, 260], [50, 190]], "#9ad4f4", 10); pen.ell(85, 170, 12, 22, "#e8f6ff", 0); }, [p[0], p[1] - 0.12 * u, p[2]], 0.08, 0.12); };
/** a few barley grains flicked into the air by a munching rat */
const crumbs = (c: Ctx, p: V3, ph = 0) => {
  for (let i = 0; i < 3; i++) { const u = ((c.t * 1.3 + ph + i / 3) % 1 + 1) % 1; card(c, `grain${i}`, 60, 60, (pen) => pen.ell(30, 30, 22, 11, "#e8c46a", 4), [p[0] + (i - 1) * 0.05 + 0.08 * u * (i - 1), p[1] + 0.12 * Math.sin(Math.PI * u), p[2]], 0.035, 0.035, { rot: 6 * u + i }); }
};

// ---------------- cast ----------------
const JUDGEO: Outfit = { jacket: "#a8243a", pants: "#7a1a28", boots: "#1e1a22", dress: "#a8243a", hat: "beret", hatCol: "#6a1420", buttons: GOLD, skin: SKINS[0], moustache: "#d8d4cc" } as Outfit;
const LAWO: Outfit = { jacket: "#26232e", pants: "#26232e", boots: "#1e1a22", dress: "#2a2632", hat: "beret", hatCol: "#1e1c24", buttons: "#e9e4d8", skin: SKINS[1] } as Outfit;
const PRIESTO: Outfit = { jacket: "#5a3a2a", pants: "#4a2e20", boots: "#2a1e16", dress: "#5e3e2c", hat: "hair", hair: "#7a6a5a", skin: SKINS[2] } as Outfit;
const TOWNO: Outfit = { jacket: "#7a5a2a", pants: "#4a4a3a", boots: "#3a2a1e", hat: "slouch", hatCol: "#4a3a2a", skin: SKINS[1], moustache: "#5a3a20", build: "stout" } as Outfit;
const judge = (c: Ctx, fo: FrontOpts & Act = {}) => pose(c, 1, JUDGEO, "judge", JUDGE[0], JUDGE[2], { mode: "stand", expr: "stern", look: 0, ...fo }, 1.05, JUDGE[1], false);
const lawyer = (c: Ctx, fo: FrontOpts & Act = {}, p: V3 = LAW) => pose(c, 2, LAWO, "law", p[0], p[2], { mode: "stand", expr: "smug", look: 0.3, ...fo }, 1.0, p[1]);
const priest = (c: Ctx, fo: FrontOpts & Act = {}) => pose(c, 3, PRIESTO, "priest", PRIEST[0], PRIEST[2], { mode: "stand", expr: "neutral", look: 0.3, ...fo }, 1.0, PRIEST[1], false);
const townsman = (c: Ctx, fo: FrontOpts & Act = {}) => pose(c, 4, TOWNO, "town", TOWN[0], TOWN[2], { mode: "stand", expr: "stern", look: -0.3, ...fo }, 1.02);
const rat = (c: Ctx, i: number, o: RatOpts, x: number, y: number, z: number, s = 0.42, mirror = false) => {
  const ro = { ...o, phase: q(((o.phase ?? 0) % 1 + 1) % 1, 16) };
  beast(c, `rat${i}|${ro.mode}|${ro.eye}|${ro.phase}`, (p) => ratSide(p, ro), x, z, s, mirror, y, y < 0.05);
};
const cat = (c: Ctx, i: number, o: CatOpts, x: number, y: number, z: number, s = 0.45, mirror = false) => {
  const co = { ...o, phase: q(((o.phase ?? 0) % 1 + 1) % 1, 16) };
  beast(c, `cat${i}|${co.mode}|${co.eye}|${co.phase}`, (p) => catSide(p, co), x, z, s, mirror, y, y < 0.05);
};
/** talking mouth: alternates open / closed while t is inside [a, b) */
const talk = (t: number, a: number, b: number, open: FrontOpts["expr"], shut: FrontOpts["expr"]) => (t >= a && t < b && Math.floor((t - a) / 0.16) % 2 === 0 ? open : shut);
const gavel = (t: number, hit: number) => { const u = t - hit + LEAD; if (u < -0.35) return 0.15; if (u < 0) return 0.15 - 0.15 * smooth((u + 0.35) / 0.25); if (u < 0.08) return 1; return 1 - 0.85 * smooth((u - 0.08) / 0.4); };
const ph = (t: number, hz: number, o = 0) => t * hz + o;

// ---------------- staging ----------------
const [sx0, , sz0] = SACKS;
export const STAGE: Record<number, StageFn> = {
  // 1 Five hundred years ago, a French town put its rats on trial.   (wide: the judge on his bench glares down at a tiny empty dock)
  1: (c) => {
    const t = c.t;
    judge(c, { expr: "stern", prop: ["hammer", q(0.15 + 0.03 * Math.sin(t * 2), 20)] as FrontOpts["prop"], look: 0 });
    lawyer(c, { expr: "neutral", look: 0.4 }); townsman(c, { expr: "stern", look: -0.5 });
  },
  // 2 ...its rats on trial.   (close-up: the tiny dock, empty; the judge, blurred behind, bangs the gavel on "trial")
  2: (c) => { const t = c.t; judge(c, { expr: "stern", prop: ["hammer", q(gavel(t, A(0, "trial")), 20)] as FrontOpts["prop"], look: 0 }); },
  // 3 The charge: eating all the barley.   (white flash -> the granary: rats feasting on the split sacks)
  3: (c) => {
    const t = c.t;
    rat(c, 1, { mode: "eat", eye: "happy", phase: ph(t, 2.2) }, sx0 - 0.35, 0.02, sz0 + 0.78, 0.6);
    rat(c, 2, { mode: "eat", eye: "blink", phase: ph(t, 2.6, 0.3) }, sx0 + 0.5, 0.02, sz0 + 0.6, 0.56, true);
    rat(c, 3, { mode: "up", eye: "smug", phase: ph(t, 1.5, 0.6) }, sx0 - 0.25, 1.2, sz0 - 0.4, 0.46);
    rat(c, 4, { mode: "eat", eye: "happy", phase: ph(t, 2.0, 0.5) }, sx0 + 0.65, 0.64, sz0 - 0.2, 0.42, true);
    crumbs(c, [sx0 + 0.02, 0.18, sz0 + 0.75]); crumbs(c, [sx0 + 0.25, 0.16, sz0 + 0.6], 0.4);
  },
  // 4 The court gave the rats a lawyer.   (the lawyer rises from his stool beside the tiny dock, smug)
  4: (c) => {
    const t = c.t, rise = smooth((t - T0s(4) - 0.15) / 0.35);
    lawyer(c, { expr: t > A(2, "lawyer") - 0.2 ? "smug" : "neutral", look: t > A(2, "lawyer") - 0.2 ? 0 : 0.5, dy: -0.18 * (1 - rise) });
  },
  // 5 He said one summons wasn't fair.   (the lawyer, finger up; the judge behind, unimpressed)
  5: (c) => {
    const t = c.t;
    lawyer(c, { expr: talk(t, T0s(5) + 0.1, at(3, "fair", true), "relief_open", "smug"), prop: "point" as FrontOpts["prop"], look: 0.45 });
    judge(c, { expr: "stern", look: -0.3, prop: ["hammer", 0.15] as FrontOpts["prop"] });
  },
  // 6 His clients lived in lots of villages.   (close-up: the map of the diocese; the plum hand taps village after village)
  6: (c) => { card(c, "map", 800, 600, fxMap, MAPP, 0.5, 0.375, { flat: true, rot: 0.06 } as Partial<Stage["fx"][number]>); },
  // 7 So priests read it out in every church.   (a priest in the pulpit reads the summons aloud)
  7: (c) => {
    const t = c.t;
    priest(c, { expr: talk(t, T0s(7) + 0.1, lineEnd(4), "relief_open", "neutral"), prop: "leaflet" as FrontOpts["prop"], look: 0.2, lean: 0.02 * Math.sin(t * 3) });
  },
  // 8 The rats still didn't come.   (close-up: the tiny dock, still empty; the judge waits behind)
  8: (c) => { const t = c.t; judge(c, { expr: t > A(5, "come") - 0.2 ? "pained" : "stern", look: 0, prop: ["hammer", 0.15] as FrontOpts["prop"] }); },
  // 9 Their lawyer explained.   (the lawyer, palms up, perfectly reasonable)
  9: (c) => { const t = c.t; lawyer(c, { expr: talk(t, T0s(9) + 0.05, A(6, "because") - 0.1, "relief_open", "innocent"), prop: "shrug" as FrontOpts["prop"], look: 0.35 }); },
  // 10 ...because of the town's cats.   (the granary door: three cats sit backlit, staring; one licks a paw)
  10: (c) => {
    const t = c.t;
    cat(c, 1, { mode: "sit", eye: "stare", phase: ph(t, 0.5) }, 1.25, 0, -2.2, 0.5);
    cat(c, 2, { mode: "lick", eye: "blink", phase: ph(t, 0.7, 0.3) }, 1.9, 0, -2.0, 0.46, true);
    cat(c, 3, { mode: "walk", eye: "smug", phase: ph(t, 1.1, 0.2) }, 1.55 + 0.15 * smooth((t - T0s(10)) / 2), 0, -1.45, 0.52, false);
  },
  // 11 He asked the town to promise their cats would behave.   (the lawyer holds out the paper; the townsman frowns at it)
  11: (c) => {
    const t = c.t;
    lawyer(c, { expr: talk(t, T0s(11) + 0.05, lineEnd(7), "relief_open", "smile_closed"), prop: "leaflet" as FrontOpts["prop"], look: 0.6 }, [-0.45, 0, -0.3]);
    pose(c, 4, TOWNO, "town", 0.95, TOWN[2], { mode: "stand", expr: "stern", look: -0.6 }, 1.02);
  },
  // 12 The town refused.   (the townsman folds his arms; his cat sits on the table beside him, smug)
  12: (c) => {
    const t = c.t, no = A(8, "refused") - 0.15;
    townsman(c, { expr: t > no ? "smug" : "stern", prop: t > no ? ("cross" as FrontOpts["prop"]) : null, look: -0.2 });
    cat(c, 4, { mode: "sit", eye: t > no ? "smug" : "dot", phase: ph(t, 0.6) }, TTAB[0] - 0.3, 0.78, TTAB[2] - 0.02, 0.36, true);
  },
  // 13 So the case was thrown out.   (the judge bangs the gavel and shrugs)
  13: (c) => {
    const t = c.t, hit = A(9, "out") - 0.05;
    judge(c, { expr: t > hit + 0.5 ? "dazed" : t > hit - 0.05 ? "shock" : "stern", prop: ["hammer", q(gavel(t, hit), 20)] as FrontOpts["prop"], look: 0 });
  },
  // 14 The rats won without ever showing up.   (the granary: fat, smug rats lounge on the sacks; music notes)
  14: (c) => {
    const t = c.t;
    rat(c, 1, { mode: "stand", eye: "smug", phase: ph(t, 0.6) }, sx0 - 0.35, 0.02, sz0 + 0.78, 0.62);
    rat(c, 2, { mode: "eat", eye: "happy", phase: ph(t, 2.2, 0.3) }, sx0 + 0.5, 0.02, sz0 + 0.6, 0.56, true);
    rat(c, 3, { mode: "up", eye: "happy", phase: ph(t, 0.8, 0.6) }, sx0 - 0.25, 1.2, sz0 - 0.4, 0.46);
    rat(c, 4, { mode: "stand", eye: "blink", phase: ph(t, 0.5, 0.5) }, sx0 + 0.65, 0.64, sz0 - 0.2, 0.42, true);
    notes(c, [sx0 - 0.05, 0.55, sz0 + 0.75]);
  },
};
void fxPuff; void fxConfetti; void fxBanner; void lineStart; void fxScore; void quad; void tri; void fxWord; void lidAt; void tier; void person; void M4; void hills; void fxSay; void fxThink; void fxPlane; void fxX; void fxCal; void fxDoc; void palm; void rng; void ctex; void rrect; void txt; void INK; void TOTAL; void clamp01; void after; void VfxRig; void battle; void forestAir; void featherBurst; void hh; void blob; void sub; void sweat; void flag; void waveFlags; void word; void confetti; void banner; void stay; void sayB; void ramp; void puff; void jolt; void hop; void LS; void plasterTex; void C;
