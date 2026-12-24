import { init, render, lastInfo } from "../film"; import { shot, FPS } from "../story";
init((u) => "/" + u);
// name:u (0..1 inside the shot) or a frame number
(window as any).draw = async (a: string, W: number, H: number) => { const [n, u, cm] = a.split(":"); (globalThis as any).CAMO = cm ? cm.split("/").map(Number) : undefined; const f = u === undefined ? +n : Math.round(shot(n).a + +u * (shot(n).b - 1 - shot(n).a)); const c = await render(f, W, H); console.log(a, f, JSON.stringify(lastInfo)); if ((globalThis as any).PINCH) console.log(JSON.stringify((globalThis as any).PINCH)); return c; };
void FPS;
