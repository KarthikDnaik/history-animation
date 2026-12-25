// The men who stole Saint Nicholas, full 3D. Cues are narration words (words.json, from the one paid take).
import WJ from "./words.json";
export const FPS = 30;
export const HEADER = "THE REAL STORY OF SANTA CLAUS";
export const CAP_RED: string[] = ["stole", "bones", "armed", "tied", "smashed", "thieves", "broken", "dead", "steal"];
export const CAP_YEL: string[] = ["santa", "claus", "three", "turkey", "forty-seven", "tomb", "saint", "nicholas", "monks", "liquid", "heaven", "gold", "bishop", "seven", "hundred", "night", "daughters", "again", "secret", "dark", "sinterklaas", "york", "bari", "italy", "venice", "nine", "scientist", "same", "seventies", "both"];
type W = { w: string; s: number; e: number; line: number };
export const WORDS = (WJ as unknown as { words: W[] }).words;
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
export const at = (line: number, w: string) => { const x = WORDS.find((o) => o.line >= line && norm(o.w) === norm(w)); if (!x) throw new Error(`cue ${line} ${w}`); return x.s; };
export const ls = (i: number) => WORDS.find((o) => o.line === i)!.s;
export const DUR = 79.4; export const TOTAL = Math.round(DUR * FPS);
export type Place = "church" | "harbor" | "map" | "street" | "dutch" | "york" | "bari" | "venice" | "lab";
// [name, place, start]; the light named is the one the viewer can see
const DEF: [string, Place, () => number][] = [
  ["hook", "harbor", () => 0],                                // four men run up the beach with a bundle in a cloth, torches, ships behind. torches
  ["face", "church", () => at(0, "the")],                     // Nicholas himself: white beard, red robe, gold behind him; he looks up at us. candles
  ["bones", "church", () => ls(1)],                           // the skull under clear liquid, light sliding over it. a lamp
  ["ships", "harbor", () => ls(2)],                           // three ships glide in over the moon's path. moon
  ["turkey", "map", () => at(2, "in")],                // a parchment map by candlelight: the line runs from Bari to Myra. candle
  ["ashore", "harbor", () => ls(3)],                          // out of the boats, up the beach, a long line of torches. torches
  ["nave", "church", () => at(3, "and")],                     // they walk in under the gold apse. hanging lamps
  ["ask", "church", () => at(3, "tomb")],                     // the captain's face, torch beside it. torch
  ["why", "church", () => ls(4)],                             // the old monk, lamp in his hand, does not like it. oil lamp
  ["glance", "church", () => at(4, "why") + 0.42],            // the sailors look at each other. torch
  ["tied", "church", () => ls(5)],                            // three monks back to back round a column, in rope. lamp on the floor
  ["swing", "church", () => at(5, "and")],                    // hammer up over the tomb. torch behind
  ["smash", "church", () => at(5, "smashed") + 0.30],         // the lid breaks, dust. torch
  ["inside", "church", () => ls(6)],                          // over the broken edge, the glow on their faces. light from the tomb
  ["liquid", "church", () => at(6, "a")],                     // the bones in the clear liquid. light in the liquid
  ["smell", "church", () => ls(7)],                           // the big sailor breathes in; his face goes soft. light from the tomb
  ["heaven", "church", () => at(7, "like") - 0.12],           // all of them, eyes shut, motes of gold. light from the tomb
  ["run", "harbor", () => ls(8)],                             // down to the ships with the bundle. torches, moon
  ["wept", "harbor", () => at(8, "while")],                   // the town on the shore, the ships going. lanterns
  ["steal", "harbor", () => ls(9)],                           // on board: the captain looks at the bundle. ship's lantern
  ["dead", "church", () => at(9, "who")],                     // the painted saint on the wall; cracks close, the colours come back. one candle, then many
  ["night", "street", () => ls(10)],                          // a hooded man in a dark lane, from behind. moon
  ["father", "street", () => ls(11)],                         // the poor father and three daughters by a dying fire. fire
  ["nothing", "street", () => at(11, "and")],                 // the empty purse turned out in his hand. fire
  ["threw", "street", () => ls(12)],                          // Nicholas at the window, the bag leaves his hand. window light
  ["gold", "street", () => at(12, "gold") - 0.15],            // the bag lands, coins roll. fire
  ["back", "street", () => ls(13)],                           // another night, rain; the arm goes up again. window light
  ["again", "street", () => at(13, "did")],                   // the second bag in the air, the sisters turn. fire
  ["third", "street", () => ls(14)],                          // the third bag drops on the coins. fire
  ["dark", "street", () => ls(15)],                           // his face in the hood, half lit. moon, window
  ["secret", "street", () => ls(16)],                         // the father at the open window: the lane is empty, a hem goes round the corner. moon
  ["sint", "dutch", () => ls(17)],                            // Sinterklaas walks along a frozen canal, lit gables. street lanterns
  ["york", "york", () => ls(18)],                             // same walk, same face, now in New York, red suit and sack. gas lamps
  ["santa", "york", () => at(18, "became") + 0.10],           // he stops under the lamp and looks at us, a smile. gas lamp
  ["home", "map", () => ls(19)],                              // the map again: the ship runs home, its red line back to Bari. candle
  ["bari", "bari", () => at(19, "to")],                       // carried through the crowd to the white church. sun
  ["hurry", "church", () => ls(20)],                          // the broken tomb: small pieces still lie in the liquid. a torch burning out
  ["pieces", "church", () => at(20, "and")],                  // Venetians lift them out, one by one, into a casket. lantern
  ["lab", "lab", () => ls(21)],                               // 1990s laboratory, two trays under the lamp. desk lamp
  ["compare", "lab", () => at(21, "compared")],               // caliper on a bone; the other tray slides in. desk lamp
  ["same", "lab", () => ls(22)],                              // the fragment goes home into the gap. desk lamp
  ["seventy", "lab", () => ls(23)],                           // the clay head on its stand, turning. desk lamp
  ["nose", "church", () => at(23, "with")],                   // the living face, the crooked nose. candles
  ["both", "bari", () => ls(24)],                             // the church in Bari, a light in the door. evening
  ["keep", "venice", () => at(24, "are")],                    // the lagoon, a gondola, the church of Venice. dusk. END
];
export type ShotDef = { id: number; name: string; a: number; b: number; place: Place };
const cut = (t: number) => Math.max(0, t - 0.1);
export const SHOTS: ShotDef[] = DEF.map(([name, place, t0], i) => ({ id: i + 1, name, place, a: i === 0 ? 0 : Math.round(cut(t0()) * FPS), b: i === DEF.length - 1 ? TOTAL : Math.round(cut(DEF[i + 1][2]()) * FPS) }));
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const shot = (n: string) => SHOTS.find((s) => s.name === n)!;
/** seconds inside a shot at which a word is spoken */
export const cue = (n: string, line: number, w: string) => at(line, w) - shot(n).a / FPS;
export const lineWords = (i: number, from = "", to = "") => { const L = WORDS.filter((w) => w.line === i); const k = from ? L.findIndex((w) => norm(w.w) === norm(from)) : 0, m = to ? L.findIndex((w) => norm(w.w) === norm(to)) : L.length; return L.slice(Math.max(0, k), m); };
