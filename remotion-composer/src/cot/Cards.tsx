// Chew On This Books concept graphics: charcoal board, cream chalk lines, one mustard accent.
// Every graphic animates from `t` (seconds since the shot started) and `cues` (seconds, same clock),
// so beats land on the narration words that introduce them.
import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile } from "remotion";

export type CardSpec = { type: string; [k: string]: any };
type P = { spec: CardSpec; t: number; cues: Record<string, number>; dur: number; base: string };

const CH = "#22252A", CR = "#F3E9D2", MU = "#D9A441", BR = "#B5523B", SG = "#8FA98F", TE = "#1F5C5C";
const hand: React.CSSProperties = { fontFamily: "CotHand", color: CR };
const sans: React.CSSProperties = { fontFamily: "CotSans", color: CR };
const clamp = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };
const appear = (t: number, at: number, d = 0.45) => interpolate(t, [at, at + d], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
const cue = (c: Record<string, number>, k: string, dflt: number) => (c && c[k] !== undefined ? c[k] : dflt);

const Mug: React.FC<{ size?: number; color?: string }> = ({ size = 120, color = CR }) => (
  <svg width={size} height={size} viewBox="0 0 120 120"><path d="M22 40 h62 v42 a22 22 0 0 1 -22 22 h-18 a22 22 0 0 1 -22 -22 z" fill="none" stroke={color} strokeWidth="7" strokeLinejoin="round" />
    <path d="M84 52 h10 a14 14 0 0 1 0 28 h-10" fill="none" stroke={color} strokeWidth="7" /><path d="M40 14 q8 10 0 20 M58 10 q8 10 0 22" fill="none" stroke={MU} strokeWidth="5" strokeLinecap="round" /></svg>
);
const Book: React.FC<{ size?: number }> = ({ size = 120 }) => (
  <svg width={size} height={size} viewBox="0 0 120 120"><path d="M60 30 q-22 -12 -46 -4 v66 q24 -8 46 4 q22 -12 46 -4 v-66 q-24 -8 -46 4 z M60 30 v66" fill="none" stroke={CR} strokeWidth="7" strokeLinejoin="round" /></svg>
);
const ICONS: Record<string, React.ReactNode> = { mug: <Mug />, book: <Book /> };

const Board: React.FC<{ children: React.ReactNode; bg?: string }> = ({ children, bg = CH }) => (
  <AbsoluteFill style={{ background: bg }}>
    <AbsoluteFill style={{ opacity: 0.07, backgroundImage: "radial-gradient(#F3E9D2 1px, transparent 1px)", backgroundSize: "6px 6px" }} />
    {children}
  </AbsoluteFill>
);

const Lines: React.FC<{ lines: string[]; accent?: string; t: number; at?: number; size?: number; gap?: number }> = ({ lines, accent, t, at = 0.25, size = 104, gap = 0.45 }) => (
  <>
    {lines.map((ln, i) => {
      const p = appear(t, at + i * gap);
      const acc = accent && ln.includes(accent) ? accent : null;
      const [pre, post] = acc ? ln.split(acc) : [ln, ""];
      return (
        <div key={i} style={{ ...hand, fontSize: size, opacity: p, transform: `translateY(${(1 - p) * 24}px) rotate(-1.5deg)`, whiteSpace: "nowrap" }}>
          {pre}{acc && <span style={{ color: MU }}>{acc}</span>}{post}
        </div>
      );
    })}
  </>
);

// ---------------------------------------------------------------- text, quote, rule, title
const TextCard: React.FC<P> = ({ spec, t }) => (
  <Board>
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", flexDirection: "column", gap: 18 }}>
      {spec.kicker && <div style={{ ...sans, fontSize: 40, color: MU, letterSpacing: 4, opacity: appear(t, 0.1), marginBottom: 10 }}>{spec.kicker}</div>}
      <Lines lines={spec.lines} accent={spec.accent} t={t} at={spec.at ?? 0.25} size={spec.size ?? 104} gap={spec.gap ?? 0.45} />
      {spec.credit && <div style={{ ...sans, fontSize: 34, opacity: appear(t, 0.4 + spec.lines.length * 0.45) * 0.85, marginTop: 24 }}>{spec.credit}</div>}
    </AbsoluteFill>
  </Board>
);

// ---------------------------------------------------------------- M02 goals vs systems + compounding
const GoalsSystems: React.FC<P> = ({ t, cues }) => {
  const g = appear(t, cue(cues, "goals", 0.3)), s = appear(t, cue(cues, "systems", 1.6)), c = cue(cues, "curve", 3.5);
  const draw = interpolate(t, [c, c + 3.5], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const pts = Array.from({ length: 61 }, (_, i) => { const x = i / 60; return [140 + x * 760, 820 - (Math.pow(1.065, i) - 1) / (Math.pow(1.065, 60) - 1) * 520]; });
  const path = pts.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");
  return (
    <Board>
      <div style={{ position: "absolute", left: 1060, top: 210, opacity: g }}>
        <svg width="150" height="190"><line x1="20" y1="10" x2="20" y2="185" stroke={CR} strokeWidth="6" /><path d="M20 12 L130 40 L20 70 Z" fill={BR} /></svg>
        <div style={{ ...hand, fontSize: 70, marginTop: 10, textDecoration: s > 0.5 ? "line-through" : "none", textDecorationColor: BR }}>goals</div>
      </div>
      <div style={{ position: "absolute", left: 1350, top: 230, opacity: s }}>
        <svg width="220" height="170" viewBox="0 0 220 170"><path d="M110 20 A70 70 0 1 1 40 90" fill="none" stroke={MU} strokeWidth="9" strokeLinecap="round" /><path d="M24 70 L40 100 L62 74" fill="none" stroke={MU} strokeWidth="9" strokeLinecap="round" /></svg>
        <div style={{ ...hand, fontSize: 70, color: MU }}>systems</div>
      </div>
      <svg width="1920" height="1080" style={{ position: "absolute", inset: 0 }}>
        <line x1="140" y1="820" x2="920" y2="820" stroke={CR} strokeWidth="4" opacity={0.6} />
        <line x1="140" y1="820" x2="140" y2="260" stroke={CR} strokeWidth="4" opacity={0.6} />
        <path d={path} fill="none" stroke={MU} strokeWidth="8" strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - draw} />
      </svg>
      <div style={{ ...hand, position: "absolute", left: 150, top: 840, fontSize: 46, opacity: draw }}>small, every day</div>
    </Board>
  );
};

// ---------------------------------------------------------------- M04 habit stack chain
const Chain: React.FC<P> = ({ spec, t, cues }) => {
  const items: string[] = spec.items;
  return (
    <Board>
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", flexDirection: "row", gap: 40 }}>
        {items.map((it, i) => {
          const p = appear(t, cue(cues, `i${i}`, 0.4 + i * 1.2));
          return (
            <React.Fragment key={i}>
              {i > 0 && <div style={{ ...hand, fontSize: 110, color: MU, opacity: p }}>→</div>}
              <div style={{ opacity: p, transform: `scale(${0.85 + 0.15 * p})`, border: `5px solid ${CR}`, borderRadius: 28, padding: "36px 48px", textAlign: "center", minWidth: 380 }}>
                <div style={{ height: 130, display: "flex", justifyContent: "center" }}>{ICONS[spec.icons[i]] ?? spec.icons[i]}</div>
                <div style={{ ...hand, fontSize: 56, marginTop: 8 }}>{it}</div>
              </div>
            </React.Fragment>
          );
        })}
      </AbsoluteFill>
      {spec.title && <div style={{ ...hand, position: "absolute", left: 0, right: 0, top: 110, textAlign: "center", fontSize: 76, opacity: appear(t, 0.2) }}>{spec.title}</div>}
      {spec.caption && <div style={{ ...hand, position: "absolute", left: 0, right: 0, top: 230, textAlign: "center", fontSize: 58, color: MU, opacity: appear(t, cue(cues, "caption", 2.5)) }}>{spec.caption}</div>}
    </Board>
  );
};

// ---------------------------------------------------------------- M05 / M06 four laws
const LAWS = [["obvious", "👁"], ["attractive", "♥"], ["easy", "⤓"], ["satisfying", "✓"]];
const Laws: React.FC<P> = ({ spec, t, cues }) => {
  const diag = spec.mode === "diagnose" || spec.mode === "attractive";
  return (
    <Board>
      <div style={{ ...hand, position: "absolute", left: 0, right: 0, top: 120, textAlign: "center", fontSize: 72, opacity: appear(t, 0.1) }}>
        {diag ? <>day 13, through the <span style={{ color: MU }}>four laws</span></> : <>the <span style={{ color: MU }}>four laws</span></>}
      </div>
      <AbsoluteFill style={{ flexDirection: "row", justifyContent: "center", alignItems: "center", gap: 46, paddingTop: 80 }}>
        {LAWS.map(([name, icon], i) => {
          const show = diag ? 1 : appear(t, cue(cues, name, 0.6 + i * 0.8));
          const mark = diag ? (spec.mode === "attractive" ? (name === "attractive" ? 1 : 1) : appear(t, cue(cues, name, 99), 0.3)) : appear(t, cue(cues, name, 0.6 + i * 0.8) + 0.3, 0.3);
          const failed = diag && name !== "attractive";
          const color = diag ? (failed ? BR : MU) : MU;
          const glow = spec.mode === "attractive" && name === "attractive" ? 1 + 0.06 * Math.sin(t * 5) : 1;
          return (
            <div key={name} style={{ opacity: show, width: 330, height: 400, border: `5px solid ${CR}`, borderRadius: 26, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", transform: `scale(${glow})`, background: failed && mark > 0.5 ? "rgba(181,82,59,0.12)" : "transparent" }}>
              <div style={{ fontSize: 110, color: CR }}>{icon}</div>
              <div style={{ ...hand, fontSize: 56, marginTop: 6 }}>{name}</div>
              <div style={{ ...hand, fontSize: 120, color, opacity: mark, height: 130, lineHeight: "130px" }}>{failed ? "✕" : "✓"}</div>
            </div>
          );
        })}
      </AbsoluteFill>
    </Board>
  );
};

// ---------------------------------------------------------------- M07 stack tower
const Tower: React.FC<P> = ({ spec, t, cues, dur }) => {
  const blocks: string[] = ["stretch", "plan my day", "clear my inbox", "review my numbers"];
  const mode = spec.mode;
  const top = 740;
  const fall = mode === "topple" ? interpolate(t, [cue(cues, "pull", 0.6), cue(cues, "pull", 0.6) + 1.6], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) }) : 0;
  const slide = mode === "topple" ? interpolate(t, [cue(cues, "pull", 0.6) - 0.5, cue(cues, "pull", 0.6)], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) }) : 0;
  return (
    <Board>
      <div style={{ ...hand, position: "absolute", left: 120, top: 110, fontSize: 64, opacity: appear(t, 0.1) }}>
        {mode === "static" ? <>four habits, <span style={{ color: MU }}>one anchor</span></> : <>boss's habit stack</>}
      </div>
      {/* anchor: coffee */}
      <div style={{ position: "absolute", left: 700 - slide * 900, top: top, width: 520, height: 120, borderRadius: 18, background: MU, display: "flex", alignItems: "center", justifyContent: "center", gap: 18 }}>
        <Mug size={70} color={CH} /><span style={{ ...hand, color: CH, fontSize: 52 }}>coffee</span>
      </div>
      {blocks.map((b, i) => {
        const p = mode === "build" ? appear(t, cue(cues, `b${i}`, 0.6 + i * 1.5), 0.4) : 1;
        const drop = fall * (380 + i * 40);
        const rot = fall * (i % 2 ? 1 : -1) * (14 + i * 9);
        const dx = fall * (i % 2 ? 1 : -1) * (60 + i * 50);
        return (
          <div key={b} style={{ position: "absolute", left: 700 + dx, top: top - 130 * (i + 1) - (1 - p) * 60 + drop, width: 520, height: 116, borderRadius: 18, border: `5px solid ${CR}`, background: CH, opacity: p * (1 - fall * 0.9), transform: `rotate(${rot}deg)`, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <span style={{ ...hand, fontSize: 50, whiteSpace: "nowrap" }}>{b}</span>
          </div>
        );
      })}
      {mode === "topple" && <div style={{ ...hand, position: "absolute", left: 0, right: 0, top: 420, textAlign: "center", fontSize: 92, color: MU, opacity: appear(t, cue(cues, "pull", 0.6) + 1.8) }}>no anchor, no stack</div>}
      {mode === "static" && <div style={{ ...hand, position: "absolute", left: 1260, top: 770, fontSize: 52, color: MU, opacity: appear(t, 1.2) }}>← everything rests here</div>}
    </Board>
  );
};

// ---------------------------------------------------------------- M09 study card
const Study: React.FC<P> = ({ t, cues }) => {
  const d1 = interpolate(t, [0.6, 4.0], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const d2 = interpolate(t, [cue(cues, "often", 6), cue(cues, "often", 6) + 2.5], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const curve = (dips: number[], cap: number) => Array.from({ length: 85 }, (_, i) => {
    let v = cap * (1 - Math.exp(-i / 22));
    for (const d of dips) v -= i >= d ? (cap * 0.035) : 0;
    return [200 + i * 17, 840 - v * 520];
  });
  const toPath = (pts: number[][]) => pts.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");
  return (
    <Board>
      <div style={{ ...sans, position: "absolute", left: 200, top: 110, fontSize: 40, color: MU, letterSpacing: 2 }}>LALLY ET AL., 2010 · UNIVERSITY COLLEGE LONDON</div>
      <div style={{ ...hand, position: "absolute", left: 200, top: 170, fontSize: 56 }}>how automatic a new habit feels, over 84 days</div>
      <svg width="1920" height="1080" style={{ position: "absolute", inset: 0 }}>
        <line x1="200" y1="840" x2="1660" y2="840" stroke={CR} strokeWidth="4" opacity={0.6} />
        <path d={toPath(curve([30], 1))} fill="none" stroke={MU} strokeWidth="9" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - d1} strokeLinecap="round" />
        <path d={toPath(curve([10, 18, 26, 34, 42, 50, 58, 66, 74], 0.78))} fill="none" stroke={CR} strokeWidth="6" opacity={0.75} pathLength={1} strokeDasharray="1" strokeDashoffset={1 - d2} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <div style={{ ...hand, position: "absolute", left: 760, top: 300, fontSize: 48, color: MU, opacity: d1 }}>missed one day</div>
      <div style={{ ...hand, position: "absolute", left: 1300, top: 520, fontSize: 48, opacity: d2 }}>missed often</div>
      <div style={{ ...sans, position: "absolute", left: 200, top: 880, fontSize: 30, opacity: 0.7 }}>illustrative shape of the reported finding, not the study's data</div>
    </Board>
  );
};

// ---------------------------------------------------------------- M10 tracker spotlight
const Spotlight: React.FC<P> = ({ spec, t, base }) => {
  const p = appear(t, 0.2, 0.8);
  const { x, y, w, h } = spec.box;
  return (
    <AbsoluteFill>
      <Img src={staticFile(`${base}/${spec.img}`)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      <svg width="1920" height="1080" style={{ position: "absolute", inset: 0 }}>
        <defs><mask id="hole"><rect width="1920" height="1080" fill="white" /><rect x={x - 14} y={y - 14} width={w + 28} height={h + 28} rx="16" fill="black" /></mask></defs>
        <rect width="1920" height="1080" fill={CH} opacity={0.78 * p} mask="url(#hole)" />
        <rect x={x - 14} y={y - 14} width={w + 28} height={h + 28} rx="16" fill="none" stroke={MU} strokeWidth="8" opacity={p} />
      </svg>
      <div style={{ ...hand, position: "absolute", left: x - 520, top: y - 260, fontSize: 64, color: MU, opacity: appear(t, 1.0) }}>the only thing you see</div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- C01 four-week grids
const Grid: React.FC<{ x: number; label: string; pattern: string; t: number; t0: number; t1: number; color: string }> = ({ x, label, pattern, t, t0, t1, color }) => {
  const shown = Math.floor(interpolate(t, [t0, t1], [0, 28], clamp));
  return (
    <div style={{ position: "absolute", left: x, top: 230 }}>
      <div style={{ ...hand, fontSize: 56, marginBottom: 18, opacity: appear(t, t0 - 0.4) }}>{label}</div>
      {[0, 1, 2, 3].map((r) => (
        <div key={r} style={{ display: "flex", gap: 10, marginBottom: 10 }}>
          <div style={{ ...sans, fontSize: 24, width: 90, opacity: 0.7, alignSelf: "center" }}>week {r + 1}</div>
          {Array.from({ length: 7 }, (_, c) => {
            const i = r * 7 + c, v = pattern[i];
            const on = i < shown;
            const bg = !on ? "transparent" : v === "F" ? color : v === "S" ? "transparent" : "transparent";
            return (
              <div key={c} style={{ width: 82, height: 82, borderRadius: 10, border: `4px solid ${on && v === "B" ? BR : "rgba(243,233,210,0.55)"}`, background: bg, display: "flex", alignItems: "center", justifyContent: "center" }}>
                {on && v === "S" && <div style={{ width: 30, height: 30, borderRadius: 6, background: color }} />}
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
};
const Weeks: React.FC<P> = ({ t, cues }) => {
  // F = full day, B = blank, S = small (floor) mark. Bad Thursday = week 3, day 4 (index 17).
  const left = "FFFFFFF" + "FFFFFFF" + "FFFB" + "FBB" + "BFBBBBB";
  const right = "FFFFFFF" + "FFFFFFF" + "FFFS" + "FFF" + "FFFFFFF";
  const L0 = cue(cues, "left", 2), R0 = cue(cues, "right", 22), G = cue(cues, "good", 40), Z = cue(cues, "zero", 44);
  const count = (s: string, ch: string[]) => s.split("").filter((c) => ch.includes(c)).length;
  return (
    <Board>
      <Grid x={110} label="all-or-nothing" pattern={left} t={t} t0={L0} t1={L0 + 12} color={CR} />
      <Grid x={1010} label="with a floor" pattern={right} t={t} t0={R0} t1={R0 + 10} color={MU} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 740, display: "flex", justifyContent: "space-around", opacity: appear(t, G) }}>
        <div style={{ ...hand, fontSize: 52 }}>good days: <b>{count(left, ["F"])}</b></div>
        <div style={{ ...hand, fontSize: 52 }}>good days: <b>{count(right, ["F"])}</b></div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 815, display: "flex", justifyContent: "space-around", opacity: appear(t, Z) }}>
        <div style={{ ...hand, fontSize: 52, color: BR }}>zero days: <b>{count(left, ["B"])}</b></div>
        <div style={{ ...hand, fontSize: 52, color: MU }}>zero days: <b>{count(right, ["B"])}</b></div>
      </div>
    </Board>
  );
};

// ---------------------------------------------------------------- M12 floor diagram
const Floor: React.FC<P> = ({ t, cues }) => {
  const rows = [["ten pages", "one page"], ["the full walk", "put on shoes"], ["two hundred words", "one sentence"]];
  const f = appear(t, cue(cues, "floor", 6), 0.8);
  return (
    <Board>
      <div style={{ ...hand, position: "absolute", left: 0, right: 0, top: 110, textAlign: "center", fontSize: 72 }}>the <span style={{ color: MU }}>two-minute</span> rule, as a floor</div>
      {rows.map(([full, small], i) => {
        const p = appear(t, cue(cues, `r${i}`, 1 + i * 1.2));
        return (
          <div key={i} style={{ position: "absolute", left: 140, top: 290 + i * 140, display: "flex", alignItems: "center", gap: 40, opacity: p }}>
            <div style={{ ...hand, fontSize: 60, width: 720, textAlign: "right", whiteSpace: "nowrap" }}>{full}</div>
            <div style={{ ...hand, fontSize: 70, color: MU }}>→</div>
            <div style={{ ...hand, fontSize: 60, color: MU, whiteSpace: "nowrap" }}>{small}</div>
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 220, right: 220, top: 760, height: 8, background: MU, opacity: f, transform: `scaleX(${f})`, transformOrigin: "left" }} />
      <div style={{ ...hand, position: "absolute", left: 220, top: 785, fontSize: 52, color: MU, opacity: f }}>the least it can shrink to</div>
    </Board>
  );
};

// ---------------------------------------------------------------- M13 rewind
const Rewind: React.FC<P> = ({ t }) => {
  const spin = t * 540;
  return (
    <Board bg={BR}>
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", flexDirection: "column", gap: 20 }}>
        <div style={{ fontSize: 180, color: CR, transform: `rotate(${-spin}deg)` }}>↺</div>
        <div style={{ ...hand, fontSize: 110, opacity: appear(t, 0.2) }}>day 13, again</div>
      </AbsoluteFill>
    </Board>
  );
};

// ---------------------------------------------------------------- M14 three questions
const Questions: React.FC<P> = ({ t, cues }) => {
  const qs = ["the smallest version that still counts?", "a backup anchor for bad days?", "where will you write it down?"];
  return (
    <Board>
      <div style={{ ...hand, position: "absolute", left: 160, top: 110, fontSize: 72, color: MU, opacity: appear(t, 0.2) }}>your turn</div>
      {qs.map((q, i) => (
        <div key={i} style={{ ...hand, position: "absolute", left: 160, top: 290 + i * 170, fontSize: 70, opacity: appear(t, cue(cues, `q${i}`, 2 + i * 3)) }}>
          <span style={{ color: MU }}>{i + 1}.</span> {q}
        </div>
      ))}
      <div style={{ ...hand, position: "absolute", left: 160, top: 840, fontSize: 60, color: MU, opacity: appear(t, cue(cues, "small", 20)) }}>one page · one push-up · one sentence</div>
    </Board>
  );
};

// ---------------------------------------------------------------- M15 verdict
const Verdict: React.FC<P> = ({ t, cues }) => {
  const rows = [["works when", "your days look alike", SG], ["breaks when", "the anchor goes", BR], ["so", "a full version + a bad-day version", MU]];
  return (
    <Board>
      <div style={{ ...hand, position: "absolute", left: 160, top: 110, fontSize: 72, color: MU }}>the verdict</div>
      {rows.map(([k, v, c], i) => (
        <div key={i} style={{ position: "absolute", left: 160, top: 300 + i * 180, display: "flex", alignItems: "baseline", gap: 34, opacity: appear(t, cue(cues, `v${i}`, 0.6 + i * 4)) }}>
          <div style={{ ...sans, fontSize: 44, color: c as string, width: 400, letterSpacing: 2, whiteSpace: "nowrap" }}>{(k as string).toUpperCase()}</div>
          <div style={{ ...hand, fontSize: 72, whiteSpace: "nowrap" }}>{v}</div>
        </div>
      ))}
    </Board>
  );
};

// ---------------------------------------------------------------- M16 end card
const EndCard: React.FC<P> = ({ spec, t, base }) => (
  <AbsoluteFill style={{ background: TE }}>
    <Img src={staticFile(`${base}/${spec.img}`)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
    <div style={{ position: "absolute", left: 960, top: 170, width: 900 }}>
      <div style={{ ...sans, fontSize: 40, color: MU, letterSpacing: 4, opacity: appear(t, 0.2) }}>CHEW ON THIS BOOKS</div>
      <div style={{ ...hand, fontSize: 64, marginTop: 20, opacity: appear(t, 0.6), lineHeight: 1.2, whiteSpace: "nowrap" }}>good days build habits.<br />bad days decide whether<br />they <span style={{ color: MU }}>survive</span>.</div>
      <div style={{ ...hand, fontSize: 52, marginTop: 40, opacity: appear(t, 2.2) }}>subscribe for the next book</div>
      <div style={{ ...sans, fontSize: 34, marginTop: 34, color: MU, letterSpacing: 2, opacity: appear(t, 2.9) }}>IN THE COMMENTS</div>
      <div style={{ ...hand, fontSize: 44, marginTop: 8, opacity: appear(t, 3.1), lineHeight: 1.25 }}>where are you watching from?<br />which book do we challenge next?</div>
    </div>
  </AbsoluteFill>
);

const REG: Record<string, React.FC<P>> = {
  text: TextCard, goals_systems: GoalsSystems, chain: Chain, laws: Laws, tower: Tower, study: Study,
  spotlight: Spotlight, weeks: Weeks, floor: Floor, rewind: Rewind, questions: Questions, verdict: Verdict, end: EndCard,
};

export const CotCard: React.FC<P> = (p) => {
  const C = REG[p.spec?.type];
  if (!C) return <TextCard {...p} spec={{ type: "text", lines: [`[${p.spec?.type || "graphic"}]`] }} />;
  return <C {...p} />;
};
