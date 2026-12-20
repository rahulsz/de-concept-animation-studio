import React, { useMemo } from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import {
  FONT_HAND,
  FONT_MONO,
  FONT_TITLE,
  SKETCH_PALETTE,
} from "../components/sketch/theme";
import type {
  HeaderStageConfig,
  SceneTiming,
  SketchTone,
  WordTiming,
} from "../types/storyboard";

interface SubtitleChunk {
  words: WordTiming[];
  startSec: number;
  endSec: number;
}

function buildSubtitleChunks(words: WordTiming[]): SubtitleChunk[] {
  if (words.length === 0) return [];
  const chunks: SubtitleChunk[] = [];
  let bucket: WordTiming[] = [];

  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    const prev = bucket[bucket.length - 1];
    const gap = prev ? w.startSec - prev.endSec : 0;
    const endsSentence = prev ? /[.!?,;:]$/.test(prev.text) : false;

    if (bucket.length >= 8 || (bucket.length >= 4 && (gap > 0.28 || endsSentence))) {
      chunks.push({
        words: bucket,
        startSec: bucket[0].startSec,
        endSec: bucket[bucket.length - 1].endSec,
      });
      bucket = [];
    }
    bucket.push(w);
  }

  if (bucket.length > 0) {
    chunks.push({
      words: bucket,
      startSec: bucket[0].startSec,
      endSec: bucket[bucket.length - 1].endSec,
    });
  }
  return chunks;
}

function formatClock(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const mm = Math.floor(s / 60);
  const ss = s % 60;
  return `${mm}:${ss.toString().padStart(2, "0")}`;
}

export const MotionHud: React.FC<{
  part: string;
  shotTitle: string;
  stageIndex: number;
  stages: HeaderStageConfig[];
  badge?: string;
  timing: SceneTiming;
  allSceneTimings?: SceneTiming[];
  underlineTone?: SketchTone;
  watermark?: string;
}> = ({
  part,
  shotTitle,
  stageIndex,
  stages,
  badge,
  timing,
  allSceneTimings,
  underlineTone,
  watermark,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / Math.max(1, fps);

  const tone: SketchTone =
    underlineTone ?? stages[stageIndex]?.tone ?? "blue";
  const pal = SKETCH_PALETTE[tone];

  const chunks = useMemo(() => buildSubtitleChunks(timing.words), [timing.words]);

  let activeChunk: SubtitleChunk | undefined;
  for (const ch of chunks) {
    if (sec >= Math.max(0, ch.startSec - 0.06) && sec <= ch.endSec + 0.22) {
      activeChunk = ch;
      break;
    }
  }

  const timelineScenes = allSceneTimings && allSceneTimings.length > 0 ? allSceneTimings : [timing];
  let totalFrames = 0;
  let offsetFrames = 0;
  let found = false;
  for (const s of timelineScenes) {
    if (!found && s.id === timing.id) {
      found = true;
    } else if (!found) {
      offsetFrames += s.durationInFrames;
    }
    totalFrames += s.durationInFrames;
  }
  const currentGlobalFrame = offsetFrames + frame;
  const currentGlobalSec = currentGlobalFrame / Math.max(1, fps);
  const totalGlobalSec = totalFrames / Math.max(1, fps);

  const hudEntrance = interpolate(frame, [0, 8], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        zIndex: 40,
      }}
    >
      {/* Top-Left Minimal Shot Pill */}
      <div
        style={{
          position: "absolute",
          top: 20,
          left: 28,
          display: "flex",
          alignItems: "center",
          gap: 10,
          backgroundColor: "rgba(255, 255, 255, 0.92)",
          border: `2px solid ${pal.stroke}`,
          borderRadius: 999,
          padding: "7px 18px 7px 10px",
          boxShadow: "0 6px 18px rgba(15, 23, 42, 0.09)",
          opacity: hudEntrance,
        }}
      >
        <span
          style={{
            backgroundColor: pal.badgeBg,
            color: pal.text,
            borderRadius: 999,
            padding: "3px 11px",
            fontFamily: FONT_MONO,
            fontSize: 12,
            fontWeight: 800,
            letterSpacing: 0.4,
          }}
        >
          {part}
        </span>
        <span
          style={{
            fontFamily: FONT_TITLE,
            fontSize: 19,
            fontWeight: 700,
            color: "#0F172A",
          }}
        >
          {shotTitle}
        </span>
      </div>

      {/* Top-Right Compact Stage Breadcrumb + Project Badge */}
      <div
        style={{
          position: "absolute",
          top: 20,
          right: 28,
          display: "flex",
          alignItems: "center",
          gap: 8,
          backgroundColor: "rgba(255, 255, 255, 0.92)",
          border: "1.8px solid #CBD5E1",
          borderRadius: 999,
          padding: "6px 14px",
          boxShadow: "0 6px 18px rgba(15, 23, 42, 0.08)",
        }}
      >
        {stages.map((st, idx) => {
          const isActive = idx === stageIndex;
          const isDone = idx < stageIndex;
          const stPal = SKETCH_PALETTE[st.tone];
          return (
            <span
              key={st.label}
              style={{
                fontFamily: FONT_HAND,
                fontSize: 14,
                fontWeight: isActive ? 700 : 600,
                padding: isActive ? "2px 10px" : "2px 6px",
                borderRadius: 999,
                backgroundColor: isActive
                  ? stPal.badgeBg
                  : isDone
                    ? "#E2E8F0"
                    : "transparent",
                border: isActive ? `1.5px solid ${stPal.stroke}` : "none",
                color: isActive ? stPal.text : isDone ? "#334155" : "#94A3B8",
              }}
            >
              {st.label}
            </span>
          );
        })}
        {badge && (
          <span
            style={{
              marginLeft: 4,
              fontFamily: FONT_MONO,
              fontSize: 12,
              fontWeight: 700,
              color: "#1E40AF",
              backgroundColor: "#DBEAFE",
              padding: "3px 10px",
              borderRadius: 999,
            }}
          >
            {badge}
          </span>
        )}
      </div>

      {/* Bottom Word-Synced Subtitle Pill */}
      {activeChunk && (
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: 58,
            display: "flex",
            justifyContent: "center",
            padding: "0 140px",
          }}
        >
          <div
            style={{
              backgroundColor: "rgba(15, 23, 42, 0.88)",
              border: "1.5px solid rgba(56, 189, 248, 0.45)",
              borderRadius: 14,
              padding: "10px 22px",
              boxShadow: "0 10px 28px rgba(15, 23, 42, 0.25)",
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "center",
              gap: "0 8px",
              lineHeight: 1.35,
            }}
          >
            {activeChunk.words.map((w, i) => {
              const isSpokenNow = sec >= w.startSec - 0.04 && sec <= w.endSec + 0.08;
              const isAlreadySpoken = sec > w.endSec + 0.08;
              return (
                <span
                  key={`${w.startSec}-${i}`}
                  style={{
                    fontFamily: FONT_TITLE,
                    fontSize: 25,
                    fontWeight: isSpokenNow ? 700 : 600,
                    color: isSpokenNow
                      ? "#38BDF8"
                      : isAlreadySpoken
                        ? "#F8FAFC"
                        : "#CBD5E1",
                    textShadow: isSpokenNow
                      ? "0 0 12px rgba(56, 189, 248, 0.45)"
                      : "none",
                  }}
                >
                  {w.text}
                </span>
              );
            })}
          </div>
        </div>
      )}

      {/* Bottom Chapter Progress Bar */}
      {watermark && (
        <div
          style={{
            position: "absolute",
            right: 44,
            bottom: 52,
            fontFamily: FONT_MONO,
            fontSize: 11.5,
            fontWeight: 700,
            color: "#94A3B8",
            letterSpacing: 0.4,
            opacity: 0.85,
          }}
        >
          {watermark}
        </div>
      )}
      <div
        style={{
          position: "absolute",
          left: 36,
          right: 36,
          bottom: 16,
          height: 28,
          backgroundColor: "rgba(255, 255, 255, 0.92)",
          border: "1.5px solid #CBD5E1",
          borderRadius: 999,
          padding: "0 14px",
          display: "flex",
          alignItems: "center",
          gap: 12,
          boxShadow: "0 4px 12px rgba(15, 23, 42, 0.08)",
        }}
      >
        <div
          style={{
            flex: 1,
            display: "flex",
            alignItems: "center",
            gap: 6,
            height: 8,
          }}
        >
          {timelineScenes.map((s) => {
            const weight = s.durationInFrames;
            const isPast =
              timelineScenes.findIndex((x) => x.id === s.id) <
              timelineScenes.findIndex((x) => x.id === timing.id);
            const isCurr = s.id === timing.id;
            const pct = isPast
              ? 100
              : isCurr
                ? Math.min(100, (frame / Math.max(1, s.durationInFrames)) * 100)
                : 0;
            const segPal =
              SKETCH_PALETTE[stages[s.stageIndex]?.tone ?? "blue"];

            return (
              <div
                key={s.id}
                style={{
                  flex: weight,
                  height: 8,
                  borderRadius: 999,
                  backgroundColor: "#E2E8F0",
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    width: `${pct.toFixed(1)}%`,
                    height: "100%",
                    backgroundColor: segPal.stroke,
                  }}
                />
              </div>
            );
          })}
        </div>
        <span
          style={{
            fontFamily: FONT_MONO,
            fontSize: 12,
            fontWeight: 700,
            color: "#334155",
            flexShrink: 0,
          }}
        >
          {formatClock(currentGlobalSec)} / {formatClock(totalGlobalSec)}
        </span>
      </div>
    </div>
  );
};
