// Stubbs, the cat "mayor" of Talkeetna: Remotion wrapper. The picture comes from film.ts (three.js), captions and header on top.
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, useCurrentFrame, delayRender, continueRender, staticFile } from "remotion";
import { init, render, lastInfo } from "./film";
import { HEADER, SHOTS, shotAt, TOTAL } from "./story";
import { Captions } from "./captions";
export const STUBBS_FRAMES = TOTAL;
const W = 1080, H = 1920;
init((u) => staticFile(u));
const Header: React.FC = () => (
  <AbsoluteFill style={{ alignItems: "center", pointerEvents: "none" }}>
    <div style={{ position: "absolute", top: "7.2%", width: "72%", textAlign: "center", fontFamily: "'Inter Display', 'Inter', sans-serif", fontWeight: 900, fontSize: 60, lineHeight: 1.1, textTransform: "uppercase", color: "#ffffff", WebkitTextStroke: "12px #0c0a0e", paintOrder: "stroke fill", textShadow: "0 5px 0 rgba(0,0,0,0.7)" }}>{HEADER}</div>
  </AbsoluteFill>
);
/** 3-frame warm flash on each change of place; straight cuts inside a place */
const flash = (f: number) => { const s = shotAt(f), p = SHOTS[s.id - 2]; if (!p || p.place === s.place) return 0; const k = f - s.a; return k < 3 ? [0.34, 0.18, 0.07][k] : 0; };
/** captions step aside where they would cover the thing the shot is about */
const CAPY: Record<string, number> = { hook: 0.86, steps: 0.86, rules: 0.80, bar: 0.80, glass: 0.86, knob: 0.60, sign: 0.70, nomayor: 0.84, ballot: 0.80, noballot: 0.80, end: 0.80, hated: 0.80, meet: 0.84, told: 0.82, counter: 0.80, home: 0.82, hurt: 0.84, through: 0.84, dog: 0.86, lost: 0.84 };
export const Stubbs: React.FC = () => {
  const f = useCurrentFrame(); const ref = useRef<HTMLCanvasElement>(null);
  /* one hold PER FRAME, so a set that is still loading never leaves the old picture on the first frame after a cut */
  useLayoutEffect(() => { const h = delayRender("stubbs " + f, { timeoutInMilliseconds: 280000 }); render(f, W, H).then((c) => { ref.current!.getContext("2d")!.drawImage(c, 0, 0, W, H); if (f % 20 === 0) console.log("STUBBS", f, JSON.stringify(lastInfo)); continueRender(h); }).catch((e) => { console.error("STUBBS", f, e); throw e; }); }, [f]);
  const fl = flash(f);
  return (<AbsoluteFill style={{ background: "#000" }}><canvas ref={ref} width={W} height={H} style={{ width: "100%", height: "100%" }} />{fl > 0 && <AbsoluteFill style={{ background: "#ffe4c4", opacity: fl }} />}<Header /><Captions y={CAPY[shotAt(f).name] ?? 0.775} /></AbsoluteFill>);
};
