// Winnipeg the bear, full 3D. Timeline cues are narration words (words.json, from the one paid voice take).
// STORY LOOP per line: 0 S/H  1 S  2-4 S  5 S  6-7 S(name)  8 Q  9 H  10 R/Q  11-12 S  13 S  14 Q  15-16 R  17 H  18-19 R (the reopening)
import WJ from "./words.json";
export const FPS = 30;
export const HEADER = "THIS SOLDIER TOOK A BEAR TO WAR";
export const CAP_RED: string[] = ["war", "bear", "trenches"];
export const CAP_YEL: string[] = ["twenty", "dollars", "trapper", "mascot", "winnie", "pooh", "london", "zoo", "four", "years", "teddy", "robin", "france", "canada", "harry", "winnipeg", "christopher"];
type W = { w: string; s: number; e: number; line: number };
export const WORDS = (WJ as unknown as { words: W[] }).words;
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
export const at = (line: number, w: string) => { const x = WORDS.find((o) => o.line >= line && norm(o.w) === norm(w)); if (!x) throw new Error(`cue ${line} ${w}`); return x.s; };
export const ls = (i: number) => WORDS.find((o) => o.line === i)!.s;
export const TOTAL = Math.round((WJ as unknown as { duration: number }).duration * FPS);
export type Place = "station" | "tent" | "camp" | "front" | "zoo" | "nursery";
// [name, place, start]; every shot names the one light the viewer can see
const DEF: [string, Place, () => number][] = [
  ["hook", "station", () => 0],                       // cub trots at us on a rope, the officer behind her. light: low morning sun
  ["train", "station", () => at(0, "his")],           // officer and cub from the side, passing the troop train. sun + steam
  ["money", "station", () => ls(1)],                  // the notes change hands, the cub looks up. sun
  ["stop", "station", () => at(1, "at")],             // wide: the stop in the spruce forest. sun
  ["cot", "tent", () => ls(2)],                       // night in the tent, cub asleep under the cot. lantern
  ["pole", "tent", () => ls(3)],                      // day in the tent, cub up the pole. sun through canvas
  ["puppy", "camp", () => ls(4)],                     // tracking: she trots at his heels. low sun
  ["mascot", "camp", () => ls(5)],                    // the soldiers clap round her, she rises on her hind legs. sun
  ["harry", "camp", () => ls(6)],                     // Harry close. sun
  ["sign", "camp", () => at(6, "so")],                // the painted name board, her head beside it. sun
  ["winnie", "camp", () => ls(7)],                    // close on her face. sun
  ["front", "front", () => ls(8)],                    // men march along a ridge under gun flashes. shell light
  ["noplace", "camp", () => ls(9)],                   // dusk: she sits alone and watches them leave. dusk sun
  ["zoo", "zoo", () => ls(10)],                       // Dec 1914: he leads her through the zoo gate. winter sun
  ["promise", "zoo", () => at(10, "promised")],       // he crouches and strokes her head
  ["months", "zoo", () => ls(11)],                    // alone on her rock in falling snow, looking at the gate
  ["years", "zoo", () => ls(12)],                     // four years pass over her: seasons, and she grows
  ["gentle", "zoo", () => ls(13)],                    // a girl feeds her from the hand. summer sun
  ["ride", "zoo", () => at(13, "that")],              // a child rides on her back. summer sun
  ["home", "zoo", () => ls(14)],                      // 1919: Harry back at the wall, she looks up. autumn sun
  ["london", "zoo", () => ls(15)],                    // the crowd at her wall
  ["stay", "zoo", () => ls(16)],                      // he walks away through the gate, she watches
  ["boy", "zoo", () => ls(17)],                       // one small boy and the big bear, nose to nose. sun
  ["teddy", "nursery", () => at(17, "he")],           // the nursery: the boy and his teddy. lamp
  ["robin", "nursery", () => ls(18)],                 // the boy, close. lamp
  ["pooh", "nursery", () => ls(19)],                  // the teddy alone; the shadow on the wall is a real bear. lamp. END
];
export type ShotDef = { id: number; name: string; a: number; b: number; place: Place };
const cut = (t: number) => Math.max(0, t - 0.1);
export const SHOTS: ShotDef[] = DEF.map(([name, place, t0], i) => ({ id: i + 1, name, place, a: i === 0 ? 0 : Math.round(cut(t0()) * FPS), b: i === DEF.length - 1 ? TOTAL : Math.round(cut(DEF[i + 1][2]()) * FPS) }));
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const shot = (n: string) => SHOTS.find((s) => s.name === n)!;
