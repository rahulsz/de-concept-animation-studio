import React from "react";
import { useVideoConfig } from "remotion";
import { RoughBox } from "../components/sketch/RoughBox";
import { DeIcon } from "../components/sketch/DeIcons";
import { FONT_HAND, FONT_TITLE, SKETCH_PALETTE, cueFrame } from "../components/sketch/theme";
import type { RecapScenePayload, SceneTiming } from "../types/storyboard";

export const SummaryQuizScene: React.FC<{
  timing: SceneTiming;
  payload: RecapScenePayload;
}> = ({ timing, payload }) => {
  const { fps } = useVideoConfig();

  return (
    <div style={{ width: "100%", height: "100%", display: "flex", justifyContent: "center", gap: 28, padding: "12px 24px" }}>
      <RoughBox
        width={855}
        height={740}
        tone="green"
        seed={1101}
        enterFrame={cueFrame(timing, "rules", fps, 6)}
        contentStyle={{ justifyContent: "flex-start", alignItems: "flex-start", textAlign: "left", padding: "20px 24px", gap: 12 }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <DeIcon id="check" size={32} />
          <span style={{ fontFamily: FONT_TITLE, fontSize: 27, fontWeight: 700, color: SKETCH_PALETTE.green.text }}>
            {payload.rulesTitle}
          </span>
        </div>
        {payload.rules.map((r) => (
          <div key={r.heading} style={{ background: "#ffffff", width: "100%", padding: "12px 16px", borderRadius: 12, border: "2px solid #86efac" }}>
            <div style={{ fontFamily: FONT_TITLE, fontSize: 21, fontWeight: 700, color: "#065f46" }}>{r.heading}</div>
            <div style={{ fontFamily: FONT_HAND, fontSize: 19, color: "#1e293b", marginTop: 3, lineHeight: 1.25 }}>{r.detail}</div>
          </div>
        ))}
      </RoughBox>

      <RoughBox
        width={855}
        height={740}
        tone="purple"
        seed={1102}
        enterFrame={cueFrame(timing, "quiz", fps, 36)}
        contentStyle={{ justifyContent: "flex-start", alignItems: "flex-start", textAlign: "left", padding: "20px 24px", gap: 12 }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <DeIcon id="shield" size={32} />
          <span style={{ fontFamily: FONT_TITLE, fontSize: 27, fontWeight: 700, color: SKETCH_PALETTE.purple.text }}>
            {payload.quizTitle}
          </span>
        </div>
        {payload.questions.map((q, idx) => (
          <div key={q.question} style={{ background: "#ffffff", width: "100%", padding: "12px 16px", borderRadius: 12, border: "2px solid #c4b5fd" }}>
            <div style={{ fontFamily: FONT_TITLE, fontSize: 20, fontWeight: 700, color: "#5b21b6" }}>
              Q{idx + 1}. {q.question}
            </div>
            <div style={{ fontFamily: FONT_HAND, fontSize: 19, color: "#334155", marginTop: 4, lineHeight: 1.25 }}>
              Ans: {q.answer}
            </div>
          </div>
        ))}
      </RoughBox>
    </div>
  );
};
