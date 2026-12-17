// "He sold a country that didn't exist" (Gregor MacGregor, Cazique of Poyais, 1822-45): timeline. Every cut is a cue on a narration word (words.json).
// timings once the voice is in, estimated until then), so retiming = replacing words.json. Camera grammar from the
// bridge short (motion.md): smootherstep glides 18-40 f, every hold creeps, cuts on big reframes, 7-frame flip kicks.
import WJ from "./words.json";

export const FPS = 30;
export const D0 = 0; // ground height (build.ts compat)
export type V3 = [number, number, number];
export type Light = "day" | "golden" | "night";
export type SetId = "office" | "dock" | "beach" | "city" | "cell" | "church";
export const HEADER = "HE SOLD A COUNTRY THAT DIDN'T EXIST";
export const CAP_RED: string[] = ["sold", "exist", "savings", "jungle", "fever", "died", "warn", "blamed", "arrested", "convicted", "buried", "nobody", "no"];   // stakes words: red
export const CAP_YEL: string[] = ["country", "banknotes", "bank", "gregor", "macgregor", "scottish", "poyais", "london", "gold", "guidebook", "opera", "cathedral", "pounds", "government", "two", "hundred", "thousand", "fifty", "three", "five", "eighteen", "twenty", "france", "french", "passports", "venezuela", "general", "pension", "real"]; // key nouns: yellow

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
  ["day", "office", () => 0],  // 1 hook: selling Poyais over the desk, money flying in
  ["day", "office", () => at(0, "country")],  // 2 close: the map, SOLD stamps
  ["day", "dock", () => lineStart(1)],  // 3 the ship full of people pulls out
  ["day", "dock", () => at(1, "people")],  // 4 open sea
  ["day", "office", () => lineStart(2)],  // 5 a family hands over the savings
  ["day", "office", () => at(2, "banknotes")],  // 6 close: a Bank of Poyais dollar
  ["day", "dock", () => lineStart(3)],  // 7 the banker on the quay
  ["day", "dock", () => at(3, "running")],  // 8 close: his contract
  ["day", "dock", () => lineStart(4)],  // 9 (white flash) MacGregor in the street
  ["day", "dock", () => at(4, "scottish")],  // 10 the soldier, in a kilt
  ["day", "dock", () => at(4, "very")],  // 11 telling the story
  ["day", "dock", () => lineStart(5)],  // 12 London street
  ["day", "dock", () => at(5, "rules")],  // 13 he bows, crowned
  ["day", "office", () => at(5, "rich")],  // 14 the map and the pin
  ["day", "office", () => lineStart(6)],  // 15 the guidebook
  ["day", "office", () => at(6, "three")],  // 16 how thick it is
  ["day", "city", () => at(6, "gold")],  // 17 gold in the river
  ["day", "city", () => at(6, "harvests")],  // 18 three harvests
  ["day", "city", () => at(6, "opera")],  // 19 the opera house
  ["day", "city", () => at(6, "cathedral")],  // 20 the cathedral
  ["day", "office", () => lineStart(7)],  // 21 the investors
  ["day", "office", () => at(7, "two")],  // 22 close: the money
  ["day", "office", () => at(7, "there")],  // 23 the government
  ["day", "beach", () => lineStart(8)],  // 24 the first ship lands
  ["day", "beach", () => at(8, "opera")],  // 25 no opera house
  ["day", "beach", () => at(8, "cathedral")],  // 26 no cathedral
  ["day", "beach", () => at(8, "city")],  // 27 the map upside down
  ["day", "beach", () => at(8, "just")],  // 28 just jungle
  ["day", "beach", () => lineStart(9)],  // 29 waving NO
  ["day", "beach", () => at(9, "second")],  // 30 the second ship
  ["day", "beach", () => at(9, "nearly")],  // 31 two hundred more
  ["night", "beach", () => lineStart(10)],  // 32 the fever camp
  ["night", "beach", () => at(10, "more")],  // 33 the crosses
  ["day", "dock", () => lineStart(11)],  // 34 the survivors come home
  ["day", "dock", () => at(11, "some")],  // 35 they defend him
  ["day", "dock", () => at(11, "they")],  // 36 they blame the staff
  ["day", "dock", () => lineStart(12)],  // 37 MacGregor strolls off
  ["day", "office", () => at(12, "sold")],  // 38 the Paris office
  ["day", "office", () => at(12, "same")],  // 39 close: the same map
  ["day", "office", () => lineStart(13)],  // 40 the passport counter
  ["day", "office", () => at(13, "passports")],  // 41 close: a Poyais passport
  ["day", "office", () => at(13, "nobody")],  // 42 the globe
  ["day", "office", () => at(13, "this")],  // 43 arrested
  ["day", "cell", () => lineStart(14)],  // 44 he walks
  ["day", "church", () => at(14, "venezuela")],  // 45 Venezuela salutes
  ["day", "church", () => at(14, "gave")],  // 46 the pension
  ["day", "church", () => at(14, "buried")],  // 47 the funeral
  ["day", "church", () => at(14, "real")],  // 48 a real cathedral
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
