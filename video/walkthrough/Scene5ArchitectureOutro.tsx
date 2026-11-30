import { Fragment } from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { SunoAshaLogo } from '../components/SunoAshaLogo';
import { COLORS, FONT_FAMILY_HINDI, FONT_FAMILY_LATIN, SPRING_CRISP } from '../constants';
import { WT_S5_LOCKUP_LOCAL } from './constants';

const ARCH_NODES = [
  {
    num: '01',
    tag: 'INPUT LAYER',
    title: 'Voice, Dictation & 1-Tap Demo',
    items: [
      'Web Speech API (hi-IN / en-IN)',
      'Gboard & Wispr Flow Dictation',
      '1-Tap Demo Scenarios',
    ],
    accent: COLORS.teal,
  },
  {
    num: '02',
    tag: 'EXTRACTION ENGINE',
    title: 'Offline Rules + Optional AI',
    items: [
      'Offline Rules Parser (Default)',
      'Optional Gemini 2.5 Flash (/api/extract)',
      'checks.ts & NHM followups.ts',
    ],
    accent: COLORS.teal,
  },
  {
    num: '03',
    tag: 'ZERO-PERSISTENCE GUARANTEE',
    title: 'Privacy & Clinical Boundaries',
    items: [
      'In-Memory Session Only',
      'No DB • No Transcript Logs',
      'No Medical Advice or Diagnosis',
    ],
    accent: COLORS.success,
  },
] as const;

export function Scene5ArchitectureOutro() {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const isLockupPhase = frame >= WT_S5_LOCKUP_LOCAL;

  const archOpacity = interpolate(frame, [WT_S5_LOCKUP_LOCAL - 22, WT_S5_LOCKUP_LOCAL], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const archScale = interpolate(frame, [WT_S5_LOCKUP_LOCAL - 22, WT_S5_LOCKUP_LOCAL], [1, 0.96], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const lockupSpring = spring({
    frame: Math.max(0, frame - WT_S5_LOCKUP_LOCAL),
    fps,
    config: SPRING_CRISP,
  });

  // Animated signal pulse across horizontal connectors (0 -> 1 loop)
  const pulsePos = (frame % 48) / 48;

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        position: 'relative',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: `${FONT_FAMILY_LATIN}, ${FONT_FAMILY_HINDI}, sans-serif`,
      }}
    >
      {/* Phase 1 (1:40 – 1:48): 3-Node Horizontal Architecture Flow Diagram */}
      {!isLockupPhase && (
        <div
          style={{
            width: '100%',
            maxWidth: 1640,
            padding: '0 80px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 44,
            opacity: archOpacity,
            transform: `scale(${archScale})`,
          }}
        >
          <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div
              style={{
                alignSelf: 'center',
                backgroundColor: COLORS.teal,
                color: COLORS.bg,
                borderRadius: 999,
                padding: '7px 20px',
                fontSize: 15,
                fontWeight: 700,
                letterSpacing: '0.06em',
              }}
            >
              STEP 04 / 04 • STATELESS PRIVACY ARCHITECTURE
            </div>
            <div
              style={{
                fontSize: 48,
                fontWeight: 700,
                color: COLORS.ink,
                letterSpacing: '-0.025em',
                lineHeight: 1.25,
              }}
            >
              Zero database. Keyless-first. Safe by design.
            </div>
            <div
              style={{
                fontSize: 23,
                fontWeight: 500,
                color: COLORS.muted,
                lineHeight: 1.45,
              }}
            >
              In-Memory Session Only • No DB • No Medical Advice
            </div>
          </div>

          {/* Horizontal 3-Node Pipeline */}
          <div
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'stretch',
              justifyContent: 'space-between',
            }}
          >
            {ARCH_NODES.map((node, idx) => {
              const cardSpring = spring({
                frame: Math.max(0, frame - idx * 24),
                fps,
                config: SPRING_CRISP,
              });

              return (
                <Fragment key={node.num}>
                  <div
                    style={{
                      flex: 1,
                      backgroundColor: COLORS.surface,
                      border: `2px solid ${node.num === '03' ? COLORS.success : COLORS.border}`,
                      borderRadius: 24,
                      padding: '28px 30px',
                      boxShadow: '0 14px 36px rgba(22, 25, 24, 0.06)',
                      opacity: cardSpring,
                      transform: `translateY(${(1 - cardSpring) * 28}px)`,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 14,
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                      }}
                    >
                      <span
                        style={{
                          fontSize: 13,
                          fontWeight: 700,
                          letterSpacing: '0.08em',
                          color: node.accent,
                          backgroundColor: node.num === '03' ? COLORS.successBg : '#E6F0EE',
                          padding: '5px 12px',
                          borderRadius: 999,
                        }}
                      >
                        {node.num} • {node.tag}
                      </span>
                    </div>

                    <div
                      style={{
                        fontSize: 25,
                        fontWeight: 700,
                        color: COLORS.ink,
                        letterSpacing: '-0.015em',
                        lineHeight: 1.3,
                      }}
                    >
                      {node.title}
                    </div>

                    <div
                      style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 4 }}
                    >
                      {node.items.map((item) => (
                        <div
                          key={item}
                          style={{
                            backgroundColor: '#FAF9F6',
                            border: `1px solid ${COLORS.border}`,
                            borderRadius: 12,
                            padding: '10px 14px',
                            fontSize: 17,
                            fontWeight: 600,
                            color: COLORS.ink,
                            lineHeight: 1.4,
                          }}
                        >
                          ● {item}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Connector line between nodes */}
                  {idx < 2 && (
                    <div
                      style={{
                        width: 56,
                        flexShrink: 0,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        position: 'relative',
                        opacity: cardSpring,
                      }}
                    >
                      <div
                        style={{
                          width: 40,
                          height: 3,
                          backgroundColor: COLORS.teal,
                          borderRadius: 2,
                          position: 'relative',
                        }}
                      >
                        <div
                          style={{
                            position: 'absolute',
                            top: -4,
                            left: `${pulsePos * 100}%`,
                            width: 11,
                            height: 11,
                            borderRadius: '50%',
                            backgroundColor: COLORS.terracotta,
                            transform: 'translateX(-50%)',
                          }}
                        />
                      </div>
                    </div>
                  )}
                </Fragment>
              );
            })}
          </div>
        </div>
      )}

      {/* Phase 2 (1:48 – 1:55): Centered Final Closing Lockup */}
      {isLockupPhase && (
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            textAlign: 'center',
            gap: 24,
            opacity: lockupSpring,
            transform: `translateY(${(1 - lockupSpring) * 24}px) scale(${0.96 + lockupSpring * 0.04})`,
            padding: '0 80px',
          }}
        >
          <SunoAshaLogo
            markSize={104}
            showHindi
            subtitle="सुनो आशा • Frontline Civic Voice Companion"
          />

          <div
            style={{
              marginTop: 8,
              fontSize: 52,
              fontWeight: 700,
              color: COLORS.ink,
              letterSpacing: '-0.025em',
              lineHeight: 1.25,
              maxWidth: 1120,
            }}
          >
            Voice-First Recordkeeping for India&apos;s ASHA Workers.
          </div>

          <div
            style={{
              fontSize: 28,
              fontWeight: 600,
              color: COLORS.teal,
              lineHeight: 1.45,
              fontFamily: `${FONT_FAMILY_HINDI}, ${FONT_FAMILY_LATIN}, sans-serif`,
            }}
          >
            एक बार बोलिए, हर सरकारी रिकॉर्ड तुरंत तैयार।
          </div>

          {/* Startup & Verification Pills */}
          <div style={{ marginTop: 12, display: 'flex', alignItems: 'center', gap: 18 }}>
            <div
              style={{
                backgroundColor: '#161918',
                color: '#F7F6F2',
                borderRadius: 14,
                padding: '14px 26px',
                fontSize: 21,
                fontWeight: 600,
                fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
                boxShadow: '0 8px 20px rgba(22, 25, 24, 0.14)',
              }}
            >
              $ docker compose up --build
            </div>
            <div
              style={{
                backgroundColor: COLORS.surface,
                border: `1.5px solid ${COLORS.teal}`,
                color: COLORS.teal,
                borderRadius: 14,
                padding: '14px 24px',
                fontSize: 19,
                fontWeight: 700,
              }}
            >
              Offline-First • Zero Data Stored • Open Source
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
