# How to Generate Any Data Engineering Concept Animation

Use either **Path A (Fast JSON Schema)** for rapid explainers or **Path B (Hybrid Whiteboard Motion Engine)** for high-impact moving diagrams, camera pans, and visual proofs.

---

## Path A: Fast Generation Using Pure JSON (`storyboard.json`)

1. Create a folder under `content/`, e.g. `content/03-iceberg-vs-delta/storyboard.json`.
2. Choose `kind` per scene from the 6 schema templates:
   - `"overview"`: Hero banner + 3–4 progressive milestone cards + formula bar
   - `"pipeline"`: Connected multi-hop architecture diagram + step callout
   - `"grain_join"`: Side-by-side anti-pattern vs fix rows + bottom rule formula
   - `"code_diff"`: Red anti-pattern code block vs green production SQL/PySpark block
   - `"compare_grid"`: Multi-card comparison matrix (e.g., Kafka vs SQS, Delta vs Iceberg)
   - `"recap"`: Key takeaways + fast interview Q&A cards
3. Add `"cues"` matching spoken phrases inside `"narration"` so cards highlight right as the narrator says them.
4. Synthesize narration + rebuild registry + render:
   ```powershell
   .\.venv\Scripts\python.exe scripts\generate_narration.py --video 03-iceberg-vs-delta
   .\.venv\Scripts\python.exe scripts\build_registry.py
   npm run lint
   .\.venv\Scripts\python.exe scripts\render_video.py --video 03-iceberg-vs-delta --skip-tts --concurrency=8
   ```

---

## Path B: High-Impact Motion Engine (`kind: "custom_motion"`)

For genuine whiteboard motion (camera pans/zooms, bouncing collision packets, animated bar charts, code spotlighting, Parquet pruning, Kafka watermarks):

1. Write your shot component(s) in `src/films/<topic>Shots.tsx` using primitives from `src/motion/MotionPrimitives.tsx`:
   - `CameraRig` (`fx`, `fy`, `zoom` keyframes + `shakes`)
   - `StrokeBox` (progressive `roughjs` draw-on + fill fade)
   - `DrawPathArrow` (moving payload pills + `bounceAtProgress`)
   - `ColumnarBlockLayout`, `PartitionLaneStream`, `MovingCard`, `FlipBadge3D`, `DarkCodeEditor`, `DialGauge`, `AnimatedMeterBar`, `AnimatedCounter`, `MatrixCheckGrid`, `TimelineGanttLanes`
2. Export a router function `render<Topic>Shot(shotKey, ctx)` and wire it into `src/films/CustomMotionPlayer.tsx`.
3. Create `content/<slug>/storyboard.json` with `"kind": "custom_motion"` scenes referencing your `shotKey`s and spoken `"cues"`.
4. Synthesize audio, build registry, lint, render, and verify motion density:
   ```powershell
   .\.venv\Scripts\python.exe scripts\generate_narration.py --video <slug>
   .\.venv\Scripts\python.exe scripts\build_registry.py
   npm run lint
   .\.venv\Scripts\python.exe scripts\render_video.py --video <slug> --skip-tts --concurrency=8
   .\.venv\Scripts\python.exe scripts\motion_check.py --video <slug> --keyframes-out out\keyframes-<slug>
   ```

---

## AI Coding Agent Prompt Template

Paste this prompt to an AI coding agent working in this repository to generate a new Data Engineering concept video cleanly:

```text
Create a new 16:9 Whiteboard Motion video in this studio covering: <TOPIC, e.g. "Apache Iceberg Architecture, Manifest Pruning & Deletion Vectors vs Delta Lake">.

Requirements:
1. Follow docs/ANIMATION_PATTERNS.md: every shot must be 8-14 seconds and pass scripts/motion_check.py (max_static <= 3.0s).
2. Read existing primitives in src/motion/MotionPrimitives.tsx and docs/DE_CONCEPT_TAXONOMY.md first; reuse CameraRig, StrokeBox, DrawPathArrow, ColumnarBlockLayout, PartitionLaneStream, DarkCodeEditor, FlipBadge3D, MovingCard, and DialGauge.
3. Add shots in src/films/<topic>Shots.tsx, register them in src/films/CustomMotionPlayer.tsx, and create content/<slug>/storyboard.json with concise narration and exact cue match strings.
4. Run generate_narration.py, build_registry.py, npm run lint, render_video.py, and motion_check.py --keyframes-out, then inspect the exported 25/55/85% contact strips visually to confirm zero text clipping or HUD overlap.
```
