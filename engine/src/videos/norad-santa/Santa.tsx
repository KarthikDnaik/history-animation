// norad-santa: Remotion wrapper. The picture comes from film.ts (three.js), captions and header on top.
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, useCurrentFrame, delayRender, continueRender, staticFile } from "remotion";
import { init, render, lastInfo } from "./film";
import { HEADER, SHOTS, shotAt, TOTAL } from "./story";
import { Captions } from "./captions";
export const SANTA_FRAMES = TOTAL;
const W = 1080, H = 1920;
init((u) => staticFile(u));
const Header: React.FC = () => (
  <AbsoluteFill style={{ alignItems: "center", pointerEvents: "none" }}>
    <div style={{ position: "absolute", top: "7.6%", width: "70%", textAlign: "center", fontFamily: "'Inter Display', 'Inter', sans-serif", fontWeight: 900, fontSize: 64, lineHeight: 1.1, textTransform: "uppercase", color: "#ffffff", WebkitTextStroke: "12px #0c0a0e", paintOrder: "stroke fill", textShadow: "0 5px 0 rgba(0,0,0,0.7)" }}>{HEADER}</div>
  </AbsoluteFill>
);
/** 3-frame flash on a change of place: warm into the home, cold into the base and the night */
const flash = (f: number): [number, string] => { const s = shotAt(f), p = SHOTS[s.id - 2]; if (!p || p.place === s.place) return [0, "#fff"]; const k = f - s.a; return [k < 3 ? [0.15, 0.08, 0.03][k] : 0, s.place === "home" ? "#ffdcae" : "#c4dcff"]; };
const CAPY: Record<string, number> = { ring: 0.80, desk: 0.80, alone: 0.80, his: 0.82, ad: 0.835, dates: 0.84, wire: 0.80, dial: 0.80, wrong: 0.82, drawn: 0.80, end: 0.82 };
export const Santa: React.FC = () => {
  const f = useCurrentFrame(); const ref = useRef<HTMLCanvasElement>(null);
  /* one hold per frame: with a single hold, a set that was still loading left the old picture on the first frame after a cut */
  useLayoutEffect(() => { const h = delayRender("frame " + f, { timeoutInMilliseconds: 280000 }); render(f, W, H).then((c) => { const x = ref.current!.getContext("2d")!; x.drawImage(c, 0, 0, W, H); if (f % 25 === 0) console.log("SANTA", f, JSON.stringify(lastInfo)); continueRender(h); }).catch((e) => { console.error("SANTA", f, e); throw e; }); }, [f]);
  const [fl, col] = flash(f);
  return (<AbsoluteFill style={{ background: "#000" }}><canvas ref={ref} width={W} height={H} style={{ width: "100%", height: "100%" }} />{fl > 0 && <AbsoluteFill style={{ background: col, opacity: fl }} />}<Header /><Captions y={CAPY[shotAt(f).name] ?? 0.79} /></AbsoluteFill>);
};
