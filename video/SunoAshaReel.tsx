import './fonts.css';
import { Html5Audio, Sequence, staticFile } from 'remotion';
import {
  SCENE1_DURATION,
  SCENE1_START,
  SCENE2_DURATION,
  SCENE2_START,
  SCENE3_DURATION,
  SCENE3_START,
  SCENE4_DURATION,
  SCENE4_START,
  SCENE5_DURATION,
  SCENE5_START,
  SCENE6_DURATION,
  SCENE6_START,
} from './constants';
import { Scene1Hook } from './scenes/Scene1Hook';
import { Scene2VoiceCapture } from './scenes/Scene2VoiceCapture';
import { Scene3Extraction } from './scenes/Scene3Extraction';
import { Scene4Outputs } from './scenes/Scene4Outputs';
import { Scene5CopyPrivacy } from './scenes/Scene5CopyPrivacy';
import { Scene6Finale } from './scenes/Scene6Finale';

export function SunoAshaReel() {
  return (
    <>
      <Html5Audio src={staticFile('launch-audio.wav')} />

      <Sequence from={SCENE1_START} durationInFrames={SCENE1_DURATION}>
        <Scene1Hook />
      </Sequence>

      <Sequence from={SCENE2_START} durationInFrames={SCENE2_DURATION}>
        <Scene2VoiceCapture />
      </Sequence>

      <Sequence from={SCENE3_START} durationInFrames={SCENE3_DURATION}>
        <Scene3Extraction />
      </Sequence>

      <Sequence from={SCENE4_START} durationInFrames={SCENE4_DURATION}>
        <Scene4Outputs />
      </Sequence>

      <Sequence from={SCENE5_START} durationInFrames={SCENE5_DURATION}>
        <Scene5CopyPrivacy />
      </Sequence>

      <Sequence from={SCENE6_START} durationInFrames={SCENE6_DURATION}>
        <Scene6Finale />
      </Sequence>
    </>
  );
}
