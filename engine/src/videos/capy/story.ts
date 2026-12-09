// "The Church declared a giant rodent a fish" (capybara, Lent). Was: "Schwerer Gustav" (Krupp 80 cm railway gun, 1941-42): timeline. Every cut is a cue on a narration word (words.json).
// timings once the voice is in, estimated until then), so retiming = replacing words.json. Camera grammar from the
// bridge short (motion.md): smootherstep glides 18-40 f, every hold creeps, cuts on big reframes, 7-frame flip kicks.
import WJ from "./words.json";

export const FPS = 30;
export const D0 = 0; // ground height (build.ts compat)
export type V3 = [number, number, number];
export type Light = "day" | "golden" | "night";
export type SetId = "river" | "mission" | "rome";
export const HEADER = "THE CHURCH DECLARED THIS RODENT A FISH";
export const CAP_RED: string[] = ["fish", "rodent", "meat", "gills", "alligator", "yes"];   // stakes words: red
export const CAP_YEL: string[] = ["capybara", "monks", "rome", "lent", "beaver", "church", "humboldt", "easter", "archbishop"]; // key nouns: yellow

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
  ["day", "rome", () => 0],                            // 1  hook: the cardinal slams the FISH stamp on a capybara drawing
  ["day", "rome", () => at(0, "rodent")],              // 2  close: the parchment, capybara sketch, red FISH stamp
  ["day", "river", () => lineStart(1)],                // 3  (white flash) the river: a capybara floating, chill
  ["day", "river", () => atN(1, "a", 2)],         // 4  "A capybara." its face, chewing
  ["day", "river", () => lineStart(2)],                // 5  full body on the bank: sixty kilos
  ["day", "river", () => at(2, "buck")],               // 6  close on the teeth
  ["day", "river", () => at(2, "no")],         // 7  a fish jumps; the capybara stares
  ["day", "river", () => lineStart(3)],                // 8  the river + mission chapel; two monks walk the bank
  ["day", "river", () => at(3, "catholic")],           // 9  the two monks, worried
  ["day", "mission", () => lineStart(4)],              // 10 refectory: monks with bread and beans, glum
  ["day", "mission", () => at(4, "couldnt")],              // 11 close: a ham with a red X
  ["day", "mission", () => lineStart(5)],              // 12 a monk dreams of capybara (thought bubble)
  ["day", "mission", () => at(5, "eating")],           // 13 the monk licks his lips
  ["day", "river", () => lineStart(6)],                // 14 monks crouch on the bank, staring at a capybara
  ["day", "river", () => at(6, "hard")],               // 15 the capybara stares back, blinks
  ["day", "river", () => lineStart(7)],                // 16 it swims; a monk points
  ["day", "river", () => at(7, "has")],                // 17 close: a webbed foot
  ["day", "river", () => at(7, "lives")],             // 18 capybaras lounging in the water, a bird on one's head
  ["day", "river", () => lineStart(8)],                // 19 the monks nod, smug
  ["day", "river", () => at(8, "basically")],          // 20 a monk writes it down (quill)
  ["day", "mission", () => lineStart(9)],              // 21 a monk writes the letter at the table
  ["day", "mission", () => at(9, "rome")],             // 22 close: the letter "IS THE CAPYBARA A FISH?"
  ["day", "rome", () => lineStart(10)],                // 23 the cardinal reads it, puzzled
  ["day", "rome", () => at(10, "never")],              // 24 close: the drawing; the cardinal scratches his head
  ["day", "rome", () => at(10, "said")],               // 25 the cardinal stamps: YES
  ["day", "river", () => lineStart(11)],               // 26 Humboldt arrives on the bank with his notebook
  ["day", "mission", () => at(11, "found")],           // 27 monks feasting on ham; Humboldt in the doorway, notebook
  ["day", "mission", () => at(11, "ham")],             // 28 close: the capybara ham on its platter
  ["golden", "river", () => lineStart(12)],            // 29 a market stall: salted, dried meat hanging, sign CHIGUIRE
  ["golden", "river", () => at(12, "easter")],         // 30 close on the sign / the dried strips
  ["golden", "river", () => lineStart(13)],            // 31 the capybara looks at us, smug
  ["golden", "river", () => lineStart(14)],            // 32 the beaver on the bank holding a FISH card
  ["day", "rome", () => lineStart(15)],                // 33 the archbishop at his desk opens a letter
  ["golden", "river", () => at(15, "alligator")],      // 34 the alligator in the water
  ["day", "rome", () => lineStart(16)],                // 35 the archbishop writes back
  ["day", "rome", () => at(16, "considered")],         // 36 close: the letter "...CONSIDERED IN THE FISH FAMILY"
  ["golden", "river", () => at(16, "family")],         // 37 alligator + capybara side by side, the alligator grins
];
export const SHOTS: ShotDef[] = DEF.map(([light, set, t0], i) => ({ id: i + 1, a: i === 0 ? 0 : cut(t0()), b: i === DEF.length - 1 ? TOTAL : cut(DEF[i + 1][2]()), light, set }));
/** crossfades (frames) at time jumps */
export const XFADE: Record<number, number> = {}; // time jumps now use the spin-blur transition (edit.ts)
export const FLASH_AT = SHOTS[2].a;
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
