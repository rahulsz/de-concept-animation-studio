"""High-efficiency incremental Remotion builder with scene caching, scoped public dir & atomic FFmpeg stitch."""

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


def _scene_fingerprint(scene: dict, timing: dict, storyboard_meta: dict) -> str:
    payload = {
        "scene": scene,
        "durationInFrames": timing["durationInFrames"],
        "narrationHash": timing.get("narrationHash"),
        "cues": timing.get("cues"),
        "meta": {k: storyboard_meta.get(k) for k in ("watermark", "badge", "undercurrents", "stages", "fps", "width", "height")},
    }
    return hashlib.sha256(json.dumps(payload, sort_keys=True).encode("utf-8")).hexdigest()[:16]


def main() -> None:
    parser = argparse.ArgumentParser(description="Render DE explainer video using incremental scene caching.")
    parser.add_argument("--video", required=True, help="Folder under content/")
    parser.add_argument("--concurrency", type=int, default=6)
    parser.add_argument("--frames-only", action="store_true", help="Render 85%% preview PNG per scene only (fast visual QA).")
    parser.add_argument("--skip-tts", action="store_true", help="Reuse existing narration & timings.")
    parser.add_argument("--force", action="store_true", help="Ignore scene MP4 cache.")
    args = parser.parse_args()

    vdir = CONTENT_DIR / args.video
    sb = json.loads((vdir / "storyboard.json").read_text(encoding="utf-8"))
    video_id = sb["videoId"]

    t0 = time.perf_counter()

    # 1. Incremental parallel TTS
    if not args.skip_tts:
        _run([sys.executable, "scripts/generate_narration.py", "--video", args.video])

    timings = json.loads((vdir / "timings.json").read_text(encoding="utf-8"))

    # 2. Scope registry + isolated small public dir so Rspack doesn't copy unrelated assets
    build_registry(only_video=video_id)
    staged_public = vdir / "_staged_public"
    if staged_public.exists():
        shutil.rmtree(staged_public)
    staged_audio = staged_public / "audio" / video_id
    staged_audio.mkdir(parents=True, exist_ok=True)
    for mp3 in (vdir / "audio").glob("*.mp3"):
        shutil.copy2(mp3, staged_audio / mp3.name)

    cache_dir = vdir / ".cache"
    cache_dir.mkdir(parents=True, exist_ok=True)
    bundle_dir = ROOT_DIR / ".cache" / f"bundle_{video_id}"

    # 3. Single bundle pass for all scenes in this video
    _run([_npx(), "remotion", "bundle", "--public-dir", str(staged_public), "--out-dir", str(bundle_dir)])

    try:
        if args.frames_only:
            preview_dir = OUT_DIR / f"{video_id}-frames"
            preview_dir.mkdir(parents=True, exist_ok=True)
            for sc, tm in zip(sb["scenes"], timings["scenes"]):
                frame_num = max(0, int(tm["durationInFrames"] * 0.85))
                props_json = json.dumps({"videoId": video_id, "sceneId": sc["id"]})
                _run([
                    _npx(),
                    "remotion",
                    "still",
                    str(bundle_dir),
                    "DeExplainerScene",
                    str(preview_dir / f"{sc['id']}.png"),
                    f"--frame={frame_num}",
                    f"--props={props_json}",
                ])
            print(f"Preview stills rendered in {time.perf_counter() - t0:.1f}s -> {preview_dir}")
            return

        # 4. Incremental per-scene MP4 render
        scene_mp4s: list[Path] = []
        for sc, tm in zip(sb["scenes"], timings["scenes"]):
            fp = _scene_fingerprint(sc, tm, sb)
            hash_file = cache_dir / f"{sc['id']}.sha256"
            clip_path = cache_dir / f"{sc['id']}.mp4"
            scene_mp4s.append(clip_path)

            if not args.force and clip_path.exists() and hash_file.exists() and hash_file.read_text("utf-8").strip() == fp:
                print(f"[scene cache hit] {sc['id']}", flush=True)
                continue

            props_json = json.dumps({"videoId": video_id, "sceneId": sc["id"]})
            _run([
                _npx(),
                "remotion",
                "render",
                str(bundle_dir),
                "DeExplainerScene",
                str(clip_path),
                f"--concurrency={args.concurrency}",
                "--is-production=false",
                f"--props={props_json}",
            ])
            hash_file.write_text(fp, encoding="utf-8")

        # 5. Instant lossless FFmpeg concat -> atomic temp MP4 -> replace final output safely
        ffmpeg_exe = _find_binary("ffmpeg")
        ffprobe_exe = _find_binary("ffprobe")
        OUT_DIR.mkdir(parents=True, exist_ok=True)
        concat_file = cache_dir / "concat.txt"
        concat_file.write_text(
            "\n".join(f"file '{p.resolve().as_posix()}'" for p in scene_mp4s),
            encoding="utf-8",
        )
        tmp_mp4 = OUT_DIR / f"{video_id}.tmp.mp4"
        final_mp4 = OUT_DIR / f"{video_id}.mp4"
        _run([
            ffmpeg_exe,
            "-y",
            "-f",
            "concat",
            "-safe",
            "0",
            "-i",
            str(concat_file),
            "-c:v",
            "copy",
            "-c:a",
            "aac",
            "-b:a",
            "192k",
            "-movflags",
            "+faststart",
            str(tmp_mp4),
        ])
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
        # Restore full multi-video registry cleanly for Studio
        build_registry()


if __name__ == "__main__":
    main()
