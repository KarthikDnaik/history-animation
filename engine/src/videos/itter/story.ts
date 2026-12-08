// "Castle Itter" (5 May 1945): timeline. Every cut is a cue on a narration word (words.json).
// timings once the voice is in, estimated until then), so retiming = replacing words.json. Camera grammar from the
// bridge short (motion.md): smootherstep glides 18-40 f, every hold creeps, cuts on big reframes, 7-frame flip kicks.
import WJ from "./words.json";

export const FPS = 30;
export const D0 = 0; // ground height (build.ts compat)
export type V3 = [number, number, number];
export type Light = "day" | "golden" | "night";
export type SetId = "cas" | "hall";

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
  ["day", "cas", () => 0],                              // 1  hook: Lee + Gangl side by side on the wall, firing
  ["day", "cas", () => at(0, "and")],                   // 2  closer: Gangl firing, Lee glances over
  ["day", "cas", () => at(0, "german")],                // 3  Lee stares at Gangl; Gangl nods (beat)
  ["day", "hall", () => lineStart(1)],                  // 4  (white flash) hall: calendar MAY 5 1945
  ["day", "hall", () => at(1, "hitler")],               // 5  newspaper HITLER DEAD
  ["day", "hall", () => at(1, "war")],                  // 6  calendar: three days to the 8th
  ["day", "cas", () => lineStart(2)],                   // 7  Castle Itter in the Alps (exterior wide)
  ["day", "hall", () => at(2, "prison")],               // 8  the VIP prisoners at the long table, tea
  ["day", "hall", () => lineStart(3)],                  // 9  the two prime ministers glaring at each other
  ["day", "hall", () => at(3, "famous")],               // 10 the general
  ["day", "hall", () => at(3, "tennis")],               // 11 the tennis champion (beret, racket)
  ["day", "hall", () => at(3, "they")],                 // 12 all four glaring
  ["day", "cas", () => lineStart(4)],                   // 13 SS guards run off down the road
  ["day", "cas", () => atN(4, "the", 1)],               // 14 the cook pedals off on a bicycle
  ["day", "cas", () => lineStart(5)],                   // 15 village: Gangl by his car, the cook arrives
  ["day", "cas", () => at(5, "major")],                 // 16 Gangl raises a white flag, smiles
  ["day", "cas", () => lineStart(6)],                   // 17 the car + the Sherman drive up the road
  ["day", "cas", () => at(6, "one")],                   // 18 close: BESOTTEN JENNY on the hull
  ["day", "cas", () => at(6, "fourteen")],              // 19 fourteen GIs in a row at the gate
  ["day", "cas", () => lineStart(7)],                   // 20 Lee, deadpan (beat)
  ["day", "cas", () => lineStart(8)],                // 21 dawn over the parapet: the tree line
  ["day", "cas", () => at(8, "about")],              // 22 SS troops pour out of the trees
  ["day", "cas", () => lineStart(9)],                // 23 courtyard: Lee points the prisoners indoors
  ["day", "cas", () => at(9, "they")],               // 24 the prisoners on the wall with rifles
  ["day", "cas", () => lineStart(10)],               // 25 the tank at the gate is hit
  ["day", "hall", () => at(10, "then")],                // 26 close: the radio puffs smoke, dead
  ["day", "cas", () => lineStart(11)],               // 27 a scope glints in the trees
  ["day", "cas", () => at(11, "pulling")],           // 28 Gangl pulls the prime minister down
  ["day", "cas", () => at(11, "line")],              // 29 close: Gangl's cap on the stones
  ["day", "cas", () => lineStart(12)],               // 30 close: the ammo box, nearly empty
  ["day", "cas", () => at(12, "tennis")],            // 31 the tennis champion vaults the wall
  ["day", "cas", () => at(12, "sprints")],           // 32 he sprints across the meadow under fire
  ["day", "cas", () => lineStart(13)],               // 33 the defenders slumped on the wall
  ["day", "cas", () => at(13, "hear")],              // 34 a prime minister cups his ear
  ["day", "cas", () => lineStart(14)],                  // 35 Shermans roll up the road
  ["day", "cas", () => at(14, "and")],                  // 36 the tennis champion riding the front tank (end)
];
export const SHOTS: ShotDef[] = DEF.map(([light, set, t0], i) => ({ id: i + 1, a: i === 0 ? 0 : cut(t0()), b: i === DEF.length - 1 ? TOTAL : cut(DEF[i + 1][2]()), light, set }));
/** crossfades (frames) at time jumps */
export const XFADE: Record<number, number> = {}; // time jumps now use the spin-blur transition (edit.ts)
export const FLASH_AT = SHOTS[3].a;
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
