import React from "react";
import {
  siAirbyte,
  siApacheairflow,
  siApacheflink,
  siApachehadoop,
  siApachehive,
  siApachekafka,
  siApacheparquet,
  siApachespark,
  siApachesuperset,
  siClickhouse,
  siDatabricks,
  siDelta,
  siDocker,
  siDuckdb,
  siElasticsearch,
  siGooglebigquery,
  siGooglecloud,
  siGrafana,
  siKubernetes,
  siLooker,
  siMetabase,
  siMongodb,
  siPolars,
  siPostgresql,
  siPrefect,
  siPresto,
  siPrometheus,
  siPython,
  siRedis,
  siSnowflake,
  siTerraform,
  siTrino,
  type SimpleIcon,
} from "simple-icons";
import {
  AlertTriangle,
  CheckCircle2,
  Code2,
  Database,
  ShieldCheck,
  Workflow,
} from "lucide-react";
import rawExcalidrawIcons from "../../assets/excalidrawDeIcons.json";
import type { ExcalidrawGraphicData } from "../excalidraw/excalidrawTypes";
import { ExcalidrawGraphic } from "../excalidraw/ExcalidrawGraphic";
import type { DeIconId, DeIconVariant } from "../../types/storyboard";

const EXCALIDRAW_ICONS = rawExcalidrawIcons as unknown as Record<string, ExcalidrawGraphicData>;

const SimpleSvg: React.FC<{ icon: SimpleIcon; size: number; color?: string }> = ({
  icon,
  size,
  color,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill={color ?? (icon.hex === "000000" ? "#0F172A" : `#${icon.hex}`)}
    style={{ display: "block", flexShrink: 0 }}
  >
    <path d={icon.path} />
  </svg>
);

const SIMPLE_ICON_MAP: Partial<Record<DeIconId, { icon: SimpleIcon; color?: string }>> = {
  databricks: { icon: siDatabricks },
  spark: { icon: siApachespark },
  delta: { icon: siDelta, color: "#00ADD4" },
  parquet: { icon: siApacheparquet, color: "#0F766E" },
  duckdb: { icon: siDuckdb },
  polars: { icon: siPolars },
  clickhouse: { icon: siClickhouse, color: "#CA8A04" },
  kafka: { icon: siApachekafka, color: "#1E293B" },
  flink: { icon: siApacheflink, color: "#E6526F" },
  snowflake: { icon: siSnowflake, color: "#29B5E8" },
  trino: { icon: siTrino, color: "#DD00A1" },
  presto: { icon: siPresto },
  airflow: { icon: siApacheairflow, color: "#017CEE" },
  "aws-mwaa": { icon: siApacheairflow, color: "#017CEE" },
  prefect: { icon: siPrefect },
  airbyte: { icon: siAirbyte },
  hadoop: { icon: siApachehadoop },
  hive: { icon: siApachehive, color: "#CA8A04" },
  elasticsearch: { icon: siElasticsearch },
  mongodb: { icon: siMongodb },
  redis: { icon: siRedis },
  postgres: { icon: siPostgresql },
  python: { icon: siPython },
  gcp: { icon: siGooglecloud },
  bigquery: { icon: siGooglebigquery },
  superset: { icon: siApachesuperset },
  metabase: { icon: siMetabase },
  looker: { icon: siLooker },
  grafana: { icon: siGrafana },
  prometheus: { icon: siPrometheus },
  docker: { icon: siDocker },
  kubernetes: { icon: siKubernetes },
  terraform: { icon: siTerraform },
};

/**
 * Hand-drawn Excalidraw multi-color vector icons preferred in "auto" mode for
 * AWS, Databricks sub-products, Azure/Fabric, Iceberg, dbt, PowerBI, and Data Vault.
 */
const AUTO_PREFER_EXCALIDRAW = new Set<DeIconId>([
  "aws-s3",
  "aws-s3-bucket",
  "aws-glue",
  "aws-stepfunctions",
  "aws-lambda",
  "aws-kinesis",
  "aws-sqs",
  "aws-sns",
  "aws-dynamodb",
  "aws-aurora",
  "aws-eventbridge",
  "aws-redshift",
  "aws-athena",
  "aws-emr",
  "aws-lakeformation",
  "aws-msk",
  "unity-catalog",
  "lakehouse",
  "delta-sharing",
  "lakeflow",
  "genie",
  "delta",
  "dbt",
  "iceberg",
  "dagster",
  "powerbi",
  "gcp-storage",
  "gcp-composer",
  "gcp-dataflow",
  "gcp-pubsub",
  "fabric",
  "onelake",
  "azure-data-factory",
  "datavault-hub",
  "datavault-link",
  "datavault-sat",
  "avro",
  "minio",
  "datahub",
  "mlflow",
]);

export const DE_ICON_IDS: DeIconId[] = [
  "aws-s3",
  "aws-s3-bucket",
  "aws-glue",
  "aws-stepfunctions",
  "aws-mwaa",
  "aws-lambda",
  "aws-kinesis",
  "aws-sqs",
  "aws-sns",
  "aws-dynamodb",
  "aws-aurora",
  "aws-eventbridge",
  "aws-redshift",
  "aws-athena",
  "aws-emr",
  "aws-lakeformation",
  "aws-msk",
  "databricks",
  "unity-catalog",
  "lakehouse",
  "delta-sharing",
  "lakeflow",
  "genie",
  "spark",
  "delta",
  "iceberg",
  "parquet",
  "avro",
  "duckdb",
  "polars",
  "clickhouse",
  "kafka",
  "flink",
  "snowflake",
  "dbt",
  "trino",
  "presto",
  "airflow",
  "dagster",
  "prefect",
  "airbyte",
  "hadoop",
  "hive",
  "elasticsearch",
  "mongodb",
  "redis",
  "minio",
  "datahub",
  "mlflow",
  "postgres",
  "python",
  "gcp",
  "bigquery",
  "gcp-storage",
  "gcp-composer",
  "gcp-dataflow",
  "gcp-pubsub",
  "fabric",
  "onelake",
  "azure-data-factory",
  "powerbi",
  "superset",
  "metabase",
  "looker",
  "grafana",
  "prometheus",
  "docker",
  "kubernetes",
  "terraform",
  "datavault-hub",
  "datavault-link",
  "datavault-sat",
  "warehouse",
  "database",
  "pipeline",
  "shield",
  "code",
  "alert",
  "check",
];

export const DeIcon: React.FC<{
  id?: DeIconId;
  size?: number;
  variant?: DeIconVariant;
  animate?: boolean;
  startFrame?: number;
}> = ({
  id = "pipeline",
  size = 34,
  variant = "auto",
  animate = false,
  startFrame = 0,
}) => {
  const excalData = EXCALIDRAW_ICONS[id];
  const simpleSpec = SIMPLE_ICON_MAP[id];

  if (variant === "excalidraw" && excalData) {
    return (
      <ExcalidrawGraphic
        data={excalData}
        width={size}
        height={size}
        animate={animate}
        startFrame={startFrame}
        durationFrames={20}
      />
    );
  }

  if (variant === "brand" && simpleSpec) {
    return <SimpleSvg icon={simpleSpec.icon} size={size} color={simpleSpec.color} />;
  }

  if (variant === "auto") {
    if (AUTO_PREFER_EXCALIDRAW.has(id) && excalData) {
      return (
        <ExcalidrawGraphic
          data={excalData}
          width={size}
          height={size}
          animate={animate}
          startFrame={startFrame}
          durationFrames={20}
        />
      );
    }
    if (simpleSpec) {
      return <SimpleSvg icon={simpleSpec.icon} size={size} color={simpleSpec.color} />;
    }
    if (excalData) {
      return (
        <ExcalidrawGraphic
          data={excalData}
          width={size}
          height={size}
          animate={animate}
          startFrame={startFrame}
          durationFrames={20}
        />
      );
    }
  } else if (excalData) {
    return (
      <ExcalidrawGraphic
        data={excalData}
        width={size}
        height={size}
        animate={animate}
        startFrame={startFrame}
        durationFrames={20}
      />
    );
  }

  switch (id) {
    case "warehouse":
    case "database":
      return <Database size={size} color="#2563EB" strokeWidth={2.1} />;
    case "shield":
      return <ShieldCheck size={size} color="#059669" strokeWidth={2.2} />;
    case "code":
      return <Code2 size={size} color="#1E293B" strokeWidth={2.2} />;
    case "alert":
      return <AlertTriangle size={size} color="#DC2626" strokeWidth={2.2} />;
    case "check":
      return <CheckCircle2 size={size} color="#059669" strokeWidth={2.2} />;
    case "pipeline":
    default:
      return <Workflow size={size} color="#0D9488" strokeWidth={2.2} />;
  }
};
