// The reindeer that served on a submarine, full 3D. Cues are narration words (words.json, from the one paid take).
import WJ from "./words.json";
export const FPS = 30;
export const HEADER = "THE REINDEER ON A WW2 SUBMARINE";
export const CAP_RED: string[] = ["war", "joke", "dived", "fat", "dive"];
export const CAP_YEL: string[] = ["reindeer", "1941", "gift", "british", "captain", "soviet", "admiral", "pram", "moss", "torpedo", "hatch", "fifty", "one", "six", "weeks", "pollyanna", "cabin", "condensed", "milk", "navigation", "chart", "zoo", "siren"];
type W = { w: string; s: number; e: number; line: number };
export const WORDS = (WJ as unknown as { words: W[] }).words;
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
export const at = (line: number, w: string) => { const x = WORDS.find((o) => o.line >= line && norm(o.w) === norm(w)); if (!x) throw new Error(`cue ${line} ${w}`); return x.s; };
export const ls = (i: number) => WORDS.find((o) => o.line === i)!.s;
export const DUR = 72.8; export const TOTAL = Math.round(DUR * FPS);
export type Place = "sea" | "boat" | "quay" | "street" | "under" | "dock" | "zoo";
// [name, place, start]; the light named is the one the viewer can see
const DEF: [string, Place, () => number][] = [
  ["hook", "sea", () => 0],                              // the boat drives through a swell, a reindeer stands on the bridge. low sun behind cloud
  ["live", "sea", () => at(0, "a") + 1.56],              // close: her face over the bridge rail between two lookouts. low sun
  ["board", "boat", () => at(0, "on")],                  // below: she walks down the passage, men lean out of their bunks. caged lamps
  ["gift", "quay", () => ls(1)],                         // she stands in the snow under a lamp, looking at us. quay lamp
  ["harbour", "quay", () => ls(2)],                      // 1941: the harbour, the boat alongside, snow falling. dusk, warm windows
  ["told", "quay", () => at(2, "a")],                    // the captain and the admiral under the lamp. quay lamp
  ["pram", "street", () => at(2, "his")],                // his wife leans into the pram, snow over the wheels. street lamp
  ["wheel", "street", () => at(2, "through") - 0.35],    // the wheel stuck in the snow. street lamp
  ["need", "quay", () => ls(3)],                         // the admiral, serious. quay lamp
  ["isa", "quay", () => at(3, "is")],                    // closer. quay lamp
  ["joke", "quay", () => ls(4)],                         // the captain laughs. quay lamp
  ["deadpan", "quay", () => at(4, "a")],                 // the admiral does not. quay lamp
  ["arrive", "quay", () => ls(5)],                       // led through the snow to the boat. lamp behind her
  ["moss", "quay", () => at(5, "with")],                 // the barrel of moss, her muzzle in it. quay lamp
  ["ally", "quay", () => ls(6)],                         // captain and reindeer eye to eye, the admiral proud. quay lamp
  ["squeeze", "quay", () => ls(7)],                      // four men push her down the hatch. light out of the hatch
  ["below", "boat", () => at(7, "through") + 0.05],      // from inside: she comes down through the ring. cold daylight in the hatch
  ["dived", "sea", () => at(7, "and")],                  // the boat goes under. low sun
  ["fifty", "boat", () => ls(8)],                        // the crew, shoulder to shoulder. caged lamps
  ["one", "boat", () => at(8, "one")],                   // and between them her face. caged lamps
  ["patrol", "under", () => at(8, "six")],               // the boat in the deep. light from the surface
  ["named", "boat", () => ls(9)],                        // chalk on the bulkhead: POLLYANNA. caged lamp
  ["refuse", "boat", () => ls(10)],                      // a bed of straw between the torpedoes; she turns her head away. torpedo-room lamps
  ["leave", "boat", () => at(10, "torpedo")],            // and walks out. passage lamp
  ["cabin", "boat", () => ls(11)],                       // the captain draws his curtain: she is lying by his bunk. cabin lamp
  ["surface", "sea", () => ls(12)],                      // the boat breaks the surface. low sun
  ["push", "boat", () => at(12, "she")],                 // she shoves past the men to the ladder. daylight from the hatch
  ["air", "sea", () => at(12, "for")],                   // on the bridge, nose up, breath steaming. low sun
  ["ranout", "boat", () => ls(13)],                      // the empty barrel. one lamp
  ["left", "boat", () => ls(14)],                        // she eats from their plates. mess lamp
  ["milk", "boat", () => at(14, "fell")],                // the tin and the tongue. mess lamp
  ["chart", "boat", () => at(14, "and")],                // the chart goes in. chart lamp
  ["war", "under", () => ls(15)],                        // charges burst round the boat. the blasts
  ["scope", "boat", () => at(15, "a")],                 // red light, captain at the periscope, she chews on. red lamps
  ["home", "dock", () => ls(16)],                        // home in the morning, cranes and gulls. sunrise
  ["problem", "boat", () => at(16, "there")],            // from above, down the hatch: she looks up. daylight down the shaft
  ["fat", "boat", () => ls(17)],                         // side on: her belly and the ring. daylight down the shaft
  ["tie", "boat", () => ls(18)],                         // rope round her. daylight down the shaft
  ["haul", "dock", () => at(18, "and")],                 // up through the hatch on the tackle. sunrise
  ["zoo", "zoo", () => ls(19)],                          // the paddock, children at the fence. winter sun
  ["story", "zoo", () => ls(20)],                        // she grazes at dusk. low sun
  ["siren", "zoo", () => at(20, "whenever") + 0.2],      // the siren on its pole; her head comes up. low sun
  ["lower", "zoo", () => at(20, "she", ) + 1.42],        // she lowers her head. low sun
  ["asif", "boat", () => ls(21)],                        // the same head, the deck tilting under her. red lamps
  ["end", "sea", () => at(21, "about") - 0.05],          // the boat slips under. last light. END
];
export type ShotDef = { id: number; name: string; a: number; b: number; place: Place };
const cut = (t: number) => Math.max(0, t - 0.1);
export const SHOTS: ShotDef[] = DEF.map(([name, place, t0], i) => ({ id: i + 1, name, place, a: i === 0 ? 0 : Math.round(cut(t0()) * FPS), b: i === DEF.length - 1 ? TOTAL : Math.round(cut(DEF[i + 1][2]()) * FPS) }));
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const shot = (n: string) => SHOTS.find((s) => s.name === n)!;
/** seconds inside a shot at which a word is spoken */
export const cue = (n: string, line: number, w: string) => at(line, w) - shot(n).a / FPS;
export const lineWords = (i: number, from = "", to = "") => { const L = WORDS.filter((w) => w.line === i); const k = from ? L.findIndex((w) => norm(w.w) === norm(from)) : 0, m = to ? L.findIndex((w) => norm(w.w) === norm(to)) : L.length; return L.slice(Math.max(0, k), m); };
