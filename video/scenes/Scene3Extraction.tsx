import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import {
  COLORS,
  COUNTER_END_FRAME,
  COUNTER_START_FRAME,
  FONT_FAMILY_HINDI,
  FONT_FAMILY_LATIN,
  SCENE3_START,
  SPRING_CRISP,
  VERIFY_CHIME_FRAME,
} from '../constants';

const EXTRACTED_PILLS = [
  { label: 'शिशु: आरुषि (5 माह)', threshold: 26 },
  { label: 'वज़न: 6.4 kg ✓', threshold: 56 },
  { label: 'स्थिति: टीकाकरण पूर्ण', threshold: 82 },
] as const;

const CONFETTI_PIECES = [
  { angle: -165, dist: 210, color: COLORS.teal, size: 16, round: true },
  { angle: -140, dist: 245, color: COLORS.terracotta, size: 18, round: false },
  { angle: -112, dist: 195, color: COLORS.success, size: 14, round: true },
  { angle: -72, dist: 205, color: COLORS.teal, size: 16, round: false },
  { angle: -38, dist: 240, color: COLORS.terracotta, size: 15, round: true },
  { angle: -12, dist: 215, color: COLORS.success, size: 18, round: false },
  { angle: 16, dist: 225, color: COLORS.teal, size: 14, round: true },
  { angle: 164, dist: 225, color: COLORS.terracotta, size: 16, round: false },
  { angle: 188, dist: 205, color: COLORS.success, size: 15, round: true },
  { angle: -185, dist: 235, color: COLORS.success, size: 14, round: false },
] as const;

export function Scene3Extraction() {
  const localFrame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const countStartLocal = COUNTER_START_FRAME - SCENE3_START; // 48
  const countEndLocal = COUNTER_END_FRAME - SCENE3_START; // 208
  const verifyLocal = VERIFY_CHIME_FRAME - SCENE3_START; // 210

  // Teal wave wipe across screen (0 -> 34)
  const wipeProgress = interpolate(localFrame, [0, 32], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const cardEnter = spring({
    frame: Math.max(0, localFrame - 24),
    fps,
    config: SPRING_CRISP,
  });

  const rawPercent = interpolate(localFrame, [countStartLocal, countEndLocal], [0, 100], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const countNum = Math.round(rawPercent);

  const isVerified = localFrame >= verifyLocal;
  const verifySpring = spring({
    frame: Math.max(0, localFrame - verifyLocal),
    fps,
    config: SPRING_CRISP,
  });

  const waveY = interpolate(wipeProgress, [0, 0.55, 1], [1980, 0, -240]);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: wipeProgress > 0.4 ? COLORS.bg : COLORS.teal,
        justifyContent: 'center',
        alignItems: 'center',
        padding: '0 64px',
        overflow: 'hidden',
      }}
    >
      {/* Full-bleed Teal Architectural Sweep */}
      {localFrame < 48 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundColor: COLORS.teal,
            transform: `translateY(${waveY}px)`,
            opacity: interpolate(localFrame, [26, 46], [1, 0], { extrapolateLeft: 'clamp' }),
            zIndex: 30,
          }}
        />
      )}

      {/* Extraction Card */}
      <div
        style={{
          width: '100%',
          maxWidth: 920,
          backgroundColor: COLORS.surface,
          border: `1.5px solid ${COLORS.border}`,
          borderRadius: 36,
          padding: '60px 52px',
          boxShadow: '0 24px 60px rgba(22, 25, 24, 0.08)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 40,
          opacity: cardEnter,
          transform: `translateY(${interpolate(cardEnter, [0, 1], [48, 0])}px)`,
        }}
      >
        <div
          style={{
            fontFamily: FONT_FAMILY_HINDI,
            fontSize: 34,
            fontWeight: 700,
            color: COLORS.muted,
            lineHeight: 1.4,
          }}
        >
          सखी रिकॉर्ड व्यवस्थित कर रही है
        </div>

        {/* Morph Area: 0/100 Progress -> Verified Checkmark + Geometric Confetti */}
        {!isVerified ? (
          <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'baseline',
                fontFamily: FONT_FAMILY_LATIN,
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              <span style={{ fontSize: 28, fontWeight: 600, color: COLORS.muted }}>
                Structured Extraction
              </span>
              <span style={{ fontSize: 56, fontWeight: 700, color: COLORS.teal }}>
                {countNum}/100
              </span>
            </div>
            <div
              style={{
                width: '100%',
                height: 24,
                borderRadius: 12,
                backgroundColor: COLORS.mist,
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  width: `${rawPercent}%`,
                  height: '100%',
                  borderRadius: 12,
                  backgroundColor: COLORS.teal,
                }}
              />
            </div>
          </div>
        ) : (
          <div
            style={{
              position: 'relative',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 20,
              padding: '12px 0',
            }}
          >
            {/* Minimal Geometric Confetti Burst */}
            {CONFETTI_PIECES.map((piece, idx) => {
              const rad = (piece.angle * Math.PI) / 180;
              const cx = Math.cos(rad) * piece.dist * verifySpring;
              const cy = Math.sin(rad) * piece.dist * verifySpring;
              const fade = interpolate(localFrame - verifyLocal, [0, 22, 60], [0, 1, 0], {
                extrapolateRight: 'clamp',
              });
              return (
                <div
                  key={idx}
                  style={{
                    position: 'absolute',
                    left: '50%',
                    top: 52,
                    width: piece.size,
                    height: piece.round ? piece.size : piece.size * 0.65,
                    borderRadius: piece.round ? '50%' : 4,
                    backgroundColor: piece.color,
                    opacity: fade,
                    transform: `translate(calc(-50% + ${cx}px), calc(-50% + ${cy}px)) rotate(${idx * 35 + verifySpring * 90}deg)`,
                  }}
                />
              );
            })}

            <div
              style={{
                width: 108,
                height: 108,
                borderRadius: '50%',
                backgroundColor: COLORS.success,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transform: `scale(${verifySpring})`,
                boxShadow: `0 0 0 12px ${COLORS.successBg}`,
              }}
            >
              <svg width="56" height="56" viewBox="0 0 24 24" fill="none">
                <path
                  d="M20 6 9 17l-5-5"
                  stroke="#FFFFFF"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>

            <div
              style={{
                fontFamily: FONT_FAMILY_HINDI,
                fontSize: 52,
                fontWeight: 700,
                color: COLORS.success,
                lineHeight: 1.4,
                opacity: verifySpring,
                transform: `scale(${interpolate(verifySpring, [0, 1], [0.88, 1])})`,
              }}
            >
              तैयार • Verified
            </div>
          </div>
        )}

        {/* Extracted Structured Field Pills */}
        <div
          style={{
            width: '100%',
            display: 'flex',
            flexDirection: 'column',
            gap: 18,
            paddingTop: 8,
          }}
        >
          {EXTRACTED_PILLS.map((pill, idx) => {
            const thresholdFrame =
              countStartLocal + ((countEndLocal - countStartLocal) * pill.threshold) / 100;
            const pillSpring = spring({
              frame: Math.max(0, localFrame - thresholdFrame),
              fps,
              config: SPRING_CRISP,
            });
            const unlocked = localFrame >= thresholdFrame;

            return (
              <div
                key={pill.label}
                style={{
                  backgroundColor: unlocked ? COLORS.bg : COLORS.mist,
                  border: `1.5px solid ${idx === 1 && unlocked ? COLORS.success : COLORS.border}`,
                  borderRadius: 20,
                  padding: '22px 28px',
                  fontFamily: FONT_FAMILY_HINDI,
                  fontSize: 34,
                  fontWeight: 700,
                  fontVariantNumeric: 'tabular-nums',
                  color: idx === 1 ? COLORS.success : COLORS.ink,
                  lineHeight: 1.4,
                  opacity: unlocked ? pillSpring : 0,
                  transform: `translateY(${interpolate(pillSpring, [0, 1], [24, 0])}px)`,
                }}
              >
                {pill.label}
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
}
