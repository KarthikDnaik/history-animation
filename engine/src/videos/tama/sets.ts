// Places and cast of "A dying railway made a stray cat its stationmaster" (Tama, Kishi Station, Wakayama Electric Railway, 2007-2015; 9:16 short, house style).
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
import { catSide, CatOpts, fxCal, curve } from "./toon";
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
// "He let a torpedo hit his own ship" ((Captain of Koepenick) sets: OFFICE, SQUARE (+ Berlin street, range, station), SHOP (+ cobbler), CELL (+ gate), STAGE (+ palace), GRAVE.
import { fxIdea, fxEnvelope, fxSplash, fxFlameAt, fxMuzzle } from "./toon";
import { easeOut, easeIn } from "./story";
import { bodyFront, fxNews, fxBill } from "./toon";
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
const clockG = (g: CanvasRenderingContext2D, hr: number, mn: number) => { g.clearRect(0, 0, 300, 300); g.fillStyle = "#f6ecd2"; g.beginPath(); g.arc(150, 150, 138, 0, 6.3); g.fill(); g.lineWidth = 12; g.strokeStyle = "#2a1838"; g.stroke(); g.fillStyle = "#2a1838"; for (let k = 0; k < 12; k++) { const a = (k / 12) * 6.283; g.beginPath(); g.arc(150 + 112 * Math.sin(a), 150 - 112 * Math.cos(a), k % 3 ? 6 : 11, 0, 6.3); g.fill(); } g.lineCap = "round"; const h = (a: number, L: number, w: number) => { g.lineWidth = w; g.beginPath(); g.moveTo(150, 150); g.lineTo(150 + L * Math.sin(a), 150 - L * Math.cos(a)); g.stroke(); }; h(((hr + mn / 60) / 12) * 6.283, 60, 16); h((mn / 60) * 6.283, 95, 10); };
void clockG; void fxIdea; void fxEnvelope; void fxSplash; void fxFlameAt; void fxMuzzle; void easeIn; void fxBill; void facadeHD; void cobbleHD; void haussmann; void streetLamp; void awning; void wallpaperHD; void painting;

// =====================================================================================================================
// TAMA sets. STATION: a rural single-track halt (platform y 0 from z -3 to +14, track bed y -0.6 behind it, the railcar on
// z -5), Tama's ticket booth BOOTH at x -1.2 (counter top y 1.0, front z -0.55), rice paddies + green hills beyond; the
// cat-face station building at x CF 60; the shrine (torii, altar) at x SH 120. OFFICE: the company president's office.
export const BOOTH: V3 = [-1.2, 1.0, -0.62], CF = 60, SH = 120;
const paddyTex = () => ctex("paddyT", 1024, 1024, (g, r) => {
  g.fillStyle = "#7aa04a"; g.fillRect(0, 0, 1024, 1024);
  for (let y = 0; y < 1024; y += 16) { g.fillStyle = `rgba(${60 + 40 * r()},${110 + 40 * r()},40,0.55)`; g.fillRect(0, y, 1024, 7); }
  for (let i = 0; i < 40; i++) blot(g, r() * 1024, r() * 1024, U2(r, 60, 200), r() < 0.5 ? "60,90,30" : "200,220,120", 0.12);
  speck(g, r, 1024, 1024, 6000, 0.05);
});
const trainTex = (tama: boolean) => ctex("trainT" + tama, 2048, 384, (g, r) => {
  g.fillStyle = tama ? "#fbf6ec" : "#ece2cc"; g.fillRect(0, 0, 2048, 384);
  g.fillStyle = tama ? "#e2893e" : "#b8342c"; g.fillRect(0, 250, 2048, 30); g.fillStyle = tama ? "#3a302c" : "#3a5a8a"; g.fillRect(0, 284, 2048, 10);
  for (let k = 0; k < 8; k++) { const x = 60 + 250 * k; g.fillStyle = "#2c3e52"; g.fillRect(x, 60, 170, 150); g.fillStyle = "rgba(200,230,255,0.25)"; g.beginPath(); g.moveTo(x + 10, 200); g.lineTo(x + 70, 70); g.lineTo(x + 110, 70); g.lineTo(x + 50, 200); g.fill(); }
  for (const x of [520, 1520]) { g.fillStyle = "#9aa2a8"; g.fillRect(x - 6, 40, 130, 330); g.fillStyle = "#2c3e52"; g.fillRect(x + 10, 60, 44, 150); g.fillRect(x + 66, 60, 44, 150); }
  if (tama) for (let k = 0; k < 7; k++) { // cartoon Tama faces along the side
    const x = 290 + 250 * k + (k > 1 ? 120 : 0) - (k > 5 ? 100 : 0), y = 320; if (x > 2000) continue;
    g.fillStyle = "#fbf6ec"; g.strokeStyle = "#3a302c"; g.lineWidth = 5; g.beginPath(); g.ellipse(x, y, 34, 28, 0, 0, 6.3); g.fill(); g.stroke();
    g.fillStyle = "#e2893e"; g.beginPath(); g.moveTo(x - 30, y - 14); g.lineTo(x - 22, y - 44); g.lineTo(x - 6, y - 24); g.fill(); g.fillStyle = "#3a302c"; g.beginPath(); g.moveTo(x + 30, y - 14); g.lineTo(x + 22, y - 44); g.lineTo(x + 6, y - 24); g.fill();
    g.beginPath(); g.arc(x - 11, y - 2, 4, 0, 6.3); g.arc(x + 11, y - 2, 4, 0, 6.3); g.fill();
  }
  for (let i = 0; i < 30; i++) blot(g, r() * 2048, r() * 384, U2(r, 30, 120), "60,50,40", 0.05);
});
const railcar = (b: Batch, tama: boolean) => { // body along x (-8..8), lens side z = 1.2 (group at z -5)
  const z0 = -1.2, z1 = 1.2, Y0 = -0.25, Y1 = 2.85, L = 8;
  box3(b, -L, Y0, z0, L, Y1, z1 - 0.01, C(tama ? "#f6f0e4" : "#e4dac4"));
  b.add(new THREE.PlaneGeometry(2 * L, Y1 - Y0).translate(0, (Y0 + Y1) / 2, z1), lam("trS" + tama, () => ({ map: trainTex(tama) })));
  box3(b, -L - 0.05, Y1, z0 - 0.05, L + 0.05, Y1 + 0.18, z1 + 0.05, C("#8a8c90")); box3(b, -2, Y1 + 0.18, -0.5, 2, Y1 + 0.5, 0.5, C("#5a5c62"));
  box3(b, -L, -0.6, z0 + 0.2, L, Y0, z1 - 0.2, C("#2a2626"));
  for (const sx of [-1, 1]) { box3(b, sx * L - (sx > 0 ? 0.02 : -0.02), 0.5, z0, sx * L + (sx > 0 ? 0.3 : -0.3), 2.6, z1, C(tama ? "#f6f0e4" : "#e4dac4")); box3(b, sx * (L + 0.31) - 0.01, 1.4, -0.7, sx * (L + 0.31) + 0.01, 2.3, 0.7, C("#2c3e52")); }
};
const farm = (b: Batch, x: number, z: number, k: number) => {
  box3(b, x - 3, -0.6, z - 2.5, x + 3, 2.2, z + 2.5, C(["#e8dcc2", "#d8c8a8", "#ece4d0"][k % 3]));
  const R = C(["#4a4a52", "#5a4a3e", "#3e4a52"][k % 3]);
  b.add(new THREE.ConeGeometry(4.6, 2.2, 4, 1).rotateY(Math.PI / 4).scale(1, 1, 0.75).translate(x, 3.3, z), R);
  box3(b, x - 2.2, 0.2, z + 2.5, x - 1.2, 1.8, z + 2.52, C("#5a3a22")); box3(b, x + 0.4, 0.9, z + 2.5, x + 2.0, 1.7, z + 2.52, C("#e8e0cc"));
};
const pine = (b: Batch, x: number, z: number, h: number, k: number) => { b.add(new THREE.CylinderGeometry(0.12, 0.18, h * 0.4, 6).translate(x, -0.6 + h * 0.2, z), W_("barkR", "#5a4028")); for (let j = 0; j < 3; j++) b.add(new THREE.SphereGeometry(h * (0.22 - 0.04 * j), 9, 7).scale(1.3, 0.6, 1.3).translate(x + 0.3 * Math.sin(k + j), -0.6 + h * (0.5 + 0.17 * j), z), C(["#3e6a3a", "#4a7a40", "#36603a"][(j + k) % 3])); };
const stationSet = (s: SetBuild) => {
  const { b } = s;
  // platform (warm concrete), white edge line, track bed, rails
  b.add(plane(-30, SH + 30, -3.0, 16, 1, 0), lam("plfT", () => ({ map: rep(stone("plft", ["#c8bea8", "#bcb29a", "#d0c6ae", "#b4aa92"]), 40, 8) })));
  box3(b, -30, -0.6, -3.2, SH + 30, 0.01, -3.0, C("#d8d0bc")); box3(b, -30, 0.012, -3.0, SH + 30, 0.016, -2.75, C("#f2ead0"));
  b.add(plane(-30, SH + 30, -8.5, -3.2, 1, -0.6), lam("blsT", () => ({ map: rep(stone("blst", ["#8a7a66", "#7a6a58", "#968672", "#6a5c4c"]), 40, 4) })));
  for (const z of [-5.75, -4.25]) box3(b, -30, -0.6, z - 0.04, SH + 30, -0.46, z + 0.04, C("#8a8480"));
  for (let k = 0; k < 120; k++) box3(b, -30 + 1.5 * k, -0.62, -6.3, -29.7 + 1.5 * k, -0.54, -3.7, W_("slp", "#5a4430"));
  // paddies, farmhouses, pines, hills
  b.add(plane(-120, SH + 120, -90, -8.5, 1, -0.62), lam("pdyT", () => ({ map: rep(paddyTex(), 30, 12) })));
  for (let k = 0; k < 24; k++) box3(b, -60 + 9 * k, -0.62, -60, -59.7 + 9 * k, -0.45, -8.5, C("#8a7a50"));
  [[-18, -22], [14, -26], [40, -20], [78, -24], [104, -21], [150, -25]].forEach(([x, z], k) => farm(b, x, z, k));
  for (let k = 0; k < 30; k++) pine(b, -40 + 7.5 * k + 2 * hh(k, 1), -14 - 10 * hh(k, 2), 5 + 3 * hh(k, 3), k);
  for (let k = 0; k < 9; k++) { const x = -90 + 40 * k; b.add(new THREE.ConeGeometry(26 + 10 * hh(k, 4), 18 + 10 * hh(k, 5), 10, 1).scale(1, 1, 0.6).translate(x, 6, -95 - 10 * hh(k, 6)), C(["#5a8a4a", "#4e7c44", "#66925a"][k % 3])); }
  // Tama's ticket booth
  const [bx] = BOOTH, Wd = W_("bth", "#9a6a3e"), Tr = W_("bthT", "#6a4426");
  box3(b, bx - 1.0, 0, -2.2, bx + 1.0, 2.5, -2.0, Wd); box3(b, bx - 1.0, 0, -2.2, bx - 0.85, 2.5, -0.6, Wd); box3(b, bx + 0.85, 0, -2.2, bx + 1.0, 2.5, -0.6, Wd);
  box3(b, bx - 1.0, 0, -0.75, bx + 1.0, 0.92, -0.6, Wd); box3(b, bx - 1.0, 2.0, -0.75, bx + 1.0, 2.5, -0.6, Wd);
  box3(b, bx - 1.1, 0.92, -0.78, bx + 1.1, 1.0, -0.42, Tr); box3(b, bx - 1.25, 2.5, -2.4, bx + 1.25, 2.62, -0.3, C("#5a5c62"));
  box3(b, bx - 0.85, 0.92, -2.0, bx + 0.85, 0.96, -0.75, Tr); box3(b, bx - 0.8, 0, -1.95, bx - 0.2, 0.92, -1.6, C("#3e4a44"));
  grp(s, "gKip", [0, 0, 0], 0, (k) => sign3(k, "kip", "きっぷ  TICKETS", bx, 2.25, -0.58, 1.7, 0.36, "#f4ecd8", "#2a3a6a", 130));
  b.add(new THREE.CylinderGeometry(0.25, 0.22, 0.12, 20).translate(bx + 0.55, 1.06, -0.62), C("#c8322e")); // cushion
  b.add(new THREE.CircleGeometry(0.16, 24).translate(bx - 0.45, 1.75, -1.99), lam("bClk", () => ({ map: ctex("bClkT", 300, 300, (g) => clockG(g, 10, 10)), transparent: true })));
  b.add(new THREE.PlaneGeometry(0.62, 0.8).translate(bx + 0.3, 1.55, -1.99), lam("ttM", () => ({ map: ctex("ttT", 310, 400, (g) => { g.fillStyle = "#f4ecd8"; g.fillRect(0, 0, 310, 400); g.fillStyle = "#2a3a6a"; g.fillRect(0, 0, 310, 56); g.fillStyle = "#ffffff"; g.font = "900 34px 'Noto Sans CJK JP', sans-serif"; g.textAlign = "center"; g.fillText("時刻表", 155, 40); g.fillStyle = "#3a3030"; g.font = "700 26px 'Inter', sans-serif"; for (let i = 0; i < 9; i++) g.fillText(`${6 + 2 * i}:${(i * 17) % 60 < 10 ? "0" : ""}${(i * 17) % 60}`, 155, 100 + 33 * i); }) })));
  box3(b, bx - 0.85, 1.25, -1.99, bx - 0.75, 1.28, -1.6, Tr); b.add(new THREE.CylinderGeometry(0.05, 0.06, 0.12, 10).translate(bx - 0.8, 1.34, -1.75), C("#e8e2d0"));
  // the station name board (Japanese style)
  grp(s, "gName", [0, 0, 0], 0, (k) => { for (const x of [1.6, 3.4]) box3(k, x - 0.04, 0, -2.6, x + 0.04, 1.5, -2.52, C("#5a5c62")); k.add(new THREE.PlaneGeometry(2.0, 0.62).translate(2.5, 1.62, -2.5), lam("nameB", () => ({ map: ctex("nameT", 1024, 320, (g) => { g.fillStyle = "#fbfaf4"; g.fillRect(0, 0, 1024, 320); g.strokeStyle = "#2a3a6a"; g.lineWidth = 12; g.strokeRect(6, 6, 1012, 308); g.fillStyle = "#1e1e24"; g.textAlign = "center"; g.font = "900 150px 'Noto Sans CJK JP', 'Noto Sans JP', sans-serif"; g.fillText("きし", 512, 160); g.font = "800 62px 'Inter', sans-serif"; g.fillText("KISHI", 512, 268); g.fillStyle = "#2a6a3a"; g.fillRect(6, 200, 1012, 10); }) }))); });
  // a notice board for the numbers (STAGE writes on it)
  grp(s, "gBoard", [0, 0, 0], 0, (k) => { for (const x of [0.1, 1.3]) box3(k, x - 0.04, 0, -1.9, x + 0.04, 1.2, -1.84, W_("nbP", "#5a3a22")); box3(k, -0.05, 1.15, -1.92, 1.45, 2.15, -1.86, W_("nbF", "#6a4426")); box3(k, 0.0, 1.2, -1.86, 1.4, 2.1, -1.84, C("#2e4a3a")); box3(k, 1.15, 0, -1.65, 1.75, 0.55, -1.15, W_("crt", "#a8783e")); box3(k, 1.13, 0.24, -1.17, 1.77, 0.3, -1.13, W_("crt2", "#7a5028")); });
  // cat-face station building (CF)
  const X = CF, WL = W_("cfW", "#c89a62"), RF = C("#6a4a32");
  box3(b, X - 4, 0, -2.9, X + 4, 3.0, -0.4, WL); box3(b, X - 4.2, 2.95, -3.0, X + 4.2, 3.1, -0.2, RF);
  b.add(new THREE.ConeGeometry(5.6, 3.2, 4, 1).rotateY(Math.PI / 4).scale(1, 1, 0.5).translate(X, 4.6, -1.6), RF);
  const gab = new THREE.Shape(); gab.moveTo(-3.6, 0); gab.lineTo(3.6, 0); gab.lineTo(0, 3.0); gab.lineTo(-3.6, 0);
  b.add(new THREE.ShapeGeometry(gab).translate(X, 3.05, -0.18), W_("cfG", "#e4c088"));
  for (const sx of [-1, 1]) { const ear = new THREE.Shape(); ear.moveTo(-0.9, 0); ear.lineTo(0.9, 0); ear.lineTo(0.2 * sx, 1.9); ear.lineTo(-0.9, 0); b.add(new THREE.ShapeGeometry(ear).translate(X + 2.3 * sx, 4.3, -0.8), C("#5a3e2a")); b.add(new THREE.ShapeGeometry(ear).scale(0.5, 0.5, 1).translate(X + 2.3 * sx + 0.08 * sx, 4.55, -0.78), C("#e8a0a8"));
    b.add(new THREE.CircleGeometry(0.5, 28).translate(X + 1.05 * sx, 4.1, -0.16), C("#2c3e52")); b.add(new THREE.CircleGeometry(0.14, 14).translate(X + 1.05 * sx + 0.15, 4.25, -0.15), C("#ffffff")); b.add(new THREE.RingGeometry(0.5, 0.6, 28).translate(X + 1.05 * sx, 4.1, -0.155), C("#3a2a1e"));
    for (const d of [-0.18, 0.18]) b.add(beamBetween(V(X + 0.6 * sx, 3.55 + d * 0.5, -0.15), V(X + 2.6 * sx, 3.45 + d * 1.6, -0.15), 0.025, 5), C("#3a2a1e")); }
  b.add(new THREE.CircleGeometry(0.2, 3).rotateZ(-Math.PI / 2).translate(X, 3.75, -0.15), C("#e48a96"));
  box3(b, X - 1.0, 0, -0.42, X + 1.0, 2.3, -0.38, C("#3a2a1e")); box3(b, X - 0.9, 0.05, -0.38, X + 0.9, 2.2, -0.36, C("#c8d8e0"));
  for (const sx of [-1, 1]) { box3(b, X + 2.6 * sx - 0.7, 1.0, -0.4, X + 2.6 * sx + 0.7, 2.2, -0.38, C("#c8d8e0")); box3(b, X + 2.6 * sx - 0.75, 0.95, -0.39, X + 2.6 * sx + 0.75, 1.0, -0.33, C("#3a2a1e")); }
  sign3(b, "cfs", "たま駅  KISHI", X, 2.62, -0.35, 2.2, 0.4, "#fbf6ec", "#7a3a20", 120);
  // shrine (SH): gravel, torii, a small shrine house, the funeral altar
  b.add(plane(SH - 14, SH + 14, -2.95, 14, 1, 0.006), lam("grvT", () => ({ map: rep(stone("grvt", ["#d8d2c4", "#c8c2b4", "#e0dacc", "#bcb6a8"]), 18, 10) })));
  const RD = C("#c83a2a"), BKm = C("#2a2224");
  for (const sx of [-1, 1]) b.add(new THREE.CylinderGeometry(0.16, 0.19, 3.4, 16).translate(SH + 1.5 * sx, 1.7, -6.5), RD);
  box3(b, SH - 2.0, 2.75, -6.62, SH + 2.0, 2.95, -6.38, RD); box3(b, SH - 2.5, 3.3, -6.7, SH + 2.5, 3.55, -6.3, RD); box3(b, SH - 2.6, 3.55, -6.75, SH + 2.6, 3.72, -6.25, BKm);
  box3(b, SH - 1.6, 0, -11, SH + 1.6, 2.0, -8.8, W_("hkr", "#8a5a32")); b.add(new THREE.ConeGeometry(2.8, 1.5, 4, 1).rotateY(Math.PI / 4).scale(1, 1, 0.7).translate(SH, 2.7, -9.9), C("#3a3a40"));
  box3(b, SH - 0.6, 0.3, -8.82, SH + 0.6, 1.6, -8.78, C("#e8d8a8"));
  grp(s, "altar", [SH, 0, -1.7], 0, (k) => { box3(k, -1.0, 0, -0.4, 1.0, 0.85, 0.4, C("#f4f2ec")); box3(k, -0.7, 0.85, -0.3, 0.7, 1.15, 0.2, C("#ecebe4")); for (let i = 0; i < 10; i++) k.add(new THREE.SphereGeometry(0.09, 10, 8).translate(-0.85 + 0.19 * i, 0.95 + 0.05 * (i % 2), 0.25), C(i % 3 ? "#f8f4e8" : "#f2d040")); for (const sx of [-0.55, 0.55]) { k.add(new THREE.CylinderGeometry(0.03, 0.03, 0.22, 10).translate(sx, 1.26, 0.05), C("#f8f2e0")); k.add(new THREE.SphereGeometry(0.03, 8, 6).scale(1, 1.6, 1).translate(sx, 1.42, 0.05), lam("flm", () => ({ color: "#ffd070", emissive: "#ffb040", emissiveIntensity: 2 }))); } });
  for (let k = 0; k < 6; k++) b.add(new THREE.CylinderGeometry(0.1, 0.1, 1.2, 8).translate(SH - 6 + 2.4 * k - (k > 2 ? -2.4 : 0), 0.6, -3.6), C("#8a8478")); // stone posts
  // the railcar (POSE moves it) + the Tama-painted one
  grp(s, "train", [0, 0, -5], 0, (k) => railcar(k, false)); grp(s, "trainT", [0, 0, -5], 0, (k) => railcar(k, true));
  // hand for close-ups
  const h = handMesh(); h.visible = false; s.root.add(h); s.dyn.hand = h;
};

// ---------------- OFFICE: the president's office (z -2.7 back wall, desk z -1) ----------------
const chartTex = (up: boolean) => ctex("chart" + up, 800, 600, (g) => {
  g.fillStyle = "#f6f0e0"; g.fillRect(0, 0, 800, 600); g.strokeStyle = "#3a3030"; g.lineWidth = 8; g.strokeRect(4, 4, 792, 592);
  g.fillStyle = "#2a2a30"; g.font = "900 64px 'Inter', sans-serif"; g.textAlign = "center"; g.fillText("PASSENGERS", 400, 90);
  g.strokeStyle = "#8a8478"; g.lineWidth = 4; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(80, 160 + 85 * i); g.lineTo(740, 160 + 85 * i); g.stroke(); }
  g.strokeStyle = up ? "#2a8a3a" : "#c8322e"; g.lineWidth = 18; g.lineCap = "round"; g.lineJoin = "round"; g.beginPath();
  const pts = up ? [[90, 470], [200, 440], [300, 450], [400, 360], [520, 300], [620, 230], [720, 170]] : [[90, 170], [200, 210], [300, 200], [400, 300], [520, 330], [620, 420], [720, 520]];
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke();
  const [ex, ey] = pts[pts.length - 1]; g.fillStyle = up ? "#2a8a3a" : "#c8322e"; g.beginPath(); g.moveTo(ex + 40, ey + (up ? -20 : 30)); g.lineTo(ex - 30, ey + (up ? -10 : -30)); g.lineTo(ex + (up ? 10 : 0), ey + (up ? 50 : 10)); g.fill();
});
const officeSet = (s: SetBuild) => {
  const { b } = s;
  room2(b, { key: "offT", paper: ["#d8c8a0", "#ccbc94", "#c0b088"], wood: "#6a3e24", trim: "#e8dcc0", floor: ["#8a5a32", "#7a4e2a", "#9a6a3a", "#6e4426"], rug: ["#2a3a5a", "#d8b860", "#8a2a2a", "#e8d8b0"], rugW: 5, rugD: 3, rugZ: 0.2, art: [] } as Parameters<typeof room2>[1], -3, 4.6, 4, [[-2.6, 1.4]], [1.1, 3.1], 7);
  grime(b, -4.6, 4.6, -2.69, 4);
  b.add(new THREE.PlaneGeometry(12, 11).rotateX(Math.PI / 2).translate(0, 4, 2), C("#e0d0a8"));
  box3(b, -6, -1, -12, 2, 5, -11.8, C("#b8d0e4")); for (const [x, h, c2] of [[-5, 3, "#7aa04a"], [-3.2, 3.8, "#5a8a4a"], [-1.6, 2.8, "#8ab05a"]] as [number, number, string][]) box3(b, x - 0.8, -1, -9, x + 0.8, h, -8, C(c2));
  for (const up of [false, true]) grp(s, up ? "chartU" : "chartD", [0, 0, 0], 0, (k) => { box3(k, -0.55, 1.75, -2.96, 0.85, 2.85, -2.9, C("#3a2a1e")); k.add(new THREE.PlaneGeometry(1.32, 0.98).translate(0.15, 2.3, -2.89), lam("chM" + up, () => ({ map: chartTex(up) }))); });
  const D = W_("dskT", "#7a4628"); box3(b, -1.1, 0.72, -1.4, 1.3, 0.8, -0.6, D); box3(b, -1.05, 0, -1.35, -0.35, 0.72, -0.65, D); box3(b, 0.55, 0, -1.35, 1.25, 0.72, -0.65, D); box3(b, -0.4, 0.25, -1.3, 0.6, 0.72, -1.26, D);
  box3(b, -0.95, 0.8, -1.3, -0.6, 0.86, -1.0, C("#7a2a22")); box3(b, -0.93, 0.86, -1.28, -0.62, 0.92, -1.02, C("#2a4a3a"));
  bookcase(b, -0.9 + 5, -2.6, 1.0, 2.6, "#4a2c18");
  // a big leather chair behind the desk
  box3(b, -0.05, 0.45, -2.25, 0.75, 0.62, -1.55, C("#5a2a22")); box3(b, -0.05, 0.62, -2.3, 0.75, 1.75, -2.12, C("#5a2a22")); for (const x of [0.0, 0.7]) box3(b, x - 0.05, 0, -2.0, x + 0.05, 0.45, -1.9, C("#2a2224"));
  const h = handMesh(); h.visible = false; s.root.add(h); s.dyn.hand = h;
};
export const BUILD: Record<SetId, (s: SetBuild) => void> = { station: stationSet, office: officeSet };

// ---------------- dynamic objects per shot ----------------
const T0s = (id: number) => SHOTS[id - 1].a / FPS;
const T1s = (id: number) => SHOTS[id - 1].b / FPS;
/** railcar x in a shot: arrives (decelerating to 0) or leaves */
const arrive = (t: number, t0: number, d = 2.2) => { const u = clamp01((t - t0) / d); return -26 * (1 - u) ** 2; };
export const POSE: Partial<Record<SetId, (s: SetBuild, t: number, id: number) => void>> = {
  station: (s, t, id) => {
    s.dyn.gName.visible = [8, 14, 15].includes(id); s.dyn.gKip.visible = [8, 10, 14, 15, 17].includes(id); s.dyn.gBoard.visible = id === 16 || id === 25; s.dyn.altar.visible = id === 26 || id === 27 || id === 29;
    const tama = id === 23 || id === 24, tr = s.dyn.train, tt = s.dyn.trainT;
    tr.visible = !tama; tt.visible = tama;
    const x = id === 14 ? arrive(t, T0s(14)) : id === 15 ? 0 : id === 8 ? 3 + 2.2 * (t - T0s(8)) : id === 23 || id === 24 ? CF - 2 : 4;
    (tama ? tt : tr).position.x = x;
    const hd = s.dyn.hand; hd.visible = id === 1 && t < 0.55; if (hd.visible) { hd.position.set(BOOTH[0] + 0.3, capY(t) + 0.06, -0.42); hd.rotation.set(0, 0.3, 0.9); hd.scale.setScalar(0.55); }
  },
  office: (s, t, id) => { s.dyn.chartD.visible = id === 9; s.dyn.chartU.visible = id !== 9; s.dyn.hand.visible = false; void t; },
};

// ---------------- 2D cards ----------------
const sweat = (c: Ctx, p: V3, sz = 1) => { const u = (c.t * 1.4) % 1; card(c, "drop", 200, 300, (pen) => { pen.poly([[100, 30], [150, 190], [100, 260], [50, 190]], "#9ad4f4", 10); pen.ell(85, 170, 12, 22, "#e8f6ff", 0); }, [p[0], p[1] - 0.12 * u * sz, p[2]], 0.08 * sz, 0.12 * sz); };
const glow = (c: Ctx, p: V3, w: number, a = 1) => card(c, "glow" + q(a, 4), 256, 256, (pen) => { const g = pen.g, gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, `rgba(255,224,150,${0.5 * a})`); gr.addColorStop(1, "rgba(255,200,120,0)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); }, p, w, w, { glow: 1 });
const dropIn = (c: Ctx, at0: number, key: string, cw: number, ch: number, d: (p: Pen) => void, p: V3, w: number, rot = 0) => { const u = (c.t - at0) / 0.22; if (u < 0) return; const y = p[1] + (u < 1 ? 1.0 * (1 - u * u) : 0.03 * Math.exp(-5 * (u - 1)) * Math.abs(Math.sin(6 * (u - 1)))); card(c, key, cw, ch, d, [p[0], y, p[2]], w, w * ch / cw, { rot: rot * Math.min(1, u) }); };
/** Tama (calico cat card). o.cap / o.tag / mode / eye */
const tama = (c: Ctx, p: V3, o: CatOpts = {}, mirror = false, scale = 0.42) => {
  const eye = o.eye ?? (Math.floor(c.t * 0.7 + 0.3) !== Math.floor(c.t * 0.7 + 0.24) ? "blink" : "dot"), ph = q((c.t * 0.6) % 1, 12);
  const g = { calico: true, cap: 1, tag: 1, mode: "sit", ...o, eye, phase: ph } as CatOpts;
  beast(c, `tama${JSON.stringify(g)}${mirror}`, (pen) => catSide(pen, g), p[0], p[2], scale, mirror, p[1], p[1] < 0.05);
};
const capDraw = (pen: Pen, gold = false) => { pen.poly([[70, 180], [40, 70], [460, 60], [430, 180]], "#23305e", 14); pen.ell(250, 66, 214, 36, "#2c3c74", 12); pen.band([[72, 170], [430, 170]], gold ? "#e8bc3a" : "#c8322e", 46, 10, "butt"); pen.poly([[120, 196], [400, 196], [440, 260], [80, 260]], "#14141a", 10); pen.ell(250, 120, 34, 30, "#e8bc3a", 8); pen.ell(250, 120, 13, 11, "#c8322e", 0); };
const tagDraw = (pen: Pen) => { pen.stroke(curve([20, 60], [300, 160], [580, 60], 16), 46, INK); pen.stroke(curve([20, 60], [300, 160], [580, 60], 16), 30, "#c8322e"); pen.ell(300, 150, 30, 30, "#c8a040", 10); pen.ell(300, 330, 190, 170, "#f2c43a", 16); txt(pen, "たま", 300, 300, 110, "#6a3a10", "900", "center", "'Noto Sans CJK JP', sans-serif"); txt(pen, "STATIONMASTER", 300, 400, 30, "#6a3a10", "900", "center", "'Inter', sans-serif"); pen.ell(230, 230, 30, 20, "#fff4c0", 0); };
const tinDraw = (pen: Pen) => { pen.poly(rrect(20, 30, 280, 250, 18), "#e8e4dc", 10); pen.poly(rrect(20, 80, 280, 210, 4), "#3a7ac0", 8); txt(pen, "CAT", 150, 132, 52, "#ffffff", "900", "center"); txt(pen, "FOOD", 150, 186, 52, "#ffe066", "900", "center"); pen.ell(150, 30, 130, 18, "#cfcac0", 8); };
const boardText = (c: Ctx, at0: number, a: string, b2: string, col = "#ffe066") => stay(c, at0, "brd" + a, 800, 520, (pen) => { txt(pen, a, 400, 240, 230, col, "900", "center"); txt(pen, b2, 400, 420, 86, "#f4ecd8", "800", "center"); }, [0.7, 1.66, -1.83], 1.3, 0.85);
const flashC = (c: Ctx, p: V3, i: number) => { const u = (c.t * 1.3 + hh(i, 7)) % 1; if (u > 0.14) return; card(c, "flashC", 300, 300, (pen) => { for (let k = 0; k < 8; k++) { const a = k * 0.785; pen.stroke([[150 + 30 * Math.cos(a), 150 + 30 * Math.sin(a)], [150 + 130 * Math.cos(a), 150 + 130 * Math.sin(a)]], 16, "#ffffff"); } pen.ell(150, 150, 50, 50, "#ffffff", 0); }, p, 0.4, 0.4, { glow: 1 }); };
const zz = (c: Ctx, p: V3) => { for (let k = 0; k < 3; k++) { const u = (c.t * 0.5 + k / 3) % 1; card(c, "zzz", 200, 200, (pen) => { const z: P2[] = [[40, 50], [160, 50], [40, 160], [160, 160]]; pen.stroke(z, 46, INK); pen.stroke(z, 26, "#ffffff"); }, [p[0] + 0.25 * u, p[1] + 0.5 * u, p[2]], 0.1 + 0.08 * u, 0.1 + 0.08 * u); } };
const yen = (c: Ctx, o: V3, n: number, w = 0.22) => { for (let k = 0; k < n; k++) { const u = (c.t * 0.7 + hh(k, 31)) % 1; card(c, "yenK", 300, 160, (pen) => { pen.poly(rrect(12, 12, 288, 148, 8), "#e4d8b8", 9); pen.poly(rrect(30, 30, 270, 130, 4), null as unknown as string, 4); txt(pen, "¥10,000", 150, 82, 56, "#6a4a2a", "900", "center", "Georgia, serif"); }, [o[0] + 2.0 * (hh(k, 32) - 0.5), o[1] + 1.8 - 2.2 * u, o[2] + 0.6 * hh(k, 33)], w, w * 0.53, { rot: 5 * (hh(k, 34) - 0.5) + 3 * u }); } };
const medal = (pen: Pen) => { pen.poly([[110, 0], [190, 0], [210, 150], [90, 150]], "#3a6ad0", 10); pen.band([[150, 0], [150, 150]], "#f4ecd8", 20, 0, "butt"); pen.ell(150, 230, 90, 90, "#f2c43a", 12); for (let k = 0; k < 5; k++) { const a = -Math.PI / 2 + k * 1.2566; pen.poly([[150, 230], [150 + 70 * Math.cos(a - 0.25), 230 + 70 * Math.sin(a - 0.25)], [150 + 80 * Math.cos(a), 230 + 80 * Math.sin(a)], [150 + 70 * Math.cos(a + 0.25), 230 + 70 * Math.sin(a + 0.25)]], "#e8a02a", 0); } pen.ell(150, 230, 34, 34, "#fff0b0", 6); };
const plate = (pen: Pen, s: string) => { pen.poly([[30, 40], [570, 40], [600, 200], [0, 200]], "#3a2a1e", 12); pen.poly(rrect(60, 60, 540, 170, 6), "#e8bc3a", 8); txt(pen, s, 300, 118, 64, "#3a2410", "900", "center", "Georgia, serif"); };
const portrait = (pen: Pen, halo = false) => { pen.poly(rrect(10, 10, 590, 790, 10), "#1e1a1a", 12); pen.poly(rrect(50, 50, 550, 750, 4), "#e8dcc0", 6); pen.clip(rrect(50, 50, 550, 750, 4), () => { if (halo) { pen.ell(300, 330, 230, 230, "#ffe8a0", 0); pen.ell(300, 330, 190, 190, "#fff6d0", 0); } pen.g.save(); pen.g.translate(-60, 10); pen.g.scale(0.78, 0.78); catSide(pen, { calico: true, cap: 2, tag: 2, mode: "sit", eye: halo ? "happy" : "dot" }); pen.g.restore(); }); if (!halo) { pen.band([[10, 10], [130, 130]], "#1e1a1a", 60, 0, "butt"); pen.band([[590, 10], [470, 130]], "#1e1a1a", 60, 0, "butt"); } };
const streamer = (pen: Pen, k: number) => { pen.band([[150, 0], [150, 160]], "#c8a06a", 22, 7, "round"); for (let i = 0; i < 9; i++) { const x = 90 + 15 * i, sw = 30 * Math.sin(k * 6.28 + i); pen.stroke([[x, 150], [x + sw * 0.5, 260], [x - 10 + sw, 380], [x + sw * 0.6, 470]], 14, "#fbfaf2"); } };
const qmark = (c: Ctx, at0: number, p: V3, w = 0.22) => stay(c, at0, "qm", 300, 400, (pen) => fxQuestion(pen), p, w, w * 1.33);

// ---------------- cast ----------------
const PRES: Outfit = { jacket: "#2e3440", pants: "#2a2e38", boots: "#16161a", hat: "hair", hair: "#3a3a40", buttons: "#2a2a30", skin: SKINS[1], sash: undefined } as Outfit;
const WORK = (v: number): Outfit => ({ jacket: "#26346a", pants: "#22284a", boots: "#16161a", hat: "peaked", hatCol: "#26346a", belt: null, buttons: "#e8c45a", skin: SKINS[(v + 1) % 4] } as Outfit);
const GOV: Outfit = { jacket: "#3a3a44", pants: "#2e2e36", boots: "#16161a", hat: "hair", hair: "#8a8a8a", buttons: "#2a2a30", sash: "#c8322e", skin: SKINS[1], build: "stout" } as Outfit;
const PRIEST: Outfit = { jacket: "#f4f2ea", pants: "#e8e4d8", boots: "#2a2222", hat: "tophat", hatCol: "#1e1a1a", belt: null, buttons: "#f4f2ea", skin: SKINS[0] } as Outfit;
const FOLK = (v: number): Outfit => ({ jacket: ["#c8573a", "#3a6a8a", "#e0b040", "#5a7a4a", "#8a4a6a", "#e8e0d0", "#4a4a5a"][v % 7], pants: ["#3a3a44", "#2e3a5a", "#5a4a3a"][v % 3], boots: "#2a2222", hat: v % 3 === 1 ? "longhair" : "hair", hair: ["#1e1a1a", "#2a2220", "#3a2a22"][v % 3], buttons: "#d8c8a0", skin: SKINS[v % 4], belt: null } as Outfit);
const TOUR = (v: number): Outfit => ({ ...FOLK(v + 3), hat: v % 2 ? "fedora" : "hair", hatCol: "#c8a868", jacket: ["#4a8ac0", "#e07a3a", "#7ac07a", "#c04a5a"][v % 4], pack: "#6a5a3a" } as Outfit);
const who = (c: Ctx, i: number, o: Outfit, key: string, p: V3, fo: FrontOpts & Act = {}, scale = 1, shadow = true) => pose(c, i, o, key, p[0], p[2], { mode: "stand", expr: "neutral", look: 0, ...fo }, scale, p[1], shadow);
const pres = (c: Ctx, p: V3, fo: FrontOpts & Act = {}, scale = 1) => who(c, 1, PRES, "pres", p, { expr: "smile", ...fo }, scale);
const work = (c: Ctx, i: number, p: V3, fo: FrontOpts & Act = {}) => who(c, 10 + i, WORK(i), "work" + (i % 4), p, { expr: "neutral", ...fo });
const folk = (c: Ctx, i: number, p: V3, fo: FrontOpts & Act = {}) => who(c, 30 + i, FOLK(i), "folk" + (i % 7), p, { expr: "awe", ...fo });
const tour = (c: Ctx, i: number, p: V3, fo: FrontOpts & Act = {}) => who(c, 50 + i, TOUR(i), "tour" + (i % 4), p, { expr: "grin", ...fo });
const ST = T0s;
const CAT0: V3 = [BOOTH[0], BOOTH[1], -0.6]; // Tama on the counter (cat card x is its left edge-ish; tuned in stills)
export const capY = (u: number) => 1.62 - 0.36 * smooth(u / 0.55);
const bowK = (t: number, t0: number, d = 0.5) => 22 * Math.sin(Math.PI * clamp01((t - t0 + LEAD) / d));
void T1s; void lineEnd; void TOTAL; void glow; void sweat; void A; void after;

// ---------------- staging ----------------
export const STAGE: Record<number, StageFn> = {
  // 1 HOOK: the president crowns the stray cat on the booth counter
  1: (c) => { const u = c.t; tama(c, CAT0, { cap: u > 0.55 ? 1 : 0, tag: 0, eye: u > 0.55 ? "smug" : "stare", ears: u > 0.55 ? 0 : 1 }); if (u <= 0.55) card(c, "capK", 500, 280, (pen) => capDraw(pen), [BOOTH[0] + 0.04, capY(u), -0.5], 0.3, 0.17); },
  // 2 the president salutes his new stationmaster
  2: (c) => { tama(c, CAT0, { cap: 1, tag: 0, eye: "smug" }); pres(c, [BOOTH[0] + 1.15, 0, -0.35], { prop: "salute", expr: "grin", look: -0.6 }); },
  // 3 the custom hat drops onto a cushion
  3: (c) => { tama(c, CAT0, { cap: 0, tag: 0, eye: "stare", ears: 1 }); dropIn(c, ST(3) + 0.15, "capK", 500, 280, (pen) => capDraw(pen), [BOOTH[0] + 0.55, 1.18, -0.55], 0.3); },
  // 4 six months: calendar pages tear off
  4: (c) => { const u = c.t - ST(4), m = Math.min(5, Math.floor(u * 3.2)); const MON = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN"][m]; card(c, "cal" + m, 600, 600, (pen) => fxCal(pen, MON), [BOOTH[0] + 0.3, 1.55, -0.5], 0.5, 0.5); tama(c, CAT0, { cap: 0, tag: 0, eye: m > 3 ? "blink" : "dot" }); },
  // 5 the gold name tag
  5: (c) => { card(c, "tagK", 600, 520, tagDraw, [BOOTH[0] + 0.12, 1.3, -0.3], 0.5, 0.43, { rot: 0.06 * Math.sin(c.t * 3) }); },
  // 6 her salary? (she stares at the lens)
  6: (c) => { tama(c, CAT0, { eye: "stare", ears: 1 }); qmark(c, ST(6) + 0.3, [BOOTH[0] + 0.2, 1.52, -0.5], 0.13); },
  // 7 a year of cat food piles up
  7: (c) => { tama(c, CAT0, { eye: "happy" }); for (let k = 0; k < 6; k++) dropIn(c, ST(7) + 0.1 + 0.13 * k, "tinK", 300, 280, tinDraw, [BOOTH[0] + 0.45 + 0.17 * (k % 3), 1.06 + 0.16 * Math.floor(k / 3), -0.48 + 0.02 * k], 0.17, 0.04 * (k % 2 ? 1 : -1)); },
  // 8 last hope: an empty halt, an empty train passes
  8: (c) => { tama(c, CAT0, { eye: "lid" }); },
  // 9 (office) the president, the falling chart
  9: (c) => { pres(c, [0.15, 0, -0.25], { expr: "nervous", look: -0.3, prop: "shrug" }); sweat(c, [0.42, 1.72, -0.1]); },
  // 10 the staff walk off the platform with their boxes
  10: (c) => { const u = c.t - ST(10); for (let k = 0; k < 3; k++) who(c, 10 + k, WORK(k), "work" + k, [BOOTH[0] + 0.6 + 0.9 * k - 0.8 * u, 0, 0.6 + 0.2 * (k % 2)], { mode: "stroll", phase: c.t * 1.6 + 0.3 * k, expr: "sad", prop: "crate" }); },
  // 11 the president bows to the cat
  11: (c) => { tama(c, CAT0, { cap: 0, tag: 0, eye: "smug" }); pres(c, [BOOTH[0] + 1.15, 0, -0.35], { tilt: bowK(c.t, ST(11) + 0.3, 1.0), expr: "smile_closed", look: -0.5 }); },
  // 12 a calico called Tama
  12: (c) => { tama(c, CAT0, { eye: "dot", ears: 1 }); },
  // 13 one job: greet the passengers
  13: (c) => { const u = c.t - ST(13); tama(c, CAT0, { eye: u > 0.6 ? "happy" : "dot" }); folk(c, 0, [BOOTH[0] + 1.65 - 0.5 * Math.min(1, u / 0.6), 0, -0.4], { expr: u > 0.6 ? "laugh" : "awe", look: -0.6, tilt: u > 0.6 ? bowK(c.t, ST(13) + 0.6, 0.6) : 0 }); },
  // 14 nobody thought a cat could fill a train: the empty railcar rolls in, two staff doubt it
  14: (c) => { work(c, 1, [1.0, 0, 0.6], { expr: "smug", prop: "shrug", look: -0.4 }); work(c, 2, [2.0, 0, 0.4], { expr: "laugh", look: -0.6 }); tama(c, CAT0, { eye: "stare" }); },
  // 15 that first month: the platform fills
  15: (c) => { for (let k = 0; k < 7; k++) folk(c, k, [BOOTH[0] + 0.9 + 0.62 * (k % 4) - 0.2 * Math.floor(k / 4), 0.04 * Math.abs(Math.sin(c.t * 7 + k)), 0.5 + 0.85 * Math.floor(k / 4)], { expr: k % 2 ? "laugh" : "awe", look: -0.7, prop: k === 2 ? "photo" : null }); tama(c, CAT0, { eye: "smug" }); },
  // 16 seventeen percent
  16: (c) => { boardText(c, A(8, "seventeen") - 0.05, "+17%", "PASSENGERS"); tama(c, [1.45, 0.55, -1.4], { eye: "smug" }, false, 0.42); },
  // 17 tourists from all over the world
  17: (c) => { for (let k = 0; k < 4; k++) { tour(c, k, [BOOTH[0] + 1.0 + 0.62 * k, 0, 0.6 + 0.3 * (k % 2)], { prop: "photo", look: -0.6, expr: k % 2 ? "laugh" : "grin" }); flashC(c, [BOOTH[0] + 1.0 + 0.62 * k, 1.55, 0.9 + 0.3 * (k % 2)], k); } tama(c, CAT0, { eye: "smug" }); },
  // 18 she naps in the ticket booth
  18: (c) => { tama(c, [BOOTH[0] - 0.15, BOOTH[1], -0.6], { mode: "lie", eye: "blink" }); zz(c, [BOOTH[0] + 0.25, 1.4, -0.5]); flashC(c, [BOOTH[0] + 0.8, 1.45, 0.3], 1); flashC(c, [BOOTH[0] - 0.6, 1.6, 0.3], 2); },
  // 19 super stationmaster
  19: (c) => { const on = c.t > ST(19) + 0.35; tama(c, CAT0, { cap: on ? 2 : 1, tag: on ? 2 : 1, eye: on ? "smug" : "dot" }); pres(c, [BOOTH[0] + 1.15, 0, -0.35], { prop: "salute", expr: "grin", look: -0.5 }); if (on) confetti(c, ST(19) + 0.35, [BOOTH[0] + 0.3, 1.6, -0.2], 1.6); },
  // 20 the governor knights her
  20: (c) => { const on = c.t > ST(20) + 0.5; tama(c, CAT0, { cap: 2, tag: 2, eye: on ? "smug" : "dot" }); who(c, 4, GOV, "gov", [BOOTH[0] + 1.15, 0, -0.35], { tilt: bowK(c.t, ST(20) + 0.2, 0.8), expr: "smile_closed", look: -0.5 }); if (on) stay(c, ST(20) + 0.5, "medalK", 300, 330, medal, [BOOTH[0] + 0.18, 1.18, -0.42], 0.14, 0.15); },
  // 21 (office) the executive: Tama on the desk behind a brass plate
  21: (c) => { tama(c, [0.0, 0.8, -1.05], { cap: 2, tag: 2, eye: "smug" }); stay(c, ST(21) + 0.2, "plateEx", 600, 240, (pen) => plate(pen, "EXECUTIVE"), [0.12, 0.9, -0.55], 0.5, 0.2); },
  // 22 the first cat ever to run part of a railway: the board bows
  22: (c) => { tama(c, [0.0, 0.8, -1.05], { cap: 2, tag: 2, eye: "smug" }); for (let k = 0; k < 2; k++) who(c, 20 + k, { ...PRES, jacket: ["#3a3a44", "#2e3a4a", "#4a3a3a"][k], hair: ["#8a8a8a", "#2a2a2a", "#5a4a3a"][k] } as Outfit, "board" + k, [[-0.9, 1.05][k], 0, -0.55], { tilt: bowK(c.t, ST(22) + 0.15 + 0.12 * k, 1.1), expr: "smile_closed" }); },
  // 23 the cat-face station
  23: (c) => { for (let k = 0; k < 5; k++) folk(c, k, [CF - 2.4 + 1.2 * k, 0, 2.2 + 0.4 * (k % 2)], { look: 0.2 * (k - 2), expr: "awe", prop: k % 2 ? "photo" : null }); },
  24: (c) => { void c; },
  // 25 one point one billion yen
  25: (c) => { boardText(c, A(14, "one") - 0.05, "¥1.1B", "SHE BROUGHT IN"); tama(c, [1.45, 0.55, -1.4], { cap: 2, tag: 2, eye: "smug" }); yen(c, [0.4, 0.4, -0.6], 10, 0.2); },
  // 26 (shrine) the funeral: mourners before the altar
  26: (c) => { card(c, "portraitK", 600, 800, (pen) => portrait(pen), [SH, 1.6, -1.55], 0.5, 0.67); for (let k = 0; k < 6; k++) folk(c, k, [SH + [-1.75, -1.3, -0.95, 0.95, 1.3, 1.75][k], 0, -0.9 + 0.45 * (k % 3)], { expr: "sad", headTilt: 6, tilt: 8, look: k < 3 ? 0.5 : -0.5 }); },
  // 27 a Shinto priest waves the purification wand
  27: (c) => { card(c, "portraitK", 600, 800, (pen) => portrait(pen), [SH, 1.55, -1.55], 0.42, 0.56); who(c, 5, PRIEST, "priest", [SH + 0.95, 0, -0.9], { expr: "neutral", blink: 1 }); const k = q((c.t * 1.4) % 1, 8); card(c, "wand" + k, 300, 480, (pen) => streamer(pen, k), [SH + 0.62, 1.35, -0.6], 0.3, 0.48, { rot: 0.5 * Math.sin(c.t * 9) }); },
  // 28 fifty days later: the shrine
  28: (c) => { for (let k = 0; k < 3; k++) folk(c, k + 3, [SH - 1.0 + 1.0 * k, 0, -4.2 - 0.3 * (k % 2)], { tilt: bowK(c.t, ST(28) + 0.3 + 0.15 * k, 1.2), expr: "smile_closed" }); },
  // 29 a goddess
  29: (c) => { glow(c, [SH, 1.5, -1.45], 1.6, 0.6 + 0.4 * smooth((c.t - ST(29)) / 0.6)); card(c, "portraitH", 600, 800, (pen) => portrait(pen, true), [SH, 1.55, -1.4], 0.48, 0.64); },
  // 30 the job she saved: her cap on an empty counter
  30: (c) => { card(c, "capK", 500, 280, (pen) => capDraw(pen, true), [BOOTH[0] + 0.05, 1.08, -0.5], 0.34, 0.19); },
  // 31 it still goes to a cat: a new calico hops up and the cap lands on her
  31: (c) => { const u = c.t - ST(31), j = clamp01(u / 0.3); tama(c, [CAT0[0], BOOTH[1] - 0.45 * (1 - j) + 0.12 * Math.sin(Math.PI * j), CAT0[2]], { cap: u > 0.6 ? 1 : 0, tag: 0, eye: u > 0.6 ? "smug" : "dot" }, false, 0.36); if (u <= 0.6) card(c, "capK", 500, 280, (pen) => capDraw(pen, true), [BOOTH[0] + 0.05, 1.08 + 0.4 * smooth((u - 0.35) / 0.25) * (u > 0.35 ? 1 : 0), -0.5], 0.34, 0.19); },
};
