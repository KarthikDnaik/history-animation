// Places and cast of "He sold a country that didn't exist" (Gregor MacGregor and Poyais, 1822-45; 9:16 short, house style).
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


// =====================================================================================================================
// sets: OFFICE (London land office x 0, Paris x 20, passport counter x 40), DOCK (quay x 0, London street x 60, open sea x 400), BEACH (jungle x 0, landing x 80,
// camp x 160, graves x 240), CITY (opera x 0, cathedral x 40, river x 80, maize x 130), CELL (bars x 0, gate x 20), CHURCH (nave x 0, Caracas cathedral x 40).
import { fxIdea, fxEnvelope, fxSplash, fxFlameAt, fxMuzzle } from "./toon";
import { easeOut, easeIn } from "./story";
import { bodyFront, fxCrown } from "./toon";
import { facadeHD, cobbleHD, grassHD, roofHD } from "./paint";
import { haussmann, streetLamp, awning, wallpaperHD, painting } from "./decor";

// ---------------- helpers / textures ----------------
const signT = (key: string, s: string, w: number, h: number, bg: string, fg: string, px: number, s2 = "") => ctex("sg" + key, w, h, (g, r) => {
  g.fillStyle = bg; g.fillRect(0, 0, w, h); for (let i = 0; i < 18; i++) blot(g, r() * w, r() * h, U2(r, 20, 120), r() < 0.6 ? "40,24,10" : "255,240,210", 0.1);
  g.strokeStyle = fg; g.lineWidth = 8; g.strokeRect(14, 14, w - 28, h - 28); g.fillStyle = fg; g.textAlign = "center"; g.textBaseline = "middle"; g.font = `bold ${px}px Georgia, serif`;
  g.fillText(s, w / 2, s2 ? h * 0.36 : h / 2 + 4); if (s2) { g.font = `bold ${px * 0.62}px Georgia, serif`; g.fillText(s2, w / 2, h * 0.72); }
});
const sign3 = (b: Batch, key: string, s: string, x: number, y: number, z: number, w: number, h: number, bg: string, fg: string, px: number, s2 = "") => {
  b.add(boxGeo(V(x - w / 2 - 0.04, y - h / 2 - 0.04, z - 0.06), V(x + w / 2 + 0.04, y + h / 2 + 0.04, z)), C("#3a2618"));
  b.add(new THREE.PlaneGeometry(w, h).translate(x, y, z + 0.006), lam("sgM" + key, () => ({ map: signT(key, s, 1024, Math.round(1024 * h / w), bg, fg, px, s2) })));
};
const box3 = (b: Batch, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, m: THREE.Material) => b.add(boxGeo(V(x0, y0, z0), V(x1, y1, z1)), m);
/** a town house: painted facade (front +z at z), steep tiled roof */
const townhouse = (b: Batch, x: number, z: number, w: number, h: number, wall: string, shutter: string, k: number, o: { timber?: boolean; brick?: boolean } = {}) => {
  const d = 7, key = `kt${k}`;
  box3(b, x - w / 2, 0, z - d, x + w / 2, h, z - 0.02, C(wall));
  b.add(new THREE.PlaneGeometry(w, h).translate(x, h / 2, z), lam(key, () => ({ map: facadeHD(key, w, h, { wall, shutter, door: true, ...o }) })));
  const R = lam("rfK" + (k % 2), () => ({ map: rep(roofHD(k % 2 ? "#a8523a" : "#8a4632"), 2, 1), side: THREE.DoubleSide }));
  b.add(quad(V(x - w / 2 - 0.2, h - 0.1, z + 0.4), V(x + w / 2 + 0.2, h - 0.1, z + 0.4), V(x + w / 2 + 0.2, h + 3, z - d / 2), V(x - w / 2 - 0.2, h + 3, z - d / 2)), R);
  box3(b, x + w / 2 - 1.4, h + 1, z - 3, x + w / 2 - 0.8, h + 3.6, z - 2.4, C("#8a4a38"));
};
const linden = (b: Batch, x: number, z: number, H: number, seed: number) => {
  b.add(new THREE.CylinderGeometry(0.1 * H / 5, 0.17 * H / 5, H * 0.55, 8).translate(x, H * 0.275, z), W_("barkR", "#5a4028"));
  for (let k = 0; k < 8; k++) { const a = seed * 1.7 + k * 0.9, rr = H * (0.13 + 0.06 * hh(seed + k, 1)), d = k ? H * 0.17 : 0;
    b.add(new THREE.SphereGeometry(rr, 10, 8).translate(x + d * Math.cos(a), H * (0.62 + 0.14 * hh(seed + k, 2)) + (k ? 0 : H * 0.08), z + d * Math.sin(a)), lam("leafO" + ((k + seed) % 4), () => ({ color: ["#c8842e", "#a86a28", "#d8a040", "#8a7a30"][(k + seed) % 4] }))); }
};

// ---------------- painted textures for this short ----------------
const seaTexK = () => ctex("seaK", 1024, 1024, (g, r) => {
  g.fillStyle = "#2f6274"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 60; i++) blot(g, r() * 1024, r() * 1024, U2(r, 60, 240), r() < 0.5 ? "22,58,76" : "92,146,156", U2(r, 0.1, 0.25));
  g.lineCap = "round";
  for (let i = 0; i < 160; i++) { const x = r() * 1024, y = r() * 1024, L = U2(r, 20, 70); g.strokeStyle = `rgba(24,64,84,${U2(r, 0.3, 0.6)})`; g.lineWidth = U2(r, 3, 7); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + L / 2, y - 8, x + L, y); g.stroke(); }
  for (let i = 0; i < 60; i++) { const x = r() * 1024, y = r() * 1024, L = U2(r, 14, 46); g.strokeStyle = `rgba(230,240,246,${U2(r, 0.4, 0.8)})`; g.lineWidth = U2(r, 3, 6); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + L / 2, y - 6, x + L, y); g.stroke(); }
});
const jgrassTex = () => ctex("jgrass", 1024, 1024, (g, r) => {
  g.fillStyle = "#6a8a3e"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 80; i++) blot(g, r() * 1024, r() * 1024, U2(r, 40, 200), r() < 0.6 ? "50,80,30" : "170,180,90", U2(r, 0.08, 0.2));
  for (let k = 0; k < 4000; k++) { const x = 1024 * r(), y = 1024 * r(); g.strokeStyle = ["rgba(60,100,30,0.6)", "rgba(140,170,70,0.6)", "rgba(100,130,50,0.6)"][k % 3]; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + U2(r, -5, 5), y - U2(r, 6, 16)); g.stroke(); }
  speck(g, r, 1024, 1024, 8000, 0.05);
});
const tree = (b: Batch, x: number, z: number, h: number, seed: number) => {
  const r = (k: number) => hh(seed, k);
  b.add(new THREE.CylinderGeometry(0.12 * h / 6, 0.22 * h / 6, h, 7).translate(x, h / 2, z), lam("trunkJ", () => ({ color: "#8a6844" })));
  const cols = ["#3e6a2e", "#4a7a34", "#35602a", "#56843a"];
  for (let k = 0; k < 4; k++) { const R = (0.35 + 0.2 * r(k)) * h / 3; b.add(new THREE.IcosahedronGeometry(R, 1).scale(1.2, 0.8, 1.1).translate(x + (r(k + 5) - 0.5) * h * 0.35, h * (0.85 + 0.2 * r(k + 9)), z + (r(k + 7) - 0.5) * h * 0.3), lam("leaf" + (k + seed) % 4, () => ({ color: cols[(k + seed) % 4] }))); }
};
const brickT = () => ctex("brkK", 512, 512, (g, r) => { g.fillStyle = "#d8bc98"; g.fillRect(0, 0, 512, 512); for (let y = 0, k = 0; y < 512; y += 32, k++) for (let x = -(k % 2) * 40; x < 512; x += 80) { const l = 0.85 + 0.3 * r(); g.fillStyle = `rgb(${Math.round(182 * l)},${Math.round(84 * l)},${Math.round(58 * l)})`; g.fillRect(x + 2, y + 2, 76, 28); } for (let i = 0; i < 14; i++) blot(g, r() * 512, r() * 512, U2(r, 40, 140), "50,26,16", 0.14); });
const sandTex = () => ctex("sandP", 1024, 1024, (g, r) => { g.fillStyle = "#dcc08a"; g.fillRect(0, 0, 1024, 1024); for (let i = 0; i < 70; i++) blot(g, r() * 1024, r() * 1024, U2(r, 40, 220), r() < 0.5 ? "150,112,64" : "255,236,190", U2(r, 0.06, 0.16)); for (let k = 0; k < 120; k++) { const x = 1024 * r(), y = 1024 * r(); g.strokeStyle = "rgba(140,100,56,0.25)"; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 40, y - 8, x + 80, y); g.stroke(); } speck(g, r, 1024, 1024, 14000, 0.09); });
const tx = (g: CanvasRenderingContext2D, s: string, x: number, y: number, px: number, col: string, st = "bold") => { g.font = `${st} ${px}px Georgia, serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = col; g.fillText(s, x, y); };
/** the wall map: a coast that exists, a country that does not */
const mapTex = () => ctex("mapPoy", 1100, 800, (g, r) => {
  g.fillStyle = "#86c4dc"; g.fillRect(0, 0, 1100, 800); for (let i = 0; i < 30; i++) blot(g, r() * 1100, r() * 800, U2(r, 60, 200), r() < 0.5 ? "60,120,150" : "230,244,250", 0.12);
  const land: P2[] = [[0, 250], [130, 235], [260, 200], [400, 215], [520, 170], [660, 185], [760, 160], [850, 235], [838, 360], [862, 480], [820, 620], [850, 800], [0, 800]];
  g.fillStyle = "#f6e2ae"; g.strokeStyle = "#4a3420"; g.lineWidth = 8; g.beginPath(); land.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = "#f08a76"; g.beginPath(); ([[400, 219], [520, 174], [660, 189], [760, 166], [846, 240], [834, 360], [700, 440], [520, 430], [390, 340]] as P2[]).forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.closePath(); g.fill(); g.stroke();
  for (let k = 0; k < 16; k++) { const x = 90 + 60 * (k % 6) + 20 * r(), y = 500 + 85 * Math.floor(k / 6); g.strokeStyle = "#7a5a34"; g.lineWidth = 6; g.beginPath(); g.moveTo(x - 22, y + 18); g.lineTo(x, y - 18); g.lineTo(x + 22, y + 18); g.stroke(); }
  g.strokeStyle = "#4a7a9a"; g.lineWidth = 9; g.beginPath(); g.moveTo(600, 420); g.quadraticCurveTo(560, 320, 610, 190); g.stroke();
  tx(g, "POYAIS", 620, 330, 104, "#3a1410", "900"); g.fillStyle = "#f2c83a"; g.beginPath(); g.arc(612, 214, 17, 0, 6.3); g.fill(); g.lineWidth = 5; g.strokeStyle = "#2a1838"; g.stroke(); tx(g, "St. Joseph", 735, 232, 38, "#2a1410");
  tx(g, "CARIBBEAN SEA", 560, 80, 50, "#1e4a66", "italic"); g.strokeStyle = "#5a3a20"; g.lineWidth = 22; g.strokeRect(0, 0, 1100, 800);
});
const flagTex = (kind: number) => ctex("flg" + kind, 600, 400, (g) => {
  if (kind === 0) { g.fillStyle = "#f4f0e2"; g.fillRect(0, 0, 600, 400); g.fillStyle = "#2e8a4e"; g.fillRect(250, 0, 100, 400); g.fillRect(0, 150, 600, 100); }        // Poyais: green cross on white
  else if (kind === 1) { g.fillStyle = "#f6f2e6"; g.fillRect(0, 0, 600, 400); g.fillStyle = "#d8b040"; for (const [x, y] of [[150, 110], [300, 110], [450, 110], [225, 210], [375, 210], [300, 310]]) { g.beginPath(); g.ellipse(x, y, 12, 34, 0, 0, 6.3); g.fill(); g.beginPath(); g.ellipse(x - 20, y, 9, 24, -0.5, 0, 6.3); g.fill(); g.beginPath(); g.ellipse(x + 20, y, 9, 24, 0.5, 0, 6.3); g.fill(); g.fillRect(x - 24, y + 12, 48, 7); } } // Bourbon France
  else { g.fillStyle = "#f2c830"; g.fillRect(0, 0, 600, 134); g.fillStyle = "#2a4a9a"; g.fillRect(0, 134, 600, 133); g.fillStyle = "#c02a2a"; g.fillRect(0, 267, 600, 133); }          // Venezuela
});
const WDM = (k: string, col: string) => W_(k, col);
const pic = (b: Batch, key: string, t: () => THREE.Texture, x: number, y: number, z: number, w: number, h: number) => { box3(b, x - w / 2 - 0.06, y - h / 2 - 0.06, z - 0.05, x + w / 2 + 0.06, y + h / 2 + 0.06, z, C("#c89a3a")); b.add(new THREE.PlaneGeometry(w, h).translate(x, y, z + 0.006), lam(key, () => ({ map: t() }))); };
const wallRoom = (b: Batch, x: number, key: string, base: string, motif: string, stripe: string, half = 4) => {
  box3(b, x - half, 0, -2.9, x + half, 4.6, -2.7, lam("wr" + key, () => ({ map: rep(wallpaperHD(key, base, motif, stripe), 8, 5) }))); box3(b, x - half, 0, -2.72, x + half, 0.95, -2.66, WDM("wn" + key, "#6a4226")); box3(b, x - half, 0.93, -2.72, x + half, 1.02, -2.6, C("#caa050")); grime(b, x - half, x + half, -2.64, 4.6);
  for (const s of [-1, 1]) box3(b, x + s * half - 0.1, 0, -2.8, x + s * half + 0.1, 4.6, 7, lam("wr" + key, () => ({ map: rep(wallpaperHD(key, base, motif, stripe), 8, 5) })));
  b.add(plane(x - half, x + half, -2.8, 8, 2, 0), lam("wf" + key, () => ({ map: rep(boardsTex("wf" + key, [146, 96, 56]), 2, 2) }))); b.add(new THREE.PlaneGeometry(2 * half, 11).rotateX(Math.PI / 2).translate(x, 4.6, 2), C("#d8c498"));
};
const deskK = (b: Batch, x: number, z = -1.0) => { const D = WDM("dskP", "#7a4628"); box3(b, x - 1.1, 0.72, z - 0.4, x + 1.2, 0.8, z + 0.4, D); box3(b, x - 1.0, 0, z - 0.3, x + 1.1, 0.72, z + 0.34, WDM("dskP2", "#693a20")); for (const dx of [-0.65, 0.05, 0.75]) box3(b, x + dx - 0.28, 0.14, z + 0.34, x + dx + 0.28, 0.62, z + 0.36, D); };
const moneyK = (k: Batch, w = 1) => { for (let i = 0; i < 7 * w; i++) for (let j = 0; j < 3 + (i * 5) % 4; j++) box3(k, -0.42 * w + 0.125 * i, 0.028 * j, -0.12 + 0.02 * ((i + j) % 2), -0.31 * w + 0.125 * i, 0.028 * j + 0.025, 0.06, C((i + j) % 2 ? "#e8dcb4" : "#d2c290")); for (let i = 0; i < 6 * w; i++) for (let j = 0; j < 4 + (i * 7) % 5; j++) k.add(new THREE.CylinderGeometry(0.037, 0.037, 0.013, 16).translate(-0.36 * w + 0.14 * i, 0.007 + 0.0145 * j, 0.18), C(j % 2 ? "#f0c440" : "#d8a42c")); };

// ---------------- OFFICE ----------------
export const PAR = 20, PAS = 40;
const officeSet = (s: SetBuild) => {
  const { b } = s;
  wallRoom(b, 0, "lonP", "#7c8c5e", "#93a272", "#6a7a50"); deskK(b, 0); pic(b, "mapM", mapTex, 0, 2.5, -2.66, 1.9, 1.38);
  bookcase(b, -2.6, -2.45, 1.3, 2.6, "#4a2c18"); bookcase(b, 2.7, -2.45, 1.3, 2.6, "#4a2c18");
  flag(s, "poy", 1.32, 3.3, -2.3, 0.95, 0.64, () => flagTex(0)); b.add(beamBetween(V(1.3, 0, -2.3), V(1.3, 3.4, -2.3), 0.025, 8), C("#d8b040"));
  grp(s, "cash", [0.1, 0.8, -1.05], 0, (k) => moneyK(k)); grp(s, "pile", [0.1, 0.8, -1.0], 0, (k) => { moneyK(k, 2); for (let i = 0; i < 5; i++) { k.add(new THREE.SphereGeometry(0.13, 14, 10).scale(1, 1.15, 0.9).translate(-0.55 + 0.27 * i, 0.16, -0.26), C("#b8904e")); k.add(new THREE.ConeGeometry(0.06, 0.1, 10).rotateX(Math.PI).translate(-0.55 + 0.27 * i, 0.34, -0.26), C("#9a7438")); } });
  grp(s, "thick", [0.1, 0.8, -0.9], 0.25, (k) => { box3(k, -0.3, 0, -0.21, 0.3, 0.03, 0.21, C("#5a1e1e")); box3(k, -0.285, 0.03, -0.2, 0.28, 0.27, 0.195, C("#f0e4c0")); for (let i = 0; i < 9; i++) box3(k, -0.286, 0.05 + 0.024 * i, -0.2, 0.281, 0.054 + 0.024 * i, 0.197, C("#c8b484")); box3(k, -0.3, 0.27, -0.21, 0.3, 0.3, 0.21, C("#7a2828")); box3(k, -0.31, 0, -0.21, -0.28, 0.3, 0.21, C("#7a2828")); for (const x of [-0.2, 0.2]) box3(k, x - 0.01, 0.3, -0.17, x + 0.01, 0.303, 0.17, C("#e0b84a")); });
  // Paris
  const P0 = PAR; wallRoom(b, P0, "parP", "#8a4a52", "#a8646a", "#74383f"); deskK(b, P0); pic(b, "mapM", mapTex, P0, 2.5, -2.66, 1.9, 1.38); flag(s, "fra", P0 + 1.32, 3.3, -2.3, 0.95, 0.64, () => flagTex(1)); b.add(beamBetween(V(P0 + 1.3, 0, -2.3), V(P0 + 1.3, 3.4, -2.3), 0.025, 8), C("#d8b040"));
  for (const x of [-2.5, 2.5]) { box3(b, P0 + x - 0.6, 1.2, -2.7, P0 + x + 0.6, 3.4, -2.64, C("#efe0bc")); box3(b, P0 + x - 0.5, 1.3, -2.64, P0 + x + 0.5, 3.3, -2.62, lam("winP", () => ({ color: "#cfe0ec", emissive: "#a8c0d4", emissiveIntensity: 0.5 }))); box3(b, P0 + x - 0.02, 1.3, -2.62, P0 + x + 0.02, 3.3, -2.6, C("#efe0bc")); box3(b, P0 + x - 0.5, 2.3, -2.62, P0 + x + 0.5, 2.34, -2.6, C("#efe0bc")); }
  grp(s, "cash2", [P0 + 0.1, 0.8, -1.05], 0, (k) => moneyK(k));
  // the passport counter
  const Q = PAS; wallRoom(b, Q, "pasP", "#5e7a8a", "#7892a0", "#4c6674"); box3(b, Q - 2.6, 0.95, -0.7, Q + 2.6, 1.03, 0.05, WDM("cnP", "#8a5630")); box3(b, Q - 2.5, 0, -0.6, Q + 2.5, 0.95, -0.02, WDM("cnP2", "#6a3e22")); for (let k = 0; k < 5; k++) box3(b, Q - 2.2 + 0.95 * k, 0.15, -0.02, Q - 1.5 + 0.95 * k, 0.8, 0.0, WDM("cnP", "#8a5630"));
  for (const y of [1.55, 2.1, 2.65]) { box3(b, Q - 2.6, y, -2.7, Q + 2.6, y + 0.05, -2.35, WDM("shP", "#6a4226")); for (let k = 0; k < 17; k++) { const h = 0.3 + 0.12 * hh(k, y * 10); box3(b, Q - 2.5 + 0.3 * k, y + 0.05, -2.65, Q - 2.28 + 0.3 * k, y + 0.05 + h, -2.4, C(["#8a3a30", "#c8b48a", "#3a5a4a", "#a87a3a", "#e0d4b0"][(k * 7 + Math.round(y * 10)) % 5])); } }
  grp(s, "gPas", [0, 0, 0], 0, (k) => sign3(k, "passe", "PASSEPORTS", Q, 3.1, -2.3, 2.1, 0.46, "#f2e4c2", "#26426a", 150));
  grp(s, "globe", [Q + 0.3, 1.03, -0.25], 0, (k) => { k.add(new THREE.CylinderGeometry(0.16, 0.2, 0.05, 20).translate(0, 0.025, 0), C("#5a3420")); k.add(new THREE.CylinderGeometry(0.025, 0.025, 0.16, 10).translate(0, 0.12, 0), C("#d8b040")); k.add(new THREE.TorusGeometry(0.37, 0.018, 8, 40).translate(0, 0.54, 0), C("#d8b040")); });
  const gl = new THREE.Mesh(new THREE.SphereGeometry(0.34, 32, 22), lam("glbM", () => ({ map: globeTex() }))); gl.position.set(0, 0.54, 0); s.dyn.globe.add(gl); s.dyn.ball = gl;
  const h = handMesh(); h.visible = false; s.root.add(h); s.dyn.hand = h;
};
const globeTex = () => ctex("glbT", 1024, 512, (g, r) => { g.fillStyle = "#5a94a8"; g.fillRect(0, 0, 1024, 512); for (let i = 0; i < 24; i++) blot(g, r() * 1024, r() * 512, U2(r, 40, 130), "30,70,90", 0.15); const L = (pts: P2[], col: string) => { g.fillStyle = col; g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.closePath(); g.fill(); g.strokeStyle = "#4a3420"; g.lineWidth = 5; g.stroke(); };
  L([[90, 90], [250, 70], [330, 110], [280, 170], [250, 210], [290, 260], [340, 280], [390, 330], [350, 420], [320, 450], [300, 360], [280, 290], [220, 240], [170, 180]], "#e0c078"); L([[480, 110], [560, 90], [580, 150], [520, 170], [560, 200], [620, 230], [600, 330], [550, 400], [510, 290], [460, 230], [480, 170]], "#d89a68"); L([[600, 90], [800, 70], [920, 110], [880, 190], [800, 240], [740, 210], [680, 230], [620, 170]], "#b8b068"); L([[840, 320], [930, 310], [940, 370], [860, 380]], "#d8a878");
  g.strokeStyle = "rgba(60,40,24,0.3)"; g.lineWidth = 2; for (let k = 1; k < 12; k++) { g.beginPath(); g.moveTo(k * 85, 0); g.lineTo(k * 85, 512); g.stroke(); } for (let k = 1; k < 6; k++) { g.beginPath(); g.moveTo(0, k * 85); g.lineTo(1024, k * 85); g.stroke(); } });

// ---------------- the emigrant ship: hull along x, bow +x, waterline y 0, deck y 2.0, rail y 2.75, half-beam 2.4 ----------------
export const DK = 2.0;
const hw = (x: number) => 2.4 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(x) / 10.2, x > 0 ? 3.2 : 6)), 0.7);
const hullTex = () => ctex("hullP", 1024, 256, (g, r) => { g.fillStyle = "#5a3622"; g.fillRect(0, 0, 1024, 256); for (let k = 0; k < 8; k++) { const l = 0.85 + 0.3 * r(); g.fillStyle = `rgb(${Math.round(98 * l)},${Math.round(60 * l)},${Math.round(38 * l)})`; g.fillRect(0, k * 32 + 2, 1024, 28); } g.fillStyle = "#e2c27a"; g.fillRect(0, 64, 1024, 40); g.fillStyle = "#1e1620"; for (let k = 0; k < 10; k++) g.fillRect(48 + 102 * k, 70, 40, 28); for (let i = 0; i < 30; i++) blot(g, r() * 1024, r() * 256, U2(r, 20, 90), "30,18,10", 0.2); speck(g, r, 1024, 256, 3000, 0.07); });
const sailT = () => ctex("sailP", 512, 512, (g, r) => { g.fillStyle = "#f0e4c6"; g.fillRect(0, 0, 512, 512); for (let k = 1; k < 5; k++) { g.fillStyle = "rgba(120,90,50,0.25)"; g.fillRect(k * 102, 0, 4, 512); } for (let i = 0; i < 18; i++) blot(g, r() * 512, r() * 512, U2(r, 40, 150), r() < 0.5 ? "150,110,60" : "255,250,230", 0.14); g.strokeStyle = "#a88a58"; g.lineWidth = 10; g.strokeRect(0, 0, 512, 512); });
const brig = (b: Batch, o: { sails?: boolean } = {}) => {
  const H = lam("hullM", () => ({ map: hullTex(), side: THREE.DoubleSide })), T = C("#3a2418"), Dm = lam("dckM", () => ({ map: rep(boardsTex("dckP", [170, 124, 76]), 1, 4), side: THREE.DoubleSide })), n = 26, X = (i: number) => -10.2 + (20.4 * i) / n;
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  for (const sd of [1, -1]) { const o0 = pos.length / 3; for (let i = 0; i <= n; i++) { const x = X(i), w = hw(x), sh = 0.35 * (x / 10) ** 2; pos.push(x * 0.96, -0.6, sd * w * 0.72, x, 2.75 + sh, sd * w); uv.push(i / n, 0, i / n, 1); } for (let i = 0; i < n; i++) { const a = o0 + 2 * i; if (sd > 0) idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); else idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); b.add(g.toNonIndexed(), H);
  for (let i = 0; i < n; i++) { const x0 = X(i), x1 = X(i + 1), a = hw(x0), c = hw(x1); b.add(quad(V(x0, DK, a), V(x1, DK, c), V(x1, DK, -c), V(x0, DK, -a)), Dm); for (const sd of [1, -1]) b.add(beamBetween(V(x0, 2.78 + 0.35 * (x0 / 10) ** 2, sd * a), V(x1, 2.78 + 0.35 * (x1 / 10) ** 2, sd * c), 0.07, 6), T); }
  b.add(beamBetween(V(9.6, 2.9, 0), V(14, 4.6, 0), 0.13, 8), T); box3(b, -10, 2, -1.8, -6.6, 3.0, 1.8, WDM("poop", "#7a4c2a"));
  for (const [mx, mh] of [[-5.2, 12], [0.4, 14.5], [5.6, 13]] as P2[]) { b.add(beamBetween(V(mx, 1, 0), V(mx, mh + 2, 0), 0.15, 8), T);
    for (const [y0, y1, w] of [[4.6, 8.2, 2.9], [8.5, 11.3, 2.2]] as [number, number, number][]) { const a = 0.75, dx = w * Math.cos(a), dz = w * Math.sin(a); b.add(beamBetween(V(mx - dx, y1, dz), V(mx + dx, y1, -dz), 0.09, 6), T);
      if (o.sails !== false) { const sg = new THREE.PlaneGeometry(2 * w * 0.94, y1 - y0, 8, 6), p = sg.attributes.position as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) { const u = p.getX(i) / w, v = p.getY(i) / (y1 - y0); p.setZ(i, 0.95 * (1 - u * u) * (1 - 3.2 * v * v * 0.8)); } sg.computeVertexNormals(); b.add(sg.rotateY(a).translate(mx, (y0 + y1) / 2, 0), lam("sailPM", () => ({ map: sailT(), side: THREE.DoubleSide }))); }
      else b.add(beamBetween(V(mx - dx * 0.9, y1 - 0.2, dz * 0.9), V(mx + dx * 0.9, y1 - 0.2, -dz * 0.9), 0.24, 8), C("#e4d6b4")); }
    for (const sd of [1, -1]) for (const q2 of [-1, 0, 1]) b.add(beamBetween(V(mx + 0.9 * q2, 2.7, sd * 2.2), V(mx, 8.5, 0), 0.02, 4), C("#2a2018")); }
};
const seaPlane = (b: Batch, x0: number, x1: number, z0: number, z1: number, y: number) => b.add(plane(x0, x1, z0, z1, 16, y), lam("seaPM", () => ({ map: rep(seaTexK(), 1, 1) })));
/** surf line: scalloped foam strip along x */
const foamT = () => ctex("foamP", 1024, 128, (g, r) => { g.clearRect(0, 0, 1024, 128); for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(244,248,250,${U2(r, 0.35, 0.85)})`; g.beginPath(); g.ellipse(r() * 1024, 30 + 70 * r(), U2(r, 10, 44), U2(r, 4, 10), 0, 0, 6.3); g.fill(); } });
const foam = (s: SetBuild, key: string, x: number, y: number, z: number, w: number, d: number) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), lam("foamPM", () => ({ map: rep(foamT(), 3, 1), transparent: true, depthWrite: false }))); m.position.set(x, y, z); s.root.add(m); s.dyn[key] = m; };

// ---------------- DOCK (quay x 0), London street (x 60), open sea (x 400) ----------------
export const LX = 60, SEA = 400;
const barrel = (b: Batch, x: number, z: number, s = 1, y = 0) => { b.add(new THREE.CylinderGeometry(0.28 * s, 0.28 * s, 0.8 * s, 16).translate(x, y + 0.4 * s, z), WDM("brl", "#9a6a3c")); for (const q2 of [0.12, 0.4, 0.68]) b.add(new THREE.CylinderGeometry(0.295 * s, 0.295 * s, 0.05 * s, 16).translate(x, y + q2 * s, z), C("#3a3236")); };
const georgian = (b: Batch, x: number, z: number, w: number, h: number, wall: string, sh: string, k: number) => townhouse(b, x, z, w, h, wall, sh, k, { brick: k % 2 === 0 });
const dockSet = (s: SetBuild) => {
  const { b } = s;
  b.add(plane(-40, 34, -3.2, 20, 1, 0), lam("quayM", () => ({ map: rep(stone("quay", ["#b8a888", "#a89878", "#c4b494", "#9a8a6c"]), 26, 9) }))); box3(b, -40, -1.6, -3.5, 34, 0.12, -3.1, lam("quayW", () => ({ map: rep(blockTex(), 18, 0.5) })));
  seaPlane(b, -90, 130, -70, -3.4, -1.2);
  for (let k = 0; k < 13; k++) georgian(b, -42 + 8 * k, -36 - 2 * (k % 2), 8, 7 + 3 * hh(k, 4), ["#c89a78", "#b8785a", "#d8c09a", "#a86a50", "#cfb08a"][k % 5], "#4a4a52", k); box3(b, -60, -1.4, -37, 75, 0, -33.5, C("#8a7c68"));
  for (const x of [-3.4, 2.9, 7]) { b.add(new THREE.CylinderGeometry(0.16, 0.2, 0.6, 14).translate(x, 0.3, -2.6), C("#2a2a30")); b.add(new THREE.SphereGeometry(0.2, 14, 8).scale(1, 0.5, 1).translate(x, 0.62, -2.6), C("#2a2a30")); }
  barrel(b, -2.3, -1.9); barrel(b, -2.9, -1.6); barrel(b, 2.5, -1.9, 1.1); crate(b, 3.3, 0, -1.9, 0.9, 0.2); crate(b, -3.6, 0, -1.2, 0.8, -0.2);
  grp(s, "ship", [0, -1.2, -6.4], 0, (k) => brig(k)); flag(s, "shipF", 0, 3.6, 0, 1.6, 1.0, () => flagTex(0)); s.dyn.ship.add(s.dyn.flagshipF);
  grp(s, "chest", [-0.22, 0, 0], 0, (k) => { box3(k, 0.5, 0, -0.1, 1.2, 0.5, 0.35, WDM("chs", "#7a4a28")); box3(k, 0.48, 0.5, -0.12, 1.22, 0.64, 0.37, WDM("chs2", "#8e5a32")); for (const x of [0.62, 1.08]) box3(k, x - 0.03, 0, 0.35, x + 0.03, 0.64, 0.38, C("#3a3236")); sign3(k, "bop", "BANK OF", 0.85, 0.28, 0.39, 0.42, 0.3, "#f2e4c2", "#2e6a40", 190, "POYAIS"); });
  // --- London street
  const S0 = LX; b.add(plane(S0 - 26, S0 + 26, -6, -2.6, 1, 0.1), lam("pvP", () => ({ map: rep(stone("pvp", ["#c4b494", "#b4a484", "#ccbc9c", "#a89878"]), 26, 2) }))); b.add(plane(S0 - 26, S0 + 26, -2.6, 22, 1, 0), lam("cobP", () => ({ map: rep(cobbleHD(), 14, 6), color: "#cfc0a8" })));
  ([[-16, "#c07a58", "#3a4a44"], [-8, "#d8c098", "#4a3a3a"], [0, "#b86a4c", "#3a4a5a"], [8, "#dcc8a4", "#3e5a4a"], [16, "#c4886a", "#4a4a5a"]] as [number, string, string][]).forEach(([dx, w, sh], k) => georgian(b, S0 + dx, -6, 8, 9.5 + (k % 2), w, sh, 20 + k));
  for (const x of [-5.2, 4.6, 13]) streetLamp(b, S0 + x, -3.0, 3.6); box3(b, S0 - 1.7, 0.1, -5.98, S0 - 0.5, 0.3, -5.5, C("#d8cbb0"));
  // --- open sea
  seaPlane(b, SEA - 300, SEA + 300, -420, 60, 0); grp(s, "ship2", [SEA, 0, -8], 0, (k) => brig(k)); flag(s, "sh2F", 0, 3.6, 0, 1.8, 1.15, () => flagTex(0)); s.dyn.ship2.add(s.dyn.flagsh2F); foam(s, "wakeA", SEA, 0.05, -5.2, 22, 1.4); foam(s, "wakeB", SEA - 16, 0.04, -7, 16, 3);
};

// ---------------- BEACH: jungle wall (x 0), landing with the sea behind (x 80), fever camp (x 160), graves (x 240) ----------------
export const LAN = 80, CAM = 160, GRV = 240;
const bigLeaf = (b: Batch, x: number, y: number, z: number, n: number, L: number, seed: number) => { const M = [lam("bl0", () => ({ color: "#4e8a3a", side: THREE.DoubleSide })), lam("bl1", () => ({ color: "#3c722e", side: THREE.DoubleSide }))]; for (let k = 0; k < n; k++) { const a = (k / n) * 6.283 + hh(seed, k), tl = 0.5 + 0.5 * hh(seed + k, 2), len = L * (0.75 + 0.4 * hh(seed + k, 3)); b.add(new THREE.SphereGeometry(1, 8, 6).scale(0.14 * len, 0.5 * len, 0.03).translate(0, 0.5 * len, 0).rotateX(tl).rotateY(a).translate(x, y, z), M[k % 2]); } };
const jungle = (b: Batch, x: number, z: number, w: number, seed: number) => {
  const n = Math.round(w / 1.5); for (let k = 0; k < n; k++) { const px = x - w / 2 + (w * k) / n + 0.6 * hh(seed + k, 1); tree(b, px, z - 1.5 - 3.5 * hh(seed + k, 2), 7 + 4 * hh(seed + k, 3), seed + k); bigLeaf(b, px + 0.5, 0, z + 0.6 * hh(seed + k, 4), 8, 1.5 + 0.9 * hh(seed + k, 5), seed + k); scrub(b, px, z - 0.8, 2.6, seed + k, ["#3e6a2e", "#4a7a34"][k % 2]); if (k % 4 === 1) palm(b, px, z + 0.6, 6.5 + 3 * hh(seed + k, 6), seed + k); }
  for (let k = 0; k < n * 2; k++) { const R = 0.9 + 0.8 * hh(seed + k, 21); b.add(new THREE.IcosahedronGeometry(R, 1).scale(1.25, 0.85, 1).translate(x - w / 2 + (w * hh(seed + k, 22)), 1.0 + 4.6 * hh(seed + k, 23), z - 2.6 - 2.6 * hh(seed + k, 24)), lam("und" + (k % 4), () => ({ color: ["#4e8238", "#5f9644", "#3f7030", "#72a64e"][k % 4] }))); }
  box3(b, x - w / 2, 0, z - 6.4, x + w / 2, 6.5, z - 6, lam("jgDk", () => ({ color: "#4a7a3a" })));
  for (let k = 0; k < Math.round(w / 3); k++) { const px = x - w / 2 + 3 * k + 1.5 * hh(seed + k, 8), y0 = 5 + hh(seed + k, 9); for (let i = 0; i < 6; i++) { const u0 = i / 6, u1 = (i + 1) / 6, P = (u: number) => V(px + 2.4 * u, y0 - 2.2 * Math.sin(Math.PI * u), z - 0.6); b.add(beamBetween(P(u0), P(u1), 0.035, 5), C("#5a6a2e")); } }
};
const cross3 = (b: Batch, x: number, z: number, h: number, tilt: number) => { const m = new THREE.Matrix4().makeTranslation(x, 0, z).multiply(new THREE.Matrix4().makeRotationZ(tilt)), T = WDM("crs", "#7a5632"); b.add(boxGeo(V(-0.05, 0, -0.04), V(0.05, h, 0.04)), T, m); b.add(boxGeo(V(-0.3, h * 0.64, -0.05), V(0.3, h * 0.64 + 0.1, 0.05)), T, m); b.add(new THREE.SphereGeometry(1, 14, 8, 0, 6.3, 0, 1.6).scale(0.42, 0.16, 0.75).translate(x, 0, z + 0.75), lam("mnd", () => ({ map: rep(sandTex(), 0.4, 0.4), color: "#c0a078" }))); };
const beachSet = (s: SetBuild) => {
  const { b } = s, Sd = lam("sndM", () => ({ map: rep(sandTex(), 1, 1) }));
  b.add(plane(-34, 34, -14, 30, 8, 0), Sd); jungle(b, 0, -4.2, 34, 3); for (let k = 0; k < 10; k++) b.add(new THREE.ConeGeometry(16 + 8 * hh(k, 2), 20 + 12 * hh(k, 3), 9).translate(-90 + 20 * k, 4, -95 - 20 * hh(k, 4)), C(["#5a8a5a", "#6a9a6e", "#4e7c56"][k % 3]));
  crate(b, -2.2, 0, 0.4, 0.8, 0.3); barrel(b, -2.9, 0.1); crate(b, 2.4, 0, 0.2, 0.7, -0.3); crate(b, 2.5, 0.56, 0.2, 0.5, 0.2);
  // landing: sea behind
  const A0 = LAN; b.add(plane(A0 - 38, A0 + 38, -4.5, 26, 8, 0), Sd); seaPlane(b, A0 - 200, A0 + 200, -300, -4.4, -0.06); foam(s, "surf", A0, 0.02, -4.5, 60, 1.6); foam(s, "surf2", A0, 0.0, -7.5, 60, 0.8);
  grp(s, "ship", [A0, -0.8, -26], 0, (k) => brig(k, { sails: false })); flag(s, "lF", 0, 3.6, 0, 1.8, 1.15, () => flagTex(0)); s.dyn.ship.add(s.dyn.flaglF);
  grp(s, "shipB", [A0, -0.8, -20], 0, (k) => brig(k)); flag(s, "lG", 0, 3.6, 0, 1.8, 1.15, () => flagTex(0)); s.dyn.shipB.add(s.dyn.flaglG);
  grp(s, "boat", [A0, 0, -4.2], 0, (k) => { const B = lam("rbt", () => ({ map: rep(grainTex("rbt", "#9a6a3e"), 2, 1), side: THREE.DoubleSide })); k.add(new THREE.SphereGeometry(1, 26, 10, 0, 6.2832, Math.PI / 2, Math.PI / 2).scale(1.9, 0.62, 0.72).translate(0, 0.62, 0), B); k.add(new THREE.TorusGeometry(1, 0.05, 6, 36).rotateX(Math.PI / 2).scale(1.92, 1, 0.74).translate(0, 0.62, 0), C("#5a3420")); for (const x of [-0.8, 0.1, 0.9]) box3(k, x - 0.12, 0.42, -0.6, x + 0.12, 0.48, 0.6, C("#7a4e2c")); });
  palm(b, A0 - 3.4, -1.6, 6.5, 5); palm(b, A0 + 3.6, -2.2, 7.4, 8); palm(b, A0 + 8, -1, 6, 12); palm(b, A0 - 8, -2, 7, 15); scrub(b, A0 - 3.2, -1.1, 1.6, 4, "#4a7a34"); bigLeaf(b, A0 + 3.4, 0, -1.6, 8, 1.4, 9);
  // camp
  const K = CAM; b.add(plane(K - 30, K + 30, -14, 26, 8, 0), lam("mud", () => ({ map: rep(sandTex(), 1, 1), color: "#a88a68" }))); jungle(b, K, -5.6, 30, 50); tent(b, K - 1.5, -3.4, 1.2, 1); tent(b, K + 1.9, -3.7, -1.15, 1); tent(b, K + 5.6, -3, 0.1, 1); barrel(b, K + 0.2, -2.2); crate(b, K + 2.7, 0, -0.6, 0.7, 0.4);
  // graves
  const G = GRV; b.add(plane(G - 30, G + 30, -14, 26, 8, 0), lam("mud", () => ({ map: rep(sandTex(), 1, 1), color: "#a88a68" }))); jungle(b, G, -8.5, 30, 90); for (let k = 0; k < 22; k++) { const row = Math.floor(k / 6); cross3(b, G - 2.7 + 1.08 * (k % 6) + 0.35 * (row % 2) + 0.12 * hh(k, 1), 0.4 - 1.75 * row, 0.95 + 0.2 * hh(k, 2), 0.12 * (hh(k, 3) - 0.5)); }
  b.add(new THREE.CylinderGeometry(0.13, 0.14, 0.2, 18).translate(G - 0.5, 1.2, 0.4), C("#3a3440")); b.add(new THREE.CylinderGeometry(0.22, 0.22, 0.02, 22).translate(G - 0.5, 1.1, 0.4), C("#3a3440"));
};

// ---------------- CITY: the place in the guidebook ----------------
export const CAT = 40, RIV = 80, MAI = 130;
const limeT = (k: string, base: string) => lam("lime" + k, () => ({ map: rep(plasterTex("lm" + k, base, "140,110,70"), 1, 1) }));
const column = (b: Batch, x: number, y: number, z: number, h: number, r: number) => { const M = C("#f6eed8"); b.add(new THREE.CylinderGeometry(r * 0.86, r, h, 18).translate(x, y + h / 2, z), M); box3(b, x - r * 1.3, y, z - r * 1.3, x + r * 1.3, y + 0.2, z + r * 1.3, M); box3(b, x - r * 1.3, y + h - 0.25, z - r * 1.3, x + r * 1.3, y + h, z + r * 1.3, C("#e8c868")); };
/** a white colonial cathedral: facade front at z, two bell towers and a dome (the guidebook's, and the real one) */
const cathedral = (b: Batch, x: number, z: number, col = "#f0e2c4", domeC = "#d89a3a") => {
  const W = limeT(col, col), T = C("#fff6e0"), Dk = C("#4a3020"); box3(b, x - 4, 0, z - 14, x + 4, 7.4, z, W); b.add(new THREE.CylinderGeometry(2.1, 2.1, 0.5, 30, 1, false, Math.PI / 2, Math.PI).rotateX(-Math.PI / 2).translate(x, 7.4, z - 0.25), W); for (const y of [4.1, 7.2]) box3(b, x - 4.1, y, z, x + 4.1, y + 0.25, z + 0.2, T);
  for (const s of [-1, 1]) { const tx0 = x + s * 4.6; box3(b, tx0 - 1.3, 0, z - 2.4, tx0 + 1.3, 9.4, z + 0.3, W); box3(b, tx0 - 1.45, 9.4, z - 2.5, tx0 + 1.45, 9.7, z + 0.45, T); box3(b, tx0 - 1.05, 9.7, z - 2.1, tx0 + 1.05, 12, z + 0.05, W); box3(b, tx0 - 0.45, 10.1, z + 0.05, tx0 + 0.45, 11.5, z + 0.08, Dk); b.add(new THREE.CylinderGeometry(0.12, 0.34, 0.6, 16).translate(tx0, 10.9, z + 0.12), C("#c89a30")); b.add(new THREE.SphereGeometry(1.2, 20, 10, 0, 6.3, 0, 1.58).translate(tx0, 12, z - 1), C(domeC)); b.add(beamBetween(V(tx0, 13.1, z - 1), V(tx0, 14.2, z - 1), 0.05, 6), C("#d8b040")); box3(b, tx0 - 0.3, 5.2, z + 0.3, tx0 + 0.3, 6.8, z + 0.33, Dk); for (const y of [4.1]) box3(b, tx0 - 1.4, y, z + 0.3, tx0 + 1.4, y + 0.25, z + 0.45, T); }
  b.add(new THREE.CylinderGeometry(2.7, 2.7, 2.6, 28).translate(x, 8.6, z - 6), W); b.add(new THREE.SphereGeometry(2.9, 30, 16, 0, 6.3, 0, 1.58).scale(1, 1.15, 1).translate(x, 9.9, z - 6), C(domeC)); b.add(new THREE.CylinderGeometry(0.4, 0.4, 1, 12).translate(x, 13.6, z - 6), T); b.add(beamBetween(V(x, 14, z - 6), V(x, 16, z - 6), 0.08, 6), C("#d8b040")); b.add(beamBetween(V(x - 0.5, 15.3, z - 6), V(x + 0.5, 15.3, z - 6), 0.08, 6), C("#d8b040"));
  for (const c of [-2.6, 2.6]) { column(b, x + c * 0.62, 0.3, z + 0.35, 3.7, 0.24); column(b, x + c, 0.3, z + 0.35, 3.7, 0.24); }
  box3(b, x - 1.05, 0.3, z, x + 1.05, 2.9, z + 0.06, Dk); b.add(new THREE.CircleGeometry(1.05, 24, 0, Math.PI).translate(x, 2.9, z + 0.065), Dk); b.add(new THREE.CircleGeometry(0.85, 28).translate(x, 5.8, z + 0.05), C("#5a88a8")); b.add(new THREE.TorusGeometry(0.88, 0.1, 8, 32).translate(x, 5.8, z + 0.06), T); for (let k = 0; k < 4; k++) b.add(beamBetween(V(x + 0.85 * Math.cos(k * 0.785), 5.8 + 0.85 * Math.sin(k * 0.785), z + 0.08), V(x - 0.85 * Math.cos(k * 0.785), 5.8 - 0.85 * Math.sin(k * 0.785), z + 0.08), 0.03, 5), T);
  for (let k = 0; k < 2; k++) box3(b, x - 3.6 + 0.3 * k, 0, z, x + 3.6 - 0.3 * k, 0.15 * (k + 1), z + 1.4 - 0.4 * k, T);
};
const plazaM = () => lam("plzP", () => ({ map: rep(stone("plz", ["#ecdcb8", "#e2d0a8", "#f2e6c8", "#d8c498"]), 1, 1) }));
const mtn = (b: Batch, x: number, z: number, col: string[]) => { for (let k = 0; k < 8; k++) b.add(new THREE.ConeGeometry(14 + 8 * hh(k, 2), 16 + 10 * hh(k + x, 3), 9).translate(x - 60 + 17 * k, 3, z - 16 * hh(k, 4)), C(col[k % col.length])); };
const citySet = (s: SetBuild) => {
  const { b } = s; b.add(plane(-20, 60, -14, 24, 3, 0), plazaM()); b.add(plane(-60, 100, -130, -13, 10, -0.02), C("#8ab05a")); mtn(b, 10, -80, ["#7aaa78", "#8aba88", "#6a9a6c"]);
  // opera house
  const Z = -7, W = limeT("op", "#f2dca8"), T = C("#fff6e0"); box3(b, -5.4, 0, Z - 9, 5.4, 7.2, Z - 1.6, W); for (let k = 0; k < 6; k++) column(b, -4.5 + 1.8 * k, 0.6, Z - 0.4, 4.4, 0.32); box3(b, -5.5, 5.0, Z - 1.7, 5.5, 5.75, Z + 0.2, T); b.add(tri(V(-5.6, 5.75, Z + 0.22), V(5.6, 5.75, Z + 0.22), V(0, 8.2, Z + 0.22)), C("#e8c878")); b.add(tri(V(-4.6, 5.95, Z + 0.25), V(4.6, 5.95, Z + 0.25), V(0, 7.85, Z + 0.25)), T);
  for (let k = 0; k < 4; k++) box3(b, -5.7 + 0.15 * k, 0, Z - 1.6, 5.7 - 0.15 * k, 0.15 * (k + 1), Z + 1.9 - 0.4 * k, T); for (const x of [-2.7, 0, 2.7]) { box3(b, x - 0.6, 0.6, Z - 1.6, x + 0.6, 3.4, Z - 1.55, C("#7a2a28")); b.add(new THREE.CircleGeometry(0.6, 20, 0, Math.PI).translate(x, 3.4, Z - 1.54), C("#7a2a28")); }
  b.add(new THREE.PlaneGeometry(4.6, 0.62).translate(0, 5.38, Z + 0.22), lam("opS", () => ({ map: signT("opS", "OPERA HOUSE", 1024, 138, "#fff2d0", "#7a1a18", 104) }))); b.add(new THREE.SphereGeometry(0.4, 16, 12).translate(0, 8.5, Z), C("#e8b83a"));
  for (const x of [-7.4, 7.4, 14, 27]) palm(b, x, -5.5, 7, 3 + Math.round(x)); for (const x of [-3.2, 3.2]) streetLamp(b, x, -3.6, 3.2);
  cathedral(b, CAT, -9); for (const x of [-8.6, 8.6]) palm(b, CAT + x, -7, 8, 30 + x);
  // the river of gold
  const R = RIV; b.add(plane(R - 30, R + 30, -60, 24, 8, 0), lam("grsR", () => ({ map: rep(jgrassTex(), 1, 1), color: "#d8f0b8" }))); b.add(plane(R - 30, R + 30, -2.6, 0.35, 6, 0.03), lam("rivM", () => ({ map: rep(seaTexK(), 1, 1), color: "#bfeaf0" }))); jungle(b, R, -8, 30, 130);
  for (let k = 0; k < 60; k++) { const x = R - 3.4 + 6.8 * hh(k, 1), z = -2.3 + 2.5 * hh(k, 2), r0 = 0.05 + 0.1 * hh(k, 3); b.add(new THREE.DodecahedronGeometry(r0).scale(1.2, 0.8, 1).translate(x, 0.05 + r0 * 0.4, z), lam("gld" + (k % 2), () => ({ color: ["#ffce3a", "#f0ae20"][k % 2], emissive: "#c07a10", emissiveIntensity: 0.35 }))); } for (let k = 0; k < 14; k++) b.add(new THREE.SphereGeometry(0.3, 10, 8).scale(1.3, 0.6, 1).translate(R - 4 + 0.62 * k, 0.05, 0.5 + 0.2 * hh(k, 5)), C(["#a89a88", "#8e8274"][k % 2]));
  // maize field
  const M = MAI; b.add(plane(M - 30, M + 30, -60, 24, 8, 0), lam("fld", () => ({ map: rep(sandTex(), 1, 1), color: "#b88a58" }))); mtn(b, M, -60, ["#7aaa78", "#8aba88"]); for (let k = 0; k < 7; k++) palm(b, M - 18 + 6 * k, -16 - 3 * hh(k, 5), 7, k + 60);
};

// ---------------- CELL (from the Koepenick short) ----------------
// ---------------- CELL: bars at x 0; the prison gate (outside) at x 20 ----------------
export const GTX = 20;
const cellSet = (s: SetBuild) => {
  const { b } = s, BL = lam("blkK", () => ({ map: rep(blockTex(), 2, 1.2) }));
  box3(b, -4, 0, -2.6, 4, 4.6, -2.4, BL); grime(b, -4, 4, -2.38, 4.6); for (const x of [-2.6, 2.6]) box3(b, x - 0.1, 0, -2.5, x + 0.1, 4.6, 4, BL); b.add(plane(-4, 4, -2.5, 8, 2, 0), lam("cfK", () => ({ map: rep(stone("cfk", ["#8a7c68", "#7c6e5c", "#968874", "#6e6252"]), 4, 4) })));
  box3(b, -0.35, 2.3, -2.4, 0.75, 3.0, -2.36, lam("cwin", () => ({ color: "#dce8f0", emissive: "#b8d0e0", emissiveIntensity: 0.9 }))); for (let k = 0; k < 5; k++) b.add(beamBetween(V(-0.2 + 0.2 * k, 2.3, -2.34), V(-0.2 + 0.2 * k, 3.0, -2.34), 0.02, 6), C("#2a2a2e"));
  box3(b, -2.4, 0.4, -2.3, -0.6, 0.5, -1.5, W_("bnk", "#6a4426")); box3(b, -2.4, 0.5, -2.3, -0.6, 0.6, -1.5, C("#a89a80")); for (const x of [-2.3, -0.7]) box3(b, x - 0.04, 0, -1.6, x + 0.04, 0.4, -1.52, W_("bnk", "#6a4426"));
  for (let k = 0; k < 19; k++) b.add(new THREE.CylinderGeometry(0.022, 0.022, 4.4, 8).translate(-2.5 + 0.28 * k, 2.2, 0.75), C("#34343a")); for (const y of [0.35, 2.35]) box3(b, -2.6, y, 0.72, 2.6, y + 0.07, 0.78, C("#2a2a30"));
  // the gate
  const G = GTX; box3(b, G - 7, 0, -2.2, G - 1.15, 6.5, -1.6, BL); box3(b, G + 1.15, 0, -2.2, G + 7, 6.5, -1.6, BL); box3(b, G - 1.15, 3.1, -2.2, G + 1.15, 6.5, -1.6, BL); grime(b, G - 7, G - 1.15, -1.58, 6.5); grime(b, G + 1.15, G + 7, -1.58, 6.5); box3(b, G - 1.35, 0, -1.6, G - 1.1, 3.2, -1.45, C("#b8a484")); box3(b, G + 1.1, 0, -1.6, G + 1.35, 3.2, -1.45, C("#b8a484")); box3(b, G - 1.35, 3.0, -1.6, G + 1.35, 3.25, -1.45, C("#b8a484"));
  b.add(plane(G - 8, G + 8, -2.4, 14, 1, 0), lam("cobGt", () => ({ map: rep(cobbleHD(), 4, 4), color: "#d8c8b0" }))); box3(b, G - 1.2, 0, -4.4, G + 1.2, 4, -4.2, C("#2a221e")); sign3(b, "gef", "PRISON", G, 3.3, -1.38, 1.9, 0.5, "#2a2a30", "#e8dcc0", 190);
  for (const sd of [-1, 1]) grp(s, sd < 0 ? "gateL" : "gateR", [G + sd * 1.1, 0, -1.75], 0, (k) => { const x0 = sd < 0 ? 0 : -1.08, x1 = sd < 0 ? 1.08 : 0; box3(k, x0, 0.02, -0.05, x1, 3.0, 0.05, W_("gtW", "#5a3a22")); for (const y of [0.4, 1.5, 2.6]) box3(k, x0, y, 0.05, x1, y + 0.12, 0.07, C("#26262a")); for (let i = 0; i < 4; i++) for (const y of [0.46, 1.56, 2.66]) k.add(new THREE.SphereGeometry(0.03, 8, 6).translate(x0 + 0.15 + 0.26 * i, y, 0.08), C("#4a4a50")); });
};

// ---------------- CHURCH: nave x 0 (altar at -z), Caracas cathedral square x 40 ----------------
export const CAR = 40;
const churchSet = (s: SetBuild) => {
  const { b } = s, BL = lam("chW", () => ({ map: rep(plasterTex("chw", "#e4d2aa", "110,80,44"), 2, 1) })), Gd = C("#dcae3e"), Wh = C("#f4ead0");
  box3(b, -5, 0, -8.2, 5, 9, -8, BL); grime(b, -5, 5, -7.98, 8); for (const s2 of [-1, 1]) box3(b, s2 * 5 - 0.1, 0, -8, s2 * 5 + 0.1, 9, 9, BL); b.add(plane(-5, 5, -8, 10, 1, 0), lam("chF", () => ({ map: rep(stone("chf", ["#b89a78", "#8a6a54", "#c8ac88", "#9a7a60"]), 8, 12) })));
  for (const z of [-5.6, -2.4, 0.8]) for (const x of [-2.5, 2.5]) { column(b, x, 0, z, 4.6, 0.3); box3(b, x - 0.45, 4.6, z - 0.45, x + 0.45, 4.9, z + 0.45, Gd); for (let k = 0; k < 8; k++) { const a0 = (k / 8) * Math.PI, a1 = ((k + 1) / 8) * Math.PI; if (x < 0) b.add(beamBetween(V(2.5 * Math.cos(a0), 4.9 + 2.2 * Math.sin(a0), z), V(2.5 * Math.cos(a1), 4.9 + 2.2 * Math.sin(a1), z), 0.2, 8), Wh); } }
  // altar: gold reredos, round window, cross
  box3(b, -1.9, 0, -7.9, 1.9, 1.05, -6.9, Wh); box3(b, -2.0, 1.05, -7.95, 2.0, 1.15, -6.85, Gd); box3(b, -1.7, 1.15, -7.98, 1.7, 4.4, -7.8, C("#8a2a2a")); for (const x of [-1.7, -0.75, 0.75, 1.7]) column(b, x, 1.15, -7.7, 3.2, 0.13); box3(b, -1.95, 4.35, -7.98, 1.95, 4.65, -7.55, Gd); box3(b, -0.07, 1.9, -7.75, 0.07, 3.8, -7.65, Gd); box3(b, -0.5, 2.95, -7.75, 0.5, 3.1, -7.65, Gd);
  b.add(new THREE.CircleGeometry(1.1, 32).translate(0, 6.1, -7.96), lam("rose", () => ({ map: ctex("roseT", 400, 400, (g) => { for (let k = 0; k < 12; k++) { g.fillStyle = ["#d84a3a", "#f2c23a", "#3a7ab8", "#4a9a5a"][k % 4]; g.beginPath(); g.moveTo(200, 200); g.arc(200, 200, 198, (k / 12) * 6.2832, ((k + 1) / 12) * 6.2832); g.fill(); } g.strokeStyle = "#3a2a20"; g.lineWidth = 9; for (let k = 0; k < 12; k++) { g.beginPath(); g.moveTo(200, 200); g.lineTo(200 + 200 * Math.cos(k * 0.5236), 200 + 200 * Math.sin(k * 0.5236)); g.stroke(); } g.fillStyle = "#ffe8a0"; g.beginPath(); g.arc(200, 200, 60, 0, 6.3); g.fill(); g.stroke(); }), emissive: "#8a7050", emissiveIntensity: 0.4 }))); b.add(new THREE.TorusGeometry(1.14, 0.12, 8, 40).translate(0, 6.1, -7.94), Gd);
  // the coffin, the flag over it, his bicorne on top, four tall candles
  const D = WDM("cofP", "#5a3018"); box3(b, -1.15, 0.0, -1.35, 1.15, 0.62, -0.35, C("#6a1e24")); box3(b, -1.2, 0.58, -1.4, 1.2, 0.66, -0.3, Gd); box3(b, -0.98, 0.66, -1.2, 0.98, 1.12, -0.5, D); b.add(new THREE.PlaneGeometry(1.5, 0.46).translate(0, 0.9, -0.49), lam("cfF", () => ({ map: flagTex(2) }))); b.add(new THREE.PlaneGeometry(1.5, 0.72).rotateX(-Math.PI / 2).translate(0, 1.126, -0.85), C("#f2c830"));
  for (const [x, z] of [[-1.34, -0.4], [1.34, -0.4], [-1.34, -1.5], [1.34, -1.5]]) { b.add(new THREE.CylinderGeometry(0.16, 0.2, 0.08, 14).translate(x, 0.04, z), Gd); b.add(new THREE.CylinderGeometry(0.035, 0.035, 1.2, 10).translate(x, 0.65, z), Gd); b.add(new THREE.CylinderGeometry(0.05, 0.05, 0.4, 12).translate(x, 1.45, z), C("#fff6dc")); }
  // Caracas
  const Q = CAR; b.add(plane(Q - 24, Q + 24, -14, 26, 3, 0), plazaM()); b.add(plane(Q - 120, Q + 120, -140, -13, 10, -0.02), C("#8aa85a")); mtn(b, Q, -90, ["#5a8a6a", "#6a9a78", "#4e7c60"]); cathedral(b, Q, -9, "#f4ecd8", "#b8503a"); for (const x of [-9, 9]) palm(b, Q + x, -6.5, 8, 44 + x);
  for (const [dx, col] of [[-14, "#e0a878"], [14, "#c8d0a8"]] as [number, string][]) { box3(b, Q + dx - 4, 0, -14, Q + dx + 4, 5, -8, limeT("h" + dx, col)); box3(b, Q + dx - 4.3, 5, -14.3, Q + dx + 4.3, 5.4, -7.6, C("#a8503a")); for (const x of [-2.4, 0, 2.4]) box3(b, Q + dx + x - 0.5, 1, -8, Q + dx + x + 0.5, 3, -7.95, C("#3e5a4a")); }
  flag(s, "ven", Q + 2.0, 4.4, -2.6, 1.7, 1.1, () => flagTex(2)); b.add(beamBetween(V(Q + 1.98, 0, -2.6), V(Q + 1.98, 4.5, -2.6), 0.04, 8), C("#d8b040"));
};
export const BUILD: Record<SetId, (s: SetBuild) => void> = { office: officeSet, dock: dockSet, beach: beachSet, city: citySet, cell: cellSet, church: churchSet };

// ---------------- dynamic objects per shot ----------------
const T0s = (id: number) => SHOTS[id - 1].a / FPS, ST = T0s;
const handAt = (s: SetBuild, on: boolean, p: V3, ry: number, sc = 0.6) => { const h = s.dyn.hand; h.visible = on; if (on) { h.position.set(...p); h.rotation.set(0, ry, -0.12); h.scale.setScalar(sc); } };
/** ship offsets shared by POSE (hull) and STAGE (passengers) */
export const shipQ = (t: number, id: number): V3 => [id === 3 ? -1.2 + 0.8 * (t - T0s(3)) : id === 34 ? 0 : id === 37 ? 3 : 0.4, -1.2 + 0.05 * Math.sin(t * 1.6), -6.4];
export const shipS = (t: number): V3 => [SEA - 1.5 + 1.1 * (t - T0s(4)), 0.12 * Math.sin(t * 1.5), -8];
export const shipL = (t: number): V3 => [LAN - 3.0 + 1.5 * (t - T0s(30)), -0.9 + 0.07 * Math.sin(t * 1.5), -13];
export const POSE: Partial<Record<SetId, (s: SetBuild, t: number, id: number) => void>> = {
  office: (s, t, id) => {
    waveFlags(s, t); s.dyn.cash.visible = id === 1 || id === 5; s.dyn.pile.visible = id === 22 || id === 21; s.dyn.thick.visible = id === 16; s.dyn.gPas.visible = id === 40; s.dyn.globe.visible = id === 42;
    if (id === 42) { const u = t - T0s(42); s.dyn.ball.rotation.y = 5.5 * u * Math.exp(-0.35 * u); }
    if (id === 16) { const u = (t - T0s(16)) / 0.2; s.dyn.thick.position.y = 0.8 + (u < 1 ? 0.7 * (1 - u * u) : 0.02 * Math.exp(-4 * (u - 1)) * Math.abs(Math.sin(5 * (u - 1)))); }
    if (id === 22) { const u = (t * 1.6) % 1; handAt(s, true, [0.45, 1.08 + 0.12 * Math.sin(Math.PI * u), -0.7], -0.6, 0.9); } else if (id === 16) handAt(s, true, [0.5, 1.2 + 0.25 * smooth((t - T0s(16) - 0.15) / 0.4), -0.6], -0.5, 0.8); else s.dyn.hand.visible = false;
  },
  dock: (s, t, id) => { waveFlags(s, t); s.dyn.ship.position.set(...shipQ(t, id)); s.dyn.ship.visible = id !== 35 && id !== 36; s.dyn.ship2.position.set(...shipS(t)); s.dyn.ship2.rotation.z = 0.02 * Math.sin(t * 1.3); s.dyn.wakeA.position.x = shipS(t)[0] + 1; s.dyn.wakeB.position.x = shipS(t)[0] - 17; s.dyn.chest.visible = id === 7; },
  beach: (s, t, id) => { waveFlags(s, t); s.dyn.ship.visible = id === 24 || id === 29; s.dyn.ship.position.y = -0.8 + 0.08 * Math.sin(t * 1.4); s.dyn.shipB.visible = id === 30; s.dyn.shipB.position.set(...shipL(t)); s.dyn.boat.visible = id === 24; s.dyn.boat.position.set(LAN + 0.1, 0.02 * Math.sin(t * 3), -4.6 + 1.1 * easeOut((t - T0s(24)) / 1.2)); s.dyn.surf.position.z = -4.4 + 0.25 * Math.sin(t * 1.1); s.dyn.surf2.position.z = -7.2 + 0.4 * Math.sin(t * 0.9); },
  cell: (s, t, id) => { const k = id === 44 ? easeOut((t - T0s(44)) / 0.6) : 0; s.dyn.gateL.rotation.y = 1.5 * k; s.dyn.gateR.rotation.y = -1.5 * k; },
  church: (s, t) => { waveFlags(s, t); },
};

// ---------------- 2D cards ----------------
const sweat = (c: Ctx, p: V3, sz = 1) => { const u = (c.t * 1.4) % 1; card(c, "drop", 200, 300, (pen) => { pen.poly([[100, 30], [150, 190], [100, 260], [50, 190]], "#9ad4f4", 10); pen.ell(85, 170, 12, 22, "#e8f6ff", 0); }, [p[0], p[1] - 0.12 * u * sz, p[2]], 0.08 * sz, 0.12 * sz); };
const glow = (c: Ctx, p: V3, w: number, a = 1) => card(c, "glow" + q(a, 4), 256, 256, (pen) => { const g = pen.g, gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, `rgba(255,224,150,${0.5 * a})`); gr.addColorStop(1, "rgba(255,200,120,0)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); }, p, w, w, { glow: 1 });
const steam = (c: Ctx, p: V3, w: number, i = 0) => { for (let k = 0; k < 4; k++) { const u = (c.t * 0.7 + k / 4 + i * 0.13) % 1, v = q(0.38 * u, 12); card(c, `stm${v}`, 300, 300, (pen) => fxSmoke(pen, v, [236, 232, 226]), [p[0] - 0.6 * u, p[1] + 1.3 * u, p[2]], w * (0.5 + u), w * (0.5 + u)); } };
const dropIn = (c: Ctx, at0: number, key: string, cw: number, ch: number, d: (p: Pen) => void, p: V3, w: number, rot = 0) => { const u = (c.t - at0) / 0.22; if (u < 0) return; const y = p[1] + (u < 1 ? 1.0 * (1 - u * u) : 0.03 * Math.exp(-5 * (u - 1)) * Math.abs(Math.sin(6 * (u - 1)))); card(c, key, cw, ch, d, [p[0], y, p[2]], w, w * ch / cw, { rot: rot * Math.min(1, u) }); };
const bagK = (c: Ctx, p: V3, w: number, label: [string, string] = ["ALL MY","SAVINGS"]) => card(c, "bagK" + label[0], 400, 460, (pen) => { pen.poly([[130, 110], [60, 260], [50, 400], [110, 445], [290, 445], [350, 400], [340, 260], [270, 110]], "#c8a468", 14); pen.poly([[110, 60], [290, 60], [262, 118], [138, 118]], "#b89058", 12); pen.band([[126, 116], [274, 116]], "#7a4a24", 20, 5, "round"); txt(pen, label[0], 200, 270, 52, "#4a2a14", "900", "center", "Georgia, serif"); txt(pen, label[1], 200, 345, 52, "#4a2a14", "900", "center", "Georgia, serif"); }, p, w, w * 1.15);
/** Bank of Poyais dollar */
const note = (pen: Pen) => { pen.poly(rrect(14, 14, 986, 546, 10), "#f2e6c2", 14); pen.poly(rrect(44, 44, 956, 516, 6), null, 6); pen.poly(rrect(60, 60, 940, 500, 6), null, 3); txt(pen, "BANK of POYAIS", 500, 135, 92, "#2a5a3a", "900", "center", "Georgia, serif"); pen.ell(500, 290, 88, 88, "#e6d49c", 8); pen.poly([[480, 222], [520, 222], [520, 270], [568, 270], [568, 310], [520, 310], [520, 358], [480, 358], [480, 310], [432, 310], [432, 270], [480, 270]], "#2e8a4e", 5); for (const x of [190, 810]) { pen.ell(x, 290, 96, 76, "#dfe8c8", 8); txt(pen, "1", x, 296, 120, "#2a5a3a", "900", "center", "Georgia, serif"); } txt(pen, "ONE HARD DOLLAR", 500, 435, 70, "#2a2018", "900", "center", "Georgia, serif"); };
const noteC = (c: Ctx, p: V3, w: number, rot = 0) => card(c, "noteP", 1000, 560, note, p, w, w * 0.56, { rot });
const notes = (c: Ctx, o: V3, n: number, w = 0.2, sp = 1) => { for (let k = 0; k < n; k++) { const u = (c.t * 0.9 * sp + hh(k, 31)) % 1; card(c, "noteS", 300, 170, (pen) => { pen.poly(rrect(12, 12, 288, 158, 8), "#f2e6c2", 10); pen.ell(150, 85, 40, 40, "#2e8a4e", 6); pen.poly(rrect(30, 30, 270, 140, 4), null, 4); }, [o[0] + 1.0 * (hh(k, 32) - 0.5) * (0.4 + u), o[1] + 1.3 * u - 1.1 * u * u, o[2] + 0.1 * hh(k, 33)], w, w * 0.57, { rot: 5 * (hh(k, 34) - 0.5) + 4 * u }); } };
const coin = (pen: Pen) => { pen.ell(100, 100, 86, 86, "#f0c23a", 14); pen.ell(100, 100, 58, 58, null, 6); };
const coinsFly = (c: Ctx, o: V3, n: number, w = 0.1) => { for (let k = 0; k < n; k++) { const u = (c.t * 1.2 + hh(k, 41)) % 1; card(c, "coinP", 200, 200, coin, [o[0] + 0.9 * (hh(k, 42) - 0.5) * (0.3 + u), o[1] + 1.4 * u - 1.4 * u * u, o[2] + 0.05 * k], w, w); } };
const deed = (c: Ctx, p: V3, w: number, rot = 0) => card(c, "deedP", 600, 760, (pen) => { pen.poly(rrect(16, 16, 584, 744, 8), "#f6ecd0", 13); txt(pen, "LAND DEED", 300, 120, 86, "#7a1a18", "900", "center", "Georgia, serif"); txt(pen, "POYAIS", 300, 235, 112, "#2a5a3a", "900", "center", "Georgia, serif"); for (let k = 0; k < 5; k++) pen.stroke([[80, 340 + 52 * k], [520 - 60 * (k % 2), 340 + 52 * k]], 9, "#a89a78"); pen.ell(440, 640, 66, 66, "#c03028", 10); pen.ell(440, 640, 36, 36, null, 6); }, p, w, w * 760 / 600, { rot });
const soldK = (c: Ctx, at0: number, p: V3, w: number, rot: number) => { const u = (c.t - at0 + LEAD) / 0.14; if (u < 0) return; const k = 1 + 0.9 * (1 - clamp01(u)) ** 2; card(c, "soldP", 520, 220, (pen) => { pen.poly(rrect(16, 16, 504, 204, 20), "#fff4dc", 0); pen.g.strokeStyle = "#c8201c"; pen.g.lineWidth = 20; pen.g.strokeRect(26, 26, 468, 168); txt(pen, "SOLD", 260, 116, 160, "#c8201c", "900", "center", "Georgia, serif"); }, p, w * k, w * k * 0.423, { rot }); };
const contract = (c: Ctx, p: V3, w: number, n: number) => { const k = q(clamp01(n), 16); card(c, "contr" + k, 800, 1000, (pen) => { const g = pen.g; pen.poly(rrect(20, 20, 780, 980, 8), "#f6ecd0", 13); txt(pen, "OFFICIAL JOB", 400, 125, 92, "#4a3a28", "900", "center", "Georgia, serif"); pen.stroke([[90, 200], [710, 200]], 6, "#2a2018"); txt(pen, "BANK MANAGER", 400, 330, 76, "#7a1a18", "900", "center", "Georgia, serif"); txt(pen, "National Bank", 400, 455, 78, "#2a2018", "700", "center", "Georgia, serif"); txt(pen, "of POYAIS", 400, 560, 96, "#2a5a3a", "900", "center", "Georgia, serif"); pen.stroke([[90, 860], [520, 860]], 4, "#4a3a28"); g.save(); g.beginPath(); g.rect(80, 660, 460 * k, 260); g.clip(); g.strokeStyle = "#22306a"; g.lineWidth = 11; g.lineCap = "round"; g.beginPath(); for (let i = 0; i <= 90; i++) { const u = i / 90, x = 110 + 390 * u, y = 790 - (i < 10 ? 80 * Math.sin(i / 10 * 3.14) : 0) + 40 * Math.sin(u * 40) * (1 - 0.5 * u); if (i) g.lineTo(x, y); else g.moveTo(x, y); } g.stroke(); g.restore(); pen.ell(640, 800, 84, 84, "#c03028", 12); pen.ell(640, 800, 46, 46, null, 7); }, p, w, w * 1.25); };
const guide = (c: Ctx, p: V3, w: number, rot = 0) => card(c, "guideP", 700, 900, (pen) => { pen.poly(rrect(24, 20, 690, 890, 14), "#7a2428", 16); pen.poly(rrect(60, 56, 654, 854, 8), null, 6); pen.g.strokeStyle = "#e0b84a"; pen.g.lineWidth = 8; pen.g.strokeRect(74, 70, 566, 770); txt(pen, "POYAIS", 357, 190, 132, "#f2cc5a", "900", "center", "Georgia, serif"); txt(pen, "THE GUIDEBOOK", 357, 300, 58, "#f2e0b0", "700", "center", "Georgia, serif"); pen.poly([[150, 640], [564, 640], [564, 600], [150, 600]], "#f2cc5a", 8); for (let k = 0; k < 4; k++) pen.poly(rrect(185 + 100 * k, 470, 225 + 100 * k, 600, 3), "#f2cc5a", 7); pen.poly([[140, 470], [574, 470], [357, 365]], "#f2cc5a", 9); txt(pen, "355 pages", 357, 745, 70, "#f2e0b0", "italic 700", "center", "Georgia, serif"); }, p, w, w * 9 / 7, { rot });
const pagesC = (c: Ctx, at0: number, p: V3, w: number) => stay(c, at0, "p355", 700, 260, (pen) => { pen.poly(rrect(14, 20, 686, 240, 14), "#f6ecd0", 13); txt(pen, "355 PAGES", 350, 136, 124, "#7a1a18", "900", "center", "Georgia, serif"); }, p, w, w * 0.371, -0.04);
/** a picture of the opera house torn out of the guidebook */
const opPic = (c: Ctx, p: V3, w: number, kind: number, flip = false, rot = 0) => card(c, `opPic${kind}${flip}`, 800, 640, (pen) => { const g = pen.g; if (flip) { g.translate(800, 640); g.rotate(Math.PI); } pen.poly(rrect(16, 16, 784, 624, 6), "#f8eed2", 14); pen.poly(rrect(50, 50, 750, 520, 4), "#bfe0f0", 8); pen.poly([[50, 440], [750, 440], [750, 520], [50, 520]], "#cfe0a0", 6);
  if (kind === 0) { pen.poly(rrect(170, 280, 630, 450, 2), "#f6dfa0", 9); for (let k = 0; k < 5; k++) pen.poly(rrect(195 + 92 * k, 290, 225 + 92 * k, 450, 2), "#fffaf0", 7); pen.poly([[150, 285], [650, 285], [400, 150]], "#f2c85a", 10); txt(pen, "OPERA HOUSE", 400, 575, 62, "#7a1a18", "900", "center", "Georgia, serif"); }
  else if (kind === 1) { pen.poly(rrect(230, 300, 570, 450, 2), "#fff2d8", 9); for (const x of [200, 600]) { pen.poly(rrect(x - 45, 200, x + 45, 450, 2), "#fff2d8", 9); pen.ell(x, 200, 46, 46, "#e09a3a", 9, 180, 360); } pen.ell(400, 300, 110, 120, "#e09a3a", 10, 180, 360); pen.band([[400, 110], [400, 190]], "#e0b84a", 12, 6, "butt"); pen.band([[375, 140], [425, 140]], "#e0b84a", 12, 6, "butt"); pen.poly(rrect(365, 360, 435, 450, 30), "#4a3020", 7); txt(pen, "CATHEDRAL", 400, 575, 66, "#7a1a18", "900", "center", "Georgia, serif"); }
  else { pen.poly([[50, 250], [230, 210], [400, 250], [560, 190], [750, 230], [750, 520], [50, 520]], "#e6d2a0", 8); pen.poly([[300, 235], [400, 252], [560, 195], [660, 215], [640, 370], [430, 400], [290, 330]], "#d8766a", 8); pen.ell(470, 270, 14, 14, "#f2cc3a", 7); txt(pen, "St. Joseph", 480, 330, 62, "#3a1410", "900", "center", "Georgia, serif"); txt(pen, "MAP OF POYAIS", 400, 575, 60, "#7a1a18", "900", "center", "Georgia, serif"); }
}, p, w, w * 0.8, { rot });
const passC = (c: Ctx, p: V3, w: number, at0: number) => { card(c, "passP", 760, 980, (pen) => { pen.poly(rrect(20, 16, 744, 964, 12), "#f6ecd0", 14); txt(pen, "PASSEPORT", 380, 110, 98, "#26426a", "900", "center", "Georgia, serif"); pen.stroke([[80, 180], [680, 180]], 7, "#26426a"); pen.ell(380, 350, 92, 110, "#eac096", 10); pen.poly([[260, 560], [290, 470], [470, 470], [500, 560]], "#5a7a4a", 10); pen.ell(380, 262, 100, 46, "#5a3a22", 9, 180, 360); pen.ell(350, 345, 8, 11, INK, 0); pen.ell(412, 345, 8, 11, INK, 0); pen.stroke([[352, 398], [380, 406], [408, 398]], 8, INK); txt(pen, "DESTINATION", 380, 645, 62, "#4a3a28", "700", "center", "Georgia, serif"); txt(pen, "POYAIS", 380, 775, 150, "#b02a20", "900", "center", "Georgia, serif"); for (const y of [870, 910]) pen.stroke([[110, y], [650, y]], 7, "#a89a78"); }, p, w, w * 980 / 760, { rot: -0.03 }); stay(c, at0, "qmP", 300, 400, (pen) => fxQuestion(pen), [p[0] + 0.3 * w / 0.6, p[1] - 0.02, p[2] + 0.1], 0.26, 0.35, 0.15); };
const maize = (c: Ctx, at0: number, x: number, z: number, h: number, v: number) => { const k = pop(c.t, at0); if (k <= 0) return; const b2 = Math.round(2 * Math.sin(c.t * 2 + v)); card(c, `maize${v % 2}${b2}`, 400, 900, (pen) => { const s = 5 * b2; pen.band([[200, 890], [202, 500], [200 + s, 90]], "#6a9a3a", 30, 9, "round"); for (const [y, d, L] of [[760, 1, 150], [680, -1, 160], [560, 1, 170], [460, -1, 160], [330, 1, 130], [250, -1, 120]] as [number, number, number][]) pen.poly([[200, y], [200 + d * L * 0.5, y - 90], [200 + d * L, y - 40], [200 + d * L * 0.55, y - 45]], (y + v) % 3 ? "#7ab04a" : "#5a8a34", 9); for (const [x2, y] of [[245, 470], [150, 590]]) { pen.ell(x2, y, 36, 84, "#f6ca3a", 10); for (let i = -2; i <= 2; i++) pen.stroke([[x2 - 26, y + 26 * i], [x2 + 26, y + 26 * i]], 4, "#c8921e"); pen.poly([[x2 - 40, y + 20], [x2 - 24, y + 100], [x2, y + 110], [x2 + 24, y + 100], [x2 + 40, y + 20], [x2, y + 70]], "#8aba54", 8); } for (const d of [-1, 0, 1]) pen.stroke([[200 + s, 100], [200 + s + 46 * d, 20]], 12, "#d8b050"); }, [x, (h * k) / 2, z], h * 0.444 * k, h * k); };
const harvestT = (c: Ctx, at0: number, n: number, p: V3) => stay(c, at0, "hv" + n, 300, 300, (pen) => { pen.ell(150, 150, 128, 128, "#f2c23a", 16); txt(pen, String(n), 150, 162, 200, "#7a1a18", "900", "center", "Georgia, serif"); }, p, 0.36, 0.36);
const parrot = (c: Ctx, p: V3, w: number, mirror = false) => { const h = Math.floor(c.t * 5) % 4 === 0 ? 1 : 0; card(c, `parr${h}${mirror}`, 400, 560, (pen) => { const g = pen.g; if (mirror) { g.translate(400, 0); g.scale(-1, 1); } pen.poly([[170, 380], [120, 550], [165, 545], [200, 470], [215, 550], [250, 540], [240, 380]], "#2a6ab8", 11); pen.poly([[130, 210], [110, 330], [160, 430], [250, 430], [290, 320], [270, 200]], "#d8382c", 13); pen.poly([[140, 250], [120, 350], [170, 440], [210, 360], [200, 250]], "#f2c23a", 10); pen.poly([[132, 300], [125, 360], [170, 440], [205, 365], [196, 320]], "#2a7ac0", 9); pen.ell(215 + 8 * h, 140 + 6 * h, 88, 84, "#d8382c", 13); pen.ell(246 + 8 * h, 138 + 6 * h, 40, 38, "#fff6e0", 8); pen.ell(250 + 8 * h, 134 + 6 * h, 11, 13, INK, 0); pen.poly([[286 + 8 * h, 110 + 6 * h], [345 + 8 * h, 135 + 6 * h], [335 + 8 * h, 205 + 6 * h], [300 + 8 * h, 172 + 6 * h]], "#2e2a2e", 9); }, p, w, w * 1.4); };
const rain = (c: Ctx, p: V3, w: number) => { const k = Math.floor(c.t * 15) % 6; card(c, "rainP" + k, 700, 1100, (pen) => { const g = pen.g; g.lineCap = "round"; for (let i = 0; i < 70; i++) { const x = 760 * hh(i, k + 1), y = 1100 * hh(i, k + 20), L = 50 + 60 * hh(i, 3); g.strokeStyle = `rgba(206,220,240,${0.7 + 0.25 * hh(i, 5)})`; g.lineWidth = 2.6; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 0.16 * L, y + L); g.stroke(); } }, p, w, w * 1.571); };
const flame = (c: Ctx, p: V3, i: number) => { const k = Math.floor(c.t * 10 + i * 3) % 4; card(c, "flmP" + k, 200, 320, (pen) => { const s = [0, 10, -6, 5][k]; pen.poly([[100 + s, 24], [148, 150], [146, 230], [100, 290], [54, 230], [52, 150]], "#f8a032", 8); pen.poly([[100 + s * 0.6, 120], [124, 200], [100, 270], [76, 200]], "#fff0a0", 0); }, p, 0.1, 0.16); glow(c, p, 0.8, 0.8); };
const globeHand = (c: Ctx, p: V3) => card(c, "magP", 400, 520, (pen) => { pen.band([[230, 290], [330, 480]], "#7a4a28", 40, 11, "round"); pen.ell(170, 180, 130, 130, "#d8b040", 13); pen.ell(170, 180, 102, 102, "#d8ecf2", 9); pen.stroke([[120, 150], [160, 110]], 12, "#ffffff"); }, p, 0.32, 0.42);
const crown3 = (c: Ctx, p: V3, w: number, rot = 0) => card(c, "crwP", 300, 220, (pen) => fxCrown(pen), p, w, w * 0.733, { rot });
const bellW = (c: Ctx, p: V3, i: number) => { const u = (c.t * 1.2 + i * 0.5) % 1; card(c, "rngP" + q(u, 8), 300, 300, (pen) => { const g = pen.g, a = 1 - u; g.strokeStyle = `rgba(255,232,150,${0.9 * a})`; g.lineWidth = 12; for (const d of [0, Math.PI]) { g.beginPath(); g.arc(150, 150, 50 + 90 * u, d - 0.7, d + 0.7); g.stroke(); } }, p, 2.6, 2.6); };

// ---------------- cast ----------------
const MAC: Outfit = { nocock: true, jacket: "#2c3f82", pants: "#efe6d0", boots: "#1a161a", hat: "bicorne", hatCol: "#1e1c2c", trim: "#e0b84a", belt: null, buttons: "#f0c850", sash: "#2e9a56", skin: SKINS[0], moustache: "#9a4e24", sword: true } as Outfit;
const MACK: Outfit = { ...MAC, jacket: "#b8322a", hat: "beret", hatCol: "#26355e", sash: undefined, kilt: "#2a5a3e", belt: "#f0e8d4", sword: true } as Outfit;
const MACT: Outfit = { ...MAC, jacket: "#4a3a5a", hat: "tophat", sash: undefined, sword: false, pants: "#4a4450" } as Outfit;
const BANK: Outfit = { jacket: "#2e2a36", pants: "#5a5460", boots: "#16141a", hat: "tophat", buttons: "#e8c45a", skin: SKINS[1], moustache: "#5a3a22", build: "stout", belt: null } as Outfit;
const SET_ = (v: number, worn = false): Outfit => { const h = v % 4, o = h === 1 ? { jacket: ["#b85a5e", "#5a88a8", "#8a6aa0"][(v >> 2) % 3], pants: "#3a3440", boots: "#3a2a24", hat: "bonnet", hatCol: "#f0e0b8", dress: ["#8a3e52", "#3e6280", "#6a4a80"][(v >> 2) % 3], skin: SKINS[v % 3], belt: null } : { jacket: ["#6a7a4a", "#8a5a3a", "#4a6274", "#a87a3e"][(v >> 1) % 4], pants: ["#5a4a3a", "#3e3a44"][v % 2], boots: "#2e2018", hat: ["cap", "tophat", "hair", "slouch"][h === 0 ? 0 : h === 2 ? 2 : (v >> 2) % 2 ? 3 : 1], cap: "#6a5236", hair: ["#7a4a26", "#3a2a20", "#c08a48"][v % 3], hatCol: "#4a3a34", buttons: "#d8c090", skin: SKINS[v % 3], moustache: v % 5 === 3 ? "#5a3a22" : undefined, belt: null }; return { ...o, patches: worn } as Outfit; };
const KIDO: Outfit = { jacket: "#d89a3e", pants: "#4a5a7a", boots: "#3a2a20", hat: "cap", cap: "#8a4a34", build: "kid", skin: SKINS[0], belt: null } as Outfit;
const INV = (v: number): Outfit => ({ jacket: ["#3a3244", "#5a3a32", "#2e4440"][v % 3], pants: "#4a4450", boots: "#16141a", hat: "tophat", buttons: "#e8c45a", skin: SKINS[v % 3], moustache: ["#d8d0c4", undefined, "#7a4a2a"][v % 3], build: v % 2 ? "stout" : "adult", belt: null } as Outfit);
const OFFI: Outfit = { jacket: "#2e5648", pants: "#3a3640", boots: "#1e1a1a", hat: "hair", hair: "#a89c8c", buttons: "#e8c45a", skin: SKINS[0], moustache: "#8a7c6c", belt: null } as Outfit;
const GEND = (v: number): Outfit => ({ nocock: true, jacket: "#2f4a8a", pants: "#e8e0cc", boots: "#1a161a", hat: "bicorne", hatCol: "#1a1822", belt: "#f2ead6", buttons: "#e8e4d8", skin: SKINS[v % 3], moustache: "#2a1e18", build: v % 2 ? "stout" : "adult" } as Outfit);
const VEN = (v: number): Outfit => ({ jacket: "#26407c", pants: "#f0e8d4", boots: "#1a161a", hat: "shako", belt: "#f2c830", buttons: "#f0c850", skin: SKINS[(v % 3) + 1] ?? SKINS[1], moustache: v % 2 ? "#2a1a14" : undefined, rifle: true } as Outfit);
const GENV: Outfit = { nocock: true, jacket: "#b02a2e", pants: "#f0e8d4", boots: "#1a161a", hat: "bicorne", hatCol: "#1e1a24", trim: "#f0c850", belt: null, buttons: "#f0c850", sash: "#f2c830", skin: SKINS[2], moustache: "#1e1612" } as Outfit;
const CLERK: Outfit = { jacket: "#7a7a62", pants: "#4a4440", boots: "#2a1e18", hat: "hair", hair: "#c89a54", buttons: "#e0d0a0", skin: SKINS[0], belt: null } as Outfit;
const who = (c: Ctx, i: number, o: Outfit, key: string, p: V3, fo: FrontOpts & Act = {}, scale = 1, shadow = true) => pose(c, i, o, key, p[0], p[2], { mode: "stand", expr: "neutral", look: 0, ...fo }, scale, p[1], shadow);
const mac = (c: Ctx, p: V3, fo: FrontOpts & Act = {}, scale = 1, sh = true) => who(c, 1, MAC, "mac", p, { expr: "smug", ...fo }, scale, sh);
const stl = (c: Ctx, v: number, p: V3, fo: FrontOpts & Act = {}, scale = 1, worn = false, sh = true) => who(c, 20 + v, SET_(v, worn), `stl${v}${worn}`, p, fo, scale, sh);
const bounce = (t: number, i: number, h = 0.05) => h * Math.abs(Math.sin(t * 7 + i * 1.3));
const side = (c: Ctx, i: number, o: Outfit, key: string, p: V3, right: boolean, phase: number, expr: FrontOpts["expr"] = "stern", scale = 1) => { const pl = person(c.cam, { i, o, okey: key } as Who, p[0], p[1], p[2], { side: true, mirror: !right }, {}, { mode: "march", blink: lidAt(c.t, i), phase: q(phase % 1, 16), expr } as any, scale); c.out.places.push(pl); blob(c.out, p[0], p[1], p[2], scale); };
const talk = (t: number, a: FrontOpts["expr"], b2: FrontOpts["expr"]) => (Math.floor(t * 6) % 2 ? a : b2);

// ---------------- staging ----------------
export const STAGE: Record<number, StageFn> = {
  // 1 he sells the country over the desk
  1: (c) => { const s = Math.sin(c.t * 11); mac(c, [0.04, 0.2, -1.7], { expr: talk(c.t, "grin", "sing"), prop: "handsUp", lean: 0.03 * s }); stl(c, 0, [-0.62, 0, -0.25], { expr: "awe", look: 0.6, prop: "bills", lean: 0.05 + 0.02 * s }); stl(c, 1, [0.74, 0, -0.3], { expr: "grin", look: -0.6, prop: "coin", lean: -0.05 }); notes(c, [0.1, 1.0, -0.7], 10, 0.2, 1.1); coinsFly(c, [0.1, 1.0, -0.6], 6, 0.11); deed(c, [-0.26, 1.18 + 0.05 * s, -0.5], 0.34, 0.12); },
  2: (c) => { const t0 = ST(2); soldK(c, t0 + 0.05, [-0.3, 2.78, -2.5], 0.62, -0.14); soldK(c, t0 + 0.32, [0.3, 2.36, -2.45], 0.6, 0.12); soldK(c, t0 + 0.58, [-0.36, 2.12, -2.4], 0.58, 0.06); },
  // 3 the ship pulls out, everyone waves
  3: (c) => { const S = shipQ(c.t, 3); for (let k = 0; k < 13; k++) stl(c, k, [S[0] - 4.6 + 0.78 * k, S[1] + DK + 0.1 + bounce(c.t, k, 0.06), S[2] + 1.55 - 0.5 * (k % 2)], { expr: ["grin", "laugh", "smile", "awe"][k % 4] as any, prop: k % 3 === 0 ? "handsUp" : k % 3 === 1 ? "salute" : null }, 1, false, false); for (let k = 0; k < 3; k++) stl(c, k + 14, [-1.1 + 1.1 * k, 0, -1.3], { expr: "smile", prop: "handsUp", lean: 0.05 * Math.sin(c.t * 8 + k) }); },
  4: (c) => { const S = shipS(c.t); for (let k = 0; k < 12; k++) stl(c, k, [S[0] - 6 + 1.05 * k, S[1] + DK + 0.1, S[2] + 1.7 - 0.5 * (k % 2)], { expr: "smile", prop: k % 3 === 0 ? "handsUp" : null }, 1, false, false); gull(c, [S[0] - 3 + 1.2 * Math.sin(c.t), 8.4, -5], 1.3, 0); gull(c, [S[0] + 5, 10.5 + 0.4 * Math.sin(c.t * 2), -6], 1.0, 1); },
  // 5 all their savings
  5: (c) => { const u = smooth((c.t - ST(5) - 0.25) / 0.6); mac(c, [0.5, 0, -0.35], { look: -0.6, prop: "point" }); stl(c, 0, [-0.62, 0, 0.05], { expr: "smile", look: 0.6 }); stl(c, 1, [-1.05, 0, -0.6], { expr: "innocent", look: 0.6 }); who(c, 60, KIDO, "kido", [-0.16, 0, 0.3], { expr: "awe", look: 0.4 }, 0.72); bagK(c, [-0.36 + 0.62 * u, 1.14 + 0.12 * Math.sin(Math.PI * u), 0.45], 0.42); },
  6: (c) => { const u = c.t - ST(6); for (let k = 3; k >= 0; k--) { const v = easeOut((u - 0.06 * k) / 0.22); noteC(c, [0.02 + 0.06 * (k - 1), 1.3 + 0.13 * k - 0.9 * (1 - v), 0.2 - 0.06 * k], 0.76, (0.1 * (k - 1)) * v - 0.03); } },
  // 7 the bank manager
  7: (c) => { const u = clamp01((c.t - ST(7)) / 0.5); who(c, 2, BANK, "bank", [0.0, bounce(c.t, 0, 0.02), 0], { expr: "smug", prop: "case", look: 0.2 }); stl(c, 1, [-0.85, 0, -0.5], { expr: "awe", look: 0.7 }); void u; },
  8: (c) => { contract(c, [0, 1.36, 0.4], 0.72, (c.t - ST(8) - 0.1) / 0.8); },
  // 9 Gregor MacGregor
  9: (c) => { mac(c, [LX, 0, 0.1], { prop: "salute", expr: "grin", tilt: 3 * Math.sin(c.t * 4) }); stl(c, 3, [LX - 1.15, 0.1, -3.2], { expr: "awe", look: 0.6 }); stl(c, 1, [LX + 1.2, 0.1, -3.4], { expr: "awe", look: -0.6 }); },
  10: (c) => { const s = Math.sin(c.t * 9); who(c, 1, MACK, "mack", [LX, 0.05 * Math.abs(s), 0], { expr: "stern", prop: "swordUp", lean: 0.04 * s }); for (const d of [-1, 1]) who(c, 4 + d, { ...MACK, moustache: undefined, sword: false, rifle: true, skin: SKINS[1] } as Outfit, "mackS", [LX + 0.95 * d, 0, -1.1], { mode: "march", phase: c.t * 1.6, expr: "stern" }); },
  11: (c) => { mac(c, [LX + 0.36, 0, 0], { expr: talk(c.t, "sing", "grin"), prop: "handsUp", look: -0.4, lean: 0.03 * Math.sin(c.t * 6) }); stl(c, 0, [LX - 0.42, 0, 0.15], { expr: "awe", look: 0.8 }); stl(c, 1, [LX - 0.95, 0, -0.4], { expr: "awe", look: 0.8 }); stl(c, 6, [LX + 1.15, 0, -0.6], { expr: "awe", look: -0.8 }); },
  // 12 London
  12: (c) => { const u = c.t - ST(12); mac(c, [LX - 1.0 + 0.75 * u, 0, 0.1], { mode: "stroll", phase: c.t * 1.5, expr: "smug" }); for (let k = 0; k < 4; k++) who(c, 70 + k, INV(k), "inv" + k, [LX - 1.9 + 1.25 * k, 0.1, -3.4 - 0.4 * (k % 2)], { expr: "awe", look: 0.3 * Math.sin(u + k) }); },
  13: (c) => { const u = clamp01((c.t - ST(13)) / 0.35); mac(c, [LX, 0, 0], { expr: "smug", prop: "salute", tilt: 7 * smooth(u) }); for (const d of [-1, 1]) stl(c, d < 0 ? 0 : 5, [LX + 0.85 * d, 0, -0.7], { expr: "awe", look: -0.7 * d, tilt: -9 * d * smooth(u) }); crown3(c, [LX + 0.02, 2.26 - 0.5 * easeIn(u), 0.25], 0.42, 0.1 * (1 - u)); },
  14: (c) => { const t0 = ST(14) + 0.12, u = clamp01((c.t - t0) / 0.18); card(c, "pinP", 160, 300, (pen) => { pen.band([[80, 120], [80, 290]], "#b8b8c0", 12, 6, "butt"); pen.ell(80, 80, 62, 62, "#e03a30", 13); pen.ell(62, 62, 14, 16, "#ffd0c8", 0); }, [0.1, 2.98 + 0.5 * (1 - u), -2.4], 0.2, 0.375); },
  // 15 the guidebook
  15: (c) => { mac(c, [-0.02, 0, -0.1], { expr: "grin", prop: "handsUp", look: 0.1 }); guide(c, [0.02, 1.0, 0.45], 0.48, 0.04 * Math.sin(c.t * 5)); },
  16: (c) => { pagesC(c, ST(16) + 0.3, [0.1, 1.52, -0.75], 0.72); },
  // 17 gold
  17: (c) => { const s = Math.sin(c.t * 6); stl(c, 0, [RIV - 0.42, 0, 0.75], { expr: "laugh", prop: "coin", lean: 0.05 * s }); stl(c, 1, [RIV + 0.5, 0, 0.6], { expr: "awe", prop: "handsUp", look: -0.4 }); coinsFly(c, [RIV, 0.8, 0.9], 5, 0.12); for (let k = 0; k < 7; k++) { const v = (c.t * 1.3 + hh(k, 61)) % 1; card(c, "spkP", 200, 200, (pen) => pen.poly([[100, 10], [116, 84], [190, 100], [116, 116], [100, 190], [84, 116], [10, 100], [84, 84]], "#fff6c0", 6), [RIV - 1.6 + 3.2 * hh(k, 62), 0.2, -2 + 2 * hh(k, 63)], 0.3 * Math.sin(Math.PI * v), 0.3 * Math.sin(Math.PI * v)); } },
  // 18 three harvests
  18: (c) => { const t0 = ST(18); for (let k = 0; k < 18; k++) maize(c, t0 + 0.02 * k - 0.1 + 0.16 * Math.floor(k / 6), MAI - 1.75 + 0.66 * (k % 6) + 0.2 * (Math.floor(k / 6) % 2), -2.2 + 1.0 * (2 - Math.floor(k / 6)) - 0.6, 1.9 + 0.2 * hh(k, 3), k); for (let n = 1; n <= 3; n++) harvestT(c, t0 + 0.12 * n, n, [MAI - 0.52 + 0.52 * (n - 1), 1.95, 0.5]); },
  19: (c) => { for (let k = 0; k < 5; k++) who(c, 70 + k, k % 2 ? SET_(1 + 4 * k) : INV(k), "cit" + k, [-1.7 + 0.85 * k + 0.1 * (c.t - ST(19)), 0, -2.4 - 0.5 * (k % 2)], { mode: "stroll", phase: c.t * 1.2 + k * 0.3, expr: "smile" }); },
  20: (c) => { for (let k = 0; k < 4; k++) who(c, 70 + k, k % 2 ? SET_(1 + 4 * k) : INV(k), "cit" + k, [CAT - 1.5 + 1.0 * k, 0, -3.6 - 0.5 * (k % 2)], { expr: "awe" }); bellW(c, [CAT - 4.6, 10.9, -8.4], 0); bellW(c, [CAT + 4.6, 10.9, -8.4], 1); },
  // 21 investors
  21: (c) => { mac(c, [0.04, 0.2, -1.7], { expr: "grin", prop: "handsUp", lean: 0.03 * Math.sin(c.t * 10) }); for (let k = 0; k < 4; k++) { const d = k % 2 ? 1 : -1, j = k >> 1; who(c, 70 + k, INV(k), "inv" + k, [d * (0.64 + 0.5 * j), 0, -0.25 - 0.45 * j], { expr: ["grin", "laugh", "awe", "grin"][k] as any, prop: "bills", look: -0.6 * d, lean: 0.03 * Math.sin(c.t * 10 + k) }, 0.94); } notes(c, [0.04, 1.05, -0.6], 8, 0.19, 1.2); },
  22: (c) => { stay(c, ST(22) + 0.1, "p200", 900, 260, (pen) => { pen.poly(rrect(14, 20, 886, 240, 14), "#f6ecd0", 13); txt(pen, "£200,000", 450, 138, 170, "#7a1a18", "900", "center", "Georgia, serif"); }, [0.1, 1.5, -0.85], 0.8, 0.231, -0.03); coinsFly(c, [0.1, 1.0, -0.6], 5, 0.08); },
  // 23 the whole government
  23: (c) => { mac(c, [0, 0, -0.2], { expr: c.t > ST(23) + 0.6 ? "smug" : "innocent", prop: "shrug" }); stay(c, ST(23) + 0.05, "govP", 800, 300, (pen) => { pen.poly(rrect(14, 20, 786, 280, 12), "#f2e4c2", 13); txt(pen, "GOVERNMENT", 400, 105, 92, "#2a5a3a", "900", "center", "Georgia, serif"); txt(pen, "of POYAIS", 400, 212, 84, "#2a5a3a", "900", "center", "Georgia, serif"); }, [0, 0.8, 0.25], 0.78, 0.293); },
  // 24 the landing
  24: (c) => { const u = easeOut((c.t - ST(24)) / 1.2), z = -4.6 + 1.1 * u, y = 0.3; for (let k = 0; k < 4; k++) stl(c, k, [LAN - 0.95 + 0.66 * k, y, z - 0.1 - 0.1 * (k % 2)], { expr: ["grin", "awe", "smile", "grin"][k] as any, prop: k === 3 ? "handsUp" : k === 0 ? "salute" : null }, 0.95, false, false); const m = clamp01((c.t - ST(24)) / 1.5); stl(c, 6, [LAN - 0.75, 0, -1.9 + 0.9 * m], { mode: "march", phase: c.t * 1.6, expr: "smile", prop: "case" }); stl(c, 5, [LAN + 0.8, 0, -2.2 + 0.9 * m], { mode: "march", phase: c.t * 1.6 + 0.4, expr: "grin", prop: "case" }); },
  25: (c) => { stl(c, 0, [-0.05, 0, 0.1], { expr: c.t > ST(25) + 0.35 ? "shock" : "neutral", look: 0.2 }); opPic(c, [0.02, 1.0, 0.5], 0.62, 0, false, 0.03 * Math.sin(c.t * 6)); },
  26: (c) => { parrot(c, [0.45, 1.5, 0.3], 0.34, true); opPic(c, [-0.18, 1.25, 0.2], 0.62, 1, false, -0.05); },
  27: (c) => { stl(c, 3, [-0.36, 0, 0], { expr: "nervous", look: 0.6 }); stl(c, 1, [0.4, 0, -0.05], { expr: "shock", look: -0.6 }); opPic(c, [0.0, 0.98, 0.45], 0.6, 2, c.t > ST(27) + 0.3, 0.04 * Math.sin(c.t * 9)); sweat(c, [-0.12, 1.66, 0.2]); },
  // 28 just jungle
  28: (c) => { for (let k = 0; k < 7; k++) stl(c, k, [-1.45 + 0.48 * k, 0, 0.5 - 0.25 * (k % 2)], { expr: "awe", look: 0.4 * Math.sin(c.t * 1.5 + k) }, 0.95); parrot(c, [1.1, 3.1, -2.4], 0.5); parrot(c, [-1.2, 2.5, -2.2], 0.42, true); },
  29: (c) => { const j = (k: number) => 0.1 * Math.abs(Math.sin(c.t * 9 + k)); for (let k = 0; k < 3; k++) stl(c, k, [LAN - 0.78 + 0.78 * k, j(k), -1.1 - 0.3 * (k % 2)], { expr: "shock", prop: "handsUp", lean: 0.07 * Math.sin(c.t * 9 + k) }, 1, true); sayB(c, ST(29) + 0.15, "GO BACK!", [LAN + 0.36, 1.98, -0.8], 0.72, 4); },
  // 30 the second ship, very happy
  30: (c) => { const S = shipL(c.t); for (let k = 0; k < 13; k++) stl(c, k + 7, [S[0] - 5.4 + 0.92 * k, S[1] + DK + 0.1 + bounce(c.t, k, 0.08), S[2] + 1.6 - 0.5 * (k % 2)], { expr: k % 2 ? "laugh" : "grin", prop: k % 2 ? "handsUp" : "salute" }, 1, false, false); },
  31: (c) => { for (let k = 0; k < 11; k++) { const row = k < 5 ? 0 : 1; stl(c, k + 3, [LAN - 1.3 + (row ? 0.52 : 0.65) * (row ? k - 5 : k), 0, row ? -1.6 : -0.5], { expr: ["shock", "awe", "nervous", "sad"][k % 4] as any, look: 0.5 * Math.sin(k * 2), prop: row ? null : k % 2 ? "case" : null }); } },
  // 32 fever (told straight)
  32: (c) => { const b2 = 0.02 * Math.sin(c.t * 1.6); stl(c, 0, [CAM - 0.55, 0, 0], { mode: "sit", expr: "pained", tilt: 6, lean: b2 }, 1, true); stl(c, 1, [CAM + 0.1, 0, -0.45], { mode: "sit", expr: "sad", look: -0.6, tilt: -4 }, 1, true); stl(c, 6, [CAM + 0.72, 0, -0.1], { mode: "sit", expr: "dazed", tilt: -7, lean: -b2 }, 1, true); sweat(c, [CAM - 0.35, 1.05, 0.2]); rain(c, [CAM, 1.6, 1.2], 3.2); },
  33: (c) => { rain(c, [GRV, 1.6, 2.2], 3.2); stl(c, 1, [GRV + 0.66, 0, 0.9], { expr: "sad", look: -0.5, headTilt: 6 }, 1, true); },
  // 34 home again
  34: (c) => { const u = clamp01((c.t - ST(34)) / 2); for (let k = 0; k < 4; k++) stl(c, k, [-1.05 + 0.7 * k, 0, -1.5 + 1.0 * u - 0.35 * (k % 2)], { mode: "march", phase: c.t * 1.2 + 0.2 * k, expr: "sad" }, 1, true); },
  35: (c) => { stl(c, 0, [-0.35, 0, 0], { expr: talk(c.t, "sing", "stern"), prop: "point", look: 0.4 }, 1, true); who(c, 71, INV(1), "inv1", [0.55, 0, -0.1], { expr: "shock", look: -0.6, prop: "book" }); sayB(c, ST(35) + 0.2, "HE'S INNOCENT!", [-0.1, 1.86, 0.35], 0.66, 4); },
  36: (c) => { who(c, 80, CLERK, "clerk", [0.1, 0, 0], { expr: "shock", prop: c.t > ST(36) + 0.45 ? "handsUp" : null, look: 0.6 * Math.sin(c.t * 6) }); for (const [x, k] of [[-0.72, 0], [0.86, 6]] as P2[]) stl(c, k, [x, 0, 0.15], { expr: "stern", prop: "point", look: x < 0 ? 0.7 : -0.7 }, 1, true); sweat(c, [0.4, 1.66, 0.2]); },
  // 37 meanwhile
  37: (c) => { const u = c.t - ST(37); side(c, 1, MACT, "mact", [-0.9 + 0.75 * u, 0, 0], true, c.t * 1.5, "smug"); for (let k = 0; k < 2; k++) card(c, "nt" + k, 200, 260, (pen) => fxNote(pen, k), [-0.6 + 0.75 * u + 0.3 * k, 1.75 + 0.25 * ((c.t * 0.8 + 0.5 * k) % 1), 0.1], 0.14, 0.18); },
  // 38 Paris: the same desk, the same map
  38: (c) => { const s = Math.sin(c.t * 11); mac(c, [PAR + 0.04, 0.2, -1.7], { expr: talk(c.t, "grin", "sing"), prop: "handsUp", lean: 0.03 * s }); who(c, 72, INV(2), "inv2", [PAR - 0.62, 0, -0.25], { expr: "awe", look: 0.6, prop: "bills", lean: 0.05 }); stl(c, 5, [PAR + 0.74, 0, -0.3], { expr: "grin", look: -0.6, prop: "coin", lean: -0.05 }); notes(c, [PAR + 0.1, 1.0, -0.7], 8, 0.2, 1.1); },
  39: (c) => { const t0 = ST(39), V1 = (pen: Pen) => { pen.poly(rrect(16, 16, 604, 204, 20), "#fff4dc", 0); pen.g.strokeStyle = "#c8201c"; pen.g.lineWidth = 20; pen.g.strokeRect(26, 26, 568, 168); txt(pen, "VENDU", 310, 116, 150, "#c8201c", "900", "center", "Georgia, serif"); }; stay(c, t0 + 0.06, "vendu", 620, 220, V1, [PAR - 0.26, 2.8, -2.5], 0.72, 0.256, -0.12); stay(c, t0 + 0.36, "vendu", 620, 220, V1, [PAR + 0.24, 2.18, -2.45], 0.66, 0.234, 0.1); },
  // 40 the passport counter
  40: (c) => { who(c, 81, OFFI, "offi", [PAS, 0, -1.15], { expr: c.t > ST(40) + 0.9 ? "shock" : "neutral", look: 0.3 * Math.sin(c.t * 4) }); for (let k = 0; k < 2; k++) stl(c, [0, 5][k], [PAS - 0.66 + 1.36 * k, 0, 0.45], { expr: "grin", look: k ? -0.6 : 0.6, prop: "leaflet" }, 0.95); },
  41: (c) => { passC(c, [PAS - 0.02, 1.35, 0.6], 0.64, ST(41) + 0.35); },
  42: (c) => { who(c, 81, OFFI, "offi", [PAS - 0.36, 0.06, -1.0], { expr: "nervous", look: 0.4, headTilt: 6 * Math.sin(c.t * 3) }); globeHand(c, [PAS + 0.42 + 0.1 * Math.sin(c.t * 5), 1.5, 0.2]); stay(c, ST(42) + 0.35, "qmP2", 300, 400, (pen) => fxQuestion(pen), [PAS - 0.02, 1.95, -0.6], 0.22, 0.29); },
  43: (c) => { const s = Math.sin(c.t * 13), u = easeOut((c.t - ST(43)) / 0.22); mac(c, [PAR, 0.08 * Math.abs(s) * u, 0.1], { expr: "shock", prop: "handsUp", lean: 0.06 * s }); for (const d of [-1, 1]) who(c, 83 + d, GEND(d + 1), "gend" + d, [PAR + d * (1.6 - 0.9 * u), 0, 0.0], { expr: "stern", look: -0.6 * d, lean: -0.04 * d, prop: d < 0 ? "point" : null }); },
  // 44 and he walks
  44: (c) => { const u = clamp01((c.t - ST(44)) / 1.6); mac(c, [GTX, 0, -1.7 + 2.4 * u], { mode: "stroll", phase: c.t * 1.7, expr: "smug" }); who(c, 82, GEND(0), "gend-1", [GTX - 0.95, 0, -0.9], { expr: "stern", look: 0.6 }); who(c, 84, GEND(1), "gend1", [GTX + 0.95, 0, -0.9], { expr: "stern", look: -0.6 }); },
  45: (c) => { const on = c.t > ST(45) + 0.3; for (let k = 0; k < 6; k++) { const d = k < 3 ? -1 : 1, j = k % 3; who(c, 90 + k, VEN(k), "ven" + k, [CAR + d * (0.72 + 0.5 * j), 0.05 * Math.max(0, Math.sin(Math.PI * clamp01((c.t - ST(45) - 0.3) / 0.2))), -1.2 - 0.4 * j], { expr: "stern", prop: on ? "salute" : null }); } mac(c, [CAR, 0, 0.1], { expr: "grin", prop: c.t > ST(45) + 0.7 ? "salute" : null }); },
  46: (c) => { const u = smooth((c.t - ST(46) - 0.15) / 0.45); who(c, 96, GENV, "genv", [CAR - 0.52, 0, 0], { expr: "smile", look: 0.6, prop: "point" }); mac(c, [CAR + 0.5, 0, 0], { expr: "grin", look: -0.5 }); bagK(c, [CAR - 0.3 + 0.55 * u, 1.0 + 0.1 * Math.sin(Math.PI * u), 0.4], 0.42, ["PENSION", "for life"]); },
  // 47 the funeral, 48 the cathedral that exists
  47: (c) => { for (const d of [-1, 1]) { who(c, 90 + d, VEN(d + 1), "ven" + (d + 1), [d * 0.85, 0.12, -2.0], { expr: "stern", prop: "salute" }); who(c, 93 + d, VEN(d + 2), "ven" + (d + 2), [d * 1.45, 0.12, -2.5], { expr: "stern", prop: "salute" }); } card(c, "hatP", 520, 260, (pen) => { pen.poly([[20, 190], [90, 70], [260, 20], [430, 70], [500, 190], [390, 210], [260, 160], [130, 210]], "#1e1c2c", 14); pen.stroke([[60, 170], [120, 92], [260, 46], [400, 92], [460, 170]], 12, "#e0b84a"); pen.ell(350, 100, 26, 26, "#f2c830", 8); }, [0, 1.28, -0.7], 0.56, 0.28); [[-1.34, -0.4], [1.34, -0.4], [-1.34, -1.5], [1.34, -1.5]].forEach(([x, z], i) => flame(c, [x, 1.73, z], i)); },
  48: (c) => { for (let k = 0; k < 8; k++) { const d = k < 4 ? -1 : 1, j = k % 4; who(c, 90 + k, VEN(k), "ven" + k, [CAR + d * 1.15, 0, -5.6 + 1.5 * j], { expr: "stern", prop: "salute" }); } bellW(c, [CAR - 4.6, 10.9, -8.4], 0); bellW(c, [CAR + 4.6, 10.9, -8.4], 1); for (let k = 0; k < 6; k++) { const u = c.t - ST(48); gull(c, [CAR - 2 + 1.2 * k + 1.6 * u, 7.5 + 1.2 * hh(k, 3) + 1.6 * u, -6], 0.8, k); } },
};
const gull = (c: Ctx, p: V3, w: number, i: number) => { const k = Math.floor(c.t * 8 + i) % 4, a = [0.5, 0.1, -0.35, 0.1][k]; card(c, "gullP" + k, 500, 300, (pen) => { for (const d of [-1, 1]) pen.poly([[250, 150], [250 + d * 110, 150 - 120 * a - 26], [250 + d * 225, 150 - 190 * a], [250 + d * 120, 150 - 70 * a + 12]], "#f6f4ee", 10); pen.ell(250, 158, 46, 24, "#ffffff", 10); pen.poly([[292, 150], [322, 158], [292, 168]], "#f0a83a", 6); }, p, w, w * 0.6); };
