// Editing layer for the reference style: hard cuts on sentence starts, one 3-frame fade-from-white (story.FLASH_AT),
// no whips, spins, glitches, name tags, impact cards or captions.
import { SHOTS, FLASH_AT } from "./story";
export type TKind = "whip" | "spin" | "glitch";
export type Trans = { f: number; kind: TKind; dir: 1 | -1 };
export const TRANS: Trans[] = [];
export const HARD: { f: number; place: boolean }[] = SHOTS.slice(1).map((s) => ({ f: s.a, place: SHOTS[s.id - 2].set !== s.set }));
export const transAt = (_f: number) => null;
export type Tag = { a: number; b: number; name: string; sub: string; col: string };
export const TAGS: Tag[] = [];
export const IMPACT = { a: -100, b: -100, pre: "", text: "", out: 1, up: 1, pig: -100 };
export const MOOD = { a: -100, b: -100 };
export const EDIT_CUES = { TRANS, HARD, TAGS, IMPACT, MOOD, FLASH: FLASH_AT };
