import { Composition } from 'remotion';
import { SunoAshaReel } from './SunoAshaReel';
import { SunoAshaWalkthrough } from './SunoAshaWalkthrough';
import { REEL_FPS, REEL_HEIGHT, REEL_TOTAL_FRAMES, REEL_WIDTH } from './constants';
import { WT_FPS, WT_HEIGHT, WT_TOTAL_FRAMES, WT_WIDTH } from './walkthrough/constants';

export function RemotionRoot() {
  return (
    <>
      <Composition
        id="SunoAshaLaunchReel"
        component={SunoAshaReel}
        durationInFrames={REEL_TOTAL_FRAMES}
        fps={REEL_FPS}
        width={REEL_WIDTH}
        height={REEL_HEIGHT}
      />
      <Composition
        id="SunoAshaWalkthrough"
        component={SunoAshaWalkthrough}
        durationInFrames={WT_TOTAL_FRAMES}
        fps={WT_FPS}
        width={WT_WIDTH}
        height={WT_HEIGHT}
      />
    </>
  );
}
