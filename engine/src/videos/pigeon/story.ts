// "Project Pigeon" (1943-44): timeline. Every cut is a cue on a narration word (words.json).
// timings once the voice is in, estimated until then), so retiming = replacing words.json. Camera grammar from the
// bridge short (motion.md): smootherstep glides 18-40 f, every hold creeps, cuts on big reframes, 7-frame flip kicks.
import WJ from "./words.json";

export const FPS = 30;
export const D0 = 0; // ground height (build.ts compat)
export type V3 = [number, number, number];
export type Light = "day" | "golden" | "night";
export type SetId = "lab" | "cone" | "sea";

type W = { w: string; s: number; e: number; line: number };
const WORDS = (WJ as unknown as { words: W[]; duration?: number }).words;
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
/** start (or end) time in seconds of the first word `w` on/after script line `line` (0-based) */
export const at = (line: number, w: string, end = false) => {
  const x = WORDS.find((o) => o.line >= line && norm(o.w) === norm(w));
  if (!x) throw new Error(`cue not found: line ${line} "${w}"`);
  return end ? x.e : x.s;
};
/** n-th (0-based) occurrence of word `w` on/after line `line` */
export const atN = (line: number, w: string, n: number) => {
  const l = WORDS.filter((o) => o.line >= line && norm(o.w) === norm(w));
  if (!l[n]) throw new Error(`cue not found: line ${line} "${w}" #${n}`);
  return l[n].s;
};
export const lineStart = (i: number) => WORDS.find((o) => o.line === i)!.s;
export const lineEnd = (i: number) => { const l = WORDS.filter((o) => o.line === i); return l[l.length - 1].e; };
export const TOTAL = Math.round(((WJ as unknown as { duration?: number }).duration ?? WORDS[WORDS.length - 1].e + 1.3) * FPS);
export const fr = (t: number) => Math.round(t * FPS);
/** visual lead: reactions land 0-3 f before their word */
export const LEAD = 2 / FPS;

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 3;
export const easeIn = (u: number) => clamp01(u) ** 2;
export const glide = (u: number) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };

// ---------------- shots ----------------
export type ShotDef = { id: number; a: number; b: number; light: Light; set: SetId };
const cut = (t: number) => fr(t - 0.12);
const DEF: [Light, SetId, () => number][] = [
  ["day", "cone", () => 0],                             // 1  hook: three stacked cubbies, three pigeons pecking at ships
  ["day", "cone", () => at(0, "pecking")],              // 2  close: top pigeon pecks the ship on its screen
  ["day", "sea", () => at(0, "enemy")],                 // 3  the missile over the waves, the warship ahead
  ["day", "cone", () => lineStart(1)],                  // 4  the pigeon stops and gives the lens a deadpan look
  ["day", "lab", () => at(1, "united")],                // 5  (white flash) lab: the pecking box with a US GOVT PROPERTY tag
  ["day", "lab", () => lineStart(2)],                   // 6  calendar JUNE 1943
  ["day", "lab", () => at(2, "psychologist")],          // 7  Skinner at the chalkboard (PIGEON GUIDANCE)
  ["day", "lab", () => lineStart(3)],                   // 8  the electronic box sparks and smokes
  ["day", "lab", () => at(3, "pigeons")],               // 9  Skinner holds up a calm pigeon
  ["day", "lab", () => lineStart(4)],                   // 10 the committee frowns
  ["day", "lab", () => at(4, "then")],                  // 11 close: a $25,000 cheque slid across the table
  ["day", "lab", () => lineStart(5)],                   // 12 Skinner at the bench with the grain scoop, bird pecking
  ["day", "lab", () => at(5, "peck")],                  // 13 close: peck on the target, grain drops in the cup
  ["day", "lab", () => lineStart(6)],                   // 14 close: tally counter rolls to 10,000
  ["day", "lab", () => at(6, "forty")],                 // 15 Skinner asleep in his chair, the bird still pecking
  ["day", "sea", () => lineStart(7)],                   // 16 close: the missile nose with three lenses, flying
  ["day", "cone", () => at(7, "tiny")],                 // 17 close: the tiny screen, ship image, beak comes in
  ["day", "cone", () => lineStart(8)],                  // 18 screen: the ship drifts left
  ["day", "cone", () => at(8, "pigeon")],               // 19 the pigeon pecks left
  ["day", "sea", () => at(8, "missile")],               // 20 the missile banks left
  ["day", "cone", () => lineStart(9)],                  // 21 three birds pecking (wide)
  ["day", "cone", () => at(9, "if")],                   // 22 the middle bird looks away, preening
  ["day", "cone", () => at(9, "two")],                  // 23 the other two glare; it goes back to work
  ["day", "lab", () => lineStart(10)],                  // 24 Skinner bangs a pan by the box; the bird keeps pecking
  ["day", "lab", () => at(10, "neither")],              // 25 snow on the box; Skinner shivers; the bird pecks
  ["day", "lab", () => lineStart(11)],                  // 26 the officials in a row at the bench, Skinner presents
  ["day", "lab", () => at(11, "birds")],                // 27 close: pecks land dead centre on the ship
  ["day", "lab", () => lineStart(12)],                  // 28 the officials watch, eyebrows up
  ["day", "lab", () => at(12, "can't")],                // 29 the officials laugh; Skinner deadpan (beat)
  ["day", "lab", () => lineStart(13)],                  // 30 close: PROJECT PIGEON folder, CANCELLED stamp
  ["day", "lab", () => lineStart(14)],                  // 31 Skinner carries a cage, pigeons on his shoulders
  ["day", "lab", () => lineStart(15)],                  // 32 a Navy officer at the table, finger to lips
  ["day", "lab", () => at(15, "project")],              // 33 close: PROJECT ORCON folder, TOP SECRET
  ["day", "lab", () => lineStart(16)],                  // 34 older Skinner (grey) opens the cage of retired pigeons
  ["day", "lab", () => at(16, "retired")],              // 35 close: a sleepy retired pigeon in the box
  ["day", "lab", () => lineStart(17)],                  // 36 close: the screen lights, the bird's eyes go wide
  ["day", "lab", () => at(17, "and")],                  // 37 it pecks the ship, every time (end)
];
export const SHOTS: ShotDef[] = DEF.map(([light, set, t0], i) => ({ id: i + 1, a: i === 0 ? 0 : cut(t0()), b: i === DEF.length - 1 ? TOTAL : cut(DEF[i + 1][2]()), light, set }));
/** crossfades (frames) at time jumps */
export const XFADE: Record<number, number> = {}; // time jumps now use the spin-blur transition (edit.ts)
export const FLASH_AT = SHOTS[4].a;
/** the missile in the sea shots: [x, y, z, yaw, roll]; flies -z at 30 m/s from a per-shot start, shot 20 banks left */
export const MISS = (t: number, id: number): [number, number, number, number, number] => {
  const u = Math.max(0, t - SHOTS[id - 1].a / FPS), z0 = id === 3 ? 0 : id === 16 ? -60 : -120;
  if (id === 20) { const k = smooth((u - 0.25) / 1.3); return [-6 * k * k, 14 - 0.8 * u, z0 - 30 * u, 0.35 * k, 0.55 * Math.sin(Math.PI * Math.min(1, k * 1.2))]; }
  return [0, 14 - 0.8 * u, z0 - 30 * u, 0, 0.04 * Math.sin(u * 2.3)];
};
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};

// ---------------- camera helpers ----------------
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
export type Shot = Partial<Cam> & { pos: V3; look: V3 };
export type Key = { f: number; dur?: number; cut?: boolean; s: (f: number) => Shot };
const mixC = (a: Cam, b: Cam, k: number): Cam => ({
  pos: a.pos.map((v, i) => v + (b.pos[i] - v) * k) as V3, look: a.look.map((v, i) => v + (b.look[i] - v) * k) as V3,
  fov: a.fov + (b.fov - a.fov) * k, roll: a.roll + (b.roll - a.roll) * k,
});
const full = (c: Shot): Cam => ({ fov: 40, roll: 0, ...c });
export const runKeys = (keys: Key[], f: number) => {
  let cur = full(keys[0].s(f));
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i];
    if (f < k.f) break;
    cur = k.cut ? full(k.s(f)) : mixC(cur, full(k.s(f)), glide((f - k.f) / (k.dur ?? 24)));
  }
  return cur;
};
/** push-in factor since f0 (subject grows ~rate per frame), with an optional punch for the first n frames */
export const pushK = (f: number, f0: number, rate = 0.0022, punch = 0, n = 35) => {
  const x = Math.max(0, f - f0);
  let s = rate * x;
  if (punch > rate) for (let i = 0; i < Math.min(x, n); i++) s += (punch - rate) * Math.max(0, Math.min(1, (i + 0.5) / 8, (n - i - 0.5) / 8));
  return Math.exp(-s);
};
export const dolly = (pos: V3, look: V3, k: number, rest: Partial<Cam> = {}): Shot =>
  ({ pos: [look[0] + (pos[0] - look[0]) * k, look[1] + (pos[1] - look[1]) * k, look[2] + (pos[2] - look[2]) * k], look, ...rest });
export const zoom = (pos: V3, look: V3, fov: number, k: number, rest: Partial<Cam> = {}): Shot =>
  ({ pos, look, fov: (360 / Math.PI) * Math.atan(Math.tan((fov * Math.PI) / 360) * k), ...rest });
export const rolled = (s: (f: number) => Shot, roll: number) => (f: number): Shot => ({ ...s(f), roll });

// impact kicks: image offset flips sign every frame, decays over 7 f (times in seconds, filled by cams.ts)
export const KICKS: [number, number][] = [];
export const kickAt = (t: number) => {
  let a = 0;
  for (const [t0, g] of KICKS) {
    const n = Math.floor((t - t0) * FPS + 1e-6);
    if (n >= 0 && n < 7) a += g * (n % 2 ? -1 : 1) * (1 - n / 7) ** 1.5;
  }
  return a;
};
export const applyKick = (c: Cam, t: number): Cam => {
  const a = kickAt(t);
  if (!a) return c;
  const d: V3 = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]];
  const L = Math.hypot(...d), h = Math.hypot(d[0], d[2]) || 1;
  const m = (3 / 640) * Math.tan((c.fov * Math.PI) / 360) * L * a;
  return { ...c, look: [c.look[0] - (d[2] / h) * m, c.look[1] + 0.6 * m, c.look[2] + (d[0] / h) * m], roll: c.roll + a * 0.004 };
};
