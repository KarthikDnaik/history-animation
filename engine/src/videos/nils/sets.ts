// Places and cast of "The army put a goat on trial" (Sergeant Bill, 5th Canadian Battalion, 1914-19; 9:16 short, house style).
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
const tree = (b: Batch, x: number, z: number, h: number, seed: number) => {
  const r = (k: number) => hh(seed, k);
  b.add(new THREE.CylinderGeometry(0.12 * h / 6, 0.22 * h / 6, h, 7).translate(x, h / 2, z), lam("trunkJ", () => ({ color: "#8a6844" })));
  const cols = ["#3e6a2e", "#4a7a34", "#35602a", "#56843a"];
  for (let k = 0; k < 4; k++) { const R = (0.35 + 0.2 * r(k)) * h / 3; b.add(new THREE.IcosahedronGeometry(R, 1).scale(1.2, 0.8, 1.1).translate(x + (r(k + 5) - 0.5) * h * 0.35, h * (0.85 + 0.2 * r(k + 9)), z + (r(k + 7) - 0.5) * h * 0.3), lam("leaf" + (k + seed) % 4, () => ({ color: cols[(k + seed) % 4] }))); }
};
const brickT = () => ctex("brkK", 512, 512, (g, r) => { g.fillStyle = "#d8bc98"; g.fillRect(0, 0, 512, 512); for (let y = 0, k = 0; y < 512; y += 32, k++) for (let x = -(k % 2) * 40; x < 512; x += 80) { const l = 0.85 + 0.3 * r(); g.fillStyle = `rgb(${Math.round(182 * l)},${Math.round(84 * l)},${Math.round(58 * l)})`; g.fillRect(x + 2, y + 2, 76, 28); } for (let i = 0; i < 14; i++) blot(g, r() * 512, r() * 512, U2(r, 40, 140), "50,26,16", 0.14); });
const tx = (g: CanvasRenderingContext2D, s: string, x: number, y: number, px: number, col: string, st = "bold") => { g.font = `${st} ${px}px Georgia, serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = col; g.fillText(s, x, y); };
/** the wall map: a coast that exists, a country that does not */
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
/** frozen Flanders mud: grey-brown earth, puddle stains, white hoar-frost patches */
const mudTex = () => ctex("mudF", 1024, 1024, (g, r) => {
  g.fillStyle = "#5e4c3a"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 90; i++) blot(g, r() * 1024, r() * 1024, U2(r, 40, 220), r() < 0.55 ? "64,48,34" : "150,130,104", U2(r, 0.1, 0.26));
  for (let i = 0; i < 70; i++) blot(g, r() * 1024, r() * 1024, U2(r, 30, 160), "226,228,230", U2(r, 0.06, 0.18));
  for (let k = 0; k < 1800; k++) { g.fillStyle = r() < 0.5 ? "rgba(250,250,246,0.35)" : "rgba(50,36,24,0.2)"; g.fillRect(r() * 1024, r() * 1024, 2 + 3 * r(), 2 + 3 * r()); }
  speck(g, r, 1024, 1024, 8000, 0.06);
});
const MUD = () => lam("mudM", () => ({ map: rep(mudTex(), 40, 40) }));
const EARTH = () => lam("earthM", () => ({ map: rep(mudTex(), 3, 1) , color: "#b8a890" }));
const BAG = (k: number) => lam("bag" + (k % 3), () => ({ color: ["#5e5034", "#584a30", "#64563a"][k % 3] }));
const PLANK = () => W_("revet", "#6a4a2c");
const crater = (b: Batch, x: number, z: number, r: number) => {
  b.add(new THREE.TorusGeometry(r, 0.18 * r, 6, 18).rotateX(Math.PI / 2).scale(1, 0.6, 1).translate(x, 0.02, z), lam("rimM", () => ({ color: "#6a5642" })));
  b.add(new THREE.CircleGeometry(r * 0.95, 18).rotateX(-Math.PI / 2).translate(x, 0.008, z), lam("holeM", () => ({ color: "#3e3430" })));
  b.add(new THREE.CircleGeometry(r * 0.55, 16).rotateX(-Math.PI / 2).translate(x + 0.1 * r, 0.012, z), lam("iceM", () => ({ color: "#9aa8b4" })));
};
const wire = (b: Batch, z: number, x0: number, x1: number) => {
  const Wm = lam("wireM", () => ({ color: "#3a3230" }));
  for (let x = x0; x <= x1; x += 2.2) {
    const h = 0.9 + 0.2 * hh(Math.round(x * 3), 7);
    b.add(beamBetween(V(x, 0, z), V(x + 0.05, h, z + 0.05), 0.035, 5), PLANK());
    if (x + 2.2 <= x1) for (const [y0, y1, dz] of [[0.3, 0.5, 0.0], [0.65, 0.75, 0.0], [0.2, 0.8, 0.12], [0.8, 0.2, -0.12]] as number[][]) b.add(beamBetween(V(x, y0 * h, z + dz), V(x + 2.2, y1 * h, z - dz), 0.009, 3), Wm);
  }
};
const bareTree = (b: Batch, x: number, z: number, H: number, seed: number, broken = false) => {
  const T = lam("bareT", () => ({ color: "#4a3a30" })), r = rng(seed);
  const top = broken ? H * 0.55 : H;
  b.add(beamBetween(V(x, 0, z), V(x + 0.1 * (r() - 0.5), top, z), 0.05 * H / 4 + 0.06, 7), T);
  if (!broken) for (let k = 0; k < 6; k++) { const y = H * (0.45 + 0.08 * k), a = 6.28 * r(), L = H * (0.35 - 0.04 * k); b.add(beamBetween(V(x, y, z), V(x + L * Math.cos(a), y + L * 0.7, z + L * Math.sin(a)), 0.025 + 0.01 * (6 - k) / 6, 5), T); }
};
const ruin = (b: Batch, x: number, z: number, w: number, h: number, seed: number) => {
  const Wl = lam("ruinW", () => ({ map: rep(plasterTex("ruin", "#c8b89c", "90,70,50"), 1, 1) }));
  const r = rng(seed);
  for (let k = 0; k < 5; k++) { const x0 = x - w / 2 + (w * k) / 5; b.add(boxGeo(V(x0, 0, z), V(x0 + w / 5, h * (0.4 + 0.6 * r()), z + 0.4)), Wl); }
  b.add(boxGeo(V(x - w / 2, 0, z), V(x - w / 2 + 0.4, h * 0.8, z + 3)), Wl);
  b.add(boxGeo(V(x - 0.4, 0.8, z + 0.41), V(x + 0.4, 2.0, z + 0.42)), C("#2a2430"));
};
const trainCar = (b: Batch, x: number, col: string) => { // windows are real holes, so soldiers can stand inside
  const B2 = C(col), Dk = C("#1e1c1c"), Cr = C("#e0c890"), L = 3.1, zf = -2.1, zb = -4.4;
  box3(b, x - L, 0.1, zb, x + L, 0.4, zf, Dk); box3(b, x - L, 0.4, zf - 0.08, x + L, 1.35, zf, B2); box3(b, x - L, 2.25, zf - 0.08, x + L, 2.8, zf, B2);
  box3(b, x - L, 0.4, zb, x + L, 2.8, zb + 0.08, C("#8a6a44")); box3(b, x - L, 0.4, zb, x - L + 0.08, 2.8, zf, B2); box3(b, x + L - 0.08, 0.4, zb, x + L, 2.8, zf, B2);
  for (let k = 0; k <= 5; k++) { const px = x - L + (k * 2 * L) / 5; box3(b, Math.max(x - L, px - 0.14), 1.35, zf - 0.08, Math.min(x + L, px + 0.14), 2.25, zf, B2); }
  box3(b, x - L, 1.28, zf, x + L, 1.36, zf + 0.04, Cr); box3(b, x - L, 2.25, zf, x + L, 2.31, zf + 0.04, Cr); box3(b, x - L - 0.1, 2.8, zb - 0.15, x + L + 0.1, 2.98, zf + 0.15, C("#4a4440"));
  for (let k = 0; k < 5; k += 2) { const px = x - L + ((k + 0.5) * 2 * L) / 5; box3(b, px - 0.02, 0.45, zf, px + 0.02, 1.28, zf + 0.02, Dk); b.add(new THREE.SphereGeometry(0.05, 8, 6).translate(px + 0.2, 1.1, zf + 0.04), Cr); }
};
const loco06 = (b: Batch, x: number) => {
  const G = C("#2e4a36"), Dk = C("#1e1c1c"), Rd = C("#a03428"), Br = C("#d0a040"), z = -3.25;
  box3(b, x - 2.6, 0.5, z - 1, x + 2.8, 0.75, z + 1, Rd); b.add(new THREE.CylinderGeometry(0.75, 0.75, 3.6, 24).rotateZ(Math.PI / 2).translate(x + 0.9, 1.6, z), G);
  for (const q2 of [0, 1.2, 2.3]) b.add(new THREE.CylinderGeometry(0.78, 0.78, 0.07, 24).rotateZ(Math.PI / 2).translate(x + q2, 1.6, z), Br);
  b.add(new THREE.CylinderGeometry(0.24, 0.18, 1.1, 14).translate(x + 2.2, 2.75, z), Dk); b.add(new THREE.SphereGeometry(0.34, 14, 10).translate(x + 0.9, 2.35, z), Br);
  box3(b, x - 2.5, 0.75, z - 1.1, x - 0.9, 2.9, z + 1.1, G); box3(b, x - 2.7, 2.9, z - 1.25, x - 0.7, 3.05, z + 1.25, Dk); box3(b, x - 2.1, 1.8, z + 1.1, x - 1.3, 2.6, z + 1.12, C("#ffd890"));
  for (const wx of [-1.7, -0.1, 1.5]) b.add(new THREE.CylinderGeometry(0.6, 0.6, 0.1, 20).rotateX(Math.PI / 2).translate(x + wx, 0.4, z + 1.05), Rd);
};

// =====================================================================================================================
// COURT (indoor): courtroom x 0 (dock at the origin, bench z -1.9), orderly room x OR 20, his quarters x QT 40, immigration x IM 60.
// RAIL: English station x 0, Broadview (prairie) x BV 100.
// FRONT: trench cutaway x 0 (ground top y GY, trench x -0.2 .. 1.9), camp yard x YD 60, shell crater x CR 120, no-man's-land x NM 180.
import { goatSide, GoatOpts, fxGas, fxGavel, penguinSide, PengOpts, fxRankBand } from "./toon";
export const OR = 20, QT = 40, IM = 60, BV = 100, YD = 60, CR = 120, NM = 180, GY = 1.1;

const unionT = () => ctex("unionJ", 900, 540, (g) => {
  g.fillStyle = "#26386e"; g.fillRect(0, 0, 900, 540);
  const L = (x0: number, y0: number, x1: number, y1: number, w: number, c: string) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); };
  L(0, 0, 900, 540, 108, "#f2ecdc"); L(900, 0, 0, 540, 108, "#f2ecdc"); L(0, 0, 900, 540, 40, "#b8303a"); L(900, 0, 0, 540, 40, "#b8303a");
  L(450, 0, 450, 540, 180, "#f2ecdc"); L(0, 270, 900, 270, 180, "#f2ecdc"); L(450, 0, 450, 540, 108, "#b8303a"); L(0, 270, 900, 270, 108, "#b8303a");
});
/** a whitewashed, timbered farm room: back wall z -2.9, floorboards, beams */
const barnRoom = (b: Batch, x: number, key: string, base: string, half = 4, floor: [number, number, number] = [150, 104, 64]) => {
  const W = lam("bw" + key, () => ({ map: rep(plasterTex("bw" + key, base, "110,78,44"), 2, 1) })), T = WDM("beamB", "#5e3e26");
  box3(b, x - half, 0, -3.1, x + half, 4.2, -2.9, W); for (const s of [-1, 1]) box3(b, x + s * half - 0.1, 0, -2.9, x + s * half + 0.1, 4.2, 7, W);
  grime(b, x - half, x + half, -2.88, 4.2); box3(b, x - half, 0, -2.9, x + half, 0.9, -2.82, WDM("wsB", "#7a5232")); box3(b, x - half, 0.88, -2.9, x + half, 0.96, -2.78, T);
  for (const dx of [-half + 0.15, -half / 2.4, half / 2.4, half - 0.15]) box3(b, x + dx - 0.09, 0, -2.92, x + dx + 0.09, 4.2, -2.76, T); box3(b, x - half, 3.1, -2.92, x + half, 3.28, -2.74, T);
  b.add(plane(x - half, x + half, -2.9, 8, 2, 0), lam("bf" + key, () => ({ map: rep(boardsTex("bf" + key, floor), 2, 2) }))); b.add(new THREE.PlaneGeometry(2 * half, 11).rotateX(Math.PI / 2).translate(x, 4.2, 2), C("#8a6a48"));
  for (let k = 0; k < 4; k++) box3(b, x - half, 3.95, -2.4 + 1.6 * k, x + half, 4.2, -2.15 + 1.6 * k, T);
};
const windowK = (b: Batch, x: number, y: number, w: number, h: number) => { const T = WDM("beamB", "#5e3e26"); b.add(new THREE.PlaneGeometry(w, h).translate(x, y, -2.75), lam("winBK", () => ({ color: "#e8f0e4", emissive: "#bcd0d0", emissiveIntensity: 0.35 }))); for (const s of [-1, 0, 1]) box3(b, x + s * w / 2 - 0.045, y - h / 2, -2.76, x + s * w / 2 + 0.045, y + h / 2, -2.7, T); for (const s of [-1, 0, 1]) box3(b, x - w / 2 - 0.05, y + s * h / 2 - 0.045, -2.76, x + w / 2 + 0.05, y + s * h / 2 + 0.045, -2.7, T); };
const lantern = (b: Batch, x: number, y: number, z: number) => { b.add(new THREE.CylinderGeometry(0.09, 0.1, 0.05, 12).translate(x, y, z), C("#3a3436")); b.add(new THREE.CylinderGeometry(0.07, 0.07, 0.17, 12).translate(x, y + 0.11, z), lam("lanG", () => ({ color: "#ffdf90", emissive: "#ffb040", emissiveIntensity: 2.2 }))); b.add(new THREE.ConeGeometry(0.1, 0.09, 12).translate(x, y + 0.24, z), C("#3a3436")); };
const sacks = (b: Batch, x: number, z: number, n: number, rows: number, y = 0, seed = 0) => { for (let r = 0; r < rows; r++) for (let i = 0; i < n; i++) b.add(new THREE.CapsuleGeometry(0.15, 0.3, 3, 8).rotateZ(Math.PI / 2).scale(1, 0.72, 1.05), BAG(i + r + seed), M4(x + i * 0.62 + (r % 2) * 0.31, y + 0.11 + r * 0.205, z)); };

const courtSet = (s: SetBuild) => {
  const { b } = s, G = WDM("dockW", "#8a5834"), Gd = WDM("dockD", "#6a4026");
  // --- the courtroom
  barnRoom(b, 0, "ct", "#dcc79c"); windowK(b, -2.55, 2.1, 1.0, 1.2); windowK(b, 2.6, 2.1, 1.0, 1.2);
  b.add(new THREE.PlaneGeometry(1.75, 1.05).translate(0, 2.55, -2.72), lam("unjM", () => ({ map: unionT() })));
  box3(b, -2.1, 0, -2.75, 2.1, 0.34, -1.1, WDM("dais", "#6e4a2c")); box3(b, -1.75, 0.34, -1.95, 1.75, 1.06, -1.4, lam("baize", () => ({ map: rep(plasterTex("baize", "#2f5a3e", "16,34,20"), 1, 1) }))); box3(b, -1.82, 1.06, -2.02, 1.82, 1.13, -1.34, G);
  for (const [x, w] of [[-1.2, 0.26], [0.95, 0.3], [1.35, 0.22]]) for (let k = 0; k < 3; k++) box3(b, x - w / 2 + 0.02 * k, 1.13 + 0.035 * k, -1.8, x + w / 2 + 0.01 * k, 1.163 + 0.035 * k, -1.5, C(["#b84a3a", "#e8d8b0", "#3a5a7a"][k]));
  // the prisoner's dock: low front, high side rail he leans on
  box3(b, -0.85, 0, -0.35, 0.95, 0.26, 0.6, Gd);
  for (let k = 0; k < 9; k++) box3(b, -0.85 + 0.2 * k + 0.005, 0, 0.6, -0.65 + 0.2 * k - 0.005, 0.58, 0.65, k % 2 ? G : WDM("dockW2", "#94603a")); box3(b, -0.9, 0.58, 0.56, 1.0, 0.66, 0.7, Gd);
  for (const [x, z, h] of [[-0.87, 0.62, 0.78], [0.95, 0.62, 1.05], [0.95, -0.35, 1.05], [-0.87, -0.35, 0.78]]) { box3(b, x - 0.05, 0, z - 0.05, x + 0.05, h, z + 0.05, Gd); b.add(new THREE.SphereGeometry(0.07, 12, 8).translate(x, h + 0.05, z), G); }
  box3(b, 0.9, 0.94, -0.35, 1.0, 1.02, 0.62, Gd); for (let k = 0; k < 4; k++) box3(b, 0.92, 0.26, -0.2 + 0.2 * k, 0.97, 0.94, -0.16 + 0.2 * k, G);
  // --- the orderly room
  barnRoom(b, OR, "or", "#cdb98c", 4, [132, 92, 60]); b.add(new THREE.PlaneGeometry(1.3, 0.95).translate(OR + 1.0, 2.45, -2.72), lam("norW", () => ({ map: norT() }))); deskK(b, OR, -1.35); windowK(b, OR + 1.9, 2.05, 1.0, 1.1); bookcase(b, OR - 1.9, -2.5, 1.2, 2.2, "#5a3a22");
  grp(s, "gOrd", [0, 0, 0], 0, (k) => sign3(k, "ordr", "ORDERLY ROOM", OR - 0.1, 2.15, -2.7, 1.7, 0.36, "#f2e4c2", "#2a2a1a", 105)); box3(b, OR + 0.55, 0.8, -1.5, OR + 0.95, 0.98, -1.2, C("#2a2628")); box3(b, OR + 0.6, 0.98, -1.5, OR + 0.9, 1.12, -1.42, C("#2a2628")); box3(b, OR + 0.64, 1.02, -1.47, OR + 0.86, 1.3, -1.46, C("#f6f0dc"));
  for (let k = 0; k < 4; k++) box3(b, OR - 0.85 + 0.01 * k, 0.8 + 0.05 * k, -1.55, OR - 0.45 + 0.015 * k, 0.845 + 0.05 * k, -1.2, C(["#7a2a28", "#33506a", "#4a5a34", "#8a6a34"][k]));
  grp(s, "shelf", [OR, 0, -1.35], 0, (k) => { const W = WDM("rackW", "#8a5c36"); box3(k, -0.5, 0.8, -0.2, 0.5, 0.84, 0.2, W); box3(k, -0.5, 1.5, -0.2, 0.5, 1.54, 0.2, W); box3(k, -0.5, 0.84, -0.2, -0.46, 1.5, 0.2, W); box3(k, 0.46, 0.84, -0.2, 0.5, 1.5, 0.2, W); box3(k, -0.5, 0.84, -0.2, 0.5, 1.5, -0.18, C("#2e1e16")); sign3(k, "rollS", "BATTALION ROLL", 0, 1.64, 0.2, 1.0, 0.18, "#f2e4c2", "#5a1e18", 92); });
  // --- his quarters: a stable stall with a cot
  barnRoom(b, QT, "qt", "#b89a6c", 4, [120, 84, 52]); for (let k = 0; k < 14; k++) box3(b, QT - 2.1 + 0.3 * k, 0, -2.6, QT - 1.82 + 0.3 * k, 1.75 + 0.04 * (k % 3), -2.54, k % 2 ? WDM("stlA", "#8a6038") : WDM("stlB", "#7c5430")); box3(b, QT - 2.15, 1.3, -2.54, QT + 2.1, 1.42, -2.46, Gd);
  for (const x of [-2.1, 2.05]) box3(b, QT + x - 0.08, 0, -2.6, QT + x + 0.08, 2.4, 0.2, WDM("stlA", "#8a6038"));
  b.add(new THREE.SphereGeometry(1, 24, 12).scale(1.75, 0.34, 1.1).translate(QT, 0.02, -0.6), lam("strM", () => ({ map: rep(strawTex(), 3, 2) }))); b.add(plane(QT - 2, QT + 2, -2.5, 1.6, 2, 0.012), lam("strF", () => ({ map: rep(strawTex(), 3, 3) })));
  sign3(b, "qrt", "SGT. BILL", QT, 2.0, -2.5, 1.25, 0.36, "#f2e4c2", "#5a1e18", 170, "PLEASE KNOCK"); lantern(b, QT + 1.35, 1.44, -2.4); b.add(new THREE.CylinderGeometry(0.2, 0.16, 0.28, 16).translate(QT - 1.3, 0.14, 0.2), C("#8a8e94"));
  // --- immigration
  wallRoom(b, IM, "im", "#9ab0a4", "#7e968a", "#b6c8bc"); grp(s, "gImm", [0, 0, 0], 0, (k) => sign3(k, "immi", "IMMIGRATION", IM, 2.42, -2.55, 2.3, 0.5, "#f2e4c2", "#26386e", 135)); box3(b, IM - 1.6, 0, -0.9, IM + 1.6, 1.0, -0.35, WDM("ctrI", "#7a4a2a")); box3(b, IM - 1.68, 1.0, -0.98, IM + 1.68, 1.08, -0.27, WDM("ctrT", "#96623a"));
  for (const dx of [-1.2, -0.4, 0.4, 1.2]) box3(b, IM + dx - 0.32, 0.15, -0.35, IM + dx + 0.32, 0.85, -0.32, WDM("ctrP", "#8a5632")); b.add(new THREE.PlaneGeometry(0.95, 0.57).translate(IM - 1.75, 1.9, -2.6), lam("unjM", () => ({ map: unionT() }))); b.add(new THREE.CylinderGeometry(0.06, 0.08, 0.05, 14).translate(IM + 0.75, 1.105, -0.5), C("#2a2628")); b.add(new THREE.CylinderGeometry(0.02, 0.02, 0.1, 8).translate(IM + 0.75, 1.17, -0.5), C("#7a3a28"));
  const h = handMesh(); s.root.add(h); s.dyn.hand = h;
};

const wheatT = () => ctex("wheatB", 1024, 1024, (g, r) => { g.fillStyle = "#d8ac4c"; g.fillRect(0, 0, 1024, 1024); for (let i = 0; i < 60; i++) blot(g, r() * 1024, r() * 1024, U2(r, 40, 220), r() < 0.5 ? "150,100,36" : "255,226,140", U2(r, 0.08, 0.2)); for (let k = 0; k < 5000; k++) { const x = 1024 * r(), y = 1024 * r(); g.strokeStyle = ["rgba(160,110,36,0.6)", "rgba(250,216,120,0.7)", "rgba(206,160,64,0.6)"][k % 3]; g.lineWidth = 2.4; g.beginPath(); g.moveTo(x, y); g.lineTo(x + U2(r, -5, 5), y - U2(r, 8, 22)); g.stroke(); } });
const clapT = (k: string, base: string) => ctex("clap" + k, 512, 512, (g, r) => { g.fillStyle = base; g.fillRect(0, 0, 512, 512); for (let y = 0; y < 512; y += 32) { g.fillStyle = "rgba(40,16,10,0.45)"; g.fillRect(0, y, 512, 4); g.fillStyle = `rgba(255,236,210,${0.05 + 0.08 * r()})`; g.fillRect(0, y + 5, 512, 10); } for (let i = 0; i < 18; i++) blot(g, r() * 512, r() * 512, U2(r, 30, 120), r() < 0.6 ? "50,20,12" : "255,230,200", 0.1); });
const railTrack = (b: Batch, x0: number, x1: number, z: number, y: number) => { for (const dz of [-0.7, 0.7]) box3(b, x0, y + 0.08, z + dz - 0.04, x1, y + 0.18, z + dz + 0.04, C("#6a6058")); for (let x = x0; x < x1; x += 0.8) box3(b, x, y, z - 1.1, x + 0.3, y + 0.08, z + 1.1, C("#5a4230")); };
/** the orange crate: slatted front, stencil; top y H */
const orangeCrate = (b: Batch, w: number, H: number, d: number) => { const A = WDM("ocA", "#c89a5c"), B2 = WDM("ocB", "#b88648"), S = (y0: number, y1: number, z: number) => box3(b, -w / 2, y0, z - 0.02, w / 2, y1, z + 0.02, y0 > 0.3 ? A : B2);
  box3(b, -w / 2, 0, -d / 2, w / 2, 0.04, d / 2, B2); for (const z of [-d / 2, d / 2]) { S(0.02, 0.2, z); S(0.27, 0.55, z); S(H - 0.14, H, z); } for (const x of [-w / 2, w / 2]) for (const [y0, y1] of [[0.02, 0.2], [0.27, 0.55], [H - 0.14, H]]) box3(b, x - 0.02, y0, -d / 2, x + 0.02, y1, d / 2, B2); for (const x of [-w / 2, w / 2]) for (const z of [-d / 2, d / 2]) box3(b, x - 0.05, 0, z - 0.05, x + 0.05, H + 0.03, z + 0.05, A);
  b.add(new THREE.PlaneGeometry(w * 0.8, 0.24).translate(0, 0.41, d / 2 + 0.026), lam("ocS", () => ({ map: ctex("ocS", 800, 240, (g) => { g.clearRect(0, 0, 800, 240); g.fillStyle = "#7a2a18"; g.font = "900 168px 'Courier New', monospace"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("ORANGES", 400, 126); }), transparent: true }))); };
const railSet = (s: SetBuild) => {
  const { b } = s;
  // --- Amesbury, England
  b.add(plane(-40, 40, -1.75, 16, 1, 0), lam("plfE", () => ({ map: rep(stone("plfe", ["#c4b698", "#b6a888", "#ccbe9e", "#aa9c7e"]), 40, 9) }))); box3(b, -40, -0.6, -1.95, 40, 0.01, -1.75, C("#e8e0c8")); b.add(plane(-40, 40, -14, -1.9, 1, -0.6), lam("blsE", () => ({ map: rep(stone("blse", ["#7a6a58", "#6a5a4a", "#8a7a66", "#5a4c3e"]), 30, 6) })));
  b.add(plane(-200, 49, -300, -13, 1, -0.4), lam("grsE", () => ({ map: rep(grassHD(), 40, 40), color: "#a8ac80" }))); for (let k = 0; k < 11; k++) linden(b, -22 + 5 * k, -16 - 2 * (k % 2), 8, k + 3);
  grp(s, "train", [0, 0, 0], 0, (k) => { trainCar(k, 0, "#6e3a2c"); trainCar(k, -6.6, "#6e3a2c"); trainCar(k, 6.6, "#6e3a2c"); loco06(k, 12.6); });
  grp(s, "amSign", [0, 0, 0], 0, (k) => { for (const x of [-2.5, -0.9]) box3(k, x - 0.05, 0, -1.5, x + 0.05, 2.3, -1.42, C("#e8e0c8")); sign3(k, "ames", "AMESBURY", -1.7, 2.1, -1.4, 1.7, 0.42, "#f6f0dc", "#2a2a2a", 170); });
  const crateG = grp(s, "crate", [0, 0, 0], 0, (k) => orangeCrate(k, 1.35, 0.8, 0.7)); void crateG;
  grp(s, "fruit", [0, 0, 0], 0, (k) => { for (let i = 0; i < 60; i++) k.add(new THREE.SphereGeometry(0.075, 12, 9).translate(-0.58 + 0.145 * (i % 9), 0.72 + 0.1 * hh(i, 3) + 0.05 * (i > 35 ? 1 : 0), -0.26 + 0.13 * Math.floor((i % 45) / 9)), lam("org" + (i % 3), () => ({ color: ["#f08a24", "#f49a30", "#e07a1c"][i % 3] }))); });
  grp(s, "pile", [0, 0, 0], 0, (k) => { for (let i = 0; i < 70; i++) { const L = i < 40 ? 0 : i < 60 ? 1 : 2, R = [0.62, 0.4, 0.16][L] * Math.sqrt(hh(i, 5)), a = 6.28 * hh(i, 6); k.add(new THREE.SphereGeometry(0.08, 12, 9).translate(R * Math.cos(a) * 1.3, 0.08 + 0.13 * L, R * Math.sin(a)), lam("org" + (i % 3), () => ({ color: ["#f08a24", "#f49a30", "#e07a1c"][i % 3] }))); } });
  // --- Broadview, Saskatchewan
  b.add(plane(BV - 50, BV + 400, -400, -5.4, 1, -0.45), lam("wheatM", () => ({ map: rep(wheatT(), 60, 60) }))); b.add(plane(BV - 45, BV + 45, -1.7, 12, 1, 0), lam("plfB", () => ({ map: rep(boardsTex("plfb", [176, 132, 84]), 14, 3) }))); box3(b, BV - 45, -0.6, -1.9, BV + 45, 0.01, -1.7, WDM("pfe", "#7a5634")); b.add(plane(BV - 45, BV + 45, -5.4, -1.9, 1, -0.6), lam("blsB", () => ({ map: rep(stone("blsb", ["#a89070", "#98805f", "#b8a080"]), 30, 3) }))); railTrack(b, BV - 45, BV + 45, -3.3, -0.6);
  for (const [x, z, h, c2] of [[-9, -42, 15, "#a84a34"], [-2.5, -46, 13, "#c8b48a"], [13, -60, 16, "#7a8a6a"]] as [number, number, number, string][]) { box3(b, BV + x - 2.6, -0.5, z - 2.6, BV + x + 2.6, h * 0.7, z + 2.6, lam("elv" + c2, () => ({ map: rep(clapT("e" + c2, c2), 2, 4) }))); box3(b, BV + x - 1.3, h * 0.7, z - 1.6, BV + x + 1.3, h, z + 1.6, lam("elv" + c2, () => ({ map: rep(clapT("e" + c2, c2), 2, 4) }))); b.add(new THREE.ConeGeometry(3.9, 1.8, 4).rotateY(Math.PI / 4).translate(BV + x, h * 0.7 + 0.5, z), C("#4a3a34")); b.add(new THREE.ConeGeometry(2.2, 1.4, 4).rotateY(Math.PI / 4).translate(BV + x, h + 0.6, z), C("#4a3a34")); }
  grp(s, "bvSign", [BV, 0, 0], 0, (k) => { for (const x of [-0.85, 0.85]) box3(k, x - 0.05, 0, -1.5, x + 0.05, 2.15, -1.42, C("#efe6d0")); sign3(k, "brdv", "BROADVIEW", 0, 1.95, -1.4, 2.0, 0.42, "#f6f0dc", "#7a2a1c", 160); });
  grp(s, "trainB", [BV, 0, 0], 0, (k) => { trainCar(k, 0, "#2e4a3e"); trainCar(k, -6.6, "#2e4a3e"); trainCar(k, 6.6, "#2e4a3e"); });
};

const rootsT = () => ctex("rootsB", 1024, 512, (g, r) => { g.fillStyle = "#7c5a3a"; g.fillRect(0, 0, 1024, 512); for (let i = 0; i < 70; i++) blot(g, r() * 1024, r() * 512, U2(r, 30, 160), r() < 0.6 ? "62,40,24" : "176,134,90", U2(r, 0.1, 0.26)); g.fillStyle = "#4a3826"; g.fillRect(0, 0, 1024, 34); for (let k = 0; k < 40; k++) { g.fillStyle = ["#a89478", "#8e7a62", "#b8a488"][k % 3]; g.strokeStyle = "#3a2618"; g.lineWidth = 5; g.beginPath(); g.ellipse(r() * 1024, 70 + r() * 420, U2(r, 10, 30), U2(r, 8, 20), r() * 3, 0, 6.3); g.fill(); g.stroke(); } for (let k = 0; k < 26; k++) { let x = r() * 1024, y = 30; g.strokeStyle = "#4e3420"; g.lineWidth = U2(r, 3, 7); g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 5; j++) { x += U2(r, -26, 26); y += U2(r, 14, 36); g.lineTo(x, y); } g.stroke(); } speck(g, r, 1024, 512, 5000, 0.07); });
const frontSet = (s: SetBuild) => {
  const { b } = s, RT = lam("rootsM", () => ({ map: rep(rootsT(), 3, 1) }));
  // --- the trench, cut open like a doll's house (front face z 1.2)
  for (const [x0, x1] of [[-60, -0.25], [1.95, 28]]) { b.add(plane(x0, x1, -200, 1.2, 1, GY), lam("mudTop", () => ({ map: rep(mudTex(), 12, 40) }))); b.add(quad(V(x0, 0, 1.2), V(x1, 0, 1.2), V(x1, GY, 1.2), V(x0, GY, 1.2)), RT); }
  b.add(plane(-60, 28, -8, 16, 1, 0), lam("mudLo", () => ({ map: rep(mudTex(), 18, 5) })));
  b.add(plane(-0.25, 1.95, -200, -8, 1, GY + 0.001), lam("mudTop", () => ({ map: rep(mudTex(), 12, 40) })));
  for (const [x, d] of [[-0.25, 1], [1.95, -1]]) { box3(b, Math.min(x, x + 0.06 * d), 0, -8, Math.max(x, x + 0.06 * d), GY + 0.06, 1.2, PLANK()); for (let z = -7; z < 1.2; z += 1.1) box3(b, x + 0.06 * d - 0.05, 0, z - 0.05, x + 0.06 * d + 0.05, GY + 0.2, z + 0.05, PLANK()); }
  box3(b, -0.2, 0, -8.2, 1.9, GY + 0.02, -8, RT); for (let z = -7.8; z < 1.1; z += 0.3) box3(b, 0.1, 0.02, z, 1.6, 0.07, z + 0.22, WDM("duckB", "#8a6440"));
  sacks(b, 2.25, 0.85, 5, 2, GY, 1); sacks(b, 2.25, -1.4, 8, 3, GY, 2); for (const z of [-9, -14]) for (let x = -20; x < 22; x += 2.2) if (x < -1.5 || x > 2) { b.add(beamBetween(V(x, GY, z), V(x + 0.05, GY + 1, z), 0.035, 5), PLANK()); b.add(beamBetween(V(x, GY + 0.4, z), V(x + 2.2, GY + 0.8, z), 0.012, 3), C("#3a3230")); b.add(beamBetween(V(x, GY + 0.85, z), V(x + 2.2, GY + 0.4, z), 0.012, 3), C("#3a3230")); }
  for (const [x, z, h, k] of [[-5.5, -7, 4.2, 1], [6, -10, 5, 2], [-11, -16, 5, 3], [3.6, -20, 5.5, 4], [12, -18, 5, 7], [-3.4, -24, 5.4, 9]] as number[][]) bareTree(b, x, z, h + GY, k, k % 3 === 1); ruin(b, -9, -30, 7, 6, 3); ruin(b, 9, -34, 8, 6, 5);
  // --- flat mud everywhere east of x 30
  b.add(plane(30, 420, -260, 120, 1, 0), lam("mudE", () => ({ map: rep(mudTex(), 52, 50) }))); hills(b, 130, -190, 260, 16, 10, 4, lam("hillB", () => ({ color: "#9a9078" })));
  // --- the camp yard
  for (const [x, z, sc, ry] of [[-4.2, -6.5, 1, 0.1], [4.6, -7.2, 1, -0.1], [-9.6, -8, 1, 0], [0.4, -12, 1, 0], [10.2, -9, 1, 0]] as number[][]) tentG(b, YD + x, z, sc, ry); b.add(plane(YD - 14, YD + 14, -5, 10, 1, 0.01), lam("yrdM", () => ({ map: rep(mudTex(), 4, 2), color: "#d8c890" })));
  for (let k = 0; k < 10; k++) linden(b, YD - 20 + 4.6 * k, -20 - 2 * (k % 2), 8, k + 5); crate(b, YD + 2.1, 0, -2.4, 0.8, 0.2); crate(b, YD + 2.9, 0, -2.7, 0.7, -0.2); crate(b, YD + 2.2, 0.8, -2.45, 0.6, 0.5);
  // --- the crater: a bowl of earth, its front third cut away for the lens
  { const pr = [[0, 0.02], [1.1, 0.05], [2.0, 0.4], [2.7, 1.25], [3.2, 1.6], [4.2, 1.2], [5.6, 0.0]].map(([x, y]) => new THREE.Vector2(x, y)); b.add(new THREE.LatheGeometry(pr, 48, Math.PI * 0.42, Math.PI * 1.16).translate(CR, 0.01, 0), lam("crtM", () => ({ map: rep(rootsT(), 4, 2), side: THREE.DoubleSide, color: "#d8c4a4" }))); b.add(new THREE.CircleGeometry(1.1, 24).rotateX(-Math.PI / 2).scale(1.2, 1, 0.7).translate(CR + 0.6, 0.06, -0.3), C("#6e7a7a")); }
  for (const [x, z, h, k] of [[-5.2, -7, 4.6, 12], [5.6, -8, 5.2, 13], [1.6, -14, 5.6, 14]] as number[][]) bareTree(b, CR + x, z, h, k, k === 13);
  // --- no-man's-land
  wire(b, -4.2, NM - 15, NM + 15); for (const [x, z, r] of [[-3.2, -2.6, 0.8], [3.4, -3, 0.9], [1.6, -6.6, 1.1], [-5, -7, 1.2], [6, 0.6, 0.8]]) crater(b, NM + x, z, r); for (const [x, z, h, k] of [[-3.6, -6.4, 4.4, 21], [3.9, -8, 5.2, 22], [-8, -12, 5, 23], [8.4, -13, 5.4, 25], [0.8, -17, 5.6, 26]] as number[][]) bareTree(b, NM + x, z, h, k, k === 21); ruin(b, NM - 5, -26, 7, 5, 11); ruin(b, NM + 9, -30, 8, 5, 12);
  grp(s, "scorch", [-1.0, GY, 0.1], 0, (k) => { k.add(new THREE.TorusGeometry(0.5, 0.16, 8, 22).rotateX(Math.PI / 2).scale(1.2, 0.7, 0.8), C("#6a4c34")); k.add(new THREE.CircleGeometry(0.5, 22).rotateX(-Math.PI / 2).scale(1.2, 1, 0.8).translate(0, 0.03, 0), C("#241a18")); });
  grp(s, "para", [NM, 0, 0], 0, (k) => { box3(k, -9, 0, -1.9, 9, 1.0, -1.1, RT); sacks(k, -8.6, -1.02, 28, 5, 0, 3); sacks(k, -8.5, -1.3, 28, 1, 1.0, 4); });
};

// ZOO (Edinburgh, "Penguins Rock"): parade lawn + enclosure x 0 (fence z -2.4, pool z -3..-7, rock wall z -8), colony rocks close-up x ZR 40.
export const ZR = 40;
const norT = () => ctex("norF", 880, 640, (g) => { g.fillStyle = "#ba0c2f"; g.fillRect(0, 0, 880, 640); g.fillStyle = "#ffffff"; g.fillRect(240, 0, 160, 640); g.fillRect(0, 240, 880, 160); g.fillStyle = "#00205b"; g.fillRect(280, 0, 80, 640); g.fillRect(0, 280, 880, 80); });
const rockM = (k: number) => lam("rockZ" + (k % 3), () => ({ map: rep(stone("rkz" + (k % 3), [["#9a948a", "#8a847a", "#a8a296", "#7c766c"], ["#a49a88", "#948a78", "#b2a894", "#867c6a"], ["#8e8c86", "#7e7c76", "#9c9a92", "#706e68"]][k % 3]), 2, 2) }));
const boulder = (b: Batch, x: number, y: number, z: number, sx: number, sy: number, sz: number, k: number) => b.add(new THREE.IcosahedronGeometry(1, 1).scale(sx, sy, sz).rotateY(k * 1.3).translate(x, y, z), rockM(k));
const pavT = () => ctex("pavZ", 512, 512, (g, r) => { g.fillStyle = "#b8ab92"; g.fillRect(0, 0, 512, 512); for (let y = 0; y < 512; y += 64) for (let x = (y / 64) % 2 ? -64 : 0; x < 512; x += 128) { const l = 0.88 + 0.2 * r(); g.fillStyle = `rgb(${Math.round(196 * l)},${Math.round(184 * l)},${Math.round(160 * l)})`; g.fillRect(x + 3, y + 3, 122, 58); } for (let i = 0; i < 30; i++) blot(g, r() * 512, r() * 512, U2(r, 30, 120), r() < 0.6 ? "70,60,40" : "255,240,210", 0.1); speck(g, r, 512, 512, 4000, 0.06); });
const zooSet = (s: SetBuild) => {
  const { b } = s, GR = lam("grsZ", () => ({ map: rep(grassHD(), 30, 30), color: "#b4c08a" }));
  // lawn + paved parade strip
  b.add(plane(-120, 160, -60, 40, 1, -0.01), GR);
  b.add(plane(-30, 70, -2.2, 14, 1, 0.0), lam("pavM", () => ({ map: rep(pavT(), 12, 8) })));
  // enclosure: low stone kerb + iron railing at z -2.4, pool, rocks, back wall of boulders
  for (const X of [0, ZR]) {
    box3(b, X - 14, 0, -2.6, X + 14, 0.32, -2.25, lam("kerbZ", () => ({ map: rep(stone("kerb", ["#b6ac98", "#a89e8a", "#c2b8a2"]), 6, 1) })));
    for (let x = X - 14; x <= X + 14; x += 0.16) box3(b, x - 0.012, 0.32, -2.44, x + 0.012, 1.05, -2.41, C("#262830"));
    for (const y of [0.42, 1.0]) box3(b, X - 14, y, -2.45, X + 14, y + 0.035, -2.4, C("#262830"));
    b.add(plane(X - 14, X + 14, -9, -2.6, 1, -0.25), lam("poolZ", () => ({ map: rep(water(), 6, 3), color: "#9ad0e0" })));
    for (let k = 0; k < 16; k++) boulder(b, X - 13 + 1.8 * k + 0.5 * hh(k, 3), 0.6 + 0.6 * hh(k, 4), -9 - 0.8 * hh(k, 5), 1.2 + 0.6 * hh(k, 6), 1.3 + 1.0 * hh(k, 7), 1.0, k);
    for (let k = 0; k < 9; k++) boulder(b, X - 12 + 3.1 * k + 0.6 * hh(k, 13), 2.2 + 0.7 * hh(k, 14), -10.2, 1.5, 1.4 + 0.8 * hh(k, 15), 1.0, k + 1);
    for (let k = 0; k < 8; k++) tree(b, X - 14 + 4 * k, -14 - 2 * (k % 2), 7 + 2 * hh(k, 8), k + 2);
  }
  // rock islands in the pool and the colony shelf at ZR (penguins stand on y 0.35 at z -1.2 .. 0.6)
  for (const [x, z, sx, k] of [[-5, -5, 1.6, 0], [3.5, -5.6, 2.0, 1], [7.5, -4.4, 1.2, 2]] as number[][]) boulder(b, x, 0.0, z, sx, 0.55, 1.1, k);
  b.add(plane(ZR - 6, ZR + 6, -2.25, 3, 1, 0.33), lam("shelfZ", () => ({ map: rep(stone("shelf", ["#aaa496", "#9c9688", "#b6b0a2", "#8e887a"]), 3, 2) })));
  box3(b, ZR - 6, 0, -2.25, ZR + 6, 0.33, 3, rockM(1));
  for (const [x, z, sx, k] of [[-3.6, -1.6, 0.8, 0], [3.4, -1.5, 0.9, 2], [-4.6, 1.6, 0.6, 1], [4.8, 1.4, 0.7, 0]] as number[][]) boulder(b, ZR + x, 0.35, z, sx, 0.5, 0.6, k);
  // flagpoles with Norwegian flags + the sign
  for (const [X, x] of [[0, -4.2], [0, 4.2], [ZR, -5], [ZR, 5]] as number[][]) { box3(b, X + x - 0.04, 0, -2.1, X + x + 0.04, 4.6, -2.02, C("#e8e4da")); flag(s, `n${X}${x}`, X + x + 0.04, 4.5, -2.06, 1.3, 0.95, norT); }
  sign3(b, "pgr", "PENGUINS ROCK", -1.9, 1.55, -2.15, 1.9, 0.42, "#2a4a3a", "#f6eed2", 150);
  for (const x of [-2.8, -1.0]) box3(b, x - 0.04, 0, -2.25, x + 0.04, 1.35, -2.17, C("#2a2a2a"));
  // far: the city wall / castle rock silhouette
  hills(b, 20, -110, 90, 9, 26, 7, lam("hillZ", () => ({ color: "#7e8a72" })));
  const h = handMesh(); s.root.add(h); s.dyn.hand = h; h.visible = false;
};
export const BUILD: Record<SetId, (s: SetBuild) => void> = { court: courtSet, rail: railSet, front: frontSet, zoo: zooSet };

const T0s = (id: number) => SHOTS[id - 1].a / FPS, ST = T0s;
const CRATE_AT = (t: number, id: number): V3 | null => (id === 15 ? [0, 0.02 * Math.abs(Math.sin(t * 8)), 0.35] : id === 17 ? [0.06 * Math.sin(t * 7), 0.12 + 0.03 * Math.abs(Math.sin(t * 7)), 0.3] : null);
const handAt = (s: SetBuild, on: boolean, p: V3, ry: number, sc = 0.6) => { const h = s.dyn.hand; h.visible = on; if (on) { h.position.set(...p); h.rotation.set(0, ry, -0.12); h.scale.setScalar(sc); } };
export const POSE: Partial<Record<SetId, (s: SetBuild, t: number, id: number) => void>> = {
  court: (s, t, id) => { const u = t - T0s(id); handAt(s, id === 5, [QT + 0.42 - 0.06 * Math.sin(u * 3), 0.66 + 0.03 * Math.sin(u * 5), -0.02], -0.2, 0.9); s.dyn.shelf.visible = id === 36; s.dyn.gOrd.visible = id === 2; s.dyn.gImm.visible = id === 32; },
  rail: (s, t, id) => { const c = CRATE_AT(t, id); s.dyn.crate.visible = !!c || id === 16; s.dyn.fruit.visible = id === 15; if (c) { s.dyn.crate.position.set(...c); s.dyn.fruit.position.set(...c); } if (id === 16) s.dyn.crate.position.set(0.95, 0, -0.75);
    s.dyn.pile.visible = id === 16; s.dyn.pile.position.set(0, 0, 0.75); s.dyn.amSign.visible = id === 13; const u = t - T0s(id); s.dyn.trainB.visible = id === 18 || id === 19 ; s.dyn.trainB.position.x = BV + (id === 19 ? 0.25 * u * u + 0.12 * u : 0); s.dyn.bvSign.visible = id === 35 || id === 34; },
  zoo: (s, t) => { waveFlags(s, t); },
  front: (s, t, id) => { waveFlags(s, t); s.dyn.para.visible = id === 12 || id === 24; s.dyn.scorch.visible = id === 23; },
};

// ---------------- cards ----------------
const sweat = (c: Ctx, p: V3, sz = 1) => { const u = (c.t * 1.4) % 1; card(c, "drop", 200, 300, (pen) => { pen.poly([[100, 30], [150, 190], [100, 260], [50, 190]], "#9ad4f4", 10); pen.ell(85, 170, 12, 22, "#e8f6ff", 0); }, [p[0], p[1] - 0.12 * u * sz, p[2]], 0.08 * sz, 0.12 * sz); };
const steam = (c: Ctx, p: V3, w: number, i = 0) => { for (let k = 0; k < 4; k++) { const u = (c.t * 0.7 + k / 4 + i * 0.13) % 1, v = q(0.38 * u, 12); card(c, `stm${v}`, 300, 300, (pen) => fxSmoke(pen, v, [236, 232, 226]), [p[0] - 0.6 * u, p[1] + 1.3 * u, p[2]], w * (0.5 + u), w * (0.5 + u)); } };
const dropIn = (c: Ctx, at0: number, key: string, cw: number, ch: number, d: (p: Pen) => void, p: V3, w: number, rot = 0) => { const u = (c.t - at0) / 0.22; if (u < 0) return; const y = p[1] + (u < 1 ? 1.0 * (1 - u * u) : 0.03 * Math.exp(-5 * (u - 1)) * Math.abs(Math.sin(6 * (u - 1)))); card(c, key, cw, ch, d, [p[0], y, p[2]], w, w * ch / cw, { rot: rot * Math.min(1, u) }); };
const who = (c: Ctx, i: number, o: Outfit, key: string, p: V3, fo: FrontOpts & Act = {}, scale = 1, shadow = true) => pose(c, i, o, key, p[0], p[2], { mode: "stand", expr: "neutral", look: 0, ...fo }, scale, p[1], shadow);
const bounce = (t: number, i: number, h = 0.05) => h * Math.abs(Math.sin(t * 7 + i * 1.3));
const side = (c: Ctx, i: number, o: Outfit, key: string, p: V3, right: boolean, phase: number, expr: FrontOpts["expr"] = "stern", scale = 1) => { const pl = person(c.cam, { i, o, okey: key } as Who, p[0], p[1], p[2], { side: true, mirror: !right }, {}, { mode: "march", blink: lidAt(c.t, i), phase: q(phase % 1, 16), expr } as any, scale); c.out.places.push(pl); blob(c.out, p[0], p[1], p[2], scale); };
const talk = (t: number, a: FrontOpts["expr"], b2: FrontOpts["expr"]) => (Math.floor(t * 6) % 2 ? a : b2);const bill = (c: Ctx, p: V3, o: GoatOpts = {}, scale = 1.3, mirror = false, shadow = true, roll = 0) => {
  const g: GoatOpts = { wag: (c.t * 1.3) % 1, ...o }; for (const k of ["phase", "wag"] as const) if (g[k] !== undefined) g[k] = q(((g[k]! % 1) + 1) % 1, 12);
  for (const k of ["chew", "talk", "fall", "list"] as const) if (g[k] !== undefined) g[k] = q(g[k]!, 14); if (g.head !== undefined) g.head = q(g.head, 24);
  if (!g.eye || g.eye === "lid" || g.eye === "smug") { const b = (c.t + 0.6) % 2.7; if (b < 0.12) g.eye = "blink"; }
  const d = c.cam.pos.distanceTo(new THREE.Vector3(p[0], p[1] + 0.7, p[2])) / scale;
  c.out.places.push({ key: `bill${JSON.stringify(g)}|${tier(d)[0]}`, draw: (pen) => goatSide(pen, g), x: p[0], y: p[1], z: p[2], scale, mirror, size: tier(d), roll });
  if (shadow) { blob(c.out, p[0] - 0.22 * scale, p[1], p[2], scale); blob(c.out, p[0] + 0.2 * scale, p[1], p[2], scale); }
};
const SGT: GoatOpts = { coat: true, stripes: 3 }, CPL: GoatOpts = { coat: true, stripes: 2 };
const chewT = (t: number, r = 3.2) => 0.5 + 0.5 * Math.sin(t * r * 6.28);
const blast = (c: Ctx, at0: number, p: V3, w: number, life = 1.0) => {
  const u = (c.t - at0) / life; if (u < 0) return;
  if (u < 1) { const k = q(0.04 + 0.92 * u, 20); card(c, "boom" + k, 800, 800, (pen) => fxBoom(pen, k), p, w, w, { glow: u < 0.35 ? 1.4 : 1 }); }
  for (let k = 0; k < 4; k++) { const v = (c.t - at0 - 0.25 - 0.18 * k) / 1.7; if (v <= 0 || v >= 1) continue; const s = q(0.36 * v, 12); card(c, "bs" + s, 300, 300, (pen) => fxSmoke(pen, s, [150, 140, 132]), [p[0] + 0.5 * (hh(k, 3) - 0.5) * w * 0.6, p[1] + w * 0.5 * v, p[2] - 0.1], w * (0.35 + 0.5 * v), w * (0.35 + 0.5 * v)); }
};
const clods = (c: Ctx, at0: number, p: V3, n: number, R: number, seed = 0) => { const u = c.t - at0; if (u < 0 || u > 1.5) return; for (let k = 0; k < n; k++) { const a = -0.4 + 3.9 * hh(k, 21 + seed), v = R * (1.4 + 1.6 * hh(k, 22 + seed)); const y = p[1] + v * Math.abs(Math.sin(a)) * u * 1.4 + 0.6 * u - 4.2 * u * u; if (y < p[1] - 0.6) continue; card(c, "clod" + (k % 3), 120, 120, (pen) => pen.poly([[20, 60], [44, 18], [94, 26], [104, 78], [60, 104]], ["#6a4a30", "#54392a", "#8a6a48"][k % 3], 9), [p[0] + v * Math.cos(a) * u, y, p[2] + 0.1 * k * 0.1], 0.1 + 0.09 * hh(k, 23), 0.1 + 0.09 * hh(k, 23), { rot: u * 9 * (hh(k, 24) - 0.5) }); } };
const shards = (c: Ctx, at0: number, from: V3, to: V3, n = 9) => { const u = (c.t - at0) / 0.35; if (u < 0 || u > 1.5) return; for (let k = 0; k < n; k++) { const s = u + 0.12 * hh(k, 4); card(c, "shrd" + (k % 2), 160, 60, (pen) => pen.poly(k % 2 ? [[10, 30], [60, 10], [150, 26], [70, 50]] : [[10, 20], [140, 10], [100, 50], [30, 46]], "#5d6470", 8), [from[0] + (to[0] - from[0]) * s, from[1] + (to[1] - from[1]) * s + 0.7 * (hh(k, 5) - 0.5) * s, from[2] + (to[2] - from[2]) * s + 0.1], 0.2, 0.075, { rot: 2.6 + 3 * hh(k, 6) }); } };
const gasC = (c: Ctx, p: V3, w: number, n: number, wd: number) => { for (let k = 0; k < n; k++) { const u = (c.t * 0.35 + hh(k, 71)) % 1, v = q(0.1 + 0.26 * Math.abs(2 * u - 1), 12); card(c, `gsm${v}`, 300, 300, (pen) => fxSmoke(pen, v, [176, 172, 96]), [p[0] + wd * (hh(k, 72) - 0.5) + 0.5 * u, p[1] + 0.5 * (hh(k, 73) - 0.3) + 0.06 * Math.sin(c.t * 2 + k), p[2] + 0.4 * (hh(k, 74) - 0.5)], w * (0.7 + 0.5 * hh(k, 75)), w * (0.6 + 0.4 * hh(k, 75))); } };
/** the battalion roll, with scalloped bites out of its right side (n bites) */
const ROLL = ["Pte. Adams, J.", "Pte. Baker, W.", "Cpl. Baldwin, H.", "Pte. Clarke, T.", "Pte. Doyle, P.", "Sgt. Evans, R.", "Pte. Fraser, A.", "Pte. Grant, D.", "Pte. Hughes, E."];
const rollDraw = (n: number) => (p: Pen) => {
  const B = [[800, 330, 120], [810, 520, 150], [800, 180, 100], [690, 420, 130], [790, 720, 130], [640, 590, 120], [600, 300, 130], [560, 470, 130], [540, 700, 140]].slice(0, n), P: P2[] = [[30, 30]];
  for (let y = 30; y <= 970; y += 10) { let x = 770; for (const [cx, cy, r] of B) if (Math.abs(y - cy) < r) x = Math.min(x, cx - Math.sqrt(r * r - (y - cy) ** 2)); P.push([x, y]); } P.push([30, 970]);
  p.poly(P, "#f8efd4", 16);
  p.clip(P, () => { txt(p, "BATTALION ROLL", 400, 105, 76, "#7a1e18", "900", "center", "Georgia, serif"); txt(p, "5th Canadian Infantry", 400, 170, 42, "#4a3a2a", "700", "center", "Georgia, serif"); p.stroke([[70, 208], [730, 208]], 6, "#4a3a2a"); ROLL.forEach((s, k) => { txt(p, s, 80, 268 + 76 * k, 50, "#2e2432", "700", "left", "Georgia, serif"); txt(p, String(13001 + 37 * k), 730, 268 + 76 * k, 44, "#6a5a5a", "700", "right", "Georgia, serif"); p.stroke([[70, 302 + 76 * k], [730, 302 + 76 * k]], 3, "#c8b48a"); }); });
};
const orderDraw = (p: Pen) => { p.poly(rrect(24, 20, 776, 980, 10), "#f6ecd0", 16); txt(p, "ORDERS", 400, 130, 120, "#7a1e18", "900", "center", "Georgia, serif"); txt(p, "Salisbury Plain, February 1915", 400, 218, 42, "#4a3a2a", "700", "center", "Georgia, serif"); p.stroke([[80, 262], [720, 262]], 7, "#4a3a2a"); ["THE GOAT", "MUST BE", "LEFT BEHIND."].forEach((s, k) => txt(p, s, 400, 390 + 128 * k, k === 2 ? 98 : 110, "#2a2026", "900", "center", "Georgia, serif")); p.stroke([[110, 800], [160, 760], [200, 820], [260, 770], [330, 812], [420, 780]], 9, "#26386e"); p.stroke([[100, 850], [500, 850]], 5, "#4a3a2a"); p.ell(640, 810, 78, 78, "#b8303a", 11); p.ell(640, 810, 50, 50, null, 6); };
const scrapDraw = (k: number) => (p: Pen) => { const S: P2[][] = [[[30, 60], [120, 20], [210, 50], [290, 30], [370, 90], [330, 160], [360, 230], [240, 220], [170, 270], [110, 210], [20, 200], [60, 130]], [[20, 40], [140, 60], [230, 20], [350, 60], [380, 170], [290, 190], [250, 260], [150, 220], [60, 250], [50, 150]], [[60, 30], [190, 20], [340, 70], [350, 200], [260, 210], [200, 280], [130, 230], [30, 220]]]; p.poly(S[k % 3], "#f8efd4", 13); p.clip(S[k % 3], () => { txt(p, ["BATTAL", "Cpl. Bal", "Pte. Cla"][k % 3], 200, 110, 66, k % 3 ? "#2e2432" : "#7a1e18", "900", "center", "Georgia, serif"); txt(p, ["5th Can", "Doyle, P.", "13075"][k % 3], 190, 178, 48, "#4a3a2a", "700", "center", "Georgia, serif"); }); };
const scrap = (c: Ctx, k: number, p: V3, w: number, rot = 0) => card(c, "scr" + (k % 3), 400, 300, scrapDraw(k), p, w, w * 0.75, { rot });
const formDraw = (p: Pen) => { p.poly(rrect(24, 20, 776, 980, 10), "#f2ecd8", 16); txt(p, "IMMIGRATION", 400, 115, 88, "#26386e", "900", "center", "Georgia, serif"); txt(p, "Dominion of Canada", 400, 190, 46, "#4a3a2a", "700", "center", "Georgia, serif"); p.stroke([[80, 235], [720, 235]], 7, "#26386e"); [["NAME", "Bill"], ["RANK", "Sergeant"], ["BEARD", "Yes"], ["SPECIES", "?"]].forEach(([a, b2], k) => { txt(p, a, 90, 340 + 160 * k, 50, "#4a3a2a", "900", "left"); txt(p, b2, 400, 344 + 160 * k, b2 === "?" ? 150 : 76, b2 === "?" ? "#b8303a" : "#26386e", "900", "left", "Georgia, serif"); p.stroke([[80, 405 + 160 * k], [720, 405 + 160 * k]], 4, "#a89878"); }); };
const orange = (c: Ctx, p: V3, w: number, bite = 0) => card(c, "orng" + bite, 200, 200, (pen) => { pen.ell(100, 104, 80, 78, "#f28c22", 13); pen.ell(76, 76, 20, 14, "#ffc070", 0); if (bite) { pen.ell(168, 70, 46, 44, "#ffe2a0", 9); } else pen.poly([[96, 30], [140, 8], [128, 40]], "#4a8a3a", 7); }, p, w, w);
const speedL = (c: Ctx, p: V3, w: number) => { const k = Math.floor(c.t * 15) % 3; card(c, "spdB" + k, 500, 300, (pen) => { for (let i = 0; i < 5; i++) { const y = 40 + 55 * i, x = 30 + 120 * hh(i + k, 3); pen.stroke([[x, y], [x + 180 + 120 * hh(i, 4 + k), y]], 13, "#fff8e4"); } }, p, w, w * 0.6); };
const dust = (c: Ctx, p: V3, w = 0.4, i = 0) => { for (let k = 0; k < 3; k++) { const u = (c.t * 1.8 + k / 3 + i * 0.2) % 1, v = q(0.38 * u, 12); card(c, `dst${v}`, 300, 300, (pen) => fxSmoke(pen, v, [206, 182, 146]), [p[0] - 0.5 * u, p[1] + 0.25 * u, p[2]], w * (0.4 + u), w * (0.4 + u)); } };

// ---------------- cast ----------------
const P = (x: FrontOpts["prop"]) => x;
const CAN = (v: number): Outfit => ({ jacket: ["#8f7c4a", "#867346", "#988452"][v % 3], pants: "#76663e", boots: "#4a3220", hat: "cap", cap: ["#7e6e46", "#8a784c"][v % 2], belt: "#b89a5c", buttons: "#d8b850", skin: SKINS[v % 4], moustache: v % 3 === 1 ? "#4a3020" : undefined } as Outfit);
const MP = (v: number): Outfit => ({ ...CAN(v), hat: "peaked", hatCol: "#b8303a", moustache: v ? "#2a1a12" : "#6a4426", belt: "#f2ead6" } as Outfit);
const OFC = (v: number): Outfit => ({ ...CAN(v), jacket: "#9a8450", hat: "peaked", hatCol: "#8a784a", belt: "#6a3a1a", moustache: ["#eeeeea", "#3a2414", "#8a5a2a"][v % 3], skin: SKINS[v % 2], build: v === 0 ? "stout" : undefined } as Outfit);
const LAW: Outfit = { ...CAN(0), hat: "hair", hair: "#6a3e20" } as Outfit;
const PRU: Outfit = { jacket: "#74796a", pants: "#5c5e52", boots: "#1e1a1a", hat: "pickel", belt: "#2a2420", buttons: "#d8c890", skin: SKINS[1], moustache: "#6a4426" } as Outfit;
const DAI = (kid: boolean): Outfit => ({ jacket: "#5c8ec4", pants: "#5c8ec4", dress: "#5c8ec4", boots: "#5a3424", hat: "longhair", hair: "#c8803a", skin: SKINS[0], belt: "#f6efe0", build: kid ? "kid" : undefined } as Outfit);
const IMO: Outfit = { jacket: "#2c3a5e", pants: "#26304a", boots: "#16141a", hat: "peaked", hatCol: "#2c3a5e", belt: null, buttons: "#e8c45a", skin: SKINS[0], moustache: "#4a3020", build: "stout" } as Outfit;
const can = (c: Ctx, v: number, p: V3, fo: FrontOpts & Act = {}, sh = true, sc = 1) => who(c, 100 + v, CAN(v), "can" + (v % 12), p, fo, sc, sh);
const mp = (c: Ctx, v: number, p: V3, fo: FrontOpts & Act = {}) => who(c, 140 + v, MP(v), "mp" + v, p, { expr: "stern", ...fo });
const ofc = (c: Ctx, v: number, p: V3, fo: FrontOpts & Act = {}, sh = true, sc = 1) => who(c, 160 + v, OFC(v), "ofc" + v, p, { expr: "stern", ...fo }, sc, sh);
const bench = (c: Ctx, e: (k: number) => FrontOpts & Act, X = [-0.95, 0, 0.95]) => { X.forEach((x, k) => ofc(c, [1, 0, 2][k], [x, 0.5, -2.3], e(k), false)); };
const gavel = (c: Ctx, p: V3, w: number, hz = 2.2) => { const u = (c.t * hz) % 1, a = u < 0.55 ? -0.9 * Math.sin(Math.PI * u / 0.55) : 0; card(c, "gav" + q(a, 8), 400, 320, (pen) => fxGavel(pen, q(a, 8) * -1), p, w, w * 0.8); if (u > 0.55 && u < 0.75) card(c, "gvb" + q((u - 0.55) / 0.2, 3), 400, 400, (pen) => fxBurst(pen, 0.2 + (u - 0.55) * 3, "#fff0a0", 9, 40, 150), [p[0] - w * 0.25, p[1] - w * 0.3, p[2] - 0.02], w * 0.8, w * 0.8); };
const dockBill = (c: Ctx, o: GoatOpts) => bill(c, [0.12, 0.26, 0.2], { mode: "rear", phase: c.t * 0.7, ...SGT, ...o }, 1.28, false, false);
const tumble = (c: Ctx, v: number, at0: number, from: V3, to: V3, spin: number) => { const u = clamp01((c.t - at0) / 0.55), y = from[1] + (to[1] - from[1]) * u * u + 0.9 * u * (1 - u); who(c, 100 + v, CAN(v), "can" + v, [from[0] + (to[0] - from[0]) * easeOut(u), y, from[2] + (to[2] - from[2]) * u], { mode: u > 0.02 ? "fall" : "stand", phase: c.t * 2, expr: "shock", lean: spin * u }, 1, false); };
const GHT = (c: Ctx, id: number, w: string, l: number) => c.t - A(l, w) + LEAD;

const STAGE_BILL: Record<number, StageFn> = {
  // 1 hook: the goat in the dock, gavel already hammering
  1: (c) => { bench(c, (k) => ({ expr: k === 1 ? talk(c.t, "stern", "shock") : "stern", look: 0.1 * (1 - k), dy: k === 1 ? 0.03 * Math.abs(Math.sin(c.t * 7)) : 0 }), [-1.25, -0.5, 1.15]); gavel(c, [-0.06, 1.56, -1.3], 0.62); dockBill(c, { chew: chewT(c.t), scrap: true, eye: "smug" }); mp(c, 0, [-1.0, 0, -0.5], { look: 0.6, prop: P("rifleH") }); mp(c, 1, [1.22, 0, -0.5], { look: -0.6, prop: P("rifleH") }); },
  // 2 he eats the list in the orderly room
  2: (c) => { const u = c.t - ST(2); bill(c, [OR - 0.08, 0, 0.35], { ...SGT, list: 0.86 - 0.16 * u, chew: chewT(c.t, 3.6), eye: "happy" }, 1.5); can(c, 1, [OR + 0.35, 0, -2.1], { expr: "shock", look: -0.3, prop: P("handsUp"), dy: 0.03 * Math.sin(c.t * 12) }, false); },
  // 3 close: the roll disappears bite by bite
  3: (c) => { const n = Math.min(9, 2 + Math.floor((c.t - ST(3)) * 3.6)); card(c, "rollB" + n, 800, 1000, rollDraw(n), [OR - 0.06, 1.2 + 0.012 * Math.sin(c.t * 22), 0.1], 0.78, 0.97, { rot: 0.02 * Math.sin(c.t * 22) }); bill(c, [OR + 1.2 - 0.055 * n, 0.2 + 0.02 * Math.sin(c.t * 22), 0.2], { chew: chewT(c.t, 3.6), eye: n > 6 ? "happy" : "lid" }, 1.3, true, false); for (let k = 0; k < 4; k++) { const u = (c.t * 1.4 + k / 4) % 1; scrap(c, k, [OR + 0.2 + 0.2 * Math.sin(k * 3), 1.15 - 0.8 * u, 0.4], 0.08, 5 * u); } },
  // 4 the search of his quarters
  4: (c) => { mp(c, 0, [QT - 0.72, 0, -0.35], { look: 0.5, tilt: 0.12, prop: P("point"), dy: -0.04 * Math.abs(Math.sin(c.t * 5)) }); mp(c, 1, [QT + 0.8, 0, -0.9], { look: -0.4 }); bill(c, [QT + 0.1, 0, 0.55], { ...SGT, eye: "lid", chew: 0.3 * chewT(c.t, 2), wag: c.t }, 1.2); for (let k = 0; k < 7; k++) { const u = (c.t * 1.5 + k / 7) % 1; card(c, "strw" + (k % 2), 160, 40, (pen) => pen.stroke([[12, 26], [148, 14]], 11, k % 2 ? "#e8c468" : "#c89a44"), [QT - 0.6 + 0.8 * (hh(k, 3) - 0.5) - 0.2 * u, 0.4 + 1.5 * u - 1.2 * u * u, 0.0], 0.2, 0.05, { rot: 6 * u + k }); } },
  // 5 close: the last chewed pieces
  5: (c) => { const u = c.t - ST(5); ([[-0.2, 0.62, -0.1, 0.36, 0.2], [0.2, 0.5, 0.15, 0.4, -0.15], [-0.16, 0.4, 0.3, 0.34, 0.4]] as number[][]).forEach(([x, y, z, w, r], k) => scrap(c, k, [QT + x, y + (k === 1 ? 0.1 * Math.abs(Math.sin(u * 3)) : 0), z], w, r)); },
  // 6 arrested again
  6: (c) => { const ph = c.t * 1.3; bill(c, [YD + 0.02, 0, 0.35], { mode: "walk", phase: ph, ...SGT, eye: "smug" }, 1.3); side(c, 140, MP(0), "mp0", [YD - 0.85, 0, -0.35], true, ph); side(c, 141, MP(1), "mp1", [YD + 0.75, 0, -0.45], true, ph + 0.5); dust(c, [YD - 0.6, 0.08, 0.5], 0.26); },
  // 7 the crime: a charge into an officer's behind
  7: (c) => { const u = c.t - ST(7), h = 0.5, v = u - h, x = YD - 1.7 + 1.75 * Math.min(1, u / h) + 0.25 * easeOut(v / 0.4); bill(c, [x, 0, 0.3], { mode: v > 0.45 ? "stand" : "run", phase: u * 3.6, head: v > 0.45 ? 0 : 1.15, ...SGT, eye: v > 0.45 ? "smug" : "angry" }, 1.3); if (v < 0) { speedL(c, [x - 0.75, 0.7, 0.2], 0.8); dust(c, [x - 0.6, 0.1, 0.4], 0.35); ofc(c, 1, [YD + 0.72, 0, 0.1], { expr: "neutral", look: 0.8 }); } else { const k = clamp01(v / 0.9); ofc(c, 1, [YD + 0.78 + 0.55 * k, 2.2 * k * (1 - k) + 0.1 * k, 0.1], { mode: "fall", phase: c.t * 2, expr: "shock", lean: -1.2 * k }, false); if (v < 0.22) card(c, "hitB" + q(v / 0.22, 4), 400, 400, (pen) => fxBurst(pen, 0.2 + v * 2, "#fff0a0", 11, 40, 190), [YD + 0.6, 0.85, 0.5], 0.9, 0.9); } },
  // 8 the defence speaks
  8: (c) => { bench(c, (k) => ({ expr: k === 1 ? "stern" : "neutral", look: 0.3 }), [-1.25, -0.5, 1.15]); dockBill(c, { eye: "lid", chew: 0.2 * chewT(c.t, 2) }); who(c, 170, LAW, "law", [-1.0, 0, 0.5], { expr: talk(c.t, "neutral", "shock"), look: 0.6, prop: P(Math.floor(c.t * 1.6) % 2 ? "shrug" : "point") }); mp(c, 1, [1.36, 0, 0.0], { look: -0.6, prop: P("rifleH") }); },
  // 9 close: his side of the story
  9: (c) => { ofc(c, 1, [0.62, 0, -1.0], { expr: "pained", look: -0.5 }, false); dockBill(c, { eye: "smug", talk: 0.5 + 0.5 * Math.sin(c.t * 15), head: 0.05 * Math.sin(c.t * 4) }); },
  // 10 the verdict
  10: (c) => { bench(c, (k) => ({ expr: k === 1 ? "shock" : "stern", look: 0, dy: k === 1 ? 0.04 * Math.abs(Math.sin(c.t * 8)) : 0 })); gavel(c, [0.46, 1.42, -1.1], 0.6, 2.4); },
  // 11 close: a stripe falls off
  11: (c) => { const f = clamp01((c.t - A(5, "corporal") + 0.15) / 0.7); bill(c, [0, 0, 1.0], { ...CPL, stripes: f > 0 ? 2 : 3, fall: f, eye: f > 0.1 ? "shock" : "lid" }, 1.5); },
  // 12 he was not supposed to be there: a goat in the line
  12: (c) => { [-1.35, -0.62, 0.95, 1.6].forEach((x, k) => can(c, k, [NM + x, 0, -0.6 - 0.1 * (k % 2)], { expr: ["nervous", "smile_closed", "nervous", "smug"][k] as FrontOpts["expr"], look: [0.5, 0.4, -0.6, -0.5][k], prop: P("rifleH") })); bill(c, [NM + 0.14, 0, -0.2], { eye: "lid", chew: 0.5 * chewT(c.t, 1.6), ...SGT }, 1.22); ofc(c, 2, [NM - 2.3 + 0.35 * (c.t - ST(12)), 0, 0.5], { mode: "stroll", phase: c.t * 1.5, look: 0.5 }); },
  // 13 Amesbury, 1915: the order
  13: (c) => { ofc(c, 2, [-0.55, 0, 0.1], { expr: talk(c.t, "stern", "shock"), look: 0.5, prop: P("book") }); can(c, 1, [0.35, 0, -0.75], { expr: "sad", look: -0.4 }); can(c, 2, [1.0, 0, -0.65], { expr: "sad", look: -0.5 }); bill(c, [0.55, 0, 0.35], { eye: "lid", ...SGT }, 1.15, true); steam(c, [1.4, 1.2, -1.5], 0.5); },
  // 14 close: the order
  14: (c) => { card(c, "ordr", 800, 1000, orderDraw, [0, 1.42, 0.4], 0.82, 1.025, { rot: 0.015 * Math.sin(c.t * 2) }); bill(c, [0.5, 0.35, -0.3], { eye: "shock" }, 1.6, true, false); },
  // 15 a giant crate of oranges
  15: (c) => { const b2 = 0.03 * Math.abs(Math.sin(c.t * 8)); can(c, 3, [-0.95, 0, 0.15], { expr: "grin", look: 0.6, prop: P("crate"), dy: b2 }); can(c, 1, [0.95, 0, 0.15], { expr: "grin", look: -0.6, dy: b2 }); can(c, 5, [0.05, 0, -0.65], { expr: "laugh", look: 0.1, prop: P("bills"), dy: b2 }); },
  // 16 they keep the oranges
  16: (c) => { [-0.75, 0, 0.75].forEach((x, k) => { const u = (c.t * 1.2 + k * 0.33) % 1; can(c, 2 + k, [x, 0, -0.05 - 0.2 * (k === 1 ? 1 : 0)], { expr: u > 0.5 ? "laugh" : "grin", look: 0.3 * (1 - k), headTilt: 0.08 * Math.sin(c.t * 5 + k) }); orange(c, [x + 0.24, 0.95 + 0.42 * Math.sin(Math.PI * Math.min(1, u * 1.6)), 0.25], 0.2, u > 0.45 ? 1 : 0); }); },
  // 17 they pack the goat
  17: (c) => { const p = CRATE_AT(c.t, 17)!; bill(c, [p[0], p[1] + 0.05, p[2]], { eye: "lid", chew: 0.3 * chewT(c.t, 2), ...SGT }, 1.05, false, false); const r2 = c.t * 1.7; can(c, 3, [-0.98, 0, 0.15], { mode: "march", phase: r2, expr: "nervous", look: -0.5 }); can(c, 1, [0.98, 0, 0.15], { mode: "march", phase: r2 + 0.5, expr: "whistle", look: 0.5 }); sweat(c, [-0.74, 1.6, 0.4]); },
  // 18 Daisy at Broadview
  18: (c) => { who(c, 180, DAI(true), "dai1", [BV - 0.58, 0, 0.35], { expr: "sad", look: 0.6, headTilt: 0.12 }); bill(c, [BV + 0.42, 0, 0.2], { eye: "lid" }, 1.15, true); can(c, 1, [BV + 0.95, 0, -0.5], { expr: "smile_closed", look: -0.6, prop: P("cross") }); can(c, 2, [BV - 1.05, 0, -0.6], { expr: "smile", look: 0.5 }); can(c, 4, [BV - 0.3, 0.42, -3.0], { expr: "smile", look: 0.2 }, false); },
  // 19 the promise: she waves as the train leaves
  19: (c) => { const u = c.t - ST(19), x = BV + 0.25 * u * u + 0.12 * u; bill(c, [x - 0.1, 0.62, -2.6], { eye: "lid" }, 1.15, false, false); can(c, 1, [x + 1.3, 0.42, -3.0], { expr: "smile", look: -0.4, wave: c.t * 2 }, false); can(c, 2, [x - 1.25, 0.42, -3.0], { expr: "smile", look: 0.3, wave: c.t * 2 + 0.5 }, false); who(c, 180, DAI(true), "dai1", [BV - 0.1, 0, 0.5], { expr: "sad", look: 0.3, dy: 0.05 * Math.abs(Math.sin(c.t * 6)), headTilt: 0.1 * Math.sin(c.t * 5) }); },
  // 20 the front: he scrapes a hoof
  20: (c) => { const u = c.t - ST(20), go = clamp01((u - 0.75) / 0.5); [-1.25, -0.82, -0.75 + 0.2].forEach((x, k) => can(c, 1 + k, [x + 0.25 - 0.1 * 0, GY, -0.1 - 0.15 * (k % 2)], { expr: ["laugh", "smile_closed", "neutral"][k] as FrontOpts["expr"], look: k === 0 ? 0.5 : -0.2, prop: P(k === 1 ? "tea" : k === 0 ? "coffee" : null) }, false)); bill(c, [-2.1 + 0.6 * go * go, GY, 0.45], { mode: go > 0 ? "run" : "stand", phase: go > 0 ? u * 3.6 : 0, head: 0.5 + 0.5 * Math.min(1, u / 0.5), ...SGT, eye: "angry" }, 1.25); dust(c, [-2.6, GY + 0.08, 0.6], 0.4); },
  // 21 and butts them into the trench
  21: (c) => { const u = c.t - ST(21), v = u - 0.12, x = -1.35 + 0.65 * easeOut(clamp01(u / 0.4)); bill(c, [x, GY, 0.45], { mode: u < 0.5 ? "run" : "stand", phase: u * 3.6, head: u < 0.5 ? 1.15 : 0.35, ...SGT, eye: "angry" }, 1.25); for (let k = 0; k < 3; k++) tumble(c, 1 + k, ST(21) + 0.12 + 0.1 * (2 - k), [-0.62 + 0.3 * k, GY, 0.0 - 0.1 * k], [0.05 + 0.42 * k, 0.02, 0.2 - 0.2 * k], -0.75 + 0.2 * k); if (v > 0 && v < 0.22) card(c, "hitB" + q(v / 0.22, 4), 400, 400, (pen) => fxBurst(pen, 0.2 + v * 2, "#fff0a0", 11, 40, 190), [-0.45, GY + 0.75, 0.6], 0.9, 0.9); dust(c, [x - 0.5, GY + 0.08, 0.6], 0.35); },
  // 22 the shell lands where they stood
  22: (c) => { const a0 = A(11, "exploded") - 0.16; if (c.t < a0) { const u = clamp01(1 - (a0 - c.t) / 0.5); if (a0 - c.t < 0.5) card(c, "shellF", 160, 360, (pen) => { pen.poly([[80, 340], [30, 240], [30, 60], [130, 60], [130, 240]], "#6a6458", 12); pen.poly([[30, 90], [130, 90], [130, 120], [30, 120]], "#c8973a", 6); }, [-0.8, GY + 3.0 * (1 - u) + 0.1, -0.1], 0.16, 0.36); } blast(c, a0, [-0.7, GY + 0.95, -0.1], 2.8, 1.1); clods(c, a0, [-0.7, GY + 0.1, 0.3], 16, 1.1); const s = c.t > a0 ? 0.03 * Math.sin(c.t * 50) * Math.exp(-3 * (c.t - a0)) : 0; [0.28, 0.85, 1.42].forEach((x, k) => can(c, 1 + k, [x, -0.22 + s, -0.5], { expr: c.t > a0 ? "shock" : "dazed", look: -0.5, headTilt: 0.1 }, false)); bill(c, [0.95, 0.0 + s, 0.35], { ...SGT, eye: c.t > a0 ? "blink" : "lid", head: 0.1 }, 1.1, true, false); },
  // 23 the smoking hole; four heads over the edge
  23: (c) => { for (let k = 0; k < 3; k++) steam(c, [-0.9 + 0.3 * k, GY + 0.1, -0.2], 0.6, k); [0.22, 0.82, 1.45].forEach((x, k) => can(c, 1 + k, [x, 0.02, -0.4], { expr: "shock", look: -0.8, dy: 0.01 * Math.sin(c.t * 18 + k) }, false)); bill(c, [0.85, 0.28, 0.4], { ...SGT, eye: "smug", chew: 0.4 * chewT(c.t, 1.6) }, 1.1, true, false); },
  // 24 nobody arrests him: the redcap salutes
  24: (c) => { mp(c, 0, [NM + 0.62, 0, 0.0], { look: -0.6, expr: "smile_closed", prop: P("salute") }); bill(c, [NM - 0.4, 0, 0.3], { ...SGT, eye: "smug", chew: 0.4 * chewT(c.t, 1.8) }, 1.25); },
  // 25 gas at Ypres
  25: (c) => { gasC(c, [NM - 0.2, 0.85, -1.0], 1.5, 16, 3.6); bill(c, [NM, 0, 0.2], { eye: "woozy", head: 0.16 + 0.12 * Math.sin(c.t * 9), talk: 0.5 + 0.5 * Math.sin(c.t * 9) }, 1.3); gasC(c, [NM - 0.3, 0.12, 0.85], 0.75, 12, 2.8); },
  // 26 shrapnel
  26: (c) => { const a0 = ST(26) + 0.12, h = a0 + 0.22; blast(c, a0, [NM - 1.0, 2.0, -1.4], 1.8, 0.8); shards(c, a0 + 0.08, [NM - 0.9, 1.9, -0.6], [NM - 0.05, 0.75, 0.4]); bill(c, [NM - 0.06 + 0.12 * ramp(c.t, h, 0.15), 0.1 * Math.max(0, Math.sin(Math.PI * clamp01((c.t - h) / 0.35))), 0.2], { eye: c.t > h ? "shock" : "lid", hurt: c.t > h ? 1 : 0, head: c.t > h ? -0.12 : 0 }, 1.35); },
  // 27 two men look over the crater's rim
  27: (c) => { const u = c.t - ST(27); can(c, 1, [CR - 0.62, 0.62 + 0.25 * ramp(c.t, ST(27), 0.4), -2.9], { expr: "shock", look: 0.4, headTilt: 0.1 }, false); can(c, 2, [CR + 0.5, 0.55 + 0.3 * ramp(c.t, ST(27) + 0.15, 0.4), -2.9], { expr: "awe", look: -0.4 }, false); void u; bill(c, [CR - 0.2, 0.08, -0.4], { hurt: 1, eye: "angry" }, 1.2); who(c, 190, PRU, "pru", [CR + 0.78, 0.06, -0.55], { expr: "nervous", look: -0.6, prop: P("handsUp"), dy: 0.01 * Math.sin(c.t * 30) }, 0.95, false); },
  // 28 closer: standing guard
  28: (c) => { bill(c, [CR - 0.32, 0.08, 0.2], { hurt: 1, eye: "angry", head: 0.3 + 0.06 * Math.sin(c.t * 3) }, 1.3); who(c, 190, PRU, "pru", [CR + 0.62, 0.06, -0.15], { expr: "nervous", look: -0.7, prop: P("handsUp"), dy: 0.012 * Math.sin(c.t * 32) }, 1, false); sweat(c, [CR + 0.86, 1.5, 0.1], 1.2); },
  // 29 he marches the prisoner in
  29: (c) => { const u = c.t - ST(29), d = 0.28 * u; side(c, 190, PRU, "pru", [NM + 0.42 + d, 0, 0.05], true, c.t * 1.5, "nervous"); bill(c, [NM - 0.5 + d, 0, 0.3], { mode: "walk", phase: c.t * 1.5, head: 0.42, hurt: 1, eye: "angry" }, 1.25); can(c, 1, [NM - 1.15, 0, -1.5], { expr: "laugh", look: 0.5, prop: P("handsUp") }); can(c, 2, [NM + 1.4, 0, -1.6], { expr: "laugh", look: -0.5, prop: P("handsUp") }); },
  // 30 the stripes come back
  30: (c) => { const n = c.t > A(16, "stripes") - 0.05 ? 3 : 2; ofc(c, 0, [YD + 0.72, 0, 0.0], { expr: "smile_closed", look: -0.6, prop: P("salute") }); bill(c, [YD - 0.35, 0, 0.3], { coat: true, stripes: n, hurt: 0, eye: "smug" }, 1.3); can(c, 1, [YD - 1.2, 0, -0.9], { expr: "grin", look: 0.4, prop: P("salute") }); can(c, 2, [YD + 0.05, 0, -1.1], { expr: "grin", look: 0, prop: P("salute") }); },
  // 31 close: one, two, three medals
  31: (c) => { const u = c.t - ST(31), n = Math.min(3, 1 + Math.floor(u / 0.3)); bill(c, [YD - 0.35, 0, 0.3], { ...SGT, medals: n, eye: "smug", wag: 0 }, 1.3); const v = (u % 0.3) / 0.3; void v; },
  // 32 the immigration counter
  32: (c) => { who(c, 200, IMO, "imo", [IM + 0.42, 0, -1.3], { expr: talk(c.t, "stern", "shock"), look: -0.4, headTilt: 0.14 * Math.sin(c.t * 9) }, 1.08, false); bill(c, [IM - 0.42, 0, 0.15], { mode: "rear", phase: c.t * 0.6, ...SGT, medals: 0, eye: "lid" }, 1.3); can(c, 1, [IM - 1.2, 0, -0.1], { expr: "nervous", look: 0.5 }); can(c, 2, [IM + 1.15, 0, 0.35], { expr: "nervous", look: -0.5, prop: P("shrug") }); },
  // 33 close: the form
  33: (c) => { card(c, "formI", 800, 1000, formDraw, [IM, 1.47, 0.6], 0.8, 1.0, { rot: 0.012 * Math.sin(c.t * 2) }); const k = 0.5 + 0.5 * Math.sin(c.t * 6); card(c, "penI", 300, 300, (pen) => { pen.band([[60, 240], [250, 50]], "#3a5a9a", 26, 9, "round"); pen.poly([[60, 240], [36, 268], [80, 252]], "#f0d060", 7); }, [IM + 0.3, 1.24 + 0.04 * k, 0.72], 0.34, 0.34); },
  // 34 home: he leads the parade onto the platform
  34: (c) => { const ph = c.t * 1.5, u = c.t - ST(34); bill(c, [BV - 0.3 + 0.35 * u, 0, 0.5], { mode: "walk", phase: ph, ...SGT, medals: 3, eye: "smug" }, 1.3); [-1.25, -0.5, 0.3, 1.05].forEach((x, k) => can(c, 1 + k, [BV + x + 0.1 * u, 0, -0.65 - 0.2 * (k % 2)], { mode: "march", phase: ph + 0.5 * (k % 2), expr: k % 2 ? "grin" : "laugh", look: 0.3 })); confetti(c, ST(34), [BV, 1.7, -0.2], 2.4); },
  // 35 Daisy gets her goat back
  35: (c) => { const u = ramp(c.t, ST(35), 0.5); who(c, 181, DAI(false), "dai2", [BV - 1.1 + 0.62 * u, 0.06 * Math.abs(Math.sin(c.t * 8)) , 0.1], { expr: "laugh", look: 0.6, mode: u < 1 ? "march" : "stand", phase: c.t * 2.4, headTilt: 0.12 }); bill(c, [BV + 0.32, 0, 0.3], { ...SGT, medals: 3, eye: "happy", wag: c.t * 4 }, 1.3, true); for (let k = 0; k < 3; k++) { const v = (c.t * 0.8 + k / 3) % 1; card(c, "hrtB", 300, 300, (pen) => fxHeartFx(pen), [BV - 0.05 + 0.22 * Math.sin(v * 5 + 2 * k), 1.35 + 0.5 * v, 0.5], 0.17 * Math.sin(Math.PI * v) + 0.01, 0.17 * Math.sin(Math.PI * v) + 0.01); } },
  // 36 an empty shelf
  36: (c) => { can(c, 1, [OR - 0.85, 0, -0.75], { expr: "sad", look: 0.6, prop: P("shrug") }, true); if (Math.floor(c.t * 4) % 2) card(c, "qmB", 300, 300, (pen) => fxQuestion(pen), [OR, 1.17, -1.1], 0.34, 0.34); card(c, "cbw", 300, 300, (pen) => { for (const a of [0, 0.4, 0.8, 1.2, 1.57]) pen.stroke([[20, 20], [20 + 250 * Math.cos(a), 20 + 250 * Math.sin(a)]], 5, "#e8e2d4"); for (const r of [80, 150, 215]) pen.arc(20, 20, r, r, 0, 90, 5, "#e8e2d4"); }, [OR - 0.33, 1.37, -1.12], 0.26, 0.26); },
  // 37 he swallows the last corner (loops back to the dock)
  37: (c) => { const e = A(19, "back"), dn = c.t > e + 0.35; bill(c, [OR - 0.05, 0, 0.3], { ...SGT, medals: 3, scrap: !dn, chew: dn ? 0 : chewT(c.t, 3), eye: "smug" }, 1.5); if (dn) scrap(c, 1, [OR + 0.95, 1.3 - 0.5 * (c.t - e - 0.35), 0.5], 0.14, 3 * (c.t - e)); },
};
void dropIn; void bounce; void GHT;

void STAGE_BILL;
// =============== NILS OLAV ===============
const GRD = (v: number): Outfit => ({ jacket: ["#1f2a48", "#22304e", "#1c2644"][v % 3], pants: "#182036", boots: "#101014", hat: "peaked", hatCol: "#14161c", belt: "#f2ead6", buttons: "#e8c45a", skin: SKINS[v % 4], moustache: v % 4 === 2 ? "#4a3020" : undefined } as Outfit);
const EGL = (old: boolean): Outfit => ({ ...GRD(0), jacket: "#26325a", hatCol: "#1a1e2a", skin: SKINS[0], moustache: old ? "#e8e6e0" : "#6a4426", sash: "#c0353a", buttons: "#f0c84a" } as Outfit);
const GEN: Outfit = { jacket: "#8a7a52", pants: "#6e6244", boots: "#2a1e16", hat: "peaked", hatCol: "#8a3030", belt: "#6a3a1a", buttons: "#e8c45a", skin: SKINS[1], moustache: "#d8d4cc", sash: "#c0353a" } as Outfit;
const grd = (c: Ctx, v: number, p: V3, fo: FrontOpts & Act = {}, sc = 1) => who(c, 200 + v, GRD(v), "grd" + (v % 9), p, { expr: "stern", prop: P("rifleH"), ...fo }, sc);
const egl = (c: Ctx, old: boolean, p: V3, fo: FrontOpts & Act = {}, sc = 1) => who(c, old ? 231 : 230, EGL(old), old ? "eglO" : "eglY", p, { expr: "neutral", ...fo }, sc);
const gen = (c: Ctx, p: V3, fo: FrontOpts & Act = {}) => who(c, 240, GEN, "gen", p, { expr: "stern", ...fo });
const nils = (c: Ctx, p: V3, o: PengOpts = {}, scale = 0.62, mirror = false, shadow = true, roll = 0) => {
  const g: PengOpts = { ...o }; if (g.phase !== undefined) g.phase = q(((g.phase % 1) + 1) % 1, 12);
  for (const k of ["flip", "flipF", "talk", "bow"] as const) if (g[k] !== undefined) g[k] = q(g[k]!, 12); if (g.head !== undefined) g.head = q(g.head, 16);
  if (!g.eye || g.eye === "lid" || g.eye === "smug" || g.eye === "proud") { const b = (c.t + 0.4 + p[0] * 0.37) % 3.1; if (b < 0.12) g.eye = "blink"; }
  const d = c.cam.pos.distanceTo(new THREE.Vector3(p[0], p[1] + 0.5, p[2])) / scale;
  const wr = g.mode === "walk" ? 0.07 * Math.sin(2 * Math.PI * (g.phase ?? 0)) : 0;
  c.out.places.push({ key: `peng${JSON.stringify(g)}|${tier(d)[0]}`, draw: (pen) => penguinSide(pen, g), x: p[0], y: p[1], z: p[2], scale, mirror, size: tier(d), roll: roll + wr });
  if (shadow) blob(c.out, p[0], p[1], p[2], scale * 0.9);
};
/** the colony: extra penguins standing about (no ranks) */
const colony = (c: Ctx, X: number, list: [number, number, boolean][], y = 0.35) => list.forEach(([x, z, m], k) => nils(c, [X + x, y, z], { eye: "lid", head: 0.08 * Math.sin(c.t * 1.3 + k * 2), flip: k % 3 === 0 ? 0.15 + 0.1 * Math.sin(c.t * 3 + k) : 0, young: k % 2 === 1 }, 0.58, m));
const swordDraw = (p: Pen) => { p.band([[40, 150], [560, 150]], "#dfe4ea", 26, 7); p.stroke([[60, 144], [540, 144]], 5, "#ffffff"); p.poly([[560, 138], [600, 150], [560, 162]], "#dfe4ea", 6); p.poly(rrect(14, 104, 40, 196, 6), "#e8c45a", 7); p.band([[-60, 150], [14, 150]], "#6a3a1a", 26, 7); p.ell(-66, 150, 16, 16, "#e8c45a", 6); };
/** a sword held at the general's hand, angle a (0 = pointing +x, rad, canvas CW) */
const sword = (c: Ctx, p: V3, w: number, a: number) => card(c, "swd", 700, 300, (pen) => { pen.g.translate(80, 0); swordDraw(pen); }, p, w, w * 3 / 7, { rot: a });
const letterDraw = (p: Pen) => { p.poly(rrect(24, 20, 776, 980, 10), "#f6ecd0", 16); p.ell(400, 120, 70, 60, "#c0353a", 9); txt(p, "H", 400, 124, 80, "#f6ecd0", "900", "center", "Georgia, serif"); txt(p, "BY ORDER OF", 400, 250, 52, "#4a3a2a", "700", "center", "Georgia, serif"); txt(p, "THE KING OF NORWAY", 400, 320, 58, "#7a1e18", "900", "center", "Georgia, serif"); p.stroke([[80, 370], [720, 370]], 6, "#4a3a2a"); ["this bird is", "IN EVERY WAY", "QUALIFIED", "for knighthood."].forEach((s2, k) => txt(p, s2, 400, 470 + 110 * k, k === 1 || k === 2 ? 96 : 60, k === 1 || k === 2 ? "#2a2026" : "#4a3a2a", "900", "center", "Georgia, serif")); p.stroke([[420, 900], [470, 860], [520, 910], [580, 860], [660, 900]], 9, "#26386e"); };
const recordDraw = (p: Pen) => { p.poly(rrect(24, 20, 776, 980, 10), "#f2ead2", 16); txt(p, "SERVICE RECORD", 400, 115, 78, "#00205b", "900", "center", "Georgia, serif"); txt(p, "His Majesty the King's Guard", 400, 185, 40, "#4a3a2a", "700", "center", "Georgia, serif"); p.stroke([[80, 225], [720, 225]], 7, "#00205b"); [["NAME", "Nils Olav"], ["SPECIES", "King penguin"], ["SERVICE", "since 1972"]].forEach(([a, b2], k) => { txt(p, a, 90, 330 + 170 * k, 46, "#4a3a2a", "900", "left"); txt(p, b2, 90, 400 + 170 * k, 72, k === 2 ? "#b8303a" : "#26386e", "900", "left", "Georgia, serif"); p.stroke([[80, 445 + 170 * k], [720, 445 + 170 * k]], 4, "#a89878"); }); txt(p, "36 YEARS", 400, 860, 110, "#b8303a", "900", "center", "Georgia, serif"); };
const photoDraw = (p: Pen) => { p.poly(rrect(20, 20, 580, 700, 8), "#f6f2e6", 12); p.poly(rrect(60, 60, 540, 560, 4), "#9ab4c0", 6); p.clip(rrect(60, 60, 540, 560, 4), () => { p.g.save(); p.g.translate(150, 90); p.g.scale(0.5, 0.5); penguinSide(p, { eye: "lid", rank: 3 }); p.g.restore(); }); txt(p, "SGT. NILS OLAV", 300, 630, 50, "#2a2026", "900", "center", "Georgia, serif"); };
const plaqueDraw = (p: Pen) => { p.poly(rrect(20, 20, 980, 580, 20), "#c89a3a", 14); p.poly(rrect(56, 56, 944, 544, 12), "#2a3a2e", 8); ["MAJOR GENERAL", "SIR NILS OLAV", "BARON OF THE", "BOUVET ISLANDS"].forEach((s2, k) => txt(p, s2, 500, 140 + 110 * k, k === 1 ? 100 : 76, k === 1 ? "#f7d070" : "#f2ead2", "900", "center", "Georgia, serif")); };
const ladderDraw = (p: Pen) => { p.poly(rrect(20, 20, 680, 980, 14), "#2a3a2e", 14); txt(p, "RANKS", 350, 100, 70, "#f7d070", "900", "center", "Georgia, serif"); ["GENERAL", "LIEUTENANT GENERAL", "MAJOR GENERAL", "BRIGADIER", "COLONEL", "SERGEANT"].forEach((s2, k) => { const y = 220 + 130 * k; p.poly(rrect(60, y - 45, 640, y + 45, 10), k === 2 ? "#f7d070" : "#3e5244", 6); txt(p, s2, 350, y + 4, k === 1 ? 44 : 52, k === 2 ? "#2a2026" : k < 2 ? "#f2ead2" : "#a8b4a8", "900", "center", "Georgia, serif"); }); };
const flowers = (c: Ctx, p: V3, w: number) => card(c, "flw", 500, 400, (pen) => { for (let k = 0; k < 9; k++) { const x = 70 + 45 * k, y = 230 - 70 * Math.sin(k * 1.7) ** 2; pen.stroke([[x, y], [250, 380]], 9, "#4a7a34"); pen.ell(x, y, 34, 30, ["#f2f0ea", "#e8c45a", "#c0353a"][k % 3], 7); pen.dot(x, y, 10, "#e89a2a"); } pen.band([[170, 340], [330, 340]], "#c0353a", 30, 6); }, p, w, w * 0.8);
const ballDraw = (p: Pen) => { p.ell(150, 150, 120, 120, "#e8453a", 12); p.stroke(curve2([60, 80], [150, 160], [240, 80]), 18, "#f6f0dc"); p.stroke(curve2([60, 220], [150, 140], [240, 220]), 18, "#f6f0dc"); };
const curve2 = (a: [number, number], k: [number, number], b: [number, number]): [number, number][] => { const o: [number, number][] = []; for (let i = 0; i <= 10; i++) { const u = i / 10; o.push([(1 - u) ** 2 * a[0] + 2 * u * (1 - u) * k[0] + u * u * b[0], (1 - u) ** 2 * a[1] + 2 * u * (1 - u) * k[1] + u * u * b[1]]); } return o; };
const bandC = (c: Ctx, rank: number, p: V3, w: number, rot = 0) => card(c, "rb" + rank, 400, 300, (pen) => fxRankBand(pen, rank), p, w, w * 0.75, { rot });
const hearts = (c: Ctx, p: V3, w: number) => { for (let k = 0; k < 3; k++) { const u = (c.t * 0.6 + k / 3) % 1; card(c, "hrt", 300, 300, (pen) => fxHeartFx(pen), [p[0] + 0.15 * Math.sin(k * 2 + u * 4), p[1] + 0.6 * u, p[2]], w * (1 - 0.4 * u), w * (1 - 0.4 * u)); } };
/** a column of guardsmen marching along x (dir +1 = toward screen right), rows at z, lead x0 at time t0 */
const column = (c: Ctx, x0: number, dir: number, zs: number[], n: number, speed = 1.1, gap = 0.9) => { const u0 = c.t - shotOf(c.t); for (let i = 0; i < n; i++) zs.forEach((z, j) => { const x = x0 + dir * (speed * u0 - gap * i); const ph = c.t * 1.6 + 0.5 * (i % 2); side(c, 200 + i * 2 + j, GRD(i + j), "grd" + ((i + j) % 9), [x, 0, z], dir > 0, ph, "stern"); }); };
/** two ranks of guardsmen at attention behind x0 */
const ranks = (c: Ctx, X: number, zs: number[], xs: number[], fo: FrontOpts & Act = {}) => zs.forEach((z, j) => xs.forEach((x, i) => grd(c, i * 3 + j, [X + x + 0.15 * j, 0, z], { look: 0.2 * Math.sign(-x), ...fo })));
const shotOf = (t: number) => { const f = t * FPS; return SHOTS.find((s2) => f >= s2.a && f < s2.b)!.a / FPS; };
const RX = [-2.6, -1.8, -1.0, -0.2, 0.6, 1.4, 2.2, 3.0];
const knightScene = (c: Ctx, tap: number) => {
  ranks(c, 0, [-1.5, -2.0], RX);
  const k = Math.sin(c.t * 2 * Math.PI * 0.9), a = -0.55 + 0.45 * Math.max(0, k);
  gen(c, [-0.75, 0, 0.35], { look: 0.7, prop: P("swordUp") });
  sword(c, [-0.32, 1.12 - 0.14 * Math.max(0, k), 0.6], 1.0, a + tap * 0);
  nils(c, [0.22, 0, 0.5], { eye: k > 0.6 ? "shock" : "proud", rank: 3, flip: 0.25, knight: false, head: -0.05 }, 0.62, true);
};
export const STAGE: Record<number, StageFn> = {
  // 1 hook: the sword lands on the penguin, the guard at attention behind
  1: (c) => knightScene(c, 1),
  // 2 the guard marches into the zoo
  2: (c) => { column(c, 1.6, 1, [-0.4, -1.2], 7, 0.7); colony(c, 0, [[-1.2, -3.3, false], [1.8, -3.6, true]], 0); nils(c, [2.4, 0, 1.0], { eye: "shock", rank: 3, head: -0.05 }, 0.62, true); },
  // 3 close: the penguin watches them come
  3: (c) => { column(c, 2.6, 1, [-1.3], 6, 0.7); nils(c, [0.35, 0, 0.9], { eye: "shock", rank: 3, head: 0.06 * Math.sin(c.t * 5), flip: 0.15 }, 0.62, true); },
  // 4 the general and the sword
  4: (c) => { ranks(c, 0, [-1.5], RX); gen(c, [-0.7, 0, 0.3], { look: 0.6, prop: P("swordUp") }); sword(c, [-0.2, 1.55 - 0.3 * clamp01((c.t - ST(4)) / 1.2), 0.55], 1.0, -1.2 + 0.7 * clamp01((c.t - ST(4)) / 1.2)); nils(c, [0.4, 0, 0.45], { eye: "lid", rank: 3, flip: 0.2 }, 0.62, true); },
  // 5 close: the sword on one flipper, then the other
  5: (c) => { const u = c.t - ST(5), sideK = u > 0.75 ? 1 : 0, tp = Math.sin(Math.PI * clamp01(((u % 0.75)) / 0.4)); nils(c, [0.05, 0, 0.6], { eye: tp > 0.5 ? "shock" : "proud", rank: 3, flip: sideK ? 0.05 : 0.45, flipF: sideK ? 0.45 : 0.05 }, 0.75, true); sword(c, [sideK ? 0.55 : -0.55, 1.05 - 0.12 * tp, 0.75], 1.2, sideK ? Math.PI + 0.25 + 0.2 * tp : -0.25 - 0.2 * tp); },
  // 6 the King's letter is read out
  6: (c) => { ranks(c, 0, [-1.5], RX); egl(c, false, [-0.75, 0, 0.3], { expr: talk(c.t, "stern", "neutral"), look: 0.4, prop: P("book") }); nils(c, [0.3, 0, 0.55], { eye: "proud", rank: 3, head: -0.08 }, 0.62, true); },
  // 7 close: the letter
  7: (c) => { card(c, "ltr", 800, 1000, letterDraw, [0, 1.36, 0.6], 0.64, 0.8, { rot: 0.012 * Math.sin(c.t * 2) }); },
  // 8 the penguin, unbothered
  8: (c) => { nils(c, [0.1, 0, 0.7], { eye: "smug", rank: 3, head: -0.1 }, 0.72, true); egl(c, false, [-0.85, 0, -0.4], { expr: "stern", look: 0.5 }); },
  // 9 close: his service record
  9: (c) => { card(c, "rec", 800, 1000, recordDraw, [0, 1.36, 0.6], 0.64, 0.8, { rot: -0.01 + 0.01 * Math.sin(c.t * 2) }); },
  // 10 (flash) years earlier: a young officer falls for the colony
  10: (c) => { egl(c, false, [ZR + 0.2, 0.33, -2.0], { expr: "smile", look: -0.3, lean: 0.05 }); hearts(c, [ZR + 0.25, 1.95, -1.9], 0.22); colony(c, ZR, [[-1.4, -0.6, false], [-0.6, 0.2, true], [0.7, -0.3, false], [1.5, 0.4, true]]); },
  // 11 he talks the regiment into it
  11: (c) => { egl(c, false, [OR - 0.9, 0, -1.6], { expr: talk(c.t, "grin", "smile"), look: 0.5, prop: P("point") }); [0.1, 0.9, 1.7].forEach((x, k) => grd(c, k, [OR + x, 0, -0.3 + 0.2 * (k % 2)], { expr: ["shock", "nervous", "shock"][k] as FrontOpts["expr"], look: -0.6, prop: undefined })); card(c, "pgDrw", 600, 1000, (pen) => { pen.poly(rrect(10, 10, 590, 990, 10), "#f6efdc", 12); pen.g.save(); pen.g.translate(90, 160); pen.g.scale(0.72, 0.72); penguinSide(pen, { eye: "happy" }); pen.g.restore(); }, [OR - 1.75, 1.75, -2.6], 0.6, 1.0); },
  // 12 not a pet: a soldier offers a ball, the penguin is unimpressed
  12: (c) => { grd(c, 3, [ZR - 0.75, 0.35, 0.2], { expr: "grin", look: 0.6, prop: undefined, lean: 0.12 }); const u = (c.t * 1.5) % 1; card(c, "ball", 300, 300, ballDraw, [ZR - 0.2, 0.5 + 0.5 * Math.abs(Math.sin(Math.PI * u)), 0.6], 0.22, 0.22); nils(c, [ZR + 0.45, 0.35, 0.45], { eye: "lid", head: -0.15 }, 0.62, true); },
  // 13 close: a lance corporal's band goes on
  13: (c) => { const u = clamp01((c.t - ST(13)) / 0.5); nils(c, [ZR + 0.1, 0.35, 0.6], { eye: u > 0.9 ? "proud" : "lid", rank: u > 0.6 ? 1 : 0, flip: 0.35 }, 0.85, true); handAt0(c); },
  // 14 the name plate
  14: (c) => { card(c, "nameP", 1000, 400, (pen) => { pen.poly(rrect(20, 20, 980, 380, 20), "#c89a3a", 14); pen.poly(rrect(50, 50, 950, 350, 12), "#2a3a2e", 8); txt(pen, "NILS OLAV", 500, 170, 150, "#f7d070", "900", "center", "Georgia, serif"); txt(pen, "LANCE CORPORAL", 500, 290, 66, "#f2ead2", "900", "center", "Georgia, serif"); }, [ZR - 0.3, 0.85, 0.3], 0.7, 0.28); nils(c, [ZR + 0.4, 0.35, 0.3], { eye: "proud", rank: 1, head: -0.1 }, 0.6, true); },
  // 15 the guard comes back to Scotland
  15: (c) => { column(c, 1.4, 1, [-0.4, -1.2], 7, 0.7); nils(c, [2.3, 0, 1.0], { eye: "happy", rank: 1, flip: 0.3 + 0.2 * Math.sin(c.t * 6) }, 0.62, true); },
  // 16 close: corporal
  16: (c) => { bandC(c, 2, [ZR, 1.2, 0.8], 0.75, 0.05 * Math.sin(c.t * 3)); },
  // 17 close: sergeant, very proud
  17: (c) => { nils(c, [ZR + 0.05, 0.35, 0.6], { eye: "proud", rank: 3, flip: 0.35, head: -0.12 }, 0.85, true); },
  // 18 then he died: the empty rock, flowers and his band
  18: (c) => { flowers(c, [ZR + 0.05, 0.62, 0.45], 0.55); bandC(c, 3, [ZR - 0.35, 0.42, 0.62], 0.22, 0.3); grd(c, 1, [ZR - 1.1, 0.33, -2.0], { expr: "sad", prop: P("salute"), look: 0.3 }); grd(c, 2, [ZR + 1.1, 0.33, -2.0], { expr: "sad", prop: P("salute"), look: -0.3 }); colony(c, ZR, [[1.8, -0.9, true], [-2.0, -0.7, false]]); },
  // 19 the guard didn't skip a beat
  19: (c) => { egl(c, false, [ZR - 0.3, 0.33, -1.9 + 0.1 * Math.sin(c.t)], { expr: "stern", look: 0.3, prop: P("point") }); grd(c, 4, [ZR + 0.6, 0.33, -2.0], { expr: "stern", prop: P("salute"), look: -0.4 }); colony(c, ZR, [[-1.2, -0.4, false], [-0.3, 0.3, true], [0.7, -0.2, false], [1.6, 0.3, true]]); },
  // 20 the line-up: the officer compares the photo
  20: (c) => { colony(c, ZR, [[-1.4, 0.1, true], [-0.6, 0.2, true], [0.3, 0.2, true], [1.15, 0.1, true]]); egl(c, false, [ZR + 0.2 + 0.25 * Math.sin(c.t * 0.9), 0.33, -1.95], { expr: "stern", look: 0.0, prop: P("book") }); },
  // 21 close: the photo next to the new bird
  21: (c) => { card(c, "pho", 600, 720, photoDraw, [ZR - 0.3, 1.15, 0.75], 0.45, 0.54, { rot: 0.04 }); nils(c, [ZR + 0.3, 0.35, 0.55], { eye: "lid", young: true, head: 0.06 * Math.sin(c.t * 3) }, 0.6, true); },
  // 22 he gets the name and the rank
  22: (c) => { const u = clamp01((c.t - A(10, "handed")) / 0.6); egl(c, false, [ZR - 0.6, 0.35, -0.1], { expr: "smile", look: 0.5, lean: 0.1 }); nils(c, [ZR + 0.35, 0.35, 0.4], { eye: u > 0.8 ? "proud" : "shock", young: true, rank: u > 0.5 ? 3 : 0, flip: 0.3 }, 0.62, true); },
  // 23 the new Nils climbs: the band changes
  23: (c) => { const u = c.t - ST(23), r = 3; nils(c, [ZR + 0.05, 0.35, 0.6], { eye: r === 4 ? "proud" : "lid", rank: r, flip: 0.4, head: -0.08 }, 0.85, true); if (false) card(c, "rbb" + q((u - 0.75) / 0.3, 4), 400, 400, (pen) => fxBurst(pen, 0.2 + (u - 0.75) * 2, "#fff0a0", 10, 40, 170), [ZR - 0.2, 0.95, 0.9], 0.6, 0.6); },
  // 24 close: regimental sergeant major
  24: (c) => { bandC(c, 4, [ZR, 1.2, 0.8], 0.78, 0.04 * Math.sin(c.t * 3)); },
  // 25 close: colonel-in-chief
  25: (c) => { bandC(c, 5, [ZR, 1.2, 0.8], 0.78, 0.04 * Math.sin(c.t * 3)); confetti(c, ST(25) + 0.1, [ZR, 1.4, 0.7], 1.2); },
  // 26 he outranks the man who adopted him: the old officer salutes the penguin
  26: (c) => { egl(c, true, [-0.55, 0, 0.2], { expr: "pained", look: 0.5, prop: P("salute") }); nils(c, [0.45, 0, 0.45], { eye: "smug", rank: 5, head: -0.12 }, 0.62, true); ranks(c, 0, [-1.6], RX, { expr: "nervous" }); },
  // 27 that's the bird they knighted
  27: (c) => knightScene(c, 1),
  // 28 the third Nils
  28: (c) => { nils(c, [ZR + 0.05, 0.35, 0.5], { eye: "lid", rank: 6, knight: true, head: -0.05 }, 0.66, true); colony(c, ZR, [[-1.3, -0.4, false], [1.3, -0.5, true]]); grd(c, 5, [ZR - 1.0, 0.33, -2.0], { expr: "stern", prop: P("salute") }); grd(c, 6, [ZR + 1.0, 0.33, -2.0], { expr: "stern", prop: P("salute") }); },
  // 29 close: brigadier
  29: (c) => { bandC(c, 6, [ZR, 1.2, 0.8], 0.78, 0.04 * Math.sin(c.t * 3)); },
  // 30 he inspects the guard
  30: (c) => { ranks(c, 0, [-1.4], RX, { look: 0.3 }); const u = c.t - ST(30); nils(c, [-1.3 + 0.45 * u, 0, -0.55], { mode: "walk", phase: u * 1.8, eye: "proud", rank: 6, knight: true }, 0.62, false); },
  // 31 close: major general
  31: (c) => { bandC(c, 7, [0, 1.2, 0.8], 0.78, 0.04 * Math.sin(c.t * 3)); },
  // 33 the full title
  33: (c) => { card(c, "plq", 1000, 600, plaqueDraw, [ZR, 1.22, 0.6], 0.8, 0.48); },
  // 32 Sir Nils, unbothered
  32: (c) => { nils(c, [ZR + 0.05, 0.35, 0.6], { eye: "smug", rank: 7, knight: true, head: -0.12 }, 0.8, true); },
  // 34 wide: the baron on his rock, colony and flags
  34: (c) => { nils(c, [ZR + 0.1, 0.35, 0.3], { eye: "proud", rank: 7, knight: true, head: -0.1, flip: 0.2 }, 0.66, true); colony(c, ZR, [[-1.6, -0.5, false], [-0.8, 0.5, false], [1.2, -0.3, true], [2.0, 0.4, true]]); },
  // 35 the guard still visits
  35: (c) => { column(c, 1.4, 1, [-0.4, -1.2], 7, 0.7); nils(c, [2.3, 0, 1.0], { eye: "proud", rank: 7, knight: true, flip: 0.2 }, 0.62, true); },
  // 36 end: ranks still above him
  36: (c) => { card(c, "lad", 700, 1000, ladderDraw, [-0.28, 1.32, 0.3], 0.64, 0.91); nils(c, [0.35, 0, 0.6], { eye: "lid", rank: 7, knight: true, head: -0.5 }, 0.62, true); },
};
const handAt0 = (c: Ctx) => { void c; };
