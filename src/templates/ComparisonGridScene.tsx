import React from "react";
import { useVideoConfig } from "remotion";
import { RoughBox } from "../components/sketch/RoughBox";
import { DeIcon } from "../components/sketch/DeIcons";
import { FONT_HAND, FONT_TITLE, SKETCH_PALETTE, cueFrame } from "../components/sketch/theme";
import type { CompareGridScenePayload, SceneTiming } from "../types/storyboard";

export const ComparisonGridScene: React.FC<{
  timing: SceneTiming;
  payload: CompareGridScenePayload;
}> = ({ timing, payload }) => {
  const { fps } = useVideoConfig();

  const total = Math.max(1, payload.columns.length);
  const cols = payload.gridCols ?? (total <= 4 ? total : 3);
  const rows = Math.ceil(total / cols);
  const gap = 24;
  const rowGap = 18;
  const colW = Math.floor((1740 - gap * (cols - 1)) / cols);
  const availH = 790 - (payload.subtitle ? 48 : 0) - (payload.footerBanner ? 114 : 0);
  const colH =
    rows > 1
      ? Math.floor((availH - rowGap * (rows - 1)) / rows)
      : payload.footerBanner
        ? 570
        : 685;
  const compact = rows > 1;

  return (
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", gap: 16, padding: "8px 24px" }}>
      {payload.subtitle && (
        <div style={{ fontFamily: FONT_HAND, fontSize: 24, color: "#475569", textAlign: "center" }}>
          {payload.subtitle}
        </div>
      )}

      <div
        style={{
          display: "grid",
          gridTemplateColumns: `repeat(${cols}, ${colW}px)`,
          justifyContent: "center",
          gap: `${rowGap}px ${gap}px`,
        }}
      >
        {payload.columns.map((col, idx) => {
          const tone = col.tone ?? "blue";
          const ef = cueFrame(timing, col.cueId, fps, 10 + idx * 14);
          return (
            <RoughBox
              key={col.title}
              width={colW}
              height={colH}
              tone={tone}
              seed={1000 + idx}
              enterFrame={ef}
              contentStyle={{
                justifyContent: "space-between",
                alignItems: "flex-start",
                textAlign: "left",
                padding: compact ? "14px 18px" : "22px 24px",
                gap: compact ? 8 : 12,
              }}
            >
              <div style={{ width: "100%" }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: compact ? 8 : 12 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <DeIcon id={col.icon ?? "pipeline"} size={compact ? 30 : 36} />
                    <span style={{ fontFamily: FONT_TITLE, fontSize: compact ? 22 : 26, fontWeight: 700, color: SKETCH_PALETTE[tone].text }}>
                      {col.title}
                    </span>
                  </div>
                  {col.badge && (
                    <span style={{ fontFamily: FONT_TITLE, fontSize: compact ? 14 : 16, padding: "3px 10px", borderRadius: 999, background: "#ffffff", color: SKETCH_PALETTE[tone].text, border: `2px solid ${SKETCH_PALETTE[tone].stroke}` }}>
                      {col.badge}
                    </span>
                  )}
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: compact ? 6 : 10 }}>
                  {col.points.map((pt) => (
                    <div key={pt} style={{ fontFamily: FONT_HAND, fontSize: compact ? 18.5 : 21, color: "#1e293b", lineHeight: compact ? 1.24 : 1.32 }}>
                      • {pt}
                    </div>
                  ))}
                </div>
              </div>

              {col.footer && (
                <div style={{ width: "100%", borderTop: `2px dashed ${SKETCH_PALETTE[tone].stroke}`, paddingTop: compact ? 6 : 10, fontFamily: FONT_TITLE, fontSize: compact ? 17 : 20, fontWeight: 700, color: SKETCH_PALETTE[tone].text }}>
                  {col.footer}
                </div>
              )}
            </RoughBox>
          );
        })}
      </div>

      {payload.footerBanner && (
        <div style={{ display: "flex", justifyContent: "center" }}>
          <RoughBox width={1740} height={96} tone="neutral" seed={1099} enterFrame={cueFrame(timing, "footer", fps, 60)}>
            <div style={{ fontFamily: FONT_TITLE, fontSize: 23, fontWeight: 700, color: "#0f172a" }}>
              {payload.footerBanner}
            </div>
          </RoughBox>
        </div>
      )}
    </div>
  );
};
