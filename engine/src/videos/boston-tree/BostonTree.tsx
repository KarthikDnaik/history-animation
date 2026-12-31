// boston-tree: captions, header and the date chip only, on a clear background. The picture comes from tools/frames.mjs (three.js); tools/finish.py lays this on top.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { HEADER, shotAt, shot, TOTAL, FPS } from "./story";
import { Captions } from "./captions";
export const TREE_FRAMES = TOTAL; const FF = "'Inter Display', 'Inter', sans-serif";
const Header: React.FC = () => (
  <AbsoluteFill style={{ alignItems: "center", pointerEvents: "none" }}>
    <div style={{ position: "absolute", top: "7.6%", width: "82%", textAlign: "center", fontFamily: FF, fontWeight: 900, fontSize: 64, lineHeight: 1.1, textWrap: "balance", textTransform: "uppercase", color: "#ffffff", WebkitTextStroke: "12px #0c0a0e", paintOrder: "stroke fill", textShadow: "0 5px 0 rgba(0,0,0,0.7)" }}>{HEADER}</div>
  </AbsoluteFill>
);
// the one moving number: the clock of 6 December 1917 until the blast, then the years of the trees
const cl = (x: number) => Math.max(0, Math.min(1, x));
const Chip: React.FC = () => { const f = useCurrentFrame(); const A = shot("ship").a, B = shot("was").b, R = shot("rebuild").a, Y = shot("second").a, E = shot("every").a, E2 = shot("every").b, Z = shot("crowd").a; let k = "", v = "", a = 0, b = 0, red = false; if (f >= A && f < B) { /* the ship caught fire about 8:45; the message about 9:04 */ const T = shot("vince").a; const m = f < T ? 8 * 60 + 47 + Math.floor(12 * ((f - A) / (T - A))) : 8 * 60 + 59 + Math.floor(5.3 * ((f - T) / (shot("was").a - T))); k = "Dec 6, 1917"; v = `${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")} AM`; a = A; b = B; red = f >= shot("key").a; } else if (f >= R && f < Y) { k = "Dec"; v = "1918"; a = R; b = Y; } else if (f >= Y && f < Z) { k = "Dec"; v = String(f < E ? 1971 : Math.min(2026, 1971 + Math.floor(56 * cl((f - E) / (E2 - E - 8))))); a = Y; b = Z; } if (!v) return null; const pop = Math.min(1, (f - a) / 5, (b - f) / 4);
  return (<AbsoluteFill style={{ alignItems: "center", pointerEvents: "none" }}><div style={{ position: "absolute", top: "15.6%", opacity: pop, transform: `scale(${0.85 + 0.15 * pop})`, background: red ? "rgba(150,16,22,0.92)" : "rgba(12,10,14,0.82)", border: `4px solid ${red ? "#ffffff" : "#ffd23a"}`, borderRadius: 18, padding: "8px 26px 9px", display: "flex", gap: 18, alignItems: "baseline", fontFamily: FF, fontWeight: 900, textTransform: "uppercase", color: "#ffffff", fontSize: 34, letterSpacing: 1 }}><span>{k}</span><span style={{ color: red ? "#ffffff" : "#ffd23a", fontSize: 48, fontVariantNumeric: "tabular-nums" }}>{v}</span></div></AbsoluteFill>); };
const CAPY: Record<string, number> = {}; void FPS;
export const BostonTree: React.FC = () => { const f = useCurrentFrame(); return (<AbsoluteFill><Header /><Chip /><Captions y={CAPY[shotAt(f).name] ?? 0.79} /></AbsoluteFill>); };
