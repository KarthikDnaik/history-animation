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


// =====================================================================================================================
// "The submarine that sank a train" (USS Barb, Karafuto, 23 July 1945). Sets: COAST (night/day) + SUBINT (control room).
import { fxIdea, fxEnvelope, fxRocket, fxExhaust, fxFlameAt } from "./toon";
import { easeOut, easeIn } from "./story";

// ---------------- painted textures ----------------
const sandTex = () => ctex("sandK", 1024, 1024, (g, r) => {
  g.fillStyle = "#a89070"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 80; i++) blot(g, r() * 1024, r() * 1024, U2(r, 40, 200), r() < 0.55 ? "120,96,70" : "200,184,150", U2(r, 0.08, 0.22));
  for (let k = 0; k < 2400; k++) { g.fillStyle = r() < 0.5 ? "rgba(240,230,210,0.3)" : "rgba(60,44,30,0.25)"; g.fillRect(r() * 1024, r() * 1024, 2 + 2 * r(), 2 + 2 * r()); }
  speck(g, r, 1024, 1024, 8000, 0.06);
});
const grassTexK = () => ctex("grassK", 1024, 1024, (g, r) => {
  g.fillStyle = "#56603a"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 90; i++) blot(g, r() * 1024, r() * 1024, U2(r, 40, 200), r() < 0.5 ? "50,62,34" : "130,128,80", U2(r, 0.1, 0.25));
  for (let k = 0; k < 3000; k++) { const x = r() * 1024, y = r() * 1024; g.strokeStyle = r() < 0.5 ? "rgba(140,150,90,0.4)" : "rgba(40,50,26,0.4)"; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 4 * (r() - 0.5), y - 10 - 8 * r()); g.stroke(); }
});
const seaTexK = () => ctex("seaK", 1024, 1024, (g, r) => {
  g.fillStyle = "#2c5e7c"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 60; i++) blot(g, r() * 1024, r() * 1024, U2(r, 60, 240), r() < 0.5 ? "20,56,84" : "84,140,164", U2(r, 0.1, 0.25));
  g.lineCap = "round";
  for (let i = 0; i < 160; i++) { const x = r() * 1024, y = r() * 1024, L = U2(r, 20, 70); g.strokeStyle = `rgba(24,64,94,${U2(r, 0.3, 0.6)})`; g.lineWidth = U2(r, 3, 7); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + L / 2, y - 8, x + L, y); g.stroke(); }
  for (let i = 0; i < 60; i++) { const x = r() * 1024, y = r() * 1024, L = U2(r, 14, 46); g.strokeStyle = `rgba(230,240,246,${U2(r, 0.4, 0.8)})`; g.lineWidth = U2(r, 3, 6); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + L / 2, y - 6, x + L, y); g.stroke(); }
});
const foamTex = () => ctex("foamK", 1024, 128, (g, r) => {
  g.clearRect(0, 0, 1024, 128);
  for (let i = 0; i < 260; i++) { const x = r() * 1024, y = 30 + 70 * r(); g.fillStyle = `rgba(240,246,250,${U2(r, 0.3, 0.8)})`; g.beginPath(); g.ellipse(x, y, U2(r, 10, 40), U2(r, 3, 8), 0, 0, 6.3); g.fill(); }
});
const hullTexK = () => ctex("hullK", 512, 512, (g, r) => {
  g.fillStyle = "#4c535c"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 40; i++) blot(g, r() * 512, r() * 512, U2(r, 30, 140), r() < 0.6 ? "30,34,40" : "150,158,168", U2(r, 0.06, 0.16));
  for (let i = 0; i < 24; i++) { const x = r() * 512; g.fillStyle = "rgba(110,70,44,0.25)"; g.fillRect(x, 160 + r() * 200, U2(r, 3, 9), 300); }
  for (let y = 40; y < 512; y += 64) { g.fillStyle = "rgba(20,22,26,0.25)"; g.fillRect(0, y, 512, 2); }
});
const numTex = () => ctex("num220", 512, 256, (g) => { g.clearRect(0, 0, 512, 256); g.fillStyle = "#f2f0e8"; g.font = "900 190px 'Inter', Arial, sans-serif"; g.textAlign = "center"; g.fillText("220", 256, 200); });
const usFlag = () => ctex("usFlag", 600, 316, (g) => {
  for (let k = 0; k < 13; k++) { g.fillStyle = k % 2 ? "#f4f0e8" : "#b8283a"; g.fillRect(0, (k * 316) / 13, 600, 316 / 13 + 1); }
  g.fillStyle = "#2a3a6a"; g.fillRect(0, 0, 250, 170);
  g.fillStyle = "#f4f0e8"; for (let i = 0; i < 6; i++) for (let j = 0; j < 8; j++) { g.beginPath(); g.arc(18 + 30 * j, 16 + 28 * i, 5, 0, 6.3); g.fill(); }
});
const chargeTex = () => ctex("charge55", 512, 384, (g, r) => {
  g.fillStyle = "#7a6a44"; g.fillRect(0, 0, 512, 384);
  for (let i = 0; i < 20; i++) blot(g, r() * 512, r() * 384, U2(r, 30, 120), "40,30,16", 0.12);
  g.fillStyle = "#1e1a14"; g.font = "900 120px 'Inter', Arial, sans-serif"; g.textAlign = "center"; g.fillText("55 LB", 256, 190);
  g.font = "bold 60px 'Inter', Arial, sans-serif"; g.fillText("TNT", 256, 290);
  g.strokeStyle = "#1e1a14"; g.lineWidth = 10; g.strokeRect(14, 14, 484, 356);
});
const plasterJ = () => ctex("plasterJ", 512, 512, (g, r) => { g.fillStyle = "#d8ccb0"; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 30; i++) blot(g, r() * 512, r() * 512, U2(r, 30, 120), "110,90,60", 0.12); g.fillStyle = "#4a3420"; for (const x of [0, 170, 340, 506]) g.fillRect(x, 0, 12, 512); g.fillRect(0, 0, 512, 14); g.fillRect(0, 250, 512, 10); speck(g, r, 512, 512, 3000, 0.05); });

const SLEEPER = () => W_("sleeperK", "#5e4430");
const RAIL = () => lam("railK", () => ({ color: "#6a6460" }));
const IRON = () => lam("ironK", () => ({ color: "#2e2c2c" }));
const HULL = () => lam("hullKM", () => ({ map: rep(hullTexK(), 3, 1) }));
const DECK = () => W_("deckK", "#6a5c4a");

// ---------------- geometry ----------------
// COAST: railway along x on an embankment (top EMB) at z 0, sea side +z. Beach z 2.5 .. 11, surf at z ~11, sea beyond.
// Bushes z -3 .. -8, pine wood beyond, mountains far. USS Barb SUBC (hull along x, bow -x), bridge floor at BRY (crew there).
// The charge CH sits under the sea-side rail at x 0. Town (day only) behind the track at x -10..14, z -14..-26.
export const EMB = 0.8, RAILY = EMB + 0.39, CH: V3 = [0, EMB + 0.3, 0.9];
export const SUBC: V3 = [14, 0, 30], BRY = 4.0, SUBX = (dx: number) => SUBC[0] + dx;
export const BRIDGE: V3 = [SUBC[0] + 0.6, BRY, SUBC[2]];
export const LAND: V3 = [3, 0, 9.6];
const ballastTexK = () => ctex("ballastK", 512, 512, (g, r) => { g.fillStyle = "#6e665c"; g.fillRect(0, 0, 512, 512); for (let k = 0; k < 3000; k++) { g.fillStyle = r() < 0.5 ? "rgba(170,162,150,0.6)" : "rgba(40,36,32,0.5)"; g.beginPath(); g.arc(r() * 512, r() * 512, 2 + 4 * r(), 0, 6.3); g.fill(); } });
const trackK = (b: Batch, x0: number, x1: number, y: number) => {
  b.add(new THREE.BoxGeometry(x1 - x0, 0.3, 3.0).translate((x0 + x1) / 2, y, 0), lam("ballastKM", () => ({ map: rep(ballastTexK(), 60, 1) })));
  for (let x = x0 + 0.4; x < x1; x += 0.8) b.add(new THREE.BoxGeometry(0.26, 0.14, 2.5).translate(x, y + 0.2, 0), SLEEPER());
  for (const d of [-0.72, 0.72]) b.add(new THREE.BoxGeometry(x1 - x0, 0.12, 0.1).translate((x0 + x1) / 2, y + 0.33, d), RAIL());
};
const embank = (b: Batch) => {
  const M = lam("embM", () => ({ map: rep(sandTex(), 30, 1), color: "#9a8a6e" }));
  b.add(boxGeo(V(-400, 0, -1.6), V(400, EMB - 0.15, 1.6)), M);
  for (const s of [-1, 1]) b.add(new THREE.BoxGeometry(800, 0.1, 1.6).rotateX(s * 0.5).translate(0, (EMB - 0.15) / 2, s * 2.0), M);
};
/** steam locomotive + tender, nose toward +x, rails top at local y 0.33 */
const locoK = (b: Batch) => {
  const Bk = C("#1e1c1c"), Gr = C("#2a2a2e"), Rd = C("#7a2a22"), Br = C("#b89040");
  b.add(boxGeo(V(-3.2, 0.75, -1.1), V(3.6, 1.0, 1.1)), Bk);
  b.add(new THREE.CylinderGeometry(0.78, 0.78, 4.2, 24).rotateZ(Math.PI / 2).translate(1.3, 1.85, 0), Gr);
  b.add(new THREE.CylinderGeometry(0.82, 0.82, 0.9, 24).rotateZ(Math.PI / 2).translate(3.4, 1.85, 0), Bk);
  b.add(new THREE.CylinderGeometry(0.26, 0.2, 1.1, 14).translate(3.0, 3.0, 0), Bk);
  b.add(new THREE.SphereGeometry(0.36, 14, 10).translate(1.6, 2.65, 0), Br);
  b.add(boxGeo(V(-2.2, 1.0, -1.15), V(-0.8, 3.1, 1.15)), Gr); b.add(boxGeo(V(-2.35, 3.1, -1.3), V(-0.65, 3.25, 1.3)), Bk);
  for (const s of [-1, 1]) b.add(boxGeo(V(-2.0, 2.0, s * 1.16 - 0.02), V(-1.0, 2.8, s * 1.16 + 0.02)), lam("cabWin", () => ({ color: "#ffd890", emissive: "#ff9a30", emissiveIntensity: 0.8 })));
  b.add(new THREE.ConeGeometry(0.9, 1.0, 4).rotateZ(-Math.PI / 2).rotateX(Math.PI / 4).scale(1, 1, 1.1).translate(4.3, 0.8, 0), Rd);
  for (const x of [-1.6, 0.0, 1.6]) for (const s of [-0.85, 0.85]) b.add(new THREE.CylinderGeometry(0.62, 0.62, 0.12, 20).rotateX(Math.PI / 2).translate(x, 0.65, s), Rd);
  for (const s of [-0.95, 0.95]) b.add(boxGeo(V(-1.6, 0.6, s - 0.03), V(1.6, 0.7, s + 0.03)), C("#9a9a90"));
  b.add(new THREE.CylinderGeometry(0.28, 0.28, 0.2, 16).rotateZ(Math.PI / 2).translate(3.9, 2.4, 0), lam("headL", () => ({ color: "#fff4c8", emissive: "#ffd070", emissiveIntensity: 3 })));
  b.add(boxGeo(V(-6.6, 0.75, -1.1), V(-3.5, 2.5, 1.1)), Gr); b.add(boxGeo(V(-6.4, 2.5, -0.9), V(-3.7, 2.8, 0.9)), Bk);
  for (const x of [-6.0, -4.1]) for (const s of [-0.85, 0.85]) b.add(new THREE.CylinderGeometry(0.45, 0.45, 0.12, 16).rotateX(Math.PI / 2).translate(x, 0.5, s), Bk);
};
/** closed boxcar (kind 0), passenger car (1), mail car (2); centred at local x, length 5 */
const carK = (b: Batch, x: number, kind = 0, m?: THREE.Matrix4) => {
  const Bk = C("#1e1c1c"), body = kind === 1 ? C("#4a3a5a") : kind === 2 ? C("#5a3a2a") : W_("boxcarK", "#6a3a26");
  b.add(boxGeo(V(x - 2.5, 0.75, -1.15), V(x + 2.5, 0.95, 1.15)), Bk, m);
  b.add(boxGeo(V(x - 2.45, 0.95, -1.1), V(x + 2.45, 2.9, 1.1)), body, m);
  b.add(boxGeo(V(x - 2.55, 2.9, -1.2), V(x + 2.55, 3.05, 1.2)), C("#2a2622"), m);
  if (kind === 1) for (let k = 0; k < 5; k++) for (const s of [-1, 1]) b.add(boxGeo(V(x - 2 + 0.9 * k, 1.8, s * 1.11 - 0.01), V(x - 1.5 + 0.9 * k, 2.4, s * 1.11 + 0.01)), lam("carWin", () => ({ color: "#ffd890", emissive: "#ff9a30", emissiveIntensity: 0.9 })), m);
  else for (const s of [-1, 1]) b.add(boxGeo(V(x - 0.6, 1.0, s * 1.11 - 0.01), V(x + 0.6, 2.6, s * 1.11 + 0.01)), C("#3a2418"), m);
  for (const dx of [-1.6, 1.6]) for (const s of [-0.85, 0.85]) b.add(new THREE.CylinderGeometry(0.45, 0.45, 0.12, 16).rotateX(Math.PI / 2).translate(x + dx, 0.5, s), Bk, m);
};
export const CARS: number[] = [0, 0, 0, 1, 2, 0, 0, 0];
/** USS Barb, origin at waterline centre, bow toward -x */
const barbSub = (b: Batch) => {
  const H = HULL(), D = C("#3a3e44"), DK = C("#22252a");
  b.add(new THREE.CapsuleGeometry(1.7, 34, 8, 24).rotateZ(Math.PI / 2).scale(1, 0.62, 1).translate(0, 0.25, 0), H);
  b.add(new THREE.ConeGeometry(1.7, 5, 24).rotateZ(Math.PI / 2).scale(1, 0.62, 1).translate(-19.5, 0.25, 0), H);
  b.add(boxGeo(V(-19, 1.12, -1.2), V(17, 1.32, 1.2)), DECK());
  for (let x = -18; x < 17; x += 1.2) b.add(boxGeo(V(x, 1.321, -1.2), V(x + 0.04, 1.33, 1.2)), C("#4a4034"));
  // sail / conning tower with a recessed bridge
  b.add(boxGeo(V(-2.6, 1.32, -1.15), V(3.6, BRY - 0.05, 1.15)), H);
  b.add(new THREE.CylinderGeometry(1.15, 1.15, BRY - 1.37, 20, 1, false, Math.PI, Math.PI).translate(-2.6, (BRY + 1.27) / 2, 0), H);
  b.add(boxGeo(V(-3.7, BRY - 0.05, -1.15), V(3.6, BRY + 0.02, 1.15)), D); // bridge floor
  for (const s of [-1, 1]) b.add(boxGeo(V(-3.7, BRY, s * 1.15 - 0.06), V(3.6, BRY + 0.95, s * 1.15 + 0.06)), H);
  b.add(boxGeo(V(-3.75, BRY, -1.15), V(-3.62, BRY + 0.95, 1.15)), H);
  for (const x of [0.6, 1.6]) b.add(new THREE.CylinderGeometry(0.12, 0.14, 4.6, 10).translate(x, BRY + 2.3, 0), DK);
  b.add(boxGeo(V(0.4, BRY + 4.4, -0.25), V(1.9, BRY + 4.6, 0.25)), DK);
  b.add(new THREE.CylinderGeometry(0.04, 0.04, 3, 6).translate(3.2, BRY + 1.5, 0), DK);
  for (const s of [-1, 1]) b.add(new THREE.PlaneGeometry(2.6, 1.3).rotateY(s > 0 ? 0 : Math.PI).translate(0.8, 2.5, s * 1.17), lam("numM", () => ({ map: numTex(), transparent: true, depthWrite: false })));
  // 5-inch deck gun forward, rocket rack further forward
  b.add(new THREE.CylinderGeometry(0.5, 0.6, 0.6, 16).translate(-7, 1.62, 0), D);
  b.add(new THREE.CylinderGeometry(0.11, 0.11, 3.2, 10).rotateZ(Math.PI / 2 - 0.15).translate(-8.6, 2.05, 0), DK);
  // rocket launcher: a tilted rack of tubes aimed over the bow quarter toward the shore (-z)
  const rk = M4(-12.5, 1.32, 0, 0);
  b.add(boxGeo(V(-1.0, 0, -0.9), V(1.0, 0.25, 0.9)), D, rk);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) b.add(new THREE.CylinderGeometry(0.12, 0.12, 2.2, 10).rotateX(-1.0).translate(-0.6 + 0.4 * i, 0.9 + 0.28 * j, -0.2 + 0.18 * j), DK, rk);
  // flagstaff aft
  b.add(new THREE.CylinderGeometry(0.03, 0.03, 2.2, 6).translate(15.5, 2.4, 0), DK);
};
const flagK = (s: SetBuild) => flag(s, "us", SUBC[0] + 15.5, 3.45, SUBC[2], 1.3, 0.7, usFlag, 0);
/** rubber landing boat, origin at waterline centre, length along x */
const boatK = (b: Batch) => {
  const R = lam("rubK", () => ({ color: "#3e423e" }));
  b.add(new THREE.TorusGeometry(1.0, 0.28, 10, 24).scale(1.55, 0.7, 1).rotateX(Math.PI / 2).translate(0, 0.18, 0), R);
  b.add(new THREE.CylinderGeometry(1.0, 1.0, 0.1, 24).scale(1.55, 1, 0.8).translate(0, 0.0, 0), C("#2a2c2a"));
};
const torpedoK = (b: Batch) => {
  const G = C("#5a5e62");
  b.add(new THREE.CylinderGeometry(0.27, 0.27, 4.2, 18).rotateZ(Math.PI / 2), G);
  b.add(new THREE.SphereGeometry(0.27, 18, 12).scale(1.8, 1, 1).translate(-2.1, 0, 0), C("#b89040"));
  b.add(new THREE.ConeGeometry(0.27, 0.6, 18).rotateZ(-Math.PI / 2).translate(2.4, 0, 0), G);
  for (const r of [0, Math.PI / 2]) b.add(new THREE.BoxGeometry(0.3, 0.7, 0.03).rotateX(r).translate(2.5, 0, 0), C("#3a3c3e"));
  b.add(new THREE.CylinderGeometry(0.2, 0.2, 0.04, 8).rotateZ(Math.PI / 2).translate(2.75, 0, 0), C("#b89040"));
};
const pineK = (b: Batch, x: number, z: number, H: number, k: number) => {
  b.add(new THREE.CylinderGeometry(0.12 * H / 8, 0.2 * H / 8, H * 0.3, 6).translate(x, H * 0.15, z), W_("pineTK", "#4a3424"));
  for (let i = 0; i < 3; i++) b.add(new THREE.ConeGeometry(H * (0.26 - 0.06 * i), H * 0.45, 9).translate(x, H * (0.38 + 0.2 * i), z), lam("pineK" + ((k + i) % 2), () => ({ color: ["#2e4a34", "#3a5a40"][(k + i) % 2] })));
};
const houseJ = (b: Batch, x: number, z: number, w: number, d: number, ry = 0) => {
  const m = M4(x, 0, z, ry);
  b.add(boxGeo(V(-w / 2, 0, -d / 2), V(w / 2, 2.6, d / 2)), lam("plJ", () => ({ map: plasterJ() })), m);
  b.add(new THREE.ConeGeometry(1, 1, 4).rotateY(Math.PI / 4).scale((w / 2 + 0.7) * 1.414, 1.7, (d / 2 + 0.7) * 1.414).translate(0, 3.45, 0), lam("roofJ", () => ({ color: "#3a3c44" })), m);
  b.add(new THREE.PlaneGeometry(1.0, 1.6).translate(0, 0.8, d / 2 + 0.01), C("#3a2a1c"), m);
};
const mountainsK = (b: Batch) => {
  for (let i = 0; i < 14; i++) { const x = -420 + 60 * i + 20 * hh(i, 3), z = -160 - 60 * hh(i, 4), h = 40 + 40 * hh(i, 5); b.add(new THREE.ConeGeometry(h * 1.6, h, 7).translate(x, h / 2 - 2, z), lam("mtK" + (i % 2), () => ({ color: ["#4a5a52", "#56645a"][i % 2] }))); }
};

// ---------------- builders ----------------
const coast = (s: SetBuild) => {
  const { b } = s;
  b.add(plane(-500, 500, -500, 11.6, 1, 0), lam("sandM", () => ({ map: rep(sandTex(), 60, 30) })));
  b.add(plane(-500, 500, -500, -3.2, 1, 0.01), lam("grassM", () => ({ map: rep(grassTexK(), 60, 30) })));
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(3000, 1500).rotateX(-Math.PI / 2).translate(0, 0.03, 11.4 + 750), lam("seaKM", () => ({ map: rep(seaTexK(), 125, 62) })));
  sea.receiveShadow = true; s.root.add(sea); s.dyn.sea = sea;
  for (let k = 0; k < 3; k++) b.add(new THREE.PlaneGeometry(1000, 0.9).rotateX(-Math.PI / 2).translate(0, 0.05 + 0.005 * k, 11.4 + 1.3 * k), lam("foam" + k, () => ({ map: rep(foamTex(), 40, 1), transparent: true, depthWrite: false })));
  embank(b); trackK(b, -400, 400, EMB - 0.15);
  for (let k = 0; k < 90; k++) { const x = -60 + 120 * hh(k, 11), z = -3.4 - 5 * hh(k, 12); scrub(b, x, z, 1.2 + 0.8 * hh(k, 13), k, k % 2 ? "#4a5a32" : "#5a6a3a"); }
  for (let k = 0; k < 120; k++) { const x = -90 + 180 * hh(k, 21), z = -9 - 45 * hh(k, 22); if (Math.abs(x) < 16 && z > -28 && z < -12) continue; pineK(b, x, z, 7 + 6 * hh(k, 23), k); }
  for (let k = 0; k < 18; k++) { const x = -30 + 60 * hh(k, 31), z = 3 + 6 * hh(k, 32); b.add(new THREE.SphereGeometry(0.15 + 0.2 * hh(k, 33), 8, 6).scale(1, 0.5, 1).translate(x, 0.04, z), C("#6a645c")); }
  mountainsK(b);
  sub(s, "town", (tb) => { for (const [x, z, w, d, ry] of [[-8, -16, 5, 4, 0.1], [-1, -18, 6, 4, -0.05], [6, -15, 4.5, 4, 0.15], [12, -19, 5, 4.5, 0], [-12, -23, 6, 5, 0.2], [3, -25, 7, 5, 0], [9, -26, 5, 4, -0.1]] as number[][]) houseJ(tb, x, z, w, d, ry);
    tb.add(boxGeo(V(-4, 0, -32), V(6, 6, -28)), lam("factK", () => ({ color: "#6a5a50" }))); tb.add(new THREE.CylinderGeometry(0.6, 0.8, 12, 12).translate(4, 6, -30), C("#5a4a44")); });
  sub(s, "sub", (sb) => barbSub(sb)); s.dyn.sub.position.set(...SUBC);
  flagK(s);
  { const h = handMesh(); s.root.add(h); s.dyn.hand = h; }
  grp(s, "boat1", [0, 0, 0], 0, (bb) => boatK(bb)); grp(s, "boat2", [0, 0, 0], 0, (bb) => boatK(bb));
  grp(s, "peri", [6, 0, 16], 0, (pb) => { pb.add(new THREE.CylinderGeometry(0.1, 0.1, 2.4, 10).translate(0, 1.2, 0), C("#2a2c30")); pb.add(boxGeo(V(-0.18, 2.3, -0.12), V(0.18, 2.6, 0.12)), C("#2a2c30")); pb.add(new THREE.PlaneGeometry(0.2, 0.16).translate(0, 2.45, -0.125).rotateY(Math.PI), lam("periGl", () => ({ color: "#bfe0f0", emissive: "#6a9ab8", emissiveIntensity: 0.6 }))); });
  grp(s, "torp", [1.5, 0.12, 5.5], 0.3, (tb) => { const t = new Batch(); void t; torpedoK(tb); });
  s.dyn.torp.rotation.z = 0.35;
  // the charge (box + wire to a switch under the sea-side rail)
  grp(s, "charge", [CH[0], 0, CH[2]], 0, (cb) => { cb.add(boxGeo(V(-0.25, EMB - 0.05, 0.25), V(0.25, EMB + 0.3, 0.6)), lam("chM", () => ({ map: chargeTex() }))); cb.add(beamBetween(V(0, EMB + 0.2, 0.25), V(0.0, EMB + 0.28, -0.1), 0.015, 5), C("#a02828")); });
  grp(s, "switch", [CH[0], 0, 0.72], 0, (wb) => { wb.add(boxGeo(V(-0.09, EMB + 0.2, -0.07), V(0.09, EMB + 0.27, 0.07)), C("#8a8a90")); wb.add(boxGeo(V(-0.02, EMB + 0.27, -0.02), V(0.02, EMB + 0.33, 0.02)), C("#c02828")); });
  // the train: loco separate (it gets thrown), cars behind
  grp(s, "loco", [0, EMB - 0.15 + 0.05, 0], 0, (lb) => locoK(lb));
  grp(s, "cars", [0, EMB - 0.15 + 0.05, 0], 0, (cb) => CARS.forEach((k, i) => carK(cb, -9.4 - 5.3 * i, k)));
  // the wreck: cars piled and tipped onto the beach side
  grp(s, "wreck", [0, 0, 0], 0, (wb) => {
    const P: [number, number, number, number, number, number][] = [[-8, 0.9, 2.6, 0.4, 0.5, 1.1], [-12, 0.6, 3.4, -0.3, -0.2, 1.4], [-11, 2.8, 2.2, 0.6, 0.3, 0.5], [-17, 0.8, 2.0, 0.2, 0.15, 0.3], [-20, 1.6, 1.0, -0.5, -0.4, 0.2], [-25, 0.9, 0.4, 0.1, 0.05, 0.1], [-5, 0.5, 4.6, 1.2, 0.2, 1.5]];
    P.forEach(([x, y, z, ry, rz, rx], i) => { const m = new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), V(1, 1, 1)); carK(wb, 0, CARS[i % CARS.length], m); });
    const lm = new THREE.Matrix4().compose(V(5, 0.9, 3.2), new THREE.Quaternion().setFromEuler(new THREE.Euler(1.4, -0.5, 0.3)), V(1, 1, 1)); const lb = new Batch(); void lb;
    for (let k = 0; k < 14; k++) wb.add(boxGeo(V(-0.3, 0, -0.15), V(0.3, 0.12, 0.15)), SLEEPER(), new THREE.Matrix4().compose(V(-14 + 24 * hh(k, 41), 0.1, 1.5 + 4 * hh(k, 42)), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 3 * hh(k, 43), 0.4 * hh(k, 44))), V(1.5, 1, 4)));
    void lm;
  });
};
// SUBINT: control room, camera on +z looking -z. Periscope PERI at the origin, chart table CHART, curved hull walls.
export const PERI: V3 = [0, 0, -0.4], CHART: V3 = [1.5, 0.9, -1.3];
const subint = (s: SetBuild) => {
  const { b } = s;
  const WALL = lam("intWall", () => ({ map: rep(plasterTex("int", "#9aa294", "50,56,50"), 4, 2), side: THREE.DoubleSide }));
  b.add(new THREE.CylinderGeometry(2.4, 2.4, 12, 32, 1, true, Math.PI / 2, Math.PI).rotateZ(Math.PI / 2).translate(0, 1.2, 0.6), WALL);
  b.add(plane(-6, 6, -2.4, 3, 1, 0), lam("intFloor", () => ({ map: rep(boardsTex("intF", [96, 90, 80]), 4, 2) })));
  for (let k = 0; k < 7; k++) { const a = 0.35 + 0.33 * k; b.add(new THREE.CylinderGeometry(0.05 + 0.03 * (k % 2), 0.05 + 0.03 * (k % 2), 12, 10).rotateZ(Math.PI / 2).translate(0, 1.2 + 2.2 * Math.cos(a), 0.6 - 2.2 * Math.sin(a)), C(["#8a6a3a", "#5a6a5a", "#a03a2a", "#6a6a6a"][k % 4])); }
  for (const [x, y] of [[-1.6, 1.9], [-0.9, 2.2], [1.0, 2.1], [2.2, 1.6], [-2.4, 1.4]] as number[][]) { const z = 0.6 - Math.sqrt(Math.max(0, 2.35 ** 2 - (y - 1.2) ** 2)) + 0.03; b.add(new THREE.CylinderGeometry(0.16, 0.16, 0.06, 20).rotateX(Math.PI / 2).translate(x, y, z), C("#2a2a2a")); b.add(new THREE.CircleGeometry(0.13, 20).translate(x, y, z + 0.035), C("#efe6cc")); b.add(new THREE.BoxGeometry(0.01, 0.11, 0.01).rotateZ(0.6 * x).translate(x, y, z + 0.04), C("#c02828")); }
  for (const x of [-2.0, 2.6]) b.add(new THREE.TorusGeometry(0.22, 0.03, 8, 20).translate(x, 1.1, -1.0), C("#b8282a"));
  b.add(new THREE.CylinderGeometry(0.12, 0.12, 3.6, 16).translate(PERI[0], 1.8, PERI[2]), C("#4a4e52"));
  b.add(boxGeo(V(-0.2, 1.4, PERI[2] - 0.15), V(0.2, 1.75, PERI[2] + 0.2)), C("#3a3e42"));
  for (const sx of [-1, 1]) b.add(new THREE.CylinderGeometry(0.03, 0.03, 0.3, 8).rotateZ(Math.PI / 2).translate(sx * 0.33, 1.5, PERI[2]), C("#2a2a2a"));
  plankTable(b, CHART[0], CHART[2], 1.2, 0.8, CHART[1]);
  b.add(new THREE.PlaneGeometry(1.0, 0.6).rotateX(-Math.PI / 2).translate(CHART[0], CHART[1] + 0.005, CHART[2]), lam("chartM", () => ({ color: "#d8e0c8" })));
  for (const x of [-1.2, 1.0]) b.add(new THREE.SphereGeometry(0.08, 12, 8).translate(x, 3.1, 0.2), lam("bulbR", () => ({ color: "#fff0c0", emissive: "#ffb050", emissiveIntensity: 3 })));
};
export const BUILD: Record<SetId, (s: SetBuild) => void> = { coast, subint };

// ---------------- dynamic objects per shot ----------------
const T0s = (id: number) => SHOTS[id - 1].a / FPS;
/** the moment the second train hits the switch */
export const TB = () => LS(13) - 0.05;
/** explosion age at time t in shot id (hook shots replay it), or null before it */
export const boomAge = (t: number, id: number): number | null => {
  if (id === 1) return t * 0.8 + 0.3;
  if (id === 2) return t - T0s(2) + 0.9;
  if (id >= 30) return t - TB();
  return null;
};
/** loco nose x (local origin) for the shots where the train runs */
export const locoX = (t: number, id: number): number | null => {
  const u = t - T0s(id);
  switch (id) {
    case 15: return -16 + 9 * u;
    case 19: return -3.2 + 1.2 * u;
    case 22: return -70 + 9 * u;
    case 23: return -22 + 26 * u;
    case 28: return -70 + 12 * u;
    case 29: return -1.6 + 9 * (t - TB());
    default: return null;
  }
};
/** boat centres per shot (null = hidden) */
const boatsAt = (t: number, id: number): [V3, V3] | null => {
  const u = t - T0s(id);
  if (id === 5 || id === 6 || id === 8) return [[4 + 0.5 * u, 0, 18 - 0.9 * u], [7.5 + 0.5 * u, 0, 20 - 0.9 * u]];
  if (id === 27) return [[LAND[0], 0, LAND[2] + 1.6], [LAND[0] + 3.2, 0, LAND[2] + 2.0]];
  if (id === 28 || id === 31) return [[5 + 0.3 * u, 0, 17 + 0.9 * u], [8.5 + 0.3 * u, 0, 18.5 + 0.9 * u]];
  return null;
};
export const POSE: Partial<Record<SetId, (s: SetBuild, t: number, id: number) => void>> = {
  coast: (s, t, id) => {
    const day = SHOTS[id - 1].light !== "night";
    s.dyn.town.visible = day;
    s.dyn.peri.visible = id === 15;
    s.dyn.torp.visible = id === 16;
    const ba = boomAge(t, id), boomed = ba !== null && ba > -0.02;
    const lx = locoX(t, id);
    s.dyn.loco.visible = lx !== null || boomed; s.dyn.cars.visible = lx !== null;
    if (lx !== null) { s.dyn.loco.position.set(lx, EMB - 0.1, 0); s.dyn.loco.rotation.set(0, 0, 0); s.dyn.cars.position.set(lx, EMB - 0.1, 0); }
    if (boomed) {
      const u = Math.min(ba!, 2.4);
      s.dyn.loco.position.set(1.5 + 3.2 * u, EMB - 0.1 + 12 * u - 5 * u * u, 1.2 * u);
      s.dyn.loco.rotation.set(0.9 * u, 0.4 * u, 1.3 * u);
      if (ba! > 2.4) { s.dyn.loco.position.set(9.2, 0.2, 2.9); s.dyn.loco.rotation.set(1.45, 0.5, 0.25); }
    }
    s.dyn.wreck.visible = boomed;
    s.dyn.charge.visible = (id >= 20 && id <= 29 && id !== 22) || id === 6;
    if (id === 6) { s.dyn.charge.position.set(4.4, -EMB + 0.12, 18 - 0.9 * (t - T0s(6))); } else s.dyn.charge.position.set(CH[0], 0, CH[2]);
    s.dyn.hand.visible = id === 26; if (id === 26) { const u = clamp01((t - T0s(26) - 0.1) / 0.6); s.dyn.hand.position.set(0.25 - 0.25 * easeOut(u), EMB + 0.28, 1.25 - 0.5 * easeOut(u)); s.dyn.hand.rotation.set(0, -0.6, 0); s.dyn.switch.position.set(0.25 - 0.25 * easeOut(u), 0, 0.72 + 0.55 * (1 - easeOut(u))); } else s.dyn.switch.position.set(CH[0], 0, 0.72);
    s.dyn.switch.visible = id === 18 || id === 19 || id === 26 || id === 29;
    const bp = boatsAt(t, id);
    for (const [k, i] of [["boat1", 0], ["boat2", 1]] as [string, number][]) { const g = s.dyn[k]; g.visible = !!bp; if (bp) { g.position.set(bp[i][0], 0.04 * Math.sin(t * 2.2 + i), bp[i][2]); g.rotation.set(0.03 * Math.sin(t * 1.7 + i), 0.5 + 0.05 * Math.sin(t + i), 0.03 * Math.sin(t * 2.1)); } }
    s.dyn.sub.position.set(SUBC[0], 0.05 * Math.sin(t * 0.8), SUBC[2]);
    waveFlags(s, t);
  },
};

// ---------------- 2D cards ----------------
const glow = (c: Ctx, p: V3, w: number, a = 1, col = "255,214,140") => card(c, "glow" + col + q(a, 4), 256, 256, (pen) => { const g = pen.g, gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, `rgba(${col},${0.6 * a})`); gr.addColorStop(1, `rgba(${col},0)`); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); }, p, w, w, { glow: 1 });
const sweat = (c: Ctx, p: V3, sz = 1) => { const u = (c.t * 1.4) % 1; card(c, "drop", 200, 300, (pen) => { pen.poly([[100, 30], [150, 190], [100, 260], [50, 190]], "#9ad4f4", 10); pen.ell(85, 170, 12, 22, "#e8f6ff", 0); }, [p[0], p[1] - 0.12 * u * sz, p[2]], 0.08 * sz, 0.12 * sz); };
const fire = (c: Ctx, p: V3, w: number, i = 0) => { const k = q((c.t * 3 + hh(i, 7)) % 1, 6); card(c, "fireK" + k, 300, 400, (pen) => { fxFlameAt(pen, 150, 300, 90, k * 3); fxFlameAt(pen, 95, 330, 55, k * 3 + 1); fxFlameAt(pen, 210, 330, 60, k * 3 + 2); }, [p[0], p[1] + 0.55 * w, p[2]], w, 1.33 * w, { glow: 1 }); };
const smokeCol = (c: Ctx, p: V3, w: number, i = 0) => { for (let k = 0; k < 3; k++) { const u = (c.t * 0.35 + k / 3 + hh(i, 3)) % 1, kk = q(u, 12); card(c, `smkD${kk}`, 300, 300, (pen) => fxSmoke(pen, kk, [70, 66, 74]), [p[0] + 1.5 * u, p[1] + 5 * u, p[2] - 0.5], w * (0.6 + u), w * (0.6 + u)); } };
/** the big blast at the charge (age a) */
const blastK = (c: Ctx, a: number | null, big = 1, life = 1.3) => {
  if (a === null || a < -0.02) return;
  const o: V3 = [1.5, EMB + 1.2, 0.6];
  if (a < life) { const k = q(Math.max(0, a) / life, 24); card(c, `boom${k}`, 800, 800, (pen) => fxBoom(pen, k), [o[0], o[1] + 2.5 * big * Math.min(1, a * 2), o[2]], 13 * big, 13 * big, { glow: 1 }); }
  if (a < 0.25) glow(c, [o[0], o[1] + 1, o[2] + 1], 30 * big, 1 - a / 0.25, "255,230,170");
  for (let i = 0; i < 6; i++) { const b2 = a - 0.12 * i; if (b2 < 0 || b2 > 5) continue; const k = q(Math.min(1, b2 / 5), 30); card(c, `smk${k}`, 300, 300, (pen) => fxSmoke(pen, k, [80, 74, 82]), [o[0] + (i - 2.5) * 1.6 + 0.6 * b2, o[1] + 2 + 2.5 * b2 + i * 0.4, o[2] - 1 - 0.5 * b2], (4 + 3 * b2) * big, (4 + 3 * b2) * big); }
  for (let i = 0; i < 14; i++) { const v = a; if (v < 0 || v > 3.2) continue; const ang = (i / 14) * Math.PI * 2, sp = 5 + 6 * hh(i, 9), x = o[0] + Math.cos(ang) * sp * 0.6 * v, y = o[1] + (6 + 10 * hh(i, 8)) * v - 4.9 * v * v, z = o[2] + Math.sin(ang) * sp * 0.4 * v; if (y < 0) continue; card(c, "deb" + (i % 3), 120, 120, (pen) => pen.poly(rrect(20, 40, 100, 80, 6), ["#3a3230", "#6a3a26", "#2a2a2e"][i % 3], 6), [x, y, z], 0.5 + 0.4 * hh(i, 5), 0.5 + 0.4 * hh(i, 5), { rot: v * (3 + i) }); }
  if (a > 0.4) { fire(c, [-3, EMB, 1.5], 3.2, 1); fire(c, [-9, EMB, 2.5], 3.6, 2); fire(c, [3, 0.2, 3.4], 2.6, 3); fire(c, [-15, EMB, 1.8], 2.8, 4); fire(c, [-20, EMB, 1.0], 2.2, 5); smokeCol(c, [-6, 3, 1], 4, 1); smokeCol(c, [-16, 3, 1], 4, 2); }
};
/** wheel-on-switch spark at time ts */
const spark = (c: Ctx, ts: number, p: V3, w = 0.8) => { const u = c.t - ts; if (u < 0 || u > 0.35) return; card(c, "spk" + q(u / 0.35, 4), 400, 400, (pen) => fxBurst(pen, 0.2 + u * 3, "#fff0a0", 10, 30, 170), p, w, w, { glow: 1 }); };
const rocketFly = (c: Ctx, t0: number, from: V3, to: V3, i: number) => {
  const u = (c.t - t0) / 1.4; if (u < 0) return;
  if (u <= 1) { const p: V3 = [from[0] + (to[0] - from[0]) * u, from[1] + (to[1] - from[1]) * u + 14 * u * (1 - u), from[2] + (to[2] - from[2]) * u]; const k = q((c.t * 7) % 1, 4); card(c, "rktK", 480, 120, (pen) => fxRocket(pen, 0), p, 1.3, 0.33, { rot: 0.5 - 0.9 * u }); card(c, "exK" + k, 300, 160, (pen) => fxExhaust(pen, k * 1.7), [p[0] + 0.9, p[1] - 0.25 + 0.4 * u, p[2] + 0.4], 1.6, 0.85, { glow: 1, rot: 0.5 - 0.9 * u }); for (let j = 0; j < 4; j++) { const v = u - 0.08 * (j + 1); if (v < 0) continue; const pp: V3 = [from[0] + (to[0] - from[0]) * v, from[1] + (to[1] - from[1]) * v + 14 * v * (1 - v), from[2] + (to[2] - from[2]) * v]; const kk = q(Math.min(1, (u - v) * 3), 12); card(c, `smk${kk}`, 300, 300, (pen) => fxSmoke(pen, kk), pp, 1.2, 1.2); } }
  else { const a = (u - 1) * 1.4; if (a < 1.2) { const k = q(a / 1.2, 24); card(c, `boom${k}`, 800, 800, (pen) => fxBoom(pen, k), [to[0], to[1] + 2, to[2]], 9, 9, { glow: 1 }); } else fire(c, [to[0], to[1], to[2] + 2], 3, i); }
};
const periView = (c: Ctx, p: V3, w: number, trainU: number | null) => card(c, "peri" + (trainU === null ? "e" : q(trainU, 60)), 800, 800, (pen) => {
  const g = pen.g; g.fillStyle = "#0c0e12"; g.fillRect(0, 0, 800, 800);
  g.save(); g.beginPath(); g.arc(400, 400, 360, 0, 6.3); g.clip();
  const sky = g.createLinearGradient(0, 40, 0, 430); sky.addColorStop(0, "#f2b07a"); sky.addColorStop(1, "#ffd8a0"); g.fillStyle = sky; g.fillRect(0, 0, 800, 430);
  g.fillStyle = "#3a6a86"; g.fillRect(0, 430, 800, 400);
  for (let k = 0; k < 30; k++) { g.strokeStyle = "rgba(230,240,246,0.6)"; g.lineWidth = 4; const x = (k * 97) % 800, y = 460 + ((k * 53) % 330); g.beginPath(); g.moveTo(x, y); g.lineTo(x + 30, y - 4); g.stroke(); }
  if (trainU !== null) { g.fillStyle = "#5a6a52"; g.fillRect(0, 380, 800, 52); const x0 = -500 + 1400 * trainU; g.fillStyle = "#1e1c1c"; g.fillRect(x0, 340, 120, 50); g.fillRect(x0 + 90, 320, 22, 24); for (let k = 1; k < 6; k++) g.fillRect(x0 - 130 * k, 345, 120, 45); }
  g.restore();
  g.strokeStyle = "rgba(20,20,20,0.85)"; g.lineWidth = 4; g.beginPath(); g.moveTo(40, 400); g.lineTo(760, 400); g.moveTo(400, 40); g.lineTo(400, 760); g.stroke();
  for (let k = -6; k <= 6; k++) { g.beginPath(); g.moveTo(400 + 50 * k, 390); g.lineTo(400 + 50 * k, 410); g.stroke(); }
  g.strokeStyle = "#0c0e12"; g.lineWidth = 30; g.beginPath(); g.arc(400, 400, 372, 0, 6.3); g.stroke();
}, p, w, w);

// ---------------- cast ----------------
const SAIL = (v: number): Outfit => ({ jacket: ["#3a4a66", "#34425c", "#40506c"][v % 3], pants: "#2a3448", boots: "#1e1a18", hat: v % 4 === 3 ? "hair" : "dixie", hair: ["#3a2414", "#8a5a2a", "#2a1a12"][v % 3], belt: null, buttons: "#c8c0a0", skin: SKINS[v % 4], moustache: v % 5 === 2 ? "#4a3020" : undefined } as Outfit);
const SAILD = (v: number): Outfit => ({ ...SAIL(v), jacket: ["#7a96bc", "#6e8cb4", "#84a0c4"][v % 3], pants: "#34466a" } as Outfit);
const FLU: Outfit = { jacket: "#b49c6c", pants: "#a89060", boots: "#3a2414", hat: "peaked", hatCol: "#b49c6c", belt: "#5a3a1a", buttons: "#d8b850", skin: SKINS[0] } as Outfit;
const HAT: Outfit = { ...SAILD(1), hat: "dixie" } as Outfit;
const who = (c: Ctx, i: number, o: Outfit, key: string, p: V3, fo: FrontOpts & Act = {}, scale = 1) => pose(c, i, o, key, p[0], p[2], { mode: "stand", expr: "neutral", look: 0, ...fo }, scale, p[1]);
const P = (x: FrontOpts["prop"]) => x;
const sail = (c: Ctx, v: number, p: V3, fo: FrontOpts & Act = {}, day = false) => who(c, 100 + v, day ? SAILD(v) : SAIL(v), (day ? "sd" : "s") + (v % 8), p, fo);
const flu = (c: Ctx, p: V3, fo: FrontOpts & Act = {}) => who(c, 400, FLU, "flu", p, fo);
const ST = (id: number) => T0s(id);
const run = (c: Ctx, k: number, sp = 3.4) => ({ mode: "march" as const, phase: c.t * sp + 0.37 * k });
/** four sailors seated in a boat at centre b (boat yaw 0.5 rad), paddling */
const crew = (c: Ctx, b: V3, v0: number, expr: FrontOpts["expr"] = "stern", day = false) => {
  for (let k = 0; k < 4; k++) { const d = -1.05 + 0.7 * k, x = b[0] + d * Math.cos(0.5), z = b[2] - d * Math.sin(0.5) + (k % 2 ? 0.2 : -0.2); sail(c, v0 + k, [x, -0.3, z], { mode: "sit", expr, look: 0.3, lean: 0.12 * Math.sin(c.t * 4 + k), dy: 0.03 * Math.sin(c.t * 4 + k) }, day); }
};
const bridgeCrew = (c: Ctx, exprs: FrontOpts["expr"][], day = false, look = 0) => { const xs = [-2.4, -1.5, 0.6, 1.5]; exprs.forEach((e, k) => sail(c, 20 + k, [SUBX(xs[k]), BRY, SUBC[2] + 0.1 * (k % 2)], { expr: e, look }, day)); };

// ---------------- staging ----------------
const NIGHTBOOM = (c: Ctx, id: number, big = 1, life = 1.3) => blastK(c, boomAge(c.t, id), big, life);
export const STAGE: Record<number, StageFn> = {
  // 1 hook: from the sea, the sub in front, the train erupting on the shore
  1: (c) => { NIGHTBOOM(c, 1, 2.1, 2.8); bridgeCrew(c, ["shock", "awe", "shock", "awe"]); flu(c, [SUBX(-0.6), BRY, SUBC[2]], { expr: "grin", look: 0 }); },
  // 2 close: the engine tumbling out of the fireball
  2: (c) => { NIGHTBOOM(c, 2, 1.0, 2.6); },
  // 3 the bridge crew stare at the glow
  3: (c) => { bridgeCrew(c, ["awe", "shock", "awe", "grin"], false, -0.3); flu(c, [SUBX(-0.6), BRY, SUBC[2]], { expr: "smug", look: -0.2 }); glow(c, [SUBX(-1), BRY + 1.5, SUBC[2] - 2.5], 6, 0.6, "255,160,80"); },
  // 4 low on the rails: burning debris
  4: (c) => { fire(c, [-1.2, EMB, 0.4], 1.4, 1); fire(c, [1.4, EMB, -0.6], 1.0, 2); smokeCol(c, [0, 2, -1], 2, 3); },
  // 5 two rubber boats paddle for the beach
  5: (c) => { const u = c.t - ST(5); crew(c, [4 + 0.5 * u, 0, 18 - 0.9 * u], 0); crew(c, [7.5 + 0.5 * u, 0, 20 - 0.9 * u], 4); },
  // 6 close: the 55 lb charge on the boat floor
  6: (c) => { const u = c.t - ST(6); crew(c, [4 + 0.5 * u, 0, 18 - 0.9 * u], 0, "nervous"); },
  // 7 Fluckey on the bridge: escape plan
  7: (c) => { flu(c, [SUBX(0.2), BRY, SUBC[2]], { expr: "smug", look: 0.2, prop: P("point") }); sail(c, 21, [SUBX(1.2), BRY, SUBC[2] + 0.1], { expr: "nervous", look: -0.5 }); sayB(c, ST(7) + 0.2, "IF YOU GET STUCK...", [SUBX(0.75), BRY + 1.7, SUBC[2] + 0.3], 1.0, 2.2); sayB(c, A(3, "walk") - 0.1, "WALK TO SIBERIA!", [SUBX(0.75), BRY + 1.7, SUBC[2] + 0.3], 1.0, 3); },
  // 8 in the boat: a sailor gulps
  8: (c) => { const u = c.t - ST(8); crew(c, [4 + 0.5 * u, 0, 18 - 0.9 * u], 0, "nervous"); sweat(c, [4.4 + 0.5 * u, 1.35, 18.4 - 0.9 * u], 1.6); },
  // 9 (white flash) day: the Barb cruises off the coast
  9: (c) => { bridgeCrew(c, ["neutral", "smile_closed", "neutral", "neutral"], true, -0.2); flu(c, [SUBX(-0.6), BRY, SUBC[2]], { expr: "smug", look: 0.1 }, ); },
  // 10 control room: Fluckey at the periscope
  10: (c) => { flu(c, [PERI[0], 0, PERI[2] + 0.35], { expr: "stern", look: 0 }); sail(c, 30, [1.5, 0, -0.6], { expr: "neutral", look: -0.4 }, true); sail(c, 31, [-1.6, 0, -0.8], { expr: "neutral", look: 0.4 }, true); },
  // 11 periscope view: an empty sea
  11: (c) => { periView(c, [0, 1.6, 1.2], 1.25, null); },
  // 12 rockets leave the rack
  12: (c) => { bridgeCrew(c, ["awe", "grin", "awe", "grin"], true, -0.3); for (let k = 0; k < 6; k++) rocketFly(c, ST(12) + 0.15 + 0.22 * k, [SUBX(-12.5), 2.6, SUBC[2] - 0.6], [-8 + 4 * k, 1, -18 - 2 * (k % 3)], k); },
  // 13 the town takes the hits
  13: (c) => { for (let k = 0; k < 6; k++) rocketFly(c, ST(12) + 0.15 + 0.22 * k, [SUBX(-12.5), 2.6, SUBC[2] - 0.6], [-8 + 4 * k, 1, -18 - 2 * (k % 3)], k); },
  // 14 Fluckey grins on the bridge
  14: (c) => { flu(c, [SUBX(-0.6), BRY, SUBC[2]], { expr: "grin", look: 0.2, prop: P("point") }); smokeCol(c, [SUBX(-12.5), 2.8, SUBC[2] - 1], 1.2, 2); },
  // 15 a periscope in the water; a train runs along the shore
  15: (c) => { },
  // 16 a torpedo beached on the sand
  16: (c) => { sail(c, 3, [3.0, 0, 6.6], { expr: "dazed", look: -0.6, prop: P("shrug") }, true); card(c, "q", 300, 300, (pen) => fxQuestion(pen), [1.9, 1.15, 6.4], 0.45, 0.45); },
  // 17 control room: Hatfield gets the idea
  17: (c) => { who(c, 500, HAT, "hat", [0.85, 0, -0.5], { expr: "grin", look: 0.3, prop: P("point") }); const k = pop(c.t, ST(17) + 0.3); if (k > 0) card(c, "idea", 300, 320, (pen) => fxIdea(pen), [1.2, 2.15, -0.4], 0.5 * k, 0.53 * k, { glow: 1 }); flu(c, [-0.9, 0, -0.9], { expr: "awe", look: 0.5 }); },
  // 18 close: the switch under the rail
  18: (c) => { glow(c, [0.2, EMB + 0.4, 0.9], 0.9, 0.5, "200,220,255"); },
  // 19 close: a wheel rolls onto it -> spark
  19: (c) => { const lx = locoX(c.t, 19)!; if (lx + 1.6 > -0.05) spark(c, ST(19) + (0 - (-3.2 + 1.6)) / 1.2, [0, RAILY + 0.05, 0.85], 0.7); },
  // 20 (white flash) midnight: sailors scramble up the embankment
  20: (c) => { const u = c.t - ST(20); for (let k = 0; k < 5; k++) sail(c, k, [-2.2 + 1.0 * k, Math.min(EMB, 0.4 * u), 3.4 - 0.7 * u + 0.3 * (k % 2)], { ...run(c, k, 2.4), expr: "stern", look: -0.2 }); },
  // 21 close: digging beside the rail
  21: (c) => { for (let k = 0; k < 2; k++) sail(c, k, [-0.4 + 1.0 * k, EMB - 0.35, 1.7], { mode: "sit", expr: "stern", look: -0.3, prop: P("axe"), lean: 0.25 * Math.sin(c.t * 6 + k * 2) }); for (let k = 0; k < 3; k++) puffK(c, ST(21) + 0.2 + 0.45 * k, [0.1 + 0.3 * k, EMB + 0.2, 1.0], 0.5); },
  // 22 a headlight far down the track
  22: (c) => { const lx = locoX(c.t, 22)!; glow(c, [lx + 4, EMB + 2.4, 0], 16, 1, "255,240,190"); for (let k = 0; k < 3; k++) sail(c, k, [-0.6 + 0.9 * k, EMB - 0.2, 1.9 + 0.1 * k], { expr: "shock", look: -0.8 }); },
  // 23 it thunders past, the men flat on the slope
  23: (c) => { const lx = locoX(c.t, 23)!; glow(c, [lx + 4.2, EMB + 2.4, 0.3], 5, 1, "255,240,190"); for (let k = 0; k < 3; k++) sail(c, k, [-1.5 + 1.2 * k, 0, 3.3 + 0.2 * k], { expr: "shock", look: -0.5, dy: -0.55, lean: 0.2 }); },
  // 24 close: the charge, not yet set
  24: (c) => { },
  // 25 faces peeking out of the bushes
  25: (c) => { for (let k = 0; k < 4; k++) sail(c, k, [-1.2 + 0.8 * k, 0, -3.9 - 0.15 * (k % 2)], { expr: "nervous", look: 0.4 * Math.sin(c.t * 2 + k), dy: -0.55 }); },
  // 26 close: the hand sets the switch
  26: (c) => { },
  // 27 they run for the boats
  27: (c) => { const u = c.t - ST(27); for (let k = 0; k < 6; k++) sail(c, k, [-1.5 + 1.1 * k + 0.4 * u, 0, 4.0 + 2.2 * u + 0.4 * (k % 2)], { ...run(c, k, 4), expr: k % 2 ? "shock" : "stern", look: 0.2 }); },
  // 28 still paddling; the next train's lamp comes along the shore
  28: (c) => { const u = c.t - ST(28), lx = locoX(c.t, 28)!; crew(c, [5 + 0.3 * u, 0, 17 + 0.9 * u], 0, "nervous"); crew(c, [8.5 + 0.3 * u, 0, 18.5 + 0.9 * u], 4, "nervous"); glow(c, [lx + 4.2, EMB + 2.4, 0.3], 8, 1, "255,240,190"); },
  // 29 close: the wheel hits the switch
  29: (c) => { spark(c, TB(), [0, RAILY + 0.05, 0.85], 1.0); },
  // 30 the blast
  30: (c) => { NIGHTBOOM(c, 30, 1.2, 2.2); },
  // 31 from the boats: the fireball, 200 feet up
  31: (c) => { const u = c.t - ST(28); NIGHTBOOM(c, 31, 1.7, 4.2); crew(c, [5 + 0.3 * u, 0, 17 + 0.9 * u], 0, "shock"); crew(c, [8.5 + 0.3 * u, 0, 18.5 + 0.9 * u], 4, "awe"); },
  // 32 the wreck: cars piled up, burning
  32: (c) => { NIGHTBOOM(c, 32, 1.0); },
  // 33 close: mail fluttering down
  33: (c) => { NIGHTBOOM(c, 33, 1.0); for (let k = 0; k < 8; k++) { const u = ((c.t - ST(33)) * 0.5 + hh(k, 61)) % 1; card(c, "env", 400, 260, (pen) => fxEnvelope(pen), [-12 + 3 * hh(k, 62) + 0.4 * Math.sin(c.t * 2 + k), 4.5 - 4 * u, 3.2 + 1.5 * hh(k, 63)], 0.5, 0.33, { rot: 0.8 * Math.sin(c.t * 2.5 + k) }); } },
  // 34 back on the bridge, faces lit by the fire
  34: (c) => { bridgeCrew(c, ["grin", "laugh", "grin", "awe"], false, -0.3); flu(c, [SUBX(-0.6), BRY, SUBC[2]], { expr: "smug", look: -0.2 }); glow(c, [SUBX(-1), BRY + 1.5, SUBC[2] - 2.5], 6, 0.7, "255,160,80"); },
  // 35 final: the sub, the burning shore behind
  35: (c) => { NIGHTBOOM(c, 35, 1.0); bridgeCrew(c, ["grin", "laugh", "grin", "awe"], false, -0.3); flu(c, [SUBX(-0.6), BRY, SUBC[2]], { expr: "smug", look: 0 }); },
};
const puffK = (c: Ctx, at0: number, p: V3, size = 0.5, life = 0.45) => { const u = (c.t - at0) / life; if (u < 0 || u >= 1) return; const k = q(u, 16); card(c, `puffD${k}`, 300, 300, (pen) => fxSmoke(pen, k, [150, 126, 96]), [p[0], p[1] + 0.3 * u, p[2]], size * (0.6 + u), size * (0.6 + u)); };
export type { BearOpts, DogOpts };
