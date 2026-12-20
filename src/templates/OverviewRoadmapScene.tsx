import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Highlight } from "@remotion/rough-notation";
import { RoughBox } from "../components/sketch/RoughBox";
import { DeIcon } from "../components/sketch/DeIcons";
import { FONT_HAND, FONT_TITLE, SKETCH_PALETTE, cueFrame } from "../components/sketch/theme";
import type { OverviewScenePayload, SceneTiming } from "../types/storyboard";

export const OverviewRoadmapScene: React.FC<{
  timing: SceneTiming;
  payload: OverviewScenePayload;
}> = ({ timing, payload }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cardCount = Math.max(1, payload.cards.length);
  const gap = 22;
  const cardWidth = Math.min(410, Math.floor((1720 - gap * (cardCount - 1)) / cardCount));

  return (
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", gap: 24, padding: "10px 24px" }}>
      {/* Top Banner */}
      <RoughBox width={1740} height={116} tone="blue" seed={101} enterFrame={4}>
        <div style={{ fontFamily: FONT_TITLE, fontSize: 30, fontWeight: 700, color: "#0f172a" }}>
          <Highlight
            color="#fde68a"
            progress={interpolate(frame, [10, 34], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}
          >
            {payload.banner}
          </Highlight>
        </div>
      </RoughBox>

      {/* Stage / Module Cards */}
      <div style={{ display: "flex", justifyContent: "center", gap, alignItems: "stretch" }}>
        {payload.cards.map((c, idx) => {
          const ef = cueFrame(timing, c.cueId, fps, 14 + idx * 14);
          const tone = c.tone ?? "neutral";
          return (
            <RoughBox
              key={c.title}
              width={cardWidth}
              height={320}
              tone={tone}
              seed={200 + idx}
              enterFrame={ef}
              contentStyle={{ justifyContent: "flex-start", alignItems: "flex-start", textAlign: "left", padding: "22px 24px", gap: 12 }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <DeIcon id={c.icon ?? "pipeline"} size={38} />
                <span style={{ fontFamily: FONT_TITLE, fontSize: 25, fontWeight: 700, color: SKETCH_PALETTE[tone].text }}>
                  {c.title}
                </span>
              </div>
              <div style={{ fontFamily: FONT_HAND, fontSize: 23, color: "#1e293b", lineHeight: 1.38 }}>
                {c.subtitle}
              </div>
            </RoughBox>
          );
        })}
      </div>

      {/* Bottom Metrics & Prerequisites */}
      <div style={{ display: "flex", justifyContent: "center", gap: 24 }}>
        {payload.metrics && payload.metrics.length > 0 && (
          <RoughBox
            width={858}
            height={255}
            tone="green"
            seed={301}
            enterFrame={cueFrame(timing, "metrics", fps, 45)}
            contentStyle={{ justifyContent: "flex-start", alignItems: "flex-start", textAlign: "left", padding: "18px 24px", gap: 8 }}
          >
            <div style={{ fontFamily: FONT_TITLE, fontSize: 24, fontWeight: 700, color: SKETCH_PALETTE.green.text }}>
              {payload.metricsTitle ?? "Architecture Numbers Locked"}
            </div>
            {payload.metrics.map((m) => (
              <div key={m} style={{ fontSize: 21, color: "#0f172a", lineHeight: 1.28 }}>
                • {m}
              </div>
            ))}
          </RoughBox>
        )}
        {payload.prereqs && payload.prereqs.length > 0 && (
          <RoughBox
            width={payload.metrics?.length ? 858 : 1740}
            height={255}
            tone="yellow"
            seed={302}
            enterFrame={cueFrame(timing, "prereqs", fps, 55)}
            contentStyle={{ justifyContent: "flex-start", alignItems: "flex-start", textAlign: "left", padding: "18px 24px", gap: 8 }}
          >
            <div style={{ fontFamily: FONT_TITLE, fontSize: 24, fontWeight: 700, color: SKETCH_PALETTE.yellow.text }}>
              {payload.prereqsTitle ?? "Key Engineering Guarantees"}
            </div>
            {payload.prereqs.map((p) => (
              <div key={p} style={{ fontSize: 21, color: "#0f172a", lineHeight: 1.28 }}>
                • {p}
              </div>
            ))}
          </RoughBox>
        )}
      </div>
    </div>
  );
};
