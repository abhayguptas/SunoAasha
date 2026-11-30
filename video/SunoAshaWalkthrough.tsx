import './fonts.css';
import { Html5Audio, Sequence, staticFile } from 'remotion';
import { Scene1Startup } from './walkthrough/Scene1Startup';
import { Scene2VoiceOutputs } from './walkthrough/Scene2VoiceOutputs';
import { Scene3Guardrail } from './walkthrough/Scene3Guardrail';
import { Scene4ScheduleBilingual } from './walkthrough/Scene4ScheduleBilingual';
import { Scene5ArchitectureOutro } from './walkthrough/Scene5ArchitectureOutro';
import { WalkthroughBackdrop } from './walkthrough/SplitStage';
import {
  WT_SCENE1_DURATION,
  WT_SCENE1_START,
  WT_SCENE2_DURATION,
  WT_SCENE2_START,
  WT_SCENE3_DURATION,
  WT_SCENE3_START,
  WT_SCENE4_DURATION,
  WT_SCENE4_START,
  WT_SCENE5_DURATION,
  WT_SCENE5_START,
} from './walkthrough/constants';

export function SunoAshaWalkthrough() {
  return (
    <WalkthroughBackdrop>
      <Html5Audio src={staticFile('walkthrough-audio.wav')} />

      <Sequence from={WT_SCENE1_START} durationInFrames={WT_SCENE1_DURATION}>
        <Scene1Startup />
      </Sequence>

      <Sequence from={WT_SCENE2_START} durationInFrames={WT_SCENE2_DURATION}>
        <Scene2VoiceOutputs />
      </Sequence>

      <Sequence from={WT_SCENE3_START} durationInFrames={WT_SCENE3_DURATION}>
        <Scene3Guardrail />
      </Sequence>

      <Sequence from={WT_SCENE4_START} durationInFrames={WT_SCENE4_DURATION}>
        <Scene4ScheduleBilingual />
      </Sequence>

      <Sequence from={WT_SCENE5_START} durationInFrames={WT_SCENE5_DURATION}>
        <Scene5ArchitectureOutro />
      </Sequence>
    </WalkthroughBackdrop>
  );
}
