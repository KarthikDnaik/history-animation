// Places and cast of "Operation Cat Drop" (RAF parachutes 23 cats into Bario, Sarawak, 1960; 9:16 short, house style).
import * as THREE from "three";
import { VfxRig, battle, forestAir, featherBurst } from "./vfx";
import { Batch, boxGeo, V, lam, M4, plane, hills, beamBetween, palm, scrub, fortWall, MAT, block, ship, crate, tent, earthHD } from "./props3d";
import { Kit, quad, tri } from "./build";
import { rep, ctex, rng, cloudHD, stone, water } from "./paint";
import { NOINK } from "./ink";
import { room2, bookcase, table2, chair } from "./decor";
import { fxNote, bearSide, BearOpts, dogSide, DogOpts, fxZ, lionSide, LionOpts, fxOwl, fxMuzzle, fxBurst } from "./toon";
import { fxHeartFx, fxQuestion, henSide, catSide, ratSide, CatOpts, RatOpts, curve } from "./toon";
import { Pen, SKINS, INK, fxPuff, fxConfetti, Outfit, FrontOpts, fxWord, fxBanner, fxCal, fxSay, fxScore, rrect, txt, fxDoc, fxThink, fxPlane, fxX, fxSmoke, fxBoom } from "./toon";
import { Stage, CamInfo, person, blob, lidAt, hh, q, Who, tier, light2D } from "./cast";
import { V3, smooth, clamp01, LEAD, SetId, at, atN, lineStart, lineEnd, SHOTS, FPS, TOTAL, easeOut } from "./story";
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



// ---------------- 3D props ----------------
const box3 = (b: Batch, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, mat: THREE.Material) => b.add(boxGeo(V(x0, y0, z0), V(x1, y1, z1)), mat);
const radioSet = (b: Batch, x: number, y: number, z: number) => {
  box3(b, x - 0.28, y, z - 0.16, x + 0.28, y + 0.33, z + 0.16, C("#3a3a34"));
  b.add(new THREE.PlaneGeometry(0.54, 0.31).translate(x, y + 0.165, z + 0.162), lam("radioF", () => ({ map: radioTex() })));
  // morse key in front
  box3(b, x - 0.1, y, z + 0.25, x + 0.1, y + 0.02, z + 0.38, C("#2a2018")); b.add(beamBetween(V(x - 0.06, y + 0.04, z + 0.31), V(x + 0.08, y + 0.05, z + 0.31), 0.008, 5), C("#b8a070"));
  b.add(new THREE.CylinderGeometry(0.02, 0.02, 0.015, 10).translate(x + 0.08, y + 0.06, z + 0.31), C("#1a1a1a"));
  // headphones lying beside
  b.add(new THREE.TorusGeometry(0.08, 0.008, 6, 16, Math.PI).rotateX(-Math.PI / 2).translate(x + 0.42, y + 0.01, z), C("#2a2a2a"));
};
const bottle = (b: Batch, x: number, y: number, z: number) => {
  const G = lam("bottleG", () => ({ color: "#2a4a2a" }));
  b.add(new THREE.CylinderGeometry(0.04, 0.04, 0.2, 12).translate(x, y + 0.1, z), G); b.add(new THREE.CylinderGeometry(0.014, 0.04, 0.08, 12).translate(x, y + 0.24, z), G);
  b.add(new THREE.CylinderGeometry(0.016, 0.016, 0.04, 8).translate(x, y + 0.3, z), C("#8a5a3a"));
  b.add(new THREE.PlaneGeometry(0.06, 0.06).translate(x, y + 0.1, z + 0.041), C("#e8dcc0"));
};
const flatSheet = (b: Batch, key: string, tex: () => THREE.Texture, x: number, y: number, z: number, w: number, h: number, ry = 0) =>
  b.add(new THREE.PlaneGeometry(w, h).rotateX(-Math.PI / 2).rotateY(ry).translate(x, y, z), lam(key, () => ({ map: tex() })));
const wallSheet = (b: Batch, key: string, tex: () => THREE.Texture, x: number, y: number, z: number, w: number, h: number) =>
  b.add(new THREE.PlaneGeometry(w, h).translate(x, y, z), lam(key, () => ({ map: tex() })));
/** a house with a pitched terracotta roof (Lisbon / Spain) */
const house = (b: Batch, x: number, z: number, w: number, d: number, h: number, col: string) => {
  block(b, x, z, w, d, h, 0, col);
  b.add(new THREE.ConeGeometry(Math.max(w, d) * 0.72, 1.6, 4).rotateY(Math.PI / 4).scale(w / Math.max(w, d), 1, d / Math.max(w, d)).translate(x, h + 0.5 + 0.8, z), lam("roofT", () => ({ color: "#b8583a" })));
  for (let k = 0; k < Math.floor(w / 1.6); k++) b.add(new THREE.PlaneGeometry(0.5, 0.8).translate(x - w / 2 + 0.8 + 1.6 * k, h * 0.6, z + d / 2 + 0.01), C("#3a4a5a"));
};


// ---------------- textures for this short ----------------
const txtLines = (g: CanvasRenderingContext2D, lines: [string, number, string, string?][], cx: number) => { g.textAlign = "center"; for (const [s, y, font, col] of lines) { g.fillStyle = col ?? "#2a2018"; g.font = font; g.fillText(s, cx, y); } };
/** muddy paddy water with a green rice tint */
const paddyTex = () => ctex("paddy", 512, 512, (g, r) => {
  g.fillStyle = "#7a9a5a"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 40; i++) blot(g, r() * 512, r() * 512, U2(r, 30, 120), r() < 0.5 ? "90,120,140" : "140,170,90", U2(r, 0.1, 0.25));
  for (let k = 0; k < 900; k++) { const x = 512 * r(), y = 512 * r(); g.strokeStyle = r() < 0.5 ? "rgba(70,120,40,0.7)" : "rgba(150,190,80,0.7)"; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + U2(r, -4, 4), y - U2(r, 8, 18)); g.stroke(); }
  speck(g, r, 512, 512, 3000, 0.05);
});
const bundTex = () => ctex("bund", 512, 512, (g, r) => {
  g.fillStyle = "#8a6a42"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 50; i++) blot(g, r() * 512, r() * 512, U2(r, 20, 90), r() < 0.5 ? "60,40,20" : "120,150,60", U2(r, 0.1, 0.3));
  speck(g, r, 512, 512, 5000, 0.08);
});
const jgrassTex = () => ctex("jgrass", 1024, 1024, (g, r) => {
  g.fillStyle = "#6a8a3e"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 80; i++) blot(g, r() * 1024, r() * 1024, U2(r, 40, 200), r() < 0.6 ? "50,80,30" : "170,180,90", U2(r, 0.08, 0.2));
  for (let k = 0; k < 4000; k++) { const x = 1024 * r(), y = 1024 * r(); g.strokeStyle = ["rgba(60,100,30,0.6)", "rgba(140,170,70,0.6)", "rgba(100,130,50,0.6)"][k % 3]; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + U2(r, -5, 5), y - U2(r, 6, 16)); g.stroke(); }
  speck(g, r, 1024, 1024, 8000, 0.05);
});
/** weathered vertical planks of the longhouse wall */
const lhWallTex = () => ctex("lhWall", 1024, 512, (g, r) => {
  const N = 12, BW = 1024 / N;
  for (let i = 0; i < N; i++) {
    const l = 0.82 + 0.3 * r(); g.fillStyle = `rgb(${Math.round(182 * l)},${Math.round(132 * l)},${Math.round(78 * l)})`; g.fillRect(i * BW, 0, BW, 512);
    for (let k = 0; k < 10; k++) { g.strokeStyle = `rgba(50,26,10,${U2(r, 0.1, 0.25)})`; g.lineWidth = U2(r, 1, 3); const x0 = i * BW + BW * r(); g.beginPath(); g.moveTo(x0, 0); for (let y = 0; y <= 512; y += 32) g.lineTo(x0 + 3 * Math.sin(y / 60 + k), y); g.stroke(); }
    g.fillStyle = "rgba(30,14,6,0.7)"; g.fillRect(i * BW, 0, 5, 512);
  }
  for (let i = 0; i < 30; i++) blot(g, r() * 1024, r() * 512, U2(r, 40, 160), r() < 0.7 ? "40,24,10" : "255,230,180", U2(r, 0.06, 0.16));
  speck(g, r, 1024, 512, 6000, 0.05);
});
const weaveTex = () => ctex("weave", 256, 256, (g, r) => {
  g.fillStyle = "#b8894a"; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 16) for (let x = 0; x < 256; x += 16) { g.fillStyle = (x + y) % 32 ? "rgba(90,56,20,0.45)" : "rgba(240,200,130,0.3)"; g.fillRect(x + 1, y + 1, 14, 14); }
  speck(g, r, 256, 256, 1500, 0.08);
});
/** Sarawak map for the colonial office wall */
const sarawakTex = () => ctex("sarawak", 900, 650, (g, r) => {
  g.fillStyle = "#a8c4cc"; g.fillRect(0, 0, 900, 650);
  g.fillStyle = "#d8cc9c"; g.beginPath();
  const pts: [number, number][] = [[40, 420], [160, 360], [260, 330], [380, 250], [520, 200], [640, 120], [760, 60], [880, 40], [900, 650], [40, 650]];
  g.moveTo(...pts[0]); for (const p of pts) g.lineTo(...p); g.closePath(); g.fill(); g.strokeStyle = "#6a5a3a"; g.lineWidth = 5; g.stroke();
  g.fillStyle = "#7a9a5a"; for (let i = 0; i < 26; i++) blot(g, 300 + 560 * r(), 260 + 360 * r(), 60, "90,130,60", 0.35);
  g.fillStyle = "#c02828"; g.beginPath(); g.arc(690, 400, 16, 0, 6.3); g.fill(); g.beginPath(); g.arc(250, 380, 10, 0, 6.3); g.fill();
  txtLines(g, [["BARIO", 450, "bold 46px Georgia, serif", "#2a2018"], ["KUCHING", 420, "bold 28px Georgia, serif", "#2a2018"]], 0);
  g.textAlign = "center"; g.fillStyle = "#2a2018"; g.font = "bold 46px Georgia, serif"; g.fillText("BARIO", 690, 460); g.font = "bold 28px Georgia, serif"; g.fillText("KUCHING", 250, 420);
  g.font = "bold 64px Georgia, serif"; g.fillText("SARAWAK", 480, 560); g.font = "italic 34px Georgia, serif"; g.fillText("South China Sea", 260, 150);
  g.strokeStyle = "#3a2a1a"; g.lineWidth = 14; g.strokeRect(0, 0, 900, 650);
});
const telegramTex = () => ctex("telegram", 800, 560, (g, r) => {
  g.fillStyle = "#f0e4c0"; g.fillRect(0, 0, 800, 560);
  for (let i = 0; i < 14; i++) blot(g, r() * 800, r() * 560, U2(r, 30, 140), "150,120,80", 0.08);
  g.fillStyle = "#c8a040"; g.fillRect(0, 0, 800, 90);
  txtLines(g, [["TELEGRAM", 65, "bold 58px Arial, sans-serif", "#2a2018"], ["KUCHING  17 MAR 1960", 150, "bold 34px 'Courier New', monospace", "#4a3a28"],
    ["URGENT STOP", 260, "bold 70px 'Courier New', monospace"], ["SEND CATS", 360, "bold 92px 'Courier New', monospace"], ["TO BARIO STOP", 450, "bold 56px 'Courier New', monospace"]], 400);
});

// ---------------- 3D builders ----------------
const Wm = (key: string, tex: () => THREE.Texture, rx = 1, ry = 1) => lam(key, () => ({ map: rep(tex(), rx, ry) }));
/** a thatched gable roof along x: ridge at y1, eaves at y0, half-depth d, from x0 to x1, centred on z */
const thatchRoof = (b: Batch, x0: number, x1: number, z: number, d: number, y0: number, y1: number) => {
  const T = lam("thatch", () => ({ map: rep(strawTex(), 6, 2), side: THREE.DoubleSide }));
  const L = Math.hypot(d, y1 - y0), a = Math.atan2(y1 - y0, d);
  for (const s of [-1, 1]) {
    const g = new THREE.BoxGeometry(x1 - x0, 0.22, L).rotateX(s * a).translate((x0 + x1) / 2, (y0 + y1) / 2, z + s * d / 2);
    b.add(g, T);
  }
  // gable triangles
  for (const x of [x0 + 0.05, x1 - 0.05]) b.add(tri(V(x, y0 + 0.02, z - d + 0.2), V(x, y0 + 0.02, z + d - 0.2), V(x, y1 - 0.1, z)), lam("gableM", () => ({ color: "#7a5a34", side: THREE.DoubleSide })));
};
const tree = (b: Batch, x: number, z: number, h: number, seed: number) => {
  const r = (k: number) => hh(seed, k);
  b.add(new THREE.CylinderGeometry(0.12 * h / 6, 0.22 * h / 6, h, 7).translate(x, h / 2, z), lam("trunkJ", () => ({ color: "#5a4632" })));
  const cols = ["#3e6a2e", "#4a7a34", "#35602a", "#56843a"];
  for (let k = 0; k < 4; k++) { const R = (0.35 + 0.2 * r(k)) * h / 3; b.add(new THREE.IcosahedronGeometry(R, 1).scale(1.2, 0.8, 1.1).translate(x + (r(k + 5) - 0.5) * h * 0.35, h * (0.85 + 0.2 * r(k + 9)), z + (r(k + 7) - 0.5) * h * 0.3), lam("leaf" + (k + seed) % 4, () => ({ color: cols[(k + seed) % 4] }))); }
};
// VIL (Bario, Kelabit Highlands, day): the longhouse LH on stilts (floor y FL, front veranda z -2..-0.6, notched ladder LAD),
// the rice barn BARN (roof group dyn.barnRoof), paddies in front (z 1..40, bunds every 4 m), the drop zone DZ (white X),
// jungle + mountains behind.
export const FL = 1.6, LAD: V3 = [1.2, 0, -0.2], BARN: V3 = [5.6, 0, 1.6], DZ: V3 = [0, 0.02, 14], BUND = 6;
const vil = (s: SetBuild) => {
  const { b } = s;
  b.add(plane(-400, 400, -400, 400, 1, -0.02), Wm("jgM", jgrassTex, 60, 60));
  // paddies: water panels between earth bunds (rows along x every 4 m from z 1 to 41)
  for (let k = 0; k < 10; k++) {
    const z0 = 1 + 4 * k;
    b.add(plane(-30, 30, z0 + 0.25, z0 + 4 - 0.25, 1, 0.0), Wm("paddyM", paddyTex, 12, 1));
    b.add(boxGeo(V(-30, -0.02, z0 - 0.25), V(30, 0.12, z0 + 0.25)), Wm("bundM", bundTex, 12, 0.3));
  }
  b.add(boxGeo(V(BUND - 0.3, -0.02, 1), V(BUND + 0.3, 0.12, 41)), Wm("bundM", bundTex, 0.3, 12));
  // rice clumps in the nearest paddies (not on the drop zone)
  const R = lam("riceM", () => ({ color: "#7aa846" })), R2 = lam("riceM2", () => ({ color: "#5e9038" }));
  for (let k = 0; k < 2600; k++) {
    const x = -14 + 28 * hh(k, 1), z = 1.4 + 20 * hh(k, 2);
    if (Math.abs(x - DZ[0]) < 4.5 && Math.abs(z - DZ[2]) < 3.5) continue;
    if (((z - 1) % 4) < 0.45 || ((z - 1) % 4) > 3.6 || Math.abs(x - BUND) < 0.5) continue;
    b.add(new THREE.ConeGeometry(0.07, 0.38 + 0.15 * hh(k, 3), 5).translate(x, 0.19, z), k % 2 ? R : R2);
  }
  // drop zone: two white cloth strips forming an X
  for (const a of [0.6, -0.6]) b.add(new THREE.PlaneGeometry(5, 0.7).rotateX(-Math.PI / 2).rotateY(a).translate(DZ[0], 0.03, DZ[2]), C("#f4f0e4"));
  // the longhouse
  const Wl = Wm("lhW", lhWallTex, 3, 1), Wd = W_("lhPost", "#6a4a2a"), Fl = Wm("lhF", () => boardsTex("lhF", [150, 104, 60]), 3, 1);
  for (let x = -8; x <= 8.01; x += 1.6) for (const z of [-6, -4, -2, -0.6]) b.add(new THREE.CylinderGeometry(0.09, 0.11, FL, 7).translate(x, FL / 2, z), Wd);
  b.add(boxGeo(V(-8.3, FL - 0.14, -6.2), V(8.3, FL, -0.5)), Fl);
  b.add(boxGeo(V(-8.2, FL, -6.1), V(8.2, FL + 1.9, -5.95)), Wl);           // back wall
  b.add(boxGeo(V(-8.2, FL, -2.15), V(8.2, FL + 1.9, -2.0)), Wl);           // front wall (veranda behind it)
  for (const x of [-8.2, 8.05]) b.add(boxGeo(V(x, FL, -6.1), V(x + 0.15, FL + 1.9, -2.0)), Wl);
  for (const x of [-5.6, -2.2, 2.8, 6.0]) b.add(new THREE.PlaneGeometry(0.9, 1.5).translate(x, FL + 0.8, -1.99), C("#2a1a10")); // doorways
  for (const x of [-4.0, 4.4]) b.add(new THREE.PlaneGeometry(0.7, 0.5).translate(x, FL + 1.2, -1.99), C("#3a2614"));
  thatchRoof(b, -8.8, 8.8, -3.6, 3.4, FL + 1.75, FL + 4.2);
  // notched log ladder
  b.add(beamBetween(V(LAD[0], 0, LAD[2] + 0.5), V(LAD[0], FL + 0.05, LAD[2] - 0.35), 0.13, 8), W_("ladW", "#7a5634"));
  for (let k = 1; k < 5; k++) { const u = k / 5; b.add(boxGeo(V(LAD[0] - 0.14, FL * u, LAD[2] + 0.5 - 0.85 * u - 0.05), V(LAD[0] + 0.14, FL * u + 0.04, LAD[2] + 0.5 - 0.85 * u + 0.08)), W_("ladN", "#5a3a20")); }
  // things on the veranda: baskets, gourds, a mat
  for (let k = 0; k < 5; k++) b.add(new THREE.CylinderGeometry(0.2, 0.15, 0.4, 12).translate(-6.5 + 3.1 * k + 0.4 * hh(k, 4), FL + 0.2, -1.6), Wm("weaveM", weaveTex, 2, 1));
  b.add(new THREE.PlaneGeometry(1.6, 0.9).rotateX(-Math.PI / 2).translate(-1.4, FL + 0.01, -1.3), Wm("matM", weaveTex, 4, 2));
  // the rice barn (roof is its own group so it can cave in)
  const B = BARN;
  for (const [dx, dz] of [[-0.7, -0.7], [0.7, -0.7], [-0.7, 0.7], [0.7, 0.7]]) b.add(new THREE.CylinderGeometry(0.07, 0.08, 1.0, 6).translate(B[0] + dx, 0.5, B[2] + dz), Wd);
  b.add(boxGeo(V(B[0] - 0.85, 1.0, B[2] - 0.85), V(B[0] + 0.85, 2.1, B[2] + 0.85)), Wm("barnW", lhWallTex, 1, 1));
  b.add(new THREE.PlaneGeometry(0.5, 0.7).translate(B[0], 1.5, B[2] + 0.86), C("#2a1a10"));
  grp(s, "barnRoof", [B[0], 2.1, B[2]], 0, (g) => { g.add(new THREE.ConeGeometry(1.55, 1.3, 4).rotateY(Math.PI / 4).translate(0, 0.62, 0), lam("thatchB", () => ({ map: rep(strawTex(), 3, 2) }))); });
  // jungle: a ring of broadleaf trees and palms behind and to the sides, mountains beyond
  for (let k = 0; k < 70; k++) {
    const a = -Math.PI * 0.95 + Math.PI * 0.9 * hh(k, 1) * 2, d = 14 + 26 * hh(k, 2);
    const x = Math.cos(a) * d * 1.3, z = -8 - Math.abs(Math.sin(a)) * d * 0.9;
    if (z > -7.5) continue;
    if (k % 4 === 0) palm(b, x, z, 6 + 4 * hh(k, 3), k); else tree(b, x, z, 7 + 6 * hh(k, 3), k);
  }
  for (let k = 0; k < 26; k++) { const side = k % 2 ? 1 : -1, x = side * (18 + 10 * hh(k, 5)), z = -4 + 40 * hh(k, 6); if (k % 3 === 0) palm(b, x, z, 6 + 3 * hh(k, 7), k + 40); else tree(b, x, z, 7 + 5 * hh(k, 7), k + 40); }
  for (let k = 0; k < 30; k++) scrub(b, -24 + 48 * hh(k, 8), -7.5 - 4 * hh(k, 9), 1.6 + hh(k, 2), k, "#4e7a36");
  // forested mountains all round (Kelabit Highlands): low cones at 120-260 m, bluer with distance
  for (let k = 0; k < 34; k++) {
    const a = (k / 34) * Math.PI * 2 + 0.2 * hh(k, 20), d = 130 + 120 * hh(k, 21), h = 30 + 45 * hh(k, 22), r = h * (1.3 + 0.6 * hh(k, 23));
    b.add(new THREE.ConeGeometry(r, h, 9, 1).translate(Math.cos(a) * d, h / 2 - 2, -20 + Math.sin(a) * d), lam("mtn" + (k % 3), () => ({ color: ["#4e7a52", "#5a8a66", "#6a967a"][k % 3] })));
  }
  // a footpath that ends at the jungle (left side)
  b.add(new THREE.PlaneGeometry(1.1, 14).rotateX(-Math.PI / 2).translate(-12, 0.005, 6), Wm("pathM", bundTex, 0.3, 3));
  for (let k = 0; k < 9; k++) tree(b, -13.5 + 3 * hh(k, 11), -1.5 - 1.5 * hh(k, 12), 6 + 3 * hh(k, 13), k + 90);
  for (let k = 0; k < 8; k++) scrub(b, -14 + 4 * hh(k, 14), -0.4 + 0.5 * hh(k, 15), 1.8, k + 9, "#3e6a2e");
};
// HUT (inside the longhouse gallery, day): plank floor, back wall z -3 with doorways, rice baskets RICE along the wall, a hearth,
// a rafter RAFT along x at y 2.3, sunlight through the door.
export const RICE: V3 = [-1.2, 0, -2.4], RAFT_Y = 2.3;
const hut = (s: SetBuild) => {
  const { b } = s;
  b.add(plane(-5, 5, -3, 6, 2), Wm("hutF", () => boardsTex("hutF", [150, 104, 60]), 2, 2));
  const Wl = Wm("lhW2", lhWallTex, 2, 1);
  b.add(boxGeo(V(-5, 0, -3.15), V(5, 3.2, -3.0)), Wl);
  for (const x of [-5, 4.85]) b.add(boxGeo(V(x, 0, -3.1), V(x + 0.15, 3.2, 6)), Wl);
  b.add(new THREE.PlaneGeometry(0.9, 1.7).translate(2.4, 0.85, -2.99), C("#2a1a10"));
  grime(b, -5, 5, -2.99, 3.2);
  // underside of the thatch + rafters
  b.add(new THREE.PlaneGeometry(10, 9.5).rotateX(Math.PI / 2).translate(0, 3.15, 1.5), lam("thIn", () => ({ map: rep(strawTex(), 4, 4), side: THREE.DoubleSide })));
  for (let x = -4.5; x <= 4.5; x += 1.5) b.add(boxGeo(V(x - 0.06, 2.5, -3), V(x + 0.06, 2.62, 6)), W_("raf", "#5a3a20"));
  b.add(boxGeo(V(-5, RAFT_Y - 0.08, -2.4), V(5, RAFT_Y, -2.24)), W_("raf", "#5a3a20"));
  // rice baskets and sacks
  for (let k = 0; k < 4; k++) { const x = RICE[0] + 0.62 * k - 0.4; b.add(new THREE.CylinderGeometry(0.28, 0.22, 0.6, 14).translate(x, 0.3, RICE[2] + 0.1 * (k % 2)), Wm("weaveM", weaveTex, 2, 1)); b.add(new THREE.SphereGeometry(0.26, 12, 8, 0, 6.3, 0, 1.3).translate(x, 0.5, RICE[2] + 0.1 * (k % 2)), C("#f2ecd8")); }
  // hearth: a box of earth with stones and a pot
  box3(b, 1.0, 0, -1.6, 2.2, 0.25, -0.8, C("#7a5a3a"));
  for (let k = 0; k < 7; k++) b.add(new THREE.DodecahedronGeometry(0.1).translate(1.15 + 0.15 * k, 0.3, -1.2 + 0.2 * Math.sin(k)), C("#6a6460"));
  b.add(new THREE.SphereGeometry(0.22, 14, 10, 0, 6.3, 0, 2.2).translate(1.6, 0.48, -1.2), C("#2a2a2a"));
  // hanging gourds + a mat
  for (let k = 0; k < 3; k++) b.add(new THREE.SphereGeometry(0.12, 10, 8).scale(1, 1.4, 1).translate(-3.5 + 0.4 * k, 2.0, -2.8), C("#c89a4a"));
  b.add(new THREE.PlaneGeometry(1.8, 1.1).rotateX(-Math.PI / 2).translate(-0.2, 0.01, 0.3), Wm("matM", weaveTex, 4, 2));
};
// OFF (government office in Kuching, day): green-grey room, desk DM with a radio RADIO and the telegram TEL, Sarawak map MAP,
// Union flag, wall clock, ceiling fan.
export const DM: V3 = [0.7, 0, -1.4], RADIO: V3 = [1.15, 0.78, -1.6], TEL: V3 = [0.35, 0.786, -1.3], MAP: V3 = [-1.7, 1.85, -2.95];
const off = (s: SetBuild) => {
  const { b } = s;
  room2(b, { key: "off", paper: ["#9aa080", "#8e9474", "#848a6a"], wood: "#4a3a26", trim: "#d8c8a0", floor: ["#7a5a3a", "#6e5034", "#86643e", "#62482e"], art: [] } as Parameters<typeof room2>[1], -3, 4.2, 3.4, [[2.8, 1.2]], [1.0, 3.0]);
  grime(b, -4.2, 4.2, -2.69, 3.4); b.add(new THREE.PlaneGeometry(10, 12).rotateX(Math.PI / 2).translate(0, 3.4, 3), C("#e8e0c8"));
  for (let k = 0; k < 6; k++) palm(b, -2 + 2.5 * k, -9 - 2 * hh(k, 1), 5 + 2 * hh(k, 2), k);
  table2(b, DM[0], DM[2], 1.6, 0.8, 0.78, "#5a3218", undefined, false);
  chair(b, DM[0], DM[2] - 0.75, 0, "#4a2a18", "#3a4a3a");
  radioSet(b, RADIO[0], RADIO[1], RADIO[2]);
  flatSheet(b, "telM", telegramTex, TEL[0], TEL[1], TEL[2], 0.34, 0.24, 0.08);
  box3(b, MAP[0] - 1.0, MAP[1] - 0.72, -2.99, MAP[0] + 1.0, MAP[1] + 0.72, -2.955, C("#5a3a22"));
  wallSheet(b, "sarM", sarawakTex, MAP[0], MAP[1], -2.95, 1.86, 1.34);
  wallSheet(b, "unionM", unionTex, 0.6, 2.55, -2.95, 0.9, 0.45);
  b.add(new THREE.CylinderGeometry(0.03, 0.03, 0.5, 6).translate(0, 3.15, -0.5), C("#3a3a3a"));
  for (let k = 0; k < 4; k++) b.add(boxGeo(V(-0.7, 2.88, -0.56), V(0, 2.9, -0.44)).rotateY((k * Math.PI) / 2).translate(0, 0, -0.5 + 0.5), C("#5a3a22"));
  bookcase(b, 3.3, -2.55, 1.2, 2.2, "#4a2c18");
  const h = handMesh(); h.visible = false; s.root.add(h); s.dyn.hand = h;
};
const unionTex = () => ctex("unionG", 600, 300, (g) => {
  g.fillStyle = "#2a3a7a"; g.fillRect(0, 0, 600, 300);
  const X = (w: number, c: string) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(0, 0); g.lineTo(600, 300); g.moveTo(600, 0); g.lineTo(0, 300); g.stroke(); };
  X(60, "#f4f0e8"); X(20, "#c02830");
  g.fillStyle = "#f4f0e8"; g.fillRect(250, 0, 100, 300); g.fillRect(0, 100, 600, 100); g.fillStyle = "#c02830"; g.fillRect(270, 0, 60, 300); g.fillRect(0, 120, 600, 60);
});
const radioTex = () => ctex("radioG", 512, 300, (g) => {
  g.fillStyle = "#3a3a34"; g.fillRect(0, 0, 512, 300); g.strokeStyle = "#1a1a18"; g.lineWidth = 8; g.strokeRect(10, 10, 492, 280);
  for (const x of [90, 200, 310]) { g.fillStyle = "#1e1e1c"; g.beginPath(); g.arc(x, 200, 34, 0, 6.3); g.fill(); g.strokeStyle = "#c8c0a0"; g.lineWidth = 4; g.beginPath(); g.moveTo(x, 200); g.lineTo(x + 20, 178); g.stroke(); }
  g.fillStyle = "#e8d8a0"; g.fillRect(60, 50, 300, 70); g.strokeStyle = "#2a2018"; g.lineWidth = 3; for (let x = 80; x < 350; x += 22) { g.beginPath(); g.moveTo(x, 70); g.lineTo(x, 100); g.stroke(); }
  g.fillStyle = "#c02828"; g.fillRect(200, 50, 5, 70); g.fillStyle = "#f0a030"; g.beginPath(); g.arc(430, 90, 22, 0, 6.3); g.fill();
});
export const BUILD: Record<SetId, (s: SetBuild) => void> = { vil, hut, off };

// ---------------- dynamic objects per shot ----------------
const T0s = (id: number) => SHOTS[id - 1].a / FPS;
const handAt = (s: SetBuild, on: boolean, p: V3, ry: number, sc = 0.5) => { const h = s.dyn.hand; h.visible = on; if (on) { h.position.set(...p); h.rotation.set(0, ry, -0.5); h.scale.setScalar(sc); } };
export const CAVE_T = () => A(5, "caved");
export const POSE: Partial<Record<SetId, (s: SetBuild, t: number, id: number) => void>> = {
  vil: (s, t, id) => {
    const r = s.dyn.barnRoof, u = id < 13 ? 0 : id > 13 ? 1 : easeOut(clamp01((t - CAVE_T() - 0.1) / 0.35));
    r.position.set(BARN[0] + 0.15 * u, 2.1 - 0.95 * u, BARN[2]); r.rotation.set(0.35 * u, 0, -0.25 * u);
  },
  off: (s, t, id) => {
    if (id === 24) { const tap = Math.abs(Math.sin(t * 16)) > 0.6 ? 0 : 0.018; handAt(s, true, [RADIO[0] + 0.08, RADIO[1] + 0.08 + tap, RADIO[2] + 0.34], 2.4); }
    else if (id === 25) { const st = A(11, "cats") - 0.05, d = Math.max(0, Math.sin(clamp01((t - st) / 0.3) * Math.PI)); handAt(s, true, [TEL[0] + 0.2, TEL[1] + 0.06 + 0.12 * (1 - d), TEL[2] + 0.12], 2.4); }
    else s.dyn.hand.visible = false;
  },
};

// ---------------- 2D cards ----------------
const sweat = (c: Ctx, p: V3, sz = 1) => { const u = (c.t * 1.4) % 1; card(c, "drop", 200, 300, (pen) => { pen.poly([[100, 30], [150, 190], [100, 260], [50, 190]], "#9ad4f4", 10); pen.ell(85, 170, 12, 22, "#e8f6ff", 0); }, [p[0], p[1] - 0.12 * u * sz, p[2]], 0.08 * sz, 0.12 * sz); };
const glow = (c: Ctx, p: V3, w: number, a = 1) => card(c, "glow" + q(a, 4), 256, 256, (pen) => { const g = pen.g, gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, `rgba(255,214,140,${0.55 * a})`); gr.addColorStop(1, "rgba(255,200,120,0)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); }, p, w, w, { glow: 1 });
const CHUTE = ["#f2ede0", "#c8b88e"];
/** canopy + rigging lines converging on (bx0..bx1, by) */
const canopy = (pen: Pen, cx: number, top: number, R: number, H: number, by: number, bx0: number, bx1: number, col = CHUTE) => {
  const N = 8, pts: P2[] = [];
  for (let i = 0; i <= 40; i++) { const a = Math.PI + (i / 40) * Math.PI; pts.push([cx + R * Math.cos(a), top + H + H * Math.sin(a)]); }
  const rim: P2[] = []; for (let i = 0; i <= N; i++) { const x = cx - R + (2 * R * i) / N; rim.push([x, top + H + (i % 2 ? 18 : 0)]); }
  for (let i = 0; i <= N; i++) pen.stroke([rim[i], [bx0 + ((bx1 - bx0) * i) / N, by]], 4);
  const shape = [...pts, ...rim.slice().reverse()];
  pen.clip(shape, () => { for (let i = 0; i < N; i++) { const x0 = cx - R + (2 * R * i) / N; pen.poly([[cx, top - 20], [x0, top + H + 40], [x0 + (2 * R) / N, top + H + 40]], col[i % 2], 0); } });
  pen.poly(shape, null, 10);
};
/** wicker basket front (x0..x1, y0..y1) */
const basket = (pen: Pen, x0: number, y0: number, x1: number, y1: number) => {
  const B: P2[] = [[x0, y0], [x1, y0], [x1 - 14, y1 - 20], [x1 - 34, y1], [x0 + 34, y1], [x0 + 14, y1 - 20]];
  pen.poly(B, "#c08a48", 0);
  pen.clip(B, () => { for (let y = y0 + 18; y < y1; y += 26) pen.stroke([[x0, y], [x1, y]], 5, "rgba(90,52,20,0.6)"); for (let x = x0 + 20; x < x1; x += 30) pen.stroke([[x, y0], [x + 4, y1]], 4, "rgba(240,200,130,0.4)"); });
  pen.poly(B, null, 10);
  pen.poly([[x0 - 8, y0 - 12], [x1 + 8, y0 - 12], [x1 + 8, y0 + 10], [x0 - 8, y0 + 10]], "#a87238", 9);
};
/** a cat peeking out of a basket: catSide drawn small so only its head clears the rim */
const catIn = (pen: Pen, hx: number, hy: number, s: number, eye: CatOpts["eye"], ears = 0) => {
  const g = pen.g; g.save(); g.translate(hx - 360 * s, hy - 560 * s); g.scale(s, s); catSide(pen, { mode: "sit", eye, ears }); g.restore();
};
/** parachute + basket + cat, 600 x 900 (the basket hangs at y 600..840) */
const paraCat = (pen: Pen, eye: CatOpts["eye"] = "dot", sw = 0) => {
  canopy(pen, 300 + sw, 30, 250, 210, 600, 210, 390);
  catIn(pen, 300, 560, 0.6, eye, 0.6);
  basket(pen, 190, 600, 410, 840);
};
/** a supply crate on a parachute, 600 x 900 */
const paraCrate = (pen: Pen) => {
  canopy(pen, 300, 30, 250, 210, 620, 200, 400, ["#f2ede0", "#8a9a6a"]);
  pen.poly(rrect(190, 610, 410, 840, 10), "#9a7448", 10); pen.stroke([[190, 725], [410, 725]], 8); pen.stroke([[300, 610], [300, 840]], 8);
  pen.g.fillStyle = "#2a2018"; pen.g.font = "bold 44px Arial"; pen.g.textAlign = "center"; pen.g.fillText("RAF", 300, 700);
};
/** the landed basket: lid tipped, cat head out, chute collapsed beside, 900 x 600 */
const landed = (pen: Pen, eye: CatOpts["eye"], pop: number) => {
  pen.poly([[480, 520], [520, 380], [640, 330], [800, 380], [870, 470], [860, 540]], CHUTE[0], 9);
  pen.stroke(curve([520, 420], [640, 400], [800, 440]), 5, "#c8b88e"); pen.stroke(curve([560, 500], [680, 470], [840, 500]), 5, "#c8b88e");
  catIn(pen, 330, 300 + 120 * (1 - pop), 0.62, eye, 0.6);
  basket(pen, 210, 330, 450, 560);
  pen.poly([[200, 330 - 10], [460, 330 - 70 * pop - 10], [462, 330 - 70 * pop + 14], [200, 330 + 14]], "#a87238", 9);
};
/** RAF Blackburn Beverley side view facing left, 1400 x 600; door = rear doors open, k = prop phase */
const beverley = (pen: Pen, k: number, door = false) => {
  const G = "#c4c8c8", GS = "#9aa0a2";
  // tail boom and twin fins
  pen.poly([[760, 200], [1240, 215], [1250, 262], [760, 290]], GS, 9);
  pen.poly([[1180, 230], [1230, 60], [1290, 60], [1290, 250]], G, 9);
  pen.poly([[1120, 240], [1340, 236], [1340, 262], [1120, 262]], GS, 8);
  // fuselage (fat box), nose with windows
  const F: P2[] = [[130, 300], [170, 230], [260, 205], [900, 205], [960, 300], [960, 430], [230, 440], [150, 410]];
  pen.shadedFill(F, G, GS, 1.2, 420, 0.3); pen.poly(F, null, 10);
  for (let i = 0; i < 3; i++) pen.poly(rrect(190 + 34 * i, 238, 218 + 34 * i, 262, 5), "#4a6a7a", 5);
  for (let i = 0; i < 8; i++) pen.ell(330 + 70 * i, 280, 12, 12, "#4a6a7a", 5);
  // roundel + fin flash + serial
  pen.ell(640, 350, 42, 42, "#2a3a7a", 7); pen.ell(640, 350, 28, 28, "#f4f0e8", 0); pen.ell(640, 350, 14, 14, "#c02830", 0);
  pen.poly([[1240, 120], [1286, 120], [1286, 170], [1240, 170]], "#c02830", 0);
  pen.g.fillStyle = "#2a2a2a"; pen.g.font = "bold 40px Arial"; pen.g.fillText("XH 116", 380, 410);
  if (door) { pen.poly([[905, 230], [960, 300], [960, 430], [905, 430]], "#1a1418", 8); pen.poly([[960, 300], [1040, 330], [1040, 460], [960, 430]], GS, 8); }
  // high wing (thin, seen edge-on) + two engines with fixed gear
  pen.poly([[300, 200], [760, 192], [780, 212], [300, 222]], GS, 9);
  for (const x of [380, 600]) { pen.poly(rrect(x - 70, 205, x + 60, 255, 22), G, 8); const a = k * 6.283; pen.stroke([[x - 78, 230 + 70 * Math.cos(a)], [x - 78, 230 - 70 * Math.cos(a)]], 10); }
  for (const x of [330, 760]) { pen.stroke([[x, 430], [x, 490]], 12); pen.ell(x, 500, 34, 34, "#2a2a2a", 8); }
};
const mosq = (pen: Pen, dead: boolean, flap = 0) => {
  const g = pen.g; g.save(); if (dead) { g.translate(150, 150); g.rotate(Math.PI); g.translate(-150, -150); }
  for (const s of [-1, 1]) pen.ell(150 + 10 * s, 105 - 20 * flap, 22, 52, "rgba(220,236,255,0.75)", 5, 0, 360, s * 0.6);
  pen.ell(150, 150, 22, 18, "#5a4a3a", 7); pen.ell(150, 200, 14, 48, "#6a5a48", 7); pen.ell(150, 128, 16, 14, "#5a4a3a", 6);
  pen.stroke([[150, 118], [150, 70]], 4);
  for (const s of [-1, 1]) for (let k = 0; k < 3; k++) pen.stroke([[150 + 12 * s, 150 + 8 * k], [150 + 60 * s, 170 + 30 * k], [150 + 70 * s, 220 + 30 * k]], 3.5);
  g.restore();
  if (dead) { pen.stroke([[134, 162], [146, 174]], 4); pen.stroke([[146, 162], [134, 174]], 4); pen.stroke([[154, 162], [166, 174]], 4); pen.stroke([[166, 162], [154, 174]], 4); }
};
const wasp = (pen: Pen) => { // on its back, legs up, x eyes; 300 x 300
  pen.ell(150, 190, 80, 42, "#f2c230", 9);
  pen.clip([[70, 150], [230, 150], [230, 230], [70, 230]], () => { for (const x of [120, 160, 200]) pen.poly([[x, 140], [x + 18, 140], [x + 18, 240], [x, 240]], "#2a2018", 0); });
  pen.ell(150, 190, 80, 42, null, 9);
  pen.ell(60, 190, 34, 30, "#2a2018", 8); pen.stroke([[48, 180], [60, 192]], 4, "#fff"); pen.stroke([[60, 180], [48, 192]], 4, "#fff");
  for (let k = 0; k < 3; k++) { pen.stroke([[110 + 30 * k, 152], [100 + 30 * k, 90], [115 + 30 * k, 70]], 5); }
  for (const s of [-1, 1]) pen.ell(150 + 30 * s, 240, 40, 16, "rgba(220,236,255,0.75)", 4, 0, 360, s * 0.3);
};
const caterp = (pen: Pen, k: number) => { // 500 x 200, bobbing segments, munching
  for (let i = 6; i >= 0; i--) { const x = 70 + 52 * i, y = 130 - 22 * Math.max(0, Math.sin(k * 6.283 + i * 0.9)); pen.ell(x, y, 34, 34, i % 2 ? "#8ac43e" : "#7ab432", 8); pen.dot(x - 6, y + 20, 5, "#4a7a20"); }
  const hy = 120 - 22 * Math.max(0, Math.sin(k * 6.283 + 6.3)); pen.ell(420, hy, 44, 42, "#9ad24a", 9); pen.dot(440, hy - 8, 8); pen.ell(462, hy + 16, 12, 6 + 6 * Math.abs(Math.sin(k * 12.6)), "#5a1e28", 4);
  pen.stroke([[400, hy - 38], [390, hy - 70]], 5); pen.stroke([[430, hy - 40], [440, hy - 72]], 5);
};
const lizard = (pen: Pen) => { // 400 x 200, gecko hanging limp
  pen.stroke(curve([20, 90], [120, 140], [200, 100], 10), 22, INK); pen.stroke(curve([20, 90], [120, 140], [200, 100], 10), 12, "#9ab45a");
  pen.ell(260, 100, 80, 34, "#9ab45a", 8); pen.ell(350, 96, 40, 28, "#a8c268", 8); pen.stroke([[338, 86], [350, 98]], 4); pen.stroke([[350, 86], [338, 98]], 4);
  for (const x of [220, 300]) for (const s of [-1, 1]) pen.stroke([[x, 100 + 26 * s], [x + 10, 100 + 56 * s]], 8);
};
const ddtTank = (pen: Pen) => { // 400 x 600
  pen.poly(rrect(70, 80, 330, 540, 60), "#8a9468", 10);
  pen.poly(rrect(70, 80, 330, 540, 60), null, 10);
  pen.stroke([[90, 200], [310, 200]], 6, "#5a6448"); pen.stroke([[90, 460], [310, 460]], 6, "#5a6448");
  pen.g.fillStyle = "#f4f0e0"; pen.g.font = "bold 110px Arial"; pen.g.textAlign = "center"; pen.g.fillText("DDT", 200, 360); pen.g.font = "bold 34px Arial"; pen.g.fillText("INSECTICIDE", 200, 420);
  pen.poly(rrect(170, 30, 230, 90, 8), "#5a5a5a", 8); pen.stroke(curve([230, 60], [330, 30], [360, 120], 8), 14); pen.stroke([[360, 120], [380, 200]], 10, "#9a9a9a");
};
const spray = (c: Ctx, p: V3, w: number) => { for (let k = 0; k < 4; k++) { const u = (c.t * 1.3 + k / 4) % 1; card(c, "spr" + q(u, 6), 300, 300, (pen) => { const g = pen.g, gr = g.createRadialGradient(150, 150, 0, 150, 150, 150); gr.addColorStop(0, `rgba(250,250,245,${0.75 * (1 - q(u, 6))})`); gr.addColorStop(1, "rgba(250,250,245,0)"); g.fillStyle = gr; g.fillRect(0, 0, 300, 300); }, [p[0] + 0.6 * u, p[1] - 0.2 * u, p[2] + 0.1 * u], w * (0.4 + u), w * (0.4 + u), { soft: true }); } };
const noteTex = (pen: Pen) => {
  const g = pen.g; g.fillStyle = "#efe6cc"; g.fillRect(0, 0, 700, 500); g.strokeStyle = "#2a1838"; g.lineWidth = 8; g.strokeRect(4, 4, 692, 492);
  g.fillStyle = "#2a2018"; g.textAlign = "center"; g.font = "italic bold 62px Georgia, serif"; g.fillText("Thanks for", 350, 130); g.fillText("the cats.", 350, 210);
  g.font = "italic 54px Georgia, serif"; g.fillText("No more trouble", 350, 320); g.fillText("with rats.", 350, 395); g.font = "italic 34px Georgia, serif"; g.fillText("- Bario", 520, 460);
};
const bowl = (pen: Pen) => { pen.ell(150, 120, 120, 40, "#c8783a", 9); pen.ell(150, 104, 96, 22, "#5a3a20", 6); };
const fxBug = (pen: Pen) => { pen.ell(60, 60, 26, 16, "#3a2a1a", 5); for (let k = 0; k < 3; k++) pen.stroke([[45 + 15 * k, 50], [40 + 15 * k, 26]], 3); };

// ---------------- cast ----------------
const KEL = (v: number): Outfit => ({ jacket: ["#a8483a", "#3a5a7a", "#d8c8a0", "#5a7a3a", "#7a4a6a", "#c8883a"][v % 6], pants: ["#2a2a2a", "#5a3a2a", "#3a3a4a"][v % 3], boots: SKINS[3], hat: "hair", hair: "#1a1410", skin: SKINS[(v % 2) + 2], buttons: "#e8d8a0" } as Outfit);
const KELW = (v: number): Outfit => ({ ...KEL(v + 3), dress: ["#7a2a3a", "#2a4a6a", "#5a3a6a"][v % 3] } as Outfit);
const SPRAY: Outfit = { jacket: "#c8b890", pants: "#b8a880", boots: "#3a2a1a", hat: "pith", hatCol: "#e8dcc0", belt: "#6a4a2a", buttons: "#8a7a5a", skin: SKINS[1] } as Outfit;
const OFFI: Outfit = { jacket: "#e4dcc4", pants: "#d0c6a8", boots: "#3a2a1a", hat: "hair", hair: "#8a6a4a", moustache: "#8a6a4a", buttons: "#c8b890", skin: SKINS[0] } as Outfit;
const who = (c: Ctx, i: number, o: Outfit, key: string, p: V3, fo: FrontOpts & Act = {}, scale = 1) => pose(c, i, o, key, p[0], p[2], { mode: "stand", expr: "neutral", look: 0, ...fo }, scale, p[1]);
const P = (x: FrontOpts["prop"]) => x;
const kel = (c: Ctx, v: number, p: V3, fo: FrontOpts & Act = {}) => who(c, 10 + v, KEL(v), "kel" + v, p, fo);
const kelw = (c: Ctx, v: number, p: V3, fo: FrontOpts & Act = {}) => who(c, 40 + v, KELW(v), "kelw" + v, p, fo);
/** a side-view cat (scale ~0.42), y = ground height */
const cat = (c: Ctx, i: number, p: V3, o: CatOpts = {}, mirror = false, scale = 0.42) => {
  const ph = q((c.t * 0.8 + hh(i, 2)) % 1, 10);
  const eye = o.eye === "dot" && lidAt(c.t, i) > 0.5 ? "blink" : o.eye;
  beast(c, `cat${i}${o.mode}${eye}${ph}${mirror}${o.ears ?? 0}`, (pen) => catSide(pen, { phase: ph, ...o, eye }), p[0], p[2], scale, mirror, p[1], p[1] < 0.05);
};
const rat = (c: Ctx, i: number, p: V3, mode: RatOpts["mode"], mirror = false, scale = 0.28, eye: RatOpts["eye"] = "dot") => {
  const ph = q((c.t * 2.2 + hh(i, 3)) % 1, 8);
  beast(c, `rat${i}${mode}${ph}${mirror}${eye}`, (pen) => ratSide(pen, { phase: ph, mode, eye }), p[0], p[2], scale, mirror, p[1], p[1] < 0.05);
};
/** a falling parachute (cat or crate) from (x, y0, z) at t0, sinking v m/s, swaying */
const chute = (c: Ctx, i: number, x: number, y0: number, z: number, t0: number, v: number, w: number, kind: "cat" | "crate" = "cat", eye: CatOpts["eye"] = "dot") => {
  const dt = c.t - t0; if (dt < 0) return;
  const open = clamp01(dt / 0.35), sw = Math.sin(c.t * 1.6 + i);
  const y = Math.max(w * 0.75, y0 - v * dt);
  const key = kind === "cat" ? "pc" + eye + q(sw, 3) : "pcr";
  card(c, key, 600, 900, kind === "cat" ? (pen) => paraCat(pen, eye, 12 * q(sw, 3)) : paraCrate, [x + 0.15 * w * sw, y, z], w * (0.55 + 0.45 * open), w * 1.5 * (0.55 + 0.45 * open), { rot: 0.06 * sw });
};
const bev = (c: Ctx, p: V3, w: number, door = false) => { const k = q((c.t * 7) % 1, 6); card(c, "bev" + k + door, 1400, 600, (pen) => beverley(pen, k, door), p, w, w * 600 / 1400); };
const mozzies = (c: Ctx, p: V3, r: number, n = 6) => { for (let k = 0; k < n; k++) { const a = c.t * (2 + 0.4 * k) + k * 1.7; card(c, "mq" + (Math.floor(c.t * 20 + k) % 2), 300, 300, (pen) => mosq(pen, false, Math.floor(c.t * 20 + k) % 2), [p[0] + r * Math.cos(a), p[1] + 0.3 * r * Math.sin(a * 1.3), p[2] + 0.5 * r * Math.sin(a)], 0.12, 0.12); } };

// ---------------- staging ----------------
// geography: VIL longhouse floor FL 1.6 (veranda z -2..-0.6, x -8..8), ladder LAD (1.2,0,-0.2), barn BARN (5.6,0,1.6),
// paddies z > 1 (bunds every 4 m along x + one at x 6), drop zone DZ (0,0,14); HUT rice RICE (-1.2,0,-2.4), rafter y 2.3 at z -2.32;
// OFF desk DM (0.7,0,-1.4), radio RADIO, telegram TEL (0.35,0.786,-1.3), map MAP (-1.7,1.85,-2.95).
const VY = FL; // veranda floor height
export const STAGE: Record<number, StageFn> = {
  1: (c) => { chute(c, 1, 0.2, 7.0, 6.0, -5, 0.35, 1.4, "cat", "dot"); chute(c, 2, -3.5, 16, -4, -5, 0.4, 1.4, "cat"); chute(c, 3, 4.0, 19, -8, -5, 0.4, 1.4, "cat"); bev(c, [6 - 2.2 * c.t, 34, -30], 16); },
  2: (c) => { const t0 = T0s(2) - 3; for (let k = 0; k < 6; k++) chute(c, 10 + k, -6 + 2.6 * k + hh(k, 1), 12 + 4 * hh(k, 2), 6 + 6 * hh(k, 3), t0, 0.45, 1.3, k % 3 ? "cat" : "crate"); bev(c, [4 - 2.0 * (c.t - T0s(2)), 40, -40], 18); },
  3: (c) => { const u = ramp(c.t, T0s(3) + 0.5, 0.3); card(c, "land" + q(u, 8), 900, 600, (pen) => landed(pen, "dot", q(u, 8)), [0, 0.5, 9.0], 1.4, 0.93); kel(c, 0, [2.2, 0, 7.0], { expr: "awe", look: -0.4 }); },
  4: (c) => { card(c, "land1" + (lidAt(c.t, 3) > 0.5 ? "b" : "s"), 900, 600, (pen) => landed(pen, lidAt(c.t, 3) > 0.5 ? "blink" : "smug", 1), [0, 0.5, 9.0], 1.4, 0.93); },
  5: (c) => { kel(c, 1, [-3.0, VY, -1.2], { expr: "smile_closed", look: 0.3 }); kelw(c, 0, [-1.8, VY, -1.1], { expr: "neutral", look: -0.2, prop: P("rice") }); kel(c, 2, [3.5, 0, 2.6], { expr: "whistle", look: 0.2 }); cat(c, 1, [0.3, VY, -1.0], { mode: "sit", eye: "dot" }); cat(c, 2, [4.6, VY, -1.2], { mode: "lie", eye: "blink" }, true); },
  6: (c) => { const sl = Math.floor(c.t * 1.3) % 2; kel(c, 3, [-0.4, VY, -1.1], { expr: sl ? "pained" : "nervous", look: 0.3 * Math.sin(c.t * 5) }); mozzies(c, [-0.4, VY + 1.5, -0.9], 0.45, 7); },
  7: (c) => { who(c, 60, SPRAY, "spray", [-1.4, 0, 1.2], { expr: "stern", look: 0.4, prop: P("hose") }); spray(c, [-0.6, 0.8, 0.9], 0.8); card(c, "tank", 400, 600, ddtTank, [-1.75, 0.95, 0.95], 0.4, 0.6); kel(c, 4, [2.4, 0, 1.6], { expr: "nervous", look: -0.5 }); },
  8: (c) => { card(c, "tankC", 400, 600, ddtTank, [-1.0, 1.05, 2.4], 0.5, 0.75); spray(c, [-0.55, 1.35, 2.3], 0.5); },
  9: (c) => { card(c, "mqd", 300, 300, (pen) => mosq(pen, true), [1.2, VY + 0.07, -1.0], 0.16, 0.16); for (let k = 0; k < 3; k++) card(c, "bug", 120, 120, fxBug, [0.9 + 0.25 * k, VY + 0.02, -1.25 + 0.1 * k], 0.06, 0.06, { flat: true, rot: k }); },
  10: (c) => { for (let k = 0; k < 14; k++) card(c, k % 3 ? "bug" : "mqdf", k % 3 ? 120 : 300, k % 3 ? 120 : 300, k % 3 ? fxBug : (pen) => mosq(pen, true), [-2.6 + 0.4 * k, VY + 0.01, -1.6 + 0.8 * hh(k, 3)], k % 3 ? 0.09 : 0.14, k % 3 ? 0.09 : 0.14, { flat: true, rot: 3 * hh(k, 4) }); kel(c, 5, [-0.6, VY, -1.3], { expr: "dazed", look: 0.5 * Math.sin(c.t * 1.5), lean: 0.08 }); },
  11: (c) => { card(c, "wasp", 300, 300, wasp, [1.2, VY + 0.08, -1.0], 0.2, 0.2); },
  12: (c) => { for (let k = 0; k < 3; k++) { const ph = q((c.t * 0.8 + k * 0.3) % 1, 10); const y = 2.25 + 0.2 * k, zf = BARN[2] + 1.1 * (1 - (y - 2.07) / 1.3) + 0.08; card(c, "cat_" + ph, 500, 200, (pen) => caterp(pen, ph), [BARN[0] - 0.35 + 0.3 * k, y, zf], 0.36, 0.14, { rot: 0.1 * (k - 1) }); } const u = (c.t * 0.9) % 1; card(c, "straw", 100, 100, (pen) => { pen.stroke([[10, 50], [90, 40]], 8, "#c8a058"); pen.stroke([[20, 70], [80, 78]], 8, "#b08a48"); }, [BARN[0] - 0.2, 2.3 - 1.2 * u, BARN[2] + 1.4], 0.08, 0.08, { rot: 3 * u }); },
  13: (c) => { const ct = CAVE_T(); kel(c, 6, [BARN[0] - 1.6, 0, BARN[2] + 1.3], { expr: c.t > ct + 0.1 ? "shock" : "neutral", look: 0.6 }); if (c.t > ct + 0.25) puff(c, ct + 0.25, [BARN[0], 1.9, BARN[2] + 0.6], 1.6, 0.7); },
  14: (c) => { cat(c, 3, [-0.6, 0, 0.4], { mode: "lie", eye: "blink" }, true, 0.42); kelw(c, 1, [0.4, 0, -0.2], { expr: "sad", look: -0.6, lean: 0.12 }); },
  15: (c) => { cat(c, 4, [1.2, VY, -1.0], { mode: "lick", eye: "blink" }, false, 0.4); for (let k = 0; k < 8; k++) card(c, "pow", 60, 60, (pen) => pen.ell(30, 30, 22, 22, "#f4f4f0", 0), [1.08 + 0.26 * hh(k, 1), VY + 0.25 + 0.25 * hh(k, 2), -0.98], 0.03, 0.03); },
  16: (c) => { cat(c, 5, [1.2, VY, -1.0], { mode: "eat", eye: "dot" }, false, 0.4); card(c, "liz", 400, 200, lizard, [1.47, VY + 0.08, -0.95], 0.2, 0.1, { rot: -0.3 }); },
  17: (c) => { card(c, "bowl", 300, 200, bowl, [1.3, VY + 0.05, -1.0], 0.22, 0.15); kel(c, 7, [0.5, VY, -1.4], { expr: "sad", look: 0.4 }); },
  18: (c) => { const t0 = T0s(18); for (let k = 0; k < 6; k++) { const u = clamp01((c.t - t0 - 0.25 * k) / 1.4); if (u <= 0) continue; const y = u * FL, z = LAD[2] + 0.5 - 0.85 * u; rat(c, k, [LAD[0] + 0.05 * (k % 2), y + 0.12, z], "run", false, 0.34); } kelw(c, 2, [3.2, VY, -1.3], { expr: c.t > t0 + 0.6 ? "shock" : "neutral", look: -0.6 }); },
  19: (c) => { for (let k = 0; k < 4; k++) { const up = 0.5 + 0.5 * Math.sin(c.t * 3 + k * 1.9); rat(c, 10 + k, [RICE[0] + 0.62 * k - 0.45, 0.62 + 0.12 * up, RICE[2] + 0.12], up > 0.5 ? "eat" : "up", k % 2 === 1, 0.28); } },
  20: (c) => { const t0 = T0s(20); for (let k = 0; k < 4; k++) { const x = -4 + ((c.t - t0) * 2.2 + 1.3 * k) % 8; rat(c, 20 + k, [x, RAFT_Y, -2.32], "run", false, 0.3); } kelw(c, 0, [0.6, 0.5, 0.2], { mode: "sit", expr: "shock", look: -0.3 }); },
  21: (c) => { kel(c, 8, [-0.35, 0, -0.6], { expr: "nervous", look: 0.6, lean: 0.12 }); kelw(c, 1, [0.4, 0, -0.5], { expr: "pained", look: -0.5 }); sweat(c, [0.62, 1.9, -0.4], 1); },
  22: (c) => { },
  23: (c) => { kel(c, 9, [-12, 0, 3.8], { expr: "neutral", look: 0.2, prop: P("shrug") }); },
  24: (c) => { who(c, 70, OFFI, "offi", [DM[0] - 0.2, 0.42, DM[2] - 0.7], { mode: "sit", expr: "nervous", look: 0.3 }); sweat(c, [DM[0] + 0.05, 1.75, DM[2] - 0.55], 1); },
  25: (c) => { },
  26: (c) => { bev(c, [12 - 6.5 * (c.t - T0s(26)), 38, -10], 26); kel(c, 2, [2.2, 0, 3.0], { expr: "awe", look: -0.3 }); },
  27: (c) => { for (let k = 0; k < 5; k++) { const l = 0.7 * Math.sin(c.t * 1.6); (k % 2 ? kelw : kel)(c, k, [-2.4 + 1.2 * k, 0.12, 5.0 + 0.3 * (k % 2)], { expr: k === 2 ? "awe" : "smile_closed", look: l, prop: k === 1 ? P("point") : null }); } },
  28: (c) => { const t0 = T0s(28), px = (t: number) => 1.6 - 2.5 * (t - t0); bev(c, [px(c.t), 38, -10], 10, true); for (let k = 0; k < 4; k++) { const ts = t0 - 0.9 + 0.45 * k; chute(c, 30 + k, px(ts) + 1.7, 37.6, -9.9, ts, 2.2, 1.4, "crate"); } },
  29: (c) => { const t0 = T0s(29), px = (t: number) => 0.4 - 2.5 * (t - t0); bev(c, [px(c.t), 38, -10], 10, true); for (let k = 0; k < 6; k++) { const ts = t0 + 0.05 + 0.25 * k; chute(c, 40 + k, px(ts) + 1.7, 37.6, -9.9, ts, 1.4, 1.3, "cat", k % 2 ? "shock" : "stare"); } },
  30: (c) => { for (let k = 0; k < 9; k++) { const z = 5.0 + 0.9 * (k % 3), x = -3.2 + 0.8 * k; (k % 2 ? kelw : kel)(c, k + 1, [x, k % 3 ? 0 : 0.12, z], { expr: k % 3 === 1 ? "awe" : "smile", look: 0.2 * Math.sin(k * 2.3), prop: k === 4 ? P("point") : null }); } },
  31: (c) => { const t0 = T0s(31) - 2; for (let k = 0; k < 10; k++) chute(c, 50 + k, -6 + 1.4 * k + 0.5 * hh(k, 1), 9 + 5 * hh(k, 2), DZ[2] - 3 + 6 * hh(k, 3), t0, 0.9, 1.0, k % 4 ? "cat" : "crate"); },
  32: (c) => { const t0 = T0s(32), u = clamp01((c.t - t0 - 0.25) / 0.5), y = 2.6 - 2.1 * u; card(c, "pcdot", 600, 900, (pen) => paraCat(pen, "dot"), [DZ[0] + 0.3, y + 0.7, DZ[2] + 1.2], 1.0, 1.5); if (u >= 1) puff(c, t0 + 0.75, [DZ[0] + 0.3, 0.3, DZ[2] + 1.3], 1.2, 0.6); },
  33: (c) => { for (let k = 0; k < 12; k++) card(c, "land1s", 900, 600, (pen) => landed(pen, "smug", 1), [DZ[0] - 1.4 + 0.95 * (k % 4) + 0.2 * hh(k, 1), 0.3, DZ[2] - 1.0 + 0.9 * Math.floor(k / 4)], 0.9, 0.6); },
  34: (c) => { kel(c, 1, [0.7, VY, -1.3], { expr: "smile_closed", look: 0.3, prop: P("quill") }); cat(c, 6, [1.6, VY, -1.0], { mode: "sit", eye: "smug" }, true, 0.36); },
  35: (c) => { card(c, "note", 700, 500, noteTex, [1.2, VY + 0.02, -0.95], 0.5, 0.36, { flat: true, rot: 0.05 }); },
  36: (c) => { const t0 = T0s(36); cat(c, 7, [-0.1, VY + 0.4, -1.6], { mode: "sit", eye: "smug" }, false, 0.4); const u = clamp01((c.t - t0 - 0.2) / 2.0); rat(c, 30, [1.0 - 1.9 * u, VY, -1.0], "run", true, 0.3, "shock"); },
  37: (c) => { for (let k = 0; k < 90; k++) { const x = -18 + 36 * hh(k, 1), z = -6 - 34 * hh(k, 2), y0 = 6 + 34 * hh(k, 3); chute(c, 100 + k, x, y0, z, T0s(37) - 10, 0.5, 1.6 + 0.4 * hh(k, 4), "cat", k % 5 ? "dot" : "shock"); } },
  38: (c) => { for (let k = 0; k < 23; k++) cat(c, 20 + k, [-6.9 + 0.62 * k, VY, -1.15 - 0.12 * (k % 2)], { mode: "sit", eye: "dot" }, k % 3 === 0, 0.34); },
};
