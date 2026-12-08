// Places and cast of "The Ghost Army" (23rd Headquarters Special Troops, Normandy 1944; 9:16 short, house style).
import * as THREE from "three";
import { VfxRig, battle, forestAir, featherBurst } from "./vfx";
import { Batch, boxGeo, V, lam, M4, plane, hills, beamBetween, palm } from "./props3d";
import { Kit, quad, tri } from "./build";
import { rep, ctex, rng, cloudHD } from "./paint";
import { NOINK } from "./ink";
import { room2, bookcase, table2, chair } from "./decor";
import { fxNote, bearSide, BearOpts, dogSide, DogOpts, fxZ } from "./toon";
import { fxHeartFx, fxQuestion } from "./toon";
import { Pen, SKINS, INK, fxPuff, fxConfetti, Outfit, FrontOpts, fxWord, fxBanner, fxCal, fxSay, fxScore, rrect, txt, fxDoc, fxThink, fxPlane, fxX, fxSmoke, fxBoom } from "./toon";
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


// ---------------- painted textures for this short ----------------
/** Normandy pasture: warm greens, blade strokes, sun-dried patches, tyre-flattened tracks */
export const grassTex = () => ctex("grassG", 1024, 1024, (g, r) => {
  g.fillStyle = "#7a9844"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 80; i++) blot(g, r() * 1024, r() * 1024, U2(r, 60, 240), r() < 0.5 ? "70,96,34" : "196,182,96", U2(r, 0.08, 0.22));
  for (let k = 0; k < 5000; k++) { const x = 1024 * r(), y = 1024 * r(), L = U2(r, 6, 18); g.strokeStyle = ["rgba(60,90,30,0.55)", "rgba(150,170,70,0.5)", "rgba(100,130,46,0.6)"][k % 3]; g.lineWidth = U2(r, 1, 2.2); g.beginPath(); g.moveTo(x, y); g.lineTo(x + U2(r, -3, 3), y - L); g.stroke(); }
  speck(g, r, 1024, 1024, 5000, 0.05);
});
const GRASS = () => lam("grassMG", () => ({ map: rep(grassTex(), 8, 8) }));
/** muddy farm lane */
export const dirtTex = () => ctex("dirtG", 1024, 512, (g, r) => {
  g.fillStyle = "#8a6c4a"; g.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 70; i++) blot(g, r() * 1024, r() * 512, U2(r, 30, 160), r() < 0.6 ? "70,50,30" : "200,170,120", U2(r, 0.08, 0.24));
  for (const y of [150, 360]) for (let k = 0; k < 6; k++) { g.strokeStyle = `rgba(60,40,24,${U2(r, 0.1, 0.25)})`; g.lineWidth = U2(r, 8, 22); g.beginPath(); g.moveTo(0, y + U2(r, -20, 20)); for (let x = 0; x <= 1024; x += 64) g.lineTo(x, y + 10 * Math.sin(x / 120 + k) + U2(r, -6, 6)); g.stroke(); }
  speck(g, r, 1024, 512, 6000, 0.07);
});
/** olive drab with grime and paint wear (decoys painted the same as the real thing) */
const odTex = () => ctex("odG", 1024, 1024, (g, r) => {
  g.fillStyle = "#5f683c"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 90; i++) blot(g, r() * 1024, r() * 1024, U2(r, 40, 220), r() < 0.65 ? "52,50,30" : "170,170,110", U2(r, 0.06, 0.18));
  for (let i = 0; i < 40; i++) { const x = r() * 1024, y0 = r() * 700, gr = g.createLinearGradient(0, y0, 0, y0 + 300); gr.addColorStop(0, "rgba(70,56,34,0.2)"); gr.addColorStop(1, "rgba(70,56,34,0)"); g.fillStyle = gr; g.fillRect(x, y0, U2(r, 10, 40), 300); }
  speck(g, r, 1024, 1024, 9000, 0.06);
});
const OD = () => lam("odM", () => ({ map: rep(odTex(), 0.35, 0.35) }));
const ODB = () => lam("odB", () => ({ map: odTex() }));
const starTex = () => ctex("starG", 256, 256, (g) => {
  g.clearRect(0, 0, 256, 256);
  g.strokeStyle = "rgba(244,240,226,0.95)"; g.lineWidth = 12; g.beginPath(); g.arc(128, 128, 110, 0, 6.3); g.stroke();
  g.fillStyle = "rgba(244,240,226,0.95)"; g.beginPath();
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? 38 : 98; g.lineTo(128 + rr * Math.cos(a), 128 + rr * Math.sin(a)); }
  g.closePath(); g.fill();
});
const STAR = () => lam("starM", () => ({ map: starTex(), transparent: true, depthWrite: false }));
/** road-sign board: two arrows with village names */
const signTexG = () => ctex("signG", 768, 512, (g, r) => {
  g.clearRect(0, 0, 768, 512);
  const arrow = (y: number, right: boolean, s: string) => {
    g.fillStyle = "#efe6cc"; g.beginPath();
    if (right) { g.moveTo(20, y); g.lineTo(640, y); g.lineTo(748, y + 90); g.lineTo(640, y + 180); g.lineTo(20, y + 180); }
    else { g.moveTo(748, y); g.lineTo(128, y); g.lineTo(20, y + 90); g.lineTo(128, y + 180); g.lineTo(748, y + 180); }
    g.closePath(); g.fill(); g.strokeStyle = "#3a2a1c"; g.lineWidth = 10; g.stroke();
    for (let i = 0; i < 10; i++) blot(g, 60 + 640 * r(), y + 180 * r(), U2(r, 20, 70), "120,90,50", 0.12);
    g.fillStyle = "#2a1c14"; g.textAlign = "center"; g.font = "bold 92px Georgia, serif"; g.fillText(s, 384, y + 122);
  };
  arrow(30, true, "ST-LÔ 12"); arrow(290, false, "CARENTAN 8");
});
/** the painter's canvas: a tank in a meadow, loose brushwork */
const paintingTex = () => ctex("paintG", 512, 400, (g, r) => {
  g.fillStyle = "#f4ead2"; g.fillRect(0, 0, 512, 400);
  const sky = g.createLinearGradient(0, 0, 0, 220); sky.addColorStop(0, "#8ab4d8"); sky.addColorStop(1, "#e8d8b0"); g.fillStyle = sky; g.fillRect(20, 20, 472, 220);
  g.fillStyle = "#6a8a40"; g.fillRect(20, 220, 472, 160);
  for (let i = 0; i < 40; i++) blot(g, 20 + 472 * r(), 220 + 160 * r(), U2(r, 10, 40), "60,90,30", 0.3);
  g.fillStyle = "#4e6a34"; for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(30 + 55 * i, 210, 30 + 10 * r(), 0, 6.3); g.fill(); }
  g.fillStyle = "#5c6a3a"; g.fillRect(150, 230, 220, 60); g.fillRect(200, 195, 100, 40); g.fillRect(290, 208, 110, 12);
  g.fillStyle = "#2a2a24"; g.fillRect(140, 285, 240, 26);
  g.fillStyle = "#f2eee0"; g.beginPath(); g.arc(230, 260, 14, 0, 6.3); g.fill();
  g.strokeStyle = "#5a3a20"; g.lineWidth = 16; g.strokeRect(8, 8, 496, 384);
});
/** canvas for tents and truck tilts */
const canvasTex = () => ctex("canvG", 512, 512, (g, r) => {
  g.fillStyle = "#7c7a52"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 40; i++) blot(g, r() * 512, r() * 512, U2(r, 30, 140), r() < 0.6 ? "60,56,34" : "190,186,140", U2(r, 0.06, 0.16));
  for (let y = 0; y < 512; y += 5) { g.fillStyle = `rgba(60,50,30,${U2(r, 0.02, 0.06)})`; g.fillRect(0, y, 512, 2); }
});
const CANV = () => lam("canvM", () => ({ map: canvasTex(), side: THREE.DoubleSide }));

// ---------------- 3D props (local coords: nose / muzzle toward +x, ground y 0) ----------------
/** M4 Sherman (the inflatable decoy looks exactly like it): soft bevelled hull, tracks, turret, 75 mm gun, white stars */
export const sherman = (b: Batch, m: THREE.Matrix4, valve = false) => {
  const T = OD(), Tk = C("#34322c"), Wh = C("#4c5236");
  b.add(boxGeo(V(-2.85, 0.62, -1.12), V(2.3, 1.84, 1.12)), T, m);
  b.add(boxGeo(V(2.3, 0.62, -1.12), V(2.62, 1.45, 1.12)), T, m);
  b.add(boxGeo(V(2.6, 0.62, -1.12), V(2.95, 0.95, 1.12)), T, m);
  b.add(new THREE.BoxGeometry(1.25, 0.2, 2.24).rotateZ(-0.95).translate(2.55, 1.3, 0), T, m);
  b.add(new THREE.BoxGeometry(0.5, 0.2, 2.24).rotateZ(0.7).translate(-2.95, 1.55, 0), T, m);
  for (const sz of [-1, 1]) {
    b.add(boxGeo(V(-2.55, 0.08, sz > 0 ? 1.0 : -1.42), V(2.55, 0.88, sz > 0 ? 1.42 : -1.0)), Tk, m);
    for (const ex of [-2.55, 2.55]) b.add(new THREE.CylinderGeometry(0.4, 0.4, 0.42, 16).rotateX(Math.PI / 2).translate(ex, 0.48, sz * 1.21), Tk, m);
    for (let k = 0; k < 6; k++) b.add(new THREE.CylinderGeometry(0.29, 0.29, 0.1, 16).rotateX(Math.PI / 2).translate(-2.0 + 0.8 * k, 0.36, sz * 1.44), Wh, m);
    b.add(new THREE.CylinderGeometry(0.32, 0.32, 0.1, 10).rotateX(Math.PI / 2).translate(2.6, 0.55, sz * 1.44), Wh, m);
    b.add(boxGeo(V(-2.8, 0.9, sz > 0 ? 0.98 : -1.46), V(2.8, 0.96, sz > 0 ? 1.46 : -0.98)), T, m);
    b.add(new THREE.PlaneGeometry(0.78, 0.78).rotateY(sz > 0 ? 0 : Math.PI).translate(-0.9, 1.3, sz * 1.13), STAR(), m);
  }
  b.add(new THREE.CylinderGeometry(0.9, 1.04, 0.74, 22).translate(-0.3, 2.2, 0), T, m);
  b.add(new THREE.SphereGeometry(0.9, 22, 10, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.34, 1).translate(-0.3, 2.57, 0), T, m);
  b.add(boxGeo(V(0.62, 1.96, -0.4), V(0.98, 2.44, 0.4)), T, m);
  b.add(new THREE.CylinderGeometry(0.075, 0.08, 2.3, 12).rotateZ(Math.PI / 2).translate(2.1, 2.2, 0), T, m);
  b.add(new THREE.TorusGeometry(0.085, 0.03, 6, 12).rotateY(Math.PI / 2).translate(3.25, 2.2, 0), T, m);
  b.add(new THREE.CylinderGeometry(0.3, 0.3, 0.1, 14).translate(-0.6, 2.7, 0.3), Wh, m);
  b.add(new THREE.CylinderGeometry(0.04, 0.04, 0.4, 8).rotateZ(Math.PI / 2).translate(2.62, 1.3, 0.55), Tk, m);
  for (const sz of [-0.85, 0.85]) b.add(new THREE.CylinderGeometry(0.09, 0.09, 0.08, 10).rotateZ(Math.PI / 2).translate(2.8, 1.25, sz), lam("hlG", () => ({ color: "#e8e2c8" })), m);
  b.add(new THREE.PlaneGeometry(0.5, 0.5).translate(-0.3, 2.22, 1.06), STAR(), m);
  if (valve) { // the decoy's inflation valve (close-up)
    b.add(new THREE.CylinderGeometry(0.05, 0.06, 0.14, 12).rotateX(Math.PI / 2).translate(1.55, 1.3, 1.17), C("#2a2622"), m);
    b.add(new THREE.CylinderGeometry(0.08, 0.08, 0.03, 14).rotateX(Math.PI / 2).translate(1.55, 1.3, 1.13), C("#8a7a4a"), m);
    b.add(new THREE.CircleGeometry(0.22, 18).translate(1.55, 1.3, 1.123), lam("patchG", () => ({ color: "#55603a" })), m);
  }
};
/** 2.5-ton GMC cargo truck, cab toward +x, canvas tilt, white star on the door */
const truckG = (b: Batch, m: THREE.Matrix4, tilt = true) => {
  const O = OD(), Tr = C("#1e1e22"), Gl = C("#3a4256");
  b.add(boxGeo(V(-2.2, 0.55, -1.0), V(1.0, 1.25, 1.0)), O, m);
  if (tilt) b.add(new THREE.CylinderGeometry(1.0, 1.0, 3.2, 16, 1, true, -Math.PI / 2, Math.PI).rotateZ(Math.PI / 2).translate(-0.6, 1.25, 0), CANV(), m);
  b.add(boxGeo(V(1.0, 0.55, -0.95), V(2.3, 2.0, 0.95)), O, m);
  b.add(boxGeo(V(2.3, 0.55, -0.85), V(3.0, 1.35, 0.85)), O, m);
  b.add(boxGeo(V(2.28, 1.4, -0.8), V(2.33, 1.9, 0.8)), Gl, m);
  for (const [wx, wz] of [[-1.5, -1.0], [-1.5, 1.0], [-0.6, -1.0], [-0.6, 1.0], [2.2, -1.0], [2.2, 1.0]]) b.add(new THREE.CylinderGeometry(0.46, 0.46, 0.3, 16).rotateX(Math.PI / 2).translate(wx, 0.46, wz), Tr, m);
  for (const sz of [-1, 1]) b.add(new THREE.PlaneGeometry(0.6, 0.6).rotateY(sz > 0 ? 0 : Math.PI).translate(1.65, 1.25, sz * 0.96), STAR(), m);
};
/** towed field gun (57 mm-ish): shield, long barrel toward +x, split trail */
const fieldGun = (b: Batch, m: THREE.Matrix4, col?: string) => {
  const O = col ? C(col) : OD(), Tr = C("#1e1e22");
  for (const sz of [-0.75, 0.75]) { b.add(new THREE.CylinderGeometry(0.48, 0.48, 0.22, 16).rotateX(Math.PI / 2).translate(0, 0.48, sz), Tr, m); b.add(new THREE.CylinderGeometry(0.2, 0.2, 0.24, 10).rotateX(Math.PI / 2).translate(0, 0.48, sz), O, m); }
  b.add(boxGeo(V(0.25, 0.35, -0.85), V(0.31, 1.35, 0.85)), O, m);
  b.add(boxGeo(V(-0.4, 0.75, -0.18), V(0.6, 1.05, 0.18)), O, m);
  b.add(new THREE.CylinderGeometry(0.06, 0.07, 2.4, 12).rotateZ(Math.PI / 2).translate(1.7, 0.92, 0), O, m);
  for (const sz of [-1, 1]) b.add(beamBetween(V(-0.2, 0.6, sz * 0.15), V(-2.2, 0.06, sz * 0.75), 0.06, 6), O, m);
};
/** open Willys jeep, nose toward +x */
const jeepG = (b: Batch, m: THREE.Matrix4) => {
  const Y = OD(), D = C("#22242a");
  b.add(boxGeo(V(-1.6, 0.45, -0.75), V(1.6, 1.0, 0.75)), Y, m);
  b.add(boxGeo(V(0.55, 1.0, -0.75), V(1.6, 1.1, 0.75)), Y, m);
  b.add(boxGeo(V(1.58, 0.5, -0.55), V(1.65, 1.0, 0.55)), C("#3a3a3e"), m);
  b.add(boxGeo(V(0.5, 1.0, -0.72), V(0.55, 1.5, 0.72)), D, m);
  for (const sx of [-1.05, 1.05]) for (const sz of [-0.78, 0.78]) b.add(new THREE.CylinderGeometry(0.4, 0.4, 0.3, 16).rotateX(Math.PI / 2).translate(sx, 0.4, sz), D, m);
  for (const sz of [-1, 1]) b.add(new THREE.PlaneGeometry(0.55, 0.55).rotateY(sz > 0 ? 0 : Math.PI).translate(1.0, 0.78, sz * 0.765), STAR(), m);
  b.add(new THREE.PlaneGeometry(0.6, 0.6).rotateX(-Math.PI / 2).translate(1.05, 1.111, 0), STAR(), m);
};
/** the sonic half-track: cab + tracked rear, a rack of three big loudspeaker horns facing +z (horns built separately, dyn) */
const halftrack = (b: Batch, m: THREE.Matrix4) => {
  const O = OD(), Tk = C("#34322c");
  b.add(boxGeo(V(-2.4, 0.6, -1.0), V(0.9, 1.5, 1.0)), O, m);
  b.add(boxGeo(V(0.9, 0.6, -0.95), V(2.1, 1.9, 0.95)), O, m);
  b.add(boxGeo(V(2.1, 0.55, -0.85), V(2.9, 1.3, 0.85)), O, m);
  b.add(boxGeo(V(2.08, 1.35, -0.8), V(2.13, 1.85, 0.8)), C("#3a4256"), m);
  for (const sz of [-1, 1]) { b.add(boxGeo(V(-2.3, 0.05, sz > 0 ? 0.7 : -1.1), V(-0.2, 0.7, sz > 0 ? 1.1 : -0.7)), Tk, m); b.add(new THREE.CylinderGeometry(0.42, 0.42, 0.3, 16).rotateX(Math.PI / 2).translate(2.3, 0.42, sz * 0.95), Tk, m); }
  b.add(boxGeo(V(-2.2, 1.5, -0.9), V(-0.1, 1.6, 0.9)), O, m);
  for (const x of [-2.0, -0.4]) b.add(boxGeo(V(x - 0.06, 1.6, -0.06), V(x + 0.06, 2.6, 0.06)), Tk, m);
  b.add(boxGeo(V(-2.2, 2.55, -0.08), V(-0.2, 2.65, 0.08)), Tk, m);
  b.add(boxGeo(V(-1.9, 1.6, -0.7), V(-1.1, 2.0, -0.1)), C("#3e3a30"), m); // amplifier rack
  for (const sz of [-1, 1]) b.add(new THREE.PlaneGeometry(0.6, 0.6).rotateY(sz > 0 ? 0 : Math.PI).translate(1.5, 1.2, sz * 0.96), STAR(), m);
};
const hornsGroup = () => {
  const g = new THREE.Group(), b = new Batch(), O = C("#4e5434"), Dk = C("#141414");
  for (let k = 0; k < 3; k++) {
    const x = -1.9 + 0.8 * k, y = k === 1 ? 3.15 : 2.95;
    b.add(new THREE.CylinderGeometry(0.42, 0.12, 0.8, 20, 1, true).rotateX(Math.PI / 2).translate(x, y, 0.4), lam("hornG", () => ({ color: "#4e5434", side: THREE.DoubleSide })));
    b.add(new THREE.CircleGeometry(0.12, 12).translate(x, y, 0.02), Dk);
    b.add(new THREE.TorusGeometry(0.42, 0.03, 6, 20).translate(x, y, 0.8), O);
  }
  b.build(g); return g;
};
/** petrol air compressor on a two-wheel trailer (engine end toward +x) */
const compressor = (b: Batch, m: THREE.Matrix4) => {
  const O = OD(), Dk = C("#2a2826"), Rd = C("#8a3a2a");
  b.add(boxGeo(V(-0.7, 0.45, -0.45), V(0.7, 0.55, 0.45)), Dk, m);
  b.add(new THREE.CylinderGeometry(0.3, 0.3, 1.2, 18).rotateZ(Math.PI / 2).translate(-0.1, 0.86, 0), O, m);
  b.add(boxGeo(V(0.15, 0.55, -0.3), V(0.68, 1.15, 0.3)), Rd, m);
  b.add(new THREE.CylinderGeometry(0.045, 0.045, 0.5, 8).translate(0.5, 1.4, 0.15), Dk, m);
  for (const sz of [-0.52, 0.52]) b.add(new THREE.CylinderGeometry(0.3, 0.3, 0.14, 14).rotateX(Math.PI / 2).translate(-0.1, 0.3, sz), Dk, m);
  b.add(beamBetween(V(-0.7, 0.5, 0), V(-1.5, 0.12, 0), 0.04), Dk, m);
  b.add(new THREE.CylinderGeometry(0.1, 0.1, 0.04, 14).rotateX(Math.PI / 2).translate(0.2, 0.95, 0.31), C("#e8e2c8"), m); // gauge
};
/** a bicycle, front toward +x, with a baguette in the basket */
export const bike = (b: Batch, m: THREE.Matrix4, col = "#2a4a3a") => {
  const F = C(col), Dk = C("#1a1a1c"), Bs = C("#a07a40");
  for (const x of [-0.52, 0.52]) { b.add(new THREE.TorusGeometry(0.33, 0.028, 6, 26).translate(x, 0.35, 0), Dk, m); b.add(new THREE.CylinderGeometry(0.02, 0.02, 0.06, 6).rotateX(Math.PI / 2).translate(x, 0.35, 0), Dk, m); }
  const P = (x: number, y: number) => V(x, y, 0);
  for (const [a, c] of [[P(-0.52, 0.35), P(-0.12, 0.92)], [P(-0.12, 0.92), P(0.38, 0.9)], [P(0.38, 0.9), P(0.0, 0.38)], [P(0.0, 0.38), P(-0.52, 0.35)], [P(-0.12, 0.92), P(0.0, 0.38)], [P(0.38, 0.9), P(0.52, 0.35)]] as [THREE.Vector3, THREE.Vector3][]) b.add(beamBetween(a, c, 0.022, 6), F, m);
  b.add(beamBetween(P(0.38, 0.9), P(0.36, 1.06), 0.02, 6), F, m);
  b.add(beamBetween(V(0.33, 1.06, -0.26), V(0.33, 1.06, 0.26), 0.018, 6), Dk, m);
  b.add(beamBetween(P(-0.12, 0.92), P(-0.14, 1.0), 0.02, 6), F, m);
  b.add(new THREE.SphereGeometry(0.11, 10, 6).scale(1.2, 0.35, 0.8).translate(-0.15, 1.02, 0), Dk, m);
  b.add(boxGeo(V(0.46, 0.9, -0.16), V(0.76, 1.08, 0.16)), Bs, m);
  b.add(new THREE.CapsuleGeometry(0.035, 0.5, 4, 8).rotateZ(1.1).translate(0.6, 1.16, 0.05), C("#d8a050"), m);
};
/** wooden easel with the painting toward +z */
const easel = (b: Batch, m: THREE.Matrix4) => {
  const Wd = W_("easel", "#8a6038");
  b.add(beamBetween(V(-0.35, 0, 0.15), V(0, 1.75, 0), 0.02), Wd, m); b.add(beamBetween(V(0.35, 0, 0.15), V(0, 1.75, 0), 0.02), Wd, m); b.add(beamBetween(V(0, 0, -0.45), V(0, 1.7, -0.02), 0.02), Wd, m);
  b.add(boxGeo(V(-0.4, 0.86, 0.04), V(0.4, 0.9, 0.14)), Wd, m);
  b.add(boxGeo(V(-0.36, 0.9, 0.06), V(0.36, 1.48, 0.09)), C("#e8dcc0"), m);
  b.add(new THREE.PlaneGeometry(0.7, 0.55).translate(0, 1.19, 0.095), lam("paintM", () => ({ map: paintingTex() })), m);
};
/** squad tent: olive canvas box + pyramid roof */
const tentG = (b: Batch, x: number, z: number, s = 1, ry = 0) => {
  const m = M4(x, 0, z, ry, s);
  b.add(new THREE.BoxGeometry(4, 1.3, 4).translate(0, 0.65, 0), CANV(), m);
  b.add(new THREE.ConeGeometry(2.9, 2.1, 4, 1).rotateY(Math.PI / 4).translate(0, 2.35, 0), CANV(), m);
  b.add(boxGeo(V(-0.55, 0, 1.99), V(0.55, 1.3, 2.02)), C("#2a2a1a"), m);
};
/** Normandy bocage: an earth bank topped with a thick hedge of painted clumps, from (x0,z0) to (x1,z1) */
const hedge = (b: Batch, x0: number, z0: number, x1: number, z1: number, h = 2.2, seed = 0, bank = 0.7) => {
  const L = Math.hypot(x1 - x0, z1 - z0), a = Math.atan2(z1 - z0, x1 - x0), rs = Math.min(1, h / 2.2), n = Math.ceil(L / (0.9 * rs));
  if (bank > 0) b.add(new THREE.CylinderGeometry(0.9, 0.9, L, 10, 1).rotateZ(Math.PI / 2).scale(1, bank / 0.9, 1).rotateY(-a).translate((x0 + x1) / 2, 0, (z0 + z1) / 2), lam("bankG", () => ({ color: "#7a6a44" })));
  for (let i = 0; i <= n; i++) {
    const u = i / n, x = x0 + (x1 - x0) * u, z = z0 + (z1 - z0) * u, k = (i + seed) % 3, r = (0.7 + 0.35 * hh(i + seed, 3)) * rs;
    b.add(new THREE.SphereGeometry(r, 9, 7).scale(1, 1.1, 0.9).translate(x + 0.2 * hh(i, 4), bank + h * (0.35 + 0.25 * hh(i + seed, 5)), z + 0.25 * (hh(i, 6) - 0.5)), lam("hedge" + k, () => ({ color: ["#4a6e30", "#58803a", "#3e5e2a"][k] })));
    if (h > 1.5 && hh(i + seed, 8) > 0.82) tree(b, x, z, 6 + 3 * hh(i, 9), i + seed);
  }
};
/** a deciduous tree: bark trunk, clumps of painted foliage */
export const tree = (b: Batch, x: number, z: number, H: number, seed: number) => {
  b.add(new THREE.CylinderGeometry(0.09 * H / 5, 0.16 * H / 5, H * 0.55, 8).translate(x, H * 0.275, z), W_("barkG", "#5a4028"));
  for (let k = 0; k < 7; k++) {
    const a = seed * 1.7 + k * 0.9, rr = H * (0.13 + 0.06 * hh(seed + k, 1)), d = k ? H * 0.16 : 0;
    b.add(new THREE.SphereGeometry(rr, 10, 8).translate(x + d * Math.cos(a), H * (0.62 + 0.12 * hh(seed + k, 2)) + (k ? 0 : H * 0.08), z + d * Math.sin(a)),
      lam("leafG" + ((k + seed) % 3), () => ({ color: ["#4e7a34", "#5e8a3c", "#44692e"][(k + seed) % 3] })));
  }
};
/** village church far off: stone nave + spire */
const church = (b: Batch, x: number, z: number, s = 1) => {
  const m = M4(x, 0, z, 0.3, s), St = lam("stoneG", () => ({ color: "#c8b898" })), Rf = lam("slateG", () => ({ color: "#5a5a66" }));
  b.add(boxGeo(V(-5, 0, -2.5), V(5, 6, 2.5)), St, m);
  b.add(new THREE.CylinderGeometry(0.01, 3.6, 3, 4, 1).rotateY(Math.PI / 4).scale(1.4, 1, 0.7).translate(0, 7.5, 0), Rf, m);
  b.add(boxGeo(V(4, 0, -1.6), V(7.2, 11, 1.6)), St, m);
  b.add(new THREE.ConeGeometry(2.3, 7, 4).rotateY(Math.PI / 4).translate(5.6, 14.5, 0), Rf, m);
};
/** a group in world space whose local origin sits at p (for props that move / squash / inflate) */
const grp = (s: SetBuild, key: string, p: V3, ry: number, fill: (b: Batch) => void) => {
  const g = new THREE.Group(), b = new Batch(); fill(b); b.build(g); g.position.set(p[0], p[1], p[2]); g.rotation.y = ry; s.root.add(g); s.dyn[key] = g; return g;
};
const I4 = new THREE.Matrix4();

// ---------------- builders ----------------
// FIELD (the Ghost Army's decoy park in the Norman bocage). Day: the held tank TANK0, the Frenchmen FR with bikes on the lane,
// the guard GUARD, the signpost SIGNP, the artists' camp around EASEL. Night corner (x ~17-31): the compressor COMP, the
// inflating tank / truck / gun INFT / INFK / INFG, the sonic half-track SPK with its horns.
export const TANK0: V3 = [0, 0, -1.6], FR: V3[] = [[-1.55, 0, 3.3], [-0.8, 0, 3.75]], GUARD: V3 = [0.85, 0, 2.9], SIGNP: V3 = [2.4, 0, 4.4];
export const EASEL: V3 = [-6.6, 0, 1.0], PAINTER: V3 = [-7.15, 0, 1.25];
export const COMP: V3 = [18.4, 0, 0.6], INFT: V3 = [20.6, 0, -1.6], INFK: V3 = [24.8, 0, -3.6], INFG: V3 = [17.2, 0, -3.0], SPK: V3 = [30, 0, -0.6];
const DECOYS: [number, number, number][] = [[-5.5, -9, 0.4], [6.5, -8.5, -0.3], [1.0, -14, 0.1], [-12, -12.5, 0.2], [12.5, -13, -0.4], [-1, -22, 0.2], [9, -21, -0.2]];
const field = (s: SetBuild) => {
  const { b } = s;
  b.add(plane(-120, 140, -140, 40, 1, 0), GRASS());
  b.add(plane(-80, 100, 4.0, 5.6, 1, 0.006), lam("laneG", () => ({ map: rep(dirtTex(), 40, 1) })));
  // bocage: hedges round the field, more fields beyond
  hedge(b, -26, -18, 38, -18, 2.4, 1); hedge(b, -26, 24, 38, 24, 2.0, 2); hedge(b, -26, -18, -26, 24, 2.2, 3); hedge(b, 38, -18, 38, 24, 2.2, 4);
  hedge(b, -60, -38, 60, -36, 2.6, 5, 0.5); hedge(b, -40, -60, 70, -58, 2.6, 6, 0.5);
  for (let k = 0; k < 12; k++) b.add(new THREE.SphereGeometry(1, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2).scale(14 + 10 * hh(k, 1), 3 + 4 * hh(k, 2), 8 + 6 * hh(k, 3)).translate(-90 + 180 * hh(k, 4), 0, -80 - 30 * hh(k, 5)), lam("hillG" + (k % 2), () => ({ color: k % 2 ? "#6a8a40" : "#7a9848" })));
  church(b, -34, -70, 1.2);
  // decoy park: tanks, trucks, guns in rows along the hedges
  for (const [x, z, ry] of DECOYS) sherman(b, M4(x, 0, z, ry));
  truckG(b, M4(10.5, 0, -4.2, -0.9)); truckG(b, M4(-15, 0, -6, 0.5)); fieldGun(b, M4(-4.2, 0, -4.8, 2.4)); fieldGun(b, M4(13.5, 0, -8, 1.2));
  // artists' camp
  tentG(b, -11, -3.2, 1, 0.2); tentG(b, -5.8, -4.8, 0.9, -0.1);
  easel(b, M4(EASEL[0], 0, EASEL[2], 0.25));
  stool(b, -8.4, 0.6); plankTable(b, -9.2, -0.4, 1.4, 0.7, 0.76);
  for (let k = 0; k < 4; k++) b.add(new THREE.CylinderGeometry(0.05, 0.05, 0.14, 10).translate(-9.6 + 0.25 * k, 0.83, -0.35), C(["#c84a3a", "#e8b84a", "#4a7ab0", "#f2eee0"][k]));
  // the lane: bikes, signpost
  bike(b, M4(FR[0][0] + 0.15, 0, FR[0][2] + 0.45, 0.25), "#2a4a3a"); bike(b, M4(FR[1][0] + 0.2, 0, FR[1][2] + 0.42, -0.15), "#6a2a24");
  b.add(boxGeo(V(SIGNP[0] - 0.06, 0, SIGNP[2] - 0.06), V(SIGNP[0] + 0.06, 2.3, SIGNP[2] + 0.06)), W_("postG", "#6a4a2a"));
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.8), new THREE.MeshLambertMaterial({ map: signTexG(), transparent: true, side: THREE.DoubleSide })); sg.position.set(SIGNP[0], 1.85, SIGNP[2] + 0.07); sg.rotation.y = -0.25; s.root.add(sg);
  // moving / squashing / inflating props
  grp(s, "tank", TANK0, 0.5, (bb) => sherman(bb, I4, true));
  grp(s, "jeep", [0, 0, 0], 0, (bb) => jeepG(bb, I4));
  grp(s, "inflT", INFT, 0.35, (bb) => sherman(bb, I4));
  grp(s, "inflK", INFK, -0.4, (bb) => truckG(bb, I4));
  grp(s, "inflG", INFG, 0.7, (bb) => fieldGun(bb, I4));
  const comp = grp(s, "comp", COMP, -0.3, (bb) => compressor(bb, I4)); void comp;
  // hose from the compressor to the tank's valve
  const hp = [V(COMP[0] + 0.1, 0.9, COMP[2] + 0.3), V(COMP[0] + 0.8, 0.05, COMP[2] + 0.4), V(INFT[0] - 0.6, 0.05, INFT[2] + 1.8), V(INFT[0] + 0.2, 0.4, INFT[2] + 1.35)];
  b.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(hp), 40, 0.045, 8), C("#1e1c1a"));
  halftrack(b, M4(SPK[0], 0, SPK[2], 0));
  const hn = hornsGroup(); hn.position.set(SPK[0], 0, SPK[2]); s.root.add(hn); s.dyn.horns = hn;
  for (const [x, z, ry] of [[27, -9, 0.3], [35, -7, -0.2]] as [number, number, number][]) sherman(b, M4(x, 0, z, ry));
  const h = handMesh(); h.visible = false; s.root.add(h); s.dyn.hand = h;
};
// GERMAN (across the valley, night): a hedge bank OBS line at z 0, the observer OBS behind it, a field gun GGUN with its crew.
export const OBS: V3 = [0.2, 0, -0.55], GGUN: V3 = [-1.6, 0, -3.4];
const german = (s: SetBuild) => {
  const { b } = s;
  b.add(plane(-120, 120, -140, 40, 1, 0), GRASS());
  hedge(b, -12, 0.35, 12, 0.35, 0.55, 11, 0.55);
  hedge(b, -40, -14, 40, -14, 2.4, 12); hedge(b, -60, -40, 60, -40, 2.6, 13, 0.5);
  for (let k = 0; k < 8; k++) tree(b, -16 + 5 * k + 1.5 * hh(k, 1), -9 - 3 * hh(k, 2), 6 + 2 * hh(k, 3), k + 20);
  // ruined farm wall
  const St = lam("stoneG", () => ({ color: "#c8b898" }));
  b.add(boxGeo(V(-7, 0, -7.3), V(-2.5, 2.6, -6.8)), St); b.add(boxGeo(V(-7, 0, -7.3), V(-6.5, 4.2, -3.5)), St); b.add(boxGeo(V(-4.2, 2.6, -7.3), V(-2.5, 3.4, -6.8)), St);
  grp(s, "ggun", GGUN, -1.05, (bb) => fieldGun(bb, I4, "#5e6658"));
  sandbags(b, GGUN[0] - 1.4, GGUN[2] + 1.6, GGUN[0] + 1.6, GGUN[2] + 1.5);
  const h = handMesh(); h.visible = false; s.root.add(h); s.dyn.hand = h;
};
/** a low wall of sandbags (capsules) from x0 to x1 */
export const sandbags = (b: Batch, x0: number, z0: number, x1: number, z1: number, rows = 2) => {
  const S = lam("sandbagG", () => ({ color: "#b9a676" })), S2 = lam("sandbagG2", () => ({ color: "#a9966a" }));
  for (let r = 0; r < rows; r++) for (let x = x0 + (r % 2) * 0.3; x < x1; x += 0.62) {
    const z = z0 + (z1 - z0) * ((x - x0) / (x1 - x0));
    b.add(new THREE.CapsuleGeometry(0.15, 0.32, 4, 10).rotateZ(Math.PI / 2).scale(1, 0.75, 1), (Math.round(x * 3) + r) % 2 ? S : S2, M4(x + 0.3, 0.12 + r * 0.22, z));
  }
};
export const BUILD: Record<SetId, (s: SetBuild) => void> = { field, german };

// ---------------- dynamic objects per shot ----------------
const T0s = (id: number) => SHOTS[id - 1].a / FPS;
/** the held tank: height of its track bottoms and its heading */
export const LIFT = 1.5;
export const tankRy = (t: number) => 0.62 + 0.09 * t;
const held = (id: number) => id <= 9 || id >= 19;
/** squash-and-wobble after a poke / landing at t0 */
const wob = (t: number, t0: number, a = 0.07) => { const u = t - t0; return u < 0 ? 0 : a * Math.exp(-u * 4) * Math.sin(u * 22); };
/** inflation 0..1 starting at t0 over d seconds, with an overshoot */
const infl = (t: number, t0: number, d = 1.4) => { const u = (t - t0) / d; if (u <= 0) return 0; if (u >= 1) return 1 + 0.04 * Math.exp(-(u - 1) * 6) * Math.sin((u - 1) * 18); return smooth(u) * (1 + 0.06 * Math.sin(u * 14)); };
const inflScale = (g: THREE.Object3D, k: number) => { const y = 0.1 + 0.9 * k; g.scale.set(1 + 0.06 * (1 - k), Math.max(0.08, y), 1 + 0.06 * (1 - k)); };
export const POKE = () => A(2, "rubber") - 0.25;
export const POSE: Partial<Record<SetId, (s: SetBuild, t: number, id: number) => void>> = {
  field: (s, t, id) => {
    const tk = s.dyn.tank, hd = held(id);
    tk.position.set(TANK0[0], hd ? LIFT + 0.03 * Math.sin(t * 2.1) : 0, TANK0[2]);
    tk.rotation.y = hd && id !== 6 ? tankRy(t) : 0.5; tk.rotation.z = hd ? 0.02 * Math.sin(t * 1.7) : 0;
    const w = id === 6 ? wob(t, POKE()) : 0; tk.scale.set(1 - 0.5 * w, 1 + w, 1 - 0.5 * w);
    const hand = s.dyn.hand; hand.visible = id === 6;
    if (id === 6) { // the hand pokes the flank next to the valve (tank local (1.1, 1.25, 1.19))
      const u = smooth((t - POKE() + 0.35) / 0.3) - 0.6 * smooth((t - POKE() - 0.35) / 0.4), a = 0.5, ca = Math.cos(a), sa = Math.sin(a);
      const lx = 1.05, lz = 1.32 + 0.55 * (1 - u);
      hand.position.set(TANK0[0] + lx * ca + lz * sa, LIFT + 1.22, TANK0[2] - lx * sa + lz * ca); hand.rotation.set(0, -1.45, 0.2);
    }
    const jp = s.dyn.jeep; jp.visible = id === 7;
    if (id === 7) { const x = 2.6 - 0.75 * (t - T0s(7)); jp.position.set(x, 1.62 + 0.04 * Math.abs(Math.sin(t * 6)), 1.0); jp.rotation.set(0, Math.PI, 0.03 * Math.sin(t * 6)); }
    // night corner: inflation (shots 11-12), deflation (shot 18)
    const kT = id < 11 ? 0 : id === 11 ? infl(t, T0s(11) + 0.15, 1.5) : 1;
    inflScale(s.dyn.inflT, kT);
    if (id === 18) { const d = smooth((t - T0s(18) - 0.3) / 1.3); s.dyn.inflT.scale.set(1 + 0.05 * d, 1 - 0.42 * d, 1 + 0.04 * d); s.dyn.inflT.rotation.z = 0.08 * d; s.dyn.inflT.children.forEach((c) => (c.rotation.x = 0)); }
    else s.dyn.inflT.rotation.z = 0;
    inflScale(s.dyn.inflK, id < 12 ? 0 : id === 12 ? infl(t, T0s(12) + 0.1, 1.2) : 1);
    inflScale(s.dyn.inflG, id < 12 ? 0 : id === 12 ? infl(t, A(5, "cannons") - 0.1, 1.0) : 1);
    const run = id >= 10 && id <= 12; s.dyn.comp.position.y = run ? 0.012 * Math.sin(t * 60) : 0; s.dyn.comp.rotation.z = run ? 0.008 * Math.sin(t * 47) : 0;
    const hz = id >= 13 && id <= 15 ? 1 + 0.035 * Math.abs(Math.sin(t * 31)) : 1; s.dyn.horns.scale.set(1, 1, hz);
  },
  german: (s, t, id) => { s.dyn.hand.visible = false; const g = s.dyn.ggun; g.rotation.z = id === 17 ? 0.0 : 0; g.rotation.y = -1.05 + (id === 17 ? 0.25 * smooth((t - T0s(17) - 0.2) / 1.0) : 0); },
};

// ---------------- 2D cards ----------------
const sweat = (c: Ctx, p: V3) => { const u = (c.t * 1.4) % 1; card(c, "drop", 200, 300, (pen) => { pen.poly([[100, 30], [150, 190], [100, 260], [50, 190]], "#9ad4f4", 10); pen.ell(85, 170, 12, 22, "#e8f6ff", 0); }, [p[0], p[1] - 0.12 * u, p[2]], 0.08, 0.12); };
/** binoculars held to the eyes (front view), 400 x 220 */
const fxBino = (p: Pen) => { for (const x of [120, 280]) { p.ell(x, 120, 82, 82, "#2a2a2c", 10); p.ell(x, 120, 50, 50, "#5a7aa0", 6); p.ell(x - 14, 106, 14, 14, "#c8e0f4", 0); } p.poly([[180, 90], [220, 90], [220, 150], [180, 150]], "#2a2a2c", 8); };
/** sound rings: arcs spreading from the left edge, k 0..1, warm cream */
const fxRings = (p: Pen, k: number, alpha = 1) => {
  for (let i = 0; i < 4; i++) { const u = (i / 4 + k) % 1, r = 60 + 420 * u, a = (alpha * (1 - u)).toFixed(2); p.arc(300, 300, r, r, 0, 360, 22, `rgba(40,30,50,${(0.6 * Number(a)).toFixed(2)})`); p.arc(300, 300, r, r, 0, 360, 12, `rgba(255,236,190,${a})`); }
};
const rings = (c: Ctx, p: V3, w: number, hz = 1.2, alpha = 1) => { const k = q((c.t * hz) % 1, 24); card(c, `rings${k}${alpha}`, 600, 600, (pen) => fxRings(pen, k, alpha), p, w, w, { soft: false } as Partial<Stage["fx"][number]>); };
const qmark = (c: Ctx, at0: number, p: V3, w = 0.22) => { if (!after(c.t, at0)) return; const k = pop(c.t, at0); card(c, "qm", 300, 400, (pen) => fxQuestion(pen), [p[0], p[1] + 0.03 * Math.sin(c.t * 4), p[2]], w * k, w * 1.33 * k); };
const puffs = (c: Ctx, p: V3, hz = 2.2, size = 0.45) => { for (let i = 0; i < 3; i++) { const u = (c.t * hz + i / 3) % 1, k = q(u, 16); card(c, `puff${k}`, 300, 300, (pen) => fxPuff(pen, k), [p[0] + 0.15 * u, p[1] + 0.5 * u, p[2]], size * (0.6 + 0.8 * u), size * (0.6 + 0.8 * u)); } };

// ---------------- cast ----------------
const GI = (v: number, rifle = false): Outfit => ({ jacket: v % 2 ? "#6b6a48" : "#74704c", pants: "#6e6650", boots: "#5a3c26", hat: "m1", hatCol: v % 3 ? "#5c6440" : "#56603c", belt: "#8a8058", buttons: "#4a4a3a", skin: SKINS[v % 4], moustache: v % 4 === 1 ? "#4a3426" : undefined, rifle } as Outfit);
const ART = (v: number): Outfit => ({ ...GI(v), hat: v % 2 ? "cap" : "m1", cap: "#6b6a48" } as Outfit);
const FR1: Outfit = { jacket: "#3a5a8a", pants: "#4a4a52", boots: "#3a2a1e", hat: "beret", hatCol: "#24242c", moustache: "#3a2a1e", skin: SKINS[1], buttons: "#d8d0c0" } as Outfit;
const FR2: Outfit = { jacket: "#8a5a3a", pants: "#3a3e50", boots: "#2a1e16", hat: "beret", hatCol: "#2e2a34", skin: SKINS[0], build: "stout", buttons: "#d8d0c0" } as Outfit;
const GER = (v: number): Outfit => ({ jacket: "#6a7262", pants: "#5a6052", boots: "#1e1e1e", hat: "stahl", belt: "#2a2a24", buttons: "#9a9a8a", skin: SKINS[(v + 2) % 4] } as Outfit);
const who = (c: Ctx, i: number, o: Outfit, key: string, p: V3, fo: FrontOpts & Act = {}, scale = 1) => pose(c, i, o, key, p[0], p[2], { mode: "stand", expr: "neutral", look: 0, ...fo }, scale);
const P = (x: FrontOpts["prop"]) => x;
/** the four GIs under the held tank, at its corners (local (+-1.95, +-1.62)) */
const lifters = (c: Ctx, expr: FrontOpts["expr"] = "whistle", only?: number[]) => {
  const ry = tankRy(c.t), ca = Math.cos(ry), sa = Math.sin(ry);
  [[1.95, 1.62], [-1.95, 1.62], [1.95, -1.62], [-1.95, -1.62]].forEach(([lx, lz], i) => {
    if (only && !only.includes(i)) return;
    const x = TANK0[0] + lx * ca + lz * sa, z = TANK0[2] - lx * sa + lz * ca;
    who(c, 10 + i, GI(i), `gi${i}`, [x, 0, z], { mode: "stroll", phase: c.t * 0.9 + i * 0.25, expr: i === 1 ? "smile_closed" : expr, look: 0.2 * Math.sin(i), prop: P("handsUp") });
  });
};
const french = (c: Ctx, expr: FrontOpts["expr"], look: number, expr2?: FrontOpts["expr"]) => {
  who(c, 1, FR1, "fr1", FR[0], { expr, look });
  who(c, 2, FR2, "fr2", FR[1], { expr: expr2 ?? expr, look });
};
const guard = (c: Ctx, fo: FrontOpts & Act) => who(c, 5, GI(5, true), "guard", GUARD, { expr: "neutral", look: 0, ...fo });

// ---------------- staging ----------------
export const STAGE: Record<number, StageFn> = {
  // 1 Two Frenchmen on bicycles watched   (wide: four GIs carry a Sherman over their heads; the Frenchmen by their bikes in front)
  1: (c) => { lifters(c); french(c, "shock", 0.6); },
  // 2 four American soldiers pick up   (low, closer: the GIs under the tank, whistling, turning it)
  2: (c) => { lifters(c); },
  // 3 a forty-ton tank.   (the Frenchmen, close: jaws drop; the tank blurred overhead behind)
  3: (c) => { french(c, c.t > A(0, "tank") - 0.1 ? "awe" : "shock", 0.5, "shock"); lifters(c, "whistle"); },
  // 4 This was France, 1944,   (wide bocage: hedges, decoys, the church spire; the held tank mid-field)
  4: (c) => { lifters(c); french(c, "shock", 0.6); },
  // 5 just weeks after D-Day.   (close-up: the road sign ST-LO / CARENTAN)
  5: () => {},
  // 6 The tank was made of rubber.   (close-up: a finger pokes the flank by the valve; the hull wobbles)
  6: () => {},
  // 7 So was the rest of this army.   (two GIs stroll past carrying a jeep over their heads)
  7: (c) => { lifters(c); const x = 2.6 - 0.75 * (c.t - T0s(7)); for (const [k, dx] of [[0, 1.05], [1, -1.05]] as [number, number][]) who(c, 20 + k, GI(k + 2), `jc${k}`, [x + dx, 0, 1.95 + (k ? 0.1 : 0)], { mode: "stroll", phase: c.t * 1.3 + k * 0.5, expr: k ? "smile_closed" : "whistle", look: -0.3, prop: P("handsUp") }); },
  // 8 They were the Ghost Army:   (the painter at his easel, a tank on his canvas)
  8: (c) => { who(c, 30, ART(1), "painter", PAINTER, { expr: "smug", look: 0.5, prop: P("quill") }); },
  // 9 eleven hundred artists, designers and sound engineers.   (the camp: GIs sketching, reading, pointing)
  9: (c) => {
    const t = c.t;
    who(c, 30, ART(1), "painter", PAINTER, { expr: "smile_closed", look: 0.4, prop: P("quill") });
    who(c, 31, ART(2), "a2", [-8.4, 0, 0.6], { expr: "neutral", look: 0.2, prop: P("book") });
    who(c, 32, ART(3), "a3", [-9.4, 0, -0.95], { expr: t > A(4, "designers") - 0.1 ? "smile" : "neutral", look: -0.2, prop: P("point") });
    who(c, 33, ART(4), "a4", [-5.4, 0, 0.1], { expr: "whistle", look: -0.5, prop: P("coffee") });
    who(c, 34, ART(5), "a5", [-10.4, 0, 0.4], { expr: t > A(4, "sound") - 0.1 ? "grin" : "neutral", look: 0.3, prop: P("magazine") });
  },
  // 10 At night, they pumped up   (white flash -> night: the compressor chugs, the hose snakes to a flat tank)
  10: (c) => { puffs(c, [COMP[0] + 0.45, 1.75, COMP[2] + 0.2]); who(c, 40, GI(6), "pump", [COMP[0] - 0.55, 0, COMP[2] + 1.5], { expr: "neutral", look: 0.3, prop: P("hose") }); },
  // 11 fake tanks,   (the tank rises from a puddle of rubber to full size)
  11: (c) => { puffs(c, [COMP[0] + 0.45, 1.75, COMP[2] + 0.2]); who(c, 40, GI(6), "pump", [COMP[0] - 0.55, 0, COMP[2] + 1.5], { expr: c.t > T0s(11) + 1.2 ? "smug" : "neutral", look: 0.5, prop: P("hose") }); },
  // 12 trucks and cannons with air compressors.   (a truck and a gun pop up behind it)
  12: (c) => { puffs(c, [COMP[0] + 0.45, 1.75, COMP[2] + 0.2]); who(c, 41, GI(7), "pump2", [22.3, 0, -0.6], { expr: c.t > A(5, "cannons") ? "grin" : "neutral", look: 0.3 }); },
  // 13 Giant speakers blasted   (the sonic half-track, horns up; the operator at the amp)
  13: (c) => { who(c, 42, GI(8), "sound", [SPK[0] + 0.9, 0, SPK[2] + 1.5], { expr: "smug", look: -0.4, prop: P("point") }); rings(c, [SPK[0] - 1.1, 3.05, SPK[2] + 1.2], 1.6, 1.3, 0.7); },
  // 14 the rumble of an armoured division   (close-up: a horn shakes, rings pour out)
  14: (c) => { rings(c, [SPK[0] - 1.1, 3.15, SPK[2] + 1.0], 1.3, 1.6); },
  // 15 you could hear fifteen miles away.   (high and wide: rings roll out over the hedges into the night)
  15: (c) => { for (let i = 0; i < 3; i++) rings(c, [SPK[0] - 1.1, 3.2 + 2 * i, SPK[2] - 2 - 6 * i], 7 + 6 * i, 0.8, 0.7); },
  // 16 The Germans were supposed to   (the German line: an observer behind the hedge, binoculars up, sweating)
  16: (c) => { who(c, 50, GER(0), "obs", OBS, { expr: "nervous", look: 0 }); card(c, "bino", 400, 220, fxBino, [OBS[0], 1.5, OBS[2] + 0.12], 0.26, 0.143); sweat(c, [OBS[0] + 0.2, 1.68, OBS[2] + 0.15]); },
  // 17 aim at   (the German gun crew swings their gun round)
  17: (c) => { who(c, 51, GER(1), "g1", [GGUN[0] - 0.9, 0, GGUN[2] + 0.9], { expr: "stern", look: 0.4, prop: P("point") }); who(c, 52, GER(2), "g2", [GGUN[0] + 0.9, 0, GGUN[2] + 0.6], { expr: "nervous", look: -0.3 }); who(c, 50, GER(0), "obs", [OBS[0] + 0.4, 0, OBS[2]], { expr: "stern", look: -0.5 }); },
  // 18 an army that wasn't there.   (night, the decoy park: the inflated tank sags with a sigh)
  18: () => {},
  // 19 The two Frenchmen stared at the soldier on guard.   (two-shot: the Frenchmen stare; the guard stands stiff)
  19: (c) => { french(c, "stern", 0.5); guard(c, { expr: "innocent", look: -0.4 }); lifters(c, "whistle"); },
  // 20 (guard)   (the guard, close: nervous smile, sweat; the tank aloft behind, blurred)
  20: (c) => { guard(c, { expr: "nervous", look: -0.5 }); sweat(c, [GUARD[0] + 0.22, 1.65, GUARD[2] + 0.1]); lifters(c, "whistle"); qmark(c, A(8, "guard") + 0.2, [FR[0][0] + 0.2, 2.05, FR[0][2]]); },
  // 21 He had only one explanation.   (the guard glances back at the tank, then at the lens)
  21: (c) => { guard(c, { expr: "pained", look: c.t < A(9, "one") ? 0.7 : -0.2 }); lifters(c, "whistle"); french(c, "stern", 0.5); },
  // 22 Americans are very strong.   (the guard, deadpan, shrugs; the four lifters behind him wave)
  22: (c) => { guard(c, { expr: c.t > A(10, "strong") ? "smug" : "neutral", look: 0, prop: c.t > A(10, "are") - 0.1 ? P("shrug") : null }); lifters(c, "smile_closed"); },
};
void fxPuff; void fxConfetti; void fxBanner; void fxScore; void quad; void tri; void fxWord; void lidAt; void tier; void person; void hills; void fxSay; void fxThink; void fxPlane; void fxX; void fxCal; void fxDoc; void palm; void rng; void rrect; void txt; void TOTAL; void VfxRig; void battle; void forestAir; void featherBurst; void flag; void waveFlags; void word; void banner; void stay; void sayB; void ramp; void puff; void confetti; void beast; void hop; void jolt; void table2; void plasterTex; void blockTex; void boardsTex; void bearSide; void dogSide; void atN; void clamp01; void fxZ; void M4; void fxNote; void bookcase; void fxHeartFx; void fxSmoke; void fxBoom; void cloudHD; void NOINK; void LS; void sub; void room2; void chair; void strawTex; void grime; void ODB; void lineStart;
export type { BearOpts, DogOpts };
