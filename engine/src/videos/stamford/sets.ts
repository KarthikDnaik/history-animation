// Places and cast of "The axeman of Stamford Bridge" (25 Sept 1066; 9:16 short, house style).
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
/** late-summer Yorkshire meadow */
const savTex = (key: string, base: string) => ctex("sav" + key, 1024, 1024, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 90; i++) blot(g, r() * 1024, r() * 1024, U2(r, 60, 240), r() < 0.4 ? "150,82,46" : r() < 0.7 ? "214,182,112" : "120,118,66", U2(r, 0.08, 0.22));
  for (let k = 0; k < 4200; k++) { const x = 1024 * r(), y = 1024 * r(), L = U2(r, 6, 16); g.strokeStyle = ["rgba(150,110,56,0.5)", "rgba(230,200,130,0.5)", "rgba(140,130,70,0.55)"][k % 3]; g.lineWidth = U2(r, 1, 2.2); g.beginPath(); g.moveTo(x, y); g.lineTo(x + U2(r, -3, 3), y - L); g.stroke(); }
  speck(g, r, 1024, 1024, 6000, 0.06);
});
/** a sheet of paper with lines of text (ledger / report) */
const sheetTex = (key: string, lines: [string, number, string][], bg = "#efe6cc") => ctex("sheet" + key, 768, 1024, (g, r) => {
  g.fillStyle = bg; g.fillRect(0, 0, 768, 1024);
  for (let i = 0; i < 18; i++) blot(g, r() * 768, r() * 1024, U2(r, 30, 140), "150,120,80", 0.08);
  for (let y = 130; y < 1000; y += 46) { g.fillStyle = "rgba(90,110,150,0.25)"; g.fillRect(40, y, 688, 2); }
  g.textAlign = "center";
  for (const [s, y, font] of lines) { g.fillStyle = "#2a2018"; g.font = font; g.fillText(s, 384, y); }
});
/** a clump of dry grass (three crossed cones) */
const grass = (b: Batch, x: number, z: number, s: number, seed: number) => {
  const r = rng(seed);
  for (let k = 0; k < 4; k++) b.add(new THREE.ConeGeometry(0.12 * s, 0.9 * s * (0.7 + 0.5 * r()), 5).translate(x + 0.25 * s * (r() - 0.5), 0.4 * s, z + 0.25 * s * (r() - 0.5)), lam("grass" + (k % 2), () => ({ color: k % 2 ? "#c8a660" : "#a88a48" })));
};
const olive = (b: Batch, x: number, z: number, h: number, seed: number) => {
  const r = rng(seed), Tk = lam("olTrunk", () => ({ color: "#5a4636" }));
  b.add(beamBetween(V(x, 0, z), V(x + 0.15 * h * (r() - 0.5), h * 0.45, z), 0.07 * h, 7), Tk);
  for (let k = 0; k < 5; k++) b.add(new THREE.SphereGeometry(1, 14, 10).scale(h * (0.26 + 0.1 * r()), h * (0.2 + 0.06 * r()), h * (0.26 + 0.1 * r())).translate(x + h * 0.32 * (r() - 0.5), h * (0.55 + 0.2 * r()), z + h * 0.3 * (r() - 0.5)), lam("olLeaf" + (k % 2), () => ({ color: k % 2 ? "#7a8a62" : "#66784e" })));
};
import { fxDane, fxAxeOnly, fxSmear, fxRound, fxKite, fxMailShirt, fxRaven, fxDial, fxBoard, fxMile, fxSpearV, daneWorld, fxSplash } from "./toon";
import { easeOut, easeIn } from "./story";

// meadow colours
const MEAD = () => lam("meadM", () => ({ map: rep(savTex("mead", "#8f9a52"), 14, 14) }));
const ROADM = () => lam("roadSt", () => ({ map: rep(savTex("roadSt", "#b08e60"), 1, 4) }));
const riverTex = () => ctex("riverS", 1024, 1024, (g, r) => {
  g.fillStyle = "#4b7c78"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 60; i++) blot(g, r() * 1024, r() * 1024, U2(r, 60, 240), r() < 0.5 ? "30,66,66" : "120,164,146", U2(r, 0.1, 0.26));
  g.lineCap = "round";
  for (let i = 0; i < 150; i++) { const x = r() * 1024, y = r() * 1024, L = U2(r, 20, 80); g.strokeStyle = r() < 0.6 ? `rgba(26,60,62,${U2(r, 0.3, 0.55)})` : `rgba(226,240,230,${U2(r, 0.35, 0.75)})`; g.lineWidth = U2(r, 3, 6); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + L / 2, y - 7, x + L, y); g.stroke(); }
});
const seaTexS = () => ctex("seaS", 1024, 1024, (g, r) => {
  g.fillStyle = "#3a6f86"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 60; i++) blot(g, r() * 1024, r() * 1024, U2(r, 60, 240), r() < 0.5 ? "24,62,84" : "104,158,170", U2(r, 0.1, 0.25));
  g.lineCap = "round";
  for (let i = 0; i < 160; i++) { const x = r() * 1024, y = r() * 1024, L = U2(r, 20, 70); g.strokeStyle = r() < 0.65 ? `rgba(24,64,88,${U2(r, 0.3, 0.6)})` : `rgba(232,242,246,${U2(r, 0.4, 0.8)})`; g.lineWidth = U2(r, 3, 7); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + L / 2, y - 8, x + L, y); g.stroke(); }
});
const WDS = () => W_("brPlank", "#9a6c42"), WDD = () => W_("brBeam", "#6e482a");
const dbl = (key: string, col: string) => lam("d" + key, () => ({ color: col, side: THREE.DoubleSide }));

// ---------------- 3D props ----------------
/** round leafy tree */
const oak = (b: Batch, x: number, z: number, h: number, seed: number) => {
  const r = rng(seed), Tk = lam("oakT", () => ({ color: "#5a4230" }));
  b.add(beamBetween(V(x, -0.2, z), V(x + 0.1 * h * (r() - 0.5), h * 0.5, z), 0.055 * h, 8), Tk);
  for (let k = 0; k < 7; k++) b.add(new THREE.SphereGeometry(1, 14, 10).scale(h * (0.2 + 0.1 * r()), h * (0.17 + 0.07 * r()), h * (0.2 + 0.1 * r())).translate(x + h * 0.42 * (r() - 0.5), h * (0.52 + 0.34 * r()), z + h * 0.4 * (r() - 0.5)), lam("oakL" + (k % 3), () => ({ color: ["#6f8a3e", "#5c7836", "#86963f"][k % 3] })));
};
const reeds = (b: Batch, x: number, y: number, z: number, seed: number) => { const r = rng(seed); for (let k = 0; k < 7; k++) { const dx = 0.5 * (r() - 0.5), h = 0.7 + 0.7 * r(); b.add(beamBetween(V(x + dx, y, z + 0.3 * (r() - 0.5)), V(x + dx * 1.7, y + h, z + 0.3 * (r() - 0.5)), 0.022, 5), lam("reed" + (k % 2), () => ({ color: k % 2 ? "#8c9a48" : "#a8a458" }))); } };
/** small rowing boat, length along x, 2.6 m */
const boatS = (b: Batch) => {
  const W = lam("boatW", () => ({ map: rep(grainTex("boat", "#a87646"), 2, 1), side: THREE.DoubleSide })), T = WDD();
  b.add(new THREE.SphereGeometry(1, 26, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2).scale(1.35, 0.5, 0.62).translate(0, 0.36, 0), W);
  b.add(new THREE.TorusGeometry(1, 0.045, 8, 36).rotateX(Math.PI / 2).scale(1.37, 1, 0.64).translate(0, 0.36, 0), T);
  b.add(new THREE.CylinderGeometry(1, 1, 0.03, 28).scale(1.2, 1, 0.54).translate(0, 0.1, 0), WDS());
  for (const x of [-0.6, 0.35]) b.add(boxGeo(V(x - 0.12, 0.22, -0.5), V(x + 0.12, 0.27, 0.5)), T);
};
const sailTex = (v: number) => ctex("sailS" + v, 512, 512, (g, r) => {
  const c = [["#b23a2c", "#ecdfc0"], ["#e8dcc0", "#3f6a72"], ["#c8862e", "#efe2c4"]][v % 3];
  for (let i = 0; i < 8; i++) { g.fillStyle = c[i % 2]; g.fillRect(i * 64, 0, 64, 512); }
  for (let i = 0; i < 30; i++) blot(g, r() * 512, r() * 512, U2(r, 30, 120), r() < 0.6 ? "60,40,24" : "255,244,220", U2(r, 0.06, 0.16)); speck(g, r, 512, 512, 2600, 0.06);
  g.strokeStyle = "rgba(60,40,26,0.35)"; g.lineWidth = 4; for (const y of [128, 256, 384]) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); }
});
/** Viking longship, length L along x, bow +x, waterline y 0 */
const longship = (b: Batch, m: THREE.Matrix4, v: number, o: { sail?: boolean; lo?: boolean; L?: number } = {}) => {
  const H = lam("lsHull" + (v % 2), () => ({ map: rep(grainTex("ls" + (v % 2), v % 2 ? "#7a4e2c" : "#8d5d34"), 3, 1), side: THREE.DoubleSide })), T = WDD(), k = (o.L ?? 13) / 13, sg = o.lo ? 14 : 28;
  const mm = m.clone().multiply(new THREE.Matrix4().makeScale(k, k, k));
  b.add(new THREE.SphereGeometry(1, sg, o.lo ? 6 : 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2).scale(5.8, 1.15, 1.35).translate(0, 0.9, 0), H, mm);
  b.add(new THREE.TorusGeometry(1, 0.06, 6, o.lo ? 20 : 40).rotateX(Math.PI / 2).scale(5.82, 1, 1.37).translate(0, 0.9, 0), T, mm);
  for (const s of [-1, 1]) { // stem and stern posts sweeping up
    const P0: P2[] = [[4.9, 0.1], [5.8, 0.7], [6.35, 1.6], [6.45, 2.5], [6.25, 3.1]];
    for (let i = 0; i < 4; i++) b.add(beamBetween(V(s * P0[i][0], P0[i][1], 0), V(s * P0[i + 1][0], P0[i + 1][1], 0), 0.17 - 0.015 * i, o.lo ? 5 : 8), H, mm);
    if (s > 0) { b.add(new THREE.SphereGeometry(0.27, 12, 8).translate(6.4, 3.2, 0), H, mm); b.add(new THREE.ConeGeometry(0.2, 0.7, 8).rotateZ(-Math.PI / 2 - 0.15).translate(6.8, 3.15, 0), H, mm); for (const e of [-1, 1]) { b.add(new THREE.SphereGeometry(0.06, 8, 6).translate(6.52, 3.32, e * 0.21), C("#f2c84a"), mm); b.add(new THREE.ConeGeometry(0.07, 0.4, 6).rotateZ(0.7).translate(6.15, 3.5, e * 0.12), T, mm); } }
  }
  for (const s of [-1, 1]) for (let i = 0; i < (o.lo ? 6 : 11); i++) { const x = -4 + (8 * i) / (o.lo ? 5 : 10), z = s * 1.4 * Math.sqrt(Math.max(0, 1 - (x / 5.9) ** 2)); b.add(new THREE.CylinderGeometry(0.38, 0.38, 0.06, o.lo ? 8 : 18).rotateX(Math.PI / 2).translate(x, 0.95, z), C(["#b8402e", "#e2c05a", "#2e2a3a", "#3a6a5a"][(i + v) % 4]), mm); if (!o.lo) b.add(new THREE.SphereGeometry(0.1, 8, 6).translate(x, 0.95, z + s * 0.05), C("#a9b2bc"), mm); }
  b.add(beamBetween(V(0, 0.2, 0), V(0, 7.2, 0), 0.1, 7), T, mm);
  if (o.sail !== false) {
    const R0 = 5, g = new THREE.CylinderGeometry(R0, R0, 4.0, o.lo ? 6 : 14, 1, true, -0.46, 0.92).rotateY(Math.PI / 2).translate(-R0 + 0.75, 4.9, 0);
    b.add(g, lam("sailM" + (v % 3), () => ({ map: sailTex(v % 3), side: THREE.DoubleSide })), mm);
    b.add(beamBetween(V(0.1, 6.95, -2.4), V(0.1, 6.95, 2.4), 0.07, 6), T, mm);
  } else b.add(beamBetween(V(0.1, 2.2, -2.4), V(0.1, 2.2, 2.4), 0.22, 8), lam("furl", () => ({ color: "#d8c8a4" })), mm);
};
const mailTex = () => ctex("mailT", 512, 512, (g, r) => { g.fillStyle = "#8d96a2"; g.fillRect(0, 0, 512, 512); for (let y = 0; y < 34; y++) for (let x = 0; x < 34; x++) { g.strokeStyle = r() < 0.2 ? "rgba(230,238,246,0.9)" : "rgba(44,42,60,0.7)"; g.lineWidth = 3; g.beginPath(); g.arc(x * 16 + (y % 2) * 8, y * 16, 7, 0.2, 2.95); g.stroke(); } });
const MAILM = () => lam("mailM", () => ({ map: rep(mailTex(), 2, 1) }));
const helm3 = (b: Batch, x: number, y: number, z: number, s = 1, tilt = 0) => { const m = M4(x, y, z, 0, s).multiply(new THREE.Matrix4().makeRotationZ(tilt)); b.add(new THREE.ConeGeometry(0.17, 0.32, 18).translate(0, 0.2, 0), C("#a9b2bc"), m); b.add(new THREE.CylinderGeometry(0.175, 0.175, 0.06, 18).translate(0, 0.04, 0), C("#8a7248"), m); b.add(boxGeo(V(-0.02, -0.1, 0.15), V(0.02, 0.06, 0.19)), C("#a9b2bc"), m); };
/** a heap of folded mail shirts with helmets on top */
const mailHeap = (b: Batch, x: number, z: number, s: number, seed: number) => { const r = rng(seed); for (let k = 0; k < 9; k++) { const a = r() * 6.28, d = 0.75 * s * Math.sqrt(r()); b.add(new THREE.SphereGeometry(1, 16, 10).scale(0.5 * s, 0.24 * s, 0.4 * s).rotateY(a), MAILM(), M4(x + d * Math.cos(a), 0.14 * s + 0.5 * s * (1 - d / (0.85 * s)) * r(), z + d * Math.sin(a) * 0.7)); } for (let k = 0; k < 4; k++) helm3(b, x + s * 0.9 * (r() - 0.5), 0.5 * s + 0.1 * r(), z + 0.3 * s * (r() - 0.3), 1, 0.7 * (r() - 0.5)); };
const roundFlat = (b: Batch, x: number, y: number, z: number, tilt: number, v: number, ry = 0) => { const m = new THREE.Matrix4().makeTranslation(x, y, z).multiply(new THREE.Matrix4().makeRotationY(ry)).multiply(new THREE.Matrix4().makeRotationX(-Math.PI / 2 + tilt)); b.add(new THREE.CylinderGeometry(0.42, 0.42, 0.05, 24).rotateX(Math.PI / 2), C(["#b8402e", "#3a6a5a", "#d89a3a", "#2e2a3a"][v % 4]), m); b.add(new THREE.TorusGeometry(0.42, 0.03, 8, 26), WDD(), m); b.add(new THREE.BoxGeometry(0.8, 0.14, 0.055), C("#ecdcb8"), m); b.add(new THREE.SphereGeometry(0.11, 12, 8), C("#a9b2bc"), m); };

// ---------------- builders ----------------
// BRIDGE set: the river Derwent flows along x (channel |z| < 4.2, water y WY), the timber bridge spans it along z at x 0 (deck top y 0,
// half width BW); the Vikings are on the far side (-z), the English come down the road from +z. The axeman stands at AX.
export const WY = -2.0, BW = 1.25;
const AX: V3 = [0, 0, 0.3];
const DIAL: V3 = [60, 2.0, 0];
const GAPX = 0.18;
const bridgeSet = (s: SetBuild) => {
  const { b } = s;
  b.add(plane(-400, 400, 4.2, 400, 1, 0), MEAD()); b.add(plane(-400, 400, -400, -4.2, 1, 0), MEAD());
  const BK = lam("bankM", () => ({ map: rep(savTex("bank", "#8a6c48"), 40, 1), side: THREE.DoubleSide }));
  for (const sz of [-1, 1]) b.add(quad(V(-200, 0, sz * 4.2), V(200, 0, sz * 4.2), V(200, -2.4, sz * 3.3), V(-200, -2.4, sz * 3.3)), BK);
  const wt = new THREE.Mesh(new THREE.PlaneGeometry(400, 8.4).rotateX(-Math.PI / 2).translate(0, WY, 0), lam("riverM", () => ({ map: rep(riverTex(), 70, 1.6) }))); wt.receiveShadow = true; s.root.add(wt); s.dyn.water = wt;
  b.add(plane(-1.5, 1.5, 4.2, 90, 1, 0.012), ROADM()); b.add(plane(-1.5, 1.5, -40, -4.2, 1, 0.012), ROADM());
  // deck: planks across x, laid along z, with one gap where the spear comes through
  for (let z = -4.6, k = 0; z < 4.6; z += 0.36, k++) { const w = BW + 0.1 * (hh(k, 2) - 0.5), y = 0.0 - 0.012 * hh(k, 3); if (Math.abs(z - 0.28) < 0.17) { b.add(boxGeo(V(-w, y - 0.09, z + 0.01), V(GAPX - 0.13, y, z + 0.34), 0, true), WDS()); b.add(boxGeo(V(GAPX + 0.13, y - 0.09, z + 0.01), V(w, y, z + 0.34), 0, true), WDS()); } else b.add(boxGeo(V(-w, y - 0.09, z + 0.015), V(w, y, z + 0.345), 0, true), WDS()); }
  for (const x of [-0.95, 0.95]) b.add(boxGeo(V(x - 0.1, -0.33, -4.6), V(x + 0.1, -0.09, 4.6), 0, true), WDD());
  for (const z of [-2.5, 2.5]) { for (const x of [-1.0, 1.0]) b.add(beamBetween(V(x * 1.15, -2.6, z), V(x, -0.2, z), 0.13, 9), WDD()); b.add(beamBetween(V(-1.1, -1.5, z), V(1.05, -0.5, z), 0.06, 6), WDD()); b.add(boxGeo(V(-1.35, -0.42, z - 0.1), V(1.35, -0.3, z + 0.1), 0, true), WDD()); }
  for (const x of [-1, 1]) { for (const z of [-4.3, -2.5, 2.5, 4.3]) b.add(beamBetween(V(x * BW, -0.3, z), V(x * BW, 0.85, z), 0.06, 7), WDD()); for (const [z0, z1] of [[-4.3, -2.5], [2.5, 4.3]]) b.add(beamBetween(V(x * BW, 0.72, z0), V(x * BW, 0.72, z1), 0.04, 6), WDD()); }
  hills(b, 0, -190, 250, 18, 15, 3, lam("hillS", () => ({ color: "#8c9a68" }))); hills(b, 0, 0, 150, 16, 7, 9, lam("hillS2", () => ({ color: "#7f8f56" })));
  for (const [x, z, h, k] of [[-7, -9, 6, 1], [8, -11, 6.5, 2], [-13, -15, 7, 3], [14, -18, 7, 4], [-5, -24, 7, 5], [6, -27, 7.5, 6], [-18, -6, 6, 7], [19, -7, 6, 8], [-9, 9, 6, 9], [10, 12, 6.5, 10], [-12, 22, 7, 11], [13, 26, 7, 12], [-8, 38, 7, 13], [9, 44, 7, 14], [-26, -8, 6, 15], [-30, 7, 6, 16], [-22, 8, 5.5, 17], [-40, -8, 7, 18], [-45, 8, 7, 19]] as number[][]) oak(b, x, z, h, k);
  for (let k = 0; k < 120; k++) { const x = -24 + 48 * hh(k, 1), z = (k % 2 ? 1 : -1) * (4.8 + 20 * hh(k, 2)); if (Math.abs(x) < 2.2) continue; b.add(new THREE.ConeGeometry(0.09, 0.5 + 0.3 * hh(k, 3), 5).translate(x, 0.2, z), lam("tuft" + (k % 2), () => ({ color: k % 2 ? "#a3a850" : "#76863c" }))); }
  for (let k = 0; k < 26; k++) reeds(b, -22 + 44 * hh(k, 7) + (hh(k, 7) > 0.46 && hh(k, 7) < 0.54 ? 4 : 0), -2.1, (k % 2 ? 1 : -1) * (3.2 + 0.4 * hh(k, 8)), k);
  // the Viking camp on the far bank
  for (const [x, z, ry] of [[-5.2, -13, 0.3], [4.8, -14, -0.4], [-1.8, -19, 0.1], [9, -20, 0.5], [-10, -20, -0.3]] as number[][]) campTent(b, x, z, 1.15, ry);
  for (let k = 0; k < 10; k++) roundFlat(b, 2.3 + 0.35 * (k % 4), 0.1 + 0.07 * (k >> 2), -7.2 + 0.4 * hh(k, 5), 0.25 * (hh(k, 6) - 0.5), k);
  for (let k = 0; k < 4; k++) roundFlat(b, -2.6 - 0.5 * k, 0.42, -8.4 + 0.1 * k, 1.25, k + 1);
  b.add(new THREE.ConeGeometry(0.35, 0.16, 12).translate(-2.4, 0.05, -10), C("#3a3034")); for (let k = 0; k < 5; k++) { const a = k * 1.25; b.add(beamBetween(V(-2.4 + 0.5 * Math.cos(a), 0.04, -10 + 0.5 * Math.sin(a)), V(-2.4, 0.35, -10), 0.05, 5), WDD()); }
  // debris of the long stand (dyn): shields, arrows, spears heaped round the axeman's feet
  sub(s, "heap", (h) => { for (let k = 0; k < 12; k++) { const a = hh(k, 41) * 6.28, d = 0.75 + 0.45 * hh(k, 42); roundFlatK(h, AX[0] + d * Math.cos(a) * 0.95, 0.05 + 0.08 * hh(k, 43), AX[2] + d * Math.sin(a) * 1.4 + 0.2, 0.35 * (hh(k, 44) - 0.5), k); } for (let k = 0; k < 16; k++) { const x = -1.1 + 2.2 * hh(k, 45), z = -0.6 + 2.6 * hh(k, 46); b2arrow(h, x, z, k); } });
  grp(s, "boat", [0, WY + 0.02, 0], 0, boatS);
  grp(s, "axeDown", [0.1, 0.03, 0.5], 0.5, (a) => { const I = C("#b9c2cc"); a.add(beamBetween(V(-0.8, 0.03, 0), V(0.75, 0.03, 0), 0.028, 8), W_("axeH", "#8a5a32")); a.add(boxGeo(V(0.52, 0.0, -0.06), V(0.72, 0.07, 0.1)), I); const sh = new THREE.Shape(); sh.moveTo(-0.08, 0.08); sh.lineTo(-0.26, 0.42); sh.quadraticCurveTo(0, 0.54, 0.26, 0.42); sh.lineTo(0.08, 0.08); a.add(new THREE.ExtrudeGeometry(sh, { depth: 0.035, bevelEnabled: false }).rotateX(Math.PI / 2).translate(0.62, 0.06, 0), I); });
  // the church wall with the mass dial, and the milestone roadside, far away from the bridge
  b.add(boxGeo(V(DIAL[0] - 4, 0, -1.2), V(DIAL[0] + 4, 5, -0.5), 2.2), lam("chW", () => ({ map: rep(blockTex(), 1, 1) })));
};
const b2arrow = (b: Batch, x: number, z: number, k: number) => { const dx = 0.25 * (hh(k, 47) - 0.5), dz = 0.35 * hh(k, 48), T = lam("shaftA", () => ({ color: "#d8b880" })); b.add(beamBetween(V(x, 0, z), V(x + dx, 0.6, z + dz), 0.012, 5), T); b.add(beamBetween(V(x + dx * 0.8, 0.48, z + dz * 0.8), V(x + dx, 0.6, z + dz), 0.035, 4), C("#e8e0d0")); };
const roundFlatK = (b: Batch, x: number, y: number, z: number, tilt: number, v: number) => { const m = new THREE.Matrix4().makeTranslation(x, y, z).multiply(new THREE.Matrix4().makeRotationY(6 * hh(v, 49))).multiply(new THREE.Matrix4().makeRotationX(-Math.PI / 2 + tilt)); const sh = new THREE.Shape(); sh.absarc(0, 0.2, 0.3, 0, Math.PI, false); sh.lineTo(0, -0.62); sh.closePath(); b.add(new THREE.ExtrudeGeometry(sh, { depth: 0.04, bevelEnabled: false }), C(["#3f6ea8", "#e0d6bc", "#a83a34"][v % 3]), m); b.add(new THREE.BoxGeometry(0.08, 0.8, 0.06).translate(0, 0.02, 0.02), C(["#e8dcc0", "#a83a34", "#e8c45a"][v % 3]), m); b.add(new THREE.SphereGeometry(0.08, 10, 8).translate(0, 0.14, 0.05), C("#a9b2bc"), m); };
const campTent = (b: Batch, x: number, z: number, s = 1, ry = 0) => {
  const m = M4(x, 0, z, ry, s), CV = dbl("cvA", "#e2d2ac"), CB = dbl("cvB", "#b8583c"), T = WDD();
  for (let k = 0; k < 4; k++) { const x0 = -1.6 + 0.8 * k, M1 = k % 2 ? CB : CV; b.add(quad(V(x0, 0, 1.25), V(x0 + 0.8, 0, 1.25), V(x0 + 0.8, 1.95, 0), V(x0, 1.95, 0)), M1, m); b.add(quad(V(x0 + 0.8, 0, -1.25), V(x0, 0, -1.25), V(x0, 1.95, 0), V(x0 + 0.8, 1.95, 0)), M1, m); }
  for (const e of [-1, 1]) for (const d of [-1, 1]) b.add(beamBetween(V(e * 1.62, 0, d * 1.3), V(e * 1.62, 2.4, -d * 0.28), 0.045, 6), T, m);
};
// RICCALL: a grassy riverbank; longships drawn up at z -4, heaps of mail and helmets in the sun
const ricSet = (s: SetBuild) => {
  const { b } = s;
  b.add(plane(-300, 300, -2.6, 300, 1, 0), MEAD()); const wt = new THREE.Mesh(new THREE.PlaneGeometry(600, 300).rotateX(-Math.PI / 2).translate(0, -0.35, -150), lam("riverR", () => ({ map: rep(riverTex(), 60, 30) }))); wt.receiveShadow = true; s.root.add(wt);
  b.add(quad(V(-300, 0, -2.6), V(300, 0, -2.6), V(300, -0.8, -3.6), V(-300, -0.8, -3.6)), lam("bankR", () => ({ map: rep(savTex("bankR", "#a08458"), 50, 1), side: THREE.DoubleSide })));
  for (let k = 0; k < 7; k++) longship(b, M4(-12 + 4.4 * k, -0.4, -9 - 0.8 * (k % 2), -Math.PI / 2 + 0.06 * (hh(k, 3) - 0.5)), k, { sail: false });
  for (let k = 0; k < 9; k++) longship(b, M4(-26 + 6.5 * k, -0.4, -30, -Math.PI / 2 + 0.1 * (hh(k, 4) - 0.5)), k + 1, { sail: k % 2 === 0, lo: true });
  for (const [x, z, sc, k] of [[-0.5, 0.2, 1.1, 1], [1.5, -0.9, 1.0, 2], [-2.3, -1.0, 1.1, 3], [3.2, 0.3, 0.9, 4], [-3.8, 0.6, 0.9, 5]] as number[][]) mailHeap(b, x, z, sc, k);
  for (let k = 0; k < 5; k++) roundFlat(b, -1.2 + 0.9 * k, 0.4, -2.0 + 0.1 * k, 1.2, k);
  hills(b, 0, -220, 170, 18, 12, 3, lam("hillS", () => ({ color: "#8c9a68" }))); for (let k = 0; k < 16; k++) oak(b, -60 + 8 * k, -75 - 6 * hh(k, 5), 8, k + 30);
  b.add(plane(-300, 300, -300, -70, 1, -0.2), MEAD());
};
// FLEET: the open sea. "many" = the invasion (bows toward +z), "few" = exactly 24 ships sailing away (bows toward -z), "near" = one prow close up.
const fleetSet = (s: SetBuild) => {
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(2400, 2400).rotateX(-Math.PI / 2), lam("seaSM", () => ({ map: rep(seaTexS(), 150, 150) }))); sea.receiveShadow = true; s.root.add(sea); s.dyn.sea = sea;
  sub(s, "many", (b) => { let k = 0; for (let r = 0; r < 12; r++) { const n = 3 + r * 2, dx = 6.2 + 0.25 * r; for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * dx + 2.2 * (hh(k, 5) - 0.5), z = -14 * r - 4 * hh(k, 6); longship(b, M4(x, -0.1, z, -Math.PI / 2 + 0.12 * (hh(k, 7) - 0.5)), k, { lo: r > 1 }); k++; } } });
  sub(s, "few", (b) => { for (let k = 0; k < 24; k++) { const r = Math.floor(k / 4), i = k % 4, x = (i - 1.5) * (3.5 + 1.3 * r) + 1.2 * (hh(k, 8) - 0.5), z = -16 * r - 4 * hh(k, 9); longship(b, M4(x, -0.1, z, Math.PI / 2 + 0.12 * (hh(k, 10) - 0.5)), k, { lo: r > 1, L: 7.5 }); } });
  grp(s, "near", [0, 0, 0], 0, (b) => longship(b, M4(0, 0, 0, 0), 0, {}));
};
// SCRIPTORIUM: stone cell, arched window, the chronicler's sloping desk at (0, 0.95, -0.5)
const scrSet = (s: SetBuild) => {
  const { b } = s, ST = lam("scrW", () => ({ map: rep(blockTex(), 1, 1) }));
  b.add(boxGeo(V(-5, 0, -2.4), V(5, 6.5, -2.2), 2.4), ST); for (const sx of [-1, 1]) b.add(boxGeo(V(sx * 2.9 - 0.15, 0, -2.3), V(sx * 2.9 + 0.15, 6.5, 4), 2.4), ST);
  b.add(plane(-5, 5, -2.2, 6, 2, 0), lam("scrF", () => ({ map: rep(stone(), 2, 2), color: "#b8a888" }))); grime(b, -5, 5, -2.18, 5);
  const GL = lam("scrG", () => ({ color: "#fff4cc", emissive: "#ffe9a8", emissiveIntensity: 1.1 }));
  const wx = -1.15; b.add(boxGeo(V(wx - 0.42, 1.6, -2.19), V(wx + 0.42, 2.7, -2.15)), GL); b.add(new THREE.CircleGeometry(0.42, 24, 0, Math.PI).translate(wx, 2.7, -2.15), GL); for (const x of [-0.14, 0.14]) b.add(boxGeo(V(wx + x - 0.02, 1.6, -2.14), V(wx + x + 0.02, 3.08, -2.1)), C("#4a3a30")); for (const y of [1.95, 2.35, 2.75]) b.add(boxGeo(V(wx - 0.42, y - 0.02, -2.14), V(wx + 0.42, y + 0.02, -2.1)), C("#4a3a30"));
  b.add(boxGeo(V(wx - 0.6, 1.45, -2.2), V(wx + 0.6, 1.6, -1.95)), C("#cdbd9c"));
  bookcase(b, 1.5, -1.75, 1.5, 2.5, "#5a3820");
  const T = W_("scrT", "#7a4e2c"); b.add(boxGeo(V(-0.85, 0.72, -0.95), V(0.85, 0.8, -0.05)), T); for (const x of [-0.75, 0.75]) for (const z of [-0.85, -0.15]) b.add(boxGeo(V(x - 0.05, 0, z - 0.05), V(x + 0.05, 0.74, z + 0.05)), T);
  b.add(new THREE.CylinderGeometry(0.035, 0.04, 0.28, 12).translate(-0.62, 0.94, -0.6), C("#f2e6c4")); b.add(new THREE.CylinderGeometry(0.1, 0.12, 0.04, 16).translate(-0.62, 0.82, -0.6), C("#a8803a")); b.add(new THREE.ConeGeometry(0.035, 0.13, 10).translate(-0.62, 1.15, -0.6), lam("flS", () => ({ color: "#ffd880", emissive: "#ffae40", emissiveIntensity: 2.6 })));
  b.add(new THREE.CylinderGeometry(0.06, 0.08, 0.1, 14).translate(0.62, 0.85, -0.5), C("#2a2230"));
  b.add(new THREE.PlaneGeometry(0.72, 0.5).rotateX(-Math.PI / 2 + 0.25).translate(0, 0.88, -0.32), lam("pageS", () => ({ map: pageTex() }))); b.add(boxGeo(V(-0.4, 0.8, -0.56), V(0.4, 0.82, -0.08)), T);
  grp(s, "quill", [0, 0.9, -0.3], 0, (q2) => { q2.add(beamBetween(V(0, 0, 0), V(0.14, 0.3, -0.04), 0.006, 6), C("#e8e0d0")); q2.add(new THREE.SphereGeometry(1, 12, 8).scale(0.035, 0.15, 0.012).rotateZ(-0.43).translate(0.12, 0.27, -0.035), C("#f6f0e2")); });
};
const pageTex = () => ctex("pageS", 1440, 1000, (g, r) => {
  g.fillStyle = "#ecdcb4"; g.fillRect(0, 0, 1440, 1000); for (let i = 0; i < 40; i++) blot(g, r() * 1440, r() * 1000, U2(r, 40, 220), r() < 0.7 ? "150,104,56" : "255,246,220", U2(r, 0.05, 0.16));
  g.fillStyle = "#2c2028"; g.textAlign = "center"; g.font = "bold 92px Georgia, serif"; g.fillText("The man on the bridge", 720, 190); g.font = "bold 124px Georgia, serif"; g.fillStyle = "#a3271f"; g.textAlign = "left"; g.fillText("NAME:", 150, 470);
  g.strokeStyle = "#2c2028"; g.lineWidth = 7; g.setLineDash([26, 20]); g.beginPath(); g.moveTo(620, 480); g.lineTo(1290, 480); g.stroke(); g.setLineDash([]);
  g.strokeStyle = "rgba(50,34,40,0.55)"; g.lineWidth = 7; for (let y = 640; y < 940; y += 76) { g.beginPath(); for (let x = 150; x < 1290 - 200 * r(); x += 14) { const yy = y + 12 * Math.sin(x * 0.17 + y) * (0.4 + 0.8 * r()); if (x === 150) g.moveTo(x, yy); else g.lineTo(x, yy); } g.stroke(); }
});
export const BUILD: Record<SetId, (s: SetBuild) => void> = { br: bridgeSet, ric: ricSet, fleet: fleetSet, scr: scrSet };

// ---------------- dynamic objects per shot ----------------
const T0s = (id: number) => SHOTS[id - 1].a / FPS;
export const boatX = (t: number, id: number) => { const u = t - T0s(id); return id === 29 ? 7.4 - 1.1 * u : id === 30 ? 1.9 - 1.5 * easeOut(u / 1.1) : GAPX + 0.05; };
export const POSE: Partial<Record<SetId, (s: SetBuild, t: number, id: number) => void>> = {
  br: (s, t, id) => {
    const D = s.dyn; D.water.position.x = (t * 0.35) % 5.7; D.heap.visible = id === 25 || id === 41; D.axeDown.visible = id === 34 || id === 39;
    D.boat.visible = id >= 29 && id <= 33; D.boat.position.set(boatX(t, id), WY + 0.03 + 0.03 * Math.sin(t * 2.2), id === 29 ? 0.2 : 0.42); D.boat.rotation.x = 0.04 * Math.sin(t * 1.7); D.boat.rotation.y = id === 29 ? 0 : Math.PI / 2 * 0;
    if (id === 34) { const u = t - T0s(34), k = clamp01(u / 0.22); D.axeDown.position.y = 0.03 + 1.2 * (1 - k * k) + (k >= 1 ? 0.12 * Math.max(0, Math.sin((u - 0.22) * 14)) * Math.exp(-6 * (u - 0.22)) : 0); D.axeDown.rotation.z = 0.9 * (1 - k) + (k >= 1 ? 0.12 * Math.max(0, Math.sin((u - 0.22) * 14)) * Math.exp(-6 * (u - 0.22)) : 0); } else { D.axeDown.position.y = 0.03; D.axeDown.rotation.z = 0; }
  },
  fleet: (s, t, id) => { const D = s.dyn, u = t - T0s(id); D.many.visible = id === 42 || id === 43; D.few.visible = id === 44; D.near.visible = id === 43 || id === 45; D.sea.position.z = ((id <= 43 ? -1.4 : 1.2) * t) % 16; D.many.position.set(0, 0.12 * Math.sin(t * 1.3), (id === 43 ? -26 : 0) + 1.6 * u); D.few.position.set(0, 0.1 * Math.sin(t * 1.2), -1.3 * u);
    D.near.rotation.set(0, id === 43 ? -Math.PI / 2 + 0.55 : Math.PI / 2 + 0.25, 0.03 * Math.sin(t * 1.6)); D.near.position.set(id === 43 ? 0 : 0, 0.12 * Math.sin(t * 1.5), id === 43 ? 0.5 * u : -0.4 * u); },
  scr: (s, t, id) => { const D = s.dyn; if (id === 40) D.quill.position.set(0.04 + 0.05 * Math.sin(t * 2.4), 0.95 + 0.03 * Math.abs(Math.sin(t * 5)), -0.27); else D.quill.position.set(-0.05 + 0.12 * Math.sin(t * 2.1), 0.9 + 0.012 * Math.abs(Math.sin(t * 11)), -0.28 + 0.01 * Math.sin(t * 13)); D.quill.rotation.z = 0.08 * Math.sin(t * 9); },
};

// ---------------- 2D cards ----------------
const sweat = (c: Ctx, p: V3, sz = 1) => { const u = (c.t * 1.4) % 1; card(c, "drop", 200, 300, (pen) => { pen.poly([[100, 30], [150, 190], [100, 260], [50, 190]], "#9ad4f4", 10); pen.ell(85, 170, 12, 22, "#e8f6ff", 0); }, [p[0], p[1] - 0.12 * u * sz, p[2]], 0.08 * sz, 0.12 * sz); };
const glow = (c: Ctx, p: V3, w: number, a = 1) => card(c, "glow" + q(a, 4), 256, 256, (pen) => { const g = pen.g, gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, `rgba(255,214,140,${0.55 * a})`); gr.addColorStop(1, "rgba(255,200,120,0)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); }, p, w, w, { glow: 1 });
const impact = (c: Ctx, at0: number, p: V3, w: number) => { const u = (c.t - at0) / 0.35; if (u < 0 || u >= 1) return; const k = q(u, 10); card(c, `burst${k}`, 600, 600, (pen) => fxBurst(pen, k), p, w, w, { glow: 1 }); };
const ques = (c: Ctx, at0: number, p: V3, w: number) => stay(c, at0, "ques", 300, 400, (pen) => { pen.g.fillStyle = "#ffd23a"; pen.g.strokeStyle = INK; pen.g.lineWidth = 16; pen.g.font = "bold 330px Arial, sans-serif"; pen.g.textAlign = "center"; pen.g.strokeText("?", 150, 330); pen.g.fillText("?", 150, 330); }, p, w, w * 1.33);
const dust = (c: Ctx, seed: number, x0: number, x1: number, z0: number, z1: number, n = 6, size = 1.1) => {
  for (let k = 0; k < n; k++) { const per = 0.9 + 0.4 * hh(k, seed); const u = ((c.t + hh(k, seed + 1) * per) % per) / per; const kk = q(u, 16); card(c, `puff${kk}`, 300, 300, (pen) => fxPuff(pen, kk), [x0 + (x1 - x0) * hh(k, seed + 2), 0.4 + 0.5 * u, z0 + (z1 - z0) * hh(k, seed + 3)], size * (0.6 + 0.6 * u), size * (0.6 + 0.6 * u)); }
};
const clash = (c: Ctx, seed: number, x0: number, x1: number, y: number, z: number, n = 3, w = 0.6) => {
  for (let k = 0; k < n; k++) { const per = 0.55 + 0.3 * hh(k, seed); const u = ((c.t + hh(k, seed + 4) * per) % per) / per; if (u > 0.4) continue; const kk = q(u / 0.4, 10); card(c, `burst${kk}`, 600, 600, (pen) => fxBurst(pen, kk), [x0 + (x1 - x0) * hh(Math.floor((c.t + hh(k, seed + 4) * per) / per) * 7 + k, seed + 5), y, z], w, w, { glow: 1 }); }
};

// ---------------- cast ----------------
const AXM: Outfit = { jacket: "#7d8794", pants: "#5a3e2e", boots: "#4a2e1e", hat: "nasal", hatCol: "#aab3bd", trim: "#c8963a", beard: "#c65a28", belt: null, sash: "#7a3a24", buttons: "#7d8794", mail: true, skin: SKINS[1], build: "stout" } as Outfit;
const VIK = (v: number): Outfit => ({ jacket: ["#a8452e", "#c8923c", "#4e7a56", "#8a6a48", "#5a6a8a"][v % 5], pants: ["#5a4030", "#4a4a3a", "#6a4a34"][v % 3], boots: "#4a2e1e", hat: v % 3 === 0 ? "nasal" : v % 3 === 1 ? "longhair" : "hair", hatCol: "#9aa3ad", hair: ["#d8a850", "#8a4a22", "#e2c07a", "#5a3a22"][v % 4], beard: v % 4 === 3 ? undefined : ["#d8a850", "#8a4a22", "#c88a3a"][v % 3], belt: null, buttons: "#3a2a1e", sash: "#4a2e1e", skin: SKINS[v % 3] } as Outfit);
const VIKM = (v: number): Outfit => ({ ...VIK(v), jacket: "#858f9b", mail: true, hat: "nasal" } as Outfit);
const ENG = (v: number): Outfit => ({ jacket: ["#7f8ea0", "#8a96a4", "#76869a"][v % 3], pants: ["#3a4a6a", "#4a3a3a", "#3e5248"][v % 3], boots: "#3a2a1e", hat: "nasal", hatCol: ["#b4bdc7", "#a4aeb9"][v % 2], trim: "#5a6a8a", mail: true, belt: "#3f6ea8", buttons: "#7f8ea0", skin: SKINS[(v + 1) % 3], moustache: v % 3 !== 1 ? ["#a8742e", "#5a3a22"][v % 2] : undefined } as Outfit);
const HARR: Outfit = { jacket: "#34588e", pants: "#3a2e3a", boots: "#3a2a1e", hat: "crown", belt: null, sash: "#c8963a", buttons: "#e8c45a", moustache: "#c8923c", skin: SKINS[0] } as Outfit;
const HARD: Outfit = { jacket: "#274a6e", pants: "#3a2c28", boots: "#3a2418", hat: "nasal", hatCol: "#e2b23e", trim: "#8a3a22", beard: "#e2c07a", belt: null, sash: "#b8402e", buttons: "#e8c45a", skin: SKINS[0], build: "stout" } as Outfit;
const MONK: Outfit = { jacket: "#6a4a30", pants: "#5a3e28", boots: "#3a2818", hat: "tonsure", hair: "#8a7a6a", dress: "#6a4a30", belt: null, buttons: "#4a3020", sash: "#d8c8a4", skin: SKINS[0] } as Outfit;
const BOATM: Outfit = { ...ENG(0), moustache: "#a8742e" } as Outfit;
const who = (c: Ctx, i: number, o: Outfit, key: string, p: V3, fo: FrontOpts & Act = {}, scale = 1) => pose(c, i, o, key, p[0], p[2], { mode: "stand", expr: "neutral", look: 0, ...fo }, scale, p[1]);
const P = (x: FrontOpts["prop"]) => x;
const toCam = (c: Ctx, p: V3, d: number): V3 => { const dx = c.cam.pos.x - p[0], dz = c.cam.pos.z - p[2], n = Math.hypot(dx, dz) || 1; return [p[0] + (dx / n) * d, p[1], p[2] + (dz / n) * d]; };
/** offset (right, up) in the card plane from p, d metres toward the lens */
const off = (c: Ctx, p: V3, r: number, u: number, d: number): V3 => { const q2 = toCam(c, p, d), R = c.cam.right, n = Math.hypot(R.x, R.z) || 1; return [q2[0] + (R.x / n) * r, q2[1] + u, q2[2] + (R.z / n) * r]; };
const round = (c: Ctx, v: number, p: V3, w: number, rot = 0) => card(c, "rnd" + (v % 4), 400, 400, (pen) => fxRound(pen, v), p, w, w, { rot });
const kite = (c: Ctx, v: number, p: V3, w: number, rot = 0) => card(c, "kite" + (v % 3), 300, 480, (pen) => fxKite(pen, v), p, w, w * 1.6, { rot });
/** the axeman: k = swing state (0 rest, 0.5 raised, 1 through) */
const axeman = (c: Ctx, p: V3, k: number, fo: FrontOpts & Act = {}, scale = 1.12, smear = 0) => {
  const kk = q(k, 10), lean = fo.lean ?? 0; who(c, 1, AXM, "axm", p, { expr: "stern", ...fo, prop: P(["dane", kk]) }, scale);
  const [gx, gy, ga] = daneWorld(kk), r = gx * scale, u = (gy + (fo.dy ?? 0)) * scale, cs = Math.cos(lean), sn = Math.sin(lean);
  const g = off(c, p, r * cs - u * sn, r * sn + u * cs, 0.14); card(c, "dane", 1000, 1000, fxDane, g, 2.35 * scale, 2.35 * scale, { rot: -ga + lean });
  if (smear > 0) card(c, "smearA", 1000, 1000, (pen) => fxSmear(pen, 60, -104), off(c, p, 0, 1.15 * scale, 0.22), 2.5 * scale, 2.5 * scale, { soft: true });
};
/** one swing: raised until t0, through in 0.13 s, recover after */
const swingK = (t: number, t0: number) => { const u = t - t0; return u < 0 ? 0.5 : u < 0.13 ? 0.5 + 0.5 * (u / 0.13) : u < 0.5 ? 1 : 1 - clamp01((u - 0.5) / 0.4); };
const eng = (c: Ctx, v: number, p: V3, fo: FrontOpts & Act = {}, sh = true, scale = 1) => { who(c, 100 + v, ENG(v), "e" + (v % 6), p, { prop: P("spear"), ...fo }, scale); if (sh) kite(c, v, off(c, p, -0.25 * scale, 0.78 * scale + (fo.dy ?? 0), 0.12), 0.5 * scale); };
const vik = (c: Ctx, v: number, p: V3, fo: FrontOpts & Act = {}, sh = true, scale = 1, mail = false) => { who(c, 200 + v, mail ? VIKM(v) : VIK(v), (mail ? "vm" : "v") + (v % 60), p, fo, scale); if (sh) round(c, v, off(c, p, -0.26 * scale, 0.85 * scale + (fo.dy ?? 0), 0.12), 0.72 * scale); };
/** a soldier knocked through the air: arc from p with velocity v, spinning */
const fly = (c: Ctx, v: number, t0: number, p: V3, vel: V3, spin: number) => { const u = c.t - t0; if (u < 0) { eng(c, v, p, { expr: "shock", look: 0.2 }, false); return; } const y = p[1] + vel[1] * u - 4.9 * u * u, x = p[0] + vel[0] * u, z = p[2] + vel[2] * u; if (y < WY - 0.6) return; const pl = person(c.cam, { i: 100 + v, o: ENG(v), okey: "e" + (v % 6) } as Who, x, y, z, { side: false, mirror: false }, { blink: 0, expr: "shock", mode: "fall" }, {}, 1); pl.roll = spin * u; c.out.places.push(pl); kite(c, v, [x + Math.sign(vel[0]) * (0.2 - 0.5 * u), y + 0.62 + 2.2 * u, z + 0.1], 0.46, spin * 2.2 * u + 0.4); };
const splash = (c: Ctx, at0: number, p: V3, w: number) => { const u = (c.t - at0) / 0.7; if (u < 0 || u >= 1) return; const k = q(u, 14); card(c, `spl${k}`, 800, 800, (pen) => fxSplash(pen, k), [p[0], p[1] + 0.42 * w, p[2]], w, w); };
const horse = (c: Ctx, x: number, z: number, tr: number, w = 2.4, v = 0) => { const k = q(tr, 4), h = w * 0.8; card(c, `hrs${k}${v % 2}`, 1800, 1440, (p) => {
  const g = p.g; g.save(); g.scale(3, 3); const COAT = v % 2 ? "#8a5232" : "#b89468", COAT2 = v % 2 ? "#6a3c24" : "#94724a", MANE = "#2a1a14", MUZ = v % 2 ? "#5a3424" : "#7a5a3c";
  const leg = (hx: number, hy: number, l: [number, number, number, number], col: string) => { const kk: P2 = [hx + l[0], hy + l[1]], f: P2 = [hx + l[2], hy + l[3]]; p.stroke([[hx, hy], kk, f], 24, col); p.ell(f[0], f[1] + 5, 15, 9, "#2a1e1a", 4); }; const s = 44 * k;
  leg(405, 270, [4 + s, 58, 14 + 1.7 * s, 118 - 0.4 * Math.abs(s)], COAT2); leg(210, 270, [-4 - s, 58, -14 - 1.7 * s, 118 - 0.4 * Math.abs(s)], COAT2); p.stroke([[160, 205], [106, 206], [64, 236], [30, 240]], 30, MANE); p.ell(300, 232, 148, 64, COAT, 9); p.poly([[392, 210], [440, 118], [476, 96], [505, 118], [458, 250]], COAT, 9); p.poly([[462, 88], [548, 104], [584, 142], [574, 170], [506, 166], [466, 130]], COAT, 9); p.ell(562, 152, 24, 18, MUZ, 5); p.poly([[470, 82], [482, 48], [496, 86]], COAT, 7); p.poly([[486, 84], [504, 54], [512, 92]], COAT2, 6);
  for (let i = 0; i < 7; i++) { const t = i / 6; p.ell(448 - 58 * t, 92 + 108 * t, 18, 16, MANE, 5, 0, 360, 10); } p.band([[300, 170], [300, 296]], "#8a2e22", 60, 5, "butt"); p.ell(518, 116, 11, 12, INK, 0); p.ell(522, 113, 3.5, 3.5, "#ffffff", 0); p.stroke([[504, 104], [531, 103]], 4.5, INK); p.stroke([[548, 168], [574, 166]], 4, "#3a2018"); leg(385, 270, [8 + 0.8 * s, 60, 20 + 1.9 * s, 112 - 0.4 * Math.abs(s)], COAT); leg(230, 270, [-6 - 0.8 * s, 60, -16 - 1.9 * s, 112 - 0.4 * Math.abs(s)], COAT); g.restore();
}, [x, 0.354 * h + 0.14 * Math.abs(tr), z], w, h); blob(c.out, x, 0, z, w * 0.5); };
const steam = (c: Ctx, p: V3, w = 0.35) => { const u = (c.t * 1.6) % 1, kk = q(u, 12); card(c, `puff${kk}`, 300, 300, (pen) => fxPuff(pen, kk), [p[0], p[1] + 0.35 * u, p[2]], w * (0.6 + 0.6 * u), w * (0.6 + 0.6 * u)); };
const raven = (c: Ctx, p: V3, w: number) => { const k = q((c.t * 1.2) % 1, 12); card(c, "rav" + k, 520, 420, (pen) => fxRaven(pen, k * 6.283), p, w, w * 0.81); };
const pole = (c: Ctx, p: V3, h: number) => card(c, "poleS", 40, 900, (pen) => { pen.band([[20, 10], [20, 890]], "#7a4e2a", 16, 6, "round"); }, [p[0], p[1] + h / 2, p[2]], h * 40 / 900, h);
const arrowC = (c: Ctx, p: V3, w: number, rot: number) => card(c, "arrS", 420, 80, (pen) => { pen.band([[20, 40], [340, 40]], "#d8b880", 9, 4, "round"); pen.poly([[330, 20], [408, 40], [330, 60]], "#9aa2aa", 6); for (const s of [-1, 1]) pen.poly([[16, 40], [60, 40 + s * 28], [104, 40 + s * 28], [70, 40]], "#f0e8d8", 5); }, p, w, w * 80 / 420, { rot });
const spearC = (c: Ctx, p: V3, h: number, rot = 0) => card(c, "spV", 160, 1600, fxSpearV, p, h * 0.1, h, { rot });
const glint = (c: Ctx, p: V3, w: number, i: number) => { const u = (c.t * 1.7 + hh(i, 61)) % 1; if (u > 0.5) return; const kk = q(u, 10); card(c, `gl${kk}`, 500, 500, (pen) => fxBurst(pen, kk, "#ffffff", 4, 26, 230), p, w, w, { glow: 1.1 }); };
const mailShirt = (c: Ctx, p: V3, w: number, rot: number) => card(c, "mshirt", 500, 500, fxMailShirt, p, w, w, { rot });
const armyE = (c: Ctx, x0: number, z0: number, cols: number, rows: number, fo: (k: number) => FrontOpts & Act, dx = 0.66, dz = 0.85) => { let k = 0; for (let r = rows - 1; r >= 0; r--) for (let j = 0; j < cols; j++) { const x = x0 + (j - (cols - 1) / 2) * dx + (r % 2) * dx * 0.5, z = z0 + r * dz * (z0 > 0 ? 1 : -1); eng(c, k, [x, 0, z], fo(k), r === 0); k++; } };
const crowdV = (c: Ctx, n: number, z0: number, z1: number, sp = 1) => { for (let k = 0; k < n; k++) { const dir = k % 2 ? 1 : -1, L = 9, x = ((((hh(k, 71) * L + dir * sp * (1.5 + hh(k, 72)) * c.t) % L) + L) % L) - L / 2; vik(c, k, [x, 0, z0 + (z1 - z0) * hh(k, 73)], { mode: "march", phase: c.t * 2.8 + hh(k, 74), expr: ["shock", "nervous", "shock", "stern"][k % 4], look: 0.7 * dir, lean: -0.1 * dir }, k % 3 !== 0); } };
const ST = (id: number) => T0s(id);
const ph = (c: Ctx, k: number, sp = 1) => c.t * sp + 0.17 * k;
const eyes = (c: Ctx) => sway(c.t, 3);

// ---------------- staging ----------------
export const STAGE: Record<number, StageFn> = {
  // 1 hook: frame 0 is mid-swing; two men leave the bridge
  1: (c) => { crowdV(c, 9, -6.4, -9.5, 0.8); const u = c.t, k = u < 0.07 ? 0.8 : u < 0.75 ? 1 : u < 1.25 ? 1 - 0.5 * clamp01((u - 0.75) / 0.4) : swingK(u, 1.3); axeman(c, AX, k, { lean: k > 0.8 ? 0.08 : -0.05, expr: "stern" }, 1.12, u < 0.14 || (u > 1.3 && u < 1.44) ? 1 : 0); fly(c, 0, 0.0, [-0.72, 0.1, 1.1], [-0.75, 3.3, 0.3], 2.0); fly(c, 1, 0.0, [0.72, 0.15, 1.2], [0.8, 3.0, 0.3], -1.9); if (u > 1.2) fly(c, 2, 1.38, [-0.45, 0, 1.3], [-2.4, 3.6, 0.3], 3.4); impact(c, 0.0, [-0.28, 0.85, 1.4], 0.9); impact(c, 1.38, [-0.4, 1.1, 1.6], 0.9); dust(c, 5, -0.9, 0.9, 0.6, 1.2, 2, 0.6); },
  // 2 the whole English army stopped dead at the bridge end
  2: (c) => { armyE(c, 0, 5.0, 5, 6, (k) => ({ expr: ["shock", "nervous", "shock", "nervous", "stern"][k % 5], look: 0.15 * ((k % 5) - 2), dy: 0.02 * Math.sin(c.t * 9 + k) })); sweat(c, [0.28, 1.8, 4.8]); sweat(c, [-1.05, 1.82, 4.8]); },
  // 3 the archer
  3: (c) => { const u = c.t - ST(3); who(c, 110, { ...ENG(1), jacket: "#5a7a4e", mail: false } as Outfit, "arch", [0.3, 0, 6.2], { prop: P("bowDraw"), expr: "stern", look: 0.5, lean: 0.02 }); eng(c, 3, [1.15, 0, 7.4], { expr: "nervous", look: 0.4 }); eng(c, 4, [-0.95, 0, 7.6], { expr: "nervous", look: 0 }); if (u > 0.42) arrowC(c, [-0.1 - 14 * (u - 0.42), 1.22 + 0.3 * (u - 0.42), 6.0], 0.7, 0.05); },
  // 4 thunk
  4: (c) => { const u = c.t - ST(4), hit = 0.16; axeman(c, AX, 0, { expr: u < hit ? "stern" : "shock", lean: u < hit ? 0 : 0.09 * Math.exp(-5 * (u - hit)), look: -0.4 }); const k = clamp01(u / hit); arrowC(c, [AX[0] - 2.6 * (1 - k) - 0.36, 1.18 + 0.06 * (1 - k), AX[2] + 0.5], 0.62, u < hit ? 0 : 0.12 * Math.sin((u - hit) * 60) * Math.exp(-9 * (u - hit))); impact(c, ST(4) + hit, [-0.1, 1.2, AX[2] + 0.6], 0.6); },
  // 5 unimpressed
  5: (c) => { const u = c.t - ST(5); axeman(c, AX, 0, { expr: u < 0.45 ? "neutral" : "smug", look: u < 0.45 ? -0.8 : 0, headTilt: u < 0.45 ? -7 : 0 }); if (u < 0.95) arrowC(c, [-0.36, 1.18, AX[2] + 0.5], 0.62, 0); else { const v = u - 0.95; arrowC(c, [-0.36 - 0.5 * v, 1.18 + 0.8 * v - 4.9 * v * v, AX[2] + 0.6], 0.62, 5 * v); } void eyes; },
  // 6 the charge (from the axeman's side)
  6: (c) => { const u = c.t - ST(6); armyE(c, 0, 4.6 - 1.7 * u, 3, 5, (k) => ({ mode: "march", phase: ph(c, k, 3), expr: k % 2 ? "stern" : "laugh", look: 0, lean: 0.05 * Math.sin(k) }), 0.72, 0.95); dust(c, 9, -1.4, 1.4, 5.0, 7.5, 6, 1.0); },
  // 7 the axe head, very close
  7: (c) => { const u = c.t - ST(7), a = -0.12 + 0.06 * Math.sin(u * 3); card(c, "axeBig", 1000, 1000, fxAxeOnly, [-0.2, 1.06, 0.9], 2.1, 2.1, { rot: a }); const g = clamp01(u / 0.5); glint(c, [0.16, 1.5 + 0.3 * g, 1.0], 0.5, 2); },
  // 8 the swing
  8: (c) => { const t0 = ST(8) + 0.12, k = swingK(c.t, t0); axeman(c, AX, k, { lean: k > 0.8 ? 0.1 : -0.06, expr: "stern" }, 1.12, c.t > t0 && c.t < t0 + 0.16 ? 1 : 0); fly(c, 3, t0 + 0.06, [-0.7, 0, 1.2], [-1.3, 3.2, 0.2], 2.6); fly(c, 4, t0 + 0.04, [0.1, 0, 1.45], [1.2, 4.4, 0.3], -2.4); fly(c, 5, t0 + 0.02, [0.85, 0, 1.2], [1.2, 2.8, 0.2], -2.6); impact(c, t0 + 0.05, [-0.75, 0.95, 1.7], 1.0); splash(c, t0 + 0.95, [2.6, WY, 1.2], 1.8); },
  // 9 chaos in the camp behind him
  9: (c) => { crowdV(c, 18, -6.2, -11.5, 1.2); axeman(c, AX, 0, { expr: "neutral" }); dust(c, 13, -3, 3, -10, -6, 5, 1.0); },
  // 10 one boot on, shield upside down
  10: (c) => { const u = c.t - ST(10); const hp2 = Math.abs(Math.sin(u * 8)); who(c, 202, { ...VIK(2), hat: "longhair" } as Outfit, "v2b", [-0.3, 0.14 * hp2, -6.4], { expr: "shock", look: 0.4, lean: 0.14 * Math.sin(u * 8), prop: P("handsUp") }); round(c, 1, [-0.35 + 0.1 * Math.sin(u * 8), 1.98 + 0.14 * hp2, -6.25], 0.66, 3.14 + 0.5 * Math.sin(u * 8)); vik(c, 5, [0.75, 0, -6.9], { expr: "nervous", look: -0.3, lean: 0.3 + 0.1 * Math.sin(u * 7), dy: -0.1 }, true); crowdV(c, 8, -8.5, -11, 1.3); sweat(c, [-0.05, 1.8, -6.2]); dust(c, 15, -1, 1, -6.6, -6.2, 3, 0.6); },
  // 11 the mail shirts, in the sun by the ships
  11: (c) => { glint(c, [-0.5, 0.95, 0.9], 0.35, 1); glint(c, [0.1, 0.6, 0.95], 0.25, 4); glint(c, [1.2, 0.8, -0.2], 0.3, 7); },
  // 12 the bored guard
  12: (c) => { const u = c.t - ST(12); who(c, 204, VIK(4), "v4", [0.75, 0, 0.9], { expr: u < 0.9 ? "whistle" : "smile_closed", look: 0.3, prop: P("spear"), lean: 0.05 * Math.sin(c.t * 2) }); const n = (u * 0.8) % 1; card(c, "noteS", 200, 260, (pen) => fxNote(pen, 0), [1.25 + 0.15 * Math.sin(n * 6), 1.75 + 0.5 * n, 1.0], 0.22, 0.28); },
  // 13 the bridge and the sign
  13: (c) => { axeman(c, AX, 0, { expr: "stern" }); armyE(c, 0, 5.0, 4, 3, (k) => ({ expr: "nervous", look: -0.3, dy: 0.02 * Math.sin(c.t * 8 + k) })); crowdV(c, 8, -5.6, -8.5, 1.1); card(c, "boardS", 900, 460, (pen) => fxBoard(pen, "STAMFORD BRIDGE", "1066"), [5.5, 1.28, 5.8], 1.6, 0.82, { rot: -0.03 }); },
  // 14 Hardrada and the raven banner
  14: (c) => { pole(c, [0.95, 0, -8.0], 2.65); raven(c, [0.45, 2.1, -7.95], 1.05); for (let v = 0; v < 6; v++) vik(c, v + 1, [-1.7 + 0.68 * v, 0, -9.2 - 0.6 * (v % 2)], { expr: v % 2 ? "grin" : "smug", look: 0.1 * (2 - v), dy: 0.02 * Math.sin(c.t * 4 + v) }); who(c, 2, HARD, "hard", [-0.25, 0, -7.6], { expr: "smug", look: 0.2, prop: P("swordUp"), dy: 0.02 * Math.sin(c.t * 3) }, 1.2); },
  // 15 sunbathing
  15: (c) => { for (let v = 0; v < 3; v++) { const p: V3 = [-0.95 + 0.95 * v, 0, -7.4 - 0.5 * (v % 2)]; who(c, 211 + v, { ...VIK(v + 1), hat: v === 1 ? "longhair" : "hair" } as Outfit, "sb" + v, p, { mode: "sit", expr: ["smile_closed", "relief", "whistle"][v] as FrontOpts["expr"], look: 0.2 * (v - 1), lean: 0.04 * Math.sin(c.t * 1.8 + v) }); } round(c, 2, [0.35, 0.5, -7.1], 0.75, 0.2); sweat(c, [-0.6, 1.2, -7.2], 1.3); sweat(c, [1.25, 1.15, -7.2], 1.2); for (let v = 0; v < 4; v++) vik(c, v + 7, [-2 + 1.3 * v, 0, -10.5], { expr: "grin", look: 0 }, false); },
  // 16 waiting for hostages, waving
  16: (c) => { who(c, 2, HARD, "hard", [-0.35, 0, -7.4], { expr: "grin", look: 0.2, wave: Math.sin(c.t * 9) }, 1.2); vik(c, 6, [0.75, 0, -7.7], { expr: "grin", look: -0.1, wave: Math.sin(c.t * 9 + 1) }, false); vik(c, 9, [-1.4, 0, -8.2], { expr: "smile_closed", look: 0.2 }, false); card(c, "welc", 1000, 240, (pen) => fxBanner(pen, "WELCOME HOSTAGES", "#3a6a5a"), [0.08, 0.98, -6.9], 1.62, 0.39, { rot: 0.02 * Math.sin(c.t * 3) }); },
  // 17 dust on the horizon
  17: (c) => { const u = c.t - ST(17); for (let k = 0; k < 16; k++) { const w = (c.t * 0.45 + hh(k, 81)) % 1, kk = q(0.1 + 0.6 * w, 12); card(c, `sm${kk}`, 300, 300, (pen) => fxSmoke(pen, kk * 0.7, [226, 204, 166]), [-9 + 18 * hh(k, 82), 1.2 + 4.2 * w * (0.6 + 0.6 * u), 44 + 4 * hh(k, 83)], (5 + 3 * w) * (0.7 + 0.3 * u), (4 + 2 * w) * (0.7 + 0.3 * u), { soft: true }); } for (let k = 0; k < 9; k++) glint(c, [-6 + 12 * hh(k, 84), 0.9 + 0.9 * hh(k, 85), 42], 1.5, k); for (let k = 0; k < 14; k++) eng(c, k, [-5.4 + 0.85 * k, 0, 41 + (k % 3)], { mode: "march", phase: ph(c, k, 2.2) }, true); },
  // 18 helmets glittering like ice
  18: (c) => { armyE(c, 0, 16 - 0.8 * (c.t - ST(18)), 6, 5, (k) => ({ mode: "march", phase: ph(c, k, 2.2), expr: "stern", look: 0 }), 0.62, 0.8); for (let k = 0; k < 12; k++) glint(c, [-1.5 + 3.0 * hh(k, 86), 1.75 + 0.45 * hh(k, 87), 15.3], 0.55, k + 20); dust(c, 17, -3, 3, 16, 20, 6, 1.6); },
  // 19 King Harold at the head of the column
  19: (c) => { const u = c.t - ST(19); armyE(c, 0, 13.2 - 0.9 * u, 5, 4, (k) => ({ mode: "march", phase: ph(c, k, 2.3), expr: k % 3 ? "stern" : "pained", look: 0 })); who(c, 3, HARR, "harr", [0, 0, 12.0 - 0.9 * u], { mode: "march", phase: c.t * 2.3, expr: "stern", prop: P("swordUp") }, 1.06); dust(c, 19, -2, 2, 12, 15, 5, 1.0); },
  // 20 the milestone
  20: (c) => { const u = c.t - ST(20); card(c, "mile", 420, 560, (pen) => fxMile(pen, "LONDON", "185", "MILES"), [0.28, 0.62, 21.0], 0.95, 1.27); for (let k = 0; k < 5; k++) eng(c, k, [2.2 - 1.0 * u + 0.8 * k - 0.6, 0, 22.2 + 0.4 * (k % 2)], { mode: "march", phase: ph(c, k, 1.8), expr: k % 2 ? "dazed" : "pained", look: -0.6, lean: 0.1 }, k % 2 === 0); dust(c, 21, -1.5, 2.5, 22, 23, 4, 0.8); },
  // 21 GO!
  21: (c) => { const u = c.t - ST(21); who(c, 2, HARD, "hard", [-0.45, 0, -7.4], { expr: u % 0.5 < 0.28 ? "laugh" : "shock", look: 0.6, prop: P("point"), lean: 0.04 * Math.sin(c.t * 8) }, 1.2); vik(c, 3, [0.95, 0, -8.0], { expr: "nervous", look: -0.5, prop: P("salute") }, false); vik(c, 8, [1.5, 0, -8.6], { expr: "shock", look: -0.5 }, false); crowdV(c, 6, -9.5, -11.5, 1.2); },
  // 22 riders racing
  22: (c) => { const u = c.t - ST(22); for (let k = 1; k >= 0; k--) { const x = -2.6 - 0.95 * k + 2.05 * u, z = -15.2 - 1.1 * k, bob = 0.14 * Math.abs(Math.sin(c.t * 11 + k)); vik(c, 12 + k, [x - 0.05, 0.62 + bob, z - 0.04], { mode: "sit", expr: k ? "shock" : "stern", look: 0.8, lean: -0.14 }, false, 0.92); horse(c, x, z, Math.sin(c.t * 11 + k), 2.35, k); } dust(c, 23, -4.2 + 2.05 * u, -2.4 + 2.05 * u, -15.4, -14.8, 6, 1.0); },
  // 23 he just stood there
  23: (c) => { crowdV(c, 5, -7.5, -10, 0.9); axeman(c, AX, 0, { expr: "neutral", look: 0 }); },
  // 24 the chronicler
  24: (c) => { who(c, 5, MONK, "monk", [0, 0, -1.05], { expr: "smug", look: -0.1, prop: P("quill"), headTilt: 2 * Math.sin(c.t * 1.5) }, 1.0); glow(c, [-0.62, 1.15, -0.55], 1.3, 1); },
  // 25 held it: the heap
  25: (c) => { crowdV(c, 8, -6.4, -9.5, 0.7); axeman(c, AX, 0, { expr: "pained", dy: 0.02 * Math.sin(c.t * 4) }); arrowC(c, [0.3, 1.0, AX[2] + 0.4], 0.5, 2.9); arrowC(c, [-0.32, 1.25, AX[2] + 0.4], 0.5, 0.2); sweat(c, [0.4, 1.9, 0.7], 1.2); },
  // 26 the dial creeps to III
  26: (c) => { const u = c.t - ST(26), a = q(92 - 47 * smooth(u / 0.75), 2); card(c, "dial" + a, 600, 600, (pen) => fxDial(pen, a), [DIAL[0], DIAL[1], -0.44], 1.3, 1.3); },
  // 27 one soldier looks up, then down
  27: (c) => { const u = c.t - ST(27), L = at(12, "axe") - ST(27); for (let k = 0; k < 4; k++) eng(c, k + 6, [-1.35 + 0.9 * k, 0, 6.6], { expr: "nervous", look: -0.2 }); who(c, 120, BOATM, "boatm", [0, 0, 5.6], { expr: u < L ? "awe" : "smug", look: u < L ? 0.2 : -0.3, headTilt: u < L ? -4 : 9 }); kite(c, 0, off(c, [0, 0, 5.6], -0.27, 0.78, 0.12), 0.5); },
  // 28 the gap
  28: (c) => { for (const s of [-1, 1]) card(c, "bootS" + s, 300, 300, (pen) => { pen.poly([[90, 10], [190, 10], [196, 190], [270, 230], [272, 270], [86, 270]], "#5a3826", 12); pen.band([[90, 60], [192, 60]], "#8a5a3a", 16, 5, "butt"); }, [s * 0.27 + 0.12, 0.17, 0.0], 0.34 * s, 0.34); },
  // 29 the little boat
  29: (c) => { const x = boatX(c.t, 29); who(c, 120, BOATM, "boatm", [x, WY + 0.3, 0.2], { mode: "sit", expr: "innocent", look: -0.2, lean: 0.03 * Math.sin(c.t * 2) }, 0.95); spearC(c, [x - 0.1, WY + 1.55, -0.28], 2.6, 0.12); card(c, "ripS", 400, 80, (pen) => { for (const k of [0, 1, 2]) pen.arc(200, 40, 190 - 50 * k, 30 - 8 * k, 10, 170, 5, "rgba(240,248,244,0.8)"); }, [x + 0.2, WY + 0.05, 0.95], 1.7, 0.3, { soft: true }); },
  // 30 the cutaway: him above, boat below
  30: (c) => { axeman(c, AX, 0, { expr: "stern", look: -0.5 }); const x = boatX(c.t, 30); who(c, 120, BOATM, "boatm", [x, WY + 0.12, 0.42], { mode: "sit", expr: "innocent", look: 0.2 }, 0.78); },
  // 31 light through the gap
  31: (c) => { who(c, 120, BOATM, "boatm", [GAPX, WY + 0.12, 0.42], { mode: "sit", expr: "awe", look: 0.1, headTilt: -5 }, 0.78); card(c, "ray", 200, 600, (pen) => { const g = pen.g, gr = g.createLinearGradient(0, 0, 0, 600); gr.addColorStop(0, "rgba(255,244,190,0.85)"); gr.addColorStop(1, "rgba(255,240,180,0)"); g.fillStyle = gr; g.beginPath(); g.moveTo(84, 0); g.lineTo(116, 0); g.lineTo(190, 600); g.lineTo(10, 600); g.fill(); }, [GAPX + 0.5, -0.72, 0.46], 0.62, 1.3, { soft: true }); },
  // 32 the spear
  32: (c) => { const u = c.t - ST(32); spearC(c, [GAPX + 0.6, -0.95 + 0.05 * u, 0.1], 1.7, 0.0); who(c, 120, BOATM, "boatm", [GAPX, WY + 0.12, 0.5], { mode: "sit", expr: "smug", look: -0.3 }, 0.78); glint(c, [GAPX + 0.75, -0.22, 0.1], 0.3, 3); },
  // 33 straight up
  33: (c) => { const u = c.t - ST(33), t0 = 0.22, k = u < t0 ? -0.12 * smooth(u / t0) : easeOut((u - t0) / 0.1); const hop2 = u > t0 + 0.05 ? 0.3 * Math.sin(Math.PI * Math.min(1, (u - t0 - 0.05) / 0.55)) : 0; axeman(c, AX, u > t0 ? 0.28 : 0, { expr: u > t0 + 0.03 ? "shock" : "neutral", dy: hop2, look: 0 }); spearC(c, [GAPX + 0.5, -1.35 + 0.95 * k, 0.3], 1.9); who(c, 120, BOATM, "boatm", [GAPX, WY + 0.12 + 0.06 * k, 0.5], { mode: "sit", expr: u > t0 ? "laugh" : "stern", look: 0, prop: P("handsUp") }, 0.78); impact(c, ST(33) + t0 + 0.04, [1.4, 0.25, 0.35], 0.8); },
  // 34 the axe drops on the planks
  34: (c) => { puff(c, ST(34) + 0.22, [0.2, 0.15, 0.9], 0.9); puff(c, ST(34) + 0.24, [-0.5, 0.12, 0.9], 0.7); },
  // 35 the English pour across
  35: (c) => { const u = c.t - ST(35); for (let k = 13; k >= 0; k--) { const z = ((0.95 * k - 2.6 * u) % 13.3 + 13.3) % 13.3 - 3.6; eng(c, k, [-0.62 + 0.62 * (k % 3), 0, z], { mode: "march", phase: ph(c, k, 3), expr: k % 2 ? "laugh" : "stern", lean: 0.04 * Math.sin(k) }, true); } dust(c, 25, -1, 1, -5, -3.5, 4, 0.8); },
  // 36 reinforcements in full armour
  36: (c) => { const u = c.t - ST(36); for (let k = 8; k >= 0; k--) vik(c, k + 20, [-1.15 + 0.78 * (k % 4) + 0.35 * (k >> 2), 0, -13.5 - 0.9 * (k >> 2) + 0.75 * u], { mode: "march", phase: ph(c, k, 3), expr: ["pained", "dazed", "pained", "shock"][k % 4], lean: 0.08 * Math.sin(c.t * 6 + k) }, true, 1, true); for (let k = 0; k < 5; k++) sweat(c, [-1.0 + 0.5 * k, 1.75 + 0.15 * (k % 2), -13.2 + 0.75 * u], 1.5); dust(c, 27, -2, 2, -14.5, -12.5, 6, 1.1); },
  // 37 half dead
  37: (c) => { const u = c.t - ST(37); vik(c, 20, [-0.55, 0, -7.4], { mode: "sit", expr: "dazed", lean: 0.08 * Math.sin(c.t * 5) }, false, 1, true); vik(c, 21, [0.55, 0, -7.8], { expr: "pained", lean: 0.2 + 0.05 * Math.sin(c.t * 7), dy: -0.06 + 0.02 * Math.sin(c.t * 7) }, false, 1, true); vik(c, 23, [1.5, 0, -8.6], { mode: "sit", expr: "dazed" }, false, 1, true); vik(c, 22, [-1.5, 0, -8.4], { expr: "pained", lean: -0.15 }, true, 1, true); sweat(c, [-0.15, 1.2, -7.2], 1.6); sweat(c, [0.95, 1.85, -7.6], 1.6); steam(c, [-0.55, 1.5, -7.2], 0.4); steam(c, [0.6, 2.1, -7.6], 0.4); void u; },
  // 38 off with the mail
  38: (c) => { const u = c.t - ST(38); for (let k = 0; k < 4; k++) vik(c, k + 2, [-1.15 + 0.76 * k, 0, -7.6 - 0.5 * (k % 2)], { expr: k % 2 ? "relief_open" : "relief", prop: P("handsUp"), dy: 0.05 * Math.abs(Math.sin(c.t * 7 + k)) }, false); for (let k = 0; k < 6; k++) { const v = u - 0.14 * k + 0.2; if (v < 0) continue; const x = -1.1 + 0.44 * k + (k % 2 ? 0.7 : -0.6) * v, y = 1.5 + 3.1 * v - 4.4 * v * v; if (y < 0.3) { mailShirt(c, [x, 0.36, -6.9 + 0.08 * k], 0.7, 1.2 + k); continue; } mailShirt(c, [x, y, -6.9 + 0.08 * k], 0.72, (k % 2 ? 3 : -3) * v); } },
  // 39 the empty bridge
  39: (c) => { dust(c, 29, -1.5, 1.5, -2, 0, 2, 0.6); },
  // 40 the parchment
  40: () => {},
  // 41 there... and gone
  41: (c) => { const t0 = at(16, "doubt") - 0.03; if (c.t < t0) axeman(c, AX, 0, { expr: "neutral", look: 0 }); for (const [dx, y, w] of [[0, 1.1, 1.9], [-0.4, 0.6, 1.3], [0.45, 1.6, 1.3], [0, 0.4, 1.2]] as number[][]) { const u = (c.t - t0) / 0.75; if (u >= 0 && u < 1) { const kk = q(u, 16); card(c, `sm2${kk}`, 300, 300, (pen) => fxSmoke(pen, 0.15 + 0.5 * kk, [244, 236, 222]), [dx * (1 + u), y + 0.4 * u, AX[2] + 0.4], w * (0.8 + 0.5 * u), w * (0.8 + 0.5 * u), { soft: true }); } } if (c.t > t0 + 0.2) ques(c, t0 + 0.25, [0, 1.25, AX[2] + 0.3], 0.55); },
  // 42 the invasion fleet
  42: () => {},
  // 43 a dragon prow
  43: () => {},
  // 44 twenty-four ships
  44: () => {},
  // 45 the survivors look back
  45: (c) => { const bob = 0.12 * Math.sin(c.t * 1.5), z = -0.4 * (c.t - ST(45)); for (let k = 0; k < 3; k++) vik(c, [2, 5, 10][k], [0.28 + 0.68 * k, 0.42 + bob, 3.7 - 0.25 * (k % 2) + z], { expr: ["sad", "pained", "sad"][k] as FrontOpts["expr"], look: 0.1 * (1 - k) }, false, 0.95); },
};
export type { BearOpts, DogOpts };
