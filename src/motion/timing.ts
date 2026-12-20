import type { SceneTiming } from "../types/storyboard";

export interface ShotContext {
  timing: SceneTiming;
  fps: number;
  dur: number;
  c: (cueId: string, fallbackFrac: number) => number;
}

export function makeShotContext(timing: SceneTiming, fps: number): ShotContext {
  const dur = Math.max(30, timing.durationInFrames);
  const c = (cueId: string, fallbackFrac: number) => {
    const sec = timing.cues[cueId];
    if (typeof sec === "number" && !Number.isNaN(sec)) {
      return Math.max(0, Math.min(dur - 8, Math.round(sec * fps)));
    }
    return Math.round(dur * fallbackFrac);
  };
  return { timing, fps, dur, c };
}
