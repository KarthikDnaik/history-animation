// Operation Christmas Drop, Micronesia 1952 to 2026, full 3D. Cues are narration words (words.json, from the one paid take).
import WJ from "./words.json";
export const FPS = 30;
export const HEADER = "THE BOMBER THAT BECAME SANTA";
export const CAP_RED: string[] = ["bomber", "accident", "no", "never", "huge", "hard", "low", "slow"];
export const CAP_YEL: string[] = ["santa", "claus", "christmas", "pacific", "parachute", "1952", "guam", "fishing", "rice", "tools", "toys", "books", "four", "three", "hundred", "sixty", "engines", "december", "wave"];
type W = { w: string; s: number; e: number; line: number };
export const WORDS = (WJ as unknown as { words: W[] }).words;
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
export const at = (line: number, w: string) => { const x = WORDS.find((o) => o.line >= line && norm(o.w) === norm(w)); if (!x) throw new Error(`cue ${line} ${w}`); return x.s; };
export const ls = (i: number) => WORDS.find((o) => o.line === i)!.s;
export const DUR = 82.0; export const TOTAL = Math.round(DUR * FPS);
export type Place = "beach" | "air" | "cabin" | "hangar" | "deck" | "cockpit" | "map";
const DEF: [string, Place, () => number][] = [
  ["hook", "beach", () => 0],                            // the bomber over the palms, a box under a parachute, people run and wave. sun
  ["santa", "beach", () => at(0, "Santa") - 0.1],        // the box swings down over the lagoon. sun
  ["accident", "cabin", () => ls(1) - 0.05],             // the airman at the window: what did we just do. window sun
  ["island", "air", () => ls(2) - 0.35],                 // the bomber small above a ring of islands. sun
  ["down", "cabin", () => at(2, "when") - 0.1],          // two heads go to the window. window sun
  ["sand", "air", () => ls(3) - 0.35],                   // from the plane: people on the sand, waving. sun
  ["airport", "beach", () => ls(4) - 0.3],               // a path of sand, huts, a child and nothing else. sun
  ["power", "beach", () => ls(5) - 0.2],                 // an oil lamp in the door of a hut. shade, lamp
  ["ships", "beach", () => ls(6) - 0.2],                 // one canoe and an empty horizon. sun
  ["give", "cabin", () => ls(7) - 0.4],                  // the crew look at each other. window sun
  ["all", "cabin", () => ls(8) - 0.15],                  // what is on the plane: tins, tools, a blanket. sun
  ["stuff", "cabin", () => ls(9) - 0.35],                // into the box. sun
  ["tie", "cabin", () => at(9, "and")],                  // the knot, the parachute. sun
  ["turn", "air", () => ls(10) - 0.4],                   // the huge plane banks. sun
  ["low", "air", () => at(10, "came") - 0.1],            // low over the water, spray behind the props. sun
  ["push", "cabin", () => at(10, "pushed") - 0.15],      // out of the door. light in the door
  ["year", "beach", () => ls(11) - 0.35],                // the box in the shallows, hands on it. sun
  ["never", "air", () => ls(12) - 0.4],                  // the same sea, another plane. sun
  ["guam", "hangar", () => ls(13) - 0.4],                // the hangar, tables, boxes, Santa hats. doors
  ["nets", "hangar", () => ls(14) - 0.3],
  ["rice", "hangar", () => ls(15) - 0.35],
  ["tools", "hangar", () => ls(16) - 0.35],
  ["books", "hangar", () => ls(17) - 0.35],
  ["toys", "hangar", () => ls(18) - 0.25],
  ["pilots", "cockpit", () => ls(19) - 0.4],             // hands on the wheel. windscreen
  ["flylow", "air", () => ls(20) - 0.4],                 // the shadow races along under it. sun
  ["flyslow", "air", () => ls(21) - 0.3],                // propellers, flaps, the ramp opens. sun
  ["land", "deck", () => ls(22) - 0.35],                 // the box rolls down the ramp. ramp light
  ["shallow", "beach", () => at(22, "shallow") - 0.1],   // splash, near the sand. sun
  ["person", "beach", () => at(22, "never") - 0.1],      // the people wait behind the trees, a rope of children. sun
  ["four", "air", () => ls(23) - 0.4],                   // four planes, one line. sun
  ["boxes", "map", () => ls(24) - 0.4],                  // the chart, one parachute for every island. lamp
  ["longest", "air", () => ls(25) - 0.35],               // the old one and the new one, wing to wing. low sun
  ["deer", "air", () => ls(26) - 0.3],                   // across the moon: no reindeer. moon
  ["engines", "air", () => ls(27) - 0.25],               // four of them. low sun
  ["hear", "beach", () => ls(28) - 0.4],                 // a girl lifts her head. low sun
  ["run", "beach", () => at(28, "they")],                // feet, sand, all of them. sun
  ["wave", "beach", () => ls(29) - 0.15],                // as in 1952. sun. END
];
export type ShotDef = { id: number; name: string; a: number; b: number; place: Place };
const cut = (t: number) => Math.max(0, t - 0.1);
export const SHOTS: ShotDef[] = DEF.map(([name, place, t0], i) => ({ id: i + 1, name, place, a: i === 0 ? 0 : Math.round(cut(t0()) * FPS), b: i === DEF.length - 1 ? TOTAL : Math.round(cut(DEF[i + 1][2]()) * FPS) }));
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const shot = (n: string) => SHOTS.find((s) => s.name === n)!;
/** seconds inside a shot at which a word is spoken */
export const cue = (n: string, line: number, w: string) => at(line, w) - shot(n).a / FPS;
export const lineWords = (i: number, from = "", to = "") => { const L = WORDS.filter((w) => w.line === i); const k = from ? L.findIndex((w) => norm(w.w) === norm(from)) : 0, m = to ? L.findIndex((w) => norm(w.w) === norm(to)) : L.length; return L.slice(Math.max(0, k), m); };
