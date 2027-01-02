// The shared rig, loaders and particles, plus our own folder public/simpson ("sd(name)") for what this film adds.
export * from "../papago-escape/kit";
import { setBase as sb } from "../papago-escape/kit"; import { setBase as rg } from "../red-ghost-camel/kit";
import * as THREE from "three"; import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js"; import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
let B: (u: string) => string = (u) => u;
export const setBase = (f: (u: string) => string) => { B = f; sb(f); rg(f); };
export const pub = (u: string) => B(u);
const GL = new GLTFLoader(); GL.setMeshoptDecoder(MeshoptDecoder as any); const M = new Map<string, Promise<any>>();
/** any model under public/, by its full path */
export const glb = (u: string): Promise<any> => { if (!M.has(u)) M.set(u, GL.loadAsync(B(u))); return M.get(u)!; };
void THREE;
