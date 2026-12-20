import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { FONT_HAND, FONT_MONO, FONT_TITLE } from "../components/sketch/theme";
import { resolveTone, type ExtendedTone } from "./StrokeBox";

export const MovingCard: React.FC<{
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  width: number;
  height?: number;
  startFrame: number;
  moveFrames: number;
  fadeOutAt?: number;
  fadeOutFrames?: number;
  collapseAt?: number;
  strikeAt?: number;
  tone?: ExtendedTone;
  zIndex?: number;
  children: React.ReactNode;
}> = ({
  fromX,
  fromY,
  toX,
  toY,
  width,
  height = 46,
  startFrame,
  moveFrames,
  fadeOutAt,
  fadeOutFrames = 10,
  collapseAt,
  strikeAt,
  tone = "blue",
  zIndex = 8,
  children,
}) => {
  const frame = useCurrentFrame();
  if (frame < startFrame) return null;

  const t = interpolate(frame, [startFrame, startFrame + Math.max(1, moveFrames)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  const x = fromX + (toX - fromX) * t;
  const y = fromY + (toY - fromY) * t;

  let opacity = interpolate(frame, [startFrame, startFrame + 5], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  if (fadeOutAt !== undefined && frame >= fadeOutAt) {
    opacity *= interpolate(frame, [fadeOutAt, fadeOutAt + fadeOutFrames], [1, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
  }

  let scaleY = 1;
  if (collapseAt !== undefined && frame >= collapseAt) {
    scaleY = interpolate(frame, [collapseAt, collapseAt + 12], [1, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.in(Easing.cubic),
    });
  }

  const strikeProg =
    strikeAt !== undefined && frame >= strikeAt
      ? interpolate(frame, [strikeAt, strikeAt + 10], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 0;

  if (opacity <= 0.01 || scaleY <= 0.01) return null;

  const pal = resolveTone(tone);

  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width,
        height,
        borderRadius: 10,
        backgroundColor: pal.fill,
        border: `2.2px solid ${pal.stroke}`,
        boxShadow: "0 6px 16px rgba(15, 23, 42, 0.12)",
        padding: "0 12px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        fontFamily: FONT_MONO,
        fontSize: 15,
        fontWeight: 700,
        color: pal.text,
        opacity,
        transform: `scaleY(${scaleY.toFixed(3)})`,
        transformOrigin: "top center",
        zIndex,
        boxSizing: "border-box",
      }}
    >
      {children}
      {strikeProg > 0 && (
        <div
          style={{
            position: "absolute",
            left: 6,
            top: "50%",
            height: 4,
            width: `${Math.round(strikeProg * 95)}%`,
            backgroundColor: "#DC2626",
            borderRadius: 3,
            transform: "translateY(-50%)",
          }}
        />
      )}
    </div>
  );
};

export const FlipBadge3D: React.FC<{
  frontLabel: string;
  backLabel: string;
  frontBg?: string;
  frontText?: string;
  backBg?: string;
  backText?: string;
  flipFrame: number;
  flipFrames?: number;
  width?: number;
  height?: number;
}> = ({
  frontLabel,
  backLabel,
  frontBg = "#DCFCE7",
  frontText = "#14532D",
  backBg = "#E2E8F0",
  backText = "#475569",
  flipFrame,
  flipFrames = 14,
  width = 104,
  height = 30,
}) => {
  const frame = useCurrentFrame();
  const progress = interpolate(frame, [flipFrame, flipFrame + flipFrames], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  const angle = progress * 180;
  const showBack = angle >= 90;
  const displayAngle = showBack ? angle - 180 : angle;

  return (
    <div
      style={{
        width,
        height,
        perspective: 500,
        display: "inline-block",
      }}
    >
      <div
        style={{
          width: "100%",
          height: "100%",
          borderRadius: 8,
          backgroundColor: showBack ? backBg : frontBg,
          color: showBack ? backText : frontText,
          border: `1.8px solid ${showBack ? "#64748B" : "#16A34A"}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: FONT_MONO,
          fontSize: 13,
          fontWeight: 800,
          transform: `rotateX(${displayAngle.toFixed(1)}deg)`,
        }}
      >
        {showBack ? backLabel : frontLabel}
      </div>
    </div>
  );
};

export const AnimatedMeterBar: React.FC<{
  label: string;
  startFrame: number;
  fillFrames: number;
  targetPct: number;
  color: string;
  bgColor?: string;
  rightText?: string;
  width?: number;
  height?: number;
  showAlertAtPct?: number;
}> = ({
  label,
  startFrame,
  fillFrames,
  targetPct,
  color,
  bgColor = "#E2E8F0",
  rightText,
  width = 300,
  height = 24,
  showAlertAtPct,
}) => {
  const frame = useCurrentFrame();
  const pct = interpolate(frame, [startFrame, startFrame + Math.max(1, fillFrames)], [0, targetPct], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const activeColor =
    showAlertAtPct !== undefined && pct >= showAlertAtPct ? "#DC2626" : color;

  return (
    <div style={{ width, marginBottom: 6 }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          fontFamily: FONT_MONO,
          fontSize: 13,
          fontWeight: 700,
          color: "#1E293B",
          marginBottom: 4,
        }}
      >
        <span>{label}</span>
        <span style={{ color: activeColor }}>{rightText ?? `${Math.round(pct)}%`}</span>
      </div>
      <div
        style={{
          width: "100%",
          height,
          borderRadius: height / 2,
          backgroundColor: bgColor,
          border: "1.8px solid #334155",
          overflow: "hidden",
          position: "relative",
        }}
      >
        <div
          style={{
            width: `${Math.max(0, Math.min(100, pct)).toFixed(1)}%`,
            height: "100%",
            backgroundColor: activeColor,
            backgroundImage:
              "repeating-linear-gradient(-45deg, rgba(255,255,255,0.22) 0, rgba(255,255,255,0.22) 8px, transparent 8px, transparent 16px)",
            backgroundPositionX: `${(frame * 1.4).toFixed(1)}px`,
          }}
        />
      </div>
    </div>
  );
};

export const DialGauge: React.FC<{
  label: string;
  targetPct: number;
  startFrame: number;
  sweepFrames: number;
  color: string;
  size?: number;
  displayValue?: string;
}> = ({
  label,
  targetPct,
  startFrame,
  sweepFrames,
  color,
  size = 148,
  displayValue,
}) => {
  const frame = useCurrentFrame();
  const pct = interpolate(
    frame,
    [startFrame, startFrame + Math.max(1, sweepFrames)],
    [0, targetPct],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    },
  );
  const cx = size / 2;
  const cy = size * 0.62;
  const r = size * 0.38;
  const angleRad = Math.PI + (Math.max(0, Math.min(100, pct)) / 100) * Math.PI;
  const nx = cx + (r - 6) * Math.cos(angleRad);
  const ny = cy + (r - 6) * Math.sin(angleRad);

  const arcLen = Math.PI * r;
  const dashOffset = arcLen * (1 - pct / 100);

  return (
    <div style={{ width: size, textAlign: "center" }}>
      <svg width={size} height={size * 0.88} style={{ overflow: "visible" }}>
        <path
          d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
          fill="none"
          stroke="#E2E8F0"
          strokeWidth={12}
          strokeLinecap="round"
        />
        <path
          d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
          fill="none"
          stroke={color}
          strokeWidth={12}
          strokeLinecap="round"
          strokeDasharray={arcLen}
          strokeDashoffset={dashOffset}
        />
        <line
          x1={cx}
          y1={cy}
          x2={nx}
          y2={ny}
          stroke="#0F172A"
          strokeWidth={3.5}
          strokeLinecap="round"
        />
        <circle cx={cx} cy={cy} r={6} fill="#0F172A" />
        <text
          x={cx}
          y={cy + 24}
          textAnchor="middle"
          fontFamily={FONT_TITLE}
          fontSize={20}
          fontWeight={700}
          fill="#0F172A"
        >
          {displayValue ?? `${Math.round(pct)}%`}
        </text>
      </svg>
      <div
        style={{
          fontFamily: FONT_HAND,
          fontSize: 16,
          fontWeight: 700,
          color: "#334155",
          marginTop: 2,
        }}
      >
        {label}
      </div>
    </div>
  );
};
