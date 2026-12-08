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

// ---------------- Castle Itter: textures ----------------
const calTex = () => ctex("calI", 512, 660, (g, r) => {
  g.fillStyle = "#f2ead4"; g.fillRect(0, 0, 512, 660);
  for (let i = 0; i < 14; i++) blot(g, r() * 512, r() * 660, U2(r, 30, 120), "150,120,80", 0.08);
  g.fillStyle = "#a82828"; g.fillRect(0, 0, 512, 200);
  txtLines(g, [["MAY", 120, "bold 110px Georgia, serif", "#f6eed8"], ["1945", 180, "bold 52px Georgia, serif", "#f6eed8"]], 256);
  g.textAlign = "center"; g.font = "bold 40px Georgia, serif";
  for (let d = 1; d <= 31; d++) { const k = d + 0, c = k % 7, row = Math.floor(k / 7); const [x, y] = calXY(c, row); g.fillStyle = c === 6 ? "#a82828" : "#2a2018"; g.fillText(String(d), x, y + 14); }
  g.strokeStyle = "rgba(60,40,30,0.3)"; g.lineWidth = 2; for (let k = 0; k <= 5; k++) { g.beginPath(); g.moveTo(26, 230 + 82 * k); g.lineTo(486, 230 + 82 * k); g.stroke(); }
});
/** May 1945 starts on a Tuesday: day d sits in column (d % 7) (Mon = 0), row floor(d / 7) */
const calXY = (c: number, row: number): [number, number] => [26 + 65.7 * (c + 0.5), 230 + 82 * (row + 0.5)];
const newsTex = () => ctex("newsI", 700, 900, (g, r) => {
  g.fillStyle = "#ece4cc"; g.fillRect(0, 0, 700, 900);
  for (let i = 0; i < 18; i++) blot(g, r() * 700, r() * 900, U2(r, 30, 160), "140,120,90", 0.08);
  txtLines(g, [["THE DAILY NEWS", 70, "bold 50px Georgia, serif"], ["MAY 2, 1945", 115, "italic 30px Georgia, serif"]], 350);
  g.fillStyle = "#2a2018"; g.fillRect(30, 135, 640, 6);
  txtLines(g, [["HITLER", 290, "bold 170px Georgia, serif"], ["DEAD", 460, "bold 170px Georgia, serif"]], 350);
  g.fillStyle = "#9a9a90"; g.fillRect(40, 510, 290, 220);
  g.strokeStyle = "rgba(40,30,20,0.55)"; g.lineWidth = 4; for (let y = 520; y < 860; y += 26) { g.beginPath(); g.moveTo(360, y); g.lineTo(660, y); g.stroke(); } for (let y = 760; y < 860; y += 26) { g.beginPath(); g.moveTo(40, y); g.lineTo(330, y); g.stroke(); }
});
const jennyTex = () => ctex("jennyI", 1024, 200, (g) => {
  g.clearRect(0, 0, 1024, 200); g.fillStyle = "rgba(244,240,226,0.95)"; g.textAlign = "center"; g.font = "bold 92px Arial Black, Arial, sans-serif"; g.fillText("BESOTTEN JENNY", 512, 135);
});
/** the view through the hall window: sunny Alpine valley */
const alpsTex = () => ctex("alpsI", 512, 700, (g, r) => {
  const sky = g.createLinearGradient(0, 0, 0, 400); sky.addColorStop(0, "#8ab8e0"); sky.addColorStop(1, "#dce8f0"); g.fillStyle = sky; g.fillRect(0, 0, 512, 700);
  g.fillStyle = "#9aa8c0"; g.beginPath(); g.moveTo(0, 420); g.lineTo(90, 220); g.lineTo(170, 330); g.lineTo(280, 160); g.lineTo(400, 320); g.lineTo(512, 240); g.lineTo(512, 700); g.lineTo(0, 700); g.fill();
  g.fillStyle = "#f4f6fa"; g.beginPath(); g.moveTo(255, 200); g.lineTo(280, 160); g.lineTo(312, 205); g.lineTo(292, 196); g.lineTo(275, 214); g.fill(); g.beginPath(); g.moveTo(70, 265); g.lineTo(90, 220); g.lineTo(115, 262); g.fill();
  g.fillStyle = "#5a8a4a"; g.beginPath(); g.moveTo(0, 520); g.quadraticCurveTo(250, 420, 512, 500); g.lineTo(512, 700); g.lineTo(0, 700); g.fill();
  for (let i = 0; i < 30; i++) { const x = r() * 512, y = 480 + r() * 200; g.fillStyle = "#2e5a34"; g.beginPath(); g.moveTo(x, y - 40); g.lineTo(x - 12, y); g.lineTo(x + 12, y); g.fill(); }
});
const capCard = (pen: Pen) => { // a Wehrmacht officer's peaked cap lying on its side
  const g = pen.g; pen.ell(200, 150, 150, 70, "#5e6656", 12); pen.ell(200, 120, 120, 40, "#6a7262", 0);
  g.fillStyle = "#1a1a1a"; g.beginPath(); g.ellipse(200, 205, 130, 34, 0, 0, Math.PI); g.fill(); g.lineWidth = 10; g.strokeStyle = INK; g.stroke();
  g.fillStyle = "#2a2a24"; g.fillRect(70, 160, 260, 28); g.fillStyle = "#c8c0a0"; g.beginPath(); g.ellipse(200, 140, 34, 12, 0, 0, 6.3); g.fill(); g.fillRect(186, 150, 28, 22);
};
const ammoTex = () => ctex("ammoI", 512, 300, (g, r) => { g.fillStyle = "#5a6038"; g.fillRect(0, 0, 512, 300); for (let i = 0; i < 20; i++) blot(g, r() * 512, r() * 300, U2(r, 20, 90), "40,40,20", 0.15); txtLines(g, [["CAL .30", 130, "bold 70px Arial, sans-serif", "#e8e0c0"], ["BALL M2", 220, "bold 56px Arial, sans-serif", "#e8e0c0"]], 256); });

// ---------------- Castle Itter: 3D props ----------------
const STONE = () => lam("itterStone", () => ({ map: blockTex() }));
const ROOF = () => lam("itterRoof", () => ({ color: "#7a3e30" }));
const WH = 3.2; // wall-walk height
/** crenel centre j along the curtain wall (merlons 0.7 m, gaps 0.7 m) */
export const CR = (j: number) => -10.9 + 1.4 * j;
const merlons = (b: Batch, x0: number, x1: number, z0: number, y: number, dir = 1) => {
  for (let x = -11.6; x < x1; x += 1.4) { if (x - 0.35 < x0 - 0.01) continue; b.add(boxGeo(V(x - 0.35, y, z0 - 0.35 * dir), V(x + 0.35, y + 1.1, z0)), STONE()); }
  b.add(boxGeo(V(x0, y, z0 - 0.35), V(x1, y + 0.5, z0)), STONE()); // parapet below the crenels
};
const wallSeg = (b: Batch, x0: number, x1: number) => {
  b.add(boxGeo(V(x0, 0, -1.4), V(x1, WH, 0), 2.4), STONE());
  merlons(b, x0, x1, 0, WH);
  b.add(boxGeo(V(x0, WH - 0.02, -1.4), V(x1, WH + 0.0, 0)), lam("walkI", () => ({ map: rep(stone("walkS", ["#b8a888", "#a89878", "#c8b898", "#9a8a6a"]), 4, 1) })));
};
/** pyramid / hip roof over a w x d footprint at height h */
const hipRoof = (b: Batch, x: number, z: number, w: number, d: number, h: number, rh: number, mat = ROOF()) =>
  b.add(new THREE.ConeGeometry(Math.max(w, d) * 0.74, rh, 4).rotateY(Math.PI / 4).scale(w / Math.max(w, d), 1, d / Math.max(w, d)).translate(x, h + rh / 2, z), mat);
const winDark = (b: Batch, x: number, y: number, z: number, w = 0.6, h = 1.0) => b.add(new THREE.PlaneGeometry(w, h).translate(x, y, z), C("#2a2430"));
/** an Alpine chalet: white base, dark timber upper storey, wide shallow roof, balcony */
const chalet = (b: Batch, x: number, z: number, w: number, d: number, ry = 0) => {
  const m = M4(x, 0, z, ry), Wd = W_("chaletW", "#6a4426");
  b.add(boxGeo(V(-w / 2, 0, -d / 2), V(w / 2, 3, d / 2)), C("#efe8dc"), m);
  b.add(boxGeo(V(-w / 2, 3, -d / 2), V(w / 2, 5.2, d / 2)), Wd, m);
  for (const s of [-1, 1]) b.add(new THREE.BoxGeometry(w + 1.6, 0.25, d / 2 / Math.cos(0.42) + 0.9).rotateX(s * 0.42).translate(0, 5.2 + 0.5 * d / 2 * Math.tan(0.42), s * d / 4), lam("chaletRoof", () => ({ color: "#5a3a2a" })), m);
  b.add(boxGeo(V(-w / 2 - 0.2, 3.2, d / 2), V(w / 2 + 0.2, 3.9, d / 2 + 0.8)), Wd, m);
  for (const sx of [-1, 1]) { b.add(new THREE.PlaneGeometry(0.7, 0.9).translate(sx * w / 4, 1.6, d / 2 + 0.01), C("#3a3440"), m); b.add(new THREE.PlaneGeometry(0.7, 0.9).translate(sx * w / 4, 4.5, d / 2 + 0.01), C("#3a3440"), m); }
  for (let k = 0; k < 4; k++) b.add(new THREE.BoxGeometry(0.4, 0.3, 0.3).translate(-w / 2 + 0.6 + (w - 1.2) * k / 3, 3.95, d / 2 + 0.7), C(k % 2 ? "#c83a3a" : "#e8a040"), m);
};
const pine = (b: Batch, x: number, z: number, H: number, k: number) => {
  b.add(new THREE.CylinderGeometry(0.12 * H / 8, 0.2 * H / 8, H * 0.3, 6).translate(x, H * 0.15, z), W_("pineT", "#4a3424"));
  for (let i = 0; i < 3; i++) b.add(new THREE.ConeGeometry(H * (0.26 - 0.06 * i), H * 0.45, 9).translate(x, H * (0.38 + 0.2 * i), z), lam("pine" + ((k + i) % 2), () => ({ color: ["#2e5434", "#3a6440"][(k + i) % 2] })));
};
/** grey Kübelwagen, nose toward +x, white flag on a pole at the back */
const kubel = (b: Batch, m: THREE.Matrix4) => {
  const G = C("#6a6e62"), D = C("#1e1e22");
  b.add(boxGeo(V(-1.8, 0.42, -0.78), V(1.8, 1.05, 0.78)), G, m);
  b.add(boxGeo(V(0.9, 1.05, -0.78), V(1.8, 1.12, 0.78)), G, m);
  b.add(boxGeo(V(0.6, 1.05, -0.74), V(0.66, 1.5, 0.74)), D, m);
  for (const sx of [-1.15, 1.15]) for (const sz of [-0.8, 0.8]) b.add(new THREE.CylinderGeometry(0.36, 0.36, 0.26, 16).rotateX(Math.PI / 2).translate(sx, 0.36, sz), D, m);
  b.add(new THREE.CylinderGeometry(0.3, 0.3, 0.2, 14).rotateZ(Math.PI / 2).translate(1.85, 0.9, 0), D, m);
  b.add(beamBetween(V(-1.6, 1.0, 0.6), V(-1.6, 3.0, 0.6), 0.025), W_("poleK", "#8a6a44"), m);
  b.add(new THREE.PlaneGeometry(0.9, 0.6, 6, 2).translate(-2.05, 2.65, 0.6), lam("wflagK", () => ({ color: "#f6f4ec", side: THREE.DoubleSide })), m);
};
const radioDesk = (b: Batch, x: number, z: number) => { plankTable(b, x, z, 1.0, 0.6, 0.78); radioSet(b, x, 0.78, z - 0.08); };

// ---------------- builders ----------------
// CAS (Castle Itter + its meadow + the road): curtain wall along x (outer face z 0, walk y 3.2, defenders at z -0.75 in the
// crenels CR(j)), gate tower x 4.6..8.4 with the gate at x 6.5, courtyard z < -1.4, the keep (door KDOOR), the road along x 6.5 to
// +z, the tree line at z 24-34, the village (Wörgl) at z ~40-50 beside the road.
export const DZ = -0.75, GATE: V3 = [6.5, 0, 0.8], TANKP: V3 = [6.5, 0, 4.0], KDOOR: V3 = [-2, 0, -5.98], AMMO: V3 = [0.95, WH, -1.0];
export const XL = { rey: CR(6), dal: CR(5), gan: CR(7), lee: CR(8), wey: CR(9), bor: CR(10) };
export const VIL = { gan: [8.4, 0, 41.2] as V3, car: [9.6, 0, 42.6] as V3 };
const cas = (s: SetBuild) => {
  const { b } = s;
  b.add(plane(-200, 200, -200, 200, 1, 0), lam("grassMI", () => ({ map: rep(grassTex(), 30, 30) })));
  b.add(plane(4.9, 8.1, 0.8, 120, 1, 0.006), lam("roadI", () => ({ map: rep(dirtTex(), 1, 40) })));
  b.add(plane(-14, 16, -16, -1.4, 1, 0.006), lam("cobI", () => ({ map: rep(stone("cobS", ["#a89a84", "#988a74", "#b8aa94", "#8a7c66"]), 10, 5) })));
  // curtain wall + corner tower + gate tower
  wallSeg(b, -14, 4.6); wallSeg(b, 8.4, 16);
  b.add(boxGeo(V(-14, 0, -16), V(-12.6, WH, -1.4), 2.4), STONE()); b.add(boxGeo(V(14.6, 0, -16), V(16, WH, -1.4), 2.4), STONE());
  b.add(new THREE.CylinderGeometry(2.0, 2.2, 6.5, 20).translate(-14, 3.25, -0.7), STONE()); hipRoof(b, -14, -0.7, 3.6, 3.6, 6.5, 3.4);
  b.add(boxGeo(V(4.6, 0, -2.2), V(8.4, 7.0, 0.8), 2.4), STONE());
  for (let x = 4.8; x < 8.4; x += 1.0) b.add(boxGeo(V(x, 7.0, 0.45), V(x + 0.5, 7.8, 0.8)), STONE());
  b.add(new THREE.PlaneGeometry(2.4, 2.4).translate(GATE[0], 1.2, 0.81), C("#1e1a20")); b.add(new THREE.CircleGeometry(1.2, 20, 0, Math.PI).translate(GATE[0], 2.4, 0.81), C("#1e1a20"));
  for (const x of [5.6, 7.4]) winDark(b, x, 5.2, 0.81, 0.4, 0.8);
  // the keep and the hall wing behind, with steep red roofs; a chapel bell tower
  b.add(boxGeo(V(-5, 0, -12), V(1, 13, -6), 2.4), STONE()); hipRoof(b, -2, -9, 6, 6, 13, 5);
  b.add(new THREE.PlaneGeometry(1.4, 2.4).translate(KDOOR[0], 1.2, KDOOR[2]), C("#2a1e18")); b.add(new THREE.CircleGeometry(0.7, 16, 0, Math.PI).translate(KDOOR[0], 2.4, KDOOR[2]), C("#2a1e18"));
  for (const [x, y] of [[-4, 4], [0, 4], [-4, 8], [-2, 8], [0, 8], [-2, 11]]) winDark(b, x, y, -5.98);
  b.add(boxGeo(V(2, 0, -11), V(12, 8, -5.5), 2.4), lam("hallWall", () => ({ map: rep(plasterTex("itterH", "#e6dcc8", "120,100,80"), 1, 1) })));
  hipRoof(b, 7, -8.25, 10, 5.5, 8, 3.2);
  for (let k = 0; k < 5; k++) { winDark(b, 3 + 2 * k, 2.2, -5.48); winDark(b, 3 + 2 * k, 5.6, -5.48); }
  b.add(boxGeo(V(-11, 0, -14), V(-8, 16, -11), 2.4), STONE()); b.add(new THREE.ConeGeometry(2.3, 6, 4).rotateY(Math.PI / 4).translate(-9.5, 19, -12.5), lam("spireI", () => ({ color: "#4a4a52" })));
  // meadow: the tree line (SS cover), scattered pines, the village down the road
  for (let k = 0; k < 40; k++) { const x = -40 + 80 * hh(k, 1), z = 26 + 10 * hh(k, 2); if (Math.abs(x - 6.5) < 3) continue; if (k % 3) pine(b, x, z, 7 + 5 * hh(k, 3), k); else tree(b, x, z, 7 + 4 * hh(k, 3), k); }
  for (let k = 0; k < 18; k++) { const x = (k % 2 ? 1 : -1) * (18 + 20 * hh(k, 4)), z = -20 + 50 * hh(k, 5); pine(b, x, z, 8 + 6 * hh(k, 6), k + 7); }
  chalet(b, 13.5, 47, 7, 6, -0.2); chalet(b, 0.5, 50, 6, 5.5, 0.25); chalet(b, 14, 58, 6, 5, 0.1);
  scrub(b, 10.6, 40, 1.6, 3, "#4e7a36"); scrub(b, 3.5, 44, 1.8, 4, "#4e7a36");
  // the Alps: big cones with snow caps, bluer with distance
  for (let k = 0; k < 30; k++) {
    const a = (k / 30) * Math.PI * 2 + 0.15 * hh(k, 20), d = 230 + 140 * hh(k, 21), h = 70 + 80 * hh(k, 22), r = Math.min(h * (1.0 + 0.4 * hh(k, 23)), d - 120);
    const x = Math.cos(a) * d, z = Math.sin(a) * d;
    b.add(new THREE.ConeGeometry(r, h, 10, 1).translate(x, h / 2 - 2, z), lam("alp" + (k % 3), () => ({ color: ["#6a7e74", "#7a8c86", "#8a98a0"][k % 3] })));
    b.add(new THREE.ConeGeometry(r * 0.34, h * 0.34, 10, 1).translate(x, h - 2 - h * 0.17 + 0.3, z), lam("snowI", () => ({ color: "#f4f4f6" })));
  }
  // walk props: the ammo box, sandbags by the gate
  b.add(boxGeo(V(AMMO[0] - 0.2, WH, AMMO[2] - 0.12), V(AMMO[0] + 0.2, WH + 0.22, AMMO[2] + 0.12)), lam("ammoBx", () => ({ map: ammoTex() })));
  b.add(new THREE.PlaneGeometry(0.38, 0.22).rotateX(-Math.PI / 2).translate(AMMO[0], WH + 0.15, AMMO[2]), C("#1e1c18"));
  for (let k = 0; k < 3; k++) b.add(new THREE.CylinderGeometry(0.012, 0.012, 0.09, 8).rotateZ(1.3 + 0.2 * k).translate(AMMO[0] - 0.08 + 0.07 * k, WH + 0.165, AMMO[2] + 0.02 * k), lam("brassI", () => ({ color: "#d8a848" })));
  b.add(new THREE.BoxGeometry(0.4, 0.02, 0.24).rotateX(-1.1).translate(AMMO[0], WH + 0.3, AMMO[2] - 0.17), lam("ammoLid", () => ({ color: "#5a6038" })));
  sandbags(b, 3.4, 1.4, 5.0, 1.5); sandbags(b, 8.0, 1.5, 9.6, 1.4);
  // moving things
  grp(s, "tank", TANKP, -Math.PI / 2, (bb) => { sherman(bb, I4); bb.add(new THREE.PlaneGeometry(1.6, 0.31).translate(0.35, 1.3, 1.14), lam("jennyM", () => ({ map: jennyTex(), transparent: true, depthWrite: false }))); });
  for (const k of [2, 3, 4]) grp(s, "tank" + k, [6.5, 0, 60], Math.PI / 2, (bb) => sherman(bb, I4));
  grp(s, "kubel", VIL.car, 0, (bb) => kubel(bb, I4));
  grp(s, "bike", [6.5, 0, 6], -Math.PI / 2, (bb) => bike(bb, I4, "#3a3a46"));
  const h = handMesh(); h.visible = false; s.root.add(h); s.dyn.hand = h;
};
// HALL (the prisoners' dining hall): stone walls, a window onto the Alps, the long table TBL with the four at it, the calendar CAL,
// the newspaper NEWS on the table, a radio desk RADIO on the left.
export const CAL: V3 = [2.3, 1.75, -2.95], NEWS: V3 = [0.75, 0.795, -1.15], RAD: V3 = [-2.6, 0, -2.2], TBL: V3 = [0, 0, -1.4];
export const SEAT = { rey: -1.1, dal: -0.35, wey: 0.4, bor: 1.15 }, SZ = -1.95;
const hall = (s: SetBuild) => {
  const { b } = s;
  b.add(new THREE.PlaneGeometry(9, 3.8).translate(0, 1.9, -3), lam("hallBack", () => ({ map: rep(blockTex(), 3, 1.3) })));
  for (const sx of [-1, 1]) b.add(new THREE.PlaneGeometry(8, 3.8).rotateY(-sx * Math.PI / 2).translate(sx * 4.2, 1.9, 1), lam("hallSide", () => ({ map: rep(blockTex(), 2.7, 1.3) })));
  grime(b, -4.2, 4.2, -2.97, 3.8);
  b.add(plane(-4.2, 4.2, -3, 5, 1, 0), lam("hallFloor", () => ({ map: rep(boardsTex("hallF", [150, 100, 60]), 3, 3) })));
  b.add(new THREE.PlaneGeometry(10, 12).rotateX(Math.PI / 2).translate(0, 3.8, 3), C("#4a3424"));
  for (let k = 0; k < 4; k++) b.add(boxGeo(V(-4.2, 3.55, -2.8 + 1.6 * k), V(4.2, 3.8, -2.55 + 1.6 * k)), W_("beamH", "#4a2e1a"));
  // window onto the Alps (deep stone reveal)
  b.add(new THREE.PlaneGeometry(1.0, 1.4).translate(-1.2, 2.0, -2.99), lam("alpsM", () => ({ map: alpsTex() })));
  b.add(boxGeo(V(-1.78, 1.22, -2.99), V(-0.62, 1.3, -2.8)), STONE()); for (const x of [-1.74, -0.66]) b.add(boxGeo(V(x - 0.04, 1.3, -2.99), V(x + 0.04, 2.7, -2.85)), W_("winF", "#5a3a22")); b.add(boxGeo(V(-1.74, 1.96, -2.99), V(-0.66, 2.02, -2.9)), W_("winF", "#5a3a22"));
  // tapestry + antlers
  b.add(new THREE.PlaneGeometry(1.0, 1.5).translate(0.6, 2.2, -2.97), lam("tapI", () => ({ map: ctex("tapI", 256, 384, (g, r) => { g.fillStyle = "#7a2a24"; g.fillRect(0, 0, 256, 384); g.strokeStyle = "#d8b060"; g.lineWidth = 10; g.strokeRect(14, 14, 228, 356); g.fillStyle = "#d8b060"; g.beginPath(); g.moveTo(128, 90); g.lineTo(180, 190); g.lineTo(128, 290); g.lineTo(76, 190); g.fill(); for (let i = 0; i < 30; i++) blot(g, r() * 256, r() * 384, 40, "30,10,10", 0.12); }) })));
  wallSheet(b, "calM", calTex, CAL[0], CAL[1], CAL[2], 0.6, 0.77);
  plankTable(b, TBL[0], TBL[2], 3.2, 0.9, 0.78);
  for (const x of Object.values(SEAT)) chair(b, x, SZ - 0.05, 0, "#4a2a18", "#7a3a2a");
  b.add(new THREE.PlaneGeometry(0.42, 0.54).rotateX(-Math.PI / 2).rotateY(0.12).translate(NEWS[0], NEWS[1], NEWS[2]), lam("newsM", () => ({ map: newsTex() })));
  for (const x of Object.values(SEAT)) { b.add(new THREE.CylinderGeometry(0.05, 0.04, 0.08, 12).translate(x + 0.15, 0.82, -1.45), C("#f2f0ea")); b.add(new THREE.CylinderGeometry(0.08, 0.08, 0.01, 14).translate(x + 0.15, 0.785, -1.45), C("#f2f0ea")); }
  b.add(new THREE.CylinderGeometry(0.03, 0.04, 0.3, 10).translate(-0.7, 0.93, -1.2), C("#c8a050")); b.add(new THREE.SphereGeometry(0.03, 8, 6).scale(1, 1.6, 1).translate(-0.7, 1.12, -1.2), lam("flameI", () => ({ color: "#fff0c0", emissive: "#ffb040", emissiveIntensity: 3 })));
  radioDesk(b, RAD[0], RAD[2]);
  bookcase(b, 3.6, -2.5, 1.0, 2.2, "#3a2418");
  const h = handMesh(); h.visible = false; s.root.add(h); s.dyn.hand = h;
};
export const BUILD: Record<SetId, (s: SetBuild) => void> = { cas, hall };

// ---------------- dynamic objects per shot ----------------
const T0s = (id: number) => SHOTS[id - 1].a / FPS;
const T1s = (id: number) => SHOTS[id - 1].b / FPS;
const handAt = (s: SetBuild, on: boolean, p: V3, ry: number, sc = 0.5) => { const h = s.dyn.hand; h.visible = on; if (on) { h.position.set(...p); h.rotation.set(0, ry, -0.5); h.scale.setScalar(sc); } };
/** the road convoy in shot 17: car leads, the Sherman follows 9 m behind (both heading -z toward the castle) */
export const convoyZ = (t: number) => 30 - 5.0 * (t - T0s(17));
/** the relief column (35-36) heading -z; front tank slows to a stop at z 19 */
export const reliefZ = (t: number) => { const u = t - T0s(35); return Math.max(19, 34 - 4.0 * u); };
export const bikeZ = (t: number, id: number) => id === 14 ? 4.5 + 3.2 * (t - T0s(14)) : 34.5 + 3.5 * Math.min(1.1, t - T0s(15)) - 1.0 * Math.max(0, Math.min(1.1, t - T0s(15))) ** 2;
export const POSE: Partial<Record<SetId, (s: SetBuild, t: number, id: number) => void>> = {
  cas: (s, t, id) => {
    const tk = s.dyn.tank;
    tk.visible = id >= 17 && id !== 21 || id === 1 || id === 2 || id === 3;
    if (id === 17) { tk.position.set(6.5, 0, convoyZ(t) + 9); tk.rotation.y = Math.PI / 2; }
    else { tk.position.set(...TANKP); tk.rotation.y = -Math.PI / 2; }
    for (const k of [2, 3, 4]) { const g = s.dyn["tank" + k]; g.visible = id >= 35; g.position.set(6.5 + (k === 3 ? 0.3 : 0), 0, reliefZ(t) + (k - 2) * 9 + (k > 2 ? 3 * (t - T0s(35)) : 0)); g.rotation.y = Math.PI / 2; }
    const car = s.dyn.kubel; car.visible = id >= 15 && id <= 17;
    if (id === 17) { car.position.set(6.5, 0, convoyZ(t)); car.rotation.y = Math.PI / 2; } else { car.position.set(...VIL.car); car.rotation.y = 0.5; }
    const bk = s.dyn.bike; bk.visible = id === 14 || id === 15;
    bk.position.set(6.5, 0, bikeZ(t, id)); bk.rotation.y = -Math.PI / 2;
    if (id === 30) handAt(s, true, [AMMO[0] + 0.1 + 0.04 * Math.sin(t * 7), WH + 0.32 + 0.03 * Math.sin(t * 11), AMMO[2] + 0.08], 2.4, 0.55); else s.dyn.hand.visible = false;
  },
  hall: (s, t, id) => {
    const tap = Math.abs(Math.sin(t * 9)) > 0.5 ? 0 : 0.02;
    if (id === 26) handAt(s, true, [RAD[0] + 0.08, 0.86 + tap, RAD[2] + 0.28], 2.4, 0.5); else s.dyn.hand.visible = false;
  },
};

// ---------------- 2D cards ----------------
const sweat = (c: Ctx, p: V3, sz = 1) => { const u = (c.t * 1.4) % 1; card(c, "drop", 200, 300, (pen) => { pen.poly([[100, 30], [150, 190], [100, 260], [50, 190]], "#9ad4f4", 10); pen.ell(85, 170, 12, 22, "#e8f6ff", 0); }, [p[0], p[1] - 0.12 * u * sz, p[2]], 0.08 * sz, 0.12 * sz); };
const glow = (c: Ctx, p: V3, w: number, a = 1) => card(c, "glow" + q(a, 4), 256, 256, (pen) => { const g = pen.g, gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, `rgba(255,214,140,${0.55 * a})`); gr.addColorStop(1, "rgba(255,200,120,0)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); }, p, w, w, { glow: 1 });
const rings = (c: Ctx, p: V3, w: number, dir = 1, col = "#fff3b0") => { for (let k = 0; k < 3; k++) { const u = (c.t * 0.9 + k / 3) % 1, a = Math.sin(Math.PI * u); card(c, "ring" + q(a, 6) + col + dir, 300, 300, (pen) => { const g = pen.g; g.globalAlpha = q(a, 6); g.save(); if (dir < 0) { g.translate(300, 0); g.scale(-1, 1); } g.strokeStyle = "#2a1838"; g.lineWidth = 26; g.beginPath(); g.arc(60, 150, 110, -0.8, 0.8); g.stroke(); g.strokeStyle = col; g.lineWidth = 14; g.beginPath(); g.arc(60, 150, 110, -0.8, 0.8); g.stroke(); g.restore(); }, [p[0] - dir * 0.6 * u, p[1], p[2]], w * (0.5 + u), w * (0.5 + u)); } };
/** a rifle shot toward the lens: a short star flash every ~0.5 s with a puff of smoke */
const flashAt = (c: Ctx, p: V3, w: number, i: number, rate = 1.9) => {
  const ph = (c.t * rate + hh(i, 4)) % 1;
  if (ph < 0.09) card(c, "fl" + q(ph / 0.09, 3), 400, 400, (pen) => fxBurst(pen, 0.2 + ph * 4, "#fff0a0", 9, 30, 170), p, w, w, { glow: 1, rot: hh(i, 2) * 3 });
  if (ph < 0.6) { const k = q(ph / 0.6, 12); card(c, `smk${k}`, 300, 300, (pen) => fxSmoke(pen, k), [p[0] + 0.1 * ph, p[1] + 0.25 * ph, p[2] - 0.05], w * (0.5 + ph), w * (0.5 + ph)); }
};
/** bullet hits: puffs of dust / stone chips popping at random spots inside a box */
const hits = (c: Ctx, c0: V3, sx: number, sy: number, sz: number, w: number, rate = 3, col = [206, 186, 150]) => {
  for (let i = 0; i < 4; i++) {
    const n = Math.floor(c.t * rate + i / 4), u = c.t * rate + i / 4 - n, sd = n * 7 + i;
    if (u > 0.7) continue; const k = q(u / 0.7, 12);
    card(c, `dust${k}${col[0]}`, 300, 300, (pen) => fxSmoke(pen, k, col), [c0[0] + sx * (hh(sd, 1) - 0.5), c0[1] + sy * hh(sd, 2) + 0.3 * u, c0[2] + sz * (hh(sd, 3) - 0.5)], w * (0.4 + u), w * (0.4 + u));
  }
};
const smokeCol = (c: Ctx, p: V3, size = 1.2, hz = 0.5, dark = false) => { for (let i = 0; i < 4; i++) { const u = (c.t * hz + i / 4) % 1, k = q(u, 16); card(c, `smk${dark ? "d" : ""}${k}`, 300, 300, (pen) => fxSmoke(pen, k, dark ? [70, 66, 70] : [215, 212, 222]), [p[0] + 0.8 * u, p[1] + 2.2 * u, p[2]], size * (0.5 + 1.2 * u), size * (0.5 + 1.2 * u)); } };
const boom = (c: Ctx, f0: number, p: V3, w: number) => { const u = c.t - f0; if (u < -0.03 || u > 1.0) return; const k = q(Math.max(0, u) / 1.0, 24); card(c, `boom${k}`, 800, 800, (pen) => fxBoom(pen, k), p, w, w); };
const mark = (c: Ctx, at0: number, kind: "x" | "o", p: V3, w: number) => { if (!after(c.t, at0)) return; const k = pop(c.t, at0); card(c, "mk" + kind, 200, 200, (pen) => { const g = pen.g; g.strokeStyle = "#c0282a"; g.lineCap = "round"; g.lineWidth = 16; g.beginPath(); if (kind === "x") { g.moveTo(40, 40); g.lineTo(160, 160); g.moveTo(160, 40); g.lineTo(40, 160); } else g.ellipse(100, 100, 82, 70, 0.1, 0, 6.3); g.stroke(); }, p, w * k, w * k, { yaw: 0 }); };
const calP = (d: number): V3 => { const [x, y] = calXY(d % 7, Math.floor(d / 7)); return [CAL[0] - 0.3 + 0.6 * x / 512, CAL[1] + 0.385 - 0.77 * y / 660, CAL[2] + 0.012]; };

// ---------------- cast ----------------
const LEE: Outfit = { jacket: "#6b6a48", pants: "#6e6650", boots: "#5a3c26", hat: "m1", hatCol: "#5c6440", belt: "#8a8058", buttons: "#4a4a3a", skin: SKINS[1] } as Outfit;
const GAN: Outfit = { jacket: "#6a7262", pants: "#5a6052", boots: "#1a1a1a", hat: "peaked", hatCol: "#5e6656", belt: "#2a2a24", buttons: "#c8c0a0", skin: SKINS[0] } as Outfit;
const SS = (v: number): Outfit => ({ jacket: v % 2 ? "#4c5040" : "#54584a", pants: "#44483c", boots: "#141414", hat: "stahl", belt: "#1a1a1a", buttons: "#7a7a6a", skin: SKINS[(v + 1) % 4] } as Outfit);
const REY: Outfit = { jacket: "#2e3240", pants: "#2a2c36", boots: "#141414", hat: "hair", hair: "#2a1e16", moustache: "#2a1e16", buttons: "#c8c8c8", skin: SKINS[0] } as Outfit;
const DAL: Outfit = { jacket: "#6a5440", pants: "#4a3e30", boots: "#2a1a10", hat: "hair", hair: "#8a8a8a", buttons: "#c8b890", skin: SKINS[1], build: "stout" } as Outfit;
const WEY: Outfit = { jacket: "#7a7458", pants: "#5a5444", boots: "#1a1a1a", hat: "peaked", hatCol: "#2a2a44", belt: "#3a2a1a", buttons: "#d8b850", moustache: "#e8e8e8", skin: SKINS[0] } as Outfit;
const BOR: Outfit = { jacket: "#f2efe6", pants: "#efece2", boots: "#f4f4f0", hat: "beret", hatCol: "#1e1e26", buttons: "#d8d4c8", skin: SKINS[1] } as Outfit;
const COOK: Outfit = { jacket: "#f0ece0", pants: "#4a4a5a", boots: "#2a1a10", hat: "toque", buttons: "#c8c8c8", skin: SKINS[1], build: "stout", moustache: "#4a3426" } as Outfit;
const GI = (v: number): Outfit => ({ jacket: v % 2 ? "#6b6a48" : "#74704c", pants: "#6e6650", boots: "#5a3c26", hat: "m1", hatCol: v % 3 ? "#5c6440" : "#56603c", belt: "#8a8058", buttons: "#4a4a3a", skin: SKINS[v % 4] } as Outfit);
const who = (c: Ctx, i: number, o: Outfit, key: string, p: V3, fo: FrontOpts & Act = {}, scale = 1) => pose(c, i, o, key, p[0], p[2], { mode: "stand", expr: "neutral", look: 0, ...fo }, scale, p[1]);
const P = (x: FrontOpts["prop"]) => x;
const lee = (c: Ctx, p: V3, fo: FrontOpts & Act = {}) => who(c, 1, LEE, "lee", p, fo);
const gan = (c: Ctx, p: V3, fo: FrontOpts & Act = {}) => who(c, 2, GAN, "gan", p, fo);
const rey = (c: Ctx, p: V3, fo: FrontOpts & Act = {}) => who(c, 3, REY, "rey", p, fo);
const dal = (c: Ctx, p: V3, fo: FrontOpts & Act = {}) => who(c, 4, DAL, "dal", p, fo);
const wey = (c: Ctx, p: V3, fo: FrontOpts & Act = {}) => who(c, 5, WEY, "wey", p, fo);
const bor = (c: Ctx, p: V3, fo: FrontOpts & Act = {}) => who(c, 6, BOR, "bor", p, fo);
const cook = (c: Ctx, p: V3, fo: FrontOpts & Act = {}) => who(c, 7, COOK, "cook", p, fo);
/** on the wall walk at crenel x */
const W = (x: number, dz = 0): V3 => [x, WH, DZ + dz];
const seat = (x: number): V3 => [x, 0.42, SZ];
const firing = (c: Ctx, i: number, x: number, w = 0.5) => flashAt(c, [x + 0.22, WH + 1.05, 0.15], w, i);

// ---------------- staging ----------------
export const STAGE: Record<number, StageFn> = {
  // 1 An American captain is defending a castle against the SS,   (wall: Lee + Gangl in the crenels, firing; hits on the merlons)
  1: (c) => { lee(c, W(XL.lee), { expr: "stern", look: 0, prop: P("rifleH") }); gan(c, W(XL.gan), { expr: "stern", look: 0, prop: P("rifleH") }); firing(c, 1, XL.lee); firing(c, 2, XL.gan); if (c.t < 0.14) for (const x of [XL.lee, XL.gan]) card(c, "flo", 400, 400, (pen) => fxBurst(pen, 0.5, "#fff0a0", 9, 30, 170), [x + 0.22, WH + 1.05, 0.15], 0.55, 0.55, { glow: 1, rot: x }); hits(c, [-0.4, WH + 0.6, 0.05], 2.6, 0.6, 0.1, 0.35, 2.2, [190, 180, 160]); },
  // 2 and the officer firing next to him   (closer on Gangl firing; Lee behind him glances over)
  2: (c) => { const g = A(0, "officer"); gan(c, W(XL.gan), { expr: "stern", look: 0.1, prop: P("rifleH") }); lee(c, W(XL.lee), { expr: c.t > g ? "nervous" : "stern", look: c.t > g ? -0.7 : 0, prop: P("rifleH") }); firing(c, 2, XL.gan, 0.45); hits(c, [-1.6, WH + 0.6, 0.05], 1.0, 0.6, 0.1, 0.3, 2.0, [190, 180, 160]); },
  // 3 is German.   (Lee stares at Gangl; Gangl turns and gives a friendly nod)
  3: (c) => { lee(c, W(XL.lee), { expr: "shock", look: -0.8, prop: P("rifleH") }); gan(c, W(XL.gan), { expr: "smile_closed", look: 0.7, prop: P("rifleH"), headTilt: 0.1 * Math.sin(c.t * 6) }); },
  // 4 It's May fifth, 1945.   (close: the calendar, 5 circled)
  4: (c) => { mark(c, T0s(4) + 0.5, "o", calP(5), 0.09); },
  // 5 Hitler is dead.   (close: the newspaper HITLER DEAD on the table)
  5: (c) => { },
  // 6 The war has three days left.   (calendar: 5, 6, 7 crossed off, the 8th circled)
  6: (c) => { mark(c, -1, "o", calP(5), 0.09); for (let d = 5; d <= 7; d++) mark(c, T0s(6) + 0.25 + 0.3 * (d - 5), "x", calP(d), 0.075); mark(c, T0s(6) + 1.2, "o", calP(8), 0.1); },
  // 7 Castle Itter, in the Austrian Alps,   (exterior wide)
  7: (c) => { },
  // 8 is a prison for very important Frenchmen.   (the four at the long table, tea)
  8: (c) => { rey(c, seat(SEAT.rey), { mode: "sit", expr: "neutral", look: 0.1, prop: P("tea") }); dal(c, seat(SEAT.dal), { mode: "sit", expr: "smug", look: -0.1 }); wey(c, seat(SEAT.wey), { mode: "sit", expr: "stern", look: 0 }); bor(c, seat(SEAT.bor), { mode: "sit", expr: "smile_closed", look: -0.2, prop: P("tea") }); },
  // 9 Two former prime ministers,   (Reynaud + Daladier side by side, glaring at each other)
  9: (c) => { rey(c, seat(SEAT.rey), { mode: "sit", expr: "stern", look: 0.8, prop: P("tea") }); dal(c, seat(SEAT.dal), { mode: "sit", expr: "stern", look: -0.8 }); },
  // 10 a famous general,   (Weygand, stern, sips)
  10: (c) => { wey(c, seat(SEAT.wey), { mode: "sit", expr: "stern", look: 0, prop: P("tea") }); dal(c, seat(SEAT.dal), { mode: "sit", expr: "neutral", look: 0.6 }); },
  // 11 and a tennis champion.   (Borotra in tennis whites and beret, racket up, grinning)
  11: (c) => { bor(c, seat(SEAT.bor), { mode: "sit", expr: "grin", look: 0.1, prop: P("racket") }); wey(c, seat(SEAT.wey), { mode: "sit", expr: "neutral", look: 0.6 }); },
  // 12 They can't stand each other.   (all four glaring, sweat)
  12: (c) => { rey(c, seat(SEAT.rey), { mode: "sit", expr: "stern", look: 0.7 }); dal(c, seat(SEAT.dal), { mode: "sit", expr: "stern", look: -0.7 }); wey(c, seat(SEAT.wey), { mode: "sit", expr: "stern", look: 0.6 }); bor(c, seat(SEAT.bor), { mode: "sit", expr: "nervous", look: -0.6, prop: P("racket") }); sweat(c, [SEAT.bor + 0.2, 1.75, SZ + 0.1], 0.8); },
  // 13 When the guards flee,   (SS guards run out of the gate and down the road)
  13: (c) => { const u = c.t - T0s(13); for (let i = 0; i < 3; i++) { const z = 1.2 + 4.2 * Math.max(0, u - 0.25 * i); who(c, 20 + i, SS(i), "ss" + i, [GATE[0] - 0.6 + 0.6 * i, 0, z], { mode: "march", phase: c.t * 2.8 + 0.3 * i, expr: "shock", look: 0.2 * (i - 1) }); } },
  // 14 the castle cook bikes off for help.   (the cook pedalling hard down the road)
  14: (c) => { cook(c, [6.5, 0.92, bikeZ(c.t, 14) - 0.15], { mode: "sit", expr: "nervous", look: 0.3 }); sweat(c, [6.75, 2.6, bikeZ(c.t, 14)], 0.9); },
  // 15 He finds Josef Gangl,   (village: Gangl by his car; the cook rolls up)
  15: (c) => { gan(c, VIL.gan, { expr: "neutral", look: -0.4 }); cook(c, [6.5, 0.92, bikeZ(c.t, 15) - 0.15], { mode: "sit", expr: "relief", look: 0.5 }); },
  // 16 a German major who has switched sides.   (Gangl raises a white flag, friendly smile)
  16: (c) => { gan(c, VIL.gan, { expr: c.t > A(5, "switched") ? "smile" : "neutral", look: -0.3, prop: c.t > A(5, "switched") - 0.2 ? P("wflag") : null }); },
  // 17 Gangl brings back Captain Jack Lee,   (the car with the white flag leads a Sherman up the road; Lee in the hatch)
  17: (c) => { const z = convoyZ(c.t); gan(c, [6.2, 0.55, z - 0.3], { mode: "sit", expr: "smile_closed", look: 0.3 }); lee(c, [6.5, 1.55, z + 9 + 0.35], { expr: "stern", look: 0.2, prop: P("salute") }); },
  // 18 with one Sherman tank   (close: BESOTTEN JENNY on the hull)
  18: (c) => { },
  // 19 and fourteen men.   (fourteen GIs in a row in front of the wall)
  19: (c) => { for (let i = 0; i < 14; i++) { const t0 = T0s(19) + 0.06 * i; if (c.t < t0 - LEAD) continue; who(c, 30 + i, GI(i), "gi" + i, [-2.8 + 0.43 * i, 0, 2.2 + 0.25 * (i % 2)], { expr: i % 4 === 1 ? "nervous" : "neutral", look: 0.15 * Math.sin(i * 2), prop: i % 3 ? P("rifleH") : null, dy: hop(c.t, t0, 0.06, 0.2) }); } lee(c, [0.3, 0, 3.4], { expr: "stern", look: 0, prop: P("point") }); },
  // 20 That's the whole army.   (Lee deadpan; three GIs behind him; a beat)
  20: (c) => { lee(c, [0.3, 0, 3.4], { expr: "neutral", look: 0 }); for (let i = 0; i < 3; i++) who(c, 30 + i, GI(i), "gi" + i, [-0.5 + 0.7 * i, 0, 2.2], { expr: "neutral", look: 0.2 * (i - 1), prop: i % 2 ? P("rifleH") : null }); },
  // 21 At dawn,   (over the parapet: the meadow, the tree line in mist)
  21: (c) => { },
  // 22 about a hundred and fifty SS troops attack.   (ground level: rows of SS advance out of the trees, firing)
  22: (c) => { const u = c.t - T0s(22); for (let i = 0; i < 22; i++) { const row = i % 3, x = -14 + 1.35 * i + 0.4 * hh(i, 1), z = 27 - 2.8 * row - 1.4 * u; who(c, 50 + i, SS(i), "ss" + (i % 6), [x, 0, z], { mode: "march", phase: c.t * 1.3 + hh(i, 2), expr: i % 4 ? "stern" : "neutral", look: 0, prop: P("rifleH") }); if (i % 3 === 0) flashAt(c, [x + 0.25, 1.2, z + 0.3], 0.7, i + 50, 1.3); } },
  // 23 Lee tells the prisoners to hide.   (courtyard: Lee points at the keep door; the four Frenchmen in front of him)
  23: (c) => { lee(c, [0.15, 0, -3.3], { expr: "stern", look: -0.6, prop: P("point") }); rey(c, [-0.55, 0, -4.4], { expr: "stern", look: 0.5 }); dal(c, [-1.05, 0, -4.75], { expr: "neutral", look: 0.5 }); wey(c, [-1.55, 0, -5.1], { expr: "stern", look: 0.6 }); },
  // 24 They grab rifles and climb the walls.   (the prime ministers in the crenels, firing; Weygand beside them)
  24: (c) => { rey(c, W(XL.rey), { expr: "stern", look: 0, prop: P("rifleH") }); dal(c, W(XL.dal), { expr: "grin", look: 0, prop: P("rifleH") }); firing(c, 3, XL.rey, 0.45); firing(c, 4, XL.dal, 0.45); hits(c, [-3.2, WH + 0.6, 0.05], 2.4, 0.6, 0.1, 0.32, 2.2, [190, 180, 160]); },
  // 25 A shell destroys the tank.   (the Sherman at the gate: fireball, then black smoke)
  25: (c) => { const f0 = T0s(25) + 0.35; boom(c, f0, [TANKP[0], 2.6, TANKP[2] + 0.5], 5); if (c.t > f0 + 0.3) smokeCol(c, [TANKP[0], 2.8, TANKP[2]], 1.4, 0.6, true); },
  // 26 Then the radio dies.   (close: the radio coughs smoke; the hand taps the key)
  26: (c) => { const f0 = T0s(26) + 0.5; if (c.t > f0) { const u = c.t - f0; for (let i = 0; i < 3; i++) { const a = (u * 0.8 + i / 3) % 1, k = q(a, 16); card(c, `smkd${k}`, 300, 300, (pen) => fxSmoke(pen, k, [70, 66, 70]), [RAD[0] + 0.1 + 0.1 * a, 1.15 + 0.5 * a, RAD[2] - 0.08], 0.2 + 0.3 * a, 0.2 + 0.3 * a); } } else if (Math.floor(c.t * 4) % 2) glow(c, [RAD[0] + 0.21, 1.03, RAD[2] + 0.1], 0.12); },
  // 27 Gangl is shot by a sniper,   (telephoto: a scope glints in the tree line)
  27: (c) => { const ph = (c.t - T0s(27)) % 1.2; if (ph < 0.5) card(c, "glint" + q(ph / 0.5, 6), 400, 400, (pen) => fxBurst(pen, 0.3 + ph, "#ffffff", 4, 20, 190), [-8, 2.6, 26.5], 1.2 * Math.sin(Math.PI * ph / 0.5), 1.2 * Math.sin(Math.PI * ph / 0.5), { glow: 1 }); },
  // 28 pulling a prime minister out of the line of fire.   (Gangl lunges and drags Reynaud down behind the merlon)
  28: (c) => { const u = ramp(c.t, T0s(28) + 0.15, 0.45); gan(c, [XL.gan - 0.75 * u, WH, DZ - 0.2 * u], { expr: "stern", look: -0.7, lean: 0.35 * u, prop: P("point") }); rey(c, [XL.rey + 0.1 * u, WH, DZ], { expr: u > 0.3 ? "shock" : "stern", look: 0.4, dy: -0.55 * u, prop: P("rifleH") }); hits(c, [-1.8, WH + 0.8, 0.05], 1.4, 0.5, 0.1, 0.3, 2.6, [190, 180, 160]); },
  // 29 (fire)   (close: Gangl's cap lying on the stones)
  29: (c) => { card(c, "capG", 400, 300, capCard, [XL.rey + 0.6, WH + 0.006, -1.0], 0.34, 0.255, { flat: true, rot: 0.4 }); },
  // 30 With ammunition running out,   (close: the ammo box, three rounds left, the hand rummaging)
  30: (c) => { },
  // 31 the tennis champion vaults the wall   (Borotra springs over the parapet and drops outside)
  31: (c) => { const f0 = T0s(31) + 0.3, u = clamp01((c.t - f0) / 0.9); const yy = u < 0.45 ? WH + 1.0 * Math.sin((Math.PI / 2) * u / 0.45) : (WH + 1.0) * (1 - ((u - 0.45) / 0.55) ** 2); bor(c, [XL.bor, u >= 1 ? 0 : yy, DZ + 2.4 * easeOut(u)], { expr: u > 0 ? "grin" : "stern", look: 0.3, prop: P("racket"), lean: -0.2 * Math.sin(Math.PI * u) }); wey(c, W(XL.wey), { expr: u > 0.2 ? "shock" : "stern", look: 0.6, prop: P("rifleH") }); },
  // 32 and sprints through the SS lines.   (Borotra sprints across the meadow; bullets kick up dirt; SS behind)
  32: (c) => { const u = c.t - T0s(32), x = -2.6 + 2.6 * u; bor(c, [x, hop(c.t, T0s(32) + Math.floor(u * 3) / 3, 0.06, 0.16), 12], { mode: "march", phase: c.t * 3.2, expr: "grin", look: 0.5, prop: P("racket") }); hits(c, [x + 0.6, 0, 12], 2.4, 0.2, 1.2, 0.35, 4.5); for (let i = 0; i < 7; i++) { who(c, 50 + i, SS(i), "ss" + (i % 6), [-6 + 2.2 * i, 0, 22 + 1.5 * (i % 2)], { expr: "shock", look: 0.4, prop: P("rifleH") }); if (i % 2) flashAt(c, [-5.75 + 2.2 * i, 1.2, 22.3 + 1.5 * (i % 2)], 0.6, i + 70, 1.6); } },
  // 33 Hours later,   (the defenders slumped on the wall, exhausted)
  33: (c) => { lee(c, W(XL.lee), { expr: "dazed", look: 0.2, lean: 0.12, prop: P("rifleH") }); wey(c, W(XL.wey), { expr: "dazed", look: -0.2, lean: -0.1, prop: P("rifleH") }); sweat(c, [XL.lee + 0.25, WH + 1.65, DZ + 0.2]); smokeCol(c, [TANKP[0], 2.8, TANKP[2]], 1.2, 0.4, true); },
  // 34 the defenders hear engines.   (Reynaud perks up, staring toward the road; sound rings from the right)
  34: (c) => { rey(c, W(XL.rey), { expr: "awe", look: 0.8, prop: P("rifleH") }); dal(c, W(XL.dal), { expr: "awe", look: 0.8, prop: P("rifleH") }); rings(c, [XL.rey + 1.0, WH + 1.5, 0.3], 0.35, 1); },
  // 35 American tanks roll in.   (the relief column grinds up the road)
  35: (c) => { for (let i = 0; i < 3; i++) { const z = reliefZ(c.t) + 2.5 + 9 * i; card(c, "dustR" + i, 300, 300, (pen) => fxSmoke(pen, 0.3 + 0.1 * Math.sin(c.t * 3 + i), [206, 186, 150]), [6.5, 0.8, z + 1.5], 4, 2.5); } },
  // 36 And riding on the front one is the tennis player.   (Borotra standing on the front tank, racket raised)
  36: (c) => { bor(c, [6.5, 1.84, reliefZ(c.t) + 2.0], { expr: c.t > A(14, "tennis") ? "smug" : "grin", look: 0.15, prop: P("racket") }); who(c, 40, GI(1), "gi1", [5.6, 1.84, reliefZ(c.t) + 2.6], { expr: "smile_closed", look: 0.6 }); },
};
void sweat; void handAt; void T1s; void Pen;
