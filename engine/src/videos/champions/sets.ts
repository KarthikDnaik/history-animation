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
// FIELD (the plain of Thyrea): golden dry grass, olive trees, a dirt road along x, hills. The fight happens around the
// origin; the boundary STONE sits at (3.2, 0, 3.0); the trophy TROPHY at (0, 0, -0.6) appears from shot 17;
// fallen shields + spears (dyn.fallen) for the aftermath shots.
export const STONE: V3 = [3.2, 0, 3.0], TROPHY: V3 = [0, 0, -0.6];
const FLD = () => lam("fldM", () => ({ map: rep(savTex("thy", "#b8a060"), 12, 12) }));
const BRONZE = () => lam("bronzeM", () => ({ color: "#c89048" }));
const olive = (b: Batch, x: number, z: number, h: number, seed: number) => {
  const r = rng(seed), Tk = lam("olTrunk", () => ({ color: "#5a4636" }));
  b.add(beamBetween(V(x, 0, z), V(x + 0.15 * h * (r() - 0.5), h * 0.45, z), 0.07 * h, 7), Tk);
  for (let k = 0; k < 5; k++) b.add(new THREE.SphereGeometry(1, 14, 10).scale(h * (0.26 + 0.1 * r()), h * (0.2 + 0.06 * r()), h * (0.26 + 0.1 * r())).translate(x + h * 0.32 * (r() - 0.5), h * (0.55 + 0.2 * r()), z + h * 0.3 * (r() - 0.5)), lam("olLeaf" + (k % 2), () => ({ color: k % 2 ? "#7a8a62" : "#66784e" })));
};
/** a hoplite shield lying on the ground (bronze disc), tilted */
const shieldFlat = (b: Batch, x: number, z: number, s: number, tilt: number, col: string) => {
  const m = new THREE.Matrix4().makeRotationX(-Math.PI / 2 + tilt).premultiply(new THREE.Matrix4().makeTranslation(x, 0.06 + 0.3 * Math.abs(Math.sin(tilt)) * s, z));
  b.add(new THREE.CylinderGeometry(0.45 * s, 0.45 * s, 0.06, 24).rotateX(Math.PI / 2), BRONZE(), m);
  b.add(new THREE.CylinderGeometry(0.38 * s, 0.38 * s, 0.07, 24).rotateX(Math.PI / 2), lam("sh" + col, () => ({ color: col })), m);
};
const spearFlat = (b: Batch, x: number, z: number, a: number, L = 2.4) => {
  b.add(beamBetween(V(x - Math.cos(a) * L / 2, 0.04, z - Math.sin(a) * L / 2), V(x + Math.cos(a) * L / 2, 0.06, z + Math.sin(a) * L / 2), 0.022, 6), lam("shaftM", () => ({ color: "#7a4e2a" })));
};
const trophy = (b: Batch, x: number, z: number) => {
  const Wd = W_("troph", "#6a4a2a");
  b.add(beamBetween(V(x, 0, z), V(x, 2.5, z), 0.05, 8), Wd);
  b.add(beamBetween(V(x - 0.75, 1.75, z), V(x + 0.75, 1.75, z), 0.04, 8), Wd);
  b.add(new THREE.SphereGeometry(0.2, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.6).translate(x, 2.25, z), BRONZE()); // helmet
  b.add(new THREE.BoxGeometry(0.5, 0.06, 0.3).translate(x, 2.48, z), lam("crestM", () => ({ color: "#2a2a34" })));
  b.add(new THREE.CylinderGeometry(0.24, 0.2, 0.6, 14).translate(x, 1.62, z + 0.02), BRONZE()); // cuirass
  for (const s of [-1, 1]) {
    b.add(new THREE.CylinderGeometry(0.4, 0.4, 0.05, 24).rotateX(Math.PI / 2).translate(x + s * 0.62, 1.55, z + 0.08), BRONZE());
    b.add(new THREE.CylinderGeometry(0.33, 0.33, 0.06, 24).rotateX(Math.PI / 2).translate(x + s * 0.62, 1.55, z + 0.09), lam("shArg", () => ({ color: "#3a5a9a" })));
  }
  for (const s of [-1, 1]) b.add(beamBetween(V(x + s * 0.2, 0, z + 0.3), V(x - s * 0.5, 2.6, z - 0.2), 0.02, 6), lam("shaftM", () => ({ color: "#7a4e2a" })));
};
const field = (s: SetBuild) => {
  const { b } = s;
  b.add(plane(-400, 400, -400, 300, 1, 0), FLD());
  b.add(plane(-60, 60, 7.2, 9.0, 1, 0.012), lam("roadM", () => ({ color: "#a88a62" })));
  hills(b, 0, -160, 240, 18, 16, 3, lam("hillThy", () => ({ color: "#9a9a72" })));
  hills(b, 0, -60, 90, 10, 6, 7, lam("hillThy2", () => ({ color: "#8a8a5e" })));
  for (const [x, z, h, k] of [[-7, -6, 4.2, 1], [6.5, -7, 4.8, 2], [-12, 1, 4.4, 3], [12, -1, 4.0, 4], [-3, -14, 4.6, 5], [4, -16, 5, 6], [-16, -10, 5, 7], [17, -12, 4.6, 8], [9, 9, 4.2, 9], [-9, 10, 4.0, 10]] as number[][]) olive(b, x, z, h, k);
  for (let k = 0; k < 90; k++) { const x = -26 + 52 * hh(k, 1), z = -16 + 30 * hh(k, 2); if (Math.abs(x) < 4 && Math.abs(z) < 4) continue; grass(b, x, z, 0.4 + 0.4 * hh(k, 3), k); }
  // the boundary stone (a weathered standing stone)
  b.add(new THREE.CylinderGeometry(0.3, 0.42, 1.2, 7).translate(STONE[0], 0.6, STONE[2]), lam("stoneM", () => ({ map: stone(), color: "#d8ccb4" })));
  b.add(new THREE.SphereGeometry(0.3, 8, 6).scale(1, 0.5, 1).translate(STONE[0], 1.2, STONE[2]), lam("stoneM", () => ({ map: stone(), color: "#d8ccb4" })));
  sub(s, "fallen", (fb) => {
    for (let k = 0; k < 26; k++) { const x = -5 + 10 * hh(k, 11), z = -3.5 + 7 * hh(k, 12); if (Math.hypot(x - TROPHY[0], z - TROPHY[2]) < 0.9) continue; shieldFlat(fb, x, z, 0.9, 0.3 * (hh(k, 13) - 0.5), k % 2 ? "#3a5a9a" : "#a8282a"); }
    for (let k = 0; k < 22; k++) spearFlat(fb, -5 + 10 * hh(k, 21), -3.5 + 7 * hh(k, 22), 6.28 * hh(k, 23));
  });
  sub(s, "trophy", (tb) => trophy(tb, TROPHY[0], TROPHY[2]));
  sub(s, "pile", (pb) => { for (let k = 0; k < 6; k++) shieldFlat(pb, 1.3 + 0.25 * hh(k, 31), -0.2 + 0.2 * hh(k, 32), 0.85, 0.5 * (hh(k, 33) - 0.5), "#3a5a9a"); });
};
// ARGOS (a street of whitewashed houses with tiled roofs and a small colonnade, torches at night): houses along z -3,
// the barber's stool at BARBER (0.6, 0, -0.2).
export const BARBER: V3 = [0.6, 0, -0.2];
const house = (b: Batch, x: number, z: number, w: number, h: number, seed: number) => {
  const Wh = lam("argWall" + (seed % 3), () => ({ map: rep(plasterTex("arg" + (seed % 3), ["#efe4cc", "#e8d8b8", "#f2e8d4"][seed % 3], "120,96,64"), 1, 1) }));
  b.add(boxGeo(V(x - w / 2, 0, z - 3), V(x + w / 2, h, z)), Wh);
  b.add(new THREE.CylinderGeometry(0.01, w * 0.75, 0.9, 4, 1).rotateY(Math.PI / 4).scale(1, 1, 3 / w).translate(x, h + 0.45, z - 1.5), lam("tileM", () => ({ color: "#b4583a" })));
  b.add(boxGeo(V(x - 0.4, 0, z), V(x + 0.4, 1.9, z + 0.04)), W_("argDoor" + (seed % 2), seed % 2 ? "#5a3a22" : "#3a4a6a"));
  b.add(boxGeo(V(x + w / 2 - 0.9, 1.4, z), V(x + w / 2 - 0.4, 1.9, z + 0.04)), C("#2a2018"));
};
const argos = (s: SetBuild) => {
  const { b } = s;
  b.add(plane(-200, 200, -200, 200, 1, 0), lam("pavM", () => ({ map: rep(stone(), 30, 30), color: "#cdb894" })));
  let x = -9; for (let k = 0; k < 8; k++) { const w = 2.4 + 0.9 * hh(k, 41); house(b, x + w / 2, -3, w, 2.6 + 0.9 * hh(k, 42), k); x += w + 0.05; }
  for (let k = 0; k < 5; k++) { const cx = -2.6 + 1.3 * k; b.add(new THREE.CylinderGeometry(0.16, 0.19, 2.6, 14).translate(cx, 1.3, -2.2), lam("colM", () => ({ color: "#ece2cc" }))); }
  b.add(boxGeo(V(-3.0, 2.6, -2.45), V(2.9, 2.85, -1.95)), lam("colM", () => ({ color: "#ece2cc" })));
  hills(b, 0, -160, 240, 18, 22, 5, lam("hillArg", () => ({ color: "#8e8a6a" })));
  for (const [tx, tz] of [[-3.4, -2.0], [3.3, -2.0]]) { b.add(beamBetween(V(tx, 0, tz), V(tx, 1.9, tz), 0.04, 6), W_("torchW", "#5a3a22")); b.add(new THREE.ConeGeometry(0.12, 0.3, 10).rotateX(Math.PI).translate(tx, 2.05, tz), lam("flameM", () => ({ color: "#ffc860", emissive: "#ff9a30", emissiveIntensity: 2.4 }))); }
  stool(b, BARBER[0], BARBER[2]);
  b.add(boxGeo(V(-1.6, 0, -1.4), V(-0.6, 0.8, -0.9)), W_("argTbl", "#7a5432"));
  b.add(new THREE.CylinderGeometry(0.16, 0.12, 0.32, 12).translate(-1.3, 0.96, -1.15), C("#b8643a")); // amphora-ish jug
};
export const BUILD: Record<SetId, (s: SetBuild) => void> = { field, argos };

// ---------------- dynamic objects per shot ----------------
const T0s = (id: number) => SHOTS[id - 1].a / FPS;
const AFTER = new Set([1, 9, 10, 11, 12, 13, 14, 16, 17, 18, 19, 20, 21, 22, 23, 24]);
export const POSE: Partial<Record<SetId, (s: SetBuild, t: number, id: number) => void>> = {
  field: (s, _t, id) => { s.dyn.fallen.visible = AFTER.has(id); s.dyn.trophy.visible = id >= 18 && id <= 24; s.dyn.pile.visible = id === 17; },
};

// ---------------- 2D cards ----------------
const sweat = (c: Ctx, p: V3, sz = 1) => { const u = (c.t * 1.4) % 1; card(c, "drop", 200, 300, (pen) => { pen.poly([[100, 30], [150, 190], [100, 260], [50, 190]], "#9ad4f4", 10); pen.ell(85, 170, 12, 22, "#e8f6ff", 0); }, [p[0], p[1] - 0.12 * u * sz, p[2]], 0.08 * sz, 0.12 * sz); };
const glow = (c: Ctx, p: V3, w: number, a = 1) => card(c, "glow" + q(a, 4), 256, 256, (pen) => { const g = pen.g, gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, `rgba(255,214,140,${0.55 * a})`); gr.addColorStop(1, "rgba(255,200,120,0)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); }, p, w, w, { glow: 1 });
const impact = (c: Ctx, at0: number, p: V3, w: number) => { const u = (c.t - at0) / 0.35; if (u < 0 || u >= 1) return; const k = q(u, 10); card(c, `burst${k}`, 600, 600, (pen) => fxBurst(pen, k), p, w, w, { glow: 1 }); };
const ques = (c: Ctx, at0: number, p: V3, w: number) => stay(c, at0, "ques", 300, 400, (pen) => { pen.g.fillStyle = "#ffd23a"; pen.g.strokeStyle = INK; pen.g.lineWidth = 16; pen.g.font = "bold 330px Arial, sans-serif"; pen.g.textAlign = "center"; pen.g.strokeText("?", 150, 330); pen.g.fillText("?", 150, 330); }, p, w, w * 1.33);
/** a hoplon: bronze rim, coloured face, Spartan lambda or Argive star */
const hoplonDraw = (pen: Pen, sp: boolean) => {
  pen.ell(200, 200, 190, 190, "#c89048", 12); pen.ell(200, 200, 150, 150, sp ? "#b02a2a" : "#3a5a9a", 8);
  const g = pen.g; g.save(); g.strokeStyle = "#f2e6c8"; g.lineWidth = 34; g.lineCap = "round"; g.lineJoin = "round";
  if (sp) { g.beginPath(); g.moveTo(120, 280); g.lineTo(200, 110); g.lineTo(280, 280); g.stroke(); }
  else { for (let k = 0; k < 4; k++) { const a = (k * Math.PI) / 4; g.beginPath(); g.moveTo(200 - 95 * Math.cos(a), 200 - 95 * Math.sin(a)); g.lineTo(200 + 95 * Math.cos(a), 200 + 95 * Math.sin(a)); g.stroke(); } }
  g.restore(); pen.ell(150, 140, 40, 22, "rgba(255,240,210,0.35)", 0);
};
const hoplon = (c: Ctx, sp: boolean, p: V3, w: number, flat = false) => card(c, sp ? "hopS" : "hopA", 400, 400, (pen) => hoplonDraw(pen, sp), p, w, w, flat ? { flat: true } : {});
const bannerHeld = (c: Ctx, at0: number, s: string, p: V3, w: number, col: string) => { if (!after(c.t, at0)) return; const k = pop(c.t, at0); card(c, `bh${s}${col}`, 1000, 240, (pen) => fxBanner(pen, s, col), [p[0], p[1] + 0.03 * Math.sin(c.t * 7 + p[0]), p[2]], w * k, 0.24 * w * k, { rot: 0.04 * Math.sin(c.t * 5 + p[0]) }); };
const dust = (c: Ctx, seed: number, x0: number, x1: number, z0: number, z1: number, n = 6, size = 1.1) => {
  for (let k = 0; k < n; k++) { const per = 0.9 + 0.4 * hh(k, seed); const u = ((c.t + hh(k, seed + 1) * per) % per) / per; const kk = q(u, 16); card(c, `puff${kk}`, 300, 300, (pen) => fxPuff(pen, kk), [x0 + (x1 - x0) * hh(k, seed + 2), 0.4 + 0.5 * u, z0 + (z1 - z0) * hh(k, seed + 3)], size * (0.6 + 0.6 * u), size * (0.6 + 0.6 * u)); }
};
const clash = (c: Ctx, seed: number, x0: number, x1: number, y: number, z: number, n = 3, w = 0.6) => {
  for (let k = 0; k < n; k++) { const per = 0.55 + 0.3 * hh(k, seed); const u = ((c.t + hh(k, seed + 4) * per) % per) / per; if (u > 0.4) continue; const kk = q(u / 0.4, 10); card(c, `burst${kk}`, 600, 600, (pen) => fxBurst(pen, kk), [x0 + (x1 - x0) * hh(Math.floor((c.t + hh(k, seed + 4) * per) / per) * 7 + k, seed + 5), y, z], w, w, { glow: 1 }); }
};
const hairFall = (c: Ctx, at0: number, p: V3) => { for (let k = 0; k < 6; k++) { const u = ((c.t - at0 + 0.25 * k) % 1.2) / 1.2; if (c.t < at0 + 0.25 * k - 0.3) continue; card(c, `lock${k % 3}`, 120, 160, (pen) => pen.stroke([[30, 20], [70, 70], [50, 140]], 14, "#2a1a12"), [p[0] + 0.25 * (hh(k, 51) - 0.5), p[1] - 0.9 * u, p[2] + 0.1], 0.08, 0.11, { rot: 3 * u + k }); } };
const steam = (c: Ctx, p: V3, w = 0.35) => { const u = (c.t * 1.6) % 1, kk = q(u, 12); card(c, `puff${kk}`, 300, 300, (pen) => fxPuff(pen, kk), [p[0], p[1] + 0.35 * u, p[2]], w * (0.6 + 0.6 * u), w * (0.6 + 0.6 * u)); };
const sparkle = (c: Ctx, p: V3, w: number) => { const u = (c.t * 1.3) % 1, kk = q(u, 10); card(c, `burst${kk}`, 600, 600, (pen) => fxBurst(pen, kk), p, w, w, { glow: 1 }); };

// ---------------- cast ----------------
const SPA = (v: number): Outfit => ({ jacket: ["#a8282a", "#9a2224", "#b4302e"][v % 3], pants: "#8a2224", boots: "#5a3a20", hat: "corinth", hatCol: "#c8302a", belt: "#c89048", skin: SKINS[v % 4], moustache: v % 3 === 1 ? "#3a2a1a" : undefined } as Outfit);
const ARG = (v: number): Outfit => ({ jacket: ["#3a5a9a", "#34528e", "#4462a4"][v % 3], pants: "#2e4a80", boots: "#5a3a20", hat: "corinth", hatCol: "#26262e", belt: "#c89048", skin: SKINS[(v + 1) % 4], moustache: v % 3 === 2 ? "#3a2a1a" : undefined } as Outfit);
const KING_S: Outfit = { ...SPA(1), hatCol: "#e8d8a8", build: "stout", moustache: "#2a1a12" } as Outfit;
const KING_A: Outfit = { ...ARG(2), hatCol: "#e8d8a8", build: "stout", moustache: "#6a5a4a" } as Outfit;
const LONG = (v: number): Outfit => ({ ...SPA(v), hat: "longhair", hair: ["#3a2414", "#5a3a1e", "#2a1a12"][v % 3] } as Outfit);
const BALD = (v: number): Outfit => ({ ...ARG(v), hat: null, jacket: ["#3a5a9a", "#c8b890", "#8a6a4a"][v % 3] } as Outfit);
const CIT = (v: number): Outfit => (v % 3 === 2
  ? { jacket: "#c86a4a", pants: "#c86a4a", boots: "#5a3a20", hat: "hair", hair: "#2a1a12", dress: "#c86a4a", skin: SKINS[v % 4] }
  : { jacket: ["#d8c8a0", "#8a9a6a", "#b8784a"][v % 3], pants: "#6a5a4a", boots: "#5a3a20", hat: "hair", hair: ["#2a1a12", "#5a4030", "#3a2a1a"][v % 3], skin: SKINS[(v + 2) % 4], moustache: v % 2 ? "#3a2a1a" : undefined }) as Outfit;
const who = (c: Ctx, i: number, o: Outfit, key: string, p: V3, fo: FrontOpts & Act = {}, scale = 1) => pose(c, i, o, key, p[0], p[2], { mode: "stand", expr: "neutral", look: 0, ...fo }, scale, p[1]);
const P = (x: FrontOpts["prop"]) => x;
/** a hoplite with his shield on the left arm (screen-left of the body) */
const hopl = (c: Ctx, sp: boolean, v: number, p: V3, fo: FrontOpts & Act = {}, shield = true, scale = 1) => {
  who(c, (sp ? 100 : 200) + v, sp ? SPA(v) : ARG(v), (sp ? "s" : "a") + (v % 6), p, { prop: P("spear"), ...fo }, scale);
  if (shield) hoplon(c, sp, [p[0] - 0.24 * scale, p[1] + 0.82 * scale + (fo.dy ?? 0), p[2] + 0.16], 0.62 * scale);
};
/** a fallen hoplite lying on his side */
const dead = (c: Ctx, sp: boolean, v: number, p: V3, dir = 1) => {
  const pl = person(c.cam, { i: 300 + v, o: sp ? SPA(v) : ARG(v), okey: (sp ? "ds" : "da") + (v % 4) } as Who, p[0], 0.2, p[2], { side: false, mirror: false }, { blink: 1, expr: "dazed", mode: "stand" }, {}, 0.95);
  pl.roll = dir * 1.5; c.out.places.push(pl);
};
const DEAD: [number, number, boolean][] = [[-3.6, -1.4, true], [-1.8, 0.8, false], [1.9, 0.5, true], [3.4, -1.6, false], [-0.9, -2.6, false], [2.6, -3.0, true], [-4.4, 1.4, false], [0.6, 1.9, true], [4.6, 0.9, false], [-2.6, -3.4, true]];
const fallen = (c: Ctx, n = 10) => DEAD.slice(0, n).forEach(([x, z, sp], k) => dead(c, sp, k, [x, 0, z], k % 2 ? 1 : -1));
const army = (c: Ctx, sp: boolean, x0: number, z0: number, cols: number, rows: number, fo: (k: number) => FrontOpts & Act, dx = 0.7, dz = 0.9, scale = 1) => {
  let k = 0;
  for (let r = rows - 1; r >= 0; r--) for (let j = 0; j < cols; j++) { const x = x0 + (j - (cols - 1) / 2) * dx + (r % 2) * dx * 0.5, z = z0 - r * dz; hopl(c, sp, k, [x, 0, z], fo(k), r === 0, scale); k++; }
};
const ST = (id: number) => T0s(id);

// ---------------- staging ----------------
const ph = (c: Ctx, k: number, sp = 1) => c.t * sp + 0.17 * k;
export const STAGE: Record<number, StageFn> = {
  // 1 hook: three survivors among the fallen at dusk (two Argives left, one Spartan right)
  1: (c) => { fallen(c); hopl(c, false, 0, [-1.3, 0, 0.6], { expr: "dazed", look: 0.3, lean: -0.05 }); hopl(c, false, 1, [-0.5, 0, 1.0], { expr: "pained", look: 0.4 }); hopl(c, true, 0, [1.2, 0, 0.8], { expr: "stern", look: -0.4 }); dust(c, 3, -4, 4, -3, 1, 5, 1.3); },
  // 2 both armies cheer
  2: (c) => { army(c, false, -2.0, 0.6, 3, 2, (k) => ({ expr: "laugh", dy: 0.06 * Math.abs(Math.sin(c.t * 8 + k)), look: 0.4 })); army(c, true, 2.0, 0.6, 3, 2, (k) => ({ expr: "laugh", dy: 0.06 * Math.abs(Math.sin(c.t * 8 + k + 1)), look: -0.4 })); bannerHeld(c, ST(2) + 0.1, "WE WON!", [-1.35, 2.4, 1.2], 1.5, "#3a5a9a"); bannerHeld(c, ST(2) + 0.35, "WE WON!", [1.35, 2.4, 1.2], 1.5, "#b02a2a"); },
  // 3 the two armies charge
  3: (c) => { const u = c.t - ST(3); army(c, false, -3.4 + 0.5 * u, 0.2, 4, 2, (k) => ({ mode: "march", phase: ph(c, k, 2.4), expr: "stern", look: 0.5 })); army(c, true, 3.4 - 0.5 * u, 0.2, 4, 2, (k) => ({ mode: "march", phase: ph(c, k, 2.4), expr: "stern", look: -0.5 })); dust(c, 7, -5, 5, -1.5, 0.5, 8, 1.2); },
  // 4 two kings glare across the stone
  4: (c) => { who(c, 1, KING_A, "kA", [STONE[0] - 0.95, 0, STONE[2] + 0.2], { expr: "stern", look: 0.6 }); who(c, 2, KING_S, "kS", [STONE[0] + 0.95, 0, STONE[2] + 0.2], { expr: "stern", look: -0.6 }); },
  // 5 the deal
  5: (c) => { who(c, 1, KING_A, "kA", [STONE[0] - 0.75, 0, STONE[2] + 0.4], { expr: "smile_closed", look: 0.6, prop: P("point") }); who(c, 2, KING_S, "kS", [STONE[0] + 0.75, 0, STONE[2] + 0.4], { expr: "smile_closed", look: -0.6, prop: P("point") }); bannerHeld(c, A(2, "deal") - 0.05, "DEAL", [STONE[0], 2.25, STONE[2] + 0.5], 1.1, "#c89048"); },
  // 6 two rows of champions face each other
  6: (c) => { for (let k = 0; k < 6; k++) { hopl(c, false, k, [-1.1 - 0.15 * k, 0, 1.6 - 1.1 * k], { expr: "stern", look: 0.6 }); hopl(c, true, k, [1.1 + 0.15 * k, 0, 1.6 - 1.1 * k], { expr: "stern", look: -0.6 }); } word(c, ST(6) + 0.15, "300", [-0.8, 2.3, 1.6], 0.7, 1.6, "#9ac0ff"); word(c, ST(6) + 0.5, "300", [0.8, 2.3, 1.6], 0.7, 1.6, "#ff9a8a"); },
  // 7 the armies march away home (backs to us on the road)
  7: (c) => { const u = c.t - ST(7); for (let k = 0; k < 5; k++) { hopl(c, false, 10 + k, [-0.5 - 0.7 * u - 0.55 * k, 0, 7.8 - 0.25 * (k % 2)], { mode: "march", phase: ph(c, k, 2), expr: "neutral", look: -0.8 }, false); hopl(c, true, 10 + k, [0.5 + 0.7 * u + 0.55 * k, 0, 8.3 - 0.25 * (k % 2)], { mode: "march", phase: ph(c, k, 2), expr: "neutral", look: 0.8 }, false); } },
  // 8 the clash
  8: (c) => { army(c, false, -0.9, 0.6, 3, 2, (k) => ({ mode: "march", phase: ph(c, k, 3), expr: "shock", look: 0.6, lean: 0.1 })); army(c, true, 0.9, 0.6, 3, 2, (k) => ({ mode: "march", phase: ph(c, k, 3), expr: "stern", look: -0.6, lean: -0.1 })); clash(c, 9, -0.6, 0.6, 1.3, 1.2, 3, 0.7); dust(c, 11, -3, 3, -1, 1.5, 7, 1.3); },
  // 9 sundown: a dropped shield in the dust
  9: (c) => { hoplon(c, false, [0.2, 0.04, 1.6], 0.75, true); dust(c, 13, -1.5, 1.5, -0.5, 1.0, 4, 0.9); },
  // 10 night: three left standing
  10: (c) => { fallen(c); hopl(c, false, 0, [-2.4, 0, 0.0], { expr: "dazed", look: 0.2 }); hopl(c, false, 1, [-1.5, 0, -0.6], { expr: "dazed", look: 0.3 }); hopl(c, true, 0, [2.3, 0, -1.0], { expr: "pained", look: -0.3, lean: 0.12, dy: -0.1 }); },
  // 11 two Argives, exhausted
  11: (c) => { fallen(c); hopl(c, false, 0, [-0.45, 0, 0.6], { expr: "dazed", look: 0.2, dy: 0.02 * Math.sin(c.t * 5) }); hopl(c, false, 1, [0.45, 0, 0.3], { expr: "pained", look: -0.2, dy: 0.02 * Math.sin(c.t * 5 + 1) }); sweat(c, [0.75, 1.85, 0.4]); },
  // 12 one Spartan, down among the shields
  12: (c) => { fallen(c); const pl = person(c.cam, { i: 100, o: SPA(0), okey: "s0" } as Who, 2.3, 0.22, -0.4, { side: false, mirror: false }, { blink: lidAt(c.t, 100), expr: "pained", mode: "stand", look: -0.3 }, {}, 1); pl.roll = 1.45; c.out.places.push(pl); },
  // 13 the Argives look around
  13: (c) => { fallen(c); const lk = Math.sin((c.t - ST(13)) * 3); hopl(c, false, 0, [-0.45, 0, 0.6], { expr: "nervous", look: lk }); hopl(c, false, 1, [0.45, 0, 0.3], { expr: "nervous", look: -lk }); ques(c, ST(13) + 0.5, [0.0, 2.3, 0.4], 0.3); },
  // 14 they run home along the road
  14: (c) => { fallen(c); const u = c.t - ST(14); for (let v = 0; v < 2; v++) hopl(c, false, v, [-0.5 - 1.4 * u - 0.6 * v, 0, 6.8 + 0.4 * v], { mode: "march", phase: c.t * 3.2 + v * 0.4, expr: "laugh", look: -0.9 }, false); },
  // 15 Argos at night: the crowd cheers, VICTORY
  15: (c) => { for (let v = 0; v < 6; v++) who(c, 20 + v, CIT(v), `c${v}`, [-2.0 + 0.8 * v, 0, -0.9 - 0.4 * (v % 2)], { expr: v % 2 ? "laugh" : "grin", look: 0.2 * (v - 2.5), dy: 0.05 * Math.abs(Math.sin(c.t * 7 + v)) }); hopl(c, false, 0, [-0.4, 0, 0.6], { expr: "laugh", look: 0.2, dy: 0.06 * Math.abs(Math.sin(c.t * 8)) }); hopl(c, false, 1, [0.5, 0, 0.8], { expr: "grin", look: -0.2, dy: 0.06 * Math.abs(Math.sin(c.t * 8 + 1)) }); bannerHeld(c, ST(15) + 0.25, "VICTORY!", [0.05, 2.45, 0.7], 1.5, "#3a5a9a"); confetti(c, ST(15) + 0.3, [0, 2.0, 0.2], 3.0); glow(c, [-3.4, 2.05, -1.9], 1.6); glow(c, [3.3, 2.05, -1.9], 1.6); },
  // 16 the Spartan gets up
  16: (c) => { fallen(c); const u = clamp01((c.t - ST(16)) / 1.2); hopl(c, true, 0, [1.0, 0, 0.6], { expr: u < 1 ? "pained" : "stern", look: -0.3, lean: 0.5 * (1 - u), dy: -0.5 * (1 - u) }); },
  // 17 he strips the armour; the pile grows
  17: (c) => { fallen(c, 6); hopl(c, true, 0, [0.4, 0, 0.6], { expr: "smug", look: 0.5, prop: P("crate"), dy: 0.03 * Math.sin(c.t * 6) }, false); },
  // 18 the trophy at dawn
  18: (c) => { fallen(c, 6); hopl(c, true, 0, [1.05, 0, -0.2], { expr: "smug", look: -0.5, prop: P("point") }); },
  // 19 both armies come back
  19: (c) => { fallen(c, 5); const u = clamp01((c.t - ST(19)) / 2.0); army(c, false, -6.0 + 2.2 * u, 0.4, 3, 2, (k) => ({ mode: u < 1 ? "march" : "stand", phase: ph(c, k, 2.2), expr: "grin", look: 0.6 })); army(c, true, 6.0 - 2.2 * u, 0.4, 3, 2, (k) => ({ mode: u < 1 ? "march" : "stand", phase: ph(c, k, 2.2), expr: "stern", look: -0.6 })); },
  // 20 two generals face to face: WE WON / WE WON
  20: (c) => { who(c, 1, KING_A, "kA", [-0.75, 0, 0.9], { expr: "smug", look: 0.6, prop: P("point") }); who(c, 2, KING_S, "kS", [0.75, 0, 0.9], { expr: "smug", look: -0.6, prop: P("point") }); sayB(c, ST(20) + 0.1, "WE WON", [-0.36, 1.78, 1.3], 0.6, 2.5); sayB(c, ST(20) + 0.5, "WE WON", [0.4, 1.92, 1.3], 0.6, 2.5); },
  // 21 Argos: we have two, you have one
  21: (c) => { who(c, 1, KING_A, "kA", [-0.25, 0, 1.0], { expr: "smug", look: 0.4, prop: P("point") }); hopl(c, false, 0, [-1.15, 0, 0.3], { expr: "smug", look: 0.3 }, false); hopl(c, false, 1, [-1.75, 0, -0.1], { expr: "grin", look: 0.3 }, false); sayB(c, ST(21) + 0.15, "2 > 1", [-0.35, 2.05, 1.3], 0.8, 3); },
  // 22 the lone Spartan, offended
  22: (c) => { hopl(c, true, 0, [0.2, 0, 0.6], { expr: "shock", look: -0.3 }); sweat(c, [0.55, 1.85, 0.7]); },
  // 23 Sparta: your two ran away
  23: (c) => { who(c, 2, KING_S, "kS", [0.3, 0, 1.0], { expr: "stern", look: -0.5, prop: P("point") }); sayB(c, ST(23) + 0.15, "YOU RAN!", [-0.16, 1.7, 1.4], 0.6, 3); },
  // 24 the Spartan beside the trophy, smug
  24: (c) => { hopl(c, true, 0, [1.05, 0, -0.2], { expr: "smug", look: -0.5, prop: P("point") }); sparkle(c, [0, 2.3, -0.5], 0.6); },
  // 25 the full battle
  25: (c) => { army(c, false, -1.1, 0.8, 4, 3, (k) => ({ mode: "march", phase: ph(c, k, 3), expr: k % 2 ? "shock" : "stern", look: 0.6, lean: 0.1 })); army(c, true, 1.1, 0.8, 4, 3, (k) => ({ mode: "march", phase: ph(c, k, 3), expr: "stern", look: -0.6, lean: -0.1 })); clash(c, 21, -0.8, 0.8, 1.3, 1.4, 4, 0.8); dust(c, 23, -4, 4, -2, 2, 9, 1.4); },
  // 26 the stone in the dust
  26: (c) => { dust(c, 27, STONE[0] - 1.2, STONE[0] + 1.2, STONE[2] - 1.0, STONE[2] + 0.5, 6, 1.0); clash(c, 29, STONE[0] - 1.0, STONE[0] + 1.0, 1.2, STONE[2] - 1.2, 2, 0.6); },
  // 27 Sparta won
  27: (c) => { army(c, true, 0, 0.8, 4, 2, (k) => ({ expr: "laugh", dy: 0.07 * Math.abs(Math.sin(c.t * 8 + k)), look: 0.2 * ((k % 4) - 1.5) })); confetti(c, ST(27) + 0.1, [0, 2.0, 0.6], 3.0); },
  // 28 Argos is furious
  28: (c) => { for (let v = 0; v < 5; v++) { who(c, 40 + v, { ...BALD(v), hat: "hair", hair: ["#2a1a12", "#5a4030", "#3a2a1a"][v % 3] } as Outfit, `h${v}`, [-1.6 + 0.8 * v, 0, -0.2 - 0.35 * (v % 2)], { expr: "stern", look: 0.15 * (v - 2), dy: 0.03 * Math.sin(c.t * 9 + v) }); } for (let v = 0; v < 5; v++) steam(c, [-1.6 + 0.8 * v, 2.05, -0.1 - 0.35 * (v % 2)], 0.3); },
  // 29 the barber shaves a head
  29: (c) => { who(c, 41, BALD(1), "b1", [BARBER[0], 0, BARBER[2]], { mode: "sit", expr: "pained", look: 0.1 }); who(c, 60, CIT(0), "barb", [BARBER[0] - 0.75, 0, BARBER[2] - 0.15], { expr: "grin", look: 0.4, prop: P("scissors"), dy: 0.02 * Math.sin(c.t * 10) }); hairFall(c, ST(29), [BARBER[0] - 0.1, 1.55, BARBER[2]]); },
  // 30 the row of bald Argives swears
  30: (c) => { for (let v = 0; v < 5; v++) who(c, 40 + v, BALD(v), `b${v}`, [-1.6 + 0.8 * v, 0, -0.2 - 0.35 * (v % 2)], { expr: "stern", look: 0.1 * (v - 2), prop: P("salute") }); },
  // 31 Spartans with long hair
  31: (c) => { for (let v = 0; v < 4; v++) who(c, 120 + v, LONG(v), `L${v}`, [-1.2 + 0.8 * v, 0, 0.3 - 0.4 * (v % 2)], { expr: "smug", look: 0.15 * (v - 1.5), dy: 0.02 * Math.sin(c.t * 4 + v) }); },
  // 32 a Spartan flips his long hair
  32: (c) => { who(c, 120, LONG(0), "L0", [0.1, 0, 0.6], { expr: "smug", look: -0.2, lean: 0.06 * Math.sin((c.t - ST(32)) * 5), prop: P("point") }); sparkle(c, [0.55, 2.0, 0.8], 0.5); },
};
export type { BearOpts, DogOpts };
