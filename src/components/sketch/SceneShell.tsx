import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { Underline } from "@remotion/rough-notation";
import type { HeaderStageConfig, SketchTone } from "../../types/storyboard";
import { FONT_HAND, FONT_TITLE, SKETCH_PALETTE } from "./theme";

export interface SceneShellProps {
  part: string;
  stageIndex: number;
  title: string;
  underlineTone?: SketchTone;
  stages: HeaderStageConfig[];
  undercurrents?: string;
  rightBadge?: string;
  watermark?: string;
  children: React.ReactNode;
}

export const SceneShell: React.FC<SceneShellProps> = ({
  part,
  stageIndex,
  title,
  underlineTone = "blue",
  stages,
  undercurrents,
  rightBadge,
  watermark = "DE Concept Studio",
  children,
}) => {
  const frame = useCurrentFrame();
  const accent = SKETCH_PALETTE[underlineTone].stroke;
  const titleOpacity = interpolate(frame, [0, 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const underlineProgress = interpolate(frame, [5, 24], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: "#ffffff", display: "flex", flexDirection: "column", alignItems: "center" }}>
      {/* Top Progress Strip */}
      <div
        style={{
          width: "100%",
          padding: "20px 56px 10px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          borderBottom: "2px dashed #e2e8f0",
          backgroundColor: "#f8fafc",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span
            style={{
              fontFamily: FONT_TITLE,
              fontSize: 17,
              fontWeight: 700,
              color: "#0f172a",
              background: "#e2e8f0",
              padding: "5px 14px",
              borderRadius: 999,
            }}
          >
            {part}
          </span>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            {stages.map((st, idx) => {
              const active = idx === stageIndex;
              const palette = SKETCH_PALETTE[st.tone];
              return (
                <div
                  key={st.label}
                  style={{
                    fontFamily: FONT_HAND,
                    fontSize: 16,
                    fontWeight: active ? 700 : 400,
                    padding: "4px 12px",
                    borderRadius: 999,
                    border: `2px solid ${active ? palette.stroke : "#cbd5e1"}`,
                    backgroundColor: active ? palette.fill : "#ffffff",
                    color: active ? palette.text : "#64748b",
                  }}
                >
                  {st.label}
                </div>
              );
            })}
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          {undercurrents && (
            <span style={{ fontFamily: FONT_HAND, fontSize: 16, color: "#64748b" }}>{undercurrents}</span>
          )}
          {rightBadge && (
            <span
              style={{
                fontFamily: FONT_TITLE,
                fontSize: 16,
                fontWeight: 700,
                padding: "4px 14px",
                borderRadius: 999,
                backgroundColor: "#dbeafe",
                color: "#1e40af",
                border: "2px solid #2563eb",
              }}
            >
              {rightBadge}
            </span>
          )}
        </div>
      </div>

      {/* Main Underlined Heading */}
      <div
        style={{
          marginTop: 10,
          marginBottom: 12,
          opacity: titleOpacity,
          fontFamily: FONT_TITLE,
          fontSize: 42,
          fontWeight: 700,
          color: "#0f172a",
        }}
      >
        <Underline color={accent} progress={underlineProgress} strokeWidth={4}>
          {title}
        </Underline>
      </div>

      {/* Responsive Stage Container */}
      <div
        style={{
          position: "relative",
          width: 1790,
          height: 825,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {children}
      </div>

      {watermark && (
        <div
          style={{
            position: "absolute",
            right: 54,
            bottom: 16,
            fontFamily: FONT_TITLE,
            fontSize: 21,
            fontWeight: 700,
            color: "rgba(15, 23, 42, 0.45)",
            pointerEvents: "none",
          }}
        >
          {watermark}
        </div>
      )}
    </AbsoluteFill>
  );
};
