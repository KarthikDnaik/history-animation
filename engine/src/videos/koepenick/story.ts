// "The shoemaker who arrested the mayor" (Wilhelm Voigt, the Captain of Koepenick, 16 Oct 1906): timeline. Every cut is a cue on a narration word (words.json).
// timings once the voice is in, estimated until then), so retiming = replacing words.json. Camera grammar from the
// bridge short (motion.md): smootherstep glides 18-40 f, every hold creeps, cuts on big reframes, 7-frame flip kicks.
import WJ from "./words.json";

export const FPS = 30;
export const D0 = 0; // ground height (build.ts compat)
export type V3 = [number, number, number];
export type Light = "day" | "golden" | "night";
export type SetId = "office" | "square" | "shop" | "cell" | "stage" | "grave";
export const HEADER = "THE SHOEMAKER WHO ARRESTED THE MAYOR";
export const CAP_RED: string[] = ["arrested", "bayonets", "cash", "prison", "broke", "vanished", "guard", "caught", "four", "funeral", "buried", "laughed", "laughing"];   // stakes words: red
export const CAP_YEL: string[] = ["mayor", "shoemaker", "uniform", "receipt", "warrant", "captain", "captains", "wilhelm", "voigt", "germany", "kaiser", "police", "berlin", "thousand", "marks", "warden", "train", "fifty", "seven", "nineteen", "oh", "six", "ten"]; // key nouns: yellow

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
  ["day", "office", () => 0],  // 1 hook: the mayor is grabbed
  ["day", "office", () => at(0, "second")],  // 2 close: the price tag
  ["day", "office", () => lineStart(1)],  // 3 the cash box emptied
  ["day", "office", () => at(1, "signed")],  // 4 the receipt
  ["day", "office", () => lineStart(2)],  // 5 the mayor demands a warrant
  ["day", "office", () => at(2, "shoemaker")],  // 6 the captain points
  ["day", "office", () => at(2, "bayonets")],  // 7 bayonets
  ["day", "square", () => lineStart(3)],  // 8 a line of real soldiers
  ["day", "square", () => at(3, "met")],  // 9 two of them wonder who he is
  ["day", "shop", () => lineStart(4)],  // 10 (white flash) Voigt at his cobbler's bench
  ["day", "shop", () => at(4, "fifty")],  // 11 close: the empty purse
  ["day", "cell", () => at(4, "fresh")],  // 12 the prison gate
  ["day", "square", () => lineStart(5)],  // 13 Berlin street: an officer struts
  ["day", "square", () => at(5, "nobody")],  // 14 everybody bows
  ["day", "square", () => at(5, "captain")],  // 15 Voigt has an idea
  ["day", "shop", () => lineStart(6)],  // 16 second-hand shop: the coat
  ["day", "shop", () => at(6, "piece")],  // 17 cap, gloves, sword land on the counter
  ["day", "shop", () => at(6, "second")],  // 18 dressed at the mirror
  ["day", "square", () => lineStart(7)],  // 19 he stops a squad
  ["day", "square", () => at(7, "follow")],  // 20 FOLLOW ME
  ["day", "square", () => at(7, "they")],  // 21 they follow
  ["day", "square", () => lineStart(8)],  // 22 the shooting range
  ["day", "square", () => at(8, "put")],  // 23 the train
  ["day", "square", () => lineStart(9)],  // 24 marching on the town hall
  ["day", "square", () => at(9, "ordered")],  // 25 a policeman salutes
  ["day", "office", () => at(9, "block")],  // 26 close: the telephone
  ["day", "office", () => at(9, "they")],  // 27 the policeman guards the telephone
  ["day", "office", () => lineStart(10)],  // 28 the treasurer hands over the bag
  ["day", "office", () => at(10, "four")],  // 29 close: the money
  ["day", "office", () => at(10, "and")],  // 30 the receipt
  ["day", "cell", () => at(10, "name")],  // 31 the warden
  ["day", "square", () => lineStart(11)],  // 32 the mayor in a carriage
  ["day", "square", () => at(11, "told")],  // 33 frozen soldiers
  ["day", "square", () => at(11, "half")],  // 34 the clock
  ["day", "square", () => at(11, "and")],  // 35 gone
  ["day", "square", () => lineStart(12)],  // 36 the cellmate points
  ["day", "shop", () => at(12, "turned")],  // 37 arrested at breakfast
  ["day", "cell", () => at(12, "he")],  // 38 behind bars
  ["day", "square", () => lineStart(13)],  // 39 all Germany laughs
  ["day", "stage", () => at(13, "even")],  // 40 the Kaiser laughs
  ["day", "cell", () => at(13, "let")],  // 41 out early
  ["day", "stage", () => lineStart(14)],  // 42 on tour
  ["day", "stage", () => at(14, "signing")],  // 43 close: the signed photograph
  ["day", "grave", () => lineStart(15)],  // 44 the funeral
  ["day", "grave", () => at(15, "french")],  // 45 French soldiers
  ["day", "grave", () => at(15, "heard")],  // 46 a captain?
  ["day", "grave", () => at(15, "so")],  // 47 they salute
];
export const SHOTS: ShotDef[] = DEF.map(([light, set, t0], i) => ({ id: i + 1, a: i === 0 ? 0 : cut(t0()), b: i === DEF.length - 1 ? TOTAL : cut(DEF[i + 1][2]()), light, set }));
/** crossfades (frames) at time jumps */
export const XFADE: Record<number, number> = {}; // time jumps now use the spin-blur transition (edit.ts)
export const FLASH_AT = SHOTS[9].a;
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
