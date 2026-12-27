// The Santa Claus bank robbery, Cisco, Texas, 23 December 1927, full 3D. Cues are narration words (words.json, from the one paid take).
import WJ from "./words.json";
export const FPS = 30;
export const HEADER = "THE SANTA CLAUS BANK ROBBERY";
export const CAP_RED: string[] = ["robbed", "beard", "guns", "hands", "dead", "robber", "shot", "empty", "wounded", "panic", "hunted", "never", "steal", "beaten"];
export const CAP_YEL: string[] = ["santa", "claus", "bank", "presents", "marshall", "ratliff", "three", "sack", "cash", "police", "cisco", "texas", "five", "thousand", "dollars", "oldsmobile", "money", "fourteen", "keys", "twelve", "hundred", "air", "two", "policemen", "christmas", "boy"];
type W = { w: string; s: number; e: number; line: number };
export const WORDS = (WJ as unknown as { words: W[] }).words;
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
export const at = (line: number, w: string) => { const x = WORDS.find((o) => o.line >= line && norm(o.w) === norm(w)); if (!x) throw new Error(`cue ${line} ${w}`); return x.s; };
export const ls = (i: number) => WORDS.find((o) => o.line === i)!.s;
export const DUR = 69.9; export const TOTAL = Math.round(DUR * FPS);
export type Place = "bank" | "street" | "alley" | "dash" | "road" | "hunt" | "desk";
// [name, place, start]; the light named is the one the viewer can see
const DEF: [string, Place, () => number][] = [
  ["hook", "bank", () => 0],                              // Santa at the teller's window: pistol up, sack open, the teller's hands in the air. window sun
  ["robbed", "bank", () => at(0, "and")],                 // down on the marble: bundles of bills go into the sack. sun, banker's lamp
  ["follow", "street", () => ls(1)],                      // a sunny main street, garlands; Santa comes toward us with children round him. sun
  ["presents", "street", () => at(1, "asking") - 0.15],   // a small boy pulls at the red sleeve; the eyes over the beard look away. sun
  ["beard", "street", () => ls(2)],                       // by the bank door: he hooks a finger in the beard and pulls it down: a young man. sun
  ["three", "bank", () => ls(3)],                         // the doors swing open, three men with guns against the light. sun in the door
  ["hands", "bank", () => ls(4)],                         // the pistol, the shout; every hand in the room goes up. sun
  ["sack", "bank", () => ls(5)],                          // out of the red coat comes a folded sack, one shake and it is open. sun
  ["cash", "bank", () => at(5, "and")],                   // from inside the vault shelf: his arm sweeps the money off. vault lamp
  ["grab", "bank", () => ls(6)],                          // the mother pulls her girl close behind the pillar. sun
  ["slip", "bank", () => at(6, "slipped")],               // the back door: a blade of daylight, two figures go through it. day
  ["ran", "alley", () => at(6, "and")],                   // down the alley, coat flying, the girl by the hand. sun
  ["half", "street", () => ls(7)],                        // men run out of every shop toward the bank. sun
  ["own", "street", () => at(7, "came")],                 // three of them behind a parked car, rifles coming up. sun
  ["poster", "street", () => ls(8)],                      // men read a bill on the brick wall. sun
  ["dead", "street", () => at(8, "for") - 0.1],           // the bill fills the frame: DEAD. raking sun
  ["shot", "alley", () => ls(9)],                         // the gang backs out of the door, firing; brick dust, smoke. muzzle flash, sun
  ["car", "alley", () => at(9, "to") - 0.1],              // into the blue car; it tears out of the alley. sun
  ["noticed", "dash", () => ls(10)],                      // the driver and Santa look down at the board. sun through the windscreen
  ["empty", "dash", () => at(10, "tank")],                // the needle lies on E. sun
  ["family", "road", () => ls(11)],                       // a red new car stops in the dust, men in the road. low sun
  ["across", "road", () => at(11, "and")],                // back and forth between two cars with their arms full. low sun
  ["rifles", "road", () => ls(12)],                       // guns land on the leather seat. sun through the window
  ["wounded", "road", () => ls(13)],                      // two men carry a third to the back seat. low sun
  ["money", "road", () => ls(14)],                        // the sack drops on the seat. sun through the window
  ["fourteen", "road", () => ls(15)],                     // the driver: a boy under a cap; a small cold look. low sun
  ["keys", "road", () => at(15, "and")],                  // behind his back a fist closes round the keys as he walks off. low sun
  ["runback", "road", () => ls(16)],                      // they spill out of the new car and run. low sun
  ["left", "road", () => ls(17)],                         // from the back seat: the sack stays, the old car leaves. sun through the window
  ["twelve", "road", () => ls(18)],                       // the open sack: bundle on bundle. sun through the window
  ["hunt", "hunt", () => ls(19)],                         // a long line of men with lanterns through the brush at dusk. lanterns, last sky
  ["air", "hunt", () => at(19, "even")],                  // over the biplane's wing: the line of lights below. last sun
  ["caps", "desk", () => ls(20)],                         // two police caps, two badges, a lamp. lamp
  ["dressed", "hunt", () => ls(21) + 0.35],               // Santa in the brush, torn and cold; the lanterns find him. lantern
  ["boy", "road", () => at(21, "beaten")],                // the boy throws the keys up, catches them, smiles. sunset. END
];
export type ShotDef = { id: number; name: string; a: number; b: number; place: Place };
const cut = (t: number) => Math.max(0, t - 0.1);
export const SHOTS: ShotDef[] = DEF.map(([name, place, t0], i) => ({ id: i + 1, name, place, a: i === 0 ? 0 : Math.round(cut(t0()) * FPS), b: i === DEF.length - 1 ? TOTAL : Math.round(cut(DEF[i + 1][2]()) * FPS) }));
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const shot = (n: string) => SHOTS.find((s) => s.name === n)!;
/** seconds inside a shot at which a word is spoken */
export const cue = (n: string, line: number, w: string) => at(line, w) - shot(n).a / FPS;
export const lineWords = (i: number, from = "", to = "") => { const L = WORDS.filter((w) => w.line === i); const k = from ? L.findIndex((w) => norm(w.w) === norm(from)) : 0, m = to ? L.findIndex((w) => norm(w.w) === norm(to)) : L.length; return L.slice(Math.max(0, k), m); };
