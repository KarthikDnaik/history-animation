// The Red Ghost of Arizona, full 3D. Cues are narration words (words.json, from the one paid take).
// STORY LOOP: 0 S  1 S  2 H(edge)  3 S  4 S/Q  5 S  6 Q  7 H  8 R/Q  9 S  10 Q  11 H  12 R  13 Q  14 H  15 S  16 H  17 R  18 H  19 S  20 H  21 R  22 S  23 Q  24 R (the reopening)
import WJ from "./words.json";
export const FPS = 30;
export const HEADER = "THE CAMEL WITH A DEAD RIDER";
export const CAP_RED: string[] = ["dead", "ghost", "skull", "scarred"];
export const CAP_YEL: string[] = ["camel", "arizona", "1883", "hoofprints", "red", "hair", "two", "five", "seventy", "texas", "civil", "war", "ten", "years", "mizoo", "hastings", "rifle", "straps", "army", "newspaper"];
type W = { w: string; s: number; e: number; line: number };
export const WORDS = (WJ as unknown as { words: W[] }).words;
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
export const at = (line: number, w: string) => { const x = WORDS.find((o) => o.line >= line && norm(o.w) === norm(w)); if (!x) throw new Error(`cue ${line} ${w}`); return x.s; };
export const ls = (i: number) => WORDS.find((o) => o.line === i)!.s;
export const DUR = 78.6; export const TOTAL = Math.round(DUR * FPS);
export type Place = "plain" | "camp" | "creek" | "fort" | "port" | "ranch" | "desk";
// [name, place, start]; the light named is the one the viewer can see
const DEF: [string, Place, () => number][] = [
  ["hook", "plain", () => 0],                          // the camel runs at us, the rider slumped on its hump. low red sun
  ["across", "plain", () => at(0, "across")],          // the same pair tiny against the sun and the buttes. red sun
  ["ghost", "plain", () => ls(1)],                     // it walks out of its own dust. violet dusk
  ["story", "camp", () => ls(2)],                      // men at a fire, one tells it. fire
  ["woman", "creek", () => ls(3)],                     // she walks to the willows with a bucket. morning sun
  ["never", "creek", () => at(3, "never") - 0.15],     // the bucket on its side; huge legs pass behind. morning sun
  ["prints", "creek", () => ls(4)],                    // along the split prints in the mud. morning sun
  ["hair", "creek", () => at(4, "long") - 0.25],       // long red hair on a willow twig. back sun
  ["tent", "camp", () => ls(5)],                       // the lit tent, and what comes out of the dark. lantern + moon
  ["under", "camp", () => at(5, "two") - 0.12],        // two men fight the canvas. lantern under cloth
  ["rancher", "plain", () => ls(6)],                   // the rancher shades his eyes. gold sun
  ["camel", "plain", () => ls(7)],                     // its head, clear as day. gold sun
  ["hump", "plain", () => ls(8)],                      // from the neck back to the hump: a man. gold sun
  ["shaped", "plain", () => at(8, "something")],       // the tied hand and the slumped back. gold sun
  ["five", "plain", () => ls(9)],                      // five rifles in a line. morning sun, muzzle flashes
  ["missed", "plain", () => at(9, "and")],             // over their shoulders: dust spurts round it. morning sun
  ["fell", "plain", () => ls(10)],                     // something comes loose. morning sun
  ["drop", "plain", () => at(10, "off")],              // it lands and rolls. morning sun
  ["skull", "plain", () => ls(11)],                    // the skull, and boots that stop. morning sun
  ["kept", "plain", () => ls(12)],                     // the camel runs on into the sun, its rider headless. red sun
  ["why", "plain", () => ls(13)],                      // the camel looks at us and chews. noon sun
  ["army", "fort", () => ls(14)],                      // the flag, the officer, the camel. sun
  ["ship", "port", () => ls(15)],                      // camels come down the pier from the ship. sun
  ["haul", "fort", () => at(15, "haul") - 0.25],       // loaded camels in a line. gold sun
  ["war", "fort", () => ls(16)],                       // the soldiers march away. storm light
  ["wander", "fort", () => at(16, "and")],             // the gate is open, the camels walk out. low sun
  ["ten", "plain", () => ls(17)],                      // years pass over one camel. the sun itself
  ["window", "ranch", () => at(17, "rancher")],        // Hastings at his window. morning sun
  ["veg", "ranch", () => ls(18)],                      // through the window: his garden, being eaten. morning sun
  ["rifle", "ranch", () => ls(19)],                    // the hand on the rifle. window light
  ["shot", "ranch", () => 63.18],                      // the barrel over the sill; one shot. sun + flash
  ["gone", "ranch", () => ls(20)],                     // the hump, empty. morning sun
  ["straps", "ranch", () => ls(21)],                   // along the rawhide. raking sun
  ["scar", "ranch", () => at(21, "so")],               // his hand on the strap. raking sun
  ["hide", "ranch", () => at(21, "scarred") - 0.05],     // the bare healed tracks beside the straps. raking sun
  ["paper", "desk", () => ls(22)],                     // one newspaper under a lamp. lamp
  ["who", "plain", () => ls(23)],                      // the rider, close, hat over the face. moon
  ["tied", "plain", () => ls(24)],                     // a man with rawhide in his hand watches them go. red dusk. END
];
export type ShotDef = { id: number; name: string; a: number; b: number; place: Place };
const cut = (t: number) => Math.max(0, t - 0.1);
export const SHOTS: ShotDef[] = DEF.map(([name, place, t0], i) => ({ id: i + 1, name, place, a: i === 0 ? 0 : Math.round(cut(t0()) * FPS), b: i === DEF.length - 1 ? TOTAL : Math.round(cut(DEF[i + 1][2]()) * FPS) }));
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const shot = (n: string) => SHOTS.find((s) => s.name === n)!;
/** seconds inside a shot at which a word is spoken */
export const cue = (n: string, line: number, w: string) => at(line, w) - shot(n).a / FPS;
