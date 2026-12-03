// Places and cast of "Napoleon attacked by rabbits" (Berthier's rabbit hunt, July 1807; 9:16 short, house style).
import * as THREE from "three";
import { VfxRig, battle, forestAir, featherBurst } from "./vfx";
import { Batch, boxGeo, V, lam, M4, plane, hills, beamBetween, palm } from "./props3d";
import { Kit, quad, tri } from "./build";
import { rep, ctex, rng, cloudHD } from "./paint";
import { NOINK } from "./ink";
import { room2, bookcase, table2, chair } from "./decor";
import { fxNote, bearSide, BearOpts, dogSide, DogOpts, fxZ } from "./toon";
import { fxHeartFx } from "./toon";
import { Pen, SKINS, INK, fxPuff, fxConfetti, Outfit, FrontOpts, fxWord, fxBanner, fxCal, fxSay, fxScore, rrect, txt, fxDoc, fxThink, fxPlane, fxX, fxSmoke, fxBoom } from "./toon";
import { Stage, CamInfo, person, blob, lidAt, hh, q, Who, tier, light2D } from "./cast";
import { V3, smooth, clamp01, LEAD, SetId, at, atN, lineStart, SHOTS, FPS, TOTAL } from "./story";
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


// ---------------- painted textures for this short ----------------
/** summer meadow grass: warm greens, blade strokes, sun-dried patches */
const grassTex = () => ctex("grassR", 1024, 1024, (g, r) => {
  g.fillStyle = "#7a9a44"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 80; i++) blot(g, r() * 1024, r() * 1024, U2(r, 60, 240), r() < 0.5 ? "70,96,34" : "190,180,90", U2(r, 0.08, 0.22));
  for (let k = 0; k < 5000; k++) { const x = 1024 * r(), y = 1024 * r(), L = U2(r, 6, 18); g.strokeStyle = ["rgba(60,90,30,0.55)", "rgba(150,170,70,0.5)", "rgba(100,130,46,0.6)"][k % 3]; g.lineWidth = U2(r, 1, 2.2); g.beginPath(); g.moveTo(x, y); g.lineTo(x + U2(r, -3, 3), y - L); g.stroke(); }
  speck(g, r, 1024, 1024, 5000, 0.05);
});
const GRASS = () => lam("grassM", () => ({ map: rep(grassTex(), 8, 8) }));
/** rabbit crate front: dark wire mesh on transparent */
const wireTex = () => ctex("wireR", 256, 256, (g) => {
  g.clearRect(0, 0, 256, 256); g.strokeStyle = "rgba(40,36,30,0.9)"; g.lineWidth = 3;
  for (let x = 8; x < 256; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 256); g.stroke(); }
  for (let y = 8; y < 256; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(256, y); g.stroke(); }
});
const WIRE = () => lam("wireM", () => ({ map: wireTex(), transparent: true, side: THREE.DoubleSide, depthWrite: false }));
/** the painted stencil sign on the crate stack */
const signTex = () => ctex("signR", 768, 300, (g, r) => {
  g.fillStyle = "#d8c49a"; g.fillRect(0, 0, 768, 300);
  for (let i = 0; i < 18; i++) blot(g, r() * 768, r() * 300, U2(r, 30, 120), "110,80,40", U2(r, 0.05, 0.14));
  g.fillStyle = "#3a2214"; g.textAlign = "center"; g.font = "bold 132px Georgia, serif"; g.fillText("3,000", 384, 150);
  g.font = "bold 74px Georgia, serif"; g.fillText("RABBITS", 384, 248);
  g.strokeStyle = "#4a2a14"; g.lineWidth = 12; g.strokeRect(6, 6, 756, 288);
});
/** the treaty: "Treaty of Tilsit, 7 July 1807", two signatures, a red seal */
const treatyTex = () => ctex("treatyR", 840, 600, (g, r) => {
  g.fillStyle = "#f0e4c4"; g.fillRect(0, 0, 840, 600);
  for (let i = 0; i < 16; i++) blot(g, r() * 840, r() * 600, U2(r, 40, 140), "150,110,60", U2(r, 0.04, 0.1));
  g.strokeStyle = "#7a5a30"; g.lineWidth = 6; g.strokeRect(16, 16, 808, 568);
  g.fillStyle = "#2a1c14"; g.textAlign = "center";
  g.font = "bold 58px Georgia, serif"; g.fillText("TREATY OF PEACE", 420, 100);
  g.font = "italic 40px Georgia, serif"; g.fillText("Tilsit, 7 July", 420, 160);
  g.font = "bold 96px Georgia, serif"; g.fillText("1807", 420, 262);
  g.fillStyle = "rgba(42,28,20,0.3)"; for (let i = 0; i < 4; i++) g.fillRect(110, 300 + 34 * i, 620 - 60 * (i % 2), 7);
  g.strokeStyle = "#1a2a5a"; g.lineWidth = 3.5;
  for (const x0 of [140, 520]) { g.beginPath(); g.moveTo(x0, 500); for (let k = 0; k < 12; k++) g.lineTo(x0 + 14 * k, 500 - 22 * Math.sin(k * 1.9) - (k % 3) * 5); g.stroke(); }
  g.fillStyle = "#a8242a"; g.beginPath(); g.arc(420, 500, 42, 0, 6.3); g.fill(); g.fillStyle = "#7a1418"; g.beginPath(); g.arc(420, 500, 26, 0, 6.3); g.fill();
});
/** striped campaign-tent canvas (cream and faded red) */
const tentTex = () => ctex("tentR", 1024, 1024, (g, r) => {
  for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? "#e8dcbc" : "#b8503a"; g.fillRect(i * 128, 0, 128, 1024); }
  for (let i = 0; i < 60; i++) blot(g, r() * 1024, r() * 1024, U2(r, 60, 240), r() < 0.7 ? "70,40,20" : "255,240,210", U2(r, 0.05, 0.15));
  for (let y = 0; y < 1024; y += 6) { g.fillStyle = `rgba(80,50,30,${U2(r, 0.02, 0.06)})`; g.fillRect(0, y, 1024, 2); }
  speck(g, r, 1024, 1024, 6000, 0.05);
});
const mapTexR = () => ctex("mapR", 512, 340, (g, r) => {
  g.fillStyle = "#dccca0"; g.fillRect(0, 0, 512, 340);
  g.fillStyle = "#a8c0b8"; g.beginPath(); g.moveTo(0, 0); g.lineTo(512, 0); g.lineTo(512, 70); g.bezierCurveTo(380, 110, 300, 40, 200, 90); g.bezierCurveTo(120, 130, 60, 90, 0, 120); g.fill();
  g.strokeStyle = "rgba(110,60,40,0.6)"; g.lineWidth = 2; for (let k = 0; k < 14; k++) { g.beginPath(); g.moveTo(40 + 30 * k, 120 + 60 * r()); g.lineTo(60 + 30 * k, 200 + 100 * r()); g.stroke(); }
  for (let k = 0; k < 10; k++) { g.fillStyle = k % 2 ? "#2a4a9a" : "#b03030"; g.beginPath(); g.arc(80 + 360 * r(), 140 + 160 * r(), 6, 0, 6.3); g.fill(); }
  g.strokeStyle = "#3a2a1a"; g.lineWidth = 10; g.strokeRect(0, 0, 512, 340);
});

// ---------------- 3D props ----------------
/** a deciduous tree: bark trunk, clumps of painted foliage */
const tree = (b: Batch, x: number, z: number, H: number, seed: number) => {
  b.add(new THREE.CylinderGeometry(0.09 * H / 5, 0.16 * H / 5, H * 0.55, 8).translate(x, H * 0.275, z), W_("barkR", "#5a4028"));
  for (let k = 0; k < 7; k++) {
    const a = seed * 1.7 + k * 0.9, rr = H * (0.13 + 0.06 * hh(seed + k, 1)), d = k ? H * 0.16 : 0;
    b.add(new THREE.SphereGeometry(rr, 10, 8).translate(x + d * Math.cos(a), H * (0.62 + 0.12 * hh(seed + k, 2)) + (k ? 0 : H * 0.08), z + d * Math.sin(a)),
      lam("leaf" + ((k + seed) % 3), () => ({ color: ["#4e7a34", "#5e8a3c", "#44692e"][(k + seed) % 3] })));
  }
};
/** a rabbit crate (front face toward +z): wood frame, wire front; door = dyn wire plane hinged on the left */
const CW = 0.56, CH = 0.42, CD = 0.46;
const crate = (b: Batch, x: number, y: number, z: number) => {
  const Wd = W_("crate", "#9a7444");
  b.add(boxGeo(V(x - CW / 2, y, z - CD / 2), V(x + CW / 2, y + 0.04, z + CD / 2)), Wd);
  b.add(boxGeo(V(x - CW / 2, y + CH - 0.04, z - CD / 2), V(x + CW / 2, y + CH, z + CD / 2)), Wd);
  b.add(boxGeo(V(x - CW / 2, y, z - CD / 2), V(x + CW / 2, y + CH, z - CD / 2 + 0.03)), Wd);
  for (const sx of [-1, 1]) b.add(boxGeo(V(x + sx * CW / 2 - 0.03, y, z - CD / 2), V(x + sx * CW / 2 + 0.03 * (sx > 0 ? 0 : 1) + (sx > 0 ? 0 : 0), y + CH, z + CD / 2)), Wd);
  for (const sx of [-1, 1]) b.add(boxGeo(V(x + sx * (CW / 2 - 0.02) - 0.025, y, z + CD / 2 - 0.02), V(x + sx * (CW / 2 - 0.02) + 0.025, y + CH, z + CD / 2 + 0.01)), W_("crateP", "#7a5430"));
};
const doorMesh = () => {
  const g = new THREE.Group(), m = new THREE.Mesh(new THREE.PlaneGeometry(CW - 0.06, CH - 0.06).translate((CW - 0.06) / 2, 0, 0), new THREE.MeshLambertMaterial({ map: wireTex(), transparent: true, side: THREE.DoubleSide, depthWrite: false }));
  g.add(m); const fr = new THREE.MeshLambertMaterial({ color: "#6a4a2a" });
  for (const [x0, y0, x1, y1] of [[0, -0.18, CW - 0.06, -0.16], [0, 0.16, CW - 0.06, 0.18], [0, -0.18, 0.02, 0.18], [CW - 0.08, -0.18, CW - 0.06, 0.18]]) g.add(new THREE.Mesh(boxGeo(V(x0, y0, -0.008), V(x1, y1, 0.008)), fr));
  return g;
};
/** the carriage: dark green body (front toward +x, window facing +z), gold trim, four spoked wheels (dyn) */
const carriage = (s: SetBuild) => {
  const g = new THREE.Group(), b = new Batch(), Gn = W_("carG", "#2e4a36"), Au = C("#d0a040"), Bk = C("#1e1a1a");
  const x0 = -0.85, x1 = 0.85, y0 = 0.62, y1 = 1.78, z0 = -0.55, z1 = 0.55, wx0 = -0.38, wx1 = 0.38, wy0 = 1.06, wy1 = 1.56;
  b.add(boxGeo(V(x0, y0, z0), V(x1, y1, z0 + 0.04)), Gn);                                   // back wall
  b.add(boxGeo(V(x0, y0, z0), V(x0 + 0.04, y1, z1)), Gn); b.add(boxGeo(V(x1 - 0.04, y0, z0), V(x1, y1, z1)), Gn); // ends
  b.add(boxGeo(V(x0 - 0.05, y1, z0 - 0.05), V(x1 + 0.05, y1 + 0.07, z1 + 0.05)), Bk);         // roof
  b.add(boxGeo(V(x0, y0, z0), V(x1, y0 + 0.05, z1)), Gn);                                    // floor
  b.add(boxGeo(V(x0, y0, z1 - 0.04), V(x1, wy0, z1)), Gn); b.add(boxGeo(V(x0, wy1, z1 - 0.04), V(x1, y1, z1)), Gn);   // front around the window
  b.add(boxGeo(V(x0, wy0, z1 - 0.04), V(wx0, wy1, z1)), Gn); b.add(boxGeo(V(wx1, wy0, z1 - 0.04), V(x1, wy1, z1)), Gn);
  for (const [a0, a1, c0, c1] of [[wx0 - 0.03, wx1 + 0.03, wy0 - 0.03, wy0], [wx0 - 0.03, wx1 + 0.03, wy1, wy1 + 0.03], [wx0 - 0.03, wx0, wy0, wy1], [wx1, wx1 + 0.03, wy0, wy1]]) b.add(boxGeo(V(a0, c0, z1), V(a1, c1, z1 + 0.015)), Au);
  b.add(boxGeo(V(x0, y0 + 0.1, z1), V(x1, y0 + 0.13, z1 + 0.015)), Au); b.add(boxGeo(V(x0, y1 - 0.06, z1), V(x1, y1 - 0.03, z1 + 0.015)), Au);
  b.add(boxGeo(V(x0 + 0.08, 1.0, z0 + 0.05), V(x1 - 0.08, 1.04, z1 - 0.12)), C("#8a2a2a"));   // seat (inside)
  b.add(boxGeo(V(x0 + 0.06, 0.62, z0 + 0.05), V(x1 - 0.06, 1.0, z0 + 0.4)), C("#6a1e22"));
  b.add(boxGeo(V(x1 + 0.05, 0.85, -0.35), V(x1 + 0.55, 0.92, 0.35)), Gn);                    // coachman's box
  b.add(boxGeo(V(x1 + 0.4, 0.92, -0.35), V(x1 + 0.45, 1.25, 0.35)), Gn);
  b.add(beamBetween(V(x1 + 0.5, 0.6, 0), V(x1 + 2.6, 0.75, 0), 0.03, 6), C("#4a3018"));      // shaft
  b.add(boxGeo(V(-0.2, 1.88, -0.12), V(0.2, 1.94, 0.12)), Au);                                // crest on the roof
  b.build(g);
  const W: THREE.Group[] = [];
  for (const [wx, wz, r] of [[-0.6, 0.62, 0.52], [-0.6, -0.62, 0.52], [0.65, 0.62, 0.4], [0.65, -0.62, 0.4]] as [number, number, number][]) {
    const w = new THREE.Group(), wb = new Batch();
    wb.add(new THREE.TorusGeometry(r, 0.035, 8, 28), C("#c89a30")); wb.add(new THREE.CylinderGeometry(0.08, 0.08, 0.1, 12).rotateX(Math.PI / 2), C("#2a2a2a"));
    for (let k = 0; k < 10; k++) { const a = (k / 10) * Math.PI * 2; wb.add(beamBetween(V(0, 0, 0), V(r * Math.cos(a), r * Math.sin(a), 0), 0.012, 5), C("#c89a30")); }
    wb.build(w); w.position.set(wx, r, wz); w.userData.r = r; g.add(w); W.push(w);
  }
  g.userData.wheels = W;
  return g;
};

// ---------------- builders ----------------
// PARK (Berthier's estate at Grosbois): a summer meadow; the crate stack CAGES at z -2.6 with the sign SIGN; Napoleon at NAP;
// the carriage CARR (front toward +x, window toward +z) with two horses ahead of it.
export const NAP: V3 = [0, 0, 0], CARR: V3 = [5.2, 0, -1.2], SIGN: V3 = [0.0, 1.06, -2.36], DOOR0: V3 = [-0.6, 0.0, -2.6];
export const CRATES: V3[] = [];
const park = (s: SetBuild) => {
  const { b } = s;
  b.add(plane(-80, 80, -90, 30, 1, 0), GRASS());
  for (let k = 0; k < 14; k++) b.add(new THREE.SphereGeometry(1, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2).scale(6 + 8 * hh(k, 1), 1.2 + 2 * hh(k, 2), 4 + 4 * hh(k, 3)).translate(-70 + 140 * hh(k, 4), 0, -40 - 20 * hh(k, 5)), lam("hillR" + (k % 2), () => ({ color: k % 2 ? "#6a8a40" : "#7a9848" })));
  for (let k = 0; k < 60; k++) { const x = -40 + 80 * hh(k, 7), z = -12 - 26 * hh(k, 8); tree(b, x, z, 5 + 4 * hh(k, 9), k); }
  tree(b, -3.4, -4.6, 6.5, 3); tree(b, 3.0, -5.6, 7.2, 5); tree(b, -6.5, -2.0, 6, 8); tree(b, 9.5, -4.0, 7, 11); tree(b, -2.0, 6.5, 6, 13); tree(b, 4.0, 7.0, 6.5, 14);
  // split-rail fence along the back
  for (let k = 0; k < 18; k++) { const x = -9 + k * 1.6; b.add(boxGeo(V(x - 0.05, 0, -7.05), V(x + 0.05, 1.0, -6.95)), W_("fence", "#7a5a38")); }
  for (const y of [0.45, 0.85]) b.add(boxGeo(V(-9, y - 0.03, -7.02), V(19, y + 0.03, -6.96)), W_("fence", "#7a5a38"));
  // the crate stack: two tiers of crates, the sign on top
  for (let row = 0; row < 2; row++) for (let k = 0; k < 7; k++) { const x = -1.8 + k * (CW + 0.04), y = row * (CH + 0.01), z = -2.6; crate(b, x, y, z); CRATES.push([x, y, z]); }
  for (let k = 0; k < 5; k++) crate(b, -1.6 + k * 0.62, 0, -3.3 + 0.0 * k);
  b.add(boxGeo(V(SIGN[0] - 0.42, SIGN[1] - 0.17, SIGN[2] - 0.02), V(SIGN[0] + 0.42, SIGN[1] + 0.17, SIGN[2])), W_("signB", "#6a4a2a"));
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(0.78, 0.3), new THREE.MeshLambertMaterial({ map: signTex() })); sg.position.set(SIGN[0], SIGN[1], SIGN[2] + 0.002); s.root.add(sg);
  // crate fronts: wire planes (doors), as dyn so the open shot can swing them
  const doors = new THREE.Group(); s.root.add(doors); s.dyn.doors = doors;
  CRATES.forEach((p) => { const d = doorMesh(); d.position.set(p[0] - CW / 2 + 0.03, p[1] + CH / 2, p[2] + CD / 2 + 0.012); doors.add(d); });
  // hay bale and a picnic table with the hunt luncheon
  b.add(new THREE.CylinderGeometry(0.45, 0.45, 0.8, 18).rotateZ(Math.PI / 2).translate(-2.9, 0.45, -1.6), lam("hayR", () => ({ map: strawTex() })));
  plankTable(b, 2.6, -3.2, 1.4, 0.7, 0.76);
  b.add(new THREE.PlaneGeometry(1.5, 0.8).rotateX(-Math.PI / 2).translate(2.6, 0.765, -3.2), C("#efe6d6"));
  for (let k = 0; k < 3; k++) b.add(new THREE.SphereGeometry(0.06, 10, 8).translate(2.2 + 0.3 * k, 0.82, -3.15), C(["#c84a3a", "#e8b84a", "#7aa84a"][k]));
  const car = carriage(s); car.position.set(CARR[0], 0, CARR[2]); s.root.add(car); s.dyn.car = car;
  const h = handMesh(); h.visible = false; s.root.add(h); s.dyn.hand = h;
};
// TENT (the campaign tent at Tilsit): striped canvas walls, a map of Europe, the treaty TREATY on the table, Napoleon at NAPT.
export const TABLE: V3 = [0.1, 0, -1.4], TREATY: V3 = [0.12, 0.782, -1.25], NAPT: V3 = [0.15, 0, -1.95];
const tent = (s: SetBuild) => {
  const { b } = s, Tn = lam("tentM", () => ({ map: tentTex() }));
  b.add(plane(-4, 4, -3, 4, 2), lam("rugT", () => ({ map: rep(strawTex(), 3, 3) })));
  b.add(boxGeo(V(-3.2, 0, -2.75), V(3.2, 3.4, -2.7)), Tn);
  for (const sx of [-1, 1]) b.add(boxGeo(V(sx * 3.2 - 0.05, 0, -2.75), V(sx * 3.2 + 0.05, 3.4, 4)), Tn);
  grime(b, -3.2, 3.2, -2.68, 3.4);
  b.add(new THREE.CylinderGeometry(0.06, 0.07, 3.4, 10).translate(-1.9, 1.7, -2.4), W_("poleT", "#6a4a2a")); b.add(new THREE.CylinderGeometry(0.06, 0.07, 3.4, 10).translate(2.1, 1.7, -2.4), W_("poleT", "#6a4a2a"));
  b.add(boxGeo(V(-1.4, 1.45, -2.69), V(0.0, 2.35, -2.66)), lam("mapRM", () => ({ map: mapTexR() })));
  table2(b, TABLE[0], TABLE[2], 1.5, 0.8, 0.78, "#4a2a18", "#2a4a3a");
  b.add(new THREE.PlaneGeometry(0.42, 0.3).rotateX(-Math.PI / 2).rotateY(0.06).translate(TREATY[0], TREATY[1], TREATY[2]), lam("treatyM", () => ({ map: treatyTex() })));
  b.add(new THREE.CylinderGeometry(0.03, 0.035, 0.06, 10).translate(TREATY[0] + 0.32, 0.81, TREATY[2] - 0.1), C("#2a2a30"));         // inkwell
  b.add(new THREE.CylinderGeometry(0.012, 0.004, 0.26, 6).rotateZ(1.0).translate(TREATY[0] + 0.3, 0.86, TREATY[2] - 0.08), C("#f4f0e4")); // quill
  for (const x of [-0.5, 0.7]) { b.add(new THREE.CylinderGeometry(0.06, 0.07, 0.02, 12).translate(x, 0.79, -1.6), C("#b88a3a")); b.add(new THREE.CylinderGeometry(0.022, 0.022, 0.22, 10).translate(x, 0.9, -1.6), C("#f2ead0")); b.add(new THREE.SphereGeometry(0.02, 8, 6).scale(1, 1.8, 1).translate(x, 1.05, -1.6), lam("flameT", () => ({ color: "#ffd890", emissive: "#ffa030", emissiveIntensity: 3.0 }))); }
  b.add(new THREE.CylinderGeometry(0.035, 0.03, 0.12, 10).translate(-0.35, 0.84, -1.3), lam("glassT", () => ({ color: "#d8e8f0", transparent: true, opacity: 0.6 })));
  chair(b, NAPT[0], NAPT[2] + 0.1, 0, "#4a2a18", "#7a2632");
  b.add(new THREE.PlaneGeometry(10, 10).rotateX(Math.PI / 2).translate(0, 3.4, 1.0), Tn);
  const h = handMesh(); h.visible = false; s.root.add(h); s.dyn.hand = h;
};
export const BUILD: Record<SetId, (s: SetBuild) => void> = { park, tent };

// ---------------- dynamic objects per shot ----------------
const T0s = (id: number) => SHOTS[id - 1].a / FPS;
/** carriage x offset while driving off (shot 19 on) */
export const driveX = (t: number) => { const u = Math.max(0, t - lineStart(10) - 0.2); return 0.55 * u * u + 0.3 * u; };
export const POSE: Partial<Record<SetId, (s: SetBuild, t: number, id: number) => void>> = {
  park: (s, t, id) => {
    s.dyn.hand.visible = false;
    const open = id >= 8 ? (id === 8 ? smooth((t - T0s(8) - 0.15) / 0.5) : 1) : 0;
    s.dyn.doors.children.forEach((d, i) => { d.rotation.y = -open * (1.7 + 0.25 * hh(i, 3)) * Math.min(1, Math.max(0, (t - T0s(8) - 0.05 * (i % 7)) * 3 + (id > 8 ? 9 : 0))); });
    const car = s.dyn.car, dx = id >= 19 ? driveX(t) : 0;
    car.position.set(CARR[0] + dx, 0.012 * Math.sin(t * 18) * (dx > 0 ? 1 : 0), CARR[2]);
    for (const w of car.userData.wheels as THREE.Group[]) w.rotation.z = -dx / (w.userData.r as number);
  },
  tent: (s) => { s.dyn.hand.visible = false; },
};

// ---------------- 2D cards ----------------
// rabbit (toon card): 400 x 320 drawn at 3x; side view faces right (feet at y 272), or front view (o.front)
type RO = { eye?: "calm" | "happy" | "shock" | "stare" | "smug" | "blink"; front?: boolean; col?: string; chew?: number; flip?: boolean; ear?: number; tilt?: number };
const RCOL = ["#f2ece2", "#b89a7a", "#8a7a70", "#d8c8b4", "#6a5a50", "#f2ece2"];
const fxRab = (o: RO) => (p: Pen) => {
  const g = p.g; g.save(); g.scale(3, 3); if (o.flip) { g.translate(400, 0); g.scale(-1, 1); }
  if (o.tilt) { g.translate(200, 272); g.rotate(o.tilt); g.translate(-200, -272); }
  const B = o.col ?? "#f2ece2", B2 = "rgba(60,40,30,0.12)", pink = "#f0a0a8", eye = o.eye ?? "calm", ch = o.chew ?? 0, ea = o.ear ?? 0;
  const eyeAt = (ex: number, ey: number, r = 10) => {
    if (eye === "happy") p.stroke([[ex - r, ey + 3], [ex, ey - 6], [ex + r, ey + 3]], 5, INK);
    else if (eye === "blink") p.stroke([[ex - r, ey], [ex + r, ey]], 5, INK);
    else if (eye === "shock") { p.ell(ex, ey, r + 4, r + 4, "#ffffff", 4); p.ell(ex, ey, 4, 4, INK, 0); }
    else if (eye === "stare") { p.ell(ex, ey, r + 2, r + 3, INK, 0); p.ell(ex + 4, ey - 4, 4.5, 4.5, "#ffffff", 0); p.ell(ex - 3, ey + 4, 2, 2, "#ffffff", 0); }
    else { p.ell(ex, ey, r, r + 1, INK, 0); p.ell(ex + 3, ey - 3, 3.5, 3.5, "#ffffff", 0); const lid = eye === "smug" ? 6 : 2; p.ell(ex, ey - r - 2 + lid * 1.6, r + 4, r * 0.9, B, 0, 180, 360); p.stroke([[ex - r - 3, ey - r + lid * 1.4], [ex + r + 3, ey - r - 1 + lid * 1.4]], 4, INK); }
  };
  if (o.front) {
    p.ell(200, 228, 82, 64, B, 8); p.ell(200, 240, 56, 40, B2, 0);
    p.ell(168, 282, 24, 12, B, 6); p.ell(232, 282, 24, 12, B, 6);                                  // feet
    for (const sx of [-1, 1]) { const ex = 200 + sx * 26, rot = sx * (8 + 40 * ea); p.ell(ex, 70 + 14 * ea, 20, 58, B, 7, 0, 360, rot); p.ell(ex, 74 + 14 * ea, 9, 42, pink, 0, 0, 360, rot); }
    p.ell(200, 150, 66, 56, B, 8);                                                                 // head
    p.ell(156, 172, 13, 8, "rgba(240,140,150,0.45)", 0); p.ell(244, 172, 13, 8, "rgba(240,140,150,0.45)", 0);
    eyeAt(176, 144); eyeAt(224, 144);
    p.poly([[192, 164], [208, 164], [200, 174]], pink, 3);
    if (ch > 0.5) { p.stroke([[188, 186], [200, 180], [212, 186]], 4, INK); p.poly([[195, 182], [205, 182], [205, 194], [195, 194]], "#ffffff", 2.5); }
    else p.stroke([[186, 182], [194, 188], [200, 180], [206, 188], [214, 182]], 4, INK);
    for (const sx of [-1, 1]) for (let k = 0; k < 2; k++) p.stroke([[200 + sx * 30, 172 + 6 * k], [200 + sx * 70, 166 + 12 * k]], 2.5, "rgba(40,30,30,0.6)");
    p.ell(176, 250, 14, 10, B, 5); p.ell(224, 250, 14, 10, B, 5);                                  // paws
  } else {
    p.ell(96, 196, 24, 22, "#ffffff", 6);                                                          // tail
    p.ell(160, 218, 62, 56, B, 8);                                                                 // haunch
    p.ell(196, 214, 84, 58, B, 8);                                                                 // body
    p.ell(184, 236, 60, 26, B2, 0);
    p.ell(150, 272, 50, 12, B, 6);                                                                 // hind foot
    p.ell(262, 268, 20, 10, B, 5);                                                                 // front paw
    const rot = -20 - 50 * ea;
    p.ell(244, 86 + 20 * ea, 20, 58, B, 7, 0, 360, rot); p.ell(244, 90 + 20 * ea, 9, 42, pink, 0, 0, 360, rot);   // far ear
    p.ell(272, 150, 56, 48, B, 8);                                                                 // head
    p.ell(262, 80 + 22 * ea, 21, 60, B, 7, 0, 360, rot + 12); p.ell(262, 84 + 22 * ea, 9, 44, pink, 0, 0, 360, rot + 12);
    p.ell(296, 170, 14, 9, "rgba(240,140,150,0.45)", 0);
    eyeAt(288, 140);
    p.ell(324, 160, 8, 6, pink, 3);
    if (ch > 0.5) { p.stroke([[312, 176], [324, 172]], 4, INK); p.poly([[314, 174], [322, 174], [322, 184], [314, 184]], "#ffffff", 2.5); }
    else p.stroke([[310, 176], [320, 178], [326, 170]], 4, INK);
    for (let k = 0; k < 3; k++) p.stroke([[318, 164 + 4 * k], [370, 156 + 10 * k]], 2.5, "rgba(40,30,30,0.55)");
  }
  g.restore();
};
const RW = 0.42;
/** a rabbit with its feet at (x, y, z) */
const rab = (c: Ctx, x: number, y: number, z: number, o: RO = {}, w = RW) => {
  const h = w * 0.8, k = `${o.eye ?? "c"}${o.front ? "F" : ""}${o.flip ? "f" : ""}${o.col ?? ""}${q(o.chew ?? 0, 2)}${q(o.ear ?? 0, 3)}${q((o.tilt ?? 0) + 0.5, 8)}`;
  card(c, `rab${k}`, 1200, 960, fxRab(o), [x, y + 0.35 * h, z], w, h);
};
const chewAt = (t: number, i = 0, hz = 3.4) => (Math.floor(t * hz * 2 + i * 0.7) % 2 ? 1 : 0);
const hopY = (t: number, i: number, hz = 2.6, h = 0.12) => h * Math.abs(Math.sin(Math.PI * (t * hz + hh(i, 4))));
/** a herd: n rabbits in a rectangle [x0,x1] x [z0,z1] moving with velocity v (m/s) from t0; dir picks the facing */
type Herd = { n: number; seed: number; x0: number; x1: number; z0: number; z1: number; vx?: number; vz?: number; t0: number; front?: boolean; flip?: boolean; eye?: RO["eye"]; hop?: number; w?: number; tilt?: number };
const herd = (c: Ctx, H: Herd) => {
  for (let i = 0; i < H.n; i++) {
    const t = c.t - H.t0, x = H.x0 + (H.x1 - H.x0) * hh(i + H.seed, 1) + (H.vx ?? 0) * t, z = H.z0 + (H.z1 - H.z0) * hh(i + H.seed, 2) + (H.vz ?? 0) * t;
    const hp = H.hop ?? 1;
    rab(c, x, hp ? hopY(c.t, i + H.seed, 2.4 + 0.8 * hh(i, 5), 0.11 * hp) : 0, z, { front: H.front, flip: H.flip, eye: H.eye ?? (i % 3 ? "stare" : "calm"), col: RCOL[(i + H.seed) % 6], ear: hp ? 0.4 * hh(i, 6) : 0, tilt: H.tilt ? H.tilt * Math.sin(c.t * 9 + i) : 0, chew: hp ? 0 : chewAt(c.t, i) }, (H.w ?? RW) * (0.85 + 0.3 * hh(i, 7)));
  }
};
/** rabbits looking out of the crates (front view) */
const inCrates = (c: Ctx, n = 14, out = 0) => { CRATES.forEach((p, i) => { if (i >= n || i % 3 === 2) return; rab(c, p[0] + 0.03 * Math.sin(i), p[1] + 0.04, p[2] + 0.02 + out, { front: true, col: RCOL[i % 6], eye: (Math.floor(c.t * 0.8 + i) % 5) ? "calm" : "blink", chew: chewAt(c.t, i) }, 0.36); }); };
const inCratesAll = (c: Ctx, out = 0) => { CRATES.forEach((p, i) => rab(c, p[0] + 0.03 * Math.sin(i), p[1] + 0.04, p[2] + 0.02 + out, { front: true, col: RCOL[i % 6], eye: out > 0.05 ? "stare" : "calm", chew: chewAt(c.t, i) }, 0.36)); };
const sweat = (c: Ctx, p: V3) => { const u = (c.t * 1.4) % 1; card(c, "drop", 200, 300, (pen) => { pen.poly([[100, 30], [150, 190], [100, 260], [50, 190]], "#9ad4f4", 10); pen.ell(85, 170, 12, 22, "#e8f6ff", 0); }, [p[0], p[1] - 0.12 * u, p[2]], 0.08, 0.12); };
/** a coachman's whip: a curling lash from the hand point, cracking every ~0.7 s, with a little crack star */
const whip = (c: Ctx, p: V3, ph: number, side = 1) => {
  const u = ((c.t * 1.4 + ph) % 1 + 1) % 1, k = q(u, 10);
  card(c, `whip${k}${side}`, 600, 600, (pen) => {
    const a = -1.4 + 2.4 * smooth(u * 1.6), pts: P2[] = [];
    for (let i = 0; i <= 14; i++) { const s = i / 14, b = a + 1.4 * s * s * Math.sin(u * 6.28 + s * 2); pts.push([300 + side * 260 * s * Math.cos(b), 520 - 260 * s * Math.sin(b + 1.2) - 120 * s]); }
    pen.stroke(pts.slice(0, 4), 14, "#5a3a20"); pen.stroke(pts.slice(3), 8, "#3a2414");
    if (u > 0.55 && u < 0.7) { const [ex, ey] = pts[14]; for (let j = 0; j < 6; j++) { const aa = j * 1.05; pen.stroke([[ex + 12 * Math.cos(aa), ey + 12 * Math.sin(aa)], [ex + 34 * Math.cos(aa), ey + 34 * Math.sin(aa)]], 4, "#fff6d0"); } }
  }, [p[0] + side * 0.4, p[1] + 0.2, p[2]], 1.2, 1.2);
};
const glow = (c: Ctx, p: V3, w: number) => { const k = q(0.5 + 0.5 * Math.sin(c.t * 9) * Math.sin(c.t * 5.3 + 1), 8); card(c, `glow${k}`, 256, 256, (pen) => { const g = pen.g, gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, `rgba(255,190,90,${0.3 + 0.15 * k})`); gr.addColorStop(1, "rgba(255,150,60,0)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); }, p, w, w, { soft: true, glow: 1.2 } as Partial<Stage["fx"][number]>); };
// carriage horses (Incitatus card, recoloured bay), side view facing right
type HO = { eye?: "calm" | "wide"; trot?: number };
const fxHorse = (o: HO) => (p: Pen) => {
  const g = p.g; g.save(); g.scale(3, 3);
  const COAT = "#8a5232", COAT2 = "#6a3c24", MANE = "#2a1a14", MUZ = "#5a3424", tr = o.trot ?? 0;
  const leg = (hx: number, hy: number, l: [number, number, number, number], col: string) => { const k: P2 = [hx + l[0], hy + l[1]], f: P2 = [hx + l[2], hy + l[3]]; p.stroke([[hx, hy], k, f], 24, col); p.ell(f[0], f[1] + 5, 15, 9, "#2a1e1a", 4); };
  const s = 22 * tr;
  leg(405, 270, [4 - s, 62, 6 - s, 128], COAT2); leg(210, 270, [-4 + s, 62, -8 + s, 128], COAT2);
  p.stroke([[160, 205], [116, 236], [104, 300], [114, 324]], 32, MANE);
  p.ell(300, 232, 148, 64, COAT, 9);
  p.poly([[392, 210], [440, 118], [476, 96], [505, 118], [458, 250]], COAT, 9);
  p.poly([[462, 88], [548, 104], [584, 142], [574, 170], [506, 166], [466, 130]], COAT, 9);
  p.ell(562, 152, 24, 18, MUZ, 5);
  p.poly([[470, 82], [482, 48], [496, 86]], COAT, 7); p.poly([[486, 84], [504, 54], [512, 92]], COAT2, 6);
  for (let i = 0; i < 7; i++) { const t = i / 6; p.ell(454 - 56 * t, 92 + 112 * t, 15, 19, MANE, 5, 0, 360, 30); }
  p.band([[300, 170], [300, 296]], "#2a1a14", 14, 0, "butt"); p.band([[420, 160], [470, 210]], "#2a1a14", 10, 0, "butt");   // harness
  p.ell(518, 116, 11, 12, INK, 0); p.ell(522, 113, 3.5, 3.5, "#ffffff", 0);
  if (o.eye !== "wide") { p.ell(518, 104, 15, 10, COAT, 0, 180, 360); p.stroke([[504, 110], [531, 109]], 4.5, INK); }
  p.stroke([[548, 168], [574, 166]], 4, "#3a2018");
  leg(385, 270, [6 + s, 62, 4 + s, 128], COAT); leg(230, 270, [6 - s, 62, 4 - s, 128], COAT);
  g.restore();
};
const horse = (c: Ctx, x: number, z: number, o: HO = {}, w = 2.0) => { const h = w * 0.8; card(c, `horse${o.eye ?? "c"}${q(o.trot ?? 0, 4)}`, 1800, 1440, fxHorse(o), [x, 0.354 * h + 0.03 * Math.abs(o.trot ?? 0), z], w, h); blob(c.out, x, 0, z, w * 0.5); };

// ---------------- cast ----------------
const NAPO: Outfit = { jacket: "#2a3a72", pants: "#f0ebde", boots: "#1a1414", hat: "bicorne", hatCol: "#1c1a22", buttons: "#e0b040", belt: "#f0ebde", skin: SKINS[1], hair: "#3a2a1e" } as Outfit;
const BERO: Outfit = { jacket: "#2a3a72", pants: "#f0ebde", boots: "#1a1414", hat: "bicorne", hatCol: "#1c1a22", trim: "#e0b040", buttons: "#e0b040", sash: "#c0353a", skin: SKINS[0], moustache: "#5a3a22", build: "stout" } as Outfit;
const HUNT = (v: number): Outfit => ({ jacket: v ? "#3a5a34" : "#4a6a3a", pants: "#d8cca8", boots: "#3a2418", hat: "tricorne", hatCol: "#2a2a24", belt: "#6a4a2a", buttons: "#c8b070", skin: SKINS[v % 4], rifle: true } as Outfit);
const COACH = (v: number): Outfit => ({ jacket: "#9a2a2a", pants: "#efe6d0", boots: "#1a1414", hat: "tophat", buttons: "#e0b040", skin: SKINS[(v + 2) % 4], moustache: v ? "#4a3020" : undefined } as Outfit);
const nap = (c: Ctx, p: V3, fo: FrontOpts & Act = {}, scale = 1, y = 0, shadow = true) => pose(c, 1, NAPO, "nap", p[0], p[2], { mode: "stand", expr: "neutral", look: 0, ...fo }, scale, y, shadow);
const who = (c: Ctx, i: number, o: Outfit, key: string, p: V3, fo: FrontOpts & Act = {}, scale = 1) => pose(c, i, o, key, p[0], p[2], { mode: "stand", expr: "neutral", look: 0, ...fo }, scale);
const P = (x: FrontOpts["prop"]) => x;
const run = (t: number, hz = 3.2) => ({ mode: "march" as const, phase: t * hz });

// ---------------- staging ----------------
const NAPR = (t: number): V3 => [0, 0, -0.4 + 0.55 * (t - 0)];   // hook: he runs at the lens, the wave right behind him
export const STAGE: Record<number, StageFn> = {
  // 1 Napoleon Bonaparte, conqueror of Europe,   (wide: Napoleon runs at the lens, a carpet of bunnies bounding after him)
  1: (c) => { const t = c.t; nap(c, NAPR(t), { ...run(t), expr: "shock", prop: P("handsUp"), lean: 0.06 * Math.sin(t * 10) }); herd(c, { n: 90, seed: 1, x0: -2.6, x1: 2.6, z0: -5.0, z1: -0.9, vz: 0.55, t0: 0, front: true, w: 0.66 }); sweat(c, [NAPR(t)[0] - 0.22, 1.7, NAPR(t)[2] + 0.1]); },
  // 2 is running away from a wave of bunnies.   (low, close: the front row of bunnies bounding at the lens, wide stares)
  2: (c) => { const t0 = T0s(2); herd(c, { n: 40, seed: 7, x0: -1.4, x1: 1.4, z0: -3.4, z1: -0.2, vz: 0.6, t0, front: true, eye: "stare" }); nap(c, [0.25, 0, 3.2 + 0.4 * (c.t - t0)], { ...run(c.t), expr: "shock", prop: P("handsUp") }); },
  // 3 It is July, eighteen oh seven.   (tent, close-up: the treaty, "Tilsit, 7 July 1807", the quill)
  3: (c) => { glow(c, [-0.5, 1.06, -1.6], 0.4); glow(c, [0.7, 1.06, -1.6], 0.4); },
  // 4 He has just signed a peace treaty,   (tent: Napoleon at the table signs with a flourish, smug)
  4: (c) => { const t = c.t; nap(c, NAPT, { expr: t > A(1, "treaty") - 0.1 ? "smug" : "neutral", look: 0.2, prop: P("quill") }); glow(c, [-0.5, 1.06, -1.6], 0.45); glow(c, [0.7, 1.06, -1.6], 0.45); },
  // 5 and he wants to celebrate with a rabbit hunt.   (Napoleon raises a glass, grin)
  5: (c) => { const t = c.t; nap(c, [NAPT[0], 0, NAPT[2]], { expr: t > A(1, "rabbit") - 0.1 ? "grin" : "smile_closed", look: 0.3, prop: P("glass") }); glow(c, [-0.5, 1.06, -1.6], 0.45); glow(c, [0.7, 1.06, -1.6], 0.45); },
  // 6 His chief of staff, Berthier, rounds up   (white flash -> park: Berthier, proud, presents the crate stack)
  6: (c) => { const t = c.t; who(c, 2, BERO, "ber", [1.15, 0, -1.6], { expr: t > A(2, "berthier") - 0.1 ? "smug" : "smile_closed", look: -0.4, prop: P("point") }); inCrates(c); },
  // 7 three thousand rabbits in cages.   (close-up: the sign "3,000 RABBITS" over crates full of noses)
  7: (c) => { inCrates(c); },
  // 8 The cages open.   (close-up: the wire doors swing open; bunnies peer out)
  8: (c) => { inCratesAll(c, 0.14 * smooth((c.t - T0s(8) - 0.45) / 0.5)); },
  // 9 The hunters get ready.   (the hunting line: Napoleon in the middle, hunters with muskets, all pleased)
  9: (c) => { const t = c.t; nap(c, [0.05, 0, 0.0], { expr: "grin", look: -0.1 }); who(c, 3, HUNT(0), "h0", [-0.85, 0, -0.35], { expr: "smile_closed", look: 0.3 }); who(c, 4, HUNT(1), "h1", [0.95, 0, -0.4], { expr: "smile_closed", look: -0.3 }); who(c, 2, BERO, "ber", [1.6, 0, -0.9], { expr: "smug", look: -0.4 }); herd(c, { n: 10, seed: 20, x0: -1.4, x1: 1.4, z0: -2.1, z1: -1.6, t0: T0s(9), front: true, hop: 0, eye: "calm" }); void t; },
  // 10 But these are farm rabbits.   (close: a row of bunnies sit in the grass, chewing, calm)
  10: (c) => { herd(c, { n: 9, seed: 31, x0: -0.7, x1: 0.7, z0: -0.6, z1: 0.2, t0: T0s(10), front: true, hop: 0, eye: "calm" }); },
  // 11 They think Napoleon has brought lunch.   (over the bunnies: Napoleon, puzzled; all the bunnies stare at him)
  11: (c) => { const t = c.t; nap(c, [0.1, 0, -1.2], { expr: t > A(4, "lunch") - 0.2 ? "nervous" : "neutral", look: 0 }); herd(c, { n: 10, seed: 41, x0: -1.25, x1: -0.35, z0: -1.7, z1: 0.0, t0: T0s(11), flip: false, hop: 0, eye: "stare", w: 0.5 }); herd(c, { n: 10, seed: 49, x0: 0.55, x1: 1.45, z0: -1.7, z1: 0.0, t0: T0s(11), flip: true, hop: 0, eye: "stare", w: 0.5 }); if (t > A(4, "lunch") - 0.2) sweat(c, [-0.13, 1.72, -1.1]); },
  // 12 So they charge him.   (low wide: the wave pours across the meadow at him; he gasps)
  12: (c) => { const t = c.t, t0 = T0s(12); nap(c, [0.75, 0, -0.6], { expr: "shock", look: -0.6, prop: P("handsUp") }); herd(c, { n: 60, seed: 51, x0: -6.0, x1: -1.6, z0: -2.0, z1: 0.8, vx: 1.6, t0, eye: "stare", tilt: 0.12, w: 0.55 }); void t; },
  // 13 They climb his boots.   (low close: bunnies scramble up his boots)
  13: (c) => { const t = c.t; nap(c, NAP, { expr: "shock", look: 0, prop: P("handsUp"), lean: 0.05 * Math.sin(t * 12) }); for (let i = 0; i < 6; i++) { const cl = smooth((t - T0s(13) - 0.15 * i) / 0.5); rab(c, (i % 2 ? 0.14 : -0.14) + 0.12 * Math.sin(i * 3), 0.05 + cl * (0.15 + 0.06 * (i % 3)), 0.14 + 0.02 * i, { front: true, col: RCOL[i % 6], eye: "stare", ear: 0.5, tilt: 0.25 * Math.sin(t * 8 + i) }, 0.32); } herd(c, { n: 14, seed: 61, x0: -1.0, x1: 1.0, z0: -0.4, z1: 0.6, t0: T0s(13), front: true, eye: "stare", hop: 0.6 }); },
  // 14 They swarm his coat.   (medium: bunnies all over his coat, one on his hat; hands up)
  14: (c) => { const t = c.t; nap(c, NAP, { expr: "shock", look: 0.2, prop: P("handsUp"), lean: 0.06 * Math.sin(t * 9) }); const spots: [number, number][] = [[-0.16, 0.15], [0.17, 0.2], [-0.12, 0.62], [0.16, 0.78], [-0.05, 1.0], [0.2, 1.08], [-0.2, 1.15]]; spots.forEach(([x, y], i) => rab(c, x + 0.02 * Math.sin(t * 5 + i), y + 0.02 * Math.abs(Math.sin(t * 7 + i)), 0.16 + 0.01 * i, { front: i % 2 === 0, flip: i % 3 === 0, col: RCOL[i % 6], eye: i % 2 ? "happy" : "stare", ear: 0.3, tilt: 0.3 * Math.sin(t * 6 + i) }, 0.3)); rab(c, 0.0, 1.82, 0.02, { front: true, eye: "smug", col: RCOL[3] }, 0.3); herd(c, { n: 18, seed: 71, x0: -1.2, x1: 1.2, z0: -0.5, z1: 0.7, t0: T0s(14), front: true, eye: "stare", hop: 0.8 }); },
  // 15 The coachmen crack their whips.   (two coachmen lash at the swarm; puffs of dust; bunnies ignore it)
  15: (c) => { const t = c.t; who(c, 3, COACH(0), "c0", [-0.5, 0, -0.9], { expr: "stern", look: 0.4, prop: P("point") }); who(c, 4, COACH(1), "c1", [0.6, 0, -1.0], { expr: "stern", look: -0.4, prop: P("point") }); whip(c, [-0.5, 1.2, -0.85], 0, 1); whip(c, [0.6, 1.2, -0.95], 0.45, -1); herd(c, { n: 26, seed: 81, x0: -1.4, x1: 1.4, z0: -0.6, z1: 0.8, t0: T0s(15), front: true, hop: 0, eye: "calm" }); void t; },
  // 16 The rabbits do not care.   (close: one bunny chews, deadpan; a whip cracks behind it, blurred)
  16: (c) => { const t = c.t; rab(c, 0.0, 0, 0.0, { front: true, eye: t > A(7, "do") - 0.1 ? "smug" : "calm", chew: chewAt(t, 0, 2.6), col: RCOL[0] }, 0.48); herd(c, { n: 6, seed: 91, x0: -1.0, x1: 1.0, z0: -1.6, z1: -0.8, t0: T0s(16), front: true, hop: 0 }); whip(c, [0.4, 1.2, -2.4], 0.2, -1); },
  // 17 Napoleon retreats to his carriage.   (he runs for the carriage, hat in hand, the wave on his heels)
  17: (c) => { const t = c.t, t0 = T0s(17), x = 1.6 + 1.3 * (t - t0); nap(c, [Math.min(x, 4.2), 0, -0.2], { ...run(t, 3.6), expr: "shock", prop: P("handsUp") }); herd(c, { n: 40, seed: 101, x0: -1.2, x1: 1.4, z0: -1.0, z1: 0.9, vx: 1.3, t0, eye: "stare", w: 0.5 }); horse(c, CARR[0] + 2.4, CARR[2] + 0.1, { eye: "wide" }); horse(c, CARR[0] + 2.6, CARR[2] - 0.5, {}); },
  // 18 The rabbits split into two groups, and go around the sides.   (from above: two streams flow round both ends of the carriage)
  18: (c) => { const t = c.t, t0 = T0s(18); for (const side of [-1, 1]) for (let i = 0; i < 28; i++) { const s = ((t - t0) * 0.35 + hh(i + 50 * side, 1)) % 1, x = CARR[0] - 3.0 + 6.2 * s, zc = CARR[2] + side * (0.95 + 0.9 * Math.sin(Math.PI * Math.min(1, Math.max(0, (x - CARR[0] + 2.0) / 4.0)))) + 0.4 * (hh(i, 2) - 0.5); rab(c, x, hopY(t, i), zc, { eye: "stare", col: RCOL[i % 6] }, 0.55); } horse(c, CARR[0] + 2.4, CARR[2] + 0.1, { eye: "wide" }); horse(c, CARR[0] + 2.6, CARR[2] - 0.5, {}); },
  // 19 And the greatest general in Europe drives away,   (wide: the carriage lurches off, wheels turning, bunnies bounding after)
  19: (c) => { const t = c.t, dx = driveX(t), tr = Math.sin(t * 12); nap(c, [CARR[0] + dx - 0.05, 0, CARR[2] + 0.1], { mode: "sit", expr: "pained", look: 0.3 }, 0.8, 0.46, false); horse(c, CARR[0] + 2.4 + dx, CARR[2] + 0.1, { eye: "wide", trot: tr }); horse(c, CARR[0] + 2.6 + dx, CARR[2] - 0.5, { trot: -tr }); herd(c, { n: 22, seed: 111, x0: CARR[0] - 3.5, x1: CARR[0] - 1.0, z0: CARR[2] - 0.6, z1: CARR[2] + 1.6, vx: 0.9, t0: T0s(19), eye: "happy" }); },
  // 20 with rabbits still inside his carriage.   (close on the window: Napoleon deadpan, a bunny on each side of him, one on his hat)
  20: (c) => { const t = c.t, dx = driveX(t), bx = CARR[0] + dx, by = 0.012 * Math.sin(t * 18); nap(c, [bx - 0.12, 0, CARR[2] + 0.1], { mode: "sit", expr: "neutral", look: 0 }, 0.8, 0.46 + by, false); rab(c, bx + 0.08, 1.06 + by, CARR[2] + 0.46, { front: true, eye: "happy", chew: chewAt(t, 1), col: RCOL[1] }, 0.3); rab(c, bx + 0.28, 1.06 + by, CARR[2] + 0.46, { front: true, eye: "calm", chew: chewAt(t, 2), col: RCOL[0] }, 0.3); rab(c, bx - 0.12, 1.37 + by, CARR[2] + 0.2, { front: true, eye: "smug", col: RCOL[3] }, 0.26); },
};
void fxPuff; void fxConfetti; void fxBanner; void fxScore; void quad; void tri; void fxWord; void lidAt; void tier; void person; void hills; void fxSay; void fxThink; void fxPlane; void fxX; void fxCal; void fxDoc; void palm; void rng; void rrect; void txt; void TOTAL; void after; void VfxRig; void battle; void forestAir; void featherBurst; void flag; void waveFlags; void word; void banner; void stay; void sayB; void ramp; void puff; void confetti; void beast; void hop; void jolt; void stool; void table2; void plasterTex; void blockTex; void boardsTex; void bearSide; void dogSide; void atN; void clamp01; void fxZ; void M4; void WIRE; void fxNote; void bookcase; void fxHeartFx; void fxSmoke; void fxBoom; void cloudHD; void NOINK; void LS; void sub; void DOOR0; void TREATY;
export type { BearOpts, DogOpts };
