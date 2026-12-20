"""Fetch and normalize curated Data Engineering & Cloud icons from MIT excalidraw/excalidraw-libraries."""

from __future__ import annotations

import json
import math
import urllib.request
from pathlib import Path
from typing import Any

ROOT_DIR = Path(__file__).resolve().parent.parent
OUT_JSON = ROOT_DIR / "src" / "assets" / "excalidrawDeIcons.json"

LIB_BASE = "https://raw.githubusercontent.com/excalidraw/excalidraw-libraries/main/libraries"

# Map studio DeIconId -> (library_file, item_name, keep_text_labels)
ICON_SOURCES: dict[str, tuple[str, str, bool]] = {
    # Modern Data Platform (chuqbach/data-platform.excalidrawlib)
    "dbt": ("chuqbach/data-platform.excalidrawlib", "dbt", False),
    "delta": ("chuqbach/data-platform.excalidrawlib", "Delta Lake", False),
    "iceberg": ("chuqbach/data-platform.excalidrawlib", "Iceberg", False),
    "parquet": ("chuqbach/data-platform.excalidrawlib", "Parquet", False),
    "avro": ("chuqbach/data-platform.excalidrawlib", "Avro", False),
    "duckdb": ("chuqbach/data-platform.excalidrawlib", "DuckDB", False),
    "dagster": ("chuqbach/data-platform.excalidrawlib", "Dagster", False),
    "airbyte": ("chuqbach/data-platform.excalidrawlib", "Airbyte", False),
    "powerbi": ("chuqbach/data-platform.excalidrawlib", "PowerBI", False),
    "metabase": ("chuqbach/data-platform.excalidrawlib", "Metabase", False),
    "superset": ("chuqbach/data-platform.excalidrawlib", "Superset", False),
    "datahub": ("chuqbach/data-platform.excalidrawlib", "DataHub", False),
    "mlflow": ("chuqbach/data-platform.excalidrawlib", "MLflow", False),
    "kafka": ("chuqbach/data-platform.excalidrawlib", "Kafka", False),
    "spark": ("chuqbach/data-platform.excalidrawlib", "Spark", False),
    "airflow": ("chuqbach/data-platform.excalidrawlib", "Airflow", False),
    "trino": ("chuqbach/data-platform.excalidrawlib", "Trino", False),
    "hadoop": ("chuqbach/data-platform.excalidrawlib", "Hadoop", False),
    "hive": ("chuqbach/data-platform.excalidrawlib", "Hive", False),
    "elasticsearch": ("chuqbach/data-platform.excalidrawlib", "Elasticsearch", False),
    "minio": ("chuqbach/data-platform.excalidrawlib", "MinIO", False),
    "aws-s3-bucket": ("chuqbach/data-platform.excalidrawlib", "S3 Bucket", False),

    # AWS Serverless & Architecture (stojanovic + childishgirl)
    "aws-s3": ("stojanovic/aws-serverless-icons-v2.excalidrawlib", "S3", False),
    "aws-stepfunctions": ("stojanovic/aws-serverless-icons-v2.excalidrawlib", "StepFunctions", False),
    "aws-lambda": ("stojanovic/aws-serverless-icons-v2.excalidrawlib", "Lambda", False),
    "aws-kinesis": ("stojanovic/aws-serverless-icons-v2.excalidrawlib", "Kinesis", False),
    "aws-sqs": ("stojanovic/aws-serverless-icons-v2.excalidrawlib", "SQS", False),
    "aws-sns": ("stojanovic/aws-serverless-icons-v2.excalidrawlib", "SNS", False),
    "aws-dynamodb": ("stojanovic/aws-serverless-icons-v2.excalidrawlib", "DynamoDB", False),
    "aws-aurora": ("stojanovic/aws-serverless-icons-v2.excalidrawlib", "Aurora", False),
    "aws-eventbridge": ("stojanovic/aws-serverless-icons-v2.excalidrawlib", "EventBridge", False),
    "aws-glue": ("childishgirl/aws-architecture-icons.excalidrawlib", "Glue", False),
    "aws-redshift": ("childishgirl/aws-architecture-icons.excalidrawlib", "Redshift", False),
    "aws-athena": ("childishgirl/aws-architecture-icons.excalidrawlib", "Athena", False),
    "aws-emr": ("childishgirl/aws-architecture-icons.excalidrawlib", "EMR", False),
    "aws-lakeformation": ("childishgirl/aws-architecture-icons.excalidrawlib", "Lake Formation", False),
    "aws-msk": ("childishgirl/aws-architecture-icons.excalidrawlib", "Managed Streaming for Apache Kafka", False),

    # Databricks Platform (lukethorp/databricks-architecture-icons.excalidrawlib)
    "databricks": ("lukethorp/databricks-architecture-icons.excalidrawlib", "Databricks", False),
    "unity-catalog": ("lukethorp/databricks-architecture-icons.excalidrawlib", "Unity Catalog", False),
    "lakehouse": ("lukethorp/databricks-architecture-icons.excalidrawlib", "Lakehouse", False),
    "delta-sharing": ("lukethorp/databricks-architecture-icons.excalidrawlib", "Delta Sharing", False),
    "lakeflow": ("lukethorp/databricks-architecture-icons.excalidrawlib", "Lakeflow", False),
    "genie": ("lukethorp/databricks-architecture-icons.excalidrawlib", "Genie", False),

    # Google Cloud & Data Analytics (mguidoti/original-google-architecture-icons.excalidrawlib + clementbosc)
    "gcp": ("clementbosc/gcp-icons.excalidrawlib", "#0", False),
    "bigquery": ("mguidoti/original-google-architecture-icons.excalidrawlib", "BigQuery", False),
    "gcp-storage": ("mguidoti/original-google-architecture-icons.excalidrawlib", "Cloud Storage", False),
    "gcp-composer": ("mguidoti/original-google-architecture-icons.excalidrawlib", "Cloud Composer", False),
    "gcp-dataflow": ("mguidoti/original-google-architecture-icons.excalidrawlib", "Dataflow", False),
    "gcp-pubsub": ("mguidoti/original-google-architecture-icons.excalidrawlib", "Pub Sub", False),
    "snowflake": ("thijsdev/snowflake.excalidrawlib", "#7", False),

    # Microsoft Fabric & Data Vault
    "fabric": ("mwc360/microsoft-fabric-architecture-icons.excalidrawlib", "Fabric", False),
    "onelake": ("mwc360/microsoft-fabric-architecture-icons.excalidrawlib", "OneLake", False),
    "azure-data-factory": ("mwc360/microsoft-fabric-architecture-icons.excalidrawlib", "Data Factory", False),
    "datavault-hub": ("patrickcuba/data-vault.excalidrawlib", "hub", True),
    "datavault-link": ("patrickcuba/data-vault.excalidrawlib", "link", True),
    "datavault-sat": ("patrickcuba/data-vault.excalidrawlib", "satellite", True),
}

KEEP_KEYS = {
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
}


def _element_bounds(el: dict[str, Any]) -> tuple[float, float, float, float]:
    ex = float(el.get("x", 0))
    ey = float(el.get("y", 0))
    ew = float(el.get("width", 0))
    eh = float(el.get("height", 0))
    pad = max(2.0, float(el.get("strokeWidth", 1)) * 1.5)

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


def _normalize_elements(els: list[dict[str, Any]], keep_text: bool, strip_wide_backdrop: bool = False) -> dict[str, Any]:
    filtered = [
        e for e in els
        if not e.get("isDeleted") and (keep_text or e.get("type") != "text")
    ]
    if strip_wide_backdrop:
        filtered = [
            e for e in filtered
            if not (
                e.get("type") == "rectangle"
                and float(e.get("width", 0)) >= 140
                and str(e.get("backgroundColor", "")).lower() in ("#fff", "#ffffff", "white")
            )
        ]
    if not filtered:
        filtered = [e for e in els if not e.get("isDeleted")]

    bounds = [_element_bounds(e) for e in filtered]
    min_x = min(b[0] for b in bounds)
    min_y = min(b[1] for b in bounds)
    max_x = max(b[2] for b in bounds)
    max_y = max(b[3] for b in bounds)
    width = max(12.0, round(max_x - min_x, 2))
    height = max(12.0, round(max_y - min_y, 2))

    clean: list[dict[str, Any]] = []
    for idx, e in enumerate(filtered):
        item: dict[str, Any] = {}
        for k in KEEP_KEYS:
            if k in e and e[k] is not None:
                item[k] = e[k]
        item["x"] = round(float(item.get("x", 0)) - min_x, 2)
        item["y"] = round(float(item.get("y", 0)) - min_y, 2)
        if "width" in item:
            item["width"] = round(float(item["width"]), 2)
        if "height" in item:
            item["height"] = round(float(item["height"]), 2)
        if "points" in item:
            item["points"] = [[round(float(p[0]), 2), round(float(p[1]), 2)] for p in item["points"]]
        if "seed" not in item:
            item["seed"] = 100 + idx * 17
        clean.append(item)

    return {"width": width, "height": height, "elements": clean}


def main() -> None:
    cache: dict[str, dict[str, Any]] = {}
    out: dict[str, Any] = {}
    for icon_id, (lib_path, target_name, keep_text) in ICON_SOURCES.items():
        if lib_path not in cache:
            url = f"{LIB_BASE}/{lib_path}"
            print(f"Downloading {lib_path} ...", flush=True)
            raw = urllib.request.urlopen(url, timeout=30).read().decode("utf-8")
            cache[lib_path] = json.loads(raw)

        lib_obj = cache[lib_path]
        items = lib_obj.get("libraryItems") or lib_obj.get("library") or []
        matched = None
        if target_name.startswith("#"):
            idx = int(target_name[1:])
            raw_it = items[idx]
            matched = raw_it if isinstance(raw_it, dict) else {"elements": raw_it}
        else:
            for it in items:
                if isinstance(it, dict) and str(it.get("name", "")).strip().lower() == target_name.lower():
                    matched = it
                    break
        if matched is None:
            raise RuntimeError(f"Icon item '{target_name}' not found in '{lib_path}'")
        out[icon_id] = _normalize_elements(
            matched.get("elements", []),
            keep_text=keep_text,
            strip_wide_backdrop=("mguidoti/" in lib_path),
        )
        print(f"  + {icon_id:20s} <- {lib_path}::{target_name} ({len(out[icon_id]['elements'])} els, {out[icon_id]['width']}x{out[icon_id]['height']})")

    OUT_JSON.parent.mkdir(parents=True, exist_ok=True)
    OUT_JSON.write_text(json.dumps(out, separators=(",", ":")), encoding="utf-8")
    print(f"\nWrote {len(out)} normalized Excalidraw DE/Cloud icons -> {OUT_JSON} ({OUT_JSON.stat().st_size:,} bytes)")


if __name__ == "__main__":
    main()
