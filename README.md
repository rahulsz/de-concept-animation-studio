# DE Concept Animation Studio

A programmatic **Remotion (`1920x1080`, 30 fps) + Edge-TTS + FFmpeg** whiteboard animation studio built specifically for generating **Data Engineering & Data Systems explainer videos**.

Unlike static slide generators, this studio provides **two complementary workflows**:

1. **Hybrid Whiteboard Motion Engine (`src/motion/`):** Choreographed, hand-drawn `roughjs` progressive stroke draw-ons, `CameraRig` smooth pans/zooms, animated data packets, collision bounces, row collapses, Parquet Row Group pruning blocks, Kafka partition/watermark lanes, spinning KPI gauges, spotlighted dark `#0F172A` code editors, word-synced subtitles, and an automated motion-density gate (`scripts/motion_check.py`, ensuring no scene stalls static `> 3.0s`).
2. **Zero-Code JSON Schema Templates (`src/templates/`):** Rapidly generate explainers by editing `content/<slug>/storyboard.json` using 6 built-in templates (`overview`, `pipeline`, `grain_join`, `code_diff`, `compare_grid`, `recap`).

---

## Included Showcase Modules

| Folder | Video ID | Mode | Concepts Demonstrated |
| :--- | :--- | :--- | :--- |
| `content/01-de-architecture-concepts` | `de-architecture-concepts` | **Motion Engine (8 Shots)** | OLTP Locks vs Replica + 8x JDBC, Apache Parquet Internals (Dict/RLE/Footer Pushdown), Kafka Partitions + Watermarks + Windows, Schema Drift `_rescued_data`, Spark Shuffle vs Broadcast/AQE/Salting, Window Dedup + `MERGE INTO` + Deletion Vectors, SCD Type 2 + Semi-Additive 30x Trap, `dbt` Incremental + Spot Recovery + 6-Pillar DQ Gate |
| `content/02-data-modeling-quick-template` | `data-modeling-quick-template` | **JSON Schema Templates (4 Scenes)** | Kimball Star vs Data Vault 2.0 vs OBT, Grain `1:N` Fan-Out Trap, `dbt` Full Refresh vs Incremental Lookback Merge, Modeling Checklist |

---

## Quick Start

### 1. Prerequisites
- **Node.js** `>= 20.19`
- **Python** `>= 3.10` (`pip install -r requirements.txt` for `edge-tts`)
- **FFmpeg** (automatically discovered from `@remotion/compositor-*` or system `PATH`)

### 2. Install Dependencies
```powershell
npm install
python -m venv .venv
.\.venv\Scripts\pip.exe install -r requirements.txt
```
*(On macOS/Linux use `./.venv/bin/pip install -r requirements.txt` and `./.venv/bin/python`.)*

### 3. Build Registry, Synthesize Narration & Lint
```powershell
.\.venv\Scripts\python.exe scripts\generate_narration.py --video 01-de-architecture-concepts
.\.venv\Scripts\python.exe scripts\build_registry.py
npm run lint
```

### 4. Render Full 1080p MP4 (or Fast Frame Stills First)
```powershell
# Fast single-frame preview PNGs per scene (saves to out/<videoId>-frames/)
.\.venv\Scripts\python.exe scripts\render_video.py --video 01-de-architecture-concepts --frames-only

# Full cached scene-by-scene MP4 render + FFmpeg concat + ffprobe
.\.venv\Scripts\python.exe scripts\render_video.py --video 01-de-architecture-concepts --concurrency=8
```

### 5. Run Motion Density Verification & Export Keyframe Strips
```powershell
.\.venv\Scripts\python.exe scripts\motion_check.py --video 01-de-architecture-concepts --keyframes-out out\keyframes-de
```

### 6. Open Local Browser Preview Player
```powershell
npm run preview
# Open http://127.0.0.1:4326/
```

---

## Repository Structure

```text
├── content/                         # Concept video folders (storyboard.json + generated timings)
├── docs/
│   ├── DE_CONCEPT_TAXONOMY.md       # 40+ Data Engineering topics & visual animation blueprints
│   ├── HOW_TO_GENERATE_CONCEPTS.md  # Step-by-step recipe & AI coding agent prompt templates
│   └── ANIMATION_PATTERNS.md        # Remotion whiteboard motion rules & frame-budget checklist
├── scripts/
│   ├── generate_narration.py        # Concurrent Edge-TTS synthesis + WordBoundary cue matching
│   ├── build_registry.py            # Generates src/videoRegistry.ts dynamically
│   ├── render_video.py              # SHA-256 scene cache + Remotion CLI + FFmpeg concat
│   ├── motion_check.py              # Verifies <= 3.0s max static window + exports 25/55/85% strips
│   └── preview_server.mjs           # HTTP 206 streaming chapter player on port 4326
└── src/
    ├── motion/                      # Core Whiteboard Motion Engine (CameraRig, StrokeBox, etc.)
    ├── films/                       # Custom choreographed multi-shot modules (CustomMotionPlayer)
    ├── components/sketch/           # RoughJS boxes, arrows, DeIcons (Spark, Kafka, Iceberg, dbt, etc.)
    ├── templates/                   # 6 rapid JSON-driven explainer templates
    └── types/storyboard.ts          # Strong TypeScript contracts
```

---

## Documentation Guides

- **Full Curriculum & Visual Blueprints (8 Pillars / 40+ Topics):** See [docs/DE_CONCEPT_TAXONOMY.md](docs/DE_CONCEPT_TAXONOMY.md)
- **Step-by-Step Generation Playbook (Human & AI Agents):** See [docs/HOW_TO_GENERATE_CONCEPTS.md](docs/HOW_TO_GENERATE_CONCEPTS.md)
- **Motion Choreography & Anti-Static Rules:** See [docs/ANIMATION_PATTERNS.md](docs/ANIMATION_PATTERNS.md)
