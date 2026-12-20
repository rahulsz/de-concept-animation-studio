import React from "react";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT_HAND, FONT_MONO, FONT_TITLE, SKETCH_PALETTE, cueFrame } from "../components/sketch/theme";
import { CameraRig, DrawCheckMark, DrawCrossX, StrokeBox } from "../motion/MotionPrimitives";
import type { CodeBlockSpec, CodeDiffScenePayload, SceneTiming } from "../types/storyboard";

const AnimatedCodeCard: React.FC<{
  spec: CodeBlockSpec;
  tone: "red" | "green";
  x: number;
  startFrame: number;
  highlight: boolean;
  seed: number;
}> = ({ spec, tone, x, startFrame, highlight, seed }) => {
  const frame = useCurrentFrame();
  const hi = new Set(spec.highlightLines ?? []);
  const borderCol = tone === "red" ? "#EF4444" : "#22C55E";

  return (
    <StrokeBox
      x={x}
      y={98}
      width={875}
      height={625}
      tone={tone}
      seed={seed}
      startFrame={startFrame}
      highlight={highlight}
      padding={20}
    >
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", height: "100%", gap: 12 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingRight: 42 }}>
          <span style={{ fontFamily: FONT_TITLE, fontSize: 25, fontWeight: 700, color: SKETCH_PALETTE[tone].text }}>
            {spec.title}
          </span>
          <span
            style={{
              fontFamily: FONT_MONO,
              fontSize: 14,
              fontWeight: 700,
              padding: "4px 10px",
              borderRadius: 8,
              background: "#FFFFFF",
              color: "#334155",
            }}
          >
            {spec.language}
          </span>
        </div>

        <div
          style={{
            flex: 1,
            backgroundColor: "#0F172A",
            borderRadius: 12,
            padding: "18px 20px",
            fontFamily: FONT_MONO,
            fontSize: 17.5,
            lineHeight: 1.55,
            color: "#F8FAFC",
            border: `2px solid ${borderCol}`,
            overflow: "hidden",
          }}
        >
          {spec.lines.map((line, i) => {
            const lineStart = startFrame + 8 + i * 7;
            const revealPct = interpolate(frame, [lineStart, lineStart + 12], [0, 100], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: Easing.out(Easing.cubic),
            });
            const highlighted = hi.has(i + 1);
            return (
              <div
                key={i}
                style={{
                  backgroundColor: highlighted
                    ? tone === "red"
                      ? "rgba(239, 68, 68, 0.28)"
                      : "rgba(34, 197, 94, 0.28)"
                    : "transparent",
                  padding: "2px 8px",
                  borderRadius: 6,
                  whiteSpace: "pre-wrap",
                  opacity: frame >= lineStart ? 1 : 0,
                  clipPath: `inset(0 ${(100 - revealPct).toFixed(1)}% 0 0)`,
                }}
              >
                {line || " "}
              </div>
            );
          })}
        </div>

        <div style={{ fontFamily: FONT_HAND, fontSize: 21, fontWeight: 700, color: "#0F172A" }}>
          {spec.caption}
        </div>
      </div>
    </StrokeBox>
  );
};

export const CodeDiffScene: React.FC<{
  timing: SceneTiming;
  payload: CodeDiffScenePayload;
}> = ({ timing, payload }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = Math.max(30, timing.durationInFrames);

  const fLeft = cueFrame(timing, payload.left.cueId, fps, 6);
  const fRight = cueFrame(timing, payload.right.cueId, fps, Math.floor(dur * 0.42));
  const fTakeaway = cueFrame(timing, "takeaway", fps, Math.floor(dur * 0.72));

  return (
    <CameraRig
      worldWidth={1920}
      worldHeight={1080}
      keyframes={[
        { frame: 0, fx: 954, fy: 528, zoom: 1.012 },
        { frame: fRight, fx: 966, fy: 528, zoom: 1.012 },
        { frame: fTakeaway, fx: 960, fy: 532, zoom: 1.008 },
        { frame: dur - 1, fx: 960, fy: 528, zoom: 1.0 },
      ]}
    >
      <svg
        width={1920}
        height={1080}
        style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 12 }}
      >
        <DrawCrossX cx={898} cy={138} size={22} startFrame={fLeft + 10} color="#DC2626" />
        <DrawCheckMark cx={1812} cy={138} size={22} startFrame={fRight + 10} color="#16A34A" />
      </svg>

      <AnimatedCodeCard
        spec={payload.left}
        tone="red"
        x={65}
        startFrame={fLeft}
        highlight={frame < fRight}
        seed={901}
      />
      <AnimatedCodeCard
        spec={payload.right}
        tone="green"
        x={980}
        startFrame={fRight}
        highlight={frame >= fRight && frame < fTakeaway}
        seed={902}
      />

      <StrokeBox
        x={65}
        y={744}
        width={1790}
        height={138}
        tone="purple"
        seed={903}
        startFrame={fTakeaway}
        highlight={frame >= fTakeaway}
        padding={20}
      >
        <div
          style={{
            height: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            textAlign: "center",
            fontFamily: FONT_TITLE,
            fontSize: 24,
            fontWeight: 700,
            color: SKETCH_PALETTE.purple.text,
          }}
        >
          {payload.ruleTakeaway}
        </div>
      </StrokeBox>
    </CameraRig>
  );
};
