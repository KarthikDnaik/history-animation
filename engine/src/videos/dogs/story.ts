// Soviet anti-tank dogs, full 3D (Sketchfab CC-BY models). Timeline cues are narration words (words.json).
import WJ from "./words.json";
export const FPS = 30;
export const HEADER = "THE SOVIETS TRAINED DOGS TO BLOW UP TANKS";
export const CAP_RED: string[] = ["boom", "explosives", "bombs", "terrified", "soviet", "starved"];
export const CAP_YEL: string[] = ["dogs", "tanks", "lever", "diesel", "petrol", "german", "trenches", "food", "twelve"];
type W = { w: string; s: number; e: number; line: number };
export const WORDS = (WJ as unknown as { words: W[]; duration?: number }).words;
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
export const at = (line: number, w: string) => { const x = WORDS.find((o) => o.line >= line && norm(o.w) === norm(w)); if (!x) throw new Error(`cue ${line} ${w}`); return x.s; };
export const ls = (i: number) => WORDS.find((o) => o.line === i)!.s;
export const TOTAL = Math.round(((WJ as unknown as { duration?: number }).duration ?? WORDS[WORDS.length - 1].e + 0.9) * FPS);
const cut = (t: number) => Math.max(0, t - 0.12);
// [place, start time]
type Place = "field" | "camp";
const DEF: [Place, () => number][] = [
  ["field", () => 0],                     // 1  hook: dog with the bomb pack runs at us, explosion behind
  ["field", () => at(0, "blow")],         // 2  a Panzer rolls out of the smoke
  ["field", () => ls(1)],                 // 3  side-tracking close: the pack on the running dog
  ["field", () => at(1, "wooden")],       // 4  the lever, close, slow orbit
  ["field", () => ls(2)],                 // 5  under a Panzer: the dog runs in
  ["field", () => at(2, "lever")],        // 6  the lever hits the belly and snaps back
  ["field", () => at(2, "boom")],         // 7  the Panzer explodes
  ["camp", () => ls(3)],                  // 8  (flash) the training camp: hungry dogs at the kennels, snow, campfire
  ["camp", () => at(3, "food")],          // 9  a bowl under the T-34; a dog runs under to it
  ["field", () => ls(4)],                 // 10 (flash) the trench: dogs leap out over the sandbags
  ["field", () => at(4, "german")],       // 11 German Panzers advance through the fog
  ["field", () => ls(5)],                 // 12 the dogs race across the field
  ["field", () => at(5, "under")],        // 13 one dog runs toward a tank, from behind
  ["field", () => ls(6)],                 // 14 reveal: the red star. It's a Soviet tank.
  ["camp", () => ls(7)],                  // 15 (flash) camp: the T-34's exhaust puffs black diesel smoke, dog sniffs
  ["camp", () => at(7, "diesel")],        // 16 close: exhaust + dog nose
  ["field", () => ls(8)],                 // 17 (flash) a Panzer's exhaust; a dog stops, confused
  ["field", () => ls(9)],                 // 18 wide: the battlefield, distant blasts, crows
  ["camp", () => ls(10)],                 // 19 (flash) camp: silent tank, dogs trot under it calmly
  ["camp", () => at(10, "engines")],      // 20 close: still tracks, snow settling
  ["field", () => ls(11)],                // 21 (flash) a Panzer charges at the camera
  ["field", () => at(11, "fired")],       // 22 it fires: muzzle flash, a blast next to the dog
  ["field", () => ls(12)],                // 23 the dog spins round
  ["field", () => at(12, "ran")],         // 24 the dogs run back toward us, blasts behind
  ["field", () => ls(13)],                // 25 the trench: Soviet helmets duck as the dogs come
  ["field", () => ls(14)],                // 26 a dog leaps the sandbags at us, bomb on its back. END.
];
export type ShotDef = { id: number; a: number; b: number; place: Place };
export const SHOTS: ShotDef[] = DEF.map(([place, t0], i) => ({ id: i + 1, place, a: i === 0 ? 0 : Math.round(cut(t0()) * FPS), b: i === DEF.length - 1 ? TOTAL : Math.round(cut(DEF[i + 1][1]()) * FPS) }));
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
/** 3-frame white flash on every change of place */
export const flashAt = (f: number) => { const s = shotAt(f); const prev = SHOTS[s.id - 2]; if (!prev || prev.place === s.place) return 0; const k = f - s.a; return k < 3 ? [0.85, 0.5, 0.2][k] : 0; };
