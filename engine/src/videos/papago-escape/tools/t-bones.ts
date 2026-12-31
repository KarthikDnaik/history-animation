(globalThis as any).INK = true; (globalThis as any).BONES = true;
import { init, render } from "../film"; init((u) => "/" + u);
(window as any).bones = async (a: number, b: number) => { const o: any[] = []; for (let f = a; f <= b; f++) { await render(f, 108, 192); o.push((globalThis as any).BOUT); } return o; };
