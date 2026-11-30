import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { COLORS, FONT_FAMILY_HINDI, SPRING_CRISP } from '../constants';
import { PhoneViewport, SplitStage } from './SplitStage';
import {
  WT_S2_READBACK,
  WT_S2_READBACK_IN_LOCAL,
  WT_S2_REGISTER_LINE,
  WT_S2_SPEECH_END_LOCAL,
  WT_S2_SPEECH_START_LOCAL,
  WT_S2_TAP_CONFIRM_LOCAL,
  WT_S2_TAP_COPY_LOCAL,
  WT_S2_TAP_MIC_LOCAL,
  WT_S2_TRANSCRIPT,
  graphemeLength,
  sliceGraphemes,
} from './constants';

const TOTAL_S2_CLUSTERS = graphemeLength(WT_S2_TRANSCRIPT);

export function Scene2VoiceOutputs() {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const isListening = frame >= WT_S2_TAP_MIC_LOCAL && frame < WT_S2_READBACK_IN_LOCAL;
  const isReviewStage = frame >= WT_S2_READBACK_IN_LOCAL && frame < WT_S2_TAP_CONFIRM_LOCAL;
  const isOutputsStage = frame >= WT_S2_TAP_CONFIRM_LOCAL;
  const isCopied = frame >= WT_S2_TAP_COPY_LOCAL;

  // Live timer (00:01 -> 00:05) during active recording
  const recSeconds = Math.min(5, Math.max(1, Math.floor((frame - WT_S2_TAP_MIC_LOCAL) / 30) + 1));
  const timerLabel = `00:0${recSeconds}`;

  // Stream Devanagari transcript cleanly via grapheme clusters
  const typedCount = Math.floor(
    interpolate(frame, [WT_S2_SPEECH_START_LOCAL, WT_S2_SPEECH_END_LOCAL], [0, TOTAL_S2_CLUSTERS], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }),
  );
  const visibleTranscript = sliceGraphemes(WT_S2_TRANSCRIPT, typedCount);

  // Cursor path across 3 clicks:
  // 1) Tap Mic (190, 248) at lf=60
  // 2) Tap Confirm "सही है ✓" (190, 666) at lf=480
  // 3) Tap Copy on WhatsApp card (294, 585) at lf=700
  let cursorX = 278;
  let cursorY = 430;
  let cursorOpacity = 1;
  let clickFrame: number | undefined;

  if (frame < 130) {
    const moveT = interpolate(frame, [20, 52], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    cursorX = interpolate(moveT, [0, 1], [278, 190]);
    cursorY = interpolate(moveT, [0, 1], [430, 248]);
    cursorOpacity = interpolate(frame, [95, 125], [1, 0], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    clickFrame = WT_S2_TAP_MIC_LOCAL;
  } else if (frame < 560) {
    const moveT = interpolate(frame, [415, 468], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    cursorX = interpolate(moveT, [0, 1], [310, 190]);
    cursorY = interpolate(moveT, [0, 1], [520, 666]);
    cursorOpacity = interpolate(frame, [400, 420, 515, 545], [0, 1, 1, 0], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    clickFrame = WT_S2_TAP_CONFIRM_LOCAL;
  } else {
    const moveT = interpolate(frame, [640, 690], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    cursorX = interpolate(moveT, [0, 1], [190, 294]);
    cursorY = interpolate(moveT, [0, 1], [666, 585]);
    cursorOpacity = interpolate(frame, [620, 645, 790, 820], [0, 1, 1, 0], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    clickFrame = WT_S2_TAP_COPY_LOCAL;
  }

  const telemetryStatus: { label: string; tone: 'teal' | 'warn' | 'success' } = isCopied
    ? { label: 'COPIED TO CLIPBOARD ✓', tone: 'success' }
    : isOutputsStage
      ? { label: '3/3 OUTPUTS READY ✓', tone: 'success' }
      : isReviewStage
        ? { label: 'TTS READ-BACK ACTIVE', tone: 'teal' }
        : isListening
          ? { label: 'LISTENING hi-IN', tone: 'warn' }
          : { label: 'PARSER STANDBY', tone: 'teal' };

  const telemetryRows = [
    {
      key: 'asr_stream',
      value:
        frame < WT_S2_SPEECH_START_LOCAL ? 'idle (tap mic to start)' : `"${visibleTranscript}"`,
      tone: isListening ? ('warn' as const) : ('default' as const),
    },
    {
      key: 'parseHindi.ts',
      value:
        frame < WT_S2_READBACK_IN_LOCAL - 20
          ? 'awaiting complete utterance...'
          : '{ name: "आरुषि", ageMonths: 5, weightKg: 6.4, status: "टीका पूर्ण" }',
      tone: frame >= WT_S2_READBACK_IN_LOCAL - 20 ? ('teal' as const) : ('default' as const),
    },
    {
      key: 'speechSynthesis',
      value: isReviewStage
        ? '🔊 Speaking hi-IN: "सुना गया: आरुषि, उम्र 5 माह..."'
        : isOutputsStage
          ? 'Confirmed ✓ ("सही है") by ASHA worker'
          : 'Mandatory pre-save read-back queued',
      tone: isOutputsStage ? ('success' as const) : ('teal' as const),
    },
    {
      key: 'outputs.ts',
      value: isCopied
        ? 'App Entry ✓ | Register Line ✓ | WhatsApp Msg COPIED ✓'
        : isOutputsStage
          ? 'Generated: 1. App Entry • 2. Register Line • 3. WhatsApp'
          : 'Pending read-back confirmation',
      tone: isCopied ? ('success' as const) : ('default' as const),
    },
  ];

  const captionText = isListening
    ? 'Speaking in Hindi: "रमेश की बेटी आरुषि, 5 माह, वज़न 6.4 किलो, टीका पूरा"'
    : isReviewStage
      ? 'Voice Read-Back: "सुना गया: आरुषि, उम्र 5 माह, वज़न 6.4 किलो, टीकाकरण पूर्ण।"'
      : isCopied
        ? 'WhatsApp update copied in 1 tap — ready for PHC supervisor group'
        : undefined;

  return (
    <SplitStage
      stepPill="STEP 01 / 04"
      sectionTag="Working Flow 1 • Voice Capture to 3 Outputs"
      headlineEn="Speak once in Hindi. Verify by ear. Copy everywhere."
      headlineHi="एक बार बोलें, सुनकर जाँचें, और तीनों रिकॉर्ड तैयार पाएँ"
      explanation="Deterministic offline Hindi rules extract every visit detail immediately, enforce a spoken confirmation read-back, and format Portal, Register, and WhatsApp entries."
      highlights={[
        {
          title: 'Deterministic Parser',
          detail: 'parseHindi.ts handles Devanagari & Hinglish offline in <2 ms',
        },
        {
          title: 'Mandatory Voice Check',
          detail: 'speechSynthesis reads extracted values aloud before export',
        },
        {
          title: 'Zero Duplicate Typing',
          detail: 'Single confirmation produces 3 formatted civic outputs',
        },
      ]}
      telemetryTitle="engine / voice-capture-pipeline"
      telemetryStatus={telemetryStatus}
      telemetryRows={telemetryRows}
      captionText={captionText}
      phone={
        <PhoneViewport
          lang="hi"
          activeTab="speak"
          statusText={isListening ? 'सुन रही हूँ' : 'तैयार'}
          cursor={{
            x: cursorX,
            y: cursorY,
            opacity: cursorOpacity,
            clickFrame,
            currentFrame: frame,
          }}
        >
          {!isReviewStage && !isOutputsStage && (
            <HomeAndListeningBody
              frame={frame}
              isListening={isListening}
              timerLabel={timerLabel}
              visibleTranscript={visibleTranscript}
            />
          )}

          {isReviewStage && <ReviewReadBackBody frame={frame} fps={fps} />}

          {isOutputsStage && <OutputsReadyBody frame={frame} fps={fps} isCopied={isCopied} />}
        </PhoneViewport>
      }
    />
  );
}

interface HomeAndListeningBodyProps {
  frame: number;
  isListening: boolean;
  timerLabel: string;
  visibleTranscript: string;
}

function HomeAndListeningBody({
  frame,
  isListening,
  timerLabel,
  visibleTranscript,
}: HomeAndListeningBodyProps) {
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
      {/* Top Language Pill */}
      <div
        style={{
          display: 'flex',
          backgroundColor: '#EAE8E1',
          borderRadius: 12,
          padding: 3,
          fontSize: 12,
          fontWeight: 700,
        }}
      >
        <span
          style={{
            backgroundColor: COLORS.surface,
            color: COLORS.teal,
            borderRadius: 9,
            padding: '5px 14px',
            boxShadow: '0 1px 2px rgba(22,25,24,0.06)',
          }}
        >
          हिंदी (भारत)
        </span>
        <span style={{ color: COLORS.muted, padding: '5px 12px' }}>English (India)</span>
      </div>

      {/* Greeting */}
      <div style={{ marginTop: 18, textAlign: 'center' }}>
        <div
          style={{
            fontSize: 23,
            fontWeight: 700,
            color: COLORS.ink,
            lineHeight: 1.4,
            fontFamily: `${FONT_FAMILY_HINDI}, sans-serif`,
          }}
        >
          नमस्ते, मैं{' '}
          <span
            style={{
              color: COLORS.teal,
              borderBottom: `2.5px solid ${COLORS.teal}`,
              paddingBottom: 1,
            }}
          >
            सखी
          </span>{' '}
          हूँ
        </div>
        <div
          style={{
            marginTop: 4,
            fontSize: 13,
            fontWeight: 500,
            color: COLORS.muted,
            lineHeight: 1.45,
          }}
        >
          एक बार बोलिए, आपका पूरा रिकॉर्ड तैयार।
        </div>
      </div>

      {/* Interactive Mic Circle centered horizontally at x=190, vertical center around y=194 in body (248 in viewport!) */}
      <div
        style={{
          marginTop: 22,
          width: 112,
          height: 112,
          borderRadius: '50%',
          backgroundColor: isListening ? COLORS.terracotta : COLORS.teal,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: isListening
            ? '0 10px 24px rgba(200, 90, 50, 0.28)'
            : '0 8px 20px rgba(15, 76, 69, 0.22)',
          border: `4px solid ${isListening ? '#F9ECE7' : '#E6F0EE'}`,
        }}
      >
        {isListening ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: 5, height: 36 }}>
            {[0, 1, 2, 3, 4].map((bar) => {
              const h = 12 + Math.abs(Math.sin(frame * 0.34 + bar * 1.15)) * 22;
              return (
                <div
                  key={bar}
                  style={{
                    width: 4,
                    height: h,
                    borderRadius: 2,
                    backgroundColor: '#FFFFFF',
                  }}
                />
              );
            })}
          </div>
        ) : (
          <svg
            width="38"
            height="38"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="2"
          >
            <rect x="9" y="3" width="6" height="11" rx="3" />
            <path d="M5 11a7 7 0 0 0 14 0M12 18v3M8 21h8" strokeLinecap="round" />
          </svg>
        )}
      </div>

      {/* Status & Live Timer */}
      <div
        style={{
          marginTop: 10,
          fontSize: 15,
          fontWeight: 700,
          color: isListening ? COLORS.terracotta : COLORS.ink,
          lineHeight: 1.4,
        }}
      >
        {isListening ? `सुन रही हूँ... ${timerLabel}` : 'बोलने के लिए दबाइए'}
      </div>

      {/* Live Transcript Box when recording */}
      {isListening ? (
        <div
          style={{
            marginTop: 18,
            width: '100%',
            backgroundColor: COLORS.surface,
            border: `1.5px solid ${COLORS.terracotta}`,
            borderRadius: 16,
            padding: '14px 16px',
            boxShadow: '0 4px 14px rgba(200, 90, 50, 0.08)',
            minHeight: 104,
          }}
        >
          <div
            style={{
              fontSize: 11,
              fontWeight: 700,
              color: COLORS.terracotta,
              textTransform: 'uppercase',
              letterSpacing: '0.06em',
            }}
          >
            लाइव आवाज़ टेक्स्ट (Live Transcript)
          </div>
          <div
            style={{
              marginTop: 8,
              fontSize: 17,
              fontWeight: 600,
              color: COLORS.ink,
              lineHeight: 1.5,
              fontFamily: `${FONT_FAMILY_HINDI}, sans-serif`,
            }}
          >
            “{visibleTranscript || '...'}”
          </div>
        </div>
      ) : (
        <div
          style={{
            marginTop: 22,
            width: '100%',
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
          }}
        >
          <div style={{ display: 'flex', gap: 10 }}>
            <div
              style={{
                flex: 1,
                backgroundColor: COLORS.surface,
                border: `1px solid ${COLORS.border}`,
                borderRadius: 12,
                padding: '10px 12px',
                textAlign: 'center',
                fontSize: 13,
                fontWeight: 700,
                color: COLORS.ink,
              }}
            >
              ▶ डेमो सुनें
            </div>
            <div
              style={{
                flex: 1,
                backgroundColor: COLORS.surface,
                border: `1px solid ${COLORS.border}`,
                borderRadius: 12,
                padding: '10px 12px',
                textAlign: 'center',
                fontSize: 13,
                fontWeight: 700,
                color: COLORS.ink,
              }}
            >
              ✎ लिखकर दर्ज करें
            </div>
          </div>
          <div style={{ fontSize: 12, fontWeight: 700, color: COLORS.muted, marginTop: 4 }}>
            एक टैप में उदाहरण आज़माएँ
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            {['01 • नवजात विज़िट', '02 • 5 माह शिशु', '03 • वज़न पूछें', '04 • वज़न जाँच'].map((chip) => (
              <div
                key={chip}
                style={{
                  backgroundColor: COLORS.surface,
                  border: `1px solid ${COLORS.border}`,
                  borderRadius: 11,
                  padding: '9px 10px',
                  fontSize: 12,
                  fontWeight: 600,
                  color: COLORS.ink,
                }}
              >
                {chip}
              </div>
            ))}
          </div>
        </div>
      )}

      <div
        style={{
          marginTop: 'auto',
          fontSize: 11,
          fontWeight: 600,
          color: COLORS.muted,
          paddingTop: 8,
        }}
      >
        Basic mode • Keyless offline parser ready
      </div>
    </div>
  );
}

interface ReviewReadBackBodyProps {
  frame: number;
  fps: number;
}

function ReviewReadBackBody({ frame, fps }: ReviewReadBackBodyProps) {
  const enter = spring({
    frame: Math.max(0, frame - WT_S2_READBACK_IN_LOCAL),
    fps,
    config: SPRING_CRISP,
  });

  return (
    <div
      style={{
        flex: 1,
        padding: '16px 16px 0',
        display: 'flex',
        flexDirection: 'column',
        gap: 12,
        opacity: enter,
        transform: `translateY(${(1 - enter) * 16}px)`,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{ fontSize: 16, fontWeight: 700, color: COLORS.ink }}>रिकॉर्ड जाँच व पुष्टि</span>
        <span
          style={{
            backgroundColor: '#E6F0EE',
            color: COLORS.teal,
            borderRadius: 999,
            padding: '3px 10px',
            fontSize: 11,
            fontWeight: 700,
          }}
        >
          4/4 फ़ील्ड प्राप्त
        </span>
      </div>

      {/* Extracted Field Summary */}
      <div
        style={{
          backgroundColor: COLORS.surface,
          border: `1px solid ${COLORS.border}`,
          borderRadius: 16,
          padding: '12px 14px',
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 10,
        }}
      >
        {[
          ['नाम', 'आरुषि (रमेश की बेटी)'],
          ['उम्र', '5 माह'],
          ['वज़न', '6.4 किलो'],
          ['टीका स्थिति', 'टीका पूर्ण ✓'],
        ].map(([label, val]) => (
          <div
            key={label}
            style={{ backgroundColor: '#FAF9F6', borderRadius: 10, padding: '8px 10px' }}
          >
            <div style={{ fontSize: 11, fontWeight: 600, color: COLORS.muted }}>{label}</div>
            <div
              style={{
                fontSize: 14,
                fontWeight: 700,
                color: label === 'टीका स्थिति' ? COLORS.success : COLORS.ink,
                marginTop: 2,
                lineHeight: 1.4,
              }}
            >
              {val}
            </div>
          </div>
        ))}
      </div>

      {/* Mandatory Hindi Read-Back Bar */}
      <div
        style={{
          backgroundColor: COLORS.surface,
          border: `1.5px solid ${COLORS.teal}`,
          borderLeftWidth: 5,
          borderRadius: 16,
          padding: '14px 14px',
          boxShadow: '0 6px 18px rgba(15, 76, 69, 0.08)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span
            style={{
              backgroundColor: COLORS.teal,
              color: '#FFFFFF',
              borderRadius: 999,
              padding: '4px 12px',
              fontSize: 12,
              fontWeight: 700,
            }}
          >
            🔊 सुनकर जाँचें
          </span>
          {/* Simulated waveform caption */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 3, height: 18 }}>
            {[0, 1, 2, 3, 4, 5].map((b) => {
              const h = 5 + Math.abs(Math.sin(frame * 0.42 + b * 0.9)) * 12;
              return (
                <div
                  key={b}
                  style={{
                    width: 3,
                    height: h,
                    borderRadius: 2,
                    backgroundColor: COLORS.terracotta,
                  }}
                />
              );
            })}
          </div>
        </div>

        <div
          style={{
            marginTop: 10,
            fontSize: 15,
            fontWeight: 600,
            color: COLORS.ink,
            lineHeight: 1.5,
            fontFamily: `${FONT_FAMILY_HINDI}, sans-serif`,
          }}
        >
          “{WT_S2_READBACK}”
        </div>
      </div>

      {/* Pinned Confirmation CTA at exact bottom center (190, 666 in viewport) */}
      <div style={{ marginTop: 'auto', marginBottom: 16 }}>
        <div
          style={{
            height: 48,
            borderRadius: 14,
            backgroundColor: COLORS.teal,
            color: '#FFFFFF',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 16,
            fontWeight: 700,
            boxShadow: '0 6px 16px rgba(15, 76, 69, 0.22)',
          }}
        >
          सही है ✓
        </div>
      </div>
    </div>
  );
}

interface OutputsReadyBodyProps {
  frame: number;
  fps: number;
  isCopied: boolean;
}

function OutputsReadyBody({ frame, fps, isCopied }: OutputsReadyBodyProps) {
  const enter = spring({
    frame: Math.max(0, frame - WT_S2_TAP_CONFIRM_LOCAL),
    fps,
    config: SPRING_CRISP,
  });

  return (
    <div
      style={{
        flex: 1,
        padding: '14px 14px 10px',
        display: 'flex',
        flexDirection: 'column',
        gap: 10,
        opacity: enter,
        transform: `translateY(${(1 - enter) * 14}px)`,
      }}
    >
      {/* Top Row (28px) */}
      <div
        style={{
          height: 28,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <span style={{ fontSize: 15, fontWeight: 700, color: COLORS.ink }}>
          3 कॉपी-रेडी रिकॉर्ड तैयार
        </span>
        <span
          style={{
            backgroundColor: COLORS.successBg,
            color: COLORS.success,
            borderRadius: 999,
            padding: '3px 9px',
            fontSize: 11,
            fontWeight: 700,
          }}
        >
          सत्यापित ✓
        </span>
      </div>

      {/* Output Card 1: 1. ऐप एंट्री (158px) */}
      <div
        style={{
          height: 158,
          backgroundColor: COLORS.surface,
          border: `1.5px solid ${COLORS.border}`,
          borderRadius: 14,
          padding: '10px 12px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ fontSize: 13, fontWeight: 700, color: COLORS.teal }}>1. ऐप एंट्री</span>
          <span style={{ fontSize: 11, fontWeight: 600, color: COLORS.muted }}>
            e-Kavach / Portal
          </span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
          {[
            ['नाम', 'आरुषि'],
            ['उम्र', '5 माह'],
            ['वज़न', '6.4 kg'],
            ['स्थिति', 'टीका पूर्ण'],
          ].map(([k, v]) => (
            <div
              key={k}
              style={{ backgroundColor: '#FAF9F6', borderRadius: 8, padding: '5px 8px' }}
            >
              <span style={{ fontSize: 10, color: COLORS.muted, fontWeight: 600 }}>{k}: </span>
              <span style={{ fontSize: 12, color: COLORS.ink, fontWeight: 700 }}>{v}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Output Card 2: 2. रजिस्टर लाइन (110px) */}
      <div
        style={{
          height: 110,
          backgroundColor: COLORS.surface,
          border: `1.5px solid ${COLORS.border}`,
          borderRadius: 14,
          padding: '10px 12px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ fontSize: 13, fontWeight: 700, color: COLORS.teal }}>2. रजिस्टर लाइन</span>
          <span style={{ fontSize: 11, fontWeight: 600, color: COLORS.muted }}>
            कॉपी के लिए तैयार
          </span>
        </div>
        <div
          style={{
            backgroundColor: '#FAF9F6',
            borderRadius: 8,
            padding: '8px 10px',
            fontSize: 13,
            fontWeight: 700,
            color: COLORS.ink,
            lineHeight: 1.45,
          }}
        >
          {WT_S2_REGISTER_LINE}
        </div>
      </div>

      {/* Output Card 3: 3. व्हाट्सएप संदेश (222px; Copy button center = (294, 585)) */}
      <div
        style={{
          height: 222,
          backgroundColor: COLORS.surface,
          border: `1.5px solid ${isCopied ? COLORS.success : COLORS.teal}`,
          borderRadius: 14,
          padding: '12px 14px 14px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ fontSize: 13, fontWeight: 700, color: COLORS.teal }}>3. व्हाट्सएप संदेश</span>
          <span style={{ fontSize: 11, fontWeight: 600, color: COLORS.muted }}>
            Supervisor Group
          </span>
        </div>

        <div
          style={{
            backgroundColor: '#FAF9F6',
            borderRadius: 10,
            padding: '10px 12px',
            fontSize: 13,
            fontWeight: 600,
            color: COLORS.ink,
            lineHeight: 1.5,
          }}
        >
          नमस्ते दीदी, आज का शिशु रिकॉर्ड:
          <br />• नाम: आरुषि (5 माह) | वज़न: 6.4 kg
          <br />• स्थिति: टीका पूर्ण ✓
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span
            style={{
              fontSize: 12,
              fontWeight: 700,
              color: isCopied ? COLORS.success : COLORS.muted,
            }}
          >
            {isCopied ? 'व्हाट्सएप के लिए कॉपी हुआ' : '1-टैप शेयरिंग'}
          </span>

          <div
            style={{
              width: 116,
              height: 34,
              borderRadius: 9,
              backgroundColor: isCopied ? COLORS.success : COLORS.teal,
              color: '#FFFFFF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 13,
              fontWeight: 700,
            }}
          >
            {isCopied ? 'Copied ✓' : 'कॉपी करें'}
          </div>
        </div>
      </div>

      {/* Footer note */}
      <div
        style={{
          marginTop: 'auto',
          textAlign: 'center',
          fontSize: 11,
          fontWeight: 600,
          color: COLORS.muted,
        }}
      >
        कोई डेटा सेव नहीं • मेमोरी में
      </div>
    </div>
  );
}
