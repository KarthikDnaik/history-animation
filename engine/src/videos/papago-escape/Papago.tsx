// papago-escape: captions, header and the moving number, on a clear background. The picture comes from tools/frames.mjs (three.js).
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { HEADER, shotAt, shot, TOTAL, cue, FPS } from "./story";
import { Captions } from "./captions";
export const PAPAGO_FRAMES = TOTAL;
const Header: React.FC = () => (
  <AbsoluteFill style={{ alignItems: "center", pointerEvents: "none" }}>
    <div style={{ position: "absolute", top: "7.6%", width: "78%", textAlign: "center", fontFamily: "'Inter Display', 'Inter', sans-serif", fontWeight: 900, fontSize: 64, lineHeight: 1.1, textWrap: "balance", textTransform: "uppercase", color: "#ffffff", WebkitTextStroke: "12px #0c0a0e", paintOrder: "stroke fill", textShadow: "0 5px 0 rgba(0,0,0,0.7)" }}>{HEADER}</div>
  </AbsoluteFill>
);
const T = (n: string, line: number, w: string) => shot(n).a + cue(n, line, w) * FPS;
const sm = (a: number, b: number, f: number) => { const u = Math.min(1, Math.max(0, (f - a) / (b - a))); return u * u * (3 - 2 * u); };
const ln = (a: number, b: number, f: number) => Math.min(1, Math.max(0, (f - a) / (b - a)));
type H = { label: string; v: string; red?: boolean; from: number };
/** one true number that keeps moving under the header: who and where, then feet of tunnel, then days free, then the price */
const hud = (f: number): H | null => {
  const g = shot("guards").a, dig = shot("dig").a, party = shot("party").a, out = shot("out").a, wash = shot("wash").a, cb = shot("cowboys").a, cave = shot("cave").a, acc = Math.round(T("accent", 19, "accent")), bread = shot("bread").a, tl = shot("tally");
  if (f < g) return null;
  if (f < dig) return { label: "German POWs", v: "Arizona, 1944", from: g };
  if (f < party) { const v = Math.round(12 + 166 * ln(dig, T("feet", 8, "seventyeight"), f)); return { label: "Tunnel", v: `${Math.min(178, v)} feet`, from: dig }; }
  if (f < out) return { label: "Escaped", v: `${Math.min(25, Math.round(25 * ln(shot("under").a, out - 4, f)))} men`, from: party };
  if (f < cave) { const hunt = f >= cb; const v = f < shot("walked").a ? Math.round(3 * ln(shot("river").a, shot("walked").a, f)) : Math.round(3 + 13 * sm(shot("walked").a, wash - 4, f)); return { label: hunt ? "Caught: day" : "Days free", v: String(v), red: hunt, from: hunt ? cb : out }; }
  if (f < bread) { const c = f >= acc; return { label: c ? "Caught: day" : "Days free", v: String(Math.round(16 + 20 * ln(cave, shot("asks").a - 6, f))), red: c, from: c ? acc : cave }; }
  const lt = (f - tl.a) / FPS; const n = f < tl.a ? Math.round(1 + 29 * sm(bread + 6, tl.a - 6, f)) : Math.min(36, 30 + Math.max(0, Math.floor((lt - 0.15) / 0.47 + 0.38)));
  return { label: "Bread and water: day", v: String(n), from: bread };
};
const Hud: React.FC = () => { const f = useCurrentFrame(); const h = hud(f); if (!h) return null; const k = f - h.from; const pop = Math.min(1, k / 5); const sc = (0.85 + 0.15 * pop) * (h.red && k < 8 ? [1.3, 1.26, 1.18, 1.11, 1.06, 1.03, 1.01, 1][Math.floor(k)] : 1); const x = h.red && k < 9 ? [10, -9, 7, -5, 4, -3, 2, -1, 0][Math.floor(k)] : 0;
  return (<AbsoluteFill style={{ alignItems: "center", pointerEvents: "none" }}><div style={{ position: "absolute", top: "15.6%", opacity: h.red ? 1 : pop, transform: `translateX(${x}px) scale(${sc})`, background: h.red ? "#b5121b" : "rgba(12,10,14,0.82)", border: `4px solid ${h.red ? "#ffffff" : "#ffd23a"}`, borderRadius: 18, padding: "8px 26px 9px", display: "flex", gap: 16, alignItems: "baseline", fontFamily: "'Inter Display', 'Inter', sans-serif", fontWeight: 900, textTransform: "uppercase", color: "#ffffff", fontSize: 34, letterSpacing: 1, whiteSpace: "nowrap" }}><span>{h.label}</span><span style={{ color: h.red ? "#ffffff" : "#ffd23a", fontSize: /^\d/.test(h.v) ? 48 : 34, fontVariantNumeric: "tabular-nums" }}>{h.v}</span></div></AbsoluteFill>); };
const CAPY: Record<string, number> = {};
export const Papago: React.FC = () => { const f = useCurrentFrame(); return (<AbsoluteFill><Header /><Hud /><Captions y={CAPY[shotAt(f).name] ?? 0.79} /></AbsoluteFill>); };
