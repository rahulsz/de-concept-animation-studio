import React, { useMemo } from "react";
import {
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import rough from "roughjs";
import {
  FONT_HAND,
  FONT_MONO,
  FONT_TITLE,
  SKETCH_PALETTE,
} from "../components/sketch/theme";
import { DeIcon } from "../components/sketch/DeIcons";
import type { DeIconId, SceneTiming, SketchTone } from "../types/storyboard";

export interface ShotContext {
  timing: SceneTiming;
  fps: number;
  dur: number;
  c: (cueId: string, fallbackFrac: number) => number;
}

export function makeShotContext(timing: SceneTiming, fps: number): ShotContext {
  const dur = Math.max(30, timing.durationInFrames);
  const c = (cueId: string, fallbackFrac: number) => {
    const sec = timing.cues[cueId];
    if (typeof sec === "number" && !Number.isNaN(sec)) {
      return Math.max(0, Math.min(dur - 8, Math.round(sec * fps)));
    }
    return Math.round(dur * fallbackFrac);
  };
  return { timing, fps, dur, c };
}

export const ShotBoxHeader: React.FC<{
  icon?: DeIconId;
  title: string;
  subtitle?: string;
  color?: string;
}> = ({ icon, title, subtitle, color = "#0F172A" }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
    {icon && <DeIcon id={icon} size={28} />}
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

const roughGen = rough.generator();

export interface CameraKeyframe {
  frame: number;
  fx: number;
  fy: number;
  zoom: number;
}

export interface CameraShake {
  startFrame: number;
  durationFrames: number;
  intensity?: number;
}

export const CameraRig: React.FC<{
  keyframes: CameraKeyframe[];
  worldWidth?: number;
  worldHeight?: number;
  background?: string;
  showGrid?: boolean;
  shakes?: CameraShake[];
  children: React.ReactNode;
}> = ({
  keyframes,
  worldWidth = 3200,
  worldHeight = 1600,
  background = "#FAFBFD",
  showGrid = true,
  shakes = [],
  children,
}) => {
  const frame = useCurrentFrame();
  const { width: viewW, height: viewH } = useVideoConfig();

  const sorted = useMemo(
    () => [...keyframes].sort((a, b) => a.frame - b.frame),
    [keyframes],
  );

  let fx = sorted[0]?.fx ?? viewW / 2;
  let fy = sorted[0]?.fy ?? viewH / 2;
  let zoom = sorted[0]?.zoom ?? 1;

  if (sorted.length > 0) {
    if (frame <= sorted[0].frame) {
      fx = sorted[0].fx;
      fy = sorted[0].fy;
      zoom = sorted[0].zoom;
    } else if (frame >= sorted[sorted.length - 1].frame) {
      const last = sorted[sorted.length - 1];
      fx = last.fx;
      fy = last.fy;
      zoom = last.zoom;
    } else {
      for (let i = 0; i < sorted.length - 1; i++) {
        const a = sorted[i];
        const b = sorted[i + 1];
        if (frame >= a.frame && frame <= b.frame) {
          const span = Math.max(1, b.frame - a.frame);
          const t = interpolate(frame, [a.frame, b.frame], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.inOut(Easing.cubic),
          });
          if (span <= 1) {
            fx = b.fx;
            fy = b.fy;
            zoom = b.zoom;
          } else {
            fx = a.fx + (b.fx - a.fx) * t;
            fy = a.fy + (b.fy - a.fy) * t;
            zoom = a.zoom + (b.zoom - a.zoom) * t;
          }
          break;
        }
      }
    }
  }

  let shakeX = 0;
  let shakeY = 0;
  for (const s of shakes) {
    if (frame >= s.startFrame && frame <= s.startFrame + s.durationFrames) {
      const p = (frame - s.startFrame) / Math.max(1, s.durationFrames);
      const decay = 1 - p;
      const amp = (s.intensity ?? 9) * decay;
      shakeX += Math.sin((frame - s.startFrame) * 2.4) * amp;
      shakeY += Math.cos((frame - s.startFrame) * 3.1) * amp * 0.65;
    }
  }

  const tx = viewW / 2 - fx + shakeX;
  const ty = viewH / 2 - fy + shakeY;

  return (
    <div
      style={{
        width: viewW,
        height: viewH,
        overflow: "hidden",
        position: "relative",
        background,
      }}
    >
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: worldWidth,
          height: worldHeight,
          transform: `translate(${tx.toFixed(2)}px, ${ty.toFixed(2)}px) scale(${zoom.toFixed(4)})`,
          transformOrigin: `${fx.toFixed(2)}px ${fy.toFixed(2)}px`,
        }}
      >
        {showGrid && (
          <svg
            width={worldWidth}
            height={worldHeight}
            style={{
              position: "absolute",
              inset: 0,
              pointerEvents: "none",
              opacity: 0.48,
            }}
          >
            <defs>
              <pattern
                id="motion-dot-grid"
                width="36"
                height="36"
                patternUnits="userSpaceOnUse"
              >
                <circle cx="18" cy="18" r="1.4" fill="#CBD5E1" />
              </pattern>
            </defs>
            <rect width={worldWidth} height={worldHeight} fill="url(#motion-dot-grid)" />
          </svg>
        )}
        {children}
      </div>
    </div>
  );
};

export type ExtendedTone = SketchTone | "dark";

function resolveTone(tone: ExtendedTone): {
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
          backgroundColor: palette.fill,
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

export interface ArrowPacketSpec {
  id: string;
  label?: string;
  startFrame: number;
  travelFrames: number;
  fill?: string;
  stroke?: string;
  textColor?: string;
  /** Optional bounce-back milestone between 0.25 and 0.95 */
  bounceAtProgress?: number;
  pillWidth?: number;
}

interface PolySegment {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  len: number;
}

export function samplePolyline(
  pts: Array<[number, number]>,
  tRaw: number,
): { x: number; y: number; angleDeg: number } {
  if (pts.length === 0) return { x: 0, y: 0, angleDeg: 0 };
  if (pts.length === 1) return { x: pts[0][0], y: pts[0][1], angleDeg: 0 };

  const segs: PolySegment[] = [];
  let total = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    const [x1, y1] = pts[i];
    const [x2, y2] = pts[i + 1];
    const len = Math.hypot(x2 - x1, y2 - y1);
    segs.push({ x1, y1, x2, y2, len });
    total += len;
  }

  const t = Math.max(0, Math.min(1, tRaw));
  const target = t * Math.max(1, total);
  let acc = 0;
  for (const seg of segs) {
    if (acc + seg.len >= target || seg === segs[segs.length - 1]) {
      const localT = seg.len > 0 ? Math.max(0, Math.min(1, (target - acc) / seg.len)) : 0;
      const x = seg.x1 + (seg.x2 - seg.x1) * localT;
      const y = seg.y1 + (seg.y2 - seg.y1) * localT;
      const angleDeg = (Math.atan2(seg.y2 - seg.y1, seg.x2 - seg.x1) * 180) / Math.PI;
      return { x, y, angleDeg };
    }
    acc += seg.len;
  }
  const last = pts[pts.length - 1];
  return { x: last[0], y: last[1], angleDeg: 0 };
}

export const DrawPathArrow: React.FC<{
  points: Array<[number, number]>;
  startFrame?: number;
  drawFrames?: number;
  color?: string;
  strokeWidth?: number;
  dashed?: boolean;
  label?: string;
  labelOffset?: { dx: number; dy: number };
  packets?: ArrowPacketSpec[];
  opacity?: number;
  arrowSize?: number;
}> = ({
  points,
  startFrame = 0,
  drawFrames = 14,
  color = "#475569",
  strokeWidth = 3.2,
  dashed = false,
  label,
  labelOffset = { dx: 0, dy: -18 },
  packets = [],
  opacity = 1,
  arrowSize = 13,
}) => {
  const frame = useCurrentFrame();

  const pathD = useMemo(() => {
    if (points.length < 2) return "";
    return points
      .map(([px, py], i) => `${i === 0 ? "M" : "L"} ${px.toFixed(1)} ${py.toFixed(1)}`)
      .join(" ");
  }, [points]);

  const progress = interpolate(
    frame,
    [startFrame, startFrame + Math.max(1, drawFrames)],
    [0, 1],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    },
  );

  const endSample = useMemo(() => samplePolyline(points, 1), [points]);
  const midSample = useMemo(() => samplePolyline(points, 0.5), [points]);

  if (frame < startFrame || points.length < 2) return null;

  const headOpacity = interpolate(progress, [0.8, 1], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const rad = (endSample.angleDeg * Math.PI) / 180;
  const wing = 0.48;
  const hx1 = endSample.x - arrowSize * Math.cos(rad - wing);
  const hy1 = endSample.y - arrowSize * Math.sin(rad - wing);
  const hx2 = endSample.x - arrowSize * Math.cos(rad + wing);
  const hy2 = endSample.y - arrowSize * Math.sin(rad + wing);

  return (
    <g opacity={opacity}>
      <path
        d={pathD}
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        pathLength={1000}
        strokeDasharray={
          dashed
            ? "14 10"
            : progress >= 0.999
              ? undefined
              : 1000
        }
        strokeDashoffset={
          dashed
            ? progress >= 0.999
              ? -(frame * 1.4)
              : 1000 * (1 - progress)
            : progress >= 0.999
              ? undefined
              : 1000 * (1 - progress)
        }
      />
      <path
        d={`M ${hx1.toFixed(1)} ${hy1.toFixed(1)} L ${endSample.x.toFixed(1)} ${endSample.y.toFixed(1)} L ${hx2.toFixed(1)} ${hy2.toFixed(1)}`}
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity={headOpacity}
      />
      {label && (
        <g
          transform={`translate(${midSample.x + labelOffset.dx}, ${midSample.y + labelOffset.dy})`}
          opacity={interpolate(progress, [0.55, 0.95], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          })}
        >
          <rect
            x={-Math.max(44, label.length * 4.5 + 14)}
            y={-13}
            width={Math.max(88, label.length * 9 + 28)}
            height={25}
            rx={12}
            fill="#FFFFFF"
            stroke={color}
            strokeWidth={1.8}
          />
          <text
            x={0}
            y={4}
            textAnchor="middle"
            fontFamily={FONT_HAND}
            fontSize={16}
            fontWeight={700}
            fill={color}
          >
            {label}
          </text>
        </g>
      )}
      {packets.map((pkt) => {
        const endF = pkt.startFrame + pkt.travelFrames;
        if (frame < pkt.startFrame || frame > endF) return null;
        const rawT = (frame - pkt.startFrame) / Math.max(1, pkt.travelFrames);
        let posT = rawT;
        let rot = 0;
        if (pkt.bounceAtProgress !== undefined) {
          const hitT = 0.56;
          if (rawT <= hitT) {
            posT = interpolate(rawT, [0, hitT], [0, pkt.bounceAtProgress], {
              easing: Easing.out(Easing.quad),
            });
          } else {
            posT = interpolate(
              rawT,
              [hitT, 1],
              [pkt.bounceAtProgress, Math.max(0.08, pkt.bounceAtProgress - 0.45)],
              { easing: Easing.out(Easing.cubic) },
            );
            rot = interpolate(rawT, [hitT, 1], [0, -24]);
          }
        }
        const pos = samplePolyline(points, posT);
        const fade =
          rawT < 0.08
            ? rawT / 0.08
            : rawT > 0.9
              ? (1 - rawT) / 0.1
              : 1;
        const w = pkt.pillWidth ?? (pkt.label ? Math.max(48, pkt.label.length * 8.5 + 18) : 16);
        const h = pkt.label ? 24 : 16;

        return (
          <g
            key={pkt.id}
            transform={`translate(${pos.x.toFixed(1)}, ${pos.y.toFixed(1)}) rotate(${rot.toFixed(1)})`}
            opacity={Math.max(0, Math.min(1, fade))}
          >
            <rect
              x={-w / 2}
              y={-h / 2}
              width={w}
              height={h}
              rx={h / 2}
              fill={pkt.fill ?? "#DBEAFE"}
              stroke={pkt.stroke ?? color}
              strokeWidth={2}
            />
            {pkt.label && (
              <text
                x={0}
                y={4.5}
                textAnchor="middle"
                fontFamily={FONT_MONO}
                fontSize={12}
                fontWeight={700}
                fill={pkt.textColor ?? "#0F172A"}
              >
                {pkt.label}
              </text>
            )}
          </g>
        );
      })}
    </g>
  );
};

export const DrawCrossX: React.FC<{
  cx: number;
  cy: number;
  size?: number;
  startFrame: number;
  drawFrames?: number;
  color?: string;
  strokeWidth?: number;
}> = ({
  cx,
  cy,
  size = 24,
  startFrame,
  drawFrames = 10,
  color = "#DC2626",
  strokeWidth = 5,
}) => {
  const frame = useCurrentFrame();
  if (frame < startFrame) return null;
  const half = size / 2;
  const halfDur = Math.max(1, drawFrames / 2);
  const p1 = interpolate(frame, [startFrame, startFrame + halfDur], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const p2 = interpolate(
    frame,
    [startFrame + halfDur, startFrame + drawFrames],
    [0, 1],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    },
  );
  return (
    <g>
      <circle cx={cx} cy={cy} r={half + 10} fill="#FEE2E2" opacity={0.92 * p1} stroke={color} strokeWidth={2} />
      <path
        d={`M ${cx - half} ${cy - half} L ${cx + half} ${cy + half}`}
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        pathLength={1000}
        strokeDasharray={p1 >= 0.999 ? undefined : 1000}
        strokeDashoffset={p1 >= 0.999 ? undefined : 1000 * (1 - p1)}
      />
      {p2 > 0 && (
        <path
          d={`M ${cx + half} ${cy - half} L ${cx - half} ${cy + half}`}
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          pathLength={1000}
          strokeDasharray={p2 >= 0.999 ? undefined : 1000}
          strokeDashoffset={p2 >= 0.999 ? undefined : 1000 * (1 - p2)}
        />
      )}
    </g>
  );
};

export const DrawCheckMark: React.FC<{
  cx: number;
  cy: number;
  size?: number;
  startFrame: number;
  drawFrames?: number;
  color?: string;
}> = ({ cx, cy, size = 22, startFrame, drawFrames = 10, color = "#16A34A" }) => {
  const frame = useCurrentFrame();
  if (frame < startFrame) return null;
  const p = interpolate(frame, [startFrame, startFrame + drawFrames], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const s = size;
  return (
    <g>
      <circle cx={cx} cy={cy} r={s * 0.72} fill="#DCFCE7" stroke={color} strokeWidth={2} opacity={p} />
      <path
        d={`M ${cx - s * 0.35} ${cy + s * 0.02} L ${cx - s * 0.08} ${cy + s * 0.28} L ${cx + s * 0.38} ${cy - s * 0.28}`}
        fill="none"
        stroke={color}
        strokeWidth={4}
        strokeLinecap="round"
        strokeLinejoin="round"
        pathLength={1000}
        strokeDasharray={p >= 0.999 ? undefined : 1000}
        strokeDashoffset={p >= 0.999 ? undefined : 1000 * (1 - p)}
      />
    </g>
  );
};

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

export interface CodeLineSpec {
  text: string;
  revealFrame: number;
  highlightUntilFrame?: number;
  tone?: "normal" | "accent" | "warn" | "comment" | "good";
}

export const DarkCodeEditor: React.FC<{
  x: number;
  y: number;
  width: number;
  height: number;
  filename: string;
  badge?: string;
  lines: CodeLineSpec[];
  spotlightLineTimeline?: Array<{ frame: number; lineIndex: number }>;
  startFrame?: number;
}> = ({
  x,
  y,
  width,
  height,
  filename,
  badge = "PySpark",
  lines,
  spotlightLineTimeline = [],
  startFrame = 0,
}) => {
  const frame = useCurrentFrame();

  const headerOpacity = interpolate(frame, [startFrame, startFrame + 10], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  let activeIdx = spotlightLineTimeline[0]?.lineIndex ?? -1;
  for (let i = 0; i < spotlightLineTimeline.length; i++) {
    const curr = spotlightLineTimeline[i];
    const next = spotlightLineTimeline[i + 1];
    if (frame >= curr.frame) {
      if (next && frame < next.frame) {
        const moveSpan = Math.min(12, Math.max(1, next.frame - curr.frame));
        if (frame >= next.frame - moveSpan) {
          const p = interpolate(
            frame,
            [next.frame - moveSpan, next.frame],
            [0, 1],
            {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: Easing.inOut(Easing.cubic),
            },
          );
          activeIdx = curr.lineIndex + (next.lineIndex - curr.lineIndex) * p;
        } else {
          activeIdx = curr.lineIndex;
        }
        break;
      }
      activeIdx = curr.lineIndex;
    }
  }

  const lineHeight = 31;

  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width,
        height,
        borderRadius: 16,
        backgroundColor: "#0F172A",
        border: "2.5px solid #38BDF8",
        boxShadow: "0 20px 44px rgba(15, 23, 42, 0.35)",
        overflow: "hidden",
        opacity: headerOpacity,
        zIndex: 10,
      }}
    >
      <div
        style={{
          height: 40,
          backgroundColor: "#1E293B",
          borderBottom: "1px solid #334155",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 16px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ width: 11, height: 11, borderRadius: 6, background: "#EF4444" }} />
          <span style={{ width: 11, height: 11, borderRadius: 6, background: "#F59E0B" }} />
          <span style={{ width: 11, height: 11, borderRadius: 6, background: "#22C55E" }} />
          <span
            style={{
              marginLeft: 10,
              fontFamily: FONT_MONO,
              fontSize: 13,
              color: "#CBD5E1",
              fontWeight: 600,
            }}
          >
            {filename}
          </span>
        </div>
        <span
          style={{
            fontFamily: FONT_MONO,
            fontSize: 12,
            fontWeight: 700,
            color: "#38BDF8",
            backgroundColor: "#0F172A",
            padding: "3px 10px",
            borderRadius: 999,
            border: "1px solid #38BDF8",
          }}
        >
          {badge}
        </span>
      </div>

      <div style={{ position: "relative", padding: "14px 18px" }}>
        {activeIdx >= 0 && (
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: 14 + activeIdx * lineHeight,
              height: lineHeight,
              backgroundColor: "rgba(56, 189, 248, 0.16)",
              borderLeft: "4px solid #38BDF8",
              pointerEvents: "none",
            }}
          />
        )}

        {lines.map((line, i) => {
          const revealPct = interpolate(
            frame,
            [line.revealFrame, line.revealFrame + 14],
            [0, 100],
            {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: Easing.out(Easing.cubic),
            },
          );
          const colorMap: Record<NonNullable<CodeLineSpec["tone"]>, string> = {
            normal: "#E2E8F0",
            accent: "#38BDF8",
            warn: "#FBBF24",
            comment: "#94A3B8",
            good: "#4ADE80",
          };
          const color = colorMap[line.tone ?? "normal"];
          const isFocused = activeIdx >= 0 && Math.abs(activeIdx - i) < 0.6;

          return (
            <div
              key={i}
              style={{
                height: lineHeight,
                display: "flex",
                alignItems: "center",
                gap: 12,
                fontFamily: FONT_MONO,
                fontSize: 16,
                lineHeight: `${lineHeight}px`,
                opacity:
                  activeIdx >= 0
                    ? isFocused
                      ? 1
                      : frame >= line.revealFrame
                        ? 0.56
                        : 0
                    : frame >= line.revealFrame
                      ? 1
                      : 0,
              }}
            >
              <span
                style={{
                  width: 24,
                  textAlign: "right",
                  color: "#64748B",
                  fontSize: 13,
                  userSelect: "none",
                  flexShrink: 0,
                }}
              >
                {i + 1}
              </span>
              <div
                style={{
                  whiteSpace: "pre",
                  color,
                  fontWeight: isFocused ? 700 : 500,
                  clipPath: `inset(0 ${(100 - revealPct).toFixed(1)}% 0 0)`,
                }}
              >
                {line.text}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const AnimatedCounter: React.FC<{
  from?: number;
  to: number;
  startFrame: number;
  durationFrames: number;
  prefix?: string;
  suffix?: string;
  fontSize?: number;
  color?: string;
}> = ({
  from = 0,
  to,
  startFrame,
  durationFrames,
  prefix = "",
  suffix = "",
  fontSize = 28,
  color = "#0F172A",
}) => {
  const frame = useCurrentFrame();
  const val = interpolate(
    frame,
    [startFrame, startFrame + Math.max(1, durationFrames)],
    [from, to],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    },
  );
  return (
    <span
      style={{
        fontFamily: FONT_TITLE,
        fontSize,
        fontWeight: 700,
        color,
      }}
    >
      {prefix}
      {Math.round(val).toLocaleString("en-US")}
      {suffix}
    </span>
  );
};

export interface MatrixGroupSpec {
  group: string;
  checks: string[];
  tone?: "green" | "orange";
}

export const MatrixCheckGrid: React.FC<{
  groups: MatrixGroupSpec[];
  startFrame: number;
  stepFrames?: number;
  columns?: number;
}> = ({ groups, startFrame, stepFrames = 4, columns = 3 }) => {
  const frame = useCurrentFrame();
  let flatIdx = 0;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 8 }}>
      {groups.map((grp) => (
        <div
          key={grp.group}
          style={{
            display: "grid",
            gridTemplateColumns: `175px repeat(${columns}, 1fr)`,
            gap: 10,
            alignItems: "center",
          }}
        >
          <div
            style={{
              fontFamily: FONT_TITLE,
              fontSize: 16,
              fontWeight: 700,
              color: "#0F172A",
              backgroundColor: "#E2E8F0",
              borderRadius: 8,
              padding: "8px 12px",
            }}
          >
            {grp.group}
          </div>
          {grp.checks.map((chk) => {
            const idx = flatIdx++;
            const trigger = startFrame + idx * stepFrames;
            const active = frame >= trigger;
            const isWarn = grp.tone === "orange" && active;
            const pop = active
              ? interpolate(frame, [trigger, trigger + 8], [0.88, 1], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                })
              : 0.94;
            return (
              <div
                key={chk}
                style={{
                  padding: "7px 10px",
                  borderRadius: 8,
                  backgroundColor: !active ? "#F8FAFC" : isWarn ? "#FEF3C7" : "#DCFCE7",
                  border: `1.8px solid ${!active ? "#CBD5E1" : isWarn ? "#D97706" : "#16A34A"}`,
                  fontFamily: FONT_MONO,
                  fontSize: 13,
                  fontWeight: 700,
                  color: !active ? "#94A3B8" : isWarn ? "#92400E" : "#14532D",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  transform: `scale(${pop.toFixed(3)})`,
                }}
              >
                <span>{chk}</span>
                <span>{!active ? "..." : isWarn ? "GATE" : "PASS"}</span>
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
};

export interface TimelineLaneItem {
  label: string;
  startFrame: number;
  fillFrames: number;
  failAt?: number;
  retryStart?: number;
  retryFrames?: number;
}

export const TimelineGanttLanes: React.FC<{
  items: TimelineLaneItem[];
  barWidth?: number;
}> = ({ items, barWidth = 430 }) => {
  const frame = useCurrentFrame();

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 10 }}>
      {items.map((it) => {
        const failed = it.failAt !== undefined && frame >= it.failAt && (it.retryStart === undefined || frame < it.retryStart);
        const retrying = it.retryStart !== undefined && frame >= it.retryStart;
        const pct = failed
          ? interpolate(frame, [it.startFrame, Math.max(it.startFrame + 1, it.failAt!)], [0, 58], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            })
          : retrying
            ? interpolate(
                frame,
                [it.retryStart!, it.retryStart! + Math.max(1, it.retryFrames ?? 22)],
                [0, 100],
                { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
              )
            : interpolate(frame, [it.startFrame, it.startFrame + Math.max(1, it.fillFrames)], [0, 100], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              });

        const color = failed ? "#DC2626" : retrying && pct < 100 ? "#2563EB" : pct >= 99 ? "#16A34A" : "#0D9488";
        const statusText = failed
          ? "SPOT PREEMPTED"
          : retrying && pct < 100
            ? "RETRY #1..."
            : pct >= 99
              ? "OK"
              : frame < it.startFrame
                ? "QUEUED"
                : "RUN";

        return (
          <div key={it.label} style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div
              style={{
                width: 245,
                fontFamily: FONT_MONO,
                fontSize: 13.5,
                fontWeight: 700,
                color: failed ? "#991B1B" : "#0F172A",
              }}
            >
              {it.label}
            </div>
            <div
              style={{
                width: barWidth,
                height: 22,
                borderRadius: 11,
                backgroundColor: "#E2E8F0",
                border: `1.8px solid ${failed ? "#DC2626" : "#334155"}`,
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  width: `${Math.max(0, Math.min(100, pct)).toFixed(1)}%`,
                  height: "100%",
                  backgroundColor: color,
                  backgroundImage:
                    "repeating-linear-gradient(-45deg, rgba(255,255,255,0.22) 0, rgba(255,255,255,0.22) 8px, transparent 8px, transparent 16px)",
                  backgroundPositionX: `${(frame * 1.4).toFixed(1)}px`,
                }}
              />
            </div>
            <div
              style={{
                width: 135,
                fontFamily: FONT_MONO,
                fontSize: 13,
                fontWeight: 800,
                color,
              }}
            >
              {statusText}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export interface RowGroupSpec {
  id: string;
  rangeLabel: string;
  skipped: boolean;
}

/** Animated columnar Row Group + Dictionary/RLE + Footer Min/Max pruning visual. */
export const ColumnarBlockLayout: React.FC<{
  rowGroups: RowGroupSpec[];
  pruneStartFrame: number;
  width?: number;
}> = ({ rowGroups, pruneStartFrame, width = 760 }) => {
  const frame = useCurrentFrame();

  return (
    <div style={{ width, display: "flex", flexDirection: "column", gap: 12, marginTop: 8 }}>
      <div style={{ display: "grid", gridTemplateColumns: `repeat(${rowGroups.length}, 1fr)`, gap: 12 }}>
        {rowGroups.map((rg, idx) => {
          const evalFrame = pruneStartFrame + idx * 8;
          const evaluated = frame >= evalFrame;
          const isSkip = evaluated && rg.skipped;
          const isScan = evaluated && !rg.skipped;
          const opacity = isSkip
            ? interpolate(frame, [evalFrame, evalFrame + 14], [1, 0.25], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              })
            : 1;

          return (
            <div
              key={rg.id}
              style={{
                borderRadius: 12,
                padding: 12,
                backgroundColor: isScan ? "#DCFCE7" : isSkip ? "#F1F5F9" : "#FFFFFF",
                border: `2px solid ${isScan ? "#16A34A" : isSkip ? "#94A3B8" : "#0D9488"}`,
                opacity,
              }}
            >
              <div
                style={{
                  fontFamily: FONT_MONO,
                  fontSize: 13.5,
                  fontWeight: 800,
                  color: isScan ? "#14532D" : isSkip ? "#64748B" : "#0F172A",
                  display: "flex",
                  justifyContent: "space-between",
                }}
              >
                <span>{rg.id}</span>
                <span>{!evaluated ? "SCAN?" : isSkip ? "SKIP (0B)" : "READ!"}</span>
              </div>
              <div
                style={{
                  marginTop: 8,
                  display: "grid",
                  gridTemplateColumns: "repeat(3, 1fr)",
                  gap: 6,
                }}
              >
                {["date_col", "sku_dict", "qty_rle"].map((col, cIdx) => {
                  const colHighlight = isScan && cIdx === 0;
                  return (
                    <div
                      key={col}
                      style={{
                        padding: "8px 4px",
                        borderRadius: 6,
                        textAlign: "center",
                        fontFamily: FONT_MONO,
                        fontSize: 11,
                        fontWeight: 700,
                        backgroundColor: colHighlight ? "#16A34A" : "#E0F2FE",
                        color: colHighlight ? "#FFFFFF" : "#0369A1",
                      }}
                    >
                      {col}
                    </div>
                  );
                })}
              </div>
              <div
                style={{
                  marginTop: 8,
                  padding: "5px 8px",
                  borderRadius: 6,
                  backgroundColor: "#0F172A",
                  color: isScan ? "#4ADE80" : isSkip ? "#94A3B8" : "#38BDF8",
                  fontFamily: FONT_MONO,
                  fontSize: 11.5,
                  fontWeight: 700,
                  textAlign: "center",
                }}
              >
                Footer: {rg.rangeLabel}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export interface StreamLaneSpec {
  partitionId: string;
  events: Array<{ offset: number; label: string; isLate?: boolean; startFrame: number }>;
  consumerLagOffsets: number;
}

/** Animated Kafka/Streaming partition lanes + sliding offsets + watermark curtain. */
export const PartitionLaneStream: React.FC<{
  lanes: StreamLaneSpec[];
  watermarkFrame: number;
  width?: number;
}> = ({ lanes, watermarkFrame, width = 760 }) => {
  const frame = useCurrentFrame();
  const wmProg = interpolate(frame, [watermarkFrame, watermarkFrame + 38], [0.22, 0.78], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });

  return (
    <div
      style={{
        width,
        position: "relative",
        display: "flex",
        flexDirection: "column",
        gap: 10,
        marginTop: 10,
        padding: "10px 12px",
        borderRadius: 12,
        backgroundColor: "#FFFFFF",
        border: "1.8px solid #CBD5E1",
      }}
    >
      {lanes.map((lane) => (
        <div
          key={lane.partitionId}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            height: 44,
            backgroundColor: "#F8FAFC",
            borderRadius: 8,
            padding: "0 10px",
            border: "1.4px solid #E2E8F0",
          }}
        >
          <span
            style={{
              width: 96,
              fontFamily: FONT_MONO,
              fontSize: 13,
              fontWeight: 800,
              color: "#1E293B",
              flexShrink: 0,
            }}
          >
            {lane.partitionId}
          </span>
          <div style={{ flex: 1, display: "flex", gap: 8, alignItems: "center" }}>
            {lane.events.map((ev) => {
              const pop = frame >= ev.startFrame
                ? interpolate(frame, [ev.startFrame, ev.startFrame + 8], [0.4, 1], {
                    extrapolateLeft: "clamp",
                    extrapolateRight: "clamp",
                  })
                : 0;
              return (
                <div
                  key={`${lane.partitionId}-${ev.offset}`}
                  style={{
                    padding: "4px 9px",
                    borderRadius: 999,
                    backgroundColor: ev.isLate ? "#FEE2E2" : "#DBEAFE",
                    border: `1.6px solid ${ev.isLate ? "#DC2626" : "#2563EB"}`,
                    fontFamily: FONT_MONO,
                    fontSize: 11.5,
                    fontWeight: 700,
                    color: ev.isLate ? "#991B1B" : "#1E3A8A",
                    opacity: pop,
                    transform: `scale(${pop.toFixed(3)})`,
                  }}
                >
                  #{ev.offset} {ev.label}
                </div>
              );
            })}
          </div>
          <span
            style={{
              fontFamily: FONT_MONO,
              fontSize: 11.5,
              fontWeight: 700,
              color: lane.consumerLagOffsets > 0 ? "#D97706" : "#16A34A",
            }}
          >
            Lag: {lane.consumerLagOffsets}
          </span>
        </div>
      ))}

      {frame >= watermarkFrame - 4 && (
        <div
          style={{
            position: "absolute",
            top: 4,
            bottom: 4,
            left: `${(wmProg * 100).toFixed(1)}%`,
            width: 3,
            backgroundColor: "#0D9488",
            boxShadow: "0 0 12px rgba(13, 148, 136, 0.5)",
          }}
        >
          <div
            style={{
              position: "absolute",
              top: -20,
              left: -50,
              backgroundColor: "#0F766E",
              color: "#FFFFFF",
              padding: "2px 8px",
              borderRadius: 6,
              fontFamily: FONT_MONO,
              fontSize: 11,
              fontWeight: 800,
              whiteSpace: "nowrap",
            }}
          >
            Watermark(T)
          </div>
        </div>
      )}
    </div>
  );
};
