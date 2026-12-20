import React, { useMemo } from "react";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";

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
