import React from "react";
import { SceneShell } from "../components/sketch/SceneShell";
import { CustomMotionPlayer } from "../films/CustomMotionPlayer";
import { CodeDiffScene } from "./CodeDiffScene";
import { ComparisonGridScene } from "./ComparisonGridScene";
import { GrainAndJoinScene } from "./GrainAndJoinScene";
import { OverviewRoadmapScene } from "./OverviewRoadmapScene";
import { PipelineFlowScene } from "./PipelineFlowScene";
import { SummaryQuizScene } from "./SummaryQuizScene";
import type {
  CodeDiffScenePayload,
  CompareGridScenePayload,
  CustomMotionScenePayload,
  GrainJoinScenePayload,
  OverviewScenePayload,
  PipelineScenePayload,
  RecapScenePayload,
  SceneTiming,
  Storyboard,
  StoryboardScene,
} from "../types/storyboard";

export const SceneRenderer: React.FC<{
  storyboard: Storyboard;
  scene: StoryboardScene;
  timing: SceneTiming;
  allSceneTimings?: SceneTiming[];
}> = ({ storyboard, scene, timing, allSceneTimings }) => {
  if (scene.kind === "custom_motion") {
    return (
      <CustomMotionPlayer
        storyboard={storyboard}
        scene={scene}
        timing={timing}
        allSceneTimings={allSceneTimings}
        payload={scene.payload as CustomMotionScenePayload}
      />
    );
  }

  const renderBody = () => {
    switch (scene.kind) {
      case "overview":
        return <OverviewRoadmapScene timing={timing} payload={scene.payload as OverviewScenePayload} />;
      case "pipeline":
        return <PipelineFlowScene timing={timing} payload={scene.payload as PipelineScenePayload} />;
      case "grain_join":
        return <GrainAndJoinScene timing={timing} payload={scene.payload as GrainJoinScenePayload} />;
      case "code_diff":
        return <CodeDiffScene timing={timing} payload={scene.payload as CodeDiffScenePayload} />;
      case "compare_grid":
        return <ComparisonGridScene timing={timing} payload={scene.payload as CompareGridScenePayload} />;
      case "recap":
        return <SummaryQuizScene timing={timing} payload={scene.payload as RecapScenePayload} />;
      default:
        return null;
    }
  };

  return (
    <SceneShell
      part={scene.part}
      stageIndex={scene.stageIndex}
      title={scene.title}
      underlineTone={scene.underlineTone ?? storyboard.stages[scene.stageIndex]?.tone ?? "blue"}
      stages={storyboard.stages}
      undercurrents={storyboard.undercurrents}
      rightBadge={storyboard.badge}
      watermark={storyboard.watermark ?? "DE Concept Studio"}
    >
      {renderBody()}
    </SceneShell>
  );
};
