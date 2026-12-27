// santa-robbery: captions and header only, on a clear background. The picture comes from tools/frames.mjs (three.js); tools/finish.py lays this on top.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { HEADER, shotAt, TOTAL } from "./story";
import { Captions } from "./captions";
export const ROBBERY_FRAMES = TOTAL;
const Header: React.FC = () => (
  <AbsoluteFill style={{ alignItems: "center", pointerEvents: "none" }}>
    <div style={{ position: "absolute", top: "7.6%", width: "78%", textAlign: "center", fontFamily: "'Inter Display', 'Inter', sans-serif", fontWeight: 900, fontSize: 64, lineHeight: 1.1, textWrap: "balance", textTransform: "uppercase", color: "#ffffff", WebkitTextStroke: "12px #0c0a0e", paintOrder: "stroke fill", textShadow: "0 5px 0 rgba(0,0,0,0.7)" }}>{HEADER}</div>
  </AbsoluteFill>
);
const CAPY: Record<string, number> = { keys: 0.53, caps: 0.855 };
export const Robbery: React.FC = () => { const f = useCurrentFrame(); return (<AbsoluteFill><Header /><Captions y={CAPY[shotAt(f).name] ?? 0.79} /></AbsoluteFill>); };
