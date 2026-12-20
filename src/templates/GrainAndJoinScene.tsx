import React from "react";
import { useVideoConfig } from "remotion";
import { RoughBox } from "../components/sketch/RoughBox";
import { FONT_HAND, FONT_MONO, FONT_TITLE, SKETCH_PALETTE, cueFrame } from "../components/sketch/theme";
import type { GrainJoinScenePayload, SceneTiming, TableBlockSpec } from "../types/storyboard";

const DataTable: React.FC<{ spec: TableBlockSpec; width: number; height: number; enterFrame: number; seed: number }> = ({
  spec,
  width,
  height,
  enterFrame,
  seed,
}) => {
  const tone = spec.tone ?? "blue";
  return (
    <RoughBox
      width={width}
      height={height}
      tone={tone}
      seed={seed}
      enterFrame={enterFrame}
      contentStyle={{ justifyContent: "flex-start", alignItems: "stretch", padding: "16px 20px", gap: 10, textAlign: "left" }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span style={{ fontFamily: FONT_TITLE, fontSize: 24, fontWeight: 700, color: SKETCH_PALETTE[tone].text }}>
          {spec.title}
        </span>
        {spec.note && (
          <span style={{ fontFamily: FONT_MONO, fontSize: 15, color: "#475569", background: "#ffffff", padding: "3px 10px", borderRadius: 8 }}>
            {spec.note}
          </span>
        )}
      </div>
      <div style={{ background: "#ffffff", borderRadius: 10, border: `2px solid ${SKETCH_PALETTE[tone].stroke}`, overflow: "hidden" }}>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: `repeat(${spec.headers.length}, minmax(0, 1fr))`,
            background: SKETCH_PALETTE[tone].badgeBg,
            padding: "7px 12px",
            fontFamily: FONT_MONO,
            fontSize: 15,
            fontWeight: 700,
            color: "#0f172a",
          }}
        >
          {spec.headers.map((h) => (
            <div key={h}>{h}</div>
          ))}
        </div>
        {spec.rows.map((row, ri) => (
          <div
            key={ri}
            style={{
              display: "grid",
              gridTemplateColumns: `repeat(${spec.headers.length}, minmax(0, 1fr))`,
              padding: "6px 12px",
              borderTop: "1px solid #e2e8f0",
              fontFamily: FONT_MONO,
              fontSize: 15,
              color: "#1e293b",
            }}
          >
            {row.map((cell, ci) => (
              <div key={ci}>{cell}</div>
            ))}
          </div>
        ))}
      </div>
    </RoughBox>
  );
};

export const GrainAndJoinScene: React.FC<{
  timing: SceneTiming;
  payload: GrainJoinScenePayload;
}> = ({ timing, payload }) => {
  const { fps } = useVideoConfig();

  return (
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", gap: 18, padding: "8px 24px" }}>
      <div style={{ display: "flex", justifyContent: "center", gap: 26 }}>
        <DataTable
          spec={payload.leftTable}
          width={855}
          height={362}
          enterFrame={cueFrame(timing, payload.leftTable.cueId, fps, 6)}
          seed={801}
        />
        <DataTable
          spec={payload.rightTable}
          width={855}
          height={362}
          enterFrame={cueFrame(timing, payload.rightTable.cueId, fps, 24)}
          seed={802}
        />
      </div>

      <div style={{ display: "flex", justifyContent: "center", gap: 26 }}>
        {payload.badResult && (
          <RoughBox
            width={855}
            height={386}
            tone="red"
            seed={803}
            enterFrame={cueFrame(timing, payload.badResult.cueId, fps, 45)}
            contentStyle={{ justifyContent: "flex-start", alignItems: "flex-start", textAlign: "left", padding: "18px 22px", gap: 10 }}
          >
            <div style={{ fontFamily: FONT_TITLE, fontSize: 26, fontWeight: 700, color: SKETCH_PALETTE.red.text }}>
              {payload.badResult.title}
            </div>
            <div style={{ fontFamily: FONT_HAND, fontSize: 22, color: "#1e293b", lineHeight: 1.32, whiteSpace: "pre-line" }}>
              {payload.badResult.body}
            </div>
            {payload.badResult.formula && (
              <div style={{ fontFamily: FONT_MONO, fontSize: 19, background: "#ffffff", color: "#991b1b", padding: "10px 14px", borderRadius: 10, border: "2px solid #dc2626", width: "100%" }}>
                {payload.badResult.formula}
              </div>
            )}
          </RoughBox>
        )}

        <RoughBox
          width={payload.badResult ? 855 : 1736}
          height={386}
          tone="green"
          seed={804}
          enterFrame={cueFrame(timing, payload.goodResult.cueId, fps, 65)}
          contentStyle={{ justifyContent: "flex-start", alignItems: "flex-start", textAlign: "left", padding: "18px 22px", gap: 10 }}
        >
          <div style={{ fontFamily: FONT_TITLE, fontSize: 26, fontWeight: 700, color: SKETCH_PALETTE.green.text }}>
            {payload.goodResult.title}
          </div>
          <div style={{ fontFamily: FONT_HAND, fontSize: 22, color: "#1e293b", lineHeight: 1.32, whiteSpace: "pre-line" }}>
            {payload.goodResult.body}
          </div>
          {payload.goodResult.headers && payload.goodResult.rows && (
            <div style={{ background: "#ffffff", borderRadius: 10, border: "2px solid #059669", width: "100%", overflow: "hidden" }}>
              <div style={{ display: "grid", gridTemplateColumns: `repeat(${payload.goodResult.headers.length}, minmax(0, 1fr))`, background: "#a7f3d0", padding: "6px 12px", fontFamily: FONT_MONO, fontSize: 15, fontWeight: 700, color: "#065f46" }}>
                {payload.goodResult.headers.map((h) => (
                  <div key={h}>{h}</div>
                ))}
              </div>
              {payload.goodResult.rows.map((r, ri) => (
                <div key={ri} style={{ display: "grid", gridTemplateColumns: `repeat(${payload.goodResult.headers!.length}, minmax(0, 1fr))`, padding: "5px 12px", borderTop: "1px solid #d1fae5", fontFamily: FONT_MONO, fontSize: 15, color: "#0f172a" }}>
                  {r.map((c, ci) => (
                    <div key={ci}>{c}</div>
                  ))}
                </div>
              ))}
            </div>
          )}
          {payload.goodResult.formula && (
            <div style={{ fontFamily: FONT_MONO, fontSize: 19, background: "#0f172a", color: "#86efac", padding: "10px 14px", borderRadius: 10, width: "100%" }}>
              {payload.goodResult.formula}
            </div>
          )}
        </RoughBox>
      </div>
    </div>
  );
};
