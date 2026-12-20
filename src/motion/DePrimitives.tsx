import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { FONT_MONO } from "../components/sketch/theme";

export interface RowGroupSpec {
  id: string;
  rangeLabel: string;
  skipped: boolean;
}

/** Animated columnar Row Group + Dictionary/RLE + Footer Min/Max pruning visual. */
export const ColumnarBlockLayout: React.FC<{
  rowGroups: RowGroupSpec[];
  pruneStartFrame: number;
  width?: number;
}> = ({ rowGroups, pruneStartFrame, width = 760 }) => {
  const frame = useCurrentFrame();

  return (
    <div style={{ width, display: "flex", flexDirection: "column", gap: 12, marginTop: 8 }}>
      <div style={{ display: "grid", gridTemplateColumns: `repeat(${rowGroups.length}, 1fr)`, gap: 12 }}>
        {rowGroups.map((rg, idx) => {
          const evalFrame = pruneStartFrame + idx * 8;
          const evaluated = frame >= evalFrame;
          const isSkip = evaluated && rg.skipped;
          const isScan = evaluated && !rg.skipped;
          const opacity = isSkip
            ? interpolate(frame, [evalFrame, evalFrame + 14], [1, 0.25], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              })
            : 1;

          return (
            <div
              key={rg.id}
              style={{
                borderRadius: 12,
                padding: 12,
                backgroundColor: isScan ? "#DCFCE7" : isSkip ? "#F1F5F9" : "#FFFFFF",
                border: `2px solid ${isScan ? "#16A34A" : isSkip ? "#94A3B8" : "#0D9488"}`,
                opacity,
              }}
            >
              <div
                style={{
                  fontFamily: FONT_MONO,
                  fontSize: 13.5,
                  fontWeight: 800,
                  color: isScan ? "#14532D" : isSkip ? "#64748B" : "#0F172A",
                  display: "flex",
                  justifyContent: "space-between",
                }}
              >
                <span>{rg.id}</span>
                <span>{!evaluated ? "SCAN?" : isSkip ? "SKIP (0B)" : "READ!"}</span>
              </div>
              <div
                style={{
                  marginTop: 8,
                  display: "grid",
                  gridTemplateColumns: "repeat(3, 1fr)",
                  gap: 6,
                }}
              >
                {["date_col", "sku_dict", "qty_rle"].map((col, cIdx) => {
                  const colHighlight = isScan && cIdx === 0;
                  return (
                    <div
                      key={col}
                      style={{
                        padding: "8px 4px",
                        borderRadius: 6,
                        textAlign: "center",
                        fontFamily: FONT_MONO,
                        fontSize: 11,
                        fontWeight: 700,
                        backgroundColor: colHighlight ? "#16A34A" : "#E0F2FE",
                        color: colHighlight ? "#FFFFFF" : "#0369A1",
                      }}
                    >
                      {col}
                    </div>
                  );
                })}
              </div>
              <div
                style={{
                  marginTop: 8,
                  padding: "5px 8px",
                  borderRadius: 6,
                  backgroundColor: "#0F172A",
                  color: isScan ? "#4ADE80" : isSkip ? "#94A3B8" : "#38BDF8",
                  fontFamily: FONT_MONO,
                  fontSize: 11.5,
                  fontWeight: 700,
                  textAlign: "center",
                }}
              >
                Footer: {rg.rangeLabel}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export interface StreamLaneSpec {
  partitionId: string;
  events: Array<{ offset: number; label: string; isLate?: boolean; startFrame: number }>;
  consumerLagOffsets: number;
}

/** Animated Kafka/Streaming partition lanes + sliding offsets + watermark curtain. */
export const PartitionLaneStream: React.FC<{
  lanes: StreamLaneSpec[];
  watermarkFrame: number;
  width?: number;
}> = ({ lanes, watermarkFrame, width = 760 }) => {
  const frame = useCurrentFrame();
  const wmProg = interpolate(frame, [watermarkFrame, watermarkFrame + 38], [0.22, 0.78], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });

  return (
    <div
      style={{
        width,
        position: "relative",
        display: "flex",
        flexDirection: "column",
        gap: 10,
        marginTop: 10,
        padding: "10px 12px",
        borderRadius: 12,
        backgroundColor: "#FFFFFF",
        border: "1.8px solid #CBD5E1",
      }}
    >
      {lanes.map((lane) => (
        <div
          key={lane.partitionId}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            height: 44,
            backgroundColor: "#F8FAFC",
            borderRadius: 8,
            padding: "0 10px",
            border: "1.4px solid #E2E8F0",
          }}
        >
          <span
            style={{
              width: 96,
              fontFamily: FONT_MONO,
              fontSize: 13,
              fontWeight: 800,
              color: "#1E293B",
              flexShrink: 0,
            }}
          >
            {lane.partitionId}
          </span>
          <div style={{ flex: 1, display: "flex", gap: 8, alignItems: "center" }}>
            {lane.events.map((ev) => {
              const pop =
                frame >= ev.startFrame
                  ? interpolate(frame, [ev.startFrame, ev.startFrame + 8], [0.4, 1], {
                      extrapolateLeft: "clamp",
                      extrapolateRight: "clamp",
                    })
                  : 0;
              return (
                <div
                  key={`${lane.partitionId}-${ev.offset}`}
                  style={{
                    padding: "4px 9px",
                    borderRadius: 999,
                    backgroundColor: ev.isLate ? "#FEE2E2" : "#DBEAFE",
                    border: `1.6px solid ${ev.isLate ? "#DC2626" : "#2563EB"}`,
                    fontFamily: FONT_MONO,
                    fontSize: 11.5,
                    fontWeight: 700,
                    color: ev.isLate ? "#991B1B" : "#1E3A8A",
                    opacity: pop,
                    transform: `scale(${pop.toFixed(3)})`,
                  }}
                >
                  #{ev.offset} {ev.label}
                </div>
              );
            })}
          </div>
          <span
            style={{
              fontFamily: FONT_MONO,
              fontSize: 11.5,
              fontWeight: 700,
              color: lane.consumerLagOffsets > 0 ? "#D97706" : "#16A34A",
            }}
          >
            Lag: {lane.consumerLagOffsets}
          </span>
        </div>
      ))}

      {frame >= watermarkFrame - 4 && (
        <div
          style={{
            position: "absolute",
            top: 4,
            bottom: 4,
            left: `${(wmProg * 100).toFixed(1)}%`,
            width: 3,
            backgroundColor: "#0D9488",
            boxShadow: "0 0 12px rgba(13, 148, 136, 0.5)",
          }}
        >
          <div
            style={{
              position: "absolute",
              top: -20,
              left: -50,
              backgroundColor: "#0F766E",
              color: "#FFFFFF",
              padding: "2px 8px",
              borderRadius: 6,
              fontFamily: FONT_MONO,
              fontSize: 11,
              fontWeight: 800,
              whiteSpace: "nowrap",
            }}
          >
            Watermark(T)
          </div>
        </div>
      )}
    </div>
  );
};
