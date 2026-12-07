// Places and cast of "Garbo" (Juan Pujol, the double agent with 27 imaginary spies, 1941-44; 9:16 short, house style).
import * as THREE from "three";
import { VfxRig, battle, forestAir, featherBurst } from "./vfx";
import { Batch, boxGeo, V, lam, M4, plane, hills, beamBetween, palm, scrub, fortWall, MAT, block, ship, crate, tent, earthHD } from "./props3d";
import { BUILD as GHOST } from "../ghost/sets";
import { BUILD as GUSTAV } from "../gustav/sets";
import { Kit, quad, tri } from "./build";
import { rep, ctex, rng, cloudHD, stone, water } from "./paint";
import { NOINK } from "./ink";
import { room2, bookcase, table2, chair } from "./decor";
import { fxNote, bearSide, BearOpts, dogSide, DogOpts, fxZ, lionSide, LionOpts, fxOwl, fxMuzzle, fxBurst } from "./toon";
import { fxHeartFx, fxQuestion, henSide } from "./toon";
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



// ---------------- textures for this short ----------------
const txtLines = (g: CanvasRenderingContext2D, lines: [string, number, string, string?][], cx: number) => { g.textAlign = "center"; for (const [s, y, font, col] of lines) { g.fillStyle = col ?? "#2a2018"; g.font = font; g.fillText(s, cx, y); } };
/** the report on Pujol's desk: "REPORT FROM LONDON" + the Glasgow line */
const reportTex = () => ctex("reportG", 768, 1024, (g, r) => {
  g.fillStyle = "#f0e8d0"; g.fillRect(0, 0, 768, 1024);
  for (let i = 0; i < 16; i++) blot(g, r() * 768, r() * 1024, U2(r, 30, 140), "150,120,80", 0.08);
  txtLines(g, [["MOST SECRET", 110, "bold 52px Georgia, serif", "#a02828"], ["REPORT", 230, "bold 92px Georgia, serif"], ["FROM LONDON", 330, "bold 84px Georgia, serif"], ["- agent ARABEL", 410, "italic 46px Georgia, serif"],
    ["GLASGOW:", 560, "bold 66px Georgia, serif"], ["men will do anything", 650, "italic 56px Georgia, serif"], ["for a litre", 730, "italic 56px Georgia, serif"], ["of wine.", 810, "italic 56px Georgia, serif"]], 384);
  g.strokeStyle = "#2a2018"; g.lineWidth = 4; for (const y of [870, 920, 970]) { g.beginPath(); g.moveTo(90, y); for (let x = 90; x < 680; x += 20) g.lineTo(x, y + 6 * Math.sin(x * 0.11 + y)); g.stroke(); }
});
/** the Blue Guide on the desk: blue cloth cover */
const guideTex = () => ctex("guideG", 512, 700, (g, r) => {
  g.fillStyle = "#2a4a8a"; g.fillRect(0, 0, 512, 700);
  for (let i = 0; i < 20; i++) blot(g, r() * 512, r() * 700, U2(r, 30, 120), r() < 0.5 ? "20,30,60" : "120,150,210", 0.12);
  g.strokeStyle = "#e8d8a0"; g.lineWidth = 10; g.strokeRect(30, 30, 452, 640);
  txtLines(g, [["BLUE GUIDE", 200, "bold 64px Georgia, serif", "#f0e0a8"], ["ENGLAND", 330, "bold 88px Georgia, serif", "#f0e0a8"], ["for tourists", 430, "italic 44px Georgia, serif", "#f0e0a8"]], 256);
});
/** postcard on the wall: Big Ben */
const cardTex = () => ctex("pcardG", 600, 400, (g) => {
  g.fillStyle = "#f4ead0"; g.fillRect(0, 0, 600, 400); g.fillStyle = "#9ac0e0"; g.fillRect(20, 20, 560, 270);
  g.fillStyle = "#8a7a5a"; g.fillRect(250, 80, 70, 210); g.beginPath(); g.moveTo(240, 80); g.lineTo(285, 20); g.lineTo(330, 80); g.fill();
  g.fillStyle = "#f8f0d8"; g.beginPath(); g.arc(285, 120, 24, 0, 6.3); g.fill(); g.strokeStyle = "#2a2018"; g.lineWidth = 4; g.beginPath(); g.moveTo(285, 120); g.lineTo(285, 104); g.moveTo(285, 120); g.lineTo(297, 124); g.stroke();
  g.fillStyle = "#5a6a7a"; g.fillRect(20, 250, 560, 40);
  txtLines(g, [["GREETINGS FROM LONDON", 350, "bold 44px Georgia, serif", "#a02828"]], 300);
});
/** the wall map of Britain in the German office, LONDON pinned */
const britTex = () => ctex("britG", 600, 760, (g, r) => {
  g.fillStyle = "#a8c4cc"; g.fillRect(0, 0, 600, 760);
  g.fillStyle = "#e0d4a8"; g.beginPath();
  const pts: [number, number][] = [[260, 40], [330, 60], [320, 150], [360, 230], [340, 330], [400, 400], [430, 480], [500, 560], [520, 620], [440, 650], [330, 680], [220, 700], [160, 680], [230, 620], [200, 560], [260, 480], [220, 420], [180, 330], [210, 250], [190, 160], [220, 90]];
  g.moveTo(...pts[0]); for (const p of pts) g.lineTo(...p); g.closePath(); g.fill(); g.strokeStyle = "#6a5a3a"; g.lineWidth = 5; g.stroke();
  g.fillStyle = "#c02828"; g.beginPath(); g.arc(430, 600, 16, 0, 6.3); g.fill(); g.beginPath(); g.arc(250, 180, 9, 0, 6.3); g.fill(); g.beginPath(); g.arc(330, 470, 9, 0, 6.3); g.fill();
  txtLines(g, [["LONDON", 575, "bold 46px Arial, sans-serif", "#2a2018"], ["GLASGOW", 160, "bold 30px Arial, sans-serif", "#2a2018"]], 400);
  g.strokeStyle = "#3a2a1a"; g.lineWidth = 14; g.strokeRect(0, 0, 600, 760);
});
/** the Channel map on the war-room table: England top, France bottom, NORMANDY left, CALAIS right */
const chanTex = () => ctex("chanG", 1024, 700, (g, r) => {
  g.fillStyle = "#9cc0c8"; g.fillRect(0, 0, 1024, 700);
  for (let i = 0; i < 30; i++) blot(g, r() * 1024, r() * 700, U2(r, 40, 160), "60,90,110", 0.1);
  g.fillStyle = "#d8cc9c"; g.beginPath(); g.moveTo(0, 0); g.lineTo(1024, 0); g.lineTo(1024, 150); g.lineTo(900, 190); g.lineTo(760, 210); g.lineTo(560, 230); g.lineTo(380, 220); g.lineTo(200, 250); g.lineTo(0, 240); g.closePath(); g.fill();
  g.beginPath(); g.moveTo(0, 700); g.lineTo(0, 470); g.lineTo(160, 440); g.lineTo(220, 380); g.lineTo(260, 450); g.lineTo(420, 470); g.lineTo(560, 430); g.lineTo(700, 380); g.lineTo(840, 300); g.lineTo(940, 270); g.lineTo(1024, 260); g.lineTo(1024, 700); g.closePath(); g.fill();
  g.strokeStyle = "#6a5a3a"; g.lineWidth = 4; g.stroke();
  for (let i = 0; i < 40; i++) blot(g, r() * 1024, r() * 700, U2(r, 20, 90), "120,100,60", 0.1);
  txtLines(g, [["ENGLAND", 110, "bold 60px Georgia, serif"], ["NORMANDY", 560, "bold 54px Georgia, serif"], ["CALAIS", 380, "bold 54px Georgia, serif"], ["FRANCE", 660, "bold 40px Georgia, serif", "#5a4a30"]], 0);
  g.textAlign = "center"; g.fillStyle = "#2a2018"; g.font = "bold 54px Georgia, serif"; g.fillText("NORMANDY", 260, 560); g.fillText("CALAIS", 880, 370); g.font = "bold 60px Georgia, serif"; g.fillText("ENGLAND", 520, 110);
  g.strokeStyle = "#3a2a1a"; g.lineWidth = 12; g.strokeRect(0, 0, 1024, 700);
});
/** the MI5 board: 27 agent portraits that are all question marks, joined by string */
const board27Tex = () => ctex("b27G", 1100, 650, (g, r) => {
  g.fillStyle = "#a07a4a"; g.fillRect(0, 0, 1100, 650);
  for (let i = 0; i < 400; i++) { g.fillStyle = r() < 0.5 ? "rgba(70,40,20,0.25)" : "rgba(220,180,120,0.2)"; g.fillRect(r() * 1100, r() * 650, 3, 3); }
  const pos: [number, number][] = [];
  for (let k = 0; k < 27; k++) { const col = k % 9, row = Math.floor(k / 9); pos.push([70 + col * 120 + 14 * Math.sin(k * 2.1), 110 + row * 200 + 16 * Math.cos(k * 1.3)]); }
  g.strokeStyle = "#b02020"; g.lineWidth = 3; for (let k = 1; k < 27; k++) { const [a, b] = pos[k], [c, d] = pos[(k * 7) % k]; g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); }
  pos.forEach(([x, y], k) => {
    g.save(); g.translate(x, y); g.rotate(0.08 * Math.sin(k * 3.3));
    g.fillStyle = "#f2ead6"; g.fillRect(-44, -60, 88, 120); g.fillStyle = "#3a3a42"; g.beginPath(); g.arc(0, -18, 22, 0, 6.3); g.fill(); g.beginPath(); g.ellipse(0, 32, 34, 22, 0, Math.PI, 0); g.fill();
    g.fillStyle = "#f2ead6"; g.font = "bold 34px Arial, sans-serif"; g.textAlign = "center"; g.fillText("?", 0, -6);
    g.fillStyle = "#2a2018"; g.font = "bold 16px Arial, sans-serif"; g.fillText("AGENT " + (k + 1), 0, 52);
    g.fillStyle = "#c02828"; g.beginPath(); g.arc(0, -54, 6, 0, 6.3); g.fill(); g.restore();
  });
});
const radioTex = () => ctex("radioG", 512, 300, (g) => {
  g.fillStyle = "#3a3a34"; g.fillRect(0, 0, 512, 300); g.strokeStyle = "#1a1a18"; g.lineWidth = 8; g.strokeRect(10, 10, 492, 280);
  for (const x of [90, 200, 310]) { g.fillStyle = "#1e1e1c"; g.beginPath(); g.arc(x, 200, 34, 0, 6.3); g.fill(); g.strokeStyle = "#c8c0a0"; g.lineWidth = 4; g.beginPath(); g.moveTo(x, 200); g.lineTo(x + 20, 178); g.stroke(); }
  g.fillStyle = "#e8d8a0"; g.fillRect(60, 50, 300, 70); g.strokeStyle = "#2a2018"; g.lineWidth = 3; for (let x = 80; x < 350; x += 22) { g.beginPath(); g.moveTo(x, 70); g.lineTo(x, 100); g.stroke(); }
  g.fillStyle = "#c02828"; g.fillRect(200, 50, 5, 70); g.fillStyle = "#f0a030"; g.beginPath(); g.arc(430, 90, 22, 0, 6.3); g.fill();
});
const unionTex = () => ctex("unionG", 600, 300, (g) => {
  g.fillStyle = "#2a3a7a"; g.fillRect(0, 0, 600, 300);
  const X = (w: number, c: string) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(0, 0); g.lineTo(600, 300); g.moveTo(600, 0); g.lineTo(0, 300); g.stroke(); };
  X(60, "#f4f0e8"); X(20, "#c02830");
  g.fillStyle = "#f4f0e8"; g.fillRect(250, 0, 100, 300); g.fillRect(0, 100, 600, 100); g.fillStyle = "#c02830"; g.fillRect(270, 0, 60, 300); g.fillRect(0, 120, 600, 60);
});
const formTex = (key: string) => ctex("form" + key, 600, 800, (g, r) => {
  g.fillStyle = "#efe8d4"; g.fillRect(0, 0, 600, 800);
  for (let i = 0; i < 10; i++) blot(g, r() * 600, r() * 800, U2(r, 30, 120), "150,120,80", 0.08);
  txtLines(g, [["APPLICATION", 90, "bold 54px Georgia, serif"], ["to serve as", 150, "italic 36px Georgia, serif"], ["BRITISH AGENT", 210, "bold 46px Georgia, serif"], ["Name: J. PUJOL", 320, "36px Georgia, serif"], ["Trade: CHICKENS", 380, "36px Georgia, serif"]], 300);
  g.strokeStyle = "rgba(60,60,90,0.5)"; g.lineWidth = 2; for (let y = 450; y < 760; y += 44) { g.beginPath(); g.moveTo(60, y); g.lineTo(540, y); g.stroke(); }
});
const plaster2 = (key: string, base: string) => lam("pl2" + key, () => ({ map: rep(plasterTex(key, base, "90,70,50"), 2, 1) }));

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

// ---------------- builders ----------------
// LIS (Lisbon, Pujol's rented room, day): back wall z -3 with a window (x 1.3) onto sunny Lisbon roofs, the desk DL with the
// report REP, the guidebook GB, a wine bottle; the London postcard PC on the wall, a corkboard CORK (left), the screen SCR (right).
export const DL: V3 = [-0.5, 0, -1.7], REP: V3 = [-0.72, 0.795, -1.6], GB: V3 = [-0.18, 0.79, -1.62], PJD: V3 = [-0.55, 0, -2.25], CORK: V3 = [-2.6, 1.85, -2.96], SCR: V3 = [3.05, 1.85, -2.94];
const lis = (s: SetBuild) => {
  const { b } = s;
  room2(b, { key: "lis", paper: ["#d8b47a", "#c8a46a", "#b8945a"], wood: "#6a4424", trim: "#e8d0a0", floor: ["#9a6a3a", "#8a5a32", "#aa7a44", "#7a4e2a"], art: [] } as Parameters<typeof room2>[1], -3, 4.2, 3.4, [[1.3, 1.5]], [1.0, 2.9]);
  grime(b, -4.2, 4.2, -2.69, 3.4); b.add(new THREE.PlaneGeometry(10, 12).rotateX(Math.PI / 2).translate(0, 3.4, 3), C("#c8a070"));
  // Lisbon outside the window: white and ochre houses with terracotta roofs stepping down a hill, a palm
  for (let k = 0; k < 14; k++) house(b, -10 + 3.2 * k + 0.8 * hh(k, 1), -9 - 6 * hh(k, 2) - (k % 3) * 4, 2.6 + hh(k, 3), 3, 3 + 4 * hh(k, 4) - 2.5, ["#f2ece0", "#e8c890", "#f0dcc0", "#e0a878"][k % 4]);
  palm(b, 2.6, -6.5, 4.5, 3);
  plankTable(b, DL[0], DL[2], 1.5, 0.8, 0.78);
  chair(b, PJD[0], PJD[2] - 0.1, 0, "#4a2a18", "#8a5a3a");
  flatSheet(b, "repM", reportTex, REP[0], REP[1], REP[2], 0.3, 0.4, 0.08);
  box3(b, GB[0] - 0.13, 0.785, GB[2] - 0.18, GB[0] + 0.13, 0.825, GB[2] + 0.18, C("#22407a"));
  flatSheet(b, "guideM", guideTex, GB[0], 0.827, GB[2], 0.26, 0.36);
  bottle(b, DL[0] - 0.55, 0.78, DL[2] - 0.2);
  b.add(new THREE.CylinderGeometry(0.035, 0.03, 0.06, 10).translate(DL[0] + 0.5, 0.81, DL[2] + 0.1), C("#1a1a2a")); // inkwell
  wallSheet(b, "pcM", cardTex, -0.4, 2.05, -2.95, 0.5, 0.34);
  box3(b, CORK[0] - 0.75, CORK[1] - 0.55, -2.99, CORK[0] + 0.75, CORK[1] + 0.55, -2.95, W_("cork", "#a07a4a"));
  box3(b, SCR[0] - 0.7, SCR[1] - 0.5, -2.98, SCR[0] + 0.7, SCR[1] + 0.5, -2.95, C("#ece8dc"));
  // newsreel projector on a stool at the front right
  stool(b, 2.2, 1.2);
  box3(b, 2.05, 0.62, 1.1, 2.35, 0.82, 1.35, C("#2a2a2a")); for (const dz of [-0.06, 0.12]) b.add(new THREE.CylinderGeometry(0.11, 0.11, 0.03, 16).rotateX(Math.PI / 2).translate(2.2, 0.98, 1.22 + dz), C("#3a3a3a"));
  const h = handMesh(); h.visible = false; s.root.add(h); s.dyn.hand = h;
};
// FARM (Spain, day): dusty yard, a whitewashed farmhouse, a coop, olive trees, hills
export const COOP: V3 = [3, 0, -3];
const farm = (s: SetBuild) => {
  const { b } = s;
  b.add(plane(-300, 300, -300, 100, 1, 0), lam("yardM", () => ({ map: rep(earthHD("yardE", ["#c8a070", "#b89060", "#d4ae80", "#a89060"], "#8a9a4a"), 12, 12) })));
  house(b, -3, -7, 7, 4, 3.2, "#f2ece0");
  box3(b, COOP[0] - 1.2, 0, COOP[2] - 0.8, COOP[0] + 1.2, 1.2, COOP[2] + 0.8, W_("coop", "#8a6a44"));
  b.add(new THREE.PlaneGeometry(0.5, 0.5).translate(COOP[0] - 0.3, 0.4, COOP[2] + 0.81), C("#2a1a10"));
  for (let k = 0; k < 9; k++) b.add(boxGeo(V(-9 + 2 * k, 0, -3.6), V(-7.1 + 2 * k, 0.6, -3.2)), lam("swallS", () => ({ map: rep(stone("swS", ["#c8b898", "#b8a888", "#d8c8a8", "#a89878"]), 1, 0.5) })));
  for (const [x, z, k] of [[-9, -4, 1], [8, -6, 2], [12, -12, 3], [-14, -12, 4], [5, -16, 5]] as number[][]) { b.add(new THREE.CylinderGeometry(0.12, 0.2, 1.6, 8).translate(x, 0.8, z), W_("olvT", "#6a5a44")); scrub(b, x, z + 0.01, 2.2, k, "#7a8a5a"); b.add(new THREE.SphereGeometry(1.2, 10, 8).scale(1.3, 0.8, 1.2).translate(x, 2.1, z), lam("olive", () => ({ color: "#7a8c58" }))); }
  hills(b, 0, -120, 160, 16, 20, 9, lam("hillS", () => ({ color: "#b89a68" })));
};
// MI5 (London office, also the British embassy): green-grey walls, the desk DM with radio RADIO + forms FORM, the 27-agent
// board B27 (left), the Union flag, a wall clock CLK, the crate CRT by the door (right front).
export const DM: V3 = [0.7, 0, -1.4], RADIO: V3 = [1.15, 0.78, -1.6], FORM: V3 = [0.4, 0.785, -1.3], B27: V3 = [-1.7, 1.85, -2.95], CLK: V3 = [0.9, 2.55, -2.95], CRT: V3 = [2.3, 0, 0.4];
const mi5 = (s: SetBuild) => {
  const { b } = s;
  room2(b, { key: "mi5", paper: ["#8e9478", "#848a6e", "#7a8064"], wood: "#4a3a26", trim: "#c8b890", floor: ["#7a5a3a", "#6e5034", "#86643e", "#62482e"], art: [] } as Parameters<typeof room2>[1], -3, 4.2, 3.4, [], [1.0, 3.2]);
  grime(b, -4.2, 4.2, -2.69, 3.4); b.add(new THREE.PlaneGeometry(10, 12).rotateX(Math.PI / 2).translate(0, 3.4, 3), C("#6a6a54"));
  table2(b, DM[0], DM[2], 1.6, 0.8, 0.78, "#5a3218", undefined, false);
  chair(b, DM[0], DM[2] - 0.75, 0, "#4a2a18", "#3a4a3a");
  radioSet(b, RADIO[0], RADIO[1], RADIO[2]);
  for (let k = 0; k < 3; k++) flatSheet(b, "formM", () => formTex("a"), FORM[0] - 0.05 * k, FORM[1] + 0.002 * k, FORM[2] - 0.03 * k, 0.24, 0.32, 0.25 * k - 0.2);
  b.add(new THREE.ConeGeometry(0.14, 0.14, 14, 1, true).translate(DM[0] - 0.6, 1.25, DM[2] - 0.2), lam("shadeM", () => ({ color: "#2a4a2a", side: THREE.DoubleSide })));
  b.add(beamBetween(V(DM[0] - 0.6, 0.78, DM[2] - 0.2), V(DM[0] - 0.6, 1.2, DM[2] - 0.2), 0.012, 6), C("#2a2a2a"));
  b.add(new THREE.SphereGeometry(0.05, 10, 8).translate(DM[0] - 0.6, 1.19, DM[2] - 0.2), lam("bulbM", () => ({ color: "#fff0c0", emissive: "#ffc060", emissiveIntensity: 2.5 })));
  box3(b, B27[0] - 1.12, B27[1] - 0.68, -2.99, B27[0] + 1.12, B27[1] + 0.68, -2.955, C("#5a3a22"));
  wallSheet(b, "b27M", board27Tex, B27[0], B27[1], -2.95, 2.1, 1.24);
  wallSheet(b, "unionM", unionTex, 2.9, 2.2, -2.95, 1.0, 0.5);
  b.add(new THREE.CircleGeometry(0.22, 24).translate(CLK[0], CLK[1], CLK[2]), C("#2a2018"));
  bookcase(b, 3.3, -2.55, 1.2, 2.2, "#4a2c18");
  crate(b, CRT[0], 0, CRT[2], 1.0, 0.2);
  const lid = new THREE.Group(); { const lb = new Batch(); lb.add(boxGeo(V(-0.52, 0, -0.52), V(0.52, 0.06, 0.52)), W_("lidW", "#a07a4a")); lb.build(lid); } lid.position.set(CRT[0], 0.8, CRT[2]); lid.rotation.y = 0.2; s.root.add(lid); s.dyn.lid = lid;
  const h = handMesh(); h.visible = false; s.root.add(h); s.dyn.hand = h;
};
// HQ (German intelligence office, Berlin / Madrid): dark panelled room, the wall map of Britain WMAP, the war-room table MT with the
// Channel map (NORMANDY at local -x, CALAIS at +x), the radio desk RD with its operator, banknotes NOTES, the medal box BOX.
export const MT: V3 = [0.2, 0.86, -0.8], WMAP: V3 = [-1.6, 2.0, -3.15], RD: V3 = [2.75, 0, -2.1], NOTES: V3 = [-0.45, 0.865, -0.45], BOX: V3 = [0.75, 0.865, -0.42];
const MTW = 2.0, MTD = 1.37;
/** a map point (u across 0..1 left->right, v 0..1 top(England)->bottom(France)) -> world */
export const mapP = (u: number, v: number): V3 => [MT[0] - MTW / 2 + MTW * u, MT[1] + 0.006, MT[2] - MTD / 2 + MTD * v];
const hq = (s: SetBuild) => {
  const { b } = s;
  room2(b, { key: "hq", paper: ["#7a7462", "#6e6858", "#625e4e"], wood: "#3a2618", trim: "#8a7a5a", floor: ["#5a3e26", "#4e3620", "#664a2e", "#46301c"], art: [] } as Parameters<typeof room2>[1], -3.2, 4.5, 3.6, [], [1.0, 3.2]);
  grime(b, -4.5, 4.5, -2.89, 3.6); b.add(new THREE.PlaneGeometry(10, 12).rotateX(Math.PI / 2).translate(0, 3.6, 3), C("#4a4434"));
  box3(b, WMAP[0] - 0.62, WMAP[1] - 0.78, -3.19, WMAP[0] + 0.62, WMAP[1] + 0.78, -3.16, C("#3a2a1a"));
  wallSheet(b, "britM", britTex, WMAP[0], WMAP[1], -3.155, 1.2, 1.52);
  // the war-room table
  box3(b, MT[0] - MTW / 2 - 0.06, MT[1] - 0.08, MT[2] - MTD / 2 - 0.06, MT[0] + MTW / 2 + 0.06, MT[1], MT[2] + MTD / 2 + 0.06, W_("mtW", "#4a2c16"));
  for (const [ex, ez] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box3(b, MT[0] + ex * (MTW / 2 - 0.05) - 0.05, 0, MT[2] + ez * (MTD / 2 - 0.05) - 0.05, MT[0] + ex * (MTW / 2 - 0.05) + 0.05, MT[1] - 0.08, MT[2] + ez * (MTD / 2 - 0.05) + 0.05, W_("mtW", "#4a2c16"));
  flatSheet(b, "chanM", chanTex, MT[0], MT[1] + 0.003, MT[2], MTW, MTD);
  // markers on CALAIS (red blocks) and a few on Normandy
  for (let k = 0; k < 9; k++) { const [x, y, z] = mapP(0.8 + 0.05 * (k % 3), 0.48 + 0.05 * Math.floor(k / 3)); box3(b, x - 0.025, y, z - 0.015, x + 0.025, y + 0.035, z + 0.015, C(k % 2 ? "#a82828" : "#5a5a5a")); }
  // banknotes + envelope
  for (let k = 0; k < 4; k++) box3(b, NOTES[0] - 0.1 + 0.01 * k, NOTES[1], NOTES[2] - 0.05 + 0.005 * k, NOTES[0] + 0.1 + 0.01 * k, NOTES[1] + 0.012 + 0.012 * k, NOTES[2] + 0.05 + 0.005 * k, lam("noteM", () => ({ color: "#b8c4a0" })));
  // radio desk with lamp
  plankTable(b, RD[0], RD[2], 1.3, 0.7, 0.78);
  radioSet(b, RD[0] + 0.1, 0.78, RD[2] - 0.1);
  chair(b, RD[0], RD[2] - 0.6, 0, "#3a2a18", "#4a4a3a");
  b.add(new THREE.SphereGeometry(0.05, 10, 8).translate(RD[0] + 0.55, 1.15, RD[2] - 0.15), lam("bulbH", () => ({ color: "#fff0c0", emissive: "#ffc060", emissiveIntensity: 2.5 })));
  b.add(beamBetween(V(RD[0] + 0.55, 0.78, RD[2] - 0.15), V(RD[0] + 0.55, 1.15, RD[2] - 0.15), 0.012, 6), C("#2a2a2a"));
  bookcase(b, -3.7, -2.75, 1.4, 2.4, "#3a2418");
  const h = handMesh(); h.visible = false; s.root.add(h); s.dyn.hand = h;
};
export const BUILD: Record<SetId, (s: SetBuild) => void> = { lis, farm, mi5, hq, kent: GHOST.field as any, calais: GUSTAV.bay as any };

// ---------------- dynamic objects per shot ----------------
const T0s = (id: number) => SHOTS[id - 1].a / FPS;
export const POP_T = () => A(9, "smuggled") + 0.1;
const handAt = (s: SetBuild, on: boolean, p: V3, ry: number, sc = 0.5) => { const h = s.dyn.hand; h.visible = on; if (on) { h.position.set(...p); h.rotation.set(0, ry, -0.5); h.scale.setScalar(sc); } };
export const POSE: Partial<Record<SetId, (s: SetBuild, t: number, id: number) => void>> = {
  lis: (s, t, id) => { const w = Math.sin(t * 9); handAt(s, id === 2 || id === 15, [REP[0] + 0.12 + 0.03 * w, 0.84, REP[2] + 0.16], 2.4); if (id === 13) handAt(s, true, [GB[0] + 0.13 + 0.02 * Math.sin(t * 2.2), 0.86, GB[2] + 0.17], 2.6); },
  mi5: (s, t, id) => {
    const pt = POP_T(), u = clamp01((t - pt) / 0.25), lid = s.dyn.lid;
    if (id === 21 && t > pt) { lid.position.set(CRT[0] + 0.9 * u, 0.8 + 0.5 * Math.sin(Math.PI * u) - 0.8 * u * u, CRT[2] + 0.4 * u); lid.rotation.set(1.2 * u, 0.2, 0.9 * u); }
    else if (id > 21) { lid.position.set(CRT[0] + 0.9, 0.03, CRT[2] + 0.4); lid.rotation.set(0, 0.6, 0); }
    else { lid.position.set(CRT[0], 0.8, CRT[2]); lid.rotation.set(0, 0.2, 0); }
    const tap = Math.abs(Math.sin(t * 14)) > 0.6 ? 0 : 0.015;
    handAt(s, id === 6 || id === 25, id === 6 ? [FORM[0] + 0.16, 0.86 + 0.12 * Math.max(0, Math.sin((t - T0s(6)) * 7)), FORM[2] + 0.05] : [RADIO[0] + 0.08, RADIO[1] + 0.08 + tap, RADIO[2] + 0.34], 2.4);
  },
  hq: (s, t, id) => {
    if (id === 19) handAt(s, true, [NOTES[0] + 0.12 + 0.05 * Math.sin(t * 6), NOTES[1] + 0.08, NOTES[2] + 0.06], 2.5);
    else if (id === 28) { const u = smooth((t - T0s(28) - 0.3) / 0.8); const p = mapP(0.25 + 0.05 * u, 0.78); handAt(s, true, [p[0] + 0.1, p[1] + 0.06, p[2] + 0.14], 2.5); }
    else if (id === 29) { const ti = A(13, "calais") - 0.1, d = clamp01((t - ti) / 0.12); const p = mapP(0.86, 0.53); handAt(s, true, [p[0] + 0.03, p[1] + 0.25 - 0.18 * d, p[2] + 0.05], 2.4, 0.6); }
    else if (id === 34) handAt(s, true, [BOX[0] + 0.22, BOX[1] + 0.1 + 0.02 * Math.sin(t * 2), BOX[2] + 0.08], 2.5);
    else s.dyn.hand.visible = false;
  },
};

// ---------------- 2D cards ----------------
const sweat = (c: Ctx, p: V3, sz = 1) => { const u = (c.t * 1.4) % 1; card(c, "drop", 200, 300, (pen) => { pen.poly([[100, 30], [150, 190], [100, 260], [50, 190]], "#9ad4f4", 10); pen.ell(85, 170, 12, 22, "#e8f6ff", 0); }, [p[0], p[1] - 0.12 * u * sz, p[2]], 0.08 * sz, 0.12 * sz); };
const glow = (c: Ctx, p: V3, w: number, a = 1) => card(c, "glow" + q(a, 4), 256, 256, (pen) => { const g = pen.g, gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, `rgba(255,214,140,${0.55 * a})`); gr.addColorStop(1, "rgba(255,200,120,0)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); }, p, w, w, { glow: 1 });
const hen = (c: Ctx, i: number, x: number, z: number, mode: "stand" | "peck" | "walk", mirror = false, scale = 0.55) => {
  const ph = q((c.t * 0.9 + hh(i, 2)) % 1, 8);
  beast(c, `hen${i}${mode}${ph}${mirror}`, (p) => henSide(p, { phase: ph, mode, head: true, eye: "dot" }), x, z, scale, mirror, 0, true);
};
/** a rubber stamp mark (flat on a desk or upright) */
const stampMark = (c: Ctx, at0: number, s: string, p: V3, w: number, rot: number, flat = true) => { if (!after(c.t, at0)) return; const k = pop(c.t, at0); card(c, "stm" + s, 700, 260, (pen) => { const g = pen.g; g.save(); g.translate(350, 130); g.strokeStyle = "#c0282a"; g.lineWidth = 16; g.strokeRect(-320, -100, 640, 200); g.fillStyle = "#c0282a"; g.font = "bold 120px Arial, sans-serif"; g.textAlign = "center"; g.fillText(s, 0, 44); g.restore(); }, p, w * k, (w * 260 / 700) * k, flat ? { flat: true, rot } : { rot }); };
const ironCross = (pen: Pen) => {
  const g = pen.g; g.save(); g.translate(150, 170);
  g.fillStyle = "#c02828"; g.fillRect(-36, -170, 72, 60); g.fillStyle = "#f0ece0"; g.fillRect(-24, -170, 48, 60); g.fillStyle = "#1a1a1a"; g.fillRect(-10, -170, 20, 60);
  const arm = (r: number) => { g.save(); g.rotate(r); g.beginPath(); g.moveTo(-26, 0); g.lineTo(-58, -120); g.lineTo(58, -120); g.lineTo(26, 0); g.closePath(); g.restore(); };
  g.fillStyle = "#d8d8dc"; g.beginPath(); for (let k = 0; k < 4; k++) arm((k * Math.PI) / 2); g.fill();
  g.lineWidth = 10; g.strokeStyle = "#2a1838"; for (let k = 0; k < 4; k++) { arm((k * Math.PI) / 2); g.stroke(); }
  g.fillStyle = "#1a1a1a"; g.save(); g.scale(0.78, 0.78); for (let k = 0; k < 4; k++) { arm((k * Math.PI) / 2); g.fill(); } g.restore();
  g.restore();
};
const mbe = (pen: Pen) => {
  const g = pen.g; g.save(); g.translate(150, 170);
  g.fillStyle = "#d87a96"; g.fillRect(-36, -170, 72, 60); g.fillStyle = "#b8b8c0"; g.fillRect(-36, -170, 10, 60); g.fillRect(26, -170, 10, 60);
  const arm = (r: number) => { g.save(); g.rotate(r); g.beginPath(); g.moveTo(-16, 0); g.lineTo(-48, -105); g.quadraticCurveTo(0, -85, 48, -105); g.lineTo(16, 0); g.closePath(); g.restore(); };
  g.fillStyle = "#e4e4ea"; g.beginPath(); for (let k = 0; k < 4; k++) arm((k * Math.PI) / 2); g.fill();
  g.lineWidth = 9; g.strokeStyle = "#2a1838"; for (let k = 0; k < 4; k++) { arm((k * Math.PI) / 2); g.stroke(); }
  g.fillStyle = "#c8a040"; g.beginPath(); g.arc(0, 0, 28, 0, 6.3); g.fill(); g.stroke(); g.fillStyle = "#c02838"; g.beginPath(); g.arc(0, 0, 14, 0, 6.3); g.fill();
  g.restore();
};
const medal = (c: Ctx, kind: "ic" | "mbe", p: V3, w: number, rot = 0) => card(c, "med" + kind, 300, 300, kind === "ic" ? ironCross : mbe, p, w, w, { rot });
const zz = (c: Ctx, p: V3, w: number) => { for (let k = 0; k < 3; k++) { const u = (c.t * 0.6 + k / 3) % 1; card(c, "zz", 200, 200, fxZ, [p[0] + 0.25 * u, p[1] + 0.5 * u, p[2]], w * (0.5 + 0.6 * u), w * (0.5 + 0.6 * u)); } };
const rings = (c: Ctx, p: V3, w: number, col = "#fff3b0") => { for (let k = 0; k < 3; k++) { const u = (c.t * 0.9 + k / 3) % 1, a = Math.sin(Math.PI * u); card(c, "ring" + q(a, 6) + col, 300, 300, (pen) => { const g = pen.g; g.globalAlpha = q(a, 6); g.strokeStyle = "#2a1838"; g.lineWidth = 26; g.beginPath(); g.arc(60, 150, 110, -0.8, 0.8); g.stroke(); g.strokeStyle = col; g.lineWidth = 14; g.beginPath(); g.arc(60, 150, 110, -0.8, 0.8); g.stroke(); }, [p[0] + 0.6 * u, p[1], p[2]], w * (0.5 + u), w * (0.5 + u)); } };
const beep = (c: Ctx, p: V3, w: number) => { if (Math.floor(c.t * 4) % 2) glow(c, p, w, 1); };
const portrait = (pen: Pen) => { const g = pen.g; g.fillStyle = "#f2ead6"; g.fillRect(10, 10, 180, 240); g.strokeStyle = "#2a1838"; g.lineWidth = 8; g.strokeRect(10, 10, 180, 240); g.fillStyle = "#3a3a42"; g.beginPath(); g.arc(100, 100, 40, 0, 6.3); g.fill(); g.beginPath(); g.ellipse(100, 200, 62, 40, 0, Math.PI, 0); g.fill(); g.fillStyle = "#f2ead6"; g.font = "bold 56px Arial"; g.textAlign = "center"; g.fillText("?", 100, 120); };
const screenNews = (pen: Pen, k: number) => { const g = pen.g; g.fillStyle = "#e8e4d8"; g.fillRect(0, 0, 600, 420); g.fillStyle = "#3a3a3a"; g.fillRect(30, 30, 540, 300); g.fillStyle = "#9a9a9a"; g.fillRect(60, 220 - 10 * (k % 2), 480, 110); g.fillStyle = "#6a6a6a"; for (let i = 0; i < 4; i++) { g.fillRect(90 + 120 * i + 8 * k, 160, 60, 60); g.beginPath(); g.moveTo(80 + 120 * i + 8 * k, 160); g.lineTo(120 + 120 * i + 8 * k, 120); g.lineTo(160 + 120 * i + 8 * k, 160); g.fill(); } g.fillStyle = "#f0f0f0"; g.font = "bold 40px Arial"; g.textAlign = "center"; g.fillText("BRITISH NEWS", 300, 390); };
const clock = (pen: Pen, hr: number) => { const g = pen.g; g.fillStyle = "#f4ecd8"; g.beginPath(); g.arc(150, 150, 130, 0, 6.3); g.fill(); g.lineWidth = 14; g.strokeStyle = "#2a1838"; g.stroke(); g.fillStyle = "#2a1838"; for (let k = 0; k < 12; k++) { const a = (k / 12) * 6.283; g.fillRect(150 + 105 * Math.sin(a) - 5, 150 - 105 * Math.cos(a) - 5, 10, 10); } g.lineCap = "round"; g.lineWidth = 14; g.beginPath(); g.moveTo(150, 150); const a = (hr / 12) * 6.283; g.lineTo(150 + 60 * Math.sin(a), 150 - 60 * Math.cos(a)); g.stroke(); g.lineWidth = 9; g.beginPath(); g.moveTo(150, 150); g.lineTo(150, 50); g.stroke(); };
const msgPad = (pen: Pen) => { const g = pen.g; g.fillStyle = "#f2ecd8"; g.fillRect(0, 0, 600, 420); g.fillStyle = "#2a2018"; g.textAlign = "center"; g.font = "bold 52px Georgia, serif"; g.fillText("06 JUNE - 03:00", 300, 90); g.font = "bold 66px Georgia, serif"; g.fillText("ALLIES LANDING", 300, 210); g.fillText("IN NORMANDY", 300, 300); g.strokeStyle = "rgba(60,60,90,0.4)"; g.lineWidth = 2; for (let y = 120; y < 400; y += 45) { g.beginPath(); g.moveTo(40, y); g.lineTo(560, y); g.stroke(); } };
const envelope = (pen: Pen) => { const g = pen.g; g.fillStyle = "#e8d8b0"; g.fillRect(10, 10, 480, 280); g.strokeStyle = "#2a1838"; g.lineWidth = 10; g.strokeRect(10, 10, 480, 280); g.beginPath(); g.moveTo(10, 10); g.lineTo(250, 160); g.lineTo(490, 10); g.stroke(); g.fillStyle = "#2a2018"; g.font = "bold 60px Georgia, serif"; g.textAlign = "center"; g.fillText("ARABEL", 250, 250); };
const binocs = (pen: Pen) => { pen.ell(80, 100, 55, 60, "#2a2a2a", 10); pen.ell(200, 100, 55, 60, "#2a2a2a", 10); pen.ell(80, 100, 30, 34, "#8ab0c8", 6); pen.ell(200, 100, 30, 34, "#8ab0c8", 6); };

// ---------------- cast ----------------
const PUJ: Outfit = { jacket: "#7a5a40", pants: "#4a3a30", boots: "#2a1a10", hat: "fedora", hatCol: "#4a3a2e", buttons: "#c8b890", skin: SKINS[1], moustache: "#2a1e16" } as Outfit;
const PUJF: Outfit = { ...PUJ, jacket: "#e8dcc0", pants: "#6a5a44", hat: "hair", hair: "#2a1e16" } as Outfit;
const PUJN: Outfit = PUJ; // keeps the fedora everywhere (reads as the same man)
const BRIT: Outfit = { jacket: "#3a3e4a", pants: "#34383f", boots: "#1a1a1a", hat: "hair", hair: "#b89a6a", moustache: "#b89a6a", buttons: "#c8c8c8", skin: SKINS[0] } as Outfit;
const HARRIS: Outfit = { jacket: "#5a4a44", pants: "#3a3232", boots: "#1a1a1a", hat: "hair", hair: "#2a1e16", buttons: "#c8c8c8", skin: SKINS[1] } as Outfit;
const GOFF = (v: number): Outfit => ({ jacket: v ? "#646c5c" : "#6a7262", pants: "#5a6052", boots: "#1a1a1a", hat: "peaked", hatCol: "#5e6656", belt: "#2a2a24", buttons: "#c8c0a0", skin: SKINS[v % 2], moustache: v === 1 ? "#6a4a2a" : undefined } as Outfit);
const OPER: Outfit = { jacket: "#6a7262", pants: "#5a6052", boots: "#1a1a1a", hat: "cap", cap: "#5e6656", belt: "#2a2a24", buttons: "#9a9a8a", skin: SKINS[2] } as Outfit;
const GER = (v: number): Outfit => ({ jacket: v % 2 ? "#6a7262" : "#646c5a", pants: "#5a6052", boots: "#1e1e1e", hat: "stahl", belt: "#2a2a24", buttons: "#9a9a8a", skin: SKINS[(v + 2) % 4] } as Outfit);
const GI = (v: number): Outfit => ({ jacket: v % 2 ? "#6b6a48" : "#74704c", pants: "#6e6650", boots: "#5a3c26", hat: "m1", hatCol: v % 3 ? "#5c6440" : "#56603c", belt: "#8a8058", buttons: "#4a4a3a", skin: SKINS[v % 4] } as Outfit);
const who = (c: Ctx, i: number, o: Outfit, key: string, p: V3, fo: FrontOpts & Act = {}, scale = 1) => pose(c, i, o, key, p[0], p[2], { mode: "stand", expr: "neutral", look: 0, ...fo }, scale, p[1]);
const P = (x: FrontOpts["prop"]) => x;
const puj = (c: Ctx, p: V3, fo: FrontOpts & Act = {}, o = PUJ) => who(c, 1, o, "puj" + (o === PUJ ? "" : o === PUJF ? "f" : "n"), p, { expr: "smug", ...fo });
/** Pujol at his Lisbon desk, sitting, writing */
const writing = (c: Ctx, expr: FrontOpts["expr"] = "smug", look = 0.2) => puj(c, [PJD[0], 0.42, PJD[2]], { mode: "sit", expr, look, prop: P("quill") });
const off = (c: Ctx, i: number, p: V3, fo: FrontOpts & Act = {}) => who(c, 20 + i, GOFF(i), "goff" + i, p, fo);
const LAND = (u: number) => mapP(u, 0.5);

// ---------------- staging ----------------
// geography: LIS desk DL / Pujol PJD / corkboard CORK / screen SCR; FARM coop COOP; MI5 desk DM, board B27, crate CRT;
// HQ table MT (mapP), wall map WMAP, radio desk RD; KENT = ghost field (COMP 18.4,0,0.6 / INFT 20.6,0,-1.6 / SPK 30,0,-0.6);
// CALAIS = gustav bay (cliff top y 9 for z > 2, fort parapet along z 1.6, sea at -z).
const KCOMP: V3 = [18.4, 0, 0.6], KINFT: V3 = [20.6, 0, -1.6], KSPK: V3 = [30, 0, -0.6];
export const STAGE: Record<number, StageFn> = {
  // 1 Hitler's most trusted spy in Britain   (Lisbon: Pujol writing his "London" report by the sunny window)
  1: (c) => { writing(c, "smug", 0.25 + 0.1 * Math.sin(c.t * 1.3)); },
  // 2 had never even been to Britain.   (close: the report "FROM LONDON", the Blue Guide, quill hand)
  2: (c) => { writing(c, "whistle", 0.2); },
  // 3 His name was Juan Pujol, a Spanish chicken farmer,   (flash -> farm: Pujol among hens)
  3: (c) => { puj(c, [0, 0, 0], { expr: "smile_closed", look: 0.3, prop: P("rice") }, PUJF); for (let i = 0; i < 7; i++) hen(c, i, -1.6 + 0.55 * i + 0.2 * hh(i, 1), 0.5 + 0.8 * hh(i, 2), i % 3 ? "peck" : "stand", i % 2 === 0); },
  // 4 and in 1941 he wanted to fight the Nazis.   (closer: Pujol puts the feed down, stern, fists; a hen stares)
  4: (c) => { puj(c, [0, 0, 0], { expr: "stern", look: 0, prop: P("point") }, PUJF); hen(c, 1, 0.55, 0.8, "stand", true); hen(c, 2, -0.55, 0.9, "peck"); },
  // 5 He offered to spy for the British.   (embassy: Pujol eager before the desk; the official unimpressed)
  5: (c) => { puj(c, [-0.5, 0, -0.5], { expr: "grin", look: 0.5, prop: P("salute") }); who(c, 2, BRIT, "brit", [DM[0], 0.42, DM[2] - 0.7], { mode: "sit", expr: "neutral", look: -0.5 }); },
  // 6 They turned him down.   (close: REJECTED stamped on his application)
  6: (c) => { stampMark(c, A(2, "turned") + 0.15, "REJECTED", [FORM[0], FORM[1] + 0.01, FORM[2] + 0.02], 0.22, 0.2); },
  // 7 Three times.   (three stamped forms; Pujol deflates)
  7: (c) => { const t0 = T0s(7); for (let k = 0; k < 3; k++) stampMark(c, t0 + 0.1 + 0.3 * k, "REJECTED", [FORM[0] - 0.05 * k, FORM[1] + 0.012, FORM[2] - 0.03 * k + 0.02], 0.2, 0.2 - 0.25 * k + 0.25); puj(c, [-0.4, 0, -0.6], { expr: "sad", look: 0.4, lean: 0.06 }); },
  // 8 So he joined the Germans instead,   (Berlin office: an officer salutes; Pujol salutes back)
  8: (c) => { off(c, 0, [0.6, 0, -1.6], { expr: "stern", look: -0.5, prop: P("salute") }); puj(c, [-0.45, 0, -1.4], { expr: "smile", look: 0.5, prop: P("salute") }); },
  // 9 planning to betray them.   (close on Pujol: innocent whistle, eyes sliding; the officer oblivious behind)
  9: (c) => { off(c, 0, [0.9, 0, -1.6], { expr: "smile_closed", look: -0.5 }); puj(c, [-0.7, 0, -1.4], { expr: "innocent", look: -0.6 + 0.3 * Math.sin(c.t * 2) }); },
  // 10 They sent him to London.   (the officer points at LONDON on the wall map; Pujol nods)
  10: (c) => { off(c, 0, [WMAP[0] + 0.85, 0, -2.4], { expr: "stern", look: -0.6, prop: P("point") }); puj(c, [WMAP[0] + 2.0, 0, -1.6], { expr: "neutral", look: -0.5, prop: P("case") }); },
  // 11 He went to Lisbon.   (Lisbon room: Pujol arrives with his suitcase in the sunshine, delighted)
  11: (c) => { const u = smooth((c.t - T0s(11)) / 1.0); puj(c, [2.2 - 0.9 * u, 0, -1.2], { mode: u < 1 ? "stroll" : "stand", phase: c.t, expr: "smile_closed", look: 0.3, prop: P("case") }); },
  // 12 There he wrote his secret reports   (at the desk, scribbling, very pleased)
  12: (c) => { writing(c, "grin", 0.3 * Math.sin(c.t * 1.7)); },
  // 13 from a tourist guidebook   (close: the Blue Guide ENGLAND, a hand turning it)
  13: (c) => { /* hand in POSE */ },
  // 14 and newsreels.   (Pujol in a chair, notebook, watching British newsreel on the wall screen; projector glow)
  14: (c) => { const k = Math.floor(c.t * 6) % 4; card(c, "news" + k, 600, 420, (pen) => screenNews(pen, k), [SCR[0], SCR[1], -2.92], 1.36, 0.95, { yaw: 0 }); puj(c, [1.6, 0.42, 0.35], { mode: "sit", expr: "awe", look: 0.6, prop: P("book") }, PUJN); glow(c, [2.2, 1.0, 1.0], 0.6); },
  // 15 He told Berlin that in Glasgow,   (close on the report: GLASGOW...)
  15: (c) => { },
  // 16 men would do anything for a litre of wine.   (Pujol raises a glass, smug)
  16: (c) => { puj(c, [PJD[0], 0.42, PJD[2]], { mode: "sit", expr: "smug", look: 0.3, prop: P("glass") }, PUJN); },
  // 17 Berlin was delighted.   (two officers read the report and beam)
  17: (c) => { off(c, 0, [-0.4, 0, -1.7], { expr: "laugh", look: 0.3, prop: P("leaflet") }); off(c, 1, [0.6, 0, -1.9], { expr: "grin", look: -0.4 }); },
  // 18 Then he invented sub-agents,   (Lisbon: Pujol pins portrait cards to the corkboard, one by one)
  18: (c) => { const t0 = T0s(18); for (let k = 0; k < 6; k++) stay(c, t0 + 0.2 + 0.28 * k, "port", 200, 260, portrait, [CORK[0] - 0.55 + 0.22 * k, CORK[1] + (k % 2 ? 0.2 : -0.18), -2.93], 0.26, 0.34, 0.06 * Math.sin(k * 3)); puj(c, [CORK[0] + 1.0, 0, -2.2], { expr: "smug", look: -0.6, prop: P("photo") }, PUJN); },
  // 19 and the Germans paid their wages.   (close: banknotes counted into an ARABEL envelope)
  19: (c) => { card(c, "env", 500, 300, envelope, [NOTES[0] + 0.32, NOTES[1] + 0.004, NOTES[2] + 0.05], 0.26, 0.16, { flat: true, rot: -0.15 }); },
  // 20 When the British finally found out,   (MI5: an officer reads the intercept, jaw drops)
  20: (c) => { who(c, 2, BRIT, "brit", [DM[0], 0.42, DM[2] - 0.7], { mode: "sit", expr: c.t > A(9, "found") ? "shock" : "neutral", look: 0, prop: P("leaflet") }); },
  // 21 they smuggled him to London.   (the crate by the door: the lid flies off, Pujol pops up)
  21: (c) => { const pt = POP_T(), u = clamp01((c.t - pt + 0.05) / 0.3); puj(c, [CRT[0], 0, CRT[2] - 0.05], { expr: u > 0.5 ? "grin" : "neutral", look: -0.3, dy: -1.15 + 0.75 * easeOut(u), prop: u > 0.9 ? P("salute") : null }); who(c, 3, HARRIS, "har", [CRT[0] - 1.5, 0, CRT[2] - 0.6], { expr: c.t > pt ? "shock" : "neutral", look: 0.6 }); },
  // 22 Together they built a network of twenty-seven spies.   (Pujol + Harris at the board, Harris pointing)
  22: (c) => { who(c, 3, HARRIS, "har", [B27[0] + 0.95, 0, -2.0], { expr: "smile", look: -0.6, prop: P("point") }); puj(c, [B27[0] + 1.75, 0, -1.7], { expr: "smug", look: -0.5 }, PUJN); },
  // 23 Not one of them existed.   (close on the board: 27 question marks)
  23: (c) => { },
  // 24 On D-Day, at three in the morning, he radioed the truth.   (night: Pujol at the radio, tapping, clock at three)
  24: (c) => { puj(c, [DM[0] - 0.2, 0.42, DM[2] - 0.7], { mode: "sit", expr: "stern", look: 0.3 }, PUJN); card(c, "clk3", 300, 300, (pen) => clock(pen, 3), [CLK[0], CLK[1], -2.94], 0.46, 0.46, { yaw: 0 }); glow(c, [DM[0] - 0.6, 1.19, DM[2] - 0.2], 1.4); beep(c, [RADIO[0] + 0.21, RADIO[1] + 0.25, RADIO[2] + 0.18], 0.12); },
  // 25 The Allies were landing in Normandy.   (close: the message pad, a hand on the key)
  25: (c) => { card(c, "msg", 600, 420, msgPad, [RADIO[0] - 0.35, RADIO[1] + 0.006, RADIO[2] + 0.35], 0.32, 0.22, { flat: true, rot: 0.1 }); glow(c, [DM[0] - 0.6, 1.19, DM[2] - 0.2], 1.4); },
  // 26 Nobody in Madrid picked up.   (night: the German operator asleep at his set; it beeps; Z's)
  26: (c) => { who(c, 5, OPER, "oper", [RD[0] - 0.4, 0.42, RD[2] - 0.6], { mode: "sit", expr: "dazed", look: 0, blink: true, lean: 0.25 }); zz(c, [RD[0] + 0.2, 1.75, RD[2] - 0.4], 0.16); beep(c, [RD[0] + 0.31, 0.78 + 0.25, RD[2] + 0.08], 0.14); glow(c, [RD[0] + 0.55, 1.15, RD[2] - 0.15], 1.2); },
  // 27 Three days later came the real trick.   (day: Pujol at the radio again, smug)
  27: (c) => { puj(c, [DM[0] - 0.2, 0.42, DM[2] - 0.7], { mode: "sit", expr: "smug", look: 0.3 }, PUJN); who(c, 3, HARRIS, "har", [DM[0] - 0.85, 0, DM[2] - 0.5], { expr: "smile_closed", look: 0.5 }); beep(c, [RADIO[0] + 0.21, RADIO[1] + 0.25, RADIO[2] + 0.18], 0.12); },
  // 28 Normandy was only a diversion.   (close: the hand flicks the Normandy marker aside)
  28: (c) => { const u = smooth((c.t - T0s(28) - 0.3) / 0.8); const p = mapP(0.25 + 0.1 * u, 0.78); card(c, "mk", 100, 100, (pen) => pen.ell(50, 50, 40, 40, "#3a5a9a", 8), [p[0], p[1] + 0.002, p[2]], 0.06, 0.06, { flat: true }); },
  // 29 The main army would hit Calais.   (the officers lean over the map; a finger slams onto CALAIS)
  29: (c) => { off(c, 0, [MT[0] - 0.6, 0, MT[2] - 1.0], { expr: c.t > A(13, "calais") ? "stern" : "neutral", look: 0.4, prop: P("point") }); off(c, 1, [MT[0] + 0.7, 0, MT[2] - 1.05], { expr: c.t > A(13, "calais") ? "awe" : "neutral", look: -0.2 }); },
  // 30 That army was rubber, plywood   (Kent: a rubber Sherman sags and fills from the compressor; GIs work)
  30: (c) => { who(c, 10, GI(0), "gi0", [KCOMP[0] - 0.9, 0, KCOMP[2] + 1.2], { expr: "whistle", look: 0.4, prop: P(["hammer", Math.abs(Math.sin(c.t * 4))] as FrontOpts["prop"]) }); who(c, 11, GI(1), "gi1", [KINFT[0] + 0.5, 0, KINFT[2] + 2.3], { expr: "smile_closed", look: -0.3, prop: P("crate") }); },
  // 31 and fake radio chatter.   (the sonic half-track's horns blast fake noise; a GI with a microphone)
  31: (c) => { who(c, 12, GI(2), "gi2", [KSPK[0] - 2.2, 0, KSPK[2] + 1.8], { expr: "grin", look: 0.4, prop: P("magazine") }); rings(c, [KSPK[0] + 0.6, 2.6, KSPK[2] + 0.5], 0.7); },
  // 32 So two armoured and nineteen infantry divisions sat at Calais,   (rows of German soldiers on the cliff, staring at the sea)
  32: (c) => { for (let i = 0; i < 9; i++) who(c, 30 + i, GER(i), "ger" + i, [-6 + 1.5 * i, 9, 0.3 + 0.6 * (i % 2)], { expr: i % 3 ? "neutral" : "stern", look: 0.1 * Math.sin(i), prop: i % 2 ? null : P("rifleH") }); },
  // 33 waiting for nobody.   (one soldier lowers his binoculars at an empty sea, yawns)
  33: (c) => { const u = c.t - T0s(33); who(c, 30, GER(0), "ger0", [0.2, 9, 0.4], { expr: u > 0.9 ? "dazed" : "neutral", look: 0 }); if (u < 0.9) card(c, "bino", 280, 200, binocs, [0.2, 9 + 1.36, 0.55], 0.3, 0.21); who(c, 31, GER(1), "ger1", [1.4, 9, 0.9], { expr: "dazed", look: -0.2, prop: P("rifleH") }); },
  // 34 In July, Hitler awarded him the Iron Cross.   (close: the Iron Cross in its open case)
  34: (c) => { card(c, "caseb", 200, 140, (pen) => { pen.g.fillStyle = "#3a1a1e"; pen.g.fillRect(0, 0, 200, 140); pen.g.fillStyle = "#7a2a34"; pen.g.fillRect(14, 14, 172, 112); }, [BOX[0], BOX[1] + 0.002, BOX[2]], 0.26, 0.18, { flat: true }); card(c, "medICf", 300, 300, ironCross, [BOX[0], BOX[1] + 0.006, BOX[2] + 0.01], 0.17, 0.17, { flat: true }); },
  // 35 In December, the British gave him an MBE.   (MI5: the official pins the MBE on Pujol; Pujol smiles)
  35: (c) => { const pin = A(17, "mbe") - 0.1; who(c, 2, BRIT, "brit", [B27[0] + 1.55, 0, -1.9], { expr: "smile_closed", look: 0.6, prop: c.t < pin ? P("point") : null }); puj(c, [B27[0] + 2.5, 0, -1.6], { expr: "smile", look: -0.5 }, PUJN); if (c.t > pin) medal(c, "mbe", [B27[0] + 2.38, 1.1, -1.5], 0.16); medal(c, "ic", [B27[0] + 2.6, 1.1, -1.5], 0.16, 0.05); },
  // 36 For the same job.   (Pujol alone, both medals, deadpan; silence)
  36: (c) => { puj(c, [B27[0] + 2.5, 0, -1.6], { expr: "neutral", look: 0 }, PUJN); medal(c, "mbe", [B27[0] + 2.38, 1.1, -1.5], 0.16); medal(c, "ic", [B27[0] + 2.6, 1.1, -1.5], 0.16, 0.05); },
};
void LAND; void sweat; void off;
