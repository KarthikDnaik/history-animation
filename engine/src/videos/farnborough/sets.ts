// Places and cast of "He let a torpedo hit his own ship" (HMS Farnborough vs U-83, 17 Feb 1917; 9:16 short, house style).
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
// "He let a torpedo hit his own ship" (HMS Farnborough, 17 Feb 1917). Sets: SEA (ships, U-83, lifeboats), ENGINE, CABIN.
import { fxIdea, fxEnvelope, fxSplash, fxFlameAt, fxMuzzle } from "./toon";
import { easeOut, easeIn } from "./story";

// ---------------- painted textures ----------------
const seaTexK = () => ctex("seaK", 1024, 1024, (g, r) => {
  g.fillStyle = "#2f6274"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 60; i++) blot(g, r() * 1024, r() * 1024, U2(r, 60, 240), r() < 0.5 ? "22,58,76" : "92,146,156", U2(r, 0.1, 0.25));
  g.lineCap = "round";
  for (let i = 0; i < 160; i++) { const x = r() * 1024, y = r() * 1024, L = U2(r, 20, 70); g.strokeStyle = `rgba(24,64,84,${U2(r, 0.3, 0.6)})`; g.lineWidth = U2(r, 3, 7); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + L / 2, y - 8, x + L, y); g.stroke(); }
  for (let i = 0; i < 60; i++) { const x = r() * 1024, y = r() * 1024, L = U2(r, 14, 46); g.strokeStyle = `rgba(230,240,246,${U2(r, 0.4, 0.8)})`; g.lineWidth = U2(r, 3, 6); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + L / 2, y - 6, x + L, y); g.stroke(); }
});
const foamTex = () => ctex("foamK", 1024, 128, (g, r) => {
  g.clearRect(0, 0, 1024, 128);
  for (let i = 0; i < 260; i++) { const x = r() * 1024, y = 30 + 70 * r(); g.fillStyle = `rgba(240,246,250,${U2(r, 0.3, 0.8)})`; g.beginPath(); g.ellipse(x, y, U2(r, 10, 40), U2(r, 3, 8), 0, 0, 6.3); g.fill(); }
});
/** riveted ship plating with rust streaks */
const plateTex = (key: string, base: string, rust = 0.34, n = 60) => ctex("plate" + key, 1024, 512, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 50; i++) blot(g, r() * 1024, r() * 512, U2(r, 30, 160), r() < 0.5 ? "20,18,18" : "190,170,140", U2(r, 0.05, 0.14));
  for (let y = 0; y < 512; y += 128) { g.fillStyle = "rgba(10,8,8,0.35)"; g.fillRect(0, y, 1024, 4); g.fillStyle = "rgba(255,240,210,0.10)"; g.fillRect(0, y + 4, 1024, 4); for (let x = 8; x < 1024; x += 26) { g.fillStyle = "rgba(10,8,8,0.35)"; g.beginPath(); g.arc(x, y + 14, 3.4, 0, 6.3); g.fill(); } }
  for (let k = 0; k < 8; k++) { g.fillStyle = "rgba(10,8,8,0.3)"; g.fillRect(k * 128 + 64 * (k % 2), 0, 4, 512); }
  for (let i = 0; i < n; i++) { const x = r() * 1024, y0 = 360 * r(), h = U2(r, 60, 260), gr = g.createLinearGradient(0, y0, 0, y0 + h); gr.addColorStop(0, `rgba(176,84,34,${rust})`); gr.addColorStop(1, "rgba(150,70,30,0)"); g.fillStyle = gr; g.fillRect(x, y0, U2(r, 4, 20), h); }
  for (let i = 0; i < 16; i++) blot(g, r() * 1024, r() * 512, U2(r, 16, 70), "170,80,32", rust);
  speck(g, r, 1024, 512, 6000, 0.05);
});
const ensignTex = () => ctex("ensign", 600, 316, (g) => {
  g.fillStyle = "#b8283a"; g.fillRect(0, 0, 600, 316); g.save(); g.beginPath(); g.rect(0, 0, 290, 158); g.clip(); g.fillStyle = "#2a3a6a"; g.fillRect(0, 0, 290, 158);
  const ln = (c: string, w: number) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(0, 0); g.lineTo(290, 158); g.moveTo(290, 0); g.lineTo(0, 158); g.stroke(); };
  ln("#f4f0e8", 34); ln("#b8283a", 12); g.fillStyle = "#f4f0e8"; g.fillRect(120, 0, 50, 158); g.fillRect(0, 54, 290, 50); g.fillStyle = "#b8283a"; g.fillRect(130, 0, 30, 158); g.fillRect(0, 64, 290, 30); g.restore();
});
const nameTex = (s: string, col = "#f2f0e8") => ctex("nm" + s, 512, 256, (g) => { g.clearRect(0, 0, 512, 256); g.fillStyle = col; g.font = "900 170px 'Inter', Arial, sans-serif"; g.textAlign = "center"; g.fillText(s, 256, 190); });
const bookTex = () => ctex("orderBook", 1024, 768, (g, r) => {
  g.fillStyle = "#efe2c0"; g.fillRect(0, 0, 1024, 768); for (let i = 0; i < 30; i++) blot(g, r() * 1024, r() * 768, U2(r, 40, 160), "150,110,60", 0.12);
  g.fillStyle = "rgba(60,40,20,0.35)"; g.fillRect(508, 0, 8, 768); g.fillStyle = "#2a1e16"; g.textAlign = "center";
  g.font = "900 62px Georgia, serif"; g.fillText("CAPTAIN'S", 254, 130); g.fillText("ORDERS", 254, 200);
  for (let k = 0; k < 8; k++) { g.fillStyle = "rgba(42,30,22,0.45)"; g.fillRect(70, 280 + 52 * k, 340 - 60 * hh(k, 3), 7); }
  g.font = "900 72px Georgia, serif"; g.fillText("IF YOU SEE", 768, 190); g.fillText("A TORPEDO:", 768, 280);
  g.fillStyle = "#b0202a"; g.font = "900 92px Georgia, serif"; g.fillText("MAKE", 768, 420); g.fillText("SURE", 768, 520); g.fillText("IT HITS", 768, 620); g.fillRect(590, 645, 356, 10);
});
const mapTexA = () => ctex("atlMap", 1024, 700, (g, r) => {
  g.fillStyle = "#b9cdb8"; g.fillRect(0, 0, 1024, 700); for (let i = 0; i < 30; i++) blot(g, r() * 1024, r() * 700, U2(r, 50, 160), "90,110,90", 0.1);
  g.fillStyle = "#d8b878"; g.strokeStyle = "#4a3420"; g.lineWidth = 6;
  const land = (p: number[][]) => { g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); g.stroke(); };
  land([[470, 250], [540, 200], [610, 220], [630, 320], [600, 420], [520, 450], [450, 420], [460, 330]]);
  land([[700, 90], [780, 60], [800, 180], [860, 300], [940, 420], [900, 500], [740, 520], [700, 480], [770, 420], [730, 360], [760, 280], [700, 200]]);
  land([[720, 640], [860, 590], [1024, 560], [1024, 700], [700, 700]]);
  g.strokeStyle = "rgba(74,52,32,0.25)"; g.lineWidth = 3; for (let x = 0; x < 1024; x += 128) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 700); g.stroke(); } for (let y = 0; y < 700; y += 116) { g.beginPath(); g.moveTo(0, y); g.lineTo(1024, y); g.stroke(); }
  g.strokeStyle = "#b8202a"; g.lineWidth = 12; for (const [x, y] of [[300, 440], [220, 300], [360, 560], [400, 180], [140, 470]]) { g.beginPath(); g.moveTo(x - 18, y - 18); g.lineTo(x + 18, y + 18); g.moveTo(x + 18, y - 18); g.lineTo(x - 18, y + 18); g.stroke(); }
});

// ---------------- geometry ----------------
// SHIP (local): hull along x, bow +x, waterline y 0, deck DY 3.0, starboard +z is the lens side (flush at z HB 3.5).
// Gun houses at x GA 9 and GB -8 (4 wide, open at the back, front wall = a hinged panel). Bridge floor BY 6.2 at x 0..5.
export const DY = 3.0, HB = 3.5, GA = 9, GB = -8, BY = 6.2, HOLE: V3 = [-14, 0.9, 3.5];
const bowX = 23, sternX = -22;
const halfW = (x: number) => (x > 11 ? HB * Math.sqrt(Math.max(0, 1 - ((x - 11) / (bowX - 11)) ** 1.7)) : x < -15 ? HB * Math.sqrt(Math.max(0, 1 - ((-15 - x) / 7.2) ** 2.2)) : HB);
const deckY = (x: number) => DY + (x > 11 ? 1.3 * ((x - 11) / 12) ** 1.6 : x < -15 ? 0.5 * ((-15 - x) / 7) ** 1.5 : 0);
const inHouse = (x: number) => Math.abs(x - GA) < 2.001 || Math.abs(x - GB) < 2.001;
const hullGeo = (yLo: (x: number) => number, yHi: (x: number) => number, kLo = 1, skip = false) => {
  const pos: number[] = [], uv: number[] = [], X: number[] = []; for (let x = sternX; x <= bowX + 1e-6; x += 0.5) X.push(x);
  for (const s of [1, -1]) for (let i = 0; i + 1 < X.length; i++) {
    const a = X[i], b2 = X[i + 1]; if (skip && s > 0 && inHouse((a + b2) / 2)) continue;
    const A = [a, yLo(a), s * halfW(a) * kLo], B = [b2, yLo(b2), s * halfW(b2) * kLo], C2 = [b2, yHi(b2), s * halfW(b2)], D = [a, yHi(a), s * halfW(a)];
    const T = s > 0 ? [A, B, C2, A, C2, D] : [A, C2, B, A, D, C2];
    for (const p of T) { pos.push(...p); uv.push(p[0] / 10, p[1] / 5); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); return g;
};
const deckGeo = () => {
  const pos: number[] = [], uv: number[] = [];
  for (let x = sternX; x < bowX - 1e-6; x += 0.5) { const n = x + 0.5, a = halfW(x), c = halfW(n), ya = deckY(x), yc = deckY(n); for (const p of [[x, ya, a], [n, yc, c], [n, yc, -c], [x, ya, a], [n, yc, -c], [x, ya, -a]]) { pos.push(...p); uv.push(p[2] / 4, p[0] / 4); } }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); return g;
};
type Paint = { key: string; hull: string; boot: string; house: string; funnel: string; band: string };
const RUSTY: Paint = { key: "q5", hull: "#3a3634", boot: "#7a3226", house: "#c9b184", funnel: "#8a4a2c", band: "#2a2624" };
const OTHER: Paint = { key: "pg", hull: "#4c5f54", boot: "#6a2e28", house: "#d8cfb8", funnel: "#2c2a2e", band: "#d8b040" };
const gunK = (b: Batch, x: number) => { // 12-pounder on a pedestal, muzzle toward +z
  const G = C("#5a626a"), D = C("#2c3036"), Br = C("#c09a48");
  b.add(new THREE.CylinderGeometry(0.3, 0.46, 0.9, 16).translate(x, DY + 0.45, 1.7), G);
  b.add(boxGeo(V(x - 0.24, DY + 0.85, 1.25), V(x + 0.24, DY + 1.3, 2.1)), G);
  b.add(new THREE.CylinderGeometry(0.1, 0.15, 2.3, 14).rotateX(Math.PI / 2).translate(x, DY + 1.18, 2.35), D);
  b.add(new THREE.CylinderGeometry(0.17, 0.17, 0.5, 14).rotateX(Math.PI / 2).translate(x, DY + 1.18, 1.1), Br);
  b.add(new THREE.TorusGeometry(0.2, 0.03, 8, 18).rotateY(Math.PI / 2).translate(x + 0.36, DY + 1.0, 1.5), Br);
};
const shipK = (b: Batch, P: Paint) => {
  const H = lam("hullF" + P.key, () => ({ map: rep(plateTex("h" + P.key, P.hull), 1, 1), side: THREE.DoubleSide }));
  const BT = lam("bootF" + P.key, () => ({ map: rep(plateTex("b" + P.key, P.boot, 0.2), 1, 1), side: THREE.DoubleSide }));
  const HS = lam("houseF" + P.key, () => ({ map: rep(plateTex("s" + P.key, P.house, 0.3, 26), 0.5, 0.5) })), W = W_("deckF", "#8a6c4a"), DK = C("#3a3432"), Br = C("#c09a48"), RF = C("#6a5a48");
  b.add(hullGeo(() => -2.2, () => 0.5, 0.85), BT); b.add(hullGeo(() => 0.5, deckY, 1), H); b.add(hullGeo(deckY, (x) => deckY(x) + 0.85, 1, true), H);
  b.add(deckGeo(), lam("deckMF", () => ({ map: rep(boardsTex("dkF", [150, 118, 82]), 1, 1), side: THREE.DoubleSide })));
  for (let x = sternX + 1; x < bowX - 1; x += 0.5) for (const s of [1, -1]) { if (s > 0 && inHouse(x + 0.25)) continue; const a = halfW(x), c = halfW(x + 0.5); b.add(beamBetween(V(x, deckY(x) + 0.88, s * a), V(x + 0.5, deckY(x + 0.5) + 0.88, s * c), 0.06, 5), W); }
  // superstructure + open bridge
  b.add(boxGeo(V(-0.5, DY, -2.7), V(5.2, BY - 0.12, 2.7), 4), HS); b.add(boxGeo(V(-0.8, BY - 0.12, -3.1), V(5.5, BY, 3.1)), W);
  for (const x of [0.5, 1.9, 3.3, 4.5]) { b.add(new THREE.CylinderGeometry(0.28, 0.28, 0.06, 18).rotateX(Math.PI / 2).translate(x, 5.1, 2.72), Br); b.add(new THREE.CylinderGeometry(0.21, 0.21, 0.08, 18).rotateX(Math.PI / 2).translate(x, 5.1, 2.72), C("#22343e")); }
  b.add(boxGeo(V(2.2, DY, 2.68), V(3.1, DY + 1.75, 2.74)), C("#6a4428"));
  const CV = lam("dodgF", () => ({ map: grainTex("dodg", "#d9ccaa"), side: THREE.DoubleSide }));
  b.add(boxGeo(V(-0.8, BY, 3.02), V(5.5, BY + 0.95, 3.1)), CV); b.add(boxGeo(V(5.42, BY, -3.1), V(5.5, BY + 0.95, 3.1)), CV); b.add(boxGeo(V(-0.8, BY, -3.1), V(5.5, BY + 0.95, -3.02)), CV);
  for (const x of [-0.75, 1.3, 3.4, 5.45]) for (const z of [-3.06, 3.06]) b.add(new THREE.CylinderGeometry(0.045, 0.045, 1.1, 8).translate(x, BY + 0.55, z + 0.06 * Math.sign(z)), W);
  b.add(new THREE.CylinderGeometry(0.05, 0.07, 1.0, 10).translate(4.2, BY + 0.5, 0), Br); b.add(new THREE.TorusGeometry(0.5, 0.05, 8, 24).translate(4.2, BY + 1.15, 0), W); for (let k = 0; k < 4; k++) b.add(beamBetween(V(4.2 - 0.6 * Math.cos(k * 0.785), BY + 1.15 - 0.6 * Math.sin(k * 0.785), 0), V(4.2 + 0.6 * Math.cos(k * 0.785), BY + 1.15 + 0.6 * Math.sin(k * 0.785), 0), 0.025, 5), W);
  b.add(new THREE.CylinderGeometry(0.06, 0.06, 1.05, 10).translate(1.0, BY + 0.52, 2.2), Br); b.add(new THREE.CylinderGeometry(0.17, 0.06, 0.25, 14, 1, true).translate(1.0, BY + 1.15, 2.2), lam("brDS", () => ({ color: "#c09a48", side: THREE.DoubleSide })));
  // funnel, casing, vents, boats
  b.add(boxGeo(V(-5.2, DY, -2.0), V(-0.5, DY + 1.7, 2.0), 4), HS);
  b.add(new THREE.CylinderGeometry(0.95, 0.95, 6.4, 24).translate(-2.8, DY + 4.6, 0), lam("funF" + P.key, () => ({ map: plateTex("f" + P.key, P.funnel, 0.25, 20) }))); b.add(new THREE.CylinderGeometry(0.98, 0.98, 1.0, 24).translate(-2.8, DY + 7.3, 0), DK); b.add(new THREE.CylinderGeometry(0.975, 0.975, 0.5, 24).translate(-2.8, DY + 6.0, 0), C(P.band));
  for (const [x, z] of [[-4.6, 1.5], [-1.2, 1.6], [-4.6, -1.5]]) { b.add(new THREE.CylinderGeometry(0.2, 0.24, 1.5, 12).translate(x, DY + 2.4, z), HS); b.add(new THREE.SphereGeometry(0.36, 14, 10).translate(x, DY + 3.2, z + 0.1), HS); b.add(new THREE.CircleGeometry(0.28, 16).translate(x, DY + 3.2, z + 0.47), C("#7a2a22")); }
  // masts + derricks + hatches
  for (const [mx, h] of [[14.2, 11], [-13, 10]]) { const y0 = deckY(mx); b.add(new THREE.CylinderGeometry(0.12, 0.2, h, 10).translate(mx, y0 + h / 2, 0), W); for (const s of [-1, 1]) { b.add(beamBetween(V(mx, y0 + 1.6, 0), V(mx + s * 4.5, y0 + 6.2, 0.6), 0.09, 8), W); b.add(beamBetween(V(mx, y0 + h - 0.6, 0), V(mx + s * 4.5, y0 + 6.2, 0.6), 0.02, 4), DK); b.add(beamBetween(V(mx, y0 + h - 0.6, 0), V(mx, y0 + 0.6, s * 3.2), 0.02, 4), DK); } }
  b.add(beamBetween(V(14.2, 14.6, 0), V(-13, 12.4, 0), 0.015, 4), DK);
  for (const [x0, x1] of [[15.6, 18.4], [-18.2, -14.6]]) { b.add(boxGeo(V(x0, deckY((x0 + x1) / 2), -1.6), V(x1, deckY((x0 + x1) / 2) + 0.55, 1.6)), W); b.add(boxGeo(V(x0 - 0.05, deckY((x0 + x1) / 2) + 0.5, -1.65), V(x1 + 0.05, deckY((x0 + x1) / 2) + 0.62, 1.65)), C("#7c7a52")); }
  // gun houses: plank walls, no back wall, the front is the hinged panel (shipDyn)
  for (const gx of [GA, GB]) { for (const s of [-1, 1]) b.add(boxGeo(V(gx + s * 2 - 0.05, DY, 0.2), V(gx + s * 2 + 0.05, DY + 2.45, HB - 0.02), 3), HS); b.add(boxGeo(V(gx - 2.15, DY + 2.45, 0.05), V(gx + 2.15, DY + 2.58, HB + 0.12)), RF); gunK(b, gx); }
  b.add(new THREE.CylinderGeometry(0.04, 0.04, 3.2, 6).translate(sternX + 0.8, 5.2, 0), W);
  // crates, coiled rope, washing line on deck
  for (const [x, z, s] of [[6.2, 1.6, 0.8], [6.1, 0.4, 0.7], [12.2, -1.8, 0.8], [-5.6, 2.6, 0.6]]) crate(b, x, DY, z, s, x);
  b.add(new THREE.TorusGeometry(0.34, 0.09, 8, 20).rotateX(Math.PI / 2).translate(11.8, DY + 0.1, 1.5), C("#b89a64")); b.add(new THREE.TorusGeometry(0.3, 0.09, 8, 20).rotateX(Math.PI / 2).translate(11.8, DY + 0.26, 1.5), C("#a88a58"));
};
const panelK = (P: Paint) => (b: Batch) => { // origin on the hinge line (deck edge), panel stands up along +y
  const HS = lam("houseF" + P.key, () => ({ map: rep(plateTex("s" + P.key, P.house, 0.3, 26), 0.5, 0.5) }));
  b.add(boxGeo(V(-2.0, 0, -0.05), V(2.0, 2.45, 0.05), 3), HS); for (const x of [-1.9, 0, 1.9]) b.add(boxGeo(V(x - 0.06, 0.05, 0.05), V(x + 0.06, 2.4, 0.09)), C("#8a6c4a"));
  b.add(new THREE.CylinderGeometry(0.26, 0.26, 0.05, 18).rotateX(Math.PI / 2).translate(1.0, 1.6, 0.07), C("#c09a48")); b.add(new THREE.CylinderGeometry(0.19, 0.19, 0.07, 18).rotateX(Math.PI / 2).translate(1.0, 1.6, 0.07), C("#22343e"));
  for (const x of [-1.9, 0, 1.9]) b.add(boxGeo(V(x - 0.06, 0.05, -0.1), V(x + 0.06, 2.4, -0.05)), C("#6a4c30"));
};
/** U-83, origin at waterline centre, bow toward -x */
export const UBY = 3.1;
const uboatK = (b: Batch) => {
  const H = lam("uHull", () => ({ map: rep(plateTex("ub", "#7d8a86", 0.2, 30), 3, 1) })), D = C("#4c5552"), DK = C("#262b2a");
  b.add(new THREE.CapsuleGeometry(1.5, 21, 8, 24).rotateZ(Math.PI / 2).scale(1, 0.66, 1).translate(0, 0.2, 0), H);
  b.add(new THREE.ConeGeometry(1.5, 4.5, 24).rotateZ(Math.PI / 2).scale(1, 0.66, 1).translate(-12.6, 0.2, 0), H);
  b.add(boxGeo(V(-12.5, 1.02, -0.9), V(11, 1.2, 0.9)), C("#5a5a50")); for (let x = -12; x < 11; x += 0.9) b.add(boxGeo(V(x, 1.2, -0.9), V(x + 0.05, 1.215, 0.9)), DK);
  for (const s of [1, -1]) { b.add(new THREE.CylinderGeometry(1.1, 1.2, UBY - 1.2, 20, 1, false).scale(1.5, 1, 1).translate(0, (UBY + 1.2) / 2, 0), H); b.add(boxGeo(V(-1.5, UBY, s * 1.08 - 0.05), V(1.4, UBY + 0.85, s * 1.08 + 0.05)), H); b.add(boxGeo(V(s * 1.5 - 0.06, UBY, -1.1), V(s * 1.5 + 0.06, UBY + 0.85, 1.1)), H); }
  b.add(boxGeo(V(-1.55, UBY - 0.04, -1.1), V(1.5, UBY + 0.02, 1.1)), D);
  for (const x of [0.7, 1.15]) b.add(new THREE.CylinderGeometry(0.08, 0.1, 3.2, 10).translate(x, UBY + 1.6, -0.5), DK);
  for (const s of [1, -1]) b.add(new THREE.PlaneGeometry(1.9, 0.95).rotateY(s > 0 ? 0 : Math.PI).translate(0, 2.15, s * 1.3), lam("numU", () => ({ map: nameTex("U 83"), transparent: true, depthWrite: false, side: THREE.DoubleSide })));
  b.add(new THREE.CylinderGeometry(0.35, 0.42, 0.5, 14).translate(-5, 1.45, 0), D); b.add(new THREE.CylinderGeometry(0.09, 0.1, 2.4, 10).rotateZ(Math.PI / 2 - 0.1).translate(-6.2, 1.85, 0), DK);
  b.add(beamBetween(V(-12, 1.3, 0), V(0.7, UBY + 3.1, -0.5), 0.02, 4), DK); b.add(beamBetween(V(10.5, 1.3, 0), V(0.9, UBY + 3.1, -0.5), 0.02, 4), DK);
};
const torpedoK = (b: Batch) => { // nose toward -z
  const G = C("#8a8f92");
  b.add(new THREE.CylinderGeometry(0.3, 0.3, 4.2, 18).rotateX(Math.PI / 2), G); b.add(new THREE.SphereGeometry(0.3, 18, 12).scale(1, 1, 1.8).translate(0, 0, -2.1), C("#b83a2a"));
  b.add(new THREE.ConeGeometry(0.3, 0.7, 18).rotateX(Math.PI / 2).translate(0, 0, 2.4), G); for (const r of [0, Math.PI / 2]) b.add(new THREE.BoxGeometry(0.9, 0.04, 0.35).rotateZ(r).translate(0, 0, 2.5), C("#3a3c3e"));
};
/** open wooden lifeboat, length along x */
const lifeK = (b: Batch) => {
  const W = lam("lifeW", () => ({ map: rep(grainTex("life", "#d8cdb4"), 2, 1), side: THREE.DoubleSide })), T = W_("lifeT", "#8a5a32");
  b.add(new THREE.SphereGeometry(1, 28, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2).scale(3.0, 0.95, 1.05).translate(0, 0.62, 0), W);
  b.add(new THREE.TorusGeometry(1, 0.05, 8, 40).rotateX(Math.PI / 2).scale(3.02, 1, 1.07).translate(0, 0.62, 0), T);
  for (const x of [-1.7, -0.6, 0.6, 1.7]) b.add(boxGeo(V(x - 0.14, 0.36, -0.9), V(x + 0.14, 0.42, 0.9)), T);
};
const oarsK = (b: Batch) => { const T = W_("lifeT", "#8a5a32"); for (const x of [-1.2, 0.9]) for (const s of [-1, 1]) { b.add(beamBetween(V(x, 0.85, s * 0.6), V(x - 0.2, -0.05, s * 2.7), 0.035, 6), T); b.add(new THREE.BoxGeometry(0.22, 0.04, 0.7).translate(x - 0.2, 0.02, s * 2.8), T); } };

// ---------------- builders ----------------
const seaSet = (s: SetBuild) => {
  const { b } = s; void b;
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(2880, 2880).rotateX(-Math.PI / 2).translate(0, 0.03, 0), lam("seaKM", () => ({ map: rep(seaTexK(), 180, 180) })));
  sea.receiveShadow = true; s.root.add(sea); s.dyn.sea = sea;
  const foamM = lam("foamF", () => ({ map: rep(foamTex(), 1, 1), transparent: true, depthWrite: false, side: THREE.DoubleSide }));
  for (const [key, P] of [["ship", RUSTY], ["ship2", OTHER]] as [string, Paint][]) {
    const g = grp(s, key, [0, 0, 0], 0, (sb) => shipK(sb, P));
    for (const [k, gx] of [["A", GA], ["B", GB]] as [string, number][]) { const pg = new THREE.Group(), pb = new Batch(); panelK(P)(pb); pb.build(pg); pg.position.set(gx, DY, HB); g.add(pg); s.dyn[key + "P" + k] = pg; }
    const geo = new THREE.PlaneGeometry(2.2, 1.15, 14, 6).translate(1.1, -0.57, 0), fm = new THREE.Mesh(geo, lam("flagEns", () => ({ map: ensignTex(), side: THREE.DoubleSide })));
    fm.position.set(sternX + 0.75, 6.7, 0); fm.rotation.y = Math.PI; fm.userData.base = Float32Array.from(geo.attributes.position.array as Float32Array); fm.userData.w = 2.2; g.add(fm); s.dyn["flag" + key] = fm;
  }
  // foam skirt round the hull + bow wave + wake
  const fg = new THREE.Group(); for (const sd of [1, -1]) for (let x = -21; x < 21; x += 6) { const m = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 0.9).rotateX(-Math.PI / 2), foamM); m.position.set(x + 3, 0.06, sd * (halfW(x + 3) * 0.98 + 0.3)); m.rotation.y = sd * 0.9 * Math.atan2(halfW(x) - halfW(x + 6), 6); fg.add(m); } s.root.add(fg); s.dyn.skirt = fg;
  const wg = new THREE.Group(); for (const sd of [1, -1]) { for (let k = 0; k < 4; k++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(9, 1.2 - 0.15 * k).rotateX(-Math.PI / 2), foamM); m.position.set(19 - 8 * k, 0.07, sd * (2 + 2.6 * k)); m.rotation.y = sd * 0.32; wg.add(m); } for (let k = 0; k < 3; k++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(14, 1.8).rotateX(-Math.PI / 2), foamM); m.position.set(-28 - 12 * k, 0.07, sd * 0.9); wg.add(m); } } s.root.add(wg); s.dyn.wake = wg;
  // torpedo + its track
  grp(s, "torp", [0, 0, 0], 0, (tb) => torpedoK(tb));
  const tg = new THREE.Group(); for (let k = 0; k < 10; k++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(6.2, 0.9 + 0.12 * k).rotateX(-Math.PI / 2).rotateY(Math.PI / 2), foamM); m.position.set(0, 0.07 + 0.001 * k, 4.5 + 5.6 * k); tg.add(m); } s.root.add(tg); s.dyn.track = tg;
  grp(s, "sub", [0, 0, 0], 0, (sb) => uboatK(sb));
  const sk = new THREE.Group(); for (const sd of [1, -1]) for (let k = 0; k < 4; k++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(7, 0.8).rotateX(-Math.PI / 2), foamM); m.position.set(-9 + 6.2 * k, 0.065, sd * 1.75); sk.add(m); } s.root.add(sk); s.dyn.subfoam = sk;
  grp(s, "peri", [0, 0, 0], 0, (pb) => { pb.add(new THREE.CylinderGeometry(0.1, 0.12, 2.6, 12).translate(0, 0.4, 0), C("#3a4240")); pb.add(new THREE.CylinderGeometry(0.17, 0.12, 0.35, 12).translate(0, 1.8, 0), C("#3a4240")); pb.add(boxGeo(V(-0.15, 1.95, -0.14), V(0.15, 2.25, 0.18)), C("#2c3230")); pb.add(new THREE.CircleGeometry(0.1, 16).translate(0, 2.1, 0.19), lam("periGl", () => ({ color: "#bfe0f0", emissive: "#6a9ab8", emissiveIntensity: 0.7 }))); });
  const pf = new THREE.Mesh(new THREE.PlaneGeometry(4.5, 0.8).rotateX(-Math.PI / 2).translate(-2, 0.07, 0), foamM); s.dyn.peri.add(pf);
  for (const k of ["life1", "life2"]) { const g = grp(s, k, [0, 0, 0], 0, (lb) => lifeK(lb)); const o = new THREE.Group(), ob = new Batch(); oarsK(ob); ob.build(o); g.add(o); s.dyn[k + "oar"] = o; }
  // timber stuffed into the hole (shot 40)
  grp(s, "timber", [0, 0, 0], 0, (tb) => { for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) { const x = HOLE[0] - 1.35 + 0.52 * i + 0.14 * (j % 2), y = HOLE[1] - 0.62 + 0.44 * j, L = 0.35 + 0.3 * hh(i, j); tb.add(boxGeo(V(x, y, 2.6), V(x + 0.46, y + 0.38, 3.5 + L)), W_("tim" + ((i + j) % 2), (i + j) % 2 ? "#d0a060" : "#b98a4c")); } });
  grp(s, "cloth", [0, 0, 0], 0, (cb) => { cb.add(beamBetween(V(5.5, DY + 3.1, 1.6), V(GA - 2, DY + 2.5, 1.6), 0.02, 4), C("#b89a64")); });
};
export const ENGY = 1.35;
const engineSet = (s: SetBuild) => {
  const { b } = s, WL = lam("engW", () => ({ map: rep(plateTex("eng", "#8c8a74", 0.3, 50), 2, 1) })), Br = C("#c09a48"), Bk = C("#34302e"), Rd = C("#a03a2a");
  b.add(boxGeo(V(-4, 0, -2.6), V(4, 4.6, -2.4)), WL); for (const sx of [-1, 1]) b.add(boxGeo(V(sx * 3.1 - 0.1, 0, -2.5), V(sx * 3.1 + 0.1, 4.6, 3)), WL);
  b.add(plane(-4, 4, -2.5, 3.5, 1, 0), lam("engF", () => ({ map: rep(plateTex("engfl", "#5a5650", 0.2), 2, 2) })));
  b.add(new THREE.CylinderGeometry(1.05, 1.05, 2.0, 28).rotateX(Math.PI / 2).translate(-1.5, 1.5, -1.7), lam("boil", () => ({ map: plateTex("boil", "#4a4644", 0.3) }))); b.add(new THREE.TorusGeometry(1.05, 0.07, 8, 30).translate(-1.5, 1.5, -0.7), Br);
  b.add(new THREE.CylinderGeometry(0.34, 0.34, 0.1, 18).rotateX(Math.PI / 2).translate(-1.5, 1.1, -0.68), Bk); b.add(new THREE.CylinderGeometry(0.25, 0.25, 0.12, 18).rotateX(Math.PI / 2).translate(-1.5, 1.1, -0.67), lam("fireG", () => ({ color: "#ffb050", emissive: "#ff7a20", emissiveIntensity: 1.6 })));
  for (let k = 0; k < 3; k++) { b.add(new THREE.CylinderGeometry(0.28, 0.28, 2.2, 16).translate(0.7 + 0.8 * k, 2.6, -1.7), C("#5a6a5e")); b.add(new THREE.CylinderGeometry(0.33, 0.33, 0.14, 16).translate(0.7 + 0.8 * k, 3.5, -1.7), Br); b.add(beamBetween(V(0.7 + 0.8 * k, 1.6, -1.7), V(0.7 + 0.8 * k + 0.2, 0.2, -1.6), 0.07, 8), C("#9a9a90")); }
  for (const [y, r, m] of [[3.9, 0.12, Br], [3.6, 0.08, Rd], [4.2, 0.1, Bk], [2.9, 0.06, Rd]] as [number, number, THREE.Material][]) b.add(new THREE.CylinderGeometry(r, r, 8, 12).rotateZ(Math.PI / 2).translate(0, y, -2.2), m);
  for (const [x, y] of [[-0.35, 2.9], [0.15, 2.5], [-0.4, 2.2]]) { b.add(new THREE.CylinderGeometry(0.2, 0.2, 0.08, 20).rotateX(Math.PI / 2).translate(x, y, -2.3), Br); b.add(new THREE.CircleGeometry(0.16, 20).translate(x, y, -2.25), C("#efe6cc")); b.add(new THREE.BoxGeometry(0.015, 0.13, 0.01).rotateZ(x * 3).translate(x, y, -2.24), C("#c02828")); }
  // ladder on the right, voice pipe beside the engineer
  for (const x of [2.2, 2.75]) b.add(new THREE.CylinderGeometry(0.04, 0.04, 4.6, 8).translate(x, 2.3, -1.0), Bk); for (let y = 0.3; y < 4.5; y += 0.35) b.add(new THREE.CylinderGeometry(0.03, 0.03, 0.55, 6).rotateZ(Math.PI / 2).translate(2.475, y, -1.0), Bk);
  b.add(new THREE.CylinderGeometry(0.06, 0.06, 3.2, 10).translate(0.78, 3.3, 0), Br); b.add(new THREE.CylinderGeometry(0.06, 0.18, 0.28, 14, 1, true).rotateZ(0.5).translate(0.72, 1.72, 0), lam("brDS", () => ({ color: "#c09a48", side: THREE.DoubleSide })));
  b.add(new THREE.SphereGeometry(0.1, 12, 8).translate(-0.6, 3.5, 0.2), lam("bulbR", () => ({ color: "#fff0c0", emissive: "#ffb050", emissiveIntensity: 3 })));
  const wt = new THREE.Mesh(new THREE.PlaneGeometry(6.2, 6.2).rotateX(-Math.PI / 2).translate(0, 0, 0.5), lam("engWater", () => ({ map: rep(seaTexK(), 1.1, 1.1) }))); wt.receiveShadow = false; s.root.add(wt); s.dyn.water = wt;
  grp(s, "float", [0, 0, 0], 0, (fb) => { crate(fb, -0.95, -0.2, 0.9, 0.5, 0.4); fb.add(new THREE.CylinderGeometry(0.16, 0.13, 0.3, 14).rotateZ(1.2).translate(0.9, 0.06, 1.2), C("#9a9a90")); });
};
const cabinSet = (s: SetBuild) => {
  const { b } = s, T = W_("cabT", "#6e4426"), Br = C("#c09a48");
  const PL = lam("cabW", () => ({ map: rep(boardsTex("cabw", [140, 92, 56]), 2, 1) }));
  b.add(boxGeo(V(-4, 0, -2.2), V(4, 3.6, -2.0), 2), PL); for (const sx of [-1, 1]) b.add(boxGeo(V(sx * 3 - 0.1, 0, -2.1), V(sx * 3 + 0.1, 3.6, 3), 2), PL); b.add(plane(-4, 4, -2.1, 3.5, 2, 0), lam("cabF", () => ({ map: rep(boardsTex("cabf", [104, 74, 48]), 1, 1) })));
  grime(b, -4, 4, -1.98, 3.6); for (let k = 0; k < 5; k++) b.add(boxGeo(V(-3 + 1.5 * k - 0.07, 0, -2.0), V(-3 + 1.5 * k + 0.07, 3.6, -1.93)), T); b.add(boxGeo(V(-4, 3.3, -2.0), V(4, 3.5, -1.85)), T); b.add(boxGeo(V(-4, 3.5, -2.2), V(4, 5.4, -1.9)), C("#4a2c18"));
  b.add(new THREE.PlaneGeometry(1.5, 1.02).translate(0.75, 2.25, -1.9), lam("atlM", () => ({ map: mapTexA() }))); b.add(boxGeo(V(-0.05, 1.7, -1.94), V(1.55, 2.8, -1.91)), T);
  b.add(new THREE.TorusGeometry(0.4, 0.08, 10, 28).translate(-0.8, 2.3, -1.88), Br); b.add(new THREE.CircleGeometry(0.38, 28).translate(-0.8, 2.3, -1.89), lam("porth", () => ({ color: "#bfe0ea", emissive: "#8ab8c8", emissiveIntensity: 0.6 })));
  plankTable(b, 0, -0.55, 2.2, 0.95, 0.82);
  b.add(new THREE.CylinderGeometry(0.12, 0.15, 0.05, 16).translate(-0.9, 0.85, -0.7), Br); b.add(new THREE.CylinderGeometry(0.09, 0.11, 0.26, 16).translate(-0.9, 1.0, -0.7), lam("lampG", () => ({ color: "#fff0c0", emissive: "#ffb050", emissiveIntensity: 2.4 }))); b.add(new THREE.CylinderGeometry(0.05, 0.12, 0.1, 16).translate(-0.9, 1.18, -0.7), Br);
  grp(s, "book", [0, 0, 0], 0, (k) => { k.add(new THREE.PlaneGeometry(1.0, 0.75).rotateX(-Math.PI / 2).translate(0.15, 0.845, -0.42), lam("obM", () => ({ map: bookTex() }))); k.add(boxGeo(V(-0.38, 0.82, -0.83), V(0.68, 0.84, -0.01)), C("#5a2a22")); });
  grp(s, "radio", [0, 0, 0], 0, (k) => { k.add(boxGeo(V(0.2, 0.82, -0.95), V(1.0, 1.4, -0.5)), W_("rad", "#4a2e1c")); for (const [x, y] of [[0.36, 1.24], [0.62, 1.24], [0.88, 1.24]]) k.add(new THREE.CylinderGeometry(0.08, 0.08, 0.05, 18).rotateX(Math.PI / 2).translate(x, y, -0.48), Br); for (const x of [0.4, 0.6, 0.8]) { k.add(new THREE.CylinderGeometry(0.05, 0.05, 0.16, 12).translate(x, 1.5, -0.7), lam("valve", () => ({ color: "#ffd890", emissive: "#ff9a30", emissiveIntensity: 2 }))); } k.add(boxGeo(V(0.1, 0.82, -0.3), V(0.45, 0.86, -0.12)), C("#2a2624")); k.add(new THREE.CylinderGeometry(0.04, 0.04, 0.04, 10).translate(0.2, 0.92, -0.21), C("#1a1614")); });
  grp(s, "adm", [0, 0, 0], 0, (k) => { for (let i = 0; i < 4; i++) k.add(boxGeo(V(0.62 + 0.02 * (i % 2), 0.82 + 0.07 * i, -0.75), V(1.0, 0.88 + 0.07 * i, -0.3)), C(["#7a2a22", "#2a4a3a", "#c0a060", "#3a3a5a"][i])); k.add(new THREE.CylinderGeometry(0.05, 0.06, 0.1, 12).translate(0.35, 0.87, -0.3), C("#22242a")); });
};
export const BUILD: Record<SetId, (s: SetBuild) => void> = { sea: seaSet, engine: engineSet, cabin: cabinSet };

// ---------------- dynamic objects per shot ----------------
const T0s = (id: number) => SHOTS[id - 1].a / FPS;
/** ship attitude per shot: [pitch (stern down +), sink] */
const ATT = (id: number, t: number): [number, number] => { const u = t - T0s(id); if (id >= 43) return [0, 0]; if (id <= 2 || (id >= 9 && id <= 20)) return [0, 0]; if (id <= 8) return [0.035, -0.2]; if (id <= 25) return [0.03, -0.15]; if (id <= 33) return [0.05, -0.35]; if (id <= 35) return [0.15 + 0.008 * u, -1.1 - 0.06 * u]; return id === 40 ? [0.02, 0.15] : [0.07, -0.5]; };
const shipM = (id: number, t: number) => { const [p, y] = ATT(id, t); return { pitch: p + 0.006 * Math.sin(t * 0.9), y: y + 0.06 * Math.sin(t * 0.8), roll: 0.008 * Math.sin(t * 0.7 + 1) }; };
/** ship-local point -> world */
const SP = (c: Ctx, id: number, p: V3): V3 => { const m = shipM(id, c.t), s = Math.sin(m.pitch), k = Math.cos(m.pitch); return [p[0] * k - p[1] * s, p[0] * s + p[1] * k + m.y, p[2]]; };
/** U-boat pose per shot (null = hidden) */
export const SUBZ = 12.5;
export const subPose = (t: number, id: number): { x: number; y: number; z: number; ry: number; pitch: number } | null => {
  const u = t - T0s(id);
  if (id === 6) return { x: 3 - 1.2 * u, y: -4.0, z: 9.5, ry: 0, pitch: 0 };
  if (id === 14 || id === 15) return { x: id === 14 ? -1.6 * u : 0, y: 0.05 * Math.sin(t), z: 60, ry: 0, pitch: 0 };
  if (id === 28) return { x: 2, y: -3.6 + 3.6 * easeOut(u / 1.1), z: SUBZ, ry: 0, pitch: -0.12 * (1 - easeOut(u / 1.4)) };
  if (id >= 29 && id <= 32) return { x: 2, y: 0.04 * Math.sin(t * 1.1), z: SUBZ, ry: 0, pitch: 0 };
  if (id === 33) return { x: 2, y: -0.2 - 1.9 * easeIn(clamp01(u / 1.9)), z: SUBZ, ry: 0, pitch: 0.1 + 0.26 * clamp01(u / 1.6) };
  return null;
};
/** lifeboats (null = hidden) */
const boatPose = (t: number, id: number): [V3, V3] | null => { const u = t - T0s(id); if (id === 3 || id === 4) return [[-1 + 0.35 * u, 0.02, 15 + 0.8 * u], [-7.5 + 0.35 * u, 0.02, 11.5 + 0.7 * u]]; if (id === 5 || id === 28) return [[-11, 0.02, 25], [-18, 0.02, 21]]; return null; };
/** torpedo nose z per shot */
const torpZ = (t: number, id: number): [number, number] | null => { const u = t - T0s(id); if (id === 19) return [HOLE[0], Math.max(6, 34 - 15 * u)]; if (id === 43) return [-11, 42 - 13 * u]; if (id === 44) return [-11, Math.max(7, 22 - 9 * u)]; return null; };
export const DROP = () => at(13, "dropped") - 0.28;
export const panelK2 = (t: number, id: number) => { // 0 = shut, 1 = hanging open
  const e = (u: number) => (u <= 0 ? 0 : u >= 1 ? 1 + 0.06 * Math.sin((u - 1) * 14) * Math.exp(-(u - 1) * 5) : u * u);
  if (id === 10) return e((t - T0s(10) - 0.12) / 0.3); if (id === 30) return e((t - DROP()) / 0.32); if (id >= 31 && id <= 33) return 1; return 0; };
export const POSE: Partial<Record<SetId, (s: SetBuild, t: number, id: number) => void>> = {
  sea: (s, t, id) => {
    const D = s.dyn, under = (id >= 9 && id <= 13) || id >= 43, sp = under ? 2.2 : id === 14 || id === 15 ? -1.2 : 0;
    D.sea.position.x = -((sp * t) % 16);
    const other = id >= 43, farS = id === 14 || id === 15;
    D.ship.visible = !other && !farS; D.ship2.visible = other; D.wake.visible = under; D.skirt.visible = !under && !farS;
    const m = shipM(id, t); for (const k of ["ship", "ship2"]) { D[k].position.set(0, m.y, 0); D[k].rotation.set(m.roll, 0, m.pitch); const o = panelK2(t, id); D[k + "PA"].rotation.x = o * 2.9; D[k + "PB"].rotation.x = o * 2.9; }
    D.timber.visible = id === 40; D.timber.position.set(0, m.y, 0); D.timber.rotation.set(m.roll, 0, m.pitch);
    D.cloth.visible = !farS; D.cloth.position.set(0, m.y, 0); D.cloth.rotation.set(m.roll, 0, m.pitch);
    const sb = subPose(t, id); D.sub.visible = !!sb; D.subfoam.visible = !!sb && id !== 6; if (sb) { D.sub.position.set(sb.x, sb.y, sb.z); D.sub.rotation.set(0, sb.ry, sb.pitch); D.subfoam.position.set(sb.x, 0, sb.z); }
    D.peri.visible = id === 5; if (id === 5) D.peri.position.set(1.5 + 1.3 * (t - T0s(5)), 0.05 * Math.sin(t * 2), 14);
    const tz = torpZ(t, id); D.torp.visible = !!tz && id !== 44; D.track.visible = !!tz; if (tz) { D.torp.position.set(tz[0], 0.12, tz[1]); D.track.position.set(tz[0], 0, tz[1]); }
    const bp = boatPose(t, id); for (const [k, i] of [["life1", 0], ["life2", 1]] as [string, number][]) { D[k].visible = !!bp; if (bp) { D[k].position.set(bp[i][0], bp[i][1] + 0.05 * Math.sin(t * 2.1 + i), bp[i][2]); D[k].rotation.set(0.05 * Math.sin(t * 1.9 + i), 0.25, 0.04 * Math.sin(t * 2.3 + i)); D[k + "oar"].rotation.y = 0.28 * Math.sin(t * 3.4 + i); } }
    waveFlags(s, t);
  },
  engine: (s, t, id) => { const y = waterY(t, id); s.dyn.water.position.set(0.1 * Math.sin(t * 0.9), y + 0.02 * Math.sin(t * 2.4), 0); s.dyn.float.position.set(0.12 * Math.sin(t * 0.8), y + 0.04 * Math.sin(t * 2.1), 0); s.dyn.float.rotation.set(0.05 * Math.sin(t * 1.7), 0, 0.06 * Math.sin(t * 1.3)); },
  cabin: (s, t, id) => { s.dyn.book.visible = id >= 16 && id <= 18; s.dyn.radio.visible = id === 36; s.dyn.adm.visible = id === 38; void t; },
};
const waterY = (t: number, id: number) => { const u = t - T0s(id); return id === 22 ? 0.45 + 0.12 * u : id === 23 ? 0.85 + 0.12 * u : 1.12 + 0.07 * u; };

// ---------------- 2D cards ----------------
const glow = (c: Ctx, p: V3, w: number, a = 1, col = "255,214,140") => card(c, "glow" + col + q(a, 4), 256, 256, (pen) => { const g = pen.g, gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, `rgba(${col},${0.6 * a})`); gr.addColorStop(1, `rgba(${col},0)`); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); }, p, w, w, { glow: 1 });
const sweat = (c: Ctx, p: V3, sz = 1) => { const u = (c.t * 1.4) % 1; card(c, "drop", 200, 300, (pen) => { pen.poly([[100, 30], [150, 190], [100, 260], [50, 190]], "#9ad4f4", 10); pen.ell(85, 170, 12, 22, "#e8f6ff", 0); }, [p[0], p[1] - 0.12 * u * sz, p[2]], 0.08 * sz, 0.12 * sz); };
const smokeAt = (c: Ctx, p: V3, w: number, i = 0, col = [70, 66, 74], dx = -2.5) => { for (let k = 0; k < 4; k++) { const u = (c.t * 0.3 + k / 4 + hh(i, 3)) % 1, kk = q(0.06 + 0.28 * u, 12); card(c, `smkD${kk}${col[0]}`, 300, 300, (pen) => fxSmoke(pen, kk, col), [p[0] + dx * u, p[1] + 3 * u, p[2]], w * (0.6 + u), w * (0.6 + u)); } };
/** water column + fire of a torpedo hit at age a */
const hit = (c: Ctx, a: number, o: V3, big = 1) => {
  if (a < 0) return;
  if (a < 1.5) { const k = q(0.06 + 0.5 * a / 1.5 + (a > 1.1 ? (a - 1.1) : 0), 22); card(c, `boom${k}`, 800, 800, (pen) => fxBoom(pen, k), [o[0], o[1] + 1.2 * big, o[2] + 3.4], 7.5 * big, 7.5 * big, { glow: 1 }); }
  if (a < 0.2) glow(c, [o[0], o[1] + 1, o[2] + 1.5], 16 * big, 1 - a / 0.2, "255,236,190");
  for (let i = 0; i < 12; i++) { const b2 = a - 0.035 * i; if (b2 < 0 || b2 > 2.4) continue; const H = (3.5 + 10 * hh(i, 8)) * big, v = b2 / 1.9, y = o[1] + H * 4 * v * (1 - v) * 0.95, k = q(Math.min(0.38, b2 / 2.4), 14); if (y < -1) continue; const w = (2.4 + 2.4 * b2) * big; card(c, `wtr${k}`, 300, 300, (pen) => fxSmoke(pen, k * 0.8, [232, 242, 246]), [o[0] + (hh(i, 5) - 0.5) * 4.2 * big * (0.5 + b2 * 0.5), y, o[2] + 3.6 + 0.5 * hh(i, 6)], w, w * 1.2); }
  for (let i = 0; i < 16; i++) { const ang = (i / 16) * Math.PI * 2, sp = 4 + 5 * hh(i, 9), y = o[1] + (6 + 9 * hh(i, 4)) * a - 6 * a * a; if (y < 0 || a > 2.4) continue; const wood = i % 3 === 0; card(c, wood ? "plnk" : "drp", 120, 120, (pen) => (wood ? pen.poly(rrect(10, 44, 110, 76, 6), "#8a5a32", 7) : pen.ell(60, 60, 34, 44, "#e8f4f8", 6)), [o[0] + Math.cos(ang) * sp * 0.8 * a, y, o[2] + 1.2 + Math.abs(Math.sin(ang)) * sp * 0.4 * a], (wood ? 0.8 : 0.34) * big, (wood ? 0.8 : 0.34) * big, { rot: a * (2 + i) }); }
};
const splashAt = (c: Ctx, at0: number, p: V3, w: number, life = 0.8) => { const u = (c.t - at0) / life; if (u < 0 || u >= 1) return; const k = q(0.42 * u, 14); card(c, `wtr${k}`, 300, 300, (pen) => fxSmoke(pen, k * 0.8, [232, 242, 246]), [p[0], p[1] + 1.2 * w * 0.4 * Math.sin(Math.PI * u), p[2]], w * (0.6 + 0.6 * u), w * (0.7 + 0.6 * u)); };
const shellHit = (c: Ctx, at0: number, p: V3, w: number) => { const a = c.t - at0; if (a < 0 || a > 0.7) return; const k = q(a / 0.7, 14); card(c, `boom${k}`, 800, 800, (pen) => fxBoom(pen, k), p, w, w, { glow: 1 }); };
const muzzle = (c: Ctx, at0: number, p: V3, w: number) => { const a = c.t - at0; if (a < 0 || a > 0.6) return; if (a < 0.14) card(c, "mz" + q(a / 0.14, 3), 400, 400, (pen) => fxBurst(pen, 0.2 + a * 3, "#fff0a0", 10, 40, 180), p, w, w, { glow: 1 }); const k = q(0.06 + 0.3 * a / 0.6, 12); card(c, `smkG${k}`, 300, 300, (pen) => fxSmoke(pen, k, [214, 206, 196]), [p[0], p[1] + 0.8 * a, p[2] + 0.5 * a], w * (0.7 + a), w * (0.7 + a)); };
/** the hole in the side (flat on the hull, ship-local HOLE) */
const holeCard = (c: Ctx, id: number, w = 4.4) => { const p = SP(c, id, [HOLE[0], HOLE[1] + 0.25, HB + 0.04]); card(c, "holeF", 800, 600, (pen) => { const pts: P2[] = [], in2: P2[] = []; for (let k = 0; k < 22; k++) { const a = (k / 22) * Math.PI * 2, r = 0.72 + 0.28 * hh(k, 77); pts.push([400 + 350 * r * Math.cos(a), 300 + 260 * r * Math.sin(a)]); in2.push([400 + 290 * r * Math.cos(a), 300 + 205 * r * Math.sin(a)]); } pen.poly(pts, "#8a4a2c", 12); pen.poly(in2, "#120c10", 8); for (let k = 0; k < 11; k++) { const i = 2 * k, a = (i / 22) * Math.PI * 2; pen.poly([[400 + 360 * Math.cos(a - 0.09), 300 + 262 * Math.sin(a - 0.09)], [400 + 360 * Math.cos(a + 0.09), 300 + 262 * Math.sin(a + 0.09)], [400 + 225 * Math.cos(a), 300 + 160 * Math.sin(a)]], k % 2 ? "#5a5250" : "#6e4630", 7); } }, p, w, w * 0.75, { yaw: 0, rot: shipM(id, c.t).pitch }); };
/** water pouring into the hole */
const pour = (c: Ctx, id: number) => { const p = SP(c, id, [HOLE[0], 0.1, HB + 0.4]); for (let k = 0; k < 7; k++) { const u = (c.t * 1.6 + k / 7) % 1, kk = q(0.42 * u, 14); card(c, `wtr${q(kk, 14)}`, 300, 300, (pen) => fxSmoke(pen, kk * 0.8, [232, 242, 246]), [p[0] - 1.6 + 0.53 * k, 0.1 + 0.55 * Math.sin(Math.PI * u), p[2] + 0.5 * (1 - u)], 0.9, 0.8); } };
const bubbles = (c: Ctx, o: V3, w: number, n = 9) => { for (let k = 0; k < n; k++) { const u = (c.t * 1.3 + hh(k, 41)) % 1; card(c, "bub" + q(u, 5), 120, 120, (pen) => pen.ell(60, 60, 20 + 28 * q(u, 5), 20 + 28 * q(u, 5), "#e8f4f8", 6), [o[0] + (hh(k, 42) - 0.5) * w, o[1] + 0.15 + 0.4 * u, o[2] + (hh(k, 43) - 0.5) * 2], 0.5, 0.5); } };
const thinkShip = (c: Ctx, at0: number, p: V3, w: number) => stay(c, at0, "thinkShip", 700, 560, (pen) => {
  for (const [x, y, r] of [[180, 190, 120], [350, 150, 140], [520, 190, 120], [250, 280, 120], [450, 280, 130]]) pen.ell(x, y, r, r * 0.86, "#ffffff", 12);
  for (const [x, y, r] of [[180, 190, 112], [350, 150, 132], [520, 190, 112], [250, 280, 112], [450, 280, 122], [350, 220, 140]]) pen.ell(x, y, r, r * 0.86, "#ffffff", 0);
  pen.ell(230, 450, 34, 28, "#ffffff", 10); pen.ell(180, 520, 20, 17, "#ffffff", 8);
  const g = pen.g; g.save(); g.translate(350, 220); g.rotate(-0.38); pen.poly([[-170, -10], [170, -10], [130, 60], [-140, 60]], "#3a3634", 8); pen.poly(rrect(-40, -70, 50, -10, 6), "#c9b184", 8); pen.poly(rrect(-20, -130, 16, -70, 6), "#8a4a2c", 8); g.restore();
  g.fillStyle = "#4a8aa4"; g.beginPath(); g.moveTo(130, 270); for (let x = 130; x <= 570; x += 20) g.lineTo(x, 262 + 8 * Math.sin(x / 18)); g.lineTo(540, 330); g.lineTo(170, 330); g.closePath(); g.fill(); pen.stroke(Array.from({ length: 23 }, (_, i) => [130 + 20 * i, 262 + 8 * Math.sin((130 + 20 * i) / 18)] as P2), 7, INK);
}, p, w, 0.8 * w);
const clockCard = (c: Ctx, p: V3, w: number) => { const u = (c.t - T0s(26)) / Math.max(0.3, T0s(27) - T0s(26)), m = 45 + 20 * clamp01(u), k = q(m, 1); card(c, "clk" + Math.round(m * 2), 400, 400, (pen) => { pen.ell(200, 200, 180, 180, "#c09a48", 14); pen.ell(200, 200, 150, 150, "#f4ead0", 8); for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; pen.stroke([[200 + 120 * Math.cos(a), 200 + 120 * Math.sin(a)], [200 + 138 * Math.cos(a), 200 + 138 * Math.sin(a)]], 8, INK); } const am = (m / 60) * Math.PI * 2 - Math.PI / 2, ah = ((9 + m / 60) / 12) * Math.PI * 2 - Math.PI / 2; pen.stroke([[200, 200], [200 + 78 * Math.cos(ah), 200 + 78 * Math.sin(ah)]], 16, INK); pen.stroke([[200, 200], [200 + 118 * Math.cos(am), 200 + 118 * Math.sin(am)]], 11, "#b0202a"); pen.ell(200, 200, 14, 14, INK, 0); void k; }, p, w, w); };
const telegram = (c: Ctx, at0: number, p: V3, w: number, rot = 0) => { const n = Math.floor(clamp01((c.t - at0) / 1.5) * 4 + 0.999); card(c, "tele" + n, 1000, 760, (pen) => { pen.poly(rrect(20, 20, 980, 740, 10), "#ecdcae", 12); pen.poly(rrect(20, 20, 980, 150, 10), "#c8a868", 8); txt(pen, "NAVAL MESSAGE", 500, 90, 74, "#2a1e16", "900", "center", "Georgia, serif"); const L = ["SLOWLY SINKING", "RESPECTFULLY", "WISHES YOU", "GOODBYE"]; for (let i = 0; i < Math.max(1, n); i++) txt(pen, L[i], 500, 240 + 130 * i, i === 3 ? 124 : 94, i === 3 ? "#b0202a" : "#2a1e16", "900", "center", "'Courier New', monospace"); }, p, w, 0.76 * w, { rot }); };
const vcCard = (c: Ctx, p: V3, w: number) => card(c, "vcross", 700, 1000, (pen) => { const g = pen.g; // bronze cross on a crimson ribbon
  pen.poly(rrect(210, 20, 490, 360, 8), "#8a2230", 12); for (let k = 0; k < 6; k++) { g.fillStyle = "rgba(255,220,200,0.10)"; g.fillRect(222 + 46 * k, 30, 14, 322); } pen.poly(rrect(170, 350, 530, 410, 12), "#8a5c34", 12); pen.ell(350, 440, 26, 30, null, 12);
  const arm: P2[] = []; const O = [350, 700]; for (let k = 0; k < 4; k++) { const a = (k * Math.PI) / 2; for (const [r, d] of [[78, -0.62], [262, -0.5], [262, 0.5], [78, 0.62]]) arm.push([O[0] + r * Math.cos(a + d), O[1] + r * Math.sin(a + d)]); } pen.poly(arm, "#a06a3c", 14); const a2 = arm.map(([x, y]) => [O[0] + (x - O[0]) * 0.86, O[1] + (y - O[1]) * 0.86] as P2); pen.poly(a2, null, 5); pen.ell(O[0], O[1], 78, 78, "#b98048", 8); pen.poly([[300, 730], [310, 670], [332, 700], [350, 655], [368, 700], [390, 670], [400, 730]], "#8a5c34", 7);
  pen.poly(rrect(170, 790, 530, 850, 10), "#b98048", 8); txt(pen, "FOR VALOUR", 350, 822, 46, "#3a2010", "900", "center", "Georgia, serif"); }, p, w, w / 0.7);
const paperCard = (c: Ctx, p: V3, w: number, rot = 0) => card(c, "npaper", 900, 1100, (pen) => { const g = pen.g; pen.poly(rrect(20, 20, 880, 1080, 6), "#e8dfc6", 12); txt(pen, "THE EVENING PAPER", 450, 100, 70, "#1e1814", "900", "center", "Georgia, serif"); g.fillStyle = "#1e1814"; g.fillRect(60, 155, 780, 6); g.fillRect(60, 168, 780, 3); txt(pen, "THE MYSTERY", 450, 270, 102, "#1e1814", "900", "center", "Georgia, serif"); txt(pen, "V.C.", 450, 420, 190, "#b0202a", "900", "center", "Georgia, serif"); txt(pen, "NO DETAILS GIVEN", 450, 560, 78, "#1e1814", "900", "center", "Georgia, serif");
  g.fillStyle = "#b9ae92"; g.fillRect(70, 640, 360, 380); pen.poly(rrect(70, 640, 430, 1020, 4), null, 6); pen.ell(250, 790, 74, 84, "#8f866f", 6); pen.poly([[130, 1016], [160, 900], [340, 900], [370, 1016]], "#8f866f", 6); txt(pen, "?", 250, 792, 120, "#e8dfc6"); for (let k = 0; k < 9; k++) { g.fillStyle = "rgba(30,24,20,0.5)"; g.fillRect(470, 650 + 42 * k, 350 - 70 * hh(k, 5), 12); } }, p, w, w * 1.222, { rot });
/** flat dark shape of the submerged U-boat (seen from above) */
const shadowSub = (c: Ctx, x: number, z: number) => card(c, "subShade", 1000, 160, (pen) => { pen.ell(500, 80, 480, 58, "rgba(8,26,36,0.62)", 0); pen.ell(500, 80, 80, 34, "rgba(8,20,28,0.5)", 0); }, [x, 0.09, z], 27, 4.3, { flat: true });

// ---------------- cast ----------------
const MER = (v: number): Outfit => ({ jacket: ["#8a5a34", "#4f6a4a", "#b08a3a", "#6a6e78", "#8a3a30", "#3f5a70"][v % 6], pants: ["#4a4038", "#3a3e48", "#5a4a34"][v % 3], boots: "#1e1a18", hat: v % 3 === 1 ? "hair" : "cap", cap: ["#4a4238", "#5a5e64", "#6a4a30"][v % 3], hatCol: "#4a4238", hair: ["#3a2414", "#8a5a2a", "#2a1a12", "#b07a3a"][v % 4], belt: v % 2 ? "#3a2a1c" : null, buttons: "#c8b890", skin: SKINS[v % 3], moustache: v % 4 === 2 ? "#4a3020" : undefined } as Outfit);
const CAM: Outfit = { jacket: "#2c3a5e", pants: "#232c44", boots: "#1a1618", hat: "peaked", hatCol: "#26324f", belt: null, buttons: "#e8c45a", skin: SKINS[0] } as Outfit;
const OFFI = (v: number): Outfit => ({ jacket: ["#33415f", "#2e3b58", "#3a4866"][v % 3], pants: "#232c44", boots: "#1a1618", hat: "peaked", hatCol: "#26324f", belt: null, buttons: "#e8c45a", skin: SKINS[(v + 1) % 3], moustache: v % 2 ? "#5a3820" : undefined } as Outfit);
const ADMI: Outfit = { jacket: "#1f2c50", pants: "#1a2440", boots: "#1a1618", hat: "peaked", hatCol: "#1f2c50", belt: null, buttons: "#ffd45a", sash: undefined, skin: SKINS[1], moustache: "#e8e4dc", build: "stout" } as Outfit;
const CHIEF: Outfit = { jacket: "#4d6f8c", pants: "#3f5c76", boots: "#1e1a18", hat: "cap", cap: "#3a3a40", hatCol: "#3a3a40", belt: "#3a2a1c", buttons: "#c8b890", skin: SKINS[1], moustache: "#b0622a" } as Outfit;
const GERC: Outfit = { jacket: "#4e544a", pants: "#3a3e38", boots: "#1a1618", hat: "peaked", hatCol: "#f0ece0", belt: "#3a2a1c", buttons: "#c8ccd0", skin: SKINS[0], moustache: "#c89a50" } as Outfit;
const GERS = (v: number): Outfit => ({ jacket: "#39424c", pants: "#2c3238", boots: "#1a1618", hat: "cap", cap: "#232a34", hatCol: "#232a34", belt: null, buttons: "#c8ccd0", skin: SKINS[v % 3] } as Outfit);
const who = (c: Ctx, i: number, o: Outfit, key: string, p: V3, fo: FrontOpts & Act = {}, scale = 1) => pose(c, i, o, key, p[0], p[2], { mode: "stand", expr: "neutral", look: 0, ...fo }, scale, p[1]);
const P = (x: FrontOpts["prop"]) => x;
const mer = (c: Ctx, v: number, p: V3, fo: FrontOpts & Act = {}, sc = 1) => who(c, 100 + v, MER(v), "mer" + v, p, fo, sc);
const camp = (c: Ctx, p: V3, fo: FrontOpts & Act = {}) => who(c, 400, CAM, "camp", p, fo);
const ST = (id: number) => T0s(id);
/** everyone in a lifeboat, over-acting */
const panic = (c: Ctx, b: V3, v0: number, calm = false) => { for (let k = 0; k < 5; k++) { const d = -1.9 + 0.95 * k, j = 0.09 * Math.abs(Math.sin(c.t * (5 + k * 0.4) + k * 1.3)); mer(c, v0 + k, [b[0] + d * Math.cos(0.25), b[1] + 0.02 + (calm ? 0 : j), b[2] - d * Math.sin(0.25) + (k % 2 ? 0.16 : -0.16)], { mode: "sit", expr: calm ? (["smug", "grin", "smug", "grin", "smile"] as const)[k] : (["shock", "pained", "shock", "shock", "awe"] as const)[k], look: calm ? 0 : 0.4 * Math.sin(c.t * 5 + k), prop: P(!calm && k % 2 === 0 ? "handsUp" : null), lean: 0.1 * Math.sin(c.t * 6 + k * 2) * (calm ? 0.2 : 1) }, 0.92); } };
const gunCrew = (c: Ctx, id: number, gx: number, ex: FrontOpts["expr"][], sit = true, v0 = 10, look = 0) => { const L: [number, number][] = sit ? [[-0.72, 1.0], [0.76, 0.9], [-0.35, 1.75]] : [[-1.05, 1.15], [1.1, 1.0], [-0.5, 0.45]]; ex.forEach((e, k) => { const [dx, z] = L[k], p = SP(c, id, [gx + dx, DY + (sit ? 0.02 : 0), z]); mer(c, v0 + k, p, { mode: sit ? "sit" : "stand", expr: e, look }, 0.95); }); };

// ---------------- staging ----------------
const GUNT = () => { const a = at(13, "dropped") + 0.22, L: number[] = []; for (let k = 0; k < 14; k++) L.push(a + 0.3 * k); return L; };
export const STAGE: Record<number, StageFn> = {
  // 1 hook: the blast is already climbing up the side
  1: (c) => { hit(c, c.t + 0.16, [HOLE[0] + 8, 1.0, HB], 1.25); camp(c, SP(c, 1, [2.6, BY, 1.9]), { expr: "smug", look: 0 }); smokeAt(c, [-2.8, 11.5, 0], 2.4, 1); },
  // 2 on the bridge: Campbell does not even blink
  2: (c) => { hit(c, c.t - 0.35, [1.4, 5.0, -6], 1.0); camp(c, SP(c, 2, [2.5, BY, 1.9]), { expr: "smug", look: -0.2 }); for (let k = 0; k < 8; k++) { const u = (c.t * 1.5 + hh(k, 4)) % 1; card(c, "drp", 120, 120, (pen) => pen.ell(60, 60, 34, 44, "#e8f4f8", 6), [1 + 3.2 * hh(k, 5), BY + 3.2 - 3.2 * u, 2.2 + 0.6 * hh(k, 6)], 0.13, 0.17); } },
  // 3 the lifeboats, wailing
  3: (c) => { const b = boatPose(c.t, 3)!; panic(c, b[0], 0); panic(c, b[1], 3); holeCard(c, 3); smokeAt(c, SP(c, 3, [HOLE[0], 3, 3.5]), 3, 2); },
  // 4 close: it is all an act
  4: (c) => { const b = boatPose(c.t, 4)!; panic(c, b[0], 0, true); panic(c, b[1], 3); },
  // 5 the periscope slides past, the ship behind
  5: (c) => { holeCard(c, 5); smokeAt(c, SP(c, 5, [HOLE[0], 3, 3.5]), 3, 2); const b = boatPose(c.t, 5)!; void b; },
  // 6 from above: a dark shape along the hull
  6: (c) => { const s = subPose(c.t, 6)!; shadowSub(c, s.x, s.z); },
  // 7 inside the fake deckhouse
  7: (c) => { gunCrew(c, 7, GA, ["nervous", "stern", "awe"], true, 10, 0.1); sweat(c, SP(c, 7, [GA - 0.8, DY + 1.35, 0.95]), 1.4); },
  // 8 close: breech + a sweating face
  8: (c) => { gunCrew(c, 8, GA, ["nervous", "nervous"], true, 10, 0.3 * Math.sin(c.t * 4)); sweat(c, SP(c, 8, [GA + 1.45, DY + 1.4, 0.85]), 1.3); },
  // 9 the rusty ship
  9: (c) => { smokeAt(c, [-2.8, 11.2, 0], 2.6, 1, [70, 66, 74], -7); mer(c, 3, SP(c, 9, [12.4, DY, 1.6]), { expr: "whistle", look: 0.3 }); },
  // 10 the wall drops
  10: (c) => { gunCrew(c, 10, GA, ["grin", "smug", "grin"], false); },
  // 11 (white flash) under way
  11: (c) => { smokeAt(c, [-2.8, 11.2, 0], 2.6, 1, [70, 66, 74], -7); camp(c, SP(c, 11, [2.6, BY, 1.9]), { expr: "neutral" }); mer(c, 3, SP(c, 11, [12.4, DY, 1.6]), { expr: "whistle" }); mer(c, 5, SP(c, 11, [14.8, DY + 0.2, 1.4]), { expr: "smile" }); },
  // 12 deck: sailors playing scruffy merchantmen; one forgets and salutes
  12: (c) => { mer(c, 3, SP(c, 12, [11.75, DY, 1.9]), { expr: "stern", prop: P("salute") }); mer(c, 0, SP(c, 12, [12.75, DY, 1.7]), { expr: "shock", look: -0.6, prop: P("shrug") }); mer(c, 7, SP(c, 12, [13.6, DY + 0.15, 1.2]), { expr: "whistle", look: 0.4 }); sayB(c, ST(12) + 0.35, "DON'T SALUTE!", SP(c, 12, [12.75, DY + 2.15, 2.3]), 1.0, 3); },
  // 13 her stern and the red ensign
  13: (c) => { smokeAt(c, [-2.8, 11.2, 0], 2.6, 1, [70, 66, 74], -7); mer(c, 4, SP(c, 13, [-17, DY + 0.4, 2.0]), { expr: "innocent" }); mer(c, 8, SP(c, 13, [-19.2, DY + 0.4, 1.2]), { expr: "whistle" }); },
  // 14 a U-boat on the surface
  14: (c) => { const s = subPose(c.t, 14)!; who(c, 600, GERC, "gerc", [s.x - 0.5, UBY + s.y, s.z + 0.2], { expr: "stern", look: -0.4, prop: P("point") }); who(c, 601, GERS(1), "gers1", [s.x + 0.6, UBY + s.y, s.z], { expr: "neutral", look: -0.4 }); },
  // 15 her captain knows what he likes
  15: (c) => { const s = subPose(c.t, 15)!; who(c, 600, GERC, "gerc", [s.x - 0.35, UBY + s.y, s.z + 0.2], { expr: "smug", look: 0.3 }); who(c, 601, GERS(1), "gers1", [s.x + 0.75, UBY + s.y, s.z], { expr: "nervous", look: -0.4 }); thinkShip(c, ST(15) + 0.12, [s.x + 0.35, UBY + s.y + 2.35, s.z + 0.4], 1.45); },
  // 16 the cabin: Campbell gives the order
  16: (c) => { camp(c, [0.05, 0, -1.2], { expr: "stern", look: 0, prop: P("point") }); who(c, 410, OFFI(0), "of0", [-0.78, 0, -1.45], { expr: "awe", look: 0.6 }); who(c, 411, OFFI(1), "of1", [0.82, 0, -1.45], { expr: "neutral", look: -0.6 }); },
  // 17 the officers' faces
  17: (c) => { who(c, 410, OFFI(0), "of0", [-0.6, 0, 0.3], { expr: "shock", look: 0.1 }); who(c, 411, OFFI(1), "of1", [0.12, 0, 0.1], { expr: "awe", look: 0 }); who(c, 412, OFFI(2), "of2", [0.8, 0, 0.3], { expr: "nervous", look: -0.2 }); sweat(c, [1.15, 1.75, 0.5], 1.3); },
  // 18 close: the order book
  18: (c) => { void c; },
  // 19 the torpedo runs at the ship
  19: (c) => { const z = torpZ(c.t, 19)!; bubbles(c, [z[0], 0, z[1] + 4], 1.2, 10); smokeAt(c, [-2.8, 11.2, 0], 2.6, 1); camp(c, SP(c, 19, [0.4, BY, 2.2]), { expr: "smug", look: -0.4, prop: P("point") }); },
  // 20 the blast
  20: (c) => { hit(c, c.t - ST(20) + 0.04, [HOLE[0], 1.0, HB], 1.25); smokeAt(c, [-2.8, 11.2, 0], 2.6, 1); },
  // 21 close: the hole
  21: (c) => { holeCard(c, 21); pour(c, 21); smokeAt(c, SP(c, 21, [HOLE[0], 2.6, 3.7]), 1.6, 2, [90, 84, 88], 0.6); },
  // 22 engine room: the chief at the voice pipe
  22: (c) => { who(c, 500, CHIEF, "chief", [0.15, 0, 0], { expr: "nervous", look: 0.6 }); mer(c, 4, [-0.8, 0, -0.35], { expr: "shock", look: 0.2 }); leak(c, [-1.9, 3.2, -0.6]); leak(c, [1.7, 2.9, -0.6], 1); sayB(c, ST(22) + 0.3, "ER... SIR?", [0.1, 2.3, 0.3], 0.85, 4); },
  // 23 it is getting worse
  23: (c) => { who(c, 500, CHIEF, "chief", [0.15, 0, 0], { expr: "shock", look: 0.1, prop: P("handsUp") }); mer(c, 4, [-0.72, 0, -0.35], { expr: "pained", look: 0.2 }); leak(c, [-1.9, 3.2, -0.6]); leak(c, [1.2, 3.0, -0.6], 1); leak(c, [-0.5, 3.3, -0.8], 2); },
  // 24 Campbell, flat behind the canvas, at the voice pipe
  24: (c) => { const p = SP(c, 24, [1.85, BY, 2.0]); camp(c, p, { mode: "sit", expr: "smug", look: -0.5 }); sayB(c, ST(24) + 0.3, "HANG ON.", [p[0] - 0.25, p[1] + 2.0, p[2] + 0.5], 0.95, 5); },
  // 25 up to his chin
  25: (c) => { who(c, 500, CHIEF, "chief", [0.15, 0, 0], { expr: "sad", look: 0 }); leak(c, [-1.9, 3.2, -0.6]); leak(c, [1.2, 3.0, -0.6], 1); sayB(c, ST(25) + 0.1, "HIDE WHERE?", [0.3, 2.22, 0.2], 0.78, 3); },
  // 26 the gun crew wait: 9:45 ... 10:05
  26: (c) => { gunCrew(c, 26, GA, ["nervous", "stern", "nervous"], true, 10, 0.4 * Math.sin(c.t * 2)); clockCard(c, SP(c, 26, [GA + 0.1, DY + 2.0, 2.2]), 0.62); },
  // 27 Campbell peeks over the canvas
  27: (c) => { const u = c.t - ST(27), p = SP(c, 27, [2.4, BY - 0.66 + 0.3 * smooth(u / 0.5), 2.5]); camp(c, p, { expr: "stern", look: 0.5 * Math.sin(c.t * 2.2) }); },
  // 28 the U-boat breaks the surface
  28: (c) => { for (let k = 0; k < 8; k++) splashAt(c, ST(28) + 0.05 + 0.09 * k, [2 - 10 + 2.8 * k, 0.3, SUBZ + 1.6], 3.6, 1.1); bubbles(c, [2, 0, SUBZ + 2], 16, 10); },
  // 29 her captain comes up for a look
  29: (c) => { const u = c.t - ST(29), s = subPose(c.t, 29)!; who(c, 600, GERC, "gerc", [s.x - 0.2, UBY - 1.1 * (1 - easeOut(u / 0.4)) + s.y, s.z + 0.2], { expr: "smug", look: -0.2 }); who(c, 601, GERS(1), "gers1", [s.x + 0.78, UBY - 0.2 + s.y, s.z - 0.1], { expr: "grin", look: -0.4 }); },
  // 30 the walls drop
  30: (c) => { gunCrew(c, 30, GA, ["stern", "stern", "grin"], false); gunCrew(c, 30, GB, ["stern", "grin"], false, 14); camp(c, SP(c, 30, [2.6, BY, 1.9]), { expr: "stern", prop: P("point") }); GUNT().forEach((t0, k) => muzzle(c, t0, SP(c, 30, [k % 2 ? GA : GB, DY + 1.2, 3.9]), 2.0)); for (const gx of [GA, GB]) splashAt(c, DROP() + 0.34, [gx, 1.2, HB + 1.0], 1.4, 0.5); },
  // 31 her captain's face
  31: (c) => { const s = subPose(c.t, 31)!; who(c, 600, GERC, "gerc", [s.x - 0.2, UBY + s.y, s.z + 0.2], { expr: "shock", look: 0, prop: P("handsUp") }); who(c, 601, GERS(1), "gers1", [s.x + 0.78, UBY + s.y, s.z - 0.1], { expr: "shock", look: 0.3 }); for (let k = 0; k < 5; k++) splashAt(c, ST(31) + 0.12 + 0.22 * k, [s.x - 4 + 2.1 * k, 0.6, s.z - 2.6], 3.4, 0.7); GUNT().forEach((t0, k) => muzzle(c, t0, SP(c, 31, [k % 2 ? GA : GB, DY + 1.2, 4.0]), 2.6)); },
  // 32 over the gunners' shoulders
  32: (c) => { const g0 = ST(32); gunCrew(c, 32, GA, ["stern", "grin"], false); for (let k = 0; k < 8; k++) { muzzle(c, g0 + 0.05 + 0.34 * k, SP(c, 32, [GA, DY + 1.25, 4.1]), 1.5); shellHit(c, g0 + 0.14 + 0.2 * k, [2 + 6 * hh(k, 3) - 1, 1.4 + 2 * hh(k, 4), SUBZ - 1.6], 4.6); } },
  // 33 she goes down
  33: (c) => { const s = subPose(c.t, 33)!; for (let k = 0; k < 5; k++) shellHit(c, ST(33) - 0.15 + 0.26 * k, [s.x - 3 + 6 * hh(k, 6), 1.2 + 1.4 * hh(k, 7), s.z + 1.4], 4.4); smokeAt(c, [s.x, 2.6 + s.y, s.z], 3.4, 4, [60, 56, 62], 1.5); bubbles(c, [s.x + 4, 0, s.z + 1.8], 12, 16); },
  // 34 and now she is sinking too
  34: (c) => { camp(c, SP(c, 34, [2.6, BY, 1.9]), { expr: "neutral" }); gunCrew(c, 34, GA, [], false); smokeAt(c, SP(c, 34, [-15, 3.6, 2]), 2.6, 3, [200, 204, 206], -1); bubbles(c, [-17, 0, 5], 9, 12); },
  // 35 Campbell considers the water
  35: (c) => { const p = SP(c, 35, [2.5, BY, 1.9]); camp(c, p, { expr: "neutral", look: -0.6, lean: 0.06 }); const q2 = SP(c, 35, [3.6, BY, 1.5]); who(c, 410, OFFI(0), "of0", q2, { expr: "nervous", look: -0.5, lean: 0.06 }); sweat(c, [q2[0] + 0.35, q2[1] + 1.75, q2[2] + 0.2], 1.3); },
  // 36 the wireless
  36: (c) => { camp(c, [-0.35, 0, -1.3], { expr: "smug", look: 0.4, prop: P("point") }); who(c, 413, OFFI(1), "of1", [0.6, 0.02, 0.15], { mode: "sit", expr: "sad", look: 0.2 }, 1); for (let k = 0; k < 3; k++) { const u = (c.t * 1.4 + k / 3) % 1; card(c, "ring" + q(u, 8), 300, 300, (pen) => pen.arc(150, 150, 40 + 95 * q(u, 8), 40 + 95 * q(u, 8), 215, 325, 12, "#ffd23a"), [0.6, 1.75 + 0.25 * u, -0.6], 0.7, 0.7); } },
  // 37 close: the message
  37: (c) => { telegram(c, ST(37), [0, 1.66, 0.2], 1.0, -0.03); },
  // 38 the admiral reads it
  38: (c) => { who(c, 420, ADMI, "admi", [0, 0, -1.15], { expr: "shock", look: 0, prop: P("leaflet") }); who(c, 412, OFFI(2), "of2", [0.95, 0, -1.3], { expr: "sad", look: -0.5 }); },
  // 39 still afloat
  39: (c) => { smokeAt(c, SP(c, 39, [-2.8, 11.2, 0]), 2.4, 1); camp(c, SP(c, 39, [2.6, BY, 1.9]), { expr: "grin", prop: P("shrug") }); holeCard(c, 39); },
  // 40 the hole, stuffed with timber
  40: (c) => { holeCard(c, 40, 5.0); const p = SP(c, 40, [HOLE[0] + 0.2, HOLE[1] + 1.1, 4.0]); void p; },
  // 41 close: the Victoria Cross
  41: (c) => { vcCard(c, [0, 1.5 + 0.01 * Math.sin(c.t * 2), 0.2], 0.78); const u = (c.t * 0.9) % 1; if (u < 0.3) card(c, "spkv" + q(u / 0.3, 3), 400, 400, (pen) => fxBurst(pen, 0.2 + u, "#fff6d0", 8, 14, 120), [0.2, 1.42, 0.3], 0.4, 0.4, { glow: 1 }); },
  // 42 the press: the mystery VC
  42: (c) => { const u = c.t - ST(42), k = 1 + 0.5 * Math.max(0, 1 - u / 0.16); paperCard(c, [0, 1.5, 0.2], 0.86 * k, 0.05 - 0.5 * Math.max(0, 1 - u / 0.16)); },
  // 43 another ship, another torpedo
  43: (c) => { const z = torpZ(c.t, 43)!; bubbles(c, [z[0], 0, z[1] + 4], 1.2, 10); smokeAt(c, [-2.8, 11.2, 0], 2.6, 1, [70, 66, 74], -7); camp(c, SP(c, 43, [1.4, BY, 2.2]), { expr: "smug" }); },
  // 44 he waits for it
  44: (c) => { camp(c, SP(c, 44, [2.5, BY, 1.9]), { expr: "smug", look: -0.3 }); who(c, 410, OFFI(0), "of0", SP(c, 44, [3.55, BY, 1.5]), { expr: "shock", look: -0.6 }); },
  // 45 and there it is
  45: (c) => { hit(c, c.t - ST(45) + 0.02, [HOLE[0] + 8, 1.0, HB], 1.25); camp(c, SP(c, 45, [2.6, BY, 1.9]), { expr: "grin" }); smokeAt(c, [-2.8, 11.5, 0], 2.4, 1); },
};
const leak = (c: Ctx, p: V3, i = 0) => { for (let k = 0; k < 6; k++) { const u = (c.t * 1.9 + k / 6 + 0.3 * i) % 1; card(c, "drp", 120, 120, (pen) => pen.ell(60, 60, 34, 44, "#e8f4f8", 6), [p[0] + 0.5 * u * (i % 2 ? -1 : 1), p[1] - 2.6 * u * u, p[2] + 0.4 * u], 0.16, 0.2); } };
void fxIdea; void fxEnvelope; void fxSplash; void fxFlameAt; void fxMuzzle; void TOTAL; void lineEnd;
export type { BearOpts, DogOpts };
