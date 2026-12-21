// Chips, the war dog (Sicily, 10 July 1943). 11:00 slot, 22 Dec 2026. Voice: ElevenLabs Declan Sage (eleven_v4), one take.
// STORY LOOP labels (S stakes / Q big question / H head fake / R rehook) per line:
//  0 S  This dog charged a machine gun alone.
//  1 S  It had his whole platoon pinned down on the beach.
//  2 Q  He tore free of his handler and ran straight into the hut it was firing from.
//  3 Q  He ripped the gun right off its mount.
//  4 Q  Then a soldier stumbled out the door, with the dog at his throat.
//  5 H  Three more came out behind him, hands up.
//  6-7 H One dog. Four prisoners.
//  8 H  A year earlier, Chips was a New York family's pet.          (head fake: not a trained killer)
//  9 R  Medics found a scalp wound and powder burns.
// 10 S  And that same night, he caught ten more.
// 11 S  His general gave him the Silver Star and a Purple Heart.
// 12 S  No dog had ever received either.
// 13 Q  Then a veterans' group wrote to President Roosevelt.
// 14 Q  Medals, it said, were meant for humans.
// 15 H  Three months later, the Army took back every single one.
// 16 R  So his own soldiers made him a ribbon anyway, with a battle star for every campaign he fought.
// 17 R  Eight of them.
// 18 S  This was a dog who had stood guard over Roosevelt and Churchill at Casablanca.
// 19 Q  Then General Eisenhower came to meet the hero.
// 20 Q  He reached down to pet him.
// 21 H  And, the story goes, Chips bit him.   (END, abrupt)
import WJ from "./words.json";
export const FPS = 30;
export type Word = { w: string; s: number; e: number; line: number };
export const WORDS = (WJ as unknown as { words: Word[] }).words;
export const HEADER = "THE ARMY TOOK BACK THIS DOG'S MEDALS";
export const CAP_RED: string[] = ["machine", "gun", "alone", "pinned", "throat", "burns", "wound", "humans", "took", "back", "bit"];
export const CAP_YEL: string[] = ["dog", "chips", "four", "prisoners", "silver", "star", "purple", "heart", "roosevelt", "churchill", "casablanca", "eisenhower", "ribbon", "ten", "eight", "army"];
export const LINE = (i: number) => WORDS.find((w) => w.line === i)!.s;
export const WORD = (txt: string, nth = 0) => WORDS.filter((w) => w.w.toLowerCase().replace(/[^a-z']/g, "") === txt)[nth].s;
export const TOTAL = Math.round((WORDS[WORDS.length - 1].e + 0.45) * FPS);
