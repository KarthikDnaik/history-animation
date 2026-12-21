import React, { useEffect, useRef, useState } from "react";
import { AbsoluteFill, useCurrentFrame, delayRender, continueRender, staticFile } from "remotion";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
let P: Promise<any> | null = null;
export const Inspect: React.FC = () => {
  const f = useCurrentFrame(); const ref = useRef<HTMLCanvasElement>(null); const [h] = useState(() => delayRender("i"));
  useEffect(() => { (P ||= new Promise((res) => new GLTFLoader().load(staticFile("sf/dog2.glb"), res))).then((g: any) => {
    const s = new THREE.Scene(); s.background = new THREE.Color("#888"); s.add(new THREE.HemisphereLight("#fff", "#444", 2)); s.add(g.scene);
    const b = new THREE.Box3().setFromObject(g.scene); const c = b.getCenter(new THREE.Vector3()), z = b.getSize(new THREE.Vector3());
    const m = new THREE.AnimationMixer(g.scene); m.clipAction(g.animations[0]).play(); m.setTime(f < 200 ? f * 0.5 : 49 + (f - 200) * 0.1);
    const r = new THREE.WebGLRenderer({ canvas: ref.current!, preserveDrawingBuffer: true }); r.setSize(400, 400, false);
    const cam = new THREE.PerspectiveCamera(40, 1, 0.01, 1000); const R = Math.max(z.x, z.y, z.z) * 2.2; cam.position.set(c.x + R, c.y + R * 0.3, c.z + R * 0.2); cam.lookAt(c);
    r.render(s, cam); continueRender(h); }); }, [f]);
  return <AbsoluteFill><canvas ref={ref} style={{ width: "100%", height: "100%" }} /><div style={{ position: "absolute", top: 4, left: 4, fontSize: 40, color: "#ff0" }}>{(f < 200 ? f * 0.5 : 49 + (f - 200) * 0.1).toFixed(1)}</div></AbsoluteFill>;
};
