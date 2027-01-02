// simpson-donkey: captions, header and the moving number only, on a clear background. The picture comes from tools/frames.mjs (three.js); tools/finish.py lays this on top.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { HEADER, shotAt, shot, TOTAL, at, FPS } from "./story";
import { Captions } from "./captions";
export const DONKEY_FRAMES = TOTAL;
const Header: React.FC = () => (
  <AbsoluteFill style={{ alignItems: "center", pointerEvents: "none" }}>
    <div style={{ position: "absolute", top: "7.2%", width: "84%", textAlign: "center", fontFamily: "'Inter Display', 'Inter', sans-serif", fontWeight: 900, fontSize: 60, lineHeight: 1.1, textWrap: "balance", textTransform: "uppercase", color: "#ffffff", WebkitTextStroke: "12px #0c0a0e", paintOrder: "stroke fill", textShadow: "0 5px 0 rgba(0,0,0,0.7)" }}>{HEADER}</div>
  </AbsoluteFill>
);
// the one moving number (rules/look-ladder.md): days ashore, 25 April = 0 to 19 May = 24; then the years until somebody got a medal
type H = { label: string; v: string; red?: boolean; from: number };
const ln = (a: number, b: number, f: number) => Math.min(1, Math.max(0, (f - a) / (b - a)));
const hud = (f: number): H | null => {
  const a = shot("landed").a, hide = shot("name").a, d = shot("days").a, al = shot("alone").a, ph = shot("photo").a, c = shot("case"), dk = shot("donkey").a;
  if (f < a) return null;
  if (f < hide) { const K: [number, number][] = [[a, 1], [shot("loaded").a, 2], [shot("worked").a, 3], [shot("mules").a, 8], [shot("day").a, 10], [shot("down").b, 17], [hide, 20]]; let v = 1; for (let i = 1; i < K.length; i++) if (f >= K[i - 1][0]) v = Math.floor(K[i - 1][1] + (K[i][1] - K[i - 1][1]) * ln(K[i - 1][0], K[i][0], f)); return { label: "Days at Gallipoli", v: String(v), from: a }; }
  if (f < d) return null;
  if (f < ph) { const four = at(10, "four") * FPS; const red = f >= al; return { label: "Days at Gallipoli", v: String(Math.min(24, Math.floor(20 + 4.001 * ln(d, four, f)))), red, from: red ? al : d }; }
  if (f < c.a || f >= dk) return null;
  return { label: "Years later", v: String(Math.round(82 * (1 - Math.pow(1 - ln(c.a + 3, at(13, "seven") * FPS + 6, f), 2)))), from: c.a };
};
const Hud: React.FC = () => { const f = useCurrentFrame(); const h = hud(f); if (!h) return null; const k = f - h.from; const pop = Math.min(1, k / 5); const sc = (0.85 + 0.15 * pop) * (h.red && k < 8 ? [1.3, 1.26, 1.18, 1.11, 1.06, 1.03, 1.01, 1][Math.floor(k)] : 1);
  return (<AbsoluteFill style={{ alignItems: "center", pointerEvents: "none" }}><div style={{ position: "absolute", top: "15.2%", opacity: h.red ? 1 : pop, transform: `scale(${sc})`, background: h.red ? "#b5121b" : "rgba(12,10,14,0.82)", border: `4px solid ${h.red ? "#ffffff" : "#ffd23a"}`, borderRadius: 18, padding: "8px 26px 9px", display: "flex", gap: 16, alignItems: "baseline", fontFamily: "'Inter Display', 'Inter', sans-serif", fontWeight: 900, textTransform: "uppercase", color: "#ffffff", fontSize: 34, letterSpacing: 1, whiteSpace: "nowrap" }}><span>{h.label}</span><span style={{ color: h.red ? "#ffffff" : "#ffd23a", fontSize: 48, fontVariantNumeric: "tabular-nums", minWidth: 62, textAlign: "right" }}>{h.v}</span></div></AbsoluteFill>); };
const CAPY: Record<string, number> = { bullets: 0.80, photo: 0.85 };
export const SimpsonDonkey: React.FC = () => { const f = useCurrentFrame(); return (<AbsoluteFill><Header /><Hud /><Captions y={CAPY[shotAt(f).name] ?? 0.79} /></AbsoluteFill>); };
