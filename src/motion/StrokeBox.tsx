import React, { useMemo } from "react";
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import rough from "roughjs";
import { DeIcon } from "../components/sketch/DeIcons";
import { FONT_MONO, FONT_TITLE, SKETCH_PALETTE } from "../components/sketch/theme";
import type { DeIconId, DeIconVariant, SketchTone } from "../types/storyboard";
import type { ExcalidrawFillStyle } from "../components/excalidraw/excalidrawTypes";

const roughGen = rough.generator();

export type ExtendedTone = SketchTone | "dark";

export function resolveTone(tone: ExtendedTone): {
  fill: string;
  stroke: string;
  text: string;
  badgeBg: string;
} {
  if (tone === "dark") {
    return {
      fill: "#0F172A",
      stroke: "#38BDF8",
      text: "#F8FAFC",
      badgeBg: "#1E293B",
    };
  }
  return SKETCH_PALETTE[tone];
}

export const ShotBoxHeader: React.FC<{
  icon?: DeIconId;
  iconVariant?: DeIconVariant;
  title: string;
  subtitle?: string;
  color?: string;
}> = ({ icon, iconVariant = "auto", title, subtitle, color = "#0F172A" }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
    {icon && <DeIcon id={icon} size={30} variant={iconVariant} />}
    <div>
      <div
        style={{
          fontFamily: FONT_TITLE,
          fontSize: 20,
          fontWeight: 700,
          color,
          lineHeight: 1.15,
        }}
      >
        {title}
      </div>
      {subtitle && (
        <div
          style={{
            fontFamily: FONT_MONO,
            fontSize: 12.5,
            fontWeight: 600,
            color: "#475569",
          }}
        >
          {subtitle}
        </div>
      )}
    </div>
  </div>
);

export const StrokeBox: React.FC<{
  x: number;
  y: number;
  width: number;
  height: number;
  tone?: ExtendedTone;
  startFrame?: number;
  drawFrames?: number;
  seed?: number;
  strokeWidth?: number;
  roughness?: number;
  fillStyle?: ExcalidrawFillStyle;
  opacity?: number;
  highlight?: boolean;
  shakeFrames?: { startFrame: number; durationFrames: number; intensity?: number };
  padding?: number;
  zIndex?: number;
  children?: React.ReactNode;
}> = ({
  x,
  y,
  width,
  height,
  tone = "neutral",
  startFrame = 0,
  drawFrames = 14,
  seed = 11,
  strokeWidth = 2.8,
  roughness = 1.25,
  fillStyle = "solid",
  opacity = 1,
  highlight = false,
  shakeFrames,
  padding = 14,
  zIndex = 2,
  children,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const palette = resolveTone(tone);

  const outlinePaths = useMemo(() => {
    const drawable = roughGen.rectangle(4, 4, Math.max(8, width - 8), Math.max(8, height - 8), {
      seed,
      roughness,
      bowing: 1.1,
      stroke: palette.stroke,
      strokeWidth,
    });
    return roughGen.toPaths(drawable);
  }, [width, height, seed, roughness, palette.stroke, strokeWidth]);

  const patternFillPaths = useMemo(() => {
    if (fillStyle === "solid") return [];
    const drawable = roughGen.rectangle(6, 6, Math.max(8, width - 12), Math.max(8, height - 12), {
      seed: seed + 5,
      roughness: 0.8,
      stroke: "none",
      strokeWidth: 0.001,
      fill: palette.fill,
      fillStyle,
      fillWeight: 2.2,
      hachureAngle: -41,
      hachureGap: 9,
    });
    return roughGen.toPaths(drawable);
  }, [width, height, seed, palette.fill, fillStyle]);

  const drawProgress = interpolate(
    frame,
    [startFrame, startFrame + Math.max(1, drawFrames)],
    [0, 1],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    },
  );

  const fillStart = startFrame + Math.round(drawFrames * 0.45);
  const fillOpacity = interpolate(frame, [fillStart, fillStart + 9], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const popScale = spring({
    frame: Math.max(0, frame - startFrame),
    fps,
    config: { damping: 14, stiffness: 150, mass: 0.7 },
  });
  const scale = frame < startFrame ? 0.92 : interpolate(popScale, [0, 1], [0.95, 1]);

  let localShakeX = 0;
  let localShakeY = 0;
  if (
    shakeFrames &&
    frame >= shakeFrames.startFrame &&
    frame <= shakeFrames.startFrame + shakeFrames.durationFrames
  ) {
    const decay =
      1 -
      (frame - shakeFrames.startFrame) / Math.max(1, shakeFrames.durationFrames);
    const amp = (shakeFrames.intensity ?? 7) * decay;
    localShakeX = Math.sin((frame - shakeFrames.startFrame) * 2.8) * amp;
    localShakeY = Math.cos((frame - shakeFrames.startFrame) * 3.4) * amp * 0.5;
  }

  const visOpacity = frame < startFrame ? 0 : opacity;

  return (
    <div
      style={{
        position: "absolute",
        left: x + localShakeX,
        top: y + localShakeY,
        width,
        height,
        opacity: visOpacity,
        transform: `scale(${scale.toFixed(4)})`,
        transformOrigin: "center center",
        zIndex,
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 5,
          borderRadius: 12,
          backgroundColor: fillStyle === "solid" ? palette.fill : "#FFFFFF",
          opacity: fillOpacity,
          boxShadow: highlight
            ? `0 0 0 4px ${palette.stroke}44, 0 12px 26px rgba(15, 23, 42, 0.14)`
            : "0 4px 14px rgba(15, 23, 42, 0.06)",
        }}
      />
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        style={{ position: "absolute", inset: 0, overflow: "visible", pointerEvents: "none" }}
      >
        {patternFillPaths.map((p, idx) => (
          <path
            key={`fill-${idx}`}
            d={p.d}
            fill={p.fill ?? "none"}
            stroke={p.stroke ?? "none"}
            strokeWidth={p.strokeWidth ?? 0}
            opacity={fillOpacity}
          />
        ))}
        {outlinePaths.map((p, idx) => {
          const dashOffset = drawProgress >= 0.999 ? 0 : 1000 * (1 - drawProgress);
          return (
            <path
              key={idx}
              d={p.d}
              fill="none"
              stroke={highlight ? palette.stroke : p.stroke}
              strokeWidth={highlight ? strokeWidth + 0.9 : p.strokeWidth}
              strokeLinecap="round"
              strokeLinejoin="round"
              pathLength={1000}
              strokeDasharray={drawProgress >= 0.999 ? undefined : 1000}
              strokeDashoffset={drawProgress >= 0.999 ? undefined : dashOffset}
            />
          );
        })}
      </svg>
      <div
        style={{
          position: "relative",
          zIndex: 1,
          width: "100%",
          height: "100%",
          padding,
          boxSizing: "border-box",
          opacity: interpolate(frame, [fillStart + 2, fillStart + 10], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
        }}
      >
        {children}
      </div>
    </div>
  );
};
