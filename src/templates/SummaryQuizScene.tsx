import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { DeIcon } from "../components/sketch/DeIcons";
import { FONT_HAND, FONT_TITLE, SKETCH_PALETTE, cueFrame } from "../components/sketch/theme";
import { CameraRig, DrawCheckMark, StrokeBox } from "../motion/MotionPrimitives";
import type { RecapScenePayload, SceneTiming } from "../types/storyboard";

export const SummaryQuizScene: React.FC<{
  timing: SceneTiming;
  payload: RecapScenePayload;
}> = ({ timing, payload }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = Math.max(30, timing.durationInFrames);

  const fRules = cueFrame(timing, "rules", fps, 6);
  const fQuiz = cueFrame(timing, "quiz", fps, Math.floor(dur * 0.45));

  return (
    <CameraRig
      worldWidth={1920}
      worldHeight={1080}
      keyframes={[
        { frame: 0, fx: 954, fy: 528, zoom: 1.012 },
        { frame: fQuiz, fx: 966, fy: 530, zoom: 1.012 },
        { frame: dur - 1, fx: 960, fy: 528, zoom: 1.0 },
      ]}
    >
      <svg
        width={1920}
        height={1080}
        style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 12 }}
      >
        <DrawCheckMark cx={898} cy={138} size={22} startFrame={fRules + 10} color="#16A34A" />
      </svg>

      <StrokeBox
        x={65}
        y={98}
        width={875}
        height={782}
        tone="green"
        seed={1101}
        startFrame={fRules}
        highlight={frame < fQuiz}
        padding={22}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, paddingRight: 40 }}>
            <DeIcon id="check" size={32} />
            <span style={{ fontFamily: FONT_TITLE, fontSize: 26, fontWeight: 700, color: SKETCH_PALETTE.green.text }}>
              {payload.rulesTitle}
            </span>
          </div>
          {payload.rules.map((r, ri) => (
            <div
              key={r.heading}
              style={{
                background: "#FFFFFF",
                padding: "14px 18px",
                borderRadius: 12,
                border: "2px solid #86EFAC",
                borderLeft: "6px solid #16A34A",
                opacity: frame >= fRules + 10 + ri * 18 ? 1 : 0.25,
              }}
            >
              <div style={{ fontFamily: FONT_TITLE, fontSize: 21, fontWeight: 700, color: "#065F46" }}>
                {r.heading}
              </div>
              <div style={{ fontFamily: FONT_HAND, fontSize: 19.5, color: "#1E293B", marginTop: 4, lineHeight: 1.28 }}>
                {r.detail}
              </div>
            </div>
          ))}
        </div>
      </StrokeBox>

      <StrokeBox
        x={980}
        y={98}
        width={875}
        height={782}
        tone="purple"
        seed={1102}
        startFrame={fQuiz}
        highlight={frame >= fQuiz}
        padding={22}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <DeIcon id="shield" size={32} />
            <span style={{ fontFamily: FONT_TITLE, fontSize: 26, fontWeight: 700, color: SKETCH_PALETTE.purple.text }}>
              {payload.quizTitle}
            </span>
          </div>
          {payload.questions.map((q, idx) => (
            <div
              key={q.question}
              style={{
                background: "#FFFFFF",
                padding: "14px 18px",
                borderRadius: 12,
                border: "2px solid #C4B5FD",
                borderLeft: "6px solid #7C3AED",
                opacity: frame >= fQuiz + 10 + idx * 22 ? 1 : 0.25,
              }}
            >
              <div style={{ fontFamily: FONT_TITLE, fontSize: 20, fontWeight: 700, color: "#5B21B6" }}>
                Q{idx + 1}. {q.question}
              </div>
              <div style={{ fontFamily: FONT_HAND, fontSize: 19.5, color: "#334155", marginTop: 6, lineHeight: 1.28 }}>
                Ans: {q.answer}
              </div>
            </div>
          ))}
        </div>
      </StrokeBox>
    </CameraRig>
  );
};
