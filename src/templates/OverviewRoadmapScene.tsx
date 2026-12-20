import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Highlight } from "@remotion/rough-notation";
import { DeIcon } from "../components/sketch/DeIcons";
import { FONT_HAND, FONT_TITLE, SKETCH_PALETTE, cueFrame } from "../components/sketch/theme";
import { CameraRig, DrawPathArrow, StrokeBox } from "../motion/MotionPrimitives";
import type { OverviewScenePayload, SceneTiming } from "../types/storyboard";

export const OverviewRoadmapScene: React.FC<{
  timing: SceneTiming;
  payload: OverviewScenePayload;
}> = ({ timing, payload }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = Math.max(30, timing.durationInFrames);

  const cardCount = Math.max(1, payload.cards.length);
  const gap = 36;
  const totalW = 1790;
  const cardW = Math.floor((totalW - gap * (cardCount - 1)) / cardCount);

  const hasDetailsRow =
    (payload.metrics && payload.metrics.length > 0) ||
    (payload.prereqs && payload.prereqs.length > 0);
  const hasFooterFormula = Boolean(payload.footerFormula);

  const cardY = 236;
  const cardH = hasDetailsRow ? 350 : hasFooterFormula ? 450 : 620;

  const cueStarts = payload.cards.map((c, idx) =>
    cueFrame(timing, c.cueId, fps, 14 + idx * Math.floor((dur * 0.55) / cardCount)),
  );
  const fFooter = hasDetailsRow
    ? cueFrame(timing, "metrics", fps, Math.floor(dur * 0.62))
    : Math.floor(dur * 0.68);

  return (
    <CameraRig
      worldWidth={1920}
      worldHeight={1080}
      keyframes={[
        { frame: 0, fx: 960, fy: 530, zoom: 1.016 },
        { frame: Math.floor(dur * 0.45), fx: 966, fy: 534, zoom: 1.014 },
        { frame: dur - 1, fx: 960, fy: 528, zoom: 1.0 },
      ]}
    >
      {/* Top Banner */}
      <StrokeBox x={65} y={98} width={1790} height={116} tone="blue" seed={101} startFrame={4}>
        <div
          style={{
            height: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            textAlign: "center",
            fontFamily: FONT_TITLE,
            fontSize: 28,
            fontWeight: 700,
            color: "#0F172A",
          }}
        >
          <Highlight
            color="#FDE68A"
            progress={interpolate(frame, [10, 34], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            })}
          >
            {payload.banner}
          </Highlight>
        </div>
      </StrokeBox>

      {/* Connector arrows with looping packets between stage cards */}
      {cardCount > 1 && (
        <svg
          width={1920}
          height={1080}
          style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 1 }}
        >
          {payload.cards.slice(0, -1).map((c, idx) => {
            const x1 = 65 + idx * (cardW + gap) + cardW;
            const x2 = x1 + gap - 2;
            const cy = cardY + cardH / 2;
            const startF = (cueStarts[idx] ?? 12) + 8;
            const tone = c.tone ?? "blue";
            return (
              <DrawPathArrow
                key={`ov-arr-${c.title}`}
                points={[
                  [x1, cy],
                  [x2, cy],
                ]}
                startFrame={startF}
                drawFrames={10}
                dashed
                color={SKETCH_PALETTE[tone].stroke}
                strokeWidth={3.2}
                arrowSize={10}
                packets={[
                  {
                    id: `ov-pkt-${idx}`,
                    startFrame: startF + 6,
                    travelFrames: 24,
                    repeatEveryFrames: 48,
                    fill: SKETCH_PALETTE[tone].fill,
                    stroke: SKETCH_PALETTE[tone].stroke,
                  },
                ]}
              />
            );
          })}
        </svg>
      )}

      {/* Stage / Concept Cards */}
      {payload.cards.map((c, idx) => {
        const ef = cueStarts[idx] ?? 14;
        const nextEf = cueStarts[idx + 1] ?? fFooter;
        const tone = c.tone ?? "neutral";
        const x = 65 + idx * (cardW + gap);
        const isActive = frame >= ef && frame < nextEf;

        return (
          <StrokeBox
            key={c.title}
            x={x}
            y={cardY}
            width={cardW}
            height={cardH}
            tone={tone}
            seed={200 + idx}
            startFrame={ef}
            highlight={isActive}
            padding={22}
          >
            <div style={{ display: "flex", flexDirection: "column", gap: 12, height: "100%" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <DeIcon id={c.icon ?? "pipeline"} size={36} variant={c.iconVariant} />
                <span
                  style={{
                    fontFamily: FONT_TITLE,
                    fontSize: 24,
                    fontWeight: 700,
                    color: SKETCH_PALETTE[tone].text,
                    lineHeight: 1.18,
                  }}
                >
                  {c.title}
                </span>
              </div>
              <div
                style={{
                  fontFamily: FONT_HAND,
                  fontSize: 22.5,
                  color: "#1E293B",
                  lineHeight: 1.38,
                  background: "rgba(255,255,255,0.72)",
                  borderRadius: 10,
                  padding: "12px 14px",
                  flex: 1,
                }}
              >
                {c.subtitle}
              </div>
            </div>
          </StrokeBox>
        );
      })}

      {/* Bottom Metrics & Prerequisites */}
      {hasDetailsRow && (
        <>
          {payload.metrics && payload.metrics.length > 0 && (
            <StrokeBox
              x={65}
              y={608}
              width={payload.prereqs?.length ? 880 : 1790}
              height={280}
              tone="green"
              seed={301}
              startFrame={cueFrame(timing, "metrics", fps, 45)}
              highlight={frame >= fFooter}
              padding={20}
            >
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                <div style={{ fontFamily: FONT_TITLE, fontSize: 23, fontWeight: 700, color: SKETCH_PALETTE.green.text }}>
                  {payload.metricsTitle ?? "Architecture Numbers Locked"}
                </div>
                {payload.metrics.map((m, mi) => (
                  <div
                    key={m}
                    style={{
                      fontFamily: FONT_HAND,
                      fontSize: 20,
                      color: "#0F172A",
                      lineHeight: 1.28,
                      opacity: frame >= fFooter + 8 + mi * 14 ? 1 : 0.25,
                    }}
                  >
                    • {m}
                  </div>
                ))}
              </div>
            </StrokeBox>
          )}
          {payload.prereqs && payload.prereqs.length > 0 && (
            <StrokeBox
              x={payload.metrics?.length ? 975 : 65}
              y={608}
              width={payload.metrics?.length ? 880 : 1790}
              height={280}
              tone="yellow"
              seed={302}
              startFrame={cueFrame(timing, "prereqs", fps, 55)}
              highlight={frame >= fFooter + 12}
              padding={20}
            >
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                <div style={{ fontFamily: FONT_TITLE, fontSize: 23, fontWeight: 700, color: SKETCH_PALETTE.yellow.text }}>
                  {payload.prereqsTitle ?? "Key Engineering Guarantees"}
                </div>
                {payload.prereqs.map((p, pi) => (
                  <div
                    key={p}
                    style={{
                      fontFamily: FONT_HAND,
                      fontSize: 20,
                      color: "#0F172A",
                      lineHeight: 1.28,
                      opacity: frame >= fFooter + 14 + pi * 14 ? 1 : 0.25,
                    }}
                  >
                    • {p}
                  </div>
                ))}
              </div>
            </StrokeBox>
          )}
        </>
      )}

      {/* Optional Footer Rule Formula Strip */}
      {!hasDetailsRow && hasFooterFormula && (
        <StrokeBox
          x={65}
          y={712}
          width={1790}
          height={156}
          tone="purple"
          seed={303}
          startFrame={fFooter}
          highlight={frame >= fFooter}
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
              fontSize: 26,
              fontWeight: 700,
              color: SKETCH_PALETTE.purple.text,
            }}
          >
            {payload.footerFormula}
          </div>
        </StrokeBox>
      )}
    </CameraRig>
  );
};
