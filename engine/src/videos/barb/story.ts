// "The submarine that sank a train" (USS Barb, Karafuto, 23 July 1945): timeline. Every cut is a cue on a narration word (words.json).
// timings once the voice is in, estimated until then), so retiming = replacing words.json. Camera grammar from the
// bridge short (motion.md): smootherstep glides 18-40 f, every hold creeps, cuts on big reframes, 7-frame flip kicks.
import WJ from "./words.json";

export const FPS = 30;
export const D0 = 0; // ground height (build.ts compat)
export type V3 = [number, number, number];
export type Light = "day" | "golden" | "night";
export type SetId = "coast" | "subint";
export const HEADER = "THE SUBMARINE THAT SANK A TRAIN";
export const CAP_RED: string[] = ["sank", "explosives", "stuck", "rockets", "torpedo", "bomb", "thundered", "switch", "pieces", "heap", "battle", "fought", "dry"];   // stakes words: red
export const CAP_YEL: string[] = ["submarine", "train", "trains", "barb", "fluckey", "hatfield", "siberia", "towns", "railway", "engine", "sailors", "midnight"]; // key nouns: yellow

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
  ["night", "coast", () => 0],                        // 1  hook: the train erupts behind the sub
  ["night", "coast", () => at(0, "train")],           // 2  close: the engine tumbling out of the fireball
  ["night", "coast", () => lineStart(1)],             // 3  bridge crew stare
  ["night", "coast", () => at(1, "train")],           // 4  low on the rails: burning debris
  ["night", "coast", () => lineStart(2)],             // 5  two boats paddle in
  ["night", "coast", () => at(2, "pounds")],          // 6  close: the 55 lb charge in the boat
  ["night", "coast", () => lineStart(3)],             // 7  Fluckey: escape plan bubbles
  ["night", "coast", () => lineEnd(3) - 0.05],        // 8  a sailor gulps
  ["day", "coast", () => lineStart(4)],               // 9  (white flash) day: the Barb at sea
  ["day", "subint", () => at(4, "july")],             // 10 control room: periscope
  ["day", "subint", () => at(4, "ships")],            // 11 periscope view: empty sea
  ["day", "coast", () => lineStart(5)],               // 12 rockets leave the rack
  ["day", "coast", () => at(5, "towns")],             // 13 the town takes the hits
  ["day", "coast", () => at(5, "first")],             // 14 Fluckey grins
  ["day", "coast", () => lineStart(6)],               // 15 periscope + a train along the shore
  ["day", "coast", () => at(6, "torpedo")],           // 16 a torpedo beached on the sand
  ["day", "subint", () => lineStart(7)],              // 17 Hatfield's idea
  ["night", "coast", () => at(7, "switch")],          // 18 close: switch under the rail
  ["night", "coast", () => at(7, "itself")],          // 19 a wheel rolls onto it: spark
  ["night", "coast", () => lineStart(8)],             // 20 midnight: up the embankment
  ["night", "coast", () => at(8, "digging")],         // 21 digging by the rail
  ["night", "coast", () => lineStart(9)],             // 22 a headlight down the track
  ["night", "coast", () => lineStart(10)],            // 23 it thunders past
  ["night", "coast", () => at(10, "charge")],         // 24 close: the charge, not set
  ["night", "coast", () => lineStart(11)],            // 25 faces in the bushes
  ["night", "coast", () => at(11, "set")],            // 26 the hand sets the switch
  ["night", "coast", () => at(11, "ran")],            // 27 run for the boats
  ["night", "coast", () => lineStart(12)],            // 28 still paddling; a lamp along the shore
  ["night", "coast", () => at(12, "hit")],            // 29 the wheel hits the switch
  ["night", "coast", () => lineStart(13)],            // 30 the blast
  ["night", "coast", () => at(13, "two")],            // 31 from the boats: 200 feet up
  ["night", "coast", () => lineStart(14)],            // 32 the wreck
  ["night", "coast", () => at(14, "mail")],           // 33 mail fluttering down
  ["night", "coast", () => lineStart(15)],            // 34 the bridge crew, lit by the fire
  ["night", "coast", () => lineStart(16)],            // 35 final: the sub and the burning shore
];
export const SHOTS: ShotDef[] = DEF.map(([light, set, t0], i) => ({ id: i + 1, a: i === 0 ? 0 : cut(t0()), b: i === DEF.length - 1 ? TOTAL : cut(DEF[i + 1][2]()), light, set }));
/** crossfades (frames) at time jumps */
export const XFADE: Record<number, number> = {}; // time jumps now use the spin-blur transition (edit.ts)
export const FLASH_AT = SHOTS[8].a;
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
