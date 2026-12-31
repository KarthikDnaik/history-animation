(globalThis as any).INK = true;
import { init, render, lastInfo } from "../film"; import { shot } from "../story";
init((u) => "/" + u);
// name:u (0..1 inside the shot) or a frame number
(window as any).draw = async (a: string, W: number, H: number) => { await (document as any).fonts?.ready; const [n, u] = a.split(":"); const f = u === undefined ? +n : Math.round(shot(n).a + +u * (shot(n).b - 1 - shot(n).a)); const c = await render(f, W, H); console.log(a, f, JSON.stringify(lastInfo)); return c; };
