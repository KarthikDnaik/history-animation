// Places and cast of "The Tsavo man-eaters" (two maneless lions vs the Uganda Railway, 1898; 9:16 short, house style).
import * as THREE from "three";
import { VfxRig, battle, forestAir, featherBurst } from "./vfx";
import { Batch, boxGeo, V, lam, M4, plane, hills, beamBetween, palm, scrub, fortWall, MAT, block, ship, crate, tent } from "./props3d";
import { Kit, quad, tri } from "./build";
import { rep, ctex, rng, cloudHD, stone, water } from "./paint";
import { NOINK } from "./ink";
import { room2, bookcase, table2, chair } from "./decor";
import { fxNote, bearSide, BearOpts, dogSide, DogOpts, fxZ, lionSide, LionOpts, fxOwl, fxMuzzle, fxBurst } from "./toon";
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
/** East African savanna: red-ochre earth, dry golden grass, olive patches */
const savTex = (key: string, base: string) => ctex("sav" + key, 1024, 1024, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 90; i++) blot(g, r() * 1024, r() * 1024, U2(r, 60, 240), r() < 0.4 ? "150,82,46" : r() < 0.7 ? "214,182,112" : "120,118,66", U2(r, 0.08, 0.22));
  for (let k = 0; k < 4200; k++) { const x = 1024 * r(), y = 1024 * r(), L = U2(r, 6, 16); g.strokeStyle = ["rgba(150,110,56,0.5)", "rgba(230,200,130,0.5)", "rgba(140,130,70,0.55)"][k % 3]; g.lineWidth = U2(r, 1, 2.2); g.beginPath(); g.moveTo(x, y); g.lineTo(x + U2(r, -3, 3), y - L); g.stroke(); }
  speck(g, r, 1024, 1024, 6000, 0.06);
});
const SAV = () => lam("savM", () => ({ map: rep(savTex("g", "#c09a5e"), 10, 10) }));
const ballastTex = () => ctex("ballastT", 512, 512, (g, r) => {
  g.fillStyle = "#8a7664"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2600; i++) { const l = 0.7 + 0.5 * r(); g.fillStyle = `rgb(${Math.round(150 * l)},${Math.round(128 * l)},${Math.round(110 * l)})`; g.beginPath(); g.ellipse(r() * 512, r() * 512, 2 + 4 * r(), 2 + 3 * r(), r() * 3, 0, 6.3); g.fill(); }
  for (let i = 0; i < 20; i++) blot(g, r() * 512, r() * 512, U2(r, 30, 120), "60,40,26", 0.15);
});
const SLEEPER = () => W_("sleeper", "#6a4a30");
const RAIL = () => lam("railM", () => ({ color: "#5e5852" }));
const IRON = () => lam("ironM", () => ({ color: "#3e3a38" }));
/** a sheet of paper with lines of text (ledger / report) */
const sheetTex = (key: string, lines: [string, number, string][], bg = "#efe6cc") => ctex("sheet" + key, 768, 1024, (g, r) => {
  g.fillStyle = bg; g.fillRect(0, 0, 768, 1024);
  for (let i = 0; i < 18; i++) blot(g, r() * 768, r() * 1024, U2(r, 30, 140), "150,120,80", 0.08);
  for (let y = 130; y < 1000; y += 46) { g.fillStyle = "rgba(90,110,150,0.25)"; g.fillRect(40, y, 688, 2); }
  g.textAlign = "center";
  for (const [s, y, font] of lines) { g.fillStyle = "#2a2018"; g.font = font; g.fillText(s, 384, y); }
});
const plaqueTex = () => ctex("plaqueT", 1024, 256, (g) => {
  g.fillStyle = "#2a2622"; g.fillRect(0, 0, 1024, 256); g.strokeStyle = "#c8a860"; g.lineWidth = 10; g.strokeRect(12, 12, 1000, 232);
  g.fillStyle = "#e8d8a8"; g.textAlign = "center"; g.font = "bold 76px Georgia, serif"; g.fillText("THE MAN-EATERS", 512, 120); g.font = "bold 60px Georgia, serif"; g.fillText("OF TSAVO", 512, 200);
});

// ---------------- 3D props ----------------
/** flat-topped acacia: a forked trunk and a wide, flat, layered canopy */
const acacia = (b: Batch, x: number, z: number, h: number, seed: number) => {
  const r = rng(seed), Tk = lam("acTrunk", () => ({ color: "#4a3626" }));
  const top = V(x + 0.3 * (r() - 0.5) * h, h * 0.78, z + 0.3 * (r() - 0.5) * h);
  b.add(beamBetween(V(x, 0, z), V(x, h * 0.4, z), 0.09 * h, 7), Tk);
  for (const s of [-1, 1]) b.add(beamBetween(V(x, h * 0.38, z), V(top.x + s * 0.28 * h, top.y, top.z + 0.1 * s * h), 0.05 * h, 6), Tk);
  for (let k = 0; k < 3; k++) b.add(new THREE.SphereGeometry(1, 16, 8).scale(h * (0.55 - 0.1 * k) * (0.9 + 0.2 * r()), h * 0.09, h * (0.45 - 0.08 * k)).translate(top.x + 0.1 * h * (r() - 0.5), top.y + 0.08 * h * k, top.z), lam("acLeaf" + (k % 2), () => ({ color: k % 2 ? "#6e7a3a" : "#5a6a30" })));
};
/** a clump of dry grass (three crossed cones) */
const grass = (b: Batch, x: number, z: number, s: number, seed: number) => {
  const r = rng(seed);
  for (let k = 0; k < 4; k++) b.add(new THREE.ConeGeometry(0.12 * s, 0.9 * s * (0.7 + 0.5 * r()), 5).translate(x + 0.25 * s * (r() - 0.5), 0.4 * s, z + 0.25 * s * (r() - 0.5)), lam("grass" + (k % 2), () => ({ color: k % 2 ? "#c8a660" : "#a88a48" })));
};
/** thorn-bush boma ring (radius R) with a gap toward +x */
const boma = (b: Batch, cx: number, cz: number, R: number, gap = 0.5) => {
  const n = Math.ceil((Math.PI * 2 * R) / 1.1);
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; if (Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) < gap) continue; scrub(b, cx + R * Math.cos(a), cz + R * Math.sin(a), 1.4 + 0.3 * hh(i, 3), i, i % 2 ? "#5a5a36" : "#6a6a3e"); }
};
/** a straight railway track along x from x0 to x1 at z */
const track = (b: Batch, x0: number, x1: number, z: number) => {
  b.add(new THREE.BoxGeometry(x1 - x0, 0.3, 3.4).translate((x0 + x1) / 2, 0.0, z), lam("ballastM", () => ({ map: rep(ballastTex(), 0.25, 0.4) })));
  for (let x = x0 + 0.4; x < x1; x += 0.8) b.add(new THREE.BoxGeometry(0.26, 0.14, 2.5).translate(x, 0.2, z), SLEEPER());
  for (const d of [-0.72, 0.72]) b.add(new THREE.BoxGeometry(x1 - x0, 0.12, 0.1).translate((x0 + x1) / 2, 0.33, z + d), RAIL());
};
/** THE TRAP (local: along x, bait room x -2..-0.7, lion room -0.7..2, the lion's door at x +2; walls of sleepers and rails) */
const trap = (b: Batch, m: THREE.Matrix4) => {
  const Sl = SLEEPER(), Rl = RAIL();
  for (const z of [-0.95, 0.95]) b.add(boxGeo(V(-2.15, 0, z - 0.13), V(2.15, 0.26, z + 0.13)), Sl, m);
  for (const x of [-2.02, 2.02]) b.add(boxGeo(V(x - 0.13, 0, -0.95), V(x + 0.13, 0.26, 0.95)), Sl, m);
  for (const x of [-2.02, -0.7, 2.02]) for (const z of [-0.95, 0.95]) b.add(boxGeo(V(x - 0.13, 0, z - 0.13), V(x + 0.13, 2.2, z + 0.13)), Sl, m);
  for (const z of [-0.95, 0.95]) b.add(boxGeo(V(-2.15, 2.2, z - 0.13), V(2.15, 2.45, z + 0.13)), Sl, m);
  b.add(boxGeo(V(-2.2, 2.45, -1.1), V(2.2, 2.62, 1.1)), Sl, m); // roof of sleepers
  // the back wall: stacked sleepers
  for (let y = 0.26; y < 2.2; y += 0.25) b.add(boxGeo(V(-2.15, y, -1.08), V(2.15, y + 0.23, -0.95)), Sl, m);
  // the front wall: upright rails (see-through)
  for (let x = -1.85; x <= 1.9; x += 0.5) if (Math.abs(x + 0.7) > 0.1 && Math.abs(x + 1.35) > 0.1) b.add(boxGeo(V(x - 0.04, 0.26, 0.9), V(x + 0.04, 2.2, 0.98)), Rl, m);
  // the cross wall: rails three inches apart
  for (let z = -0.85; z <= 0.86; z += 0.1) b.add(boxGeo(V(-0.74, 0.26, z - 0.025), V(-0.66, 2.2, z + 0.025)), Rl, m);
  // the bait end: sleepers with a small sliding door
  for (let y = 0.26; y < 2.2; y += 0.25) b.add(boxGeo(V(-2.2, y, -0.95), V(-2.1, y + 0.23, 0.95)), Sl, m);
  // door groove rails at the lion end + chain bar on top
  for (const z of [-0.85, 0.85]) b.add(boxGeo(V(2.1, 0, z - 0.06), V(2.22, 2.3, z + 0.06)), Rl, m);
  b.add(boxGeo(V(2.08, 2.3, -0.95), V(2.24, 2.42, 0.95)), IRON(), m);
};
/** the trap's falling door: rails hung on a chain (local origin at the bottom of the door) */
const trapDoor = (b: Batch) => { for (let z = -0.7; z <= 0.71; z += 0.175) if (Math.abs(z) > 0.01) b.add(boxGeo(V(-0.04, 0, z - 0.04), V(0.04, 2.15, z + 0.04)), RAIL()); for (const y of [0.4, 1.1, 1.8]) b.add(boxGeo(V(-0.06, y, -0.8), V(0.06, y + 0.06, 0.8)), IRON()); };
/** the rickety watching platform: four poles, a plank seat ~3.7 m up, cross bracing */
const platform = (b: Batch, x: number, z: number) => {
  const Pl = lam("poleM", () => ({ color: "#6a5038" }));
  for (const [dx, dz] of [[-0.5, -0.35], [0.5, -0.35], [-0.45, 0.35], [0.55, 0.35]]) b.add(beamBetween(V(x + dx * 1.4, 0, z + dz * 1.4), V(x + dx, 3.75, z + dz), 0.06, 6), Pl);
  b.add(boxGeo(V(x - 0.65, 3.7, z - 0.45), V(x + 0.65, 3.8, z + 0.45)), W_("plank", "#7a5a38"));
  b.add(beamBetween(V(x - 0.65, 1.2, z + 0.45), V(x + 0.6, 2.6, z + 0.42), 0.035, 5), Pl); b.add(beamBetween(V(x - 0.6, 2.4, z + 0.44), V(x + 0.65, 1.4, z + 0.47), 0.035, 5), Pl);
  for (let k = 0; k < 5; k++) b.add(beamBetween(V(x + 0.68, 0.4 + 0.65 * k, z + 0.45), V(x + 0.62, 0.4 + 0.65 * k, z + 0.55), 0.025, 4), Pl); // ladder rungs
};
/** ridge tent of white canvas, door toward +z */
const canvasTent = (b: Batch, x: number, z: number, s = 1, ry = 0) => {
  const m = M4(x, 0, z, ry, s), CV = lam("canvW", () => ({ color: "#e6dcc4", side: THREE.DoubleSide })), CVd = lam("canvD", () => ({ color: "#3a2e22", side: THREE.DoubleSide }));
  b.add(quad(V(-1.6, 0, -1.2), V(1.6, 0, -1.2), V(1.6, 1.9, 0), V(-1.6, 1.9, 0)), CV, m);
  b.add(quad(V(1.6, 0, 1.2), V(-1.6, 0, 1.2), V(-1.6, 1.9, 0), V(1.6, 1.9, 0)), CV, m);
  b.add(tri(V(1.6, 0, -1.2), V(1.6, 0, 1.2), V(1.6, 1.9, 0)), CV, m);
  b.add(tri(V(-1.6, 0, 1.2), V(-1.6, 0, -1.2), V(-1.6, 1.9, 0)), CV, m);
  b.add(tri(V(1.62, 0, -0.5), V(1.62, 0, 0.5), V(1.62, 1.2, 0)), CVd, m);
};
/** a 1890s steam locomotive with tender, nose toward +x, rail top at y 0.33 */
const loco = (b: Batch) => {
  const Bk = C("#1e1c1c"), Gr = C("#2e4a36"), Rd = C("#8a2a22"), Br = C("#c8a040");
  b.add(boxGeo(V(-3.2, 0.75, -1.1), V(3.6, 1.0, 1.1)), Bk);
  b.add(new THREE.CylinderGeometry(0.78, 0.78, 4.2, 24).rotateZ(Math.PI / 2).translate(1.3, 1.85, 0), Gr);
  b.add(new THREE.CylinderGeometry(0.82, 0.82, 0.9, 24).rotateZ(Math.PI / 2).translate(3.4, 1.85, 0), Bk);
  b.add(new THREE.CylinderGeometry(0.26, 0.2, 1.1, 14).translate(3.4, 3.0, 0), Bk); b.add(new THREE.CylinderGeometry(0.36, 0.26, 0.3, 14).translate(3.4, 3.6, 0), Bk);
  b.add(new THREE.SphereGeometry(0.36, 14, 10).translate(1.6, 2.65, 0), Br);
  b.add(boxGeo(V(-2.2, 1.0, -1.15), V(-0.8, 3.1, 1.15)), Gr); b.add(boxGeo(V(-2.35, 3.1, -1.3), V(-0.65, 3.25, 1.3)), Bk);
  for (const s of [-1, 1]) b.add(boxGeo(V(-2.0, 2.0, s * 1.16 - 0.02), V(-1.0, 2.8, s * 1.16 + 0.02)), C("#c8dce8"));
  b.add(new THREE.ConeGeometry(0.9, 1.0, 4).rotateZ(-Math.PI / 2).rotateX(Math.PI / 4).scale(1, 1, 1.1).translate(4.3, 0.8, 0), Rd); // cowcatcher
  for (const x of [-1.6, 0.0, 1.6]) for (const s of [-0.85, 0.85]) b.add(new THREE.CylinderGeometry(0.62, 0.62, 0.12, 20).rotateX(Math.PI / 2).translate(x, 0.65, s), Rd);
  for (const s of [-0.95, 0.95]) b.add(boxGeo(V(-1.6, 0.6, s - 0.03), V(1.6, 0.7, s + 0.03)), C("#9a9a90"));
  b.add(boxGeo(V(4.1, 1.4, -0.3), V(4.25, 1.7, 0.3)), C("#f0e8a0")); // lamp
  // tender
  b.add(boxGeo(V(-6.6, 0.75, -1.1), V(-3.5, 2.5, 1.1)), Gr); b.add(boxGeo(V(-6.4, 2.5, -0.9), V(-3.7, 2.8, 0.9)), Bk);
  for (const x of [-6.0, -4.1]) for (const s of [-0.85, 0.85]) b.add(new THREE.CylinderGeometry(0.45, 0.45, 0.12, 16).rotateX(Math.PI / 2).translate(x, 0.5, s), Bk);
};
/** open goods wagon (nose +x), length 5 */
const wagon = (b: Batch, x: number) => {
  const Wd = W_("wagon", "#7a4a2a"), Bk = C("#1e1c1c");
  b.add(boxGeo(V(x - 2.5, 0.75, -1.15), V(x + 2.5, 0.95, 1.15)), Bk);
  b.add(boxGeo(V(x - 2.5, 0.95, -1.15), V(x + 2.5, 1.9, -1.05)), Wd); b.add(boxGeo(V(x - 2.5, 0.95, 1.05), V(x + 2.5, 1.9, 1.15)), Wd);
  for (const s of [-1, 1]) b.add(boxGeo(V(x + s * 2.5 - 0.05, 0.95, -1.15), V(x + s * 2.5 + 0.05, 1.9, 1.15)), Wd);
  for (const dx of [-1.6, 1.6]) for (const s of [-0.85, 0.85]) b.add(new THREE.CylinderGeometry(0.45, 0.45, 0.12, 16).rotateX(Math.PI / 2).translate(x + dx, 0.5, s), Bk);
};
const glassMat = () => lam("glassCase", () => ({ color: "#cfe4ea", transparent: true, opacity: 0.14, depthWrite: false }));
const lantern = (b: Batch, x: number, y: number, z: number) => {
  b.add(new THREE.CylinderGeometry(0.07, 0.08, 0.2, 10).translate(x, y + 0.1, z), lam("lampGlow", () => ({ color: "#ffd890", emissive: "#ffb040", emissiveIntensity: 2.2 })));
  b.add(new THREE.ConeGeometry(0.1, 0.08, 10).translate(x, y + 0.24, z), IRON()); b.add(boxGeo(V(x - 0.09, y - 0.02, z - 0.09), V(x + 0.09, y, z + 0.09)), IRON());
};

// ---------------- builders ----------------
// CAMP (night, Tsavo railhead): the trap TRAP at the origin (door at x +2, camera usually on +z), boma ring around it,
// tents behind (z -9 .. -18), the track at z -26 with a bridge truss, the watching platform PLAT, the bait goat GOAT,
// the sleeper pile CRIB where Patterson + Whitehead hide during the volley.
export const PLAT: V3 = [16, 0, 4], GOAT: V3 = [17.6, 0, 6.3], CRIB: V3 = [-7, 0, 5];
const camp = (s: SetBuild) => {
  const { b } = s;
  b.add(plane(-400, 400, -500, 200, 1, 0), SAV());
  boma(b, 0.5, 0, 5.2, 0.45);
  const tr = new THREE.Group(); { const tb = new Batch(); trap(tb, I4); tb.build(tr); } s.root.add(tr);
  const dr = new THREE.Group(); { const db = new Batch(); trapDoor(db); db.build(dr); } dr.position.set(2.16, 0, 0); s.root.add(dr); s.dyn.door = dr;
  const bar = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.15, 0.08), new THREE.MeshLambertMaterial({ color: "#6a625a" })); s.root.add(bar); s.dyn.bar = bar;
  const lt = new THREE.Group(); { const lb = new Batch(); lantern(lb, 0, 0, 0); lb.build(lt); } lt.position.set(-1.35, 2.05, 0.2); s.root.add(lt); s.dyn.lamp = lt;
  // tents + lanterns
  for (const [x, z, ry, k] of [[-11, -10, 0.2, 0], [-6, -14, -0.1, 1], [-1, -11, 0.15, 0], [5, -15, -0.2, 1], [10, -10, 0.05, 0], [-15, -17, 0.3, 1], [14, -18, -0.3, 0], [20, -12, 0.1, 1], [-20, -8, 0.4, 0]] as number[][]) { canvasTent(b, x, z, 1, ry); if (k) lantern(b, x + 1.8, 0, z + 1.4); }
  // the track on its bank, a bridge truss over the river to the right
  b.add(boxGeo(V(-300, 0, -30), V(300, 0.8, -22)), lam("bankM", () => ({ color: "#8a6a4a" })));
  track(b, -300, 300, -26);
  for (let x = 28; x <= 70; x += 3.5) { b.add(beamBetween(V(x, 1.3, -24.6), V(x + 1.75, 5, -24.6), 0.12), IRON()); b.add(beamBetween(V(x + 1.75, 5, -24.6), V(x + 3.5, 1.3, -24.6), 0.12), IRON()); }
  b.add(boxGeo(V(28, 4.9, -24.8), V(70, 5.15, -24.4)), IRON());
  // trees, grass, hills
  for (const [x, z, h, k] of [[-14, 2, 6, 1], [-24, -4, 7, 2], [24, -3, 6.5, 3], [30, 14, 7.5, 4], [-30, 16, 6, 5], [8, 20, 6.5, 6], [-10, -40, 8, 7], [40, -45, 8, 8], [-45, -50, 9, 9], [6, -36, 7, 10]] as number[][]) acacia(b, x, z, h, k);
  for (let k = 0; k < 70; k++) { const x = -40 + 80 * hh(k, 1), z = -20 + 45 * hh(k, 2); if (Math.hypot(x - 0.5, z) < 7 || Math.hypot(x - PLAT[0], z - PLAT[2]) < 3.5) continue; grass(b, x, z, 0.8 + 0.6 * hh(k, 3), k); }
  hills(b, 0, -120, 200, 20, 22, 4, lam("hillN", () => ({ color: "#6a5a4a" })));
  platform(b, PLAT[0], PLAT[2]);
  // the sleeper pile the officers hide behind
  for (let k = 0; k < 4; k++) b.add(boxGeo(V(CRIB[0] - 1.3, 0.25 * k, CRIB[2] - 0.15 - 0.02 * k), V(CRIB[0] + 1.3, 0.25 * k + 0.24, CRIB[2] + 0.15)), SLEEPER());
};
// RAIL (day): the railhead. Track along x at z 0 from far west to its end RAILEND (buffer). The train TRAIN on it (dyn,
// rolls in s9-10), workers lie across the rails ahead of it; stacks of rails + sleepers by the end; the finished trap TRD
// (door up) for the build shots; tall grass where the two lions watch from LIONG.
export const RAILEND = 30, TRD: V3 = [40, 0, 9], LIONG: V3 = [4, 0, 13];
const rail = (s: SetBuild) => {
  const { b } = s;
  b.add(plane(-400, 400, -500, 300, 1, 0), SAV());
  track(b, -300, RAILEND, 0);
  b.add(boxGeo(V(RAILEND, 0, -1.2), V(RAILEND + 0.4, 1.0, 1.2)), W_("buffer", "#5a3a22"));
  for (let k = 0; k < 6; k++) b.add(new THREE.BoxGeometry(8, 0.12, 0.1).translate(RAILEND - 2 + 0.1 * k, 0.06 + 0.12 * (k % 3), 4 + 0.25 * k), RAIL());
  for (let k = 0; k < 8; k++) b.add(new THREE.BoxGeometry(0.26, 0.14, 2.5).translate(RAILEND - 8 + 0.3 * (k % 4), 0.07 + 0.14 * Math.floor(k / 4), 5.5), SLEEPER());
  b.add(beamBetween(V(RAILEND - 3.9, 0.36, 1.25), V(RAILEND - 3.3, 0.36, 0.85), 0.025, 6), W_("hmrH", "#8a6a42")); b.add(new THREE.BoxGeometry(0.1, 0.1, 0.26).rotateY(-0.6).translate(RAILEND - 3.25, 0.38, 0.82), IRON());
  for (const [x, z, h, k] of [[-20, 12, 6.5, 1], [-36, -10, 7, 2], [16, -12, 7.5, 3], [52, 2, 7, 4], [26, 24, 6, 5], [-8, -22, 8, 6], [60, 20, 7, 7], [-50, 20, 7, 8], [36, -30, 8, 9]] as number[][]) acacia(b, x, z, h, k);
  for (let k = 0; k < 90; k++) { const x = -40 + 100 * hh(k, 4), z = -30 + 60 * hh(k, 5); if (Math.abs(z) < 3 || Math.hypot(x - TRD[0], z - TRD[2]) < 4) continue; grass(b, x, z, 0.8 + 0.7 * hh(k, 6), k); }
  for (let k = 0; k < 9; k++) grass(b, LIONG[0] - 2 + 6 * hh(k, 7), LIONG[2] + 1.0 + 1.0 * hh(k, 8), 0.7 + 0.2 * hh(k, 9), k + 100); // tall grass in front of the lions
  hills(b, 0, -150, 240, 18, 30, 3, lam("hillD", () => ({ color: "#9a8466" })));
  for (const [x, z, ry] of [[-10, -12, 0.1], [-4, -15, -0.2], [3, -12, 0.2], [-16, -16, 0]] as number[][]) canvasTent(b, x, z, 1, ry);
  // the finished trap (day), door raised
  { const tr = new THREE.Group(), tb = new Batch(); trap(tb, I4); tb.build(tr); tr.position.set(...TRD); s.root.add(tr); }
  { const dr = new THREE.Group(), db = new Batch(); trapDoor(db); db.build(dr); dr.position.set(TRD[0] + 2.16, 1.9, TRD[2]); s.root.add(dr); }
  const tn = new THREE.Group(); { const lb = new Batch(); loco(lb); wagon(lb, -9.3); wagon(lb, -14.6); wagon(lb, -19.9); lb.build(tn); } s.root.add(tn); s.dyn.train = tn;
};
// STUDY (Patterson's bungalow, warm indoor): the lion-skin rug RUG on the floor, the ledger LEDGER on a side table.
export const RUG: V3 = [0.2, 0, 0.4], LEDGER: V3 = [1.6, 0.8, -1.2];
const rugTex = () => ctex("lionRug", 1024, 640, (g) => {
  g.clearRect(0, 0, 1024, 640);
  const body: [number, number][] = [[170, 320], [250, 200], [210, 90], [300, 150], [420, 160], [600, 150], [720, 140], [800, 60], [830, 200], [850, 330], [830, 450], [800, 580], [720, 500], [600, 490], [420, 480], [300, 490], [210, 560], [250, 440]];
  g.fillStyle = "#c88e4a"; g.strokeStyle = "#241726"; g.lineWidth = 12; g.beginPath(); body.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = "#e8c898"; g.beginPath(); g.ellipse(520, 320, 230, 110, 0, 0, 6.3); g.fill();
  g.strokeStyle = "#241726"; g.lineWidth = 14; g.beginPath(); g.moveTo(170, 320); g.quadraticCurveTo(80, 330, 40, 260); g.stroke(); g.fillStyle = "#4e3220"; g.beginPath(); g.ellipse(40, 250, 26, 30, 0, 0, 6.3); g.fill();
  // head
  g.fillStyle = "#b07a3c"; g.beginPath(); g.ellipse(900, 320, 110, 120, 0, 0, 6.3); g.fill(); g.stroke();
  g.fillStyle = "#d6a25c"; g.beginPath(); g.ellipse(910, 320, 80, 88, 0, 0, 6.3); g.fill(); g.stroke();
  g.fillStyle = "#f3dcb2"; g.beginPath(); g.ellipse(960, 320, 40, 46, 0, 0, 6.3); g.fill();
  g.fillStyle = "#5a3028"; g.beginPath(); g.moveTo(985, 300); g.lineTo(985, 340); g.lineTo(1005, 320); g.closePath(); g.fill();
  g.lineWidth = 8; for (const y of [285, 355]) { g.beginPath(); g.arc(905, y, 14, 0.2, 2.9); g.stroke(); } // closed eyes
});
const study = (s: SetBuild) => {
  const { b } = s;
  room2(b, { key: "bung", paper: ["#c8a46a", "#b8945a", "#a8844e"], wood: "#5a3820", trim: "#d8c090", floor: ["#8a5a32", "#7a4e2a", "#9a6a3a", "#6e4426"], art: [-2.4, 2.6] } as Parameters<typeof room2>[1], -3, 6, 3.6, [[0.2, 1.5]], [1.0, 3.0]);
  grime(b, -6, 6, -2.69, 3.6); b.add(new THREE.PlaneGeometry(13, 12).rotateX(Math.PI / 2).translate(0, 3.6, 3), C("#8a6a48"));
  bookcase(b, -3.8, -2.55, 1.6, 2.4, "#4a2c18");
  b.add(new THREE.PlaneGeometry(3.2, 2.0).rotateX(-Math.PI / 2).translate(RUG[0], 0.012, RUG[2]), lam("rugLion", () => ({ map: rugTex(), transparent: true })));
  table2(b, LEDGER[0], LEDGER[2], 1.0, 0.7, 0.78, "#5a3218", undefined, false);
  b.add(new THREE.PlaneGeometry(0.5, 0.34).rotateX(-Math.PI / 2).rotateY(0.1).translate(LEDGER[0], 0.79, LEDGER[2]), lam("ledgerM", () => ({ map: sheetTex("ledger", [["TSAVO, 1898", 110, "bold 64px Georgia, serif"], ["MEN EATEN", 420, "bold 96px Georgia, serif"], ["BY LIONS:", 540, "bold 96px Georgia, serif"], ["135", 800, "bold 260px Georgia, serif"]]) })));
  chair(b, -1.6, -1.2, 0.5, "#4a2a18", "#6a3a22");
  lantern(b, LEDGER[0] - 0.35, 0.8, LEDGER[2] - 0.15);
  const h = handMesh(); h.visible = false; s.root.add(h); s.dyn.hand = h;
};
// LAB (the museum, a century later): the glass case CASE with the two lions, a lab bench BENCH, the report REPORT.
export const CASE: V3 = [-0.6, 0, -1.2], BENCH: V3 = [2.4, 0.9, 0.2], REPORT: V3 = [2.2, 0.91, 0.35];
const lab = (s: SetBuild) => {
  const { b } = s;
  room2(b, { key: "mus", paper: ["#8a9a8a", "#7e8e7e", "#728272"], wood: "#3a3a32", trim: "#c8c0a8", floor: ["#9a8a74", "#8a7a66", "#a89a84", "#7e6e5a"], art: [] } as Parameters<typeof room2>[1], -3, 6, 3.8, [], [1.0, 3.0]);
  grime(b, -6, 6, -2.69, 3.8); b.add(new THREE.PlaneGeometry(13, 12).rotateX(Math.PI / 2).translate(0, 3.8, 3), C("#c8c4b8"));
  const [cx, , cz] = CASE;
  b.add(boxGeo(V(cx - 2.0, 0, cz - 0.8), V(cx + 2.0, 0.5, cz + 0.8)), W_("plinthL", "#4a3a2a"));
  b.add(boxGeo(V(cx - 1.95, 0.5, cz - 0.75), V(cx + 1.95, 0.52, cz + 0.75)), lam("sandM", () => ({ color: "#c8a870" })));
  b.add(new THREE.BoxGeometry(4.0, 2.2, 1.6).translate(cx, 1.6, cz), glassMat());
  for (const [ex, ez] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.add(boxGeo(V(cx + ex * 2.0 - 0.025, 0.5, cz + ez * 0.8 - 0.025), V(cx + ex * 2.0 + 0.025, 2.7, cz + ez * 0.8 + 0.025)), C("#2a2622"));
  b.add(boxGeo(V(cx - 2.02, 2.7, cz - 0.82), V(cx + 2.02, 2.76, cz + 0.82)), C("#2a2622"));
  b.add(new THREE.PlaneGeometry(1.2, 0.3).translate(cx, 0.28, cz + 0.81), lam("plaqueM", () => ({ map: plaqueTex() })));
  // the bench: microscope, rack of vials, the report
  const [bx, by, bz] = BENCH;
  b.add(boxGeo(V(bx - 1.0, by - 0.05, bz - 0.45), V(bx + 1.0, by, bz + 0.45)), C("#e8e4dc"));
  for (const sx of [-0.9, 0.9]) b.add(boxGeo(V(bx + sx - 0.05, 0, bz - 0.4), V(bx + sx + 0.05, by - 0.05, bz + 0.4)), C("#5a5a5a"));
  b.add(boxGeo(V(bx + 0.45, by, bz - 0.25), V(bx + 0.65, by + 0.04, bz - 0.05)), C("#2a2a2a")); b.add(beamBetween(V(bx + 0.6, by, bz - 0.15), V(bx + 0.55, by + 0.45, bz - 0.2), 0.03), C("#2a2a2a")); b.add(new THREE.CylinderGeometry(0.035, 0.035, 0.22, 10).rotateZ(0.5).translate(bx + 0.5, by + 0.42, bz - 0.15), C("#3a3a3a"));
  for (let k = 0; k < 5; k++) b.add(new THREE.CylinderGeometry(0.018, 0.018, 0.14, 8).translate(bx - 0.7 + 0.06 * k, by + 0.07, bz - 0.2), lam("vial" + (k % 3), () => ({ color: ["#e0a040", "#a0c8d8", "#c86a4a"][k % 3], transparent: true, opacity: 0.8 })));
  b.add(new THREE.PlaneGeometry(0.42, 0.56).rotateX(-Math.PI / 2).translate(REPORT[0], REPORT[1], REPORT[2]), lam("reportM", () => ({ map: sheetTex("report", [["FIELD MUSEUM", 100, "bold 56px Arial, sans-serif"], ["ISOTOPE STUDY", 170, "bold 50px Arial, sans-serif"], ["PATTERSON'S CLAIM:", 330, "bold 58px Arial, sans-serif"], ["135", 500, "bold 170px Arial, sans-serif"], ["LIONS' BONES + FUR:", 680, "bold 58px Arial, sans-serif"]], "#f6f4ee") })));
  b.add(new THREE.PlaneGeometry(0.2, 0.14).rotateX(-Math.PI / 2).translate(bx - 0.3, by + 0.005, bz + 0.1), lam("dishM", () => ({ color: "#dfe8ea", transparent: true, opacity: 0.7 })));
  const h = handMesh(); h.visible = false; s.root.add(h); s.dyn.hand = h;
};
export const BUILD: Record<SetId, (s: SetBuild) => void> = { camp, rail, study, lab };

// ---------------- dynamic objects per shot ----------------
const T0s = (id: number) => SHOTS[id - 1].a / FPS;
/** the door drop (narration s) */
export const DOOR_T = () => A(7, "crashed") - 0.15;
/** the bar blown off */
export const BAR_T = () => A(10, "blew") - 0.05;
export const POSE: Partial<Record<SetId, (s: SetBuild, t: number, id: number) => void>> = {
  camp: (s, t, id) => {
    // door: raised (y 1.9) until DOOR_T in the trap-night shots; the hook (s1-3) and after: down
    const dt = DOOR_T(), u = clamp01((t - dt) / 0.18), bounce = u >= 1 ? 0.06 * Math.exp(-(t - dt - 0.18) * 9) * Math.abs(Math.sin((t - dt - 0.18) * 30)) : 0;
    const down = id <= 3 || id > 16 || (id === 16 && t >= dt);
    s.dyn.door.position.y = id === 16 ? 1.9 * (1 - u * u) + bounce : down ? 0 : 1.9;
    // the blown-off bar: in the door until BAR_T, then spins away; after that it lies in the grass
    const bar = s.dyn.bar, bt = BAR_T(), v = t - bt;
    bar.visible = id < 22 || (id === 22 && v < 0.75);
    if (id < 22 || v < 0) { bar.position.set(2.16, s.dyn.door.position.y + 1.08, 0); bar.rotation.set(0, 0, 0); }
    else { const k = Math.min(v, 0.75); bar.position.set(2.16 + 3.2 * k, 1.08 + 2.6 * k - 6 * k * k, 1.2 * k); bar.rotation.set(5 * k, 2 * k, 9 * k); }
    s.dyn.lamp.rotation.z = 0.12 * Math.sin(t * 3.1) * (id <= 3 || (id >= 17 && id <= 23) ? 1 : 0.3);
  },
  rail: (s, t, id) => {
    // the train: rolls in on s9 and brakes just short of the men lying on the rails; leaves on s10
    const tn = s.dyn.train, t9 = T0s(9), t10 = T0s(10);
    let x = -12;
    if (id < 9 || id > 10) x = -300;
    else if (id === 9) x = -12 - 14 * (1 - smooth((t - t9 + 0.2) / 1.4));
    else if (id === 10) x = -12 + 6 * smooth((t - t10 - 0.9) / 2.5) ** 1.5;
    tn.position.set(x, 0.33, 0);
  },
  study: (s, t, id) => {
    const h = s.dyn.hand; h.visible = id === 34;
    if (id === 34) { const w = Math.sin((t - T0s(34)) * 9); h.position.set(LEDGER[0] + 0.12 + 0.04 * w, 0.86, LEDGER[2] + 0.12); h.rotation.set(0, 2.4, -0.6); h.scale.setScalar(0.5); }
  },
  lab: (s, t, id) => {
    const h = s.dyn.hand; h.visible = id === 36;
    if (id === 36) { const w = Math.sin((t - T0s(36)) * 2.5); h.position.set(BENCH[0] - 0.05 + 0.03 * w, BENCH[1] + 0.1 + 0.03 * w, BENCH[2] + 0.05); h.rotation.set(0, 2.5, -0.4); h.scale.setScalar(0.55); }
  },
};

// ---------------- 2D cards ----------------
const sweat = (c: Ctx, p: V3, sz = 1) => { const u = (c.t * 1.4) % 1; card(c, "drop", 200, 300, (pen) => { pen.poly([[100, 30], [150, 190], [100, 260], [50, 190]], "#9ad4f4", 10); pen.ell(85, 170, 12, 22, "#e8f6ff", 0); }, [p[0], p[1] - 0.12 * u * sz, p[2]], 0.08 * sz, 0.12 * sz); };
const glow = (c: Ctx, p: V3, w: number, a = 1) => card(c, "glow" + q(a, 4), 256, 256, (pen) => { const g = pen.g, gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, `rgba(255,214,140,${0.55 * a})`); gr.addColorStop(1, "rgba(255,200,120,0)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); }, p, w, w, { glow: 1 });
/** a lion with its feet at (x, y, z); mirror = facing screen-left */
const lion = (c: Ctx, i: number, x: number, z: number, o: LionOpts, scale = 1.35, mirror = false, y = 0) => {
  const k = `lion${i}${o.mode}${o.eye}${q(o.phase ?? 0, 12)}${q(o.roar ?? 0, 4)}${mirror ? "m" : ""}`;
  beast(c, k, (p) => { const g = p.g; g.save(); g.translate(300, 975); g.scale(0.82, 0.82); g.translate(-330, -975); lionSide(p, o); g.restore(); }, x, z, scale, mirror, y, y < 0.05);
};
const goat = (c: Ctx, x: number, z: number, t: number) => beast(c, `goat${q((t * 0.7) % 1, 6)}`, (p) => {
  const ch = Math.sin(t * 4.4) * 6;
  for (const lx of [230, 260, 380, 410]) { p.stroke([[lx, 830], [lx, 965]], 30, INK); p.stroke([[lx, 830], [lx, 962]], 16, "#f0ece0"); }
  p.ell(320, 790, 120, 70, "#f0ece0", 10);
  p.ell(470, 700 + ch, 54, 44, "#f0ece0", 10); p.poly([[455, 660 + ch], [430, 600 + ch], [470, 650 + ch]], "#8a7a68", 7); p.poly([[440, 700 + ch], [400, 690 + ch], [430, 720 + ch]], "#e8dccc", 6);
  p.dot(490, 690 + ch, 6); p.stroke([[510, 735 + ch], [505, 765 + ch]], 6, "#e8dccc"); p.stroke([[200, 760], [170, 730]], 12, INK);
}, x, z, 0.7);
const muzzleF = (c: Ctx, p: V3, w: number, rot: number, key: number) => card(c, `muz${key}`, 320, 200, (pen) => fxMuzzle(pen, key), p, w, w * 0.62, { rot, glow: 1 });
const smoke = (c: Ctx, at0: number, p: V3, size = 0.6, life = 1.6, col = [215, 212, 222]) => { const u = (c.t - at0) / life; if (u < 0 || u >= 1) return; const k = q(u, 16); card(c, `smk${k}${col[0]}`, 300, 300, (pen) => fxSmoke(pen, k, col), [p[0] + 0.3 * u, p[1] + 0.6 * u, p[2]], size * (0.6 + u), size * (0.6 + u)); };
const steam = (c: Ctx, p: V3, size = 1.2, hz = 0.9) => { for (let i = 0; i < 3; i++) { const u = (c.t * hz + i / 3) % 1, k = q(u, 16); card(c, `smkS${k}`, 300, 300, (pen) => fxSmoke(pen, k, [236, 236, 240]), [p[0] - 0.8 * u, p[1] + 1.6 * u, p[2]], size * (0.5 + u), size * (0.5 + u)); } };
const owl = (c: Ctx, p: V3, w: number, flap: number, mirror = false) => card(c, `owl${q(flap % 1, 8)}${mirror}`, 400, 300, (pen) => { if (mirror) { pen.g.translate(400, 0); pen.g.scale(-1, 1); } fxOwl(pen, flap); }, p, w, w * 0.75);
const owlSit = (c: Ctx, p: V3, w: number, blink: boolean) => card(c, `owlS${blink}`, 300, 360, (pen) => {
  pen.ell(150, 230, 95, 110, "#a88460", 10); pen.ell(150, 260, 60, 70, "#e8d4b0", 0);
  pen.poly([[90, 100], [100, 50], [125, 95]], "#a88460", 7); pen.poly([[175, 95], [200, 50], [210, 100]], "#a88460", 7);
  for (const x of [115, 185]) { pen.ell(x, 160, 30, 30, "#fff6dc", 6); if (blink) pen.arc(x, 162, 22, 8, 20, 160, 6); else pen.dot(x, 160, 10); }
  pen.poly([[142, 185], [158, 185], [150, 210]], "#e0a030", 4);
  for (const x of [125, 175]) pen.stroke([[x, 335], [x - 10, 352], [x, 352], [x + 10, 352]], 6, "#e0a030");
}, p, w, w * 1.2);
const impact = (c: Ctx, at0: number, p: V3, w: number) => { const u = (c.t - at0) / 0.35; if (u < 0 || u >= 1) return; const k = q(u, 10); card(c, `burst${k}`, 600, 600, (pen) => fxBurst(pen, k), p, w, w, { glow: 1 }); };
const stamp35 = (c: Ctx, at0: number, p: V3, w: number) => { if (!after(c.t, at0)) return; const k = pop(c.t, at0); card(c, "s35", 600, 400, (pen) => { pen.g.save(); pen.g.translate(300, 200); pen.g.rotate(-0.08); pen.g.strokeStyle = "#c0282a"; pen.g.lineWidth = 22; pen.g.beginPath(); pen.g.ellipse(0, 0, 250, 160, 0, 0, 6.3); pen.g.stroke(); pen.g.fillStyle = "#c0282a"; pen.g.font = "bold 230px Arial, sans-serif"; pen.g.textAlign = "center"; pen.g.fillText("35", 0, 80); pen.g.restore(); }, p, w * k, (w * 2 / 3) * k, { flat: true }); };
const strike = (c: Ctx, at0: number, p: V3, w: number) => { if (!after(c.t, at0)) return; const u = clamp01((c.t - at0 + LEAD) / 0.25); card(c, `strk${q(u, 8)}`, 600, 200, (pen) => { pen.g.strokeStyle = "#c0282a"; pen.g.lineWidth = 26; pen.g.lineCap = "round"; pen.g.beginPath(); pen.g.moveTo(40, 150); pen.g.lineTo(40 + 520 * u, 150 - 100 * u); pen.g.stroke(); }, p, w, w / 3, { flat: true }); };

// ---------------- cast ----------------
const SEPOY = (v: number, rifle = true): Outfit => ({ jacket: v ? "#a8946a" : "#b09c70", pants: "#8a7a58", boots: "#2a1e16", hat: "turban", hatCol: v ? "#e8dcc0" : "#c8a868", belt: "#5a3a20", buttons: "#c8a848", skin: SKINS[3], moustache: "#2a1e16", rifle } as Outfit);
const WORKER = (v: number): Outfit => ({ jacket: ["#efe6d0", "#d8c8a8", "#e8dcc8", "#c8b898"][v % 4], pants: ["#efe6d0", "#d0c4a8", "#b8a888"][v % 3], boots: "#5a3a22", hat: v % 3 === 2 ? "hair" : "turban", hair: "#1e1612", hatCol: ["#e8dcc0", "#c84a2a", "#e0a030", "#f0ece0", "#3a6a9a"][v % 5], skin: SKINS[3 - (v % 2)], moustache: v % 2 ? "#2a1e16" : undefined } as Outfit);
const PAT: Outfit = { jacket: "#b8a272", pants: "#8a7a58", boots: "#3a2416", hat: "pith", hatCol: "#ece2c8", belt: "#5a3a20", buttons: "#8a6a3a", skin: SKINS[0], moustache: "#6a4a2a" } as Outfit;
const PATI: Outfit = { ...PAT, hat: "hair", hair: "#6a4a2a", jacket: "#5a4a3a" } as Outfit;
const WHI: Outfit = { jacket: "#c8b890", pants: "#7a6a4e", boots: "#3a2416", hat: "pith", hatCol: "#e0d6bc", belt: "#5a3a20", buttons: "#8a6a3a", skin: SKINS[1] } as Outfit;
const SCI: Outfit = { jacket: "#f4f2ec", pants: "#4a4a52", boots: "#2a2a2a", hat: "hair", hair: "#5a3a2a", buttons: "#c8c8c8", skin: SKINS[2] } as Outfit;
const who = (c: Ctx, i: number, o: Outfit, key: string, p: V3, fo: FrontOpts & Act = {}, scale = 1) => pose(c, i, o, key, p[0], p[2], { mode: "stand", expr: "neutral", look: 0, ...fo }, scale, p[1]);
const P = (x: FrontOpts["prop"]) => x;
const pat = (c: Ctx, p: V3, fo: FrontOpts & Act = {}, o = PAT) => who(c, 1, o, "pat", p, { expr: "smug", ...fo });
/** the two bait sepoys inside the trap */
const SEP: V3[] = [[-1.55, 0.26, -0.3], [-1.1, 0.26, 0.3]];
const sepoys = (c: Ctx, expr: [FrontOpts["expr"], FrontOpts["expr"]], shake = 0, prop: FrontOpts["prop"] = "rifleH", look = 0.5) =>
  SEP.forEach((p, i) => who(c, 3 + i, SEPOY(i), `sep${i}`, p, { expr: expr[i], look, prop, lean: shake * 0.03 * Math.sin(c.t * 37 + i * 2) }, 0.95));
/** the trapped lion in its room, facing the cross wall (screen-left) */
const trapped = (c: Ctx, o: LionOpts, x = -0.1) => lion(c, 0, x, -0.05, { mode: "rear", eye: "angry", ...o }, 1.15, true, 0.26);
const roarAt = (t: number, hz = 1.3) => 0.5 + 0.5 * Math.abs(Math.sin(t * hz * Math.PI));

// ---------------- staging ----------------
const L0 = (c: Ctx) => c.t;
export const STAGE: Record<number, StageFn> = {
  // 1 Two soldiers sat locked in a cage as lion bait,   (night, the trap: lion rearing at the bars, two sepoys pressed to the back)
  1: (c) => { trapped(c, { phase: c.t * 1.6, roar: roarAt(c.t) }); sepoys(c, ["shock", "nervous"], 1); glow(c, [-1.35, 2.0, 0.25], 1.6); sweat(c, [-1.0, 1.75, 0.45]); },
  // 2 while a man-eating lion threw itself   (close on the cross wall: claws through the bars)
  2: (c) => { trapped(c, { phase: c.t * 2.2, roar: roarAt(c.t, 1.8) }, -0.1); sepoys(c, ["shock", "shock"], 1); glow(c, [-1.35, 2.0, 0.25], 1.6); },
  // 3 at the bars beside them.   (the two sepoys' faces, rifles shaking)
  3: (c) => { trapped(c, { phase: c.t * 2, roar: roarAt(c.t) }, -0.1); sepoys(c, ["nervous", "shock"], 1.5); sweat(c, [-1.4, 1.72, -0.12]); sweat(c, [-0.96, 1.75, 0.48]); glow(c, [-1.35, 2.0, 0.25], 1.6); },
  // 4 This was Kenya, eighteen ninety-eight,   (white flash -> day: the railhead, workers laying track)
  4: (c) => { for (let i = 0; i < 8; i++) who(c, 10 + i, WORKER(i), `w${i}`, [RAILEND - 12 + 2.6 * i, 0, (i % 2 ? 1.9 : -1.9)], { mode: i % 3 ? "stand" : "stroll", phase: c.t + i, expr: "neutral", look: 0.3 * Math.sin(i), prop: i % 3 === 0 ? P(["hammer", Math.abs(Math.sin(c.t * 4 + i))] as FrontOpts["prop"]) : i % 3 === 1 ? P("crate") : null }); },
  // 5 and two lions were eating the men building Britain's railway.   (two lions in the tall grass, watching the workers)
  5: (c) => { lion(c, 1, LIONG[0], LIONG[2], { mode: "crouch", eye: "smug", phase: 0.1 }, 1.3); lion(c, 2, LIONG[0] + 1.9, LIONG[2] + 0.6, { mode: "crouch", eye: c.t > A(1, "eating") ? "smug" : "stare", phase: 0.6 }, 1.3); for (let i = 0; i < 6; i++) who(c, 10 + i, WORKER(i), `w${i}`, [-6 + 3 * i, 0, -1.9], { expr: "neutral", look: 0.2, prop: i % 2 ? P(["hammer", Math.abs(Math.sin(c.t * 4 + i))] as FrontOpts["prop"]) : null }); },
  // 6 They crept into camp at night,   (night: a lion slinks between the tents)
  6: (c) => { const u = c.t - T0s(6); lion(c, 1, -6 + 1.1 * u, -7.5, { mode: "crouch", eye: "smug", phase: u * 0.8 }, 1.3); glow(c, [3.8, 0.3, -12.6], 2.2); glow(c, [-4.2, 0.3, -12.6], 2.2); },
  // 7 and dragged workers out of their tents.   (a tent shakes; a worker grabs the doorway, his feet sliding; lion tail outside)
  7: (c) => { const u = c.t - T0s(7); who(c, 10, WORKER(1), "w1", [-1.0 + 1.6 + 0.25 * smooth(u / 1.2), 0, -10.6], { expr: "shock", look: -0.6, prop: P("handsUp"), lean: 0.25 + 0.05 * Math.sin(c.t * 20) }); lion(c, 1, 1.8 + 0.5 * smooth(u / 1.2), -9.4, { mode: "crouch", eye: "angry", phase: 0.3 + 0.2 * Math.sin(c.t * 6) }, 1.3); },
  // 8 So hundreds of workers lay down on the tracks,   (day: a row of workers lying across the rails)
  8: (c) => { for (let i = 0; i < 7; i++) who(c, 10 + i, WORKER(i), `l${i}`, [-1.4 + 1.7 * i, 0.35, -0.7], { expr: i % 3 ? "stern" : "nervous", look: 0, lean: 1.5 }); for (let i = 0; i < 8; i++) who(c, 20 + i, WORKER(i + 3), `s${i}`, [-3 + 1.5 * i, 0, -3.2 - 0.6 * (i % 2)], { expr: "stern", look: 0.2, prop: i % 4 === 1 ? P("point") : null }); },
  // 9 stopped a train,   (the engine brakes, steam hissing, the driver aghast)
  9: (c) => { const x = -12 - 14 * (1 - smooth((c.t - T0s(9) + 0.2) / 1.4)); steam(c, [x + 3.4, 4.2, 0], 1.6); for (let i = 0; i < 6; i++) who(c, 10 + i, WORKER(i), `l${i}`, [-1.4 + 1.7 * i, 0.35, -0.7], { expr: i % 2 ? "shock" : "stern", look: 0, lean: 1.5 }); who(c, 30, { ...WORKER(5), hat: "cap", cap: "#2a2a3a" } as Outfit, "drv", [x - 1.5, 1.0, 1.25], { expr: "shock", look: 0.6 }, 0.9); },
  // 10 and fled.   (workers clamber into the wagons; the train pulls away)
  10: (c) => { const x = -12 + 6 * smooth((c.t - T0s(10) - 0.9) / 2.5) ** 1.5; steam(c, [x + 3.4, 4.2, 0], 1.6); for (let i = 0; i < 9; i++) who(c, 10 + i, WORKER(i), `f${i}`, [x - 7.6 - 5.3 * Math.floor(i / 3) + 1.3 * (i % 3), 1.0, 0.3 * ((i % 2) - 0.5)], { expr: i % 2 ? "shock" : "nervous", look: 0.5, prop: i % 3 === 1 ? P("handsUp") : null, dy: 0.05 * Math.abs(Math.sin(c.t * 7 + i)) }, 0.9); },
  // 11 The railway stopped completely.   (the empty railhead: a dropped hammer on an unfinished rail, dust)
  11: (c) => { smoke(c, T0s(11) + 0.2, [RAILEND - 3, 0.4, 3], 1.4, 2.6, [214, 190, 150]); },
  // 12 The engineer in charge, John Patterson,   (Patterson, pith helmet, hands on hips by the trap's timbers)
  12: (c) => { pat(c, [TRD[0] - 3.4, 0, TRD[2] + 1.6], { expr: c.t > A(5, "john") ? "smug" : "neutral", look: 0.3, prop: c.t > A(5, "john") - 0.2 ? P("point") : null }); },
  // 13 built a trap out of railway sleepers and rails.   (the finished trap; Patterson hammers a rail, two workers carry a sleeper)
  13: (c) => { pat(c, [TRD[0] + 0.4, 0, TRD[2] + 1.5], { expr: "smug", look: -0.3, prop: P(["hammer", Math.abs(Math.sin(c.t * 5))] as FrontOpts["prop"]) }); for (let i = 0; i < 2; i++) who(c, 10 + i, WORKER(i), `c${i}`, [TRD[0] - 3.6 + 1.0 * i, 0, TRD[2] + 2.2], { mode: "stroll", phase: c.t, expr: "pained", look: 0.4, prop: P("crate") }); },
  // 14 One side for the lion.   (Patterson points into the empty lion room, door raised)
  14: (c) => { pat(c, [TRD[0] + 3.2, 0, TRD[2] + 1.3], { expr: "smug", look: -0.6, prop: P("point") }); },
  // 15 The other side, behind iron bars, for the bait.   (two sepoys trudge into the bait room, unhappy; Patterson thumbs-up)
  15: (c) => { const u = smooth((c.t - T0s(15) - 0.2) / 1.6); for (let i = 0; i < 2; i++) who(c, 3 + i, SEPOY(i), `sep${i}`, [TRD[0] - 2.8 + 1.2 * u + 0.45 * i, 0, TRD[2] + 1.6 - 1.2 * u + 0.6 * i], { mode: "stroll", phase: c.t * 0.8 + i, expr: c.t > A(6, "bait") ? "pained" : "nervous", look: 0.3 }, 0.95); pat(c, [TRD[0] + 1.0, 0, TRD[2] + 2.2], { expr: "smile_closed", look: -0.4, prop: c.t > A(6, "bait") - 0.2 ? P("salute") : null }); },
  // 16 One night, the door crashed down.   (night: the rail door drops into its groove, dust)
  16: (c) => { const dt = DOOR_T(); puff(c, dt + 0.17, [2.3, 0.2, 0.5], 1.1, 0.6); puff(c, dt + 0.19, [2.2, 0.2, -0.4], 0.9, 0.6); glow(c, [-1.35, 2.0, 0.25], 1.6); if (c.t > dt - 0.1) lion(c, 0, 1.1, -0.1, { mode: "walk", eye: "shock", phase: 0.2 }, 1.15, true, 0.26); },
  // 17 A lion was inside.   (wide: the lion rears and roars at the cross wall; the sepoys behind it, rifles up)
  17: (c) => { trapped(c, { phase: c.t * 1.6, roar: roarAt(c.t) }); sepoys(c, ["shock", "shock"], 1); glow(c, [-1.35, 2.0, 0.25], 1.6); },
  // 18 The two soldiers were so terrified,   (the sepoys frozen, rifles upright, sweat)
  18: (c) => { trapped(c, { phase: c.t * 2, roar: roarAt(c.t, 1.6) }, -0.1); sepoys(c, ["shock", "shock"], 2.2); sweat(c, [-1.42, 1.72, -0.12]); sweat(c, [-0.96, 1.75, 0.48]); glow(c, [-1.35, 2.0, 0.25], 1.6); },
  // 19 they forgot to shoot.   (the lion stops roaring and stares at them; they stare back; nobody fires)
  19: (c) => { trapped(c, { phase: 0.2, roar: 0, eye: "stare" }, -0.05); sepoys(c, ["dazed", "dazed"], 0.4); glow(c, [-1.35, 2.0, 0.25], 1.6); },
  // 20 When they finally did, they fired over twenty shots   (muzzle flashes everywhere, smoke)
  20: (c) => { const f0 = A(9, "fired") - 0.1; trapped(c, { phase: c.t * 2.5, roar: roarAt(c.t, 2), eye: "shock" }); sepoys(c, ["shock", "stern"], 2); glow(c, [-1.35, 2.0, 0.25], 1.6); if (c.t > f0) { const k = Math.floor((c.t - f0) * 12); if (k % 2 === 0) for (let i = 0; i < 2; i++) muzzleF(c, [-0.6 + 0.3 * hh(k, i), 1.2 + 0.6 * hh(k, i + 3), SEP[i][2] + 0.2], 0.6, -0.8 + 1.6 * hh(k, i + 7), k % 4); for (let j = 0; j < 4; j++) smoke(c, f0 + 0.3 * j, [-0.9 + 0.2 * j, 1.5, 0.3], 0.7, 1.4); } },
  // 21 at point blank range.   (Patterson + Whitehead duck behind the sleeper pile, bullets whizzing past)
  21: (c) => { const u = c.t - T0s(21); pat(c, [CRIB[0] - 0.4, 0, CRIB[2] - 0.6], { expr: "shock", look: 0.6, dy: -0.35 - 0.1 * smooth(u / 0.3), prop: P("handsUp") }); who(c, 2, WHI, "whi", [CRIB[0] + 0.5, 0, CRIB[2] - 0.55], { expr: "pained", look: 0.5, dy: -0.4, prop: P("handsUp") }); const k = Math.floor(u * 10); if (k % 3 !== 2) for (let j = 0; j < 2; j++) card(c, `trc${j}`, 400, 60, (pen) => { pen.g.fillStyle = "#fff2b0"; pen.g.fillRect(0, 22, 400, 16); }, [CRIB[0] - 1.5 + 3.4 * ((u * 3 + j * 0.5) % 1), 1.7 + 0.4 * j, CRIB[2] - 0.2], 0.9, 0.12, { glow: 1, rot: 0.05 }); },
  // 22 They hit the door, blew off one of its bars,   (close on the door: a rail spins away)
  22: (c) => { const bt = BAR_T(); impact(c, bt, [2.2, 1.1, 0.3], 1.2); smoke(c, bt + 0.05, [2.3, 1.1, 0.4], 0.8, 1.6); trapped(c, { phase: c.t * 2, roar: roarAt(c.t), eye: "shock" }, 1.25); },
  // 23 and the lion walked out.   (outside the trap: the lion strolls out through the gap, unbothered; sepoys gape)
  23: (c) => { const u = c.t - T0s(23); lion(c, 0, 2.5 + 0.7 * u, 0.4 + 0.25 * u, { mode: "walk", eye: "smug", phase: u * 0.9 }, 1.15); sepoys(c, ["dazed", "shock"], 0, "rifleH", 0.6); glow(c, [-1.35, 2.0, 0.25], 1.6); },
  // 24 So Patterson climbed a twelve foot platform and waited himself.   (the rickety platform; Patterson on the plank with his rifle; the goat below)
  24: (c) => { pat(c, [PLAT[0], 3.8, PLAT[2] + 0.1], { mode: "sit", expr: "stern", look: 0.4, prop: P("rifleH") }); goat(c, GOAT[0], GOAT[2], c.t); },
  // 25 The lion ignored the bait,   (the lion pads past the goat without a glance; the goat stares)
  25: (c) => { const u = c.t - T0s(25); goat(c, GOAT[0], GOAT[2], c.t); lion(c, 1, GOAT[0] + 1.6 - 0.9 * u, GOAT[2] + 0.9, { mode: "walk", eye: "blink", phase: u * 0.8 }, 1.3, true); },
  // 26 and stalked Patterson instead,   (low: the lion circles the poles, looking up)
  26: (c) => { const u = c.t - T0s(26), a = 1.4 + 0.35 * u; lion(c, 1, PLAT[0] + 2.1 * Math.cos(a), PLAT[2] + 1.6 * Math.sin(a), { mode: "crouch", eye: "smug", phase: u * 0.7 }, 1.3, true); pat(c, [PLAT[0], 3.8, PLAT[2] + 0.1], { mode: "sit", expr: "nervous", look: 0.0, prop: P("rifleH") }); },
  // 27 for two hours.   (Patterson on the plank, sweating, eyes darting)
  27: (c) => { pat(c, [PLAT[0], 3.8, PLAT[2] + 0.1], { mode: "sit", expr: "nervous", look: 0.6 * Math.sin(c.t * 1.4), prop: P("rifleH") }); sweat(c, [PLAT[0] + 0.2, 5.25, PLAT[2] + 0.3], 1.4); },
  // 28 At midnight, something slammed into the back of his head.   (an owl swoops out of the dark into his helmet)
  28: (c) => { const ti = A(13, "slammed") - 0.05, u = clamp01((c.t - ti + 0.8) / 0.8); pat(c, [PLAT[0], 3.8, PLAT[2] + 0.1], { mode: "sit", expr: c.t > ti ? "shock" : "stern", look: -0.3, prop: P("rifleH"), lean: c.t > ti ? 0.25 * Math.exp(-(c.t - ti) * 3) : 0 }); if (c.t < ti + 0.1) owl(c, [PLAT[0] - 3.2 + 3.0 * u, 5.6 - 0.5 * u, PLAT[2] + 0.2], 0.55, c.t * 5); else owl(c, [PLAT[0] - 0.2 - 1.5 * (c.t - ti), 5.3 + 1.2 * (c.t - ti), PLAT[2] + 0.2], 0.55, c.t * 6, true); impact(c, ti, [PLAT[0] - 0.15, 5.25, PLAT[2] + 0.3], 0.9); },
  // 29 (slammed)   (close: Patterson nearly falls off the plank, helmet askew)
  29: (c) => { pat(c, [PLAT[0], 3.8, PLAT[2] + 0.1], { mode: "sit", expr: "shock", look: -0.5, prop: P("handsUp"), lean: 0.12 * Math.sin(c.t * 14) * Math.exp(-(c.t - T0s(29)) * 2) }); sweat(c, [PLAT[0] + 0.2, 5.25, PLAT[2] + 0.3], 1.4); },
  // 30 It was an owl.   (the owl sits on the plank beside him, blinks; Patterson stares)
  30: (c) => { pat(c, [PLAT[0] - 0.2, 3.8, PLAT[2] + 0.1], { mode: "sit", expr: "dazed", look: 0.5, prop: P("rifleH") }); owlSit(c, [PLAT[0] + 0.42, 4.02, PLAT[2] + 0.25], 0.36, Math.floor(c.t * 1.2) % 3 === 2); },
  // 31 Patterson survived, shot both lions,   (from the platform: two shots, the lion below drops)
  31: (c) => { const f1 = A(15, "shot") - 0.1, f2 = A(15, "lions") - 0.05; pat(c, [PLAT[0], 3.8, PLAT[2] + 0.1], { mode: "sit", expr: "stern", look: 0.4, prop: P("rifleH") }); for (const f of [f1, f2]) { if (c.t > f && c.t < f + 0.12) muzzleF(c, [PLAT[0] + 0.7, 4.6, PLAT[2] + 0.4], 0.6, 0.5, 1); smoke(c, f + 0.05, [PLAT[0] + 0.8, 4.6, PLAT[2] + 0.4], 0.6, 1.4); } lion(c, 1, PLAT[0] + 2.5, PLAT[2] + 1.0, { mode: "crouch", eye: c.t > f1 ? "blink" : "smug", phase: 0.3 }, 1.3, true); },
  // 32 and turned them into rugs.   (his bungalow: the lion-skin rug on the floor; Patterson stands on it with his tea)
  32: (c) => { pat(c, [RUG[0] - 0.9, 0, RUG[2] - 0.3], { expr: "smug", look: 0.3, prop: P("tea") }, PATI); },
  // 33 He claimed they had eaten a hundred and thirty-five people.   (Patterson holds up his book, very sure)
  33: (c) => { pat(c, [LEDGER[0] - 0.8, 0, LEDGER[2] + 0.4], { expr: c.t > A(16, "hundred") ? "smug" : "neutral", look: 0.3, prop: P("book") }, PATI); },
  // 34 (hundred and thirty-five)   (the ledger close-up: MEN EATEN BY LIONS: 135; the hand taps it)
  34: () => {},
  // 35 A century later, scientists tested the lions' bones and fur.   (the museum: the two stuffed lions in a glass case; a scientist with a magnifier)
  35: (c) => { lion(c, 3, CASE[0] - 0.8, CASE[2], { mode: "stand", eye: "stare", phase: 0 }, 1.1, false, 0.52); lion(c, 4, CASE[0] + 0.9, CASE[2] + 0.1, { mode: "stand", eye: "stare", phase: 0.3 }, 1.1, true, 0.52); who(c, 5, SCI, "sci", [CASE[0] + 1.7, 0, CASE[2] + 1.7], { expr: "neutral", look: -0.6, prop: P("book") }); },
  // 36 (bones and fur)   (close-up: a tuft of fur and a bone chip in a dish, the hand with a vial)
  36: (c) => { card(c, "tuft", 300, 200, (pen) => { for (let k = 0; k < 40; k++) { const a = -1.2 + 2.4 * hh(k, 1); pen.stroke([[150, 160], [150 + 120 * Math.sin(a), 160 - 100 * Math.cos(a) * (0.6 + 0.4 * hh(k, 2))]], 6, k % 2 ? "#c88e4a" : "#a06a36"); } pen.ell(80, 170, 40, 18, "#f0e8d8", 6); }, [BENCH[0] - 0.3, BENCH[1] + 0.05, BENCH[2] + 0.1], 0.2, 0.133); },
  // 37 Their count was thirty-five.   (the report: Patterson's 135 struck through; a red circled 35 stamps on)
  37: (c) => { strike(c, A(18, "count") - 0.1, [REPORT[0], REPORT[1] + 0.004, REPORT[2] - 0.01], 0.26); stamp35(c, A(18, "thirty"), [REPORT[0], REPORT[1] + 0.006, REPORT[2] + 0.2], 0.28); },
  // 38 (silence)   (the stuffed lion behind the glass; one eye opens, smug)
  38: (c) => { lion(c, 3, CASE[0] - 0.8, CASE[2], { mode: "stand", eye: c.t > T0s(38) + 0.35 ? "smug" : "stare", phase: 0 }, 1.1, false, 0.52); lion(c, 4, CASE[0] + 0.9, CASE[2] + 0.1, { mode: "stand", eye: "stare", phase: 0.3 }, 1.1, true, 0.52); },
};
void L0; void sweat; void steam; void W_; void plankTable; void stool; void strawTex; void glassMat;
void fxPuff; void fxConfetti; void fxBanner; void fxScore; void fxWord; void lidAt; void tier; void person; void fxSay; void fxThink; void fxPlane; void fxX; void fxCal; void fxDoc; void palm; void rrect; void txt; void TOTAL; void VfxRig; void battle; void forestAir; void featherBurst; void flag; void waveFlags; void word; void banner; void stay; void sayB; void ramp; void confetti; void jolt; void plasterTex; void blockTex; void boardsTex; void bearSide; void dogSide; void atN; void fxZ; void fxNote; void fxHeartFx; void fxQuestion; void cloudHD; void NOINK; void sub; void hop; void tentG; void lineEnd; void LS; void stone; void water; void fortWall; void MAT; void block; void ship; void crate; void tent; void lineStart;
export type { BearOpts, DogOpts };
