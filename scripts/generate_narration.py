"""Generate narrated MP3 voiceovers (concurrently) + word/cue timings from storyboard.json."""

from __future__ import annotations

import argparse
import asyncio
import hashlib
import json
import re
from pathlib import Path
from typing import Any

import edge_tts

ROOT_DIR = Path(__file__).resolve().parent.parent
CONTENT_DIR = ROOT_DIR / "content"
PAD_AFTER_SEC = 0.45

_BITRATES_V1_L3 = [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320, 0]
_BITRATES_V2_L3 = [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160, 0]
_SAMPLERATES = {
    3: [44100, 48000, 32000],
    2: [22050, 24000, 16000],
    0: [11025, 12000, 8000],
}


def _mp3_duration_seconds(data: bytes) -> float:
    pos = 0
    total_sec = 0.0
    n = len(data)
    if data[:3] == b"ID3" and n >= 10:
        tag_size = (
            ((data[6] & 0x7F) << 21)
            | ((data[7] & 0x7F) << 14)
            | ((data[8] & 0x7F) << 7)
            | (data[9] & 0x7F)
        )
        pos = 10 + tag_size
    while pos + 4 <= n:
        if data[pos] != 0xFF or (data[pos + 1] & 0xE0) != 0xE0:
            pos += 1
            continue
        b1, b2 = data[pos + 1], data[pos + 2]
        version_id = (b1 >> 3) & 0x03
        layer = (b1 >> 1) & 0x03
        br_idx = (b2 >> 4) & 0x0F
        sr_idx = (b2 >> 2) & 0x03
        padding = (b2 >> 1) & 0x01
        if version_id == 1 or layer != 1 or br_idx in (0, 15) or sr_idx == 3:
            pos += 1
            continue
        sample_rate = _SAMPLERATES[version_id][sr_idx]
        if version_id == 3:
            bitrate = _BITRATES_V1_L3[br_idx] * 1000
            samples_per_frame = 1152
        else:
            bitrate = _BITRATES_V2_L3[br_idx] * 1000
            samples_per_frame = 576
        frame_len = int((samples_per_frame // 8) * bitrate / sample_rate) + padding
        if frame_len <= 0 or pos + frame_len > n:
            break
        total_sec += samples_per_frame / sample_rate
        pos += frame_len
    return total_sec


def _normalize(text: str) -> str:
    return re.sub(r"[^a-z0-9\s]", "", text.lower()).strip()


def _split_chunks(text: str, max_chars: int = 380) -> list[str]:
    cleaned = text.replace("\u2014", ", ").replace("\u2013", "-").strip()
    sentences = [s.strip() for s in re.split(r"(?<=[.!?])\s+", cleaned) if s.strip()]
    chunks: list[str] = []
    current = ""
    for sent in sentences:
        if current and len(current) + len(sent) + 1 > max_chars:
            chunks.append(current)
            current = sent
        else:
            current = f"{current} {sent}".strip() if current else sent
    if current:
        chunks.append(current)
    return chunks


def _find_cue_time(words: list[dict[str, Any]], phrase: str, fallback_sec: float) -> float:
    target_tokens = _normalize(phrase).split()
    if not target_tokens or not words:
        return fallback_sec
    norm_words = [_normalize(w["text"]) for w in words]
    n = len(target_tokens)
    for idx in range(len(norm_words) - n + 1):
        if norm_words[idx : idx + n] == target_tokens:
            return round(float(words[idx]["startSec"]), 3)
    first = target_tokens[0]
    for w in words:
        if _normalize(w["text"]) == first:
            return round(float(w["startSec"]), 3)
    return fallback_sec


async def _synthesize_chunk(
    sem: asyncio.Semaphore, text: str, voice: str, rate: str
) -> tuple[bytes, list[dict[str, Any]], float]:
    async with sem:
        for attempt in range(3):
            try:
                communicate = edge_tts.Communicate(text=text, voice=voice, rate=rate, boundary="WordBoundary")
                audio_parts: list[bytes] = []
                chunk_words: list[dict[str, Any]] = []
                max_end = 0.0

                async def _collect() -> None:
                    nonlocal max_end
                    async for msg in communicate.stream():
                        mtype = msg.get("type")
                        if mtype == "audio":
                            audio_parts.append(msg["data"])
                        elif mtype == "WordBoundary":
                            s = int(msg["offset"]) / 10_000_000.0
                            e = (int(msg["offset"]) + int(msg["duration"])) / 10_000_000.0
                            max_end = max(max_end, e)
                            chunk_words.append({"text": msg["text"], "startSec": s, "endSec": e})

                await asyncio.wait_for(_collect(), timeout=30.0)
                audio_bytes = b"".join(audio_parts)
                dur = _mp3_duration_seconds(audio_bytes) or max_end
                return audio_bytes, chunk_words, dur
            except Exception as exc:
                if attempt == 2:
                    raise exc
                await asyncio.sleep(1.2 * (attempt + 1))
        raise RuntimeError("Unreachable")


async def synthesize_scene(
    sem: asyncio.Semaphore,
    scene: dict[str, Any],
    video_id: str,
    audio_dir: Path,
    public_audio_dir: Path,
    existing: dict[str, Any] | None,
    voice: str,
    rate: str,
    fps: int,
    force: bool,
) -> dict[str, Any]:
    narration_hash = hashlib.sha256(
        json.dumps({"n": scene["narration"], "cues": scene.get("cues", []), "voice": voice, "rate": rate}, sort_keys=True).encode()
    ).hexdigest()[:16]

    audio_path = audio_dir / f"{scene['id']}.mp3"
    pub_audio_path = public_audio_dir / f"{scene['id']}.mp3"

    if (
        not force
        and existing
        and existing.get("narrationHash") == narration_hash
        and audio_path.exists()
    ):
        public_audio_dir.mkdir(parents=True, exist_ok=True)
        if not pub_audio_path.exists() or pub_audio_path.read_bytes() != audio_path.read_bytes():
            pub_audio_path.write_bytes(audio_path.read_bytes())
        print(f"  [cache hit] {scene['id']} ({existing['durationSec']}s)", flush=True)
        return existing

    audio_dir.mkdir(parents=True, exist_ok=True)
    public_audio_dir.mkdir(parents=True, exist_ok=True)

    chunks = _split_chunks(scene["narration"])
    chunk_results = await asyncio.gather(
        *[_synthesize_chunk(sem, c, voice=voice, rate=rate) for c in chunks]
    )

    combined = bytearray()
    all_words: list[dict[str, Any]] = []
    elapsed = 0.0
    for audio_bytes, c_words, c_dur in chunk_results:
        combined.extend(audio_bytes)
        for w in c_words:
            all_words.append(
                {
                    "text": w["text"],
                    "startSec": round(elapsed + w["startSec"], 3),
                    "endSec": round(elapsed + w["endSec"], 3),
                }
            )
        elapsed += c_dur

    raw_bytes = bytes(combined)
    audio_path.write_bytes(raw_bytes)
    pub_audio_path.write_bytes(raw_bytes)

    speech_sec = round(_mp3_duration_seconds(raw_bytes) or elapsed, 3)
    total_sec = round(speech_sec + PAD_AFTER_SEC, 3)
    total_frames = max(1, int(round(total_sec * fps)))

    cue_times: dict[str, float] = {}
    cues = scene.get("cues", [])
    for idx, cue in enumerate(cues):
        fallback = round((idx / max(len(cues), 1)) * speech_sec, 3)
        cue_times[cue["id"]] = _find_cue_time(all_words, cue["match"], fallback)

    print(f"  [synthesized] {scene['id']}: {total_sec}s ({total_frames} frames)", flush=True)
    return {
        "id": scene["id"],
        "part": scene["part"],
        "stageIndex": scene["stageIndex"],
        "title": scene["title"],
        "audioFile": f"audio/{video_id}/{scene['id']}.mp3",
        "narrationHash": narration_hash,
        "speechDurationSec": speech_sec,
        "durationSec": total_sec,
        "durationInFrames": total_frames,
        "cues": cue_times,
        "words": all_words,
    }


async def generate_for_video(video_folder: str, concurrency: int = 4, force: bool = False) -> Path:
    vdir = CONTENT_DIR / video_folder
    sb = json.loads((vdir / "storyboard.json").read_text(encoding="utf-8"))
    video_id = sb["videoId"]
    voice = sb.get("voice") or "en-US-AndrewNeural"
    rate = sb.get("rate") or "+4%"
    fps = int(sb.get("fps", 30))

    timings_path = vdir / "timings.json"
    existing_by_id: dict[str, dict[str, Any]] = {}
    if timings_path.exists():
        old = json.loads(timings_path.read_text(encoding="utf-8"))
        for item in old.get("scenes", []):
            existing_by_id[item["id"]] = item

    audio_dir = vdir / "audio"
    pub_audio_dir = ROOT_DIR / "public" / "audio" / video_id
    sem = asyncio.Semaphore(concurrency)

    results = await asyncio.gather(
        *[
            synthesize_scene(
                sem=sem,
                scene=sc,
                video_id=video_id,
                audio_dir=audio_dir,
                public_audio_dir=pub_audio_dir,
                existing=existing_by_id.get(sc["id"]),
                voice=voice,
                rate=rate,
                fps=fps,
                force=force,
            )
            for sc in sb["scenes"]
        ]
    )

    total_sec = round(sum(r["durationSec"] for r in results), 3)
    output = {
        "videoId": video_id,
        "title": sb["title"],
        "fps": fps,
        "width": int(sb.get("width", 1920)),
        "height": int(sb.get("height", 1080)),
        "totalDurationSec": total_sec,
        "scenes": list(results),
    }
    timings_path.write_text(json.dumps(output, indent=2), encoding="utf-8")
    print(f"Narration ready [{video_id}]: {total_sec}s -> {timings_path}")
    return timings_path


def main() -> None:
    parser = argparse.ArgumentParser(description="Concurrent Edge-TTS synthesizer with scene narration caching.")
    parser.add_argument("--video", required=True, help="Folder under content/ (e.g. 01-manufacturing-lakehouse-aws)")
    parser.add_argument("--concurrency", type=int, default=4)
    parser.add_argument("--force", action="store_true")
    args = parser.parse_args()
    asyncio.run(generate_for_video(args.video, concurrency=args.concurrency, force=args.force))


if __name__ == "__main__":
    main()
