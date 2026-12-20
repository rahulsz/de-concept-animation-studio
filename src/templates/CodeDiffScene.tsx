import React from "react";
import { useVideoConfig } from "remotion";
import { RoughBox } from "../components/sketch/RoughBox";
import { FONT_HAND, FONT_MONO, FONT_TITLE, SKETCH_PALETTE, cueFrame } from "../components/sketch/theme";
import type { CodeBlockSpec, CodeDiffScenePayload, SceneTiming } from "../types/storyboard";

const CodeCard: React.FC<{
  spec: CodeBlockSpec;
  tone: "red" | "green";
  enterFrame: number;
  seed: number;
}> = ({ spec, tone, enterFrame, seed }) => {
  const hi = new Set(spec.highlightLines ?? []);
  const borderCol = tone === "red" ? "#ef4444" : "#22c55e";
  return (
    <RoughBox
      width={855}
      height={600}
      tone={tone}
      seed={seed}
      enterFrame={enterFrame}
      contentStyle={{ justifyContent: "space-between", alignItems: "stretch", textAlign: "left", padding: "20px 22px", gap: 12 }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span style={{ fontFamily: FONT_TITLE, fontSize: 26, fontWeight: 700, color: SKETCH_PALETTE[tone].text }}>
          {spec.title}
        </span>
        <span style={{ fontFamily: FONT_MONO, fontSize: 15, padding: "4px 10px", borderRadius: 8, background: "#ffffff", color: "#334155" }}>
          {spec.language}
        </span>
      </div>

      <div
        style={{
          flex: 1,
          backgroundColor: "#0f172a",
          borderRadius: 12,
          padding: "18px 20px",
          fontFamily: FONT_MONO,
          fontSize: 18,
          lineHeight: 1.55,
          color: "#f8fafc",
          border: `2px solid ${borderCol}`,
          overflow: "hidden",
        }}
      >
        {spec.lines.map((line, i) => {
          const highlighted = hi.has(i + 1);
          return (
            <div
              key={i}
              style={{
                backgroundColor: highlighted
                  ? tone === "red"
                    ? "rgba(239, 68, 68, 0.26)"
                    : "rgba(34, 197, 94, 0.26)"
                  : "transparent",
                padding: "1px 8px",
                borderRadius: 6,
                whiteSpace: "pre-wrap",
              }}
            >
              {line || " "}
            </div>
          );
        })}
      </div>

      <div style={{ fontFamily: FONT_HAND, fontSize: 21, fontWeight: 700, color: "#0f172a" }}>
        {spec.caption}
      </div>
    </RoughBox>
  );
};

export const CodeDiffScene: React.FC<{
  timing: SceneTiming;
  payload: CodeDiffScenePayload;
}> = ({ timing, payload }) => {
  const { fps } = useVideoConfig();

  return (
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", gap: 20, padding: "10px 24px" }}>
      <div style={{ display: "flex", justifyContent: "center", gap: 28 }}>
        <CodeCard spec={payload.left} tone="red" enterFrame={cueFrame(timing, payload.left.cueId, fps, 6)} seed={901} />
        <CodeCard spec={payload.right} tone="green" enterFrame={cueFrame(timing, payload.right.cueId, fps, 36)} seed={902} />
      </div>
      <div style={{ display: "flex", justifyContent: "center" }}>
        <RoughBox width={1738} height={122} tone="purple" seed={903} enterFrame={cueFrame(timing, "takeaway", fps, 65)}>
          <div style={{ fontFamily: FONT_TITLE, fontSize: 24, fontWeight: 700, color: SKETCH_PALETTE.purple.text }}>
            {payload.ruleTakeaway}
          </div>
        </RoughBox>
      </div>
    </div>
  );
};
