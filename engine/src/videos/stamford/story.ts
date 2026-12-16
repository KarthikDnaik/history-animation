// "One man stopped an entire army on a bridge" (the axeman of Stamford Bridge, 25 Sept 1066). Every cut is a cue on a narration word (words.json).
// timings once the voice is in, estimated until then), so retiming = replacing words.json. Camera grammar from the
// bridge short (motion.md): smootherstep glides 18-40 f, every hold creeps, cuts on big reframes, 7-frame flip kicks.
import WJ from "./words.json";

export const FPS = 30;
export const D0 = 0; // ground height (build.ts compat)
export type V3 = [number, number, number];
export type Light = "day" | "golden" | "night";
export type SetId = "br" | "ric" | "fleet" | "scr";
export const HEADER = "ONE VIKING STOPPED AN ENTIRE ARMY";
export const CAP_RED: string[] = ["stopped", "arrow", "nothing", "rushed", "battle", "axe", "scrambling", "army", "floor", "gap", "spear", "exhausted", "doubt", "survivors", "surprise", "steel"];   // stakes words: red
export const CAP_YEL: string[] = ["viking", "vikings", "stamford", "bridge", "england", "english", "king", "ten", "sixty", "six", "two", "three", "hundred", "twenty", "four", "name", "hostages"]; // key nouns: yellow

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
  ["day", "br", () => 0],                          // 1  hook: the axe swings, two men fly off the bridge
  ["day", "br", () => at(0, "entire")],            // 2  the whole English army, jammed at the end of the bridge
  ["day", "br", () => lineStart(1)],               // 3  the archer draws
  ["day", "br", () => at(1, "arrow")],             // 4  the arrow hits: thunk
  ["day", "br", () => at(1, "it")],                // 5  he looks at it, unimpressed
  ["day", "br", () => lineStart(2)],               // 6  they charge onto the planks
  ["day", "br", () => at(2, "he")],                // 7  the axe head, close
  ["day", "br", () => at(2, "axe")],               // 8  swing: men into the river
  ["day", "br", () => lineStart(3)],               // 9  behind him the camp is in chaos
  ["day", "br", () => at(3, "scrambling")],        // 10 a Viking hopping into a boot, shield upside down
  ["day", "ric", () => lineStart(4)],              // 11 (far away) piles of mail by the ships
  ["day", "ric", () => at(4, "back")],             // 12 one bored guard and the longships
  ["day", "br", () => lineStart(5)],               // 13 the bridge from the river, with the sign
  ["day", "br", () => lineStart(6)],               // 14 Hardrada and the raven banner
  ["day", "br", () => at(6, "that")],              // 15 Vikings sunbathing
  ["day", "br", () => at(6, "expecting")],         // 16 Hardrada and Tostig wait, smiling
  ["day", "br", () => lineStart(7)],               // 17 dust on the horizon
  ["day", "br", () => at(7, "steel")],             // 18 helmets glittering
  ["day", "br", () => lineStart(8)],               // 19 King Harold at the head of the column
  ["day", "br", () => at(8, "two")],               // 20 the milestone, tired men trudging by
  ["day", "br", () => lineStart(9)],               // 21 Hardrada points: go!
  ["day", "br", () => at(9, "racing")],            // 22 riders at full gallop
  ["day", "br", () => lineStart(10)],              // 23 the axeman, just standing there
  ["day", "scr", () => lineStart(11)],             // 24 (white flash) the chronicler writes
  ["golden", "br", () => at(11, "held")],          // 25 shields and arrows piled up around him
  ["day", "br", () => at(11, "three")],            // 26 the sundial creeps to III
  ["day", "br", () => lineStart(12)],              // 27 one soldier, looking up, then down
  ["day", "br", () => at(12, "looked")],           // 28 the gap between the planks
  ["day", "br", () => lineStart(13)],              // 29 the little boat
  ["day", "br", () => at(13, "under")],            // 30 side view: axeman above, boat below
  ["day", "br", () => at(13, "found")],            // 31 he looks up: light through the gap
  ["day", "br", () => lineStart(14)],              // 32 the spear
  ["day", "br", () => at(14, "straight")],         // 33 side view: up it goes
  ["day", "br", () => at(14, "up", true) + 0.18],  // 34 the axe drops on the planks
  ["day", "br", () => lineStart(15)],              // 35 the English pour across
  ["day", "br", () => at(15, "then")],             // 36 reinforcements running in mail
  ["day", "br", () => at(15, "so")],               // 37 they arrive half dead
  ["day", "br", () => at(15, "threw")],            // 38 mail shirts fly
  ["golden", "br", () => lineStart(16)],           // 39 the empty bridge, the axe
  ["day", "scr", () => at(16, "nobody")],          // 40 the parchment: NAME, blank
  ["golden", "br", () => at(16, "some")],          // 41 he is there... and pops out of existence
  ["day", "fleet", () => lineStart(17)],           // 42 three hundred ships come in
  ["day", "fleet", () => at(17, "come")],          // 43 a dragon prow, close
  ["golden", "fleet", () => at(17, "twenty")],     // 44 twenty-four ships go home
  ["golden", "fleet", () => atN(17, "take", 1)], // 45 the survivors look back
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
