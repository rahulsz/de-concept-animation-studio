# DE Concept Animation Studio

A unified **Remotion (`16:9` `1920×1080` + `9:16` `1080×1920` @ 30 fps) + Edge-TTS + FFmpeg** whiteboard animation studio built specifically for generating **Data Engineering & Data Systems explainers and Shorts/Reels**.

This studio provides **three complementary workflows** inside one shared engine:

1. **16:9 Hybrid Whiteboard Motion Engine (`src/motion/` + `src/films/`):** Choreographed, hand-drawn `roughjs` progressive stroke draw-ons (`StrokeBox`), `CameraRig` keyframed pans/zooms/shakes, collision bounces, row collapses, Parquet Row Group pruning (`ColumnarBlockLayout`), Kafka partition/watermark lanes (`PartitionLaneStream`), spotlighted `#0F172A` code editors (`DarkCodeEditor`), word-synced `MotionHud` subtitles, and an automated motion-density gate (`scripts/motion_check.py`, ensuring no scene freezes `> 3.0s`).
2. **Zero-Code Motion JSON Templates (`src/templates/`):** Rapidly generate animated `16:9` explainers from a single `content/<slug>/storyboard.json` using 6 templates (`overview`, `pipeline`, `grain_join`, `code_diff`, `compare_grid`, `recap`) — all upgraded to run inside `CameraRig`, `StrokeBox`, `DrawPathArrow`, and `MotionHud`.
3. **9:16 Shorts / Instagram Reels Mode (`src/templates/reels/`):** Generate vertical (`1080×1920`) explainers with mobile safe zones (`PortraitShell` + `--safe-zones`), 2–3 word kinetic active-word captions (`KineticCaptions`), auto `_cover.png` thumbnails, optional BGM ducking, and 4 vertical templates (`reel_myth_fix`, `reel_row_flow`, `reel_code_spot`, `reel_three_steps`).

---

## Included Showcase Modules

| Folder | Video ID | Format | Mode | Concepts Demonstrated |
| :--- | :--- | :--- | :--- | :--- |
| `content/01-de-architecture-concepts` | `de-architecture-concepts` | `16:9` | **Motion Engine (8 Shots)** | OLTP Locks vs Replica + 8x JDBC, Apache Parquet Internals, Kafka Partitions + Watermarks, Schema Drift `_rescued_data`, Spark Shuffle vs Broadcast/Salting, Window Dedup + `MERGE INTO` + Deletion Vectors, SCD Type 2 + Semi-Additive 30x Trap, `dbt` Incremental + Spot Recovery + 6-Pillar DQ Gate |
| `content/02-data-modeling-quick-template` | `data-modeling-quick-template` | `16:9` | **Motion JSON Templates (4 Scenes)** | Kimball Star vs Data Vault 2.0 vs OBT, Grain `1:N` Fan-Out Trap, `dbt` Incremental Lookback Merge, Modeling Checklist |
| `content/03-left-join-where-reel` | `left-join-where-reel` | `9:16` | **Portrait Reel (`reel_myth_fix`)** | SQL `LEFT JOIN` predicate in `WHERE` vs `ON` trap + kinetic word captions + IG safe zones + `_cover.png` |
| `content/04-excalidraw-native-icons-demo` | `excalidraw-native-icons-demo` | `16:9` | **Native Excalidraw + `75+` DE Icons** | Multi-color Excalidraw DE/AWS/Databricks/GCP/Fabric/Data Vault icons + animated `excalidraw_canvas` architecture diagram |

---

## Quick Start

### 1. Prerequisites
- **Node.js** `>= 20.19`
- **Python** `>= 3.10` (`pip install -r requirements.txt` for `edge-tts`)
- **FFmpeg / FFprobe** (auto-discovered from `PATH` or `@remotion/compositor-*`)

### 2. Install Dependencies
```powershell
npm install
python -m venv .venv
.\.venv\Scripts\pip.exe install -r requirements.txt
```
*(Cross-platform `npm run` scripts automatically find `.venv`, `python3`, `python`, or Windows `py` via `scripts/run_py.mjs`.)*

### 3. Synthesize `-14 LUFS` Narration, Build Registry & Lint
```powershell
# Single video or --all
npm run tts -- --video 01-de-architecture-concepts
npm run registry
npm run lint
```

### 4. Render Full Compressed MP4 (or Fast Stills & Safe-Zone Checks)
```powershell
# Fast single-frame preview PNGs per scene (saves to out/<videoId>-frames/)
npm run render -- --video 02-data-modeling-quick-template --frames-only

# Portrait Reel preview with IG/Shorts safe-zone guide + cover PNG
npm run render -- --video 03-left-join-where-reel --safe-zones --frames-only

# Full cached scene render + libx264 --crf 23 compression + ffprobe (use --all for batch!)
npm run render -- --video 03-left-join-where-reel --concurrency=8
```

### 5. Run Motion Density Verification & Export Keyframe Strips
```powershell
npm run check:motion -- --video 02-data-modeling-quick-template --keyframes-out out/keyframes-modeling
```

### 6. Launch Unified 16:9 + 9:16 Preview Player
```powershell
npm run preview
# Open http://127.0.0.1:4326/
```

---

## Repository Structure

```text
├── content/                         # 16:9 & 9:16 video folders (storyboard.json + timings.json)
├── docs/
│   ├── DE_CONCEPT_TAXONOMY.md       # 40+ Data Engineering concepts & visual blueprints
│   ├── HOW_TO_GENERATE_CONCEPTS.md  # Paths A, B, and C (9:16 Shorts) + AI prompt templates
│   └── ANIMATION_PATTERNS.md        # Remotion whiteboard motion rules & frame-budget checklist
├── scripts/
│   ├── run_py.mjs                   # Cross-platform .venv / python3 / py launcher
│   ├── generate_narration.py        # Concurrent Edge-TTS + -14 LUFS loudnorm + BGM mix + captions
│   ├── build_registry.py            # Generates src/videoRegistry.ts dynamically
│   ├── render_video.py              # Code-aware SHA-256 scene cache + CRF 23 + cover PNG + --all
│   ├── motion_check.py              # Verifies <= 3.0s static span (16:9 & 9:16) + contact strips
│   ├── sync_excalidraw_icons.py     # Extracts MIT DE/Cloud icons from excalidraw-libraries
│   ├── import_excalidraw_scene.py   # Converts .excalidraw files to excalidraw_canvas scenes
│   ├── import_shorts_csv.py         # CSV backlog -> content/<slug>/storyboard.json generator
│   └── preview_server.mjs           # Adaptive 16:9 / 9:16 chapter player + downloads + /api/videos
└── src/
    ├── motion/                      # Modular engine: timing, CameraRig, StrokeBox (hachure/solid), Arrows, InteractiveCards, DataViz, DePrimitives
    ├── films/                       # Custom choreographed multi-shot modules (CustomMotionPlayer)
    ├── components/
    │   ├── excalidraw/              # Native RoughJS + perfect-freehand Excalidraw element/icon renderer
    │   ├── sketch/                  # 75+ DeIcons (Simple-Icons + Excalidraw packs), RoughJS boxes/arrows, theme
    │   └── portrait/                # PortraitShell (IG/Shorts safe zones) + KineticCaptions (word-pop pills)
    ├── templates/
    │   ├── *.tsx                    # 6 motion-powered 16:9 templates (CameraRig + StrokeBox + MotionHud)
    │   └── reels/                   # 4 vertical 9:16 templates (MythVsFix, RowFlow, CodeSpot, ThreeSteps)
    └── types/storyboard.ts          # Strong TypeScript contracts for both 16:9 and 9:16 formats
```

---

## Documentation Guides

- **Full Curriculum & Visual Blueprints (8 Pillars / 40+ Topics):** See [docs/DE_CONCEPT_TAXONOMY.md](docs/DE_CONCEPT_TAXONOMY.md)
- **Step-by-Step Generation Playbook (Human & AI Agents):** See [docs/HOW_TO_GENERATE_CONCEPTS.md](docs/HOW_TO_GENERATE_CONCEPTS.md)
- **Motion Choreography & Anti-Static Rules:** See [docs/ANIMATION_PATTERNS.md](docs/ANIMATION_PATTERNS.md)
