// The donkey of Gallipoli, 25 April to 19 May 1915, full 3D. Cues are narration words (words.json, from the one take).
import WJ from "./words.json";
export const FPS = 30;
export const HEADER = "THE DONKEY THAT WALKED INTO GUNFIRE";
export const CAP_RED: string[] = ["sniper", "fire", "wounded", "bullets", "shells", "shot", "doubt", "machine", "gun", "gallipoli", "never", "somebody"];
export const CAP_YEL: string[] = ["donkey", "whistled", "water", "mules", "three", "hundred", "john", "simpson", "twenty", "two", "four", "england", "australian", "nineteen", "ninety", "seven", "medal", "bravery"];
type W = { w: string; s: number; e: number; line: number };
export const WORDS = (WJ as unknown as { words: W[] }).words;
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
export const at = (line: number, w: string) => { const x = WORDS.find((o) => o.line >= line && norm(o.w) === norm(w)); if (!x) throw new Error(`cue ${line} ${w}`); return x.s; };
export const ls = (i: number) => WORDS.find((o) => o.line === i)!.s; export const le = (i: number) => WORDS.filter((o) => o.line === i).at(-1)!.e;
export const DUR = 72.8; export const TOTAL = Math.round(DUR * FPS);
export type Place = "valley" | "cove" | "desk";
// [name, place, start]; story loop label S/Q/H/R; the light named is the one the viewer can see
const DEF: [string, Place, () => number][] = [
  ["hook", "valley", () => 0],                              // S the donkey walks straight at us, bullets smacking the track. sun
  ["sniper", "valley", () => at(0, "sniper")],              // S over the rifle, down into the gully: a very small donkey. sun, flash
  ["back", "valley", () => ls(1)],                          // S it comes back out, a man on its back, Simpson holding him. low sun
  ["rider", "valley", () => at(1, "with") - 0.05],          // S the man on its back: bandages, both hands in the mane. sun
  ["hooves", "valley", () => ls(2)],                        // Q hooves, and bullets in the dust between them. sun
  ["keep", "valley", () => at(2, "it") - 0.05],             // H one ear turns. It walks on. sun
  ["shells", "valley", () => ls(3) - 0.1],                  // S shrapnel bursts over the whole gully. bursts, sun
  ["whistle", "valley", () => at(3, "and") - 0.1],          // H the man beside it, whistling. sun
  ["landed", "cove", () => ls(4) - 0.1],                    // R the beach: the donkey comes ashore under two tins of water. morning sun
  ["loaded", "valley", () => at(4, "he") - 0.1],            // H the tins are on the ground, a man sits where they were. sun
  ["worked", "valley", () => ls(5) - 0.05],                 // S an officer watches it go by, and lets it. sun
  ["leave", "valley", () => at(5, "leave") - 0.3],          // S he walks out of his own camp, his donkey behind him. low sun
  ["mules", "valley", () => at(5, "and") - 0.1],            // H a fire, a tea mug, and mules. fire
  ["day", "valley", () => ls(6) - 0.1],                     // S the gully by day, two small figures going up. sun
  ["night", "valley", () => at(6, "most") - 0.05],         // S the same gully, moon and a lantern. moon, lantern
  ["down", "valley", () => at(6, "came") - 0.1],            // H coming down again, one more man. first light
  ["tally", "valley", () => ls(7) - 0.15],                  // S chalk on a crate lid: 300. sun
  ["doubt", "valley", () => at(7, "historians") - 0.1],     // H a question mark. sun
  ["bullets", "valley", () => at(7, "but") - 0.1],          // R a water tin full of holes. sun
  ["name", "valley", () => ls(8) - 0.1],                    // S John Simpson, and the donkey behind his shoulder. low sun
  ["map", "desk", () => at(8, "he") - 0.1],                 // Q a paper boat sets off from Australia for England. lamp
  ["gallipoli", "cove", () => at(9, "gallipoli") + 0.32],    // H the cliffs. hard sun, shell smoke
  ["days", "valley", () => ls(10) - 0.15],                  // S one more morning, going up. first light
  ["mg", "valley", () => at(10, "a") - 0.4],               // H the machine gun on the ridge. flash
  ["alone", "valley", () => at(10, "found") - 0.02],        // H the donkey alone on the track, its rope on the ground, a cap. low sun
  ["photo", "desk", () => ls(11) - 0.1],                    // R the famous photograph: another man, another donkey. lamp
  ["cross", "cove", () => ls(12) - 0.1],                    // S a wooden cross by the sea. last light
  ["empty", "desk", () => at(12, "never") - 0.1],           // H a medal case with nothing in it. lamp
  ["case", "desk", () => ls(13) - 0.1],                     // R another case, years later; the lid opens. window
  ["medal", "desk", () => at(13, "a") - 0.1],               // Q a bronze cross on a purple ribbon. window
  ["donkey", "valley", () => ls(14) - 0.12],                // H it hangs round the donkey's neck. gold sun. END
];
export type ShotDef = { id: number; name: string; a: number; b: number; place: Place };
const cut = (t: number) => Math.max(0, t - 0.1);
export const SHOTS: ShotDef[] = DEF.map(([name, place, t0], i) => ({ id: i + 1, name, place, a: i === 0 ? 0 : Math.round(cut(t0()) * FPS), b: i === DEF.length - 1 ? TOTAL : Math.round(cut(DEF[i + 1][2]()) * FPS) }));
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const shot = (n: string) => SHOTS.find((s) => s.name === n)!;
/** seconds inside a shot at which a word is spoken */
export const cue = (n: string, line: number, w: string) => at(line, w) - shot(n).a / FPS;
export const lineWords = (i: number, from = "", to = "") => { const L = WORDS.filter((w) => w.line === i); const k = from ? L.findIndex((w) => norm(w.w) === norm(from)) : 0, m = to ? L.findIndex((w) => norm(w.w) === norm(to)) : L.length; return L.slice(Math.max(0, k), m); };
