import React, { useMemo } from "react";
import rough from "roughjs";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import type { SketchTone } from "../../types/storyboard";
import { FONT_HAND, SKETCH_PALETTE } from "./theme";

export interface RoughBoxProps {
  width: number;
  height: number;
  shape?: "rect" | "pill" | "circle";
  tone?: SketchTone;
  seed?: number;
  roughness?: number;
  strokeWidth?: number;
  enterFrame?: number;
  dimmed?: boolean;
  highlighted?: boolean;
  children?: React.ReactNode;
  style?: React.CSSProperties;
  contentStyle?: React.CSSProperties;
}

const buildRoundedRectPath = (x: number, y: number, w: number, h: number, r: number): string => {
  const rad = Math.min(r, w / 2, h / 2);
  return [
    `M ${x + rad} ${y}`,
    `L ${x + w - rad} ${y}`,
    `Q ${x + w} ${y} ${x + w} ${y + rad}`,
    `L ${x + w} ${y + h - rad}`,
    `Q ${x + w} ${y + h} ${x + w - rad} ${y + h}`,
    `L ${x + rad} ${y + h}`,
    `Q ${x} ${y + h} ${x} ${y + h - rad}`,
    `L ${x} ${y + rad}`,
    `Q ${x} ${y} ${x + rad} ${y}`,
    "Z",
  ].join(" ");
};

export const RoughBox: React.FC<RoughBoxProps> = ({
  width,
  height,
  shape = "rect",
  tone = "neutral",
  seed = 42,
  roughness = 1.05,
  strokeWidth = 2.2,
  enterFrame = 0,
  dimmed = false,
  highlighted = false,
  children,
  style,
  contentStyle,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const palette = SKETCH_PALETTE[tone];
  const pad = 6;

  const paths = useMemo(() => {
    const gen = rough.generator();
    const w = Math.max(10, width - pad * 2);
    const h = Math.max(10, height - pad * 2);
    const opts = {
      seed,
      roughness,
      bowing: 1.0,
      stroke: palette.stroke,
      strokeWidth: highlighted ? strokeWidth + 0.9 : strokeWidth,
      fill: palette.fill,
      fillStyle: "solid" as const,
      disableMultiStroke: false,
    };

    const drawable =
      shape === "circle"
        ? gen.circle(pad + w / 2, pad + h / 2, Math.min(w, h), opts)
        : gen.path(buildRoundedRectPath(pad, pad, w, h, shape === "pill" ? h / 2 : 14), opts);

    return gen.toPaths(drawable);
  }, [width, height, shape, palette.stroke, palette.fill, seed, roughness, strokeWidth, highlighted]);

  const localFrame = Math.max(0, frame - enterFrame);
  const pop = spring({
    frame: localFrame,
    fps,
    config: { damping: 16, stiffness: 165, mass: 0.65 },
  });

  const opacity = (frame < enterFrame ? 0 : Math.min(1, localFrame / 8)) * (dimmed ? 0.3 : 1);
  const scale = frame < enterFrame ? 0.94 : interpolate(pop, [0, 1], [0.94, 1]);

  return (
    <div
      style={{
        position: "relative",
        width,
        height,
        opacity,
        scale: `${scale}`,
        fontFamily: FONT_HAND,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        ...style,
      }}
    >
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        style={{ position: "absolute", inset: 0, overflow: "visible", pointerEvents: "none" }}
      >
        {paths.map((p, idx) => (
          <path
            key={idx}
            d={p.d}
            fill={p.fill}
            stroke={p.stroke}
            strokeWidth={p.strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ))}
      </svg>
      <div
        style={{
          position: "relative",
          zIndex: 1,
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "12px 18px",
          textAlign: "center",
          color: palette.text,
          overflow: "hidden",
          ...contentStyle,
        }}
      >
        {children}
      </div>
    </div>
  );
};
