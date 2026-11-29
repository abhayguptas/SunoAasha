import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { Cursor } from '../components/Cursor';
import {
  CLICK_SCENE5_FRAME,
  COLORS,
  FONT_FAMILY_HINDI,
  FONT_FAMILY_LATIN,
  SCENE5_START,
  SPRING_CRISP,
} from '../constants';

export function Scene5CopyPrivacy() {
  const localFrame = useCurrentFrame();
  const globalFrame = SCENE5_START + localFrame;
  const { fps } = useVideoConfig();

  const clickLocal = CLICK_SCENE5_FRAME - SCENE5_START; // 118
  const cardZoom = spring({ frame: localFrame, fps, config: SPRING_CRISP });

  const isCopied = localFrame >= clickLocal + 4;
  const copyPop = spring({
    frame: Math.max(0, localFrame - clickLocal),
    fps,
    config: SPRING_CRISP,
  });

  const btnPress =
    localFrame >= clickLocal && localFrame <= clickLocal + 14
      ? interpolate(localFrame - clickLocal, [0, 5, 14], [1, 0.95, 1])
      : 1;

  const badge1 = spring({
    frame: Math.max(0, localFrame - (clickLocal + 28)),
    fps,
    config: SPRING_CRISP,
  });
  const badge2 = spring({
    frame: Math.max(0, localFrame - (clickLocal + 46)),
    fps,
    config: SPRING_CRISP,
  });

  const cursorOpacity = interpolate(
    localFrame,
    [28, 48, clickLocal + 25, clickLocal + 45],
    [0, 1, 1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );
  const cursorX = interpolate(localFrame, [28, clickLocal - 6], [920, 842], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const cursorY = interpolate(localFrame, [28, clickLocal - 6], [1340, 992], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.bg,
        alignItems: 'center',
        justifyContent: 'center',
        padding: '0 56px',
        gap: 44,
      }}
    >
      {/* Zoomed Register Line Card */}
      <div
        style={{
          width: '100%',
          maxWidth: 940,
          backgroundColor: COLORS.surface,
          border: `1.5px solid ${COLORS.border}`,
          borderLeft: `10px solid ${COLORS.teal}`,
          borderRadius: 32,
          padding: '48px 44px',
          boxShadow: '0 28px 64px rgba(22, 25, 24, 0.09)',
          display: 'flex',
          flexDirection: 'column',
          gap: 32,
          opacity: cardZoom,
          transform: `scale(${interpolate(cardZoom, [0, 1], [0.84, 1.03])})`,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <span
              style={{
                fontFamily: FONT_FAMILY_HINDI,
                fontSize: 38,
                fontWeight: 700,
                color: COLORS.ink,
                lineHeight: 1.4,
              }}
            >
              2. रजिस्टर लाइन
            </span>
            <span
              style={{
                fontFamily: FONT_FAMILY_HINDI,
                fontSize: 24,
                fontWeight: 500,
                color: COLORS.muted,
                lineHeight: 1.4,
              }}
            >
              कागज़ी रजिस्टर के लिए एक सीधी पंक्ति
            </span>
          </div>
        </div>

        {/* Register Text Well */}
        <div
          style={{
            backgroundColor: COLORS.bg,
            border: `1.5px solid ${COLORS.border}`,
            borderRadius: 20,
            padding: '28px 30px',
            fontFamily: FONT_FAMILY_HINDI,
            fontSize: 38,
            fontWeight: 700,
            fontVariantNumeric: 'tabular-nums',
            color: COLORS.ink,
            lineHeight: 1.5,
          }}
        >
          आरुषि | 5 माह | 6.4 kg | टीका पूर्ण
        </div>

        {/* Copy Button */}
        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <div
            style={{
              backgroundColor: isCopied ? COLORS.success : COLORS.teal,
              color: '#FFFFFF',
              borderRadius: 18,
              padding: '20px 42px',
              fontFamily: isCopied ? FONT_FAMILY_LATIN : FONT_FAMILY_HINDI,
              fontSize: 30,
              fontWeight: 700,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 14,
              transform: `scale(${btnPress * (isCopied ? interpolate(copyPop, [0, 1], [0.95, 1]) : 1)})`,
              boxShadow: '0 10px 24px rgba(15, 76, 69, 0.18)',
            }}
          >
            {isCopied ? (
              <span>Copied ✓</span>
            ) : (
              <>
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
                  <rect
                    x="9"
                    y="9"
                    width="13"
                    height="13"
                    rx="2"
                    stroke="#FFFFFF"
                    strokeWidth="2"
                  />
                  <path
                    d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"
                    stroke="#FFFFFF"
                    strokeWidth="2"
                  />
                </svg>
                <span>कॉपी करें</span>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Offline & Privacy Proof Badges */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 20,
          width: '100%',
        }}
      >
        <div
          style={{
            backgroundColor: COLORS.surface,
            border: `1.5px solid ${COLORS.border}`,
            borderRadius: 999,
            padding: '18px 34px',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 14,
            fontFamily: FONT_FAMILY_LATIN,
            fontSize: 30,
            fontWeight: 700,
            color: COLORS.ink,
            boxShadow: '0 6px 18px rgba(22, 25, 24, 0.05)',
            opacity: badge1,
            transform: `translateY(${interpolate(badge1, [0, 1], [28, 0])}px)`,
          }}
        >
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
            <rect x="4" y="11" width="16" height="10" rx="2" stroke={COLORS.teal} strokeWidth="2" />
            <path d="M8 11V7a4 4 0 0 1 8 0v4" stroke={COLORS.teal} strokeWidth="2" />
          </svg>
          <span>Zero Data Saved</span>
        </div>

        <div
          style={{
            backgroundColor: COLORS.surface,
            border: `1.5px solid ${COLORS.border}`,
            borderRadius: 999,
            padding: '18px 34px',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 14,
            fontFamily: FONT_FAMILY_LATIN,
            fontSize: 30,
            fontWeight: 700,
            fontVariantNumeric: 'tabular-nums',
            color: COLORS.ink,
            boxShadow: '0 6px 18px rgba(22, 25, 24, 0.05)',
            opacity: badge2,
            transform: `translateY(${interpolate(badge2, [0, 1], [28, 0])}px)`,
          }}
        >
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
            <path
              d="M13 2 3 14h8l-1 8 10-12h-8l1-8Z"
              stroke={COLORS.terracotta}
              strokeWidth="2"
              strokeLinejoin="round"
            />
          </svg>
          <span>Works Offline • &lt; 130 KB</span>
        </div>
      </div>

      <Cursor
        x={cursorX}
        y={cursorY}
        opacity={cursorOpacity}
        clickFrame={CLICK_SCENE5_FRAME}
        currentFrame={globalFrame}
      />
    </AbsoluteFill>
  );
}
