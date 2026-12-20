# Data Engineering & Data Systems Visual Animation Taxonomy (40+ Concepts)

This catalog maps **every core Data Engineering and Data Architecture concept** to repeatable **visual motion metaphors** and reusable primitives inside `src/motion/MotionPrimitives.tsx`.

---

## Pillar 1: Data Modeling & Analytical Warehousing
| Concept | Visual Problem vs Fix Animation | Recommended Primitives |
| :--- | :--- | :--- |
| **OLTP (3NF) vs OLAP (Star)** | Small fast point-writes (`<20ms`) colliding with heavy column scans -> separate read/analytical paths | `StrokeBox`, `DrawPathArrow` + `bounceAtProgress`, `AnimatedMeterBar` |
| **Table Grain & `1:N` Fan-Out Trap** | Order Header joined to 4 Line Items triples/quadruples shipping revenue -> split into distinct grain facts | `MovingCard`, `AnimatedCounter`, `DrawCrossX`, `DrawCheckMark` |
| **Additive / Semi-Additive / Non-Additive** | 30 daily inventory snapshot bars inflating balance `30x` -> green laser sweep isolating `MAX(date_sk)` | Dynamic Flexbox Bars + Laser Sweep + `AnimatedCounter` |
| **Slowly Changing Dimensions (SCD 1 / 2 / 3)** | Price `$500 -> $540` triggers `SHA-256` mismatch -> `sk=101` flips `true -> false` (`FlipBadge3D`) + `sk=205` slides in | `FlipBadge3D`, `MovingCard`, historical lookup `DrawPathArrow`s |
| **Late-Arriving Dimensions (`sk = -1`)** | Fact row arrives before Dim master -> `INNER JOIN` drops output -> `LEFT JOIN` maps to `-1 Unknown` then heals | `DrawPathArrow` fork, `FlipBadge3D` (`-1` -> `312`), `AnimatedCounter` |
| **Kimball vs Data Vault 2.0 vs OBT** | Side-by-side query ergonomics, Hub/Link/Satellite auditability, and flat wide table scan trade-offs | `OverviewRoadmapScene` or `StrokeBox` comparison |

---

## Pillar 2: Storage Internals & Open Table Formats
| Concept | Visual Problem vs Fix Animation | Recommended Primitives |
| :--- | :--- | :--- |
| **Row Store vs Apache Parquet Columnar** | Horizontal scan reading unused columns vs vertical Row Groups, Column Chunks, Dictionary IDs & RLE runs | `ColumnarBlockLayout`, `AnimatedCounter` (`94% I/O Saved`) |
| **Predicate Pushdown & Footer Pruning** | Query inspects Parquet footer `min/max` stats first; cold Row Groups dim to `SKIP (0B)` | `ColumnarBlockLayout` (`pruneStartFrame`) |
| **Delta Lake (`_delta_log` OCC & Time Travel)** | Concurrent writers isolated by partition predicates writing sequential `.json` commits + checkpoints | `DrawPathArrow`, `DarkCodeEditor` commit log, `DrawCheckMark` |
| **Apache Iceberg Tree Architecture** | `Catalog -> Metadata.json -> Manifest List -> Manifest -> Data Files` hierarchical pruning vs linear scans | `StrokeBox` tree + `DrawPathArrow` with fast packet trace |
| **Deletion Vectors / Merge-on-Read (MoR)** | Small `DELETE` rewriting 1 GB Parquet vs `RoaringBitmap` sidecar vector masking dead rows asynchronously | `FlipBadge3D`, bitmap mask highlight |
| **Z-Order vs Liquid Clustering + `OPTIMIZE` / `VACUUM`** | 24 micro `4MB` small files morphing into 4 `128MB–1GB` compacted files clustered on hot filter keys | Grid transition + `AnimatedCounter` (`400 -> 4 files`) |
| **Snowflake Micro-Partitions** | Automatic `50–500MB` immutable micro-partitions pruned transparently via metadata bounds | `ColumnarBlockLayout` |

---

## Pillar 3: Data Ingestion, CDC & Schema Governance
| Concept | Visual Problem vs Fix Animation | Recommended Primitives |
| :--- | :--- | :--- |
| **OLTP Locks vs Read Replica + Parallel JDBC** | Single-connection `spark.read.jdbc` stalls writes -> async WAL Replica + `numPartitions=8` concurrent race | `CameraShake`, 8 `AnimatedMeterBar` partition lanes |
| **Incremental Watermarks & Overlap Windows** | Fixed cutoff drops late transactions -> sliding `-2h` watermark bracket catches boundary updates safely | Animated dashed bracket translate + `DrawCheckMark` |
| **API Cursor Pagination & `429` Backoff** | Third API page triggers `HTTP 429` bounce -> Step Functions backoff meter fills -> retry succeeds -> S3 `_SUCCESS` | `bounceAtProgress`, `AnimatedMeterBar`, `FlipBadge3D` |
| **`O(N)` Directory Listing vs `S3 -> SNS -> SQS`** | Re-listing `5M+` historical keys (`42s` wasted) vs `PutObject` SQS event notification (`1.2s`) | `AnimatedMeterBar`, `DrawCrossX`, `DrawPathArrow` |
| **Schema Evolution (`rescue`) vs Strict Silver** | String `"FIFTY"` crashes naive batch -> Auto Loader routes valid rows forward & isolates bad field in `_rescued_data` | `MovingCard`, `DrawPathArrow` fork, quarantine `StrokeBox` |

---

## Pillar 4: Real-Time Streaming & Event-Time Semantics
| Concept | Visual Problem vs Fix Animation | Recommended Primitives |
| :--- | :--- | :--- |
| **Kafka Partitions, Offsets & Consumer Groups** | Events appended with ascending offsets (`#10, #11, #12`) across parallel lanes + Consumer Lag indicator | `PartitionLaneStream` |
| **Event Time vs Processing Time & Watermarks** | Out-of-order red event arriving behind moving `Watermark(T)` line triggers grace-period update vs drop | `PartitionLaneStream` (`isLate: true`, `watermarkFrame`) |
| **Tumbling vs Sliding vs Session Windows** | Fixed adjacent buckets vs overlapping hop windows vs elastic gap-based activity bursts | `StrokeBox` trio + `MovingCard` window brackets |
| **Micro-Batch Streaming (`availableNow=True` + RocksDB)** | Continuous cluster idle burn vs stateful RocksDB checkpoint consuming pending files & shutting down | `AnimatedCounter`, `StrokeBox` |

---

## Pillar 5: Distributed Compute & Query Optimization (Spark / SQL)
| Concept | Visual Problem vs Fix Animation | Recommended Primitives |
| :--- | :--- | :--- |
| **Narrow vs Wide Transformations (Shuffle)** | Stage boundary writing local shuffle buckets & cross-cluster all-to-all fetch vs pipelined narrow map | `DrawPathArrow` mesh vs clean parallel lanes |
| **Data Skew & Key Salting** | Partition 0 hits `98%` OOM while workers 1–5 idle -> append random salt `USA_0..K` + two-phase agg | `AnimatedMeterBar` worker race, `AnimatedCounter` |
| **Broadcast Hash Join vs Sort-Merge Join** | Shuffling 500M fact rows vs broadcasting 5MB dim table to every executor (`0` fact shuffle) | `DrawPathArrow` packet broadcast, `AnimatedCounter` |
| **Adaptive Query Execution (AQE)** | Spark dynamically coalescing tiny partitions & splitting skewed join partitions at runtime | `AnimatedMeterBar` live rebalance |
| **SQL Window Functions & Tie-Breaking** | `ROW_NUMBER() OVER (PARTITION BY id ORDER BY updated_at DESC, _ingest DESC)` deterministic winner | `MovingCard` strike + collapse + `DarkCodeEditor` |

---

## Pillar 6: Transformations, `dbt` & Analytics Engineering
| Concept | Visual Problem vs Fix Animation | Recommended Primitives |
| :--- | :--- | :--- |
| **Medallion Architecture (`Bronze -> Silver -> Gold`)** | Raw append-only immutable tier -> Conformed/deduped/DQ-checked Silver -> Dimensional Gold Marts | `CameraRig` pan across connected layer boxes |
| **`dbt` Incremental Strategies (`append` vs `merge` vs `delete+insert`)** | Full `table` rebuild scanning billions of rows vs `is_incremental()` 3-day lookback merge | `DarkCodeEditor` + `AnimatedCounter` cost/runtime delta |
| **`dbt` Snapshots** | Mutable ERP rows transformed into historical `dbt_valid_from` / `dbt_valid_to` ranges | `FlipBadge3D`, `MovingCard` |
| **Delta `MERGE INTO` Guards** | Timestamp guard against out-of-order updates, null-safe `<=>` keys, partition pruning, and soft deletes (`is_deleted`) | `DrawPathArrow` bounce, `FlipBadge3D` (`false -> true`) |

---

## Pillar 7: Orchestration, Reliability & DataOps
| Concept | Visual Problem vs Fix Animation | Recommended Primitives |
| :--- | :--- | :--- |
| **Orchestrator Split (Airflow DAG vs Step Functions)** | Serverless state machine owns extraction/retries while Airflow DAG owns cross-stage lineage & BI refresh | `DrawPathArrow` request/callback loop |
| **Spot Worker Preemption & Idempotent Retry** | Stage 5 preempted mid-run -> On-Demand driver survives -> Stage 5 retries cleanly with zero upstream duplicates | `TimelineGanttLanes` (`failAt` + `retryStart`) |
| **Atomic Staging (`_staging -> _SUCCESS`)** | Partial readers reading half-written Parquet -> write temporary `_staging/` then commit `_SUCCESS` atomically | `FlipBadge3D` (`_staging` -> `_SUCCESS`) |

---

## Pillar 8: Data Quality, Governance & Serving
| Concept | Visual Problem vs Fix Animation | Recommended Primitives |
| :--- | :--- | :--- |
| **6-Pillar Data Quality Matrix** | `Completeness`, `Uniqueness`, `Validity`, `Referential Integrity`, `Timeliness`, `Reconciliation` | `MatrixCheckGrid` + sequential pop-in |
| **Reconciliation Circuit Breaker** | `Bronze_valid == Silver_merged + Quarantine`; variance variance halts BI REST refresh rather than serving bad KPIs | `DrawCrossX`, `FlipBadge3D`, `DialGauge` |
| **Metric Layer / BI KPIs (`1 - WAPE`, `OTD %`, `DOH`)** | Gold facts cleanly feeding executive gauges and semantic metrics | `DialGauge`, `AnimatedCounter` |
