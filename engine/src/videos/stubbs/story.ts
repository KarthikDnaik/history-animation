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
export const CAP_RED: string[] = ["fryer", "garbage", "truck", "shot", "bb", "gun", "hated", "doesn't", "no", "mauled", "surgery", "lost", "died"];
export const CAP_YEL: string[] = ["cat", "mayor", "twenty", "catnip", "margarita", "talkeetna", "alaska", "tourists", "senate", "ballot", "office", "city", "three", "four"];
export const LINE = (i: number) => WORDS.find((w) => w.line === i)!.s;
export const WORD = (txt: string, nth = 0) => WORDS.filter((w) => w.w.toLowerCase().replace(/[^a-z']/g, "") === txt)[nth].s;
export const TOTAL = Math.round((WORDS[WORDS.length - 1].e + 1.1) * FPS);
