import React, { useMemo } from "react";
import { getStroke } from "perfect-freehand";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import rough from "roughjs";
import type { Options, PathInfo } from "roughjs/bin/core";
import { FONT_MONO, FONT_TITLE } from "../sketch/theme";
import type { ExcalidrawElementSpec, ExcalidrawFileAsset, ExcalidrawGraphicData } from "./excalidrawTypes";

const roughGen = rough.generator();

function isTransparentColor(c?: string): boolean {
  if (!c) return true;
  const s = c.trim().toLowerCase();
  return s === "transparent" || s === "none" || s === "#00000000" || s === "rgba(0,0,0,0)";
}

function buildRoundedRectPath(x: number, y: number, w: number, h: number, r: number): string {
  const rad = Math.max(0, Math.min(r, w / 2, h / 2));
  if (rad <= 0.5) {
    return `M ${x} ${y} L ${x + w} ${y} L ${x + w} ${y + h} L ${x} ${y + h} Z`;
  }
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
}

function catmullRomClosedPath(pts: Array<[number, number]>): string {
  if (pts.length < 3) return "";
  // Drop duplicate last point if closed loop repeats first vertex
  const clean =
    Math.hypot(pts[0][0] - pts[pts.length - 1][0], pts[0][1] - pts[pts.length - 1][1]) < 2
      ? pts.slice(0, -1)
      : pts;
  if (clean.length < 3) return "";
  const n = clean.length;
  let d = `M ${clean[0][0].toFixed(2)} ${clean[0][1].toFixed(2)}`;
  for (let i = 0; i < n; i++) {
    const p0 = clean[(i - 1 + n) % n];
    const p1 = clean[i];
    const p2 = clean[(i + 1) % n];
    const p3 = clean[(i + 2) % n];
    const c1x = p1[0] + (p2[0] - p0[0]) / 6;
    const c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6;
    const c2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += ` C ${c1x.toFixed(2)} ${c1y.toFixed(2)}, ${c2x.toFixed(2)} ${c2y.toFixed(2)}, ${p2[0].toFixed(2)} ${p2[1].toFixed(2)}`;
  }
  return `${d} Z`;
}

function getSvgPathFromStroke(stroke: number[][]): string {
  if (stroke.length === 0) return "";
  const d: Array<string | number> = stroke.reduce<Array<string | number>>(
    (acc, [x0, y0], i, arr) => {
      const [x1, y1] = arr[(i + 1) % arr.length];
      acc.push(x0.toFixed(2), y0.toFixed(2), ((x0 + x1) / 2).toFixed(2), ((y0 + y1) / 2).toFixed(2));
      return acc;
    },
    ["M", stroke[0][0].toFixed(2), stroke[0][1].toFixed(2), "Q"],
  );
  d.push("Z");
  return d.join(" ");
}

function resolveFillStyle(style?: string): Options["fillStyle"] {
  switch (style) {
    case "solid":
      return "solid";
    case "cross-hatch":
      return "cross-hatch";
    case "zigzag":
      return "zigzag";
    case "dots":
      return "dots";
    case "hachure":
    default:
      return "hachure";
  }
}

interface RenderedShapeItem {
  key: string;
  opacity: number;
  transform?: string;
  paths: PathInfo[];
  freedrawD?: string;
  freedrawFill?: string;
  freedrawBg?: { d: string; color: string };
  arrowheads?: Array<{ d: string; color: string; strokeWidth: number; filled?: boolean }>;
  textNode?: {
    x: number;
    y: number;
    width: number;
    lines: string[];
    fontSize: number;
    fontFamily: string;
    color: string;
    textAlign: "left" | "center" | "right";
  };
  imageNode?: {
    x: number;
    y: number;
    width: number;
    height: number;
    href: string;
  };
}

function makeArrowheadPath(
  tip: [number, number],
  prev: [number, number],
  kind: string,
  size: number,
): string {
  const ang = Math.atan2(tip[1] - prev[1], tip[0] - prev[0]);
  const wing = 0.45;
  const x1 = tip[0] - size * Math.cos(ang - wing);
  const y1 = tip[1] - size * Math.sin(ang - wing);
  const x2 = tip[0] - size * Math.cos(ang + wing);
  const y2 = tip[1] - size * Math.sin(ang + wing);
  if (kind === "triangle") {
    return `M ${tip[0].toFixed(1)} ${tip[1].toFixed(1)} L ${x1.toFixed(1)} ${y1.toFixed(1)} L ${x2.toFixed(1)} ${y2.toFixed(1)} Z`;
  }
  if (kind === "bar") {
    const px = tip[0] + size * 0.5 * Math.cos(ang + Math.PI / 2);
    const py = tip[1] + size * 0.5 * Math.sin(ang + Math.PI / 2);
    const qx = tip[0] - size * 0.5 * Math.cos(ang + Math.PI / 2);
    const qy = tip[1] - size * 0.5 * Math.sin(ang + Math.PI / 2);
    return `M ${px.toFixed(1)} ${py.toFixed(1)} L ${qx.toFixed(1)} ${qy.toFixed(1)}`;
  }
  return `M ${x1.toFixed(1)} ${y1.toFixed(1)} L ${tip[0].toFixed(1)} ${tip[1].toFixed(1)} L ${x2.toFixed(1)} ${y2.toFixed(1)}`;
}

function compileElements(
  elements: ExcalidrawElementSpec[],
  files?: Record<string, ExcalidrawFileAsset>,
): RenderedShapeItem[] {
  return elements.map((el, idx) => {
    const sw = Math.max(0.8, Number(el.strokeWidth ?? 1.5));
    const hasStroke = !isTransparentColor(el.strokeColor);
    const hasFill = !isTransparentColor(el.backgroundColor);
    const strokeCol = hasStroke ? (el.strokeColor as string) : "none";
    const w = Math.max(1, Number(el.width ?? 10));
    const h = Math.max(1, Number(el.height ?? 10));
    const opacity = Math.max(0, Math.min(1, Number(el.opacity ?? 100) / 100));

    const cx = el.x + w / 2;
    const cy = el.y + h / 2;
    const deg = el.angle ? (el.angle * 180) / Math.PI : 0;
    const transform = Math.abs(deg) > 0.05 ? `rotate(${deg.toFixed(2)}, ${cx.toFixed(2)}, ${cy.toFixed(2)})` : undefined;

    const dash =
      el.strokeStyle === "dashed"
        ? [8, 8 + sw]
        : el.strokeStyle === "dotted"
          ? [1.5, 6 + sw]
          : undefined;

    const opts: Options = {
      seed: el.seed ?? 100 + idx * 19,
      roughness: Number(el.roughness ?? 1),
      bowing: 1.0,
      stroke: hasStroke ? strokeCol : "transparent",
      strokeWidth: hasStroke ? sw : 0.001,
      strokeLineDash: dash,
      fill: hasFill ? el.backgroundColor : undefined,
      fillStyle: resolveFillStyle(el.fillStyle),
      fillWeight: Math.max(0.85, sw * 0.58),
      hachureAngle: -41,
      hachureGap: Math.max(3.6, sw * 3.6),
      curveStepCount: 9,
      disableMultiStroke: false,
    };

    if (el.type === "text") {
      const fontFamily =
        el.fontFamily === 3
          ? FONT_MONO
          : el.fontFamily === 2
            ? "system-ui, -apple-system, sans-serif"
            : FONT_TITLE;
      const textAlign =
        el.textAlign === "center" || el.textAlign === "right" ? el.textAlign : "left";
      return {
        key: `${el.id ?? "txt"}-${idx}`,
        opacity,
        transform,
        paths: [],
        textNode: {
          x: el.x,
          y: el.y,
          width: w,
          lines: (el.text ?? "").split("\n"),
          fontSize: Number(el.fontSize ?? 16),
          fontFamily,
          color: hasStroke ? strokeCol : "#0F172A",
          textAlign,
        },
      };
    }

    if (el.type === "image" && el.fileId && files?.[el.fileId]) {
      return {
        key: `${el.id ?? "img"}-${idx}`,
        opacity,
        transform,
        paths: [],
        imageNode: {
          x: el.x,
          y: el.y,
          width: w,
          height: h,
          href: files[el.fileId].dataURL,
        },
      };
    }

    if (el.type === "freedraw" && el.points && el.points.length > 0) {
      const absPts = el.points.map(([px, py], pi) => [
        el.x + px,
        el.y + py,
        el.pressures?.[pi] ?? 0.5,
      ]);
      const strokePoly = getStroke(absPts, {
        size: Math.max(2, sw * 3.8),
        thinning: 0.6,
        smoothing: 0.5,
        streamline: 0.5,
        simulatePressure: el.simulatePressure ?? true,
      });
      const freedrawD = getSvgPathFromStroke(strokePoly);
      const pts2d = el.points.map(([px, py]) => [el.x + px, el.y + py] as [number, number]);
      const isClosed =
        pts2d.length >= 3 &&
        Math.hypot(pts2d[0][0] - pts2d[pts2d.length - 1][0], pts2d[0][1] - pts2d[pts2d.length - 1][1]) < 14;
      let freedrawBg: { d: string; color: string } | undefined;
      if (hasFill && isClosed && el.backgroundColor) {
        freedrawBg = { d: catmullRomClosedPath(pts2d), color: el.backgroundColor };
      }
      return {
        key: `${el.id ?? "fd"}-${idx}`,
        opacity,
        transform,
        paths: [],
        freedrawD,
        freedrawFill: hasStroke ? strokeCol : hasFill ? el.backgroundColor : "#0F172A",
        freedrawBg,
      };
    }

    if (el.type === "rectangle") {
      const drawable = el.roundness
        ? roughGen.path(buildRoundedRectPath(el.x, el.y, w, h, Math.min(Math.min(w, h) * 0.25, 28)), opts)
        : roughGen.rectangle(el.x, el.y, w, h, opts);
      return {
        key: `${el.id ?? "rect"}-${idx}`,
        opacity,
        transform,
        paths: roughGen.toPaths(drawable),
      };
    }

    if (el.type === "ellipse") {
      const drawable = roughGen.ellipse(el.x + w / 2, el.y + h / 2, w, h, opts);
      return {
        key: `${el.id ?? "ell"}-${idx}`,
        opacity,
        transform,
        paths: roughGen.toPaths(drawable),
      };
    }

    if (el.type === "diamond") {
      const pts: Array<[number, number]> = [
        [el.x + w / 2, el.y],
        [el.x + w, el.y + h / 2],
        [el.x + w / 2, el.y + h],
        [el.x, el.y + h / 2],
      ];
      const drawable = roughGen.polygon(pts, opts);
      return {
        key: `${el.id ?? "dia"}-${idx}`,
        opacity,
        transform,
        paths: roughGen.toPaths(drawable),
      };
    }

    if ((el.type === "line" || el.type === "arrow") && el.points && el.points.length >= 2) {
      const absPts: Array<[number, number]> = el.points.map(([px, py]) => [el.x + px, el.y + py]);
      const isClosedLoop =
        el.type === "line" &&
        (el.polygon === true ||
          (absPts.length >= 3 &&
            Math.hypot(
              absPts[0][0] - absPts[absPts.length - 1][0],
              absPts[0][1] - absPts[absPts.length - 1][1],
            ) <= 4.5));

      let drawable;
      if (isClosedLoop) {
        if (el.roundness?.type === 2) {
          drawable = roughGen.path(catmullRomClosedPath(absPts), opts);
        } else {
          drawable = roughGen.polygon(absPts, opts);
        }
      } else if (el.roundness?.type === 2 && absPts.length >= 3) {
        drawable = roughGen.curve(absPts, opts);
      } else {
        drawable = roughGen.linearPath(absPts, opts);
      }

      const arrowheads: NonNullable<RenderedShapeItem["arrowheads"]> = [];
      if (el.type === "arrow" && absPts.length >= 2 && hasStroke) {
        const headSize = Math.max(10, sw * 5.2);
        if (el.endArrowhead !== null) {
          const kind = el.endArrowhead ?? "arrow";
          arrowheads.push({
            d: makeArrowheadPath(absPts[absPts.length - 1], absPts[absPts.length - 2], kind, headSize),
            color: strokeCol,
            strokeWidth: sw,
            filled: kind === "triangle",
          });
        }
        if (el.startArrowhead) {
          arrowheads.push({
            d: makeArrowheadPath(absPts[0], absPts[1], el.startArrowhead, headSize),
            color: strokeCol,
            strokeWidth: sw,
            filled: el.startArrowhead === "triangle",
          });
        }
      }

      return {
        key: `${el.id ?? "ln"}-${idx}`,
        opacity,
        transform,
        paths: roughGen.toPaths(drawable),
        arrowheads,
      };
    }

    return {
      key: `${el.id ?? "noop"}-${idx}`,
      opacity,
      transform,
      paths: [],
    };
  });
}

export const ExcalidrawGraphic: React.FC<{
  data: ExcalidrawGraphicData;
  width?: number;
  height?: number;
  animate?: boolean;
  startFrame?: number;
  durationFrames?: number;
  style?: React.CSSProperties;
}> = ({
  data,
  width,
  height,
  animate = false,
  startFrame = 0,
  durationFrames = 48,
  style,
}) => {
  const frame = useCurrentFrame();

  const compiled = useMemo(
    () => compileElements(data.elements, data.files),
    [data.elements, data.files],
  );

  const targetW = width ?? data.width;
  const targetH = height ?? data.height;
  const count = Math.max(1, compiled.length);
  const perElFrames = Math.max(6, Math.min(18, durationFrames / count));

  return (
    <svg
      width={targetW}
      height={targetH}
      viewBox={`0 0 ${data.width} ${data.height}`}
      preserveAspectRatio="xMidYMid meet"
      style={{ display: "block", flexShrink: 0, overflow: "visible", ...style }}
    >
      {compiled.map((item, idx) => {
        const elStart = animate ? startFrame + idx * (durationFrames / Math.max(1, count)) * 0.7 : 0;
        const prog = animate
          ? interpolate(frame, [elStart, elStart + perElFrames], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: Easing.out(Easing.cubic),
            })
          : 1;

        if (animate && frame < elStart) return null;

        return (
          <g key={item.key} opacity={item.opacity * prog} transform={item.transform}>
            {item.imageNode && (
              <image
                href={item.imageNode.href}
                x={item.imageNode.x}
                y={item.imageNode.y}
                width={item.imageNode.width}
                height={item.imageNode.height}
                preserveAspectRatio="none"
              />
            )}
            {item.freedrawBg && (
              <path d={item.freedrawBg.d} fill={item.freedrawBg.color} opacity={0.28} />
            )}
            {item.freedrawD && <path d={item.freedrawD} fill={item.freedrawFill ?? "#0F172A"} />}
            {item.paths.map((p, pi) => {
              const hasStroke = p.stroke && p.stroke !== "transparent" && p.stroke !== "none" && p.strokeWidth > 0.01;
              const isOutline = p.stroke !== undefined && p.fill === "none";
              const animateStroke = animate && isOutline && prog < 0.999;
              return (
                <path
                  key={pi}
                  d={p.d}
                  fill={p.fill ?? "none"}
                  stroke={hasStroke ? p.stroke : "none"}
                  strokeWidth={hasStroke ? p.strokeWidth : 0}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  pathLength={animateStroke ? 1000 : undefined}
                  strokeDasharray={animateStroke ? 1000 : undefined}
                  strokeDashoffset={animateStroke ? 1000 * (1 - prog) : undefined}
                />
              );
            })}
            {item.arrowheads?.map((ah, ai) => (
              <path
                key={ai}
                d={ah.d}
                fill={ah.filled ? ah.color : "none"}
                stroke={ah.color}
                strokeWidth={ah.strokeWidth}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ))}
            {item.textNode && (
              <text
                x={
                  item.textNode.textAlign === "center"
                    ? item.textNode.x + item.textNode.width / 2
                    : item.textNode.textAlign === "right"
                      ? item.textNode.x + item.textNode.width
                      : item.textNode.x
                }
                y={item.textNode.y + item.textNode.fontSize * 0.95}
                textAnchor={
                  item.textNode.textAlign === "center"
                    ? "middle"
                    : item.textNode.textAlign === "right"
                      ? "end"
                      : "start"
                }
                fontFamily={item.textNode.fontFamily}
                fontSize={item.textNode.fontSize}
                fontWeight={600}
                fill={item.textNode.color}
              >
                {item.textNode.lines.map((ln, li) => (
                  <tspan
                    key={li}
                    x={
                      item.textNode!.textAlign === "center"
                        ? item.textNode!.x + item.textNode!.width / 2
                        : item.textNode!.textAlign === "right"
                          ? item.textNode!.x + item.textNode!.width
                          : item.textNode!.x
                    }
                    dy={li === 0 ? 0 : item.textNode!.fontSize * 1.25}
                  >
                    {ln}
                  </tspan>
                ))}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
};
