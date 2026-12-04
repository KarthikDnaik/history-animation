// Places and cast of "Pickles and the stolen World Cup" (23rd Headquarters Special Troops, Normandy 1944; 9:16 short, house style).
import * as THREE from "three";
import { VfxRig, battle, forestAir, featherBurst } from "./vfx";
import { Batch, boxGeo, V, lam, M4, plane, hills, beamBetween, palm } from "./props3d";
import { Kit, quad, tri } from "./build";
import { rep, ctex, rng, cloudHD } from "./paint";
import { NOINK } from "./ink";
import { room2, bookcase, table2, chair, wallpaperHD, herringHD } from "./decor";
import { fxNote, bearSide, BearOpts, dogSide, DogOpts, fxZ, asCollie } from "./toon";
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
const grassTex = () => ctex("grassG", 1024, 1024, (g, r) => {
  g.fillStyle = "#7a9844"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 80; i++) blot(g, r() * 1024, r() * 1024, U2(r, 60, 240), r() < 0.5 ? "70,96,34" : "196,182,96", U2(r, 0.08, 0.22));
  for (let k = 0; k < 5000; k++) { const x = 1024 * r(), y = 1024 * r(), L = U2(r, 6, 18); g.strokeStyle = ["rgba(60,90,30,0.55)", "rgba(150,170,70,0.5)", "rgba(100,130,46,0.6)"][k % 3]; g.lineWidth = U2(r, 1, 2.2); g.beginPath(); g.moveTo(x, y); g.lineTo(x + U2(r, -3, 3), y - L); g.stroke(); }
  speck(g, r, 1024, 1024, 5000, 0.05);
});
const GRASS = () => lam("grassMG", () => ({ map: rep(grassTex(), 8, 8) }));
/** muddy farm lane */
const dirtTex = () => ctex("dirtG", 1024, 512, (g, r) => {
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
const tree = (b: Batch, x: number, z: number, H: number, seed: number) => {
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


// ======================= PICKLES (the stolen World Cup, London, March 1966) =======================
const brickTex = () => ctex("brickP", 1024, 1024, (g, r) => {
  g.fillStyle = "#9a5a40"; g.fillRect(0, 0, 1024, 1024);
  for (let y = 0, row = 0; y < 1024; y += 32, row++) for (let x = (row % 2) * -40; x < 1024; x += 80) {
    const c = [[160, 88, 62], [146, 78, 56], [172, 100, 70], [132, 70, 52], [150, 92, 66]][Math.floor(r() * 5)];
    g.fillStyle = `rgb(${c[0]},${c[1]},${c[2]})`; g.fillRect(x + 3, y + 3, 74, 26);
  }
  for (let i = 0; i < 40; i++) blot(g, r() * 1024, r() * 1024, U2(r, 40, 160), r() < 0.7 ? "50,30,20" : "220,200,170", U2(r, 0.05, 0.14));
  speck(g, r, 1024, 1024, 3000, 0.05);
});
const BRICK = (rx = 1, ry = 1) => lam("brickM" + rx + "_" + ry, () => ({ map: rep(brickTex(), rx, ry) }));
const paveTex = () => ctex("paveP", 512, 512, (g, r) => {
  g.fillStyle = "#b8ae9c"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const v = 170 + 25 * r(); g.fillStyle = `rgb(${v},${v - 8},${v - 22})`; g.fillRect(i * 128 + 3, j * 128 + 3, 122, 122); }
  for (let i = 0; i < 30; i++) blot(g, r() * 512, r() * 512, U2(r, 20, 80), "60,50,40", U2(r, 0.05, 0.12));
  speck(g, r, 512, 512, 2000, 0.06);
});
const tarTex = () => ctex("tarP", 512, 512, (g, r) => {
  g.fillStyle = "#5e5a5a"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 40; i++) blot(g, r() * 512, r() * 512, U2(r, 30, 120), r() < 0.5 ? "40,38,40" : "120,116,110", U2(r, 0.06, 0.16));
  speck(g, r, 512, 512, 6000, 0.08);
});
/** newspaper texture: masthead, columns of grey lines, a photo block */
const newsTex = () => ctex("newsP", 512, 512, (g, r) => {
  g.fillStyle = "#e6dcc4"; g.fillRect(0, 0, 512, 512);
  g.fillStyle = "#2a2622"; g.font = "bold 54px Georgia, serif"; g.textAlign = "center"; g.fillText("DAILY NEWS", 256, 60);
  g.fillRect(20, 74, 472, 4);
  for (let c = 0; c < 4; c++) for (let y = 96; y < 500; y += 11) { if (c === 1 && y > 120 && y < 240) continue; g.fillStyle = `rgba(40,36,30,${0.35 + 0.2 * r()})`; g.fillRect(24 + c * 120, y, 100 - 20 * r() * (y % 7 === 0 ? 1 : 0), 4); }
  g.fillStyle = "#6a645a"; g.fillRect(144, 124, 100, 110);
  for (let i = 0; i < 20; i++) blot(g, r() * 512, r() * 512, U2(r, 20, 80), "120,100,60", U2(r, 0.04, 0.1));
});
const NEWS = () => lam("newsM", () => ({ map: newsTex(), side: THREE.DoubleSide }));
const GOLD = () => lam("goldP", () => ({ color: "#f0c040", emissive: "#6a4200" }));
const LAPIS = () => lam("lapisP", () => ({ color: "#3a5ab0" }));
/** the Jules Rimet Trophy (~0.35 m): blue base, gold winged Nike holding an octagonal cup. Local origin at the base bottom. */
const trophy = (b: Batch, m: THREE.Matrix4, s = 1) => {
  const mm = new THREE.Matrix4().multiplyMatrices(m, new THREE.Matrix4().makeScale(s, s, s)), G = GOLD();
  b.add(new THREE.CylinderGeometry(0.075, 0.085, 0.1, 8).translate(0, 0.05, 0), LAPIS(), mm);
  b.add(new THREE.CylinderGeometry(0.06, 0.07, 0.02, 8).translate(0, 0.11, 0), G, mm);
  b.add(new THREE.CylinderGeometry(0.028, 0.05, 0.16, 12).translate(0, 0.2, 0), G, mm);
  b.add(new THREE.SphereGeometry(0.03, 12, 10).scale(1, 1.2, 1).translate(0, 0.29, 0), G, mm);
  for (const sx of [-1, 1]) b.add(new THREE.BoxGeometry(0.11, 0.035, 0.012).rotateZ(sx * 0.9).translate(sx * 0.055, 0.3, -0.015), G, mm);
  b.add(new THREE.CylinderGeometry(0.075, 0.035, 0.07, 8, 1, true).translate(0, 0.35, 0), lam("goldIn", () => ({ color: "#e0a830", emissive: "#4a2c00", side: THREE.DoubleSide })), mm);
  b.add(new THREE.TorusGeometry(0.075, 0.006, 6, 8).rotateX(Math.PI / 2).translate(0, 0.385, 0), G, mm);
};
/** the parcel: a newspaper bundle tied with string, torn open at the top so the gold cup shows. Local origin on the ground. */
const parcel = (b: Batch, m: THREE.Matrix4, open = true) => {
  const N = NEWS(), Sx = C("#d8c8a0");
  // crumpled newspaper body (several tilted sheets around a core)
  b.add(new THREE.CylinderGeometry(0.15, 0.17, 0.3, 9).translate(0, 0.15, 0), N, m);
  for (let k = 0; k < 5; k++) b.add(new THREE.PlaneGeometry(0.26, 0.3).translate(0, 0.15, 0.16).rotateY(k * 1.25 + 0.3).rotateZ(0.08 * Math.sin(k * 2)), N, m);
  if (!open) b.add(new THREE.SphereGeometry(0.17, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.5, 1).translate(0, 0.3, 0), N, m);
  // string: two loops
  b.add(new THREE.TorusGeometry(0.172, 0.006, 6, 20).rotateX(Math.PI / 2).translate(0, 0.12, 0), Sx, m);
  b.add(new THREE.TorusGeometry(0.162, 0.006, 6, 20).rotateX(Math.PI / 2).translate(0, 0.22, 0), Sx, m);
  if (open) { // torn flaps peeled back, the trophy's cup and wings poke out
    for (let k = 0; k < 4; k++) b.add(new THREE.PlaneGeometry(0.16, 0.12).translate(0, 0.06, 0).rotateX(-0.7).translate(0, 0.3, 0.13).rotateY(k * 1.57 + 0.4), N, m);
    trophy(b, new THREE.Matrix4().multiplyMatrices(m, new THREE.Matrix4().makeTranslation(0, 0.05, 0)), 1.0);
  }
};
/** a rounded 1960s saloon car, nose toward +x (body colour col) */
const car60 = (b: Batch, m: THREE.Matrix4, col = "#6a8aa0", roof = "#e8e2d0") => {
  const Bo = lam("car" + col, () => ({ color: col })), Rf = lam("car" + roof, () => ({ color: roof })), Tr = C("#1c1c20"), Ch = C("#d0d0d4"), Gl = lam("glassP", () => ({ color: "#4a5a70" }));
  b.add(new THREE.CapsuleGeometry(0.62, 2.9, 6, 16).rotateZ(Math.PI / 2).scale(1, 0.62, 1.18).translate(0, 0.72, 0), Bo, m);
  b.add(new THREE.CapsuleGeometry(0.55, 1.0, 6, 14).rotateZ(Math.PI / 2).scale(1, 0.7, 1.15).translate(-0.25, 1.2, 0), Rf, m);
  for (const sz of [-1, 1]) {
    b.add(new THREE.PlaneGeometry(0.62, 0.32).translate(0.2, 1.28, sz * 0.62).rotateY(sz > 0 ? 0 : Math.PI), Gl, m);
    b.add(new THREE.PlaneGeometry(0.62, 0.32).translate(-0.6, 1.28, sz * 0.62).rotateY(sz > 0 ? 0 : Math.PI), Gl, m);
    for (const sx of [-1.2, 1.25]) { b.add(new THREE.CylinderGeometry(0.33, 0.33, 0.24, 18).rotateX(Math.PI / 2).translate(sx, 0.33, sz * 0.66), Tr, m); b.add(new THREE.CylinderGeometry(0.16, 0.16, 0.25, 14).rotateX(Math.PI / 2).translate(sx, 0.33, sz * 0.67), Ch, m); }
    b.add(new THREE.BoxGeometry(2.6, 0.04, 0.02).translate(0, 0.8, sz * 0.735), Ch, m);
  }
  b.add(new THREE.BoxGeometry(0.06, 0.18, 1.1).translate(2.02, 0.55, 0), Ch, m);
  b.add(new THREE.BoxGeometry(0.06, 0.18, 1.1).translate(-2.02, 0.55, 0), Ch, m);
  for (const sz of [-0.5, 0.5]) b.add(new THREE.CylinderGeometry(0.1, 0.1, 0.04, 14).rotateZ(Math.PI / 2).translate(1.98, 0.78, sz), lam("hlP", () => ({ color: "#fff6d8", emissive: "#a08a50" })), m);
  b.add(new THREE.PlaneGeometry(0.75, 0.4).rotateY(Math.PI / 2).rotateZ(0).translate(0.4, 1.25, 0).rotateZ(-0.0), Gl, new THREE.Matrix4().multiplyMatrices(m, new THREE.Matrix4().makeRotationZ(0)));
};
/** a London semi: brick box, white sash windows, front door with porch, hipped slate roof; front faces +z */
const semi = (b: Batch, x: number, z: number, w = 7, h = 6.2, door = "#2a4a7a") => {
  const d = 7, Wh = C("#f0ece0"), Gl = lam("winP", () => ({ color: "#5a6a7e" }));
  b.add(boxGeo(V(x - w / 2, 0, z - d), V(x + w / 2, h, z)), BRICK(w / 3, h / 3));
  b.add(new THREE.ConeGeometry(Math.hypot(w, d) / 2 * 1.02, 2.6, 4).rotateY(Math.PI / 4).scale(w / Math.hypot(w, d) * 1.414, 1, d / Math.hypot(w, d) * 1.414).translate(x, h + 1.3, z - d / 2), lam("slateP", () => ({ color: "#5a5866" })));
  b.add(boxGeo(V(x + w / 2 - 1.2, h, z - 3.6), V(x + w / 2 - 0.5, h + 2.4, z - 2.9)), BRICK(0.3, 0.6));
  for (const [wx, wy] of [[-1.6, 1.3], [-1.6, 4.0], [1.6, 4.0]]) {
    b.add(boxGeo(V(x + wx - 0.75, wy - 0.08, z), V(x + wx + 0.75, wy + 1.58, z + 0.06)), Wh);
    b.add(boxGeo(V(x + wx - 0.65, wy, z + 0.02), V(x + wx + 0.65, wy + 1.5, z + 0.08)), Gl);
    b.add(boxGeo(V(x + wx - 0.7, wy + 0.72, z + 0.02), V(x + wx + 0.7, wy + 0.8, z + 0.1)), Wh);
    b.add(boxGeo(V(x + wx - 0.03, wy, z + 0.02), V(x + wx + 0.03, wy + 1.5, z + 0.1)), Wh);
    b.add(boxGeo(V(x + wx - 0.85, wy - 0.16, z), V(x + wx + 0.85, wy - 0.06, z + 0.18)), C("#e0dccc"));
  }
  b.add(boxGeo(V(x + 1.1, 0, z), V(x + 2.1, 2.2, z + 0.05)), lam("door" + door, () => ({ color: door })));
  b.add(boxGeo(V(x + 0.9, 2.2, z), V(x + 2.3, 2.4, z + 0.6)), Wh);
  b.add(new THREE.SphereGeometry(0.04, 8, 6).translate(x + 1.9, 1.1, z + 0.07), C("#d8b840"));
};
/** a low front-garden wall with a clipped privet hedge on top, from x0 to x1 at z */
const gardenWall = (b: Batch, x0: number, x1: number, z: number, gap?: [number, number]) => {
  const segs: [number, number][] = gap ? [[x0, gap[0]], [gap[1], x1]] : [[x0, x1]];
  for (const [a, c] of segs) {
    b.add(boxGeo(V(a, 0, z - 0.15), V(c, 0.5, z + 0.15)), BRICK((c - a) / 3, 0.17));
    b.add(boxGeo(V(a, 0.5, z - 0.2), V(c, 0.56, z + 0.2)), C("#c8bca8"));
    const n = Math.ceil((c - a) / 0.42);
    for (let i = 0; i <= n; i++) { const k = i % 3; b.add(new THREE.SphereGeometry(0.34, 9, 7).scale(1, 1.35, 0.95).translate(a + (c - a) * (i / n), 0.98 + 0.06 * hh(i, 3), z - 0.32), lam("priv" + k, () => ({ color: ["#3e6a2a", "#4a7a30", "#365e26"][k] }))); }
  }
};
const lampPost = (b: Batch, x: number, z: number) => {
  const P = C("#3a4440");
  b.add(new THREE.CylinderGeometry(0.06, 0.09, 5, 10).translate(x, 2.5, z), P);
  b.add(beamBetween(V(x, 4.9, z), V(x, 5.1, z + 0.7), 0.04, 6), P);
  b.add(new THREE.BoxGeometry(0.3, 0.18, 0.45).translate(x, 5.05, z + 0.85), lam("lampHead", () => ({ color: "#e8e0c0", emissive: "#4a4020" })));
};
/** 1966 World Cup poster on a hoarding */
const posterTex = () => ctex("wcPoster", 600, 840, (g, r) => {
  g.fillStyle = "#f2e8cc"; g.fillRect(0, 0, 600, 840);
  g.fillStyle = "#c8302c"; g.fillRect(0, 0, 600, 260);
  g.fillStyle = "#fff6e0"; g.textAlign = "center"; g.font = "bold 96px Georgia, serif"; g.fillText("WORLD", 300, 120); g.fillText("CUP", 300, 222);
  g.fillStyle = "#1e2e5a"; g.font = "bold 118px Georgia, serif"; g.fillText("1966", 300, 410);
  g.font = "bold 70px Georgia, serif"; g.fillText("ENGLAND", 300, 510);
  // a football
  g.fillStyle = "#fffdf6"; g.beginPath(); g.arc(300, 660, 110, 0, 6.3); g.fill(); g.strokeStyle = "#2a2622"; g.lineWidth = 8; g.stroke();
  g.fillStyle = "#2a2622"; for (const [dx, dy] of [[0, 0], [70, -50], [-70, -50], [55, 70], [-55, 70]]) { g.beginPath(); for (let k = 0; k < 5; k++) { const a = k * 1.2566 - 1.57; g.lineTo(300 + dx + 26 * Math.cos(a), 660 + dy + 26 * Math.sin(a)); } g.fill(); }
  g.font = "bold 40px Georgia, serif"; g.fillStyle = "#c8302c"; g.fillText("11 - 30 JULY", 300, 815);
  for (let i = 0; i < 30; i++) blot(g, r() * 600, r() * 840, U2(r, 20, 90), "90,70,40", U2(r, 0.04, 0.12));
});

// STREET (Beulah Hill, Upper Norwood, day): pavement z 0..2.2, kerb at 2.2, road 2.2..9. Front gardens behind a low wall +
// hedge at z -0.3, semis at z -6. The parcel PARCEL lies under the hedge by the gate gap; a parked car CARP at the kerb.
// The poster hoarding POST at x -6.5. The getaway stretch of road far right (x 30..60): the moving car MOVC.
export const PARCEL: V3 = [0.2, 0, -0.02], DOGP: V3 = [0.72, 0, 0.3], DAV: V3 = [1.85, 0, 0.75], CARP: V3 = [-1.6, 0, 3.2], POST: V3 = [-6.2, 0, -0.9];
const street = (s: SetBuild) => {
  const { b } = s;
  b.add(plane(-80, 120, -60, 0, 1, 0), GRASS());
  b.add(plane(-80, 120, -0.6, 2.2, 1, 0.012), lam("paveM", () => ({ map: rep(paveTex(), 120, 2) })));
  b.add(boxGeo(V(-80, 0, 2.1), V(120, 0.13, 2.25)), C("#c8c0b0"));
  b.add(plane(-80, 120, 2.2, 14, 1, 0.004), lam("tarM", () => ({ map: rep(tarTex(), 60, 4) })));
  for (let x = -78; x < 118; x += 4) b.add(plane(x, x + 2, 7.9, 8.05, 1, 0.009), C("#e8e2c8"));
  b.add(plane(-80, 120, 14, 16, 1, 0.012), lam("paveM", () => ({ map: rep(paveTex(), 120, 2) })));
  gardenWall(b, -14, 14, -0.45, [-0.45, 0.75]);
  gardenWall(b, 14.6, 60, -0.45);
  for (const [x, dc] of [[-9, "#7a2a2a"], [-1.5, "#2a4a7a"], [6, "#2a5a3a"], [13.5, "#5a3a6a"], [21, "#2a4a7a"], [28.5, "#7a2a2a"], [36, "#2a5a3a"], [43.5, "#2a4a7a"]] as [number, string][]) semi(b, x, -6, 7, 6.2, dc);
  for (let k = 0; k < 10; k++) tree(b, -20 + 9 * k + 2 * hh(k, 1), -14 - 2 * hh(k, 2), 9 + 3 * hh(k, 3), k + 3);
  // garden path to the gate gap
  b.add(plane(-0.35, 0.65, -6, -0.6, 1, 0.01), lam("paveM", () => ({ map: rep(paveTex(), 1, 6) })));
  for (const x of [-12, 4.5, 21, 37]) lampPost(b, x, 1.9);
  // the far side of the road: more semis facing -z
  for (let k = 0; k < 8; k++) { const x = -20 + 9 * k; b.add(boxGeo(V(x - 3.5, 0, 17), V(x + 3.5, 6, 24)), BRICK(2.3, 2)); }
  // poster hoarding
  b.add(boxGeo(V(POST[0] - 1.4, 0, POST[2] - 0.1), V(POST[0] + 1.4, 2.9, POST[2])), W_("hoard", "#5a4a3a"));
  b.add(new THREE.PlaneGeometry(1.05, 1.47).translate(POST[0] - 0.62, 1.65, POST[2] + 0.012), lam("wcPost", () => ({ map: posterTex() })));
  b.add(new THREE.PlaneGeometry(1.05, 1.47).translate(POST[0] + 0.62, 1.6, POST[2] + 0.012), lam("wcPost", () => ({ map: posterTex() })));
  car60(b, M4(CARP[0], 0, CARP[2], 0), "#8aa6b4", "#efe8d6");
  car60(b, M4(14, 0, 3.0, Math.PI), "#a8402c", "#efe8d6");
  grp(s, "parcel", PARCEL, 0.4, (bb) => parcel(bb, I4, true)).scale.setScalar(1.45);
  grp(s, "movcar", [40, 0, 5], 0, (bb) => car60(bb, I4, "#1e1e24", "#1e1e24"));
};

// HALL (Methodist Central Hall, Westminster: the Stampex stamp show, cream and gold): stamp boards along the back wall
// z -3, the glass case CASE on a plinth, guards G1/G2. The banquet corner (x 20..): table BANQ, the dog-food tins TINS.
export const CASE: V3 = [0.9, 0, -1.4], GU1: V3 = [-0.35, 0, -1.9], GU2: V3 = [2.05, 0, -2.0], BANQ: V3 = [20, 0, -0.6], TINS: V3 = [23.6, 0, 0.4];
const stampTex = () => ctex("stampsP", 768, 512, (g, r) => {
  g.fillStyle = "#2a3a5a"; g.fillRect(0, 0, 768, 512);
  g.fillStyle = "#f2ead6"; g.fillRect(16, 16, 736, 480);
  for (let i = 0; i < 8; i++) for (let j = 0; j < 5; j++) {
    const x = 40 + i * 88, y = 40 + j * 90, c = ["#c8302c", "#3a6ab0", "#2a8a5a", "#e0a830", "#8a3a8a", "#d06a2a"][Math.floor(r() * 6)];
    g.fillStyle = "#fffaf0"; g.fillRect(x, y, 70, 76);
    g.fillStyle = c; g.fillRect(x + 7, y + 7, 56, 62);
    g.fillStyle = "rgba(255,255,255,0.5)"; g.beginPath(); g.arc(x + 35, y + 34, 15, 0, 6.3); g.fill();
    g.fillStyle = "#fffaf0"; for (let k = 0; k < 8; k++) { g.beginPath(); g.arc(x + 4 + k * 9, y, 3, 0, 6.3); g.arc(x + 4 + k * 9, y + 76, 3, 0, 6.3); g.fill(); }
  }
});
const tinTex = () => ctex("tinP", 512, 256, (g) => {
  g.fillStyle = "#c8302c"; g.fillRect(0, 0, 512, 256);
  g.fillStyle = "#f2e2b0"; g.fillRect(0, 60, 512, 136);
  g.fillStyle = "#2a2622"; g.font = "bold 64px Georgia, serif"; g.textAlign = "center"; g.fillText("DOG FOOD", 256, 152);
  g.fillStyle = "#d8d0c0"; g.fillRect(0, 0, 512, 12); g.fillRect(0, 244, 512, 12);
});
const bunting = (b: Batch, x0: number, x1: number, y: number, z: number) => {
  const n = Math.floor((x1 - x0) / 0.5);
  for (let i = 0; i < n; i++) { const x = x0 + (i + 0.5) * 0.5, sag = 0.25 * Math.sin(Math.PI * (i / n)); const g = new THREE.BufferGeometry().setFromPoints([V(x - 0.18, y - sag, z), V(x + 0.18, y - sag, z), V(x, y - sag - 0.36, z)]); g.computeVertexNormals(); b.add(g, lam("bunt" + (i % 3), () => ({ color: ["#c8302c", "#f2eee0", "#2a4a9a"][i % 3], side: THREE.DoubleSide }))); }
};
const hall = (s: SetBuild) => {
  const { b } = s;
  room2(b, { key: "hallP", paper: ["#e8d6a8", "#dcc898", "#c8b080"], wood: "#6a3e24", trim: "#d8b860", floor: ["#8a5a32", "#7a4e2a", "#9a6a3a", "#6e4426"],
    rug: ["#8a2a2a", "#d8b860", "#2a3a5a", "#e8d8b0"], rugW: 5, rugD: 3, rugZ: -0.6, art: [] } as Parameters<typeof room2>[1], -3, 6, 5.5, [], [1.0, 3.2], 6);
  grime(b, -6, 6, -2.69, 5.5);
  // stamp display boards on easels along the back wall and the sides
  for (const x of [-4.2, -2.4, -0.6, 2.8, 4.6]) { b.add(boxGeo(V(x - 0.8, 0.9, -2.6), V(x + 0.8, 2.0, -2.55)), lam("stampB", () => ({ map: stampTex() }))); b.add(boxGeo(V(x - 0.85, 0.85, -2.66), V(x + 0.85, 2.05, -2.6)), W_("frm", "#5a3a22")); for (const sx of [-0.6, 0.6]) b.add(boxGeo(V(x + sx - 0.03, 0, -2.62), V(x + sx + 0.03, 0.9, -2.56)), W_("frm", "#5a3a22")); }
  b.add(new THREE.PlaneGeometry(3.2, 0.5).translate(0, 3.1, -2.68), lam("stampx", () => ({ map: ctex("stampxSign", 1024, 160, (g) => { g.fillStyle = "#2a3a5a"; g.fillRect(0, 0, 1024, 160); g.fillStyle = "#f0d890"; g.font = "bold 84px Georgia, serif"; g.textAlign = "center"; g.fillText("SPORT WITH STAMPS", 512, 112); }) })));
  // the plinth + glass case
  const [cx, , cz] = CASE;
  b.add(boxGeo(V(cx - 0.35, 0, cz - 0.35), V(cx + 0.35, 1.0, cz + 0.35)), W_("plinth", "#6a3a22"));
  b.add(boxGeo(V(cx - 0.4, 1.0, cz - 0.4), V(cx + 0.4, 1.06, cz + 0.4)), C("#d8b860"));
  b.add(boxGeo(V(cx - 0.18, 1.06, cz - 0.18), V(cx + 0.18, 1.08, cz + 0.18)), C("#7a2a2a"));
  b.add(new THREE.BoxGeometry(0.7, 0.62, 0.7).translate(cx, 1.37, cz), lam("glassCase", () => ({ color: "#cfe4ea", transparent: true, opacity: 0.18, depthWrite: false })));
  for (const [ex, ez] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.add(boxGeo(V(cx + ex * 0.35 - 0.015, 1.06, cz + ez * 0.35 - 0.015), V(cx + ex * 0.35 + 0.015, 1.68, cz + ez * 0.35 + 0.015)), C("#d8b860"));
  b.add(boxGeo(V(cx - 0.36, 1.66, cz - 0.36), V(cx + 0.36, 1.7, cz + 0.36)), C("#d8b860"));
  grp(s, "cup", [cx, 1.08, cz], 0.3, (bb) => trophy(bb, I4, 1.1));
  // rope barrier
  for (const x of [cx - 0.8, cx + 0.8]) { b.add(new THREE.CylinderGeometry(0.03, 0.05, 0.9, 10).translate(x, 0.45, cz + 0.9), C("#d8b860")); }
  b.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(cx - 0.8, 0.85, cz + 0.9), V(cx, 0.62, cz + 0.92), V(cx + 0.8, 0.85, cz + 0.9)]), 16, 0.025, 6), C("#8a1e24"));
  // banquet corner (x 16..26): long white table, plates, glasses, bunting; dog-food tins stacked
  b.add(boxGeo(V(15.6, 0, -3), V(26, 5.5, -2.7)), lam("paperBq", () => ({ map: wallpaperHD("bq", "#e8d6a8", "#dcc898", "#c8b080") })));
  b.add(plane(15.6, 26, -3, 9, 2, 0), lam("floorBq", () => ({ map: herringHD("bq", ["#8a5a32", "#7a4e2a", "#9a6a3a", "#6e4426"]) })));
  b.add(boxGeo(V(15.6, 0, -2.7), V(26, 1.15, -2.62)), W_("bqPanel", "#6a3e24"));
  const [bx, , bz] = BANQ;
  b.add(boxGeo(V(bx - 2.4, 0.72, bz - 0.5), V(bx + 2.4, 0.78, bz + 0.5)), C("#f4f0e6"));
  b.add(boxGeo(V(bx - 2.4, 0.2, bz + 0.48), V(bx + 2.4, 0.78, bz + 0.5)), C("#ece6d8"));
  for (let k = 0; k < 7; k++) { const x = bx - 2.0 + 0.66 * k; b.add(new THREE.CylinderGeometry(0.13, 0.11, 0.02, 18).translate(x, 0.79, bz + 0.2), C("#fffdf6")); b.add(new THREE.CylinderGeometry(0.03, 0.025, 0.14, 10).translate(x + 0.2, 0.85, bz - 0.05), lam("wine", () => ({ color: "#d8e8ee", transparent: true, opacity: 0.6 }))); }
  bunting(b, 16, 25.6, 3.6, -2.6); bunting(b, 16, 25.6, 3.0, -2.6);
  const T = lam("tinM", () => ({ map: tinTex() }));
  const [tx, , tz] = TINS;
  for (let r0 = 0; r0 < 4; r0++) for (let k = 0; k <= 3 - r0; k++) b.add(new THREE.CylinderGeometry(0.11, 0.11, 0.16, 20).rotateY(-Math.PI / 2).translate(tx - 0.12 * (3 - r0) + 0.24 * k, 0.08 + 0.165 * r0, tz), T);
  b.add(new THREE.CylinderGeometry(0.16, 0.12, 0.08, 20).translate(tx - 0.75, 0.04, tz + 0.35), C("#b8402c"));
  grp(s, "cup2", [0, 0, 0], 0, (bb) => trophy(bb, I4, 1.3));
};

// OFFICE (FA chairman's study / the police station corner): green-brown panelling, the desk DESKO (letter + parcel lid +
// gold lining LINING), the suitcase SUIT; the police corner at x 4..8: table, chair CHAIRP, a blue POLICE lamp.
export const DESKO: V3 = [-0.6, 0, -1.2], CHM: V3 = [-0.6, 0, -1.95], NOTE: V3 = [-0.75, 0.805, -1.05], LINING: V3 = [-0.3, 0.79, -1.1], SUIT: V3 = [5.5, 0.78, -1.95], CHAIRP: V3 = [5.6, 0, -1.3];
const ransomTex = () => ctex("ransomP", 600, 420, (g, r) => {
  g.fillStyle = "#f2ead6"; g.fillRect(0, 0, 600, 420);
  const ws = ["PAY", "UP", "OR", "NO", "CUP"]; let x = 40, y = 120;
  for (const w of ws) { for (const ch of w) { const c = ["#c8302c", "#2a2622", "#3a6ab0", "#e8d040", "#2a8a5a"][Math.floor(r() * 5)]; g.fillStyle = c === "#e8d040" ? "#2a2622" : "#fffaf0"; g.fillRect(x - 4, y - 66, 58, 82); g.fillStyle = c; g.font = `bold ${56 + 16 * r()}px ${r() < 0.5 ? "Georgia, serif" : "Arial, sans-serif"}`; g.save(); g.translate(x + 25, y); g.rotate(0.15 * (r() - 0.5)); g.textAlign = "center"; g.fillText(ch, 0, 0); g.restore(); x += 62; } x += 30; if (x > 420) { x = 40; y += 130; } }
});
const scrapTex = () => ctex("scrapP", 512, 512, (g, r) => {
  g.fillStyle = "#d8ccb0"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 70; i++) { g.save(); g.translate(r() * 512, r() * 512); g.rotate(r() * 6.3); g.fillStyle = ["#e6dcc4", "#cfc2a4", "#f0e8d6", "#bfb294"][i % 4]; g.fillRect(-60, -30, 120, 60); g.fillStyle = "rgba(40,36,30,0.4)"; for (let k = 0; k < 4; k++) g.fillRect(-50, -20 + 12 * k, 90, 3); g.restore(); }
});
const noteTex = () => ctex("fiverP", 512, 256, (g) => {
  g.fillStyle = "#3a5a9a"; g.fillRect(0, 0, 512, 256); g.fillStyle = "#c8d8ee"; g.fillRect(14, 14, 484, 228);
  g.fillStyle = "#2a4a8a"; g.font = "bold 120px Georgia, serif"; g.textAlign = "center"; g.fillText("£5", 150, 170); g.font = "bold 40px Georgia, serif"; g.fillText("FIVE POUNDS", 360, 140);
});
const office = (s: SetBuild) => {
  const { b } = s;
  room2(b, { key: "offP", paper: ["#9a8a5a", "#8e7e52", "#7e6e48"], wood: "#4a2e1a", trim: "#7a5a32", floor: ["#6a4426", "#5e3a20", "#7a4e2a", "#543420"],
    rug: ["#5a2a24", "#c8a060", "#2a3a2a", "#d8c8a0"], rugW: 3.6, rugD: 2.4, rugZ: -0.9, art: [-2.6] } as Parameters<typeof room2>[1], -3, 8.5, 3.8, [[1.4, 1.6]], [1.0, 3.0]);
  grime(b, -8.5, 8.5, -2.69, 3.8);
  bookcase(b, -3.4, -2.55, 1.6, 2.6, "#4a2c18");
  const [dx, , dz] = DESKO;
  table2(b, dx, dz, 1.7, 0.85, 0.79, "#5a3218", undefined, false);
  b.add(new THREE.PlaneGeometry(0.48, 0.34).rotateX(-Math.PI / 2).rotateY(0.12).translate(NOTE[0], NOTE[1], NOTE[2]), lam("ransom", () => ({ map: ransomTex() })));
  // the opened parcel with the trophy's gold lining (a gold bowl)
  b.add(boxGeo(V(LINING[0] - 0.13, 0.79, LINING[2] - 0.13), V(LINING[0] + 0.13, 0.86, LINING[2] + 0.13)), C("#b89868"));
  b.add(new THREE.PlaneGeometry(0.3, 0.3).rotateX(-Math.PI / 2 + 0.3).translate(LINING[0] + 0.05, 0.88, LINING[2] - 0.2), NEWS());
  b.add(new THREE.SphereGeometry(0.09, 16, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2).translate(LINING[0], 0.95, LINING[2]), lam("goldIn", () => ({ color: "#e0a830", emissive: "#4a2c00", side: THREE.DoubleSide })));
  b.add(new THREE.TorusGeometry(0.09, 0.008, 6, 20).rotateX(Math.PI / 2).translate(LINING[0], 0.95, LINING[2]), GOLD());
  b.add(new THREE.CylinderGeometry(0.06, 0.07, 0.03, 16).translate(dx - 0.65, 0.8, dz - 0.25), C("#3a3a40"));
  b.add(beamBetween(V(dx + 0.65, 0.79, dz - 0.3), V(dx + 0.62, 1.2, dz - 0.28), 0.012, 6), C("#c8a040"));
  b.add(new THREE.ConeGeometry(0.13, 0.13, 14, 1, true).translate(dx + 0.62, 1.22, dz - 0.22), lam("shadeO", () => ({ color: "#2a5a3a", side: THREE.DoubleSide })));
  b.add(new THREE.SphereGeometry(0.045, 10, 8).translate(dx + 0.62, 1.17, dz - 0.22), lam("bulbO", () => ({ color: "#fff0c0", emissive: "#ffc060", emissiveIntensity: 2.5 })));
  chair(b, CHM[0], CHM[2] + 0.1, 0, "#4a2a18", "#6a2a24");
  // the suitcase (open, on its own grp so it shows only in its shot): a few fivers on top of scrap paper
  grp(s, "suit", SUIT, 0.1, (bb) => {
    const Lth = C("#7a4a26");
    bb.add(boxGeo(V(-0.32, 0, -0.2), V(0.32, 0.14, 0.2)), Lth);
    bb.add(boxGeo(V(-0.3, 0.135, -0.18), V(0.3, 0.14, 0.18)), lam("scrapM", () => ({ map: scrapTex() })));
    bb.add(boxGeo(V(-0.32, 0.14, -0.24), V(0.32, 0.54, -0.2)).rotateX(-0.25), Lth);
    for (let k = 0; k < 3; k++) bb.add(new THREE.PlaneGeometry(0.2, 0.1).rotateX(-Math.PI / 2).rotateY(0.3 * k - 0.3).translate(-0.12 + 0.1 * k, 0.145 + 0.002 * k, 0.03 * k - 0.04), lam("fiver", () => ({ map: noteTex() })));
    bb.add(new THREE.TorusGeometry(0.06, 0.012, 6, 12, Math.PI).translate(0, 0.14, 0.21).rotateX(0), C("#3a2a1a"));
  });
  // police corner
  plankTable(b, 5.6, -2.0, 1.4, 0.7, 0.78);
  chair(b, CHAIRP[0], CHAIRP[2], 0, "#3a2a1a", "#3a3a4a");
  b.add(boxGeo(V(4.2, 1.2, -2.68), V(5.2, 2.2, -2.64)), lam("wanted", () => ({ map: ctex("wantedP", 400, 400, (g) => { g.fillStyle = "#efe6cc"; g.fillRect(0, 0, 400, 400); g.fillStyle = "#2a2622"; g.font = "bold 64px Georgia, serif"; g.textAlign = "center"; g.fillText("STOLEN", 200, 90); g.font = "bold 40px Georgia, serif"; g.fillText("WORLD CUP", 200, 150); g.fillStyle = "#e0a830"; g.fillRect(170, 180, 60, 110); g.fillStyle = "#2a2622"; g.font = "28px Georgia, serif"; g.fillText("REWARD", 200, 350); }) })));
  b.add(boxGeo(V(6.2, 1.4, -2.68), V(7.6, 1.85, -2.62)), lam("policeSign", () => ({ map: ctex("polS", 512, 160, (g) => { g.fillStyle = "#1e2a5a"; g.fillRect(0, 0, 512, 160); g.fillStyle = "#f2f2f2"; g.font = "bold 100px Arial, sans-serif"; g.textAlign = "center"; g.fillText("POLICE", 256, 118); }) })));
  b.add(new THREE.PlaneGeometry(17, 10).rotateX(Math.PI / 2).translate(0, 3.8, 1.5), W_("ceilP", "#5a4a34"));
};
export const BUILD: Record<SetId, (s: SetBuild) => void> = { street, hall, office };

// ---------------- dynamic objects per shot ----------------
const T0s = (id: number) => SHOTS[id - 1].a / FPS;
export const POSE: Partial<Record<SetId, (s: SetBuild, t: number, id: number) => void>> = {
  street: (s, t, id) => {
    const mc = s.dyn.movcar, u = t - T0s(id);
    mc.visible = id === CRASH;
    if (id === CRASH) { mc.position.set(MOV0 + 4.0 * u, 0.02 * Math.abs(Math.sin(t * 9)), 5.2); mc.rotation.set(0, 0, 0.012 * Math.sin(t * 7)); }
  },
  hall: (s, t, id) => {
    s.dyn.cup.visible = id === 6 || id === 7;
    const c2 = s.dyn.cup2; c2.visible = id === LIFTS;
    if (id === LIFTS) { const up = smooth((t - T0s(id) - 0.2) / 0.6); c2.position.set(BANQ[0] + 0.05, 1.75 + 0.55 * up + 0.03 * Math.sin(t * 5), BANQ[2] + 1.2); c2.rotation.y = 0.4 * Math.sin(t * 1.3); }
  },
  office: (s, _t, id) => { s.dyn.suit.visible = id === SUITS; },
};
export const CRASH = 13, LIFTS = 19, SUITS = 12, MOV0 = 36;

// ---------------- 2D cards ----------------
const sweat = (c: Ctx, p: V3) => { const u = (c.t * 1.4) % 1; card(c, "drop", 200, 300, (pen) => { pen.poly([[100, 30], [150, 190], [100, 260], [50, 190]], "#9ad4f4", 10); pen.ell(85, 170, 12, 22, "#e8f6ff", 0); }, [p[0], p[1] - 0.12 * u, p[2]], 0.08, 0.12); };
const qmark = (c: Ctx, at0: number, p: V3, w = 0.22) => { if (!after(c.t, at0)) return; const k = pop(c.t, at0); card(c, "qm", 300, 400, (pen) => fxQuestion(pen), [p[0], p[1] + 0.03 * Math.sin(c.t * 4), p[2]], w * k, w * 1.33 * k); };
const sniffs = (c: Ctx, p: V3) => { for (let i = 0; i < 3; i++) { const u = (c.t * 1.8 + i / 3) % 1; card(c, `sn${i}`, 200, 200, (pen) => { pen.arc(100, 100, 50, 30, 200, 340, 10); pen.arc(100, 120, 34, 20, 200, 340, 8); }, [p[0] - 0.12 * u, p[1] + 0.08 * u, p[2]], 0.09 * (1 - 0.4 * u), 0.09 * (1 - 0.4 * u)); } };
const sparkle = (c: Ctx, p: V3, w = 0.12, ph = 0) => { const k = 0.5 + 0.5 * Math.sin(c.t * 7 + ph); if (k < 0.15) return; card(c, `spk${q(k, 6)}`, 200, 200, (pen) => { pen.poly([[100, 10], [116, 84], [190, 100], [116, 116], [100, 190], [84, 116], [10, 100], [84, 84]], "#fff6c0", 6); }, p, w * k, w * k); };
const medal = (c: Ctx, p: V3, w = 0.16) => card(c, "medal", 200, 300, (pen) => { pen.poly([[60, 0], [100, 120], [140, 0]], "#c8302c", 6); pen.poly([[100, 0], [118, 120], [82, 120]], "#2a4a9a", 0); pen.ell(100, 200, 70, 70, "#f0c040", 9); pen.ell(100, 200, 42, 42, "#e0a830", 5); }, p, w, w * 1.5);
const tinCard = (c: Ctx, p: V3, w = 0.2) => card(c, "tinC", 260, 300, (pen) => { pen.poly(rrect(20, 20, 240, 280, 16), "#c8302c", 9); pen.poly(rrect(20, 90, 240, 210, 4), "#f2e2b0", 5); txt(pen.g, "DOG", 130, 150, 50, "#2a2622"); txt(pen.g, "FOOD", 130, 198, 50, "#2a2622"); }, p, w, w * 1.15);

// ---------------- cast ----------------
const DAVID: Outfit = { jacket: "#7a5a3a", pants: "#4a4a52", boots: "#3a2a1e", hat: "cap", cap: "#5a5048", skin: SKINS[0], buttons: "#d8c8a0" } as Outfit;
const THIEF: Outfit = { jacket: "#9a8660", pants: "#3a3a42", boots: "#1e1a18", hat: "fedora", hatCol: "#3a3a42", skin: SKINS[1], moustache: "#3a2a1e", buttons: "#5a4a30" } as Outfit;
const GUARDO = (v: number): Outfit => ({ jacket: "#2a2e44", pants: "#22263a", boots: "#141418", hat: "peaked", hatCol: "#22263a", skin: SKINS[(v + 2) % 4], buttons: "#d8b860", moustache: v ? "#5a4a3a" : undefined, build: v ? "stout" : undefined } as Outfit);
const MEARS: Outfit = { jacket: "#3a3a46", pants: "#32323c", boots: "#141418", hat: "hair", hair: "#c8c4bc", skin: SKINS[0], moustache: "#c8c4bc", build: "stout", buttons: "#2a2a30" } as Outfit;
const DET: Outfit = { jacket: "#9a8a68", pants: "#4a4238", boots: "#2a1e16", hat: "fedora", hatCol: "#5a4a38", skin: SKINS[2], buttons: "#4a3a2a" } as Outfit;
const CROOK: Outfit = { jacket: "#4a5a3a", pants: "#3a3a3e", boots: "#2a1e16", hat: "cap", cap: "#3a3a3e", skin: SKINS[3], buttons: "#2a2a2a" } as Outfit;
const BOBBY = (v: number): Outfit => ({ jacket: "#1e2236", pants: "#1a1e30", boots: "#121214", hat: "bobby", hatCol: "#1e2236", skin: SKINS[(v + 1) % 4], buttons: "#d8dce4", moustache: v ? "#3a2a1e" : undefined } as Outfit);
const PLAYER = (v: number): Outfit => ({ jacket: "#c8302c", pants: "#f2f0ea", boots: "#1a1a1a", hat: "hair", hair: ["#3a2a1e", "#c8a060", "#5a3a22", "#1e1a18", "#8a5a2a"][v % 5], skin: SKINS[v % 4], buttons: "#c8302c" } as Outfit);
const who = (c: Ctx, i: number, o: Outfit, key: string, p: V3, fo: FrontOpts & Act = {}, scale = 1) => pose(c, i, o, key, p[0], p[2], { mode: "stand", expr: "neutral", look: 0, ...fo }, scale);
const P = (x: FrontOpts["prop"]) => x;
/** Pickles (black-and-white collie, faces screen right unless mirror) */
const pickles = (c: Ctx, p: V3, o: DogOpts, mirror = false, scale = 0.42, y = 0) => {
  const k = `pk${o.mode}${o.eye}${o.tongue ? 1 : 0}${q(o.phase ?? 0, 8)}${q(((o.wag ?? 0) % 1 + 1) % 1, 6)}${o.ears ?? 0}`;
  beast(c, k, (pen) => asCollie(() => dogSide(pen, o)), p[0], p[2], scale, mirror, y);
};

// ---------------- staging ----------------
export const STAGE: Record<number, StageFn> = {
  // 1 A dog sniffed a parcel on a London street,   (low, close: Pickles nose-down at the torn parcel under the hedge; gold glints)
  1: (c) => { pickles(c, DOGP, { mode: "push", eye: "dot", ears: 1, wag: c.t * 2.2 }, true); sniffs(c, [DOGP[0] - 0.5, 0.25, DOGP[2] + 0.05]); sparkle(c, [PARCEL[0] + 0.02, 0.48, PARCEL[2] + 0.12], 0.12); },
  // 2 (street) — wide: David holds the lead and stares; Pickles at the hedge
  2: (c) => { pickles(c, DOGP, { mode: "push", eye: "dot", ears: 1, wag: c.t * 2.2 }, true); who(c, 1, DAVID, "dav", DAV, { expr: "shock", look: -0.6 }); sparkle(c, [PARCEL[0] + 0.02, 0.5, PARCEL[2] + 0.12], 0.16); },
  // 3 and inside was the stolen World Cup.   (close-up: the gold cup in the torn newspaper, sparkles)
  3: (c) => { sparkle(c, [PARCEL[0] + 0.05, 0.47, PARCEL[2] + 0.14], 0.09); sparkle(c, [PARCEL[0] - 0.06, 0.4, PARCEL[2] + 0.16], 0.06, 2); },
  // 4 March, nineteen sixty-six. (walkers by the hoarding)   (wide street: semis, the parked car, the poster hoarding; David walks Pickles)
  4: (c) => { const u = c.t - T0s(4); pickles(c, [-7.6 + 0.6 * u, 0, 0.9], { mode: "walk", phase: c.t * 1.6, eye: "happy", ears: 1, wag: c.t * 2 }, false, 0.42); who(c, 1, DAVID, "dav", [-8.5 + 0.6 * u, 0, 1.25], { mode: "stroll", phase: c.t * 0.9, expr: "whistle", look: 0.4 }); },
  // 5 Four months before England hosted it.   (close-up: the World Cup 1966 poster)
  5: () => {},
  // 6 A week earlier, a thief strolled past the guards   (white flash -> hall: guards stiff, the thief strolls past whistling)
  6: (c) => { const u = c.t - T0s(6); who(c, 10, GUARDO(0), "g1", GU1, { expr: "neutral", look: 0.1 }); who(c, 11, GUARDO(1), "g2", GU2, { expr: "dazed", look: -0.2 }); who(c, 12, THIEF, "thief", [-0.9 + 0.55 * u, 0, 0.3], { mode: "stroll", phase: c.t * 0.8, expr: "whistle", look: 0.5 }); },
  // 7 ignored three million pounds of stamps,   (close-up: the stamp boards; the thief walks past, not even looking)
  7: (c) => { const u = c.t - T0s(7); who(c, 12, THIEF, "thief", [-2.8 + 0.5 * u, 0, -1.6], { mode: "stroll", phase: c.t * 0.8, expr: "smug", look: 0.6 }); },
  // 8 and took the trophy.   (the case stands empty; the guards behind still don't notice)
  8: (c) => { who(c, 10, GUARDO(0), "g1", GU1, { expr: "neutral", look: 0.1 }); who(c, 11, GUARDO(1), "g2", GU2, { expr: "dazed", look: -0.2 }); qmark(c, T0s(8) + 0.5, [CASE[0], 1.95, CASE[2] + 0.1], 0.2); },
  // 9 Then the Football Association got a ransom note,   (the chairman at his desk reads the note, appalled)
  9: (c) => { who(c, 20, MEARS, "mears", CHM, { expr: c.t > T0s(9) + 0.6 ? "shock" : "neutral", look: 0, prop: P("leaflet") }); },
  // 10 with a piece of the cup in the post.   (close-up: the opened parcel, gold lining, the cut-out letters)
  10: (c) => { sparkle(c, [LINING[0] + 0.03, 1.0, LINING[2] + 0.05], 0.06); },
  // 11 Scotland Yard paid the ransom   (the detective, smug, suitcase in hand)
  11: (c) => { who(c, 21, DET, "det", [0.6, 0, -0.6], { expr: "smug", look: -0.3, prop: P("case") }); who(c, 20, MEARS, "mears", CHM, { expr: "nervous", look: 0.4 }); },
  // 12 in scrap paper.   (close-up: the open suitcase: three fivers on a bed of scrap paper)
  12: () => {},
  // 13 The crook jumped out of a moving car.   (the car speeds past; the crook leaps from it, legs flailing)
  13: (c) => { const u = c.t - T0s(13), J = 0.75, jx = MOV0 + 4.0 * Math.min(u, J) + 1.5 * Math.min(0.9, Math.max(0, u - J)), air = clamp01((u - J) / 0.9), jy = 0.9 * Math.sin(Math.PI * air);
    if (u > J - 0.1) who(c, 30, CROOK, "crook", [jx, 0, 6.6 + 0.9 * air], { mode: air < 1 ? "fall" : "stand", expr: air < 1 ? "shock" : "dazed", look: 0.4, dy: jy } as FrontOpts & Act);
    if (air >= 1) puffSmall(c, u - J); },
  // 14 Then a collie named Pickles found it,   (wide: Pickles tugs David toward the hedge)
  14: (c) => { pickles(c, [1.4, 0, 0.5], { mode: "run", phase: c.t * 2, eye: "dot", ears: 1, wag: c.t * 3 }, true); who(c, 1, DAVID, "dav", [2.4, 0, 0.9], { expr: "nervous", look: -0.5, lean: -0.08 }); },
  // 15 Pickles   (Pickles, close: sits proudly by the parcel)
  15: (c) => { pickles(c, DOGP, { mode: "sit", eye: "proud", ears: 1, tongue: true, wag: c.t * 2 }, true); sparkle(c, [PARCEL[0] + 0.02, 0.5, PARCEL[2] + 0.12], 0.1); },
  // 16 wrapped in newspaper and string.   (close-up: the parcel, the string)
  16: () => {},
  // 17 The police thanked his owner   (police corner: David on the chair, two bobbies loom; Pickles at his feet)
  17: (c) => { who(c, 1, DAVID, "dav", CHAIRP, { mode: "sit", expr: "smile", look: 0 }); who(c, 40, BOBBY(0), "b0", [CHAIRP[0] - 0.85, 0, CHAIRP[2] + 0.35], { expr: "stern", look: 0.5, prop: P("book") }); who(c, 41, BOBBY(1), "b1", [CHAIRP[0] + 0.9, 0, CHAIRP[2] + 0.3], { expr: "stern", look: -0.5 }); pickles(c, [CHAIRP[0] + 0.45, 0, CHAIRP[2] + 0.7], { mode: "sit", eye: "dot", ears: 0 }, true, 0.36); },
  // 18 by treating him as a suspect.   (David close: smile drops to sweat; the bobby leans in)
  18: (c) => { who(c, 1, DAVID, "dav", CHAIRP, { mode: "sit", expr: "nervous", look: -0.2 }); sweat(c, [CHAIRP[0] + 0.22, 1.32, CHAIRP[2] + 0.1]); who(c, 40, BOBBY(0), "b0", [CHAIRP[0] - 0.85, 0, CHAIRP[2] + 0.35], { expr: "stern", look: 0.5, lean: 0.06, prop: P("point") }); },
  // 19 England won the World Cup that summer.   (white-cloth banquet: the players lift the cup, cheering)
  19: (c) => { [-1.3, -0.45, 0.45, 1.3].forEach((dx, i) => who(c, 50 + i, PLAYER(i), `pl${i}`, [BANQ[0] + dx, 0, BANQ[2] + 1.25 + (i % 2) * 0.15], { expr: i === 1 ? "laugh" : "grin", look: -0.2 * dx, prop: i === 1 || i === 2 ? P("handsUp") : P("shrug") })); },
  // 20 The players got winners' medals.   (the players, gold medals on their chests, beaming)
  20: (c) => { [-0.5, 0.5].forEach((dx, i) => { who(c, 50 + i, PLAYER(i), `pl${i}`, [BANQ[0] + dx, 0, BANQ[2] + 1.3], { expr: "smile_closed", look: -0.3 * dx }); medal(c, [BANQ[0] + dx - 0.02, 1.02, BANQ[2] + 1.42], 0.11); }); },
  // 21 Pickles got a year of free dog food.   (Pickles sits by the pyramid of tins with an empty bowl, deadpan)
  21: (c) => { pickles(c, [TINS[0] - 0.85, 0, TINS[2] + 0.55], { mode: "sit", eye: c.t > A(9, "food") - 0.2 ? "smug" : "dot", ears: 1, wag: c.t * 1.5 }, false, 0.4); },
};
const puffSmall = (c: Ctx, u: number) => { const k = q(clamp01((u - 0.9) / 0.5), 16); if (k >= 16 || k < 0) return; card(c, `puff${k}`, 300, 300, (pen) => fxPuff(pen, k), [MOV0 + 4.0 * 0.75 + 1.35, 0.2, 7.5], 0.6, 0.6); };
void fxConfetti; void fxBanner; void fxScore; void quad; void tri; void fxWord; void lidAt; void tier; void person; void hills; void fxSay; void fxThink; void fxPlane; void fxX; void fxCal; void fxDoc; void palm; void rng; void rrect; void txt; void TOTAL; void VfxRig; void battle; void forestAir; void featherBurst; void flag; void waveFlags; void word; void banner; void stay; void sayB; void ramp; void puff; void confetti; void hop; void jolt; void plasterTex; void blockTex; void boardsTex; void bearSide; void atN; void fxNote; void fxHeartFx; void fxSmoke; void fxBoom; void cloudHD; void NOINK; void LS; void sub; void strawTex; void lineStart; void tentG; void church; void hedge; void handMesh; void stool; void canvasTex; void CANV; void paintingTex; void signTexG; void starTex; void STAR; void odTex; void OD; void ODB; void dirtTex; void fxZ;
export type { BearOpts, DogOpts };
