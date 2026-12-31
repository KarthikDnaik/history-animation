// The Eggnog Riot, West Point, 24 and 25 December 1826, full 3D. Cues are narration words (words.json, from the one paid take).
import WJ from "./words.json";
export const FPS = 30;
export const HEADER = "THE CHRISTMAS EGGNOG RIOT";
export const CAP_RED: string[] = ["mutiny", "banned", "knocked", "cold", "weapons", "smashed", "flew", "fired", "rumor", "artillery", "guns", "drunk", "trial", "against", "torn"];
export const CAP_YEL: string[] = ["christmas", "west", "point", "eggnog", "whiskey", "three", "eve", "two", "captain", "hitchcock", "pistol", "six", "third", "nineteen", "jefferson", "davis", "thirtyfour", "confederacy"];
type W = { w: string; s: number; e: number; line: number };
export const WORDS = (WJ as unknown as { words: W[] }).words;
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
export const at = (line: number, w: string) => { const x = WORDS.find((o) => o.line >= line && norm(o.w) === norm(w)); if (!x) throw new Error(`cue ${line} ${w}`); return x.s; };
export const ls = (i: number) => WORDS.find((o) => o.line === i)!.s;
export const DUR = 81.3; export const TOTAL = Math.round(DUR * FPS);
export type Place = "room" | "hall" | "yard" | "river" | "office" | "field";
// [name, place, start]; the light named is the one the viewer can see
const DEF: [string, Place, () => number][] = [
  ["hook", "hall", () => 0],                               // cadets with muskets and cups storm down the corridor, a chair flies. candles, fire
  ["mutiny", "yard", () => at(0, "turned")],               // the barracks at night: a chair comes out through the glass. windows, moon
  ["nog", "room", () => ls(1)],                            // the ladle goes into the bowl. candle
  ["ban", "office", () => ls(2) - 0.35],                   // the superintendent, a bottle, no. lamp
  ["plain", "room", () => ls(3) - 0.4],                    // a cadet looks into a cup of plain milk and egg. candle
  ["plans", "room", () => ls(4) - 0.4],                    // three heads over one candle. candle
  ["boat", "river", () => ls(5) - 0.3],                    // three men row between the ice. moon, lantern
  ["whiskey", "river", () => at(5, "and")],                // the kegs in the boat, close. lantern
  ["quiet", "room", () => ls(6) - 0.4],                    // whiskey into the bowl, a finger on the lips. candle
  ["clock", "hall", () => ls(7) - 0.3],                    // the tall clock: two. candle
  ["loud", "room", () => at(7, "it") - 0.05],              // the whole room up and roaring. candles
  ["officer", "hall", () => ls(8) - 0.3],                  // an officer with a lantern comes down the corridor. lantern
  ["cold", "hall", () => at(8, "and")],                    // his shadow on the wall, a second one behind it; the lantern falls. lantern
  ["captain", "room", () => ls(9) - 0.4],                  // the door flies open: Hitchcock. light from the corridor
  ["bed", "room", () => at(9, "and")],                     // the cadets, cups behind their backs. candle
  ["weapons", "hall", () => ls(10) - 0.35],                // hands pull muskets off the rack. candle
  ["smash", "yard", () => ls(11) - 0.4],                   // panes burst one after the other. windows
  ["flew", "hall", () => ls(12) - 0.1],                    // a table and a stool come down the corridor. candles
  ["pistol", "hall", () => ls(13) - 0.2],                  // the pistol against the captain's door. flash
  ["hole", "office", () => at(13, "into")],                // inside: splinters, a beam of light through the hole, the captain. beam
  ["rumor", "room", () => ls(14) - 0.3],                   // mouth to ear to ear. candle
  ["guns", "yard", () => ls(15) - 0.3],                    // what they saw in their heads: cannon in the snow, torches. torches
  ["sober", "hall", () => ls(16) - 0.3],                   // the quiet ones take muskets too. candles
  ["defend", "yard", () => at(16, "to")],                  // muskets out of every window. windows, first light
  ["drums", "yard", () => ls(17) - 0.35],                  // the drummer in the snow. dawn
  ["came", "yard", () => ls(18) - 0.3],                    // out of the door they come. dawn
  ["torn", "yard", () => ls(19) - 0.3],                    // rags. dawn
  ["shoes", "yard", () => ls(20) - 0.05],                  // bare feet in the snow. dawn
  ["drunk", "yard", () => ls(21) - 0.25],                  // the shako slides, he does not notice. dawn
  ["third", "yard", () => ls(22) - 0.3],                   // from above: the ranks, and how many of them. sun
  ["empty", "yard", () => ls(23) - 0.3],                   // take them all away: bare snow. sun
  ["trial", "office", () => ls(24) - 0.3],                 // the court. window
  ["sent", "hall", () => ls(25) - 0.4],                    // a finger points: to your room. candle
  ["obeyed", "room", () => ls(26) - 0.3],                  // he sits on his bed while the light flickers under the door. moon, door
  ["davis", "room", () => ls(27) - 0.3],                   // the face at the window. dawn
  ["old", "field", () => ls(28) - 0.45],                   // the same face, thirty-four years on. low sun
  ["against", "field", () => at(28, "against") - 0.1],     // two armies, one man in the middle. low sun. END
];
export type ShotDef = { id: number; name: string; a: number; b: number; place: Place };
const cut = (t: number) => Math.max(0, t - 0.1);
export const SHOTS: ShotDef[] = DEF.map(([name, place, t0], i) => ({ id: i + 1, name, place, a: i === 0 ? 0 : Math.round(cut(t0()) * FPS), b: i === DEF.length - 1 ? TOTAL : Math.round(cut(DEF[i + 1][2]()) * FPS) }));
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const shot = (n: string) => SHOTS.find((s) => s.name === n)!;
/** seconds inside a shot at which a word is spoken */
export const cue = (n: string, line: number, w: string) => at(line, w) - shot(n).a / FPS;
export const lineWords = (i: number, from = "", to = "") => { const L = WORDS.filter((w) => w.line === i); const k = from ? L.findIndex((w) => norm(w.w) === norm(from)) : 0, m = to ? L.findIndex((w) => norm(w.w) === norm(to)) : L.length; return L.slice(Math.max(0, k), m); };
