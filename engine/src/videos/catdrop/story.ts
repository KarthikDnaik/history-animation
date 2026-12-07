// "Operation Cat Drop" (RAF parachutes cats into Bario, Sarawak, 1960): timeline. Every cut is a cue on a narration word (words.json).
// timings once the voice is in, estimated until then), so retiming = replacing words.json. Camera grammar from the
// bridge short (motion.md): smootherstep glides 18-40 f, every hold creeps, cuts on big reframes, 7-frame flip kicks.
import WJ from "./words.json";

export const FPS = 30;
export const D0 = 0; // ground height (build.ts compat)
export type V3 = [number, number, number];
export type Light = "day" | "golden" | "night";
export type SetId = "vil" | "hut" | "off";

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
  ["day", "vil", () => 0],                              // 1  hook: a cat in a basket under a parachute, plane behind
  ["day", "vil", () => at(0, "jungles")],               // 2  wide: parachutes over the longhouse + jungle
  ["day", "vil", () => lineStart(1)],                   // 3  landed basket, cat pops its head out
  ["day", "vil", () => at(1, "purpose")],               // 4  close: cat, deadpan
  ["day", "vil", () => lineStart(2)],                   // 5  establishing: longhouse on stilts, paddies, hills
  ["day", "vil", () => at(2, "mosquitoes")],            // 6  villager among mosquitoes
  ["day", "vil", () => lineStart(3)],                   // 7  sprayer at the stilts
  ["day", "vil", () => at(3, "with")],                     // 8  close: DDT tank
  ["day", "vil", () => lineStart(4)],                   // 9  close: dead mosquito on the planks
  ["day", "vil", () => at(4, "so")],                    // 10 veranda: dead bugs, puzzled villager
  ["day", "vil", () => lineStart(5)],                   // 11 close: dead wasp
  ["day", "vil", () => at(5, "caterpillars")],          // 12 close: caterpillars munching thatch
  ["day", "vil", () => at(5, "caved")],                 // 13 barn roof caves in
  ["day", "vil", () => lineStart(6)],                   // 14 sick cat under the longhouse
  ["day", "vil", () => lineStart(7)],                   // 15 close: cat licking powdered fur
  ["day", "vil", () => at(7, "ate")],                   // 16 cat with a lizard
  ["day", "vil", () => lineStart(8)],                   // 17 empty veranda, empty bowl
  ["day", "vil", () => at(8, "rats")],                  // 18 rats up the ladder
  ["day", "hut", () => lineStart(9)],                   // 19 rats in the rice baskets
  ["day", "hut", () => at(9, "houses")],                // 20 rats on the rafters, woman shocked
  ["day", "hut", () => at(9, "people")],                // 21 two villagers whispering
  ["day", "vil", () => lineStart(10)],                  // 22 aerial: tiny village among mountains
  ["day", "vil", () => at(10, "no")],                   // 23 the path ends at the jungle, shrug
  ["day", "off", () => lineStart(11)],                  // 24 (white flash) colonial office: official at the radio
  ["day", "off", () => at(11, "for")],                  // 25 close: telegram SEND CATS
  ["day", "vil", () => lineStart(12)],                  // 26 Beverley crossing the sky
  ["day", "vil", () => at(12, "five")],                 // 27 villagers watching it circle
  ["day", "vil", () => lineStart(13)],                  // 28 crates falling out the back
  ["day", "vil", () => at(13, "and")],               // 29 cat baskets tumble out
  ["day", "vil", () => at(14, "of")],                   // 30 crowd on the bund, awe
  ["day", "vil", () => at(14, "drift")],                // 31 chutes drifting down over the paddies
  ["day", "vil", () => lineStart(15)],                  // 32 basket lands on the X
  ["day", "vil", () => at(15, "right")],               // 33 all baskets on the X
  ["day", "vil", () => lineStart(16)],                  // 34 villager writes the reply
  ["day", "vil", () => at(16, "thanks")],               // 35 close: the note
  ["day", "vil", () => at(16, "no")],                   // 36 smug cat on the rice, rat flees
  ["day", "vil", () => lineStart(17)],                  // 37 the myth: a sky full of cats
  ["day", "vil", () => lineStart(18)],                  // 38 twenty-three cats in a row
];
export const SHOTS: ShotDef[] = DEF.map(([light, set, t0], i) => ({ id: i + 1, a: i === 0 ? 0 : cut(t0()), b: i === DEF.length - 1 ? TOTAL : cut(DEF[i + 1][2]()), light, set }));
/** crossfades (frames) at time jumps */
export const XFADE: Record<number, number> = {}; // time jumps now use the spin-blur transition (edit.ts)
export const FLASH_AT = SHOTS[23].a;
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
