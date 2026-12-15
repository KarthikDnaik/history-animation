// Places and cast of "The man lightning hit seven times" (Roy Sullivan, Shenandoah National Park; 9:16 short, house style).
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
// "The man lightning hit seven times" (Roy Sullivan). Sets: PARK (road, overlook cliff, fire tower, pond), YARD, STATION.
import { fxIdea, fxFlameAt } from "./toon";
import { easeOut, easeIn } from "./story";

// ---------------- painted textures ----------------
const grassTexK = () => ctex("grassK", 1024, 1024, (g, r) => {
  g.fillStyle = "#56603a"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 90; i++) blot(g, r() * 1024, r() * 1024, U2(r, 40, 200), r() < 0.5 ? "50,62,34" : "130,128,80", U2(r, 0.1, 0.25));
  for (let k = 0; k < 3000; k++) { const x = r() * 1024, y = r() * 1024; g.strokeStyle = r() < 0.5 ? "rgba(140,150,90,0.4)" : "rgba(40,50,26,0.4)"; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 4 * (r() - 0.5), y - 10 - 8 * r()); g.stroke(); }
});
const roadTexK = () => ctex("roadK", 1024, 1024, (g, r) => {
  g.fillStyle = "#5c5a5c"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 70; i++) blot(g, r() * 1024, r() * 1024, U2(r, 40, 200), r() < 0.5 ? "40,38,42" : "140,134,126", U2(r, 0.08, 0.2));
  speck(g, r, 1024, 1024, 14000, 0.12);
  for (let k = 0; k < 9; k++) { g.strokeStyle = "rgba(34,30,34,0.5)"; g.lineWidth = 3; let x = r() * 1024, y = r() * 1024; g.beginPath(); g.moveTo(x, y); for (let i = 0; i < 9; i++) { x += 40 * (r() - 0.4); y += 34 * (r() - 0.4); g.lineTo(x, y); } g.stroke(); }
});
const dirtTexK = () => ctex("dirtK", 1024, 1024, (g, r) => {
  g.fillStyle = "#9a7c58"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 80; i++) blot(g, r() * 1024, r() * 1024, U2(r, 40, 180), r() < 0.55 ? "104,78,52" : "196,170,130", U2(r, 0.08, 0.22));
  for (let k = 0; k < 900; k++) { g.fillStyle = r() < 0.5 ? "rgba(220,204,176,0.5)" : "rgba(60,44,30,0.4)"; g.beginPath(); g.arc(r() * 1024, r() * 1024, 2 + 5 * r(), 0, 6.3); g.fill(); }
});
const rockTexK = () => ctex("rockK", 1024, 1024, (g, r) => {
  g.fillStyle = "#8a8078"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 16; i++) { g.fillStyle = `rgba(${r() < 0.5 ? "60,52,50" : "170,160,146"},0.25)`; g.fillRect(0, i * 64 + 30 * r(), 1024, 14 + 30 * r()); }
  for (let i = 0; i < 60; i++) blot(g, r() * 1024, r() * 1024, U2(r, 40, 180), r() < 0.5 ? "50,44,44" : "180,170,150", 0.15);
  for (let k = 0; k < 40; k++) { g.strokeStyle = "rgba(40,34,36,0.5)"; g.lineWidth = 3 + 4 * r(); let x = r() * 1024, y = r() * 1024; g.beginPath(); g.moveTo(x, y); for (let i = 0; i < 5; i++) { x += 60 * (r() - 0.5); y += 50 * r(); g.lineTo(x, y); } g.stroke(); }
});
const pondTexK = () => ctex("pondK", 1024, 1024, (g, r) => {
  g.fillStyle = "#3f7080"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 60; i++) blot(g, r() * 1024, r() * 1024, U2(r, 60, 240), r() < 0.5 ? "26,62,72" : "120,164,164", U2(r, 0.1, 0.25));
  g.lineCap = "round";
  for (let i = 0; i < 90; i++) { const x = r() * 1024, y = r() * 1024, L = U2(r, 30, 110); g.strokeStyle = r() < 0.5 ? "rgba(220,236,236,0.45)" : "rgba(24,56,66,0.45)"; g.lineWidth = U2(r, 2, 5); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + L / 2, y - 6, x + L, y); g.stroke(); }
});
const clapTex = () => ctex("clapK", 1024, 1024, (g, r) => {
  for (let k = 0; k < 16; k++) { const l = 0.94 + 0.08 * r(); g.fillStyle = `rgb(${Math.round(238 * l)},${Math.round(228 * l)},${Math.round(204 * l)})`; g.fillRect(0, k * 64, 1024, 64); g.fillStyle = "rgba(80,60,50,0.35)"; g.fillRect(0, k * 64 + 57, 1024, 7); g.fillStyle = "rgba(255,255,255,0.35)"; g.fillRect(0, k * 64, 1024, 4); }
  for (let i = 0; i < 30; i++) blot(g, r() * 1024, r() * 1024, U2(r, 40, 180), "110,84,60", 0.1); speck(g, r, 1024, 1024, 5000, 0.05);
});
const shingleTex = () => ctex("shingK", 512, 512, (g, r) => { g.fillStyle = "#6a3e34"; g.fillRect(0, 0, 512, 512); for (let y = 0; y < 8; y++) for (let x = -1; x < 8; x++) { const l = 0.85 + 0.3 * r(); g.fillStyle = `rgb(${Math.round(126 * l)},${Math.round(72 * l)},${Math.round(58 * l)})`; g.fillRect(x * 64 + (y % 2) * 32 + 2, y * 64 + 2, 60, 60); } });
const tileTex = () => ctex("tileK", 512, 512, (g, r) => { g.fillStyle = "#8a9a92"; g.fillRect(0, 0, 512, 512); for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { const l = 0.92 + 0.1 * r(); g.fillStyle = `rgb(${Math.round(206 * l)},${Math.round(222 * l)},${Math.round(208 * l)})`; g.fillRect(x * 128 + 4, y * 128 + 4, 120, 120); g.fillStyle = "rgba(255,255,255,0.4)"; g.fillRect(x * 128 + 10, y * 128 + 10, 60, 8); } for (let i = 0; i < 12; i++) blot(g, r() * 512, r() * 512, 80, "90,80,50", 0.14); });
const signTex = (key: string, W: number, H: number, draw: (g: CanvasRenderingContext2D) => void, bg = "#5e3c24") => ctex("sg" + key, W, H, (g, r) => {
  g.fillStyle = bg; g.fillRect(0, 0, W, H);
  for (let k = 0; k < 40; k++) { g.strokeStyle = `rgba(30,14,6,${U2(r, 0.1, 0.3)})`; g.lineWidth = U2(r, 1, 4); const y = H * r(); g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= W; x += 30) g.lineTo(x, y + 4 * Math.sin(x / 70 + k)); g.stroke(); }
  g.textAlign = "center"; g.textBaseline = "middle"; draw(g);
});
const CREAM = "#f6ead0";
const daysTex = () => signTex("days", 1024, 900, (g) => {
  g.strokeStyle = CREAM; g.lineWidth = 12; g.strokeRect(26, 26, 972, 848);
  g.fillStyle = CREAM; g.font = "900 88px 'Inter', Arial, sans-serif"; g.fillText("DAYS SINCE LAST", 512, 130); g.fillText("LIGHTNING STRIKE", 512, 250);
  g.fillStyle = "#f4f0e6"; g.fillRect(332, 340, 360, 470); g.strokeStyle = "#1e1410"; g.lineWidth = 12; g.strokeRect(332, 340, 360, 470);
  g.fillStyle = "#c8281e"; g.font = "900 440px 'Inter', Arial, sans-serif"; g.fillText("0", 512, 592);
});
const parkTex = () => signTex("park", 1024, 400, (g) => { g.strokeStyle = CREAM; g.lineWidth = 10; g.strokeRect(22, 22, 980, 356); g.fillStyle = CREAM; g.font = "900 118px Georgia, serif"; g.fillText("SHENANDOAH", 512, 140); g.font = "900 78px Georgia, serif"; g.fillText("NATIONAL PARK", 512, 270); });
const tallyTex = () => signTex("tally", 1024, 1024, (g) => {
  g.strokeStyle = CREAM; g.lineWidth = 12; g.strokeRect(26, 26, 972, 972);
  g.fillStyle = CREAM; g.font = "900 120px 'Inter', Arial, sans-serif"; g.fillText("BEARS HIT", 512, 130); g.font = "900 84px 'Inter', Arial, sans-serif"; g.fillText("WITH A STICK", 512, 240);
  g.lineCap = "round"; g.lineWidth = 18;
  for (let i = 0; i < 22; i++) { const grpI = Math.floor(i / 5), k = i % 5, x0 = 110 + (grpI % 3) * 290, y0 = 350 + Math.floor(grpI / 3) * 300; g.strokeStyle = i === 21 ? "#ff5a3a" : CREAM; g.beginPath(); if (k < 4) { g.moveTo(x0 + 50 * k, y0); g.lineTo(x0 + 50 * k + 6, y0 + 200); } else { g.moveTo(x0 - 36, y0 + 170); g.lineTo(x0 + 190, y0 + 30); } g.stroke(); }
  g.fillStyle = "#ff5a3a"; g.font = "900 190px 'Inter', Arial, sans-serif"; g.fillText("22", 850, 780);
}, "#6a4428");
const mapTexK = () => ctex("mapShen", 640, 800, (g, r) => { g.fillStyle = "#e6dcb8"; g.fillRect(0, 0, 640, 800); for (let i = 0; i < 18; i++) blot(g, r() * 640, r() * 800, U2(r, 60, 160), "110,130,70", 0.25); g.strokeStyle = "#a8442e"; g.lineWidth = 9; g.beginPath(); g.moveTo(420, 120); for (let k = 0; k < 14; k++) g.lineTo(420 - 14 * k + 40 * Math.sin(k), 120 + 46 * k); g.stroke(); g.fillStyle = "#3a2a20"; g.font = "900 52px Georgia, serif"; g.textAlign = "center"; g.fillText("SHENANDOAH", 320, 70); g.strokeStyle = "#3a2a20"; g.lineWidth = 8; g.strokeRect(12, 12, 616, 776); });

// ---------------- geometry ----------------
// PARK: road along x (z -2.6..2.6, x -44..13), pull-off to the cliff edge at x EDGE, valley and blue ridges beyond (+x). Wood at
// -z. Fire tower TOW, pond POND (Roy fishes from the far bank, trees behind). YARD: house z -7, transformer pole, laundry line LAU.
// STATION: desk DESK, window, map, hat pegs; washroom corner SINK at x 5.
export const EDGE = 18, TOW: V3 = [-31, 0, -11], POND: V3 = [-64, 0, 0], PR = 6, FISH: V3 = [-64.55, 0.12, -6.7], BEARX = -62.95;
export const LAU: V3 = [-7, 0, -1.6], DESK: V3 = [0, 0.78, -1.1], SINK: V3 = [5.3, 0.92, -1.85], POLE: V3 = [3.0, 0, -4.2];
const pineK = (b: Batch, x: number, z: number, H: number, k: number, y = 0) => {
  b.add(new THREE.CylinderGeometry(0.12 * H / 8, 0.2 * H / 8, H * 0.3, 6).translate(x, y + H * 0.15, z), W_("pineTK", "#5a3e2a"));
  for (let i = 0; i < 4; i++) b.add(new THREE.ConeGeometry(H * (0.25 - 0.05 * i), H * 0.36, 9).translate(x, y + H * (0.32 + 0.17 * i), z), lam("pineK" + ((k + i) % 3), () => ({ color: ["#3a5c3a", "#4a6e42", "#436440"][(k + i) % 3] })));
};
const oakK = (b: Batch, x: number, z: number, H: number, k: number, y = 0) => {
  b.add(new THREE.CylinderGeometry(0.11 * H / 6, 0.2 * H / 6, H * 0.55, 7).translate(x, y + H * 0.27, z), W_("oakTK", "#6a4a32"));
  const cs = ["#5e7c3c", "#728a40", "#52703a", "#8a8a3e"];
  for (let i = 0; i < 5; i++) { const a = i * 1.26 + k, rr = i ? 0.2 * H : 0; b.add(new THREE.IcosahedronGeometry(H * (0.24 - 0.02 * (i % 3)), 1).translate(x + rr * Math.cos(a), y + H * (0.66 + (i ? 0.05 * (i % 2) : 0.16)), z + rr * Math.sin(a)), lam("oakK" + ((k + i) % 4), () => ({ color: cs[(k + i) % 4] }))); }
};
const rockK = (b: Batch, x: number, y: number, z: number, s: number, k = 0) => b.add(new THREE.IcosahedronGeometry(s, 1).scale(1.2, 0.7, 1).rotateY(k), lam("rockKM", () => ({ map: rep(rockTexK(), 1, 1) })), M4(x, y, z, k));
/** ridge: a long painted hump in haze blue */
const ridge = (b: Batch, x: number, y: number, z: number, L: number, h: number, w: number, ry: number, col: string) => {
  const g = new THREE.SphereGeometry(1, 40, 14, 0, Math.PI * 2, 0, Math.PI / 2), P = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < P.count; i++) P.setY(i, P.getY(i) * (0.82 + 0.16 * Math.sin(P.getX(i) * 7 + x) + 0.1 * Math.sin(P.getX(i) * 15 + z)));
  g.scale(L, h, w).rotateY(ry).translate(x, y, z); g.computeVertexNormals(); b.add(g, lam("rdg" + col, () => ({ color: col })));
};
/** 1960s park-service pickup, nose toward +x, open cab windows so the driver card shows. wheels at x +-1.55 */
const pickup = (b: Batch) => {
  const G = lam("pkG", () => ({ color: "#5c7a4a" })), W = lam("pkW", () => ({ color: "#e8e2ce" })), K = C("#1e1c20"), Ch = C("#c8c8c4");
  b.add(new THREE.CapsuleGeometry(0.46, 1.1, 6, 16).rotateZ(Math.PI / 2).scale(1, 0.8, 1.9).translate(1.65, 0.98, 0), G); // hood
  b.add(boxGeo(V(0.5, 0.5, -0.92), V(2.4, 1.0, 0.92)), G);
  b.add(boxGeo(V(-0.75, 0.5, -0.94), V(0.95, 1.18, 0.94)), G); // doors
  b.add(boxGeo(V(-2.6, 0.5, -0.94), V(-0.8, 0.62, 0.94)), K); // bed floor
  for (const z of [-0.94, 0.86]) b.add(boxGeo(V(-2.6, 0.6, z), V(-0.8, 1.14, z + 0.08)), G);
  b.add(boxGeo(V(-2.62, 0.6, -0.94), V(-2.54, 1.14, 0.94)), G);
  b.add(boxGeo(V(-0.8, 0.6, -0.94), V(-0.72, 1.95, 0.94)), G); // cab back
  for (const z of [-0.9, 0.82]) { b.add(beamBetween(V(0.95, 1.16, z + 0.04), V(0.62, 1.98, z + 0.04), 0.045), G); b.add(beamBetween(V(-0.7, 1.16, z + 0.04), V(-0.66, 1.98, z + 0.04), 0.05), G); }
  b.add(new THREE.CapsuleGeometry(0.16, 1.2, 4, 12).rotateZ(Math.PI / 2).scale(1, 0.8, 5.6).translate(-0.05, 2.02, 0), W); // roof
  b.add(boxGeo(V(-0.66, 0.9, -0.8), V(-0.2, 1.1, 0.8)), C("#6a4a34")); b.add(boxGeo(V(-0.7, 1.1, -0.8), V(-0.56, 1.55, 0.8)), C("#6a4a34"));
  b.add(new THREE.TorusGeometry(0.2, 0.025, 8, 20).rotateY(Math.PI / 2).rotateZ(-0.4).translate(0.55, 1.28, 0.35), K);
  b.add(boxGeo(V(2.44, 0.62, -0.7), V(2.52, 0.98, 0.7)), Ch); for (let k = 0; k < 4; k++) b.add(boxGeo(V(2.52, 0.66 + 0.08 * k, -0.66), V(2.53, 0.69 + 0.08 * k, 0.66)), K);
  b.add(boxGeo(V(2.4, 0.42, -0.98), V(2.62, 0.56, 0.98)), Ch); b.add(boxGeo(V(-2.74, 0.42, -0.96), V(-2.6, 0.56, 0.96)), Ch);
  for (const z of [-0.74, 0.74]) b.add(new THREE.CylinderGeometry(0.13, 0.13, 0.08, 16).rotateZ(Math.PI / 2).translate(2.5, 0.88, z), lam("pkHl", () => ({ color: "#fff6d8", emissive: "#ffe9a8", emissiveIntensity: 0.9 })));
  for (const x of [-1.75, 1.6]) for (const z of [-0.86, 0.86]) { b.add(new THREE.CylinderGeometry(0.42, 0.42, 0.28, 20).rotateX(Math.PI / 2).translate(x, 0.42, z), K); b.add(new THREE.CylinderGeometry(0.2, 0.2, 0.3, 14).rotateX(Math.PI / 2).translate(x, 0.42, z * 1.01), Ch); }
  b.add(new THREE.PlaneGeometry(0.9, 0.42).translate(0.1, 0.86, 0.946), lam("pkSeal", () => ({ map: ctex("pkSeal", 512, 240, (g) => { g.fillStyle = "#5c7a4a"; g.fillRect(0, 0, 512, 240); g.fillStyle = "#f2ead0"; g.textAlign = "center"; g.font = "900 74px Georgia, serif"; g.fillText("PARK", 256, 100); g.fillText("SERVICE", 256, 184); }) })));
};
const towerK = (b: Batch) => {
  const T = W_("towT", "#8a6240"), T2 = W_("towT2", "#6e4a30"), H = 8;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.add(beamBetween(V(sx * 2.4, 0, sz * 2.4), V(sx * 1.5, H, sz * 1.5), 0.16, 8), T);
  for (let k = 0; k < 4; k++) { const y0 = k * 2, y1 = y0 + 2, r0 = 2.4 - 0.9 * y0 / H, r1 = 2.4 - 0.9 * y1 / H; for (const sz of [-1, 1]) { b.add(beamBetween(V(-r0, y0, sz * r0), V(r1, y1, sz * r1), 0.07, 6), T2); b.add(beamBetween(V(r0, y0, sz * r0), V(-r1, y1, sz * r1), 0.07, 6), T2); b.add(beamBetween(V(sz * r0, y0, -r0), V(sz * r1, y1, r1), 0.07, 6), T2); } b.add(beamBetween(V(-r1, y1, r1), V(r1, y1, r1), 0.08, 6), T); }
  b.add(boxGeo(V(-2.5, H, -2.5), V(2.5, H + 0.2, 2.5)), T);
  for (const sz of [-2.45, 2.45]) { b.add(beamBetween(V(-2.45, H + 1.0, sz), V(2.45, H + 1.0, sz), 0.05, 6), T2); for (let k = 0; k < 6; k++) b.add(beamBetween(V(-2.45 + 0.98 * k, H + 0.2, sz), V(-2.45 + 0.98 * k, H + 1.0, sz), 0.04, 6), T2); }
  b.add(boxGeo(V(-1.7, H + 0.2, -1.7), V(1.7, H + 1.2, 1.7)), T2);
  b.add(boxGeo(V(-1.6, H + 1.2, -1.6), V(1.6, H + 2.4, 1.6)), lam("towWin", () => ({ color: "#ffc060", emissive: "#ff7a1a", emissiveIntensity: 1.1 })));
  for (const sx of [-1.65, -0.55, 0.55, 1.65]) for (const sz of [-1.65, 1.65]) { b.add(boxGeo(V(sx - 0.06, H + 1.2, sz - 0.06), V(sx + 0.06, H + 2.4, sz + 0.06)), T); b.add(boxGeo(V(sz - 0.06, H + 1.2, sx - 0.06), V(sz + 0.06, H + 2.4, sx + 0.06)), T); }
  b.add(new THREE.ConeGeometry(3.1, 1.5, 4).rotateY(Math.PI / 4).translate(0, H + 3.1, 0), lam("towRoof", () => ({ map: rep(shingleTex(), 4, 2) })));
};
const signPost = (b: Batch, m: THREE.Matrix4, w: number, h: number, y: number, tex: () => THREE.Texture, key: string) => {
  const T = W_("sgPost", "#6e4a2c");
  for (const s of [-1, 1]) b.add(boxGeo(V(s * w * 0.42 - 0.07, 0, -0.12), V(s * w * 0.42 + 0.07, y + h / 2 + 0.12, 0.0)), T, m);
  b.add(boxGeo(V(-w / 2 - 0.04, y - h / 2 - 0.04, -0.02), V(w / 2 + 0.04, y + h / 2 + 0.04, 0.05)), T, m);
  b.add(new THREE.PlaneGeometry(w, h).translate(0, y, 0.056), lam("sgM" + key, () => ({ map: tex() })), m);
};
const ferns = (b: Batch, x0: number, x1: number, z0: number, z1: number, n: number, sd: number) => {
  for (let k = 0; k < n; k++) { const x = x0 + (x1 - x0) * hh(k, sd), z = z0 + (z1 - z0) * hh(k, sd + 1); for (let j = 0; j < 5; j++) b.add(new THREE.ConeGeometry(0.05, 0.4 + 0.3 * hh(k + j, 3), 4).translate(0, 0.22, 0).rotateZ(-0.7 + 0.35 * j).rotateY(k + j), lam("fern" + (k % 3), () => ({ color: ["#7a9448", "#64823e", "#96a050"][k % 3] })), M4(x, 0, z)); }
};

// ---------------- builders ----------------
const park = (s: SetBuild) => {
  const { b } = s;
  b.add(plane(-300, EDGE, -300, 300, 9, 0), lam("grassPM", () => ({ map: rep(grassTexK(), 1, 1) })));
  b.add(plane(-44, 13.5, -2.6, 2.6, 5.2, 0.015), lam("roadPM", () => ({ map: rep(roadTexK(), 1, 1) })));
  for (let x = -44; x < 12; x += 2.6) b.add(plane(x, x + 1.5, -0.08, 0.08, 1, 0.022), C("#f0c84a"));
  for (const z of [-2.45, 2.39]) b.add(plane(-44, 13.5, z, z + 0.08, 1, 0.022), C("#e8e2d2"));
  b.add(plane(13.2, EDGE, -5, 5, 4, 0.02), lam("dirtPM", () => ({ map: rep(dirtTexK(), 1, 1) })));
  b.add(plane(-44, 13.5, -3.6, -2.6, 4, 0.012), lam("dirtPM", () => ({ map: rep(dirtTexK(), 1, 1) }))); b.add(plane(-44, 13.5, 2.6, 3.4, 4, 0.012), lam("dirtPM", () => ({ map: rep(dirtTexK(), 1, 1) })));
  // the cliff: a rock face dropping away at x EDGE
  for (let k = -9; k < 10; k++) { const z = 3.4 * k, j = 0.5 * hh(k, 71); b.add(new THREE.BoxGeometry(3, 40, 3.5).rotateY(0.12 * (hh(k, 72) - 0.5)).translate(EDGE - 1.5 + (Math.abs(z) < 6 ? 0 : j), -20.02, z), lam("cliffPM", () => ({ map: rep(rockTexK(), 1, 8) }))); rockK(b, EDGE - 0.2 - 0.3 * hh(k, 73), -1.6 - 2 * hh(k, 74), z + 1, 0.7 + 0.7 * hh(k, 75), k); }
  for (const [x, z, r] of [[17.2, -4.4, 0.55], [16.9, 4.3, 0.5], [17.5, 5.2, 0.7], [17.4, -5.6, 0.8]] as number[][]) rockK(b, x, 0.15, z, r, x * z);
  b.add(plane(EDGE, 1200, -900, 900, 60, -40), lam("valley", () => ({ color: "#6c8a5c" })));
  const RC = ["#5c7a6a", "#64809a", "#7892b0", "#8ea6c0"];
  for (let k = 0; k < 22; k++) { const lay = k % 4, d = 110 + 120 * lay; ridge(b, EDGE + d + 30 * hh(k, 81), -41, -420 + 840 * ((Math.floor(k / 4) + hh(k, 82) * 0.7) / 6), 120 + 50 * hh(k, 83), 26 + 15 * lay + 12 * hh(k, 84), 34, Math.PI / 2 + 0.3 * (hh(k, 85) - 0.5), RC[lay]); }
  for (let k = 0; k < 14; k++) ridge(b, -420 + 60 * k, -2, -190 - 90 * (k % 3), 110, 26 + 14 * (k % 3) + 8 * hh(k, 86), 40, 0.2 * (hh(k, 87) - 0.5), RC[1 + (k % 3)]);
  for (let k = 0; k < 300; k++) {
    const x = -98 + 113 * hh(k, 21), z = -10.5 - 36 * hh(k, 22) ** 1.4;
    if (Math.hypot(x - TOW[0], z - TOW[2]) < 6.5 || (Math.abs(x - TOW[0]) < 5 && z > TOW[2])) continue;
    if (Math.abs(x - POND[0]) < 8 && z > -13) continue;
    if (k % 3) pineK(b, x, z, 5.5 + 5 * hh(k, 23), k); else oakK(b, x, z, 5 + 2.4 * hh(k, 24), k);
  }
  for (let k = 0; k < 60; k++) { const x = -98 + 108 * hh(k, 25), z = 26 + 30 * hh(k, 26); if (k % 2) pineK(b, x, z, 8 + 5 * hh(k, 27), k); else oakK(b, x, z, 7 + 3 * hh(k, 27), k); }
  for (let k = 0; k < 60; k++) { const x = -44 + 56 * hh(k, 31), z = -4.0 - 1.6 * hh(k, 32); if (Math.abs(x - 1.1) > 1.4) scrub(b, x, z, 0.5 + 0.6 * hh(k, 33), k, k % 2 ? "#6a7e3e" : "#7c8c46"); }
  ferns(b, -44, 13, -5, -3.5, 90, 41); ferns(b, -44, 13, 3.5, 6, 90, 44);
  signPost(b, M4(1.15, 0, -3.15, -0.12), 1.5, 1.32, 1.5, daysTex, "days");
  signPost(b, M4(15.2, 0, -3.9, 0.35), 2.0, 0.8, 1.25, parkTex, "park");
  sub(s, "tally", (tb) => signPost(tb, M4(-12, 0, -3.3), 1.6, 1.6, 1.6, tallyTex, "tally"));
  sub(s, "tower", (tb) => towerK(tb)); s.dyn.tower.position.set(...TOW);
  // pond
  b.add(new THREE.CylinderGeometry(PR + 0.9, PR + 1.3, 0.1, 40).translate(POND[0], 0.02, POND[2]), lam("dirtPM", () => ({ map: rep(dirtTexK(), 1, 1) })));
  const pw = new THREE.Mesh(new THREE.CircleGeometry(PR, 48).rotateX(-Math.PI / 2).translate(POND[0], 0.085, POND[2]), lam("pondM", () => ({ map: rep(pondTexK(), 2.4, 2.4) }))); pw.receiveShadow = true; s.root.add(pw); s.dyn.pond = pw;
  for (let k = 0; k < 34; k++) { const a = (k / 34) * 6.283, rr = PR + 0.15 + 0.5 * hh(k, 51); if (Math.sin(a) < -0.6 && Math.abs(Math.cos(a)) < 0.35) continue; rockK(b, POND[0] + rr * Math.cos(a), 0.12, POND[2] + rr * Math.sin(a), 0.22 + 0.3 * hh(k, 52), k); }
  for (let k = 0; k < 12; k++) { const a = 3.6 + 0.2 * k + (k > 5 ? 0.9 : 0), x = POND[0] + (PR - 0.2) * Math.cos(a), z = POND[2] + (PR - 0.2) * Math.sin(a); if (x > FISH[0] - 1.0 && x < FISH[0] + 3.6) continue; for (let j = 0; j < 4; j++) b.add(new THREE.ConeGeometry(0.03, 0.9 + 0.4 * hh(k + j, 4), 4).translate(0, 0.45, 0).rotateZ(0.16 * (j - 1.5)), C("#7e9a4c"), M4(x + 0.1 * j, 0, z, k)); }
  rockK(b, FISH[0], 0.16, FISH[2] - 0.02, 0.42, 1);
  sub(s, "rod", (rb) => { rb.add(beamBetween(V(FISH[0] + 0.3, 0.5, FISH[2] + 0.12), V(FISH[0] + 1.25, 1.95, FISH[2] + 0.5), 0.018, 6), C("#7a4a24")); rb.add(beamBetween(V(FISH[0] + 1.25, 1.95, FISH[2] + 0.5), V(FISH[0] + 1.4, 0.1, FISH[2] + 1.3), 0.006, 4), C("#f4f4f0")); rb.add(new THREE.SphereGeometry(0.06, 10, 8).translate(FISH[0] + 1.4, 0.12, FISH[2] + 1.3), C("#e03a2a")); });
  grp(s, "truck", [0, 0, 0], 0, (tb) => pickup(tb));
};
const sheetK = (s: SetBuild, key: string, x: number, w: number, h: number, col: string) => {
  const geo = new THREE.PlaneGeometry(w, h, 12, 8).translate(0, -h / 2, 0), m = new THREE.Mesh(geo, lam("sheet" + col, () => ({ color: col, side: THREE.DoubleSide })));
  m.position.set(x, 1.86, LAU[2] - 0.5); m.castShadow = true; m.userData.base = Float32Array.from(geo.attributes.position.array as Float32Array); s.root.add(m); s.dyn["sheet" + key] = m;
};
const yard = (s: SetBuild) => {
  const { b } = s;
  b.add(plane(-120, 120, -120, 120, 9, 0), lam("grassYM", () => ({ map: rep(grassTexK(), 1, 1), color: "#e8ffd0" })));
  // the house
  const CL = lam("clapM", () => ({ map: rep(clapTex(), 1, 1) })), Tr = C("#8a3a2c"), Gl = lam("winY", () => ({ color: "#ffdf9a", emissive: "#ffb040", emissiveIntensity: 0.5 }));
  b.add(new THREE.BoxGeometry(9, 3.4, 6).translate(-1, 1.7, -9.5), CL);
  b.add(new THREE.CylinderGeometry(0.01, 1, 1, 4, 1).rotateY(Math.PI / 4).scale(7.2, 2.4, 5.0).translate(-1, 4.5, -9.5), lam("roofYM", () => ({ map: rep(shingleTex(), 6, 3) })));
  b.add(boxGeo(V(-5.9, 3.25, -12.9), V(3.9, 3.42, -5.3)), C("#e8e0cc"));
  b.add(boxGeo(V(-4.6, 0, -6.5), V(2.6, 0.22, -5.0)), W_("porchF", "#9a7450")); for (const x of [-4.4, -1.9, 0.6, 2.4]) b.add(boxGeo(V(x - 0.07, 0.2, -5.2), V(x + 0.07, 3.3, -5.06)), C("#f0e8d4"));
  for (const x of [-3.6, 1.6]) { b.add(boxGeo(V(x - 0.72, 1.0, -6.5), V(x + 0.72, 2.5, -6.44)), C("#f0e8d4")); b.add(boxGeo(V(x - 0.6, 1.12, -6.46), V(x + 0.6, 2.38, -6.42)), Gl); b.add(boxGeo(V(x - 0.04, 1.1, -6.43), V(x + 0.04, 2.4, -6.4)), C("#f0e8d4")); b.add(boxGeo(V(x - 0.6, 1.72, -6.43), V(x + 0.6, 1.8, -6.4)), C("#f0e8d4")); for (const k of [-1, 1]) b.add(boxGeo(V(x + k * 0.95 - 0.2, 1.0, -6.5), V(x + k * 0.95 + 0.2, 2.5, -6.42)), Tr); }
  b.add(boxGeo(V(-1.5, 0.2, -6.5), V(-0.4, 2.5, -6.42)), Tr);
  // path, fence, bushes
  b.add(plane(-1.5, -0.4, -5, 8, 2, 0.012), lam("dirtPM", () => ({ map: rep(dirtTexK(), 1, 1) })));
  for (let x = -20; x < 16; x += 0.24) if (x < -5.4 || x > 3.8) b.add(new THREE.BoxGeometry(0.15, 1.0 + 0.04 * hh(x, 3), 0.04).translate(x, 0.5, -4.9), C("#efe8d8"));
  for (const y of [0.35, 0.75]) { b.add(boxGeo(V(-20, y, -4.99), V(-5.4, y + 0.08, -4.94)), C("#e0d8c6")); b.add(boxGeo(V(3.8, y, -4.99), V(16, y + 0.08, -4.94)), C("#e0d8c6")); }
  for (let k = 0; k < 9; k++) if (k !== 4) scrub(b, -5 + 1.0 * k, -4.6, 0.6, k, k % 2 ? "#6a7e3e" : "#8a9a4a");
  for (let k = 0; k < 12; k++) b.add(new THREE.SphereGeometry(0.07, 8, 6).translate(-5 + 0.7 * k + 0.3 * hh(k, 1), 0.62 + 0.15 * hh(k, 2), -4.2), C(["#e8604a", "#f0c84a", "#e88ab0"][k % 3]));
  for (let k = 0; k < 90; k++) { const x = -46 + 92 * hh(k, 21), z = -15 - 26 * hh(k, 22); if (k % 3) oakK(b, x, z, 7 + 4 * hh(k, 23), k); else pineK(b, x, z, 9 + 5 * hh(k, 23), k); }
  for (let k = 0; k < 9; k++) ridge(b, -300 + 75 * k, -2, -190 - 60 * (k % 2), 110, 34 + 14 * (k % 2), 40, 0, ["#64809a", "#7892b0"][k % 2]);
  // power pole with the transformer, wires to the house and away
  b.add(new THREE.CylinderGeometry(0.12, 0.17, 5.4, 10).translate(POLE[0], 2.7, POLE[2]), W_("poleY", "#6e4e36")); b.add(boxGeo(V(POLE[0] - 0.9, 4.75, POLE[2] - 0.06), V(POLE[0] + 0.9, 4.89, POLE[2] + 0.06)), W_("poleY", "#6e4e36"));
  b.add(new THREE.CylinderGeometry(0.3, 0.3, 0.9, 16).translate(POLE[0] - 0.36, 3.6, POLE[2] + 0.2), C("#9aa2a8")); b.add(new THREE.CylinderGeometry(0.32, 0.32, 0.06, 16).translate(POLE[0] - 0.36, 4.07, POLE[2] + 0.2), C("#7a8288"));
  for (const dx of [-0.75, 0, 0.75]) { b.add(new THREE.CylinderGeometry(0.05, 0.05, 0.16, 8).translate(POLE[0] + dx, 4.97, POLE[2]), C("#3a7a6a")); for (let i = 0; i < 12; i++) { const f = (u: number) => V(POLE[0] + dx + 40 * u, 5.03 - 3 * u * (1 - u), POLE[2] - 1 * u); b.add(beamBetween(f(i / 12), f((i + 1) / 12), 0.015, 4), C("#1e1e22")); } }
  // laundry line
  for (const x of [LAU[0] - 1.9, LAU[0] + 2.2]) { b.add(new THREE.CylinderGeometry(0.06, 0.07, 2.1, 8).translate(x, 1.05, LAU[2] - 0.5), W_("lauP", "#7a5a3c")); b.add(boxGeo(V(x - 0.04, 1.84, LAU[2] - 0.85), V(x + 0.04, 1.92, LAU[2] - 0.15)), W_("lauP", "#7a5a3c")); }
  b.add(beamBetween(V(LAU[0] - 1.9, 1.88, LAU[2] - 0.5), V(LAU[0] + 2.2, 1.88, LAU[2] - 0.5), 0.012, 5), C("#e8e4da"));
  sheetK(s, "a", LAU[0] - 1.1, 1.0, 1.25, "#f4f0e6"); sheetK(s, "b", LAU[0] + 0.05, 0.8, 0.9, "#d87a6a"); sheetK(s, "c", LAU[0] + 1.25, 1.2, 1.3, "#8ab0c8");
  b.add(new THREE.CylinderGeometry(0.36, 0.28, 0.34, 18).translate(LAU[0] + 0.15, 0.17, LAU[2] + 0.25), W_("bask", "#c09a5c"));
};
const station = (s: SetBuild) => {
  const { b } = s;
  const WP = lam("stWall", () => ({ map: rep(boardsTex("stW", [176, 124, 78]), 1, 1) })), FL = lam("stFloor", () => ({ map: rep(boardsTex("stF", [130, 88, 56]), 1, 1) }));
  b.add(plane(-5, 8, -2.5, 6, 2.4, 0), FL);
  const wall = (x0: number, x1: number, y0: number, y1: number) => b.add(new THREE.PlaneGeometry(x1 - x0, y1 - y0).translate((x0 + x1) / 2, (y0 + y1) / 2, -2.4), WP);
  const wx0 = 0.75, wx1 = 2.15, wy0 = 1.15, wy1 = 2.5;
  wall(-5, wx0, 0, 4.6); wall(wx1, 3.4, 0, 4.6); wall(wx0, wx1, 0, wy0); wall(wx0, wx1, wy1, 4.6);
  b.add(new THREE.PlaneGeometry(1.4, 1.35).translate(1.45, 1.82, -2.5), lam("stSky", () => ({ map: ctex("stSky", 512, 512, (g, r) => { const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, "#4a5468"); gr.addColorStop(1, "#9aa4b0"); g.fillStyle = gr; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 12; i++) blot(g, r() * 512, r() * 240, U2(r, 60, 140), "40,44,60", 0.4); for (let i = 0; i < 9; i++) { g.fillStyle = "#3a5240"; g.beginPath(); g.moveTo(i * 64 - 30, 512); g.lineTo(i * 64 + 20, 300 + 60 * r()); g.lineTo(i * 64 + 74, 512); g.fill(); } g.strokeStyle = "rgba(230,240,250,0.5)"; g.lineWidth = 2; for (let i = 0; i < 90; i++) { const x = r() * 512, y = r() * 512; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 8, y + 34); g.stroke(); } }), emissive: "#3a4454", emissiveIntensity: 0.5 })));
  const TR = W_("stTrim", "#6a4028");
  for (const [x0, y0, x1, y1] of [[wx0 - 0.1, wy0 - 0.12, wx1 + 0.1, wy0], [wx0 - 0.1, wy1, wx1 + 0.1, wy1 + 0.1], [wx0 - 0.1, wy0, wx0, wy1], [wx1, wy0, wx1 + 0.1, wy1], [1.42, wy0, 1.48, wy1], [wx0, 1.8, wx1, 1.86]] as number[][]) b.add(boxGeo(V(x0, y0, -2.46), V(x1, y1, -2.34)), TR);
  b.add(boxGeo(V(-5, 0, -2.4), V(3.4, 0.16, -2.34)), TR); b.add(boxGeo(V(-5, 2.95, -2.4), V(8, 3.12, -2.2)), W_("stBeam", "#5a3a24"));
  b.add(new THREE.PlaneGeometry(0.95, 1.2).translate(-1.15, 1.85, -2.37), lam("mapSM", () => ({ map: mapTexK() })));
  // desk with radio, lamp and papers
  plankTable(b, DESK[0], DESK[2] + 0.35, 1.9, 0.8, DESK[1]);
  b.add(boxGeo(V(-0.85, 0.78, -1.05), V(-0.3, 1.12, -0.75)), C("#3e4a3e")); for (let k = 0; k < 3; k++) b.add(new THREE.CylinderGeometry(0.035, 0.035, 0.03, 12).rotateX(Math.PI / 2).translate(-0.74 + 0.12 * k, 0.88, -0.73), C("#d8d0b8")); b.add(new THREE.CylinderGeometry(0.08, 0.08, 0.02, 18).rotateX(Math.PI / 2).translate(-0.42, 1.0, -0.74), C("#f4d890"));
  b.add(new THREE.CylinderGeometry(0.1, 0.12, 0.03, 14).translate(0.72, 0.8, -0.8), C("#4a6a4a")); b.add(beamBetween(V(0.72, 0.8, -0.8), V(0.72, 1.16, -0.8), 0.015), C("#c8a850")); b.add(new THREE.CylinderGeometry(0.06, 0.17, 0.14, 16, 1, true).translate(0.72, 1.2, -0.8), lam("lampSh", () => ({ color: "#5a8a5a", emissive: "#ffb850", emissiveIntensity: 0.35, side: THREE.DoubleSide })));
  // hat pegs
  b.add(boxGeo(V(-2.9, 1.75, -2.38), V(-1.9, 1.86, -2.32)), TR);
  // washroom corner: tiles, sink, tap, mirror, towel
  b.add(new THREE.PlaneGeometry(4.6, 4.6).translate(5.7, 2.3, -2.4), lam("tileW", () => ({ map: rep(tileTex(), 4, 4) }))); b.add(boxGeo(V(3.3, 0, -2.4), V(3.46, 4.6, -1.2)), WP);
  const Wt = lam("porc", () => ({ color: "#f4f2ea" })), Ch = lam("chrK", () => ({ color: "#c4ccd2" }));
  b.add(new THREE.CylinderGeometry(0.42, 0.26, 0.26, 24).scale(1.15, 1, 0.9).translate(SINK[0], SINK[1] - 0.13, SINK[2] - 0.1), Wt); b.add(new THREE.CylinderGeometry(0.34, 0.34, 0.02, 24).scale(1.15, 1, 0.9).translate(SINK[0], SINK[1] + 0.005, SINK[2] - 0.1), C("#b8c8c8"));
  b.add(new THREE.CylinderGeometry(0.1, 0.13, SINK[1] - 0.2, 14).translate(SINK[0], (SINK[1] - 0.2) / 2, SINK[2] - 0.1), Wt);
  b.add(new THREE.CylinderGeometry(0.035, 0.035, 0.26, 10).translate(SINK[0], SINK[1] + 0.13, SINK[2] - 0.42), Ch); b.add(beamBetween(V(SINK[0], SINK[1] + 0.25, SINK[2] - 0.42), V(SINK[0], SINK[1] + 0.22, SINK[2] - 0.1), 0.034, 10), Ch); b.add(new THREE.CylinderGeometry(0.036, 0.036, 0.07, 10).translate(SINK[0], SINK[1] + 0.19, SINK[2] - 0.1), Ch);
  for (const dx of [-0.17, 0.17]) { b.add(new THREE.CylinderGeometry(0.03, 0.03, 0.12, 8).translate(SINK[0] + dx, SINK[1] + 0.08, SINK[2] - 0.42), Ch); b.add(new THREE.BoxGeometry(0.13, 0.035, 0.035).translate(SINK[0] + dx, SINK[1] + 0.15, SINK[2] - 0.42), C(dx < 0 ? "#c84a3a" : "#3a6ab8")); }
  b.add(boxGeo(V(SINK[0] - 0.42, 1.45, -2.39), V(SINK[0] + 0.42, 2.35, -2.35)), TR); b.add(new THREE.PlaneGeometry(0.72, 0.78).translate(SINK[0], 1.9, -2.34), lam("mirr", () => ({ color: "#b8d0d4", emissive: "#4a5a60", emissiveIntensity: 0.4 })));
  b.add(boxGeo(V(6.15, 1.05, -2.36), V(6.6, 1.75, -2.3)), C("#d8885a"));
};
export const BUILD: Record<SetId, (s: SetBuild) => void> = { park, yard, station };

// ---------------- timing ----------------
const T0s = (id: number) => SHOTS[id - 1].a / FPS;
const ST = (id: number) => T0s(id), EN = (id: number) => SHOTS[id - 1].b / FPS;
/** lightning strikes per shot: [time, strength 0..1] */
const HITS: Record<number, () => [number, number][]> = {
  1: () => [[-0.02, 0.8], [0.42, 1], [1.2, 0.5]], 4: () => [[A(2, "window") - 0.12, 1]], 8: () => [[A(4, "got") - 0.1, 1]],
  12: () => [[ST(12) + 0.1, 0.7], [EN(12) - 0.75, 1]], 14: () => [[A(7, "hit") - 0.1, 1]], 21: () => [[A(10, "got") - 0.06, 1]],
  25: () => [[A(12, "flash") - 0.1, 0.35]], 28: () => [[A(13, "hit") - 0.1, 1]], 29: () => [[A(14, "hit") - 0.1, 1]], 31: () => [[A(15, "fishing") + 0.12, 1]],
  37: () => [[TOTAL / FPS - 0.5, 0.6], [TOTAL / FPS - 0.1, 1]],
};
const hits = (id: number) => HITS[id]?.() ?? [];
/** whole-world flash 0..1: two flickers then a fade (single fade in the hook and the last shot: never > 3 flashes a second) */
export const flashAmt = (t: number, id: number) => { let a = 0; for (const [h, g] of hits(id)) { const u = t - h; if (u < 0 || u > 0.5) continue; a = Math.max(a, g * (u < 0.07 ? 1 : u < 0.13 && id !== 1 && id !== 37 ? 0.25 : u < 0.2 ? 0.8 : 0.5 * (1 - (u - 0.2) / 0.3))); } return a; };

// ---------------- dynamic objects per shot ----------------
/** truck x for the driving shots (null = hidden) */
export const truckX = (t: number, id: number): number | null => {
  const u = t - T0s(id);
  switch (id) {
    case 4: return -26 + 7 * u;
    case 5: return -8 + 5 * u;
    case 6: return 4 + 3.6 * u;
    case 7: return 15.0 + 0.95 * easeOut(clamp01(u / 0.7));
    case 19: return -30 + 9 * u;
    case 20: case 21: return -14.2;
    case 22: case 23: return -14.2;
    default: return null;
  }
};
export const POSE: Partial<Record<SetId, (s: SetBuild, t: number, id: number) => void>> = {
  park: (s, t, id) => {
    const x = truckX(t, id), g = s.dyn.truck; g.visible = x !== null;
    if (x !== null) { const mv = id === 4 || id === 5 || id === 6 || id === 19; g.position.set(x, mv ? 0.03 * Math.abs(Math.sin(t * 13)) : 0, 0.4); g.rotation.set(mv ? 0.012 * Math.sin(t * 17) : 0, id === 6 ? 0.04 * Math.sin(t * 2.4) : 0, id === 7 ? -0.05 * Math.sin(Math.PI * clamp01((t - T0s(7) - 0.45) / 0.5)) : 0); }
    s.dyn.rod.visible = id === 31 || id === 32 || id === 33; s.dyn.tally.visible = id === 36;
    s.dyn.tower.visible = id === 12 || id === 13;
  },
  yard: (s, t) => {
    for (const k in s.dyn) if (k.startsWith("sheet")) { const m = s.dyn[k] as THREE.Mesh, base = m.userData.base as Float32Array, P = m.geometry.attributes.position as THREE.BufferAttribute; for (let i = 0; i < P.count; i++) { const x = base[3 * i], y = base[3 * i + 1]; P.setZ(i, -y * (0.16 * Math.sin(t * 2.1 + x * 2.4 + k.charCodeAt(5)) + 0.1)); } P.needsUpdate = true; m.geometry.computeVertexNormals(); }
  },
};

// ---------------- 2D cards ----------------
const halo = (c: Ctx, p: V3, w: number, a = 1, col = "255,240,200") => card(c, "halo" + col + q(a, 5), 256, 256, (pen) => { const g = pen.g, gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, `rgba(${col},${0.85 * a})`); gr.addColorStop(0.4, `rgba(${col},${0.3 * a})`); gr.addColorStop(1, `rgba(${col},0)`); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); }, p, w, w, { soft: true });
const sweat = (c: Ctx, p: V3, sz = 1) => { const u = (c.t * 1.4) % 1; card(c, "drop", 200, 300, (pen) => { pen.poly([[100, 30], [150, 190], [100, 260], [50, 190]], "#9ad4f4", 10); pen.ell(85, 170, 12, 22, "#e8f6ff", 0); }, [p[0], p[1] - 0.12 * u * sz, p[2]], 0.08 * sz, 0.12 * sz); };
/** three-tongue flame; p = base centre, w = width */
const fire = (c: Ctx, p: V3, w: number, i = 0) => { const k = q((c.t * 3 + hh(i, 7)) % 1, 6); card(c, "fireK" + k, 300, 400, (pen) => { fxFlameAt(pen, 150, 300, 84, k * 3); fxFlameAt(pen, 92, 332, 52, k * 3 + 1); fxFlameAt(pen, 212, 330, 56, k * 3 + 2); }, [p[0], p[1] + 0.5 * w, p[2]], w, 1.33 * w, { glow: 1.15 }); };
/** hair on fire for someone standing at p (feet) */
const hairFire = (c: Ctx, p: V3, w = 0.52, i = 0, top = 1.66) => { fire(c, [p[0], p[1] + top, p[2] + 0.04], w, i); smk(c, [p[0], p[1] + top + 0.5, p[2] - 0.05], 0.4, i); };
const smk = (c: Ctx, p: V3, w: number, i = 0, n = 3, sp = 0.7) => { for (let k = 0; k < n; k++) { const u = (c.t * 0.8 + k / n + hh(i, 3)) % 1, kk = q(u, 12); card(c, `smkD${kk}`, 300, 300, (pen) => fxSmoke(pen, kk, [96, 90, 98]), [p[0] + 0.15 * u * Math.sin(k * 2 + i), p[1] + sp * u, p[2]], w * (0.4 + 0.8 * u), w * (0.4 + 0.8 * u)); } };
const BOLTS = [0, 1, 2].map((sd) => { const P: P2[] = [[200 + 60 * (sd - 1), 0]]; for (let k = 1; k < 9; k++) P.push([200 + (k % 2 ? 1 : -1) * (30 + 46 * hh(k, sd + 90)) + 60 * (sd - 1) * (1 - k / 9), (k * 1600) / 9 + 40 * (hh(k, sd + 95) - 0.5)]); P.push([200, 1600]); return P; });
/** a lightning bolt whose tip lands on p; visible while flickering */
const bolt = (c: Ctx, h: number, p: V3, H = 9, sd = 0, w = 1) => {
  const u = c.t - h; if (u < 0 || u > 0.3 || (u > 0.1 && u < 0.14)) return;
  const v = u < 0.1 ? sd % 3 : (sd + 1) % 3;
  card(c, "bolt" + v, 400, 1620, (pen) => { const B = BOLTS[v]; pen.stroke(B, 44, "#7a5ad0"); pen.stroke(B, 30, "#ffe66a"); const br: P2[] = [B[4], [B[4][0] + (v % 2 ? -110 : 110), B[4][1] + 110], [B[4][0] + (v % 2 ? -90 : 90), B[4][1] + 230]]; pen.stroke(br, 24, "#7a5ad0"); pen.stroke(br, 14, "#ffe66a"); pen.stroke(B, 14, "#ffffff"); pen.stroke(br, 6, "#ffffff"); }, [p[0], p[1] + H / 2, p[2]], (H / 4) * w, H, { glow: 1.9 });
  halo(c, [p[0], p[1] + 0.3, p[2] - 0.25], 3.4, 0.9, "255,244,190");
  const k = q(clamp01(u / 0.3), 6); card(c, "bst" + k, 500, 500, (pen) => fxBurst(pen, 0.5 + 0.45 * k, "#fff3b0", 12, 60, 235), [p[0], p[1] + 0.12, p[2] - 0.12], 1.7, 1.7, { glow: 1.5 });
};
/** storm cloud card with a grumpy darkness */
const cloudC = (c: Ctx, p: V3, w: number, i = 0) => card(c, "stormC", 900, 460, (pen) => { const E: [number, number, number, number][] = [[180, 290, 150, 110], [330, 210, 180, 150], [530, 190, 190, 150], [710, 280, 160, 120], [440, 320, 330, 100]]; for (const [x, y, a, b2] of E) pen.ell(x, y, a, b2, "#4a4e66", 16); for (const [x, y, a, b2] of E) pen.ell(x, y, a, b2, "#4a4e66", 0); for (const [x, y, a, b2] of E.slice(0, 4)) pen.ell(x - 18, y - 26, a * 0.72, b2 * 0.66, "#686e88", 0); }, [p[0], p[1] + 0.08 * Math.sin(c.t * 2 + i), p[2]], w, 0.51 * w);
const rain = (c: Ctx, p: V3, w: number) => { const k = q((c.t * 3.4) % 1, 10); card(c, "rainK" + k, 500, 900, (pen) => { for (let i = 0; i < 46; i++) { const x = 500 * hh(i, 1), y = (900 * hh(i, 2) + 900 * k) % 900; pen.g.strokeStyle = "rgba(214,228,244,0.95)"; pen.g.lineWidth = 3.4; pen.g.beginPath(); pen.g.moveTo(x, y); pen.g.lineTo(x - 7, y + 52); pen.g.stroke(); } }, p, w, 1.8 * w, { glow: 0.95 }); };
/** laced brown ranger shoe, side view, toe to the right; hole = smoking hole in the toe */
const shoeDraw = (pen: Pen, hole: boolean) => {
  const S: P2[] = [[70, 90], [230, 80], [250, 190], [330, 250], [470, 280], [530, 330], [530, 380], [60, 380], [56, 240]];
  pen.poly(S, "#7a4a2a", 14); pen.poly([[50, 372], [540, 372], [540, 412], [50, 412]], "#2e2220", 10); pen.poly([[50, 400], [140, 400], [140, 440], [50, 440]], "#2e2220", 10);
  pen.stroke([[80, 130], [236, 122]], 8, "#4a2a18"); pen.stroke([[400, 270], [420, 370]], 7, "#4a2a18"); pen.poly([[84, 100], [160, 96], [150, 180], [90, 190]], "#96623a", 0);
  for (let k = 0; k < 4; k++) pen.stroke([[232 + 26 * k, 128 + 34 * k], [284 + 24 * k, 110 + 36 * k]], 12, "#f2e6c8");
  pen.stroke([[270, 104], [236, 50], [300, 40], [276, 104], [330, 60], [380, 92], [280, 110]], 18, INK); pen.stroke([[270, 104], [236, 50], [300, 40], [276, 104], [330, 60], [380, 92], [280, 110]], 10, "#f2e6c8");
  if (hole) { pen.ell(458, 322, 44, 34, "#1a1012", 9); pen.ell(458, 322, 28, 20, "#ff8a2a", 0); }
};
const shoe = (c: Ctx, p: V3, w: number, hole = false, rot = 0) => card(c, "shoe" + hole, 600, 460, (pen) => shoeDraw(pen, hole), p, w, 0.767 * w, { rot });
/** galvanised jerrycan labelled WATER (big = the close-up label) */
const canDraw = (pen: Pen, big: boolean) => {
  pen.stroke([[150, 90], [160, 34], [340, 34], [350, 90]], 34, INK); pen.stroke([[150, 90], [160, 34], [340, 34], [350, 90]], 18, "#8a9aa2");
  pen.poly(rrect(50, 84, 450, 560, 34), "#9fb0b8", 14); pen.poly(rrect(70, 104, 130, 540, 20), "#c0d0d6", 0); pen.poly(rrect(380, 60, 440, 100, 8), "#5a6a72", 9);
  pen.poly(rrect(96, 210, 404, 460, 10), "#f6eed8", 9);
  txt(pen, "WATER", 250, big ? 290 : 335, 84, "#2a5a9a"); if (big) txt(pen, "(FOR HAIR)", 250, 392, 50, "#c0302a");
};
const can = (c: Ctx, p: V3, w: number, big = false, rot = 0) => card(c, "can" + big, 500, 590, (pen) => canDraw(pen, big), p, w, 1.18 * w, { rot });
const trout = (c: Ctx, p: V3, w: number, rot = 0) => { const k = q((c.t * 4) % 1, 4); card(c, "trout" + k, 600, 260, (pen) => { const f = 22 * Math.sin(k * 6.28); pen.poly([[90, 130], [20, 60 + f], [34, 130 + f * 0.5], [20, 206 + f]], "#b87a4a", 11); pen.poly([[84, 130], [200, 66], [380, 54], [530, 100], [576, 140], [530, 178], [380, 206], [200, 192]], "#a8925a", 12); pen.poly([[110, 138], [250, 170], [420, 178], [540, 160], [380, 204], [200, 190]], "#f0d8b0", 0); pen.stroke([[120, 130], [500, 124]], 12, "#e88a7a"); for (let i = 0; i < 12; i++) pen.dot(170 + 28 * i, 92 + 18 * (i % 2), 7, i % 3 ? "#5a4426" : "#c8402e"); pen.ell(512, 122, 17, 17, "#ffffff", 7); pen.dot(516, 124, 8); pen.poly([[300, 62], [350, 14], [390, 58]], "#8a6a3e", 10); }, p, w, 0.433 * w, { rot }); };
const recDraw = (pen: Pen) => {
  pen.poly(rrect(14, 14, 786, 986, 10), "#8a5a2c", 14); pen.poly(rrect(52, 52, 748, 948, 4), "#f6ecd2", 8); pen.poly(rrect(78, 78, 722, 922, 4), null, 5);
  txt(pen, "WORLD RECORD", 400, 170, 66, "#b02a20", "900", "center", "Georgia, serif"); txt(pen, "MOST LIGHTNING", 400, 290, 58, "#2a2026", "900", "center", "Georgia, serif"); txt(pen, "STRIKES SURVIVED", 400, 362, 58, "#2a2026", "900", "center", "Georgia, serif");
  txt(pen, "7", 400, 520, 270, "#2a2026", "900", "center", "Georgia, serif"); txt(pen, "ROY C. SULLIVAN", 400, 715, 60, "#2a2026", "900", "center", "Georgia, serif");
  pen.ell(630, 540, 62, 62, "#e8b840", 8); pen.ell(630, 540, 42, 42, "#f6d470", 4); txt(pen, "1st", 630, 544, 38, "#7a4a10");
};
const puffK = (c: Ctx, at0: number, p: V3, size = 0.5, life = 0.5) => { const u = (c.t - at0) / life; if (u < 0 || u >= 1) return; const k = q(u, 16); card(c, `puffD${k}`, 300, 300, (pen) => fxSmoke(pen, k, [166, 146, 116]), [p[0], p[1] + 0.3 * u, p[2]], size * (0.6 + u), size * (0.6 + u)); };
/** a hat tumbling through the air */
const hatFly = (c: Ctx, t0: number, p: V3, dir = 1) => { const u = c.t - t0; if (u < 0 || u > 1.6) return; card(c, "hatF", 400, 220, (pen) => { pen.poly([[110, 140], [126, 60], [170, 30], [200, 44], [230, 30], [274, 60], [290, 140]], "#b59a68", 11); pen.poly([[112, 112], [288, 112], [290, 138], [110, 138]], "#5a3420", 5); pen.ell(200, 148, 184, 28, "#a88e5e", 11); }, [p[0] + dir * 0.9 * u, p[1] + 2.6 * u - 3.2 * u * u, p[2]], 0.62, 0.34, { rot: -dir * 5 * u }); };

// ---------------- cast ----------------
const ROYH: Outfit = { jacket: "#a8a48e", pants: "#4e6040", boots: "#5a3420", hat: "ranger", hatCol: "#b59a68", belt: null, buttons: "#d8b850", skin: "#f2c8a0", moustache: undefined } as Outfit;
const ROY: Outfit = { ...ROYH, hat: "hair", hair: "#6e5844" } as Outfit;
const ROYC: Outfit = { ...ROYH, jacket: "#b8573e", pants: "#4a5a7a", hat: "hair", hair: "#6e5844" } as Outfit; // at home: red shirt
const WIFE: Outfit = { jacket: "#e8c45a", pants: "#5a3a2a", boots: "#7a3a3a", hat: "longhair", hair: "#7a3e22", dress: "#5a8a9a", skin: "#f6d2b2", belt: null } as Outfit;
const BOSS: Outfit = { jacket: "#8e9a84", pants: "#3e4e36", boots: "#3a2418", hat: "ranger", hatCol: "#a88a58", belt: null, buttons: "#e8c860", skin: "#ecc09a", moustache: "#5a4030", build: "stout" } as Outfit;
const FOLK = (v: number): Outfit => ({ jacket: ["#c8604a", "#4a7aa0", "#d8a848", "#6a8a5a"][v % 4], pants: ["#4a5064", "#7a6448", "#5a4a5a", "#3e4e6a"][v % 4], boots: "#4a3020", hat: "hair", hair: ["#3a2618", "#b07a3a", "#7a4a2a", "#2a2020"][v % 4], skin: SKINS[v % 4], belt: null } as Outfit);
const who = (c: Ctx, i: number, o: Outfit, key: string, p: V3, fo: FrontOpts & Act = {}, scale = 1, shadow = true) => pose(c, i, o, key, p[0], p[2], { mode: "stand", expr: "neutral", look: 0, ...fo }, scale, p[1], shadow);
const roy = (c: Ctx, p: V3, fo: FrontOpts & Act = {}, hat = false, scale = 1) => who(c, 3, hat ? ROYH : ROY, hat ? "royh" : "roy", p, fo, scale);
const side = (c: Ctx, i: number, o: Outfit, key: string, p: V3, right: boolean, so: { phase?: number; expr?: FrontOpts["expr"]; mode?: "march" | "stand" } , scale = 1) => { const pl = person(c.cam, { i, o, okey: key } as Who, p[0], p[1], p[2], { side: true, mirror: !right }, {}, { mode: "march", blink: lidAt(c.t, i), ...so } as any, scale); c.out.places.push(pl); blob(c.out, p[0], p[1], p[2], scale); };
/** x-ray frazzle: the instant of the hit, a black-and-white skeleton flicker */
const zap = (c: Ctx, h: number, p: V3, scale = 1) => { const u = c.t - h; if (u < 0 || u > 0.34 || Math.floor(u * 15) % 2) return false; card(c, "xray", 420, 900, (pen) => { const g = pen.g; g.fillStyle = "#15101e"; const E = (x: number, y: number, a: number, b2: number) => { g.beginPath(); g.ellipse(x, y, a, b2, 0, 0, 6.3); g.fill(); }; E(210, 180, 150, 150); E(210, 470, 118, 170); const bar = (a: P2[], w: number, col: string) => pen.stroke(a, w, col); bar([[110, 400], [40, 250], [30, 160]], 40, "#15101e"); bar([[310, 400], [380, 250], [390, 160]], 40, "#15101e"); bar([[170, 600], [130, 860]], 44, "#15101e"); bar([[250, 600], [290, 860]], 44, "#15101e"); const Wc = "#fff8dc"; pen.ell(210, 170, 92, 92, Wc, 0); pen.poly(rrect(160, 226, 260, 282, 10), Wc, 0); g.fillStyle = "#15101e"; E(172, 170, 26, 30); E(248, 170, 26, 30); g.fillRect(204, 206, 12, 20); for (let k = 0; k < 4; k++) g.fillRect(176 + 20 * k, 250, 5, 30); bar([[210, 300], [210, 610]], 16, Wc); for (let k = 0; k < 5; k++) bar([[130 + 8 * k, 360 + 42 * k], [210, 346 + 42 * k], [290 - 8 * k, 360 + 42 * k]], 12, Wc); bar([[110, 400], [40, 250], [30, 160]], 13, Wc); bar([[310, 400], [380, 250], [390, 160]], 13, Wc); bar([[170, 610], [250, 610]], 22, Wc); bar([[176, 610], [130, 860]], 14, Wc); bar([[244, 610], [290, 860]], 14, Wc); }, [p[0], p[1] + 0.97 * scale, p[2] + 0.02], 0.91 * scale, 1.95 * scale, { glow: 1.2 }); return true; };

/** bear drawn 0.78x inside the 600-wide card so the snout is not clipped */
const bearIn = (p: Pen, o: BearOpts) => { p.g.save(); p.g.translate(24, 975 * 0.22); p.g.scale(0.78, 0.78); bearSide(p, o); p.g.restore(); };

// ---------------- staging ----------------
const R1: V3 = [0, 0, 0.3];
/** driver seated in the truck (truck x) */
const driver = (c: Ctx, x: number, fo: FrontOpts & Act, hat = true) => who(c, 3, hat ? ROYH : ROY, hat ? "royh" : "roy", [x - 0.02, hat ? 0.88 : 0.95, 0.42], { mode: "sit", ...fo }, 0.8, false);
const lines = (c: Ctx, p: V3, w: number) => { const k = Math.floor(c.t * 12) % 3; card(c, "spd" + k, 700, 300, (pen) => { for (let i = 0; i < 7; i++) { const y = 20 + 40 * i, x0 = 40 + 240 * hh(i + 9 * k, 3), L = 140 + 260 * hh(i + 9 * k, 4); pen.stroke([[x0, y], [x0 + L, y]], 7, "rgba(255,255,255,0.9)"); } }, p, w, 0.43 * w); };
export const STAGE: Record<number, StageFn> = {
  // 1 hook: frame 0 = the bolt is already in him
  1: (c) => { const H = hits(1); H.forEach(([h], k) => k < 2 && bolt(c, h, [R1[0], 1.75, R1[2]], 8.5, k, 1.1)); bolt(c, H[2][0], [1.5, 0.05, -7], 12, 2); if (!H.some(([h], k) => k < 2 && zap(c, h, R1))) roy(c, R1, { expr: c.t < 0.5 ? "shock" : "dazed", prop: "handsUp", look: 0, lean: 0.05 * Math.sin(c.t * 26) * Math.exp(-c.t) }); hatFly(c, 0.0, [0.1, 2.15, 0.3], 1); smk(c, [0, 1.8, 0.3], 0.5, 1); rain(c, [0.2, 2.0, 1.9], 3.2); puffK(c, 0.0, [0.45, 0.1, 0.5], 0.8, 0.6); puffK(c, 0.02, [-0.45, 0.1, 0.5], 0.8, 0.6); },
  // 2 the sign: DAYS SINCE LAST LIGHTNING STRIKE: 0
  2: (c) => { roy(c, [-0.15, 0, -2.75], { expr: "sad", look: 0.8, prop: "shrug" }); smk(c, [-0.15, 1.75, -2.75], 0.4, 2); rain(c, [0.5, 1.6, -1.0], 2.6); },
  // 3 hair on fire: he smells it, then knows
  3: (c) => { const k = c.t > A(1, "hair") - 0.05; roy(c, R1, { expr: k ? "shock" : "smug", look: k ? 0 : 0.4, headTilt: k ? 5 * Math.sin(c.t * 14) : 0, prop: k ? "handsUp" : null }); hairFire(c, R1, 0.56, 1); halo(c, [0, 2.0, 0.2], 2.0, 0.5, "255,170,80"); },
  // 4 the truck; a tree takes the bolt and passes it on
  4: (c) => { const x = truckX(c.t, 4)!, h = hits(4)[0][0], xh = truckX(h, 4)!; const u = c.t - h; if (!(u > 0 && u < 0.3 && zap(c, h, [x, 0.5, 0.45], 0.78))) driver(c, x, { expr: u > 0 ? "shock" : "whistle", look: 0.4 }); bolt(c, h, [xh + 0.45, 1.6, 0.9], 8, 1); rain(c, [x + 0.3, 1.9, 2.6], 3.6); if (u < 0) lines(c, [x - 2.6, 1.2, 1.2], 1.8); },
  // 5 out cold at the wheel
  5: (c) => { const x = truckX(c.t, 5)!; driver(c, x, { expr: "dazed", headTilt: 20 + 5 * Math.sin(c.t * 5), look: 0, dy: -0.04 }, false); fire(c, [x - 0.02 + 0.16, 1.9 + 0.02, 0.5], 0.0, 1); smk(c, [x + 0.2, 1.78, 1.0], 0.34, 3); for (let k = 0; k < 3; k++) { const a = c.t * 4 + 2.1 * k; card(c, "star", 120, 120, (pen) => fxBurst(pen, 0.3, "#ffe066", 5, 10, 52), [x + 0.1 + 0.4 * Math.cos(a), 1.84 + 0.07 * Math.sin(a), 0.99 + 0.12 * Math.sin(a)], 0.14, 0.14); } },
  // 6 it rolls on toward the drop
  6: (c) => { const x = truckX(c.t, 6)!; driver(c, x, { expr: "dazed", headTilt: 20, dy: -0.04 }, false); for (let k = 0; k < 3; k++) puffK(c, ST(6) + 0.25 * k + 0.1, [truckX(ST(6) + 0.25 * k + 0.1, 6)! - 2.2, 0.1, 1.4], 0.6); },
  // 7 the edge: pebbles go over
  7: (c) => { const x = truckX(c.t, 7)!; driver(c, x, { expr: "dazed", headTilt: 16, dy: -0.04 }, false); for (let k = 0; k < 7; k++) { const v = c.t - ST(7) - 0.45 - 0.06 * k; if (v < 0) continue; card(c, "peb" + (k % 2), 100, 90, (pen) => pen.poly([[20, 60], [34, 20], [74, 18], [86, 56], [54, 78]], k % 2 ? "#9a8e80" : "#7a6e64", 8), [EDGE + 0.1 + 0.5 * v * (0.5 + hh(k, 3)), 0.1 - 4.9 * v * v + 0.8 * v, 0.2 + 1.5 * (hh(k, 4) - 0.5)], 0.13 + 0.1 * hh(k, 5), 0.12 + 0.1 * hh(k, 5), { rot: 6 * v }); } puffK(c, ST(7) + 0.5, [EDGE - 0.5, 0.15, 1.3], 0.9, 0.8); puffK(c, ST(7) + 0.56, [EDGE - 0.4, 0.15, 0.2], 0.8, 0.8); },
  // 8 the front yard: the transformer takes it, then his shoulder
  8: (c) => { const h = hits(8)[0][0], u = c.t - h, p: V3 = [1.0, 0, -2.2]; bolt(c, h, [POLE[0] - 0.36, 4.0, POLE[2] + 0.4], 6, 2); if (u > 0.04 && u < 0.34) card(c, "arc" + Math.floor(u * 15) % 2, 600, 900, (pen) => { const v = Math.floor(u * 15) % 2, B: P2[] = [[560, 30], [430, 170 + 40 * v], [500, 260], [300, 420 - 40 * v], [370, 520], [180, 660], [230, 760], [40, 870]]; pen.stroke(B, 40, "#7a5ad0"); pen.stroke(B, 26, "#ffe66a"); pen.stroke(B, 12, "#ffffff"); }, [(POLE[0] - 0.36 + p[0]) / 2 + 0.1, 2.65, -2.6], 1.75, 2.6, { glow: 1.8 }); if (!(u > 0.05 && zap(c, h, p))) who(c, 3, ROYC, "royc", p, { expr: u > 0 ? "shock" : "smile", look: u > 0 ? 0 : -0.3, prop: u > 0 ? "handsUp" : "coffee", lean: u > 0 ? -0.12 : 0 }); rain(c, [1.2, 2.0, 0.0], 3); },
  // 9 sat down hard on his own lawn
  9: (c) => { const p: V3 = [0.8, 0, -2.2]; who(c, 3, ROYC, "royc", p, { mode: "sit", expr: "pained", look: -0.4, headTilt: -6 }); smk(c, [p[0] + 0.3, 0.75, p[2] + 0.1], 0.4, 4); for (let k = 0; k < 3; k++) { const v = (c.t * 1.6 + k / 3) % 1; card(c, "sprk", 120, 120, (pen) => fxBurst(pen, 0.3, "#ffe066", 6, 8, 54), [POLE[0] - 0.36 + 0.5 * (hh(k, 1) - 0.5), 3.5 - 1.6 * v * v, POLE[2] + 0.5], 0.22 * (1 - v), 0.22 * (1 - v), { glow: 1.5 }); } smk(c, [POLE[0] - 0.3, 4.1, POLE[2] + 0.3], 0.8, 5, 3, 1.2); },
  // 10 (white flash) the ranger at the overlook
  10: (c) => { roy(c, [16.3, 0, -0.4], { expr: c.t > A(5, "virginia") ? "grin" : "smile", look: 0.1, prop: c.t > A(5, "ranger") - 0.1 ? "salute" : null }, true); },
  // 11 close: the record
  11: (c) => { card(c, "rec", 800, 1000, recDraw, [-3.2, 1.6, -2.2], 0.98, 1.23); },
  // 12 1942: the fire tower burns; he runs, the last one finds him
  12: (c) => { const u = c.t - ST(12), [h0, h1] = hits(12).map((x) => x[0]), T: V3 = [TOW[0], 8, TOW[2]]; bolt(c, h0, [T[0], 11.6, T[2] + 2], 9, 0); for (const [x, y, w, i] of [[-1.3, 9.0, 2.2, 1], [0.6, 9.2, 2.6, 2], [1.7, 8.4, 1.7, 3], [-0.3, 10.9, 2.0, 4], [-2.1, 8.2, 1.4, 5]] as number[][]) fire(c, [T[0] + x, y, T[2] + 2.6], w, i); smk(c, [T[0], 11.6, T[2] + 1.5], 4, 2, 4, 5); halo(c, [T[0], 9.5, T[2] + 2.8], 9, 0.5, "255,150,60"); const p: V3 = [TOW[0] + 0.6 + 0.55 * u, 0, -4.4 + 1.5 * Math.min(u, h1 - ST(12))]; bolt(c, h1, [p[0] + 0.2, 0.15, p[2] + 0.1], 9, 1); if (!(c.t > h1 && zap(c, h1, p))) roy(c, p, c.t > h1 ? { expr: "pained", prop: "handsUp", lean: 0.1 } : { mode: "march", phase: c.t * 3.2, lift: 90, expr: "shock" }, true); },
  // 13 close: the shoe with a hole
  13: (c) => { shoe(c, [TOW[0] + 1.6, 0.27, -2.2], 0.62, true); smk(c, [TOW[0] + 1.78, 0.36, -2.15], 0.22, 6, 4, 0.5); },
  // 14 indoors, safe, coffee; not safe
  14: (c) => { const h = hits(14)[0][0], u = c.t - h, p: V3 = [0.1, 0, -1.35]; bolt(c, h, [p[0] + 0.1, 1.6, p[2] + 0.15], 5, 1); if (!(u > 0 && zap(c, h, p))) roy(c, p, { expr: u > 0 ? "shock" : "smug", look: u > 0 ? 0 : 0.5, prop: u > 0 ? "handsUp" : "coffee" }); if (u > 0.33) hairFire(c, p, 0.5, 2); },
  // 15 he slaps at it, running for the washroom
  15: (c) => { const u = c.t - ST(15), p: V3 = [1.6 + 0.9 * u, 0, -0.9]; roy(c, p, { mode: "march", phase: c.t * 3, lift: 80, expr: "shock", headTilt: 6 * Math.sin(c.t * 13) }); hairFire(c, p, 0.58, 1); halo(c, [p[0], 2.0, p[2] - 0.1], 1.8, 0.5, "255,170,80"); },
  // 16 the head does not fit under the tap (bonk, bonk)
  16: (c) => { const t0 = ST(16), bonk = Math.max(0, Math.sin((c.t - t0) * 7.2)), p: V3 = [SINK[0] - 1.22, 0, SINK[2] + 0.42], ro = 0.4 + 0.07 * bonk; roy(c, p, { expr: c.t > A(8, "under") ? "pained" : "nervous", tilt: 20, look: 0.6, lean: -ro }); const hp = (r2: number, dir: number): P2 => { const ax = 0.84 * Math.sin(0.35) + r2 * Math.sin(dir), ay = 0.66 + 0.84 * Math.cos(0.35) + r2 * Math.cos(dir); return [p[0] + ax * Math.cos(ro) + ay * Math.sin(ro), ay * Math.cos(ro) - ax * Math.sin(ro)]; }; const [hx, hy] = hp(0.2, 0.2); fire(c, [hx - 0.06, hy - 0.02, p[2] + 0.06], 0.5, 1); smk(c, [hx, hy + 0.5, p[2]], 0.4, 2); if (bonk > 0.9) card(c, "bk", 300, 300, (pen) => fxBurst(pen, 0.4, "#fff3b0", 8, 20, 130), [SINK[0] - 0.04, SINK[1] + 0.3, p[2] + 0.1], 0.42, 0.42); const d = (c.t * 1.3) % 1; card(c, "drop", 200, 300, (pen) => { pen.poly([[100, 30], [150, 190], [100, 260], [50, 190]], "#9ad4f4", 10); }, [SINK[0], SINK[1] + 0.16 - 0.16 * d * d, SINK[2] - 0.08], 0.045, 0.07); },
  // 17 a stroll with a can of water
  17: (c) => { const u = c.t - ST(17), x = -7.2 + 0.75 * u; const p: V3 = [x, 0, 0.5]; roy(c, p, { mode: "stroll", phase: c.t * 1.1, expr: "smug", look: 0.2 }, true); can(c, [x + 0.47, 0.6 + 0.02 * Math.sin(c.t * 14), 0.62], 0.4, false, 0.08 * Math.sin(c.t * 7)); },
  // 18 close: WATER (FOR HAIR)
  18: (c) => { can(c, [-4.5, 0.48, 0.6], 0.8, true, 0.015 * Math.sin(c.t * 3)); },
  // 19 the cloud chases the truck
  19: (c) => { const x = truckX(c.t, 19)!; driver(c, x, { expr: "nervous", look: -0.8 }); cloudC(c, [x - 3.4 + 0.25 * Math.sin(c.t * 2), 3.6, 0.2], 3.4, 1); lines(c, [x - 3.1, 1.0, 1.3], 1.8); for (let k = 0; k < 4; k++) puffK(c, ST(19) + 0.2 * k, [truckX(ST(19) + 0.2 * k, 19)! - 2.4, 0.15, 1.2], 0.8, 0.6); },
  // 20 he steps out to check the sky
  20: (c) => { roy(c, [-12.1, 0, 2.0], { expr: "relief", look: c.t * 3 % 2 < 1 ? 0.5 : -0.4, headTilt: -5, prop: "salute" }, true); },
  // 21 it got him
  21: (c) => { const h = hits(21)[0][0], p: V3 = [-12.1, 0, 2.0], u = c.t - h; cloudC(c, [-11.6, 4.1, 0.6], 3.4, 2); bolt(c, h, [p[0], 1.7, p[2] + 0.1], 7, 2); if (!(u > 0 && zap(c, h, p))) roy(c, p, { expr: "shock", prop: "handsUp", lean: 0.06 * Math.sin(c.t * 24) }); hatFly(c, h + 0.05, [p[0], 2.1, p[2]], -1); if (u > 0.3) hairFire(c, p, 0.5, 3); },
  // 22 the shoe sails across the sky
  22: (c) => { const u = c.t - ST(22), T = EN(22) - ST(22), v = clamp01(u / T), p: V3 = [-12.1, 0, 2.0]; roy(c, p, { expr: "awe", look: 0.8 * (1 - 2 * v) < 0 ? 0.6 : -0.2, headTilt: 4 }); hairFire(c, p, 0.5, 3); shoe(c, [p[0] + 0.1 + 1.3 * v, 0.5 + 4.6 * v * (1.25 - v), p[2] + 0.9], 0.5, false, -7 * u); if (u < 0.3) puffK(c, ST(22), [p[0] + 0.1, 0.15, p[2] + 0.3], 0.7); },
  // 23 close: it lands; the bow is still tied
  23: (c) => { const u = c.t - ST(23), y = u < 0.25 ? 1.6 * (1 - u / 0.25) : 0.12 * Math.abs(Math.sin((u - 0.25) * 9)) * Math.exp(-5 * (u - 0.25)); shoe(c, [-10.2, 0.24 + y, 2.6], 0.6, false, u < 0.25 ? -0.5 * (1 - u / 0.25) : 0); smk(c, [-10.36, 0.5 + y, 2.55], 0.2, 2, 3, 0.5); puffK(c, ST(23) + 0.25, [-10.5, 0.08, 2.65], 0.4); puffK(c, ST(23) + 0.25, [-9.9, 0.08, 2.65], 0.4); },
  // 24 everyone edges away
  24: (c) => { const u = c.t - ST(24), k = 0.75 * u; const px = -8; roy(c, [px, 0, 0.3], { mode: "stroll", phase: c.t * 1.0, expr: u > 0.8 ? "sad" : "smile", look: u > 0.8 ? 0.6 : 0 }, true); can(c, [px + 0.47, 0.6, 0.45], 0.4); ([[-0.78, -0.5], [0.98, -0.6], [-0.5, -1.9], [0.75, -2.1]] as P2[]).forEach(([dx, dz], i) => { const s2 = Math.sign(dx); who(c, 60 + i, FOLK(i), "fk" + i, [px + dx + s2 * 0.45 * k * (0.7 + 0.25 * (i % 2)), 0, dz - 0.35 * k], { mode: "march", phase: c.t * 2 + 0.3 * i, expr: i % 2 ? "shock" : "nervous", look: -s2 * 0.9 }); }); },
  // 25 one far-off flash
  25: (c) => { const h = hits(25)[0][0]; bolt(c, h, [104, -6, -86], 52, 0, 0.8); cloudC(c, [104, 52, -86], 64, 3); roy(c, [15.25, 0, 0.55], { expr: "smile", look: 0.5 }, true); who(c, 70, BOSS, "boss", [16.0, 0, 1.25], { expr: c.t > h ? "shock" : "smile_closed", look: c.t > h ? -0.3 : -0.8 }); },
  // 26 see you later
  26: (c) => { const u = c.t - A(12, "later") + 0.15; roy(c, [15.2, 0, 0.5], { expr: c.t > A(12, "later") ? "sad" : "awe", look: 0.9 }, true); const x = 16.35 + (u > 0 ? 1.5 * u * u : 0); if (u > 0) side(c, 70, BOSS, "boss", [x, 0, 0.6], true, { phase: c.t * 3.2, expr: "nervous" }); else who(c, 70, BOSS, "boss", [x, 0, 0.6], { expr: "nervous", look: -0.6, wave: Math.sin(c.t * 14) }); sayB(c, A(12, "said") + 0.1, "SEE YOU LATER!", [16.36, 2.05, 0.75], 1.15, 4); },
  // 27 strike six: the cloud follows
  27: (c) => { const u = c.t - ST(27), x = -24 + 2.6 * u; side(c, 3, ROYH, "royh", [x, 0, 0.3], true, { phase: c.t * 3.3, expr: "nervous" }); cloudC(c, [x - 0.5 + 0.2 * Math.sin(c.t * 3), 3.15, 0.2], 2.6, 4); rain(c, [x - 0.4, 1.7, 0.1], 1.4); lines(c, [x - 1.0, 1.0, 0.6], 0.9); for (let k = 0; k < 8; k++) puffK(c, ST(27) + 0.25 * k, [-24.3 + 2.6 * 0.25 * k, 0.08, 0.4], 0.4); },
  // 28 it hits him anyway
  28: (c) => { const h = hits(28)[0][0], u = c.t - h, x = -17 + 2.6 * Math.min(c.t - ST(28), h - ST(28)); const p: V3 = [x, 0, 0.3]; cloudC(c, [x + 0.05, 3.5, 0.2], 2.7, 4); bolt(c, h, [x, 1.75, 0.4], 1.9, 1, 1.5); if (u < 0) side(c, 3, ROYH, "royh", p, true, { phase: c.t * 3.3, expr: "shock" }); else if (!zap(c, h, p)) roy(c, p, { expr: "stern", look: 0, lean: 0.04 * Math.sin(c.t * 20) * Math.exp(-3 * u) }); if (u > 0.3) hairFire(c, p, 0.54, 2); if (u > 0) hatFly(c, h, [x, 2.0, 0.2], 1); },
  // 29 the laundry: the bolt takes his wife
  29: (c) => { const h = hits(29)[0][0], u = c.t - h, w: V3 = [LAU[0] - 0.55, 0, LAU[2]], p: V3 = [LAU[0] + 0.75, 0, LAU[2] + 0.1]; bolt(c, h, [w[0], 1.75, w[2] + 0.1], 7, 0); who(c, 3, ROYC, "royc", p, { expr: u > 0 ? "shock" : "smile", look: -0.7 }); if (!(u > 0 && zap(c, h, w))) who(c, 80, WIFE, "wife", w, { expr: u > 0 ? "shock" : "smile_closed", look: u > 0 ? 0 : 0.3, wave: u > 0 ? Math.sin(c.t * 22) : undefined }); },
  // 30 right beside him: she looks at him
  30: (c) => { const w: V3 = [LAU[0] - 0.45, 0, LAU[2]], p: V3 = [LAU[0] + 0.65, 0, LAU[2] + 0.1]; who(c, 80, WIFE, "wife", w, { expr: "stern", look: 1 }); smk(c, [w[0], 1.8, w[2]], 0.5, 1); who(c, 3, ROYC, "royc", p, { expr: "nervous", look: -0.8, prop: "shrug" }); sweat(c, [p[0] + 0.3, 1.75, p[2] + 0.1], 1.4); },
  // 31 fishing; strike seven
  31: (c) => { const h = hits(31)[0][0], u = c.t - h; if (!(u > 0 && zap(c, h, [FISH[0], -0.28, FISH[2]], 0.95))) roy(c, FISH, { mode: "sit", expr: u > 0 ? "shock" : "whistle", look: 0.4 }, u <= 0); bolt(c, h, [FISH[0], 1.5, FISH[2] + 0.1], 8, 2); if (u > 0) hatFly(c, h, [FISH[0], 1.7, FISH[2]], -1); if (u > 0.3) fire(c, [FISH[0], 1.12, FISH[2] + 0.05], 0.45, 1); },
  // 32 the hair is still burning
  32: (c) => { roy(c, FISH, { mode: "sit", expr: "stern", look: 0, headTilt: 2 * Math.sin(c.t * 3) }); fire(c, [FISH[0], 1.12, FISH[2] + 0.05], 0.54, 1); smk(c, [FISH[0], 1.6, FISH[2]], 0.4, 2); halo(c, [FISH[0], 1.4, FISH[2] - 0.1], 1.6, 0.5, "255,170,80"); },
  // 33 a bear strolls in
  33: (c) => { const u = c.t - ST(33), x = BEARX + 1.6 - 1.5 * easeOut(clamp01(u / 0.6)); roy(c, FISH, { mode: "sit", expr: "awe", look: 0.9 }); fire(c, [FISH[0], 1.12, FISH[2] + 0.05], 0.5, 1); const ph = q((c.t * 1.5) % 1, 12); beast(c, "bearw" + ph, (p) => bearIn(p, { mode: "walk", phase: ph, eye: "smug" }), x, FISH[2] + 0.1, 1.22, true); trout(c, [FISH[0] + 1.42, 0.5 + 0.05 * Math.sin(c.t * 9), FISH[2] + 1.0], 0.5, 1.3 + 0.2 * Math.sin(c.t * 10)); },
  // 34 close: the trout changes hands
  34: (c) => { const u = c.t - ST(34); beast(c, "bears" + (Math.floor(c.t * 4) % 2), (p) => bearIn(p, { mode: "stand", eye: Math.floor(c.t * 4) % 2 ? "happy" : "smug", mouth: "grin" }), BEARX + 0.1, FISH[2] + 0.1, 1.22, true); trout(c, [BEARX - 0.4, 0.66 + 0.1 * clamp01(u * 2) + 0.02 * Math.sin(c.t * 12), FISH[2] + 0.3], 0.62, 0.25 + 0.12 * Math.sin(c.t * 11)); },
  // 35 the stick
  35: (c) => { const h = A(17, "hit") - 0.02, u = c.t - h, k = u < -0.12 ? 0 : u < 0 ? (u + 0.12) / 0.12 : u < 0.35 ? 1 : 1 - 0.7 * clamp01((u - 0.35) / 0.3); const p: V3 = [FISH[0] + 0.36, 0.06, FISH[2] + 0.5]; const bk = clamp01(u / 0.5); roy(c, p, { expr: u > 0 ? "stern" : "stern", look: 0.6, prop: ["hammer", q(k, 8)], lean: u < 0 ? 0.08 : -0.12 * Math.exp(-3 * Math.max(0, u)) }); hairFire(c, p, 0.5, 1); beast(c, "bearh" + (u > 0), (pp) => bearIn(pp, { mode: "stand", eye: u > 0 ? "shock" : "smug", mouth: u > 0 ? "o" : "grin" }), BEARX - 0.5 + 0.4 * easeOut(bk), FISH[2] + 0.1, 1.22, true); if (u > 0 && u < 0.3) card(c, "bonk", 400, 400, (pen) => fxBurst(pen, 0.5 + q(u, 10), "#fff3b0", 11, 40, 185), [BEARX - 0.62, 1.25, FISH[2] + 0.45], 1.1, 1.1, { glow: 1.3 }); const v = Math.max(0, u); trout(c, [BEARX - 0.95 + (u > 0 ? 0.3 * v : 0), 0.76 + (u > 0 ? 4.6 * v - 4.9 * v * v : 0), FISH[2] + 0.5 + 0.5 * v], 0.55, 0.25 + 7 * v); if (u > 0.1) for (let j = 0; j < 3; j++) { const a = c.t * 4 + 2.1 * j; card(c, "star", 120, 120, (pen) => fxBurst(pen, 0.3, "#ffe066", 5, 10, 52), [BEARX - 0.2 + 0.35 * Math.cos(a), 1.85 + 0.06 * Math.sin(a), FISH[2] + 0.25], 0.14, 0.14); } },
  // 36 the tally board: 22
  36: (c) => { void c; },
  // 37 final: Roy with the stick; the sky flickers (back to frame 0)
  37: (c) => { const H = hits(37), p = R1; roy(c, p, { expr: "smug", look: 0.15, prop: ["hammer", 0] }); smk(c, [0, 1.75, 0.3], 0.45, 1); cloudC(c, [0.25, 3.7, -0.6], 3.2, 5); bolt(c, H[0][0], [-2.2, 0.05, -7], 12, 2); bolt(c, H[1][0], [0, 1.75, 0.4], 8.5, 0, 1.1); },
};
export type { BearOpts, DogOpts };
