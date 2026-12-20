import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { DeIcon } from "../components/sketch/DeIcons";
import { FONT_HAND, FONT_TITLE, SKETCH_PALETTE, cueFrame } from "../components/sketch/theme";
import { CameraRig, StrokeBox } from "../motion/MotionPrimitives";
import type { CompareGridScenePayload, SceneTiming } from "../types/storyboard";

export const ComparisonGridScene: React.FC<{
  timing: SceneTiming;
  payload: CompareGridScenePayload;
}> = ({ timing, payload }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = Math.max(30, timing.durationInFrames);

  const total = Math.max(1, payload.columns.length);
  const cols = payload.gridCols ?? (total <= 4 ? total : 3);
  const rows = Math.ceil(total / cols);
  const gap = 24;
  const rowGap = 20;
  const colW = Math.floor((1790 - gap * (cols - 1)) / cols);
  const topY = payload.subtitle ? 148 : 98;
  const footerH = payload.footerBanner ? 116 : 0;
  const availH = 888 - topY - (footerH ? footerH + 18 : 0);
  const colH = Math.floor((availH - rowGap * (rows - 1)) / rows);
  const compact = rows > 1;

  const rawStarts = payload.columns.map((col, idx) =>
    cueFrame(timing, col.cueId, fps, 10 + idx * Math.max(14, Math.floor((dur * 0.55) / total))),
  );
  const seenCueCounts = new Map<number, number>();
  const colStarts = rawStarts.map((f, idx) => {
    const base = idx === 0 ? Math.min(12, f) : f;
    const dupIdx = seenCueCounts.get(base) ?? 0;
    seenCueCounts.set(base, dupIdx + 1);
    return Math.min(dur - 20, base + dupIdx * 16);
  });
  const lastColStart = colStarts[colStarts.length - 1] ?? Math.floor(dur * 0.65);
  const fFooter = Math.max(
    lastColStart + 10,
    cueFrame(timing, "footer", fps, Math.floor(dur * 0.78)),
  );

  return (
    <CameraRig
      worldWidth={1920}
      worldHeight={1080}
      keyframes={[
        { frame: 0, fx: 954, fy: 526, zoom: 1.012 },
        { frame: Math.floor(dur * 0.28), fx: 964, fy: 530, zoom: 1.01 },
        { frame: Math.floor(dur * 0.55), fx: 956, fy: 533, zoom: 1.012 },
        { frame: Math.floor(dur * 0.8), fx: 965, fy: 529, zoom: 1.008 },
        { frame: dur - 1, fx: 960, fy: 528, zoom: 1.0 },
      ]}
    >
      {payload.subtitle && (
        <div
          style={{
            position: "absolute",
            left: 65,
            right: 65,
            top: 98,
            fontFamily: FONT_HAND,
            fontSize: 25,
            fontWeight: 700,
            color: "#475569",
            textAlign: "center",
          }}
        >
          {payload.subtitle}
        </div>
      )}

      {payload.columns.map((col, idx) => {
        const tone = col.tone ?? "blue";
        const ef = colStarts[idx] ?? 10;
        const nextEf = colStarts[idx + 1] ?? (payload.footerBanner ? fFooter : dur);
        const r = Math.floor(idx / cols);
        const c = idx % cols;
        const x = 65 + c * (colW + gap);
        const y = topY + r * (colH + rowGap);

        return (
          <StrokeBox
            key={col.title}
            x={x}
            y={y}
            width={colW}
            height={colH}
            tone={tone}
            seed={1000 + idx}
            startFrame={ef}
            highlight={frame >= ef && frame < nextEf}
            padding={compact ? 16 : 22}
          >
            <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", height: "100%" }}>
              <div>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: compact ? 8 : 12 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <DeIcon
                      id={col.icon ?? "pipeline"}
                      size={compact ? 30 : 36}
                      variant={col.iconVariant ?? payload.iconVariant}
                      animate
                      startFrame={ef + 2}
                    />
                    <span style={{ fontFamily: FONT_TITLE, fontSize: compact ? 22 : 25, fontWeight: 700, color: SKETCH_PALETTE[tone].text }}>
                      {col.title}
                    </span>
                  </div>
                  {col.badge && (
                    <span
                      style={{
                        fontFamily: FONT_TITLE,
                        fontSize: compact ? 13.5 : 15,
                        padding: "3px 10px",
                        borderRadius: 999,
                        background: "#FFFFFF",
                        color: SKETCH_PALETTE[tone].text,
                        border: `2px solid ${SKETCH_PALETTE[tone].stroke}`,
                      }}
                    >
                      {col.badge}
                    </span>
                  )}
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: compact ? 6 : 10 }}>
                  {col.points.map((pt, pi) => (
                    <div
                      key={pt}
                      style={{
                        fontFamily: FONT_HAND,
                        fontSize: compact ? 18 : 20.5,
                        color: "#1E293B",
                        lineHeight: compact ? 1.24 : 1.32,
                        background: "rgba(255,255,255,0.68)",
                        borderRadius: 8,
                        padding: "5px 10px",
                        opacity: frame >= ef + 10 + pi * 18 ? 1 : 0.25,
                      }}
                    >
                      • {pt}
                    </div>
                  ))}
                </div>
              </div>

              {col.footer && (
                <div
                  style={{
                    borderTop: `2px dashed ${SKETCH_PALETTE[tone].stroke}`,
                    paddingTop: compact ? 6 : 10,
                    fontFamily: FONT_TITLE,
                    fontSize: compact ? 17 : 19.5,
                    fontWeight: 700,
                    color: SKETCH_PALETTE[tone].text,
                  }}
                >
                  {col.footer}
                </div>
              )}
            </div>
          </StrokeBox>
        );
      })}

      {payload.footerBanner && (
        <StrokeBox
          x={65}
          y={888 - footerH}
          width={1790}
          height={footerH}
          tone="neutral"
          seed={1099}
          startFrame={fFooter}
          highlight={frame >= fFooter}
          padding={18}
        >
          <div
            style={{
              height: "100%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              textAlign: "center",
              fontFamily: FONT_TITLE,
              fontSize: 23,
              fontWeight: 700,
              color: "#0F172A",
            }}
          >
            {payload.footerBanner}
          </div>
        </StrokeBox>
      )}
    </CameraRig>
  );
};
