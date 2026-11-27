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
    <div className="flex flex-col items-center gap-3.5">
      <div className="orb-atmosphere relative flex h-[196px] w-[196px] items-center justify-center rounded-full sm:h-[212px] sm:w-[212px]">
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute h-[168px] w-[168px] rounded-full border-2 border-[var(--voice)]/35 bg-[var(--voice)]/20 transition-opacity sm:h-[184px] sm:w-[184px] ${
            isListening ? 'orb-ring-active opacity-60' : 'opacity-45'
          }`}
        />
        <button
          type="button"
          onClick={onPress}
          disabled={disabled || isProcessing}
          aria-pressed={isListening}
          aria-label={label}
          className="relative flex h-[144px] w-[144px] flex-col items-center justify-center gap-2 rounded-[var(--radius-orb)] border-4 border-[var(--surface)]/45 bg-[var(--voice)] text-[var(--ink-on-voice)] shadow-sm transition-transform active:scale-[0.97] disabled:opacity-75 sm:h-[160px] sm:w-[160px]"
        >
          {isListening ? (
            <>
              <svg
                aria-hidden="true"
                viewBox="0 0 64 40"
                className="h-10 w-16"
                xmlns="http://www.w3.org/2000/svg"
              >
                <g stroke="#10201F" strokeWidth="6" strokeLinecap="round">
                  <line x1="16" y1="10" x2="16" y2="30" className="orb-bar-1" />
                  <line x1="32" y1="4" x2="32" y2="36" className="orb-bar-2" />
                  <line x1="48" y1="10" x2="48" y2="30" className="orb-bar-3" />
                </g>
              </svg>
              <Square aria-hidden="true" className="h-4 w-4 fill-current" />
            </>
          ) : (
            <Mic aria-hidden="true" className="h-12 w-12 stroke-[2.15]" />
          )}
        </button>
      </div>

      <div aria-live="polite" className="flex min-h-[1.75rem] items-center gap-2 text-center">
        {isProcessing && (
          <RefreshCw
            aria-hidden="true"
            className="h-4 w-4 text-[var(--teal)] motion-safe:animate-spin"
          />
        )}
        <span className="text-[1.0625rem] font-semibold text-[var(--ink)]">{label}</span>
      </div>
    </div>
  );
}
