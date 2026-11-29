import type { CSSProperties, ReactNode } from 'react';
import { COLORS } from '../constants';

interface PhoneMockupProps {
  children: ReactNode;
  width?: number;
  height?: number;
  style?: CSSProperties;
}

export function PhoneMockup({ children, width = 480, height = 960, style }: PhoneMockupProps) {
  return (
    <div
      style={{
        width,
        height,
        borderRadius: 56,
        backgroundColor: '#1E2220',
        padding: 14,
        boxShadow:
          '0 32px 72px rgba(22, 25, 24, 0.16), 0 8px 20px rgba(22, 25, 24, 0.08), inset 0 0 0 2px #343A37',
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
        ...style,
      }}
    >
      <div
        style={{
          flex: 1,
          borderRadius: 44,
          backgroundColor: COLORS.bg,
          overflow: 'hidden',
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          border: `1px solid ${COLORS.border}`,
        }}
      >
        {/* Minimal speaker / front camera pill */}
        <div
          style={{
            position: 'absolute',
            top: 12,
            left: '50%',
            transform: 'translateX(-50%)',
            width: 86,
            height: 22,
            borderRadius: 11,
            backgroundColor: '#161918',
            zIndex: 20,
          }}
        />
        <div
          style={{
            flex: 1,
            paddingTop: 42,
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
          }}
        >
          {children}
        </div>
      </div>
    </div>
  );
}
