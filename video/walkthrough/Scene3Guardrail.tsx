import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { COLORS, FONT_FAMILY_HINDI, SPRING_CRISP } from '../constants';
import { PhoneViewport, SplitStage } from './SplitStage';
import {
  WT_S3_FOLLOWUP_QUESTION,
  WT_S3_FIXED_OK_LOCAL,
  WT_S3_MISSING_BANNER_LOCAL,
  WT_S3_REPLY_18KG_LOCAL,
  WT_S3_TAP_DEMO1_LOCAL,
  WT_S3_TAP_FIX_LOCAL,
  WT_S3_TRANSCRIPT,
  WT_S3_WARNING_TEXT,
  WT_S3_WARN_BANNER_LOCAL,
} from './constants';

export function Scene3Guardrail() {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const isDemoSelected = frame >= WT_S3_TAP_DEMO1_LOCAL;
  const hasMissingPrompt = frame >= WT_S3_MISSING_BANNER_LOCAL && frame < WT_S3_WARN_BANNER_LOCAL;
  const has18KgReply = frame >= WT_S3_REPLY_18KG_LOCAL;
  const hasWarning = frame >= WT_S3_WARN_BANNER_LOCAL && frame < WT_S3_FIXED_OK_LOCAL;
  const isFixing = frame >= WT_S3_TAP_FIX_LOCAL && frame < WT_S3_FIXED_OK_LOCAL;
  const isFixed = frame >= WT_S3_FIXED_OK_LOCAL;

  // Cursor path:
  // 1) Tap "01 • नवजात विज़िट" chip at (102, 439) when lf=60
  // 2) Tap "सुधारें" button in Warning Card at (107, 392) when lf=660
  let cursorX = 240;
  let cursorY = 560;
  let cursorOpacity = 1;
  let clickFrame: number | undefined;

  if (frame < 140) {
    const moveT = interpolate(frame, [16, 52], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    cursorX = interpolate(moveT, [0, 1], [240, 102]);
    cursorY = interpolate(moveT, [0, 1], [560, 439]);
    cursorOpacity = interpolate(frame, [95, 130], [1, 0], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    clickFrame = WT_S3_TAP_DEMO1_LOCAL;
  } else {
    const moveT = interpolate(frame, [595, 650], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    cursorX = interpolate(moveT, [0, 1], [270, 107]);
    cursorY = interpolate(moveT, [0, 1], [520, 392]);
    cursorOpacity = interpolate(frame, [580, 600, 705, 735], [0, 1, 1, 0], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    clickFrame = WT_S3_TAP_FIX_LOCAL;
  }

  const telemetryStatus: { label: string; tone: 'teal' | 'warn' | 'success' } = isFixed
    ? { label: 'PLAUSIBILITY OK ✓', tone: 'success' }
    : hasWarning
      ? { label: 'NON-BLOCKING FLAG ⚠', tone: 'warn' }
      : isDemoSelected
        ? { label: 'SLOT FILLING ACTIVE', tone: 'teal' }
        : { label: 'READY FOR DEMO 01', tone: 'teal' };

  const telemetryRows = [
    {
      key: 'utterance',
      value: isDemoSelected ? `"${WT_S3_TRANSCRIPT}"` : 'waiting for Demo 01 tap...',
      tone: 'default' as const,
    },
    {
      key: 'slot_filler',
      value: isFixed
        ? 'weightKg: 2.8 ✓ (fixed by worker)'
        : has18KgReply
          ? 'weightKg: 18 (newborn age: 3 days)'
          : isDemoSelected
            ? 'missingFields: ["weightKg"] → Sakhi asks question'
            : 'idle',
      tone: hasWarning ? ('warn' as const) : isFixed ? ('success' as const) : ('teal' as const),
    },
    {
      key: 'checks.ts',
      value: isFixed
        ? 'newbornWeight [1.5, 5.5 kg] → PASSED (2.8 kg)'
        : hasWarning
          ? 'Flag: 18 kg atypical for newborn • Keep Anyway allowed'
          : 'Clinical range guardrails armed (never blocks saving)',
      tone: hasWarning ? ('warn' as const) : isFixed ? ('success' as const) : ('default' as const),
    },
  ];

  const captionText = hasMissingPrompt
    ? 'Sakhi asks only for what is missing: "बच्चे का वज़न कितना है?"'
    : hasWarning
      ? 'Warning highlights 18 kg anomaly with BOTH Fix ("सुधारें") and Keep Anyway ("फिर भी रखें")'
      : isFixed
        ? 'Worker updates weight to 2.8 kg — plausibility check passes ✓'
        : undefined;

  return (
    <SplitStage
      stepPill="STEP 02 / 04"
      sectionTag="Working Flow 2 • Missing-Field Follow-Up & Plausibility Check"
      headlineEn="Smart slot-filling. Honest, non-blocking checks."
      headlineHi="अधूरी जानकारी पर एक सवाल, और ग़लत वज़न पर विनम्र चेतावनी"
      explanation="When a detail is omitted, Sakhi asks one focused Hindi question. Out-of-range values trigger a non-blocking clinical check with both Fix and Keep Anyway options."
      highlights={[
        {
          title: 'Conversational Slot-Filling',
          detail: 'Prompts in natural Hindi only when a required field is missing',
        },
        {
          title: 'Clinical Bounds (checks.ts)',
          detail: 'Checks newborn weight against 1.5–5.5 kg safe bounds',
        },
        {
          title: 'Worker Autonomy First',
          detail: 'Flags anomalies visually — never locks or blocks saving',
        },
      ]}
      telemetryTitle="engine / slot-fill-and-guardrails"
      telemetryStatus={telemetryStatus}
      telemetryRows={telemetryRows}
      captionText={captionText}
      phone={
        <PhoneViewport
          lang="hi"
          activeTab="speak"
          statusText={isFixed ? 'सत्यापित' : hasWarning ? 'जाँच लें' : 'तैयार'}
          cursor={{
            x: cursorX,
            y: cursorY,
            opacity: cursorOpacity,
            clickFrame,
            currentFrame: frame,
          }}
        >
          {!isDemoSelected ? (
            <DemoPickerHomeBody />
          ) : (
            <GuardrailReviewBody
              frame={frame}
              fps={fps}
              hasMissingPrompt={hasMissingPrompt}
              has18KgReply={has18KgReply}
              hasWarning={hasWarning}
              isFixing={isFixing}
              isFixed={isFixed}
            />
          )}
        </PhoneViewport>
      }
    />
  );
}

function DemoPickerHomeBody() {
  return (
    <div
      style={{
        flex: 1,
        padding: '18px 18px 14px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
      }}
    >
      {/* Top Language Pill (30px) */}
      <div
        style={{
          height: 30,
          display: 'flex',
          alignItems: 'center',
          backgroundColor: '#EAE8E1',
          borderRadius: 10,
          padding: 3,
          fontSize: 12,
          fontWeight: 700,
        }}
      >
        <span
          style={{
            backgroundColor: COLORS.surface,
            color: COLORS.teal,
            borderRadius: 8,
            padding: '3px 12px',
          }}
        >
          हिंदी (भारत)
        </span>
        <span style={{ color: COLORS.muted, padding: '3px 10px' }}>English (India)</span>
      </div>

      {/* Fixed height Greeting (54px + 14px top) */}
      <div style={{ marginTop: 14, height: 54, textAlign: 'center' }}>
        <div style={{ fontSize: 22, fontWeight: 700, color: COLORS.ink, lineHeight: 1.35 }}>
          नमस्ते, मैं <span style={{ color: COLORS.teal }}>सखी</span> हूँ
        </div>
        <div style={{ fontSize: 12, fontWeight: 500, color: COLORS.muted, lineHeight: 1.4 }}>
          एक टैप में उदाहरण या माइक से शुरू करें
        </div>
      </div>

      {/* Fixed height Mic Orb + Label (112 + 18 + 10 + 22 = 162px) */}
      <div
        style={{
          marginTop: 18,
          width: 112,
          height: 112,
          borderRadius: '50%',
          backgroundColor: COLORS.teal,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          border: '4px solid #E6F0EE',
        }}
      >
        <svg
          width="36"
          height="36"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="2"
        >
          <rect x="9" y="3" width="6" height="11" rx="3" />
          <path d="M5 11a7 7 0 0 0 14 0M12 18v3M8 21h8" strokeLinecap="round" />
        </svg>
      </div>
      <div style={{ marginTop: 10, height: 22, fontSize: 14, fontWeight: 700, color: COLORS.ink }}>
        बोलने के लिए दबाइए
      </div>

      {/* Secondary buttons (38px + 18px) */}
      <div style={{ marginTop: 18, height: 38, width: '100%', display: 'flex', gap: 10 }}>
        <div
          style={{
            flex: 1,
            backgroundColor: COLORS.surface,
            border: `1px solid ${COLORS.border}`,
            borderRadius: 11,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 12,
            fontWeight: 700,
          }}
        >
          ▶ डेमो सुनें
        </div>
        <div
          style={{
            flex: 1,
            backgroundColor: COLORS.surface,
            border: `1px solid ${COLORS.border}`,
            borderRadius: 11,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 12,
            fontWeight: 700,
          }}
        >
          ✎ लिखकर दर्ज करें
        </div>
      </div>

      {/* Quick Scenarios Header (18 + 20 + 8) -> Row 1 starts at body y=362 (viewport y=416), chip height 46 => center (102, 439) */}
      <div
        style={{
          marginTop: 18,
          height: 20,
          width: '100%',
          fontSize: 12,
          fontWeight: 700,
          color: COLORS.muted,
        }}
      >
        एक टैप में उदाहरण आज़माएँ
      </div>
      <div
        style={{
          marginTop: 8,
          width: '100%',
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 10,
        }}
      >
        <div
          style={{
            height: 46,
            backgroundColor: '#E6F0EE',
            border: `1.5px solid ${COLORS.teal}`,
            borderRadius: 11,
            padding: '0 10px',
            display: 'flex',
            alignItems: 'center',
            fontSize: 12,
            fontWeight: 700,
            color: COLORS.teal,
          }}
        >
          डेमो 1: नवजात विज़िट
        </div>
        <div
          style={{
            height: 46,
            backgroundColor: COLORS.surface,
            border: `1px solid ${COLORS.border}`,
            borderRadius: 11,
            padding: '0 10px',
            display: 'flex',
            alignItems: 'center',
            fontSize: 12,
            fontWeight: 600,
            color: COLORS.ink,
          }}
        >
          02 • 5 माह शिशु
        </div>
        <div
          style={{
            height: 46,
            backgroundColor: COLORS.surface,
            border: `1px solid ${COLORS.border}`,
            borderRadius: 11,
            padding: '0 10px',
            display: 'flex',
            alignItems: 'center',
            fontSize: 12,
            fontWeight: 600,
            color: COLORS.ink,
          }}
        >
          03 • वज़न पूछें
        </div>
        <div
          style={{
            height: 46,
            backgroundColor: COLORS.surface,
            border: `1px solid ${COLORS.border}`,
            borderRadius: 11,
            padding: '0 10px',
            display: 'flex',
            alignItems: 'center',
            fontSize: 12,
            fontWeight: 600,
            color: COLORS.ink,
          }}
        >
          04 • वज़न जाँच
        </div>
      </div>
    </div>
  );
}

interface GuardrailReviewBodyProps {
  frame: number;
  fps: number;
  hasMissingPrompt: boolean;
  has18KgReply: boolean;
  hasWarning: boolean;
  isFixing: boolean;
  isFixed: boolean;
}

function GuardrailReviewBody({
  frame,
  fps,
  hasMissingPrompt,
  has18KgReply,
  hasWarning,
  isFixing,
  isFixed,
}: GuardrailReviewBodyProps) {
  const bannerSpring = spring({
    frame: Math.max(0, frame - WT_S3_MISSING_BANNER_LOCAL),
    fps,
    config: SPRING_CRISP,
  });
  const warnSpring = spring({
    frame: Math.max(0, frame - WT_S3_WARN_BANNER_LOCAL),
    fps,
    config: SPRING_CRISP,
  });

  return (
    <div
      style={{
        flex: 1,
        padding: '14px 16px',
        display: 'flex',
        flexDirection: 'column',
        gap: 10,
      }}
    >
      {/* Top Status Bar (28px) */}
      <div
        style={{
          height: 28,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <span style={{ fontSize: 14, fontWeight: 700, color: COLORS.ink }}>
          डेमो 1 • नवजात गृह विज़िट
        </span>
        <span
          style={{
            backgroundColor: isFixed
              ? COLORS.successBg
              : hasWarning
                ? COLORS.terracottaSoft
                : '#E6F0EE',
            color: isFixed ? COLORS.success : hasWarning ? COLORS.terracotta : COLORS.teal,
            borderRadius: 999,
            padding: '3px 10px',
            fontSize: 11,
            fontWeight: 700,
          }}
        >
          {isFixed ? 'वज़न सत्यापित ✓' : hasWarning ? 'जाँच चेतावनी' : 'वज़न अधूरा'}
        </span>
      </div>

      {/* Incomplete Transcript & Extracted Summary Card (Fixed height: 142px) */}
      <div
        style={{
          height: 142,
          backgroundColor: COLORS.surface,
          border: `1.5px solid ${COLORS.border}`,
          borderRadius: 14,
          padding: '10px 12px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}
      >
        <div
          style={{
            fontSize: 14,
            fontWeight: 600,
            color: COLORS.ink,
            lineHeight: 1.45,
            fontFamily: `${FONT_FAMILY_HINDI}, sans-serif`,
          }}
        >
          “{WT_S3_TRANSCRIPT}”
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 6 }}>
          <div style={{ backgroundColor: '#FAF9F6', borderRadius: 8, padding: '6px 8px' }}>
            <div style={{ fontSize: 10, color: COLORS.muted, fontWeight: 600 }}>नाम / माता</div>
            <div style={{ fontSize: 12, fontWeight: 700, color: COLORS.ink }}>सुनीता शिशु</div>
          </div>
          <div style={{ backgroundColor: '#FAF9F6', borderRadius: 8, padding: '6px 8px' }}>
            <div style={{ fontSize: 10, color: COLORS.muted, fontWeight: 600 }}>उम्र / दिन</div>
            <div style={{ fontSize: 12, fontWeight: 700, color: COLORS.ink }}>3 दिन (HBNC)</div>
          </div>
          <div
            style={{
              backgroundColor: isFixed
                ? COLORS.successBg
                : hasWarning
                  ? COLORS.terracottaSoft
                  : '#FAF9F6',
              borderRadius: 8,
              padding: '6px 8px',
            }}
          >
            <div style={{ fontSize: 10, color: COLORS.muted, fontWeight: 600 }}>वज़न</div>
            <div
              style={{
                fontSize: 12,
                fontWeight: 700,
                color: isFixed ? COLORS.success : has18KgReply ? COLORS.terracotta : COLORS.muted,
              }}
            >
              {isFixed ? '2.8 kg ✓' : has18KgReply ? '18 kg ⚠' : '— अधूरा'}
            </div>
          </div>
        </div>
      </div>

      {/* Stage A: Missing-Field Follow-Up Banner */}
      {hasMissingPrompt && (
        <div
          style={{
            backgroundColor: '#E6F0EE',
            border: `1.5px solid ${COLORS.teal}`,
            borderRadius: 16,
            padding: '14px 14px',
            opacity: bannerSpring,
            transform: `translateY(${(1 - bannerSpring) * 14}px)`,
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: COLORS.teal }}>
              अधूरी जानकारी • सखी पूछ रही है
            </span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 3, height: 16 }}>
              {[0, 1, 2, 3, 4].map((bar) => (
                <div
                  key={bar}
                  style={{
                    width: 3,
                    height: 5 + Math.abs(Math.sin(frame * 0.4 + bar)) * 10,
                    backgroundColor: COLORS.teal,
                    borderRadius: 2,
                  }}
                />
              ))}
            </div>
          </div>

          <div
            style={{
              fontSize: 17,
              fontWeight: 700,
              color: COLORS.ink,
              lineHeight: 1.45,
              fontFamily: `${FONT_FAMILY_HINDI}, sans-serif`,
            }}
          >
            सखी पूछ रही है: “{WT_S3_FOLLOWUP_QUESTION}”
          </div>

          {has18KgReply && (
            <div
              style={{
                backgroundColor: COLORS.surface,
                border: `1.5px solid ${COLORS.terracotta}`,
                borderRadius: 10,
                padding: '8px 12px',
                fontSize: 15,
                fontWeight: 700,
                color: COLORS.terracotta,
              }}
            >
              🎙 उत्तर सुना गया: “18 किलो”
            </div>
          )}
        </div>
      )}

      {/* Stage B: Non-Blocking Plausibility Warning Banner (top = 260, Fix button center = (107, 392)) */}
      {hasWarning && (
        <div
          style={{
            backgroundColor: COLORS.terracottaSoft,
            border: `1.5px solid ${COLORS.terracotta}`,
            borderRadius: 16,
            padding: 14,
            opacity: warnSpring,
            transform: `translateY(${(1 - warnSpring) * 12}px)`,
            display: 'flex',
            flexDirection: 'column',
            gap: 12,
          }}
        >
          <div style={{ height: 86, display: 'flex', flexDirection: 'column', gap: 6 }}>
            <div style={{ fontSize: 14, fontWeight: 700, color: COLORS.terracotta }}>
              ⚠️ जाँच लें (Plausibility Check)
            </div>
            <div
              style={{
                fontSize: 14,
                fontWeight: 600,
                color: COLORS.ink,
                lineHeight: 1.45,
                fontFamily: `${FONT_FAMILY_HINDI}, sans-serif`,
              }}
            >
              {WT_S3_WARNING_TEXT}
            </div>
          </div>

          {/* BOTH Non-Blocking Buttons (height: 40px -> center y = 392 in viewport) */}
          <div style={{ display: 'flex', gap: 10, height: 40 }}>
            <div
              style={{
                flex: 1,
                borderRadius: 10,
                backgroundColor: COLORS.teal,
                color: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 14,
                fontWeight: 700,
              }}
            >
              सुधारें
            </div>
            <div
              style={{
                flex: 1,
                borderRadius: 10,
                backgroundColor: COLORS.surface,
                border: `1.5px solid ${COLORS.terracotta}`,
                color: COLORS.terracotta,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 13,
                fontWeight: 700,
              }}
            >
              फिर भी रखें
            </div>
          </div>

          {isFixing && (
            <div
              style={{
                backgroundColor: COLORS.surface,
                border: `1px solid ${COLORS.teal}`,
                borderRadius: 10,
                padding: '7px 10px',
                fontSize: 13,
                fontWeight: 700,
                color: COLORS.teal,
              }}
            >
              🎙 नया उत्तर: “2.8 किलो”...
            </div>
          )}
        </div>
      )}

      {/* Stage C: Warning Resolved Cleanly to #1E6F50 */}
      {isFixed && (
        <div
          style={{
            backgroundColor: COLORS.successBg,
            border: `1.5px solid ${COLORS.success}`,
            borderRadius: 16,
            padding: '16px 14px',
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span
              style={{
                backgroundColor: COLORS.success,
                color: '#FFFFFF',
                borderRadius: 999,
                padding: '5px 14px',
                fontSize: 15,
                fontWeight: 700,
              }}
            >
              वज़न: 2.8 kg ✓
            </span>
            <span style={{ fontSize: 12, fontWeight: 700, color: COLORS.success }}>
              चेतावनी समाप्त
            </span>
          </div>
          <div style={{ fontSize: 14, fontWeight: 600, color: COLORS.ink, lineHeight: 1.45 }}>
            नवजात शिशु का वज़न सामान्य सीमा (1.5–5.5 kg) के भीतर सत्यापित।
          </div>
          <div
            style={{
              marginTop: 4,
              backgroundColor: COLORS.surface,
              borderRadius: 10,
              padding: '9px 12px',
              fontSize: 13,
              fontWeight: 700,
              color: COLORS.ink,
            }}
          >
            रजिस्टर लाइन: सुनीता शिशु | 3 दिन | 2.8 kg | स्वस्थ
          </div>
        </div>
      )}
    </div>
  );
}
