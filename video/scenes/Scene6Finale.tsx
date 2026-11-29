import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { SunoAshaLogo } from '../components/SunoAshaLogo';
import {
  COLORS,
  FONT_FAMILY_LATIN,
  SCENE6_LOCKUP_FRAME,
  SCENE6_START,
  SPRING_CRISP,
} from '../constants';

const TRIO_WORDS = [
  { text: 'Speak.', start: 10, color: COLORS.teal },
  { text: 'Verify.', start: 48, color: COLORS.terracotta },
  { text: 'Done.', start: 86, color: COLORS.ink },
] as const;

export function Scene6Finale() {
  const localFrame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const lockupLocal = SCENE6_LOCKUP_FRAME - SCENE6_START; // 150

  const trioFadeOut = interpolate(localFrame, [lockupLocal - 16, lockupLocal], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const waveDraw = interpolate(localFrame, [4, 108], [1300, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const lockupSpring = spring({
    frame: Math.max(0, localFrame - lockupLocal),
    fps,
    config: SPRING_CRISP,
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.bg,
        alignItems: 'center',
        justifyContent: 'center',
        padding: '0 64px',
        overflow: 'hidden',
      }}
    >
      {/* Kinetic 3-Word Sequence + Acoustic Wave Spark */}
      {trioFadeOut > 0 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 40,
            opacity: trioFadeOut,
            transform: `scale(${1 + (1 - trioFadeOut) * 0.14})`,
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22 }}>
            {TRIO_WORDS.map((word) => {
              const s = spring({
                frame: Math.max(0, localFrame - word.start),
                fps,
                config: SPRING_CRISP,
              });
              const active = localFrame >= word.start;
              return (
                <div
                  key={word.text}
                  style={{
                    fontFamily: FONT_FAMILY_LATIN,
                    fontSize: 108,
                    fontWeight: 700,
                    letterSpacing: '-0.035em',
                    color: word.color,
                    lineHeight: 1.08,
                    opacity: active ? s : 0,
                    transform: `translateY(${interpolate(s, [0, 1], [36, 0])}px) scale(${interpolate(s, [0, 1], [0.92, 1])})`,
                  }}
                >
                  {word.text}
                </div>
              );
            })}
          </div>

          <svg
            width="920"
            height="220"
            viewBox="0 0 920 220"
            fill="none"
            style={{ overflow: 'visible' }}
          >
            <path
              d="M20 110 Q150 110 210 78 T340 136 T460 62 T580 150 T710 82 T900 110"
              stroke={COLORS.teal}
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray="1300"
              strokeDashoffset={waveDraw}
            />
          </svg>
        </div>
      )}

      {/* Final Centered Brand Lockup */}
      {localFrame >= lockupLocal && (
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            opacity: lockupSpring,
            transform: `scale(${interpolate(lockupSpring, [0, 1], [0.88, 1])})`,
          }}
        >
          <SunoAshaLogo
            markSize={204}
            showHindi={true}
            subtitle="Voice-First Recordkeeping for India's ASHAs"
          />
        </div>
      )}
    </AbsoluteFill>
  );
}
