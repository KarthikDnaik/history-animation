// The UFO in a red suit: Gemini 6 and the first music in space, full 3D. Cues are narration words (words.json, from the one paid take, shortened by the main session).
import WJ from "./words.json";
export const FPS = 30;
export const HEADER = "THE UFO IN A RED SUIT";
export const CAP_RED: string[] = ["ufo", "red", "tense", "jingle", "bells"];
export const CAP_YEL: string[] = ["astronauts", "wally", "schirra", "tom", "stafford", "earth", "houston", "north", "south", "harmonica", "signal", "silence", "weeks", "nobody", "first", "smithsonian", "played"];
type W = { w: string; s: number; e: number; line: number };
export const WORDS = (WJ as unknown as { words: W[] }).words;
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
export const at = (line: number, w: string) => { const x = WORDS.find((o) => o.line >= line && norm(o.w) === norm(w)); if (!x) throw new Error(`cue ${line} ${w}`); return x.s; };
export const ls = (i: number) => WORDS.find((o) => o.line === i)!.s;
export const DUR = 64.6; export const TOTAL = Math.round(DUR * FPS);
export type Place = "cabin" | "orbit" | "mocr" | "prep" | "sea" | "museum";
// [name, place, start]; the light named is the one the viewer can see
const DEF: [string, Place, () => number][] = [
  ["hook", "orbit", () => 0],                              // the sleigh sweeps past the spacecraft in full sun over the Earth: first frame = the strange thing. sun
  ["ufo", "orbit", () => at(0, "UFO") - 0.25],             // the thing against the rising sun: a sleigh shape, bells of light. sun. (what they reported)
  ["red", "orbit", () => ls(1)],                           // it goes by close: reins, a red suit. sun behind. HERO
  ["wally", "cabin", () => ls(2)],                         // Schirra looks up from the panel. window light
  ["tom", "cabin", () => at(2, "Tom")],                    // Stafford turns from his window. window light
  ["fall", "orbit", () => at(2, "were")],                  // the ship over Florida and the Bahamas, tail first. sun
  ["call", "cabin", () => ls(3)],                          // Stafford's thumb on the switch, he speaks. window light
  ["see", "cabin", () => ls(4)],                           // his face at the window, the red spark mirrored in the visor. window light
  ["track", "mocr", () => ls(5)],                          // the great map: a red track runs from north to south. the map
  ["low", "orbit", () => at(5, "very")],                   // past the ship's nose, the spark skims the air. limb
  ["down", "cabin", () => at(5, "and") - 0.02],            // through the window: it dips, a glowing tail. the spark
  ["ground", "mocr", () => ls(6)],                         // Houston: rows of white shirts. map and consoles
  ["tense", "mocr", () => at(6, "voices") - 0.08],                   // the man on the radio leans in. console lamps
  ["standby", "cabin", () => ls(7)],                       // Stafford lifts a finger: wait. And looks at Schirra. window light
  ["signal", "mocr", () => ls(8)],                         // a scope: flat line, then it shivers. the scope
  ["silence", "orbit", () => ls(9)],                       // the tiny ship in a great deal of nothing; the sun is about to rise. limb
  ["harp", "cabin", () => at(9, "came") - 0.05],           // the harmonica at his lips. sunrise
  ["bells", "cabin", () => ls(10)],                        // the bells shaken. sunrise
  ["jingle", "cabin", () => ls(11)],                       // both of them playing. sunrise floods in. HERO
  ["float", "cabin", () => ls(12)],                        // the harmonica turns by itself in the sun. sun
  ["finger", "cabin", () => at(12, "smaller")],            // on his palm beside the finger. sun
  ["sleighbells", "cabin", () => ls(13)],                  // the bells float; his hand takes them. sun
  ["weeks", "prep", () => ls(14)],                         // weeks before: two men at a table at night, a calendar. table lamp
  ["nobody", "prep", () => at(14, "and")],                 // someone passes the door; the harmonica goes under a hand. corridor light
  ["answer", "mocr", () => ls(15)],                        // the whole room has stopped. map
  ["toomuch", "mocr", () => ls(16)],                       // the man on the radio grins. console lamps
  ["first", "cabin", () => ls(17)],                        // harmonica and bells float side by side before the window, the Earth behind. sun
  ["ever", "orbit", () => at(17, "ever")],                 // the ship glides into the sunrise. sun
  ["fire", "orbit", () => ls(18)],                         // the fall: fire round the heat shield. plasma
  ["chute", "sea", () => at(18, "the")],                   // under the big orange and white parachute. sun
  ["safe", "sea", () => at(18, "down") - 0.1],             // hatches open, two white suits, the carrier behind. sun
  ["case", "museum", () => ls(19)],                        // harmonica and bells behind glass, a child looks in. the case lamp
  ["give", "museum", () => ls(20)],                        // Schirra over the open box, the harmonica in his fingers. desk lamp
  ["test", "museum", () => at(20, "Schirra")],             // he lifts it to his lips. desk lamp
  ["still", "museum", () => ls(21)],                       // the breath fades from the metal. desk lamp. END
];
export type ShotDef = { id: number; name: string; a: number; b: number; place: Place };
const cut = (t: number) => Math.max(0, t - 0.1);
export const SHOTS: ShotDef[] = DEF.map(([name, place, t0], i) => ({ id: i + 1, name, place, a: i === 0 ? 0 : Math.round(cut(t0()) * FPS), b: i === DEF.length - 1 ? TOTAL : Math.round(cut(DEF[i + 1][2]()) * FPS) }));
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const shot = (n: string) => SHOTS.find((s) => s.name === n)!;
/** seconds inside a shot at which a word is spoken */
export const cue = (n: string, line: number, w: string) => at(line, w) - shot(n).a / FPS;
export const lineWords = (i: number, from = "", to = "") => { const L = WORDS.filter((w) => w.line === i); const k = from ? L.findIndex((w) => norm(w.w) === norm(from)) : 0, m = to ? L.findIndex((w) => norm(w.w) === norm(to)) : L.length; return L.slice(Math.max(0, k), m); };
/** Jingle Bells, the chorus, as [second, length, pitch]; the harmonica and the bells on screen move to it (sound: voice/jingle-bells-space/jingle_sound.py) */
export const T0 = at(9, "harmonica") + 0.55;
