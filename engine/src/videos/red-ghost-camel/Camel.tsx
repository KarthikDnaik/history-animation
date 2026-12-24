// The Red Ghost: Remotion wrapper. The picture comes from film.ts (three.js), captions and header on top.
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, useCurrentFrame, delayRender, continueRender, staticFile } from "remotion";
import { init, render, lastInfo } from "./film";
import { HEADER, SHOTS, shotAt, TOTAL } from "./story";
import { Captions } from "./captions";
export const CAMEL_FRAMES = TOTAL;
const W = 1080, H = 1920;
init((u) => staticFile(u));
const Header: React.FC = () => (
  <AbsoluteFill style={{ alignItems: "center", pointerEvents: "none" }}>
    <div style={{ position: "absolute", top: "7.6%", width: "66%", textAlign: "center", fontFamily: "'Inter Display', 'Inter', sans-serif", fontWeight: 900, fontSize: 64, lineHeight: 1.1, textTransform: "uppercase", color: "#ffffff", WebkitTextStroke: "12px #0c0a0e", paintOrder: "stroke fill", textShadow: "0 5px 0 rgba(0,0,0,0.7)" }}>{HEADER}</div>
  </AbsoluteFill>
);
/** 3-frame warm flash on each change of place; straight cuts inside a place */
const flash = (f: number) => { const s = shotAt(f), p = SHOTS[s.id - 2]; if (!p || p.place === s.place) return 0; const k = f - s.a; return k < 3 ? [0.4, 0.22, 0.09][k] : 0; };
/** captions step aside where they would cover the thing the shot is about */
const CAPY: Record<string, number> = { skull: 0.80, drop: 0.80, paper: 0.82, tent: 0.80, under: 0.86, never: 0.80, woman: 0.80, prints: 0.80, hair: 0.80, rifle: 0.75, straps: 0.80, why: 0.80 };
export const Camel: React.FC = () => {
  const f = useCurrentFrame(); const ref = useRef<HTMLCanvasElement>(null); 
  /* one hold PER FRAME: with a single hold, a set or sky that was still loading left the old picture on the first frame after a cut */
  useLayoutEffect(() => { const h = delayRender("camel " + f, { timeoutInMilliseconds: 280000 }); render(f, W, H).then((c) => { ref.current!.getContext("2d")!.drawImage(c, 0, 0, W, H); if (f % 20 === 0) console.log("CAMEL", f, JSON.stringify(lastInfo)); continueRender(h); }).catch((e) => { console.error("CAMEL", f, e); throw e; }); }, [f]);
  const fl = flash(f);
  return (<AbsoluteFill style={{ background: "#000" }}><canvas ref={ref} width={W} height={H} style={{ width: "100%", height: "100%" }} />{fl > 0 && <AbsoluteFill style={{ background: "#ffe4c4", opacity: fl }} />}<Header /><Captions y={CAPY[shotAt(f).name] ?? 0.775} /></AbsoluteFill>);
};
