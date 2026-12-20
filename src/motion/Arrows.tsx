import React, { useMemo } from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { FONT_HAND, FONT_MONO } from "../components/sketch/theme";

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
  /** Optional loop interval in frames so long scenes stay continuously animated */
  repeatEveryFrames?: number;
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
        if (frame < pkt.startFrame) return null;
        let rawT: number;
        if (pkt.repeatEveryFrames && pkt.repeatEveryFrames > 0) {
          const cycle = (frame - pkt.startFrame) % pkt.repeatEveryFrames;
          if (cycle > pkt.travelFrames) return null;
          rawT = cycle / Math.max(1, pkt.travelFrames);
        } else {
          const endF = pkt.startFrame + pkt.travelFrames;
          if (frame > endF) return null;
          rawT = (frame - pkt.startFrame) / Math.max(1, pkt.travelFrames);
        }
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
