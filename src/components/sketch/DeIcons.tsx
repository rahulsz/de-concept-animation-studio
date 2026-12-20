import React from "react";
import {
  siApacheairflow,
  siApacheflink,
  siApachekafka,
  siApachespark,
  siDatabricks,
  siPostgresql,
  siPython,
  siSnowflake,
  siTrino,
  type SimpleIcon,
} from "simple-icons";
import {
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  Code2,
  Columns3,
  Database,
  Layers,
  ShieldCheck,
  Snowflake,
  Workflow,
} from "lucide-react";
import type { DeIconId } from "../../types/storyboard";

const SimpleSvg: React.FC<{ icon: SimpleIcon; size: number; color?: string }> = ({
  icon,
  size,
  color,
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={color || `#${icon.hex}`}>
    <path d={icon.path} />
  </svg>
);

export const DeIcon: React.FC<{ id?: DeIconId; size?: number }> = ({
  id = "pipeline",
  size = 34,
}) => {
  switch (id) {
    case "databricks":
      return <SimpleSvg icon={siDatabricks} size={size} />;
    case "spark":
      return <SimpleSvg icon={siApachespark} size={size} />;
    case "postgres":
      return <SimpleSvg icon={siPostgresql} size={size} />;
    case "python":
      return <SimpleSvg icon={siPython} size={size} />;
    case "airflow":
    case "aws-mwaa":
      return <SimpleSvg icon={siApacheairflow} size={size} color="#017cee" />;
    case "kafka":
      return <SimpleSvg icon={siApachekafka} size={size} color="#1e293b" />;
    case "flink":
      return <SimpleSvg icon={siApacheflink} size={size} color="#e6526f" />;
    case "snowflake":
      return <SimpleSvg icon={siSnowflake} size={size} color="#29b5e8" />;
    case "trino":
      return <SimpleSvg icon={siTrino} size={size} color="#dd00a1" />;
    case "iceberg":
      return <Snowflake size={size} color="#0284c7" strokeWidth={2.2} />;
    case "parquet":
      return <Columns3 size={size} color="#0f766e" strokeWidth={2.2} />;
    case "dbt":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <path d="M5 4L10 9V15L5 20V4Z" fill="#FF694B" />
          <path d="M19 4L14 9V15L19 20V4Z" fill="#FF694B" />
          <rect x="9" y="9" width="6" height="6" rx="1" fill="#0F172A" />
        </svg>
      );
    case "delta":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <path d="M12 3L21 19H3L12 3Z" fill="#00add4" stroke="#0f172a" strokeWidth="1.6" />
          <path d="M12 9L16 17H8L12 9Z" fill="#ffffff" />
        </svg>
      );
    case "aws-s3":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <ellipse cx="12" cy="6" rx="7.5" ry="3" fill="#34d399" stroke="#065f46" strokeWidth="1.6" />
          <path d="M4.5 6V18C4.5 19.66 7.86 21 12 21C16.14 21 19.5 19.66 19.5 18V6" stroke="#065f46" strokeWidth="1.6" fill="#6ee7b7" fillOpacity="0.6" />
          <ellipse cx="12" cy="6" rx="7.5" ry="3" fill="#34d399" stroke="#065f46" strokeWidth="1.6" />
        </svg>
      );
    case "aws-glue":
      return <Layers size={size} color="#ea580c" strokeWidth={2.2} />;
    case "aws-stepfunctions":
      return <Workflow size={size} color="#7c3aed" strokeWidth={2.2} />;
    case "powerbi":
      return <BarChart3 size={size} color="#d97706" strokeWidth={2.3} />;
    case "warehouse":
    case "database":
      return <Database size={size} color="#2563eb" strokeWidth={2.1} />;
    case "shield":
      return <ShieldCheck size={size} color="#059669" strokeWidth={2.2} />;
    case "code":
      return <Code2 size={size} color="#1e293b" strokeWidth={2.2} />;
    case "alert":
      return <AlertTriangle size={size} color="#dc2626" strokeWidth={2.2} />;
    case "check":
      return <CheckCircle2 size={size} color="#059669" strokeWidth={2.2} />;
    case "pipeline":
    default:
      return <Workflow size={size} color="#0d9488" strokeWidth={2.2} />;
  }
};
