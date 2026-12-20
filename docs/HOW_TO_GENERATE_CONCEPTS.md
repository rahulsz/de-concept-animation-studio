# How to Generate Any Data Engineering Concept Animation

Choose from **Path A (`16:9` Motion JSON Templates)**, **Path B (`16:9` Custom Whiteboard Motion Engine)**, or **Path C (`9:16` Vertical Shorts / Reels)**.

---

## Path A: Fast `16:9` Generation Using Pure JSON (`storyboard.json`)

Every JSON template now renders inside `CameraRig`, progressive `StrokeBox` draw-ons, looping `DrawPathArrow` data packets, and `MotionHud` subtitles automatically.

1. Create `content/04-iceberg-vs-delta/storyboard.json` (`"width": 1920`, `"height": 1080`).
2. Pick `"kind"` per scene from the 6 built-in motion templates:
   - `"overview"`: Hero banner (`Highlight` sweep) + animated stage cards + optional `footerFormula` or `metrics`/`prereqs`
   - `"pipeline"`: Connected multi-hop architecture diagram + looping packet arrows + bottom callouts
   - `"grain_join"`: Live `CameraRig` pan across tables + `DrawCrossX` red fan-out trap vs `DrawCheckMark` green fix
   - `"code_diff"`: Animated red anti-pattern vs green production SQL/PySpark lines + bottom rule strip
   - `"compare_grid"`: Multi-card comparison matrix with progressive cue highlights
   - `"excalidraw_canvas"`: Native Excalidraw geometry (`diagram` JSON + `hachure`/`cross-hatch`/`freedraw`) layered with interactive DE/Cloud `iconStamps`. Convert any `.excalidraw` file using `npm run import:excalidraw -- --input diagram.excalidraw --output scene.json`
   - `"recap"`: Key takeaways (`DrawCheckMark`) + Q&A cards
3. Add `"cues"` matching spoken phrases inside `"narration"` so cards highlight right as the narrator speaks them.
4. Synthesize audio, lint, and render compressed MP4:
   ```powershell
   npm run tts -- --video 04-iceberg-vs-delta
   npm run registry
   npm run lint
   npm run render -- --video 04-iceberg-vs-delta --skip-tts --concurrency=8
   npm run check:motion -- --video 04-iceberg-vs-delta --keyframes-out out/keyframes-iceberg
   ```

---

## Path B: High-Impact `16:9` Custom Motion (`kind: "custom_motion"`)

For custom multi-shot choreography (collision bounces, row collapses, Parquet Row Group pruning, Kafka watermarks, spotlighted `DarkCodeEditor`, spinning gauges):

1. Compose shots under `src/films/<topic>Shots.tsx` using modular primitives from `src/motion/` (`CameraRig`, `StrokeBox`, `DrawPathArrow`, `ColumnarBlockLayout`, `PartitionLaneStream`, `MovingCard`, `FlipBadge3D`, `DarkCodeEditor`, `DialGauge`, `AnimatedMeterBar`, `AnimatedCounter`, `MatrixCheckGrid`, `TimelineGanttLanes`).
2. Register the `shotKey` router in `src/films/CustomMotionPlayer.tsx`.
3. Create `content/<slug>/storyboard.json` with `"kind": "custom_motion"` scenes referencing your `shotKey`s.
4. Build & verify with `npm run tts`, `npm run render`, and `npm run check:motion`.

---

## Path C: Vertical `9:16` Shorts & Instagram Reels (`1080×1920`)

Produce snappy 20–55s vertical explainers with `PORTRAIT_SAFE` clearance, 2–3 word active-word kinetic captions, `-14 LUFS` normalized audio, optional background music ducking (`bgmFile`, `bgmVolume`), and automatic `<videoId>_cover.png` thumbnails:

1. Create `content/<slug>/storyboard.json` with `"format": "portrait"`, `"width": 1080`, `"height": 1920`, optional `"bgmFile"`, and `"scenes"` using one of 4 vertical templates:
   - `"reel_myth_fix"`: Red anti-pattern code block vs green fix + takeaway pill
   - `"reel_row_flow"`: Two small tables combining through a rule box into output rows
   - `"reel_code_spot"`: Dark code editor highlighting lines dynamically per cue + output badge
   - `"reel_three_steps"`: Sequential 1-2-3 checklist cards with optional code snippets
   *(Or batch-generate storyboards from CSV with `npm run import:shorts -- --csv my_shorts.csv`.)*
2. Preview IG/Shorts safe zones first, then render MP4 + Cover PNG:
   ```powershell
   npm run render -- --video 03-left-join-where-reel --safe-zones --frames-only
   npm run render -- --video 03-left-join-where-reel --concurrency=8
   ```
   *(Pass `--crf 0` to bypass H.264 compression and emit lossless stream copy, or `--no-loudnorm` to skip FFmpeg loudness normalization.)*

---

## AI Coding Agent Prompt Template

```text
Create a new Whiteboard Animation in this studio covering: <TOPIC, e.g. "Apache Iceberg Architecture, Manifest Pruning & Deletion Vectors vs Delta Lake">.

Requirements:
1. Target either 16:9 Landscape (`1920x1080` custom_motion or motion JSON templates) OR 9:16 Portrait Short (`1080x1920` reel_myth_fix / reel_row_flow / reel_code_spot / reel_three_steps).
2. Follow docs/ANIMATION_PATTERNS.md and docs/DE_CONCEPT_TAXONOMY.md; reuse CameraRig, StrokeBox, DrawPathArrow, ColumnarBlockLayout, PartitionLaneStream, DarkCodeEditor, FlipBadge3D, MovingCard, and DialGauge.
3. Run `npm run tts -- --video <slug>`, `npm run registry`, `npm run lint`, `npm run render -- --video <slug> --skip-tts --concurrency=8`, and `npm run check:motion -- --video <slug> --keyframes-out out/keyframes-<slug>`.
4. Inspect exported stills/strips (plus `<videoId>_cover.png` for 9:16) to confirm zero text clipping or HUD/safe-zone overlap.
```
