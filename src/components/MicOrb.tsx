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
      <div className="relative flex h-[140px] w-[140px] items-center justify-center rounded-full border border-slate-200 bg-white shadow-xs sm:h-[156px] sm:w-[156px]">
        {isListening && (
          <span
            aria-hidden="true"
            className="orb-ring-active pointer-events-none absolute inset-0 rounded-full border-2 border-[var(--teal)] opacity-60"
          />
        )}
        <button
          type="button"
          onClick={onPress}
          disabled={disabled || isProcessing}
          aria-pressed={isListening}
          aria-label={label}
          className={`relative flex h-[112px] w-[112px] flex-col items-center justify-center rounded-full transition-all duration-150 active:scale-95 disabled:opacity-75 sm:h-[124px] sm:w-[124px] ${
            isListening
              ? 'bg-[#b91c1c] text-white shadow-md'
              : 'bg-[var(--teal)] text-white shadow hover:bg-[#0d655e]'
          }`}
        >
          {isListening ? (
            <div className="flex flex-col items-center gap-1.5">
              <svg
                aria-hidden="true"
                viewBox="0 0 64 40"
                className="h-8 w-12"
                xmlns="http://www.w3.org/2000/svg"
              >
                <g stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round">
                  <line x1="16" y1="10" x2="16" y2="30" className="orb-bar-1" />
                  <line x1="32" y1="4" x2="32" y2="36" className="orb-bar-2" />
                  <line x1="48" y1="10" x2="48" y2="30" className="orb-bar-3" />
                </g>
              </svg>
              <Square aria-hidden="true" className="h-3 w-3 fill-white text-white" />
            </div>
          ) : (
            <Mic aria-hidden="true" className="h-10 w-10 stroke-[2.2]" />
          )}
        </button>
      </div>

      <div aria-live="polite" className="flex min-h-[1.25rem] items-center gap-1.5 text-center">
        {isProcessing && (
          <RefreshCw
            aria-hidden="true"
            className="h-3.5 w-3.5 text-[var(--teal)] motion-safe:animate-spin"
          />
        )}
        <span className="text-[0.9375rem] font-semibold text-slate-700">{label}</span>
      </div>
    </div>
  );
}
