// Places and cast of "The airman who fell 18,000 feet without a parachute" (Nick Alkemade, 1944; 9:16 short, house style).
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
/** RAF night-bomber camouflage: dark green + dark earth blotches, exhaust grime, painted specks */
const camoTex = () => ctex("camoL", 1024, 1024, (g, r) => {
  g.fillStyle = "#4a5636"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 16; i++) { g.fillStyle = "#6a5434"; g.beginPath(); const x = r() * 1024, y = r() * 1024; g.moveTo(x, y); for (let k = 0; k < 7; k++) g.lineTo(x + U2(r, -260, 260), y + U2(r, -160, 160)); g.closePath(); g.fill(); }
  for (let i = 0; i < 60; i++) blot(g, r() * 1024, r() * 1024, U2(r, 40, 200), r() < 0.7 ? "30,28,20" : "210,200,170", U2(r, 0.05, 0.14));
  for (let k = 0; k < 14; k++) { g.fillStyle = "rgba(30,26,20,0.35)"; g.fillRect(0, 70 * k + 30 * r(), 1024, 3); }  // panel lines
  speck(g, r, 1024, 1024, 9000, 0.06);
});
/** matt black underside / charred metal */
const sootTex = (key: string, base: string) => ctex("soot" + key, 512, 512, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 40; i++) blot(g, r() * 512, r() * 512, U2(r, 30, 140), r() < 0.6 ? "10,10,12" : "120,110,100", U2(r, 0.08, 0.2));
  speck(g, r, 512, 512, 4000, 0.07);
});
/** painted snow: soft blue-white drifts, footprint-ish dimples, sparkle specks */
const snowTex = () => ctex("snowL", 1024, 1024, (g, r) => {
  g.fillStyle = "#e9eef5"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 70; i++) blot(g, r() * 1024, r() * 1024, U2(r, 60, 260), r() < 0.6 ? "150,168,205" : "255,255,255", U2(r, 0.08, 0.22));
  for (let i = 0; i < 90; i++) { const x = r() * 1024, y = r() * 1024; g.fillStyle = "rgba(140,158,196,0.25)"; g.beginPath(); g.ellipse(x, y, U2(r, 8, 30), U2(r, 4, 12), r() * 3, 0, 6.3); g.fill(); }
  for (let k = 0; k < 3000; k++) { g.fillStyle = r() < 0.5 ? "rgba(255,255,255,0.7)" : "rgba(120,140,180,0.12)"; g.fillRect(1024 * r(), 1024 * r(), 2, 2); }
});
/** ribbed fuselage interior: green-grey primer, rivet rows, oil grime */
const primerTex = () => ctex("primerL", 1024, 1024, (g, r) => {
  g.fillStyle = "#7c8a6a"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 60; i++) blot(g, r() * 1024, r() * 1024, U2(r, 50, 220), r() < 0.75 ? "40,36,24" : "230,226,200", U2(r, 0.05, 0.16));
  for (let y = 40; y < 1024; y += 128) for (let x = 10; x < 1024; x += 22) { g.fillStyle = "rgba(40,40,30,0.5)"; g.beginPath(); g.arc(x, y, 3, 0, 6.3); g.fill(); }
  speck(g, r, 1024, 1024, 8000, 0.06);
});
/** khaki parachute-pack canvas: weave, stitching, scuffs */
const canvasTex = () => ctex("canvasL", 512, 512, (g, r) => {
  g.fillStyle = "#a8996a"; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 4) { g.fillStyle = `rgba(80,70,40,${U2(r, 0.04, 0.1)})`; g.fillRect(0, y, 512, 2); }
  for (let x = 0; x < 512; x += 4) { g.fillStyle = `rgba(255,250,220,${U2(r, 0.02, 0.06)})`; g.fillRect(x, 0, 2, 512); }
  g.strokeStyle = "rgba(60,50,30,0.5)"; g.setLineDash([10, 8]); g.lineWidth = 3; g.strokeRect(30, 30, 452, 452); g.setLineDash([]);
  for (let i = 0; i < 20; i++) blot(g, r() * 512, r() * 512, U2(r, 30, 120), "60,50,30", U2(r, 0.05, 0.14));
});
const CAMO = () => lam("camoM", () => ({ map: camoTex() }));
const SOOT = (k = "u", base = "#2e2e34") => lam("soot" + k, () => ({ map: sootTex(k, base) }));
const SNOW = () => lam("snowM", () => ({ map: rep(snowTex(), 6, 6) }));

// ---------------- the Lancaster (3D): nose at -z, tail turret at z ~ +0.4, fuselage axis y 0; ~real size ----------------
export const TT: V3 = [0, 0, 0.45];                    // tail turret centre
export const ENG: V3 = [3.7, -0.15, -15.4];            // the starboard inner engine (front of the nacelle)
const zcyl = (r0: number, r1: number, z0: number, z1: number, x = 0, y = 0, seg = 22) =>
  new THREE.CylinderGeometry(r1, r0, z1 - z0, seg).rotateX(Math.PI / 2).translate(x, y, (z0 + z1) / 2); // r0 at z0, r1 at z1
const lancaster = (s: SetBuild) => {
  const { b } = s, Cm = CAMO(), Bk = SOOT();
  b.add(zcyl(1.05, 1.1, -18, -2.2), Cm);
  b.add(zcyl(1.1, 0.6, -2.2, 0.1), Cm);
  b.add(new THREE.SphereGeometry(1.05, 20, 14).scale(1, 1, 1.5).translate(0, 0, -18), Cm);
  b.add(new THREE.SphereGeometry(0.62, 16, 12).translate(0, -0.05, -19.4), lam("glassN", () => ({ color: "#8fa6c2" })));
  b.add(new THREE.SphereGeometry(0.8, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2).scale(0.9, 0.8, 1.9).translate(0, 0.85, -15.2), lam("glassC", () => ({ color: "#9cb2cc" })));
  b.add(new THREE.SphereGeometry(0.5, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2).translate(0, 1.0, -8.5), lam("glassC", () => ({ color: "#9cb2cc" })));
  b.add(boxGeo(V(-1.0, -1.12, -17), V(1.0, -0.9, -3)), Bk);                                       // black belly
  // wings (inner + outer panels), tailplane, twin oval fins
  for (const sx of [-1, 1]) {
    b.add(boxGeo(V(sx > 0 ? 0.9 : -9.5, -0.42, -15.2), V(sx > 0 ? 9.5 : -0.9, -0.08, -10.2)), Cm);
    b.add(boxGeo(V(sx > 0 ? 9.5 : -15.8, -0.36, -14.4), V(sx > 0 ? 15.8 : -9.5, -0.14, -11.2)), Cm);
    b.add(new THREE.SphereGeometry(1.6, 12, 8).scale(0.4, 0.11, 1.0).translate(sx * 15.8, -0.25, -12.8), Cm);
    for (const ex of [3.7, 7.7]) {
      const x = sx * ex;
      b.add(zcyl(0.42, 0.6, -16.6, -12.5, x, -0.15, 16), Cm);
      b.add(new THREE.ConeGeometry(0.28, 0.6, 14).rotateX(-Math.PI / 2).translate(x, -0.15, -16.9), C("#1e1e22"));
      b.add(boxGeo(V(x - 0.62, -0.25, -14.4), V(x - 0.5, -0.05, -13.4)), C("#3a3a3e"));           // exhaust stub
    }
    b.add(boxGeo(V(sx > 0 ? 0.4 : -5.4, 0.08, -2.0), V(sx > 0 ? 5.4 : -0.4, 0.28, -0.2)), Cm);
    b.add(new THREE.SphereGeometry(1, 16, 12).scale(0.16, 1.55, 1.15).translate(sx * 5.4, 0.55, -1.0), Cm);
    // night roundel (blue ring, red spot) on each fuselage side
    const rx = sx * 1.115;
    b.add(new THREE.CircleGeometry(0.55, 24).rotateY(sx * Math.PI / 2).translate(rx, 0.1, -6.5), C("#2a3a7a"));
    b.add(new THREE.CircleGeometry(0.24, 20).rotateY(sx * Math.PI / 2).translate(rx + sx * 0.005, 0.1, -6.5), C("#8a1e22"));
  }
  // propeller discs (no ink): soft spinning blur
  for (const sx of [-1, 1]) for (const ex of [3.7, 7.7]) {
    const m = new THREE.Mesh(new THREE.CircleGeometry(1.7, 32), new THREE.MeshBasicMaterial({ color: "#c8d0e0", transparent: true, opacity: 0.16, depthWrite: false }));
    m.position.set(sx * ex, -0.15, -17.05); m.layers.set(NOINK); s.root.add(m);
  }
  // the tail turret (dynamic group so it can swing round): frame ring, struts, four Brownings pointing aft
  const tg = new THREE.Group(), tb = new Batch(), F = C("#2a2a30");
  tb.add(new THREE.TorusGeometry(0.78, 0.05, 8, 30).rotateX(Math.PI / 2).translate(0, -0.62, 0), F);
  tb.add(new THREE.CylinderGeometry(0.78, 0.7, 0.18, 26).translate(0, -0.72, 0), Cm);
  tb.add(new THREE.TorusGeometry(0.78, 0.04, 8, 30, Math.PI).rotateZ(0).translate(0, -0.62, 0).rotateX(0), F);
  for (const a of [-1.15, -0.35, 0.35, 1.15]) tb.add(new THREE.TorusGeometry(0.8, 0.028, 6, 20, Math.PI).rotateY(Math.PI / 2 + a).translate(0, -0.55, 0), F);
  for (const gx of [-0.62, 0.62]) for (const gy of [-0.18, 0.02]) tb.add(new THREE.CylinderGeometry(0.035, 0.035, 1.4, 8).rotateX(Math.PI / 2).translate(gx, gy, 0.75), C("#1c1c20"));
  for (const gx of [-0.62, 0.62]) tb.add(boxGeo(V(gx - 0.1, -0.3, -0.2), V(gx + 0.1, 0.12, 0.15)), C("#3a3a40"));
  tb.build(tg); tg.position.set(TT[0], TT[1], TT[2]); s.root.add(tg); s.dyn.turret = tg;
};
/** distant cloud deck far below (night palette, no ink) */
const cloudDeck = (s: SetBuild, y: number) => {
  const pal = { lit: "#8796c4", mid: "#55639a", shade: "#323d6c" }, maps = [0, 1, 2, 3].map((k) => cloudHD(k + 7, pal));
  const g = new THREE.Group();
  for (let i = 0; i < 90; i++) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: maps[i % 4], transparent: true, depthWrite: false, fog: false, color: new THREE.Color(0.85, 0.9, 1.05) }));
    const w = 60 + 50 * hh(i, 3);
    m.position.set(-300 + 600 * hh(i, 1), y + 6 * hh(i, 4), -400 + 600 * hh(i, 2)); m.rotation.x = -Math.PI / 2 + 0.25; m.scale.set(w, w / 2, 1);
    m.layers.set(NOINK); g.add(m);
  }
  s.root.add(g); s.dyn.deck = g;
};
const sky = (s: SetBuild) => { lancaster(s); cloudDeck(s, -70); };

// FUSE: the rear fuselage interior around the turret doors (a ribbed tube along z, floor walkway), the parachute
// stowage rack on the starboard wall holding his pack PACK; the turret doors at the far end (z ~ -3).
export const PACK: V3 = [0.62, 1.05, -0.9];
const fuse = (s: SetBuild) => {
  const { b } = s, Pr = lam("primer", () => ({ map: primerTex(), side: THREE.BackSide }));
  b.add(new THREE.CylinderGeometry(1.15, 1.15, 7, 28, 1, true).rotateX(Math.PI / 2).translate(0, 1.1, -0.5), Pr);
  for (let k = 0; k < 13; k++) b.add(new THREE.TorusGeometry(1.12, 0.035, 6, 28).translate(0, 1.1, -3.8 + 0.55 * k), C("#5e6a50"));
  for (const a of [0.6, 1.4, 2.4]) b.add(boxGeo(V(-0.02, -0.02, -4), V(0.02, 0.02, 3)).translate(1.1 * Math.cos(a), 1.1 + 1.1 * Math.sin(a), 0), C("#5e6a50"));
  b.add(boxGeo(V(-0.4, 0.0, -4), V(0.4, 0.12, 3)), W_("walk", "#6a5434"));
  b.add(boxGeo(V(-1.2, -0.2, -4), V(1.2, 0.0, 3)), C("#3a3a30"));
  // turret doors at the far end, open
  b.add(new THREE.CircleGeometry(1.15, 28).translate(0, 1.1, -3.9), C("#2a2e3a"));
  for (const sx of [-1, 1]) b.add(boxGeo(V(sx * 0.05, 0.5, -3.85), V(sx * 0.45, 1.5, -3.8)).rotateY(sx * 0.9).translate(sx * 0.4, 0, -3.5), C("#5e6a50"));
  // the stowage rack and the pack (clip-on chest pack: khaki canvas, straps, red handle)
  const [px, py, pz] = PACK;
  b.add(boxGeo(V(px + 0.2, py - 0.32, pz - 0.38), V(px + 0.26, py + 0.32, pz + 0.38)), C("#4a5040"));
  for (const dz of [-0.3, 0.3]) b.add(boxGeo(V(px - 0.05, py - 0.3, pz + dz - 0.02), V(px + 0.22, py - 0.26, pz + dz + 0.02)), C("#4a5040"));
  const Kh = lam("khaki", () => ({ map: canvasTex() }));
  b.add(boxGeo(V(px - 0.12, py - 0.26, pz - 0.27), V(px + 0.2, py + 0.12, pz + 0.27)), Kh);
  for (const dz of [-0.14, 0.14]) b.add(boxGeo(V(px - 0.13, py - 0.27, pz + dz - 0.025), V(px + 0.21, py + 0.13, pz + dz + 0.025)), C("#6a5a3a"));
  b.add(new THREE.TorusGeometry(0.05, 0.014, 6, 14).rotateY(Math.PI / 2).translate(px - 0.135, py - 0.05, pz + 0.02), C("#c0302a"));
  // other kit: an oxygen bottle, an ammunition track along the wall, a lamp
  b.add(new THREE.CylinderGeometry(0.09, 0.09, 0.6, 12).translate(-0.75, 0.95, -1.4), C("#e0d8a0"));
  for (let k = 0; k < 14; k++) b.add(boxGeo(V(-0.95, 1.55, -3.6 + 0.45 * k), V(-0.85, 1.62, -3.3 + 0.45 * k)), C("#8a7a4a"));
  b.add(new THREE.SphereGeometry(0.06, 10, 8).translate(0, 2.15, -2.2), lam("bulbR", () => ({ color: "#ffd0a0", emissive: "#ff9040", emissiveIntensity: 2 })));
};

// FOREST: a snowy pine wood near Meschede at night (Nick lands at LAND); by day the wreck WRECK lies 40 m east with
// the parachute canister CAN in the snow beside it.
export const LAND: V3 = [0, 0, -1.2], TREE1: V3 = [1.7, 0, -2.6], WRECK: V3 = [40, 0, -2.2], CAN: V3 = [40.2, 0, -0.55];
const pine = (b: Batch, x: number, z: number, H: number, seed: number) => {
  b.add(new THREE.CylinderGeometry(0.05 * H / 4, 0.11 * H / 4, H * 0.32, 7).translate(x, H * 0.16, z), W_("bark", "#5a3a26"));
  for (let k = 0; k < 5; k++) {
    const r = H * (0.3 - 0.05 * k), y = H * (0.28 + 0.15 * k), h = H * 0.3, ry = seed + k;
    b.add(new THREE.ConeGeometry(r, h, 9).rotateY(ry).translate(x, y, z), lam("pn" + ((k + seed) % 3), () => ({ color: ["#2c4a3a", "#365a44", "#25423a"][(k + seed) % 3] })));
    b.add(new THREE.ConeGeometry(r * 0.82, h * 0.42, 9).rotateY(ry).translate(x, y + h * 0.27, z), lam("snowCap", () => ({ color: "#eef2f8" })));
  }
};
const forest = (s: SetBuild) => {
  const { b } = s;
  b.add(plane(-60, 100, -80, 30, 1, 0), SNOW());
  for (let k = 0; k < 70; k++) { // snow drifts
    const x = -50 + 140 * hh(k, 1), z = -60 + 70 * hh(k, 2);
    if ((Math.abs(x) < 5 || Math.abs(x - WRECK[0]) < 6) && z > -7) continue;
    b.add(new THREE.SphereGeometry(1, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2).scale(1.2 + 2 * hh(k, 3), 0.25 + 0.3 * hh(k, 4), 1 + 1.5 * hh(k, 5)).translate(x, 0, z), lam("drift", () => ({ color: "#e4eaf4" })));
  }
  pine(b, TREE1[0], TREE1[2], 6.5, 1); pine(b, -1.4, -4.2, 7.5, 2); pine(b, 2.6, -3.6, 8, 3); pine(b, -3.2, -2.6, 6, 4);
  for (let k = 0; k < 120; k++) {
    const x = -40 + 140 * hh(k, 7), z = -6 - 50 * hh(k, 8);
    if (Math.abs(x - WRECK[0]) < 6 && z > -9) continue;
    pine(b, x, z, 6 + 5 * hh(k, 9), k);
  }
  for (let k = 0; k < 16; k++) pine(b, -8 + 16 * hh(k, 11) + (k % 2 ? 0 : 40), 3 + 6 * hh(k, 12), 6 + 4 * hh(k, 13), k + 300);
  // landing: a body-shaped crater rim in the drift
  // ---- the wreck (by day): the burnt rear fuselage nose-down in the snow, a broken fin, scattered panels
  const [wx, , wz] = WRECK, Ch = SOOT("ch", "#3a3634"), Cm = CAMO();
  const tail = new Batch();
  tail.add(zcyl(1.05, 1.1, -5, -2.2), Ch); tail.add(zcyl(1.1, 0.6, -2.2, 0.1), Cm);
  tail.add(boxGeo(V(-3.8, 0.08, -2.0), V(3.8, 0.28, -0.2)), Cm);
  tail.add(new THREE.SphereGeometry(1, 16, 12).scale(0.16, 1.55, 1.15).translate(3.8, 0.55, -1.0), Ch);
  tail.add(new THREE.TorusGeometry(0.75, 0.05, 8, 26).rotateX(Math.PI / 2).translate(0, -0.6, 0.45), C("#2a2a30"));
  const tm = new THREE.Matrix4().makeRotationY(-0.6).premultiply(new THREE.Matrix4().makeRotationZ(0.12)).premultiply(new THREE.Matrix4().makeTranslation(wx, 0.7, wz));
  const g = new THREE.Group(); tail.build(g); g.applyMatrix4(tm); s.root.add(g);
  for (let k = 0; k < 9; k++) b.add(boxGeo(V(-0.4, 0, -0.25), V(0.4, 0.05, 0.25)).rotateY(hh(k, 1) * 3).rotateZ(0.2 * hh(k, 2)).translate(wx - 3 + 6 * hh(k, 3), 0.03, wz + 1 - 3 * hh(k, 4)), k % 2 ? Ch : Cm);
  b.add(new THREE.CircleGeometry(3.2, 24).rotateX(-Math.PI / 2).translate(wx, 0.01, wz), lam("scorch", () => ({ color: "#4a4440", transparent: true, opacity: 0.55 })));
  // the parachute stowage canister lying open in the snow: tin drum, lid off, the red ripcord handle and cable inside
  const [cx, , cz] = CAN;
  b.add(new THREE.CylinderGeometry(0.2, 0.2, 0.55, 20, 1, true).rotateZ(Math.PI / 2).rotateY(0.4).translate(cx, 0.2, cz), lam("tinD", () => ({ map: grainTex("tinD", "#6a6e68"), side: THREE.DoubleSide })));
  b.add(new THREE.CircleGeometry(0.2, 20).rotateY(Math.PI / 2 + 0.4).translate(cx - 0.25, 0.2, cz + 0.11), C("#2a2a2a"));
  b.add(new THREE.CylinderGeometry(0.22, 0.22, 0.04, 20).rotateZ(Math.PI / 2 - 0.5).translate(cx + 0.55, 0.12, cz + 0.2), C("#7a7c76"));
  b.add(new THREE.TorusGeometry(0.075, 0.018, 8, 18).rotateY(0.4).rotateX(-0.3).translate(cx - 0.22, 0.24, cz + 0.12), C("#c8c8cc"));
  b.add(beamBetween(V(cx - 0.18, 0.2, cz + 0.1), V(cx + 0.05, 0.18, cz + 0.02), 0.01, 5), C("#b0b0b4"));
};

// OFFICE: Dulag Luft / Gestapo interrogation room: tired green-grey plaster, a desk DESK with a lamp, a wall map,
// Nick's chair CHAIR; the certificate CERT lies on the desk.
export const CHAIR: V3 = [0.05, 0, -1.35], DESK: V3 = [-1.35, 0, -0.95], CERT: V3 = [-1.25, 0.785, -0.8], G1: V3 = [-0.85, 0, -1.75], G2: V3 = [0.95, 0, -1.65];
const office = (s: SetBuild) => {
  const { b } = s;
  room2(b, { key: "off", paper: ["#8e9070", "#86886a", "#7c7e60"], wood: "#4a3a26", trim: "#6a5a3a", floor: ["#7a5a3a", "#6e5034", "#86643e", "#62482e"],
    art: [] } as Parameters<typeof room2>[1], -3, 4.2, 3.8, [], [1.0, 3.2]);
  grime(b, -4.2, 4.2, -2.69, 3.8);
  b.add(boxGeo(V(-2.2, 1.3, -2.68), V(-0.6, 2.4, -2.64)), lam("map", () => ({ map: mapTex() })));
  b.add(boxGeo(V(1.5, 0, -2.6), V(2.3, 1.4, -2.0)), W_("cab", "#5a5a4a"));
  for (let k = 0; k < 3; k++) b.add(boxGeo(V(1.55, 0.25 + 0.42 * k, -2.0), V(2.25, 0.27 + 0.42 * k, -1.98)), C("#3a3a30"));
  const [dx, , dz] = DESK;
  plankTable(b, dx, dz, 1.6, 0.9, 0.78);
  b.add(boxGeo(V(dx + 0.3, 0.78, dz - 0.35), V(dx + 0.62, 0.92, dz - 0.05)), C("#3a2a1a"));
  b.add(beamBetween(V(dx - 0.55, 0.78, dz - 0.3), V(dx - 0.5, 1.25, dz - 0.25), 0.015, 6), C("#2a2a2a"));
  b.add(new THREE.ConeGeometry(0.14, 0.14, 14, 1, true).translate(dx - 0.5, 1.25, dz - 0.2), lam("shade", () => ({ color: "#3a4a3a", side: THREE.DoubleSide })));
  b.add(new THREE.SphereGeometry(0.05, 10, 8).translate(dx - 0.5, 1.19, dz - 0.2), lam("bulb", () => ({ color: "#fff0c0", emissive: "#ffc060", emissiveIntensity: 2.5 })));
  // the certificate on the desk (painted paper) + a pen
  b.add(new THREE.PlaneGeometry(0.42, 0.3).rotateX(-Math.PI / 2).rotateY(0.12).translate(CERT[0], CERT[1], CERT[2]), lam("cert", () => ({ map: certTex() })));
  b.add(beamBetween(V(CERT[0] + 0.25, 0.79, CERT[2] - 0.05), V(CERT[0] + 0.33, 0.79, CERT[2] + 0.1), 0.008, 6), C("#1a1a1a"));
  chair(b, CHAIR[0], CHAIR[2] - 0.05, 0, "#4a2a18", "#5a4a3a");
  b.add(new THREE.PlaneGeometry(10, 10).rotateX(Math.PI / 2).translate(0, 3.8, 1.5), W_("ceilO", "#5a5440"));
};
const mapTex = () => ctex("mapO", 512, 340, (g, r) => {
  g.fillStyle = "#d8cca0"; g.fillRect(0, 0, 512, 340);
  g.fillStyle = "#a8c0b8"; g.fillRect(0, 0, 512, 90);
  g.strokeStyle = "rgba(80,60,40,0.6)"; g.lineWidth = 2; for (let k = 0; k < 9; k++) { g.beginPath(); g.moveTo(0, 40 * k); g.lineTo(512, 40 * k + 20); g.stroke(); }
  for (let k = 0; k < 12; k++) { g.fillStyle = "#b03030"; g.beginPath(); g.arc(80 + 360 * r(), 120 + 180 * r(), 5, 0, 6.3); g.fill(); }
  g.strokeStyle = "#3a2a1a"; g.lineWidth = 10; g.strokeRect(0, 0, 512, 340);
});
/** the certificate (as signed at Dulag Luft, 25 April 1944): typed lines, signatures, a stamp */
const certTex = () => ctex("certL", 840, 600, (g) => drawCert(g));
const drawCert = (g: CanvasRenderingContext2D) => {
  g.fillStyle = "#f2ead6"; g.fillRect(0, 0, 840, 600);
  g.strokeStyle = "#5a4a30"; g.lineWidth = 8; g.strokeRect(14, 14, 812, 572);
  g.fillStyle = "#2a2018"; g.textAlign = "center";
  g.font = "bold 46px Georgia, serif"; g.fillText("CERTIFICATE", 420, 90);
  g.font = "26px Georgia, serif";
  const L = ["It has been corroborated that the", "claim of Sgt. Alkemade is true: he made", "a descent from 18,000 feet", "WITHOUT A PARACHUTE", "and landed in snow among fir trees."];
  L.forEach((s, i) => { g.font = i === 3 ? "bold 34px Georgia, serif" : i === 2 ? "bold 30px Georgia, serif" : "26px Georgia, serif"; g.fillText(s, 420, 160 + 58 * i); });
  g.strokeStyle = "#1a2a5a"; g.lineWidth = 3;
  for (const x0 of [110, 360, 610]) { g.beginPath(); g.moveTo(x0, 520); for (let k = 0; k < 10; k++) g.lineTo(x0 + 14 * k, 520 - 18 * Math.sin(k * 1.7) - 6 * k % 9); g.stroke(); g.fillStyle = "#3a3020"; g.fillRect(x0 - 10, 535, 150, 2); }
  g.font = "20px Georgia, serif"; g.fillStyle = "#3a3020"; g.fillText("25 / 4 / 44", 720, 470);
  g.strokeStyle = "rgba(170,40,40,0.7)"; g.lineWidth = 5; g.beginPath(); g.arc(720, 400, 40, 0, 6.3); g.stroke();
};
export const BUILD: Record<SetId, (s: SetBuild) => void> = { sky, fuse, forest, office };

// ---------------- dynamic objects per shot ----------------
const T0s = (id: number) => SHOTS[id - 1].a / FPS;
export const POSE: Partial<Record<SetId, (s: SetBuild, t: number, id: number) => void>> = {
  sky: (s, t, id) => {
    const tg = s.dyn.turret, deck = s.dyn.deck;
    // the turret swings to the beam (90 deg) when he rolls out
    const sw = id === 11 ? smooth((t - T0s(11)) / 0.22) : id === 1 || id === 2 || id === 3 || id === 12 ? 1 : 0;
    tg.rotation.y = sw * Math.PI / 2;
    // the cloud deck streams by (the bomber flies toward -z) and rises while he falls
    deck.position.set(0, id === 12 ? 6 * (t - T0s(12)) : 0, 9 * t % 600);
  },
};

// ---------------- 2D cards ----------------
/** a fire: ink-rimmed orange flame tongues, yellow inside, white core; 300 x 400, base at the bottom; k = flicker phase */
const fxFire = (k: number) => (p: Pen) => {
  const tongues = [[150, 1.0], [95, 0.7], [205, 0.75], [60, 0.45], [240, 0.5]] as const;
  for (const pass of [0, 1, 2]) for (let i = 0; i < tongues.length; i++) {
    const [x, hgt] = tongues[i], w = [62, 44, 26][pass], f = 1 + 0.18 * Math.sin(k * 6.283 + i * 1.7) + 0.08 * Math.sin(k * 12.57 + i);
    const h = 330 * hgt * f * [1, 0.7, 0.42][pass], sway = 18 * Math.sin(k * 6.283 + i * 2.3);
    const pts: P2[] = [[x - w, 395], [x - w * 0.8, 395 - h * 0.45], [x + sway, 395 - h], [x + w * 0.8, 395 - h * 0.4], [x + w, 395]];
    p.poly(pts, ["#ff7a1f", "#ffc43a", "#fff6c8"][pass], pass ? 0 : 8);
  }
};
const fire = (c: Ctx, pos: V3, w: number, ph = 0, rate = 1.6) => { const k = q(((c.t * rate + ph) % 1 + 1) % 1, 10); card(c, `fire${k}`, 300, 400, fxFire(k), [pos[0], pos[1] + w * 0.6, pos[2]], w, w * 1.333, { glow: 2.2 } as Partial<Stage["fx"][number]>); };
const glowO = (c: Ctx, p: V3, w: number, a = 1) => { const k = q(0.5 + 0.5 * Math.sin(c.t * 9) * Math.sin(c.t * 5.3 + 1), 8); card(c, `glowO${k}${q(a, 4)}`, 256, 256, (pen) => { const g = pen.g, gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, `rgba(255,150,60,${(0.35 + 0.15 * k) * a})`); gr.addColorStop(1, "rgba(255,110,40,0)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); }, p, w, w, { soft: true, glow: 1.4 } as Partial<Stage["fx"][number]>); };
/** dark smoke trail: puffs streaming back (+z) from a burning point */
const smokeTrail = (c: Ctx, p: V3, n = 6, len = 14, size = 2.4) => {
  for (let i = 0; i < n; i++) { const u = ((c.t * 0.9 + i / n) % 1 + 1) % 1, k = q(u, 12); card(c, `smk${k}`, 300, 300, (pen) => fxSmoke(pen, k, [70, 66, 74]), [p[0] + 0.6 * Math.sin(i * 2.1), p[1] + 0.8 * u, p[2] + len * u], size * (0.6 + u), size * (0.6 + u), { soft: true }); }
};
/** a Ju 88 night fighter, head-on three-quarter, dark grey, guns flashing; 900 x 420 */
const fxJu88 = (flash: number) => (p: Pen) => {
  const G = "#4a4e58", G2 = "#3a3e48";
  p.poly([[40, 200], [430, 180], [860, 200], [860, 214], [430, 226], [40, 214]], G, 8);           // wings
  for (const x of [270, 600]) { p.ell(x, 214, 54, 46, G2, 8); p.ell(x, 214, 70, 70, "rgba(200,210,230,0.18)", 0); p.ell(x, 214, 16, 16, "#1a1a20", 4); }
  p.ell(435, 216, 66, 60, G, 8);                                                                    // fuselage, head-on
  p.ell(435, 196, 44, 34, "#8ea4c0", 6); for (const dx of [-20, 0, 20]) p.stroke([[435 + dx, 166], [435 + dx * 1.2, 226]], 3, INK);
  p.poly([[420, 160], [450, 160], [440, 70], [430, 70]], G2, 6);                                    // fin edge-on
  p.poly([[300, 130], [570, 130], [570, 142], [300, 142]], G2, 5);                                  // tailplane
  for (const x of [120, 760]) { p.poly([[x - 26, 196], [x + 26, 196], [x + 26, 214], [x - 26, 214]], "#f2f2f2", 3); p.poly([[x - 8, 190], [x + 8, 190], [x + 8, 220], [x - 8, 220]], "#1a1a1a", 0); }
  if (flash > 0) for (const [x, y] of [[420, 262], [452, 262]] as P2[]) { fxBurstAt(p, x, y, 40 * flash); }
};
const fxBurstAt = (p: Pen, x: number, y: number, r: number) => {
  const pts: P2[] = []; for (let i = 0; i < 16; i++) { const a = (i / 16) * 6.283, rr = i % 2 ? r * 0.45 : r; pts.push([x + rr * Math.cos(a), y + rr * Math.sin(a)]); }
  p.poly(pts, "#ffe27a", 4); p.ell(x, y, r * 0.3, r * 0.3, "#fffbe8", 0);
};
/** tracer streaks: dashes along a line, 1000 x 200 */
const fxTracer = (k: number) => (p: Pen) => { for (let i = 0; i < 4; i++) { const x = ((k + i / 4) % 1) * 1000; p.stroke([[x, 100], [Math.min(1000, x + 120), 100]], 10, "#ffcf5a"); p.stroke([[x + 20, 100], [Math.min(1000, x + 100), 100]], 4, "#fffbe8"); } };
/** falling snow flakes over the frame, 600 x 1000 */
const fxSnowfall = (k: number) => (p: Pen) => { for (let i = 0; i < 70; i++) { const x = 600 * rnd2(i, 1) + 20 * Math.sin(k * 6.28 + i), y = (1000 * rnd2(i, 2) + 1000 * k) % 1000, r = 3 + 4 * rnd2(i, 3); p.ell(x, y, r, r, "rgba(255,255,255,0.85)", 0); } };
/** a cigarette with a glowing tip, 300 x 80 */
const fxCig = (p: Pen) => { p.poly([[20, 30], [250, 26], [252, 52], [22, 56]], "#fbf8f0", 5); p.poly([[20, 30], [80, 29], [82, 55], [22, 56]], "#e0a050", 0); p.ell(262, 40, 16, 16, "#ff6a20", 4); p.ell(264, 38, 7, 7, "#ffd27a", 0); };
/** the certificate held up (paper + two plum hands at its edges), 840 x 600 */
const fxCertHeld = (p: Pen) => { drawCert(p.g); p.g.strokeStyle = INK; p.g.lineWidth = 10; p.g.strokeRect(5, 5, 830, 590); p.ell(30, 330, 46, 46, "#2a1838", 0); p.ell(810, 330, 46, 46, "#2a1838", 0); };
const rnd2 = (k: number, s: number) => { const x = Math.sin(k * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); };
const snowfall = (c: Ctx, p: V3, w: number, rate = 0.12) => { const k = q(((c.t * rate) % 1 + 1) % 1, 40); card(c, `snf${k}`, 600, 1000, fxSnowfall(k), p, w, w * 1.667, { soft: true }); };
const snowPuff = (c: Ctx, at0: number, p: V3, size = 1.2, life = 0.8) => { const u = (c.t - at0) / life; if (u < 0 || u >= 1) return; const k = q(u, 16); card(c, `puff${k}`, 300, 300, (pen) => fxPuff(pen, k), [p[0], p[1] + 0.3 * u * size, p[2]], size * (0.7 + 0.6 * u), size * (0.7 + 0.6 * u)); };
const sweat = (c: Ctx, p: V3) => { const u = (c.t * 1.4) % 1; card(c, "drop", 200, 300, (pen) => { pen.poly([[100, 30], [150, 190], [100, 260], [50, 190]], "#9ad4f4", 10); pen.ell(85, 170, 12, 22, "#e8f6ff", 0); }, [p[0], p[1] - 0.12 * u, p[2]], 0.08, 0.12); };
const moon = (c: Ctx, p: V3, w: number) => { card(c, "moonL", 256, 256, (pen) => { const g = pen.g, gr = g.createRadialGradient(128, 128, 30, 128, 128, 128); gr.addColorStop(0, "rgba(240,244,255,1)"); gr.addColorStop(0.42, "rgba(230,236,255,0.95)"); gr.addColorStop(0.5, "rgba(170,190,240,0.25)"); gr.addColorStop(1, "rgba(120,150,220,0)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); }, p, w, w, { soft: true, glow: 1.3 } as Partial<Stage["fx"][number]>); };
const smokeUp = (c: Ctx, p: V3, size = 0.25) => { for (let i = 0; i < 3; i++) { const u = ((c.t * 0.45 + i / 3) % 1 + 1) % 1, k = q(u, 12); card(c, `smkL${k}`, 300, 300, (pen) => fxSmoke(pen, k, [215, 212, 222]), [p[0] + 0.06 * Math.sin(u * 5 + i), p[1] + 0.5 * u, p[2]], size * (0.5 + u), size * (0.5 + u), { soft: true }); } };

// ---------------- cast ----------------
const NICK: Outfit = { jacket: "#56627c", pants: "#56627c", boots: "#2a2420", hat: "flyer", hatCol: "#6a4428", belt: "#3a3a40", buttons: "#c8b070", skin: SKINS[0] } as Outfit;
const GEST = (v: number): Outfit => ({ jacket: "#2a2628", pants: "#2e2a2c", boots: "#141414", hat: "fedora", hatCol: v ? "#3a3436" : "#2e2a30", belt: "#141414", skin: SKINS[v ? 1 : 2], build: v ? "stout" : undefined, moustache: v ? "#3a2a1a" : undefined } as Outfit);
const OFFR: Outfit = { jacket: "#6a7068", pants: "#5e645c", boots: "#1a1a1a", hat: "peaked", hatCol: "#6a7068", belt: "#2a2a2a", buttons: "#c8c8c8", skin: SKINS[1] } as Outfit;
const nick = (c: Ctx, p: V3, fo: FrontOpts & Act = {}, scale = 1, y = 0, shadow = true) => pose(c, 1, NICK, "nick", p[0], p[2], { mode: "stand", expr: "neutral", look: 0, ...fo }, scale, y, shadow);
/** Nick tumbling in free fall: fall pose, spinning slowly */
const faller = (c: Ctx, p: V3, expr: FrontOpts["expr"], spin: number, scale = 1) => {
  const pl = person(c.cam, { i: 1, o: NICK, okey: "nick" } as Who, p[0], p[1], p[2], { side: false, mirror: false }, { mode: "fall", expr, look: 0, blink: lidAt(c.t, 1) }, {}, scale);
  pl.roll = spin; c.out.places.push(pl);
};
const who = (c: Ctx, i: number, o: Outfit, key: string, p: V3, fo: FrontOpts & Act = {}, scale = 1) => pose(c, i, o, key, p[0], p[2], { mode: "stand", expr: "neutral", look: 0, ...fo }, scale);
const P = (x: FrontOpts["prop"]) => x;
const laughHop = (t: number, i: number) => 0.03 * Math.abs(Math.sin(t * 11 + i));

// ---------------- staging ----------------
const TS = TT; // tail turret centre (Nick sits in it; card bottom ~0.85 m below the ring)
const inTurret = (c: Ctx, fo: FrontOpts & Act) => nick(c, [TS[0], 0, TS[2] - 0.05], { mode: "sit", ...fo }, 0.74, -0.98, false);
const ENGF: V3 = [ENG[0], ENG[1] + 0.35, ENG[2] + 1.6];
export const STAGE: Record<number, StageFn> = {
  // 1 A British tail gunner jumped out of a burning bomber...   (the burning Lancaster from behind-below; Nick tumbling toward us)
  1: (c) => { const t = c.t, y = -2.9 - 0.4 * t;
    faller(c, [2.35 + 0.05 * t, y, 6.6], "shock", -0.22 + 0.16 * t, 1.0);
    fire(c, ENGF, 2.4, 0); fire(c, [ENGF[0] + 0.8, ENGF[1], ENGF[2] + 1.5], 1.8, 0.4); glowO(c, [ENG[0], 0.4, ENG[2] + 1.8], 7);
    fire(c, [0.3, 0.6, -3.5], 1.5, 0.2); glowO(c, [0.2, 0.6, -3.2], 4, 0.8);
    smokeTrail(c, [ENGF[0], ENGF[1] + 1.2, ENGF[2] + 1], 7, 18, 3); moon(c, [-40, 60, -160], 22); },
  // 2 ...at eighteen thousand feet.   (wide from far below-side: the tiny figure under the burning bomber, the deck far below)
  2: (c) => { const t = c.t - T0(2), y = -6 - 3 * t;
    faller(c, [2.4, y, 5], "shock", 0.8 + 1.3 * t, 1.6);
    fire(c, ENGF, 3, 0); glowO(c, [ENG[0], 0.4, ENG[2] + 1.8], 9); fire(c, [0.3, 0.6, -3.5], 2, 0.2);
    smokeTrail(c, [ENGF[0], ENGF[1] + 1.2, ENGF[2] + 1], 8, 26, 4); moon(c, [-60, 50, -200], 26); },
  // 3 Without a parachute.   (Nick falling, close; deadpan; he pats for a pack that is not there)
  3: (c) => { const t = c.t - T0(3);
    faller(c, [0, -20 - 0.05 * t, 0], t > 0.5 ? "dazed" : "shock", 0.18 * Math.sin(t * 1.6), 1);
    moon(c, [-30, 40, -120], 16); },
  // 4 Germany, 1944. Nick Alkemade was twenty-one.   (the tail turret from behind: Nick inside, calm, guns)
  4: (c) => { inTurret(c, { expr: "neutral", look: 0.2 }); moon(c, [-40, 50, 160], 24); },
  // 5 ...Nick Alkemade was twenty-one.   (closer: Nick content, chewing)
  5: (c) => { const t = c.t; inTurret(c, { expr: Math.floor(t * 2.2) % 3 === 0 ? "smile_closed" : "smile", look: -0.2 }); moon(c, [-40, 50, 160], 24); },
  // 6 A night fighter had set...   (the Ju 88 behind them, guns flashing, tracer)
  6: (c) => { const t = c.t, fl = Math.floor(t * 12) % 2 && t > lineStart(2) + 0.3 ? 1 : 0;
    card(c, `ju88${fl}`, 900, 420, fxJu88(fl), [3, 1.5, 34], 9, 4.2);
    if (fl || t > lineStart(2) + 0.3) { const k = q((t * 2.2) % 1, 10); card(c, `trc${k}`, 1000, 200, fxTracer(k), [1.5, 0.9, 24], 14, 2.8, { yaw: Math.PI / 2 - 0.3, rot: -0.04 }); }
    moon(c, [-60, 40, 200], 28); },
  // 7 ...his Lancaster on fire.   (the starboard inner engine bursts into flame)
  7: (c) => { const t = c.t, t0 = A(2, "fire") - 0.1, g = smooth((t - t0) / 0.5);
    if (t > t0 - 0.2) { fire(c, ENGF, 0.6 + 2.2 * g, 0); glowO(c, [ENG[0], 0.3, ENG[2] + 1.6], 2 + 6 * g); }
    if (t > t0) smokeTrail(c, [ENGF[0], ENGF[1] + 0.8, ENGF[2] + 1], 6, 14, 2.4);
    const u = (t - t0) / 0.6; if (u > 0 && u < 1) { const k = q(u, 16); card(c, `boom${k}`, 800, 800, (pen) => fxBoom(pen, k), [ENGF[0], ENGF[1] + 0.4, ENGF[2]], 3.2, 3.2); } },
  // 8 His parachute was stored behind him.   (close-up: the pack on its rack, a red glow growing)
  8: (c) => { glowO(c, [PACK[0] - 0.6, 0.6, -3.2], 2.2, 0.7); },
  // 9 It was already burning.   (closer: the pack in flames)
  9: (c) => { const t = c.t, g = smooth((t - T0(9)) / 0.35);
    fire(c, [PACK[0] - 0.16, PACK[1] - 0.22, PACK[2] + 0.06], 0.1 + 0.08 * g, 0, 2.2); fire(c, [PACK[0] - 0.15, PACK[1] - 0.24, PACK[2] - 0.14], 0.1 * g, 0.5, 2.2); glowO(c, [PACK[0] - 0.25, PACK[1], PACK[2]], 0.7, 0.6); smokeUp(c, [PACK[0] - 0.15, PACK[1] + 0.25, PACK[2]], 0.3); },
  // 10 So he picked the quick death,   (Nick in the turret, orange glow behind, deadpan; a slow nod)
  10: (c) => { const t = c.t; inTurret(c, { expr: t > A(4, "quick") ? "stern" : "nervous", look: 0, headTilt: 0.05 * Math.sin(t * 3) }); glowO(c, [0, 0.2, -1.2], 2.6); fire(c, [0.2, -0.2, -1.6], 0.9, 0.3); sweat(c, [0.25, 0.25, 0.6]); moon(c, [-40, 50, 160], 24); },
  // 11 ...and rolled out backwards...   (the turret swings to the beam; he tips out backwards and tumbles away)
  11: (c) => { const t = c.t, t0 = T0(11) + 0.2, u = Math.max(0, t - t0);
    if (u <= 0) inTurret(c, { expr: "stern", look: 0 });
    else faller(c, [TS[0] + 0.9 + 1.2 * u, -0.6 - 1.2 * u - 3 * u * u, TS[2] + 0.2], "dazed", -1.4 * u - 0.4, 0.62);
    glowO(c, [0, 0.2, -1.4], 3); fire(c, [0.25, -0.1, -1.7], 1.0, 0.3); moon(c, [60, 40, 120], 22); },
  // 12 ...into the dark.   (from above: he falls away into the dark, spinning, getting smaller)
  12: (c) => { const t = c.t - T0(12); faller(c, [0, -30 - 2.2 * t - 1.2 * t * t, 0], "dazed", 0.7 * t, 1); },
  // 13 Pine branches slowed him down.   (white flash: night pine wood; he crashes down through the branches)
  13: (c) => { const t = c.t - T0(13), y = Math.max(1.2, 6.5 - 3.4 * t);
    faller(c, [0.45, y, -1.3], "shock", 0.25 * Math.sin(t * 7), 1);
    for (const [y0, k] of [[5.2, 0], [4.0, 1], [2.8, 2]] as [number, number][]) { const ta = T0(13) + (6.5 - y0) / 3.4; snowPuff(c, ta, [0.55 + 0.3 * (k % 2 ? 1 : -1), y0 - 0.2, -1.2], 1.0, 0.7); }
    snowfall(c, [0.3, 2.6, 0], 3.2); },
  // 14 Eighteen inches of snow did the rest.   (he punches into the deep snow up to his chest; a big puff; dazed)
  14: (c) => { const t = c.t, t0 = T0(14) + 0.12, u = clamp01((t - T0(14)) / 0.12);
    if (t < t0) faller(c, [LAND[0], 1.2 - 1.2 * u, LAND[2]], "shock", 0.1, 1);
    else nick(c, LAND, { expr: "dazed", look: 0, dy: -0.95 - 0.1 * jolt(t, t0, 1) }, 1, 0, false);
    snowPuff(c, t0, [LAND[0], 0.1, LAND[2] + 0.25], 1.6, 0.9); snowPuff(c, t0 + 0.08, [LAND[0] - 0.4, 0.05, LAND[2] + 0.3], 1.0, 0.8); snowfall(c, [0, 1.0, 0.2], 2.2); },
  // 15 Three hours later, he woke up,   (still stuck in the snow, snow on his helmet, eyes shut, then open)
  15: (c) => { const t = c.t, woke = t > A(6, "woke") - 0.1;
    nick(c, LAND, { expr: woke ? "dazed" : "neutral", look: 0, blink: woke ? lidAt(t, 1) : 1, dy: -1.05 }, 1, 0, false);
    snowfall(c, [0, 1.0, 0], 2.4); },
  // 16 ...and lit a cigarette.   (sitting in the snow by the pine, smoking, content; a curl of smoke)
  16: (c) => { const t = c.t, lit = t > A(6, "cigarette") - 0.1;
    nick(c, SIT, { mode: "sit", expr: lit ? "relief" : "neutral", look: 0.1, headTilt: -0.04 }, 1, -0.1, false);
    card(c, "cig", 300, 80, fxCig, CIG, 0.16, 0.043, { rot: -0.15 });
    if (lit) smokeUp(c, [CIG[0] + 0.08, CIG[1] + 0.05, CIG[2]], 0.18);
    else card(c, `lighter${q((t * 2) % 1, 10)}`, 300, 400, fxFire(q((t * 2) % 1, 10)), [CIG[0] + 0.1, CIG[1] + 0.03, CIG[2] + 0.02], 0.05, 0.067, { glow: 2 } as Partial<Stage["fx"][number]>);
    snowfall(c, [0.3, 1.0, -1.0], 2.2, 0.08); },
  // 17 The Gestapo laughed,   (the interrogation room: two Gestapo men laughing, Nick on the chair)
  17: (c) => { const t = c.t;
    nick(c, CHAIR, { mode: "sit", expr: "neutral", look: 0 }, 1, 0.02);
    who(c, 3, GEST(0), "g0", G1, { expr: t > A(7, "laughed") - 0.1 ? "laugh" : "smug", look: 0.5, dy: laughHop(t, 0) });
    who(c, 4, GEST(1), "g1", G2, { expr: t > A(7, "laughed") ? "laugh" : "smug", look: -0.5, dy: laughHop(t, 1) }, 1.03); },
  // 18 ...and accused him of hiding his parachute.   (one points at Nick; Nick shrugs)
  18: (c) => { const t = c.t;
    nick(c, CHAIR, { mode: "sit", expr: t > A(7, "hiding") ? "innocent" : "neutral", look: -0.3, prop: t > A(7, "hiding") ? P("shrug") : null }, 1, 0.02);
    who(c, 4, GEST(1), "g1", [G2[0] - 0.2, 0, G2[2] + 0.2], { expr: "stern", look: -0.6, prop: P("point") }, 1.03); },
  // 19 Then they found his ripcord in the wreck,   (the wreck in the snow by day; an officer stoops, stunned)
  19: (c) => { const t = c.t; who(c, 5, OFFR, "off", [CAN[0] + 0.7, 0, CAN[2] - 0.3], { expr: t > A(8, "ripcord") ? "shock" : "neutral", look: -0.6 }); smokeUp(c, [WRECK[0] + 0.5, 1.2, WRECK[2]], 1.2); },
  // 20 ...still in its box.   (close-up: the open canister, the handle and cable still inside)
  20: (c) => { const t = c.t; const u = ((t * 1.1) % 1 + 1) % 1; if (u < 0.5) { const k = Math.sin(Math.PI * u / 0.5); card(c, `spk${q(k, 6)}`, 200, 200, (pen) => { const g = pen.g; g.fillStyle = "#fffbe8"; g.beginPath(); g.moveTo(100, 10); g.lineTo(115, 85); g.lineTo(190, 100); g.lineTo(115, 115); g.lineTo(100, 190); g.lineTo(85, 115); g.lineTo(10, 100); g.lineTo(85, 85); g.closePath(); g.fill(); }, [CAN[0] - 0.24, 0.3, CAN[2] + 0.16], 0.07 * k, 0.07 * k, { soft: true, glow: 1.4 } as Partial<Stage["fx"][number]>); } },
  // 21 So he got a certificate,   (Nick stands holding up the certificate; the Gestapo men behind, glum)
  21: (c) => { nick(c, CHAIR, { mode: "sit", expr: "neutral", look: 0 }, 1, 0.02); card(c, "certH", 840, 600, fxCertHeld, [CHAIR[0], 0.6, CHAIR[2] + 0.14], 0.5, 0.357);
    who(c, 3, GEST(0), "g0", G1, { expr: "sad", look: 0.4 }); who(c, 4, GEST(1), "g1", G2, { expr: "dazed", look: -0.4 }, 1.03); },
  // 22 confirming that yes, he really did fall   (close-up: the certificate on the desk)
  22: () => {},
  // 23 ...he really did fall eighteen thousand feet   (the two Gestapo men exchange a glum look)
  23: (c) => { const t = c.t; who(c, 3, GEST(0), "g0", [-0.45, 0, -1.75], { expr: "sad", look: 0.6 }); who(c, 4, GEST(1), "g1", [0.55, 0, -1.7], { expr: t > A(9, "fall") ? "dazed" : "sad", look: -0.6 }, 1.03); },
  // 24 ...without a parachute.   (Nick alone with the certificate, slow smug blink; end)
  24: (c) => { const t = c.t; nick(c, CHAIR, { mode: "sit", expr: t > A(9, "parachute") - 0.2 ? "smug" : "neutral", look: 0, blink: lidAt(t, 1) }, 1, 0.02); card(c, "certH", 840, 600, fxCertHeld, [CHAIR[0], 0.6, CHAIR[2] + 0.14], 0.5, 0.357); },
};
const T0 = (id: number) => SHOTS[id - 1].a / FPS;
export const SIT: V3 = [0.35, 0, -1.3], CIG: V3 = [SIT[0] + 0.0, 0.64, SIT[2] + 0.1];
void fxPuff; void fxConfetti; void fxBanner; void lineStart; void fxScore; void quad; void tri; void fxWord; void tier; void hills; void fxSay; void fxThink; void fxPlane; void fxX; void fxCal; void fxDoc; void palm; void rng; void rrect; void txt; void TOTAL; void after; void VfxRig; void battle; void forestAir; void featherBurst; void sub; void flag; void waveFlags; void word; void banner; void stay; void sayB; void ramp; void puff; void confetti; void beast; void hop; void jolt; void table2; void LS; void plasterTex; void bookcase; void blockTex; void boardsTex; void bearSide; void dogSide; void fxZ; void atN; void light2D; void fxNote; void fxHeartFx; void strawTex; void handMesh; void M4; void stool; void lam; void lineStart; void cloudHD; void NOINK;
export type { BearOpts, DogOpts };
