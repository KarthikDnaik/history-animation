// How NORAD began tracking Santa, full 3D. Cues are narration words (words.json, from the one paid take).
import WJ from "./words.json";
export const FPS = 30;
export const HEADER = "THE WRONG NUMBER THAT REACHED THE MILITARY";
export const CAP_RED: string[] = ["war", "santa", "cry"];
export const CAP_YEL: string[] = ["1955", "military", "cold", "colorado", "springs", "colonel", "harry", "shoup", "soviet", "bombers", "red", "phone", "december", "ho", "sears", "number", "airmen", "christmas", "eve", "glass", "map", "sleigh", "radio", "unidentified", "flying", "object", "historians", "misdialed", "real", "seventyone"];
type W = { w: string; s: number; e: number; line: number };
export const WORDS = (WJ as unknown as { words: W[] }).words;
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
export const at = (line: number, w: string) => { const x = WORDS.find((o) => o.line >= line && norm(o.w) === norm(w)); if (!x) throw new Error(`cue ${line} ${w}`); return x.s; };
export const ls = (i: number) => WORDS.find((o) => o.line === i)!.s;
export const DUR = 74.6; export const TOTAL = Math.round(DUR * FPS);
export type Place = "base" | "home" | "town" | "sky" | "today";
// [name, place, start]; the light named is the one the viewer can see
const DEF: [string, Place, () => number][] = [
  ["dial", "home", () => 0],                            // a small finger turns the dial. tree lights
  ["hope", "home", () => at(0, "a")],                   // the child with the receiver, big hopeful face. tree lights
  ["ring", "base", () => ls(1)],                        // SMASH: the red phone rings, light sweeps over it, a hand takes it. sweep lamp
  ["wide", "base", () => ls(2)],                        // the command centre, the glass map glowing. map
  ["jets", "sky", () => ls(3)],                         // two Sabres bank over snowy peaks. moon
  ["shoup", "base", () => at(3, "colonel")],            // the colonel through the glass map, tracks crossing his face. map
  ["radar", "base", () => at(3, "soviet")],             // sweep and blips. the scope itself
  ["desk", "base", () => ls(4)],                        // slow push over his desk to the red phone. desk lamp
  ["alone", "base", () => ls(5)],                       // the phone alone, everything else goes dark. one lamp
  ["rang", "base", () => ls(6)],                        // it rings; he turns, his hand takes the receiver. desk lamp
  ["listen", "base", () => ls(7)],                      // him listening, stern. desk lamp
  ["ask", "home", () => at(7, "Is") - 0.35],            // the child asks. tree lights
  ["joke", "base", () => ls(8)],                        // he frowns and turns to his men. desk lamp
  ["cry", "home", () => ls(9)],                         // the child's face falls. tree lights
  ["breath", "base", () => ls(10)],                     // his face softens; who is watching? desk lamp
  ["hoho", "base", () => at(10, "said")],               // low angle, chest out; the airmen turn and stare. desk lamp
  ["mother", "home", () => ls(11)],                     // the mother on the phone, newspaper in her hand. table lamp
  ["ad", "home", () => ls(12)],                         // the ad, a finger under the number. table lamp
  ["his", "base", () => ls(13)],                        // the same number on the card of the red phone. desk lamp
  ["calls", "base", () => ls(14)],                      // phones light up along the desks. scopes
  ["airmen", "base", () => ls(15)],                     // airmen answer as Santa, one laughs, one wears a paper hat. scopes
  ["eve", "town", () => ls(16)],                        // snow over the base on Christmas Eve. street lamps, windows
  ["crane", "base", () => ls(17)],                      // up the giant glass map. map
  ["drawn", "base", () => at(17, "someone")],           // the grease-pencil sleigh under the North Pole. map
  ["sorry", "base", () => ls(18)],                      // two airmen stand to attention, one holds a cloth. map
  ["look", "base", () => ls(19)],                       // the colonel looks; the sleigh lies over his face. map
  ["radio", "base", () => ls(20)],                      // he picks up the phone himself. desk lamp
  ["family", "home", () => ls(21)],                     // children lean in to a glowing radio. radio dial
  ["blip", "base", () => at(21, "flying")],             // a blip that is not a plane. the scope itself
  ["sleigh", "sky", () => at(21, "object") + 0.25],     // the sleigh crosses the moon, the Sabres slide in beside it. moon. HERO
  ["dates", "home", () => ls(23)],                      // two newspapers with two dates fall on a table. table lamp
  ["mis", "home", () => ls(24)],                        // an ordinary black phone, one small hand. table lamp
  ["wrong", "home", () => at(24, "a") - 0.1],           // one digit too far. table lamp
  ["wire", "base", () => ls(25)],                       // the teleprinter types the announcement. its own lamp
  ["track", "base", () => ls(26)],                      // every light on, the track runs south. map
  ["today", "today", () => ls(27)],                     // a modern dark room of screens, phones glowing. screens
  ["end", "base", () => at(27, "is") + 0.62],           // the red phone; it rings once more. sweep lamp. END
];
export type ShotDef = { id: number; name: string; a: number; b: number; place: Place };
const cut = (t: number) => Math.max(0, t - 0.1);
export const SHOTS: ShotDef[] = DEF.map(([name, place, t0], i) => ({ id: i + 1, name, place, a: i === 0 ? 0 : Math.round(cut(t0()) * FPS), b: i === DEF.length - 1 ? TOTAL : Math.round(cut(DEF[i + 1][2]()) * FPS) }));
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const shot = (n: string) => SHOTS.find((s) => s.name === n)!;
/** seconds inside a shot at which a word is spoken */
export const cue = (n: string, line: number, w: string) => at(line, w) - shot(n).a / FPS;
/** story time -> words of a line */
export const lineWords = (i: number, from = "") => { const L = WORDS.filter((w) => w.line === i); const k = from ? L.findIndex((w) => norm(w.w) === norm(from)) : 0; return L.slice(Math.max(0, k)); };
