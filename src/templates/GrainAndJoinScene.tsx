import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { FONT_HAND, FONT_MONO, FONT_TITLE, SKETCH_PALETTE, cueFrame } from "../components/sketch/theme";
import { CameraRig, DrawCheckMark, DrawCrossX, DrawPathArrow, StrokeBox } from "../motion/MotionPrimitives";
import type { GrainJoinScenePayload, SceneTiming, TableBlockSpec } from "../types/storyboard";

const DataTableBox: React.FC<{
  spec: TableBlockSpec;
  x: number;
  y: number;
  width: number;
  height: number;
  startFrame: number;
  highlight: boolean;
  seed: number;
}> = ({ spec, x, y, width, height, startFrame, highlight, seed }) => {
  const frame = useCurrentFrame();
  const tone = spec.tone ?? "blue";
  return (
    <StrokeBox
      x={x}
      y={y}
      width={width}
      height={height}
      tone={tone}
      seed={seed}
      startFrame={startFrame}
      highlight={highlight}
      padding={18}
    >
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10 }}>
          <span style={{ fontFamily: FONT_TITLE, fontSize: 23, fontWeight: 700, color: SKETCH_PALETTE[tone].text }}>
            {spec.title}
          </span>
          {spec.note && (
            <span
              style={{
                fontFamily: FONT_MONO,
                fontSize: 13.5,
                color: "#475569",
                background: "#FFFFFF",
                padding: "3px 10px",
                borderRadius: 8,
                border: "1px solid #CBD5E1",
              }}
            >
              {spec.note}
            </span>
          )}
        </div>
        <div style={{ background: "#FFFFFF", borderRadius: 10, border: `2px solid ${SKETCH_PALETTE[tone].stroke}`, overflow: "hidden" }}>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: `repeat(${spec.headers.length}, minmax(0, 1fr))`,
              background: SKETCH_PALETTE[tone].badgeBg,
              padding: "7px 12px",
              fontFamily: FONT_MONO,
              fontSize: 14.5,
              fontWeight: 700,
              color: "#0F172A",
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
                borderTop: "1px solid #E2E8F0",
                fontFamily: FONT_MONO,
                fontSize: 14.5,
                color: "#1E293B",
                opacity: frame >= startFrame + 8 + ri * 10 ? 1 : 0.2,
              }}
            >
              {row.map((cell, ci) => (
                <div key={ci}>{cell}</div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </StrokeBox>
  );
};

export const GrainAndJoinScene: React.FC<{
  timing: SceneTiming;
  payload: GrainJoinScenePayload;
}> = ({ timing, payload }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = Math.max(30, timing.durationInFrames);

  const fLeft = cueFrame(timing, payload.leftTable.cueId, fps, 6);
  const fRight = cueFrame(timing, payload.rightTable.cueId, fps, 22);
  const fBad = cueFrame(timing, payload.badResult?.cueId, fps, Math.floor(dur * 0.34));
  const fGood = cueFrame(timing, payload.goodResult.cueId, fps, Math.floor(dur * 0.62));

  return (
    <CameraRig
      worldWidth={1920}
      worldHeight={1080}
      keyframes={[
        { frame: 0, fx: 960, fy: 526, zoom: 1.012 },
        { frame: fBad, fx: 954, fy: 532, zoom: 1.01 },
        { frame: fGood, fx: 966, fy: 532, zoom: 1.01 },
        { frame: dur - 1, fx: 960, fy: 528, zoom: 1.0 },
      ]}
    >
      {/* Connector arrows between Left Table -> Right Table and down into Results */}
      <svg
        width={1920}
        height={1080}
        style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 12 }}
      >
        <DrawPathArrow
          points={[
            [942, 265],
            [978, 265],
          ]}
          startFrame={Math.max(8, fRight - 4)}
          drawFrames={10}
          color="#EA580C"
          strokeWidth={3.2}
          arrowSize={9}
        />
        {payload.badResult && (
          <DrawCrossX cx={898} cy={502} size={22} startFrame={fBad + 10} color="#DC2626" />
        )}
        <DrawCheckMark cx={1812} cy={502} size={22} startFrame={fGood + 10} color="#16A34A" />
        <DrawPathArrow
          points={[
            [1415, 434],
            [1415, 466],
          ]}
          startFrame={fGood}
          drawFrames={10}
          dashed
          color="#16A34A"
          strokeWidth={3}
          arrowSize={10}
          packets={[
            {
              id: "grain-ok-pkt",
              startFrame: fGood + 4,
              travelFrames: 20,
              repeatEveryFrames: 42,
              fill: "#DCFCE7",
              stroke: "#16A34A",
            },
          ]}
        />
      </svg>

      <DataTableBox
        spec={payload.leftTable}
        x={65}
        y={98}
        width={875}
        height={338}
        startFrame={fLeft}
        highlight={frame < fRight}
        seed={801}
      />
      <DataTableBox
        spec={payload.rightTable}
        x={980}
        y={98}
        width={875}
        height={338}
        startFrame={fRight}
        highlight={frame >= fRight && frame < fBad}
        seed={802}
      />

      {payload.badResult && (
        <StrokeBox
          x={65}
          y={462}
          width={875}
          height={422}
          tone="red"
          seed={803}
          startFrame={fBad}
          highlight={frame >= fBad && frame < fGood}
          shakeFrames={{ startFrame: fBad + 10, durationFrames: 12, intensity: 6 }}
          padding={20}
        >
          <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", height: "100%", gap: 10 }}>
            <div>
              <div style={{ fontFamily: FONT_TITLE, fontSize: 25, fontWeight: 700, color: SKETCH_PALETTE.red.text, paddingRight: 42 }}>
                {payload.badResult.title}
              </div>
              <div style={{ fontFamily: FONT_HAND, fontSize: 21.5, color: "#1E293B", lineHeight: 1.32, whiteSpace: "pre-line", marginTop: 10 }}>
                {payload.badResult.body}
              </div>
            </div>
            {payload.badResult.formula && (
              <div
                style={{
                  fontFamily: FONT_MONO,
                  fontSize: 18,
                  fontWeight: 700,
                  background: "#FFFFFF",
                  color: "#991B1B",
                  padding: "12px 16px",
                  borderRadius: 10,
                  border: "2px solid #DC2626",
                }}
              >
                {payload.badResult.formula}
              </div>
            )}
          </div>
        </StrokeBox>
      )}

      <StrokeBox
        x={payload.badResult ? 980 : 65}
        y={462}
        width={payload.badResult ? 875 : 1790}
        height={422}
        tone="green"
        seed={804}
        startFrame={fGood}
        highlight={frame >= fGood}
        padding={20}
      >
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", height: "100%", gap: 10 }}>
          <div>
            <div style={{ fontFamily: FONT_TITLE, fontSize: 25, fontWeight: 700, color: SKETCH_PALETTE.green.text, paddingRight: 42 }}>
              {payload.goodResult.title}
            </div>
            <div style={{ fontFamily: FONT_HAND, fontSize: 21.5, color: "#1E293B", lineHeight: 1.3, whiteSpace: "pre-line", marginTop: 8 }}>
              {payload.goodResult.body}
            </div>
          </div>
          {payload.goodResult.headers && payload.goodResult.rows && (
            <div style={{ background: "#FFFFFF", borderRadius: 10, border: "2px solid #059669", overflow: "hidden" }}>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: `repeat(${payload.goodResult.headers.length}, minmax(0, 1fr))`,
                  background: "#A7F3D0",
                  padding: "6px 12px",
                  fontFamily: FONT_MONO,
                  fontSize: 14.5,
                  fontWeight: 700,
                  color: "#065F46",
                }}
              >
                {payload.goodResult.headers.map((h) => (
                  <div key={h}>{h}</div>
                ))}
              </div>
              {payload.goodResult.rows.map((r, ri) => (
                <div
                  key={ri}
                  style={{
                    display: "grid",
                    gridTemplateColumns: `repeat(${payload.goodResult.headers!.length}, minmax(0, 1fr))`,
                    padding: "6px 12px",
                    borderTop: "1px solid #D1FAE5",
                    fontFamily: FONT_MONO,
                    fontSize: 14.5,
                    color: "#0F172A",
                    opacity: frame >= fGood + 10 + ri * 10 ? 1 : 0.2,
                  }}
                >
                  {r.map((c, ci) => (
                    <div key={ci}>{c}</div>
                  ))}
                </div>
              ))}
            </div>
          )}
          {payload.goodResult.formula && (
            <div
              style={{
                fontFamily: FONT_MONO,
                fontSize: 18,
                fontWeight: 700,
                background: "#0F172A",
                color: "#86EFAC",
                padding: "11px 15px",
                borderRadius: 10,
              }}
            >
              {payload.goodResult.formula}
            </div>
          )}
        </div>
      </StrokeBox>
    </CameraRig>
  );
};
