// Chew On This Books — flat editorial still-image renderer (pilot test).
// Reads a shared timeline (scenes, labels, cover pop, captions, one pre-mixed audio track).
import React from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { CotCard } from "./cot/Cards";

type Scene = { id: string; img: string; kind?: string; ease?: string; xfade?: number; asset?: string; spec?: Record<string, any>; cues?: Record<string, number>; start: number; end: number; move: string; from: number; to: number; x: [number, number] };
type Cover = { id?: string; src: string; start: number; end: number; x: number; y: number; h: number };
type Card = { type?: string; lines?: string[]; accent?: string; [k: string]: any };
type Label = { id: string; text: string; start: number; end: number; x: number; y: number; color: string; size: number };
type Cap = { start: number; end: number; text: string };
export type CotPilotProps = {
  [key: string]: unknown;
  base: string;
  duration: number;
  audio: string;
  xfade: number;
  scenes: Scene[];
  labels: Label[];
  cover?: Cover;
  covers?: Cover[];
  cards?: Record<string, Card>;
  captions: Cap[];
  captionStyle: { size: number; color: string; bg: string; bottom: number };
};

const fontFaces = (base: string) => `
@font-face { font-family: 'CotHand'; src: url('${staticFile(base + "/assets/fonts/segoeprb.ttf")}'); }
@font-face { font-family: 'CotSans'; src: url('${staticFile(base + "/assets/fonts/segoeuib.ttf")}'); }
`;

const ease = Easing.bezier(0.45, 0, 0.55, 1);

// Concept card: charcoal board, cream handwritten lines, one mustard accent phrase.
const TextCard: React.FC<{ card?: Card; fallback: string; t: number }> = ({ card, fallback, t }) => {
  const lines = card?.lines ?? [`[${fallback}]`];
  return (
    <AbsoluteFill style={{ background: "#22252A", justifyContent: "center", alignItems: "center", flexDirection: "column", gap: 18 }}>
      {lines.map((ln, i) => {
        const p = interpolate(t, [0.25 + i * 0.45, 0.75 + i * 0.45], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
        const acc = card?.accent && ln.includes(card.accent) ? card.accent : null;
        const [pre, post] = acc ? ln.split(acc) : [ln, ""];
        return (
          <div key={i} style={{ fontFamily: "CotHand", fontSize: 104, color: "#F3E9D2", opacity: p, transform: `translateY(${(1 - p) * 24}px) rotate(-1.5deg)`, whiteSpace: "nowrap" }}>
            {pre}{acc && <span style={{ color: "#D9A441" }}>{acc}</span>}{post}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

export const CotPilot: React.FC<CotPilotProps> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const src = (s: string) => staticFile(`${p.base}/${s}`);

  return (
    <AbsoluteFill style={{ background: "#F3E9D2" }}>
      <style>{fontFaces(p.base)}</style>

      {p.scenes.map((s, i) => {
        const xf = i === 0 ? 0 : (s.xfade ?? p.xfade);
        const visibleFrom = s.start - xf;
        if (t < visibleFrom || t >= s.end) return null;
        const prog = interpolate(t, [s.start - xf, s.end], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: s.ease === "out" ? Easing.out(Easing.quad) : ease });
        const scale = s.from + (s.to - s.from) * prog;
        const tx = s.x[0] + (s.x[1] - s.x[0]) * prog;
        const opacity = xf === 0 ? 1 : interpolate(t, [s.start - xf, s.start], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        return (
          <AbsoluteFill key={s.id} style={{ overflow: "hidden", opacity, zIndex: i + 1 }}>
            {s.kind === "card" || s.kind === "chart" ? (
              <AbsoluteFill style={{ transform: `scale(${1 + 0.03 * prog})` }}>
              <CotCard spec={{ type: "text", ...((p.cards || {})[s.asset || ""] || { lines: [`[${s.asset}]`] }), ...(s.spec || {}) } as any}
                t={t - s.start} cues={s.cues || {}} dur={s.end - s.start} base={p.base} />
              </AbsoluteFill>
            ) : (
              <Img src={src(s.img)} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `translateX(${tx}px) scale(${scale})` }} />
            )}
          </AbsoluteFill>
        );
      })}

      {/* real book cover pop-in */}
      {(p.covers || (p.cover ? [p.cover] : [])).map((cv, ci) => t >= cv.start && t < cv.end && (() => {
        const f = Math.round((t - cv.start) * fps);
        const pop = spring({ frame: f, fps, config: { damping: 14, stiffness: 140 } });
        const out = interpolate(t, [cv.end - 0.35, cv.end], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        return (
          <div key={ci} style={{ position: "absolute", left: cv.x, top: cv.y, height: cv.h, zIndex: 1000, opacity: out,
            transform: `scale(${0.6 + 0.4 * pop}) rotate(${(1 - pop) * -6 - 2}deg)`, transformOrigin: "center bottom",
            boxShadow: "14px 16px 0 rgba(34,37,42,0.35)", border: "4px solid #3B2A1E" }}>
            <Img src={src(cv.src)} style={{ height: "100%", display: "block" }} />
          </div>
        );
      })())}

      {/* handwritten labels */}
      {p.labels.map((l) => {
        if (t < l.start || t >= l.end) return null;
        const inP = interpolate(t, [l.start, l.start + 0.35], [0, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
        const outP = interpolate(t, [l.end - 0.3, l.end], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        return (
          <div key={l.id} style={{ position: "absolute", left: l.x, top: l.y, zIndex: 1100, fontFamily: "CotHand", fontSize: l.size,
            color: l.color, opacity: inP * outP, transform: `translateY(${(1 - inP) * 18}px) rotate(-2deg)`, whiteSpace: "nowrap" }}>
            {l.text}
          </div>
        );
      })}

      {/* captions */}
      {p.captions.filter((c) => c.end - c.start >= 0.4).map((c, i) => {
        if (t < c.start || t >= c.end) return null;
        return (
          <div key={i} style={{ position: "absolute", left: 0, right: 0, bottom: p.captionStyle.bottom, display: "flex", justifyContent: "center", zIndex: 1200 }}>
            <div style={{ fontFamily: "CotSans", fontSize: p.captionStyle.size, color: p.captionStyle.color, background: p.captionStyle.bg,
              padding: "10px 26px", borderRadius: 14, maxWidth: 1400, textAlign: "center", lineHeight: 1.25 }}>
              {c.text}
            </div>
          </div>
        );
      })}

      <Audio src={src(p.audio)} />
    </AbsoluteFill>
  );
};
