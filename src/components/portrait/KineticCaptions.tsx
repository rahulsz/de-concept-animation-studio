import React, { useMemo } from "react";
import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT_TITLE } from "../sketch/theme";
import type { CaptionChunk, CaptionWord, WordTiming } from "../../types/storyboard";

export const PORTRAIT_SAFE = {
  top: 205,
  right: 132,
  bottom: 365,
  left: 44,
};

function buildCaptionsFromWords(words: WordTiming[], fps: number): CaptionChunk[] {
  if (!words || words.length === 0) return [];
  const chunks: CaptionChunk[] = [];
  let cur: CaptionWord[] = [];

  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    const wf: CaptionWord = {
      text: w.text,
      startFrame: Math.max(0, Math.round(w.startSec * fps)),
      endFrame: Math.max(0, Math.round(w.endSec * fps)),
    };
    cur.push(wf);
    const charLen = cur.reduce((acc, x) => acc + x.text.length + 1, 0);
    const isLast = i === words.length - 1;
    const endsPunct = /[.!?,;:]$/.test(w.text);
    if (cur.length >= 3 || charLen >= 18 || (endsPunct && cur.length >= 2) || isLast) {
      chunks.push({
        text: cur.map((x) => x.text).join(" "),
        startFrame: cur[0].startFrame,
        endFrame: Math.max(cur[cur.length - 1].endFrame, cur[0].startFrame + 3),
        words: cur,
      });
      cur = [];
    }
  }
  for (let i = 0; i < chunks.length - 1; i++) {
    chunks[i].endFrame = Math.max(chunks[i].endFrame, chunks[i + 1].startFrame - 1);
  }
  return chunks;
}

export const KineticCaptions: React.FC<{
  captions?: CaptionChunk[];
  words?: WordTiming[];
}> = ({ captions, words }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const resolvedCaptions = useMemo(() => {
    if (captions && captions.length > 0) return captions;
    return buildCaptionsFromWords(words ?? [], fps);
  }, [captions, words, fps]);

  const active = resolvedCaptions.find((c) => frame >= c.startFrame && frame <= c.endFrame);
  if (!active) return null;

  const pop = spring({
    frame: Math.max(0, frame - active.startFrame),
    fps,
    config: { damping: 14, stiffness: 260, mass: 0.5 },
  });

  return (
    <div
      style={{
        position: "absolute",
        left: PORTRAIT_SAFE.left,
        right: PORTRAIT_SAFE.right,
        bottom: PORTRAIT_SAFE.bottom + 14,
        display: "flex",
        justifyContent: "center",
        pointerEvents: "none",
        zIndex: 25,
      }}
    >
      <div
        style={{
          backgroundColor: "rgba(15, 23, 42, 0.94)",
          border: "3px solid #FACC15",
          borderRadius: 18,
          padding: "12px 24px",
          transform: `scale(${0.92 + 0.08 * pop})`,
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          gap: "10px",
          boxShadow: "0 14px 30px rgba(0, 0, 0, 0.28)",
        }}
      >
        {active.words.map((w, idx) => {
          const isSpokenNow = frame >= w.startFrame && frame <= w.endFrame;
          return (
            <span
              key={`${w.text}-${idx}`}
              style={{
                fontFamily: FONT_TITLE,
                fontSize: 40,
                fontWeight: 700,
                letterSpacing: 0.4,
                color: isSpokenNow ? "#FACC15" : "#FFFFFF",
                transform: isSpokenNow ? "translateY(-2px)" : "none",
              }}
            >
              {w.text}
            </span>
          );
        })}
      </div>
    </div>
  );
};
