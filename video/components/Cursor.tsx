import { interpolate } from 'remotion';
import { COLORS } from '../constants';

interface CursorProps {
  x: number;
  y: number;
  scale?: number;
  opacity?: number;
  clickFrame?: number;
  currentFrame: number;
}

export function Cursor({ x, y, scale = 1, opacity = 1, clickFrame, currentFrame }: CursorProps) {
  const sinceClick = clickFrame !== undefined ? currentFrame - clickFrame : -1;
  const isClicking = sinceClick >= 0 && sinceClick <= 14;
  const pressScale = isClicking
    ? interpolate(sinceClick, [0, 5, 14], [1, 0.84, 1], { extrapolateRight: 'clamp' })
    : 1;

  const rippleProgress =
    sinceClick >= 0 && sinceClick <= 26
      ? interpolate(sinceClick, [0, 26], [0, 1], { extrapolateRight: 'clamp' })
      : 0;

  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        opacity,
        transform: `translate(-8px, -6px) scale(${scale * pressScale})`,
        transformOrigin: '8px 6px',
        pointerEvents: 'none',
        zIndex: 50,
      }}
    >
      {rippleProgress > 0 && rippleProgress < 1 && (
        <div
          style={{
            position: 'absolute',
            left: 8,
            top: 6,
            width: 72,
            height: 72,
            borderRadius: '50%',
            border: `4px solid ${COLORS.teal}`,
            transform: `translate(-50%, -50%) scale(${0.3 + rippleProgress * 1.15})`,
            opacity: 1 - rippleProgress,
          }}
        />
      )}
      <svg
        width="54"
        height="64"
        viewBox="0 0 36 44"
        style={{ filter: 'drop-shadow(0 8px 16px rgba(22, 25, 24, 0.25))' }}
      >
        <path
          d="M4 3 L4 34 L12 26 L18 39 L23 37 L17 24 L29 24 Z"
          fill={COLORS.ink}
          stroke="#FFFFFF"
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}
