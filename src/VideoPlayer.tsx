import React from "react";
import { type CalculateMetadataFunction, Series, staticFile } from "remotion";
import { Audio } from "@remotion/media";
import { SceneRenderer } from "./templates/SceneRenderer";
import { VIDEO_REGISTRY } from "./videoRegistry";

export type DeVideoProps = {
  videoId: string;
  showSafeZones?: boolean;
  [key: string]: unknown;
};

export type DeSceneProps = {
  videoId: string;
  sceneId: string;
  showSafeZones?: boolean;
  [key: string]: unknown;
};

export const getRegisteredVideo = (videoId: string) => {
  const entry = VIDEO_REGISTRY[videoId] ?? Object.values(VIDEO_REGISTRY)[0];
  if (!entry) {
    throw new Error(`No videos found in VIDEO_REGISTRY (requested '${videoId}'). Run python scripts/build_registry.py.`);
  }
  return entry;
};

export const calculateVideoMetadata: CalculateMetadataFunction<DeVideoProps> = ({ props }) => {
  const { timings } = getRegisteredVideo(props.videoId);
  const durationInFrames = Math.max(
    1,
    timings.scenes.reduce((acc, s) => acc + s.durationInFrames, 0),
  );
  return {
    durationInFrames,
    fps: timings.fps,
    width: timings.width,
    height: timings.height,
  };
};

export const calculateSingleSceneMetadata: CalculateMetadataFunction<DeSceneProps> = ({ props }) => {
  const { timings } = getRegisteredVideo(props.videoId);
  const sceneTiming = timings.scenes.find((s) => s.id === props.sceneId) ?? timings.scenes[0];
  return {
    durationInFrames: Math.max(1, sceneTiming.durationInFrames),
    fps: timings.fps,
    width: timings.width,
    height: timings.height,
  };
};

export const DeExplainerVideo: React.FC<DeVideoProps> = ({ videoId, showSafeZones = false }) => {
  const { storyboard, timings } = getRegisteredVideo(videoId);
  return (
    <Series>
      {timings.scenes.map((sceneTiming, idx) => {
        const scene = storyboard.scenes[idx];
        return (
          <Series.Sequence key={sceneTiming.id} durationInFrames={sceneTiming.durationInFrames}>
            <>
              <Audio src={staticFile(sceneTiming.audioFile)} />
              <SceneRenderer
                storyboard={storyboard}
                scene={scene}
                timing={sceneTiming}
                allSceneTimings={timings.scenes}
                showSafeZones={showSafeZones}
              />
            </>
          </Series.Sequence>
        );
      })}
    </Series>
  );
};

export const DeExplainerScene: React.FC<DeSceneProps> = ({ videoId, sceneId, showSafeZones = false }) => {
  const { storyboard, timings } = getRegisteredVideo(videoId);
  const idx = Math.max(0, timings.scenes.findIndex((s) => s.id === sceneId));
  const sceneTiming = timings.scenes[idx];
  const scene = storyboard.scenes[idx];
  return (
    <>
      <Audio src={staticFile(sceneTiming.audioFile)} />
      <SceneRenderer
        storyboard={storyboard}
        scene={scene}
        timing={sceneTiming}
        allSceneTimings={timings.scenes}
        showSafeZones={showSafeZones}
      />
    </>
  );
};
