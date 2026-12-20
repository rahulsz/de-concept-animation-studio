import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { DeIcon } from "../components/sketch/DeIcons";
import { FONT_HAND, FONT_TITLE, SKETCH_PALETTE, cueFrame } from "../components/sketch/theme";
import { CameraRig, DrawPathArrow, StrokeBox } from "../motion/MotionPrimitives";
import type { PipelineScenePayload, SceneTiming } from "../types/storyboard";

export const PipelineFlowScene: React.FC<{
  timing: SceneTiming;
  payload: PipelineScenePayload;
}> = ({ timing, payload }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = Math.max(30, timing.durationInFrames);

  const n = Math.max(1, payload.nodes.length);
  const containerW = 1790;
  const gap = n >= 5 ? 48 : 66;
  const nodeW = Math.floor((containerW - gap * (n - 1)) / n);
  const topY = payload.banner ? 210 : 104;
  const hasBottom = Boolean(payload.bottomCards && payload.bottomCards.length > 0);
  const nodeH = hasBottom ? 390 : payload.banner ? 650 : 750;

  const nodeStarts = payload.nodes.map((node, idx) =>
    cueFrame(timing, node.cueId, fps, 8 + idx * Math.max(16, Math.floor((dur * 0.48) / n))),
  );
  const fBottom = Math.floor(dur * 0.6);

  return (
    <CameraRig
      worldWidth={1920}
      worldHeight={1080}
      keyframes={[
        { frame: 0, fx: 960, fy: 530, zoom: 1.016 },
        { frame: Math.floor(dur * 0.5), fx: 968, fy: 534, zoom: 1.014 },
        { frame: dur - 1, fx: 960, fy: 528, zoom: 1.0 },
      ]}
    >
      {payload.banner && (
        <StrokeBox x={65} y={98} width={1790} height={92} tone="neutral" seed={401} startFrame={2}>
          <div
            style={{
              height: "100%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: FONT_TITLE,
              fontSize: 25,
              fontWeight: 700,
              color: "#0F172A",
            }}
          >
            {payload.banner}
          </div>
        </StrokeBox>
      )}

      {/* Horizontal Flow Arrows with Looping Data Packets */}
      <svg
        width={1920}
        height={1080}
        style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 1 }}
      >
        {payload.nodes.slice(0, -1).map((node, idx) => {
          const x1 = 65 + idx * (nodeW + gap) + nodeW;
          const x2 = x1 + gap - 4;
          const cy = topY + nodeH / 2;
          const ef = nodeStarts[idx + 1] ?? 22 + idx * 14;
          const tone = node.tone ?? "blue";
          return (
            <DrawPathArrow
              key={`arr-${node.title}`}
              points={[
                [x1, cy],
                [x2, cy],
              ]}
              startFrame={Math.max(4, ef - 4)}
              drawFrames={12}
              dashed
              color={SKETCH_PALETTE[tone].stroke}
              strokeWidth={3.5}
              packets={[
                {
                  id: `pipe-pkt-${idx}`,
                  startFrame: ef + 4,
                  travelFrames: 24,
                  repeatEveryFrames: 42,
                  fill: SKETCH_PALETTE[tone].fill,
                  stroke: SKETCH_PALETTE[tone].stroke,
                },
              ]}
            />
          );
        })}
      </svg>

      {/* Pipeline Stage Nodes */}
      {payload.nodes.map((node, idx) => {
        const ef = nodeStarts[idx] ?? 8 + idx * 14;
        const nextEf = nodeStarts[idx + 1] ?? (hasBottom ? fBottom : dur);
        const tone = node.tone ?? "blue";
        const x = 65 + idx * (nodeW + gap);

        return (
          <StrokeBox
            key={node.title}
            x={x}
            y={topY}
            width={nodeW}
            height={nodeH}
            tone={tone}
            seed={600 + idx}
            startFrame={ef}
            highlight={frame >= ef && frame < nextEf}
            padding={n >= 5 ? 14 : 18}
          >
            <div style={{ display: "flex", flexDirection: "column", gap: n >= 5 ? 8 : 10, height: "100%" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <DeIcon id={node.icon ?? "pipeline"} size={n >= 5 ? 28 : 34} variant={node.iconVariant} />
                <div
                  style={{
                    fontFamily: FONT_TITLE,
                    fontSize: n >= 5 ? 19.5 : 22,
                    fontWeight: 700,
                    color: SKETCH_PALETTE[tone].text,
                    lineHeight: 1.15,
                  }}
                >
                  {node.title}
                </div>
              </div>
              <div
                style={{
                  fontFamily: FONT_HAND,
                  fontSize: n >= 5 ? 18 : 20,
                  fontWeight: 700,
                  color: "#0F172A",
                }}
              >
                {node.subtitle}
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                {node.bullets?.map((b, bi) => (
                  <div
                    key={b}
                    style={{
                      fontFamily: FONT_HAND,
                      fontSize: n >= 5 ? 17 : 19,
                      color: "#334155",
                      lineHeight: 1.24,
                      background: "rgba(255,255,255,0.68)",
                      borderRadius: 8,
                      padding: "4px 8px",
                      opacity: frame >= ef + 6 + bi * 12 ? 1 : 0.3,
                    }}
                  >
                    • {b}
                  </div>
                ))}
              </div>
            </div>
          </StrokeBox>
        );
      })}

      {/* Bottom Governance / Trace Cards */}
      {hasBottom &&
        payload.bottomCards!.map((bc, idx) => {
          const count = payload.bottomCards!.length;
          const bw = Math.floor((1790 - 24 * (count - 1)) / count);
          const x = 65 + idx * (bw + 24);
          const y = topY + nodeH + 22;
          const ef = cueFrame(timing, bc.cueId, fps, fBottom + idx * 14);
          const tone = bc.tone ?? "teal";

          return (
            <StrokeBox
              key={bc.title}
              x={x}
              y={y}
              width={bw}
              height={265}
              tone={tone}
              seed={700 + idx}
              startFrame={ef}
              highlight={frame >= ef}
              padding={18}
            >
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                <div style={{ fontFamily: FONT_TITLE, fontSize: 22, fontWeight: 700, color: SKETCH_PALETTE[tone].text }}>
                  {bc.title}
                </div>
                <div style={{ fontFamily: FONT_HAND, fontSize: 20, color: "#1E293B", lineHeight: 1.32, whiteSpace: "pre-line" }}>
                  {bc.body}
                </div>
              </div>
            </StrokeBox>
          );
        })}
    </CameraRig>
  );
};
