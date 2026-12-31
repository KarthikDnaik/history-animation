// christmas-drop: captions, header and the moving number only, on a clear background. The picture comes from tools/frames.mjs (three.js); tools/finish.py lays this on top.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { HEADER, shotAt, shot, TOTAL, at, FPS } from "./story";
import { Captions } from "./captions";
export const DROP_FRAMES = TOTAL;
const FF = "'Inter Display', 'Inter', sans-serif";
const Header: React.FC = () => (
  <AbsoluteFill style={{ alignItems: "center", pointerEvents: "none" }}>
    <div style={{ position: "absolute", top: "7.6%", width: "82%", textAlign: "center", fontFamily: FF, fontWeight: 900, fontSize: 64, lineHeight: 1.1, textWrap: "balance", textTransform: "uppercase", color: "#ffffff", WebkitTextStroke: "12px #0c0a0e", paintOrder: "stroke fill", textShadow: "0 5px 0 rgba(0,0,0,0.7)" }}>{HEADER}</div>
  </AbsoluteFill>
);
// the one moving number: the year of the drop, then the boxes of this year
const F = (l: number, w: string) => at(l, w) * FPS; const ez = (x: number) => { const u = Math.max(0, Math.min(1, x)); return u * u * (3 - 2 * u); };
const Chip: React.FC = () => { const f = useCurrentFrame(); const A = shot("year").a, B = shot("person").b, C = shot("boxes").a, D = shot("longest").b; const yr = f >= A && f < B, bx = f >= C && f < D; if (!yr && !bx) return null; const a = yr ? A : C, b = yr ? B : D; const pop = Math.min(1, (f - a) / 5, (b - f) / 4); const nv = F(12, "never"); const y = Math.floor(1952 + 74 * ez((f - (shot("never").a + 6)) / (shot("never").b - 10 - shot("never").a - 6))); void nv; const n = Math.round(300 * ez((f - C) / Math.max(1, shot("boxes").b - 18 - C)));
  return (<AbsoluteFill style={{ alignItems: "center", pointerEvents: "none" }}><div style={{ position: "absolute", top: "15.6%", opacity: pop, transform: `scale(${0.85 + 0.15 * pop})`, background: "rgba(12,10,14,0.82)", border: "4px solid #ffd23a", borderRadius: 18, padding: "8px 26px 9px", display: "flex", gap: 18, alignItems: "baseline", fontFamily: FF, fontWeight: 900, textTransform: "uppercase", color: "#ffffff", fontSize: 34, letterSpacing: 1 }}>{yr ? (<><span>Christmas</span><span style={{ color: "#ffd23a", fontSize: 48, fontVariantNumeric: "tabular-nums" }}>{y}</span></>) : (<><span style={{ color: "#ffd23a", fontSize: 48, fontVariantNumeric: "tabular-nums", minWidth: 92, textAlign: "right" }}>{n}</span><span>boxes</span></>)}</div></AbsoluteFill>); };
const CAPY: Record<string, number> = {};
export const ChristmasDrop: React.FC = () => { const f = useCurrentFrame(); return (<AbsoluteFill><Header /><Chip /><Captions y={CAPY[shotAt(f).name] ?? 0.79} /></AbsoluteFill>); };
