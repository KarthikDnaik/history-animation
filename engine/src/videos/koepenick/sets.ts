// Places and cast of "He let a torpedo hit his own ship" (HMS Farnborough vs U-83, 17 Feb 1917; 9:16 short, house style).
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
const PX = 60, RX = 130, SX = 190; // Berlin street, shooting range, railway station (all in the SQUARE set)
const cobbleM = (k: string, x: number, z: number) => lam("cob" + k, () => ({ map: rep(cobbleHD(), x, z), color: "#d8c8b0" }));
const FRONT = -7.5; // town hall front

// ---------------- SQUARE: Koepenick town hall, Berlin street, range, station ----------------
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
const squareSet = (s: SetBuild) => {
  const { b } = s;
  // --- town hall square
  b.add(plane(-40, 34, -9, 30, 1, 0), cobbleM("sq", 18, 10));
  const TH = lam("thM", () => ({ map: facadeHD("thK", 18, 10, { wall: "#b5543c", shutter: "#3b4a3a", brick: true }) }));
  box3(b, -9, 0, FRONT - 8, 9, 10, FRONT - 0.02, C("#a04a34")); b.add(new THREE.PlaneGeometry(18, 10).translate(0, 5, FRONT), TH);
  const ST = C("#e2d2b0"), RF = lam("thR", () => ({ map: rep(roofHD("#7a3e30"), 3, 1), side: THREE.DoubleSide }));
  b.add(quad(V(-9.3, 9.9, FRONT + 0.5), V(9.3, 9.9, FRONT + 0.5), V(9.3, 14, FRONT - 4), V(-9.3, 14, FRONT - 4)), RF);
  box3(b, -9.1, 4.6, FRONT, 9.1, 4.85, FRONT + 0.16, ST); box3(b, -9.1, 9.6, FRONT, 9.1, 9.95, FRONT + 0.3, ST);
  // stepped gable over the door
  box3(b, -2.6, 0, FRONT, 2.6, 10.6, FRONT + 0.6, TH2()); for (let k = 0; k < 4; k++) box3(b, -2.6 + 0.6 * k, 10.6 + 0.9 * k, FRONT, 2.6 - 0.6 * k, 11.5 + 0.9 * k, FRONT + 0.6, TH2());
  for (const y of [4.6, 8.2, 10.5]) box3(b, -2.7, y, FRONT, 2.7, y + 0.22, FRONT + 0.7, ST);
  for (const x of [-1.3, 0, 1.3]) { box3(b, x - 0.45, 5.4, FRONT + 0.6, x + 0.45, 7.6, FRONT + 0.64, ST); box3(b, x - 0.34, 5.5, FRONT + 0.64, x + 0.34, 7.5, FRONT + 0.66, C("#3a4a5e")); box3(b, x - 0.03, 5.5, FRONT + 0.66, x + 0.03, 7.5, FRONT + 0.68, ST); }
  // doorway: stone arch, dark opening, steps, lanterns, the name
  box3(b, -1.35, 0, FRONT + 0.6, 1.35, 3.0, FRONT + 0.72, ST); b.add(new THREE.CircleGeometry(1.35, 24, 0, Math.PI).translate(0, 3.0, FRONT + 0.725), ST);
  box3(b, -1.0, 0.3, FRONT + 0.72, 1.0, 2.9, FRONT + 0.74, C("#4a2e1c")); b.add(new THREE.CircleGeometry(1.0, 24, 0, Math.PI).translate(0, 2.9, FRONT + 0.745), C("#2a1a12")); box3(b, -0.02, 0.3, FRONT + 0.74, 0.02, 2.9, FRONT + 0.76, C("#1a100a"));
  for (let k = 0; k < 3; k++) box3(b, -1.9 + 0.2 * k, 0, FRONT + 0.6, 1.9 - 0.2 * k, 0.12 * (k + 1), FRONT + 1.8 - 0.35 * k, ST);
  grp(s, "gRat", [0, 0, 0], 0, (k) => sign3(k, "rat", "RATHAUS", 0, 4.05 + 0.15, FRONT + 0.8, 2.7, 0.62, "#f2e4c2", "#5a1e18", 170));
  // clock tower
  box3(b, 4.6, 0, FRONT - 3, 8.2, 16, FRONT + 0.5, TH2()); b.add(new THREE.ConeGeometry(2.9, 6, 4).rotateY(Math.PI / 4).translate(6.4, 19, FRONT - 1.2), C("#4a6a5e")); for (const y of [4.6, 9.6, 15.8]) box3(b, 4.5, y, FRONT - 3.1, 8.3, y + 0.25, FRONT + 0.6, ST);
  b.add(new THREE.CircleGeometry(1.2, 32).translate(6.4, 12.6, FRONT + 0.52), ST); b.add(new THREE.PlaneGeometry(2.2, 2.2).translate(6.4, 12.6, FRONT + 0.54), lam("twClk", () => ({ map: ctex("twClk", 300, 300, (g) => clockG(g, 5, 0)), transparent: true })));
  ([[-13.5, 8, 8.2, "#e8c890", "#4a6a5a", {}], [-21, 6.4, 7, "#d8a070", "#6a3a2a", { timber: true }], [-28, 7, 9, "#cfd0b0", "#3a4a5a", {}], [13.5, 8, 7.6, "#e2b48a", "#3a5a6a", {}], [21, 6.6, 8.6, "#e6dcc0", "#7a3a2a", { timber: true }], [28, 7, 7.4, "#d09a80", "#4a5a3a", {}]] as [number, number, number, string, string, {}][]).forEach(([x, w, h, a, c2, o], k) => townhouse(b, x, FRONT, w, h, a, c2, k, o));
  for (const x of [-4.2, 3.6]) streetLamp(b, x, -4.6, 3.6); linden(b, -8.5, -4.4, 6.5, 2); linden(b, 10.5, -4.6, 7, 5); linden(b, -15, -4, 6, 8);
  // --- Berlin street (PX)
  b.add(plane(PX - 30, PX + 30, -6, -2.4, 1, 0.05), lam("pvK", () => ({ map: rep(stone("pvk", ["#cbbfa6", "#bdb197", "#d4c8ae", "#b3a88f"]), 30, 2) }))); box3(b, PX - 30, 0, -2.5, PX + 30, 0.12, -2.35, C("#b8ac98")); b.add(plane(PX - 30, PX + 30, -2.4, 24, 1, 0.0), cobbleM("bs", 15, 6));
  ([[-18, "#e0c8a0", "#4a5a6a"], [-9, "#d8b090", "#5a4a3a"], [0, "#e8d8b8", "#3a5a5a"], [9, "#cfa888", "#4a4a5a"], [18, "#e4d0a8", "#6a3a3a"]] as [number, string, string][]).forEach(([dx, w, sh], k) => { const x = PX + dx; box3(b, x - 4.5, 0, -13, x + 4.5, 10.5, -6.02, C(w)); b.add(new THREE.PlaneGeometry(9, 10.5).translate(x, 5.25, -6), lam("bl" + k, () => ({ map: facadeHD("bl" + k, 9, 10.5, { wall: w, shutter: sh, door: true }) }))); haussmann(b, x, -6, 9, 10.5, 7); });
  awning(b, PX + 1.4, -5.9, 3, 3.0, "BÄCKEREI", "#b8402e", "#f2e4c2"); awning(b, PX - 8, -5.9, 3, 3.0, "CAFÉ", "#3a6a4a", "#f2e4c2"); for (const x of [-5.6, 5.6, 14]) streetLamp(b, PX + x, -2.8, 3.6); linden(b, PX - 11.5, -3.2, 6, 3); linden(b, PX + 10.6, -3.2, 6, 6);
  box3(b, PX + 3.5, 0, -1.6, PX + 4.5, 5, 0, lam("crn", () => ({ map: facadeHD("crn", 1.5, 5, { wall: "#c89a78", shutter: "#4a4a4a" }) }))); // the wall Voigt peeks round
  // --- shooting range (RX)
  b.add(plane(RX - 28, RX + 28, -24, 24, 1, 0), lam("grsK", () => ({ map: rep(grassHD(), 14, 12), color: "#b4a078" }))); b.add(new THREE.BoxGeometry(50, 3.4, 5).rotateX(-0.0).translate(RX, 0.9, -13), lam("bermK", () => ({ map: rep(grassHD(), 12, 1), color: "#c8a878" })));
  for (let k = 0; k < 5; k++) { const x = RX - 4.8 + 2.4 * k; box3(b, x - 0.05, 0, -8.1, x + 0.05, 1.2, -8, C("#6a4a2a")); box3(b, x - 0.65, 1.0, -8.0, x + 0.65, 2.3, -7.94, C("#e8dcc0")); b.add(new THREE.PlaneGeometry(1.2, 1.2).translate(x, 1.65, -7.93), lam("tgtK", () => ({ map: ctex("tgtK", 300, 300, (g) => { g.fillStyle = "#f2e8d0"; g.fillRect(0, 0, 300, 300); for (let i = 0; i < 5; i++) { g.fillStyle = i % 2 ? "#f2e8d0" : i === 4 ? "#c03028" : "#2a2420"; g.beginPath(); g.arc(150, 150, 135 - 28 * i, 0, 6.3); g.fill(); } g.fillStyle = "#0a0808"; for (const [a, c2] of [[90, 60], [210, 250], [260, 120], [40, 220]]) { g.beginPath(); g.arc(a, c2, 8, 0, 6.3); g.fill(); } }) }))); }
  for (let k = 0; k < 22; k++) { const x = RX - 24 + 2.3 * k, h = 6 + 3 * hh(k, 2); b.add(new THREE.CylinderGeometry(0.12, 0.16, 2, 6).translate(x, 1, -18 - 3 * hh(k, 3)), W_("barkR", "#5a4028")); for (let j = 0; j < 3; j++) b.add(new THREE.ConeGeometry(1.7 - 0.4 * j, h * 0.42, 8).translate(x, 1.6 + h * (0.2 + 0.26 * j), -18 - 3 * hh(k, 3)), C(["#3e5a34", "#4a6a3a", "#36502e"][k % 3])); }
  box3(b, RX + 1.3, 0, -3.0, RX + 1.38, 2.3, -2.92, C("#5a3a22")); sign3(b, "schiess", "SCHIESSPLATZ", RX + 1.34, 2.0, -2.9, 1.5, 0.4, "#f2e4c2", "#2a1a12", 115);
  // --- station (SX)
  b.add(plane(SX - 30, SX + 30, -1.75, 16, 1, 0), lam("plfK", () => ({ map: rep(stone("plfk", ["#c4b698", "#b6a888", "#ccbe9e", "#aa9c7e"]), 30, 8) }))); box3(b, SX - 30, -0.6, -1.95, SX + 30, 0.01, -1.75, C("#e8e0c8")); b.add(plane(SX - 30, SX + 30, -14, -1.9, 1, -0.6), lam("blsK", () => ({ map: rep(stone("blsk", ["#7a6a58", "#6a5a4a", "#8a7a66", "#5a4c3e"]), 30, 6) })));
  box3(b, SX - 30, -0.6, -14, SX + 30, 4.5, -13.6, lam("stW", () => ({ map: rep(blockTex(), 12, 1) })));
  for (let k = 0; k < 6; k++) linden(b, SX - 18 + 7 * k, -11, 7.5, k + 11);
  grp(s, "train", [SX, 0, 0], 0, (k) => { trainCar(k, 0, "#7a3a2e"); trainCar(k, -6.6, "#3e5a48"); trainCar(k, 6.6, "#3e5a48"); loco06(k, 12.6); });
  for (const x of [-4.4, 3.2]) { b.add(new THREE.CylinderGeometry(0.07, 0.09, 3.6, 10).translate(SX + x, 1.8, 0.6 - 1.9), C("#2e4a3e")); }
  // --- the carriage (POSE moves it)
  grp(s, "car", [0, 0, 0], 0, (k) => {
    const Gn = W_("carK", "#4a2a22"), Au = C("#d0a040"), Bk = C("#1e1a1a");
    box3(k, -1.0, 0.6, -0.6, 1.0, 1.15, -0.55, Gn); box3(k, -1.0, 0.6, 0.55, 1.0, 1.0, 0.6, Gn); box3(k, -1.04, 0.6, -0.6, -1.0, 1.45, 0.6, Gn); box3(k, 1.0, 0.6, -0.6, 1.04, 1.05, 0.6, Gn); box3(k, -1, 0.55, -0.6, 1, 0.62, 0.6, Bk);
    box3(k, -1.0, 0.98, 0.56, 1.0, 1.03, 0.63, Au); box3(k, -0.95, 0.62, -0.5, -0.5, 0.95, 0.5, C("#7a2028")); box3(k, 1.04, 0.95, -0.4, 1.6, 1.02, 0.4, Bk); k.add(beamBetween(V(1.5, 0.6, 0), V(3.9, 0.85, 0), 0.03, 6), C("#4a3018"));
  });
  const W: THREE.Group[] = []; for (const [wx, wz, r] of [[-0.75, 0.68, 0.52], [-0.75, -0.68, 0.52], [0.9, 0.68, 0.4], [0.9, -0.68, 0.4]] as [number, number, number][]) { const w = new THREE.Group(), wb = new Batch(); wb.add(new THREE.TorusGeometry(r, 0.035, 8, 28), C("#c89a30")); wb.add(new THREE.CylinderGeometry(0.08, 0.08, 0.1, 12).rotateX(Math.PI / 2), C("#2a2a2a")); for (let k = 0; k < 10; k++) { const a = (k / 10) * 6.283; wb.add(beamBetween(V(0, 0, 0), V(r * Math.cos(a), r * Math.sin(a), 0), 0.012, 5), C("#c89a30")); } wb.build(w); w.position.set(wx, r, wz); w.userData.r = r; s.dyn.car.add(w); W.push(w); }
  s.dyn.car.userData.W = W;
};
const TH2 = () => lam("thB", () => ({ map: rep(brickT(), 2, 4) }));
const brickT = () => ctex("brkK", 512, 512, (g, r) => { g.fillStyle = "#d8bc98"; g.fillRect(0, 0, 512, 512); for (let y = 0, k = 0; y < 512; y += 32, k++) for (let x = -(k % 2) * 40; x < 512; x += 80) { const l = 0.85 + 0.3 * r(); g.fillStyle = `rgb(${Math.round(182 * l)},${Math.round(84 * l)},${Math.round(58 * l)})`; g.fillRect(x + 2, y + 2, 76, 28); } for (let i = 0; i < 14; i++) blot(g, r() * 512, r() * 512, U2(r, 40, 140), "50,26,16", 0.14); });
const clockG = (g: CanvasRenderingContext2D, hr: number, mn: number) => { g.clearRect(0, 0, 300, 300); g.fillStyle = "#f6ecd2"; g.beginPath(); g.arc(150, 150, 138, 0, 6.3); g.fill(); g.lineWidth = 12; g.strokeStyle = "#2a1838"; g.stroke(); g.fillStyle = "#2a1838"; for (let k = 0; k < 12; k++) { const a = (k / 12) * 6.283; g.beginPath(); g.arc(150 + 112 * Math.sin(a), 150 - 112 * Math.cos(a), k % 3 ? 6 : 11, 0, 6.3); g.fill(); } g.lineCap = "round"; const h = (a: number, L: number, w: number) => { g.lineWidth = w; g.beginPath(); g.moveTo(150, 150); g.lineTo(150 + L * Math.sin(a), 150 - L * Math.cos(a)); g.stroke(); }; h(((hr + mn / 60) / 12) * 6.283, 60, 16); h((mn / 60) * 6.283, 95, 10); };

// ---------------- OFFICE: the mayor's office in the town hall ----------------
export const DK: V3 = [0.1, 0.8, -1.0], PHN: V3 = [3.0, 1.62, -2.6];
const officeSet = (s: SetBuild) => {
  const { b } = s;
  room2(b, { key: "offK", paper: ["#8a9a6a", "#7c8c5e", "#6a7a50"], wood: "#6a3e24", trim: "#d8b860", floor: ["#8a5a32", "#7a4e2a", "#9a6a3a", "#6e4426"], rug: ["#8a2a2a", "#d8b860", "#2a3a5a", "#e8d8b0"], rugW: 5, rugD: 3, rugZ: 0.2, art: [] } as Parameters<typeof room2>[1], -3, 4.6, 4, [[-2.6, 1.4]], [1.1, 3.1], 7);
  grime(b, -4.6, 4.6, -2.69, 4);
  b.add(new THREE.PlaneGeometry(12, 11).rotateX(Math.PI / 2).translate(0, 4, 2), C("#d8c498"));
  box3(b, -6, -1, -12, 2, 5, -11.8, C("#b8d0e4")); for (const [x, h, c2] of [[-5, 3, "#d8a070"], [-3.2, 3.8, "#c87a58"], [-1.6, 2.8, "#e0c090"]] as [number, number, string][]) box3(b, x - 0.8, -1, -9, x + 0.8, h, -8, C(c2));
  // the Kaiser's portrait over the desk
  box3(b, -0.5, 1.85, -2.96, 0.72, 3.4, -2.9, C("#d0a040")); b.add(new THREE.PlaneGeometry(1.06, 1.38).translate(0.11, 2.62, -2.89), lam("kpM", () => ({ map: ctex("kpT", 530, 690, (g) => { g.fillStyle = "#5a3a2a"; g.fillRect(0, 0, 530, 690); blot(g, 265, 300, 300, "200,150,90", 0.6); g.fillStyle = "#e8bc90"; g.beginPath(); g.ellipse(265, 270, 92, 112, 0, 0, 6.3); g.fill(); g.fillStyle = "#2a3a6e"; g.beginPath(); g.ellipse(265, 640, 230, 230, 0, 0, 6.3); g.fill(); g.fillStyle = "#d8b040"; for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(265, 440 + 48 * i, 11, 0, 6.3); g.fill(); } g.fillStyle = "#e8e4d8"; g.fillRect(150, 480, 60, 14); g.fillStyle = "#2a2420"; g.beginPath(); g.ellipse(265, 190, 96, 62, 0, 3.14, 6.3); g.fill(); g.strokeStyle = "#3a2a1a"; g.lineWidth = 16; g.beginPath(); g.moveTo(200, 270); g.quadraticCurveTo(220, 320, 265, 312); g.quadraticCurveTo(310, 320, 330, 270); g.stroke(); g.fillStyle = "#1e1612"; g.beginPath(); g.arc(230, 252, 9, 0, 6.3); g.arc(300, 252, 9, 0, 6.3); g.fill(); }) })));
  // desk
  const D = W_("dskK", "#7a4628"); box3(b, -1.1, 0.72, -1.4, 1.3, 0.8, -0.6, D); box3(b, -1.05, 0, -1.35, -0.35, 0.72, -0.65, D); box3(b, 0.55, 0, -1.35, 1.25, 0.72, -0.65, D); box3(b, -0.4, 0.25, -1.3, 0.6, 0.72, -1.26, D);
  box3(b, -0.95, 0.8, -1.3, -0.6, 0.86, -1.0, C("#7a2a22")); box3(b, -0.93, 0.86, -1.28, -0.62, 0.92, -1.02, C("#2a4a3a")); b.add(new THREE.CylinderGeometry(0.05, 0.06, 0.08, 12).translate(0.95, 0.84, -1.15), C("#22242a"));
  bookcase(b, -0.9 + 5, -2.6, 1.0, 2.6, "#4a2c18"); box3(b, 1.45, 0, -2.75, 2.35, 1.5, -2.0, C("#3e4a44")); b.add(new THREE.CylinderGeometry(0.12, 0.12, 0.05, 20).rotateX(Math.PI / 2).translate(1.9, 0.9, -1.98), C("#d8b860")); box3(b, 1.5, 0.05, -2.0, 2.3, 1.45, -1.985, C("#4e5c54"));
  // the wall telephone
  box3(b, PHN[0] - 0.17, PHN[1] - 0.32, -2.68, PHN[0] + 0.17, PHN[1] + 0.32, -2.5, W_("phnK", "#8a5430")); for (const sx of [-0.075, 0.075]) b.add(new THREE.SphereGeometry(0.06, 14, 10).translate(PHN[0] + sx, PHN[1] + 0.24, -2.47), C("#e0b84a"));
  b.add(new THREE.CylinderGeometry(0.06, 0.035, 0.12, 14).rotateX(Math.PI / 2).translate(PHN[0], PHN[1], -2.43), C("#1e1a1a")); b.add(new THREE.CylinderGeometry(0.03, 0.045, 0.22, 12).translate(PHN[0] - 0.22, PHN[1] - 0.02, -2.5), C("#1e1a1a")); b.add(beamBetween(V(PHN[0] + 0.17, PHN[1] - 0.1, -2.55), V(PHN[0] + 0.25, PHN[1] - 0.1, -2.55), 0.012, 6), C("#e0b84a")); b.add(beamBetween(V(PHN[0] + 0.25, PHN[1] - 0.1, -2.55), V(PHN[0] + 0.25, PHN[1] - 0.18, -2.55), 0.012, 6), C("#e0b84a"));
  sign3(b, "berlin", "BERLIN", PHN[0], PHN[1] + 0.48, -2.66, 0.46, 0.16, "#f2e4c2", "#5a1e18", 230);
  // the cash box
  grp(s, "cash", [0.1, 0.8, -0.95], 0, (k) => { const M = C("#4a5a50"); box3(k, -0.26, 0, -0.17, 0.26, 0.02, 0.17, M); box3(k, -0.26, 0, 0.15, 0.26, 0.17, 0.17, M); box3(k, -0.26, 0, -0.17, 0.26, 0.17, -0.15, M); box3(k, -0.26, 0, -0.17, -0.24, 0.17, 0.17, M); box3(k, 0.24, 0, -0.17, 0.26, 0.17, 0.17, M); box3(k, -0.27, 0.17, -0.2, 0.27, 0.5, -0.17, M); for (let i = 0; i < 4; i++) box3(k, -0.2 + 0.1 * i, 0.02, -0.12, -0.12 + 0.1 * i, 0.12 + 0.015 * (i % 2), 0.12, C(i % 2 ? "#b8c49a" : "#a8b890")); box3(k, 0.04, 0.05, 0.17, 0.0, 0.11, 0.18, C("#e0b84a")); });
  grp(s, "stack", [0.1, 0.8, -0.95], 0, (k) => { for (let i = 0; i < 7; i++) for (let j = 0; j < 3 + (i % 3); j++) box3(k, -0.42 + 0.125 * i, 0.028 * j, -0.1 + 0.02 * ((i + j) % 2), -0.31 + 0.125 * i, 0.028 * j + 0.025, 0.08, C((i + j) % 2 ? "#c0cc9c" : "#a6b68a")); for (let i = 0; i < 5; i++) for (let j = 0; j < 4 + 2 * (i % 2); j++) k.add(new THREE.CylinderGeometry(0.035, 0.035, 0.012, 16).translate(-0.3 + 0.15 * i, 0.006 + 0.0135 * j, 0.19), C("#e6b840")); });
  const h = handMesh(); h.visible = false; s.root.add(h); s.dyn.hand = h;
};

// ---------------- SHOP: second-hand clothes; the cobbler's corner at x 20 ----------------
export const CNT: V3 = [0.1, 0.9, 0.2], COB = 20;
const garment = (b: Batch, x: number, z: number, y: number, col: string, k: number) => { b.add(new THREE.CylinderGeometry(0.1, 0.2, 0.85, 12).scale(1.05, 1, 0.5).translate(x, y - 0.5, z), C(col)); b.add(new THREE.SphereGeometry(0.1, 10, 8).scale(1, 0.5, 0.5).translate(x, y - 0.08, z), C(col)); b.add(new THREE.TorusGeometry(0.03, 0.006, 6, 12).translate(x, y + 0.02, z), C("#8a8a88")); if (k % 2) for (let i = 0; i < 3; i++) b.add(new THREE.SphereGeometry(0.014, 6, 5).translate(x, y - 0.28 - 0.17 * i, z + 0.085 + 0.008 * i), C("#e0b84a")); };
const shopSet = (s: SetBuild) => {
  const { b } = s;
  const wall = (x0: number, x1: number, key: string, base: string) => { box3(b, x0, 0, -2.9, x1, 4.6, -2.7, lam("shW" + key, () => ({ map: plasterTex(key, base, "70,44,20") }))); grime(b, x0, x1, -2.69, 4.6); b.add(plane(x0, x1, -2.8, 8, 2, 0), lam("shF", () => ({ map: rep(boardsTex("shf", [150, 104, 66]), 2, 2) }))); for (const x of [x0, x1]) box3(b, x - 0.1, 0, -2.8, x + 0.1, 4.6, 7, lam("shW" + key, () => ({ map: plasterTex(key, base, "70,44,20") }))); box3(b, x0, 0, -2.7, x1, 0.16, -2.64, W_("sk", "#5a3420")); };
  wall(-4, 4, "shopK", "#c89a68");
  b.add(beamBetween(V(-3.6, 2.05, -2.1), V(3.6, 2.05, -2.1), 0.025, 8), C("#5a3a22")); for (let k = 0; k < 21; k++) garment(b, -3.4 + 0.33 * k, -2.1, 2.0, ["#34447a", "#7a2a2a", "#5a6a4a", "#3a3a44", "#a87a4a", "#4a3a5a", "#8a8a7a"][k % 7], k);
  box3(b, -3.8, 2.6, -2.7, 3.8, 2.66, -2.2, W_("shl", "#7a4a28")); for (let k = 0; k < 12; k++) { const x = -3.3 + 0.6 * k; b.add(new THREE.CylinderGeometry(0.15, 0.13, 0.14, 16).translate(x, 2.73, -2.45), C(["#2a2a34", "#34447a", "#6a4a30", "#3a4a3a"][k % 4])); b.add(new THREE.CylinderGeometry(0.22, 0.22, 0.02, 18).translate(x, 2.67, -2.42), C("#1e1a1a")); }
  grp(s, "counter", [0, 0, 0], 0, (k) => { const D = W_("cntK", "#8a5630"); box3(k, -1.2, 0.84, -0.2, 1.4, 0.9, 0.6, D); box3(k, -1.1, 0, -0.1, 1.3, 0.84, 0.5, W_("cnt2", "#6a3e22")); });
  // the mirror
  grp(s, "mirror", [0, 0, 0], 0, (k) => { const D = W_("mirK", "#b8863a"); box3(k, 0.28, 0.05, -1.2, 1.32, 2.15, -1.14, D); box3(k, 0.36, 0.13, -1.14, 1.24, 2.07, -1.13, C("#c4d4d4")); });
  // cobbler's corner
  wall(COB - 3.6, COB + 3.6, "cobK", "#a8845e"); box3(b, COB - 2.6, 1.5, -2.7, COB - 1.2, 2.9, -2.66, W_("wfr", "#5a3420")); box3(b, COB - 2.5, 1.6, -2.66, COB - 1.3, 2.8, -2.64, lam("winG", () => ({ color: "#cfe0e8", emissive: "#a8c0d0", emissiveIntensity: 0.5 }))); box3(b, COB - 1.93, 1.6, -2.64, COB - 1.87, 2.8, -2.62, W_("wfr", "#5a3420"));
  for (const y of [1.6, 2.25]) { box3(b, COB + 0.2, y, -2.7, COB + 2.8, y + 0.05, -2.3, W_("shl", "#7a4a28")); for (let k = 0; k < 6; k++) boot(b, COB + 0.45 + 0.42 * k, y + 0.05, -2.45, ["#3a2418", "#5a3420", "#1e1a1a"][k % 3]); }
  grp(s, "bench", [COB, 0, 0], 0, (k) => { plankTable(k, 0.1, 0.1, 1.5, 0.7, 0.72); box3(k, 0.45, 0.72, 0.1, 0.6, 0.78, 0.3, C("#8a8a88")); });
  grp(s, "bboot", [COB + 0.3, 0.72, 0.12], 0.2, (k) => boot(k, 0, 0, 0, "#5a3420", 1.5));
  const h = handMesh(); h.visible = false; s.root.add(h); s.dyn.hand = h;
};
const boot = (b: Batch, x: number, y: number, z: number, col: string, s = 1) => { const M = C(col); b.add(new THREE.CylinderGeometry(0.06 * s, 0.055 * s, 0.22 * s, 12).translate(x, y + 0.13 * s, z), M); b.add(new THREE.SphereGeometry(0.065 * s, 12, 8).scale(1.7, 0.75, 0.9).translate(x + 0.06 * s, y + 0.05 * s, z), M); b.add(boxGeo(V(x - 0.06 * s, y, z - 0.05 * s), V(x + 0.17 * s, y + 0.018 * s, z + 0.05 * s)), C("#1a1210")); };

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
  b.add(plane(G - 8, G + 8, -2.4, 14, 1, 0), cobbleM("gt", 4, 4)); box3(b, G - 1.2, 0, -4.4, G + 1.2, 4, -4.2, C("#2a221e")); sign3(b, "gef", "GEFÄNGNIS", G, 3.3, -1.38, 1.9, 0.5, "#2a2a30", "#e8dcc0", 150, "prison");
  for (const sd of [-1, 1]) grp(s, sd < 0 ? "gateL" : "gateR", [G + sd * 1.1, 0, -1.75], 0, (k) => { const x0 = sd < 0 ? 0 : -1.08, x1 = sd < 0 ? 1.08 : 0; box3(k, x0, 0.02, -0.05, x1, 3.0, 0.05, W_("gtW", "#5a3a22")); for (const y of [0.4, 1.5, 2.6]) box3(k, x0, y, 0.05, x1, y + 0.12, 0.07, C("#26262a")); for (let i = 0; i < 4; i++) for (const y of [0.46, 1.56, 2.66]) k.add(new THREE.SphereGeometry(0.03, 8, 6).translate(x0 + 0.15 + 0.26 * i, y, 0.08), C("#4a4a50")); });
};

// ---------------- STAGE: variety theatre at x 0; the Kaiser's palace at x 20 ----------------
export const PAL = 20;
const stageSet = (s: SetBuild) => {
  const { b } = s;
  const cur = (key: string, c0: string, c1: string) => lam("cur" + key, () => ({ map: ctex("curT" + key, 1024, 512, (g) => { for (let x = 0; x < 1024; x += 2) { const u = 0.5 + 0.5 * Math.sin(x / 1024 * 6.283 * 14 + 0.8 * Math.sin(x / 80)); g.fillStyle = c0; g.globalAlpha = 1; g.fillRect(x, 0, 2, 512); g.fillStyle = c1; g.globalAlpha = u * 0.75; g.fillRect(x, 0, 2, 512); } g.globalAlpha = 1; const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, "rgba(20,0,10,0.45)"); gr.addColorStop(0.4, "rgba(20,0,10,0)"); g.fillStyle = gr; g.fillRect(0, 0, 1024, 512); }) }));
  box3(b, -5, 0, -2.4, 5, 5, -2.3, C("#5a1418")); b.add(new THREE.PlaneGeometry(10, 5).translate(0, 2.5, -2.28), cur("a", "#6a1418", "#c8342e"));
  b.add(plane(-5, 5, -2.4, 1.4, 2, 0), lam("stF", () => ({ map: rep(boardsTex("stf", [176, 118, 70]), 2, 1) }))); box3(b, -5, -0.8, 1.35, 5, 0.0, 1.45, W_("stE", "#5a3018")); b.add(plane(-6, 6, 1.4, 10, 2, -0.8), C("#3a1e18"));
  for (let k = 0; k < 11; k++) { const x = -3 + 0.6 * k; b.add(new THREE.SphereGeometry(0.08, 12, 8, 0, 6.3, 0, 1.6).translate(x, 0, 1.25), lam("ftl", () => ({ color: "#ffe8a8", emissive: "#ffc050", emissiveIntensity: 2.2 }))); }
  box3(b, -2.0, 2.4, -2.1, 2.0, 2.45, -2.05, C("#d0a040")); grp(s, "gCap", [0, 0, 0], 0, (k) => sign3(k, "capt", "DER HAUPTMANN", 0, 2.62, -2.02, 2.1, 0.62, "#f6e6b8", "#7a1a18", 104, "von Köpenick"));
  // palace
  const P0 = PAL; box3(b, P0 - 4, 0, -2.9, P0 + 4, 5, -2.7, lam("palW", () => ({ map: rep(wallpaperHD("palK", "#a83a36", "#c8884a", "#8a2a2a"), 8, 5) }))); box3(b, P0 - 4, 0, -2.72, P0 + 4, 1.0, -2.66, C("#efe2c2")); box3(b, P0 - 4, 0.98, -2.72, P0 + 4, 1.06, -2.6, C("#d8b040")); grime(b, P0 - 4, P0 + 4, -2.62, 5);
  b.add(plane(P0 - 4, P0 + 4, -2.8, 8, 2, 0), lam("palF", () => ({ map: rep(boardsTex("plf", [150, 92, 50]), 2, 2) }))); for (const sx of [-1.35, 1.35]) { b.add(new THREE.CylinderGeometry(0.2, 0.24, 4.6, 20).translate(P0 + sx, 2.3, -2.3), C("#efe6d0")); b.add(new THREE.CylinderGeometry(0.3, 0.3, 0.2, 20).translate(P0 + sx, 0.1, -2.3), C("#d8b040")); }
  box3(b, P0 - 0.55, 0, -1.9, P0 + 0.55, 0.55, -1.2, C("#8a1e24")); box3(b, P0 - 0.6, 0.5, -2.0, P0 + 0.6, 2.2, -1.88, C("#d0a040")); box3(b, P0 - 0.48, 0.6, -1.89, P0 + 0.48, 2.05, -1.86, C("#a02a30")); b.add(new THREE.SphereGeometry(0.1, 12, 10).translate(P0, 2.3, -1.94), C("#e8c050"));
};

// ---------------- GRAVE: the cemetery in Luxembourg ----------------
const graveSet = (s: SetBuild) => {
  const { b } = s; b.add(plane(-40, 40, -40, 20, 1, 0), lam("grsG", () => ({ map: rep(grassHD(), 20, 16), color: "#a8a484" })));
  b.add(plane(-1.6, 1.6, -3.2, 14, 1, 0.01), lam("pthG", () => ({ map: rep(stone("pthg", ["#c4b698", "#b6a888", "#ccbe9e", "#aa9c7e"]), 2, 9) })));
  box3(b, -30, 0, -11, 30, 2.2, -10.5, lam("gwl", () => ({ map: rep(blockTex(), 14, 0.6) }))); box3(b, -30, 2.2, -11.1, 30, 2.4, -10.4, C("#a89878"));
  for (let k = 0; k < 24; k++) { const x = -15 + 2.6 * (k % 12) + 0.4 * hh(k, 1), z = k < 12 ? -5.4 - 0.4 * hh(k, 2) : -8, St = C(["#b8b0a0", "#a8a090", "#c8bfae"][k % 3]); if (k % 2) { box3(b, x - 0.09, 0, z - 0.06, x + 0.09, 1.5, z + 0.06, St); box3(b, x - 0.42, 0.92, z - 0.06, x + 0.42, 1.1, z + 0.06, St); } else { box3(b, x - 0.38, 0, z - 0.1, x + 0.38, 0.9, z + 0.1, St); b.add(new THREE.CylinderGeometry(0.38, 0.38, 0.2, 20, 1, false, Math.PI / 2, Math.PI).rotateX(-Math.PI / 2).translate(x, 0.9, z), St); } }
  for (let k = 0; k < 9; k++) linden(b, -20 + 5 * k, -13 - 2 * hh(k, 3), 8, k + 20); box3(b, 4.5, 0, -19, 9, 8, -15, C("#d8c8a4")); box3(b, 5.7, 8, -18.5, 7.8, 12, -16, C("#d8c8a4")); b.add(new THREE.ConeGeometry(1.7, 5, 4).rotateY(Math.PI / 4).translate(6.75, 14.5, -17.2), C("#5a5a68"));
  // the coffin on trestles, with the captain's cap
  const D = W_("cofK", "#6a3a20"); box3(b, -1.05, 0.62, -0.32, 1.05, 1.02, 0.32, D); box3(b, -1.1, 1.02, -0.36, 1.1, 1.09, 0.36, W_("cof2", "#7e4a2a")); for (const x of [-0.7, 0, 0.7]) box3(b, x - 0.1, 0.8, 0.32, x + 0.1, 0.84, 0.36, C("#e0b84a")); for (const x of [-0.8, 0.8]) { box3(b, x - 0.05, 0, -0.3, x + 0.05, 0.62, -0.22, D); box3(b, x - 0.05, 0, 0.22, x + 0.05, 0.62, 0.3, D); }
  b.add(new THREE.CylinderGeometry(0.24, 0.18, 0.1, 24).translate(0, 1.22, 0.05), C("#34447a")); b.add(new THREE.CylinderGeometry(0.185, 0.185, 0.07, 24).translate(0, 1.13, 0.05), C("#b02a2a")); b.add(new THREE.CylinderGeometry(0.16, 0.16, 0.02, 20).translate(0, 1.1, 0.17), C("#16171b")); b.add(new THREE.SphereGeometry(0.03, 10, 8).translate(0, 1.2, 0.26), C("#e8c45a"));
};
export const BUILD: Record<SetId, (s: SetBuild) => void> = { office: officeSet, square: squareSet, shop: shopSet, cell: cellSet, stage: stageSet, grave: graveSet };

// ---------------- dynamic objects per shot ----------------
const T0s = (id: number) => SHOTS[id - 1].a / FPS;
const handAt = (s: SetBuild, on: boolean, p: V3, ry: number, sc = 0.6) => { const h = s.dyn.hand; h.visible = on; if (on) { h.position.set(...p); h.rotation.set(0, ry, -0.12); h.scale.setScalar(sc); } };
export const carX = (t: number) => -1.4 + 1.5 * (t - T0s(32));
export const POSE: Partial<Record<SetId, (s: SetBuild, t: number, id: number) => void>> = {
  office: (s, t, id) => {
    s.dyn.cash.visible = id === 3; s.dyn.stack.visible = id === 29;
    if (id === 3) { const u = (t * 2.2) % 1; handAt(s, true, [0.16, 1.0 + 0.22 * Math.sin(Math.PI * u), -0.8], -0.6, 0.9); }
    else if (id === 4) { const u = t * 9; handAt(s, true, [0.3 + 0.06 * Math.sin(u), 0.88, -0.5 + 0.02 * Math.cos(u * 1.3)], -0.75, 0.8); }
    else if (id === 26) { const u = smooth((t - T0s(26) - 0.15) / 0.35); handAt(s, true, [PHN[0] + 0.5 - 0.28 * u, PHN[1] + 0.05, -2.2 - 0.2 * u], -0.4, 0.9); }
    else if (id === 29) { const u = (t * 1.6) % 1; handAt(s, true, [0.35, 0.98 + 0.12 * Math.sin(Math.PI * u), -0.8], -0.6, 0.8); }
    else s.dyn.hand.visible = false;
  },
  square: (s, t, id) => {
    s.dyn.gRat.visible = id === 24 || id === 32; const car = s.dyn.car as THREE.Group; car.visible = id === 32 || id === 36; const x = id === 32 ? carX(t) : 8; car.position.set(id === 36 ? 100 : x, 0.02 * Math.abs(Math.sin(t * 14)), 1.2);
    for (const w of car.userData.W as THREE.Group[]) w.rotation.z = -x / w.userData.r;
    s.dyn.train.position.x = SX + (id === 23 ? 0.25 * Math.max(0, t - T0s(23) - 0.8) ** 2 : 0);
  },
  shop: (s, t, id) => {
    s.dyn.counter.visible = id === 16 || id === 17; s.dyn.mirror.visible = id === 18; s.dyn.bboot.visible = id === 10; s.dyn.hand.visible = false;
  },
  stage: (s, t, id) => { s.dyn.gCap.visible = id === 42; },
  cell: (s, t, id) => { const k = id === 12 ? easeOut((t - T0s(12) - 0.05) / 0.8) : id === 41 ? easeOut((t - T0s(41)) / 0.6) : 0; s.dyn.gateL.rotation.y = 1.5 * k; s.dyn.gateR.rotation.y = -1.5 * k; },
};

// ---------------- 2D cards ----------------
const sweat = (c: Ctx, p: V3, sz = 1) => { const u = (c.t * 1.4) % 1; card(c, "drop", 200, 300, (pen) => { pen.poly([[100, 30], [150, 190], [100, 260], [50, 190]], "#9ad4f4", 10); pen.ell(85, 170, 12, 22, "#e8f6ff", 0); }, [p[0], p[1] - 0.12 * u * sz, p[2]], 0.08 * sz, 0.12 * sz); };
const glow = (c: Ctx, p: V3, w: number, a = 1) => card(c, "glow" + q(a, 4), 256, 256, (pen) => { const g = pen.g, gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, `rgba(255,224,150,${0.5 * a})`); gr.addColorStop(1, "rgba(255,200,120,0)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); }, p, w, w, { glow: 1 });
/** the second-hand price tag on a string */
const tag = (c: Ctx, p: V3, w: number) => card(c, "tagK", 420, 520, (pen) => { pen.stroke([[210, 10], [190, 60], [210, 120]], 8, "#5a3a20"); pen.poly([[210, 90], [380, 190], [380, 500], [40, 500], [40, 190]], "#f2dfa8", 14); pen.ell(210, 165, 20, 20, "#3a2416", 4); txt(pen, "USED", 210, 285, 104, "#b02a20", "900", "center", "Georgia, serif"); txt(pen, "20 M.", 210, 410, 96, "#2a2018", "900", "center", "Georgia, serif"); }, [p[0], p[1], p[2]], w, w * 520 / 420, { rot: 0.16 * Math.sin(c.t * 5) });
/** the receipt; n = how much of the signature is drawn; who = signature */
const receipt = (c: Ctx, p: V3, w: number, n: number, flat = false, mark = false) => { const k = q(clamp01(n), 24); card(c, `rcpt${k}${mark}`, 800, 1000, (pen) => {
  const g = pen.g; pen.poly(rrect(20, 20, 780, 980, 8), "#f6ecd0", 10); txt(pen, "RECEIPT", 400, 130, 120, "#2a2018", "900", "center", "Georgia, serif"); pen.stroke([[90, 205], [710, 205]], 6, "#2a2018");
  txt(pen, "Town cash", 400, 300, 66, "#4a3a28", "700", "center", "Georgia, serif"); txt(pen, "4,002 MARKS", 400, 420, 96, "#b02a20", "900", "center", "Georgia, serif"); txt(pen, "37 pfennigs", 400, 520, 66, "#4a3a28", "700", "center", "Georgia, serif");
  txt(pen, "signed", 190, 640, 50, "#4a3a28", "italic 700", "center", "Georgia, serif"); pen.stroke([[90, 850], [710, 850]], 4, "#4a3a28");
  g.save(); g.beginPath(); g.rect(90, 640, 640 * k, 260); g.clip(); g.strokeStyle = "#22306a"; g.lineWidth = 11; g.lineCap = "round"; g.beginPath(); for (let i = 0; i <= 120; i++) { const u = i / 120, x = 130 + 520 * u, y = 775 - (i < 14 ? 80 * Math.sin(i / 14 * 3.14) : 0) + 42 * Math.sin(u * 46) * (1 - 0.6 * u) + 16 * Math.sin(u * 21); if (i) g.lineTo(x, y); else g.moveTo(x, y); } g.stroke(); g.beginPath(); g.moveTo(150, 872); g.quadraticCurveTo(420, 800, 690, 880); g.stroke(); g.restore();
  if (mark) { pen.stroke(Array.from({ length: 41 }, (_, i) => [400 + 350 * Math.cos(i / 40 * 6.6), 780 + 120 * Math.sin(i / 40 * 6.6)] as P2), 14, "#d0302a"); }
}, p, w, w * 1.25, flat ? { flat: true, rot: 0.05 } : {}); };
const clockCard = (c: Ctx, p: V3, w: number, mn: number) => card(c, "clk" + Math.round(mn), 300, 300, (pen) => clockG(pen.g, 5, Math.round(mn)), p, w, w);
const bills = (c: Ctx, o: V3, n: number, w = 0.2) => { for (let k = 0; k < n; k++) { const u = (c.t * 0.9 + hh(k, 31)) % 1; card(c, "billK", 300, 160, (pen) => { pen.poly(rrect(12, 12, 288, 148, 8), "#c4d0a0", 9); pen.poly(rrect(30, 30, 270, 130, 4), null, 4); txt(pen, "100", 150, 82, 64, "#4a5a2a", "900", "center", "Georgia, serif"); }, [o[0] + 0.9 * (hh(k, 32) - 0.5) * (0.4 + u), o[1] + 1.3 * u - 1.1 * u * u, o[2] + 0.1 * hh(k, 33)], w, w * 0.53, { rot: 5 * (hh(k, 34) - 0.5) + 4 * u }); } };
const bagK = (c: Ctx, p: V3, w: number) => card(c, "bagK", 400, 460, (pen) => { pen.poly([[130, 110], [60, 260], [50, 400], [110, 445], [290, 445], [350, 400], [340, 260], [270, 110]], "#c8a468", 14); pen.poly([[110, 60], [290, 60], [262, 118], [138, 118]], "#b89058", 12); pen.band([[126, 116], [274, 116]], "#7a4a24", 20, 5, "round"); txt(pen, "4,000", 200, 270, 100, "#4a2a14", "900", "center", "Georgia, serif"); txt(pen, "MARKS", 200, 360, 70, "#4a2a14", "900", "center", "Georgia, serif"); }, p, w, w * 1.15);
const purse = (c: Ctx, p: V3, w: number) => card(c, "purseK", 600, 500, (pen) => { pen.poly([[80, 200], [520, 200], [560, 420], [480, 480], [120, 480], [40, 420]], "#8a5430", 16); pen.poly([[90, 200], [300, 80], [510, 200], [300, 250]], "#3a2014", 14); pen.ell(90, 200, 22, 22, "#e0b84a", 8); pen.ell(510, 200, 22, 22, "#e0b84a", 8); pen.stroke([[140, 400], [460, 400]], 6, "#5a3018"); }, p, w, w * 0.83);
const moth = (c: Ctx, p: V3, w: number) => { const f = Math.floor(c.t * 14) % 2; card(c, "mothK" + f, 300, 240, (pen) => { const s = f ? 0.6 : 1; for (const d of [-1, 1]) { pen.poly([[150, 110], [150 + d * 120 * s, 30], [150 + d * 130 * s, 120], [150, 150]], "#d8cbb0", 9); pen.poly([[150, 140], [150 + d * 90 * s, 150], [150 + d * 70 * s, 210], [150, 180]], "#c4b494", 9); } pen.ell(150, 140, 16, 46, "#8a7a60", 8); }, p, w, w * 0.8); };
const photoK = (c: Ctx, p: V3, w: number, n: number) => { const k = q(clamp01(n), 16); card(c, "photoK" + k, 800, 1060, (pen) => { const g = pen.g; pen.poly(rrect(16, 16, 784, 1044, 10), "#f4ead0", 12); g.save(); g.beginPath(); g.rect(64, 64, 672, 740); g.clip(); g.fillStyle = "#b89a70"; g.fillRect(64, 64, 672, 740); blot(g, 400, 380, 420, "255,236,196", 0.6); g.translate(100, 70); bodyFront(pen, CAPT, { mode: "stand", expr: "smug", look: 0, light: -0.8, seed: 4 } as FrontOpts); g.restore(); pen.poly([[64, 64], [736, 64], [736, 804], [64, 804]], null, 8);
  g.save(); g.beginPath(); g.rect(80, 820, 660 * k, 210); g.clip(); g.fillStyle = "#22306a"; g.font = "italic 700 96px 'Brush Script MT', 'Segoe Script', Georgia, serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("Wilhelm Voigt", 400, 900); g.strokeStyle = "#22306a"; g.lineWidth = 9; g.beginPath(); g.moveTo(110, 980); g.quadraticCurveTo(400, 930, 700, 984); g.stroke(); g.restore(); }, p, w, w * 1060 / 800); };
const gloves = (pen: Pen) => { for (const d of [0, 1]) { const x = 110 + 130 * d; pen.poly([[x - 45, 260], [x - 50, 140], [x - 42, 50], [x - 22, 44], [x - 16, 110], [x - 8, 26], [x + 12, 26], [x + 14, 110], [x + 26, 44], [x + 44, 54], [x + 40, 150], [x + 66, 130], [x + 74, 152], [x + 42, 200], [x + 40, 260]], "#f2ecdc", 9); } };
const capCard = (pen: Pen) => { pen.poly([[70, 180], [30, 80], [470, 80], [430, 180]], "#34447a", 14); pen.ell(250, 80, 220, 34, "#42549a", 12); pen.band([[74, 190], [426, 190]], "#b02a2a", 50, 10, "butt"); pen.ell(250, 225, 170, 40, "#16171b", 10, 0, 180); pen.ell(250, 140, 26, 22, "#e8c45a", 8); };
const sword = (pen: Pen) => { pen.band([[60, 120], [620, 100]], "#3a3a44", 40, 9, "round"); pen.band([[620, 100], [740, 96]], "#d8b040", 26, 8, "round"); pen.stroke([[640, 60], [700, 30], [760, 70], [740, 130]], 18, "#d8b040"); };
const dropIn = (c: Ctx, at0: number, key: string, cw: number, ch: number, d: (p: Pen) => void, p: V3, w: number, rot = 0) => { const u = (c.t - at0) / 0.22; if (u < 0) return; const y = p[1] + (u < 1 ? 1.0 * (1 - u * u) : 0.03 * Math.exp(-5 * (u - 1)) * Math.abs(Math.sin(6 * (u - 1)))); card(c, key, cw, ch, d, [p[0], y, p[2]], w, w * ch / cw, { rot: rot * Math.min(1, u) }); };
const phoneX = (c: Ctx, at0: number, p: V3, w: number) => stay(c, at0, "phx", 300, 300, (pen) => fxX(pen), p, w, w);
const horseK = (c: Ctx, x: number, z: number, tr: number, w = 2.3) => { const k = q(tr, 4), h = w * 0.8; card(c, `horseK${k}`, 1800, 1440, (p) => {
  const g = p.g; g.save(); g.scale(3, 3); const COAT = "#8a5232", COAT2 = "#6a3c24", MANE = "#2a1a14", MUZ = "#5a3424";
  const leg = (hx: number, hy: number, l: [number, number, number, number], col: string) => { const kk: P2 = [hx + l[0], hy + l[1]], f: P2 = [hx + l[2], hy + l[3]]; p.stroke([[hx, hy], kk, f], 24, col); p.ell(f[0], f[1] + 5, 15, 9, "#2a1e1a", 4); }; const s = 22 * k;
  leg(405, 270, [4 - s, 62, 6 - s, 128], COAT2); leg(210, 270, [-4 + s, 62, -8 + s, 128], COAT2); p.stroke([[160, 205], [116, 236], [104, 300], [114, 324]], 32, MANE); p.ell(300, 232, 148, 64, COAT, 9); p.poly([[392, 210], [440, 118], [476, 96], [505, 118], [458, 250]], COAT, 9); p.poly([[462, 88], [548, 104], [584, 142], [574, 170], [506, 166], [466, 130]], COAT, 9); p.ell(562, 152, 24, 18, MUZ, 5); p.poly([[470, 82], [482, 48], [496, 86]], COAT, 7); p.poly([[486, 84], [504, 54], [512, 92]], COAT2, 6);
  for (let i = 0; i < 7; i++) { const t = i / 6; p.ell(454 - 56 * t, 92 + 112 * t, 15, 19, MANE, 5, 0, 360, 30); } p.band([[300, 170], [300, 296]], "#2a1a14", 14, 0, "butt"); p.band([[420, 160], [470, 210]], "#2a1a14", 10, 0, "butt"); p.ell(518, 116, 11, 12, INK, 0); p.ell(522, 113, 3.5, 3.5, "#ffffff", 0); p.ell(518, 104, 15, 10, COAT, 0, 180, 360); p.stroke([[504, 110], [531, 109]], 4.5, INK); p.stroke([[548, 168], [574, 166]], 4, "#3a2018"); leg(385, 270, [6 + s, 62, 4 + s, 128], COAT); leg(230, 270, [6 - s, 62, 4 - s, 128], COAT); g.restore();
}, [x, 0.354 * h + 0.03 * Math.abs(tr), z], w, h); blob(c.out, x, 0, z, w * 0.5); };
const steam = (c: Ctx, p: V3, w: number, i = 0) => { for (let k = 0; k < 4; k++) { const u = (c.t * 0.7 + k / 4 + i * 0.13) % 1, v = q(0.38 * u, 12); card(c, `stm${v}`, 300, 300, (pen) => fxSmoke(pen, v, [236, 232, 226]), [p[0] - 0.6 * u, p[1] + 1.3 * u, p[2]], w * (0.5 + u), w * (0.5 + u)); } };
const news = (c: Ctx, p: V3, w: number, rot = 0) => card(c, "newsK", 600, 760, (pen) => fxNews(pen, "BERLINER POST", "FAKE CAPTAIN", "ROBS TOWN", 2), p, w, w * 760 / 600, { rot });
const haha = (c: Ctx, at0: number, p: V3, w: number, i = 0) => { const u = ((c.t - at0) * 0.9 + 0.37 * i) % 1; if (c.t < at0) return; card(c, "hahaK", 420, 220, (pen) => { const g = pen.g; g.font = "900 150px 'Inter Display', sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round"; g.lineWidth = 26; g.strokeStyle = INK; g.strokeText("HA!", 210, 110); g.fillStyle = "#ffe066"; g.fillText("HA!", 210, 110); }, [p[0] + 0.1 * Math.sin(u * 5 + i), p[1] + 0.35 * u, p[2]], w * Math.min(1, 4 * u), 0.52 * w * Math.min(1, 4 * u), { rot: 0.2 * Math.sin(i * 3 + 1) }); };

// ---------------- cast ----------------
const CAPT: Outfit = { jacket: "#a4aab4", pants: "#2e3042", boots: "#16161a", hat: "peaked", hatCol: "#34447a", belt: null, buttons: "#e8c45a", skin: SKINS[1], moustache: "#c4beb4", sword: true } as Outfit;
const CIV: Outfit = { jacket: "#7a6248", pants: "#4e4438", boots: "#3a2a1e", hat: "cap", cap: "#5a4c3c", buttons: "#3a2a1e", skin: SKINS[1], moustache: "#c4beb4", patches: true } as Outfit;
const PRIS: Outfit = { jacket: "#b8ae98", pants: "#a89e88", boots: "#3a3028", hat: "hair", hair: "#c4beb4", buttons: "#6a6050", skin: SKINS[1], moustache: "#c4beb4" } as Outfit;
const SOL = (v: number): Outfit => ({ jacket: ["#2f4176", "#34477e", "#2b3b6c"][v % 3], pants: "#2a2a38", boots: "#16161a", hat: "pickel", belt: "#ece6d4", buttons: "#e8c45a", rifle: true, skin: SKINS[v % 4], moustache: v % 3 === 1 ? "#6a4424" : undefined } as Outfit);
const MAYOR: Outfit = { jacket: "#3a3238", pants: "#2e2a30", boots: "#16161a", hat: "hair", hair: "#8a8078", moustache: "#8a8078", buttons: "#d8b860", skin: SKINS[0], build: "stout", sash: undefined } as Outfit;
const TREAS: Outfit = { jacket: "#7a5436", pants: "#4a3a30", boots: "#2a1e16", hat: "hair", hair: "#5a3a22", buttons: "#e0c890", skin: SKINS[2] } as Outfit;
const POLI: Outfit = { jacket: "#3e6a5a", pants: "#2e3a38", boots: "#16161a", hat: "pickel", belt: null, buttons: "#e8c45a", skin: SKINS[0], moustache: "#8a4a22", build: "stout" } as Outfit;
const WARD: Outfit = { jacket: "#4a5a44", pants: "#34402e", boots: "#16161a", hat: "peaked", hatCol: "#3e4e3a", belt: null, buttons: "#d8d0b0", skin: SKINS[0], moustache: "#3a2a1e", build: "stout" } as Outfit;
const KEEP: Outfit = { jacket: "#8a3a34", pants: "#3a3230", boots: "#2a1e16", hat: "hair", hair: "#d8d0c4", buttons: "#e0c060", skin: SKINS[2], moustache: "#d8d0c4" } as Outfit;
const MATE: Outfit = { jacket: "#5a5a48", pants: "#3e3e36", boots: "#2a1e16", hat: "cap", cap: "#3a3a34", buttons: "#2a2a22", skin: SKINS[3], scar: true } as Outfit;
const KAIS: Outfit = { jacket: "#f0ead8", pants: "#2e3042", boots: "#16161a", hat: "pickel", belt: null, buttons: "#e8c45a", sash: "#e08a2a", skin: SKINS[0], moustache: "#5a3a1e", sword: true } as Outfit;
const FR = (v: number): Outfit => ({ jacket: ["#7c9cc0", "#86a6c8", "#7494b8"][v % 3], pants: "#6a88ac", boots: "#4a3424", hat: "m1", hatCol: "#6a88ac", belt: "#6a4a2c", buttons: "#d8d0b0", skin: SKINS[(v + 1) % 4], moustache: v % 2 ? "#3a2416" : undefined } as Outfit);
const FOLK = (v: number): Outfit => v % 3 === 2 ? ({ jacket: ["#a84a5a", "#5a7aa0"][(v >> 1) % 2], pants: "#3a3a44", boots: "#3a2a2a", hat: "bonnet", hatCol: "#e8d8b0", dress: ["#7a3a5a", "#3e5a7a"][(v >> 1) % 2], skin: SKINS[v % 4], belt: null } as Outfit) : ({ jacket: ["#4a4252", "#6a4a34", "#3e5248", "#5a3a3a"][v % 4], pants: "#3a3640", boots: "#1e1a1a", hat: v % 2 ? "tophat" : "fedora", hatCol: ["#2a2630", "#4a3a2e"][v % 2], buttons: "#d8c8a0", skin: SKINS[v % 4], moustache: v % 2 ? undefined : "#4a3020", belt: null } as Outfit);
const who = (c: Ctx, i: number, o: Outfit, key: string, p: V3, fo: FrontOpts & Act = {}, scale = 1, shadow = true) => pose(c, i, o, key, p[0], p[2], { mode: "stand", expr: "neutral", look: 0, ...fo }, scale, p[1], shadow);
const capt = (c: Ctx, p: V3, fo: FrontOpts & Act = {}, scale = 1) => who(c, 1, CAPT, "capt", p, { expr: "smug", ...fo }, scale);
const civ = (c: Ctx, p: V3, fo: FrontOpts & Act = {}, scale = 1, sh = true) => who(c, 1, CIV, "civ", p, { expr: "neutral", ...fo }, scale, sh);
const sol = (c: Ctx, i: number, p: V3, fo: FrontOpts & Act = {}, scale = 1) => who(c, 10 + i, SOL(i), "sol" + (i % 12), p, { expr: "stern", ...fo }, scale);
const mayor = (c: Ctx, p: V3, fo: FrontOpts & Act = {}, scale = 1, sh = true) => who(c, 3, MAYOR, "mayor", p, fo, scale, sh);
const side = (c: Ctx, i: number, o: Outfit, key: string, p: V3, right: boolean, phase: number, expr: FrontOpts["expr"] = "stern", scale = 1) => { const pl = person(c.cam, { i, o, okey: key } as Who, p[0], p[1], p[2], { side: true, mirror: !right }, {}, { mode: "march", blink: lidAt(c.t, i), phase: q(phase % 1, 16), expr } as any, scale); c.out.places.push(pl); blob(c.out, p[0], p[1], p[2], scale); };
const ST = T0s, talk = (t: number, a: FrontOpts["expr"], b2: FrontOpts["expr"]) => (Math.floor(t * 6) % 2 ? a : b2);

// ---------------- staging ----------------
export const STAGE: Record<number, StageFn> = {
  // 1 A shoemaker arrested the mayor   (two soldiers have the mayor by the arms, the captain points)
  1: (c) => { const s = Math.sin(c.t * 13); sol(c, 0, [-0.12, 0, -0.35], { lean: 0.05 }); sol(c, 1, [0.98, 0, -0.35], { lean: -0.05 }); mayor(c, [0.42, 0.1 + 0.05 * Math.abs(s), 0.1], { expr: "shock", prop: "handsUp", lean: 0.07 * s }); capt(c, [-0.66, 0, 0.35], { prop: "point", expr: "stern", lean: 0.03 * Math.sin(c.t * 7) }); sweat(c, [0.72, 1.72, 0.3]); },
  // 2 with a second-hand uniform   (the price tag still hangs on his sleeve)
  2: (c) => { capt(c, [0, 0, 0.3], { expr: "smug", look: 0.3 }); tag(c, [0.33, 0.98, 0.55], 0.3); },
  3: (c) => { bills(c, [0.1, 1.05, -0.9], 9, 0.17); },
  4: (c) => { receipt(c, [0.1, 0.815, -0.8], 0.62, (c.t - ST(4)) / 1.0, true); },
  // 5 the mayor demands a warrant
  5: (c) => { mayor(c, [-0.02, 0, -0.1], { expr: talk(c.t, "stern", "sing"), prop: "cross", lean: 0.02 * Math.sin(c.t * 9) }); sol(c, 2, [-0.55, 0, -0.8]); sol(c, 1, [0.85, 0, -0.85]); sayB(c, A(2, "demanded"), "WARRANT?!", [0.42, 1.9, 0.3], 0.66, 3); },
  6: (c) => { capt(c, [-0.28, 0, 0.1], { prop: c.t > ST(6) + 0.25 ? "point" : null, expr: "smug", look: 0.6 }); sol(c, 0, [0.62, 0, -0.5], { look: -0.4 }); },
  // 7 a wall of bayonets, the mayor behind them
  7: (c) => { const u = easeOut((c.t - ST(7)) / 0.25); for (let k = 0; k < 4; k++) sol(c, k, [-0.75 + 0.5 * k, 0, -0.9 + 0.1 * (k % 2)], { dy: 0 }); mayor(c, [0, 0, 0.2], { expr: "nervous", look: 0.5 * Math.sin(c.t * 5), lean: -0.03 * u, headTilt: -4 }); sweat(c, [0.28, 1.72, 0.4]); sweat(c, [-0.3, 1.6, 0.4], 0.8); },
  8: (c) => { for (let k = 0; k < 6; k++) sol(c, k, [-1.5 + 0.62 * k, 0, 0.1 - 0.05 * k], { expr: "stern" }); for (let k = 0; k < 4; k++) sol(c, k + 6, [-1.2 + 0.65 * k, 0, -1.2]); },
  9: (c) => { sol(c, 1, [-0.32, 0, 0], { expr: "nervous", look: 0.8 }); sol(c, 2, [0.36, 0, 0], { expr: "nervous", look: -0.8 }); stay(c, ST(9) + 0.35, "qm", 300, 400, (pen) => fxQuestion(pen), [0.02, 1.9, 0.1], 0.22, 0.3); },
  // 10 Wilhelm Voigt at his bench
  10: (c) => { const u = (c.t * 2.2) % 1, k = u < 0.5 ? 0.15 : Math.min(1, (u - 0.5) * 5); civ(c, [COB - 0.05, 0.05, -0.55], { prop: ["hammer", q(k, 8)], expr: "sad", look: 0.1, tilt: 3 }); },
  11: (c) => { const u = c.t - ST(11); purse(c, [COB, 1.2, 0.5], 0.58); moth(c, [COB + 0.05 + 0.22 * Math.sin(u * 4), 1.42 + 0.3 * u, 0.6], 0.2); },
  12: (c) => { const u = clamp01((c.t - ST(12)) / 1.6); civ(c, [GTX + 0.02, 0, -2.0 + 2.5 * u], { mode: "stroll", phase: c.t * 1.6, expr: "sad", prop: "case" }); who(c, 5, WARD, "ward", [GTX - 0.85, 0, -1.0], { expr: "stern", look: 0.6 }); },
  // 13 an officer struts, the street bows
  13: (c) => { const u = c.t - ST(13), x = PX - 1.2 + 0.75 * u; who(c, 6, { ...CAPT, jacket: "#34447a", moustache: "#5a3a1e", belt: "#ece6d4" } as Outfit, "offr", [x, 0, 0.2], { mode: "march", phase: c.t * 1.8, expr: "stern" }); for (let k = 0; k < 5; k++) { const px = PX - 2.2 + 1.05 * k; who(c, 30 + k, FOLK(k), "folk" + k, [px, 0.05, -1.5 - 0.3 * (k % 2)], { expr: "awe", tilt: 10 * smooth(1 - Math.abs(x - px) / 1.2), prop: k % 3 === 2 ? null : "salute", look: Math.sign(x - px) * 0.7 }); } },
  14: (c) => { const b2 = 12 * Math.abs(Math.sin((c.t - ST(14)) * 4)); who(c, 31, FOLK(1), "folk1", [PX - 0.42, 0, 0], { expr: "innocent", tilt: b2, prop: "salute" }); who(c, 33, FOLK(0), "folk0", [PX + 0.42, 0, -0.1], { expr: "nervous", tilt: -b2, prop: "salute" }); },
  15: (c) => { const on = c.t > ST(15) + 0.35; civ(c, [PX + 3.0 + 0.12 * easeOut((c.t - ST(15)) / 0.3), 0, -0.6], { expr: on ? "smug" : "awe", look: -0.7, headTilt: -5 }); stay(c, ST(15) + 0.35, "ideaK", 300, 320, bulbK, [PX + 3.0, 1.97, -0.4], 0.36, 0.38); },
  16: (c) => { civ(c, [-0.5, 0, -0.75], { expr: "innocent", look: 0.5, prop: "point" }); who(c, 7, KEEP, "keep", [0.6, 0, -0.75], { expr: "grin", look: -0.4 }); coat(c, [0.1, 1.28, -0.5], 0.46); },
  17: (c) => { const t0 = ST(17); dropIn(c, t0 + 0.05, "swordK", 800, 160, sword, [0.06, 0.98, 0.35], 0.84, 0.05); dropIn(c, t0 + 0.4, "gloveK", 350, 290, gloves, [-0.28, 1.08, 0.4], 0.36, -0.12); dropIn(c, t0 + 0.75, "capK", 500, 280, capCard, [0.3, 1.1, 0.42], 0.5, 0.06); },
  // 18 the mirror
  18: (c) => { who(c, 1, CAPT, "capt", [0.8, 0.13, -1.1], { expr: "smug", look: -0.4, prop: "salute" }, 0.92, false); capt(c, [-0.28, 0, -0.2], { expr: "smug", look: 0.6, prop: "salute" }); tag(c, [-0.02, 0.86, 0.1], 0.2); },
  19: (c) => { const st = c.t > ST(19) + 0.5; for (let k = 0; k < 4; k++) sol(c, k, [PX - 0.95 + 0.62 * k, 0, -1.5 + 0.8 * Math.min(1, (c.t - ST(19)) / 0.5) - 0.25 * (k % 2)], { mode: st ? "stand" : "march", phase: c.t * 1.9, expr: st ? "shock" : "stern" }); capt(c, [PX + 0.1, 0, 0.75], { prop: "handsUp", expr: "stern", lean: 0.02 * Math.sin(c.t * 12) }); },
  20: (c) => { capt(c, [PX - 0.12, 0, 0.3], { expr: talk(c.t, "sing", "stern"), prop: "point" }); sayB(c, A(7, "follow"), "FOLLOW ME!", [PX + 0.36, 1.88, 0.5], 0.66, 3); sol(c, 1, [PX + 0.75, 0, -0.9], { look: -0.5 }); sol(c, 3, [PX - 0.75, 0, -0.9], { look: 0.5 }); },
  21: (c) => { const u = c.t - ST(21), x0 = PX - 0.2 + 0.9 * u; side(c, 1, CAPT, "capt", [x0 + 0.32, 0, 0.3], true, c.t * 1.8, "smug"); for (let k = 0; k < 4; k++) side(c, 10 + k, SOL(k), "sol" + k, [x0 - 0.35 - 0.62 * k, 0, 0.1], true, c.t * 1.8 + 0.02 * k); },
  // 22 the range
  22: (c) => { const st = c.t - ST(22); for (let k = 0; k < 6; k++) sol(c, k + 4, [RX - 1.35 + 0.55 * k, 0.06 * Math.max(0, Math.sin(Math.PI * clamp01((st - 0.35 - 0.05 * k) / 0.25))), -1.0 - 0.15 * (k % 2)], { prop: st > 0.4 + 0.05 * k ? "salute" : null, expr: st > 0.4 ? "awe" : "neutral" }); capt(c, [RX + 0.05, 0, 0.5], { prop: "point", expr: "stern" }); },
  // 23 the train
  23: (c) => { const tx = 0.25 * Math.max(0, c.t - ST(23) - 0.8) ** 2; for (let k = 0; k < 5; k++) sol(c, k + 2, [SX + tx - 2.48 + 1.24 * k, 0.48, -2.5], { expr: ["neutral", "nervous", "grin", "stern", "awe"][k] as FrontOpts["expr"], look: 0.5 * Math.sin(c.t * 2 + k) }, 0.98); capt(c, [SX + 0.5, 0, -0.5], { prop: "salute", expr: "smug" }); steam(c, [SX - 1.2, 0.1, -1.5], 1.2, 0); steam(c, [SX + 1.9, 0.1, -1.4], 1.1, 2); },
  // 24 marching on the town hall
  24: (c) => { const u = c.t - ST(24); capt(c, [-0.1, 0, 1.6 + 0.7 * u], { mode: "march", phase: c.t * 1.9, expr: "stern" }); for (let k = 0; k < 10; k++) sol(c, k, [-1.25 + 0.6 * (k % 5), 0, 0.2 - 0.9 * Math.floor(k / 5) + 0.7 * u], { mode: "march", phase: c.t * 1.9 }); },
  25: (c) => { const on = c.t > ST(25) + 0.3; who(c, 4, POLI, "poli", [0.42, 0, 0], { expr: on ? "awe" : "nervous", look: -0.5, prop: on ? "salute" : null, dy: 0.04 * Math.max(0, Math.sin((c.t - ST(25) - 0.3) * 12)) * (c.t < ST(25) + 0.56 ? 1 : 0) }); capt(c, [-0.42, 0, 0.1], { prop: "point", expr: talk(c.t, "sing", "stern"), look: 0.5 }); },
  26: (c) => { phoneX(c, ST(26) + 0.6, [PHN[0], PHN[1] - 0.02, -2.15], 0.44); },
  27: (c) => { who(c, 4, POLI, "poli", [PHN[0] - 0.42, 0, -1.7], { expr: "smug", prop: c.t > ST(27) + 0.15 ? "salute" : null, look: 0.2 }); },
  // 28 the treasurer pays
  28: (c) => { const u = smooth((c.t - ST(28) - 0.3) / 0.6); who(c, 8, TREAS, "treas", [0.52, 0, -0.1], { expr: "nervous", look: -0.5, lean: 0.015 * Math.sin(c.t * 24) } as any); capt(c, [-0.42, 0, 0.1], { expr: "smug", look: 0.5, prop: "point" }); bagK(c, [0.5 - 0.55 * u, 0.92 + 0.1 * Math.sin(Math.PI * u), 0.4], 0.4); sweat(c, [0.78, 1.66, 0.2]); },
  29: (c) => { void c; },
  30: (c) => { receipt(c, [0.1, 1.34, 0.2], 0.76, 1); },
  // 31 the warden, very proud, no idea
  31: (c) => { who(c, 5, WARD, "ward", [GTX - 0.1, 0, -0.5], { expr: c.t > ST(31) + 0.9 ? "shock" : "smug", prop: c.t > ST(31) + 0.9 ? "shrug" : "book" }); keys(c, [GTX - 0.42, 0.82, -0.3], 0.26); receipt(c, [GTX + 0.5, 1.72, -0.35], 0.36, 1, false, true); },
  // 32 the mayor rides to Berlin
  32: (c) => { const x = carX(c.t), tr = Math.sin(c.t * 12); who(c, 9, FOLK(0), "folk0", [x + 1.25, 0.72, 1.2], { mode: "sit", expr: "neutral" }, 0.85, false); sol(c, 2, [x + 0.45, 0.58, 1.1], { expr: "stern", look: -0.5 }, 0.85); mayor(c, [x - 0.35, 0.5, 1.3], { mode: "sit", expr: "pained", look: 0.4 }, 0.95, false); horseK(c, x + 3.2, 1.2, tr); for (let k = 0; k < 3; k++) sol(c, k + 4, [-2.4 + 1.5 * k, 0, -3.4], { look: 0.6 }); },
  33: (c) => { for (let k = 0; k < 5; k++) sol(c, k, [-1.2 + 0.6 * k, 0, -0.4 - 0.2 * (k % 2)], { expr: k === 2 ? "nervous" : "stern", blink: 0 }); if (c.t > ST(33) + 0.3) capt(c, [0.0, 0, 0.9], { prop: "point", expr: "stern" }); else capt(c, [0.0, 0, 0.9], { expr: "stern" }); },
  34: (c) => { sol(c, 1, [0, 0, 0], { expr: "nervous", look: 0.7 * Math.sin(c.t * 3) }); fly(c, [0.12 + 0.16 * Math.sin(c.t * 5), 1.35 + 0.1 * Math.cos(c.t * 7), 0.35]); sweat(c, [0.3, 1.55, 0.2]); clockCard(c, [-0.52, 1.75, 0.1], 0.42, clamp01((c.t - ST(34)) / Math.max(0.4, SHOTS[33].b / FPS - ST(34))) * 30); },
  // 35 a puff, and he is gone
  35: (c) => { const t0 = ST(35) + 0.32; sol(c, 1, [-0.75, 0, -0.9], { expr: "stern" }); sol(c, 2, [0.78, 0, -0.9], { expr: "stern" }); if (c.t < t0 + 0.06) capt(c, [0, 0, 0.1], { expr: "smug", prop: "salute" }); else { capDrop(c, t0, [0, 0, 0.15]); } for (let k = 0; k < 5; k++) puff(c, t0 - 0.04 + 0.03 * k, [0.3 * Math.sin(k * 2.5), 0.5 + 0.28 * k, 0.4], 0.95, 0.7); },
  36: (c) => { who(c, 12, MATE, "mate", [-0.4, 0, 0.1], { expr: talk(c.t, "grin", "sing"), prop: "point", look: 0.4 }); who(c, 4, POLI, "poli", [0.48, 0, -0.1], { expr: "awe", look: -0.5, prop: "book" }); },
  // 37 arrested at breakfast
  37: (c) => { const u = easeOut((c.t - ST(37)) / 0.25); civ(c, [COB, 0, -0.55], { expr: "shock", prop: "coffee", lean: 0.03 * Math.sin(c.t * 20) }); who(c, 4, POLI, "poli", [COB + 1.4 - 0.82 * u, 0, -0.8], { expr: "stern", look: -0.5 }); who(c, 14, { ...POLI, build: "adult", moustache: "#3a2a1e" } as Outfit, "poli2", [COB - 1.4 + 0.8 * u, 0, -0.8], { expr: "stern", look: 0.5, prop: "point" }); },
  38: (c) => { who(c, 1, PRIS, "pris", [0.17, 0, 0], { expr: "pained", look: 0.2 * Math.sin(c.t * 2) }); stay(c, A(12, "four") - 0.05, "four", 700, 260, (pen) => fxCamp(pen, "4 YEARS"), [0.17, 1.9, 0.85], 0.8, 0.3); },
  39: (c) => { for (let k = 0; k < 5; k++) who(c, 30 + k, FOLK(k), "folk" + k, [PX - 1.15 + 0.58 * k, 0.03 * Math.abs(Math.sin(c.t * 9 + k)), -0.5 - 0.35 * (k % 2)], { expr: "laugh", tilt: 5 * Math.sin(c.t * 8 + k) }); news(c, [PX + 0.05, 0.88, 0.35], 0.58, 0.04 * Math.sin(c.t * 8)); for (let k = 0; k < 3; k++) haha(c, ST(39), [PX - 0.5 + 0.5 * k, 1.75, 0], 0.38, k); },
  // 40 the Kaiser
  40: (c) => { who(c, 15, KAIS, "kais", [PAL, 0.03 * Math.abs(Math.sin(c.t * 10)), -0.6], { expr: "laugh", tilt: 5 * Math.sin(c.t * 8) }); news(c, [PAL + 0.32, 0.95, -0.2], 0.42, 0.1); haha(c, ST(40), [PAL - 0.45, 1.7, -0.2], 0.42, 0); haha(c, ST(40) + 0.2, [PAL + 0.48, 1.6, -0.2], 0.36, 2); },
  41: (c) => { const u = clamp01((c.t - ST(41)) / 1.5); civ(c, [GTX, 0, -1.6 + 2.4 * u], { mode: "stroll", phase: c.t * 1.7, expr: "smug", prop: "case" }); who(c, 5, WARD, "ward", [GTX + 0.86, 0, -1.0], { expr: "stern", look: -0.6, prop: "salute" }); },
  // 42 on tour
  42: (c) => { const n = Math.sin(c.t * 5); glow(c, [0, 1.2, -0.6], 3.2, 1); capt(c, [0, 0, 0.1], { expr: "grin", prop: "salute", tilt: 4 * n }); for (let k = 0; k < 6; k++) { const u = (c.t * 0.55 + hh(k, 8)) % 1; card(c, "flw" + (k % 2), 200, 200, (pen) => { for (let i = 0; i < 5; i++) pen.ell(100 + 42 * Math.cos(i * 1.257), 100 + 42 * Math.sin(i * 1.257), 30, 30, k % 2 ? "#f08aa0" : "#f6d04a", 7); pen.ell(100, 100, 24, 24, "#fff3c0", 6); }, [1.5 * (hh(k, 9) - 0.5) * (0.6 + 0.6 * u), 0.1 + 1.5 * Math.sin(Math.PI * u), 0.7], 0.14, 0.14, { rot: 4 * u }); } },
  43: (c) => { photoK(c, [0, 1.36, 0.4], 0.72, (c.t - ST(43) - 0.15) / 0.9); },
  // 44 the funeral
  44: (c) => { for (let k = 0; k < 4; k++) who(c, 30 + k, FOLK([0, 2, 4, 5][k]), "folk" + [0, 2, 4, 5][k], [-1.35 + 0.9 * k, 0, -1.3 - 0.2 * (k % 2)], { expr: "sad", headTilt: 5 }); },
  45: (c) => { const u = c.t - ST(45); for (let k = 0; k < 4; k++) who(c, 40 + k, FR(k), "fr" + k, [-1.2 + 0.58 * k + 0.45 * u, 0, 3.0 - 0.25 * (k % 2)], { mode: "march", phase: c.t * 1.8, expr: "neutral" }); },
  46: (c) => { who(c, 41, FR(1), "fr1", [-0.36, 0, 3.0], { expr: "awe", look: 0.7 }); who(c, 42, FR(2), "fr2", [0.36, 0, 2.95], { expr: "shock", look: -0.6 }); sayB(c, A(15, "captain") - 0.1, "A CAPTAIN?", [0.0, 1.95, 3.2], 0.7, 3); },
  // 47 they salute
  47: (c) => { const u = c.t - ST(47) - 0.25; for (let k = 0; k < 5; k++) who(c, 40 + k, FR(k), "fr" + k, [-1.12 + 0.56 * k, 0.05 * Math.max(0, Math.sin(Math.PI * clamp01(u / 0.2))), -1.0 - 0.12 * (k % 2)], { expr: "stern", prop: u > 0.05 ? "salute" : null }); },
};
const coat = (c: Ctx, p: V3, w: number) => card(c, "coatK", 600, 900, (pen) => { pen.poly([[190, 90], [60, 200], [30, 520], [130, 540], [160, 340], [140, 860], [460, 860], [440, 340], [470, 540], [570, 520], [540, 200], [410, 90], [300, 130]], "#a4aab4", 16); pen.poly([[200, 84], [300, 150], [400, 84], [390, 50], [210, 50]], "#b02a2a", 12); for (let i = 0; i < 6; i++) for (const x of [250, 350]) pen.ell(x, 240 + 90 * i, 15, 15, "#e8c45a", 6); pen.stroke([[300, 150], [300, 850]], 6); for (const x of [120, 480]) pen.ell(x, 170, 56, 26, "#e8c45a", 10); }, p, w, w * 1.5, { rot: 0.04 * Math.sin(c.t * 4) });
const keys = (c: Ctx, p: V3, w: number) => card(c, "keysK", 300, 360, (pen) => { pen.stroke(Array.from({ length: 25 }, (_, i) => [150 + 70 * Math.cos(i / 24 * 6.283), 90 + 70 * Math.sin(i / 24 * 6.283)] as P2), 16, "#c8a040"); for (const [x, r] of [[100, -0.2], [150, 0], [200, 0.2]] as [number, number][]) { pen.band([[x, 150], [x + 90 * r, 320]], "#9a9aa0", 22, 7, "round"); pen.band([[x + 90 * r, 300], [x + 90 * r + 34, 300]], "#9a9aa0", 18, 6, "butt"); } }, p, w, w * 1.2, { rot: 0.15 * Math.sin(c.t * 6) });
const fly = (c: Ctx, p: V3) => { const f = Math.floor(c.t * 20) % 2; card(c, "flyK" + f, 120, 100, (pen) => { for (const d of [-1, 1]) pen.ell(60 + d * 24, f ? 34 : 44, 22, 12, "#e8f0f4", 5); pen.ell(60, 60, 20, 15, "#2a2420", 0); }, p, 0.07, 0.06); };
const capDrop = (c: Ctx, t0: number, p: V3) => { const u = c.t - t0, y = Math.max(0.1, 1.75 - 3.2 * u * u); card(c, "capK", 500, 280, capCard, [p[0], y, p[2]], 0.5, 0.28, { rot: y > 0.1 ? 0.6 * Math.sin(u * 9) : 0.1 }); };
const fxCamp = (p: Pen, a: string) => { p.poly(rrect(14, 20, 686, 240, 12), "#e9e2cc", 12); txt(p, a, 350, 134, 130, "#b02a20", "900", "center", "Georgia, serif"); };
const bulbK = (p: Pen) => { for (let k = 0; k < 9; k++) { const a = Math.PI * (1 + k / 8); p.stroke([[150 + 104 * Math.cos(a), 130 + 104 * Math.sin(a)], [150 + 138 * Math.cos(a), 130 + 128 * Math.sin(a)]], 13, "#ffe066"); } p.ell(150, 135, 74, 80, "#ffe066", 11); p.poly(rrect(115, 205, 185, 285, 10), "#9aa4ae", 9); p.stroke([[118, 244], [182, 244]], 7); };
