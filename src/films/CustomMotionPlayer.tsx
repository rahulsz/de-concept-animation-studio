import React from "react";
import { useVideoConfig } from "remotion";
import { FONT_TITLE } from "../components/sketch/theme";
import { MotionHud } from "../motion/MotionHud";
import { makeShotContext } from "../motion/MotionPrimitives";
import type {
  CustomMotionScenePayload,
  SceneTiming,
  Storyboard,
  StoryboardScene,
} from "../types/storyboard";
import { renderDeConceptShot } from "./deConceptsShots";

export const CustomMotionPlayer: React.FC<{
  storyboard: Storyboard;
  scene: StoryboardScene;
  timing: SceneTiming;
  allSceneTimings?: SceneTiming[];
  payload: CustomMotionScenePayload;
}> = ({ storyboard, scene, timing, allSceneTimings, payload }) => {
  const { fps } = useVideoConfig();
  const ctx = makeShotContext(timing, fps);

  const shotNode = renderDeConceptShot(payload.shotKey, ctx);

  return (
    <div style={{ position: "relative", width: 1920, height: 1080, overflow: "hidden" }}>
      {shotNode ?? (
        <div style={{ padding: 64, fontFamily: FONT_TITLE, fontSize: 32 }}>
          Unknown shotKey: {payload.shotKey}. Register your custom shot in src/films/.
        </div>
      )}
      <MotionHud
        part={scene.part}
        shotTitle={scene.title}
        stageIndex={scene.stageIndex}
        stages={storyboard.stages}
        badge={storyboard.badge}
        timing={timing}
        allSceneTimings={allSceneTimings}
        underlineTone={scene.underlineTone}
        watermark={storyboard.watermark ?? "DE Concept Studio"}
      />
    </div>
  );
};
