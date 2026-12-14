// Places and cast of "The Christmas Truce" (Western Front, 24-26 Dec 1914; 9:16 short, house style).
import * as THREE from "three";
import { VfxRig, battle, forestAir, featherBurst } from "./vfx";
import { Batch, boxGeo, V, lam, M4, plane, hills, beamBetween, palm, scrub, fortWall, MAT, block, ship, crate, tent } from "./props3d";
import { Kit, quad, tri } from "./build";
import { rep, ctex, rng, cloudHD, stone, water } from "./paint";
import { NOINK } from "./ink";
import { room2, bookcase, table2, chair } from "./decor";
import { fxNote, bearSide, BearOpts, dogSide, DogOpts, fxZ, fxBurst, capySide, CapyOpts, beaverSide, gatorSide, fxWebFoot, fxHam } from "./toon";
import { fxHeartFx, fxQuestion } from "./toon";
import { Pen, SKINS, INK, fxPuff, fxConfetti, Outfit, FrontOpts, fxWord, fxBanner, fxCal, fxSay, fxScore, rrect, txt, fxDoc, fxThink, fxPlane, fxX, fxSmoke, fxBoom } from "./toon";
import { Stage, CamInfo, person, blob, lidAt, hh, q, Who, tier, light2D } from "./cast";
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



/** olive squad tent */
const tentG = (b: Batch, x: number, z: number, s = 1, ry = 0) => {
  const m = M4(x, 0, z, ry, s), CV = lam("canvM", () => ({ color: "#7c7a52", side: THREE.DoubleSide }));
  b.add(new THREE.BoxGeometry(4, 1.3, 4).translate(0, 0.65, 0), CV, m);
  b.add(new THREE.ConeGeometry(2.9, 2.1, 4, 1).rotateY(Math.PI / 4).translate(0, 2.35, 0), CV, m);
  b.add(boxGeo(V(-0.55, 0, 1.99), V(0.55, 1.3, 2.02)), C("#2a2a1a"), m);
};
const I4 = new THREE.Matrix4();
const grp = (s: SetBuild, key: string, p: V3, ry: number, fill: (b: Batch) => void) => {
  const g = new THREE.Group(), b = new Batch(); fill(b); b.build(g); g.position.set(p[0], p[1], p[2]); g.rotation.y = ry; s.root.add(g); s.dyn[key] = g; return g;
};


// ---------------- painted textures for this short ----------------
import { fxCandle, fxSign2, fxCigFly } from "./toon";
import { easeOut } from "./story";

// ---------------- painted textures for this short ----------------
/** frozen Flanders mud: grey-brown earth, puddle stains, white hoar-frost patches */
const mudTex = () => ctex("mudF", 1024, 1024, (g, r) => {
  g.fillStyle = "#5e4c3a"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 90; i++) blot(g, r() * 1024, r() * 1024, U2(r, 40, 220), r() < 0.55 ? "64,48,34" : "150,130,104", U2(r, 0.1, 0.26));
  for (let i = 0; i < 70; i++) blot(g, r() * 1024, r() * 1024, U2(r, 30, 160), "226,228,230", U2(r, 0.06, 0.18));
  for (let k = 0; k < 1800; k++) { g.fillStyle = r() < 0.5 ? "rgba(250,250,246,0.35)" : "rgba(50,36,24,0.2)"; g.fillRect(r() * 1024, r() * 1024, 2 + 3 * r(), 2 + 3 * r()); }
  speck(g, r, 1024, 1024, 8000, 0.06);
});
const MUD = () => lam("mudM", () => ({ map: rep(mudTex(), 40, 40) }));
const EARTH = () => lam("earthM", () => ({ map: rep(mudTex(), 3, 1) , color: "#b8a890" }));
const BAG = (k: number) => lam("bag" + (k % 3), () => ({ color: ["#5e5034", "#584a30", "#64563a"][k % 3] }));
const PLANK = () => W_("revet", "#6a4a2c");
const IRONM = () => lam("ironM", () => ({ color: "#3a3634" }));
/** the HQ wall map: two wavy front lines and a red ring */
const mapTex = () => ctex("mapF", 768, 600, (g, r) => {
  g.fillStyle = "#e8dcb8"; g.fillRect(0, 0, 768, 600);
  for (let i = 0; i < 20; i++) blot(g, r() * 768, r() * 600, U2(r, 40, 140), "150,120,80", 0.1);
  for (let k = 0; k < 12; k++) { g.strokeStyle = "rgba(120,100,70,0.35)"; g.lineWidth = 2; g.beginPath(); g.moveTo(0, 50 * k); g.lineTo(768, 50 * k + 20); g.stroke(); }
  for (const [col, o] of [["#2a4a8a", -18], ["#a02828", 18]] as [string, number][]) { g.strokeStyle = col; g.lineWidth = 9; g.beginPath(); for (let y = 30; y <= 570; y += 20) g.lineTo(384 + o + 40 * Math.sin(y / 70), y); g.stroke(); }
  g.strokeStyle = "#c02020"; g.lineWidth = 7; g.beginPath(); g.ellipse(392, 300, 80, 60, 0.2, 0, 6.3); g.stroke();
  g.fillStyle = "#2a2018"; g.font = "bold 40px Georgia, serif"; g.textAlign = "center"; g.fillText("FLANDERS", 384, 580);
  g.strokeStyle = "#3a2a1a"; g.lineWidth = 16; g.strokeRect(0, 0, 768, 600);
});
/** the order on the general's desk */
const orderTex = () => ctex("orderF", 768, 1000, (g, r) => {
  g.fillStyle = "#f2ead2"; g.fillRect(0, 0, 768, 1000);
  for (let i = 0; i < 16; i++) blot(g, r() * 768, r() * 1000, U2(r, 30, 140), "150,120,80", 0.08);
  g.fillStyle = "#2a2018"; g.textAlign = "center"; g.font = "bold 92px Georgia, serif"; g.fillText("ORDER", 384, 150);
  g.font = "italic 44px Georgia, serif"; g.fillText("General Headquarters", 384, 220);
  g.font = "bold 66px Georgia, serif"; g.fillText("NO FRIENDLY", 384, 380); g.fillText("CONTACT WITH", 384, 460); g.fillText("THE ENEMY.", 384, 540);
  g.font = "bold 56px Georgia, serif"; g.fillStyle = "#a02020"; g.fillText("NEVER AGAIN.", 384, 660);
  g.strokeStyle = "#2a2018"; g.lineWidth = 4; for (const y of [760, 810]) { g.beginPath(); g.moveTo(110, y); g.lineTo(560, y); g.stroke(); }
  g.save(); g.translate(560, 880); g.rotate(-0.25); g.strokeStyle = "#b8202a"; g.lineWidth = 10; g.strokeRect(-190, -60, 380, 120); g.fillStyle = "#b8202a"; g.font = "bold 64px Arial, sans-serif"; g.fillText("STRICT", 0, 22); g.restore();
});
/** leather football 1914: brown panels, laced seam */
const ballTex = () => ctex("ballF", 512, 256, (g, r) => {
  g.fillStyle = "#8a5228"; g.fillRect(0, 0, 512, 256);
  for (let i = 0; i < 10; i++) blot(g, r() * 512, r() * 256, U2(r, 20, 80), r() < 0.5 ? "60,30,14" : "200,140,80", 0.2);
  g.strokeStyle = "#3a1e0c"; g.lineWidth = 6; for (let x = 0; x <= 512; x += 128) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 256); g.stroke(); } g.beginPath(); g.moveTo(0, 128); g.lineTo(512, 128); g.stroke();
  g.strokeStyle = "#e8d8b0"; g.lineWidth = 5; for (let k = 0; k < 6; k++) { g.beginPath(); g.moveTo(240, 100 + 10 * k); g.lineTo(272, 106 + 10 * k); g.stroke(); }
});
/** 2D sign held up over a parapet */
const signDraw = (a: string, b: string, col: string) => (p: Pen) => {
  p.poly(rrect(20, 30, 760, 300, 14), "#f4eedc", 12);
  const g = p.g; g.textAlign = "center"; g.fillStyle = col; g.font = "900 120px 'Inter Display', 'Inter', sans-serif"; g.fillText(a, 400, 160);
  if (b) { g.font = "900 110px 'Inter Display', 'Inter', sans-serif"; g.fillText(b, 400, 290); }
};

// ---------------- props ----------------
// FRONT geography: German breastwork front face at z GZ (-8) facing +z, British front face at z BZ (+8) facing -z, wall
// height WH 1.05 (sandbags), Germans stand at z GS (-9.9), British at BS (9.9), both on a firestep y FS. No-man's-land between:
// shell holes, wire belts at z -5.6 / +5.6, stumps. The football pitch is around the origin.
export const WH = 1.05, GZ = -8, BZ = 8, GS = -9.0, BS = 9.0, FS = 0.0;
export const TREES = [-6, -3.6, -1.2, 1.2, 3.6, 6];
export const BARB: V3 = [1.2, 0, -1.2], TIN: V3 = [-0.25, 0, -0.9];
const breastwork = (b: Batch, zf: number, dir: number) => {
  // dir +1: front face at zf, wall extends to zf - 1.4 (German); dir -1: extends to zf + 1.4 (British)
  const zb = zf - dir * 1.3;
  b.add(boxGeo(V(-30, 0, Math.min(zf, zb)), V(30, WH - 0.12, Math.max(zf, zb))), EARTH());
  for (let r = 0; r < 5; r++) for (let x = -30 + (r % 2) * 0.31; x < 30; x += 0.62) {
    const z = zf - dir * (0.16 + 0.05 * r);
    b.add(new THREE.CapsuleGeometry(0.15, 0.3, 3, 8).rotateZ(Math.PI / 2).scale(1, 0.72, 1.05), BAG(Math.round(x * 3) + r), M4(x + 0.3, 0.11 + r * 0.205, z));
  }
  for (let x = -30.1; x < 30; x += 0.62) b.add(new THREE.CapsuleGeometry(0.15, 0.3, 3, 8).rotateZ(Math.PI / 2).scale(1, 0.72, 1.05), BAG(Math.round(x * 7)), M4(x + 0.3, WH - 0.05, zf - dir * 0.6));
  // inner revetment planks + duckboards + a few posts
  b.add(boxGeo(V(-30, 0, zb - dir * 0.02 - 0.03), V(30, WH - 0.1, zb - dir * 0.02 + 0.03)), PLANK());
  for (let x = -29; x < 30; x += 2.4) b.add(boxGeo(V(x - 0.06, 0, zb - dir * 0.1 - 0.06), V(x + 0.06, WH + 0.25, zb - dir * 0.1 + 0.06)), PLANK());
  b.add(plane(-30, 30, Math.min(zb, zb - dir * 1.2), Math.max(zb, zb - dir * 1.2), 1, 0.01), lam("duck", () => ({ map: rep(boardsTex("duck", [120, 86, 54]), 20, 1) })));
};
const crater = (b: Batch, x: number, z: number, r: number) => {
  b.add(new THREE.TorusGeometry(r, 0.18 * r, 6, 18).rotateX(Math.PI / 2).scale(1, 0.6, 1).translate(x, 0.02, z), lam("rimM", () => ({ color: "#6a5642" })));
  b.add(new THREE.CircleGeometry(r * 0.95, 18).rotateX(-Math.PI / 2).translate(x, 0.008, z), lam("holeM", () => ({ color: "#3e3430" })));
  b.add(new THREE.CircleGeometry(r * 0.55, 16).rotateX(-Math.PI / 2).translate(x + 0.1 * r, 0.012, z), lam("iceM", () => ({ color: "#9aa8b4" })));
};
const wire = (b: Batch, z: number, x0: number, x1: number) => {
  const Wm = lam("wireM", () => ({ color: "#3a3230" }));
  for (let x = x0; x <= x1; x += 2.2) {
    const h = 0.9 + 0.2 * hh(Math.round(x * 3), 7);
    b.add(beamBetween(V(x, 0, z), V(x + 0.05, h, z + 0.05), 0.035, 5), PLANK());
    if (x + 2.2 <= x1) for (const [y0, y1, dz] of [[0.3, 0.5, 0.0], [0.65, 0.75, 0.0], [0.2, 0.8, 0.12], [0.8, 0.2, -0.12]] as number[][]) b.add(beamBetween(V(x, y0 * h, z + dz), V(x + 2.2, y1 * h, z - dz), 0.009, 3), Wm);
  }
};
const bareTree = (b: Batch, x: number, z: number, H: number, seed: number, broken = false) => {
  const T = lam("bareT", () => ({ color: "#4a3a30" })), r = rng(seed);
  const top = broken ? H * 0.55 : H;
  b.add(beamBetween(V(x, 0, z), V(x + 0.1 * (r() - 0.5), top, z), 0.05 * H / 4 + 0.06, 7), T);
  if (!broken) for (let k = 0; k < 6; k++) { const y = H * (0.45 + 0.08 * k), a = 6.28 * r(), L = H * (0.35 - 0.04 * k); b.add(beamBetween(V(x, y, z), V(x + L * Math.cos(a), y + L * 0.7, z + L * Math.sin(a)), 0.025 + 0.01 * (6 - k) / 6, 5), T); }
};
const poplar = (b: Batch, x: number, z: number, H: number) => {
  b.add(beamBetween(V(x, 0, z), V(x, H, z), 0.18, 6), lam("popT", () => ({ color: "#5a4a40" })));
  b.add(new THREE.ConeGeometry(H * 0.09, H * 0.75, 8).translate(x, H * 0.6, z), lam("popC", () => ({ color: "#6a5a52", transparent: true, opacity: 0.85 })));
};
const ruin = (b: Batch, x: number, z: number, w: number, h: number, seed: number) => {
  const Wl = lam("ruinW", () => ({ map: rep(plasterTex("ruin", "#c8b89c", "90,70,50"), 1, 1) }));
  const r = rng(seed);
  for (let k = 0; k < 5; k++) { const x0 = x - w / 2 + (w * k) / 5; b.add(boxGeo(V(x0, 0, z), V(x0 + w / 5, h * (0.4 + 0.6 * r()), z + 0.4)), Wl); }
  b.add(boxGeo(V(x - w / 2, 0, z), V(x - w / 2 + 0.4, h * 0.8, z + 3)), Wl);
  b.add(boxGeo(V(x - 0.4, 0.8, z + 0.41), V(x + 0.4, 2.0, z + 0.42)), C("#2a2430"));
};
const xmasTree = (b: Batch, x: number, y: number, z: number) => {
  b.add(new THREE.CylinderGeometry(0.03, 0.04, 0.25, 6).translate(x, y + 0.12, z), lam("xtT", () => ({ color: "#4a3020" })));
  for (let i = 0; i < 3; i++) b.add(new THREE.ConeGeometry(0.34 - 0.08 * i, 0.38, 9).translate(x, y + 0.36 + 0.2 * i, z), lam("xt" + (i % 2), () => ({ color: ["#2c5a34", "#386a3e"][i % 2] })));
};
/** a lit candle with its own warm halo (200 x 400) */
const candleDraw = (p: Pen, k: number) => {
  const g = p.g, gr = g.createRadialGradient(100, 150, 4, 100, 150, 100); gr.addColorStop(0, "rgba(255,226,140,0.95)"); gr.addColorStop(0.35, "rgba(255,190,90,0.45)"); gr.addColorStop(1, "rgba(255,170,60,0)");
  g.fillStyle = gr; g.fillRect(0, 50, 200, 200);
  p.poly(rrect(78, 210, 122, 390, 6), "#f6efe0", 6);
  p.ell(100, 150 + 5 * Math.sin(k * 6.28), 20, 40, "#ffb02e", 4); p.ell(100, 160, 10, 22, "#fff6c8", 0);
};
const haloDraw = (p: Pen) => { const g = p.g, gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, "rgba(255,220,140,0.9)"); gr.addColorStop(0.3, "rgba(255,180,80,0.35)"); gr.addColorStop(1, "rgba(255,160,60,0)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); };
/** candle positions (offsets) on a tree */
const CANDLES: V3[] = [[-0.18, 0.3, 0.27], [0.18, 0.32, 0.27], [0.0, 0.48, 0.31], [-0.12, 0.62, 0.23], [0.12, 0.68, 0.21], [0.0, 0.9, 0.13]];
const cross = (b: Batch, x: number, z: number) => {
  b.add(boxGeo(V(x - 0.04, 0, z - 0.03), V(x + 0.04, 0.95, z + 0.03)), W_("crossW", "#a07a4a"));
  b.add(boxGeo(V(x - 0.24, 0.6, z - 0.03), V(x + 0.24, 0.68, z + 0.03)), W_("crossW", "#a07a4a"));
  b.add(new THREE.SphereGeometry(0.5, 12, 8).scale(0.9, 0.22, 1.5).translate(x, 0, z + 0.9), lam("moundM", () => ({ color: "#6a5440" })));
};
const capMesh = (b: Batch, x: number, z: number, col: string, ry: number) => {
  const m = M4(x, 0, z, ry);
  b.add(new THREE.CylinderGeometry(0.15, 0.13, 0.08, 16).translate(0, 0.04, 0), lam("cap" + col, () => ({ color: col })), m);
  b.add(new THREE.CylinderGeometry(0.11, 0.11, 0.015, 16, 1, false, 0, Math.PI).translate(0, 0.01, 0.1), C("#1e1a18"), m);
};

// ---------------- builders ----------------
const front = (s: SetBuild) => {
  const { b } = s;
  b.add(plane(-300, 300, -300, 300, 1, 0), MUD());
  breastwork(b, GZ, 1); breastwork(b, BZ, -1);
  wire(b, -5.6, -24.5, 24); wire(b, 5.6, -24.5, 24);
  for (let k = 0; k < 26; k++) { const x = -18 + 36 * hh(k, 61), z = -4.6 + 9.2 * hh(k, 62); if (Math.abs(x) < 3.2 && Math.abs(z) < 2.6) continue; crater(b, x, z, 0.5 + 0.7 * hh(k, 63)); }
  for (const [x, z, h, k, br] of [[-5.5, 3.0, 3.2, 1, 1], [6.2, -3.4, 3.6, 2, 1], [-9, -2, 4.2, 3, 0], [10, 2.5, 3.6, 4, 1]] as number[][]) bareTree(b, x, z, h, k, !!br);
  for (let k = 0; k < 16; k++) { const x = -36 + 72 * hh(k, 71), z = (k % 2 ? 1 : -1) * (16 + 10 * hh(k, 72)); bareTree(b, x, z, 5 + 3 * hh(k, 73), k + 10, hh(k, 74) < 0.3); }
  for (let k = 0; k < 14; k++) { bareTree(b, -60 + 9 * k, -48, 9 + 2 * hh(k, 81), k + 40); bareTree(b, -55 + 9 * k, 50, 9 + 2 * hh(k, 82), k + 60); }
  ruin(b, -16, -26, 7, 4.5, 3); ruin(b, 18, 24, 6, 4, 5); ruin(b, 22, -34, 8, 5, 7);
  hills(b, 0, -180, 260, 14, 10, 4, lam("hillF", () => ({ color: "#8a8478" })));
  hills(b, 0, 180, 260, 14, 10, 6, lam("hillF", () => ({ color: "#8a8478" })));
  for (const x of TREES) xmasTree(b, x, WH, GZ - 0.6);
  // per-shot props
  sub(s, "graves", (gb) => { for (let k = 0; k < 5; k++) cross(gb, -1.6 + 0.8 * k, -0.9 - 0.1 * (k % 2)); });
  sub(s, "caps", (cb) => { capMesh(cb, -0.3, 1.0, "#7e6e46", 0.3); capMesh(cb, 0.3, 1.0, "#6a6e5e", -0.4); });
  sub(s, "barber", (bb) => { stool(bb, BARB[0], BARB[2]); crate(bb, TIN[0], 0, TIN[2], 0.6, 0.2); bb.add(new THREE.CylinderGeometry(0.1, 0.1, 0.12, 16).translate(TIN[0], 0.54, TIN[2]), lam("tinM", () => ({ color: "#b8202a" }))); });
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.11, 24, 16), lam("ballM", () => ({ map: ballTex() }))); s.root.add(ball); s.dyn.ball = ball;
};
const hq = (s: SetBuild) => {
  const { b } = s;
  b.add(new THREE.PlaneGeometry(9, 3.8).translate(0, 1.9, -3), lam("hqBack", () => ({ map: rep(plasterTex("hq", "#d8c8a4", "110,86,60"), 2, 1) })));
  for (const sx of [-1, 1]) b.add(new THREE.PlaneGeometry(8, 3.8).rotateY(-sx * Math.PI / 2).translate(sx * 4.2, 1.9, 1), lam("hqSide", () => ({ map: rep(plasterTex("hq", "#d8c8a4", "110,86,60"), 2, 1) })));
  grime(b, -4.2, 4.2, -2.97, 3.8);
  b.add(plane(-4.2, 4.2, -3, 5, 1, 0), lam("hqFloor", () => ({ map: rep(boardsTex("hqF", [140, 92, 56]), 3, 3) })));
  b.add(new THREE.PlaneGeometry(10, 12).rotateX(Math.PI / 2).translate(0, 3.8, 3), C("#4a3424"));
  b.add(boxGeo(V(-4.2, 0, -2.99), V(4.2, 1.0, -2.95)), W_("wain", "#5a3a22"));
  b.add(new THREE.PlaneGeometry(1.5, 1.17).translate(-0.9, 2.0, -2.94), lam("mapM", () => ({ map: mapTex() })));
  b.add(boxGeo(V(0.9, 1.3, -2.99), V(2.3, 2.9, -2.94)), C("#2a2a3a")); // window (dark grey sky)
  b.add(new THREE.PlaneGeometry(1.3, 1.5).translate(1.6, 2.1, -2.93), lam("winSky", () => ({ color: "#9aa6b8" })));
  for (const x of [0.9, 1.6, 2.3]) b.add(boxGeo(V(x - 0.04, 1.3, -2.93), V(x + 0.04, 2.9, -2.9)), W_("winF", "#5a3a22"));
  b.add(boxGeo(V(0.86, 2.06, -2.93), V(2.34, 2.12, -2.9)), W_("winF", "#5a3a22"));
  plankTable(b, 0, -1.3, 2.4, 1.0, 0.78);
  chair(b, 0, -2.0, 0, "#4a2a18", "#7a3a2a");
  b.add(new THREE.PlaneGeometry(0.34, 0.44).rotateX(-Math.PI / 2).rotateY(0.1).translate(0.25, 0.795, -1.05), lam("orderM", () => ({ map: orderTex() })));
  b.add(new THREE.CylinderGeometry(0.03, 0.04, 0.3, 10).translate(-0.8, 0.93, -1.4), C("#c8a050")); b.add(new THREE.SphereGeometry(0.03, 8, 6).scale(1, 1.6, 1).translate(-0.8, 1.12, -1.4), lam("flameH", () => ({ color: "#fff0c0", emissive: "#ffb040", emissiveIntensity: 3 })));
  b.add(new THREE.CylinderGeometry(0.06, 0.05, 0.1, 12).translate(-0.4, 0.83, -1.0), C("#f2f0ea"));
  bookcase(b, -3.2, -2.5, 1.0, 2.2, "#3a2418");
};
export const BUILD: Record<SetId, (s: SetBuild) => void> = { front, hq };

// ---------------- dynamic objects per shot ----------------
const T0s = (id: number) => SHOTS[id - 1].a / FPS;
/** football position per shot */
export const ballAt = (t: number, id: number): V3 | null => {
  const u = t - T0s(id);
  const bounce = (per: number, h: number) => { const p = (u % per) / per; return 0.11 + h * 4 * p * (1 - p); };
  switch (id) {
    case 1: return [1.2 * Math.sin(u * 1.3), bounce(0.9, 1.6), 0.2 + 0.3 * Math.sin(u * 0.9)];
    case 2: return [0.06 * Math.sin(u * 7), bounce(0.55, 0.45), 0.75];
    case 3: return [-0.15 + 0.12 * Math.sin(u * 2), bounce(0.6, 0.35), 1.0];
    case 4: return [0.45, 1.92 + bounce(0.6, 0.3) - 0.11, 0.55];
    case 22: { const k = clamp01(u / 0.9); return k < 1 ? [0.2, 0.11 + 4.5 * (1 - k) ** 2, 0.6 + 1.0 * (1 - k)] : [0.2 + 0.1 * (u - 0.9), bounce(0.5, 0.5 * Math.exp(-(u - 0.9) * 2)), 0.6]; }
    case 23: return [2.0 * Math.sin(u * 1.1), bounce(0.8, 1.2), -0.5 + 1.0 * Math.sin(u * 0.7)];
    case 24: return [-1.4 + 1.3 * u, 0.11, 1.05];
    default: return null;
  }
};
export const POSE: Partial<Record<SetId, (s: SetBuild, t: number, id: number) => void>> = {
  front: (s, t, id) => {
    s.dyn.graves.visible = id === 21;
    s.dyn.caps.visible = id === 23 || id === 24;
    s.dyn.barber.visible = id >= 18 && id <= 20;
    const bp = ballAt(t, id); s.dyn.ball.visible = !!bp; if (bp) { s.dyn.ball.position.set(...bp); s.dyn.ball.rotation.set(t * 5, t * 3, 0); }
  },
};

// ---------------- 2D cards ----------------
const sweat = (c: Ctx, p: V3, sz = 1) => { const u = (c.t * 1.4) % 1; card(c, "drop", 200, 300, (pen) => { pen.poly([[100, 30], [150, 190], [100, 260], [50, 190]], "#9ad4f4", 10); pen.ell(85, 170, 12, 22, "#e8f6ff", 0); }, [p[0], p[1] - 0.12 * u * sz, p[2]], 0.08 * sz, 0.12 * sz); };
const glow = (c: Ctx, p: V3, w: number, a = 1) => card(c, "glow" + q(a, 4), 256, 256, (pen) => { const g = pen.g, gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, `rgba(255,214,140,${0.55 * a})`); gr.addColorStop(1, "rgba(255,200,120,0)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); }, p, w, w, { glow: 1 });
const steam = (c: Ctx, p: V3, w = 0.35) => { const u = (c.t * 1.6) % 1, kk = q(u, 12); card(c, `puff${kk}`, 300, 300, (pen) => fxPuff(pen, kk), [p[0], p[1] + 0.35 * u, p[2]], w * (0.6 + 0.6 * u), w * (0.6 + 0.6 * u)); };
const hairFall = (c: Ctx, at0: number, p: V3) => { for (let k = 0; k < 6; k++) { const u = ((c.t - at0 + 0.25 * k) % 1.2) / 1.2; if (c.t < at0 + 0.25 * k - 0.3) continue; card(c, `lock${k % 3}`, 120, 160, (pen) => pen.stroke([[30, 20], [70, 70], [50, 140]], 14, "#3a2a1a"), [p[0] + 0.25 * (hh(k, 51) - 0.5), p[1] - 0.9 * u, p[2] + 0.1], 0.08, 0.11, { rot: 3 * u + k }); } };
/** candles on tree x: n lit (fractional = popping), flicker */
const candles = (c: Ctx, x: number, lit: number, z = GZ - 0.6, gw = 1) => {
  for (let k = 0; k < CANDLES.length; k++) {
    if (k >= lit) break;
    const o = CANDLES[k], fk = q(0.5 + 0.5 * Math.sin(c.t * 9 + k * 2 + x), 4), s = Math.min(1, (lit - k) * 3);
    card(c, "cnd" + fk, 200, 400, (pen) => candleDraw(pen, fk), [x + o[0], WH + o[1] + 0.03, z + o[2]], 0.09 * s, 0.18 * s, { glow: 1 });
    if (gw > 1) card(c, "halo", 256, 256, haloDraw, [x + o[0], WH + o[1] + 0.07, z + o[2] + 0.02], 0.1 * gw * s, 0.1 * gw * s);
  }
};
const allCandles = (c: Ctx, lit = 6, gw = 1) => { for (const x of TREES) candles(c, x, lit, GZ - 0.6, gw); };
const notes = (c: Ctx, p: V3, w = 0.22, col = "#fff3b0") => { for (let k = 0; k < 3; k++) { const u = (c.t * 0.7 + k / 3) % 1; card(c, "note" + (k % 2) + col, 240, 240, (pen) => fxNote(pen, k % 2, col), [p[0] + 0.3 * Math.sin(u * 5 + k), p[1] + 0.9 * u, p[2]], w * Math.sin(Math.PI * u) + 0.01, w * Math.sin(Math.PI * u) + 0.01, { rot: 0.3 * Math.sin(u * 6 + k) }); } };
const flashAt = (c: Ctx, p: V3, w: number, i: number, rate = 1.9) => {
  const ph = (c.t * rate + hh(i, 4)) % 1;
  if (ph < 0.09) card(c, "fl" + q(ph / 0.09, 3), 400, 400, (pen) => fxBurst(pen, 0.2 + ph * 4, "#fff0a0", 9, 30, 170), p, w, w, { glow: 1, rot: hh(i, 2) * 3 });
  if (ph < 0.6) { const k = q(ph / 0.6, 12); card(c, `smk${k}`, 300, 300, (pen) => fxSmoke(pen, k), [p[0] + 0.1 * ph, p[1] + 0.25 * ph, p[2] + 0.05], w * (0.5 + ph), w * (0.5 + ph)); }
};
/** one shot fired at time at0 */
const shotAt = (c: Ctx, at0: number, p: V3, w: number) => {
  const u = c.t - at0; if (u < 0 || u > 0.7) return;
  if (u < 0.1) card(c, "fl" + q(u / 0.1, 3), 400, 400, (pen) => fxBurst(pen, 0.2 + u * 4, "#fff0a0", 9, 30, 170), p, w, w, { glow: 1 });
  const k = q(u / 0.7, 12); card(c, `smk${k}`, 300, 300, (pen) => fxSmoke(pen, k), [p[0] + 0.1 * u, p[1] + 0.4 * u, p[2]], w * (0.5 + u), w * (0.5 + u));
};
const sign = (c: Ctx, at0: number, a: string, b: string, col: string, p: V3, w: number) => { if (!after(c.t, at0)) return; const k = pop(c.t, at0); card(c, `sg${a}${b}`, 800, 360, signDraw(a, b, col), [p[0], p[1] + 0.02 * Math.sin(c.t * 4), p[2]], w * k, 0.45 * w * k, { rot: 0.03 * Math.sin(c.t * 3) }); };
const cig = (c: Ctx, p: V3, w: number, r = 0) => card(c, "cig", 200, 80, (pen) => fxCigFly(pen), p, w, 0.4 * w, { rot: r });
const smokeWisp = (c: Ctx, p: V3, w = 0.18) => { const u = (c.t * 0.9) % 1, kk = q(u, 12); card(c, `smk${kk}`, 300, 300, (pen) => fxSmoke(pen, kk, [225, 222, 228]), [p[0] + 0.05 * Math.sin(u * 6), p[1] + 0.3 * u, p[2]], w * (0.4 + u), w * (0.4 + u)); };

// ---------------- cast ----------------
const TOM = (v: number): Outfit => ({ jacket: ["#8a784a", "#847246", "#907e50"][v % 3], pants: "#7a6a44", boots: "#4a3220", hat: "cap", cap: ["#7e6e46", "#86764a"][v % 2], belt: "#a8945e", buttons: "#c8a848", skin: SKINS[v % 4], moustache: v % 3 === 1 ? "#4a3020" : undefined } as Outfit);
const GER = (v: number): Outfit => ({ jacket: ["#7a7e6c", "#727664", "#80846e"][v % 3], pants: "#5c5e52", boots: "#1a1a1a", hat: "pickel", belt: "#2a2420", buttons: "#c8c0a0", skin: SKINS[(v + 1) % 4], moustache: v % 2 ? "#3a2a1a" : undefined } as Outfit);
const GERC = (v: number): Outfit => ({ ...GER(v), hat: "hair", hair: ["#c8a860", "#3a2a1a", "#6a4a2a"][v % 3] } as Outfit);
const TOMC = (v: number): Outfit => ({ ...TOM(v), hat: "hair", hair: ["#3a2414", "#8a5a2a", "#2a1a12"][v % 3] } as Outfit);
const CAPT: Outfit = { ...TOM(2), hat: "peaked", hatCol: "#8a784a", moustache: "#3a2414", belt: "#6a3a1a" } as Outfit;
const GOFF: Outfit = { ...GER(0), hat: "peaked", hatCol: "#6a6e5e", moustache: "#2a1a12", belt: "#2a2420" } as Outfit;
const GEN: Outfit = { jacket: "#8a784a", pants: "#7a6a44", boots: "#3a2414", hat: "peaked", hatCol: "#8a784a", belt: "#6a3a1a", buttons: "#d8b850", moustache: "#eeeeea", skin: SKINS[0], build: "stout" } as Outfit;
const who = (c: Ctx, i: number, o: Outfit, key: string, p: V3, fo: FrontOpts & Act = {}, scale = 1) => pose(c, i, o, key, p[0], p[2], { mode: "stand", expr: "neutral", look: 0, ...fo }, scale, p[1]);
const P = (x: FrontOpts["prop"]) => x;
const tom = (c: Ctx, v: number, p: V3, fo: FrontOpts & Act = {}) => who(c, 100 + v, TOM(v), "t" + (v % 6), p, fo);
const ger = (c: Ctx, v: number, p: V3, fo: FrontOpts & Act = {}) => who(c, 200 + v, GER(v), "g" + (v % 6), p, fo);
const ST = (id: number) => T0s(id);
const run = (c: Ctx, k: number, sp = 3) => ({ mode: "march" as const, phase: c.t * sp + 0.37 * k });
/** a line of men behind a parapet */
const gLine = (c: Ctx, xs: number[], fo: (k: number) => FrontOpts & Act) => xs.forEach((x, k) => ger(c, k, [x, FS, GS + 0.15 * (k % 2)], fo(k)));
const bLine = (c: Ctx, xs: number[], fo: (k: number) => FrontOpts & Act) => xs.forEach((x, k) => tom(c, k, [x, FS, BS - 0.15 * (k % 2)], fo(k)));

// ---------------- staging ----------------
const lk = (c: Ctx, k: number) => 0.6 * Math.sin(c.t * 1.5 + k);
export const STAGE: Record<number, StageFn> = {
  // 1 hook: a football scrum in no-man's-land, ball in the air
  1: (c) => { const u = c.t; const xs = [-2.2, -1.2, -0.3, 0.6, 1.5, 2.4, -1.7, 1.1]; xs.forEach((x0, k) => { const x = x0 + 0.5 * Math.sin(u * 1.3 + k), z = -0.6 + 1.2 * hh(k, 91); (k % 2 ? ger : tom)(c, k, [x, 0, z], { ...run(c, k), expr: k % 3 ? "laugh" : "grin", look: 0.5 * Math.sin(u + k) }); }); },
  // 2 Tommy and a German both go for the ball
  2: (c) => { tom(c, 0, [-0.5, 0, 0.55], { ...run(c, 0, 3.4), expr: "grin", look: 0.6, lean: 0.12 }); ger(c, 0, [0.5, 0, 0.5], { ...run(c, 1, 3.4), expr: "laugh", look: -0.6, lean: -0.12 }); },
  // 3 the ball bouncing on the frost; players' legs behind
  3: (c) => { for (let k = 0; k < 4; k++) (k % 2 ? ger : tom)(c, k + 3, [-1.6 + 1.1 * k + 0.3 * Math.sin(c.t * 2 + k), 0, -2.6], { ...run(c, k, 3.2), expr: "laugh", look: 0.3 }); },
  // 4 a German heads the ball, a Tommy laughs
  4: (c) => { ger(c, 1, [0.45, 0, 0.55], { expr: "laugh", look: -0.2, dy: 0.04 * Math.abs(Math.sin(c.t * 5.2)) }); tom(c, 1, [-0.5, 0, 0.3], { expr: "laugh", look: 0.6, prop: P("point") }); },
  // 5 night: Germans light candles on trees along their parapet
  5: (c) => { const u = c.t - ST(5); gLine(c, [-0.3, 0.55, 2.2, -2.4], (k) => ({ expr: "smile_closed", look: 0.3 * Math.sin(k) })); TREES.forEach((x, k) => candles(c, x, clamp01((u - 0.25 * k) / 1.2) * 6)); },
  // 6 close: candles lit one by one on a tree
  6: (c) => { const u = c.t - ST(6); candles(c, 1.5, 1 + u * 3.5); ger(c, 2, [0.75, FS, GS], { expr: "smile_closed", look: 0.6 }); },
  // 7 from the British parapet: a line of glowing trees across the dark
  7: (c) => { allCandles(c, 6, 6); },
  // 8 Tommies peek over the sandbags, rifles ready
  8: (c) => { bLine(c, [-1.6, -0.55, 0.5, 1.55], (k) => ({ expr: "nervous", look: lk(c, k), prop: P("rifleH"), dy: -0.12 })); },
  // 9 close: one Tommy, sweating
  9: (c) => { tom(c, 1, [0, FS - 0.12, BS], { expr: "nervous", look: 0.5 * Math.sin(c.t * 2.5), prop: P("rifleH") }); sweat(c, [0.25, 1.6, BS - 0.3]); },
  // 10 the Germans sing
  10: (c) => { allCandles(c); gLine(c, [-1.6, -0.55, 0.5, 1.55], (k) => ({ expr: "sing", look: 0.2 * Math.sin(c.t * 1.2 + k), headTilt: 0.06 * Math.sin(c.t * 2 + k) })); notes(c, [-0.5, 1.9, GS + 0.6]); notes(c, [1.0, 2.0, GS + 0.6], 0.2, "#ffe0a0"); },
  // 11 the British sing back
  11: (c) => { bLine(c, [-1.6, -0.55, 0.5, 1.55], (k) => ({ expr: "sing", look: 0.2 * Math.sin(c.t * 1.2 + k), headTilt: 0.06 * Math.sin(c.t * 2 + k) })); notes(c, [-0.6, 1.9, BS - 0.6]); notes(c, [0.9, 2.0, BS - 0.6], 0.2, "#ffe0a0"); },
  // 12 a German shouts across
  12: (c) => { allCandles(c); ger(c, 3, [0.45, FS, GS], { expr: "laugh", look: -0.2 }); ger(c, 4, [-0.8, FS, GS + 0.2], { expr: "nervous", look: 0.6 }); sayB(c, ST(12) + 0.1, "YOU COME HALFWAY!", [0.02, 1.72, GS + 0.9], 0.5, 3); },
  // 13 he climbs onto the parapet, hands up
  13: (c) => { allCandles(c); const u = clamp01((c.t - ST(13)) / 0.6); ger(c, 3, [0.2, FS + (WH + 0.02 - FS) * easeOut(u), GS + 0.45 * u], { expr: "grin", look: 0, prop: P("handsUp") }); sayB(c, ST(13) + 0.2, "I COME HALFWAY!", [0.85, 2.1, GS + 1.0], 0.8, 3); },
  // 14 morning: men climb out from both sides
  14: (c) => { const u = c.t - ST(14); for (let k = 0; k < 6; k++) { ger(c, k, [-3 + 1.2 * k, 0, GZ + 0.9 + 0.9 * u + 0.4 * (k % 2)], { mode: "stroll", phase: c.t * 1.6 + k * 0.3, expr: k % 2 ? "nervous" : "smile_closed", look: 0.2 }); tom(c, k, [-2.6 + 1.1 * k, 0, BZ - 1.0 - 0.9 * u - 0.4 * (k % 2)], { mode: "stroll", phase: c.t * 1.6 + k * 0.3, expr: k % 2 ? "smile_closed" : "nervous", look: -0.2 }); } },
  // 15 the handshake
  15: (c) => { tom(c, 0, [-0.38, 0, 0.6], { expr: "smile", look: 0.7, prop: P("point") }); ger(c, 0, [0.38, 0, 0.55], { expr: "smile", look: -0.7, prop: P("point") }); },
  // 16 cigarettes for cigars
  16: (c) => { tom(c, 2, [-0.42, 0, 0.6], { expr: "grin", look: 0.7, prop: P("point") }); ger(c, 2, [0.42, 0, 0.55], { expr: "smile_closed", look: -0.7 }); const u = ((c.t - ST(16)) * 0.8) % 1; cig(c, [-0.2 + 0.4 * u, 1.25 + 0.25 * Math.sin(Math.PI * u), 0.75], 0.16, 2 * u); smokeWisp(c, [0.58, 1.55, 0.65]); },
  // 17 wine
  17: (c) => { tom(c, 2, [-0.42, 0, 0.6], { expr: "laugh", look: 0.7, prop: P("glass") }); ger(c, 2, [0.42, 0, 0.55], { expr: "grin", look: -0.7, prop: P("flask") }); },
  // 18 the barbershop: a Tommy cuts a German's hair
  18: (c) => { who(c, 210, GERC(0), "gc0", [BARB[0], 0, BARB[2]], { mode: "sit", expr: "nervous", look: 0.2 }); tom(c, 3, [BARB[0] - 0.7, 0, BARB[2] - 0.15], { expr: "grin", look: 0.5, prop: P("scissors"), dy: 0.02 * Math.sin(c.t * 10) }); hairFall(c, ST(18), [BARB[0] - 0.1, 1.5, BARB[2]]); card(c, "barbSign", 400, 520, (pen) => fxSign2(pen, "BARBER", "OPEN"), [BARB[0] + 0.4, 0.95, BARB[2] - 0.9], 0.55, 0.72); },
  // 19 close: cigarettes drop into the tin
  19: (c) => { const u = c.t - ST(19); for (let k = 0; k < 4; k++) { const v = u - 0.45 * k; if (v < 0) continue; const y = Math.max(0.6, 1.2 - 2.2 * v * v); cig(c, [TIN[0] - 0.03 + 0.03 * k, y, TIN[2] + 0.02], 0.14, 0.4 + 0.3 * k); } },
  // 20 a queue of Germans waits for a haircut
  20: (c) => { who(c, 210, GERC(0), "gc0", [BARB[0], 0, BARB[2]], { mode: "sit", expr: "smug", look: -0.4 }); tom(c, 3, [BARB[0] - 0.7, 0, BARB[2] - 0.15], { expr: "grin", look: 0.5, prop: P("scissors") }); for (let k = 0; k < 5; k++) ger(c, 5 + k, [BARB[0] + 0.9 + 0.55 * k, 0, BARB[2] - 0.6 - 0.75 * k], { expr: k % 2 ? "smile_closed" : "neutral", look: -0.5, dy: 0.01 * Math.sin(c.t * 3 + k) }); },
  // 21 they bury the dead together
  21: (c) => { for (let k = 0; k < 6; k++) { const g = k % 2 === 0; who(c, 300 + k, g ? GERC(k) : TOMC(k), (g ? "gc" : "tc") + k, [-2.0 + 0.8 * k, 0, -1.9 - 0.2 * (k % 2)], { expr: "sad", look: 0.1 * (k - 2.5), headTilt: 0.15 }); } },
  // 22 a football drops in; everyone turns
  22: (c) => { tom(c, 4, [-0.9, 0, -0.2], { expr: "awe", look: 0.5 }); ger(c, 4, [1.1, 0, -0.4], { expr: "awe", look: -0.4 }); ger(c, 5, [-0.1, 0, -1.4], { expr: "grin", look: 0.2 }); },
  // 23 hundreds chase it
  23: (c) => { const u = c.t; for (let k = 0; k < 16; k++) { const x = -4 + 8 * hh(k, 93) + 0.9 * Math.sin(u * 1.1 + k), z = -3 + 4.5 * hh(k, 94) + 0.4 * Math.sin(u * 0.8 + 2 * k); (k % 2 ? ger : tom)(c, k, [x, 0, z], { ...run(c, k, 3.2), expr: k % 3 ? "laugh" : "grin", look: 0.6 * Math.sin(u + k) }); } },
  // 24 close: caps as goalposts, the ball rolls through
  24: (c) => { tom(c, 5, [-0.2, 0, -0.9], { ...run(c, 2, 3.4), expr: "laugh", look: 0.4 }); },
  // 25 HQ: the general is furious
  25: (c) => { who(c, 400, GEN, "gen", [0, 0, -2.0], { expr: "stern", look: 0, dy: 0.02 * Math.sin(c.t * 9) }); steam(c, [-0.2, 2.0, -1.9], 0.3); steam(c, [0.2, 2.0, -1.9], 0.3); },
  // 26 close: the order
  26: (c) => { },
  // 27 Boxing Day: the British captain fires three shots into the sky
  27: (c) => { const f0 = A(14, "fired") + 0.2; who(c, 410, CAPT, "capt", [0.1, FS, BS], { expr: "stern", look: 0, prop: P("point") }); for (let k = 0; k < 3; k++) shotAt(c, f0 + 0.5 * k, [-0.4, 2.1, BS - 0.35], 0.45); },
  // 28 he raises a sign: MERRY CHRISTMAS
  28: (c) => { who(c, 410, CAPT, "capt", [0.1, FS, BS], { expr: "smile_closed", look: 0, prop: P("handsUp") }); sign(c, ST(28) + 0.15, "MERRY", "CHRISTMAS", "#b8202a", [0.1, 1.98, BS - 0.35], 1.0); },
  // 29 a German officer raises one back: THANK YOU
  29: (c) => { allCandles(c, 0); who(c, 420, GOFF, "goff", [0, FS, GS], { expr: "smile_closed", look: 0, prop: P("handsUp") }); sign(c, ST(29) + 0.15, "THANK", "YOU", "#1e3a6a", [0, 1.98, GS + 0.35], 0.95); },
  // 30 they bow
  30: (c) => { const u = ramp(c.t, ST(30) + 0.2, 0.5); who(c, 420, GOFF, "goff", [0, FS, GS], { expr: "neutral", look: 0, lean: 0, dy: -0.25 * u, headTilt: 0.35 * u }); },
  // 31 the captain climbs down
  31: (c) => { const u = ramp(c.t, ST(31) + 0.35, 0.5); who(c, 410, CAPT, "capt", [0.1, FS, BS], { expr: "sad", look: 0, dy: -1.3 * u }); },
  // 32 the war starts again
  32: (c) => { gLine(c, [-1.6, -0.55, 0.5, 1.55], (k) => ({ expr: "stern", look: 0, prop: P("rifleH"), dy: -0.1 })); for (let k = 0; k < 4; k++) flashAt(c, [-1.6 + 1.05 * k + 0.5, 1.12, GZ + 0.3], 0.45, k, 1.7); },
};
export type { BearOpts, DogOpts };
