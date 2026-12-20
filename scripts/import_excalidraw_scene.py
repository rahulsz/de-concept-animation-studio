"""Convert any native .excalidraw diagram JSON into a normalized excalidraw_canvas scene payload."""

from __future__ import annotations

import argparse
import json
import math
from pathlib import Path
from typing import Any

KEEP_KEYS = {
    "id",
    "type",
    "x",
    "y",
    "width",
    "height",
    "angle",
    "strokeColor",
    "backgroundColor",
    "fillStyle",
    "strokeWidth",
    "strokeStyle",
    "roughness",
    "opacity",
    "roundness",
    "seed",
    "points",
    "polygon",
    "startArrowhead",
    "endArrowhead",
    "pressures",
    "simulatePressure",
    "text",
    "fontSize",
    "fontFamily",
    "textAlign",
    "verticalAlign",
    "fileId",
}


def _element_bounds(el: dict[str, Any]) -> tuple[float, float, float, float]:
    ex = float(el.get("x", 0))
    ey = float(el.get("y", 0))
    ew = float(el.get("width", 0))
    eh = float(el.get("height", 0))
    pad = max(4.0, float(el.get("strokeWidth", 1.5)) * 2.0)

    pts = el.get("points")
    if pts and el.get("type") in ("line", "arrow", "freedraw"):
        xs = [ex + float(p[0]) for p in pts]
        ys = [ey + float(p[1]) for p in pts]
        min_x, max_x = min(xs), max(xs)
        min_y, max_y = min(ys), max(ys)
    else:
        min_x, max_x = ex, ex + ew
        min_y, max_y = ey, ey + eh

    ang = float(el.get("angle", 0) or 0)
    if abs(ang) > 1e-4:
        cx = (min_x + max_x) / 2
        cy = (min_y + max_y) / 2
        c, s = abs(math.cos(ang)), abs(math.sin(ang))
        bw = (max_x - min_x) * c + (max_y - min_y) * s
        bh = (max_x - min_x) * s + (max_y - min_y) * c
        min_x, max_x = cx - bw / 2, cx + bw / 2
        min_y, max_y = cy - bh / 2, cy + bh / 2

    return min_x - pad, min_y - pad, max_x + pad, max_y + pad


def convert_excalidraw(raw_obj: dict[str, Any]) -> dict[str, Any]:
    raw_els = [e for e in raw_obj.get("elements", []) if not e.get("isDeleted")]
    by_id = {e["id"]: e for e in raw_els if e.get("id")}

    # Adjust bound text positioning inside container boxes when text x/y aren't centered yet
    for e in raw_els:
        if e.get("type") == "text" and e.get("containerId") in by_id:
            box = by_id[e["containerId"]]
            e.setdefault("textAlign", "center")
            e["x"] = box["x"] + 8
            e["width"] = max(20.0, float(box.get("width", 100)) - 16)
            lines = str(e.get("text", "")).splitlines() or [""]
            th = len(lines) * float(e.get("fontSize", 16)) * 1.25
            e["y"] = box["y"] + max(4.0, (float(box.get("height", th)) - th) / 2)

    bounds = [_element_bounds(e) for e in raw_els] or [(0.0, 0.0, 1200.0, 680.0)]
    min_x = min(b[0] for b in bounds)
    min_y = min(b[1] for b in bounds)
    max_x = max(b[2] for b in bounds)
    max_y = max(b[3] for b in bounds)

    norm_els: list[dict[str, Any]] = []
    for idx, e in enumerate(raw_els):
        out: dict[str, Any] = {k: e[k] for k in KEEP_KEYS if k in e and e[k] is not None}
        out["x"] = round(float(out.get("x", 0)) - min_x, 2)
        out["y"] = round(float(out.get("y", 0)) - min_y, 2)
        if "points" in out:
            out["points"] = [[round(float(p[0]), 2), round(float(p[1]), 2)] for p in out["points"]]
        if "seed" not in out:
            out["seed"] = 1000 + idx * 13
        norm_els.append(out)

    used_file_ids = {e["fileId"] for e in norm_els if e.get("fileId")}
    files_out = {
        fid: fobj
        for fid, fobj in (raw_obj.get("files") or {}).items()
        if fid in used_file_ids
    }

    payload: dict[str, Any] = {
        "width": round(max(100.0, max_x - min_x), 2),
        "height": round(max(100.0, max_y - min_y), 2),
        "elements": norm_els,
    }
    if files_out:
        payload["files"] = files_out
    return payload


def main() -> None:
    parser = argparse.ArgumentParser(description="Convert a .excalidraw file to an excalidraw_canvas storyboard scene JSON.")
    parser.add_argument("--input", required=True, help="Path to source .excalidraw file")
    parser.add_argument("--output", required=True, help="Path to output JSON file")
    args = parser.parse_args()

    raw = json.loads(Path(args.input).read_text(encoding="utf-8"))
    diagram = convert_excalidraw(raw)
    Path(args.output).parent.mkdir(parents=True, exist_ok=True)
    Path(args.output).write_text(json.dumps({"diagram": diagram}, indent=2), encoding="utf-8")
    print(f"Converted {len(diagram['elements'])} elements ({diagram['width']}x{diagram['height']}) -> {args.output}")


if __name__ == "__main__":
    main()
