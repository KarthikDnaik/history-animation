// "A dying railway made a stray cat its stationmaster" (Tama, Kishi Station, Wakayama Electric Railway, 2007-2015): timeline. Every cut is a cue on a narration word (words.json).
// timings once the voice is in, estimated until then), so retiming = replacing words.json. Camera grammar from the
// bridge short (motion.md): smootherstep glides 18-40 f, every hold creeps, cuts on big reframes, 7-frame flip kicks.
import WJ from "./words.json";
// STORY LOOP labels (S stakes / Q question / H head fake / R rehook), one per script line:
// 0 S a dying railway makes a stray cat stationmaster | 1 Q a custom hat | 2 Q a gold name tag | 3 H her salary: cat food
// 4 H/R "the railway's last hope" (why?) | 5 R the line was losing money, every worker gone | 6 S the president gives Tama the station
// 7 Q nobody thought a cat could fill a train | 8 H ridership +17% | 9 R tourists fly in | 10 S super stationmaster | 11 S knighted
// 12 H an executive, first cat to run part of a railway | 13 R station rebuilt as a cat's face | 14 S 1.1 billion yen
// 15 Q she dies, Shinto funeral | 16 H made a goddess | 17 H (end) the job still goes to a cat

export const FPS = 30;
export const D0 = 0; // ground height (build.ts compat)
export type V3 = [number, number, number];
export type Light = "day" | "golden" | "night";
export type SetId = "station" | "office";
export const HEADER = "A DYING RAILWAY\nHIRED A CAT";
export const CAP_RED: string[] = ["dying", "last", "hope", "losing", "money", "pulled", "nobody", "jumped", "died", "goddess", "executive", "knighted"];   // stakes words: red
export const CAP_YEL: string[] = ["cat", "cats", "stationmaster", "tama", "calico", "hat", "japan", "japans", "kishigawa", "president", "governor", "railway", "train", "yen", "shinto", "seventeen", "percent", "billion", "fifty", "food", "tag"]; // key nouns: yellow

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
  ["day", "station", () => 0],  // 1 hook: the president crowns the cat
  ["day", "station", () => at(0, "stray")],  // 2 close: cat in cap
  ["day", "station", () => lineStart(1)],  // 3 the custom hat
  ["day", "station", () => at(1, "six")],  // 4 calendar
  ["day", "station", () => lineStart(2)],  // 5 gold name tag
  ["day", "station", () => lineStart(3)],  // 6 her salary?
  ["day", "station", () => at(3, "a")],  // 7 cat food tins
  ["day", "station", () => lineStart(4)],  // 8 last hope: empty halt
  ["day", "office", () => lineStart(5)],  // 9 (flash) the president, falling chart
  ["day", "station", () => at(5, "pulled")],  // 10 staff walk off
  ["day", "station", () => lineStart(6)],  // 11 the president bows to the cat
  ["day", "station", () => at(6, "calico")],  // 12 a calico called Tama
  ["day", "station", () => at(6, "one")],  // 13 greet the passengers
  ["day", "station", () => lineStart(7)],  // 14 nobody thought
  ["day", "station", () => lineStart(8)],  // 15 the platform fills
  ["day", "station", () => at(8, "jumped")],  // 16 +17%
  ["day", "station", () => lineStart(9)],  // 17 tourists
  ["day", "station", () => at(9, "watch")],  // 18 the nap
  ["day", "station", () => lineStart(10)],  // 19 super stationmaster
  ["day", "station", () => lineStart(11)],  // 20 knighted
  ["day", "office", () => lineStart(12)],  // 21 executive
  ["day", "office", () => at(12, "first")],  // 22 the board bows
  ["day", "station", () => lineStart(13)],  // 23 cat-face station
  ["day", "station", () => at(13, "cat's")],  // 24 the face
  ["day", "station", () => lineStart(14)],  // 25 1.1 billion yen
  ["day", "station", () => lineStart(15)],  // 26 the funeral
  ["day", "station", () => at(15, "shinto")],  // 27 the priest
  ["day", "station", () => lineStart(16)],  // 28 fifty days later
  ["day", "station", () => at(16, "goddess")],  // 29 goddess
  ["day", "station", () => lineStart(17)],  // 30 the cap on the counter
  ["day", "station", () => at(17, "it")],  // 31 a new cat takes the job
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
