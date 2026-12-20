import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { RoughBox } from "../../components/sketch/RoughBox";
import { FONT_HAND, FONT_MONO, FONT_TITLE, SKETCH_PALETTE, cueFrame } from "../../components/sketch/theme";
import type { PortraitThreeStepsPayload, SceneTiming } from "../../types/storyboard";

export const ThreeStepsReelScene: React.FC<{
  timing: SceneTiming;
  payload: PortraitThreeStepsPayload;
}> = ({ timing, payload }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <div style={{ width: 904, display: "flex", flexDirection: "column", gap: 18 }}>
      {payload.steps.map((st, idx) => {
        const tone = st.tone ?? "blue";
        const ef = cueFrame(timing, st.cueId, fps, 8 + idx * 35);
        const nextEf =
          idx < payload.steps.length - 1
            ? cueFrame(timing, payload.steps[idx + 1].cueId, fps, 8 + (idx + 1) * 35)
            : Number.MAX_SAFE_INTEGER;

        return (
          <RoughBox
            key={st.number}
            width={904}
            height={275}
            tone={tone}
            seed={400 + idx}
            enterFrame={ef}
            highlighted={frame >= ef && frame < nextEf}
            contentStyle={{ justifyContent: "space-between", alignItems: "stretch", textAlign: "left", gap: 8, padding: "18px 22px" }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <span
                style={{
                  fontFamily: FONT_TITLE,
                  fontSize: 31,
                  fontWeight: 700,
                  background: "#FFFFFF",
                  color: SKETCH_PALETTE[tone].text,
                  padding: "4px 16px",
                  borderRadius: 12,
                  border: `2.5px solid ${SKETCH_PALETTE[tone].stroke}`,
                }}
              >
                {st.number}
              </span>
              <span style={{ fontFamily: FONT_TITLE, fontSize: 29, fontWeight: 700, color: SKETCH_PALETTE[tone].text }}>
                {st.heading}
              </span>
            </div>
            <div style={{ fontFamily: FONT_HAND, fontSize: 26, color: "#1E293B", lineHeight: 1.28 }}>
              {st.detail}
            </div>
            {st.code && (
              <div
                style={{
                  background: "#0F172A",
                  borderRadius: 10,
                  padding: "8px 14px",
                  fontFamily: FONT_MONO,
                  fontSize: 20,
                  color: "#93C5FD",
                }}
              >
                {st.code}
              </div>
            )}
          </RoughBox>
        );
      })}
    </div>
  );
};
