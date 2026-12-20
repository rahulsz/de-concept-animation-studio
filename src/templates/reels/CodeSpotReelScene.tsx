import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { RoughBox } from "../../components/sketch/RoughBox";
import { FONT_MONO, FONT_TITLE, SKETCH_PALETTE, cueFrame } from "../../components/sketch/theme";
import type { PortraitCodeSpotPayload, SceneTiming } from "../../types/storyboard";

export const CodeSpotReelScene: React.FC<{
  timing: SceneTiming;
  payload: PortraitCodeSpotPayload;
}> = ({ timing, payload }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = Math.max(30, timing.durationInFrames);

  let activeStep = payload.steps[0];
  for (const s of payload.steps) {
    if (frame >= cueFrame(timing, s.cueId, fps, 0)) {
      activeStep = s;
    }
  }
  const hi = new Set(activeStep?.highlightLines ?? []);
  const tone = activeStep?.tone ?? "blue";
  const fOut = cueFrame(timing, "output", fps, Math.floor(dur * 0.65));

  return (
    <div style={{ width: 904, display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
      <RoughBox
        width={904}
        height={630}
        tone="neutral"
        seed={301}
        enterFrame={0}
        contentStyle={{ justifyContent: "space-between", alignItems: "stretch", textAlign: "left", gap: 12, padding: "18px 20px" }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontFamily: FONT_MONO, fontSize: 22, fontWeight: 700, color: "#334155" }}>
            {payload.filename}
          </span>
          <span
            style={{
              fontFamily: FONT_TITLE,
              fontSize: 23,
              fontWeight: 700,
              color: SKETCH_PALETTE[tone].text,
              background: SKETCH_PALETTE[tone].fill,
              padding: "4px 14px",
              borderRadius: 999,
            }}
          >
            {activeStep?.label}
          </span>
        </div>

        <div
          style={{
            flex: 1,
            background: "#0F172A",
            borderRadius: 14,
            padding: "20px 22px",
            fontFamily: FONT_MONO,
            fontSize: 23.5,
            lineHeight: 1.55,
            color: "#F8FAFC",
          }}
        >
          {payload.lines.map((l, idx) => (
            <div
              key={idx}
              style={{
                background: hi.has(idx + 1) ? "rgba(250, 204, 21, 0.25)" : "transparent",
                borderLeft: hi.has(idx + 1) ? "4px solid #FACC15" : "4px solid transparent",
                padding: "2px 10px",
                whiteSpace: "pre-wrap",
              }}
            >
              {l || " "}
            </div>
          ))}
        </div>
      </RoughBox>

      <RoughBox
        width={904}
        height={150}
        tone="green"
        seed={302}
        enterFrame={fOut}
        highlighted={frame >= fOut}
        contentStyle={{ justifyContent: "center", alignItems: "center", textAlign: "center", padding: "12px 18px" }}
      >
        <div style={{ fontFamily: FONT_TITLE, fontSize: 28, fontWeight: 700, color: SKETCH_PALETTE.green.text }}>
          {payload.outputLabel}
        </div>
      </RoughBox>
    </div>
  );
};
