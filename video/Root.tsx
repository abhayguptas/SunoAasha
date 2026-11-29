import { Composition } from 'remotion';
import { REEL_FPS, REEL_HEIGHT, REEL_TOTAL_FRAMES, REEL_WIDTH } from './constants';
import { SunoAshaReel } from './SunoAshaReel';

export function RemotionRoot() {
  return (
    <Composition
      id="SunoAshaLaunchReel"
      component={SunoAshaReel}
      durationInFrames={REEL_TOTAL_FRAMES}
      fps={REEL_FPS}
      width={REEL_WIDTH}
      height={REEL_HEIGHT}
    />
  );
}
