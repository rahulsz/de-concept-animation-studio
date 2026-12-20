"""Incremental Remotion builder with code-aware scene caching, unified .cache/, CRF compression, cover PNG & batch mode."""

from __future__ import annotations

import argparse
import hashlib
import json
import os
import shutil
import subprocess
import sys
import time
from pathlib import Path

from build_registry import build_registry

ROOT_DIR = Path(__file__).resolve().parent.parent
CONTENT_DIR = ROOT_DIR / "content"
OUT_DIR = ROOT_DIR / "out"
CACHE_ROOT = ROOT_DIR / ".cache"


def _find_binary(name: str) -> str:
    hit = shutil.which(name)
    if hit:
        return hit
    compositor_root = ROOT_DIR / "node_modules" / "@remotion"
    if compositor_root.exists():
        ext = ".exe" if os.name == "nt" else ""
        for p in compositor_root.glob(f"compositor-*/{name}{ext}"):
            if p.exists():
                return str(p)
    raise FileNotFoundError(f"Could not find {name} executable (install ffmpeg or Remotion compositor).")


def _npx() -> str:
    return "npx.cmd" if os.name == "nt" else "npx"


def _run(cmd: list[str], cwd: Path = ROOT_DIR) -> None:
    print(">", " ".join(cmd), flush=True)
    subprocess.run(cmd, cwd=cwd, check=True)


def _hash_src_tree(src_dir: Path) -> str:
    h = hashlib.sha256()
    for p in sorted(src_dir.rglob("*")):
        if not p.is_file():
            continue
        # Exclude generated videoRegistry.ts so scoped --only bundles keep identical code fingerprints.
        if p.name == "videoRegistry.ts":
            continue
        h.update(p.relative_to(src_dir).as_posix().encode("utf-8"))
        h.update(p.read_bytes())
    return h.hexdigest()[:16]


def _scene_fingerprint(
    scene: dict,
    timing: dict,
    storyboard_meta: dict,
    code_hash: str,
    safe_zones: bool,
) -> str:
    payload = {
        "scene": scene,
        "durationInFrames": timing["durationInFrames"],
        "narrationHash": timing.get("narrationHash"),
        "cues": timing.get("cues"),
        "captionsCount": len(timing.get("captions") or []),
        "code": code_hash,
        "safeZones": safe_zones,
        "meta": {
            k: storyboard_meta.get(k)
            for k in ("watermark", "badge", "undercurrents", "stages", "fps", "width", "height", "format")
        },
    }
    return hashlib.sha256(json.dumps(payload, sort_keys=True).encode("utf-8")).hexdigest()[:16]


def render_single_video(
    video_folder: str,
    concurrency: int = 6,
    frames_only: bool = False,
    frame_frac: float = 0.85,
    skip_tts: bool = False,
    safe_zones: bool = False,
    cover: bool = False,
    crf: int = 23,
    preset: str = "medium",
    force: bool = False,
) -> None:
    vdir = CONTENT_DIR / video_folder
    sb = json.loads((vdir / "storyboard.json").read_text(encoding="utf-8"))
    video_id = sb["videoId"]
    is_portrait = sb.get("format") == "portrait" or int(sb.get("height", 1080)) > int(sb.get("width", 1920))
    export_cover = cover or is_portrait

    t0 = time.perf_counter()

    # 1. Incremental parallel TTS + -14 LUFS loudness normalization
    if not skip_tts:
        _run([sys.executable, str(ROOT_DIR / "scripts" / "generate_narration.py"), "--video", video_folder])

    timings = json.loads((vdir / "timings.json").read_text(encoding="utf-8"))

    # 2. Scope registry + isolated single-video staging inside .cache/
    build_registry(only_video=video_id)
    staged_public = CACHE_ROOT / "staged" / video_id
    if staged_public.exists():
        shutil.rmtree(staged_public)
    staged_audio = staged_public / "audio" / video_id
    staged_audio.mkdir(parents=True, exist_ok=True)
    for mp3 in (vdir / "audio").glob("*.mp3"):
        shutil.copy2(mp3, staged_audio / mp3.name)

    scene_cache_dir = CACHE_ROOT / "scenes" / video_id
    scene_cache_dir.mkdir(parents=True, exist_ok=True)
    bundle_dir = CACHE_ROOT / "bundles" / video_id

    try:
        # 3. Single Rspack bundle pass for this video
        _run([_npx(), "remotion", "bundle", "--public-dir", str(staged_public), "--out-dir", str(bundle_dir)])

        if export_cover and len(timings["scenes"]) > 0:
            OUT_DIR.mkdir(parents=True, exist_ok=True)
            last_sc = sb["scenes"][-1]
            last_tm = timings["scenes"][-1]
            cover_frame = max(1, min(last_tm["durationInFrames"] - 1, int(last_tm["durationInFrames"] * 0.88)))
            cover_png = OUT_DIR / f"{video_id}_cover.png"
            _run([
                _npx(),
                "remotion",
                "still",
                str(bundle_dir),
                "DeExplainerScene",
                str(cover_png),
                f"--frame={cover_frame}",
                f"--props={json.dumps({'videoId': video_id, 'sceneId': last_sc['id'], 'showSafeZones': safe_zones})}",
                "--log=error",
            ])

        if frames_only:
            preview_dir = OUT_DIR / f"{video_id}-frames"
            preview_dir.mkdir(parents=True, exist_ok=True)
            for sc, tm in zip(sb["scenes"], timings["scenes"]):
                frame_num = max(0, min(tm["durationInFrames"] - 1, int(tm["durationInFrames"] * frame_frac)))
                props_json = json.dumps({"videoId": video_id, "sceneId": sc["id"], "showSafeZones": safe_zones})
                _run([
                    _npx(),
                    "remotion",
                    "still",
                    str(bundle_dir),
                    "DeExplainerScene",
                    str(preview_dir / f"{sc['id']}.png"),
                    f"--frame={frame_num}",
                    f"--props={props_json}",
                    "--log=error",
                ])
            print(f"Preview stills rendered in {time.perf_counter() - t0:.1f}s -> {preview_dir}")
            return

        # 4. Incremental per-scene MP4 render with code + content hash
        code_hash = _hash_src_tree(ROOT_DIR / "src")
        scene_mp4s: list[Path] = []
        for sc, tm in zip(sb["scenes"], timings["scenes"]):
            fp = _scene_fingerprint(sc, tm, sb, code_hash=code_hash, safe_zones=safe_zones)
            hash_file = scene_cache_dir / f"{sc['id']}.sha256"
            clip_path = scene_cache_dir / f"{sc['id']}.mp4"
            scene_mp4s.append(clip_path)

            if not force and clip_path.exists() and hash_file.exists() and hash_file.read_text("utf-8").strip() == fp:
                print(f"[scene cache hit] {sc['id']}", flush=True)
                continue

            props_json = json.dumps({"videoId": video_id, "sceneId": sc["id"], "showSafeZones": safe_zones})
            _run([
                _npx(),
                "remotion",
                "render",
                str(bundle_dir),
                "DeExplainerScene",
                str(clip_path),
                f"--concurrency={concurrency}",
                "--is-production=false",
                f"--props={props_json}",
            ])
            hash_file.write_text(fp, encoding="utf-8")

        # 5. Assemble + libx264 CRF compression -> atomic temp swap
        ffmpeg_exe = _find_binary("ffmpeg")
        ffprobe_exe = _find_binary("ffprobe")
        OUT_DIR.mkdir(parents=True, exist_ok=True)
        concat_file = scene_cache_dir / "concat.txt"
        concat_file.write_text(
            "\n".join(f"file '{p.resolve().as_posix()}'" for p in scene_mp4s),
            encoding="utf-8",
        )
        tmp_mp4 = OUT_DIR / f"{video_id}.tmp.mp4"
        final_mp4 = OUT_DIR / f"{video_id}.mp4"

        cmd = [ffmpeg_exe, "-y", "-f", "concat", "-safe", "0", "-i", str(concat_file)]
        if crf > 0:
            cmd.extend(["-c:v", "libx264", "-crf", str(crf), "-preset", preset, "-pix_fmt", "yuv420p"])
        else:
            cmd.extend(["-c:v", "copy"])
        cmd.extend(["-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", str(tmp_mp4)])
        _run(cmd)
        tmp_mp4.replace(final_mp4)

        _run([
            ffprobe_exe,
            "-v",
            "error",
            "-show_entries",
            "format=duration,size",
            "-show_entries",
            "stream=codec_type,codec_name,width,height,r_frame_rate,sample_rate,channels",
            "-of",
            "json",
            str(final_mp4),
        ])
        print(f"Done! {final_mp4} built in {time.perf_counter() - t0:.1f}s")
    finally:
        if staged_public.exists():
            shutil.rmtree(staged_public, ignore_errors=True)
        if bundle_dir.exists():
            shutil.rmtree(bundle_dir, ignore_errors=True)
        build_registry()


def main() -> None:
    parser = argparse.ArgumentParser(description="Render 16:9 or 9:16 DE explainer videos with code-aware scene cache.")
    parser.add_argument("--video", default=None, help="Folder under content/")
    parser.add_argument("--all", action="store_true", help="Render every storyboard under content/")
    parser.add_argument("--concurrency", type=int, default=6)
    parser.add_argument("--frames-only", action="store_true", help="Render preview PNG per scene only (fast visual QA).")
    parser.add_argument("--frame-frac", type=float, default=0.85, help="Fraction of scene duration for --frames-only.")
    parser.add_argument("--skip-tts", action="store_true", help="Reuse existing narration & timings.")
    parser.add_argument("--safe-zones", action="store_true", help="Draw portrait 9:16 safe-zone overlay guides.")
    parser.add_argument("--cover", action="store_true", help="Always export <videoId>_cover.png thumbnail.")
    parser.add_argument("--crf", type=int, default=23, help="H.264 CRF compression (0 = lossless stream copy, default: 23).")
    parser.add_argument("--preset", default="medium", help="x264 preset when --crf > 0.")
    parser.add_argument("--force", action="store_true", help="Ignore scene MP4 cache.")
    args = parser.parse_args()

    if not args.video and not args.all:
        parser.error("Provide --video <folder> or --all.")

    folders = (
        sorted(p.name for p in CONTENT_DIR.iterdir() if p.is_dir() and (p / "storyboard.json").exists())
        if args.all
        else [args.video]
    )
    for folder in folders:
        print(f"\n=== Building {folder} ===")
        render_single_video(
            video_folder=folder,
            concurrency=args.concurrency,
            frames_only=args.frames_only,
            frame_frac=args.frame_frac,
            skip_tts=args.skip_tts,
            safe_zones=args.safe_zones,
            cover=args.cover,
            crf=args.crf,
            preset=args.preset,
            force=args.force,
        )


if __name__ == "__main__":
    main()
