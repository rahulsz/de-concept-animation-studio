"""Verify motion density per shot on rendered MP4 (no frozen runs > 3.0s) and optionally export keyframe tiles."""

from __future__ import annotations

import argparse
import json
import struct
import subprocess
import sys
import zlib
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent.parent
FFMPEG_CANDIDATES = [
    ROOT_DIR / "node_modules" / "@remotion" / "compositor-win32-x64-msvc" / "ffmpeg.exe",
    ROOT_DIR / "node_modules" / "@remotion" / "compositor-win32-x64-msvc" / "ffmpeg",
]

SAMPLE_W = 320
SAMPLE_H = 180
SAMPLE_FPS = 10.0
STATIC_DIFF_THRESHOLD = 0.35
MAX_STATIC_SEC = 3.0
PNG_SIG = b"\x89PNG\r\n\x1a\n"


def find_ffmpeg() -> str:
    import os
    import shutil

    hit = shutil.which("ffmpeg")
    if hit:
        return hit
    compositor_root = ROOT_DIR / "node_modules" / "@remotion"
    if compositor_root.exists():
        ext = ".exe" if os.name == "nt" else ""
        for p in compositor_root.glob(f"compositor-*/ffmpeg{ext}"):
            if p.exists():
                return str(p)
    for p in FFMPEG_CANDIDATES:
        if p.exists():
            return str(p)
    return "ffmpeg"


def find_video_folder(arg: str) -> Path:
    content = ROOT_DIR / "content"
    direct = content / arg
    if direct.exists() and (direct / "timings.json").exists():
        return direct
    for d in sorted(content.iterdir()):
        tj = d / "timings.json"
        if tj.exists():
            data = json.loads(tj.read_text(encoding="utf-8"))
            if data.get("videoId") == arg or d.name == arg:
                return d
    raise FileNotFoundError(f"Could not resolve content folder for '{arg}'")


def _paeth(a: int, b: int, c: int) -> int:
    p = a + b - c
    pa = abs(p - a)
    pb = abs(p - b)
    pc = abs(p - c)
    if pa <= pb and pa <= pc:
        return a
    if pb <= pc:
        return b
    return c


def _decode_png_rgb_or_gray(png_bytes: bytes) -> tuple[int, int, bytes]:
    pos = 8
    w = h = 0
    bpp = 3
    idat_parts: list[bytes] = []
    n = len(png_bytes)
    while pos + 8 <= n:
        length, ctype = struct.unpack(">I4s", png_bytes[pos : pos + 8])
        data_start = pos + 8
        data_end = data_start + length
        chunk_data = png_bytes[data_start:data_end]
        if ctype == b"IHDR":
            w, h, bit_depth, color_type, _c, _f, _i = struct.unpack(">IIBBBBB", chunk_data)
            if bit_depth != 8:
                raise ValueError(f"Unsupported PNG bit depth {bit_depth}")
            bpp = 1 if color_type == 0 else 3 if color_type == 2 else 4
        elif ctype == b"IDAT":
            idat_parts.append(chunk_data)
        elif ctype == b"IEND":
            break
        pos = data_end + 4

    raw = zlib.decompress(b"".join(idat_parts))
    stride = w * bpp
    out = bytearray(h * stride)
    in_pos = 0
    for y in range(h):
        ftype = raw[in_pos]
        in_pos += 1
        row_out = y * stride
        prev_out = (y - 1) * stride
        for i in range(stride):
            val = raw[in_pos + i]
            left = out[row_out + i - bpp] if i >= bpp else 0
            up = out[prev_out + i] if y > 0 else 0
            up_left = out[prev_out + i - bpp] if (y > 0 and i >= bpp) else 0
            if ftype == 0:
                recon = val
            elif ftype == 1:
                recon = (val + left) & 0xFF
            elif ftype == 2:
                recon = (val + up) & 0xFF
            elif ftype == 3:
                recon = (val + ((left + up) >> 1)) & 0xFF
            elif ftype == 4:
                recon = (val + _paeth(left, up, up_left)) & 0xFF
            else:
                raise ValueError(f"Unsupported PNG filter {ftype}")
            out[row_out + i] = recon
        in_pos += stride
    return w, h, bytes(out)


def _iter_pngs(raw_stream: bytes):
    pos = 0
    n = len(raw_stream)
    while pos + 8 <= n:
        sig_idx = raw_stream.find(PNG_SIG, pos)
        if sig_idx < 0:
            break
        cur = sig_idx + 8
        end_pos = -1
        while cur + 12 <= n:
            length, ctype = struct.unpack(">I4s", raw_stream[cur : cur + 8])
            next_cur = cur + 12 + length
            if ctype == b"IEND":
                end_pos = next_cur
                break
            cur = next_cur
        if end_pos < 0 or end_pos > n:
            break
        yield raw_stream[sig_idx:end_pos]
        pos = end_pos


def compute_mean_abs_diffs(ffmpeg_bin: str, mp4_path: Path, width: int = 1920, height: int = 1080) -> list[float]:
    if height > width:
        vf = "crop=904:1340:44:205,scale=180:320,format=rgb24"
    else:
        vf = f"crop=1920:810:0:95,scale={SAMPLE_W}:{SAMPLE_H},format=rgb24"
    cmd = [
        ffmpeg_bin,
        "-hide_banner",
        "-loglevel",
        "error",
        "-i",
        str(mp4_path),
        "-vf",
        vf,
        "-r",
        str(int(SAMPLE_FPS)),
        "-f",
        "image2pipe",
        "-vcodec",
        "png",
        "-compression_level",
        "0",
        "-",
    ]
    res = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, check=False)
    if res.returncode != 0:
        err = res.stderr.decode("utf-8", errors="replace")
        raise RuntimeError(f"ffmpeg image2pipe png failed ({res.returncode}): {err}")

    diffs: list[float] = []
    prev: bytes | None = None
    for png_blob in _iter_pngs(res.stdout):
        _w, _h, rgb = _decode_png_rgb_or_gray(png_blob)
        if prev is not None:
            total = 0
            count = 0
            for i in range(0, len(rgb), 3):
                total += abs(rgb[i] - prev[i]) + abs(rgb[i + 1] - prev[i + 1]) + abs(rgb[i + 2] - prev[i + 2])
                count += 3
            diffs.append(total / max(1, count))
        prev = rgb
    return diffs


def _encode_png_rgb(w: int, h: int, rgb: bytes) -> bytes:
    def chunk(ctype: bytes, data: bytes) -> bytes:
        crc = zlib.crc32(ctype + data) & 0xFFFFFFFF
        return struct.pack(">I", len(data)) + ctype + data + struct.pack(">I", crc)

    raw_rows = bytearray()
    stride = w * 3
    for y in range(h):
        raw_rows.append(0)
        raw_rows.extend(rgb[y * stride : (y + 1) * stride])
    ihdr = struct.pack(">IIBBBBB", w, h, 8, 2, 0, 0, 0)
    idat = zlib.compress(bytes(raw_rows), 6)
    return PNG_SIG + chunk(b"IHDR", ihdr) + chunk(b"IDAT", idat) + chunk(b"IEND", b"")


def export_keyframes(
    ffmpeg_bin: str,
    mp4_path: Path,
    timings: dict,
    out_dir: Path,
) -> None:
    out_dir.mkdir(parents=True, exist_ok=True)
    is_portrait = int(timings.get("height", 1080)) > int(timings.get("width", 1920))
    tile_scale = "360:640" if is_portrait else "640:360"
    cursor_sec = 0.0
    for idx, scene in enumerate(timings["scenes"]):
        dur = float(scene["durationSec"])
        t25 = cursor_sec + dur * 0.25
        t55 = cursor_sec + dur * 0.55
        t85 = cursor_sec + dur * 0.85
        shot_pngs: list[Path] = []
        for tag, ts in [("25", t25), ("55", t55), ("85", t85)]:
            png = out_dir / f"{scene['id']}_{tag}.png"
            subprocess.run(
                [
                    ffmpeg_bin,
                    "-hide_banner",
                    "-loglevel",
                    "error",
                    "-y",
                    "-ss",
                    f"{ts:.3f}",
                    "-i",
                    str(mp4_path),
                    "-frames:v",
                    "1",
                    "-vf",
                    f"scale={tile_scale},format=rgb24",
                    str(png),
                ],
                check=True,
            )
            shot_pngs.append(png)
        panels = [_decode_png_rgb_or_gray(p.read_bytes()) for p in shot_pngs]
        pw, ph, _ = panels[0]
        total_w = pw * len(panels)
        stitched = bytearray(total_w * ph * 3)
        for y in range(ph):
            for p_idx, (w, _h, rgb) in enumerate(panels):
                src_off = y * w * 3
                dst_off = (y * total_w + p_idx * w) * 3
                stitched[dst_off : dst_off + w * 3] = rgb[src_off : src_off + w * 3]
        strip_path = out_dir / f"strip_{scene['id']}.png"
        strip_path.write_bytes(_encode_png_rgb(total_w, ph, bytes(stitched)))
        for p in shot_pngs:
            p.unlink(missing_ok=True)
        print(f"  [keyframes] {scene['id']} ({idx+1}/{len(timings['scenes'])}): {strip_path}")
        cursor_sec += dur


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--video", required=True)
    parser.add_argument("--keyframes-out", default="")
    parser.add_argument("--keyframes-only", action="store_true")
    parser.add_argument("--mp4", default="")
    args = parser.parse_args()

    ffmpeg_bin = find_ffmpeg()
    folder = find_video_folder(args.video)
    timings = json.loads((folder / "timings.json").read_text(encoding="utf-8"))
    video_id = timings["videoId"]
    mp4_path = Path(args.mp4) if args.mp4 else (ROOT_DIR / "out" / f"{video_id}.mp4")
    if not mp4_path.exists():
        raise FileNotFoundError(f"Missing rendered video: {mp4_path}")

    if args.keyframes_only:
        out_dir = Path(args.keyframes_out) if args.keyframes_out else (folder / ".keyframes")
        export_keyframes(ffmpeg_bin, mp4_path, timings, out_dir)
        return

    print(f"Analyzing motion on {mp4_path} ...")
    diffs = compute_mean_abs_diffs(
        ffmpeg_bin,
        mp4_path,
        width=int(timings.get("width", 1920)),
        height=int(timings.get("height", 1080)),
    )
    step_sec = 1.0 / SAMPLE_FPS

    cursor_sec = 0.0
    any_fail = False
    for scene in timings["scenes"]:
        dur = float(scene["durationSec"])
        start_idx = max(0, int(round(cursor_sec * SAMPLE_FPS)))
        end_idx = min(len(diffs), int(round((cursor_sec + dur) * SAMPLE_FPS)))
        seg = diffs[start_idx:end_idx]

        cur_static = 0
        max_static = 0
        active_cnt = 0
        for d in seg:
            if d < STATIC_DIFF_THRESHOLD:
                cur_static += 1
                max_static = max(max_static, cur_static)
            else:
                cur_static = 0
                active_cnt += 1

        max_static_sec = round(max_static * step_sec, 2)
        active_pct = round((active_cnt / max(1, len(seg))) * 100.0, 1)
        mean_diff = round(sum(seg) / max(1, len(seg)), 3)
        status = "PASS" if max_static_sec <= MAX_STATIC_SEC else "FAIL"
        if status == "FAIL":
            any_fail = True

        print(
            f"  [{status}] {scene['id']} ({dur:5.2f}s) | max_static={max_static_sec:4.2f}s "
            f"| active={active_pct:5.1f}% | mean_diff={mean_diff:5.3f} | {scene['title']}"
        )
        cursor_sec += dur

    if args.keyframes_out:
        print(f"Exporting keyframe contact strips -> {args.keyframes_out}")
        export_keyframes(ffmpeg_bin, mp4_path, timings, Path(args.keyframes_out))

    if any_fail:
        print(f"\nFAIL: At least one shot exceeded max_static <= {MAX_STATIC_SEC}s.", file=sys.stderr)
        sys.exit(1)
    print("\nALL SHOTS PASSED MOTION CHECK.")


if __name__ == "__main__":
    main()
