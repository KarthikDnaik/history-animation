// The Boston Christmas tree and the Halifax Explosion, 6 December 1917, full 3D. Cues are narration words (words.json, from the one paid take).
import WJ from "./words.json";
export const FPS = 30;
export const HEADER = "WHY CANADA SENDS BOSTON A TREE";
export const CAP_RED: string[] = ["burning", "explosives", "ammunition", "afire", "last", "blast", "killed", "blizzard", "stopped"];
export const CAP_YEL: string[] = ["christmas", "canada", "boston", "tree", "1917", "halifax", "vince", "coleman", "train", "hundreds", "thousand", "doctors", "nurses", "medicine", "nova", "scotia", "thousands", "lights", "thank", "desk"];
type W = { w: string; s: number; e: number; line: number };
export const WORDS = (WJ as unknown as { words: W[] }).words;
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
export const at = (line: number, w: string) => { const x = WORDS.find((o) => o.line >= line && norm(o.w) === norm(w)); if (!x) throw new Error(`cue ${line} ${w}`); return x.s; };
export const ls = (i: number) => WORDS.find((o) => o.line === i)!.s;
export const DUR = 83.3; export const TOTAL = Math.round(DUR * FPS);
export type Place = "common" | "harbor" | "hold" | "office" | "rail" | "coach" | "station" | "street";
const DEF: [string, Place, () => number][] = [
  ["hook", "common", () => 0],                              // night, the crowd, the lights run up the giant tree
  ["crane", "common", () => at(0, "sends") - 0.1],          // day: the tree hangs from the crane over the snow
  ["thanks", "common", () => ls(1) - 0.35],                 // night: a child and her father look up, lights on their faces
  ["ship", "harbor", () => ls(2) - 0.45],                   // 1917: the harbour in the morning, black smoke
  ["burning", "harbor", () => at(2, "burning") - 0.1],      // the steamer on fire
  ["window", "street", () => ls(3) - 0.4],                  // a mother and two children behind the glass
  ["cargo", "hold", () => ls(4) - 0.4],                     // crates and barrels, burning drops from the hatch
  ["vince", "office", () => ls(5) - 0.5],                   // he turns from the window
  ["leaving", "office", () => at(6, "worked") - 0.3],       // coat, hat, the door
  ["halt", "office", () => ls(7) - 0.35],                   // he stops, hand on the door
  ["train", "rail", () => ls(8) - 0.35],                    // the passenger train in the snow
  ["people", "coach", () => at(8, "hundreds") - 0.35],      // inside: families, soldiers' parcels
  ["back", "office", () => ls(9) - 0.35],                   // back across the room
  ["tap", "office", () => at(9, "started") - 0.2],          // sits, the hand on the key
  ["key", "office", () => ls(10) - 0.35],                   // the key, close
  ["afire", "office", () => ls(11) - 0.4],                  // him, and the smoke in the window
  ["last", "office", () => ls(12) - 0.45],                  // his face
  ["bye", "office", () => ls(13) - 0.35],                   // the hand leaves the key
  ["was", "office", () => ls(14) - 0.35],                   // white
  ["blast", "harbor", () => ls(15) - 0.35],                 // from far away: the cloud
  ["ruins", "street", () => at(15, "and") - 0.1],           // dusk, snow, chimneys without houses
  ["stood", "rail", () => ls(16) - 0.35],                   // the train stands safe in the snow
  ["wires", "rail", () => ls(17) - 0.1],                    // the news runs along the wires
  ["boston", "station", () => ls(18) - 0.45],               // Boston, evening: the relief train
  ["nurses", "station", () => at(18, "full") - 0.1],        // doctors, nurses, crates
  ["blizzard", "rail", () => ls(19) - 0.35],                // headlamp in the snow
  ["dig", "rail", () => ls(20) - 0.35],                     // shovels
  ["there", "street", () => ls(21) - 0.35],                 // the doctors arrive in the ruined street
  ["rebuild", "street", () => ls(22) - 0.45],               // a year later: hammers on new beams
  ["first", "rail", () => ls(23) - 0.35],                   // 1918: the tree on a flat car
  ["second", "common", () => ls(24) - 0.45],                // 1971
  ["every", "common", () => ls(25) - 0.4],                  // every year
  ["crowd", "common", () => ls(26) - 0.4],                  // thousands of people, dark tree
  ["lights", "common", () => at(26, "watch") - 0.1],        // the lights go on
  ["desk", "office", () => ls(27) - 0.05],                  // the man at his desk, seen through the window. END
];
export type ShotDef = { id: number; name: string; a: number; b: number; place: Place };
const cut = (t: number) => Math.max(0, t - 0.1);
export const SHOTS: ShotDef[] = DEF.map(([name, place, t0], i) => ({ id: i + 1, name, place, a: i === 0 ? 0 : Math.round(cut(t0()) * FPS), b: i === DEF.length - 1 ? TOTAL : Math.round(cut(DEF[i + 1][2]()) * FPS) }));
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const shot = (n: string) => SHOTS.find((s) => s.name === n)!;
export const cue = (n: string, line: number, w: string) => at(line, w) - shot(n).a / FPS;
export const lineWords = (i: number) => WORDS.filter((w) => w.line === i);
