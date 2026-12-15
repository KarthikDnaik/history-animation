// "He let a torpedo hit his own ship" (HMS Farnborough / Q5, Gordon Campbell, U-83, 17 Feb 1917): timeline. Every cut is a cue on a narration word (words.json).
// timings once the voice is in, estimated until then), so retiming = replacing words.json. Camera grammar from the
// bridge short (motion.md): smootherstep glides 18-40 f, every hold creeps, cuts on big reframes, 7-frame flip kicks.
import WJ from "./words.json";

export const FPS = 30;
export const D0 = 0; // ground height (build.ts compat)
export type V3 = [number, number, number];
export type Light = "day" | "golden" | "night";
export type SetId = "sea" | "engine" | "cabin";
export const HEADER = "HE LET A TORPEDO HIT HIS OWN SHIP";
export const CAP_RED: string[] = ["torpedo", "panic", "guns", "trap", "insane", "hits", "hole", "flooding", "hide", "shells", "blank", "gone", "sinking", "refused", "again"];   // stakes words: red
export const CAP_YEL: string[] = ["captain", "submarine", "uboats", "farnborough", "campbell", "gordon", "timber", "victoria", "cross", "admiral", "ten", "twenty", "forty", "four", "nineteen", "seventeen"]; // key nouns: yellow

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
  ["day", "sea", () => 0],                          // 1  hook: the blast climbs up the side of the ship
  ["day", "sea", () => at(0, "torpedo")],           // 2  Campbell on the bridge, perfectly calm
  ["day", "sea", () => lineStart(1)],               // 3  lifeboats: everybody waving and wailing
  ["day", "sea", () => at(1, "fake")],              // 4  close: one of them winks
  ["day", "sea", () => lineStart(2)],               // 5  a periscope slides past
  ["day", "sea", () => at(2, "ten")],               // 6  from above: the dark shape beside the hull
  ["day", "sea", () => lineStart(3)],               // 7  inside the fake deckhouse: men round a gun
  ["day", "sea", () => at(3, "beside")],            // 8  close: the gun and a sweating face
  ["day", "sea", () => lineStart(4)],               // 9  the rusty ship
  ["day", "sea", () => at(4, "was")],               // 10 the wall drops: trap
  ["day", "sea", () => lineStart(5)],               // 11 (white flash) before: the ship under way
  ["day", "sea", () => at(5, "british")],           // 12 deck: scruffy sailors, one salutes
  ["day", "sea", () => at(5, "february")],          // 13 the ship passes, stern with the ensign
  ["day", "sea", () => lineStart(6)],               // 14 a U-boat on the surface
  ["day", "sea", () => at(6, "ship")],              // 15 her captain thinks of a sinking ship
  ["day", "cabin", () => lineStart(7)],             // 16 Campbell and his officers
  ["day", "cabin", () => at(7, "insane")],          // 17 the officers' faces
  ["day", "cabin", () => at(7, "if")],              // 18 close: the order book
  ["day", "sea", () => at(7, "make")],              // 19 the torpedo runs at the ship
  ["day", "sea", () => lineStart(8)],               // 20 the blast
  ["day", "sea", () => at(8, "huge")],              // 21 close: the hole, water pouring in
  ["day", "engine", () => lineStart(9)],            // 22 engine room: knee deep, at the voice pipe
  ["day", "engine", () => at(9, "flooding")],       // 23 chest deep
  ["day", "sea", () => lineStart(10)],              // 24 Campbell crouched on the bridge, at the voice pipe
  ["day", "engine", () => at(10, "then")],          // 25 the engineer, up to his chin
  ["day", "sea", () => lineStart(11)],              // 26 the gun crew wait
  ["day", "sea", () => at(11, "nobody")],           // 27 Campbell peeks over the canvas
  ["day", "sea", () => lineStart(12)],              // 28 the U-boat breaks the surface
  ["day", "sea", () => at(12, "right")],            // 29 her captain climbs out, smug, the ship behind him
  ["day", "sea", () => lineStart(13)],              // 30 the walls drop
  ["day", "sea", () => at(13, "forty")],            // 31 her captain's face
  ["day", "sea", () => at(13, "point")],            // 32 over the gunners' shoulders: firing
  ["day", "sea", () => at(13, "submarine")],        // 33 the U-boat goes down
  ["day", "sea", () => lineStart(14)],              // 34 the ship, stern under
  ["day", "sea", () => at(14, "ship")],             // 35 Campbell looks at the water
  ["day", "cabin", () => lineStart(15)],            // 36 the wireless
  ["day", "cabin", () => at(15, "slowly")],         // 37 close: the telegram
  ["day", "cabin", () => at(15, "wishes")],         // 38 the admiral reads it
  ["day", "sea", () => lineStart(16)],              // 39 still afloat
  ["day", "sea", () => at(16, "her")],              // 40 the hole, stuffed with timber
  ["day", "cabin", () => lineStart(17)],            // 41 close: the Victoria Cross
  ["day", "cabin", () => at(17, "refused")],        // 42 newspaper: the mystery VC
  ["day", "sea", () => lineStart(18)],              // 43 another ship, another torpedo
  ["day", "sea", () => at(18, "ship")],               // 44 Campbell waits for it
  ["day", "sea", () => at(18, "again")],            // 45 the blast (flows into shot 1)
];
export const SHOTS: ShotDef[] = DEF.map(([light, set, t0], i) => ({ id: i + 1, a: i === 0 ? 0 : cut(t0()), b: i === DEF.length - 1 ? TOTAL : cut(DEF[i + 1][2]()), light, set }));
/** crossfades (frames) at time jumps */
export const XFADE: Record<number, number> = {}; // time jumps now use the spin-blur transition (edit.ts)
export const FLASH_AT = SHOTS[10].a;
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
