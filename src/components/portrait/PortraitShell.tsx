import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { Underline } from "@remotion/rough-notation";
import { FONT_HAND, FONT_MONO, FONT_TITLE } from "../sketch/theme";
import type { CaptionChunk, WordTiming } from "../../types/storyboard";
import { KineticCaptions, PORTRAIT_SAFE } from "./KineticCaptions";

export const PortraitShell: React.FC<{
  topicBadge: string;
  hook: string;
  cta: string;
  watermark?: string;
  captions?: CaptionChunk[];
  words?: WordTiming[];
  showSafeZones?: boolean;
  children: React.ReactNode;
}> = ({
  topicBadge,
  hook,
  cta,
  watermark = "DE Concept Studio",
  captions,
  words,
  showSafeZones = false,
  children,
}) => {
  const frame = useCurrentFrame();
  const ul = interpolate(frame, [4, 24], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ backgroundColor: "#FAFBFD" }}>
      {/* Subtle whiteboard dot-grid */}
      <svg
        width={1080}
        height={1920}
        style={{ position: "absolute", inset: 0, pointerEvents: "none", opacity: 0.42 }}
      >
        <defs>
          <pattern id="portrait-dot-grid" width="32" height="32" patternUnits="userSpaceOnUse">
            <circle cx="16" cy="16" r="1.3" fill="#CBD5E1" />
          </pattern>
        </defs>
        <rect width={1080} height={1920} fill="url(#portrait-dot-grid)" />
      </svg>

      {/* Safe Area Content Stage */}
      <div
        style={{
          position: "absolute",
          top: PORTRAIT_SAFE.top,
          left: PORTRAIT_SAFE.left,
          right: PORTRAIT_SAFE.right,
          bottom: PORTRAIT_SAFE.bottom + 114,
          display: "flex",
          flexDirection: "column",
          gap: 18,
        }}
      >
        {/* Top Badge + Watermark */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingRight: 8 }}>
          <span
            style={{
              fontFamily: FONT_TITLE,
              fontSize: 22,
              fontWeight: 700,
              color: "#1E40AF",
              background: "#DBEAFE",
              border: "2.5px solid #2563EB",
              borderRadius: 999,
              padding: "6px 18px",
            }}
          >
            {topicBadge}
          </span>
          <span style={{ fontFamily: FONT_HAND, fontSize: 20, fontWeight: 700, color: "#64748B" }}>
            {watermark}
          </span>
        </div>

        {/* High-Impact Mobile-Readable Hook */}
        <div style={{ fontFamily: FONT_TITLE, fontSize: 45, fontWeight: 700, lineHeight: 1.18, color: "#0F172A" }}>
          <Underline color="#EA580C" progress={ul} strokeWidth={5}>
            {hook}
          </Underline>
        </div>

        {/* Template Action Stage */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}>
          {children}
        </div>

        {/* Compact Bottom Save/Bookmark CTA */}
        <div
          style={{
            background: "#F1F5F9",
            border: "2px solid #94A3B8",
            borderRadius: 14,
            padding: "10px 18px",
            fontFamily: FONT_TITLE,
            fontSize: 24,
            fontWeight: 700,
            color: "#334155",
            textAlign: "center",
          }}
        >
          {cta}
        </div>
      </div>

      {/* Word-Pop Kinetic Captions */}
      <KineticCaptions captions={captions} words={words} />

      {/* Optional IG / Shorts Safe-Zone Visual Overlay (--safe-zones) */}
      {showSafeZones && (
        <>
          <div
            style={{
              position: "absolute",
              top: PORTRAIT_SAFE.top,
              left: PORTRAIT_SAFE.left,
              right: PORTRAIT_SAFE.right,
              bottom: PORTRAIT_SAFE.bottom,
              border: "3px dashed #EC4899",
              pointerEvents: "none",
              zIndex: 50,
            }}
          />
          <div
            style={{
              position: "absolute",
              top: PORTRAIT_SAFE.top - 32,
              left: PORTRAIT_SAFE.left,
              background: "#EC4899",
              color: "#FFFFFF",
              padding: "3px 10px",
              borderRadius: 6,
              fontFamily: FONT_MONO,
              fontSize: 15,
              fontWeight: 700,
              zIndex: 51,
            }}
          >
            SAFE ZONE (1080x1920)
          </div>
        </>
      )}
    </AbsoluteFill>
  );
};
