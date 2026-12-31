// The Great Papago Escape, Phoenix, Arizona, 23 December 1944, full 3D. Cues are narration words (words.json, from the one paid take).
import WJ from "./words.json";
export const FPS = 30;
export const HEADER = "THE GREAT PAPAGO ESCAPE";
export const CAP_RED: string[] = ["escaped", "prisoners", "nobody", "desert", "gave", "cold", "underwear", "accent", "punishment", "no"];
export const CAP_YEL: string[] = ["twentyfive", "christmas", "boat", "shovels", "volleyball", "three", "hundred", "seventyeight", "feet", "mexico", "raft", "river", "two", "cowboys", "month", "bread", "water"];
type W = { w: string; s: number; e: number; line: number };
export const WORDS = (WJ as unknown as { words: W[] }).words;
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
export const at = (line: number, w: string) => { const x = WORDS.find((o) => o.line >= line && norm(o.w) === norm(w)); if (!x) throw new Error(`cue ${line} ${w}`); return x.s; };
export const ls = (i: number) => WORDS.find((o) => o.line === i)!.s;
export const DUR = 73.6; export const TOTAL = Math.round(DUR * FPS);
export type Place = "wild" | "camp" | "tunnel" | "section" | "hall" | "cave" | "street" | "cell";
// [name, place, start]; the light named is the one the viewer can see
const DEF: [string, Place, () => number][] = [
  ["hook", "wild", () => 0],                            // three men walk a boat through the cactus. last sun
  ["desert", "wild", () => ls(1)],                      // from above: a boat on dry sand, no water anywhere. sun
  ["guards", "camp", () => ls(3)],                      // a guard kicks the ground: stone. sun
  ["asked", "camp", () => ls(4)],                       // two prisoners ask him, all innocence. sun
  ["court", "camp", () => at(4, "build")],              // raking and digging round a net. sun
  ["shovels", "camp", () => at(4, "they") - 0.1],       // shovels handed over the wire gate. sun
  ["dig", "tunnel", () => ls(5)],                       // the face of the tunnel: one man, one lamp. lamp
  ["spread", "camp", () => ls(6)],                      // a bucket of tunnel dirt goes on the court. sun
  ["nobody", "camp", () => ls(7) - 0.1],                // from the tower: the guard watches the game. sun
  ["section", "section", () => ls(8)],                  // the earth cut open: a string of lamps under the fence. lamps, moon
  ["feet", "tunnel", () => at(8, "hundred") - 0.15],    // along the tunnel, lamp after lamp. lamps
  ["party", "hall", () => ls(9)],                       // the barracks at Christmas, mugs up. lamps, tree
  ["loud", "camp", () => at(9, "threw") + 0.1],         // outside: windows blazing, a guard looks and walks on. windows, moon
  ["under", "tunnel", () => ls(10)],                    // hands and knees, one behind the other. lamps
  ["out", "wild", () => at(10, "twentyfive") - 0.1],    // a man comes up out of the ground among the bushes. moon
  ["plan", "hall", () => ls(11)],                       // three faces over a map. lamp
  ["map", "hall", () => ls(12)],                        // the big blue river, and a finger that follows it. lamp
  ["raft", "hall", () => ls(13)],                       // the raft folds up like a suitcase. lamp
  ["drag", "tunnel", () => at(13, "dragged") - 0.1],    // the bundle comes along the tunnel on a rope. lamps
  ["carry", "wild", () => ls(14)],                      // three men and a boat against the sky. first light
  ["river", "wild", () => ls(15)],                      // the river: sand, and a trickle you can step over. dawn
  ["cold", "wild", () => ls(16)],                       // men huddled under a cactus, breath in the air. dawn
  ["gaveup", "wild", () => at(16, "cold") - 0.2],       // hands up in the headlights. headlights
  ["walked", "wild", () => ls(17)],                     // three small men, a very big desert. sun
  ["wash", "wild", () => at(17, "until")],              // one of them, very seriously, washing his underwear. sun
  ["cowboys", "wild", () => at(17, "some") - 0.15],     // two hats against the sky look down at him. sun
  ["cave", "cave", () => ls(18)],                       // the leader and his small fire; days run across the wall. fire, day
  ["asks", "street", () => ls(19)],                     // Phoenix before sunrise: a man in a hat asks the way. street lamps
  ["accent", "street", () => at(19, "man") - 0.2],      // the broom stops. lamp
  ["bread", "cell", () => ls(20)],                      // a crust and a cup. barred light
  ["tally", "cell", () => ls(21)],                      // one scratch on the wall for every day. barred light. END
];
export type ShotDef = { id: number; name: string; a: number; b: number; place: Place };
const cut = (t: number) => Math.max(0, t - 0.1);
export const SHOTS: ShotDef[] = DEF.map(([name, place, t0], i) => ({ id: i + 1, name, place, a: i === 0 ? 0 : Math.round(cut(t0()) * FPS), b: i === DEF.length - 1 ? TOTAL : Math.round(cut(DEF[i + 1][2]()) * FPS) }));
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const shot = (n: string) => SHOTS.find((s) => s.name === n)!;
/** seconds inside a shot at which a word is spoken */
export const cue = (n: string, line: number, w: string) => at(line, w) - shot(n).a / FPS;
export const lineWords = (i: number, from = "", to = "") => { const L = WORDS.filter((w) => w.line === i); const k = from ? L.findIndex((w) => norm(w.w) === norm(from)) : 0, m = to ? L.findIndex((w) => norm(w.w) === norm(to)) : L.length; return L.slice(Math.max(0, k), m); };
