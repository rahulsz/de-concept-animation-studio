import React from "react";
import { PortraitShell } from "../components/portrait/PortraitShell";
import { CustomMotionPlayer } from "../films/CustomMotionPlayer";
import { MotionHud } from "../motion/MotionHud";
import { CodeDiffScene } from "./CodeDiffScene";
import { ComparisonGridScene } from "./ComparisonGridScene";
import { ExcalidrawCanvasScene } from "./ExcalidrawCanvasScene";
import { GrainAndJoinScene } from "./GrainAndJoinScene";
import { OverviewRoadmapScene } from "./OverviewRoadmapScene";
import { PipelineFlowScene } from "./PipelineFlowScene";
import { SummaryQuizScene } from "./SummaryQuizScene";
import { CodeSpotReelScene } from "./reels/CodeSpotReelScene";
import { MythVsFixReelScene } from "./reels/MythVsFixReelScene";
import { RowFlowReelScene } from "./reels/RowFlowReelScene";
import { ThreeStepsReelScene } from "./reels/ThreeStepsReelScene";
import type {
  CodeDiffScenePayload,
  CompareGridScenePayload,
  CustomMotionScenePayload,
  ExcalidrawCanvasScenePayload,
  GrainJoinScenePayload,
  OverviewScenePayload,
  PipelineScenePayload,
  PortraitCodeSpotPayload,
  PortraitMythFixPayload,
  PortraitRowFlowPayload,
  PortraitThreeStepsPayload,
  RecapScenePayload,
  SceneTiming,
  Storyboard,
  StoryboardScene,
} from "../types/storyboard";

const REEL_KINDS = new Set([
  "reel_myth_fix",
  "reel_row_flow",
  "reel_code_spot",
  "reel_three_steps",
]);

export const SceneRenderer: React.FC<{
  storyboard: Storyboard;
  scene: StoryboardScene;
  timing: SceneTiming;
  allSceneTimings?: SceneTiming[];
  showSafeZones?: boolean;
}> = ({ storyboard, scene, timing, allSceneTimings, showSafeZones = false }) => {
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

  if (REEL_KINDS.has(scene.kind)) {
    const renderReelBody = () => {
      switch (scene.kind) {
        case "reel_myth_fix":
          return <MythVsFixReelScene timing={timing} payload={scene.payload as PortraitMythFixPayload} />;
        case "reel_row_flow":
          return <RowFlowReelScene timing={timing} payload={scene.payload as PortraitRowFlowPayload} />;
        case "reel_code_spot":
          return <CodeSpotReelScene timing={timing} payload={scene.payload as PortraitCodeSpotPayload} />;
        case "reel_three_steps":
          return <ThreeStepsReelScene timing={timing} payload={scene.payload as PortraitThreeStepsPayload} />;
        default:
          return null;
      }
    };

    return (
      <PortraitShell
        topicBadge={scene.topicBadge ?? storyboard.badge ?? "DATA ENGINEERING"}
        hook={scene.hook ?? scene.title}
        cta={scene.cta ?? "Save this Data Engineering breakdown!"}
        watermark={storyboard.watermark ?? "DE Concept Studio"}
        captions={timing.captions}
        words={timing.words}
        showSafeZones={showSafeZones}
      >
        {renderReelBody()}
      </PortraitShell>
    );
  }

  const renderMotionTemplate = () => {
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
      case "excalidraw_canvas":
        return <ExcalidrawCanvasScene timing={timing} payload={scene.payload as ExcalidrawCanvasScenePayload} />;
      case "recap":
        return <SummaryQuizScene timing={timing} payload={scene.payload as RecapScenePayload} />;
      default:
        return null;
    }
  };

  return (
    <div style={{ position: "relative", width: 1920, height: 1080, overflow: "hidden" }}>
      {renderMotionTemplate()}
      <MotionHud
        part={scene.part}
        shotTitle={scene.title}
        stageIndex={scene.stageIndex}
        stages={storyboard.stages}
        badge={storyboard.badge}
        timing={timing}
        allSceneTimings={allSceneTimings}
        underlineTone={scene.underlineTone ?? storyboard.stages[scene.stageIndex]?.tone ?? "blue"}
        watermark={storyboard.watermark ?? "DE Concept Studio"}
      />
    </div>
  );
};
