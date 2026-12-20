import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { FONT_HAND, FONT_MONO } from "../components/sketch/theme";
import {
  AnimatedCounter,
  AnimatedMeterBar,
  CameraRig,
  ColumnarBlockLayout,
  DarkCodeEditor,
  DialGauge,
  DrawCheckMark,
  DrawCrossX,
  DrawPathArrow,
  FlipBadge3D,
  MatrixCheckGrid,
  MovingCard,
  PartitionLaneStream,
  ShotBoxHeader,
  StrokeBox,
  TimelineGanttLanes,
  type ShotContext,
} from "../motion/MotionPrimitives";

/* 1. OLTP Row Lock Bottleneck vs Read Replica + 8x Parallel JDBC */
const De01OltpVsReplica: React.FC<{ ctx: ShotContext }> = ({ ctx }) => {
  const frame = useCurrentFrame();
  const { dur, c } = ctx;
  const fixF = c("replica", 0.48);
  const resolved = frame >= fixF;

  return (
    <CameraRig
      worldWidth={2200}
      worldHeight={1150}
      keyframes={[
        { frame: 0, fx: 720, fy: 485, zoom: 1.12 },
        { frame: Math.max(12, fixF - 12), fx: 785, fy: 485, zoom: 1.09 },
        { frame: Math.min(dur - 6, fixF + 26), fx: 1030, fy: 490, zoom: 1.0 },
        { frame: dur - 1, fx: 1045, fy: 490, zoom: 1.0 },
      ]}
      shakes={[{ startFrame: 22, durationFrames: 22, intensity: 9 }]}
    >
      <svg width={2200} height={1150} style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 5 }}>
        <DrawPathArrow
          points={[
            [400, 315],
            [635, 315],
          ]}
          startFrame={8}
          drawFrames={12}
          color={resolved ? "#16A34A" : "#DC2626"}
          label={resolved ? "App Safe" : "Row Lock!"}
          labelOffset={{ dx: 0, dy: -22 }}
          packets={[
            {
              id: "de-oltp-hit",
              label: "TX Write",
              startFrame: 20,
              travelFrames: 42,
              fill: "#FEE2E2",
              stroke: "#DC2626",
              bounceAtProgress: 0.88,
            },
            {
              id: "de-oltp-ok",
              label: "TX Commit",
              startFrame: fixF + 8,
              travelFrames: 36,
              fill: "#DCFCE7",
              stroke: "#16A34A",
            },
          ]}
        />
        <DrawPathArrow
          points={[
            [795, 455],
            [795, 555],
          ]}
          startFrame={fixF - 16}
          drawFrames={12}
          color="#16A34A"
          dashed
          label="Async WAL"
          labelOffset={{ dx: 72, dy: 0 }}
        />
        <DrawPathArrow
          points={[
            [975, 650],
            [1155, 650],
          ]}
          startFrame={fixF - 6}
          drawFrames={12}
          color="#0D9488"
          label="numPartitions=8"
          labelOffset={{ dx: 0, dy: -22 }}
          packets={[
            {
              id: "de-par-pq",
              label: "8x Slices",
              startFrame: fixF + 10,
              travelFrames: 40,
              fill: "#CCFBF1",
              stroke: "#0D9488",
            },
          ]}
        />
        {!resolved && frame >= 24 && <DrawCrossX cx={628} cy={315} size={24} startFrame={24} />}
        {resolved && <DrawCheckMark cx={628} cy={315} size={22} startFrame={fixF + 6} />}
      </svg>

      <StrokeBox x={95} y={210} width={305} height={210} tone={resolved ? "green" : "red"} startFrame={2} drawFrames={12} seed={11}>
        <ShotBoxHeader icon="pipeline" title="Live App Traffic" subtitle="Checkout & API Writes" color={resolved ? "#14532D" : "#991B1B"} />
        <div style={{ fontFamily: FONT_MONO, fontSize: 13.5, fontWeight: 700, color: "#334155", marginTop: 12 }}>
          Needs &lt; 20ms point queries
        </div>
      </StrokeBox>

      <StrokeBox x={635} y={175} width={455} height={280} tone={resolved ? "blue" : "red"} startFrame={6} drawFrames={12} seed={12} shakeFrames={{ startFrame: 22, durationFrames: 20, intensity: 6 }}>
        <ShotBoxHeader icon="postgres" title="OLTP Primary Database" subtitle="Normalized 3NF Row Store" color="#0F172A" />
        <div style={{ marginTop: 12 }}>
          <AnimatedMeterBar label="OLTP Table Lock Contention" startFrame={resolved ? fixF : 16} fillFrames={28} targetPct={resolved ? 8 : 97} color={resolved ? "#16A34A" : "#DC2626"} width={410} rightText={resolved ? "8% Healthy" : "97% LOCKED"} />
        </div>
      </StrokeBox>

      <StrokeBox x={635} y={555} width={340} height={225} tone="teal" startFrame={Math.max(12, fixF - 20)} drawFrames={12} seed={13} highlight={resolved}>
        <ShotBoxHeader icon="database" title="Read Replica Node" subtitle="-2h Overlap Watermark" color="#115E59" />
        <div style={{ fontFamily: FONT_HAND, fontSize: 18, fontWeight: 700, color: "#0F766E", marginTop: 10 }}>
          Zero analytical impact on production writes!
        </div>
      </StrokeBox>

      <StrokeBox x={1155} y={240} width={650} height={545} tone="orange" startFrame={Math.max(16, fixF - 12)} drawFrames={14} seed={14} highlight={resolved}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <ShotBoxHeader icon="spark" title="8x Parallel JDBC Ingestion" subtitle="Split by numeric/timestamp column bounds" color="#9A3412" />
          <AnimatedCounter from={1} to={8} startFrame={fixF} durationFrames={32} suffix="x Speed" fontSize={26} color="#EA580C" />
        </div>
        <div style={{ marginTop: 16, display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px 18px" }}>
          {Array.from({ length: 8 }).map((_, i) => (
            <AnimatedMeterBar key={i} label={`Task ${i}`} startFrame={fixF + i * 3} fillFrames={30} targetPct={100} color="#0D9488" width={290} height={18} rightText="DONE" />
          ))}
        </div>
        <div style={{ marginTop: 18, padding: "10px 12px", borderRadius: 10, backgroundColor: "#FFFFFF", border: "1.6px solid #FB923C", fontFamily: FONT_MONO, fontSize: 13.5, fontWeight: 700, color: "#7C2D12" }}>
          Atomic landing: write _staging/ -&gt; promote _SUCCESS marker
        </div>
      </StrokeBox>
    </CameraRig>
  );
};

/* 2. Row Store vs Apache Parquet Columnar Internals (Dictionary + RLE + Min/Max Pushdown) */
const De02ParquetColumnar: React.FC<{ ctx: ShotContext }> = ({ ctx }) => {
  const { dur, c } = ctx;
  const pruneF = c("pushdown", 0.48);

  return (
    <CameraRig
      worldWidth={2100}
      worldHeight={1150}
      keyframes={[
        { frame: 0, fx: 840, fy: 475, zoom: 1.07 },
        { frame: pruneF + 12, fx: 970, fy: 495, zoom: 1.0 },
        { frame: dur - 1, fx: 990, fy: 495, zoom: 1.0 },
      ]}
    >
      <StrokeBox x={115} y={165} width={520} height={305} tone="red" startFrame={4} drawFrames={12} seed={21}>
        <ShotBoxHeader icon="alert" title="Row-Oriented CSV / JSON" subtitle="Must read EVERY column of EVERY row" color="#991B1B" />
        <div style={{ marginTop: 14, padding: 12, borderRadius: 10, backgroundColor: "#FFFFFF", border: "1.6px solid #FCA5A5", fontFamily: FONT_MONO, fontSize: 13, fontWeight: 700, color: "#7F1D1D", lineHeight: 1.65 }}>
          <div>Row 1: 2026-01 | SKU-A | qty=10 | ...</div>
          <div>Row 2: 2026-02 | SKU-B | qty=10 | ...</div>
          <div style={{ color: "#DC2626", marginTop: 8 }}>SELECT SUM(qty) scans 100% of file!</div>
        </div>
      </StrokeBox>

      <StrokeBox x={675} y={165} width={1125} height={305} tone="teal" startFrame={12} drawFrames={12} seed={22}>
        <ShotBoxHeader icon="parquet" title="Columnar Encoding & Compression (Apache Parquet)" subtitle="Values stacked per column -> Dictionary + Run-Length Encoding (RLE) + Zstd" color="#115E59" />
        <div style={{ marginTop: 12, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
          <div style={{ padding: 12, borderRadius: 10, backgroundColor: "#FFFFFF", border: "1.6px solid #5EEAD4", fontFamily: FONT_MONO, fontSize: 13, fontWeight: 700, color: "#0F172A" }}>
            <div style={{ color: "#0F766E" }}>Dictionary Encoding (Strings -&gt; Tiny Ints):</div>
            <div style={{ marginTop: 6 }}>Dict: {`{0: "ACTIVE", 1: "HOLD"}`} -&gt; [0,0,0,1]</div>
          </div>
          <div style={{ padding: 12, borderRadius: 10, backgroundColor: "#FFFFFF", border: "1.6px solid #5EEAD4", fontFamily: FONT_MONO, fontSize: 13, fontWeight: 700, color: "#0F172A" }}>
            <div style={{ color: "#0F766E" }}>Run-Length Encoding (Streaks):</div>
            <div style={{ marginTop: 6 }}>[100,100,100,100] -&gt; (4 x 100)</div>
          </div>
        </div>
        <div style={{ marginTop: 12, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontFamily: FONT_HAND, fontSize: 18, fontWeight: 700, color: "#14532D" }}>Typical I/O Reduction vs Raw CSV:</span>
          <AnimatedCounter from={0} to={94} startFrame={22} durationFrames={42} suffix="% Less Bytes Read" fontSize={24} color="#0F766E" />
        </div>
      </StrokeBox>

      <StrokeBox x={115} y={495} width={1685} height={325} tone="green" startFrame={Math.max(16, pruneF - 18)} drawFrames={12} seed={23} highlight>
        <ShotBoxHeader icon="delta" title="Predicate Pushdown: WHERE date >= '2026-10-01'" subtitle="Query engine reads Parquet Footer Min/Max statistics FIRST before touching data pages" color="#14532D" />
        <ColumnarBlockLayout
          pruneStartFrame={pruneF}
          width={1620}
          rowGroups={[
            { id: "Row Group 1", rangeLabel: "min=Jan01 max=Mar31", skipped: true },
            { id: "Row Group 2", rangeLabel: "min=Apr01 max=Aug30", skipped: true },
            { id: "Row Group 3", rangeLabel: "min=Sep01 max=Dec31", skipped: false },
          ]}
        />
      </StrokeBox>
    </CameraRig>
  );
};

/* 3. Apache Kafka Partitions, Offsets, Event-Time Watermarks & Windowing */
const De03KafkaWatermarkWindows: React.FC<{ ctx: ShotContext }> = ({ ctx }) => {
  const { dur, c } = ctx;
  const wmF = c("watermark", 0.44);
  const winF = c("windows", 0.68);

  return (
    <CameraRig
      worldWidth={2100}
      worldHeight={1150}
      keyframes={[
        { frame: 0, fx: 840, fy: 475, zoom: 1.07 },
        { frame: wmF + 14, fx: 970, fy: 495, zoom: 1.0 },
        { frame: dur - 1, fx: 990, fy: 495, zoom: 1.0 },
      ]}
    >
      <StrokeBox x={115} y={165} width={1685} height={365} tone="blue" startFrame={4} drawFrames={12} seed={31}>
        <ShotBoxHeader icon="kafka" title="Kafka Topic Partitions, Monotonic Offsets & Watermark(T)" subtitle="Parallel ordered logs -> consumer offset lag -> Watermark(T) flags late arrivals" color="#1E3A8A" />
        <PartitionLaneStream
          watermarkFrame={wmF}
          width={1620}
          lanes={[
            {
              partitionId: "Partition 0",
              consumerLagOffsets: 0,
              events: [
                { offset: 10, label: "12:01", startFrame: 8 },
                { offset: 11, label: "12:04", startFrame: 16 },
                { offset: 12, label: "12:07", startFrame: 24 },
                { offset: 13, label: "12:02 LATE!", isLate: true, startFrame: wmF + 12 },
              ],
            },
            {
              partitionId: "Partition 1",
              consumerLagOffsets: 2,
              events: [
                { offset: 21, label: "12:00", startFrame: 12 },
                { offset: 22, label: "12:05", startFrame: 20 },
                { offset: 23, label: "12:08", startFrame: 28 },
              ],
            },
            {
              partitionId: "Partition 2",
              consumerLagOffsets: 0,
              events: [
                { offset: 31, label: "12:03", startFrame: 14 },
                { offset: 32, label: "12:06", startFrame: 22 },
                { offset: 33, label: "12:09", startFrame: 30 },
              ],
            },
          ]}
        />
      </StrokeBox>

      <StrokeBox x={115} y={555} width={540} height={260} tone="teal" startFrame={Math.max(18, winF - 18)} drawFrames={12} seed={32} highlight>
        <ShotBoxHeader icon="flink" title="Tumbling Window" subtitle="Fixed, Non-Overlapping [00-10], [10-20]" color="#115E59" />
        <div style={{ marginTop: 18, display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}>
          {["[00-10]", "[10-20]", "[20-30]"].map((b) => (
            <div key={b} style={{ padding: "14px 8px", borderRadius: 8, backgroundColor: "#CCFBF1", border: "1.8px solid #0D9488", textAlign: "center", fontFamily: FONT_MONO, fontSize: 13.5, fontWeight: 800, color: "#115E59" }}>{b}</div>
          ))}
        </div>
      </StrokeBox>

      <StrokeBox x={685} y={555} width={540} height={260} tone="purple" startFrame={Math.max(22, winF - 10)} drawFrames={12} seed={33}>
        <ShotBoxHeader icon="spark" title="Sliding / Hopping Window" subtitle="10m size sliding every 5m (overlapping)" color="#581C87" />
        <div style={{ marginTop: 14, display: "flex", flexDirection: "column", gap: 8 }}>
          <div style={{ width: "68%", padding: "7px 10px", borderRadius: 8, backgroundColor: "#F3E8FF", border: "1.8px solid #7C3AED", fontFamily: FONT_MONO, fontSize: 13, fontWeight: 800 }}>[00:00 ──── 10:00]</div>
          <div style={{ width: "68%", marginLeft: "28%", padding: "7px 10px", borderRadius: 8, backgroundColor: "#EDE9FE", border: "1.8px solid #7C3AED", fontFamily: FONT_MONO, fontSize: 13, fontWeight: 800 }}>[05:00 ──── 15:00]</div>
        </div>
      </StrokeBox>

      <StrokeBox x={1255} y={555} width={545} height={260} tone="orange" startFrame={Math.max(26, winF - 2)} drawFrames={12} seed={34}>
        <ShotBoxHeader icon="pipeline" title="Session Window" subtitle="Elastic activity bursts split by idle timeout" color="#9A3412" />
        <div style={{ marginTop: 18, display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ flex: 2, padding: "14px 10px", borderRadius: 18, backgroundColor: "#FFEDD5", border: "1.8px solid #EA580C", textAlign: "center", fontFamily: FONT_MONO, fontSize: 13, fontWeight: 800 }}>Burst 1</div>
          <span style={{ fontFamily: FONT_MONO, fontSize: 12, color: "#9A3412", fontWeight: 700 }}>30m gap</span>
          <div style={{ flex: 1, padding: "14px 10px", borderRadius: 18, backgroundColor: "#FFEDD5", border: "1.8px solid #EA580C", textAlign: "center", fontFamily: FONT_MONO, fontSize: 13, fontWeight: 800 }}>Burst 2</div>
        </div>
      </StrokeBox>
    </CameraRig>
  );
};

/* 4. Schema Drift Rescue (_rescued_data) vs Strict Silver Gate */
const De04SchemaDriftRescue: React.FC<{ ctx: ShotContext }> = ({ ctx }) => {
  const frame = useCurrentFrame();
  const { dur, c } = ctx;
  const crashF = c("crash", 0.34);
  const rescueF = c("rescue", 0.6);

  return (
    <CameraRig
      worldWidth={2100}
      worldHeight={1150}
      keyframes={[
        { frame: 0, fx: 720, fy: 485, zoom: 1.1 },
        { frame: Math.max(18, crashF + 12), fx: 890, fy: 485, zoom: 1.04 },
        { frame: Math.max(36, rescueF + 20), fx: 1030, fy: 505, zoom: 1.01 },
        { frame: dur - 1, fx: 1055, fy: 505, zoom: 1.01 },
      ]}
      shakes={[{ startFrame: crashF, durationFrames: 18, intensity: 7 }]}
    >
      <svg width={2100} height={1150} style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 5 }}>
        <DrawPathArrow points={[[405, 430], [635, 275], [745, 275]]} startFrame={8} drawFrames={14} color="#DC2626" packets={[{ id: "de-sd", label: 'qty:"FIFTY"', startFrame: 12, travelFrames: Math.max(24, crashF - 6), fill: "#FEF3C7", stroke: "#DC2626", bounceAtProgress: 0.92 }]} />
        <DrawPathArrow points={[[405, 515], [635, 635], [745, 635]]} startFrame={14} drawFrames={14} color="#0D9488" />
        <DrawPathArrow points={[[1155, 595], [1295, 415], [1425, 415]]} startFrame={rescueF - 12} drawFrames={14} color="#16A34A" label="Typed Silver" labelOffset={{ dx: -15, dy: -22 }} packets={[{ id: "de-okv", label: "EVT-102 · 300", startFrame: rescueF - 4, travelFrames: 38, fill: "#DCFCE7", stroke: "#16A34A" }]} />
        <DrawPathArrow points={[[1155, 675], [1295, 705], [1425, 705]]} startFrame={rescueF - 6} drawFrames={14} color="#D97706" label="_rescued_data" labelOffset={{ dx: -10, dy: 24 }} packets={[{ id: "de-bad", label: 'EVT-101:"FIFTY"', startFrame: rescueF + 6, travelFrames: 42, fill: "#FEF3C7", stroke: "#D97706" }]} />
        {frame >= crashF && <DrawCrossX cx={735} cy={275} size={24} startFrame={crashF} />}
        {frame >= rescueF + 16 && <DrawCheckMark cx={1418} cy={415} size={22} startFrame={rescueF + 16} />}
      </svg>

      <StrokeBox x={90} y={340} width={315} height={275} tone="orange" startFrame={2} drawFrames={12} seed={41}>
        <ShotBoxHeader icon="aws-s3" title="Raw JSON Landing" subtitle="Schema Drift Arrives Live" color="#9A3412" />
        <div style={{ marginTop: 10, padding: 12, borderRadius: 10, backgroundColor: "#0F172A", fontFamily: FONT_MONO, fontSize: 13.5, color: "#E2E8F0", lineHeight: 1.5 }}>
          <div>{`{ "event_id": "EVT-101",`}</div>
          <div style={{ color: "#FBBF24", fontWeight: 700 }}>{`  "qty": "FIFTY", <-- string!`}</div>
          <div>{`  "region": "APAC" }`}</div>
        </div>
      </StrokeBox>

      <MovingCard fromX={430} fromY={500} toX={775} toY={605} width={290} height={44} startFrame={Math.max(18, rescueF - 40)} moveFrames={32} fadeOutAt={Math.max(28, rescueF - 4)} fadeOutFrames={8} tone="yellow">
        <span>EVT-101</span>
        <span style={{ color: "#B45309" }}>qty: &quot;FIFTY&quot;</span>
      </MovingCard>

      <StrokeBox x={745} y={160} width={410} height={210} tone="red" startFrame={6} drawFrames={12} seed={42} shakeFrames={{ startFrame: crashF, durationFrames: 18, intensity: 6 }}>
        <ShotBoxHeader icon="alert" title="Strict Schema Read" subtitle="Batch crashes at 2:00 AM" color="#991B1B" />
        <div style={{ marginTop: 10, padding: "8px 12px", borderRadius: 8, backgroundColor: frame >= crashF ? "#DC2626" : "#FEE2E2", color: frame >= crashF ? "#FFFFFF" : "#991B1B", fontFamily: FONT_MONO, fontSize: 13.5, fontWeight: 700 }}>
          {frame >= crashF ? "AnalysisException: Pipeline Halted!" : "Waiting for strict cast..."}
        </div>
      </StrokeBox>

      <StrokeBox x={745} y={505} width={410} height={255} tone="teal" startFrame={10} drawFrames={14} seed={43} highlight={frame >= rescueF - 16}>
        <ShotBoxHeader icon="databricks" title="Auto Loader Rescue Mode" subtitle='schemaEvolutionMode = "rescue"' color="#115E59" />
        <div style={{ marginTop: 10, padding: "10px 12px", borderRadius: 10, backgroundColor: "#FFFFFF", border: "1.6px solid #5EEAD4", fontFamily: FONT_MONO, fontSize: 13.5, color: "#0F172A" }}>
          <div>Known cols -&gt; Typed Bronze/Silver</div>
          <div style={{ color: "#B45309", marginTop: 6 }}>Drifted cols -&gt; _rescued_data JSON</div>
        </div>
      </StrokeBox>

      <StrokeBox x={1425} y={285} width={415} height={235} tone="green" startFrame={Math.max(18, rescueF - 20)} drawFrames={12} seed={44} highlight={frame >= rescueF + 10}>
        <ShotBoxHeader icon="delta" title="silver_events (mergeSchema=false)" subtitle="Uninterrupted SLA Stream" color="#14532D" />
        <div style={{ marginTop: 12, display: "flex", alignItems: "baseline", justifyContent: "space-between" }}>
          <span style={{ fontFamily: FONT_HAND, fontSize: 18, fontWeight: 700, color: "#15803D" }}>Valid Rows Written:</span>
          <AnimatedCounter from={99850} to={99988} startFrame={rescueF - 10} durationFrames={48} fontSize={24} color="#14532D" />
        </div>
      </StrokeBox>

      <StrokeBox x={1425} y={565} width={415} height={240} tone="yellow" startFrame={Math.max(20, rescueF - 10)} drawFrames={12} seed={45} highlight={frame >= rescueF + 14}>
        <ShotBoxHeader icon="shield" title="silver_dq_quarantine" subtitle="Auditable Drift Isolation" color="#92400E" />
        <div style={{ marginTop: 10, padding: "8px 12px", borderRadius: 8, backgroundColor: "#FFFFFF", border: "1.6px solid #F59E0B", fontFamily: FONT_MONO, fontSize: 13.5, fontWeight: 700, color: "#92400E" }}>
          <div>DQ Check: is_numeric(qty)</div>
          <div style={{ marginTop: 4 }}>Isolated: EVT-101 (&quot;FIFTY&quot;)</div>
        </div>
      </StrokeBox>
    </CameraRig>
  );
};

/* 5. Spark Wide Shuffle, Broadcast Join & Data Skew Salting */
const De05SparkShuffleSkew: React.FC<{ ctx: ShotContext }> = ({ ctx }) => {
  const frame = useCurrentFrame();
  const { dur, c } = ctx;
  const fixF = c("salting", 0.48);
  const balanced = frame >= fixF;

  return (
    <CameraRig
      worldWidth={2100}
      worldHeight={1150}
      keyframes={[
        { frame: 0, fx: 760, fy: 485, zoom: 1.07 },
        { frame: fixF + 14, fx: 970, fy: 495, zoom: 1.0 },
        { frame: dur - 1, fx: 1005, fy: 495, zoom: 1.0 },
      ]}
    >
      <StrokeBox x={95} y={175} width={865} height={635} tone={balanced ? "teal" : "red"} startFrame={4} drawFrames={12} seed={51} highlight={balanced}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <ShotBoxHeader icon="spark" title="Skewed Key ('USA' = 80%) -> Salting & AQE" subtitle="Wide shuffle stalls 1 core at 100GB while 5 cores sit idle" color={balanced ? "#115E59" : "#991B1B"} />
          <AnimatedCounter from={100} to={2} startFrame={fixF} durationFrames={32} suffix=" GB Shuffle" fontSize={23} color={balanced ? "#0F766E" : "#DC2626"} />
        </div>
        <div style={{ marginTop: 16, display: "flex", flexDirection: "column", gap: 10 }}>
          {Array.from({ length: 6 }).map((_, idx) => {
            const target = balanced ? 48 : idx === 0 ? 98 : 14;
            return (
              <AnimatedMeterBar
                key={idx}
                label={balanced ? `Worker ${idx} (USA_${idx % 3} Salt)` : idx === 0 ? "Worker 0 (KEY='USA')" : `Worker ${idx}`}
                startFrame={balanced ? fixF : 8 + idx * 2}
                fillFrames={26}
                targetPct={target}
                color={balanced ? "#0D9488" : idx === 0 ? "#DC2626" : "#64748B"}
                width={810}
                height={20}
                rightText={balanced ? "48% Parallel" : idx === 0 ? "OOM Spill!" : "Idle"}
              />
            );
          })}
        </div>
      </StrokeBox>

      <StrokeBox x={1020} y={175} width={780} height={635} tone="blue" startFrame={Math.max(12, fixF - 20)} drawFrames={12} seed={52}>
        <ShotBoxHeader icon="snowflake" title="3 Distributed Join & Skew Optimizations" subtitle="Choose the cheapest physical execution plan" color="#1E3A8A" />
        <div style={{ marginTop: 18, display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ padding: 14, borderRadius: 12, backgroundColor: "#FFFFFF", border: "1.8px solid #86EFAC" }}>
            <div style={{ fontFamily: FONT_MONO, fontSize: 15, fontWeight: 800, color: "#14532D" }}>1. Broadcast Hash Join (F.broadcast(small_dim))</div>
            <div style={{ fontFamily: FONT_HAND, fontSize: 18, color: "#334155", marginTop: 4 }}>Copies small dim table to every executor -&gt; ZERO shuffle on massive fact!</div>
          </div>
          <div style={{ padding: 14, borderRadius: 12, backgroundColor: "#FFFFFF", border: "1.8px solid #93C5FD" }}>
            <div style={{ fontFamily: FONT_MONO, fontSize: 15, fontWeight: 800, color: "#1E40AF" }}>2. Adaptive Query Execution (AQE Skew Split)</div>
            <div style={{ fontFamily: FONT_HAND, fontSize: 18, color: "#334155", marginTop: 4 }}>Spark dynamically splits skewed shuffle partitions at runtime.</div>
          </div>
          <div style={{ padding: 14, borderRadius: 12, backgroundColor: "#FFFFFF", border: "1.8px solid #FDBA74" }}>
            <div style={{ fontFamily: FONT_MONO, fontSize: 15, fontWeight: 800, color: "#9A3412" }}>3. Key Salting (Two Huge Tables Skewed)</div>
            <div style={{ fontFamily: FONT_HAND, fontSize: 18, color: "#334155", marginTop: 4 }}>Append 0..K salt suffix to hot keys -&gt; partial agg -&gt; final merge.</div>
          </div>
        </div>
      </StrokeBox>
    </CameraRig>
  );
};

/* 6. Window Deduplication + Idempotent CDC MERGE INTO */
const De06CdcDedupMerge: React.FC<{ ctx: ShotContext }> = ({ ctx }) => {
  const frame = useCurrentFrame();
  const { dur, c } = ctx;
  const dedupF = c("dedup", 0.42);
  const mergeF = c("merge", 0.68);

  return (
    <CameraRig
      worldWidth={2100}
      worldHeight={1150}
      keyframes={[
        { frame: 0, fx: 720, fy: 490, zoom: 1.09 },
        { frame: dedupF + 16, fx: 880, fy: 490, zoom: 1.03 },
        { frame: mergeF + 10, fx: 955, fy: 495, zoom: 0.99 },
        { frame: dur - 1, fx: 955, fy: 495, zoom: 0.99 },
      ]}
    >
      <svg width={2100} height={1150} style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 5 }}>
        <DrawPathArrow points={[[930, 445], [1095, 365]]} startFrame={mergeF - 14} drawFrames={14} color="#16A34A" label="MERGE INTO" labelOffset={{ dx: -10, dy: -24 }} packets={[{ id: "de-w490", label: "ORD-9 · $490", startFrame: mergeF - 6, travelFrames: 34, fill: "#DCFCE7", stroke: "#16A34A" }]} />
        {frame >= dedupF + 18 && <DrawCheckMark cx={895} cy={520} size={22} startFrame={dedupF + 18} />}
      </svg>

      <StrokeBox x={85} y={215} width={285} height={415} tone="blue" startFrame={2} drawFrames={12} seed={61}>
        <ShotBoxHeader icon="pipeline" title="CDC Micro-Batch" subtitle="At-Least-Once Retries" color="#1E3A8A" />
        <div style={{ marginTop: 14, fontFamily: FONT_MONO, fontSize: 13.5, color: "#1E40AF", fontWeight: 700, lineHeight: 1.7 }}>
          <div>1) 10:00 -&gt; $480 (Stale)</div>
          <div>2) 16:00 -&gt; $490 (Retry)</div>
          <div style={{ color: "#15803D" }}>3) 16:00 -&gt; $490 (Winner)</div>
        </div>
      </StrokeBox>

      <StrokeBox x={445} y={175} width={485} height={495} tone="purple" startFrame={6} drawFrames={14} seed={62} highlight={frame >= dedupF - 8 && frame < mergeF}>
        <ShotBoxHeader icon="spark" title="Window Dedup Funnel" subtitle="ROW_NUMBER() OVER (PARTITION BY id ORDER BY ts DESC, _ingest DESC)" color="#581C87" />
      </StrokeBox>

      <MovingCard fromX={110} fromY={280} toX={475} toY={280} width={420} height={52} startFrame={10} moveFrames={26} strikeAt={dedupF} collapseAt={dedupF + 26} tone="red">
        <span>rn=3 | ORD-9 | 10:00</span>
        <span>$480 (Stale)</span>
      </MovingCard>
      <MovingCard fromX={110} fromY={365} toX={475} toY={365} width={420} height={52} startFrame={16} moveFrames={26} strikeAt={dedupF + 8} collapseAt={dedupF + 32} tone="orange">
        <span>rn=2 | ORD-9 | 16:00</span>
        <span>$490 (Retry)</span>
      </MovingCard>
      <MovingCard fromX={110} fromY={495} toX={475} toY={495} width={420} height={56} startFrame={22} moveFrames={28} tone="green">
        <span>rn=1 | ORD-9 | WINNER</span>
        <span>$490</span>
      </MovingCard>

      <StrokeBox x={1095} y={175} width={705} height={310} tone="green" startFrame={Math.max(14, mergeF - 24)} drawFrames={14} seed={63} highlight={frame >= mergeF}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <ShotBoxHeader icon="delta" title="Lakehouse Table (Delta / Iceberg)" subtitle="Timestamp guard + Null-safe join + Soft Deletes" color="#14532D" />
          <FlipBadge3D frontLabel="MERGING..." backLabel="IDEMPOTENT OK" frontBg="#FEF3C7" frontText="#92400E" backBg="#DCFCE7" backText="#14532D" flipFrame={mergeF + 12} width={165} height={34} />
        </div>
        <div style={{ marginTop: 14, display: "flex", justifyContent: "space-between", alignItems: "center", padding: "14px 20px", borderRadius: 12, backgroundColor: "#FFFFFF", border: "2px solid #86EFAC" }}>
          <span style={{ fontFamily: FONT_MONO, fontSize: 18, fontWeight: 700, color: "#0F172A" }}>ORD-9 Verified Amount:</span>
          <AnimatedCounter from={480} to={490} startFrame={mergeF + 6} durationFrames={26} prefix="$" fontSize={34} color="#15803D" />
        </div>
      </StrokeBox>

      <StrokeBox x={1095} y={540} width={705} height={295} tone="teal" startFrame={Math.max(18, mergeF - 14)} drawFrames={14} seed={64}>
        <ShotBoxHeader icon="iceberg" title="Delete Mechanics: Deletion Vectors (MoR)" subtitle="Marks deleted row positions in compressed bitmap sidecar instead of rewriting GB Parquet files" color="#115E59" />
        <div style={{ marginTop: 12, fontFamily: FONT_MONO, fontSize: 13.5, fontWeight: 700, color: "#0F172A", backgroundColor: "#FFFFFF", padding: "10px 14px", borderRadius: 10, border: "1.5px solid #5EEAD4" }}>
          RoaringBitmap Vector: [0, 0, 1, 0, 1] -&gt; OPTIMIZE compacts async!
        </div>
      </StrokeBox>
    </CameraRig>
  );
};

/* 7. Dimensional Modeling: SCD Type 2 + Semi-Additive 30x Trap */
const De07Scd2SemiAdditive: React.FC<{ ctx: ShotContext }> = ({ ctx }) => {
  const frame = useCurrentFrame();
  const { dur, c } = ctx;
  const scdF = c("scd2", 0.36);
  const sliceF = c("slice", 0.66);
  const isExpired = frame >= scdF;
  const sliced = frame >= sliceF;

  const laserProgress = interpolate(frame, [sliceF - 8, sliceF + 26], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
  const laserX = 1110 + laserProgress * 640;

  return (
    <CameraRig
      worldWidth={2100}
      worldHeight={1150}
      keyframes={[
        { frame: 0, fx: 760, fy: 485, zoom: 1.09 },
        { frame: sliceF, fx: 1010, fy: 495, zoom: 1.0 },
        { frame: dur - 1, fx: 1030, fy: 495, zoom: 1.0 },
      ]}
    >
      <StrokeBox x={95} y={175} width={885} height={635} tone="purple" startFrame={4} drawFrames={12} seed={71} highlight={isExpired && !sliced}>
        <ShotBoxHeader icon="dbt" title="SCD Type 2 Versioned History (SHA-256 Diff)" subtitle="Preserves historical price without rewriting past facts" color="#581C87" />
        <div style={{ marginTop: 14, display: "grid", gridTemplateColumns: "95px 105px 115px 255px 120px", gap: 8, padding: "8px 12px", backgroundColor: "#F3E8FF", borderRadius: 8, fontFamily: FONT_MONO, fontSize: 12.5, fontWeight: 800, color: "#581C87" }}>
          <span>sk</span><span>id</span><span>price</span><span>effective_window</span><span>current</span>
        </div>
        <div style={{ marginTop: 12, display: "grid", gridTemplateColumns: "95px 105px 115px 255px 120px", gap: 8, alignItems: "center", padding: "12px", borderRadius: 10, backgroundColor: isExpired ? "#F1F5F9" : "#DCFCE7", border: `2px solid ${isExpired ? "#94A3B8" : "#16A34A"}`, opacity: isExpired ? 0.72 : 1, fontFamily: FONT_MONO, fontSize: 14, fontWeight: 700 }}>
          <span>101</span><span>SKU-1</span><span>$500</span>
          <span style={{ color: isExpired ? "#DC2626" : "#15803D" }}>{isExpired ? "Jan 01 -> Dec 02" : "Jan 01 -> 9999"}</span>
          <FlipBadge3D frontLabel="true" backLabel="false" flipFrame={scdF} width={96} height={28} />
        </div>
      </StrokeBox>

      <MovingCard fromX={120} fromY={455} toX={120} toY={385} width={835} height={54} startFrame={Math.max(16, scdF + 6)} moveFrames={20} tone="green" zIndex={10}>
        <span>205</span><span>SKU-1</span><span style={{ color: "#15803D" }}>$540 (NEW)</span><span>Dec 02 -&gt; 9999-12-31</span><span style={{ backgroundColor: "#16A34A", color: "#FFFFFF", padding: "3px 10px", borderRadius: 8, fontSize: 12 }}>true</span>
      </MovingCard>

      <StrokeBox x={1020} y={175} width={780} height={635} tone={sliced ? "green" : "red"} startFrame={10} drawFrames={12} seed={72} highlight={sliced}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <ShotBoxHeader icon="warehouse" title="Semi-Additive 30x Snapshot Trap" subtitle="Slice by MAX(date_sk) once!" color={sliced ? "#14532D" : "#991B1B"} />
          {sliced ? (
            <AnimatedCounter from={45000} to={1490} startFrame={sliceF} durationFrames={26} suffix=" units" fontSize={25} color="#14532D" />
          ) : (
            <AnimatedCounter from={1500} to={45000} startFrame={12} durationFrames={Math.max(36, sliceF - 14)} suffix=" (30x Fake)" fontSize={24} color="#991B1B" />
          )}
        </div>
        <div style={{ position: "relative", marginTop: 22, height: 320, backgroundColor: "#FFFFFF", borderRadius: 12, border: "2px solid #E2E8F0", padding: "18px 20px", display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 6, boxSizing: "border-box" }}>
          {Array.from({ length: 24 }).map((_, i) => {
            const last = i === 23;
            const rise = interpolate(frame, [10 + i * 1.4, 34 + i * 1.4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
            const dim = sliced && !last ? interpolate(frame, [sliceF + i * 0.6, sliceF + 14 + i * 0.6], [1, 0.16], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 1;
            const hPct = 56 + ((i * 7) % 24);
            return (
              <div key={i} style={{ flex: 1, height: `${(hPct * rise).toFixed(1)}%`, borderRadius: "4px 4px 2px 2px", backgroundColor: sliced ? (last ? "#16A34A" : "#94A3B8") : "#EF4444", opacity: dim }} />
            );
          })}
          {frame >= sliceF - 8 && frame <= sliceF + 30 && (
            <div style={{ position: "absolute", top: 8, bottom: 8, left: `${Math.min(720, Math.max(30, laserX - 1020)).toFixed(1)}px`, width: 4, backgroundColor: "#16A34A", boxShadow: "0 0 16px 4px rgba(22, 163, 74, 0.65)", borderRadius: 4 }} />
          )}
        </div>
      </StrokeBox>
    </CameraRig>
  );
};

/* 8. Medallion, dbt Incremental Model Code & 6-Pillar Quality Parity Gate */
const De08DbtDqOrchestration: React.FC<{ ctx: ShotContext }> = ({ ctx }) => {
  const { dur, c } = ctx;
  const dqF = c("quality", 0.52);

  const codeLines = [
    { text: "{{ config(materialized='incremental', unique_key='event_id') }}", revealFrame: 4, tone: "accent" as const },
    { text: "SELECT event_id, event_date, amount_usd", revealFrame: 14, tone: "normal" as const },
    { text: "FROM {{ ref('stg_events') }}", revealFrame: 24, tone: "good" as const },
    { text: "{% if is_incremental() %}", revealFrame: 34, tone: "warn" as const },
    { text: "  WHERE event_date >= date_sub(current_date(), 3)", revealFrame: 44, tone: "good" as const },
    { text: "{% endif %}", revealFrame: 54, tone: "warn" as const },
  ];

  return (
    <CameraRig
      worldWidth={2100}
      worldHeight={1150}
      keyframes={[
        { frame: 0, fx: 760, fy: 475, zoom: 1.07 },
        { frame: dqF + 12, fx: 970, fy: 495, zoom: 1.0 },
        { frame: dur - 1, fx: 990, fy: 495, zoom: 1.0 },
      ]}
    >
      <DarkCodeEditor
        x={95}
        y={155}
        width={885}
        height={355}
        filename="models/marts/fct_orders.sql"
        badge="dbt · 3-Day Lookback"
        lines={codeLines}
        spotlightLineTimeline={[
          { frame: 4, lineIndex: 0 },
          { frame: 24, lineIndex: 2 },
          { frame: 42, lineIndex: 4 },
        ]}
        startFrame={2}
      />

      <StrokeBox x={95} y={535} width={885} height={295} tone="orange" startFrame={10} drawFrames={12} seed={81}>
        <ShotBoxHeader icon="airflow" title="DAG Fault-Tolerance & Spot Recovery" subtitle="Idempotent retries resume cleanly at failed task without duplicating upstream work" color="#9A3412" />
        <TimelineGanttLanes
          barWidth={390}
          items={[
            { label: "Extract -> S3 _SUCCESS", startFrame: 8, fillFrames: 24 },
            { label: "Silver MERGE + Dedup", startFrame: 20, fillFrames: 28, failAt: 42, retryStart: 54, retryFrames: 24 },
            { label: "Gold Mart + DQ Gate", startFrame: 78, fillFrames: 24 },
          ]}
        />
      </StrokeBox>

      <StrokeBox x={1035} y={155} width={765} height={675} tone="teal" startFrame={Math.max(12, dqF - 24)} drawFrames={12} seed={82} highlight>
        <ShotBoxHeader icon="shield" title="6-Pillar DQ + BI Circuit Breaker" subtitle="Blocks BI refresh if Bronze != Silver + Quarantine parity" color="#115E59" />
        <MatrixCheckGrid
          startFrame={18}
          stepFrames={5}
          columns={2}
          groups={[
            { group: "Completeness", checks: ["PK NOT NULL", "batch_rows > 0"] },
            { group: "Uniqueness", checks: ["Unique PK", "Single is_current"] },
            { group: "Validity", checks: ["qty >= 0", "Valid enum domain"] },
            { group: "Ref Integrity", checks: ["Dim SK lookup", "-1 Unknown safe"] },
            { group: "Timeliness", checks: ["SLA deadline", "Freshness lag"] },
            { group: "Reconciliation", checks: ["Row parity OK", "Dollar control $"], tone: "orange" },
          ]}
        />
        <div style={{ marginTop: 18, display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 16px", borderRadius: 12, backgroundColor: "#DCFCE7", border: "2px solid #16A34A" }}>
          <div style={{ fontFamily: FONT_HAND, fontSize: 20, fontWeight: 700, color: "#14532D" }}>All 6 Quality Pillars Verified:</div>
          <DialGauge label="Data Trust Score" targetPct={100} startFrame={dqF} sweepFrames={34} color="#16A34A" size={120} />
        </div>
      </StrokeBox>
    </CameraRig>
  );
};

export function renderDeConceptShot(shotKey: string, ctx: ShotContext): React.ReactNode | null {
  switch (shotKey) {
    case "de01_oltp_vs_replica":
      return <De01OltpVsReplica ctx={ctx} />;
    case "de02_parquet_columnar":
      return <De02ParquetColumnar ctx={ctx} />;
    case "de03_kafka_watermark_windows":
      return <De03KafkaWatermarkWindows ctx={ctx} />;
    case "de04_schema_drift_rescue":
      return <De04SchemaDriftRescue ctx={ctx} />;
    case "de05_spark_shuffle_skew":
      return <De05SparkShuffleSkew ctx={ctx} />;
    case "de06_cdc_dedup_merge":
      return <De06CdcDedupMerge ctx={ctx} />;
    case "de07_scd2_semi_additive":
      return <De07Scd2SemiAdditive ctx={ctx} />;
    case "de08_dbt_dq_orchestration":
      return <De08DbtDqOrchestration ctx={ctx} />;
    default:
      return null;
  }
}
