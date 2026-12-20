import React from "react";
import { ArrowDown } from "lucide-react";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { RoughBox } from "../../components/sketch/RoughBox";
import { FONT_HAND, FONT_MONO, FONT_TITLE, SKETCH_PALETTE, cueFrame } from "../../components/sketch/theme";
import type { PortraitMythFixPayload, SceneTiming } from "../../types/storyboard";

export const MythVsFixReelScene: React.FC<{
  timing: SceneTiming;
  payload: PortraitMythFixPayload;
}> = ({ timing, payload }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = Math.max(30, timing.durationInFrames);

  const fBad = cueFrame(timing, "bad", fps, 12);
  const fGood = cueFrame(timing, "good", fps, Math.floor(dur * 0.42));
  const fRule = cueFrame(timing, "takeaway", fps, Math.floor(dur * 0.72));
  const arrowBob = Math.sin(frame * 0.16) * 4;

  const renderLines = (lines: string[], color: string, startF: number) =>
    lines.map((l, i) => {
      const ls = startF + 8 + i * 5;
      const pct = interpolate(frame, [ls, ls + 10], [0, 100], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: Easing.out(Easing.cubic),
      });
      return (
        <div
          key={i}
          style={{
            whiteSpace: "pre-wrap",
            color,
            clipPath: `inset(0 ${(100 - pct).toFixed(1)}% 0 0)`,
          }}
        >
          {l || " "}
        </div>
      );
    });

  return (
    <div style={{ width: 904, display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
      <RoughBox
        width={904}
        height={338}
        tone="red"
        seed={101}
        enterFrame={fBad}
        highlighted={frame >= fBad && frame < fGood}
        contentStyle={{ justifyContent: "space-between", alignItems: "stretch", textAlign: "left", padding: "16px 20px", gap: 6 }}
      >
        <div style={{ fontFamily: FONT_TITLE, fontSize: 28, fontWeight: 700, color: SKETCH_PALETTE.red.text }}>
          {payload.badTitle}
        </div>
        <div
          style={{
            background: "#0F172A",
            borderRadius: 12,
            padding: "12px 16px",
            fontFamily: FONT_MONO,
            fontSize: 20.5,
            lineHeight: 1.38,
            border: "2px solid #EF4444",
          }}
        >
          {renderLines(payload.badCode, "#FCA5A5", fBad)}
        </div>
        <div style={{ fontFamily: FONT_HAND, fontSize: 24.5, fontWeight: 700, color: "#991B1B" }}>
          {payload.badOutcome}
        </div>
      </RoughBox>

      <div style={{ transform: `translateY(${arrowBob.toFixed(1)}px)` }}>
        <ArrowDown size={34} color="#334155" strokeWidth={3} />
      </div>

      <RoughBox
        width={904}
        height={338}
        tone="green"
        seed={102}
        enterFrame={fGood}
        highlighted={frame >= fGood && frame < fRule}
        contentStyle={{ justifyContent: "space-between", alignItems: "stretch", textAlign: "left", padding: "16px 20px", gap: 6 }}
      >
        <div style={{ fontFamily: FONT_TITLE, fontSize: 28, fontWeight: 700, color: SKETCH_PALETTE.green.text }}>
          {payload.goodTitle}
        </div>
        <div
          style={{
            background: "#0F172A",
            borderRadius: 12,
            padding: "12px 16px",
            fontFamily: FONT_MONO,
            fontSize: 20.5,
            lineHeight: 1.38,
            border: "2px solid #22C55E",
          }}
        >
          {renderLines(payload.goodCode, "#86EFAC", fGood)}
        </div>
        <div style={{ fontFamily: FONT_HAND, fontSize: 24.5, fontWeight: 700, color: "#065F46" }}>
          {payload.goodOutcome}
        </div>
      </RoughBox>

      <RoughBox
        width={904}
        height={106}
        tone="purple"
        seed={103}
        enterFrame={fRule}
        highlighted={frame >= fRule}
        contentStyle={{ justifyContent: "center", alignItems: "center", textAlign: "center", padding: "10px 18px" }}
      >
        <div style={{ fontFamily: FONT_TITLE, fontSize: 25.5, fontWeight: 700, color: SKETCH_PALETTE.purple.text }}>
          {payload.takeaway}
        </div>
      </RoughBox>
    </div>
  );
};
