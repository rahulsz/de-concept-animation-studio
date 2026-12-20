import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { ExcalidrawGraphic } from "../components/excalidraw/ExcalidrawGraphic";
import { DeIcon } from "../components/sketch/DeIcons";
import { FONT_HAND, FONT_MONO, FONT_TITLE, SKETCH_PALETTE, cueFrame } from "../components/sketch/theme";
import { CameraRig, StrokeBox } from "../motion/MotionPrimitives";
import type { ExcalidrawCanvasScenePayload, SceneTiming } from "../types/storyboard";

export const ExcalidrawCanvasScene: React.FC<{
  timing: SceneTiming;
  payload: ExcalidrawCanvasScenePayload;
}> = ({ timing, payload }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = Math.max(30, timing.durationInFrames);

  const hasSubtitle = Boolean(payload.subtitle);
  const hasFooter = Boolean(payload.footerRule);
  const stageTop = hasSubtitle ? 140 : 96;
  const stageBottom = hasFooter ? 780 : 884;
  const stageH = stageBottom - stageTop;
  const stageW = 1790;
  const stageX = 65;

  const stamps = payload.iconStamps ?? [];
  const stampStarts = stamps.map((s, idx) =>
    cueFrame(timing, s.cueId, fps, 10 + idx * Math.max(10, Math.floor((dur * 0.52) / Math.max(1, stamps.length)))),
  );
  const fFooter = cueFrame(timing, "footer", fps, Math.floor(dur * 0.72));

  return (
    <CameraRig
      worldWidth={1920}
      worldHeight={1080}
      keyframes={[
        { frame: 0, fx: 956, fy: 526, zoom: 1.012 },
        { frame: Math.floor(dur * 0.5), fx: 964, fy: 532, zoom: 1.012 },
        { frame: dur - 1, fx: 960, fy: 528, zoom: 1.0 },
      ]}
    >
      {payload.subtitle && (
        <div
          style={{
            position: "absolute",
            left: 65,
            right: 65,
            top: 94,
            textAlign: "center",
            fontFamily: FONT_HAND,
            fontSize: 25,
            fontWeight: 700,
            color: "#334155",
          }}
        >
          {payload.subtitle}
        </div>
      )}

      {/* Optional Native Excalidraw Canvas Artwork (boxes, arrows, diamonds, sketches) */}
      {payload.diagram && (
        <div
          style={{
            position: "absolute",
            left: stageX,
            top: stageTop,
            width: stageW,
            height: stageH,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            pointerEvents: "none",
          }}
        >
          <ExcalidrawGraphic
            data={payload.diagram}
            width={stageW}
            height={stageH}
            animate={payload.animateDiagram ?? true}
            startFrame={4}
            durationFrames={Math.max(40, Math.floor(dur * 0.68))}
          />
        </div>
      )}

      {/* Optional Layered Excalidraw Icon Cards positioned inside the stage canvas */}
      {stamps.map((st, idx) => {
        const w = st.width ?? 230;
        const h = st.height ?? 165;
        const iconSize = st.iconSize ?? 64;
        const tone = st.tone ?? "neutral";
        const ef = stampStarts[idx] ?? 10;
        const nextEf = stampStarts[idx + 1] ?? (hasFooter ? fFooter : dur);

        return (
          <StrokeBox
            key={`${st.id}-${idx}`}
            x={stageX + st.x}
            y={stageTop + st.y}
            width={w}
            height={h}
            tone={tone}
            fillStyle={st.fillStyle ?? "hachure"}
            seed={1400 + idx}
            startFrame={ef}
            highlight={frame >= ef && frame < nextEf}
            padding={12}
          >
            <div
              style={{
                height: "100%",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                textAlign: "center",
                gap: 6,
                background: "rgba(255, 255, 255, 0.88)",
                borderRadius: 10,
                padding: "8px 10px",
              }}
            >
              <DeIcon
                id={st.id}
                size={iconSize}
                variant={st.variant ?? "excalidraw"}
                animate
                startFrame={ef + 2}
              />
              <div
                style={{
                  fontFamily: FONT_TITLE,
                  fontSize: 19,
                  fontWeight: 700,
                  color: SKETCH_PALETTE[tone].text,
                  lineHeight: 1.15,
                }}
              >
                {st.label}
              </div>
              {st.sublabel && (
                <div
                  style={{
                    fontFamily: FONT_MONO,
                    fontSize: 11.5,
                    fontWeight: 600,
                    color: "#475569",
                    lineHeight: 1.15,
                  }}
                >
                  {st.sublabel}
                </div>
              )}
            </div>
          </StrokeBox>
        );
      })}

      {hasFooter && (
        <StrokeBox
          x={65}
          y={796}
          width={1790}
          height={90}
          tone="purple"
          seed={1499}
          startFrame={fFooter}
          highlight={frame >= fFooter}
          padding={14}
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
              color: SKETCH_PALETTE.purple.text,
            }}
          >
            {payload.footerRule}
          </div>
        </StrokeBox>
      )}
    </CameraRig>
  );
};
