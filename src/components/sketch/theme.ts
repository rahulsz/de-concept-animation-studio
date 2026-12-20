import type { SceneTiming, SketchTone } from "../../types/storyboard";

export interface ToneColors {
  fill: string;
  stroke: string;
  text: string;
  badgeBg: string;
}

export const SKETCH_PALETTE: Record<SketchTone, ToneColors> = {
  green: { fill: "#d1fae5", stroke: "#059669", text: "#065f46", badgeBg: "#a7f3d0" },
  blue: { fill: "#dbeafe", stroke: "#2563eb", text: "#1e40af", badgeBg: "#bfdbfe" },
  orange: { fill: "#ffedd5", stroke: "#ea580c", text: "#9a3412", badgeBg: "#fed7aa" },
  purple: { fill: "#ede9fe", stroke: "#7c3aed", text: "#5b21b6", badgeBg: "#ddd6fe" },
  red: { fill: "#fee2e2", stroke: "#dc2626", text: "#991b1b", badgeBg: "#fecaca" },
  yellow: { fill: "#fef3c7", stroke: "#d97706", text: "#92400e", badgeBg: "#fde68a" },
  teal: { fill: "#ccfbf1", stroke: "#0d9488", text: "#115e59", badgeBg: "#99f6e4" },
  neutral: { fill: "#f8fafc", stroke: "#334155", text: "#0f172a", badgeBg: "#e2e8f0" },
};

export const FONT_HAND = '"Patrick Hand", "Architects Daughter", cursive, sans-serif';
export const FONT_TITLE = '"Architects Daughter", "Patrick Hand", cursive, sans-serif';
export const FONT_MONO = '"JetBrains Mono", monospace';

export const cueFrame = (
  scene: SceneTiming,
  cueId: string | undefined,
  fps: number,
  fallbackFrame = 0,
): number => {
  if (!cueId) return fallbackFrame;
  const sec = scene.cues[cueId];
  if (sec === undefined) return fallbackFrame;
  const cappedMax = Math.floor(scene.durationInFrames * 0.78);
  return Math.min(cappedMax, Math.max(0, Math.round(sec * fps)));
};
