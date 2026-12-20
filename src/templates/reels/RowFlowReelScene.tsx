import React from "react";
import { ArrowDown } from "lucide-react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { RoughBox } from "../../components/sketch/RoughBox";
import { FONT_MONO, FONT_TITLE, SKETCH_PALETTE, cueFrame } from "../../components/sketch/theme";
import type { PortraitRowFlowPayload, SceneTiming } from "../../types/storyboard";

export const RowFlowReelScene: React.FC<{
  timing: SceneTiming;
  payload: PortraitRowFlowPayload;
}> = ({ timing, payload }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = Math.max(30, timing.durationInFrames);

  const fT = cueFrame(timing, "tables", fps, 10);
  const fR = cueFrame(timing, "rule", fps, Math.floor(dur * 0.38));
  const fOut = cueFrame(timing, "result", fps, Math.floor(dur * 0.65));
  const tone = payload.highlightRowTone ?? "green";
  const arrowBob = Math.sin(frame * 0.16) * 4;

  return (
    <div style={{ width: 904, display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
      <div style={{ width: 904, display: "flex", justifyContent: "space-between", gap: 16 }}>
        <RoughBox width={444} height={310} tone="blue" seed={201} enterFrame={fT} contentStyle={{ justifyContent: "flex-start", alignItems: "stretch", textAlign: "left", gap: 10, padding: "16px 18px" }}>
          <div style={{ fontFamily: FONT_TITLE, fontSize: 25, fontWeight: 700, color: SKETCH_PALETTE.blue.text }}>
            {payload.tableATitle}
          </div>
          {payload.tableARows.map((r, i) => (
            <div
              key={i}
              style={{
                background: "#FFFFFF",
                padding: "8px 12px",
                borderRadius: 10,
                border: "2px solid #93C5FD",
                fontFamily: FONT_MONO,
                fontSize: 20,
                color: "#0F172A",
                opacity: frame >= fT + 6 + i * 8 ? 1 : 0.25,
              }}
            >
              {r}
            </div>
          ))}
        </RoughBox>

        <RoughBox width={444} height={310} tone="orange" seed={202} enterFrame={fT + 10} contentStyle={{ justifyContent: "flex-start", alignItems: "stretch", textAlign: "left", gap: 10, padding: "16px 18px" }}>
          <div style={{ fontFamily: FONT_TITLE, fontSize: 25, fontWeight: 700, color: SKETCH_PALETTE.orange.text }}>
            {payload.tableBTitle}
          </div>
          {payload.tableBRows.map((r, i) => (
            <div
              key={i}
              style={{
                background: "#FFFFFF",
                padding: "8px 12px",
                borderRadius: 10,
                border: "2px solid #FDBA74",
                fontFamily: FONT_MONO,
                fontSize: 20,
                color: "#0F172A",
                opacity: frame >= fT + 14 + i * 8 ? 1 : 0.25,
              }}
            >
              {r}
            </div>
          ))}
        </RoughBox>
      </div>

      <RoughBox
        width={904}
        height={116}
        tone="purple"
        seed={203}
        enterFrame={fR}
        highlighted={frame >= fR && frame < fOut}
        contentStyle={{ justifyContent: "center", alignItems: "center", textAlign: "center", padding: "12px 18px" }}
      >
        <div style={{ fontFamily: FONT_TITLE, fontSize: 27, fontWeight: 700, color: SKETCH_PALETTE.purple.text }}>
          {payload.ruleTitle}
        </div>
      </RoughBox>

      <div style={{ transform: `translateY(${arrowBob.toFixed(1)}px)` }}>
        <ArrowDown size={38} color="#334155" strokeWidth={3} />
      </div>

      <RoughBox
        width={904}
        height={340}
        tone={tone}
        seed={204}
        enterFrame={fOut}
        highlighted={frame >= fOut}
        contentStyle={{ justifyContent: "flex-start", alignItems: "stretch", textAlign: "left", gap: 10, padding: "16px 20px" }}
      >
        <div style={{ fontFamily: FONT_TITLE, fontSize: 27, fontWeight: 700, color: SKETCH_PALETTE[tone].text }}>
          {payload.resultTitle}
        </div>
        {payload.resultRows.map((r, i) => (
          <div
            key={i}
            style={{
              background: "#FFFFFF",
              padding: "10px 14px",
              borderRadius: 10,
              border: `2px solid ${SKETCH_PALETTE[tone].stroke}`,
              fontFamily: FONT_MONO,
              fontSize: 21,
              fontWeight: 700,
              color: "#0F172A",
              opacity: frame >= fOut + 6 + i * 10 ? 1 : 0.25,
            }}
          >
            {r}
          </div>
        ))}
      </RoughBox>
    </div>
  );
};
