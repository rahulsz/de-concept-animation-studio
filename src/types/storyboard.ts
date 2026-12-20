export type SketchTone =
  | "green"
  | "blue"
  | "orange"
  | "purple"
  | "red"
  | "yellow"
  | "teal"
  | "neutral";

import type { ExcalidrawGraphicData } from "../components/excalidraw/excalidrawTypes";

export type DeIconId =
  | "aws-s3"
  | "aws-s3-bucket"
  | "aws-glue"
  | "aws-stepfunctions"
  | "aws-mwaa"
  | "aws-lambda"
  | "aws-kinesis"
  | "aws-sqs"
  | "aws-sns"
  | "aws-dynamodb"
  | "aws-aurora"
  | "aws-eventbridge"
  | "aws-redshift"
  | "aws-athena"
  | "aws-emr"
  | "aws-lakeformation"
  | "aws-msk"
  | "databricks"
  | "unity-catalog"
  | "lakehouse"
  | "delta-sharing"
  | "lakeflow"
  | "genie"
  | "spark"
  | "delta"
  | "iceberg"
  | "parquet"
  | "avro"
  | "duckdb"
  | "polars"
  | "clickhouse"
  | "kafka"
  | "flink"
  | "snowflake"
  | "dbt"
  | "trino"
  | "presto"
  | "airflow"
  | "dagster"
  | "prefect"
  | "airbyte"
  | "hadoop"
  | "hive"
  | "elasticsearch"
  | "mongodb"
  | "redis"
  | "minio"
  | "datahub"
  | "mlflow"
  | "postgres"
  | "python"
  | "gcp"
  | "bigquery"
  | "gcp-storage"
  | "gcp-composer"
  | "gcp-dataflow"
  | "gcp-pubsub"
  | "fabric"
  | "onelake"
  | "azure-data-factory"
  | "powerbi"
  | "superset"
  | "metabase"
  | "looker"
  | "grafana"
  | "prometheus"
  | "docker"
  | "kubernetes"
  | "terraform"
  | "datavault-hub"
  | "datavault-link"
  | "datavault-sat"
  | "warehouse"
  | "database"
  | "pipeline"
  | "shield"
  | "code"
  | "alert"
  | "check";

export type DeIconVariant = "auto" | "excalidraw" | "brand";

export interface NarrationCue {
  id: string;
  match: string;
}

export interface OverviewStageCard {
  title: string;
  subtitle: string;
  icon?: DeIconId;
  iconVariant?: DeIconVariant;
  tone?: SketchTone;
  cueId?: string;
}

export interface OverviewScenePayload {
  banner: string;
  cards: OverviewStageCard[];
  metricsTitle?: string;
  metrics?: string[];
  prereqsTitle?: string;
  prereqs?: string[];
  footerFormula?: string;
}

export interface PipelineNode {
  title: string;
  subtitle: string;
  bullets?: string[];
  icon?: DeIconId;
  iconVariant?: DeIconVariant;
  tone?: SketchTone;
  cueId?: string;
}

export interface PipelineScenePayload {
  banner?: string;
  nodes: PipelineNode[];
  bottomCards?: Array<{
    title: string;
    body: string;
    tone?: SketchTone;
    cueId?: string;
  }>;
}

export interface TableBlockSpec {
  title: string;
  headers: string[];
  rows: string[][];
  tone?: SketchTone;
  note?: string;
  cueId?: string;
}

export interface GrainJoinScenePayload {
  leftTable: TableBlockSpec;
  rightTable: TableBlockSpec;
  badResult?: {
    title: string;
    body: string;
    formula?: string;
    cueId?: string;
  };
  goodResult: {
    title: string;
    body: string;
    formula?: string;
    rows?: string[][];
    headers?: string[];
    cueId?: string;
  };
}

export interface CodeBlockSpec {
  title: string;
  language: string;
  lines: string[];
  highlightLines?: number[];
  caption: string;
  cueId?: string;
}

export interface CodeDiffScenePayload {
  left: CodeBlockSpec;
  right: CodeBlockSpec;
  ruleTakeaway: string;
}

export interface CompareColumnSpec {
  title: string;
  badge?: string;
  icon?: DeIconId;
  iconVariant?: DeIconVariant;
  tone?: SketchTone;
  points: string[];
  footer?: string;
  cueId?: string;
}

export interface CompareGridScenePayload {
  subtitle?: string;
  iconVariant?: DeIconVariant;
  gridCols?: 2 | 3 | 4;
  columns: CompareColumnSpec[];
  footerBanner?: string;
}

export interface RecapScenePayload {
  rulesTitle: string;
  rules: Array<{ heading: string; detail: string; tone?: SketchTone }>;
  quizTitle: string;
  questions: Array<{ question: string; answer: string }>;
}

export interface CustomMotionScenePayload {
  shotKey: string;
  subtitleNote?: string;
}

export interface PortraitMythFixPayload {
  badTitle: string;
  badCode: string[];
  badOutcome: string;
  goodTitle: string;
  goodCode: string[];
  goodOutcome: string;
  takeaway: string;
}

export interface PortraitRowFlowPayload {
  tableATitle: string;
  tableARows: string[];
  tableBTitle: string;
  tableBRows: string[];
  ruleTitle: string;
  resultTitle: string;
  resultRows: string[];
  highlightRowTone?: SketchTone;
}

export interface PortraitCodeSpotPayload {
  filename: string;
  lines: string[];
  steps: Array<{
    cueId: string;
    label: string;
    highlightLines: number[];
    tone?: SketchTone;
  }>;
  outputLabel: string;
}

export interface PortraitThreeStepsPayload {
  steps: Array<{
    number: string;
    heading: string;
    detail: string;
    code?: string;
    cueId: string;
    tone?: SketchTone;
  }>;
}

export interface ExcalidrawIconStamp {
  id: DeIconId;
  variant?: DeIconVariant;
  label: string;
  sublabel?: string;
  /** X position inside normalized 1790x780 diagram space */
  x: number;
  /** Y position inside normalized 1790x780 diagram space */
  y: number;
  width?: number;
  height?: number;
  iconSize?: number;
  tone?: SketchTone;
  fillStyle?: "solid" | "hachure" | "cross-hatch" | "zigzag";
  cueId?: string;
}

export interface ExcalidrawCanvasScenePayload {
  subtitle?: string;
  diagram?: ExcalidrawGraphicData;
  animateDiagram?: boolean;
  iconStamps?: ExcalidrawIconStamp[];
  footerRule?: string;
}

export type SceneKind =
  | "overview"
  | "pipeline"
  | "grain_join"
  | "code_diff"
  | "compare_grid"
  | "recap"
  | "excalidraw_canvas"
  | "custom_motion"
  | "reel_myth_fix"
  | "reel_row_flow"
  | "reel_code_spot"
  | "reel_three_steps";

export interface StoryboardScene {
  id: string;
  part: string;
  stageIndex: number;
  title: string;
  kind: SceneKind;
  topicBadge?: string;
  hook?: string;
  cta?: string;
  underlineTone?: SketchTone;
  narration: string;
  cues: NarrationCue[];
  payload:
    | OverviewScenePayload
    | PipelineScenePayload
    | GrainJoinScenePayload
    | CodeDiffScenePayload
    | CompareGridScenePayload
    | RecapScenePayload
    | ExcalidrawCanvasScenePayload
    | CustomMotionScenePayload
    | PortraitMythFixPayload
    | PortraitRowFlowPayload
    | PortraitCodeSpotPayload
    | PortraitThreeStepsPayload;
}

export interface HeaderStageConfig {
  label: string;
  tone: SketchTone;
}

export interface CaptionWord {
  text: string;
  startFrame: number;
  endFrame: number;
}

export interface CaptionChunk {
  text: string;
  startFrame: number;
  endFrame: number;
  words: CaptionWord[];
}

export interface Storyboard {
  videoId: string;
  title: string;
  format?: "landscape" | "portrait";
  voice?: string;
  rate?: string;
  fps: number;
  width: number;
  height: number;
  watermark?: string;
  badge?: string;
  undercurrents?: string;
  bgmFile?: string;
  bgmVolume?: number;
  stages: HeaderStageConfig[];
  scenes: StoryboardScene[];
}

export interface WordTiming {
  text: string;
  startSec: number;
  endSec: number;
}

export interface SceneTiming {
  id: string;
  part: string;
  stageIndex: number;
  title: string;
  audioFile: string;
  speechDurationSec: number;
  durationSec: number;
  durationInFrames: number;
  cues: Record<string, number | undefined>;
  words: WordTiming[];
  captions?: CaptionChunk[];
}

export interface VideoTimings {
  videoId: string;
  title: string;
  fps: number;
  width: number;
  height: number;
  totalDurationSec: number;
  scenes: SceneTiming[];
}

export interface RegisteredVideo {
  storyboard: Storyboard;
  timings: VideoTimings;
}
