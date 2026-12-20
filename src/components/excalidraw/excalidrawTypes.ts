export type ExcalidrawFillStyle = "hachure" | "cross-hatch" | "zigzag" | "dots" | "solid";

export interface ExcalidrawElementSpec {
  id?: string;
  type: "rectangle" | "diamond" | "ellipse" | "line" | "arrow" | "freedraw" | "text" | "image";
  x: number;
  y: number;
  width?: number;
  height?: number;
  angle?: number;
  strokeColor?: string;
  backgroundColor?: string;
  fillStyle?: ExcalidrawFillStyle | string;
  strokeWidth?: number;
  strokeStyle?: "solid" | "dashed" | "dotted" | string;
  roughness?: number;
  opacity?: number;
  roundness?: { type: number; value?: number } | null;
  seed?: number;
  points?: Array<[number, number]>;
  polygon?: boolean;
  startArrowhead?: string | null;
  endArrowhead?: string | null;
  pressures?: number[];
  simulatePressure?: boolean;
  text?: string;
  fontSize?: number;
  fontFamily?: number;
  textAlign?: "left" | "center" | "right" | string;
  verticalAlign?: "top" | "middle" | "bottom" | string;
  fileId?: string;
}

export interface ExcalidrawFileAsset {
  mimeType?: string;
  dataURL: string;
}

export interface ExcalidrawGraphicData {
  width: number;
  height: number;
  elements: ExcalidrawElementSpec[];
  files?: Record<string, ExcalidrawFileAsset>;
}
