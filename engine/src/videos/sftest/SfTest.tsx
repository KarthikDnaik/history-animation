import React, { useEffect, useRef, useState } from "react";
import { AbsoluteFill, useCurrentFrame, delayRender, continueRender, staticFile } from "remotion";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

export const SF_FRAMES = 240;
type Loaded = { scene: THREE.Scene; cat: THREE.Object3D; mixer: THREE.AnimationMixer; clips: THREE.AnimationClip[]; train: THREE.Object3D; station: THREE.Object3D; info: string };
let CACHE: Promise<Loaded> | null = null;
const load = (url: string) => new Promise<any>((res, rej) => new GLTFLoader().load(url, res, undefined, rej));
const fit = (o: THREE.Object3D) => new THREE.Box3().setFromObject(o);
function build(): Promise<Loaded> {
  if (CACHE) return CACHE;
  CACHE = (async () => {
    const [st, tr, ct] = await Promise.all([load(staticFile("sf/station.glb")), load(staticFile("sf/train.glb")), load(staticFile("sf/cat.glb"))]);
    const scene = new THREE.Scene();
    const station = st.scene; scene.add(station);
    const train = tr.scene; scene.add(train);
    const cat = ct.scene; scene.add(cat);
    // normalise the cat to 0.32 m tall, the train to 18 m long
    let b = fit(cat); const cs = 0.32 / (b.max.y - b.min.y); cat.scale.setScalar(cs);
    b = fit(train); const ts = 18 / (b.max.x - b.min.x); train.scale.setScalar(ts);
    station.traverse((o: any) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    [train, cat].forEach((m) => m.traverse((o: any) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }));
    let sb0 = fit(station); station.scale.multiplyScalar(145 / Math.max(sb0.max.x - sb0.min.x, sb0.max.z - sb0.min.z)); station.updateMatrixWorld(true);
    const mixer = new THREE.AnimationMixer(cat);
    const sb = fit(station);
    const ss = fit(station).getSize(new THREE.Vector3()); const info = `size ${ss.toArray().map((v) => v.toFixed(1))} station ${sb.min.toArray().map((v) => v.toFixed(1))} .. ${sb.max.toArray().map((v) => v.toFixed(1))}`;
    return { scene, cat, mixer, clips: ct.animations, train, station, info };
  })();
  return CACHE;
}
// exploration cameras: frame index -> [pos, look]
const EXPLORE: [number[], number[]][] = [
  [[0, 60, 120], [0, 0, 0]], [[-60, 40, 60], [-50, 0, 10]], [[20, 30, 60], [0, 0, 10]], [[-100, 30, 40], [-100, 0, 0]],
  [[0, 8, 40], [0, 2, 10]], [[-40, 8, 40], [-40, 2, 10]], [[-80, 8, 40], [-80, 2, 10]], [[0, 120, 0.1], [0, 0, 0]],
];
export const SfTest: React.FC = () => {
  const f = useCurrentFrame(); const ref = useRef<HTMLCanvasElement>(null); const [h] = useState(() => delayRender("sf"));
  const [txt, setTxt] = useState("");
  useEffect(() => {
    let done = false;
    build().then((L) => {
      if (done) return;
      const W = 1080, H = 1920;
      const r = new THREE.WebGLRenderer({ canvas: ref.current!, antialias: true, preserveDrawingBuffer: true });
      r.setSize(W, H, false); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
      r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.0; r.outputColorSpace = THREE.SRGBColorSpace;
      const s = L.scene; s.background = new THREE.Color("#a8c8e8");
      if (!s.userData.lit) {
        s.add(new THREE.HemisphereLight("#cfe4ff", "#6b5a40", 1.2));
        const sun = new THREE.DirectionalLight("#fff2dc", 2.6); sun.position.set(40, 80, 30); sun.castShadow = true;
        sun.shadow.mapSize.set(4096, 4096); const c = sun.shadow.camera as THREE.OrthographicCamera; c.left = -150; c.right = 150; c.top = 150; c.bottom = -150; c.far = 400;
        s.add(sun); s.userData.lit = true;
      }
      const cam = new THREE.PerspectiveCamera(50, W / H, 0.05, 2000);
      const B = fit(L.station), C = B.getCenter(new THREE.Vector3()), S = B.getSize(new THREE.Vector3());
      const k = f % 8, ang = (k / 4) * Math.PI * 2, R = 0.8 * Math.max(S.x, S.z);
      if (k < 4) { cam.position.set(C.x + R * Math.cos(ang), C.y + 0.5 * R, C.z + R * Math.sin(ang)); cam.lookAt(C); }
      else { const xs = [-30, -10, 10, 30][k - 4]; cam.position.set(xs, 4, 24); cam.lookAt(xs, 1.5, 0); }
      L.train.visible = false;
      r.render(s, cam); setTxt(L.info + ` cam ${f % EXPLORE.length}`); continueRender(h);
    }).catch((e) => { setTxt(String(e)); continueRender(h); });
    return () => { done = true; };
  }, [f]);
  return <AbsoluteFill><canvas ref={ref} style={{ width: "100%", height: "100%" }} /><div style={{ position: "absolute", top: 20, left: 20, color: "#fff", fontSize: 30, background: "#000a" }}>{txt}</div></AbsoluteFill>;
};
