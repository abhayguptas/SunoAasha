import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { Cursor } from '../components/Cursor';
import { SunoAshaMark } from '../components/SunoAshaLogo';
import {
  CLICK_SCENE1_FRAME,
  COLORS,
  FONT_FAMILY_LATIN,
  SCENE1_FOLDER_FRAME,
  SPRING_CRISP,
} from '../constants';

const HOOK_WORDS = [
  { text: '7 Apps.', start: 8, color: COLORS.ink },
  { text: 'WhatsApp.', start: 28, color: COLORS.ink },
  { text: 'Paper Registers.', start: 48, color: COLORS.ink },
  { text: 'Midnight Data Entry.', start: 68, color: COLORS.terracotta },
] as const;

export function Scene1Hook() {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const exitProgress = interpolate(frame, [SCENE1_FOLDER_FRAME - 14, SCENE1_FOLDER_FRAME], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const revealSpring = spring({
    frame: Math.max(0, frame - SCENE1_FOLDER_FRAME),
    fps,
    config: SPRING_CRISP,
  });

  const clickElapsed = frame - CLICK_SCENE1_FRAME;
  const folderClickPop =
    clickElapsed >= 0
      ? interpolate(clickElapsed, [0, 6, 18, 42], [1, 0.94, 1.06, 1.12], {
          extrapolateRight: 'clamp',
        })
      : 1;

  const cursorEnter = interpolate(
    frame,
    [SCENE1_FOLDER_FRAME + 8, CLICK_SCENE1_FRAME - 4],
    [0, 1],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    },
  );
  const cursorX = interpolate(cursorEnter, [0, 1], [860, 648]);
  const cursorY = interpolate(cursorEnter, [0, 1], [1560, 1030]);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.bg,
        justifyContent: 'center',
        alignItems: 'center',
        padding: '0 64px',
      }}
    >
      {/* Kinetic Problem Stack */}
      {exitProgress < 1 && (
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 28,
            transform: `scale(${1 + exitProgress * 0.25})`,
            opacity: 1 - exitProgress,
            filter: `blur(${exitProgress * 12}px)`,
          }}
        >
          {HOOK_WORDS.map((word, idx) => {
            const enter = spring({
              frame: Math.max(0, frame - word.start),
              fps,
              config: SPRING_CRISP,
            });
            const visible = frame >= word.start;
            const blurPx = interpolate(enter, [0, 1], [10, 0]);
            const scaleVal = interpolate(enter, [0, 1], [1.18, 1]);
            const driftOut = (idx - 1.5) * exitProgress * 90;

            return (
              <div
                key={word.text}
                style={{
                  fontFamily: FONT_FAMILY_LATIN,
                  fontSize: idx === 3 ? 72 : 82,
                  fontWeight: 700,
                  letterSpacing: '-0.03em',
                  color: word.color,
                  textAlign: 'center',
                  lineHeight: 1.12,
                  opacity: visible ? enter : 0,
                  transform: `translateY(${driftOut}px) scale(${scaleVal})`,
                  filter: `blur(${blurPx}px)`,
                }}
              >
                {word.text}
              </div>
            );
          })}
        </div>
      )}

      {/* One Voice + 3D SunoASHA Register Card */}
      {frame >= SCENE1_FOLDER_FRAME && (
        <div
          style={{
            position: 'absolute',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 44,
            opacity: revealSpring,
            transform: `scale(${interpolate(revealSpring, [0, 1], [0.76, 1])})`,
          }}
        >
          <div
            style={{
              fontFamily: FONT_FAMILY_LATIN,
              fontSize: 96,
              fontWeight: 700,
              letterSpacing: '-0.035em',
              color: COLORS.teal,
              lineHeight: 1.1,
            }}
          >
            One Voice.
          </div>

          <div
            style={{
              width: 390,
              height: 290,
              position: 'relative',
              transform: `perspective(1100px) rotateX(${interpolate(revealSpring, [0, 1], [24, 10])}deg) rotateY(${interpolate(revealSpring, [0, 1], [-22, -12])}deg) rotateZ(-2deg) scale(${folderClickPop})`,
            }}
          >
            {/* Folder Tab */}
            <div
              style={{
                width: 150,
                height: 36,
                backgroundColor: COLORS.tealDark,
                borderTopLeftRadius: 18,
                borderTopRightRadius: 18,
                marginLeft: 20,
              }}
            />
            {/* Main Teal Folder / Register Card */}
            <div
              style={{
                width: '100%',
                height: 254,
                backgroundColor: COLORS.teal,
                borderRadius: 28,
                borderTopLeftRadius: 6,
                boxShadow: '0 32px 64px rgba(15, 76, 69, 0.28)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 18,
                border: '2px solid rgba(247, 246, 242, 0.16)',
              }}
            >
              <SunoAshaMark size={116} />
              <div
                style={{
                  fontFamily: FONT_FAMILY_LATIN,
                  fontSize: 28,
                  fontWeight: 600,
                  color: COLORS.bg,
                  letterSpacing: '-0.01em',
                }}
              >
                SunoASHA Register
              </div>
            </div>
          </div>
        </div>
      )}

      {frame >= SCENE1_FOLDER_FRAME + 6 && (
        <Cursor
          x={cursorX}
          y={cursorY}
          opacity={cursorEnter}
          clickFrame={CLICK_SCENE1_FRAME}
          currentFrame={frame}
        />
      )}
    </AbsoluteFill>
  );
}
