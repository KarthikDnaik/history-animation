// eggnog-riot: captions, header and the clock only, on a clear background. The picture comes from tools/frames.mjs (three.js); tools/finish.py lays this on top.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { HEADER, shotAt, shot, TOTAL, at, FPS } from "./story";
import { Captions } from "./captions";
export const EGGNOG_FRAMES = TOTAL;
const Header: React.FC = () => (
  <AbsoluteFill style={{ alignItems: "center", pointerEvents: "none" }}>
    <div style={{ position: "absolute", top: "7.6%", width: "82%", textAlign: "center", fontFamily: "'Inter Display', 'Inter', sans-serif", fontWeight: 900, fontSize: 64, lineHeight: 1.1, textWrap: "balance", textTransform: "uppercase", color: "#ffffff", WebkitTextStroke: "12px #0c0a0e", paintOrder: "stroke fill", textShadow: "0 5px 0 rgba(0,0,0,0.7)" }}>{HEADER}</div>
  </AbsoluteFill>
);
// the one moving number (rules/look-ladder.md): the clock of that night, minutes after 10 p.m. on 24 December
const F = (l: number, w: string) => at(l, w) * FPS;
const KEYS: [number, number][] = [[shot("quiet").a, 0], [shot("quiet").b - 10, 40], [F(7, "two"), 240], [shot("officer").a, 245], [shot("captain").a, 330], [shot("weapons").a, 375], [shot("pistol").a, 400], [shot("rumor").a, 420], [shot("sober").b, 455], [F(17, "six"), 480], [shot("third").a, 485], [1e6, 485]];
const min = (f: number) => { for (let i = 1; i < KEYS.length; i++) if (f < KEYS[i][0]) { const [a, x] = KEYS[i - 1], [b, y] = KEYS[i]; const u = Math.max(0, (f - a) / (b - a)); return Math.floor(x + (y - x) * u); } return 485; };
const Clock: React.FC = () => { const f = useCurrentFrame(); const A = shot("quiet").a, B = shot("third").a; if (f < A || f >= B) return null; const m = min(f) + 22 * 60; const day = m >= 24 * 60; const h = Math.floor(m / 60) % 24, q = m % 60; const riot = f >= F(9, "bed") && f < shot("drums").a; const pop = Math.min(1, (f - A) / 5); const s6 = f - F(17, "six"); const sc = (0.85 + 0.15 * pop) * (s6 >= 0 && s6 < 8 ? [1.3, 1.25, 1.18, 1.1, 1.06, 1.03, 1.01, 1][Math.floor(s6)] : 1);
  return (<AbsoluteFill style={{ alignItems: "center", pointerEvents: "none" }}><div style={{ position: "absolute", top: "15.6%", opacity: pop, transform: `scale(${sc})`, background: riot ? "rgba(150,16,22,0.92)" : "rgba(12,10,14,0.82)", border: `4px solid ${riot ? "#ffffff" : "#ffd23a"}`, borderRadius: 18, padding: "8px 26px 9px", display: "flex", gap: 18, alignItems: "baseline", fontFamily: "'Inter Display', 'Inter', sans-serif", fontWeight: 900, textTransform: "uppercase", color: "#ffffff", fontSize: 34, letterSpacing: 1 }}><span>Dec {day ? 25 : 24}</span><span style={{ color: riot ? "#ffffff" : "#ffd23a", fontSize: 48, fontVariantNumeric: "tabular-nums", minWidth: 236, textAlign: "right" }}>{((h + 11) % 12) + 1}:{String(q).padStart(2, "0")} {h < 12 ? "AM" : "PM"}</span></div></AbsoluteFill>); };
const CAPY: Record<string, number> = { shoes: 0.62 };
export const EggnogRiot: React.FC = () => { const f = useCurrentFrame(); return (<AbsoluteFill><Header /><Clock /><Captions y={CAPY[shotAt(f).name] ?? 0.79} /></AbsoluteFill>); };
