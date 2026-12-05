// Places and cast of "Schwerer Gustav" (the 80 cm Krupp railway gun, 1941-42; 9:16 short, house style).
import * as THREE from "three";
import { VfxRig, battle, forestAir, featherBurst } from "./vfx";
import { Batch, boxGeo, V, lam, M4, plane, hills, beamBetween, palm, scrub, fortWall, MAT, block, ship, crate } from "./props3d";
import { Kit, quad, tri } from "./build";
import { rep, ctex, rng, cloudHD, stone, water } from "./paint";
import { NOINK } from "./ink";
import { room2, bookcase, table2, chair } from "./decor";
import { fxNote, bearSide, BearOpts, dogSide, DogOpts, fxZ } from "./toon";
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
/** Crimean steppe in June: dry golden grass, sage patches, dusty bare earth */
const steppeTex = () => ctex("steppeG", 1024, 1024, (g, r) => {
  g.fillStyle = "#b8a46a"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 90; i++) blot(g, r() * 1024, r() * 1024, U2(r, 60, 240), r() < 0.45 ? "122,128,76" : r() < 0.7 ? "214,190,128" : "150,118,80", U2(r, 0.08, 0.22));
  for (let k = 0; k < 4200; k++) { const x = 1024 * r(), y = 1024 * r(), L = U2(r, 6, 16); g.strokeStyle = ["rgba(120,110,60,0.5)", "rgba(226,204,140,0.5)", "rgba(150,140,80,0.55)"][k % 3]; g.lineWidth = U2(r, 1, 2.2); g.beginPath(); g.moveTo(x, y); g.lineTo(x + U2(r, -3, 3), y - L); g.stroke(); }
  speck(g, r, 1024, 1024, 6000, 0.06);
});
const STEPPE = () => lam("steppeM", () => ({ map: rep(steppeTex(), 10, 10) }));
/** gravel ballast */
const ballastTex = () => ctex("ballastG", 512, 512, (g, r) => {
  g.fillStyle = "#8a8070"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2600; i++) { const l = 0.7 + 0.5 * r(); g.fillStyle = `rgb(${Math.round(150 * l)},${Math.round(140 * l)},${Math.round(124 * l)})`; g.beginPath(); g.ellipse(r() * 512, r() * 512, 2 + 4 * r(), 2 + 3 * r(), r() * 3, 0, 6.3); g.fill(); }
  for (let i = 0; i < 20; i++) blot(g, r() * 512, r() * 512, U2(r, 30, 120), "60,46,30", 0.15);
});
/** Krupp dark grey with grime streaks, rust and chipped paint */
const steelTex = () => ctex("steelG", 1024, 1024, (g, r) => {
  g.fillStyle = "#66695e"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 90; i++) blot(g, r() * 1024, r() * 1024, U2(r, 40, 220), r() < 0.55 ? "44,44,40" : r() < 0.8 ? "150,152,138" : "130,84,50", U2(r, 0.06, 0.18));
  for (let i = 0; i < 50; i++) { const x = r() * 1024, y0 = r() * 700, gr = g.createLinearGradient(0, y0, 0, y0 + 320); gr.addColorStop(0, "rgba(50,40,30,0.22)"); gr.addColorStop(1, "rgba(50,40,30,0)"); g.fillStyle = gr; g.fillRect(x, y0, U2(r, 8, 34), 320); }
  for (let i = 0; i < 160; i++) { g.fillStyle = "rgba(40,34,30,0.5)"; g.beginPath(); g.arc(r() * 1024, r() * 1024, 3 + 2 * r(), 0, 6.3); g.fill(); } // rivets
  speck(g, r, 1024, 1024, 9000, 0.06);
});
const STEEL = () => lam("steelM", () => ({ map: rep(steelTex(), 0.18, 0.18) }));
const STEELB = () => lam("steelB", () => ({ map: steelTex() }));
/** painted name plate on the cradle */
const plateTex = () => ctex("plateG", 1024, 256, (g, r) => {
  g.fillStyle = "#e4dcc2"; g.fillRect(0, 0, 1024, 256);
  for (let i = 0; i < 26; i++) blot(g, r() * 1024, r() * 256, U2(r, 20, 90), "120,100,70", 0.14);
  g.strokeStyle = "#2a2622"; g.lineWidth = 14; g.strokeRect(10, 10, 1004, 236);
  g.fillStyle = "#24201c"; g.textAlign = "center"; g.font = "bold 118px Georgia, serif"; g.fillText("SCHWERER GUSTAV", 512, 172);
  for (const [x, y] of [[40, 40], [984, 40], [40, 216], [984, 216]]) { g.fillStyle = "#5a5248"; g.beginPath(); g.arc(x, y, 10, 0, 6.3); g.fill(); }
});
/** stencilled crate side */
const crateTex = (s1: string, s2: string) => ctex("crateG" + s1 + s2, 512, 512, (g, r) => {
  g.fillStyle = "#9a7448"; g.fillRect(0, 0, 512, 512);
  for (let k = 0; k < 4; k++) { g.fillStyle = `rgba(60,36,16,${0.2 + 0.1 * r()})`; g.fillRect(0, k * 128, 512, 6); }
  for (let k = 0; k < 40; k++) { g.strokeStyle = `rgba(60,30,12,${U2(r, 0.08, 0.2)})`; g.lineWidth = U2(r, 1, 3); const y0 = 512 * r(); g.beginPath(); g.moveTo(0, y0); for (let x = 0; x <= 512; x += 32) g.lineTo(x, y0 + 4 * Math.sin(x / 60 + k)); g.stroke(); }
  g.fillStyle = "rgba(24,20,16,0.88)"; g.textAlign = "center"; g.font = "bold 120px Arial, sans-serif"; g.fillText(s1, 256, 220); g.font = "bold 150px Arial, sans-serif"; g.fillText(s2, 256, 390);
  for (let i = 0; i < 20; i++) blot(g, r() * 512, r() * 512, U2(r, 20, 90), "50,30,14", 0.14);
});
/** the staff map of France: Maginot Line forts along the German border, Belgium to the north */
const mapTex = () => ctex("mapG", 1024, 1024, (g, r) => {
  g.fillStyle = "#e9dcb8"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 40; i++) blot(g, r() * 1024, r() * 1024, U2(r, 40, 160), "150,120,70", 0.12);
  const fr: [number, number][] = [[250, 200], [520, 150], [640, 230], [760, 300], [800, 420], [770, 560], [780, 700], [640, 850], [450, 880], [300, 820], [180, 640], [110, 470], [160, 330]];
  g.fillStyle = "#d8c690"; g.strokeStyle = "#5a4a30"; g.lineWidth = 6; g.beginPath(); fr.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = "#c8d4a8"; g.beginPath(); for (const [x, y] of [[520, 150], [560, 40], [800, 40], [860, 200], [760, 300], [640, 230]]) g.lineTo(x, y); g.closePath(); g.fill(); g.stroke(); // Belgium
  g.fillStyle = "#c4b4b4"; g.beginPath(); for (const [x, y] of [[760, 300], [860, 200], [1024, 200], [1024, 760], [780, 700], [770, 560], [800, 420]]) g.lineTo(x, y); g.closePath(); g.fill(); g.stroke(); // Germany
  // Maginot Line: a thick red line of forts down the German border
  g.strokeStyle = "#b02a28"; g.lineWidth = 16; g.beginPath(); g.moveTo(752, 318); g.lineTo(788, 420); g.lineTo(758, 560); g.lineTo(766, 690); g.stroke();
  for (const [x, y] of [[760, 340], [778, 395], [784, 450], [770, 510], [760, 570], [762, 630], [766, 680]]) { g.fillStyle = "#b02a28"; g.fillRect(x - 16, y - 16, 32, 32); g.fillStyle = "#f2e6c8"; g.fillRect(x - 7, y - 7, 14, 14); }
  g.fillStyle = "#3a2a1a"; g.textAlign = "center"; g.font = "bold 64px Georgia, serif"; g.fillText("FRANCE", 430, 560);
  g.font = "bold 40px Georgia, serif"; g.fillText("BELGIUM", 690, 120); g.fillText("GERMANY", 910, 470);
  g.save(); g.translate(700, 520); g.rotate(-1.42); g.fillStyle = "#8a1a18"; g.font = "bold 40px Georgia, serif"; g.fillText("MAGINOT LINE", 0, 0); g.restore();
  for (let i = 0; i < 30; i++) blot(g, r() * 1024, r() * 1024, U2(r, 30, 120), "120,90,50", 0.08);
  speck(g, r, 1024, 1024, 5000, 0.05);
});
/** the newspaper */
const paperTex = () => ctex("paperG", 768, 1024, (g, r) => {
  g.fillStyle = "#ece4cc"; g.fillRect(0, 0, 768, 1024);
  g.fillStyle = "#1e1a16"; g.textAlign = "center"; g.font = "bold 66px Georgia, serif"; g.fillText("THE DAILY WIRE", 384, 90);
  g.fillRect(40, 112, 688, 6); g.font = "26px Georgia, serif"; g.fillText("JUNE 1940", 384, 150); g.fillRect(40, 166, 688, 3);
  g.font = "bold 118px Arial Black, Arial, sans-serif"; g.fillText("FRANCE", 384, 300); g.fillText("SURRENDERS", 384, 420);
  g.fillStyle = "#8a8478"; g.fillRect(60, 470, 300, 220);
  for (let i = 0; i < 26; i++) { g.fillStyle = "rgba(40,34,28,0.55)"; const x = i < 9 ? 390 : 60, y = i < 9 ? 480 + i * 24 : 720 + (i - 9) * 16; g.fillRect(x, y, i < 9 ? 320 : 650, 7); }
  for (let i = 0; i < 16; i++) blot(g, r() * 768, r() * 1024, U2(r, 30, 120), "140,120,80", 0.1);
});
/** cutaway: painted rock strata, concrete shell */
const rockTex = () => ctex("rockG", 1024, 1024, (g, r) => {
  g.fillStyle = "#7a6248"; g.fillRect(0, 0, 1024, 1024);
  for (let y = 0; y < 1024; y += 60 + 40 * r()) { g.fillStyle = `rgba(${r() < 0.5 ? "60,44,30" : "160,130,96"},0.25)`; g.fillRect(0, y, 1024, 18 + 30 * r()); }
  for (let i = 0; i < 120; i++) blot(g, r() * 1024, r() * 1024, U2(r, 10, 80), r() < 0.5 ? "50,36,24" : "176,146,110", U2(r, 0.1, 0.3));
  speck(g, r, 1024, 1024, 9000, 0.08);
});
const seaFaceTex = () => ctex("seaFaceG", 512, 1024, (g, r) => {
  const gr = g.createLinearGradient(0, 0, 0, 1024); gr.addColorStop(0, "#3c8cb4"); gr.addColorStop(1, "#173a5e"); g.fillStyle = gr; g.fillRect(0, 0, 512, 1024);
  for (let i = 0; i < 60; i++) { g.strokeStyle = `rgba(190,230,250,${U2(r, 0.08, 0.22)})`; g.lineWidth = U2(r, 2, 5); const x = r() * 512, y = r() * 1024; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 30, y - 8, x + 70, y); g.stroke(); }
  for (let i = 0; i < 30; i++) { g.fillStyle = "rgba(230,250,255,0.35)"; g.beginPath(); g.arc(r() * 512, r() * 1024, 2 + 4 * r(), 0, 6.3); g.fill(); }
});
/** depth gauge on the cutaway: ticks + "30 m" */
const gaugeTex = () => ctex("gaugeG", 256, 1024, (g) => {
  g.clearRect(0, 0, 256, 1024);
  g.fillStyle = "#f2e6c8"; g.fillRect(100, 20, 16, 984);
  for (let k = 0; k <= 6; k++) { const y = 20 + (k * 984) / 6; g.fillRect(70, y - 6, 76, 12); }
  g.fillStyle = "#f2e6c8"; g.strokeStyle = "#2a1e14"; g.lineWidth = 10; g.font = "bold 72px Arial, sans-serif"; g.textAlign = "left";
  g.save(); g.translate(150, 560); g.strokeText("30 m", 0, 0); g.fillText("30 m", 0, 0); g.restore();
});

// ---------------- 3D props ----------------
/** the 80 cm Krupp railway gun, local: barrel toward +x, ground (rail top) y 0. Lower works static; barrel group separate. */
export const GUN_PIVOT: V3 = [-2, 6.9, 0];
export const ELEV = 0.2;
const TRK = 2.0; // the two firing tracks at local z = +-2.0
const gunBase = (b: Batch, m: THREE.Matrix4) => {
  const S = STEEL(), Dk = C("#2c2c2a"), Wl = C("#3a3a36"), Rl = C("#4a4a44");
  for (const zc of [-TRK, TRK]) {
    for (const xc of [-17.6, -9.0, -0.4, 8.2]) {
      b.add(boxGeo(V(xc - 3.9, 0.55, zc - 0.62), V(xc + 3.9, 1.3, zc + 0.62)), S, m);
      for (let k = 0; k < 5; k++) for (const s of [-1, 1]) {
        const x = xc - 3.0 + 1.5 * k;
        b.add(new THREE.CylinderGeometry(0.5, 0.5, 0.14, 18).rotateX(Math.PI / 2).translate(x, 0.5, zc + s * 0.78), Wl, m);
        b.add(new THREE.CylinderGeometry(0.16, 0.16, 0.18, 10).rotateX(Math.PI / 2).translate(x, 0.5, zc + s * 0.8), Dk, m);
      }
      b.add(boxGeo(V(xc - 3.9, 0.85, zc - 0.9), V(xc + 3.9, 0.98, zc + 0.9)), Dk, m);
    }
    b.add(boxGeo(V(-21.8, 1.3, zc - 1.05), V(12.4, 3.1, zc + 1.05)), S, m);
  }
  b.add(boxGeo(V(-20.5, 3.1, -3.45), V(11.0, 3.65, 3.45)), S, m);
  // walkways + railings along both sides
  for (const s of [-1, 1]) {
    b.add(boxGeo(V(-20.5, 3.6, s > 0 ? 3.45 : -4.05), V(11.0, 3.7, s > 0 ? 4.05 : -3.45)), Dk, m);
    for (let x = -20.4; x <= 11; x += 1.55) b.add(boxGeo(V(x - 0.035, 3.7, s * 4.0 - 0.035), V(x + 0.035, 4.75, s * 4.0 + 0.035)), Rl, m);
    b.add(boxGeo(V(-20.4, 4.7, s * 4.0 - 0.04), V(11.0, 4.78, s * 4.0 + 0.04)), Rl, m);
    b.add(boxGeo(V(-20.4, 4.2, s * 4.0 - 0.03), V(11.0, 4.25, s * 4.0 + 0.03)), Rl, m);
  }
  // cradle: two tall side plates with a bracing web, around the trunnion
  for (const s of [-1, 1]) {
    b.add(boxGeo(V(-10.5, 3.65, s > 0 ? 1.4 : -2.1), V(5.2, 6.4, s > 0 ? 2.1 : -1.4)), S, m);
    b.add(boxGeo(V(-6.5, 6.4, s > 0 ? 1.4 : -2.1), V(2.2, 8.0, s > 0 ? 2.1 : -1.4)), S, m);
    b.add(new THREE.CylinderGeometry(0.95, 0.95, 0.5, 20).rotateX(Math.PI / 2).translate(GUN_PIVOT[0], GUN_PIVOT[1], s * 2.2), Dk, m);
    for (let k = 0; k < 5; k++) b.add(boxGeo(V(-9.8 + 3 * k, 3.7, s * 2.12 - 0.05), V(-9.5 + 3 * k, 6.3, s * 2.12 + 0.05)), Dk, m);
  }
  b.add(new THREE.PlaneGeometry(3.2, 0.8).translate(-4.4, 5.1, 2.125), lam("plateM", () => ({ map: plateTex() })), m);
  // rear machinery house + shell hoist
  b.add(boxGeo(V(-20.0, 3.65, -2.9), V(-11.2, 6.6, 2.9)), S, m);
  b.add(boxGeo(V(-20.3, 6.6, -3.1), V(-10.9, 6.85, 3.1)), Dk, m);
  for (const z of [-1.6, 0, 1.6]) b.add(boxGeo(V(-11.25, 4.3, z - 0.45), V(-11.15, 5.6, z + 0.45)), C("#4a5a6a"), m);
  b.add(beamBetween(V(-12, 6.85, 0), V(-7.5, 9.4, 0), 0.22, 8), Dk, m);
  b.add(beamBetween(V(-12, 6.85, -1.2), V(-12, 10.2, 0), 0.16, 8), Dk, m);
  b.add(beamBetween(V(-12, 6.85, 1.2), V(-12, 10.2, 0), 0.16, 8), Dk, m);
  b.add(beamBetween(V(-12, 10.2, 0), V(-6.8, 9.6, 0), 0.14, 8), Dk, m);
  // ladders up the rear
  for (const s of [-1, 1]) { for (const dz of [-0.3, 0.3]) b.add(beamBetween(V(-21.6, 0.2, s * 3.2 + dz), V(-20.6, 3.65, s * 3.2 + dz), 0.04), Rl, m); for (let k = 0; k < 8; k++) { const u = k / 8; b.add(beamBetween(V(-21.6 + u, 0.3 + 3.3 * u, s * 3.2 - 0.3), V(-21.6 + u, 0.3 + 3.3 * u, s * 3.2 + 0.3), 0.03), Rl, m); } }
  // front buffer beam
  b.add(boxGeo(V(12.4, 1.0, -3.2), V(12.9, 2.4, 3.2)), Dk, m);
  for (const z of [-2.6, 2.6]) b.add(new THREE.CylinderGeometry(0.3, 0.3, 0.6, 14).rotateZ(Math.PI / 2).translate(13.2, 1.7, z), Rl, m);
};
/** the barrel group: local origin at the trunnion pivot, barrel along +x */
export const BARREL_L = 27;
const barrelParts = (b: Batch) => {
  const S = STEEL(), Sb = STEELB(), Dk = C("#22221f");
  b.add(boxGeo(V(-5.6, -1.35, -1.25), V(0.6, 1.35, 1.25)), S); // breech block
  b.add(boxGeo(V(-6.0, -1.0, -0.9), V(-5.6, 1.0, 0.9)), Dk);
  b.add(new THREE.CylinderGeometry(1.12, 1.12, 9.5, 24).rotateZ(-Math.PI / 2).translate(4.6, 0, 0), Sb);
  b.add(new THREE.CylinderGeometry(0.72, 0.92, 18.2, 24).rotateZ(-Math.PI / 2).translate(18.4, 0, 0), Sb);
  b.add(new THREE.CylinderGeometry(0.86, 0.86, 1.0, 24).rotateZ(-Math.PI / 2).translate(26.6, 0, 0), Sb);
  b.add(new THREE.CylinderGeometry(0.44, 0.44, 0.08, 24).rotateZ(Math.PI / 2).translate(27.12, 0, 0), C("#141412"));
  b.add(new THREE.TorusGeometry(0.62, 0.12, 8, 24).rotateY(Math.PI / 2).translate(27.12, 0, 0), C("#4a4a44"));
  for (const z of [-0.55, 0.55]) b.add(new THREE.CylinderGeometry(0.3, 0.3, 8.5, 14).rotateZ(-Math.PI / 2).translate(3.8, -1.1, z), C("#55574e"));
  for (const x of [1, 9.4]) b.add(new THREE.TorusGeometry(1.13, 0.08, 6, 24).rotateY(Math.PI / 2).translate(x, 0, 0), Dk);
};
/** the shell: 80 cm concrete-piercing round, 3.6 m, standing on its base (y 0) */
const shell3D = (b: Batch, m: THREE.Matrix4) => {
  const Bd = C("#2e3230"), Cu = C("#b8743c");
  b.add(new THREE.CylinderGeometry(0.4, 0.4, 2.3, 24).translate(0, 1.15, 0), Bd, m);
  b.add(new THREE.CylinderGeometry(0.06, 0.4, 1.3, 24).translate(0, 2.95, 0), Bd, m);
  b.add(new THREE.SphereGeometry(0.08, 10, 8).translate(0, 3.6, 0), Bd, m);
  for (const y of [0.25, 0.45]) b.add(new THREE.CylinderGeometry(0.415, 0.415, 0.1, 24).translate(0, y, 0), Cu, m);
  b.add(new THREE.CylinderGeometry(0.405, 0.405, 0.12, 24).translate(0, 1.9, 0), C("#c8b048"), m);
};
/** shell trolley on a short rail piece */
const trolley = (b: Batch, x: number, z: number) => {
  const Dk = C("#2c2c2a");
  b.add(boxGeo(V(x - 0.7, 0.3, z - 0.7), V(x + 0.7, 0.42, z + 0.7)), STEEL());
  for (const sx of [-0.5, 0.5]) for (const sz of [-0.55, 0.55]) b.add(new THREE.CylinderGeometry(0.2, 0.2, 0.1, 12).rotateX(Math.PI / 2).translate(x + sx, 0.2, z + sz), Dk);
};
/** gantry crane on the outer crane tracks */
const gantry = (b: Batch, m: THREE.Matrix4) => {
  const Dk = C("#3a3a34"), Y = C("#8a7a3a");
  for (const s of [-1, 1]) {
    b.add(beamBetween(V(-1.2, 0.3, s * 5.5), V(0, 12, s * 5.5), 0.18, 8), Dk, m);
    b.add(beamBetween(V(1.2, 0.3, s * 5.5), V(0, 12, s * 5.5), 0.18, 8), Dk, m);
    b.add(boxGeo(V(-1.6, 0, s * 5.5 - 0.5), V(1.6, 0.6, s * 5.5 + 0.5)), Dk, m);
  }
  b.add(boxGeo(V(-0.35, 11.9, -6.2), V(0.35, 12.7, 6.2)), Y, m);
  b.add(boxGeo(V(-0.6, 11.4, -0.8), V(0.6, 11.9, 0.8)), Dk, m);
  b.add(beamBetween(V(0, 11.4, 0), V(0, 8.0, 0), 0.03), Dk, m);
  b.add(new THREE.TorusGeometry(0.22, 0.05, 6, 12, Math.PI).rotateZ(Math.PI).translate(0, 7.9, 0), Dk, m);
};
/** small diesel shunter, nose toward +x */
const shunter = (b: Batch, m: THREE.Matrix4) => {
  const Gr = C("#3e4a3a"), Dk = C("#1e1e1c");
  b.add(boxGeo(V(-3.4, 0.7, -1.3), V(3.4, 1.0, 1.3)), Dk, m);
  b.add(boxGeo(V(-0.4, 1.0, -1.0), V(3.2, 2.6, 1.0)), Gr, m);
  b.add(boxGeo(V(-3.2, 1.0, -1.25), V(-0.4, 3.4, 1.25)), Gr, m);
  b.add(boxGeo(V(-3.3, 3.4, -1.35), V(-0.3, 3.55, 1.35)), Dk, m);
  for (const s of [-1, 1]) b.add(boxGeo(V(-2.8, 2.3, s * 1.26 - 0.02), V(-0.9, 3.1, s * 1.26 + 0.02)), C("#8aa0b0"), m);
  b.add(new THREE.CylinderGeometry(0.16, 0.16, 0.8, 10).translate(2.4, 3.0, 0), Dk, m);
  for (const x of [-2.2, -0.8, 0.8, 2.2]) for (const s of [-0.78, 0.78]) b.add(new THREE.CylinderGeometry(0.45, 0.45, 0.14, 16).rotateX(Math.PI / 2).translate(x, 0.45, s), Dk, m);
};
/** toy tank for the map (local: nose +x, ~0.16 m long) */
const toyTank = (b: Batch) => {
  const Gr = C("#5a6050"), Dk = C("#2a2a26");
  b.add(boxGeo(V(-0.08, 0.012, -0.045), V(0.08, 0.04, 0.045)), Gr);
  for (const s of [-1, 1]) b.add(boxGeo(V(-0.085, 0, s * 0.045 - 0.014), V(0.085, 0.03, s * 0.045 + 0.014)), Dk);
  b.add(new THREE.CylinderGeometry(0.032, 0.036, 0.024, 14).translate(-0.01, 0.052, 0), Gr);
  b.add(new THREE.CylinderGeometry(0.007, 0.007, 0.09, 8).rotateZ(Math.PI / 2).translate(0.06, 0.054, 0), Dk);
};

/** ring-arc helpers: points C + R(-cos th, 0, sin th) around a centre to the +x of the arc (th 0 = the arc's near point) */
const arcPt = (cx: number, cz: number, R: number, th: number): V3 => [cx - R * Math.cos(th), 0, cz + R * Math.sin(th)];
/** a railway track along an arc: ballast, sleepers, two rails (torus arcs) */
const arcTrack = (b: Batch, cx: number, cz: number, R: number, th0: number, th1: number, ballast = true, sleep = 0.85) => {
  const span = th1 - th0, phi0 = Math.PI + th0;
  if (ballast) b.add(new THREE.RingGeometry(R - 1.6, R + 1.6, Math.max(8, Math.ceil(Math.abs(span) * R / 1.5)), 1, phi0, span).rotateX(-Math.PI / 2).translate(cx, 0.03, cz), lam("ballastM", () => ({ map: rep(ballastTex(), 2, 2) })));
  const n = Math.ceil(Math.abs(span) * R / sleep), Sl = W_("sleeper", "#5a4632");
  for (let i = 0; i <= n; i++) {
    const th = th0 + (span * i) / n, p = arcPt(cx, cz, R, th);
    b.add(new THREE.BoxGeometry(0.26, 0.14, 2.5).rotateY(-th).translate(p[0], 0.1, p[2]), Sl);
  }
  for (const d of [-0.72, 0.72]) b.add(new THREE.TorusGeometry(R + d, 0.07, 4, Math.max(16, Math.ceil(Math.abs(span) * R / 0.8)), span).rotateX(-Math.PI / 2).rotateY(phi0).translate(cx, 0.22, cz), lam("railM", () => ({ color: "#6a625a" })));
};

// ---------------- builders ----------------
// RANGE (the firing position north of Sevastopol, June 1942). The gun rides an arc of radius GR centred at (GR, 0, 0):
// at th = 0 its centre sits at the origin, barrel toward -z, rear toward +z. Crane tracks at +-5.5, a crew camp behind it:
// the staff table TBL, the shell on its trolley SHELLP, the crate CRATEP, a curved spur being laid around SPUR.
export const GR = 400, TBL: V3 = [9, 0, 30], SHELLP: V3 = [11, 0, 18], CRATEP: V3 = [6.5, 0, 13.5], SPUR = { cx: -16, cz: 46, R: 22 };
export const gunTh = (t: number, id: number) => (id === 11 ? 0.012 * smooth((t - SHOTS[10].a / FPS - 0.3) / 2.2) : id > 11 ? 0.012 : 0);
const range = (s: SetBuild) => {
  const { b } = s;
  b.add(plane(-400, 400, -500, 200, 1, 0), STEPPE());
  // the firing tracks (two) + the outer crane tracks
  for (const d of [-TRK, TRK]) arcTrack(b, GR, 0, GR - d, -0.16, 0.16);
  for (const d of [-5.5, 5.5]) arcTrack(b, GR, 0, GR - d, -0.06, 0.06, false, 1.4);
  // the new curved spur being laid (two tracks, the second only half done)
  arcTrack(b, SPUR.cx + SPUR.R, SPUR.cz, SPUR.R, -0.2, 1.4);
  arcTrack(b, SPUR.cx + SPUR.R, SPUR.cz, SPUR.R + 4, -0.2, 0.6);
  for (let k = 0; k < 9; k++) { const p = arcPt(SPUR.cx + SPUR.R, SPUR.cz, SPUR.R + 4, 0.65 + 0.09 * k); b.add(new THREE.BoxGeometry(0.26, 0.14, 2.5).rotateY(-(0.65 + 0.09 * k)).translate(p[0] + 0.3 * hh(k, 2), 0.1, p[2]), W_("sleeper", "#5a4632")); }
  for (let k = 0; k < 6; k++) b.add(new THREE.BoxGeometry(9, 0.14, 0.12).translate(SPUR.cx + 9 + 0.2 * k, 0.12 + 0.14 * (k % 3), SPUR.cz + 14 + 0.5 * k), lam("railM", () => ({ color: "#6a625a" }))); // rail stack
  // gantry cranes, shunters
  gantry(b, M4(-1, 0, 30, Math.PI / 2));
  // hills toward Sevastopol (-z) and around, scrub
  hills(b, 0, -40, 260, 22, 16, 4, lam("hillCr", () => ({ color: "#a89462" })));
  for (let k = 0; k < 10; k++) b.add(new THREE.SphereGeometry(1, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2).scale(30 + 20 * hh(k, 1), 6 + 6 * hh(k, 2), 18).translate(-160 + 36 * k, -0.4, -150 - 30 * hh(k, 3)), lam("hillCr2" + (k % 2), () => ({ color: k % 2 ? "#9a8a5c" : "#b09c68" })));
  for (let k = 0; k < 60; k++) { const a = hh(k, 7) * 6.28, d = 14 + 70 * hh(k, 8); const x = d * Math.cos(a), z = d * Math.sin(a); if (Math.abs(x) < 22 && z > -45 && z < 40) continue; scrub(b, x, z, 0.9 + 0.8 * hh(k, 9), k, k % 2 ? "#7e8a4e" : "#98944e"); }
  // crew camp: tents, table, crates, the shell, oil drums
  tentG(b, 18, 26, 0.9, 0.3); tentG(b, 22, 18, 0.8, -0.2); tentG(b, -14, 22, 0.9, 0.1);
  plankTable(b, TBL[0], TBL[2], 1.6, 0.95, 0.8);
  b.add(new THREE.PlaneGeometry(1.3, 0.8).rotateX(-Math.PI / 2).translate(TBL[0] - 0.05, 0.806, TBL[2]), lam("mapM", () => ({ map: mapTex() })));
  stool(b, TBL[0] + 1.1, TBL[2] + 0.4);
  for (const [x, z, sd] of [[CRATEP[0], CRATEP[2], 1], [CRATEP[0] + 1.25, CRATEP[2] - 0.3, 0], [CRATEP[0] + 0.5, CRATEP[2] - 1.3, 0]] as [number, number, number][]) {
    const T = lam("crateM" + sd, () => ({ map: sd ? crateTex("KRUPP", "1941") : crateTex("80 cm", "SPGR") }));
    b.add(boxGeo(V(x - 0.6, 0, z - 0.45), V(x + 0.6, 0.9, z + 0.45)), T);
  }
  trolley(b, SHELLP[0], SHELLP[2]); shell3D(b, M4(SHELLP[0], 0.42, SHELLP[2]));
  for (const [x, z] of [[11, 12], [11.8, 12.6], [-9, 14]]) b.add(new THREE.CylinderGeometry(0.3, 0.3, 0.9, 14).translate(x, 0.45, z), C(x > 0 ? "#6a3a2a" : "#3e4a3a"));
  // camouflage net poles + net over the rear (a painted sag)
  // moving pieces: the gun (base + barrel group), a shunter coupled behind it, the toy tank, newspaper, close-up hand
  const gun = new THREE.Group(); s.root.add(gun); s.dyn.gun = gun;
  { const gb = new Batch(); gunBase(gb, I4); gb.build(gun); }
  const bar = new THREE.Group(); { const bb = new Batch(); barrelParts(bb); bb.build(bar); } bar.position.set(...GUN_PIVOT); gun.add(bar); s.dyn.barrel = bar;
  const sh = new THREE.Group(); { const sb = new Batch(); shunter(sb, M4(-26.6, 0, -TRK)); shunter(sb, M4(-26.6, 0, TRK)); sb.build(sh); } gun.add(sh);
  const toy = new THREE.Group(); { const tb = new Batch(); toyTank(tb); tb.build(toy); } s.root.add(toy); s.dyn.toy = toy;
  const pap = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.56).rotateX(-Math.PI / 2), lam("paperM", () => ({ map: paperTex() }))); s.root.add(pap); s.dyn.paper = pap;
  const h = handMesh(); h.visible = false; s.root.add(h); s.dyn.hand = h;
};
// BAY (Sevastopol, Severnaya Bay, golden): sea at y 0 for z < 0, chalk cliffs along the shore, a fort on the cliff top
// with the Soviet lookout LOOK. CUTAWAY (x ~ 300): a cross-section facing +z: sea face, seabed rock, the concrete-shelled
// ammunition store STORE ~30 m down, a boat BOAT on the surface, the depth gauge.
export const LOOKP: V3 = [0.5, 9, 3.2], STORE: V3 = [300, -30, 0], BOAT: V3 = [300, 0, -3];
const bay = (s: SetBuild) => {
  const { b } = s;
  b.add(plane(-500, 500, -600, -2, 8, -0.03), lam("seaM", () => ({ map: water() })));
  // cliff land: plateau at y 9 for z > 2, chalk cliff face
  const chalk = lam("chalkM", () => ({ map: rep(stone("chalkS", ["#e6dcc6", "#dcd0b6", "#ece4d0", "#d4c8ae"]), 3, 1) }));
  for (let k = 0; k < 14; k++) { const x0 = -60 + 9 * k; b.add(boxGeo(V(x0, 0, -2 + 1.4 * hh(k, 1)), V(x0 + 9.4, 9, 40)), chalk); }
  b.add(plane(-60, 70, 1, 60, 1, 9.02), STEPPE());
  fortWall(b, -14, 1.6, 16, 1.6, 1.0, 1.0, MAT.fort(), 9, 0.6);
  for (let k = 0; k < 5; k++) b.add(new THREE.SphereGeometry(1.2, 12, 8).scale(1.6, 0.5, 1).translate(-9 + 5 * k, 9.1, 5), lam("sandbagG", () => ({ color: "#b9a676" })));
  // far shore of the bay: low hills with white houses, ships at anchor
  hills(b, 0, -260, 160, 18, 22, 7, lam("hillBay", () => ({ color: "#9a8a5c" })));
  for (let k = 0; k < 16; k++) block(b, -80 + 11 * k, -150 - 8 * hh(k, 4), 6, 5, 4 + 4 * hh(k, 5), 0.2 * hh(k, 6), "#efe2c8");
  ship(b, -30, -60, 0.4, 24, -1.2, 2); ship(b, 40, -90, -0.2, 30, -1.2, 2);
  // CUTAWAY diorama
  const X0 = 270, X1 = 330, rock = lam("rockM", () => ({ map: rep(rockTex(), 0.05, 0.05) })), conc = lam("concM", () => ({ color: "#b8b2a4" })), dark = C("#2a2420");
  b.add(boxGeo(V(X0, -14, -30), V(X1, 0, 0)), lam("seaFaceM", () => ({ map: seaFaceTex() }))); // water column
  const [sx, sy] = [STORE[0], STORE[1]];
  b.add(boxGeo(V(X0, -60, -30), V(X1, sy - 10, 0)), rock);
  b.add(boxGeo(V(X0, sy + 14, -30), V(X1, -14, 0)), rock);
  b.add(boxGeo(V(X0, sy - 10, -30), V(sx - 14, sy + 14, 0)), rock);
  b.add(boxGeo(V(sx + 14, sy - 10, -30), V(X1, sy + 14, 0)), rock);
  // concrete shell (10 m) around the store
  b.add(boxGeo(V(sx - 14, sy - 10, -30), V(sx + 14, sy - 3, -0.05)), conc); b.add(boxGeo(V(sx - 14, sy + 7, -30), V(sx + 14, sy + 14, -0.05)), conc);
  b.add(boxGeo(V(sx - 14, sy - 3, -30), V(sx - 7, sy + 7, -0.05)), conc); b.add(boxGeo(V(sx + 7, sy - 3, -30), V(sx + 14, sy + 7, -0.05)), conc);
  b.add(boxGeo(V(sx - 7, sy - 3, -30), V(sx + 7, sy + 7, -6)), dark);
  for (let k = 0; k < 10; k++) crate(b, sx - 6 + 1.3 * (k % 5) + 0.3 * (k > 4 ? 1 : 0), sy - 3 + (k > 4 ? 1.0 : 0), -3 - 0.6 * hh(k, 1), 1.25);
  b.add(new THREE.PlaneGeometry(56, 0.6).translate(300, -14, 0.02), lam("seabedEdge", () => ({ color: "#5a4632" })));
  const g = new THREE.Mesh(new THREE.PlaneGeometry(3, 12), new THREE.MeshLambertMaterial({ map: gaugeTex(), transparent: true }));
  g.position.set(sx + 9.5, -15, 0.3); g.scale.set(1, 2.6, 1); s.root.add(g);
  const boat = grp(s, "boat", BOAT, 0, (bb) => ship(bb, 0, 0, 0, 9, -0.5, 1)); void boat;
  const h = handMesh(); h.visible = false; s.root.add(h); s.dyn.hand = h;
};
export const BUILD: Record<SetId, (s: SetBuild) => void> = { range, bay };

// ---------------- dynamic objects per shot ----------------
const T0s = (id: number) => SHOTS[id - 1].a / FPS;
/** firing times (narration s): the hook blast is already in flight at frame 0 */
export const FIRE = () => [-0.12, A(4, "fired") + 0.15];
const recoil = (t: number) => { let r = 0; for (const f0 of FIRE()) { const u = t - f0; if (u >= 0 && u < 2.5) r = Math.max(r, u < 0.08 ? u / 0.08 : Math.exp(-(u - 0.08) * 1.6)); } return r; };
/** the toy tank's path on the map (map local u,v in 0..1 over the 1.3 x 0.8 sheet): from Germany, north through Belgium, into France */
const TOYP: [number, number][] = [[0.93, 0.47], [0.8, 0.26], [0.72, 0.13], [0.6, 0.12], [0.5, 0.22], [0.42, 0.38]];
const toyAt = (u: number): [number, number, number] => {
  const n = TOYP.length - 1, x = Math.max(0, Math.min(0.9999, u)) * n, i = Math.floor(x), k = x - i;
  const a = TOYP[i], c = TOYP[i + 1], uu = a[0] + (c[0] - a[0]) * k, vv = a[1] + (c[1] - a[1]) * k;
  return [TBL[0] - 0.05 + (uu - 0.5) * 1.3, TBL[2] + (vv - 0.5) * 0.8, Math.atan2(-(c[1] - a[1]) * 0.8, (c[0] - a[0]) * 1.3)];
};
export const TOY_T = () => [A(7, "simply") - 0.1, lineEnd(7) - 0.15];
export const POSE: Partial<Record<SetId, (s: SetBuild, t: number, id: number) => void>> = {
  range: (s, t, id) => {
    const th = gunTh(t, id), p = arcPt(GR, 0, GR, th), g = s.dyn.gun;
    g.position.set(p[0], 0, p[2]); g.rotation.y = Math.PI / 2 + th;
    const bar = s.dyn.barrel, rc = recoil(t);
    const droop = id === 15 ? 0.035 * smooth((t - T0s(15) - 0.5) / 0.9) : 0;
    bar.rotation.z = ELEV - droop; bar.position.set(GUN_PIVOT[0] - 1.6 * rc * Math.cos(ELEV), GUN_PIVOT[1] - 1.6 * rc * Math.sin(ELEV), 0);
    // map table: toy tank + newspaper + hand
    const toy = s.dyn.toy, pap = s.dyn.paper, hand = s.dyn.hand;
    const [t0, t1] = TOY_T(), u = id >= 19 ? smooth((t - t0) / (t1 - t0)) : 0, [tx, tz, ta] = toyAt(u);
    toy.position.set(tx, 0.806, tz); toy.rotation.y = ta; toy.visible = id >= 16;
    pap.visible = id === 18; pap.position.set(TBL[0] + 0.05, 0.812 + 0.05 * (1 - smooth((t - T0s(18) - 0.05) / 0.3)), TBL[2] + 0.02); pap.rotation.y = 0.08 - 0.15 * (1 - smooth((t - T0s(18)) / 0.35));
    hand.visible = id === 5 || id === 17 || id === 19;
    if (id === 5) { const w = Math.sin((t - T0s(5)) * 5.5); hand.position.set(2.3, 5.0 + 0.1 * w, 4.9 + 0.45 * w); hand.rotation.set(0, 0.8, 0.1); hand.scale.setScalar(1.2); }
    if (id === 17) { const k = Math.abs(Math.sin((t - A(6, "smashing")) * 7)) * (t > A(6, "smashing") - 0.1 ? 1 : 0); hand.position.set(TBL[0] - 0.05 + 0.27 * 1.3, 0.86 + 0.06 * (1 - k), TBL[2] + 0.04); hand.rotation.set(0, -2.6, -0.9); hand.scale.setScalar(0.42); }
    if (id === 19) { hand.position.set(tx - 0.07 * Math.cos(ta), 0.86, tz + 0.07 * Math.sin(ta)); hand.rotation.set(0, ta + Math.PI, -0.5); hand.scale.setScalar(0.42); }
  },
  bay: (s, t, id) => {
    s.dyn.hand.visible = false;
    const bt = s.dyn.boat, u = t - A(4, "destroyed") - 0.45;
    const jump = id === 14 && u > 0 ? 2.2 * Math.exp(-u * 1.6) * Math.abs(Math.sin(u * 5.5)) : 0;
    bt.position.set(BOAT[0], 0.15 * Math.sin(t * 1.8) + jump, BOAT[2]); bt.rotation.z = 0.03 * Math.sin(t * 1.3) + (id === 14 && u > 0 ? 0.25 * Math.exp(-u * 1.4) * Math.sin(u * 6) : 0);
  },
};

// ---------------- 2D cards ----------------
const sweat = (c: Ctx, p: V3) => { const u = (c.t * 1.4) % 1; card(c, "drop", 200, 300, (pen) => { pen.poly([[100, 30], [150, 190], [100, 260], [50, 190]], "#9ad4f4", 10); pen.ell(85, 170, 12, 22, "#e8f6ff", 0); }, [p[0], p[1] - 0.12 * u, p[2]], 0.08, 0.12); };
const fxBino = (p: Pen) => { for (const x of [120, 280]) { p.ell(x, 120, 82, 82, "#2a2a2c", 10); p.ell(x, 120, 50, 50, "#5a7aa0", 6); p.ell(x - 14, 106, 14, 14, "#c8e0f4", 0); } p.poly([[180, 90], [220, 90], [220, 150], [180, 150]], "#2a2a2c", 8); };
const qmark = (c: Ctx, at0: number, p: V3, w = 0.22) => { if (!after(c.t, at0)) return; const k = pop(c.t, at0); card(c, "qm", 300, 400, (pen) => fxQuestion(pen), [p[0], p[1] + 0.03 * Math.sin(c.t * 4), p[2]], w * k, w * 1.33 * k); };
/** world position of the muzzle (gun at arc angle th) */
const muzzle = (t: number, id: number, ahead = 0): V3 => {
  const th = gunTh(t, id), p = arcPt(GR, 0, GR, th), ry = Math.PI / 2 + th, L = BARREL_L + 0.2 + ahead;
  const lx = GUN_PIVOT[0] + L * Math.cos(ELEV), ly = GUN_PIVOT[1] + L * Math.sin(ELEV);
  return [p[0] + lx * Math.cos(ry), ly, p[2] - lx * Math.sin(ry)];
};
/** the muzzle blast: fireball + rolling smoke + dust kicked up along the base */
const blast = (c: Ctx, id: number, f0: number, big = 1) => {
  const u = c.t - f0; if (u < -0.05) return;
  const m = muzzle(c.t, id, 2.5);
  if (u < 1.0) { const k = q(Math.max(0, u) / 1.0, 24); card(c, `boom${k}`, 800, 800, (pen) => fxBoom(pen, k), [m[0], m[1] + 1, m[2] - 2], 16 * big, 16 * big); }
  for (let i = 0; i < 6; i++) { const a = u - 0.1 * i; if (a < 0 || a > 4.5) continue; const k = q(a / 4.5, 30); card(c, `smk${k}`, 300, 300, (pen) => fxSmoke(pen, k), [m[0] + (i - 2.5) * 3 + 1.5 * a, m[1] + 1.5 * a + i * 0.6, m[2] - 4 - 2 * a], (7 + 5 * a) * big, (7 + 5 * a) * big); }
  for (let i = 0; i < 8; i++) { const a = u - 0.15; if (a < 0 || a > 3) continue; const k = q(a / 3, 24); const z = 10 - 4 * i; card(c, `dust${k}`, 300, 300, (pen) => fxSmoke(pen, k, [206, 186, 150]), [(i % 2 ? -1 : 1) * (6 + 2 * a), 0.8 + 0.4 * a, z], 3.5 + 2.5 * a, 3 + 2 * a); }
};
const wisp = (c: Ctx, p: V3, size = 1.2, hz = 0.6) => { for (let i = 0; i < 3; i++) { const u = (c.t * hz + i / 3) % 1, k = q(u, 16); card(c, `smk${k}`, 300, 300, (pen) => fxSmoke(pen, k), [p[0] + 0.4 * u, p[1] + 1.5 * u, p[2]], size * (0.5 + u), size * (0.5 + u)); } };

// ---------------- cast ----------------
const GER = (v: number, rifle = false): Outfit => ({ jacket: v % 2 ? "#6a7262" : "#646c5c", pants: "#5a6052", boots: "#1e1e1e", hat: v % 3 === 2 ? "cap" : "stahl", cap: "#5c6454", belt: "#2a2a24", buttons: "#9a9a8a", skin: SKINS[(v + 2) % 4], moustache: v % 4 === 1 ? "#4a3426" : undefined, rifle } as Outfit);
const OFF: Outfit = { jacket: "#6a7262", pants: "#4e5448", boots: "#141414", hat: "peaked", hatCol: "#5e6656", belt: "#3a2a1c", buttons: "#d8c890", skin: SKINS[0], moustache: "#5a4a3a" } as Outfit;
const ENG: Outfit = { jacket: "#8a8070", pants: "#4a4a52", boots: "#2a1e16", hat: "fedora", hatCol: "#4a4440", skin: SKINS[1], build: "stout", buttons: "#3a3a3a", moustache: "#8a8a8a" } as Outfit;
const SOV: Outfit = { jacket: "#8a8456", pants: "#6e6a48", boots: "#2a1e16", hat: "cap", cap: "#7e7a4e", belt: "#5a3a20", buttons: "#c8a848", skin: SKINS[2] } as Outfit;
const who = (c: Ctx, i: number, o: Outfit, key: string, p: V3, fo: FrontOpts & Act = {}, scale = 1) => pose(c, i, o, key, p[0], p[2], { mode: "stand", expr: "neutral", look: 0, ...fo }, scale, p[1]);
const P = (x: FrontOpts["prop"]) => x;
/** gun-relative world point (gun at th = 0): local x along the barrel (-z world), z across (+x world) */
const GL = (lx: number, lz: number, y = 0): V3 => [lz, y, -lx];
/** the work gangs for the wide shots */
const gangs = (c: Ctx, n = 40) => {
  for (let i = 0; i < n; i++) {
    const a = hh(i, 11), z = -34 + 70 * a, side = i % 2 ? 1 : -1, x = side * (6.8 + 3.5 * hh(i, 12)) + (i % 5 === 0 ? side * 6 : 0);
    const kind = i % 4, prop = kind === 0 ? P("crate") : kind === 1 ? P("rope") : kind === 2 ? P("handsUp") : P("point");
    who(c, 60 + i, GER(i), `w${i}`, [x, 0, z], { mode: kind === 3 ? "stand" : "stroll", phase: c.t * 0.9 + a * 3, expr: i % 3 ? "neutral" : "stern", look: side * 0.3, prop });
  }
};
const spurGang = (c: Ctx) => {
  const cx = SPUR.cx + SPUR.R;
  for (let i = 0; i < 9; i++) {
    const th = 0.62 + 0.11 * i, p = arcPt(cx, SPUR.cz, SPUR.R + 4 + (i % 2 ? 2.2 : -2.2), th);
    who(c, 90 + i, GER(i + 3), `sp${i}`, p, { mode: i % 3 === 0 ? "stroll" : "stand", phase: c.t + i * 0.4, expr: i % 4 === 1 ? "pained" : "neutral", look: 0.3 * Math.sin(i), prop: i % 3 === 0 ? P(["hammer", Math.abs(Math.sin(c.t * 4 + i))] as FrontOpts["prop"]) : i % 3 === 1 ? P("rope") : P("crate") });
  }
};
const officer = (c: Ctx, p: V3, fo: FrontOpts & Act = {}) => who(c, 1, OFF, "off", p, { expr: "stern", look: 0, ...fo });
const engineer = (c: Ctx, p: V3, fo: FrontOpts & Act = {}) => who(c, 2, ENG, "eng", p, { expr: "smug", look: 0, ...fo });

// ---------------- staging ----------------
export const STAGE: Record<number, StageFn> = {
  // 1 Germany's biggest gun   (low 3/4 front: the gun fires, fireball + smoke; three gunners in front flinch)
  1: (c) => {
    blast(c, 1, FIRE()[0]);
    [[12.2, 0, -33.4], [14.3, 0, -34.6], [10.6, 0, -35.4]].forEach((p, i) => who(c, 3 + i, GER(i), `g${i}`, p as V3, { expr: i === 1 ? "dazed" : "shock", look: -0.4 + 0.3 * i, dy: hop(c.t, 0.05 + 0.08 * i, 0.12, 0.25), lean: -0.06 }));
  },
  // 2 weighed thirteen hundred and fifty tons,   (side view down the whole gun, smoke drifting, gunners tiny on the walkway)
  2: (c) => { blast(c, 2, FIRE()[0]); for (let i = 0; i < 3; i++) who(c, 6 + i, GER(i + 2), `gw${i}`, GL(-14 + 8 * i, 4.05, 3.7), { expr: "neutral", look: 0.5, mode: "stroll", phase: c.t * 0.8 + i }); },
  // 3 and it took four thousand men   (high wide: work gangs along the crane tracks, cranes, the gun in the middle)
  3: (c) => { gangs(c); },
  // 4 to get it ready to fire.   (two gunners by the bogies, fingers ready, the officer raises his arm)
  4: (c) => {
    officer(c, [5.5, 0, 3.4], { expr: c.t > A(0, "fire") - 0.3 ? "stern" : "neutral", look: -0.4, prop: c.t > A(0, "ready") ? P("point") : null });
    who(c, 3, GER(0), "g0", [4.4, 0, 4.6], { expr: "nervous", look: 0.3 }); who(c, 4, GER(1), "g1", [5.4, 0, 5.7], { expr: "nervous", look: 0.4 });
    sweat(c, [4.62, 1.55, 4.7]);
  },
  // 5 They called it Heavy Gustav,   (close-up: the name plate; a hand polishes it)
  5: () => {},
  // 6 and it was finished in nineteen forty-one.   (the Krupp engineer beside his crate KRUPP 1941, very pleased)
  6: (c) => { engineer(c, [CRATEP[0] - 0.4, 0, CRATEP[2] + 1.2], { expr: c.t > A(1, "nineteen") ? "smug" : "smile_closed", look: 0.3, prop: P("book") }); },
  // 7 It stood four storeys tall,   (from the ground: the gun towers over one gunner)
  7: (c) => { who(c, 3, GER(0), "g0", [4.8, 0, -6], { expr: "awe", look: -0.6 }); },
  // 8 and every shell was taller than two men.   (the shell on its trolley; one gunner on another's shoulders, still shorter)
  8: (c) => {
    who(c, 4, GER(1), "g1", [SHELLP[0] + 1.05, 0, SHELLP[2] + 0.2], { expr: "pained", look: 0.2, prop: P("handsUp") });
    who(c, 5, GER(3), "g3", [SHELLP[0] + 1.05, 1.02, SHELLP[2] + 0.22], { expr: c.t > A(2, "two") ? "nervous" : "neutral", look: -0.5 }, 1);
  },
  // 9 It couldn't turn,   (three gunners shove the side of the carriage; nothing moves)
  9: (c) => { for (let i = 0; i < 3; i++) who(c, 6 + i, GER(i + 4), `p${i}`, [3.55, 0, 6 - 1.3 * i], { expr: i === 1 ? "pained" : "nervous", look: -0.8, prop: P("handsUp"), lean: -0.18 + 0.02 * Math.sin(c.t * 9 + i) }); sweat(c, [4.25, 1.6, 4.7]); },
  // 10 so to aim it, they laid curved railway tracks   (high: a gang lays a tight curve of track; the gun beyond)
  10: (c) => { spurGang(c); },
  // 11 and rolled the whole gun.   (the gun slides along its curve, the shunters puffing behind; gunners stroll beside)
  11: (c) => { for (const z of [-TRK, TRK]) wisp(c, (() => { const th = gunTh(c.t, 11), p = arcPt(GR, 0, GR, th); return [p[0] + z, 4, p[2] + 26.5] as V3; })(), 1.4, 0.8); for (let i = 0; i < 3; i++) who(c, 6 + i, GER(i + 6), `r${i}`, [6.8 + 0.6 * i, 0, 2 - 4 * i + 1.6 * (c.t - T0s(11))], { mode: "stroll", phase: c.t * 1.1 + i * 0.3, expr: i === 1 ? "whistle" : "neutral", look: -0.4 }); },
  // 12 At Sevastopol,   (white flash -> the bay at sunset: a Soviet lookout on the fort wall raises binoculars)
  12: (c) => { who(c, 40, SOV, "sov", LOOKP, { expr: c.t > T0s(12) + 0.8 ? "nervous" : "neutral", look: 0.2 }); if (c.t > T0s(12) + 0.6) card(c, "bino", 400, 220, fxBino, [LOOKP[0], LOOKP[1] + 1.47, LOOKP[2] + 0.12], 0.26, 0.143); },
  // 13 it fired forty-seven shells,   (from behind the camp: the gun fires again)
  13: (c) => { blast(c, 13, FIRE()[1], 1.2); who(c, 3, GER(0), "g0", [7.4, 0, 24], { expr: "shock", look: -0.6, dy: hop(c.t, FIRE()[1], 0.1, 0.25) }); },
  // 14 and destroyed an ammunition store thirty metres under the sea.   (cutaway: the shell drops through water and rock; the store blows)
  14: (c) => {
    const tb = A(4, "destroyed") + 0.35, u = c.t - tb;
    if (u < 0) { const y = 2 - 32 * smooth(clamp01((c.t - tb + 0.6) / 0.6)); card(c, "shellC", 200, 600, (pen) => { pen.poly([[100, 20], [150, 140], [150, 560], [50, 560], [50, 140]], "#2e3230", 10); pen.poly([[50, 470], [150, 470], [150, 500], [50, 500]], "#b8743c", 6); }, [STORE[0], y, 1], 1.1, 3.3); }
    else if (u < 1.4) { const k = q(u / 1.4, 24); card(c, `boom${k}`, 800, 800, (pen) => fxBoom(pen, k), [STORE[0], STORE[1] + 2, 1], 24, 24); }
    if (u > 0.3) for (let i = 0; i < 4; i++) { const a = u - 0.3 - 0.15 * i; if (a < 0 || a > 3) continue; const k = q(a / 3, 24); card(c, `smk${k}`, 300, 300, (pen) => fxSmoke(pen, k, [120, 110, 104]), [STORE[0] - 6 + 4 * i, STORE[1] + 4 + 3 * a, 1.2], 8 + 4 * a, 8 + 4 * a); }
    if (u > 0.4 && u < 2.6) { const k = q((u - 0.4) / 2.2, 20); card(c, `spl${k}`, 300, 300, (pen) => fxSmoke(pen, k, [236, 246, 250]), [BOAT[0] + 4, 1.5 + 4 * (u - 0.4), BOAT[2] + 2], 10, 12); }
  },
  // 15 Then its barrel wore out.   (the muzzle: a feeble puff, the barrel sags a few degrees)
  15: (c) => { const m = muzzle(c.t, 15, 0.3); const u = c.t - T0s(15) - 0.4; if (u > 0 && u < 1.6) { const k = q(u / 1.6, 16); card(c, `smk${k}`, 300, 300, (pen) => fxSmoke(pen, k), [m[0] + 0.2, m[1] + 0.3 + 0.5 * u, m[2] - 0.6], 0.9 + 0.6 * u, 0.9 + 0.6 * u); } },
  // 16 Which was fine, because it was built for one job:   (officer shrugs at the staff table; the engineer raises a finger)
  16: (c) => { officer(c, [TBL[0] - 0.55, 0, TBL[2] - 0.85], { expr: c.t > LS(6) + 0.3 ? "smug" : "neutral", look: 0.3, prop: c.t > LS(6) + 0.2 && c.t < A(6, "because") + 0.2 ? P("shrug") : null }); engineer(c, [TBL[0] + 0.65, 0, TBL[2] - 0.8], { expr: c.t > A(6, "one") - 0.1 ? "smug" : "neutral", look: -0.3, prop: c.t > A(6, "one") - 0.2 ? P("point") : null }); },
  // 17 smashing France's Maginot Line.   (map close-up: the hand thumps the red line of forts)
  17: () => {},
  // 18 But France had surrendered the year before.   (a newspaper slaps onto the map: FRANCE SURRENDERS, June 1940)
  18: () => {},
  // 19 Germany had simply driven around it.   (map close-up: the toy tank rolls north through Belgium, around the line)
  19: () => {},
  // 20 (silence)   (the officer and the engineer stare; the giant gun behind them)
  20: (c) => { officer(c, [TBL[0] - 0.55, 0, TBL[2] - 0.85], { expr: "neutral", look: 0 }); engineer(c, [TBL[0] + 0.65, 0, TBL[2] - 0.8], { expr: c.t > T0s(20) + 0.7 ? "pained" : "neutral", look: c.t > T0s(20) + 0.7 ? -0.6 : 0 }); },
};
void sweat; void qmark; void wisp; void SOV; void GL;
void fxPuff; void fxConfetti; void fxBanner; void fxScore; void quad; void tri; void fxWord; void lidAt; void tier; void person; void fxSay; void fxThink; void fxPlane; void fxX; void fxCal; void fxDoc; void palm; void rng; void rrect; void txt; void TOTAL; void VfxRig; void battle; void forestAir; void featherBurst; void flag; void waveFlags; void word; void banner; void stay; void sayB; void ramp; void puff; void confetti; void beast; void jolt; void table2; void plasterTex; void blockTex; void boardsTex; void bearSide; void dogSide; void atN; void fxZ; void fxNote; void bookcase; void fxHeartFx; void cloudHD; void NOINK; void sub; void room2; void chair; void strawTex; void grime; void lineStart;
export type { BearOpts, DogOpts };
