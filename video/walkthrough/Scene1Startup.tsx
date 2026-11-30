import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { SunoAshaLogo, SunoAshaMark } from '../components/SunoAshaLogo';
import { COLORS, FONT_FAMILY_HINDI, FONT_FAMILY_LATIN, SPRING_CRISP } from '../constants';
import {
  WT_S1_CARD2_IN,
  WT_S1_HEADER_BADGE_IN,
  WT_S1_LOCKUP_IN,
  WT_S1_TERMINAL_IN,
  sliceGraphemes,
} from './constants';

const CMD_TEXT = '$ docker compose up --build';

export function Scene1Startup() {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const card1Spring = spring({ frame, fps, config: SPRING_CRISP });
  const card2Spring = spring({
    frame: Math.max(0, frame - WT_S1_CARD2_IN),
    fps,
    config: SPRING_CRISP,
  });
  const lockupSpring = spring({
    frame: Math.max(0, frame - WT_S1_LOCKUP_IN),
    fps,
    config: SPRING_CRISP,
  });
  const phase2Spring = spring({
    frame: Math.max(0, frame - WT_S1_TERMINAL_IN),
    fps,
    config: SPRING_CRISP,
  });
  const badgeSpring = spring({
    frame: Math.max(0, frame - WT_S1_HEADER_BADGE_IN),
    fps,
    config: SPRING_CRISP,
  });

  // Shift upper problem cards upward cleanly at 0:08 to make room for startup cards
  const topShift = interpolate(phase2Spring, [0, 1], [120, 0]);
  const statScale = interpolate(phase2Spring, [0, 1], [1, 0.94]);

  // Typing animation for `docker compose up --build`
  const cmdChars = Math.floor(
    interpolate(frame, [WT_S1_TERMINAL_IN + 12, WT_S1_TERMINAL_IN + 52], [0, CMD_TEXT.length], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }),
  );
  const typedCmd = sliceGraphemes(CMD_TEXT, cmdChars);
  const serverReadyOpacity = interpolate(
    frame,
    [WT_S1_TERMINAL_IN + 64, WT_S1_TERMINAL_IN + 78],
    [0, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'flex-start',
        padding: '84px 120px 56px',
        fontFamily: `${FONT_FAMILY_LATIN}, ${FONT_FAMILY_HINDI}, sans-serif`,
      }}
    >
      {/* Upper Section: Kinetic Stat Cards + Brand Lockup */}
      <div
        style={{
          width: '100%',
          maxWidth: 1520,
          transform: `translateY(${topShift}px) scale(${statScale})`,
          transformOrigin: 'top center',
          display: 'flex',
          flexDirection: 'column',
          gap: 28,
        }}
      >
        {/* Two Kinetic Problem Stat Cards */}
        <div style={{ display: 'flex', gap: 28, width: '100%' }}>
          {/* Stat 1 */}
          <div
            style={{
              flex: 1,
              backgroundColor: COLORS.surface,
              border: `1.5px solid ${COLORS.border}`,
              borderRadius: 24,
              padding: '28px 34px',
              boxShadow: '0 8px 24px rgba(22, 25, 24, 0.05)',
              opacity: card1Spring,
              transform: `translateY(${(1 - card1Spring) * 28}px)`,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span
                style={{
                  fontSize: 13,
                  fontWeight: 700,
                  letterSpacing: '0.08em',
                  color: COLORS.teal,
                  backgroundColor: '#E6F0EE',
                  padding: '5px 12px',
                  borderRadius: 999,
                }}
              >
                VERIFIED SCALE • NHM-MIS
              </span>
              <span style={{ fontSize: 14, fontWeight: 600, color: COLORS.muted }}>
                Bihar Alone
              </span>
            </div>
            <div
              style={{
                marginTop: 14,
                fontSize: 64,
                fontWeight: 700,
                letterSpacing: '-0.03em',
                color: COLORS.ink,
                lineHeight: 1.1,
              }}
            >
              94,976
            </div>
            <div
              style={{
                marginTop: 8,
                fontSize: 22,
                fontWeight: 600,
                color: COLORS.muted,
                lineHeight: 1.4,
              }}
            >
              ASHA community health workers navigating rural visits daily
            </div>
          </div>

          {/* Stat 2 */}
          <div
            style={{
              flex: 1,
              backgroundColor: COLORS.surface,
              border: `1.5px solid ${COLORS.border}`,
              borderRadius: 24,
              padding: '28px 34px',
              boxShadow: '0 8px 24px rgba(22, 25, 24, 0.05)',
              opacity: card2Spring,
              transform: `translateY(${(1 - card2Spring) * 28}px)`,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span
                style={{
                  fontSize: 13,
                  fontWeight: 700,
                  letterSpacing: '0.08em',
                  color: COLORS.terracotta,
                  backgroundColor: COLORS.terracottaSoft,
                  padding: '5px 12px',
                  borderRadius: 999,
                }}
              >
                THE FRONTLINE BOTTLENECK
              </span>
              <span style={{ fontSize: 14, fontWeight: 600, color: COLORS.muted }}>
                After-Hours Burden
              </span>
            </div>
            <div
              style={{
                marginTop: 14,
                fontSize: 40,
                fontWeight: 700,
                letterSpacing: '-0.025em',
                color: COLORS.terracotta,
                lineHeight: 1.25,
              }}
            >
              7+ Apps, WhatsApp &amp; Paper Registers
            </div>
            <div
              style={{
                marginTop: 10,
                fontSize: 22,
                fontWeight: 600,
                color: COLORS.muted,
                lineHeight: 1.4,
              }}
            >
              → Midnight duplicate data entry across disconnected portals
            </div>
          </div>
        </div>

        {/* Central SunoASHA Emblem Lockup */}
        <div
          style={{
            backgroundColor: COLORS.surface,
            border: `1.5px solid ${COLORS.border}`,
            borderRadius: 24,
            padding: '28px 40px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 36,
            boxShadow: '0 12px 32px rgba(15, 76, 69, 0.08)',
            opacity: lockupSpring,
            transform: `translateY(${(1 - lockupSpring) * 24}px)`,
          }}
        >
          <SunoAshaLogo markSize={72} showHindi subtitle="One-Tap Voice Register Companion" />
          <div style={{ height: 68, width: 1.5, backgroundColor: COLORS.border }} />
          <div style={{ flex: 1 }}>
            <div
              style={{
                fontSize: 32,
                fontWeight: 700,
                color: COLORS.ink,
                letterSpacing: '-0.02em',
                lineHeight: 1.35,
              }}
            >
              “Speak once in Hindi, Hinglish, or English. Get every record ready.”
            </div>
            <div
              style={{
                marginTop: 6,
                fontSize: 20,
                fontWeight: 600,
                color: COLORS.teal,
                fontFamily: `${FONT_FAMILY_HINDI}, ${FONT_FAMILY_LATIN}, sans-serif`,
                lineHeight: 1.45,
              }}
            >
              एक बार हिंदी या हिंग्लिश में बोलिए — ऐप, रजिस्टर और व्हाट्सएप रिकॉर्ड तुरंत तैयार।
            </div>
          </div>
        </div>
      </div>

      {/* Lower Section (0:08–0:15): Zero-Config Terminal + Keyless App Header Transition */}
      {frame >= WT_S1_TERMINAL_IN && (
        <div
          style={{
            width: '100%',
            maxWidth: 1520,
            marginTop: 28,
            display: 'flex',
            gap: 28,
            opacity: phase2Spring,
            transform: `translateY(${(1 - phase2Spring) * 32}px)`,
          }}
        >
          {/* Minimal Terminal Card */}
          <div
            style={{
              flex: 1.15,
              backgroundColor: '#161918',
              borderRadius: 22,
              padding: '24px 30px',
              boxShadow: '0 18px 40px rgba(22, 25, 24, 0.16)',
              color: '#F7F6F2',
              fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: 16,
              }}
            >
              <div style={{ display: 'flex', gap: 8 }}>
                <div
                  style={{ width: 11, height: 11, borderRadius: '50%', backgroundColor: '#C85A32' }}
                />
                <div
                  style={{ width: 11, height: 11, borderRadius: '50%', backgroundColor: '#D6A64E' }}
                />
                <div
                  style={{ width: 11, height: 11, borderRadius: '50%', backgroundColor: '#1E6F50' }}
                />
              </div>
              <span style={{ fontSize: 13, color: '#9BA39F', fontWeight: 600 }}>
                SINGLE-COMMAND STARTUP • ZERO ENV KEYS REQUIRED
              </span>
            </div>

            <div
              style={{ fontSize: 24, fontWeight: 600, color: '#F7F6F2', letterSpacing: '0.01em' }}
            >
              {typedCmd}
              <span
                style={{
                  display: 'inline-block',
                  width: 11,
                  height: 24,
                  backgroundColor: COLORS.terracotta,
                  marginLeft: 6,
                  verticalAlign: 'middle',
                  opacity: Math.floor(frame / 10) % 2 === 0 ? 1 : 0,
                }}
              />
            </div>

            <div
              style={{
                marginTop: 16,
                fontSize: 22,
                fontWeight: 600,
                color: '#5DD39E',
                opacity: serverReadyOpacity,
              }}
            >
              ✓ Listening on http://localhost:8080
            </div>
            <div
              style={{
                marginTop: 6,
                fontSize: 16,
                color: '#B8C0BC',
                opacity: serverReadyOpacity,
              }}
            >
              → Stateless Node server + pre-compressed Workbox PWA ready
            </div>
          </div>

          {/* App Header + Keyless Offline Mode Preview Card */}
          <div
            style={{
              flex: 1,
              backgroundColor: COLORS.surface,
              border: `1.5px solid ${COLORS.teal}`,
              borderRadius: 22,
              padding: '24px 30px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              boxShadow: '0 14px 32px rgba(15, 76, 69, 0.08)',
            }}
          >
            {/* App Header Mock */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                backgroundColor: '#FAF9F6',
                border: `1px solid ${COLORS.border}`,
                borderRadius: 14,
                padding: '12px 16px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <SunoAshaMark size={30} />
                <span style={{ fontSize: 19, fontWeight: 700, color: COLORS.ink }}>
                  Suno<span style={{ color: COLORS.teal }}>ASHA</span>
                </span>
              </div>
              <div
                style={{
                  backgroundColor: COLORS.successBg,
                  color: COLORS.success,
                  padding: '6px 14px',
                  borderRadius: 999,
                  fontSize: 14,
                  fontWeight: 700,
                }}
              >
                ● तैयार / Ready
              </div>
            </div>

            {/* Keyless Banner */}
            <div
              style={{
                marginTop: 14,
                opacity: badgeSpring,
                transform: `translateY(${(1 - badgeSpring) * 10}px)`,
              }}
            >
              <div
                style={{
                  backgroundColor: '#E6F0EE',
                  border: `1px solid ${COLORS.teal}`,
                  borderRadius: 12,
                  padding: '12px 16px',
                  fontSize: 20,
                  fontWeight: 700,
                  color: COLORS.teal,
                }}
              >
                Basic mode • Keyless offline parser ready
              </div>
              <div
                style={{
                  marginTop: 14,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                }}
              >
                <span
                  style={{
                    backgroundColor: COLORS.teal,
                    color: COLORS.surface,
                    borderRadius: 999,
                    padding: '6px 14px',
                    fontSize: 15,
                    fontWeight: 700,
                  }}
                >
                  &lt; 130 KB gzipped PWA bundle
                </span>
                <span style={{ fontSize: 16, fontWeight: 600, color: COLORS.muted }}>
                  Zero API lock-in • Works on 2G/Offline
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
