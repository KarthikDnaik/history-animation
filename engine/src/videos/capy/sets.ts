// Places and cast of "The Tsavo man-eaters" (two maneless lions vs the Uganda Railway, 1898; 9:16 short, house style).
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
// RIVER (Venezuelan llanos, day / golden): grass bank at z >= -1.6, the river from z -1.6 to -16 (water plane at y 0.03),
// moriche palms, the mission chapel CHAPEL on the near bank to the left, the market stall STALL to the right.
export const CHAPEL: V3 = [-9, 0, -0.5], STALL: V3 = [7.5, 0, 2.5], WATERZ = -1.6;
const llTex = () => savTex("ll", "#8e9a56");
const LL = () => lam("llM", () => ({ map: rep(llTex(), 10, 10) }));
const signTex = () => ctex("chigSign", 1024, 320, (g) => {
  g.fillStyle = "#e8d8b0"; g.fillRect(0, 0, 1024, 320); g.strokeStyle = "#7a2a1a"; g.lineWidth = 16; g.strokeRect(10, 10, 1004, 300);
  g.fillStyle = "#8a2a1a"; g.textAlign = "center"; g.font = "bold 150px Georgia, serif"; g.fillText("CHIGÜIRE", 512, 190);
  g.font = "bold 70px Georgia, serif"; g.fillStyle = "#2a2018"; g.fillText("SEMANA SANTA", 512, 280);
});
const chapel = (b: Batch, x: number, z: number) => {
  const Wh = lam("adobeM", () => ({ map: rep(plasterTex("adobe", "#efe6d4", "120,100,70"), 2, 2) })), Rf = lam("roofM", () => ({ color: "#b8563a" }));
  b.add(boxGeo(V(x - 2.2, 0, z - 3), V(x + 2.2, 3.2, z + 1.5)), Wh);
  b.add(new THREE.CylinderGeometry(0.01, 3.3, 1.4, 4, 1).rotateY(Math.PI / 4).scale(1, 1, 1.4).translate(x, 3.9, z - 0.75), Rf);
  b.add(boxGeo(V(x + 1.0, 0, z + 0.6), V(x + 2.4, 5.2, z + 1.9)), Wh); // bell tower
  b.add(new THREE.ConeGeometry(1.05, 1.0, 4).rotateY(Math.PI / 4).translate(x + 1.7, 5.7, z + 1.25), Rf);
  b.add(boxGeo(V(x + 1.66, 6.1, z + 1.21), V(x + 1.74, 6.8, z + 1.29)), C("#3a2a1a")); b.add(boxGeo(V(x + 1.5, 6.5, z + 1.21), V(x + 1.9, 6.58, z + 1.29)), C("#3a2a1a"));
  b.add(boxGeo(V(x - 0.5, 0, z + 1.5), V(x + 0.3, 1.9, z + 1.55)), W_("chDoor", "#6a3e22"));
  b.add(boxGeo(V(x + 1.4, 3.8, z + 1.9), V(x + 2.0, 4.6, z + 1.95)), C("#2a2018"));
};
const stall = (b: Batch, x: number, z: number) => {
  const Wd = W_("stallW", "#6a4426");
  for (const dx of [-1.4, 1.4]) for (const dz of [-0.6, 0.6]) b.add(boxGeo(V(x + dx - 0.05, 0, z + dz - 0.05), V(x + dx + 0.05, 2.3, z + dz + 0.05)), Wd);
  b.add(new THREE.BoxGeometry(3.2, 0.06, 1.6).rotateX(0.12).translate(x, 2.35, z), lam("awnM", () => ({ color: "#c8a050" })));
  b.add(boxGeo(V(x - 1.45, 0.8, z - 0.55), V(x + 1.45, 0.88, z + 0.6)), Wd);
  b.add(boxGeo(V(x - 1.45, 1.9, z + 0.55), V(x + 1.45, 1.95, z + 0.6)), Wd);
  for (let k = 0; k < 11; k++) { const xx = x - 1.3 + 0.26 * k, L = 0.5 + 0.25 * hh(k, 3); b.add(new THREE.BoxGeometry(0.14, L, 0.03).translate(xx, 1.9 - L / 2, z + 0.57), lam("jerky" + (k % 3), () => ({ color: ["#7a3a22", "#8a4a2a", "#6a3018"][k % 3] }))); }
  for (let k = 0; k < 4; k++) b.add(new THREE.BoxGeometry(0.5, 0.08, 0.3).translate(x - 0.9 + 0.6 * k, 0.92, z + 0.1 * (k % 2)), lam("saltM", () => ({ color: "#e8e0d0" })));
  b.add(new THREE.PlaneGeometry(1.6, 0.5).translate(x, 2.15, z + 0.66), lam("signM", () => ({ map: signTex() })));
};
const river = (s: SetBuild) => {
  const { b } = s;
  b.add(plane(-400, 400, WATERZ, 300, 1, 0), LL());
  b.add(plane(-400, 400, -40, WATERZ + 0.4, 1, 0.03), lam("riverM", () => ({ map: rep(water(), 40, 20), color: "#8ab8a8" })));
  b.add(plane(-400, 400, -400, -40, 1, 0), LL());
  b.add(boxGeo(V(-400, -0.2, WATERZ - 0.05), V(400, 0.06, WATERZ + 0.25)), lam("mudM", () => ({ color: "#6a5236" })));
  chapel(b, CHAPEL[0], CHAPEL[2]);
  stall(b, STALL[0], STALL[2]);
  for (const [x, z, h, k] of [[-4.5, -0.5, 8, 1], [4.6, -0.6, 9, 2], [-14, 2, 9, 3], [14, -0.2, 8.5, 4], [-6, -44, 9, 5], [3, -46, 10, 6], [12, -43, 8, 7], [-18, -45, 9, 8], [22, -48, 10, 9], [-26, 4, 9, 10]] as number[][]) palm(b, x, z, h, k);
  for (let k = 0; k < 80; k++) { const x = -30 + 60 * hh(k, 1), z = -0.8 + 14 * hh(k, 2); if (Math.abs(x) < 3.2 && z < 5) continue; if (Math.hypot(x - STALL[0], z - STALL[2]) < 2.5 || Math.hypot(x - CHAPEL[0], z - CHAPEL[2]) < 3.5) continue; grass(b, x, z, 0.6 + 0.5 * hh(k, 3), k); }
  for (let k = 0; k < 30; k++) grass(b, -40 + 80 * hh(k, 7), -42 + 4 * hh(k, 8), 0.9, k + 200);
  hills(b, 0, -160, 240, 18, 16, 3, lam("hillLl", () => ({ color: "#8a9a72" })));
};
// MISSION (refectory, warm indoor): whitewashed plaster, the long table TABLE (top y 0.78), a wall cross, a doorway on the
// right where Humboldt stands, the letter LETTER on the table.
export const TABLE: V3 = [0, 0.78, -0.7], LETTER: V3 = [1.05, 0.79, -0.45];
const letterTex = () => sheetTex("letter", [["AD ROMAM", 140, "bold 70px Georgia, serif"], ["IS THE", 360, "bold 110px Georgia, serif"], ["CAPYBARA", 500, "bold 120px Georgia, serif"], ["A FISH?", 650, "bold 130px Georgia, serif"], ["— the monks of Venezuela", 860, "italic 48px Georgia, serif"]]);
const mission = (s: SetBuild) => {
  const { b } = s;
  room2(b, { key: "mis", paper: ["#ece2cc", "#e2d6bc", "#d8cab0"], wood: "#5a3a22", trim: "#c8b088", floor: ["#9a6a44", "#8a5a3a", "#a87850", "#7e5034"], art: [] } as Parameters<typeof room2>[1], -3, 6, 3.6, [[-2.4, 1.2]], [1.2, 2.8]);
  grime(b, -6, 6, -2.69, 3.6); b.add(new THREE.PlaneGeometry(13, 12).rotateX(Math.PI / 2).translate(0, 3.6, 3), C("#6a4a30"));
  for (let k = 0; k < 5; k++) b.add(boxGeo(V(-6, 3.3, -3 + 2.2 * k), V(6, 3.5, -2.8 + 2.2 * k)), W_("beamM", "#4a2e1a"));
  plankTable(b, TABLE[0], TABLE[2], 3.4, 0.9, 0.78);
  for (let k = 0; k < 4; k++) { stool(b, -1.2 + 0.8 * k, TABLE[2] - 0.75); }
  const X = W_("crossM", "#4a2e1a"); b.add(boxGeo(V(-0.07, 1.6, -2.66), V(0.07, 2.8, -2.6)), X); b.add(boxGeo(V(-0.4, 2.3, -2.66), V(0.4, 2.42, -2.6)), X);
  for (const x of [-1.2, -0.5, 0.2]) { b.add(new THREE.CylinderGeometry(0.16, 0.13, 0.03, 18).translate(x, 0.795, TABLE[2] + 0.15), C("#d8ccb0")); }
  for (const x of [-0.7, -0.2]) b.add(new THREE.SphereGeometry(0.1, 12, 8).scale(1.4, 0.7, 1).translate(x, 0.84, TABLE[2] - 0.1), C("#c8904a"));
  b.add(new THREE.CylinderGeometry(0.06, 0.05, 0.14, 10).translate(-1.5, 0.85, TABLE[2]), C("#6a7a8a"));
  lantern(b, -1.55, 0.78, TABLE[2] - 0.25); lantern(b, 1.6, 0.78, TABLE[2] - 0.3);
  b.add(new THREE.PlaneGeometry(0.42, 0.56).rotateX(-Math.PI / 2).rotateZ(-0.15).translate(LETTER[0], LETTER[1], LETTER[2]), lam("letterM", () => ({ map: letterTex() })));
  b.add(boxGeo(V(5.98, 0, -0.2), V(6.0, 2.4, 1.4)), C("#f6e0a8")); // bright doorway on the right wall
  const h = handMesh(); h.visible = false; s.root.add(h); s.dyn.hand = h;
};
// ROME (a cardinal's study; also the 2010 archbishop's office): red damask walls, bookcase, the desk DESK (top y 0.78) with
// the petition DOC (capybara sketch, until shot 33) or the alligator letter GDOC (from shot 33).
export const DESK: V3 = [0.4, 0.78, -1.0], DOC: V3 = [0.35, 0.79, -0.85];
const docTex = () => ctex("capyDoc", 768, 1024, (g, r) => {
  g.fillStyle = "#efe2c0"; g.fillRect(0, 0, 768, 1024);
  for (let i = 0; i < 18; i++) blot(g, r() * 768, r() * 1024, U2(r, 30, 140), "150,120,80", 0.09);
  g.fillStyle = "#2a2018"; g.textAlign = "center"; g.font = "bold 66px Georgia, serif"; g.fillText("PETITIO", 384, 110); g.font = "italic 44px Georgia, serif"; g.fillText("from the monks of Venezuela", 384, 170);
  // a clumsy ink sketch of a capybara
  g.strokeStyle = "#2a2018"; g.lineWidth = 9; g.lineCap = "round";
  g.beginPath(); g.ellipse(360, 470, 200, 110, 0, 0, 6.3); g.stroke(); g.beginPath(); g.ellipse(580, 400, 95, 70, 0.1, 0, 6.3); g.stroke();
  for (const x of [240, 300, 430, 480]) { g.beginPath(); g.moveTo(x, 565); g.lineTo(x, 640); g.stroke(); }
  g.beginPath(); g.arc(600, 380, 10, 0, 6.3); g.fill(); g.beginPath(); g.arc(540, 330, 18, 0, 6.3); g.stroke();
  for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(80 + 160 * k, 700); g.quadraticCurveTo(120 + 160 * k, 680, 160 + 160 * k, 700); g.stroke(); }
  g.font = "bold 74px Georgia, serif"; g.fillText("PISCIS?", 384, 820); g.font = "italic 40px Georgia, serif"; g.fillText("(it swims. it has webbed feet.)", 384, 900);
});
const gdocTex = () => sheetTex("gator", [["ARCHDIOCESE OF NEW ORLEANS", 110, "bold 46px Georgia, serif"], ["2010", 200, "bold 60px Georgia, serif"], ["...THE ALLIGATOR", 400, "bold 74px Georgia, serif"], ["IS CONSIDERED", 520, "bold 74px Georgia, serif"], ["IN THE", 640, "bold 74px Georgia, serif"], ["FISH FAMILY.", 780, "bold 96px Georgia, serif"]], "#f4f0e6");
const rome = (s: SetBuild) => {
  const { b } = s;
  room2(b, { key: "rom", paper: ["#8a2a2a", "#7e2424", "#9a3030"], wood: "#3a2414", trim: "#d8b860", floor: ["#9a7a5a", "#8a6a4a", "#aa8a66", "#7e5e40"], art: [-2.2, 2.4] } as Parameters<typeof room2>[1], -3, 6, 3.8, [[2.6, 1.3]], [1.0, 3.0]);
  grime(b, -6, 6, -2.69, 3.8); b.add(new THREE.PlaneGeometry(13, 12).rotateX(Math.PI / 2).translate(0, 3.8, 3), C("#5a2a20"));
  bookcase(b, -2.4, -2.55, 1.8, 2.6, "#3a2414");
  table2(b, DESK[0], DESK[2], 1.6, 0.85, 0.78, "#4a2a14", "#6a1a1a", false);
  chair(b, DESK[0], DESK[2] - 0.75, 0, "#3a2414", "#8a1a22");
  lantern(b, DESK[0] - 0.6, 0.78, DESK[2] - 0.2);
  b.add(new THREE.CylinderGeometry(0.05, 0.06, 0.1, 10).translate(DESK[0] + 0.6, 0.83, DESK[2] - 0.15), C("#2a2a3a")); // inkwell
  const mk = (tex: () => THREE.Texture, key: string) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.56).rotateX(-Math.PI / 2).rotateZ(0.08), new THREE.MeshLambertMaterial({ map: tex() })); m.position.set(DOC[0], DOC[1], DOC[2]); s.root.add(m); s.dyn[key] = m; };
  mk(docTex, "doc"); mk(gdocTex, "gdoc");
  const h = handMesh(); h.visible = false; s.root.add(h); s.dyn.hand = h;
};
export const BUILD: Record<SetId, (s: SetBuild) => void> = { river, mission, rome };

// ---------------- dynamic objects per shot ----------------
const T0s = (id: number) => SHOTS[id - 1].a / FPS;
export const POSE: Partial<Record<SetId, (s: SetBuild, t: number, id: number) => void>> = {
  rome: (s, _t, id) => { s.dyn.doc.visible = id < 33; s.dyn.gdoc.visible = id >= 33; },
};

// ---------------- 2D cards ----------------
const sweat = (c: Ctx, p: V3, sz = 1) => { const u = (c.t * 1.4) % 1; card(c, "drop", 200, 300, (pen) => { pen.poly([[100, 30], [150, 190], [100, 260], [50, 190]], "#9ad4f4", 10); pen.ell(85, 170, 12, 22, "#e8f6ff", 0); }, [p[0], p[1] - 0.12 * u * sz, p[2]], 0.08 * sz, 0.12 * sz); };
const glow = (c: Ctx, p: V3, w: number, a = 1) => card(c, "glow" + q(a, 4), 256, 256, (pen) => { const g = pen.g, gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, `rgba(255,214,140,${0.55 * a})`); gr.addColorStop(1, "rgba(255,200,120,0)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); }, p, w, w, { glow: 1 });
/** a capybara with its feet at (x, y, z); mirror = facing screen-left */
const capy = (c: Ctx, i: number, x: number, z: number, o: CapyOpts, scale = 1.0, mirror = false, y = 0) => {
  const k = `capy${i}${o.mode}${o.eye}${q(o.phase ?? 0, 12)}${q(o.chew ?? 0, 6)}${o.bird ? "b" : ""}${o.teeth ? "t" : ""}${mirror ? "m" : ""}`;
  beast(c, k, (p) => { const g = p.g; g.save(); g.translate(300, 975); g.scale(0.78, 0.78); g.translate(-330, -975); capySide(p, o); g.restore(); }, x, z, scale, mirror, y, y > -0.05 && o.mode !== "swim");
};
const beaver = (c: Ctx, x: number, z: number, eye: "dot" | "smug" | "happy", scale = 0.8) => beast(c, `beav${eye}${q(c.t % 1, 8)}`, (p) => beaverSide(p, c.t, eye), x, z, scale);
const gator = (c: Ctx, x: number, z: number, grin: number, eye: "dot" | "smug" | "happy", scale = 1.3, y = -0.04) => beast(c, `gat${eye}${q(grin, 6)}${q(c.t % 1, 8)}`, (p) => { p.g.save(); p.g.translate(300, 975); p.g.scale(0.72, 0.72); p.g.translate(-400, -975); gatorSide(p, c.t, grin, eye); p.g.restore(); }, x, z, scale, false, y, false);
const impact = (c: Ctx, at0: number, p: V3, w: number) => { const u = (c.t - at0) / 0.35; if (u < 0 || u >= 1) return; const k = q(u, 10); card(c, `burst${k}`, 600, 600, (pen) => fxBurst(pen, k), p, w, w, { glow: 1 }); };
/** a red rubber-stamp mark that pops on at at0 */
const stampMark = (c: Ctx, at0: number, text: string, p: V3, w: number, rot = -0.1) => { if (!after(c.t, at0)) return; const k = pop(c.t, at0); card(c, "stmp" + text, 600, 400, (pen) => { const g = pen.g; g.save(); g.translate(300, 200); g.rotate(rot); g.strokeStyle = "#c0282a"; g.lineWidth = 22; g.strokeRect(-260, -140, 520, 280); g.fillStyle = "#c0282a"; g.font = "bold 170px Arial, sans-serif"; g.textAlign = "center"; g.fillText(text, 0, 62); g.restore(); }, p, w * k, (w * 2 / 3) * k, { flat: true }); };
const thinkCapy = (c: Ctx, p: V3, w: number) => card(c, `thinkC${q(c.t % 1, 6)}`, 600, 520, (pen) => {
  for (const [x, y, r] of [[60, 500, 18], [110, 450, 30]] as number[][]) pen.ell(x, y, r, r, "#ffffff", 6);
  pen.ell(330, 230, 250, 190, "#ffffff", 10);
  const g = pen.g; g.save(); g.translate(330, 330); g.scale(0.42, 0.42); g.translate(-330, -975); capySide(pen, { mode: "stand", eye: "happy", phase: c.t }); g.restore();
  for (const [x, y] of [[180, 120], [470, 110]]) { pen.stroke([[x, y], [x + 10, y - 40]], 8, "#e8a040"); }
}, p, w, w * 0.87);
const xMark = (c: Ctx, at0: number, p: V3, w: number) => stay(c, at0, "xm", 300, 300, (pen) => { pen.stroke([[50, 50], [250, 250]], 64, INK); pen.stroke([[250, 50], [50, 250]], 64, INK); pen.stroke([[50, 50], [250, 250]], 40, "#e8423a"); pen.stroke([[250, 50], [50, 250]], 40, "#e8423a"); }, p, w, w);
const ham = (c: Ctx, p: V3, w: number) => card(c, "ham", 600, 360, (pen) => fxHam(pen), p, w, w * 0.6);
const fishJump = (c: Ctx, at0: number, p: V3, w: number) => { const u = (c.t - at0) / 1.0; if (u < 0 || u > 1) return; card(c, `fishj${q(u, 12)}`, 300, 200, (pen) => { pen.g.translate(150, 100); pen.g.rotate(-0.9 + 1.8 * u); pen.g.translate(-150, -100); pen.ell(140, 100, 90, 42, "#9ab8c8", 8); pen.poly([[50, 100], [10, 60], [10, 140]], "#7a98a8", 7); pen.dot(200, 92, 7); pen.arc(170, 100, 16, 26, 240, 300, 5); }, [p[0] + 0.6 * u, p[1] + 0.9 * Math.sin(Math.PI * u), p[2]], w, w * 0.67); };
const ques = (c: Ctx, at0: number, p: V3, w: number) => stay(c, at0, "ques", 300, 400, (pen) => { pen.g.fillStyle = "#ffd23a"; pen.g.strokeStyle = INK; pen.g.lineWidth = 16; pen.g.font = "bold 330px Arial, sans-serif"; pen.g.textAlign = "center"; pen.g.strokeText("?", 150, 330); pen.g.fillText("?", 150, 330); }, p, w, w * 1.33);
const fishCard = (c: Ctx, p: V3, w: number) => card(c, "fishCard", 400, 300, (pen) => { pen.poly([[20, 20], [380, 30], [370, 280], [30, 270]], "#efe2c0", 8); pen.g.save(); pen.g.translate(200, 150); pen.g.rotate(-0.12); pen.g.strokeStyle = "#c0282a"; pen.g.lineWidth = 14; pen.g.strokeRect(-150, -80, 300, 160); pen.g.fillStyle = "#c0282a"; pen.g.font = "bold 110px Arial, sans-serif"; pen.g.textAlign = "center"; pen.g.fillText("FISH", 0, 40); pen.g.restore(); }, p, w, w * 0.75);

// ---------------- cast ----------------
const MONK = (v: number): Outfit => ({ jacket: ["#6b4a30", "#5e4028", "#73523a"][v % 3], pants: "#5e4028", boots: "#3a2416", hat: "hair", hair: ["#3a2a1e", "#6a5a4a", "#2a1e16"][v % 3], belt: "#d8c8a0", skin: SKINS[v % 4], moustache: v % 3 === 2 ? "#5a4a3a" : undefined } as Outfit);
const CARD: Outfit = { jacket: "#b3202a", pants: "#b3202a", boots: "#2a1e16", hat: "cap", cap: "#b3202a", buttons: "#e8c45a", belt: "#c0303a", skin: SKINS[1], build: "stout" } as Outfit;
const HUM: Outfit = { jacket: "#4a5a6a", pants: "#c8b890", boots: "#3a2416", hat: "tophat", hatCol: "#2a2a2a", belt: "#5a3a20", buttons: "#c8a848", skin: SKINS[0], hair: "#6a4a2a" } as Outfit;
const ARCH: Outfit = { jacket: "#24222a", pants: "#24222a", boots: "#1a1a1a", hat: "cap", cap: "#7a2a7a", buttons: "#9a3a9a", skin: SKINS[1], belt: "#7a2a7a" } as Outfit;
const who = (c: Ctx, i: number, o: Outfit, key: string, p: V3, fo: FrontOpts & Act = {}, scale = 1) => pose(c, i, o, key, p[0], p[2], { mode: "stand", expr: "neutral", look: 0, ...fo }, scale, p[1]);
const P = (x: FrontOpts["prop"]) => x;
const monk = (c: Ctx, v: number, p: V3, fo: FrontOpts & Act = {}) => who(c, 10 + v, MONK(v), `mk${v}`, p, fo);
const card0 = (c: Ctx, fo: FrontOpts & Act = {}) => who(c, 1, CARD, "card", [DESK[0], 0, DESK[2] - 0.55], { expr: "stern", look: 0, ...fo }, 1.05);
const arch = (c: Ctx, fo: FrontOpts & Act = {}) => who(c, 2, ARCH, "arch", [DESK[0], 0, DESK[2] - 0.55], { expr: "neutral", look: 0, ...fo });
const hum = (c: Ctx, p: V3, fo: FrontOpts & Act = {}) => who(c, 3, HUM, "hum", p, { expr: "awe", look: -0.3, prop: P("book"), ...fo });
/** the stamp comes down at at0: a hop of the arm (dy) and the impact */
const slam = (t: number, at0: number) => { const u = t - at0 + LEAD; return u < -0.25 ? 0.1 : u < 0 ? 0.1 + 0.4 * (u + 0.25) : 0.0; };

// ---------------- staging ----------------
const HOOK_STAMP = 0.42;   // first slam, under the first word
export const STAGE: Record<number, StageFn> = {
  // 1 The Church declared   (Rome: the cardinal slams the stamp down on the petition; impact)
  1: (c) => { card0(c, { expr: c.t > HOOK_STAMP ? "smug" : "stern", prop: P("stamp"), dy: -slam(c.t, HOOK_STAMP) * 0.1, look: 0.1 }); impact(c, HOOK_STAMP, [DOC[0], DOC[1] + 0.12, DOC[2] + 0.1], 0.9); stampMark(c, HOOK_STAMP, "FISH", [DOC[0], DOC[1] + 0.01, DOC[2]], 0.32); glow(c, [DESK[0] - 0.6, 1.1, DESK[2] - 0.1], 1.4); },
  // 2 a giant rodent a fish.   (close: the petition with the capybara sketch; the FISH stamp re-pops on "fish")
  2: (c) => { stampMark(c, 0, "FISH", [DOC[0], DOC[1] + 0.01, DOC[2]], 0.32); },
  // 3 Not a whale. Not a seal.   (white flash -> the river; a capybara floats, chill)
  3: (c) => { capy(c, 0, 0.6, -3.2, { mode: "swim", eye: "dot", phase: c.t * 0.4 }, 1.1, false, -0.14); capy(c, 1, -2.6, -5.5, { mode: "swim", eye: "blink", phase: c.t * 0.4 + 0.5 }, 1.0, true, -0.14); },
  // 4 A capybara.   (close on its face, chewing slowly)
  4: (c) => { capy(c, 0, 0.6, -3.2, { mode: "swim", eye: "dot", phase: c.t * 0.4, chew: c.t * 1.3 }, 1.1, false, -0.14); },
  // 5 Sixty kilos of fur,   (on the bank, full body, side-on)
  5: (c) => { capy(c, 0, 0, 0.6, { mode: "stand", eye: "dot", phase: c.t * 0.3, chew: c.t }, 1.25); },
  // 6 buck teeth,   (close on the head: teeth)
  6: (c) => { capy(c, 0, 0, 0.6, { mode: "stand", eye: "smug", phase: c.t * 0.3, teeth: true }, 1.25); },
  // 7 and absolutely no gills.   (a fish leaps out of the river; the capybara turns to stare)
  7: (c) => { const ti = T0s(7) + 0.25; fishJump(c, ti, [1.6, 0.2, -2.4], 0.5); capy(c, 0, 0, 0.6, { mode: "stand", eye: c.t > ti + 0.3 ? "shock" : "dot", phase: c.t * 0.3 }, 1.25); },
  // 8 It happened in Venezuela,   (the river, the chapel; two monks walk the bank)
  8: (c) => { const u = c.t - T0s(8); for (let v = 0; v < 2; v++) monk(c, v, [-6.6 + 0.5 * u + 0.9 * v, 0, 2.4 + 0.5 * v], { mode: "stroll", phase: c.t * 0.9 + v * 0.5, expr: "neutral", look: 0.4 }); capy(c, 0, 1.8, -3.4, { mode: "swim", eye: "dot", phase: c.t * 0.4 }, 1.1, false, -0.14); },
  // 9 where Catholic monks had a problem.   (the two monks stop, worried)
  9: (c) => { for (let v = 0; v < 2; v++) monk(c, v, [-5.4 + 0.9 * v, 0, 2.4 + 0.5 * v], { expr: v ? "nervous" : "pained", look: 0.3 - 0.6 * v }); sweat(c, [-5.3, 1.85, 2.6]); },
  // 10 For forty days of Lent, they were not allowed   (refectory: monks with bread and beans, glum)
  10: (c) => { for (let v = 0; v < 3; v++) monk(c, v, [-1.0 + 1.0 * v, 0, TABLE[2] - 0.75], { expr: v === 1 ? "sad" : "pained", look: 0.2 * (v - 1), prop: v === 0 ? P("loaf") : null }); glow(c, [-1.55, 1.0, TABLE[2] - 0.2], 1.2); glow(c, [1.6, 1.0, TABLE[2] - 0.2], 1.2); },
  // 11 to eat meat.   (close: a roast ham on the table, a red X slams over it)
  11: (c) => { ham(c, [0.2, 0.92, TABLE[2] + 0.12], 0.6); xMark(c, A(4, "meat") - 0.05, [0.2, 0.98, TABLE[2] + 0.2], 0.42); },
  // 12 And they really, really liked   (a monk dreams of capybara: thought bubble)
  12: (c) => { monk(c, 2, [0.2, 0, TABLE[2] - 0.75], { expr: "awe", look: -0.2, prop: P("loaf") }); thinkCapy(c, [0.95, 2.3, TABLE[2] - 0.6], 1.0); },
  // 13 eating capybara.   (the monk licks his lips)
  13: (c) => { monk(c, 2, [0.2, 0, TABLE[2] - 0.75], { expr: "lick", look: 0.1 }); thinkCapy(c, [0.95, 2.3, TABLE[2] - 0.6], 1.0); },
  // 14 So they took a long,   (the river bank: three monks crouch, staring at a capybara)
  14: (c) => { for (let v = 0; v < 3; v++) monk(c, v, [-1.6 + 0.75 * v, 0, 1.6 + 0.3 * (v % 2)], { expr: "stern", look: 0.5, lean: 0.12, dy: -0.15 }); capy(c, 0, 1.4, 0.4, { mode: "stand", eye: "dot", phase: c.t * 0.3 }, 1.1, true); },
  // 15 hard look at it.   (the capybara stares back, blinks)
  15: (c) => { capy(c, 0, 1.4, 0.4, { mode: "stand", eye: Math.floor((c.t - T0s(15)) * 1.6) % 3 === 1 ? "blink" : "dot", phase: c.t * 0.3 }, 1.1, true); },
  // 16 It swims.   (it paddles across; a monk points)
  16: (c) => { const u = c.t - T0s(16); capy(c, 0, -0.6 + 0.35 * u, -2.8, { mode: "swim", eye: "happy", phase: c.t * 1.2 }, 1.1, false, -0.14); monk(c, 0, [-2.2, 0, 1.0], { expr: "awe", look: 0.4, prop: P("point") }); },
  // 17 It has webbed feet.   (close: a webbed foot pressed in the mud)
  17: (c) => { card(c, "foot", 600, 400, (pen) => fxWebFoot(pen), [0.3, 0.03, 1.2], 0.7, 0.47, { flat: true }); },
  // 18 It spends all day in the river.   (three capybaras lounge in the water, a bird on one's head)
  18: (c) => { capy(c, 0, 0.3, -3.0, { mode: "swim", eye: "blink", phase: c.t * 0.3, bird: true }, 1.1, false, -0.14); capy(c, 1, -1.9, -4.2, { mode: "swim", eye: "dot", phase: c.t * 0.3 + 0.3 }, 1.0, true, -0.14); capy(c, 2, 2.4, -5.0, { mode: "swim", eye: "blink", phase: c.t * 0.3 + 0.6 }, 0.95, false, -0.14); },
  // 19 That, they decided,   (the monks nod, smug)
  19: (c) => { for (let v = 0; v < 3; v++) monk(c, v, [-1.2 + 0.85 * v, 0, 1.6 + 0.3 * (v % 2)], { expr: "smug", look: 0.3 * (v - 1), dy: 0.03 * Math.sin(c.t * 6 + v) }); },
  // 20 is basically a fish.   (a monk writes it down with a quill, very pleased)
  20: (c) => { monk(c, 1, [-0.3, 0, 1.6], { expr: "smile_closed", look: 0.2, prop: P("quill") }); capy(c, 0, 1.5, -2.9, { mode: "swim", eye: "dot", phase: c.t * 0.3 }, 1.0, true, -0.14); },
  // 21 So they wrote to Rome   (the refectory: a monk writes the letter at the table)
  21: (c) => { monk(c, 1, [LETTER[0] - 0.1, 0, TABLE[2] - 0.75], { expr: "smile_closed", look: 0.2, prop: P("quill") }); monk(c, 0, [-0.6, 0, TABLE[2] - 0.75], { expr: "smug", look: 0.5 }); glow(c, [1.6, 1.0, TABLE[2] - 0.3], 1.2); },
  // 22 and asked.   (close: the letter IS THE CAPYBARA A FISH?)
  22: () => {},
  // 23 And the story goes that Rome,   (the cardinal reads the petition, puzzled)
  23: (c) => { card0(c, { expr: "dazed", look: 0.1, prop: P("leaflet") }); ques(c, T0s(23) + 0.4, [DESK[0] + 0.55, 2.25, DESK[2] - 0.5], 0.3); glow(c, [DESK[0] - 0.6, 1.1, DESK[2] - 0.1], 1.4); },
  // 24 which had never seen a capybara,   (close: the clumsy capybara sketch; the cardinal squints)
  24: (c) => { card0(c, { expr: "nervous", look: 0.0, prop: P("shrug") }); ques(c, T0s(24) + 0.2, [DESK[0] + 0.5, 2.2, DESK[2] - 0.5], 0.3); },
  // 25 said yes.   (the cardinal shrugs and stamps: YES)
  25: (c) => { const ti = A(10, "yes") - 0.05; card0(c, { expr: c.t > ti ? "smile_closed" : "neutral", prop: P("stamp"), look: 0.1 }); impact(c, ti, [DOC[0], DOC[1] + 0.12, DOC[2] + 0.1], 0.8); stampMark(c, ti, "YES", [DOC[0], DOC[1] + 0.012, DOC[2] + 0.05], 0.32, 0.08); glow(c, [DESK[0] - 0.6, 1.1, DESK[2] - 0.1], 1.4); },
  // 26 In eighteen hundred, the explorer Alexander von Humboldt   (Humboldt strides along the bank, notebook out)
  26: (c) => { const u = c.t - T0s(26); hum(c, [-3.6 + 0.6 * u, 0, 2.2], { mode: "stroll", phase: c.t * 0.9, expr: "awe", look: 0.5 }); capy(c, 0, 1.6, -3.0, { mode: "swim", eye: "dot", phase: c.t * 0.3 }, 1.0, false, -0.14); },
  // 27 found the monks eating capybara   (refectory: monks feasting on ham; Humboldt in the doorway, notebook)
  27: (c) => { ham(c, [0.0, 0.92, TABLE[2] + 0.1], 0.55); for (let v = 0; v < 3; v++) monk(c, v, [-1.1 + 1.0 * v, 0, TABLE[2] - 0.75], { expr: v === 1 ? "laugh" : "grin", look: 0.2 * (v - 1), prop: v === 2 ? P("loaf") : null, dy: 0.02 * Math.sin(c.t * 7 + v) }); hum(c, [2.6, 0, TABLE[2] + 1.3], { expr: "shock", look: -0.7 }); glow(c, [-1.55, 1.0, TABLE[2] - 0.2], 1.2); },
  // 28 ham all through Lent.   (close: the capybara ham on its platter)
  28: (c) => { ham(c, [0.0, 0.92, TABLE[2] + 0.1], 0.55); },
  // 29 Venezuelans still eat it every Easter,   (golden: the market stall, salted dried meat; a vendor and a shopper)
  29: (c) => { who(c, 20, { jacket: "#e8e0c8", pants: "#3a4a6a", boots: "#2a1e16", hat: "fedora", hatCol: "#c8b080", skin: SKINS[3] } as Outfit, "vend", [STALL[0] - 0.3, 0, STALL[2] - 0.2], { expr: "grin", look: 0.3, prop: P("point") }); who(c, 21, { jacket: "#d84a4a", pants: "#2a2a3a", boots: "#2a1e16", hat: "hair", hair: "#1e1612", skin: SKINS[2] } as Outfit, "shop", [STALL[0] + 1.1, 0, STALL[2] + 1.4], { expr: "smile", look: -0.4, prop: P("bills") }); },
  // 30 salted and dried, as fish.   (close: the CHIGUIRE sign, the hanging strips)
  30: () => {},
  // 31 And the capybara wasn't the only one.   (golden: the capybara on the bank looks at us, smug)
  31: (c) => { capy(c, 0, 0, 0.6, { mode: "sit", eye: "smug", phase: c.t * 0.3 }, 1.25); },
  // 32 In Canada, the beaver got the same deal.   (a beaver on the bank holding a FISH card, very pleased)
  32: (c) => { beaver(c, 0.2, 0.6, "happy", 0.95); fishCard(c, [0.62, 0.62, 0.75], 0.36); },
  // 33 Then, in twenty ten, someone asked the Archbishop of New Orleans   (an archbishop opens a letter at his desk)
  33: (c) => { arch(c, { expr: "neutral", prop: P("leaflet"), look: 0.1 }); glow(c, [DESK[0] - 0.6, 1.1, DESK[2] - 0.1], 1.4); },
  // 34 about alligator.   (golden: an alligator in the river, watching)
  34: (c) => { gator(c, 0.2, -2.8, 0, "dot"); },
  // 35 He wrote back that the alligator   (the archbishop writes with a quill)
  35: (c) => { arch(c, { expr: "stern", prop: P("quill"), look: 0.05 }); glow(c, [DESK[0] - 0.6, 1.1, DESK[2] - 0.1], 1.4); },
  // 36 is considered in the fish family.   (close: the letter)
  36: () => {},
  // 37 (family)   (golden: the alligator and the capybara side by side in the water; the alligator grins)
  37: (c) => { const u = clamp01((c.t - T0s(37)) / 0.5); gator(c, -0.7, -3.0, u, "happy"); capy(c, 0, 0.95, -2.7, { mode: "swim", eye: "smug", phase: c.t * 0.3 }, 1.0, true, -0.14); },
};
void sweat; void W_; void plankTable; void stool; void strawTex; void fxPuff; void fxConfetti; void fxBanner; void fxScore; void fxWord; void lidAt; void tier; void person; void fxSay; void fxThink; void fxPlane; void fxX; void fxCal; void fxDoc; void palm; void rrect; void txt; void TOTAL; void VfxRig; void battle; void forestAir; void featherBurst; void flag; void waveFlags; void word; void banner; void stay; void sayB; void ramp; void confetti; void jolt; void plasterTex; void blockTex; void boardsTex; void bearSide; void dogSide; void atN; void fxZ; void fxNote; void fxHeartFx; void fxQuestion; void cloudHD; void NOINK; void sub; void hop; void tentG; void lineEnd; void LS; void stone; void water; void fortWall; void MAT; void block; void ship; void crate; void tent; void lineStart;
void boma; void track; void trap; void trapDoor; void platform; void canvasTent; void loco; void wagon; void acacia; void I4; void grp; void SAV; void ballastTex; void SLEEPER; void RAIL; void IRON; void plaqueTex; void glassMat; void scrub; void light2D; void quad; void tri; void rng; void smooth; void lineEnd; void glow;
export type { BearOpts, DogOpts };
