import { Mic, RefreshCw, Square } from 'lucide-react';

interface MicOrbProps {
  mode: 'idle' | 'listening' | 'processing';
  label: string;
  onPress: () => void;
  disabled?: boolean;
}

export function MicOrb({ mode, label, onPress, disabled = false }: MicOrbProps) {
  const isListening = mode === 'listening';
  const isProcessing = mode === 'processing';

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="orb-atmosphere relative flex h-[178px] w-[178px] items-center justify-center rounded-full sm:h-[196px] sm:w-[196px]">
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute h-[156px] w-[156px] rounded-full border-2 border-[var(--teal-bright)]/35 bg-[var(--teal-soft)]/70 transition-opacity sm:h-[172px] sm:w-[172px] ${
            isListening ? 'orb-ring-active opacity-75' : 'opacity-65'
          }`}
        />
        <button
          type="button"
          onClick={onPress}
          disabled={disabled || isProcessing}
          aria-pressed={isListening}
          aria-label={label}
          className="orb-gradient relative flex h-[132px] w-[132px] flex-col items-center justify-center gap-2 rounded-[var(--radius-orb)] border-4 border-[var(--surface)] text-[var(--ink-on-voice)] shadow-md transition-transform active:scale-[0.97] disabled:opacity-75 sm:h-[144px] sm:w-[144px]"
        >
          {isListening ? (
            <>
              <svg
                aria-hidden="true"
                viewBox="0 0 64 40"
                className="h-9 w-14"
                xmlns="http://www.w3.org/2000/svg"
              >
                <g stroke="#FFFFFF" strokeWidth="6" strokeLinecap="round">
                  <line x1="16" y1="10" x2="16" y2="30" className="orb-bar-1" />
                  <line x1="32" y1="4" x2="32" y2="36" className="orb-bar-2" />
                  <line x1="48" y1="10" x2="48" y2="30" className="orb-bar-3" />
                </g>
              </svg>
              <Square aria-hidden="true" className="h-3.5 w-3.5 fill-current" />
            </>
          ) : (
            <Mic aria-hidden="true" className="h-11 w-11 stroke-[2.15]" />
          )}
        </button>
      </div>

      <div aria-live="polite" className="flex min-h-[1.5rem] items-center gap-2 text-center">
        {isProcessing && (
          <RefreshCw
            aria-hidden="true"
            className="h-4 w-4 text-[var(--teal)] motion-safe:animate-spin"
          />
        )}
        <span className="text-[0.9375rem] font-semibold text-[var(--ink-muted)]">{label}</span>
      </div>
    </div>
  );
}
