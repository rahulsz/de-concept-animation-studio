import React, { useMemo } from "react";
import rough from "roughjs";
import { interpolate, useCurrentFrame } from "remotion";

export interface Point {
  x: number;
  y: number;
}

export interface RoughArrowProps {
  points: Point[];
  color?: string;
  strokeWidth?: number;
  seed?: number;
  enterFrame?: number;
  drawFrames?: number;
  packetColor?: string;
  packetCount?: number;
  packetSpeedFrames?: number;
  dashed?: boolean;
}

const buildPolylinePath = (pts: Point[]): string =>
  pts.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ");

const polylineLength = (pts: Point[]): number => {
  let total = 0;
  for (let i = 1; i < pts.length; i++) {
    total += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
  }
  return Math.max(1, total);
};

const samplePolyline = (pts: Point[], t: number): Point => {
  if (pts.length === 0) return { x: 0, y: 0 };
  if (pts.length === 1) return pts[0];
  const clamped = Math.max(0, Math.min(1, t));
  let target = clamped * polylineLength(pts);
  for (let i = 1; i < pts.length; i++) {
    const seg = Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
    if (target <= seg || i === pts.length - 1) {
      const lt = seg === 0 ? 0 : target / seg;
      return {
        x: pts[i - 1].x + (pts[i].x - pts[i - 1].x) * lt,
        y: pts[i - 1].y + (pts[i].y - pts[i - 1].y) * lt,
      };
    }
    target -= seg;
  }
  return pts[pts.length - 1];
};

const buildArrowHead = (from: Point, to: Point, size = 12): string => {
  const angle = Math.atan2(to.y - from.y, to.x - from.x);
  const spread = Math.PI / 6.5;
  return `M ${to.x - size * Math.cos(angle - spread)} ${to.y - size * Math.sin(angle - spread)} L ${to.x} ${to.y} L ${to.x - size * Math.cos(angle + spread)} ${to.y - size * Math.sin(angle + spread)}`;
};

export const RoughArrow: React.FC<RoughArrowProps> = ({
  points,
  color = "#334155",
  strokeWidth = 2.4,
  seed = 77,
  enterFrame = 0,
  drawFrames = 16,
  packetColor,
  packetCount = 2,
  packetSpeedFrames = 64,
  dashed = false,
}) => {
  const frame = useCurrentFrame();

  const { mainPaths, headPaths, totalLen } = useMemo(() => {
    const gen = rough.generator();
    const d = buildPolylinePath(points);
    const len = polylineLength(points);
    const opts = { seed, roughness: 0.85, bowing: 0.7, stroke: color, strokeWidth };
    const lineDrawable = gen.path(d, opts);
    const heads =
      points.length >= 2
        ? [gen.path(buildArrowHead(points[points.length - 2], points[points.length - 1], 12), { ...opts, seed: seed + 10 })]
        : [];
    return {
      mainPaths: gen.toPaths(lineDrawable),
      headPaths: heads.flatMap((hd) => gen.toPaths(hd)),
      totalLen: len,
    };
  }, [points, color, strokeWidth, seed]);

  if (frame < enterFrame) return null;

  const progress = interpolate(frame, [enterFrame, enterFrame + drawFrames], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const dashOffset = totalLen * (1 - progress);
  const headOpacity = progress > 0.72 ? (progress - 0.72) / 0.28 : 0;

  return (
    <svg
      width="100%"
      height="100%"
      style={{ position: "absolute", inset: 0, overflow: "visible", pointerEvents: "none" }}
    >
      {mainPaths.map((p, idx) => (
        <path
          key={idx}
          d={p.d}
          fill="none"
          stroke={p.stroke}
          strokeWidth={p.strokeWidth}
          strokeLinecap="round"
          strokeDasharray={dashed ? "8 6" : `${totalLen + 8}`}
          strokeDashoffset={dashed ? 0 : dashOffset}
        />
      ))}
      <g opacity={headOpacity}>
        {headPaths.map((p, idx) => (
          <path
            key={idx}
            d={p.d}
            fill="none"
            stroke={p.stroke}
            strokeWidth={p.strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ))}
      </g>
      {packetColor &&
        progress >= 1 &&
        Array.from({ length: packetCount }).map((_, idx) => {
          const offset = idx / Math.max(1, packetCount);
          const t = (((frame - enterFrame - drawFrames) / packetSpeedFrames + offset) % 1 + 1) % 1;
          const pos = samplePolyline(points, t);
          return (
            <circle
              key={idx}
              cx={pos.x}
              cy={pos.y}
              r={5.5}
              fill={packetColor}
              stroke="#ffffff"
              strokeWidth={1.8}
            />
          );
        })}
    </svg>
  );
};
