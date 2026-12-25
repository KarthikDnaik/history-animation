import * as THREE from "three"; import { setBase, prop, V } from "../kit"; setBase((u) => "/" + u);
// real size of prepared props: name,name
(window as any).draw = async (a: string) => { const o = await prop("#" + a); const b = new THREE.Box3().setFromObject(o, true); console.log(a, "size", b.getSize(V()).toArray().map((x) => x.toFixed(3)).join(" "), "min", b.min.toArray().map((x) => x.toFixed(3)).join(" ")); return document.createElement("canvas"); };
