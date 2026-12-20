import React from "react";
import { useVideoConfig } from "remotion";
import { RoughArrow } from "../components/sketch/RoughArrow";
import { RoughBox } from "../components/sketch/RoughBox";
import { DeIcon } from "../components/sketch/DeIcons";
import { FONT_HAND, FONT_TITLE, SKETCH_PALETTE, cueFrame } from "../components/sketch/theme";
import type { PipelineScenePayload, SceneTiming } from "../types/storyboard";

export const PipelineFlowScene: React.FC<{
  timing: SceneTiming;
  payload: PipelineScenePayload;
}> = ({ timing, payload }) => {
  const { fps } = useVideoConfig();

  const n = Math.max(1, payload.nodes.length);
  const containerW = 1750;
  const gap = n >= 5 ? 52 : 76;
  const nodeW = Math.floor((containerW - gap * (n - 1)) / n);
  const nodeH = payload.bottomCards?.length ? 395 : 540;
  const topY = payload.banner ? 118 : 34;

  return (
    <div style={{ position: "relative", width: "100%", height: "100%", padding: "10px 20px" }}>
      {payload.banner && (
        <div style={{ display: "flex", justifyContent: "center", marginBottom: 14 }}>
          <RoughBox width={1750} height={84} tone="neutral" seed={401} enterFrame={0}>
            <div style={{ fontFamily: FONT_TITLE, fontSize: 25, fontWeight: 700, color: "#0f172a" }}>
              {payload.banner}
            </div>
          </RoughBox>
        </div>
      )}

      {/* Horizontal Flow Arrows behind nodes */}
      {payload.nodes.slice(0, -1).map((node, idx) => {
        const x1 = 20 + idx * (nodeW + gap) + nodeW - 2;
        const x2 = 20 + (idx + 1) * (nodeW + gap) + 2;
        const cy = topY + nodeH / 2;
        const ef = cueFrame(timing, payload.nodes[idx + 1].cueId, fps, 22 + idx * 14);
        const tone = node.tone ?? "blue";
        return (
          <RoughArrow
            key={`arr-${idx}`}
            points={[
              { x: x1, y: cy },
              { x: x2, y: cy },
            ]}
            color="#334155"
            packetColor={SKETCH_PALETTE[tone].stroke}
            packetCount={2}
            seed={500 + idx}
            enterFrame={ef}
          />
        );
      })}

      {/* Pipeline Nodes Row */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        {payload.nodes.map((node, idx) => {
          const ef = cueFrame(timing, node.cueId, fps, 8 + idx * 14);
          const tone = node.tone ?? "blue";
          return (
            <RoughBox
              key={node.title}
              width={nodeW}
              height={nodeH}
              tone={tone}
              seed={600 + idx}
              enterFrame={ef}
              contentStyle={{ justifyContent: "flex-start", alignItems: "flex-start", textAlign: "left", padding: n >= 5 ? "14px 14px" : "18px 18px", gap: n >= 5 ? 8 : 10 }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <DeIcon id={node.icon ?? "pipeline"} size={n >= 5 ? 28 : 34} />
                <div style={{ fontFamily: FONT_TITLE, fontSize: n >= 5 ? 19.5 : 22, fontWeight: 700, color: SKETCH_PALETTE[tone].text, lineHeight: 1.15 }}>
                  {node.title}
                </div>
              </div>
              <div style={{ fontFamily: FONT_HAND, fontSize: n >= 5 ? 18 : 20, fontWeight: 700, color: "#0f172a" }}>
                {node.subtitle}
              </div>
              {node.bullets?.map((b) => (
                <div key={b} style={{ fontFamily: FONT_HAND, fontSize: n >= 5 ? 17 : 19, color: "#334155", lineHeight: 1.24 }}>
                  • {b}
                </div>
              ))}
            </RoughBox>
          );
        })}
      </div>

      {/* Bottom Governance / Trace Cards */}
      {payload.bottomCards && payload.bottomCards.length > 0 && (
        <div style={{ display: "flex", justifyContent: "center", gap: 22, marginTop: 22 }}>
          {payload.bottomCards.map((bc, idx) => {
            const bw = Math.floor((1750 - 22 * (payload.bottomCards!.length - 1)) / payload.bottomCards!.length);
            const tone = bc.tone ?? "teal";
            return (
              <RoughBox
                key={bc.title}
                width={bw}
                height={250}
                tone={tone}
                seed={700 + idx}
                enterFrame={cueFrame(timing, bc.cueId, fps, 50 + idx * 14)}
                contentStyle={{ justifyContent: "flex-start", alignItems: "flex-start", textAlign: "left", padding: "16px 20px", gap: 8 }}
              >
                <div style={{ fontFamily: FONT_TITLE, fontSize: 22, fontWeight: 700, color: SKETCH_PALETTE[tone].text }}>
                  {bc.title}
                </div>
                <div style={{ fontFamily: FONT_HAND, fontSize: 20, color: "#1e293b", lineHeight: 1.32, whiteSpace: "pre-line" }}>
                  {bc.body}
                </div>
              </RoughBox>
            );
          })}
        </div>
      )}
    </div>
  );
};
