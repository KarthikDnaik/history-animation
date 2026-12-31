// The shared rig, loaders and particles of santa-bones, with one more address: "&x" = public/cisco, "~x" = public/space, "^x" = public/stubbs, "!x" = public/eggnog.
export * from "../santa-bones/kit";
import { setBase as sb } from "../santa-bones/kit";
const DIR: Record<string, string> = { "&": "cisco", "~": "space", "^": "stubbs", "!": "eggnog", "=": "drop", "+": "boston" };
export const setBase = (f: (u: string) => string) => sb((u) => { const m = /^winnie\/((?:props|tex|people|spr)\/)?([&~^!=+])(.*)$/.exec(u); return f(m ? `${DIR[m[2]]}/${m[1] ?? ""}${m[3]}` : u); });
