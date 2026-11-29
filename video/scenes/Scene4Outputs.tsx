import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { Cursor } from '../components/Cursor';
import {
  CLICK_SCENE4_FRAME,
  COLORS,
  FONT_FAMILY_HINDI,
  FONT_FAMILY_LATIN,
  SCENE4_START,
  SPRING_CRISP,
} from '../constants';

interface CardItem {
  id: number;
  title: string;
  subtitle: string;
  body: string[];
  accentLeft?: boolean;
}

const CAROUSEL_CARDS: readonly CardItem[] = [
  {
    id: 1,
    title: '1. ऐप एंट्री',
    subtitle: 'POSHAN / पोर्टल के लिए',
    body: ['नाम: आरुषि (रमेश)', 'उम्र: 5 माह', 'वज़न: 6.4 kg', 'स्थिति: टीका पूर्ण'],
  },
  {
    id: 2,
    title: '2. रजिस्टर लाइन',
    subtitle: 'रजिस्टर कॉपी के लिए',
    body: ['आरुषि | 5 माह | 6.4 kg | टीका पूर्ण'],
    accentLeft: true,
  },
  {
    id: 3,
    title: '3. व्हाट्सएप संदेश',
    subtitle: 'सुपरवाइज़र रिपोर्ट',
    body: ['आज की विज़िट: रमेश परिवार', 'बच्ची आरुषि (5 माह), वज़न 6.4 kg', 'नोट: टीकाकरण पूर्ण'],
  },
  {
    id: 4,
    title: '4. आज के फॉलो-अप',
    subtitle: 'NHM शेड्यूल (दिन 3/7/14/21/28/42)',
    body: ['अगली विज़िट: 6 माह HBYC', 'MR-1 (9 माह) शेड्यूल तैयार'],
  },
];

export function Scene4Outputs() {
  const localFrame = useCurrentFrame();
  const globalFrame = SCENE4_START + localFrame;
  const { fps } = useVideoConfig();

  const clickLocal = CLICK_SCENE4_FRAME - SCENE4_START; // 210
  const enterSpring = spring({ frame: localFrame, fps, config: SPRING_CRISP });

  // Pan across all 4 cards (1->2->3->4) then center cleanly on Card 2 right before click
  const carouselOffsetX = interpolate(localFrame, [0, 115, 185], [560, -760, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const fanOut = spring({
    frame: Math.max(0, localFrame - clickLocal),
    fps,
    config: SPRING_CRISP,
  });

  const cursorOpacity = interpolate(
    localFrame,
    [135, 155, clickLocal + 18, clickLocal + 35],
    [0, 1, 1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );
  const cursorX = interpolate(localFrame, [135, clickLocal - 4], [880, 540], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const cursorY = interpolate(localFrame, [135, clickLocal - 4], [1480, 1020], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.bg,
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
      }}
    >
      {/* Kinetic Header */}
      <div
        style={{
          position: 'absolute',
          top: 150,
          left: 60,
          right: 60,
          textAlign: 'center',
          opacity: enterSpring,
          zIndex: 25,
        }}
      >
        <div
          style={{
            fontFamily: FONT_FAMILY_LATIN,
            fontSize: fanOut > 0.3 ? 84 : 62,
            fontWeight: 700,
            letterSpacing: '-0.03em',
            color: fanOut > 0.3 ? COLORS.teal : COLORS.ink,
            transform: `scale(${fanOut > 0.3 ? interpolate(fanOut, [0.3, 1], [0.85, 1]) : 1})`,
            lineHeight: 1.12,
          }}
        >
          {fanOut > 0.3 ? '3 Outputs. One Tap.' : 'Every Format Generated.'}
        </div>
      </div>

      {/* Horizontal Carousel -> Radial 3-Card Fan-Out */}
      {CAROUSEL_CARDS.map((card, idx) => {
        // Track centered around Card 2 (idx=1) when offsetX = 0
        const trackX = (idx - 1) * 490 + carouselOffsetX;
        const trackY = 80;
        const trackScale = 0.88;
        const trackRot = 0;

        // Fan-out target positions for first 3 cards; card 4 exits cleanly
        const fanTargets = [
          { x: -250, y: -115, scale: 0.82, rot: -7 },
          { x: 0, y: 270, scale: 0.96, rot: 0 },
          { x: 250, y: -115, scale: 0.82, rot: 7 },
          { x: 960, y: 80, scale: 0.72, rot: 12 },
        ];
        const target = fanTargets[idx] ?? fanTargets[0];

        const x = interpolate(fanOut, [0, 1], [trackX, target?.x ?? 0]);
        const y = interpolate(fanOut, [0, 1], [trackY, target?.y ?? 0]);
        const scale = interpolate(fanOut, [0, 1], [trackScale, target?.scale ?? 1]);
        const rot = interpolate(fanOut, [0, 1], [trackRot, target?.rot ?? 0]);
        const cardOpacity = idx === 3 ? enterSpring * (1 - fanOut) : enterSpring;

        return (
          <div
            key={card.id}
            style={{
              position: 'absolute',
              width: 450,
              backgroundColor: COLORS.surface,
              border: `2px solid ${idx === 1 && fanOut > 0.3 ? COLORS.teal : COLORS.border}`,
              borderLeft: card.accentLeft ? `7px solid ${COLORS.teal}` : undefined,
              borderRadius: 26,
              padding: '32px 28px',
              boxShadow:
                idx === 1 && fanOut > 0.3
                  ? '0 28px 64px rgba(15, 76, 69, 0.16)'
                  : '0 18px 42px rgba(22, 25, 24, 0.08)',
              transform: `translate(${x}px, ${y}px) scale(${scale}) rotate(${rot}deg)`,
              opacity: cardOpacity,
              zIndex: idx === 1 ? 20 : 10,
              display: 'flex',
              flexDirection: 'column',
              gap: 16,
            }}
          >
            <div>
              <div
                style={{
                  fontFamily: FONT_FAMILY_HINDI,
                  fontSize: 30,
                  fontWeight: 700,
                  color: COLORS.ink,
                  lineHeight: 1.4,
                }}
              >
                {card.title}
              </div>
              <div
                style={{
                  fontFamily: FONT_FAMILY_HINDI,
                  fontSize: 20,
                  fontWeight: 500,
                  color: COLORS.muted,
                  lineHeight: 1.4,
                }}
              >
                {card.subtitle}
              </div>
            </div>

            <div
              style={{
                borderTop: `1.5px solid ${COLORS.border}`,
                paddingTop: 16,
                display: 'flex',
                flexDirection: 'column',
                gap: 10,
              }}
            >
              {card.body.map((line) => (
                <div
                  key={line}
                  style={{
                    fontFamily: FONT_FAMILY_HINDI,
                    fontSize: 23,
                    fontWeight: 600,
                    fontVariantNumeric: 'tabular-nums',
                    color: COLORS.ink,
                    lineHeight: 1.45,
                    backgroundColor: card.accentLeft ? COLORS.bg : 'transparent',
                    padding: card.accentLeft ? '14px 16px' : 0,
                    borderRadius: 12,
                  }}
                >
                  {line}
                </div>
              ))}
            </div>
          </div>
        );
      })}

      <Cursor
        x={cursorX}
        y={cursorY}
        opacity={cursorOpacity}
        clickFrame={CLICK_SCENE4_FRAME}
        currentFrame={globalFrame}
      />
    </AbsoluteFill>
  );
}
