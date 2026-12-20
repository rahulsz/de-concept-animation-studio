import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { FONT_MONO, FONT_TITLE } from "../components/sketch/theme";

export interface CodeLineSpec {
  text: string;
  revealFrame: number;
  highlightUntilFrame?: number;
  tone?: "normal" | "accent" | "warn" | "comment" | "good";
}

export const DarkCodeEditor: React.FC<{
  x: number;
  y: number;
  width: number;
  height: number;
  filename: string;
  badge?: string;
  lines: CodeLineSpec[];
  spotlightLineTimeline?: Array<{ frame: number; lineIndex: number }>;
  startFrame?: number;
}> = ({
  x,
  y,
  width,
  height,
  filename,
  badge = "PySpark",
  lines,
  spotlightLineTimeline = [],
  startFrame = 0,
}) => {
  const frame = useCurrentFrame();

  const headerOpacity = interpolate(frame, [startFrame, startFrame + 10], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  let activeIdx = spotlightLineTimeline[0]?.lineIndex ?? -1;
  for (let i = 0; i < spotlightLineTimeline.length; i++) {
    const curr = spotlightLineTimeline[i];
    const next = spotlightLineTimeline[i + 1];
    if (frame >= curr.frame) {
      if (next && frame < next.frame) {
        const moveSpan = Math.min(12, Math.max(1, next.frame - curr.frame));
        if (frame >= next.frame - moveSpan) {
          const p = interpolate(
            frame,
            [next.frame - moveSpan, next.frame],
            [0, 1],
            {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: Easing.inOut(Easing.cubic),
            },
          );
          activeIdx = curr.lineIndex + (next.lineIndex - curr.lineIndex) * p;
        } else {
          activeIdx = curr.lineIndex;
        }
        break;
      }
      activeIdx = curr.lineIndex;
    }
  }

  const lineHeight = 31;

  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width,
        height,
        borderRadius: 16,
        backgroundColor: "#0F172A",
        border: "2.5px solid #38BDF8",
        boxShadow: "0 20px 44px rgba(15, 23, 42, 0.35)",
        overflow: "hidden",
        opacity: headerOpacity,
        zIndex: 10,
      }}
    >
      <div
        style={{
          height: 40,
          backgroundColor: "#1E293B",
          borderBottom: "1px solid #334155",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 16px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ width: 11, height: 11, borderRadius: 6, background: "#EF4444" }} />
          <span style={{ width: 11, height: 11, borderRadius: 6, background: "#F59E0B" }} />
          <span style={{ width: 11, height: 11, borderRadius: 6, background: "#22C55E" }} />
          <span
            style={{
              marginLeft: 10,
              fontFamily: FONT_MONO,
              fontSize: 13,
              color: "#CBD5E1",
              fontWeight: 600,
            }}
          >
            {filename}
          </span>
        </div>
        <span
          style={{
            fontFamily: FONT_MONO,
            fontSize: 12,
            fontWeight: 700,
            color: "#38BDF8",
            backgroundColor: "#0F172A",
            padding: "3px 10px",
            borderRadius: 999,
            border: "1px solid #38BDF8",
          }}
        >
          {badge}
        </span>
      </div>

      <div style={{ position: "relative", padding: "14px 18px" }}>
        {activeIdx >= 0 && (
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: 14 + activeIdx * lineHeight,
              height: lineHeight,
              backgroundColor: "rgba(56, 189, 248, 0.16)",
              borderLeft: "4px solid #38BDF8",
              pointerEvents: "none",
            }}
          />
        )}

        {lines.map((line, i) => {
          const revealPct = interpolate(
            frame,
            [line.revealFrame, line.revealFrame + 14],
            [0, 100],
            {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: Easing.out(Easing.cubic),
            },
          );
          const colorMap: Record<NonNullable<CodeLineSpec["tone"]>, string> = {
            normal: "#E2E8F0",
            accent: "#38BDF8",
            warn: "#FBBF24",
            comment: "#94A3B8",
            good: "#4ADE80",
          };
          const color = colorMap[line.tone ?? "normal"];
          const isFocused = activeIdx >= 0 && Math.abs(activeIdx - i) < 0.6;

          return (
            <div
              key={i}
              style={{
                height: lineHeight,
                display: "flex",
                alignItems: "center",
                gap: 12,
                fontFamily: FONT_MONO,
                fontSize: 16,
                lineHeight: `${lineHeight}px`,
                opacity:
                  activeIdx >= 0
                    ? isFocused
                      ? 1
                      : frame >= line.revealFrame
                        ? 0.56
                        : 0
                    : frame >= line.revealFrame
                      ? 1
                      : 0,
              }}
            >
              <span
                style={{
                  width: 24,
                  textAlign: "right",
                  color: "#64748B",
                  fontSize: 13,
                  userSelect: "none",
                  flexShrink: 0,
                }}
              >
                {i + 1}
              </span>
              <div
                style={{
                  whiteSpace: "pre",
                  color,
                  fontWeight: isFocused ? 700 : 500,
                  clipPath: `inset(0 ${(100 - revealPct).toFixed(1)}% 0 0)`,
                }}
              >
                {line.text}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const AnimatedCounter: React.FC<{
  from?: number;
  to: number;
  startFrame: number;
  durationFrames: number;
  prefix?: string;
  suffix?: string;
  fontSize?: number;
  color?: string;
}> = ({
  from = 0,
  to,
  startFrame,
  durationFrames,
  prefix = "",
  suffix = "",
  fontSize = 28,
  color = "#0F172A",
}) => {
  const frame = useCurrentFrame();
  const val = interpolate(
    frame,
    [startFrame, startFrame + Math.max(1, durationFrames)],
    [from, to],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    },
  );
  return (
    <span
      style={{
        fontFamily: FONT_TITLE,
        fontSize,
        fontWeight: 700,
        color,
      }}
    >
      {prefix}
      {Math.round(val).toLocaleString("en-US")}
      {suffix}
    </span>
  );
};

export interface MatrixGroupSpec {
  group: string;
  checks: string[];
  tone?: "green" | "orange";
}

export const MatrixCheckGrid: React.FC<{
  groups: MatrixGroupSpec[];
  startFrame: number;
  stepFrames?: number;
  columns?: number;
}> = ({ groups, startFrame, stepFrames = 4, columns = 3 }) => {
  const frame = useCurrentFrame();
  let flatIdx = 0;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 8 }}>
      {groups.map((grp) => (
        <div
          key={grp.group}
          style={{
            display: "grid",
            gridTemplateColumns: `175px repeat(${columns}, 1fr)`,
            gap: 10,
            alignItems: "center",
          }}
        >
          <div
            style={{
              fontFamily: FONT_TITLE,
              fontSize: 16,
              fontWeight: 700,
              color: "#0F172A",
              backgroundColor: "#E2E8F0",
              borderRadius: 8,
              padding: "8px 12px",
            }}
          >
            {grp.group}
          </div>
          {grp.checks.map((chk) => {
            const idx = flatIdx++;
            const trigger = startFrame + idx * stepFrames;
            const active = frame >= trigger;
            const isWarn = grp.tone === "orange" && active;
            const pop = active
              ? interpolate(frame, [trigger, trigger + 8], [0.88, 1], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                })
              : 0.94;
            return (
              <div
                key={chk}
                style={{
                  padding: "7px 10px",
                  borderRadius: 8,
                  backgroundColor: !active ? "#F8FAFC" : isWarn ? "#FEF3C7" : "#DCFCE7",
                  border: `1.8px solid ${!active ? "#CBD5E1" : isWarn ? "#D97706" : "#16A34A"}`,
                  fontFamily: FONT_MONO,
                  fontSize: 13,
                  fontWeight: 700,
                  color: !active ? "#94A3B8" : isWarn ? "#92400E" : "#14532D",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  transform: `scale(${pop.toFixed(3)})`,
                }}
              >
                <span>{chk}</span>
                <span>{!active ? "..." : isWarn ? "GATE" : "PASS"}</span>
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
};

export interface TimelineLaneItem {
  label: string;
  startFrame: number;
  fillFrames: number;
  failAt?: number;
  retryStart?: number;
  retryFrames?: number;
}

export const TimelineGanttLanes: React.FC<{
  items: TimelineLaneItem[];
  barWidth?: number;
}> = ({ items, barWidth = 430 }) => {
  const frame = useCurrentFrame();

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 10 }}>
      {items.map((it) => {
        const failed = it.failAt !== undefined && frame >= it.failAt && (it.retryStart === undefined || frame < it.retryStart);
        const retrying = it.retryStart !== undefined && frame >= it.retryStart;
        const pct = failed
          ? interpolate(frame, [it.startFrame, Math.max(it.startFrame + 1, it.failAt!)], [0, 58], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            })
          : retrying
            ? interpolate(
                frame,
                [it.retryStart!, it.retryStart! + Math.max(1, it.retryFrames ?? 22)],
                [0, 100],
                { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
              )
            : interpolate(frame, [it.startFrame, it.startFrame + Math.max(1, it.fillFrames)], [0, 100], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              });

        const color = failed ? "#DC2626" : retrying && pct < 100 ? "#2563EB" : pct >= 99 ? "#16A34A" : "#0D9488";
        const statusText = failed
          ? "SPOT PREEMPTED"
          : retrying && pct < 100
            ? "RETRY #1..."
            : pct >= 99
              ? "OK"
              : frame < it.startFrame
                ? "QUEUED"
                : "RUN";

        return (
          <div key={it.label} style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div
              style={{
                width: 245,
                fontFamily: FONT_MONO,
                fontSize: 13.5,
                fontWeight: 700,
                color: failed ? "#991B1B" : "#0F172A",
              }}
            >
              {it.label}
            </div>
            <div
              style={{
                width: barWidth,
                height: 22,
                borderRadius: 11,
                backgroundColor: "#E2E8F0",
                border: `1.8px solid ${failed ? "#DC2626" : "#334155"}`,
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  width: `${Math.max(0, Math.min(100, pct)).toFixed(1)}%`,
                  height: "100%",
                  backgroundColor: color,
                  backgroundImage:
                    "repeating-linear-gradient(-45deg, rgba(255,255,255,0.22) 0, rgba(255,255,255,0.22) 8px, transparent 8px, transparent 16px)",
                  backgroundPositionX: `${(frame * 1.4).toFixed(1)}px`,
                }}
              />
            </div>
            <div
              style={{
                width: 135,
                fontFamily: FONT_MONO,
                fontSize: 13,
                fontWeight: 800,
                color,
              }}
            >
              {statusText}
            </div>
          </div>
        );
      })}
    </div>
  );
};
