// Stubbs, the cat "mayor" of Talkeetna, Alaska (1997-2017). 19:00 slot, 22 Dec 2026. Voice: ElevenLabs Declan Sage (eleven_v4), one take.
// Sources: ADN 24 Jul 2017, Smithsonian 25 Jul 2017, CBS/AP 23 Jul 2017.
// STORY LOOP labels (S stakes / Q big question / H head fake / R rehook):
//  0 S  A cat ran this town for twenty years.
//  1 S  He drank catnip water from a margarita glass.
//  2 Q  He fell into a restaurant fryer.
//  3 H  Luckily, it was switched off.
//  4 Q  He got hauled away in a garbage truck.
//  5 Q  Somebody shot him with a BB gun.
//  6 R  And every time, the mayor came back to work.
//  7 S  Tourists came to Talkeetna, Alaska, just to meet him.
//  8 S  TV crews came too.
//  9 H  He hated the cameras.
// 10 H  Which is strange, because Talkeetna doesn't have a mayor.      (reveal / first big head fake)
// 11 Q  Legend says the locals wrote him in on the ballot.
// 12 H  There was no ballot.
// 13 H  There was no office.
// 14 H  Talkeetna isn't even a city.
// 15 R  Nobody told the cat.
// 16 S  Then a dog mauled him so badly he needed surgery.
// 17 R  The mayor pulled through.
// 18 Q  A year later, he ran for the United States Senate.
// 19 H  He lost.
// 20 R  So he went back to the job that didn't exist.
// 21 S  He died in his sleep, at twenty years old.
// 22 Q  And at his store, three out of four visitors still walked in asking the same thing.
// 23 R  Where's the mayor?   (END, abrupt)
import WJ from "./words.json";
export const FPS = 30;
export type Word = { w: string; s: number; e: number; line: number };
export const WORDS = (WJ as unknown as { words: Word[] }).words;
export const HEADER = "A CAT WAS MAYOR HERE FOR 20 YEARS";
export const CAP_RED: string[] = ["fryer", "garbage", "shot", "hated", "doesn't", "mauled", "surgery", "lost", "died"];
export const CAP_YEL: string[] = ["cat", "mayor", "twenty", "catnip", "margarita", "talkeetna", "alaska", "tourists", "senate", "ballot", "office", "city", "three", "four"];
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9']/g, "");
export const at = (line: number, w: string) => { const x = WORDS.find((o) => o.line >= line && norm(o.w) === norm(w)); if (!x) throw new Error(`cue ${line} ${w}`); return x.s; };
export const ls = (i: number) => WORDS.find((o) => o.line === i)!.s;
export const DUR = 65.03; export const TOTAL = Math.round(DUR * FPS);
export type Place = "street" | "bar" | "kitchen" | "store" | "office" | "vet" | "home";
// [name, place, start]; the light named is the one the viewer can see
const DEF: [string, Place, () => number][] = [
  ["hook", "street", () => 0],                            // he walks down the middle of the street, a truck waits behind him. low gold sun
  ["rules", "street", () => at(0, "twenty")],             // on his barrel by the shop door, the sign over him. gold sun
  ["bar", "bar", () => ls(1)],                            // the barman slides him a glass. window and bar lamps
  ["glass", "bar", () => at(1, "margarita") - 0.1],       // he laps from the salted glass. bar lamp
  ["kitchen", "kitchen", () => ls(2)],                    // along the shelf over the fryer, one paw too far. kitchen window
  ["knob", "kitchen", () => ls(3)],                       // the dial at OFF, his head comes up behind it. kitchen window
  ["truck", "street", () => ls(4)],                       // riding off on the garbage truck. morning sun
  ["bb", "street", () => ls(5)],                          // a barrel through the fence; he jumps. morning sun
  ["steps", "street", () => ls(6)],                       // up the steps and in at the door. gold sun
  ["counter", "store", () => at(6, "back") - 0.1],        // behind the till like the boss. window sun
  ["tourists", "street", () => ls(7)],                    // backs and phones, and him. morning sun
  ["meet", "street", () => at(7, "just")],                // between the phones. morning sun
  ["tv", "street", () => ls(8)],                          // over the shoulder of a TV camera. morning sun
  ["hated", "street", () => ls(9)],                       // ears back; he walks out of the picture. morning sun
  ["sign", "street", () => ls(10) + 0.1],                       // the welcome sign and the mountains. gold sun
  ["nomayor", "street", () => at(10, "Talkeetna")],       // the town board: the line for a mayor is bare. gold sun
  ["ballot", "office", () => ls(11)],                     // a pencil writes STUBBS. desk lamp
  ["noballot", "office", () => ls(12)],                   // the paper is gone. desk lamp
  ["nooffice", "office", () => ls(13)],                   // an empty room, one chair. dusty window sun
  ["aerial", "street", () => ls(14)],                     // a few roofs, a river, the forest. morning sun
  ["told", "store", () => ls(15)],                        // in the big chair; one slow blink. window sun
  ["dog", "street", () => ls(16)],                        // night, the dog. porch lamp
  ["hurt", "vet", () => at(16, "badly") - 0.12],          // under the operating lamp. operating lamp
  ["through", "vet", () => ls(17)],                       // he lifts his head. morning window
  ["senate", "street", () => ls(18)],                     // bunting, a microphone, home-made signs. morning sun
  ["lost", "street", () => ls(19)],                       // the campaign sign falls over in the snow. grey snow light
  ["back", "store", () => ls(20)],                        // along the aisle to the counter. window sun
  ["home", "home", () => ls(21)],                         // asleep by the window; the light goes. evening sun
  ["visitors", "store", () => ls(22)],                    // the door opens, people come in. window sun
  ["ask", "store", () => at(22, "still") - 0.05],         // they stop at the counter and look down. window sun
  ["end", "store", () => ls(23)],                         // his basket, empty. window sun. END
];
export type ShotDef = { id: number; name: string; a: number; b: number; place: Place };
const cut = (t: number) => Math.max(0, t - 0.08);
export const SHOTS: ShotDef[] = DEF.map(([name, place, t0], i) => ({ id: i + 1, name, place, a: i === 0 ? 0 : Math.round(cut(t0()) * FPS), b: i === DEF.length - 1 ? TOTAL : Math.round(cut(DEF[i + 1][2]()) * FPS) }));
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const shot = (n: string) => SHOTS.find((s) => s.name === n)!;
/** seconds inside a shot at which a word is spoken */
export const cue = (n: string, line: number, w: string) => at(line, w) - shot(n).a / FPS;
