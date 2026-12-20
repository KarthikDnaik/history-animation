// "Norway's army knighted a penguin" (Nils Olav, King's Guard, Edinburgh Zoo 1972-2023): timeline. Every cut is a cue on a narration word (words.json).
// timings once the voice is in, estimated until then), so retiming = replacing words.json. Camera grammar from the
// bridge short (motion.md): smootherstep glides 18-40 f, every hold creeps, cuts on big reframes, 7-frame flip kicks.
import WJ from "./words.json";
// STORY LOOP labels (S stakes / Q question / H head fake / R rehook), one per script line:
// 0 S knighted a penguin | 1 Q 130 guardsmen march into a zoo | 2 S sword on its flippers | 3 Q the King's letter
// 4 H its army career went back 36 years | 5 R an officer talked his regiment into adopting one | 6 S not a pet: lance corporal
// 7 Q up a rank every visit | 8 H then he died | 9 R the guard didn't skip a beat | 10 H a two-year-old lookalike gets name + rank
// 11 R climbs faster | 12 H outranks the man who adopted him | 13 R that's the bird they knighted | 14 S third penguin, brigadier
// 15 Q/H major general for good conduct | 16 S full title, Baron of the Bouvet Islands | 17 H (end) still ranks above major general

export const FPS = 30;
export const D0 = 0; // ground height (build.ts compat)
export type V3 = [number, number, number];
export type Light = "day" | "golden" | "night";
export type SetId = "court" | "rail" | "front" | "zoo";
export const HEADER = "NORWAY'S ARMY KNIGHTED A PENGUIN";
export const CAP_RED: string[] = ["knighted", "died", "outranked", "sword", "general", "knighthood", "faster", "still"];   // stakes words: red
export const CAP_YEL: string[] = ["penguin", "nils", "olav", "norway", "norways", "king", "guardsmen", "guard", "edinburgh", "scotland", "corporal", "sergeant", "brigadier", "colonel", "baron", "bouvet", "zoo"]; // key nouns: yellow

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
  ["day", "zoo", () => 0],  // 1 hook: knighted
  ["day", "zoo", () => lineStart(1)],  // 2 the guard marches in
  ["day", "zoo", () => at(1, "zoo")],  // 3 the penguin watches
  ["day", "zoo", () => lineStart(2)],  // 4 the general
  ["day", "zoo", () => at(2, "each")],  // 5 close: sword on the flippers
  ["day", "zoo", () => lineStart(3)],  // 6 the letter is read
  ["day", "zoo", () => at(3, "calling")],  // 7 close: the letter
  ["day", "zoo", () => lineStart(4)],  // 8 the penguin
  ["day", "zoo", () => at(4, "career")],  // 9 close: service record
  ["day", "zoo", () => lineStart(5)],  // 10 (flash) the young officer at the colony
  ["day", "court", () => at(5, "talked")],  // 11 HQ pitch
  ["day", "zoo", () => lineStart(6)],  // 12 not a pet
  ["day", "zoo", () => atN(6, "they", 1)],  // 13 lance corporal band
  ["day", "zoo", () => at(6, "named")],  // 14 name plate
  ["day", "zoo", () => lineStart(7)],  // 15 the guard comes back
  ["day", "zoo", () => at(7, "corporal")],  // 16 corporal
  ["day", "zoo", () => at(7, "sergeant")],  // 17 sergeant
  ["day", "zoo", () => at(8, "died")],  // 18 died
  ["day", "zoo", () => at(9, "skip")],  // 19 no beat skipped
  ["day", "zoo", () => lineStart(10)],  // 20 line-up
  ["day", "zoo", () => at(10, "looked")],  // 21 photo
  ["day", "zoo", () => at(10, "handed")],  // 22 name + rank
  ["day", "zoo", () => lineStart(11)],  // 23 climbs
  ["day", "zoo", () => at(11, "regimental")],  // 24 RSM band
  ["day", "zoo", () => at(11, "then")],  // 25 colonel in chief
  ["day", "zoo", () => lineStart(12)],  // 25 outranked: old officer salutes
  ["day", "zoo", () => lineStart(13)],  // 26 knighted callback
  ["day", "zoo", () => lineStart(14)],  // 27 third penguin
  ["day", "zoo", () => at(14, "who")],  // 28 brigadier
  ["day", "zoo", () => lineStart(15)],  // 29 inspection
  ["day", "zoo", () => at(15, "major")],  // 30 major general
  ["day", "zoo", () => lineStart(16)],  // 32 sir nils
  ["day", "zoo", () => at(16, "major")],  // 33 plaque
  ["day", "zoo", () => at(16, "baron")],  // 34 wide: the baron on his rock
  ["day", "zoo", () => lineStart(17)],  // 33 the guard visits
  ["day", "zoo", () => atN(17, "and", 0)],  // 34 ranks above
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
