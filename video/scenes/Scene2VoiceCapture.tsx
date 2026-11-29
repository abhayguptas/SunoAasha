import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { PhoneMockup } from '../components/PhoneMockup';
import { SunoAshaMark } from '../components/SunoAshaLogo';
import {
  COLORS,
  FONT_FAMILY_HINDI,
  FONT_FAMILY_LATIN,
  SCENE2_START,
  SCENE2_ZOOM_FRAME,
  SPRING_CRISP,
} from '../constants';

const LIVE_TRANSCRIPT = 'रमेश की बेटी आरुषि, 5 माह, वज़न 6.4 किलो, टीका पूरा';
const SEGMENTER = new Intl.Segmenter('hi', { granularity: 'grapheme' });
const TRANSCRIPT_GRAPHEMES = Array.from(SEGMENTER.segment(LIVE_TRANSCRIPT), (s) => s.segment);

export function Scene2VoiceCapture() {
  const localFrame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const introEnter = spring({ frame: localFrame, fps, config: SPRING_CRISP });
  const zoomLocalFrame = SCENE2_ZOOM_FRAME - SCENE2_START; // 160

  const convergence = spring({
    frame: Math.max(0, localFrame - 8),
    fps,
    config: SPRING_CRISP,
  });

  const zoomProgress = spring({
    frame: Math.max(0, localFrame - zoomLocalFrame),
    fps,
    config: SPRING_CRISP,
  });

  // 4-phone glide coordinates converging cleanly around center before zoom takes over
  const satelliteSpread = interpolate(convergence, [0, 1], [620, 290]);
  const satelliteOpacity = interpolate(zoomProgress, [0, 0.45], [1, 0], {
    extrapolateRight: 'clamp',
  });

  const heroScale = interpolate(zoomProgress, [0, 1], [0.68, 1.56]);
  const heroTranslateY = interpolate(zoomProgress, [0, 1], [120, 40]);

  const headlineSwap = spring({
    frame: Math.max(0, localFrame - 74),
    fps,
    config: SPRING_CRISP,
  });
  const headlineOpacity = interpolate(zoomProgress, [0, 0.35], [1, 0], {
    extrapolateRight: 'clamp',
  });

  // Mic switches from teal idle -> terracotta listening shortly after hero zoom starts
  const isListening = localFrame >= zoomLocalFrame + 16;
  const listenMix = spring({
    frame: Math.max(0, localFrame - (zoomLocalFrame + 16)),
    fps,
    config: SPRING_CRISP,
  });

  // Typed Devanagari grapheme reveal
  const typedCount = Math.floor(
    interpolate(
      localFrame,
      [zoomLocalFrame + 32, zoomLocalFrame + 160],
      [0, TRANSCRIPT_GRAPHEMES.length],
      {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      },
    ),
  );
  const typedTranscript = TRANSCRIPT_GRAPHEMES.slice(0, typedCount).join('');

  const elapsedSec = isListening
    ? Math.min(4, Math.floor((localFrame - (zoomLocalFrame + 16)) / 42) + 1)
    : 0;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.bg,
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
      }}
    >
      {/* Top Kinetic Headline */}
      <div
        style={{
          position: 'absolute',
          top: 132,
          left: 60,
          right: 60,
          textAlign: 'center',
          opacity: introEnter * headlineOpacity,
          transform: `translateY(${interpolate(introEnter, [0, 1], [28, 0])}px)`,
          zIndex: 10,
        }}
      >
        <div
          style={{
            fontFamily: FONT_FAMILY_LATIN,
            fontSize: 60,
            fontWeight: 700,
            color: headlineSwap > 0.5 ? COLORS.teal : COLORS.ink,
            letterSpacing: '-0.03em',
            lineHeight: 1.15,
          }}
        >
          {headlineSwap > 0.5 ? 'Speak Once. Zero Typing.' : 'Hindi. Hinglish. English.'}
        </div>
      </div>

      {/* Surrounding 4 Peripheral Phone Frames converging from Top, Bottom, Left, Right */}
      {[
        { dx: 0, dy: -satelliteSpread - 120, label: '1. ऐप एंट्री', sub: 'आरुषि • 5 माह' },
        { dx: -satelliteSpread - 40, dy: 90, label: 'बोलिए', sub: 'हिंदी • EN' },
        { dx: satelliteSpread + 40, dy: 90, label: 'आज के फॉलो-अप', sub: 'HBNC Day 14' },
        { dx: 0, dy: satelliteSpread + 320, label: '3. व्हाट्सएप', sub: 'Ready to Send' },
      ].map((sat) => (
        <div
          key={sat.label}
          style={{
            position: 'absolute',
            transform: `translate(${sat.dx}px, ${sat.dy}px) scale(0.46)`,
            opacity: convergence * satelliteOpacity * 0.85,
          }}
        >
          <PhoneMockup width={440} height={860}>
            <div
              style={{
                padding: 28,
                display: 'flex',
                flexDirection: 'column',
                gap: 18,
                fontFamily: FONT_FAMILY_HINDI,
              }}
            >
              <div
                style={{
                  fontSize: 28,
                  fontWeight: 700,
                  color: COLORS.teal,
                  lineHeight: 1.4,
                }}
              >
                {sat.label}
              </div>
              <div
                style={{
                  backgroundColor: COLORS.surface,
                  border: `1.5px solid ${COLORS.border}`,
                  borderRadius: 18,
                  padding: 22,
                  fontSize: 24,
                  fontWeight: 600,
                  color: COLORS.ink,
                  lineHeight: 1.45,
                }}
              >
                {sat.sub}
              </div>
              <div
                style={{
                  height: 14,
                  width: '72%',
                  borderRadius: 7,
                  backgroundColor: COLORS.mist,
                }}
              />
              <div
                style={{
                  height: 14,
                  width: '54%',
                  borderRadius: 7,
                  backgroundColor: COLORS.mist,
                }}
              />
            </div>
          </PhoneMockup>
        </div>
      ))}

      {/* Center Hero Phone Focus */}
      <div
        style={{
          position: 'relative',
          transform: `translateY(${heroTranslateY}px) scale(${heroScale})`,
          opacity: convergence,
          zIndex: 15,
        }}
      >
        <PhoneMockup width={560} height={1120}>
          {/* Phone Sticky Header */}
          <div
            style={{
              height: 68,
              borderBottom: `1.5px solid ${COLORS.border}`,
              padding: '0 22px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              backgroundColor: COLORS.bg,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <SunoAshaMark size={38} />
              <span
                style={{
                  fontFamily: FONT_FAMILY_LATIN,
                  fontSize: 22,
                  fontWeight: 700,
                  color: COLORS.ink,
                  letterSpacing: '-0.02em',
                }}
              >
                Suno<span style={{ color: COLORS.teal }}>ASHA</span>
              </span>
            </div>

            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 7,
                backgroundColor: COLORS.successBg,
                color: COLORS.success,
                padding: '6px 14px',
                borderRadius: 999,
                fontFamily: FONT_FAMILY_HINDI,
                fontSize: 16,
                fontWeight: 700,
              }}
            >
              <span
                style={{
                  width: 9,
                  height: 9,
                  borderRadius: '50%',
                  backgroundColor: COLORS.success,
                }}
              />
              तैयार
            </div>
          </div>

          {/* Phone Body */}
          <div
            style={{
              flex: 1,
              padding: '44px 28px 36px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 32,
            }}
          >
            {/* Greeting */}
            <div style={{ textAlign: 'center' }}>
              <div
                style={{
                  fontFamily: FONT_FAMILY_HINDI,
                  fontSize: 34,
                  fontWeight: 700,
                  color: COLORS.ink,
                  lineHeight: 1.4,
                }}
              >
                नमस्ते, मैं{' '}
                <span
                  style={{
                    color: COLORS.teal,
                    borderBottom: `3px solid ${COLORS.teal}`,
                    paddingBottom: 2,
                  }}
                >
                  सखी
                </span>{' '}
                हूँ
              </div>
              <div
                style={{
                  marginTop: 8,
                  fontFamily: FONT_FAMILY_HINDI,
                  fontSize: 19,
                  color: COLORS.muted,
                  lineHeight: 1.45,
                }}
              >
                एक बार बोलिए, रिकॉर्ड तैयार।
              </div>
            </div>

            {/* 88px Tactile Mic Circle + Animated Equalizer Bars */}
            <div
              style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}
            >
              <div
                style={{
                  width: 112,
                  height: 112,
                  borderRadius: '50%',
                  backgroundColor: isListening ? COLORS.terracotta : COLORS.teal,
                  boxShadow: `0 0 0 8px ${isListening ? COLORS.terracottaRing : COLORS.tealSoft}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transform: `scale(${1 + listenMix * 0.05})`,
                }}
              >
                {isListening ? (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, height: 42 }}>
                    {[0, 1, 2, 3, 4].map((bar) => {
                      const wave = 0.38 + 0.62 * Math.abs(Math.sin((localFrame + bar * 5) * 0.24));
                      return (
                        <div
                          key={bar}
                          style={{
                            width: 6,
                            height: 38 * wave,
                            borderRadius: 4,
                            backgroundColor: '#FFFFFF',
                          }}
                        />
                      );
                    })}
                  </div>
                ) : (
                  <svg width="42" height="42" viewBox="0 0 24 24" fill="none">
                    <path
                      d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"
                      stroke="#FFFFFF"
                      strokeWidth="1.9"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M19 10v2a7 7 0 0 1-14 0v-2M12 19v3"
                      stroke="#FFFFFF"
                      strokeWidth="1.9"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                )}
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  fontFamily: FONT_FAMILY_HINDI,
                  fontSize: 20,
                  fontWeight: 700,
                  fontVariantNumeric: 'tabular-nums',
                  color: isListening ? COLORS.terracotta : COLORS.ink,
                }}
              >
                {isListening ? `00:0${elapsedSec} • सुन रहे हैं…` : 'बोलने के लिए दबाइए'}
              </div>
            </div>

            {/* Live Typed Transcript Surface */}
            <div
              style={{
                width: '100%',
                minHeight: 132,
                backgroundColor: COLORS.surface,
                border: `1.5px solid ${typedCount > 0 ? COLORS.teal : COLORS.border}`,
                borderRadius: 20,
                padding: '20px 22px',
                boxShadow: '0 4px 16px rgba(22, 25, 24, 0.05)',
                opacity: interpolate(
                  localFrame,
                  [zoomLocalFrame + 24, zoomLocalFrame + 42],
                  [0.4, 1],
                  {
                    extrapolateLeft: 'clamp',
                    extrapolateRight: 'clamp',
                  },
                ),
              }}
            >
              <div
                style={{
                  fontFamily: FONT_FAMILY_HINDI,
                  fontSize: 24,
                  fontWeight: 600,
                  color: typedCount > 0 ? COLORS.ink : COLORS.muted,
                  lineHeight: 1.5,
                  textAlign: 'left',
                }}
              >
                {typedCount > 0 ? typedTranscript : 'यहाँ आपकी आवाज़ दर्ज होगी…'}
              </div>
            </div>
          </div>
        </PhoneMockup>
      </div>
    </AbsoluteFill>
  );
}
