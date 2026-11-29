import type { CSSProperties } from 'react';
import { COLORS, FONT_FAMILY_HINDI, FONT_FAMILY_LATIN } from '../constants';

interface SunoAshaMarkProps {
  size?: number;
  style?: CSSProperties;
}

export function SunoAshaMark({ size = 128, style }: SunoAshaMarkProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 128 128"
      xmlns="http://www.w3.org/2000/svg"
      style={style}
    >
      <rect width="128" height="128" rx="28" fill={COLORS.teal} />
      <g
        fill="none"
        stroke={COLORS.bg}
        strokeWidth="6"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M34 86 V54 C34 37.4 47.4 24 64 24 C80.6 24 94 37.4 94 54 V86" />
        <path d="M28 86 H100" />
        <line x1="50" y1="49" x2="50" y2="71" />
        <line x1="64" y1="43" x2="64" y2="77" />
        <line x1="78" y1="49" x2="78" y2="71" />
      </g>
    </svg>
  );
}

interface SunoAshaLogoProps {
  markSize?: number;
  showHindi?: boolean;
  subtitle?: string;
}

export function SunoAshaLogo({ markSize = 112, showHindi = true, subtitle }: SunoAshaLogoProps) {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 24,
      }}
    >
      <SunoAshaMark
        size={markSize}
        style={{
          boxShadow: '0 24px 56px rgba(15, 76, 69, 0.22)',
          borderRadius: (markSize * 28) / 128,
        }}
      />
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 10,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'baseline',
            gap: 18,
            fontFamily: FONT_FAMILY_LATIN,
          }}
        >
          <span
            style={{
              fontSize: 78,
              fontWeight: 700,
              letterSpacing: '-0.03em',
              color: COLORS.ink,
              lineHeight: 1.1,
            }}
          >
            Suno<span style={{ color: COLORS.teal }}>ASHA</span>
          </span>
          {showHindi && (
            <span
              style={{
                fontFamily: FONT_FAMILY_HINDI,
                fontSize: 48,
                fontWeight: 600,
                color: COLORS.teal,
                lineHeight: 1.4,
              }}
            >
              सुनो आशा
            </span>
          )}
        </div>
        {subtitle && (
          <div
            style={{
              fontFamily: FONT_FAMILY_LATIN,
              fontSize: 30,
              fontWeight: 500,
              color: COLORS.muted,
              textAlign: 'center',
              lineHeight: 1.35,
            }}
          >
            {subtitle}
          </div>
        )}
      </div>
    </div>
  );
}
