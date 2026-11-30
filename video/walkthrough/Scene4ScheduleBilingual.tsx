import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { COLORS, FONT_FAMILY_HINDI, FONT_FAMILY_LATIN, SPRING_CRISP } from '../constants';
import { PhoneViewport, SplitStage } from './SplitStage';
import { WT_S4_TAP_LANG_LOCAL, WT_S4_TAP_TODAY_LOCAL } from './constants';

const HBNC_DAYS = [3, 7, 14, 21, 28, 42] as const;
const CHILD_MONTHS = [3, 6, 9, 12, 15] as const;

export function Scene4ScheduleBilingual() {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const isTodayOpen = frame >= WT_S4_TAP_TODAY_LOCAL;
  const isEnglish = frame >= WT_S4_TAP_LANG_LOCAL;
  const lang = isEnglish ? 'en' : 'hi';

  // Cursor path:
  // 1) Tap Bottom Nav "आज" at (64, 737) when lf=45
  // 2) Tap Header Language pill "हिं | EN" at (348, 27) when lf=420
  let cursorX = 190;
  let cursorY = 620;
  let cursorOpacity = 1;
  let clickFrame: number | undefined;

  if (frame < 130) {
    const moveT = interpolate(frame, [10, 40], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    cursorX = interpolate(moveT, [0, 1], [190, 64]);
    cursorY = interpolate(moveT, [0, 1], [620, 737]);
    cursorOpacity = interpolate(frame, [85, 115], [1, 0], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    clickFrame = WT_S4_TAP_TODAY_LOCAL;
  } else {
    const moveT = interpolate(frame, [355, 412], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    cursorX = interpolate(moveT, [0, 1], [230, 348]);
    cursorY = interpolate(moveT, [0, 1], [260, 27]);
    cursorOpacity = interpolate(frame, [340, 360, 500, 535], [0, 1, 1, 0], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    clickFrame = WT_S4_TAP_LANG_LOCAL;
  }

  const todayEnter = spring({
    frame: Math.max(0, frame - WT_S4_TAP_TODAY_LOCAL),
    fps,
    config: SPRING_CRISP,
  });

  const telemetryRows = [
    {
      key: 'followups.ts',
      value: isTodayOpen
        ? 'HBNC [Days 3, 7, 14, 21, 28, 42] • Incentive ₹250'
        : 'ready to compute NHM milestone dates',
      tone: 'teal' as const,
    },
    {
      key: 'MoHFW_vaccines',
      value: 'Child Visits [3, 6, 9, 12, 15 mo] • ₹50/visit • BCG / OPV-0 / Penta-1',
      tone: 'default' as const,
    },
    {
      key: 'i18n.ts_locale',
      value: isEnglish
        ? 'EN (English UI active cleanly — zero reload)'
        : 'HI (हिन्दी UI — instant toggle to EN)',
      tone: isEnglish ? ('success' as const) : ('teal' as const),
    },
    {
      key: 'service_worker',
      value: 'Workbox Offline PWA Pre-Cached • No medical advice • In-memory only',
      tone: 'success' as const,
    },
  ];

  const captionText = isEnglish
    ? '1-tap bilingual switch: "Today’s Follow-Ups" • "Register Line" • "No medical advice • In-memory only"'
    : 'Auto-computed NHM HBNC Days 3–42 (₹250) + Child visits 3–15m (₹50/visit)';

  return (
    <SplitStage
      stepPill="STEP 03 / 04"
      sectionTag="Working Flow 3 • Official NHM Schedule & Bilingual Offline Mode"
      headlineEn="Official NHM schedules & instant Hindi–English toggle."
      headlineHi="एनएचएम फॉलो-अप शेड्यूल और एक टैप में द्विभाषी अनुभव"
      explanation="Every saved visit populates newborn HBNC milestone dates and MoHFW child immunization due dates automatically—all pre-cached inside an offline Workbox PWA."
      highlights={[
        {
          title: 'NHM / MoHFW Engine',
          detail: 'HBNC Days 3–42 (₹250) & child visits 3–15 mo (₹50/visit)',
        },
        {
          title: 'Instant i18n Switch',
          detail: 'Flip entire app between Hindi & English without losing state',
        },
        {
          title: '100% Offline Workbox PWA',
          detail: 'Static shell + deterministic parser run with zero signal',
        },
      ]}
      telemetryTitle="engine / nhm-schedules-and-offline-pwa"
      telemetryStatus={
        isEnglish
          ? { label: 'EN UI + OFFLINE READY ✓', tone: 'success' }
          : { label: 'SCHEDULE COMPUTED', tone: 'teal' }
      }
      telemetryRows={telemetryRows}
      captionText={captionText}
      phone={
        <PhoneViewport
          lang={lang}
          activeTab={isTodayOpen ? 'today' : 'speak'}
          cursor={{
            x: cursorX,
            y: cursorY,
            opacity: cursorOpacity,
            clickFrame,
            currentFrame: frame,
          }}
        >
          {!isTodayOpen ? (
            <SpeakQuickStub />
          ) : (
            <div
              style={{
                flex: 1,
                padding: '14px 14px 10px',
                display: 'flex',
                flexDirection: 'column',
                gap: 10,
                opacity: todayEnter,
                transform: `translateY(${(1 - todayEnter) * 14}px)`,
                fontFamily: `${FONT_FAMILY_LATIN}, ${FONT_FAMILY_HINDI}, sans-serif`,
              }}
            >
              {/* Title Row */}
              <div
                style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}
              >
                <span
                  style={{ fontSize: 17, fontWeight: 700, color: COLORS.ink, lineHeight: 1.35 }}
                >
                  {isEnglish ? "Today's Follow-Ups" : 'आज के फॉलो-अप'}
                </span>
                <span
                  style={{
                    backgroundColor: '#E6F0EE',
                    color: COLORS.teal,
                    borderRadius: 999,
                    padding: '4px 10px',
                    fontSize: 11,
                    fontWeight: 700,
                  }}
                >
                  {isEnglish ? 'Offline Ready' : 'ऑफ़लाइन तैयार'}
                </span>
              </div>

              {/* Register Line Quick Banner */}
              <div
                style={{
                  backgroundColor: COLORS.surface,
                  border: `1px solid ${COLORS.border}`,
                  borderRadius: 12,
                  padding: '9px 12px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 3,
                }}
              >
                <span style={{ fontSize: 11, fontWeight: 700, color: COLORS.teal }}>
                  {isEnglish ? 'Register Line' : 'रजिस्टर लाइन'}
                </span>
                <span style={{ fontSize: 13, fontWeight: 700, color: COLORS.ink }}>
                  {isEnglish
                    ? 'Sunita Infant | Day 3 | 2.8 kg | Healthy'
                    : 'सुनीता शिशु | दिन 3 | 2.8 kg | स्वस्थ'}
                </span>
              </div>

              {/* Card 1: Newborn HBNC Schedule */}
              <div
                style={{
                  backgroundColor: COLORS.surface,
                  border: `1.5px solid ${COLORS.teal}`,
                  borderRadius: 15,
                  padding: '12px 12px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 8,
                }}
              >
                <div
                  style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}
                >
                  <span style={{ fontSize: 14, fontWeight: 700, color: COLORS.ink }}>
                    {isEnglish ? 'Newborn HBNC Schedule' : 'नवजात विज़िट (HBNC)'}
                  </span>
                  <span
                    style={{
                      backgroundColor: COLORS.successBg,
                      color: COLORS.success,
                      borderRadius: 999,
                      padding: '3px 9px',
                      fontSize: 12,
                      fontWeight: 700,
                    }}
                  >
                    ₹250 NHM
                  </span>
                </div>

                {/* 6 Milestone Pills (Days 3, 7, 14, 21, 28, 42) */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 5 }}>
                  {HBNC_DAYS.map((day, idx) => {
                    const isDone = idx === 0;
                    const isNext = idx === 1;
                    return (
                      <div
                        key={day}
                        style={{
                          borderRadius: 9,
                          padding: '7px 2px',
                          textAlign: 'center',
                          backgroundColor: isDone ? COLORS.success : isNext ? '#E6F0EE' : '#FAF9F6',
                          border: isNext
                            ? `1.5px solid ${COLORS.teal}`
                            : `1px solid ${COLORS.border}`,
                          color: isDone ? '#FFFFFF' : isNext ? COLORS.teal : COLORS.ink,
                        }}
                      >
                        <div style={{ fontSize: 10, fontWeight: 600 }}>
                          {isEnglish ? 'Day' : 'दिन'}
                        </div>
                        <div style={{ fontSize: 13, fontWeight: 700 }}>{day}</div>
                      </div>
                    );
                  })}
                </div>

                <div
                  style={{ fontSize: 12, fontWeight: 600, color: COLORS.muted, lineHeight: 1.4 }}
                >
                  {isEnglish
                    ? 'Day 3 complete ✓ • Next visit: Day 7 • ₹250 milestone tracker'
                    : 'दिन 3 पूर्ण ✓ • अगली विज़िट: दिन 7 • 6 विज़िट पर ₹250 प्रोत्साहन'}
                </div>
              </div>

              {/* Card 2: Child Visits & Vaccines */}
              <div
                style={{
                  backgroundColor: COLORS.surface,
                  border: `1.5px solid ${COLORS.border}`,
                  borderRadius: 15,
                  padding: '12px 12px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 8,
                }}
              >
                <div
                  style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}
                >
                  <span style={{ fontSize: 14, fontWeight: 700, color: COLORS.ink }}>
                    {isEnglish ? 'Child Visits & Vaccines' : 'शिशु विज़िट व टीकाकरण'}
                  </span>
                  <span
                    style={{
                      backgroundColor: '#E6F0EE',
                      color: COLORS.teal,
                      borderRadius: 999,
                      padding: '3px 9px',
                      fontSize: 12,
                      fontWeight: 700,
                    }}
                  >
                    {isEnglish ? '₹50/visit' : '₹50/विज़िट'}
                  </span>
                </div>

                <div style={{ display: 'flex', gap: 6 }}>
                  {CHILD_MONTHS.map((m, idx) => (
                    <div
                      key={m}
                      style={{
                        flex: 1,
                        borderRadius: 8,
                        padding: '6px 4px',
                        textAlign: 'center',
                        backgroundColor: idx === 1 ? COLORS.teal : '#FAF9F6',
                        border: `1px solid ${idx === 1 ? COLORS.teal : COLORS.border}`,
                        color: idx === 1 ? '#FFFFFF' : COLORS.ink,
                        fontSize: 12,
                        fontWeight: 700,
                      }}
                    >
                      {m} {isEnglish ? 'mo' : 'माह'}
                    </div>
                  ))}
                </div>

                <div
                  style={{
                    backgroundColor: '#FAF9F6',
                    borderRadius: 9,
                    padding: '8px 10px',
                    fontSize: 12,
                    fontWeight: 600,
                    color: COLORS.ink,
                    lineHeight: 1.45,
                  }}
                >
                  {isEnglish
                    ? 'MoHFW Due: BCG ✓ • OPV-0 ✓ • Pentavalent-1 due in 4d'
                    : 'MoHFW टीके: BCG ✓ • OPV-0 ✓ • Pentavalent-1 (4 दिन में)'}
                </div>
              </div>

              {/* Guardrail Footer inside Today Tab */}
              <div
                style={{
                  marginTop: 'auto',
                  backgroundColor: COLORS.surface,
                  border: `1px solid ${COLORS.border}`,
                  borderRadius: 10,
                  padding: '8px 12px',
                  textAlign: 'center',
                  fontSize: 12,
                  fontWeight: 700,
                  color: COLORS.teal,
                }}
              >
                {isEnglish
                  ? 'No medical advice • In-memory only'
                  : 'कोई चिकित्सीय सलाह नहीं • केवल मेमोरी में'}
              </div>
            </div>
          )}
        </PhoneViewport>
      }
    />
  );
}

function SpeakQuickStub() {
  return (
    <div
      style={{
        flex: 1,
        padding: '18px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 12,
      }}
    >
      <div
        style={{
          backgroundColor: COLORS.successBg,
          border: `1.5px solid ${COLORS.success}`,
          borderRadius: 16,
          padding: '16px 20px',
          textAlign: 'center',
        }}
      >
        <div style={{ fontSize: 16, fontWeight: 700, color: COLORS.success }}>रिकॉर्ड सत्यापित ✓</div>
        <div style={{ fontSize: 13, fontWeight: 600, color: COLORS.ink, marginTop: 4 }}>
          अब “आज” टैब में फॉलो-अप शेड्यूल देखें
        </div>
      </div>
    </div>
  );
}
