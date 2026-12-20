import "./index.css";
import { Composition } from "remotion";
import {
  DeExplainerScene,
  DeExplainerVideo,
  calculateSingleSceneMetadata,
  calculateVideoMetadata,
} from "./VideoPlayer";
import { VIDEO_IDS, VIDEO_REGISTRY } from "./videoRegistry";

export const RemotionRoot: React.FC = () => {
  const firstId = VIDEO_IDS[0] ?? "";
  const firstEntry = firstId ? VIDEO_REGISTRY[firstId] : undefined;
  const firstScene = firstEntry?.timings.scenes[0];

  return (
    <>
      {VIDEO_IDS.map((videoId) => {
        const { timings } = VIDEO_REGISTRY[videoId];
        const totalFrames = Math.max(
          1,
          timings.scenes.reduce((acc, s) => acc + s.durationInFrames, 0),
        );
        return (
          <Composition
            key={videoId}
            id={videoId}
            component={DeExplainerVideo}
            durationInFrames={totalFrames}
            fps={timings.fps}
            width={timings.width}
            height={timings.height}
            defaultProps={{ videoId, showSafeZones: false }}
            calculateMetadata={calculateVideoMetadata}
          />
        );
      })}

      <Composition
        id="DeExplainerScene"
        component={DeExplainerScene}
        durationInFrames={Math.max(1, firstScene?.durationInFrames ?? 90)}
        fps={firstEntry?.timings.fps ?? 30}
        width={firstEntry?.timings.width ?? 1920}
        height={firstEntry?.timings.height ?? 1080}
        defaultProps={{ videoId: firstId, sceneId: firstScene?.id ?? "scene00", showSafeZones: false }}
        calculateMetadata={calculateSingleSceneMetadata}
      />
    </>
  );
};
