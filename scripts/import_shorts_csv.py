"""Import 9:16 Data Engineering Shorts/Reels from a CSV backlog into content/<slug>/storyboard.json."""

from __future__ import annotations

import argparse
import csv
import json
import re
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent.parent
CONTENT_DIR = ROOT_DIR / "content"


def _slugify(val: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", val.lower()).strip("-") or "untitled-short"


def _row_to_storyboard(row: dict[str, str]) -> dict:
    slug = _slugify(row.get("slug") or row.get("title") or "short")
    title = row.get("title", slug)
    narration = row["narration"].strip()
    words = narration.split()
    first_word = words[0] if words else title
    mid_word = words[len(words) // 2] if words else first_word
    last_word = words[-1] if words else first_word

    return {
        "videoId": slug,
        "title": title,
        "format": "portrait",
        "voice": row.get("voice", "en-US-AndrewNeural") or "en-US-AndrewNeural",
        "rate": row.get("rate", "+10%") or "+10%",
        "fps": 30,
        "width": 1080,
        "height": 1920,
        "watermark": row.get("watermark", "DE Concept Studio") or "DE Concept Studio",
        "badge": row.get("topic_badge", "DATA ENGINEERING") or "DATA ENGINEERING",
        "stages": [{"label": title[:22], "tone": "blue"}],
        "scenes": [
            {
                "id": "scene00",
                "part": "SHORT 01",
                "stageIndex": 0,
                "title": title,
                "kind": row.get("template", "reel_myth_fix") or "reel_myth_fix",
                "topicBadge": row.get("topic_badge", "DATA ENGINEERING") or "DATA ENGINEERING",
                "hook": row.get("hook", title) or title,
                "cta": row.get("cta", "Save this for your next Data Engineering review!") or "Save this for your next Data Engineering review!",
                "underlineTone": "orange",
                "narration": narration,
                "cues": [
                    {"id": "bad", "match": row.get("cue_bad_match") or first_word},
                    {"id": "good", "match": row.get("cue_good_match") or mid_word},
                    {"id": "takeaway", "match": row.get("cue_rule_match") or last_word},
                ],
                "payload": {
                    "badTitle": row.get("bad_title", "Anti-Pattern"),
                    "badCode": [line for line in row.get("bad_code", "").splitlines()],
                    "badOutcome": row.get("bad_outcome", "Fails silently in production"),
                    "goodTitle": row.get("good_title", "Production Fix"),
                    "goodCode": [line for line in row.get("good_code", "").splitlines()],
                    "goodOutcome": row.get("good_outcome", "Accurate & deterministic"),
                    "takeaway": row.get("takeaway", "Always verify grain & predicates"),
                },
            }
        ],
    }


def main() -> None:
    parser = argparse.ArgumentParser(description="Create 9:16 storyboard.json stubs under content/<slug>/ from a CSV file.")
    parser.add_argument("--csv", required=True, help="CSV with columns: slug,title,topic_badge,hook,narration,bad_code,good_code,status")
    parser.add_argument("--status", default="ready", help="Only import rows whose status column matches (empty = import all).")
    args = parser.parse_args()

    created = 0
    with Path(args.csv).open("r", encoding="utf-8-sig", newline="") as fh:
        for row in csv.DictReader(fh):
            if args.status and row.get("status", "").strip().lower() != args.status.lower():
                continue
            spec = _row_to_storyboard(row)
            dest = CONTENT_DIR / spec["videoId"] / "storyboard.json"
            if dest.exists():
                continue
            dest.parent.mkdir(parents=True, exist_ok=True)
            dest.write_text(json.dumps(spec, indent=2), encoding="utf-8")
            created += 1
            print(f"Created {dest}")
    print(f"Imported {created} new 9:16 Short storyboard(s).")


if __name__ == "__main__":
    main()
