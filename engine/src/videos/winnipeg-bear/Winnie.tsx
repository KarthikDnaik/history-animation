// Winnipeg the bear: Remotion wrapper. The picture comes from film.ts (three.js), captions and header on top.
import React, { useEffect, useRef, useState } from "react";
import { AbsoluteFill, useCurrentFrame, delayRender, continueRender, staticFile } from "remotion";
import { init, render, lastInfo } from "./film";
import { HEADER, SHOTS, shotAt, TOTAL } from "./story";
import { Captions } from "./captions";
export const WINNIE_FRAMES = TOTAL;
const W = 1080, H = 1920;
init((u) => staticFile(u));
const Header: React.FC = () => (
  <AbsoluteFill style={{ alignItems: "center", pointerEvents: "none" }}>
    <div style={{ position: "absolute", top: "8.5%", width: "84%", textAlign: "center", fontFamily: "'Inter Display', 'Inter', sans-serif", fontWeight: 900, fontSize: 64, lineHeight: 1.1, textTransform: "uppercase", color: "#ffffff", WebkitTextStroke: "12px #0c0a0e", paintOrder: "stroke fill", textShadow: "0 5px 0 rgba(0,0,0,0.7)" }}>{HEADER}</div>
  </AbsoluteFill>
);
/** 4-frame dip through a warm white on each change of place; straight cuts inside a place */
const flash = (f: number) => { const s = shotAt(f), p = SHOTS[s.id - 2]; if (!p || p.place === s.place) return 0; const k = f - s.a; return k < 3 ? [0.55, 0.3, 0.12][k] : 0; };
/** captions step aside where they would cover her face or lettering in the picture */
const CAPY: Record<string, number> = { cot: 0.81, robin: 0.89, pooh: 0.875, hook: 0.79, train: 0.79, harry: 0.84 };
export const Winnie: React.FC = () => {
  const f = useCurrentFrame(); const ref = useRef<HTMLCanvasElement>(null); const [h] = useState(() => delayRender("winnie", { timeoutInMilliseconds: 280000 }));
  useEffect(() => { render(f, W, H).then((c) => { ref.current!.getContext("2d")!.drawImage(c, 0, 0, W, H); if (f % 20 === 0) console.log("WINNIE", f, JSON.stringify(lastInfo)); continueRender(h); }).catch((e) => { console.error("WINNIE", f, e); throw e; }); }, [f]);
  const fl = flash(f);
  return (<AbsoluteFill style={{ background: "#000" }}><canvas ref={ref} width={W} height={H} style={{ width: "100%", height: "100%" }} />{fl > 0 && <AbsoluteFill style={{ background: "#fff4e0", opacity: fl }} />}<Header /><Captions y={CAPY[shotAt(f).name] ?? 0.745} /></AbsoluteFill>);
};
