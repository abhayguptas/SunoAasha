import type { ReactNode } from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import { Cursor } from '../components/Cursor';
import { PhoneMockup } from '../components/PhoneMockup';
import { SunoAshaMark } from '../components/SunoAshaLogo';
import { COLORS, FONT_FAMILY_HINDI, FONT_FAMILY_LATIN } from '../constants';
import {
  WT_LEFT_STAGE_WIDTH,
  WT_PHONE_HEIGHT,
  WT_PHONE_WIDTH,
  WT_RIGHT_STAGE_WIDTH,
  WT_TOTAL_FRAMES,
  WT_VIEWPORT_HEIGHT,
  WT_VIEWPORT_WIDTH,
} from './constants';

interface WalkthroughBackdropProps {
  children: ReactNode;
}

export function WalkthroughBackdrop({ children }: WalkthroughBackdropProps) {
  const frame = useCurrentFrame();
  const progressPct = interpolate(frame, [0, WT_TOTAL_FRAMES], [0, 100], {
    extrapolateRight: 'clamp',
  });

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        backgroundColor: COLORS.bg,
        backgroundImage: `radial-gradient(${COLORS.border} 1.6px, transparent 1.6px)`,
        backgroundSize: '28px 28px',
        position: 'relative',
        overflow: 'hidden',
        fontFamily: `${FONT_FAMILY_LATIN}, ${FONT_FAMILY_HINDI}, sans-serif`,
        color: COLORS.ink,
      }}
    >
      {/* Persistent Top-Right Progress Pill */}
      <div
        style={{
          position: 'absolute',
          top: 28,
          right: 36,
          zIndex: 60,
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          backgroundColor: COLORS.surface,
          border: `1.5px solid ${COLORS.border}`,
          borderRadius: 999,
          padding: '8px 18px',
          boxShadow: '0 2px 8px rgba(22, 25, 24, 0.05)',
        }}
      >
        <div
          style={{
            width: 8,
            height: 8,
            borderRadius: '50%',
            backgroundColor: COLORS.teal,
          }}
        />
        <span
          style={{ fontSize: 15, fontWeight: 700, color: COLORS.ink, letterSpacing: '-0.01em' }}
        >
          SunoASHA
        </span>
        <span style={{ fontSize: 15, color: COLORS.muted }}>•</span>
        <span style={{ fontSize: 15, fontWeight: 600, color: COLORS.teal }}>
          Live Product Walkthrough
        </span>
      </div>

      {children}

      {/* Persistent 4px bottom timeline progress bar */}
      <div
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          height: 4,
          backgroundColor: COLORS.border,
          zIndex: 70,
        }}
      >
        <div
          style={{
            height: '100%',
            width: `${progressPct}%`,
            backgroundColor: COLORS.teal,
          }}
        />
      </div>
    </div>
  );
}

export interface PhoneCursorState {
  x: number;
  y: number;
  opacity?: number;
  clickFrame?: number;
  currentFrame: number;
}

interface PhoneViewportProps {
  children: ReactNode;
  lang: 'hi' | 'en';
  activeTab: 'today' | 'speak' | 'about';
  statusText?: string;
  cursor?: PhoneCursorState;
}

export function PhoneViewport({
  children,
  lang,
  activeTab,
  statusText,
  cursor,
}: PhoneViewportProps) {
  const readyLabel = statusText ?? (lang === 'hi' ? 'तैयार' : 'Ready');
  const todayLabel = lang === 'hi' ? 'आज' : 'Today';
  const speakLabel = lang === 'hi' ? 'बोलिए' : 'Speak';
  const aboutLabel = lang === 'hi' ? 'जानकारी' : 'About';

  return (
    <PhoneMockup width={WT_PHONE_WIDTH} height={WT_PHONE_HEIGHT}>
      <div
        style={{
          position: 'relative',
          width: WT_VIEWPORT_WIDTH,
          height: WT_VIEWPORT_HEIGHT,
          display: 'flex',
          flexDirection: 'column',
          backgroundColor: COLORS.bg,
          fontFamily: `${FONT_FAMILY_LATIN}, ${FONT_FAMILY_HINDI}, sans-serif`,
        }}
      >
        {/* App Header (54px) */}
        <div
          style={{
            height: 54,
            padding: '0 14px',
            backgroundColor: COLORS.surface,
            borderBottom: `1px solid ${COLORS.border}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexShrink: 0,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <SunoAshaMark size={26} />
            <span
              style={{
                fontSize: 16,
                fontWeight: 700,
                letterSpacing: '-0.02em',
                color: COLORS.ink,
              }}
            >
              Suno<span style={{ color: COLORS.teal }}>ASHA</span>
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 5,
                backgroundColor: COLORS.successBg,
                borderRadius: 999,
                padding: '4px 10px',
                fontSize: 12,
                fontWeight: 600,
                color: COLORS.success,
                lineHeight: 1.4,
              }}
            >
              <span
                style={{
                  width: 6,
                  height: 6,
                  borderRadius: '50%',
                  backgroundColor: COLORS.success,
                }}
              />
              {readyLabel}
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                backgroundColor: '#EFEDE7',
                border: `1px solid ${COLORS.border}`,
                borderRadius: 8,
                padding: 2,
                fontSize: 12,
                fontWeight: 700,
                lineHeight: 1.3,
              }}
            >
              <span
                style={{
                  padding: '3px 7px',
                  borderRadius: 6,
                  backgroundColor: lang === 'hi' ? COLORS.surface : 'transparent',
                  color: lang === 'hi' ? COLORS.ink : COLORS.muted,
                  boxShadow: lang === 'hi' ? '0 1px 2px rgba(22,25,24,0.08)' : 'none',
                }}
              >
                हिं
              </span>
              <span
                style={{
                  padding: '3px 7px',
                  borderRadius: 6,
                  backgroundColor: lang === 'en' ? COLORS.surface : 'transparent',
                  color: lang === 'en' ? COLORS.ink : COLORS.muted,
                  boxShadow: lang === 'en' ? '0 1px 2px rgba(22,25,24,0.08)' : 'none',
                }}
              >
                EN
              </span>
            </div>
          </div>
        </div>

        {/* Main Scrollable Stage */}
        <div
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
            position: 'relative',
          }}
        >
          {children}
        </div>

        {/* Docked Bottom Nav (62px) */}
        <div
          style={{
            height: 62,
            backgroundColor: COLORS.surface,
            borderTop: `1px solid ${COLORS.border}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-around',
            padding: '0 8px',
            flexShrink: 0,
          }}
        >
          <NavTabItem label={todayLabel} active={activeTab === 'today'} kind="today" />
          <NavTabItem label={speakLabel} active={activeTab === 'speak'} kind="speak" />
          <NavTabItem label={aboutLabel} active={activeTab === 'about'} kind="about" />
        </div>

        {cursor && (
          <Cursor
            x={cursor.x}
            y={cursor.y}
            scale={0.74}
            opacity={cursor.opacity ?? 1}
            clickFrame={cursor.clickFrame}
            currentFrame={cursor.currentFrame}
          />
        )}
      </div>
    </PhoneMockup>
  );
}

interface NavTabItemProps {
  label: string;
  active: boolean;
  kind: 'today' | 'speak' | 'about';
}

function NavTabItem({ label, active, kind }: NavTabItemProps) {
  const isPill = active;
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
        minWidth: 96,
        height: 40,
        borderRadius: 12,
        backgroundColor: isPill ? COLORS.teal : 'transparent',
        color: isPill ? COLORS.surface : COLORS.muted,
        fontSize: 13,
        fontWeight: 700,
        lineHeight: 1.4,
      }}
    >
      {kind === 'today' && (
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <rect x="3" y="4" width="18" height="18" rx="3" />
          <path d="M16 2v4M8 2v4M3 10h18" />
        </svg>
      )}
      {kind === 'speak' && (
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <rect x="9" y="3" width="6" height="11" rx="3" />
          <path d="M5 11a7 7 0 0 0 14 0M12 18v3M8 21h8" strokeLinecap="round" />
        </svg>
      )}
      {kind === 'about' && (
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <circle cx="12" cy="12" r="9" />
          <path d="M12 16v-4M12 8h.01" strokeLinecap="round" />
        </svg>
      )}
      <span>{label}</span>
    </div>
  );
}

export interface TelemetryLine {
  key: string;
  value: string;
  tone?: 'default' | 'teal' | 'warn' | 'success';
}

interface SplitStageProps {
  phone: ReactNode;
  stepPill: string;
  sectionTag: string;
  headlineEn: string;
  headlineHi: string;
  explanation: string;
  highlights: readonly { title: string; detail: string }[];
  telemetryTitle: string;
  telemetryStatus: { label: string; tone: 'teal' | 'warn' | 'success' };
  telemetryRows: readonly TelemetryLine[];
  captionText?: string;
}

export function SplitStage({
  phone,
  stepPill,
  sectionTag,
  headlineEn,
  headlineHi,
  explanation,
  highlights,
  telemetryTitle,
  telemetryStatus,
  telemetryRows,
  captionText,
}: SplitStageProps) {
  const statusColors =
    telemetryStatus.tone === 'warn'
      ? { bg: COLORS.terracottaSoft, fg: COLORS.terracotta }
      : telemetryStatus.tone === 'success'
        ? { bg: COLORS.successBg, fg: COLORS.success }
        : { bg: '#E6F0EE', fg: COLORS.teal };

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'row',
        alignItems: 'center',
      }}
    >
      {/* Left Stage (42% width = 806px) */}
      <div
        style={{
          width: WT_LEFT_STAGE_WIDTH,
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          paddingTop: 28,
          position: 'relative',
        }}
      >
        {phone}
        {captionText && (
          <div
            style={{
              marginTop: 14,
              backgroundColor: COLORS.surface,
              border: `1px solid ${COLORS.border}`,
              borderRadius: 10,
              padding: '6px 14px',
              fontSize: 14,
              fontWeight: 600,
              color: COLORS.muted,
              lineHeight: 1.4,
              maxWidth: WT_PHONE_WIDTH,
              textAlign: 'center',
            }}
          >
            {captionText}
          </div>
        )}
      </div>

      {/* Right Stage (58% width = 1114px) */}
      <div
        style={{
          width: WT_RIGHT_STAGE_WIDTH,
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          padding: '84px 72px 48px 24px',
          gap: 24,
        }}
      >
        {/* Step Pill Row */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div
            style={{
              backgroundColor: COLORS.teal,
              color: COLORS.bg,
              borderRadius: 999,
              padding: '7px 18px',
              fontSize: 15,
              fontWeight: 700,
              letterSpacing: '0.06em',
            }}
          >
            {stepPill}
          </div>
          <span
            style={{
              fontSize: 16,
              fontWeight: 600,
              color: COLORS.muted,
              letterSpacing: '0.02em',
              textTransform: 'uppercase',
            }}
          >
            {sectionTag}
          </span>
        </div>

        {/* Bilingual Headline + 2-Line Explanation */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div
            style={{
              fontSize: 44,
              fontWeight: 700,
              letterSpacing: '-0.025em',
              lineHeight: 1.25,
              color: COLORS.ink,
            }}
          >
            {headlineEn}
          </div>
          <div
            style={{
              fontSize: 28,
              fontWeight: 700,
              lineHeight: 1.45,
              color: COLORS.teal,
              fontFamily: `${FONT_FAMILY_HINDI}, ${FONT_FAMILY_LATIN}, sans-serif`,
            }}
          >
            {headlineHi}
          </div>
          <div
            style={{
              fontSize: 21,
              fontWeight: 500,
              lineHeight: 1.5,
              color: COLORS.muted,
              maxWidth: 940,
            }}
          >
            {explanation}
          </div>
        </div>

        {/* Engineering Highlight Pills */}
        <div style={{ display: 'flex', gap: 14 }}>
          {highlights.map((item) => (
            <div
              key={item.title}
              style={{
                flex: 1,
                backgroundColor: COLORS.surface,
                border: `1.5px solid ${COLORS.border}`,
                borderRadius: 16,
                padding: '14px 18px',
                boxShadow: '0 2px 6px rgba(22, 25, 24, 0.03)',
              }}
            >
              <div style={{ fontSize: 15, fontWeight: 700, color: COLORS.ink, lineHeight: 1.4 }}>
                {item.title}
              </div>
              <div
                style={{
                  marginTop: 4,
                  fontSize: 14,
                  fontWeight: 500,
                  color: COLORS.muted,
                  lineHeight: 1.45,
                }}
              >
                {item.detail}
              </div>
            </div>
          ))}
        </div>

        {/* Live Engine Telemetry Card */}
        <div
          style={{
            backgroundColor: COLORS.surface,
            border: `1.5px solid ${COLORS.border}`,
            borderRadius: 20,
            padding: '20px 24px',
            boxShadow: '0 10px 28px rgba(22, 25, 24, 0.05)',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              paddingBottom: 14,
              borderBottom: `1px solid ${COLORS.border}`,
              marginBottom: 14,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: 3,
                  backgroundColor: COLORS.teal,
                }}
              />
              <span
                style={{
                  fontSize: 16,
                  fontWeight: 700,
                  color: COLORS.ink,
                  fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
                }}
              >
                {telemetryTitle}
              </span>
            </div>
            <span
              style={{
                backgroundColor: statusColors.bg,
                color: statusColors.fg,
                borderRadius: 999,
                padding: '5px 14px',
                fontSize: 14,
                fontWeight: 700,
                lineHeight: 1.4,
              }}
            >
              {telemetryStatus.label}
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {telemetryRows.map((row) => {
              const valColor =
                row.tone === 'warn'
                  ? COLORS.terracotta
                  : row.tone === 'success'
                    ? COLORS.success
                    : row.tone === 'teal'
                      ? COLORS.teal
                      : COLORS.ink;
              return (
                <div
                  key={row.key}
                  style={{
                    display: 'flex',
                    alignItems: 'baseline',
                    justifyContent: 'space-between',
                    gap: 18,
                    backgroundColor: '#FAF9F6',
                    border: `1px solid #ECEAE3`,
                    borderRadius: 10,
                    padding: '9px 14px',
                  }}
                >
                  <span
                    style={{
                      fontSize: 14,
                      fontWeight: 600,
                      color: COLORS.muted,
                      fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
                      flexShrink: 0,
                    }}
                  >
                    {row.key}
                  </span>
                  <span
                    style={{
                      fontSize: 16,
                      fontWeight: 700,
                      color: valColor,
                      lineHeight: 1.45,
                      textAlign: 'right',
                      fontFamily: `${FONT_FAMILY_LATIN}, ${FONT_FAMILY_HINDI}, sans-serif`,
                    }}
                  >
                    {row.value}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
