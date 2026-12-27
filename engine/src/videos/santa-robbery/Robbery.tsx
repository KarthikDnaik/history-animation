// santa-robbery: captions and header only, on a clear background. The picture comes from tools/frames.mjs (three.js); tools/finish.py lays this on top.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { HEADER, shotAt, shot, TOTAL, cue, FPS } from "./story";
import { Captions } from "./captions";
export const ROBBERY_FRAMES = TOTAL;
const Header: React.FC = () => (
  <AbsoluteFill style={{ alignItems: "center", pointerEvents: "none" }}>
    <div style={{ position: "absolute", top: "7.6%", width: "78%", textAlign: "center", fontFamily: "'Inter Display', 'Inter', sans-serif", fontWeight: 900, fontSize: 64, lineHeight: 1.1, textWrap: "balance", textTransform: "uppercase", color: "#ffffff", WebkitTextStroke: "12px #0c0a0e", paintOrder: "stroke fill", textShadow: "0 5px 0 rgba(0,0,0,0.7)" }}>{HEADER}</div>
  </AbsoluteFill>
);
// one number that keeps moving while the story does (rules/look-ladder.md): what the gang is holding, from the moment they walk in to the moment it is gone
const T = (n: string, line: number, w: string) => shot(n).a + cue(n, line, w) * FPS;
const IN = shot("three").a, UP0 = shot("cash").a + 4, UP1 = shot("cash").b - 8, GONE = T("left", 17, "left"), OUT = shot("twelve").b;
export const loot = (f: number) => { const u = Math.min(1, Math.max(0, (f - UP0) / (UP1 - UP0))); return f >= GONE ? 0 : Math.round((12000 * u * u * (3 - 2 * u)) / 40) * 40; };
const Loot: React.FC = () => { const f = useCurrentFrame(); if (f < IN || f >= OUT) return null; const gone = f >= GONE, v = loot(f), k = f - GONE; const pop = Math.min(1, (f - IN) / 5); const sc = (0.85 + 0.15 * pop) * (gone && k < 8 ? [1.35, 1.3, 1.2, 1.12, 1.06, 1.03, 1.01, 1][Math.floor(k)] : 1); const x = gone && k < 9 ? [10, -9, 7, -5, 4, -3, 2, -1, 0][Math.floor(k)] : 0;
  return (<AbsoluteFill style={{ alignItems: "center", pointerEvents: "none" }}><div style={{ position: "absolute", top: "15.6%", opacity: pop, transform: `translateX(${x}px) scale(${sc})`, background: gone ? "#b5121b" : "rgba(12,10,14,0.82)", border: `4px solid ${gone ? "#ffffff" : "#ffd23a"}`, borderRadius: 18, padding: "8px 26px 9px", display: "flex", gap: 16, alignItems: "baseline", fontFamily: "'Inter Display', 'Inter', sans-serif", fontWeight: 900, textTransform: "uppercase", color: "#ffffff", fontSize: 34, letterSpacing: 1 }}><span>Stolen</span><span style={{ color: gone ? "#ffffff" : "#ffd23a", fontSize: 48, fontVariantNumeric: "tabular-nums", minWidth: f >= UP0 && !gone ? 178 : 0, textAlign: "right" }}>${v.toLocaleString("en-US")}</span></div></AbsoluteFill>); };
const CAPY: Record<string, number> = { keys: 0.53, caps: 0.855 };
export const Robbery: React.FC = () => { const f = useCurrentFrame(); return (<AbsoluteFill><Header /><Loot /><Captions y={CAPY[shotAt(f).name] ?? 0.79} /></AbsoluteFill>); };
