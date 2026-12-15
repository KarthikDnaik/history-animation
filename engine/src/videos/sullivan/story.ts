// "The man lightning hit seven times" (Roy Sullivan, Shenandoah, 1942-1977): timeline. Every cut is a cue on a narration word.
// timings once the voice is in, estimated until then), so retiming = replacing words.json. Camera grammar from the
// bridge short (motion.md): smootherstep glides 18-40 f, every hold creeps, cuts on big reframes, 7-frame flip kicks.
import WJ from "./words.json";

export const FPS = 30;
export const D0 = 0; // ground height (build.ts compat)
export type V3 = [number, number, number];
export type Light = "day" | "golden" | "night";
export type SetId = "park" | "yard" | "station";
export const HEADER = "LIGHTNING HIT THIS MAN SEVEN TIMES";
export const CAP_RED: string[] = ["lightning", "fire", "hit", "got", "knocked", "cliff", "burning", "strike", "hole", "bear"];   // stakes words: red
export const CAP_YEL: string[] = ["seven", "two", "three", "four", "five", "six", "roy", "sullivan", "ranger", "record", "water", "trout", "wife", "boss", "twenty", "second", "stick", "tap", "shoe"]; // key nouns: yellow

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
  ["night", "park", () => 0],                        // 1  hook: the bolt is already hitting him
  ["night", "park", () => at(0, "seven")],           // 2  the DAYS SINCE LAST LIGHTNING sign
  ["night", "park", () => lineStart(1)],             // 3  close: hair on fire
  ["night", "park", () => lineStart(2)],             // 4  the truck; bolt through the window
  ["night", "park", () => at(2, "knocked")],         // 5  close: out cold at the wheel
  ["night", "park", () => lineStart(3)],             // 6  the truck rolls on
  ["night", "park", () => at(3, "edge")],            // 7  the wheel stops at the edge
  ["night", "yard", () => lineStart(4)],             // 8  the front yard: transformer, shoulder
  ["night", "yard", () => at(4, "own")],             // 9  flat on the lawn
  ["day", "park", () => lineStart(5)],               // 10 (white flash) the ranger at the overlook
  ["day", "station", () => at(5, "holds")],          // 11 close: the record
  ["night", "park", () => lineStart(6)],             // 12 1942: the fire tower burns
  ["night", "park", () => at(6, "hole")],            // 13 close: the smoking shoe
  ["day", "station", () => lineStart(7)],            // 14 indoors: the bolt comes in
  ["day", "station", () => lineStart(8)],            // 15 hair on fire, again
  ["day", "station", () => at(8, "head")],           // 16 the tap
  ["day", "park", () => lineStart(9)],               // 17 walking with the can
  ["day", "park", () => at(9, "for")],               // 18 close: WATER (FOR HAIR)
  ["night", "park", () => lineStart(10)],            // 19 the cloud chases the truck
  ["night", "park", () => at(10, "stepped")],        // 20 he steps out to check
  ["night", "park", () => at(10, "and")],            // 21 it got him
  ["night", "park", () => lineStart(11)],            // 22 the shoe flies
  ["night", "park", () => at(11, "laces")],          // 23 close: laces still tied
  ["day", "park", () => lineStart(12)],              // 24 people back away
  ["day", "park", () => at(12, "one")],              // 25 a far-off flash; the boss looks
  ["day", "park", () => at(12, "said")],             // 26 see you later
  ["night", "park", () => lineStart(13)],            // 27 strike six: he runs, the cloud follows
  ["night", "park", () => at(13, "it")],             // 28 it hits him anyway
  ["day", "yard", () => lineStart(14)],              // 29 the laundry: it hits his wife
  ["day", "yard", () => at(14, "right")],            // 30 right beside him
  ["night", "park", () => lineStart(15)],            // 31 fishing; strike seven
  ["night", "park", () => lineStart(16)],            // 32 hair burning
  ["night", "park", () => at(16, "bear")],           // 33 a bear arrives
  ["night", "park", () => at(16, "steal")],          // 34 close: the trout goes
  ["night", "park", () => lineStart(17)],            // 35 the stick
  ["night", "park", () => lineStart(18)],            // 36 close: the tally board
  ["night", "park", () => at(18, "time")],           // 37 final: Roy, stick on shoulder; the sky flickers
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
