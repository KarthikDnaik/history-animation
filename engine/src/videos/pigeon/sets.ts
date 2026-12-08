// Places and cast of "Castle Itter" (5 May 1945; 9:16 short, house style).
import * as THREE from "three";
import { VfxRig, battle, forestAir, featherBurst } from "./vfx";
import { Batch, boxGeo, V, lam, M4, plane, hills, beamBetween, palm, scrub, fortWall, MAT, block, ship, crate, tent, earthHD } from "./props3d";
import { sherman, tree, bike, sandbags, grassTex, dirtTex } from "../ghost/sets";
import { Kit, quad, tri } from "./build";
import { rep, ctex, rng, cloudHD, stone, water } from "./paint";
import { NOINK } from "./ink";
import { room2, bookcase, table2, chair } from "./decor";
import { fxNote, bearSide, BearOpts, dogSide, DogOpts, fxZ, lionSide, LionOpts, fxOwl, fxMuzzle, fxBurst } from "./toon";
import { fxHeartFx, fxQuestion, henSide, Expr } from "./toon";
import { Pen, SKINS, INK, fxPuff, fxConfetti, Outfit, FrontOpts, fxWord, fxBanner, fxCal, fxSay, fxScore, rrect, txt, fxDoc, fxThink, fxPlane, fxX, fxSmoke, fxBoom } from "./toon";
import { Stage, CamInfo, person, blob, lidAt, hh, q, Who, tier, light2D } from "./cast";
import { V3, smooth, clamp01, LEAD, SetId, at, atN, lineStart, lineEnd, SHOTS, FPS, TOTAL, easeOut, MISS } from "./story";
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
// "Project Pigeon" (B. F. Skinner's pigeon-guided missile, 1943-44; Project Orcon 1948-53). Three places:
//   lab  : Skinner's 1940s lab (bench with the pecking box, tally counter, chalkboard, cages, committee table)
//   cone : inside the missile's nose: three stacked pigeon cubbies, each with a tilted screen showing the target ship
//   sea  : open sea, a grey warship far ahead and the olive glide missile flying at it (MISS path in story.ts)
// =====================================================================================================================
const txtLines = (g: CanvasRenderingContext2D, lines: [string, number, string, string?][], cx: number) => { g.textAlign = "center"; for (const [s, y, font, col] of lines) { g.fillStyle = col ?? "#2a2018"; g.font = font; g.fillText(s, cx, y); } };
const box3 = (b: Batch, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, mat: THREE.Material) => b.add(boxGeo(V(x0, y0, z0), V(x1, y1, z1)), mat);
const wallSheet = (b: Batch, key: string, tex: () => THREE.Texture, x: number, y: number, z: number, w: number, h: number) =>
  b.add(new THREE.PlaneGeometry(w, h).translate(x, y, z), lam(key, () => ({ map: tex() })));
const sideSheet = (b: Batch, key: string, tex: () => THREE.Texture, x: number, y: number, z: number, w: number, h: number, ry: number) =>
  b.add(new THREE.PlaneGeometry(w, h).rotateY(ry).translate(x, y, z), lam(key, () => ({ map: tex() })));

// ---------------- textures ----------------
/** riveted, painted olive metal with grime (inside the nose cone) */
const metalTex = () => ctex("metalP", 1024, 1024, (g, r) => {
  g.fillStyle = "#5c6248"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 60; i++) blot(g, r() * 1024, r() * 1024, U2(r, 50, 220), r() < 0.7 ? "40,36,24" : "200,196,160", U2(r, 0.06, 0.16));
  for (let row = 0; row < 4; row++) {
    g.fillStyle = "rgba(30,28,18,0.55)"; g.fillRect(0, row * 256, 1024, 5); g.fillStyle = "rgba(230,226,190,0.16)"; g.fillRect(0, row * 256 + 5, 1024, 4);
    for (let x = 16; x < 1024; x += 40) { g.fillStyle = "rgba(30,28,18,0.6)"; g.beginPath(); g.arc(x, row * 256 + 22, 6, 0, 6.3); g.fill(); g.fillStyle = "rgba(240,236,200,0.35)"; g.beginPath(); g.arc(x - 1.5, row * 256 + 20.5, 2.5, 0, 6.3); g.fill(); }
  }
  for (let i = 0; i < 26; i++) { const x = r() * 1024, y0 = r() * 900, gr = g.createLinearGradient(0, y0, 0, y0 + 160); gr.addColorStop(0, "rgba(60,40,20,0.22)"); gr.addColorStop(1, "rgba(60,40,20,0)"); g.fillStyle = gr; g.fillRect(x, y0, U2(r, 4, 14), 160); }
  speck(g, r, 1024, 1024, 9000, 0.06);
});
/** painted plywood */
const plyTex = () => ctex("plyP", 512, 512, (g, r) => {
  g.fillStyle = "#c49a62"; g.fillRect(0, 0, 512, 512);
  for (let k = 0; k < 50; k++) { g.strokeStyle = `rgba(120,70,30,${U2(r, 0.06, 0.18)})`; g.lineWidth = U2(r, 1, 4); const y0 = 512 * r(); g.beginPath(); g.moveTo(0, y0); for (let x = 0; x <= 512; x += 24) g.lineTo(x, y0 + 8 * Math.sin(x / 90 + k) + 3 * Math.sin(x / 21 + k)); g.stroke(); }
  for (let i = 0; i < 18; i++) blot(g, r() * 512, r() * 512, U2(r, 30, 120), r() < 0.6 ? "70,40,15" : "255,236,200", 0.1);
  speck(g, r, 512, 512, 3000, 0.05);
});
/** chalkboard: pigeon -> missile -> ship, "PIGEON GUIDANCE" */
const chalkTex = () => ctex("chalkP", 1024, 640, (g, r) => {
  g.fillStyle = "#2c3a30"; g.fillRect(0, 0, 1024, 640);
  for (let i = 0; i < 40; i++) blot(g, r() * 1024, r() * 640, U2(r, 40, 200), "200,210,200", U2(r, 0.03, 0.08));
  g.strokeStyle = "rgba(240,240,230,0.9)"; g.fillStyle = "rgba(240,240,230,0.92)"; g.lineWidth = 7; g.lineCap = "round"; g.lineJoin = "round";
  g.font = "bold 70px 'Comic Sans MS', 'Segoe Print', cursive"; g.textAlign = "center"; g.fillText("PIGEON GUIDANCE", 512, 100);
  // pigeon
  g.beginPath(); g.ellipse(170, 360, 90, 55, 0, 0, 6.3); g.stroke(); g.beginPath(); g.arc(255, 300, 34, 0, 6.3); g.stroke();
  g.beginPath(); g.moveTo(287, 296); g.lineTo(318, 308); g.lineTo(287, 316); g.stroke(); g.beginPath(); g.arc(262, 292, 6, 0, 6.3); g.fill();
  g.beginPath(); g.moveTo(80, 350); g.lineTo(40, 330); g.lineTo(44, 384); g.closePath(); g.stroke(); g.beginPath(); g.moveTo(150, 412); g.lineTo(145, 460); g.moveTo(190, 412); g.lineTo(192, 460); g.stroke();
  // arrow
  g.beginPath(); g.moveTo(360, 330); g.lineTo(470, 330); g.moveTo(445, 305); g.lineTo(472, 330); g.lineTo(445, 355); g.stroke();
  // missile
  g.beginPath(); g.moveTo(500, 330); g.lineTo(540, 300); g.lineTo(700, 300); g.lineTo(760, 330); g.lineTo(700, 360); g.lineTo(540, 360); g.closePath(); g.stroke();
  g.beginPath(); g.moveTo(560, 300); g.lineTo(530, 260); g.moveTo(560, 360); g.lineTo(530, 400); g.stroke();
  // ship + X
  g.beginPath(); g.moveTo(800, 470); g.lineTo(990, 470); g.lineTo(970, 510); g.lineTo(820, 510); g.closePath(); g.stroke(); g.strokeRect(860, 430, 60, 40); g.strokeRect(880, 395, 16, 35);
  g.beginPath(); g.moveTo(770, 340); g.quadraticCurveTo(880, 330, 890, 410); g.stroke();
  g.font = "bold 56px 'Comic Sans MS', cursive"; g.fillText("= BOOM", 860, 590); g.fillText("x 3 birds", 190, 560);
  speck(g, r, 1024, 640, 4000, 0.05);
});
const calTex43 = () => ctex("cal43", 512, 640, (g, r) => {
  g.fillStyle = "#f2ead4"; g.fillRect(0, 0, 512, 640);
  for (let i = 0; i < 14; i++) blot(g, r() * 512, r() * 640, U2(r, 30, 120), "150,120,80", 0.08);
  g.fillStyle = "#a82828"; g.fillRect(0, 0, 512, 170);
  txtLines(g, [["JUNE", 120, "bold 100px Georgia, serif", "#f6eed8"], ["1943", 420, "bold 210px Georgia, serif", "#2a2018"]], 256);
  g.strokeStyle = "rgba(60,40,30,0.3)"; g.lineWidth = 2; for (let k = 0; k <= 2; k++) { g.beginPath(); g.moveTo(26, 480 + 50 * k); g.lineTo(486, 480 + 50 * k); g.stroke(); }
});
/** the view through the lab window: flour mill silos + Minneapolis sky */
const millTex = () => ctex("millP", 512, 700, (g, r) => {
  const sky = g.createLinearGradient(0, 0, 0, 500); sky.addColorStop(0, "#8fb8dc"); sky.addColorStop(1, "#e8e4d4"); g.fillStyle = sky; g.fillRect(0, 0, 512, 700);
  for (let k = 0; k < 4; k++) { g.fillStyle = k % 2 ? "#d8ccb0" : "#cfc2a4"; g.fillRect(40 + 90 * k, 260 - 20 * (k % 2), 80, 440); g.fillStyle = "rgba(60,40,20,0.18)"; g.fillRect(40 + 90 * k + 56, 260, 24, 440); }
  g.fillStyle = "#b8584a"; g.fillRect(30, 220, 380, 46); g.fillStyle = "#f6eed8"; g.font = "bold 34px Georgia, serif"; g.textAlign = "center"; g.fillText("FLOUR MILL", 220, 256);
  for (let i = 0; i < 20; i++) blot(g, r() * 512, r() * 300, U2(r, 30, 80), "255,255,255", 0.2);
});
const signTex = () => ctex("signP", 600, 200, (g) => { g.fillStyle = "#e8dcc0"; g.fillRect(0, 0, 600, 200); g.strokeStyle = "#2a2018"; g.lineWidth = 10; g.strokeRect(8, 8, 584, 184); txtLines(g, [["PROJECT PIGEON", 92, "bold 64px Georgia, serif"], ["authorised personnel only", 152, "italic 36px Georgia, serif"]], 300); });
/** painted sea with whitecaps (tile ~24 m) */
const seaTex = () => ctex("seaP", 1024, 1024, (g, r) => {
  g.fillStyle = "#2f6a86"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 60; i++) blot(g, r() * 1024, r() * 1024, U2(r, 60, 240), r() < 0.5 ? "20,60,90" : "90,150,170", U2(r, 0.1, 0.25));
  g.lineCap = "round";
  for (let i = 0; i < 160; i++) { const x = r() * 1024, y = r() * 1024, L = U2(r, 20, 70); g.strokeStyle = `rgba(30,70,100,${U2(r, 0.3, 0.6)})`; g.lineWidth = U2(r, 3, 7); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + L / 2, y - 8, x + L, y); g.stroke(); }
  for (let i = 0; i < 70; i++) { const x = r() * 1024, y = r() * 1024, L = U2(r, 14, 46); g.strokeStyle = `rgba(240,248,250,${U2(r, 0.5, 0.9)})`; g.lineWidth = U2(r, 3, 6); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + L / 2, y - 6, x + L, y); g.stroke(); }
});
const olive = () => lam("olivePM", () => ({ map: ctex("oliveP", 512, 512, (g, r) => { g.fillStyle = "#6e7048"; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 40; i++) blot(g, r() * 512, r() * 512, U2(r, 30, 140), r() < 0.6 ? "40,40,20" : "200,200,150", U2(r, 0.06, 0.16)); speck(g, r, 512, 512, 4000, 0.06); }) }));
const greyHull = () => lam("hullPM", () => ({ map: ctex("hullP", 512, 512, (g, r) => { g.fillStyle = "#7a8088"; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 40; i++) blot(g, r() * 512, r() * 512, U2(r, 30, 140), r() < 0.6 ? "40,44,50" : "200,206,214", U2(r, 0.06, 0.16)); for (let i = 0; i < 20; i++) { const x = r() * 512; g.fillStyle = "rgba(90,60,40,0.25)"; g.fillRect(x, 200 + r() * 200, U2(r, 3, 9), 300); } }) }));

// ---------------- 3D props ----------------
/** the olive glide missile, nose toward -z, length ~3.6 m, origin at its centre; three glass lenses in the nose */
const missile = (b: Batch) => {
  const O = olive(), N = C("#8a8c74"), GL = lam("lensM", () => ({ color: "#bfe0f0", emissive: "#5a8aa8", emissiveIntensity: 0.6 }));
  b.add(new THREE.CylinderGeometry(0.32, 0.3, 2.4, 24).rotateX(Math.PI / 2).translate(0, 0, 0.2), O);
  b.add(new THREE.SphereGeometry(0.32, 24, 16).scale(1, 1, 2.2).translate(0, 0, -1.0), N); // ogive nose (front half shows)
  b.add(new THREE.CylinderGeometry(0.33, 0.33, 0.06, 24).rotateX(Math.PI / 2).translate(0, 0, -1.0), C("#3a3a2c"));
  for (let k = 0; k < 3; k++) { const a = -Math.PI / 2 + (k * 2 * Math.PI) / 3; const p = V(0.15 * Math.cos(a), 0.15 * Math.sin(a), -1.63); b.add(new THREE.CylinderGeometry(0.09, 0.09, 0.05, 18).rotateX(Math.PI / 2).translate(p.x, p.y, p.z), C("#c8a050")); b.add(new THREE.CircleGeometry(0.072, 18).rotateY(Math.PI).translate(p.x, p.y, p.z - 0.032), GL); }
  // wings + tail fins
  b.add(new THREE.BoxGeometry(2.6, 0.04, 0.55).translate(0, 0, 0.15), O);
  b.add(new THREE.BoxGeometry(0.9, 0.035, 0.35).translate(0, 0, 1.25), O); b.add(new THREE.BoxGeometry(0.035, 0.8, 0.35).translate(0, 0.1, 1.25), O);
  b.add(new THREE.CylinderGeometry(0.3, 0.2, 0.25, 24).rotateX(Math.PI / 2).translate(0, 0, 1.5), C("#4a4a38"));
  // white star roundels on the wings
  for (const s of [-1, 1]) b.add(new THREE.CircleGeometry(0.16, 5).rotateX(-Math.PI / 2).translate(s * 0.9, 0.022, 0.15), C("#f2f0e6"));
};
/** a grey warship, bow toward -x, length ~46 m */
const warship = (b: Batch, x: number, z: number) => {
  const H = greyHull(), D = C("#5c6068"), DK = C("#3a3c42");
  b.add(new THREE.BoxGeometry(40, 4.5, 7).translate(x, 1.2, z), H);
  b.add(new THREE.BoxGeometry(5, 4.5, 5).rotateY(Math.PI / 4).scale(1.4, 1, 1).translate(x - 20, 1.2, z), H);
  b.add(new THREE.BoxGeometry(9, 3.5, 5).translate(x + 2, 5.2, z), D); b.add(new THREE.BoxGeometry(4.5, 2.5, 4).translate(x + 1, 8.2, z), D);
  b.add(new THREE.CylinderGeometry(1.1, 1.3, 5, 16).translate(x + 7, 8, z), DK);
  b.add(new THREE.CylinderGeometry(0.15, 0.15, 10, 6).translate(x - 1, 13, z), DK);
  for (const gx of [-12, -6, 14]) { b.add(new THREE.CylinderGeometry(1.6, 1.8, 1.4, 16).translate(x + gx, 4.1, z), D); b.add(new THREE.CylinderGeometry(0.18, 0.18, 5, 8).rotateZ(Math.PI / 2).translate(x + gx + (gx > 0 ? 3 : -3), 4.3, z), DK); }
};
/** the pecking box: an open-front plywood box with a tilted target screen on its right (screen drawn as a card) */
const peckBox = (b: Batch, x: number, y: number, z: number, w = 0.62, h = 0.46, d = 0.46) => {
  const P = lam("plyM", () => ({ map: plyTex() }));
  box3(b, x - w / 2, y, z - d / 2, x + w / 2, y + 0.03, z + d / 2, P); box3(b, x - w / 2, y + h - 0.03, z - d / 2, x + w / 2, y + h, z + d / 2, P);
  box3(b, x - w / 2, y, z - d / 2, x - w / 2 + 0.03, y + h, z + d / 2, P); box3(b, x + w / 2 - 0.03, y, z - d / 2, x + w / 2, y + h, z + d / 2, P);
  box3(b, x - w / 2, y, z - d / 2, x + w / 2, y + h, z - d / 2 + 0.02, lam("plyIn", () => ({ map: plyTex(), color: "#b8a890" })));
  // brass lens tube on the right wall feeding the screen
  b.add(new THREE.CylinderGeometry(0.035, 0.035, 0.12, 14).rotateZ(Math.PI / 2).translate(x + w / 2 + 0.05, y + h * 0.5, z), C("#c8a050"));
  // grain cup under the screen
  b.add(new THREE.CylinderGeometry(0.05, 0.04, 0.05, 14).translate(x + w / 2 - 0.13, y + 0.055, z + 0.1), C("#8a8a90"));
};
/** a mechanical tally counter (digits drawn as a card on its face) */
const counter = (b: Batch, x: number, y: number, z: number) => { box3(b, x - 0.16, y, z - 0.08, x + 0.16, y + 0.14, z + 0.08, C("#3a3a3e")); box3(b, x - 0.13, y + 0.14, z - 0.05, x + 0.13, y + 0.16, z + 0.05, C("#c8a050")); b.add(new THREE.CylinderGeometry(0.012, 0.012, 0.16, 8).rotateZ(Math.PI / 2).translate(x - 0.24, y + 0.07, z), C("#2a2a2e")); };
/** a black electronic guidance box with dials and two valves (sparks + smoke are cards) */
const eBox = (b: Batch, x: number, y: number, z: number) => {
  box3(b, x - 0.24, y, z - 0.16, x + 0.24, y + 0.3, z + 0.16, C("#2c2c30"));
  for (const dx of [-0.13, 0.0, 0.13]) { b.add(new THREE.CylinderGeometry(0.04, 0.04, 0.02, 16).rotateX(Math.PI / 2).translate(x + dx, y + 0.18, z + 0.17), C("#e8e0c8")); b.add(new THREE.BoxGeometry(0.008, 0.03, 0.01).translate(x + dx, y + 0.19, z + 0.18), C("#c02828")); }
  for (const dx of [-0.1, 0.1]) { b.add(new THREE.CylinderGeometry(0.035, 0.035, 0.12, 12).translate(x + dx, y + 0.36, z - 0.05), lam("valveM", () => ({ color: "#d8c8a8", emissive: "#ff8830", emissiveIntensity: 1.2, transparent: true, opacity: 0.85 }))); b.add(new THREE.SphereGeometry(0.035, 12, 8).translate(x + dx, y + 0.42, z - 0.05), lam("valveM", () => ({ color: "#d8c8a8", emissive: "#ff8830", emissiveIntensity: 1.2, transparent: true, opacity: 0.85 }))); }
  for (let k = 0; k < 4; k++) b.add(beamBetween(V(x - 0.24, y + 0.05 + 0.04 * k, z), V(x - 0.5, y, z + 0.1 * k), 0.008, 5), C(["#c02828", "#2a6ab0", "#e8c040", "#2a2a2a"][k]));
};
/** a wire pigeon cage (frame + bars), birds inside are cards */
const cage = (b: Batch, x: number, y: number, z: number, w = 0.5, h = 0.4, d = 0.38) => {
  const M = C("#b0a890");
  box3(b, x - w / 2, y, z - d / 2, x + w / 2, y + 0.03, z + d / 2, W_("cageB", "#7a5030"));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.add(beamBetween(V(x + sx * w / 2, y, z + sz * d / 2), V(x + sx * w / 2, y + h, z + sz * d / 2), 0.008, 4), M);
  for (let k = 0; k <= 8; k++) { const xx = x - w / 2 + (k * w) / 8; b.add(beamBetween(V(xx, y, z + d / 2), V(xx, y + h, z + d / 2), 0.004, 3), M); }
  b.add(new THREE.BoxGeometry(w, 0.01, d).translate(x, y + h, z), M);
};

// ---------------- LAB ----------------
// bench along the back wall (top y 0.9, front edge z -2.2); pecking box PBOX on it; tally counter CNT; e-box EBX;
// chalkboard (-2.6, 1.75, -2.98); calendar CAL43 (1.55, 1.85); clock CLK (0.55, 2.4); window (-1.0, 2.0);
// cages on shelves at x 2.3-3.5; committee table CT (-2.6, z 0.35) with officials at z 0.95 (they face -z);
// the cheque / folder lie on CT at DOCP. Front wall z 4 (door, filing cabinet).
export const BT = 0.9, PBOX: V3 = [0, BT, -2.55], CNT: V3 = [0.62, BT, -2.42], EBX: V3 = [-1.15, BT, -2.5];
export const CAL43: V3 = [1.55, 1.85, -2.98], CLK: V3 = [0.55, 2.42, -2.97], CT: V3 = [-2.6, 0, 0.35], DOCP: V3 = [-2.5, 0.79, 0.3];
/** screen centre inside the pecking box (tilted 45 deg toward the pigeon and the lens) */
export const PSCR: V3 = [PBOX[0] + 0.19, BT + 0.22, PBOX[2] + 0.02];
const lab = (s: SetBuild) => {
  const { b } = s;
  const WALL = lam("labWall", () => ({ map: rep(plasterTex("lab", "#c9b48e", "90,70,50"), 3, 1.2) }));
  b.add(new THREE.PlaneGeometry(9, 3.4).translate(0, 1.7, -3), WALL);
  for (const sx of [-1, 1]) b.add(new THREE.PlaneGeometry(8, 3.4).rotateY(-sx * Math.PI / 2).translate(sx * 4.2, 1.7, 0.5), WALL);
  b.add(new THREE.PlaneGeometry(9, 3.4).rotateY(Math.PI).translate(0, 1.7, 4), WALL);
  grime(b, -4.2, 4.2, -2.97, 3.4);
  b.add(plane(-4.2, 4.2, -3, 4, 1, 0), lam("labFloor", () => ({ map: rep(boardsTex("labF", [150, 104, 64]), 3, 3) })));
  b.add(new THREE.PlaneGeometry(10, 8).rotateX(Math.PI / 2).translate(0, 3.4, 0.5), C("#5a4430"));
  for (let k = 0; k < 4; k++) b.add(boxGeo(V(-4.2, 3.18, -2.6 + 1.8 * k), V(4.2, 3.4, -2.35 + 1.8 * k)), W_("beamL", "#4a2e1a"));
  // wainscot
  b.add(new THREE.PlaneGeometry(8.4, 0.9).translate(0, 0.45, -2.985), W_("wains", "#6a4428"));
  // bench
  const T = W_("bench", "#8a5a32");
  box3(b, -1.7, BT - 0.06, -2.95, 1.7, BT, -2.2, T);
  for (const x of [-1.6, 1.6]) for (const z of [-2.85, -2.3]) box3(b, x - 0.04, 0, z - 0.04, x + 0.04, BT - 0.06, z + 0.04, T);
  box3(b, -1.65, 0.25, -2.9, 1.65, 0.29, -2.25, T);
  peckBox(b, PBOX[0], PBOX[1], PBOX[2]);
  counter(b, CNT[0], CNT[1], CNT[2]);
  eBox(b, EBX[0], EBX[1], EBX[2]);
  // grain sack + scoop, jars, a desk lamp
  b.add(new THREE.CylinderGeometry(0.16, 0.2, 0.42, 14).translate(1.2, BT + 0.21, -2.6), lam("sackM", () => ({ color: "#c8b080" })));
  b.add(new THREE.SphereGeometry(0.15, 14, 8, 0, 6.3, 0, 1.2).translate(1.2, BT + 0.36, -2.6), lam("grainM", () => ({ color: "#d8b060" })));
  for (let k = 0; k < 3; k++) b.add(new THREE.CylinderGeometry(0.05, 0.05, 0.16, 12).translate(-0.55 + 0.12 * k, BT + 0.08, -2.8), lam("jarM", () => ({ color: "#a8c0b8", transparent: true, opacity: 0.7 })));
  b.add(beamBetween(V(-0.75, BT, -2.75), V(-0.6, BT + 0.55, -2.7), 0.012, 6), C("#2a4a3a")); b.add(new THREE.ConeGeometry(0.12, 0.14, 16, 1, true).translate(-0.5, BT + 0.55, -2.6), lam("shadeM", () => ({ color: "#2f5a46", side: THREE.DoubleSide })));
  b.add(new THREE.SphereGeometry(0.04, 10, 8).translate(-0.5, BT + 0.5, -2.6), lam("bulbM", () => ({ color: "#fff4d0", emissive: "#ffcc70", emissiveIntensity: 3 })));
  // wall: chalkboard, window, calendar, sign
  box3(b, -3.45, 1.15, -2.99, -1.75, 2.35, -2.95, W_("cbF", "#5a3a22")); wallSheet(b, "chalkM", chalkTex, -2.6, 1.75, -2.945, 1.6, 1.0);
  box3(b, -3.4, 1.12, -2.95, -1.8, 1.16, -2.85, W_("cbF", "#5a3a22"));
  wallSheet(b, "millM", millTex, -0.95, 2.05, -2.99, 0.8, 1.0); box3(b, -1.4, 1.5, -2.99, -0.5, 1.56, -2.86, W_("winF", "#5a3a22"));
  for (const x of [-1.38, -0.52]) box3(b, x - 0.03, 1.55, -2.99, x + 0.03, 2.58, -2.9, W_("winF", "#5a3a22")); box3(b, -1.4, 2.54, -2.99, -0.5, 2.6, -2.9, W_("winF", "#5a3a22")); box3(b, -0.98, 1.55, -2.99, -0.92, 2.58, -2.92, W_("winF", "#5a3a22"));
  wallSheet(b, "cal43M", calTex43, CAL43[0], CAL43[1], CAL43[2], 0.5, 0.62);
  wallSheet(b, "signM", signTex, 0.5, 1.6, -2.985, 0.6, 0.2);
  b.add(new THREE.CylinderGeometry(0.2, 0.2, 0.05, 28).rotateX(Math.PI / 2).translate(CLK[0], CLK[1], CLK[2] - 0.02), W_("clkF", "#5a3a22"));
  // cages on two shelves, right
  for (const y of [0.0, 1.2]) { box3(b, 2.1, y + 0.9, -2.95, 3.9, y + 0.94, -2.45, W_("shelf", "#6a4428")); }
  for (let k = 0; k < 3; k++) { cage(b, 2.4 + 0.6 * k, 0.94, -2.7); cage(b, 2.4 + 0.6 * k, 2.14, -2.7); }
  box3(b, 2.1, 0, -2.95, 2.16, 2.2, -2.45, W_("shelf", "#6a4428")); box3(b, 3.84, 0, -2.95, 3.9, 2.2, -2.45, W_("shelf", "#6a4428"));
  chair(b, 1.05, -1.55, 0, "#4a2a18", "#7a3a2a");
  // committee table + chairs (officials face -z)
  plankTable(b, CT[0], CT[2], 1.9, 0.8, 0.76);
  for (const x of [-3.2, -2.6, -2.0]) chair(b, x, CT[2] + 0.6, Math.PI, "#4a2a18", "#2a4a3a");
  b.add(new THREE.CylinderGeometry(0.05, 0.04, 0.09, 12).translate(-3.05, 0.81, 0.2), C("#f2f0ea")); b.add(new THREE.CylinderGeometry(0.04, 0.04, 0.2, 10).translate(-1.95, 0.86, 0.15), lam("bottleW", () => ({ color: "#9ab8b0", transparent: true, opacity: 0.6 })));
  // front wall: door + filing cabinet + coat rack
  box3(b, -0.6, 0, 3.94, 0.4, 2.2, 3.99, W_("door", "#6a3e22")); b.add(new THREE.SphereGeometry(0.04, 10, 8).translate(0.25, 1.05, 3.92), C("#c8a050"));
  box3(b, -3.8, 0, 3.4, -3.1, 1.35, 3.95, C("#6a7058")); for (let k = 0; k < 3; k++) box3(b, -3.7, 0.15 + 0.42 * k, 3.38, -3.2, 0.45 + 0.42 * k, 3.4, C("#7a8068"));
  box3(b, -2.6, 0, 3.6, -2.55, 1.8, 3.65, W_("rack", "#4a2a18"));
  bookcase(b, -4.0, 1.2, 1.4, 2.2, "#3a2418");
  const h = handMesh(); h.visible = false; s.root.add(h); s.dyn.hand = h;
};

// ---------------- CONE ----------------
// three stacked cubbies (x -0.42..0.42, back z -0.35, open toward +z), floors at CUB_Y; pigeon card centred at
// (-0.12, floor + 0.17, -0.1); screen card at (0.24, floor + 0.2, -0.12) yawed -45 deg (toward the bird + the lens).
export const CUB_Y = [0.28, 0.74, 1.2];
const cone = (s: SetBuild) => {
  const { b } = s;
  const MT = lam("metalM", () => ({ map: rep(metalTex(), 2, 1.5), side: THREE.DoubleSide }));
  // tube skin (back half, axis along x), ribs, back plate
  b.add(new THREE.CylinderGeometry(1.25, 1.25, 4.4, 40, 1, true, Math.PI / 2, Math.PI).rotateZ(Math.PI / 2).translate(-0.3, 0.86, 0.15), MT);
  b.add(new THREE.PlaneGeometry(4.4, 2.6).translate(-0.3, 0.86, -1.05), MT);
  for (const x of [-1.9, -1.1, 0.9, 1.7]) b.add(new THREE.TorusGeometry(1.2, 0.035, 8, 40, Math.PI).rotateZ(-Math.PI / 2).rotateY(Math.PI / 2).translate(x, 0.86, 0.15), C("#3e4232"));
  // the nose taper to the right
  b.add(new THREE.CylinderGeometry(0.3, 1.25, 1.6, 40, 1, true, Math.PI / 2, Math.PI).rotateZ(-Math.PI / 2).translate(2.7, 0.86, 0.15), MT);
  // cubbies
  const P = lam("plyM", () => ({ map: plyTex() })), IN = lam("plyIn", () => ({ map: plyTex(), color: "#b8a890" }));
  for (const y of [...CUB_Y, 1.66]) box3(b, -0.44, y - 0.03, -0.36, 0.44, y, 0.16, P);
  for (const sx of [-1, 1]) box3(b, sx * 0.44 - 0.015, CUB_Y[0] - 0.03, -0.36, sx * 0.44 + 0.015, 1.66, 0.16, P);
  box3(b, -0.44, CUB_Y[0], -0.37, 0.44, 1.66, -0.35, IN);
  box3(b, -0.5, -0.4, -0.4, 0.5, CUB_Y[0] - 0.03, 0.2, C("#4a4c3a"));
  for (const y of CUB_Y) {
    // brass lens collar behind each screen, wiring, a padded perch
    b.add(new THREE.CylinderGeometry(0.06, 0.06, 0.05, 18).rotateZ(Math.PI / 2).translate(0.41, y + 0.22, -0.14), C("#c8a050"));
    b.add(new THREE.BoxGeometry(0.22, 0.03, 0.2).translate(-0.12, y + 0.015, -0.1), C("#6a4a3a"));
    b.add(beamBetween(V(0.3, y + 0.36, -0.3), V(-0.4, y + 0.4, -0.33), 0.008, 5), C("#a02828"));
  }
  // cables and a junction box on the back plate
  for (let k = 0; k < 5; k++) b.add(beamBetween(V(-1.6, 0.2 + 0.08 * k, -1.0), V(-0.5, 0.3 + 0.3 * k, -0.4), 0.015, 5), C(["#2a2a2a", "#a02828", "#2a2a2a", "#c8a050", "#2a2a2a"][k]));
  box3(b, -1.9, 0.7, -1.04, -1.3, 1.2, -0.94, C("#3a3c30"));
  b.add(new THREE.SphereGeometry(0.05, 12, 8).translate(-1.6, 1.4, -0.98), lam("bulbC", () => ({ color: "#fff0c0", emissive: "#ffb050", emissiveIntensity: 3 })));
};

// ---------------- SEA ----------------
// the sea plane scrolls under a missile that flies toward -z (missile at MISS(t) from story.ts); the warship far ahead.
const sea = (s: SetBuild) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000).rotateX(-Math.PI / 2), lam("seaM", () => ({ map: rep(seaTex(), 125, 125) })));
  m.receiveShadow = true; s.root.add(m); s.dyn.sea = m;
  warship(s.b, 0, SHIPZ);
  grp(s, "missile", [0, 14, 0], 0, (bb) => missile(bb));
};
export const SHIPZ = -260;
export const BUILD: Record<SetId, (s: SetBuild) => void> = { lab, cone, sea };

// ---------------- dynamic objects per shot ----------------
const T0s = (id: number) => SHOTS[id - 1].a / FPS;
const T1s = (id: number) => SHOTS[id - 1].b / FPS;
const handAt = (s: SetBuild, on: boolean, p: V3, ry: number, sc = 0.5) => { const h = s.dyn.hand; h.visible = on; if (on) { h.position.set(...p); h.rotation.set(0, ry, -0.5); h.scale.setScalar(sc); } };
export const POSE: Partial<Record<SetId, (s: SetBuild, t: number, id: number) => void>> = {
  lab: (s, t, id) => {
    if (id === HANDSHOT.cheque) { const u = ramp(t, T0s(id) + 0.2, 0.6); handAt(s, true, [DOCP[0] - 0.25 + 0.2 * u, 0.82, DOCP[2] - 0.2 + 0.1 * u], 0.6, 0.5); }
    else if (id === HANDSHOT.stamp) { const sd = A(13, "cancelled") - 0.05, u = (t - sd + 0.25) / 0.25, y = u < 0 ? 1.15 : u < 1 ? 1.15 - 0.3 * u : 0.85 + 0.25 * clamp01((u - 2.6) * 2); handAt(s, true, [DOCP[0] + 0.12, y, DOCP[2] + 0.02], 0.4, 0.5); }
    else s.dyn.hand.visible = false;
  },
  sea: (s, t, id) => {
    const p = MISS(t, id), m = s.dyn.missile;
    m.position.set(p[0], p[1], p[2]); m.rotation.set(-0.08, p[3], p[4]);
    // scroll the sea under it: snap the big plane to the texture tile so it reads continuous
    const sm = s.dyn.sea; sm.position.set(Math.round(p[0] / 24) * 24, 0, Math.round(p[2] / 24) * 24);
  },
};

// ---------------- 2D cards ----------------
const sweat = (c: Ctx, p: V3, sz = 1) => { const u = (c.t * 1.4) % 1; card(c, "drop", 200, 300, (pen) => { pen.poly([[100, 30], [150, 190], [100, 260], [50, 190]], "#9ad4f4", 10); pen.ell(85, 170, 12, 22, "#e8f6ff", 0); }, [p[0], p[1] - 0.12 * u * sz, p[2]], 0.08 * sz, 0.12 * sz); };
const rings = (c: Ctx, p: V3, w: number, dir = 1, col = "#fff3b0") => { for (let k = 0; k < 3; k++) { const u = (c.t * 0.9 + k / 3) % 1, a = Math.sin(Math.PI * u); card(c, "ring" + q(a, 6) + col + dir, 300, 300, (pen) => { const g = pen.g; g.globalAlpha = q(a, 6); g.save(); if (dir < 0) { g.translate(300, 0); g.scale(-1, 1); } g.strokeStyle = "#2a1838"; g.lineWidth = 26; g.beginPath(); g.arc(60, 150, 110, -0.8, 0.8); g.stroke(); g.strokeStyle = col; g.lineWidth = 14; g.beginPath(); g.arc(60, 150, 110, -0.8, 0.8); g.stroke(); g.restore(); }, [p[0] + dir * 0.4 * u, p[1], p[2]], w * (0.5 + u), w * (0.5 + u)); } };
/** periodic quick peck 0..1 */
const pk = (t: number, rate = 2.2, ph = 0) => { const x = (t * rate + ph) % 1; return x < 0.3 ? Math.sin((Math.PI * x) / 0.3) : 0; };
type BirdO = { peck?: number; eye?: "dot" | "lid" | "stern" | "wide" | "shut" | "side"; vest?: boolean; preen?: number; fat?: number; mirror?: boolean; tilt?: number };
/** a pigeon, side view facing right, on a 300 x 300 canvas (feet at y 262) */
const pigeonDraw = (p: Pen, o: BirdO) => {
  const g = p.g, pkk = o.peck ?? 0, pr = o.preen ?? 0, fat = o.fat ?? 1;
  if (o.mirror) { g.translate(300, 0); g.scale(-1, 1); }
  const BODY = "#9aa1b4", DARK = "#727a8e", WING = "#b4bac8";
  for (const [x0, x1] of [[124, 118], [154, 158]]) { p.stroke([[x0, 215], [x1, 258]], 13, INK); p.stroke([[x0, 215], [x1, 257]], 6, "#e07a62"); p.stroke([[x1 - 12, 260], [x1 + 14, 260]], 8, INK); p.stroke([[x1 - 11, 260], [x1 + 13, 260]], 3, "#e07a62"); }
  p.poly([[70, 168], [16, 150], [14, 172], [20, 196], [70, 190]], DARK, 9);
  p.stroke([[22, 158], [18, 190]], 9, "#3a3e4a");
  p.ell(132, 176, 74 * fat, 52 * fat, BODY, 9);
  if (o.vest) { p.clip([[60, 120], [210, 120], [210, 240], [60, 240]], () => { g.save(); g.beginPath(); g.ellipse(132, 176, 74 * fat, 52 * fat, 0, 0, 6.3); g.clip(); g.fillStyle = "#c2a46a"; g.fillRect(96, 110, 66, 140); g.fillStyle = "rgba(60,40,20,0.35)"; g.fillRect(96, 110, 6, 140); g.fillRect(156, 110, 6, 140); g.restore(); }); p.stroke([[100, 126], [100, 226]], 5, INK); p.stroke([[160, 126], [160, 226]], 5, INK); }
  p.poly([[78, 160], [150, 146], [176, 172], [120, 200], [82, 192]], WING, 7);
  p.stroke([[104, 170], [134, 162]], 8, "#2e323e"); p.stroke([[100, 184], [130, 178]], 8, "#2e323e");
  // neck + head
  let hx = 196 + 34 * pkk, hy = 100 + 52 * pkk;
  if (pr > 0) { hx = 196 - 70 * pr; hy = 100 + 46 * pr; }
  p.stroke([[176, 150], [hx - 6, hy + 14]], 62, INK); p.stroke([[176, 150], [hx - 6, hy + 14]], 46, "#7e8ca0");
  g.save(); g.globalAlpha = 0.75; p.stroke([[178, 146], [hx - 8, hy + 18]], 26, "#5a9a86"); p.stroke([[184, 154], [hx - 2, hy + 26]], 14, "#8a6aa8"); g.restore();
  const dir = pr > 0.5 ? -1 : 1;
  p.ell(hx, hy, 30, 28, "#8c94a8", 8);
  p.poly([[hx + dir * 24, hy - 4], [hx + dir * 50, hy + 6], [hx + dir * 24, hy + 12]], "#e8c9a2", 6);
  p.ell(hx + dir * 22, hy - 4, 6, 5, "#f4f0e8", 0);
  const ex = hx + dir * 8, ey = hy - 6, eye = o.eye ?? "dot";
  if (eye === "shut") p.arc(ex, ey + 2, 9, 6, 0, 180, 5);
  else {
    const R = eye === "wide" ? 13 : 10;
    p.ell(ex, ey, R, R, "#f0a040", 4); p.dot(ex + (eye === "side" ? -3 : 1), ey + 1, eye === "wide" ? 4 : 5.5, INK);
    if (eye === "lid" || eye === "stern") { g.save(); g.beginPath(); g.ellipse(ex, ey, R + 1, R + 1, 0, 0, 6.3); g.clip(); g.fillStyle = "#8c94a8"; g.fillRect(ex - 14, ey - 14, 28, eye === "lid" ? 14 : 12); g.restore(); p.stroke([[ex - 12, ey], [ex + 12, ey + (eye === "stern" ? -4 : 0)]], 5); }
    if (eye === "stern") p.stroke([[ex - 14, ey - 18], [ex + 12, ey - 11]], 7);
  }
};
const bird = (c: Ctx, i: number, p: V3, w: number, o: BirdO = {}, yaw?: number) => {
  const key = `pg${q(o.peck ?? 0, 8)}${o.eye ?? "dot"}${o.vest ? "v" : ""}${q(o.preen ?? 0, 6)}${q(o.fat ?? 1, 4)}${o.mirror ? "m" : ""}`;
  card(c, key, 300, 300, (pen) => pigeonDraw(pen, o), [p[0], p[1] + w / 2, p[2]], w, w, yaw === undefined ? { rot: o.tilt ?? 0 } : { yaw, rot: o.tilt ?? 0 });
};
/** the target screen: pale ground glass, sea, a ship at sx (0..1); dots = peck marks [x, y] in 0..1 */
const screenDraw = (p: Pen, sx: number, dots: [number, number][], hit = 0) => {
  const g = p.g;
  p.poly(rrect(10, 10, 290, 250, 14), "#2a2c26", 8);
  const gr = g.createLinearGradient(0, 20, 0, 240); gr.addColorStop(0, "#d8e6d0"); gr.addColorStop(0.55, "#c4d8c4"); gr.addColorStop(0.56, "#7a9a92"); gr.addColorStop(1, "#5e7e78");
  g.fillStyle = gr; g.fillRect(24, 24, 252, 222);
  const x = 30 + 240 * sx, y = 148;
  g.fillStyle = "#3a4048"; g.beginPath(); g.moveTo(x - 62, y); g.lineTo(x + 58, y); g.lineTo(x + 46, y + 18); g.lineTo(x - 52, y + 18); g.closePath(); g.fill();
  g.fillRect(x - 18, y - 22, 34, 22); g.fillRect(x - 6, y - 40, 10, 18); g.fillRect(x + 22, y - 12, 18, 12); g.fillRect(x - 46, y - 10, 18, 10);
  for (const [a, b] of dots) { g.fillStyle = "rgba(40,30,20,0.7)"; g.beginPath(); g.arc(24 + 252 * a, 24 + 222 * b, 4, 0, 6.3); g.fill(); }
  if (hit > 0) { g.strokeStyle = `rgba(255,240,150,${hit})`; g.lineWidth = 8; g.beginPath(); g.arc(x, y - 6, 26 + 30 * (1 - hit), 0, 6.3); g.stroke(); }
  g.fillStyle = "rgba(255,255,255,0.18)"; g.beginPath(); g.ellipse(110, 70, 80, 30, -0.3, 0, 6.3); g.fill();
};
const screen = (c: Ctx, key: string, p: V3, w: number, sx: number, dots: [number, number][] = [], hit = 0, yaw = -Math.PI / 4) =>
  card(c, `scr${key}${q(sx, 60)}${dots.length}${q(hit, 4)}`, 300, 270, (pen) => screenDraw(pen, sx, dots, hit), p, w, w * 0.9, { yaw });
/** peck marks that pile up on the ship (deterministic) */
const dotsAt = (t: number, t0: number, sx: number, rate = 2.2, spread = 0.05) => { const n = Math.max(0, Math.min(9, Math.floor((t - t0) * rate))); const L: [number, number][] = []; for (let k = 0; k < n; k++) L.push([0.03 + 0.94 * sx * 0.95 + spread * (hh(k, 1) - 0.5), 0.56 + spread * (hh(k, 2) - 0.5)]); return L; };
const counterDraw = (p: Pen, n: number) => {
  const g = p.g; p.poly(rrect(10, 10, 390, 150, 16), "#c8a050", 8);
  const s = String(Math.floor(n)).padStart(5, "0");
  for (let k = 0; k < 5; k++) { p.poly(rrect(36 + 68 * k, 36, 94 + 68 * k, 124, 6), "#1e1e22", 5); g.fillStyle = "#f2eee0"; g.font = "bold 66px 'Courier New', monospace"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(s[k], 65 + 68 * k, 82); }
};
const clockDraw = (p: Pen, mins: number) => {
  p.ell(150, 150, 130, 130, "#f4eedc", 10); const g = p.g;
  for (let k = 0; k < 12; k++) { const a = (k / 12) * 6.283; p.stroke([[150 + 105 * Math.sin(a), 150 - 105 * Math.cos(a)], [150 + 118 * Math.sin(a), 150 - 118 * Math.cos(a)]], 6); }
  const am = (mins / 60) * 6.283, ah = ((mins / 60 + 3) / 12) * 6.283;
  p.stroke([[150, 150], [150 + 60 * Math.sin(ah), 150 - 60 * Math.cos(ah)]], 14); p.stroke([[150, 150], [150 + 95 * Math.sin(am), 150 - 95 * Math.cos(am)]], 9, "#a02828"); p.dot(150, 150, 10); void g;
};
const chequeDraw = (p: Pen) => {
  const g = p.g; g.translate(600, 280); g.scale(-1, -1); p.poly(rrect(10, 10, 590, 270, 10), "#e4eed8", 8);
  g.strokeStyle = "#7a9a7a"; g.lineWidth = 3; g.strokeRect(26, 26, 548, 228);
  g.fillStyle = "#2a3a2a"; g.textAlign = "left"; g.font = "bold 30px Georgia, serif"; g.fillText("NATIONAL DEFENSE RESEARCH COMMITTEE", 44, 70);
  g.font = "28px Georgia, serif"; g.fillText("PAY TO:  B. F. SKINNER", 44, 130); g.fillText("FOR:  pigeons", 44, 220);
  p.poly(rrect(330, 150, 560, 200, 8), "#fff", 4); g.fillStyle = "#1a2a1a"; g.font = "bold 42px Georgia, serif"; g.textAlign = "center"; g.fillText("$25,000", 445, 190);
};
const folderDraw = (p: Pen, title: string, sub: string, stamp: string, k: number, col: string) => {
  const g = p.g; g.translate(600, 400); g.scale(-1, -1); p.poly([[20, 60], [200, 60], [230, 30], [580, 30], [580, 380], [20, 380]], "#d8b878", 9);
  p.poly(rrect(60, 90, 540, 350, 6), "#f4ecd6", 5);
  g.fillStyle = "#2a2018"; g.textAlign = "center"; g.font = "bold 50px Georgia, serif"; g.fillText(title, 300, 160); g.font = "italic 32px Georgia, serif"; g.fillText(sub, 300, 210);
  for (let j = 0; j < 3; j++) p.stroke([[110, 250 + 26 * j], [480, 250 + 26 * j]], 4, "#b8ab8a");
  if (k > 0) { const s = 1 + 0.7 * (1 - k); g.save(); g.globalAlpha = Math.min(1, k * 1.5); g.translate(300, 285); g.rotate(-0.18); g.scale(s, s); g.strokeStyle = col; g.lineWidth = 10; g.strokeRect(-190, -48, 380, 96); g.fillStyle = col; g.font = "900 64px 'Inter', sans-serif"; g.textBaseline = "middle"; g.fillText(stamp, 0, 4); g.restore(); }
};
const tagDraw = (p: Pen) => { const g = p.g; p.poly([[40, 30], [380, 30], [380, 190], [40, 190], [10, 110]], "#efe2b8", 7); p.ell(44, 110, 9, 9, "#fff", 4); g.fillStyle = "#2a2018"; g.textAlign = "center"; g.font = "bold 34px Georgia, serif"; g.fillText("PROPERTY OF", 215, 82); g.fillText("U.S. GOVERNMENT", 215, 128); g.font = "italic 26px Georgia, serif"; g.fillText("1 pigeon", 215, 170); };
const sparks = (c: Ctx, p: V3, w: number) => { const ph = (c.t * 3) % 1; if (ph < 0.25) card(c, "spk" + q(ph, 4), 400, 400, (pen) => fxBurst(pen, 0.3 + ph * 2, "#fff4a0", 8, 20, 170), p, w, w, { glow: 1, rot: Math.floor(c.t * 3) }); };
const smoke = (c: Ctx, p: V3, size: number, hz = 0.7) => { for (let i = 0; i < 3; i++) { const u = (c.t * hz + i / 3) % 1, k = q(u, 16); card(c, `smkd${k}`, 300, 300, (pen) => fxSmoke(pen, k, [80, 76, 80]), [p[0] + 0.1 * u, p[1] + 0.5 * u, p[2]], size * (0.5 + u), size * (0.5 + u)); } };
const grains = (c: Ctx, t0: number, p: V3) => { for (let k = 0; k < 6; k++) { const u = (c.t - t0 - 0.04 * k) / 0.35; if (u < 0 || u > 1) continue; card(c, "grain", 60, 60, (pen) => pen.ell(30, 30, 12, 18, "#e0b860", 4), [p[0] + 0.02 * (hh(k, 3) - 0.5), p[1] + 0.12 * (1 - u * u), p[2]], 0.025, 0.025); } };
const snow = (c: Ctx, c0: V3, sx: number, sy: number) => { for (let k = 0; k < 26; k++) { const u = (c.t * 0.25 + hh(k, 1)) % 1; card(c, "flake", 80, 80, (pen) => { pen.ell(40, 40, 22, 22, "#ffffff", 5); }, [c0[0] + sx * (hh(k, 2) - 0.5) + 0.05 * Math.sin(c.t * 2 + k), c0[1] + sy * (1 - u), c0[2] + 0.4 * (hh(k, 3) - 0.5)], 0.06, 0.06); } };
const zzz = (c: Ctx, p: V3) => { for (let k = 0; k < 3; k++) { const u = (c.t * 0.5 + k / 3) % 1; card(c, "zz", 200, 200, (pen) => fxZ(pen), [p[0] + 0.25 * u, p[1] + 0.4 * u, p[2]], 0.12 * (0.6 + u), 0.12 * (0.6 + u)); } };
const qmark = (c: Ctx, p: V3, w: number) => card(c, "qm", 200, 200, (pen) => fxQuestion(pen), p, w, w);

// ---------------- cast ----------------
const SKN: Outfit = { jacket: "#7a6248", pants: "#5a4a3a", boots: "#2a1a10", hat: "hair", hair: "#3a2818", buttons: "#c8b890", skin: SKINS[0] } as Outfit;
const SKO: Outfit = { ...SKN, hair: "#b4b4b4", jacket: "#6a5a4a" } as Outfit;
const OFA: Outfit = { jacket: "#6b6a48", pants: "#7a6e58", boots: "#3a2414", hat: "peaked", hatCol: "#5c5a40", belt: "#5a3a22", buttons: "#c8a050", skin: SKINS[1] } as Outfit;
const OFB: Outfit = { jacket: "#3a3e4a", pants: "#34363e", boots: "#1a1a1a", hat: "hair", hair: "#9a9a9a", moustache: "#9a9a9a", buttons: "#c8c8c8", skin: SKINS[0], build: "stout" } as Outfit;
const OFC: Outfit = { jacket: "#5a4644", pants: "#3a3434", boots: "#1a1a1a", hat: "fedora", hatCol: "#3a3030", buttons: "#c8c8c8", skin: SKINS[2] } as Outfit;
const NAV: Outfit = { jacket: "#1e2846", pants: "#1e2846", boots: "#111111", hat: "peaked", hatCol: "#f0f0f0", belt: null, buttons: "#d8b850", skin: SKINS[3] } as Outfit;
const who = (c: Ctx, i: number, o: Outfit, key: string, p: V3, fo: FrontOpts & Act = {}, scale = 1) => pose(c, i, o, key, p[0], p[2], { mode: "stand", expr: "neutral", look: 0, ...fo }, scale, p[1]);
const P = (x: FrontOpts["prop"]) => x;
const skn = (c: Ctx, p: V3, fo: FrontOpts & Act = {}) => who(c, 1, SKN, "skn", p, fo);
const sko = (c: Ctx, p: V3, fo: FrontOpts & Act = {}) => who(c, 1, SKO, "sko", p, fo);
const ofa = (c: Ctx, p: V3, fo: FrontOpts & Act = {}) => who(c, 2, OFA, "ofa", p, fo);
const ofb = (c: Ctx, p: V3, fo: FrontOpts & Act = {}) => who(c, 3, OFB, "ofb", p, fo);
const ofc = (c: Ctx, p: V3, fo: FrontOpts & Act = {}) => who(c, 4, OFC, "ofc", p, fo);
const nav = (c: Ctx, p: V3, fo: FrontOpts & Act = {}) => who(c, 5, NAV, "nav", p, fo);
/** the bird inside the lab pecking box (faces the screen on the right) */
const BOXB: V3 = [PBOX[0] - 0.1, BT + 0.03, PBOX[2] - 0.02];
const boxBird = (c: Ctx, o: BirdO) => bird(c, 0, BOXB, 0.3, o, 0);
const boxScreen = (c: Ctx, sx: number, dots: [number, number][] = [], hit = 0) => screen(c, "box", PSCR, 0.2, sx, dots, hit);
/** cubby k (0 bottom .. 2 top) */
const cubBird = (c: Ctx, k: number, o: BirdO) => bird(c, 10 + k, [-0.13, CUB_Y[k] + 0.0, -0.1], 0.34, { vest: true, ...o }, 0);
const cubScreen = (c: Ctx, k: number, sx: number, dots: [number, number][] = [], hit = 0) => screen(c, "c" + k, [0.25, CUB_Y[k] + 0.21, -0.12], 0.2, sx, dots, hit);
const allCubs = (c: Ctx, o: (k: number) => BirdO, sx = 0.5) => { for (let k = 0; k < 3; k++) { cubBird(c, k, o(k)); cubScreen(c, k, sx, dotsAt(c.t, 0, sx).slice(0, 3 + k)); } };
const OFFZ = 0.95;
const committee = (c: Ctx, e: [Expr, Expr, Expr], look: [number, number, number] = [0, 0, 0]) => { ofb(c, [-3.2, 0.42, OFFZ], { mode: "sit", expr: e[0], look: look[0] }); ofa(c, [-2.6, 0.42, OFFZ], { mode: "sit", expr: e[1], look: look[1] }); ofc(c, [-2.0, 0.42, OFFZ], { mode: "sit", expr: e[2], look: look[2] }); };
const row3 = (c: Ctx, e: [Expr, Expr, Expr], dy = [0, 0, 0], look = [0.4, 0.3, 0.3]) => { ofb(c, [-1.25, 0, -1.25], { expr: e[0], look: look[0], dy: dy[0] }); ofa(c, [-0.65, 0, -1.05], { expr: e[1], look: look[1], dy: dy[1] }); ofc(c, [-0.05, 0, -1.2], { expr: e[2], look: look[2], dy: dy[2] }); };

// ---------------- staging ----------------
const T0 = (id: number) => SHOTS[id - 1].a / FPS;
export const HANDSHOT = { cheque: 11, stamp: 30 };
export const STAGE: Record<number, StageFn> = {
  // 1 Three pigeons are strapped inside a missile's nose,   (three stacked cubbies, all pecking at their ships)
  1: (c) => { allCubs(c, (k) => ({ peck: pk(c.t, 2.3, 0.33 * k), eye: "stern" })); },
  // 2 pecking at a picture   (close on the top bird + screen: pecks pile up on the ship)
  2: (c) => { cubBird(c, 2, { peck: pk(c.t, 2.4), eye: "stern" }); cubScreen(c, 2, 0.5, dotsAt(c.t, T0(2), 0.5)); cubBird(c, 1, { peck: pk(c.t, 2.4, 0.4), eye: "stern" }); cubScreen(c, 1, 0.5); },
  // 3 of an enemy ship.   (the missile over the sea, the warship ahead)
  3: (c) => { },
  // 4 This is not a joke.   (the top bird stops pecking and gives the lens a flat look)
  4: (c) => { const s = after(c.t, T0(4) + 0.35); cubBird(c, 2, { peck: s ? 0 : pk(c.t, 2.4), eye: s ? "lid" : "stern", mirror: s }); cubScreen(c, 2, 0.5, dotsAt(1, 0, 0.5)); cubBird(c, 1, { peck: pk(c.t, 2.4, 0.4), eye: "stern" }); cubScreen(c, 1, 0.5); },
  // 5 The United States paid for it.   (the lab pecking box with its PROPERTY OF U.S. GOVERNMENT tag)
  5: (c) => { boxBird(c, { peck: pk(c.t, 2.0), eye: "stern" }); boxScreen(c, 0.5, dotsAt(c.t, T0(5), 0.5)); card(c, "tag", 400, 220, tagDraw, [PBOX[0] - 0.12, BT + 0.12, PBOX[2] + 0.25], 0.26, 0.143, { yaw: 0, rot: 0.08 + 0.03 * Math.sin(c.t * 2) }); },
  // 6 It's 1943.   (close: calendar JUNE 1943)
  6: (c) => { },
  // 7 Psychologist B. F. Skinner has a pitch.   (Skinner at the chalkboard, pointing)
  7: (c) => { skn(c, [-1.55, 0, -2.3], { expr: after(c.t, A(2, "pitch")) ? "smug" : "neutral", look: -0.5, prop: P("point") }); },
  // 8 Electronic guidance barely works.   (the e-box sparks and smokes)
  8: (c) => { sparks(c, [EBX[0] + 0.1, BT + 0.38, EBX[2] + 0.2], 0.3); if (c.t > T0(8) + 0.5) smoke(c, [EBX[0], BT + 0.4, EBX[2]], 0.25); },
  // 9 Pigeons, he says, never panic.   (Skinner calm, a pigeon perched on his head)
  9: (c) => { skn(c, [0.2, 0, -1.4], { expr: "smile_closed", look: 0.1 }); bird(c, 1, [0.22, 1.74, -1.38], 0.3, { eye: Math.floor(c.t * 1.2) % 3 === 0 ? "shut" : "lid" }); },
  // 10 The committee calls it eccentric.   (three officials frown)
  10: (c) => { committee(c, ["stern", "stern", "nervous"], [0.2, 0, -0.2]); },
  // 11 Then gives him $25,000.   (close: the cheque slid across the table)
  11: (c) => { const u = ramp(c.t, T0(11) + 0.2, 0.6); card(c, "cheque", 600, 280, chequeDraw, [DOCP[0] - 0.15 + 0.15 * u, DOCP[1] + 0.003, DOCP[2] - 0.1 + 0.1 * u], 0.42, 0.196, { flat: true, rot: 0.15 - 0.15 * u }); },
  // 12 Skinner trains his birds with grain.   (Skinner beside the box with the grain scoop; the bird pecks)
  12: (c) => { skn(c, [0.68, 0, -1.8], { expr: "neutral", look: -0.6, prop: P("dropper") }); boxBird(c, { peck: pk(c.t, 1.6), eye: "dot" }); boxScreen(c, 0.5, dotsAt(c.t, T0(12), 0.5, 1.6)); },
  // 13 Peck the target, get a snack.   (close: peck, grain drops in the cup)
  13: (c) => { const t1 = A(5, "peck"), t2 = A(5, "snack"); boxBird(c, { peck: c.t < t2 ? pk(c.t - t1 + 0.1, 1.0) : pk(c.t, 3.0), eye: after(c.t, t2) ? "wide" : "stern" }); boxScreen(c, 0.5, dotsAt(c.t, t1, 0.5, 1.0), after(c.t, t1 + 0.1) && c.t < t1 + 0.4 ? 1 : 0); grains(c, t2 - 0.15, [PBOX[0] + 0.18, BT + 0.08, PBOX[2] + 0.1]); },
  // 14 One pigeon pecks more than ten thousand times   (close: tally counter rolls to 10,000)
  14: (c) => { const u = clamp01((c.t - T0(14)) / Math.max(0.6, A(6, "times") - T0(14))); const n = Math.min(10000, Math.round(10000 * u ** 1.6)); card(c, "cnt" + n, 400, 170, (pen) => counterDraw(pen, n), [CNT[0], CNT[1] + 0.07, CNT[2] + 0.082], 0.3, 0.1275, { yaw: 0 }); boxBird(c, { peck: pk(c.t, 4.0), eye: "stern" }); },
  // 15 in forty-five minutes.   (Skinner asleep in his chair, the clock races, the bird still pecks)
  15: (c) => { skn(c, [1.05, 0.42, -1.6], { mode: "sit", expr: "smile_closed", look: 0, lean: 0.15 }); zzz(c, [1.25, 1.45, -1.55]); boxBird(c, { peck: pk(c.t, 3.0), eye: "stern" }); boxScreen(c, 0.5, dotsAt(5, 0, 0.5)); const m = 45 * clamp01((c.t - T0(15)) / 1.6); card(c, "clk" + Math.round(m), 300, 300, (pen) => clockDraw(pen, m), [CLK[0], CLK[1], CLK[2] + 0.01], 0.36, 0.36, { yaw: 0 }); },
  // 16 In the nose cone, a lens projects the view   (close: the missile nose, three lenses)
  16: (c) => { },
  // 17 onto a tiny screen.   (close: the top screen, the beak comes in)
  17: (c) => { cubScreen(c, 2, 0.5); cubBird(c, 2, { peck: pk(c.t, 1.4, 0.5), eye: "dot" }); },
  // 18 The ship drifts left.   (screen: the ship slides left)
  18: (c) => { const sx = 0.5 - 0.28 * ramp(c.t, T0(18) + 0.2, 1.0); cubScreen(c, 2, sx); cubBird(c, 2, { peck: 0, eye: "side" }); },
  // 19 The pigeon pecks left.   (the bird pecks the ship on the left; a hit ring)
  19: (c) => { const t1 = T0(19) + 0.15; cubScreen(c, 2, 0.22, dotsAt(c.t, t1, 0.22, 2.4), after(c.t, t1) && c.t < t1 + 0.35 ? 1 : 0); cubBird(c, 2, { peck: pk(c.t - t1 + 0.05, 2.4), eye: "stern" }); },
  // 20 The missile turns left.   (the missile banks left over the sea)
  20: (c) => { },
  // 21 Three birds vote.   (wide: all three peck)
  21: (c) => { allCubs(c, (k) => ({ peck: pk(c.t, 2.0, 0.3 * k), eye: "stern" }), 0.5); },
  // 22 If one gets distracted,   (the middle bird preens; ? mark)
  22: (c) => { cubBird(c, 2, { peck: pk(c.t, 2.0), eye: "stern" }); cubScreen(c, 2, 0.5); const s = after(c.t, A(9, "distracted")); cubBird(c, 1, s ? { preen: 0.8 + 0.2 * Math.sin(c.t * 9), eye: "lid" } : { peck: pk(c.t, 2.0, 0.4), eye: "stern" }); cubScreen(c, 1, 0.5); cubBird(c, 0, { peck: pk(c.t, 2.0, 0.7), eye: "stern" }); cubScreen(c, 0, 0.5); if (s) qmark(c, [-0.02, CUB_Y[1] + 0.33, 0.0], 0.1); },
  // 23 two outvote it.   (the top and bottom birds glare at it; it goes back to pecking)
  23: (c) => { const back = after(c.t, A(9, "outvote") + 0.25); cubBird(c, 2, { eye: "stern", mirror: !back, peck: back ? pk(c.t, 2.0) : 0 }); cubScreen(c, 2, 0.5); cubBird(c, 1, back ? { peck: pk(c.t, 3.0), eye: "stern" } : { preen: 0.0, eye: "wide", mirror: false }); cubScreen(c, 1, 0.5); cubBird(c, 0, { eye: "stern", mirror: !back, peck: back ? pk(c.t, 2.0, 0.5) : 0 }); cubScreen(c, 0, 0.5); if (!back) sweat(c, [0.02, CUB_Y[1] + 0.38, -0.05], 0.7); },
  // 24 Noise doesn't bother them.   (Skinner bangs a pan by the box; the bird keeps pecking)
  24: (c) => { skn(c, [0.68, 0, -1.8], { expr: "grin", look: -0.6, prop: ["hammer", (c.t * 3) % 1] }); rings(c, [0.5, 1.35, -1.8], 0.3, -1); boxBird(c, { peck: pk(c.t, 2.2), eye: "lid" }); boxScreen(c, 0.5, dotsAt(5, 0, 0.5)); },
  // 25 Neither does cold.   (snow over the box; Skinner shivers; the bird pecks)
  25: (c) => { skn(c, [0.68 + 0.01 * Math.sin(c.t * 40), 0, -1.8], { expr: "nervous", look: -0.6 }); snow(c, [0.3, 1.0, -2.0], 1.6, 1.4); boxBird(c, { peck: pk(c.t, 2.2), eye: "lid" }); boxScreen(c, 0.5, dotsAt(5, 0, 0.5)); },
  // 26 Then comes the big demonstration.   (three officials in a row at the bench, Skinner presents)
  26: (c) => { row3(c, ["stern", "neutral", "stern"]); skn(c, [0.95, 0, -1.7], { expr: "smile", look: -0.5, prop: P("point") }); boxBird(c, { peck: pk(c.t, 2.2), eye: "stern" }); boxScreen(c, 0.5); },
  // 27 The birds peck perfectly.   (close: every peck lands dead centre; hit rings)
  27: (c) => { const t1 = T0(27) + 0.1; boxBird(c, { peck: pk(c.t - t1, 2.6), eye: "stern" }); boxScreen(c, 0.5, dotsAt(c.t, t1, 0.5, 2.6, 0.02), ((c.t - t1) * 2.6) % 1 < 0.35 ? 1 : 0); },
  // 28 The officials watch a bird fly a missile,   (the officials stare, eyebrows up)
  28: (c) => { row3(c, ["awe", "shock", "awe"], [0, 0, 0], [0.5, 0.5, 0.4]); boxBird(c, { peck: pk(c.t, 2.2), eye: "stern" }); },
  // 29 and can't take it seriously.   (they burst out laughing; Skinner deadpan) -- joke beat
  29: (c) => { const h = (k: number) => 0.03 * Math.abs(Math.sin(c.t * 14 + k)); row3(c, ["laugh", "laugh", "laugh"], [h(0), h(1), h(2)], [0.2, -0.2, 0.3]); skn(c, [0.95, 0, -1.7], { expr: "neutral", look: -0.4 }); },
  // 30 In October 1944, Project Pigeon is cancelled.   (close: folder, the hand stamps CANCELLED)
  30: (c) => { card(c, "cal44", 300, 340, (pen) => fxCal(pen, "OCT 1944", true), [CAL43[0], CAL43[1] + 0.02, CAL43[2] + 0.02], 0.55, 0.62, { yaw: 0 }); const k = clamp01((c.t - A(13, "cancelled") + 0.05) / 0.12); card(c, "fold1" + q(k, 6), 600, 400, (pen) => folderDraw(pen, "PROJECT PIGEON", "pigeon-guided missile", "CANCELLED", k, "#c0353a"), [DOCP[0], DOCP[1] + 0.003, DOCP[2]], 0.5, 0.333, { flat: true, rot: 0.05 }); },
  // 31 Skinner keeps his birds anyway.   (Skinner with a pigeon on each shoulder and one on his head)
  31: (c) => { skn(c, [0.3, 0, -1.3], { expr: "smile_closed", look: 0.1 }); bird(c, 2, [0.08, 1.42, -1.28], 0.26, { eye: "lid", mirror: true }); bird(c, 3, [0.52, 1.42, -1.28], 0.26, { eye: "lid" }); bird(c, 4, [0.3, 1.74, -1.3], 0.26, { eye: Math.floor(c.t * 1.3) % 3 ? "lid" : "shut" }); },
  // 32 In 1948, the Navy quietly revives it,   (a Navy officer at the committee table with the folder, sly)
  32: (c) => { nav(c, [-2.6, 0, 1.0], { expr: "smug", look: 0.3, prop: P("point"), headTilt: 0.05 }); card(c, "fold0", 600, 400, (pen) => folderDraw(pen, "PROJECT PIGEON", "pigeon-guided missile", "CANCELLED", 1, "#c0353a"), [DOCP[0], DOCP[1] + 0.003, DOCP[2]], 0.5, 0.333, { flat: true, rot: 0.05 }); },
  // 33 as Project Orcon.   (close: the folder now reads PROJECT ORCON, TOP SECRET)
  33: (c) => { const k = clamp01((c.t - T0(33) - 0.3) / 0.12); card(c, "fold2" + q(k, 6), 600, 400, (pen) => folderDraw(pen, "PROJECT ORCON", "U.S. Navy - organic control", "TOP SECRET", k, "#2a4a9a"), [DOCP[0], DOCP[1] + 0.003, DOCP[2]], 0.5, 0.333, { flat: true, rot: 0.05 }); },
  // 34 Years later, Skinner tests his retired pigeons.   (grey-haired Skinner at the cages; plump retired birds)
  34: (c) => { sko(c, [2.45, 0, -1.75], { expr: "smile", look: 0.6, prop: P("point") }); for (let k = 0; k < 3; k++) bird(c, 20 + k, [2.4 + 0.6 * k, 0.97, -2.62], 0.32, { eye: (Math.floor(c.t * 1.1 + k) % 3) ? "lid" : "shut", fat: 1.15 }, 0); },
  // 35 (retired pigeons)   (close: a plump bird in the pecking box, half asleep)
  35: (c) => { boxBird(c, { eye: Math.floor(c.t * 1.2) % 3 ? "lid" : "shut", fat: 1.15 }); boxScreen(c, 0.5); },
  // 36 Six years on, they still remember the target.   (close: the screen lights up; the bird's eyes go wide)
  36: (c) => { const s = after(c.t, A(17, "remember")); boxBird(c, { eye: s ? "wide" : "lid", fat: 1.15, peck: 0 }); boxScreen(c, 0.5); },
  // 37 And peck it every time.   (it pecks: every peck dead centre, hit rings) -- end
  37: (c) => { const t1 = A(17, "peck") - 0.05; boxBird(c, { eye: "stern", fat: 1.15, peck: c.t < t1 ? 0 : pk(c.t - t1, 3.2) }); boxScreen(c, 0.5, dotsAt(c.t, t1, 0.5, 3.2, 0.02), c.t > t1 && ((c.t - t1) * 3.2) % 1 < 0.35 ? 1 : 0); },
};
void sweat; void handAt; void T1s; void Pen; void rings;
