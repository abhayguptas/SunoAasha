import { Mic, RefreshCw, Sparkles, Square } from 'lucide-react';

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
    <div className="flex flex-col items-center gap-2.5">
      <div className="orb-atmosphere relative flex h-[160px] w-[160px] items-center justify-center rounded-full sm:h-[180px] sm:w-[180px]">
        {/* Soft atmospheric halo ring */}
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute h-[142px] w-[142px] rounded-full border border-purple-200/50 bg-white/40 transition-all duration-300 sm:h-[158px] sm:w-[158px] ${
            isListening ? 'orb-ring-active ring-4 ring-purple-200/60 opacity-90' : 'opacity-60'
          }`}
        />
        <button
          type="button"
          onClick={onPress}
          disabled={disabled || isProcessing}
          aria-pressed={isListening}
          aria-label={label}
          className="relative flex h-[116px] w-[116px] flex-col items-center justify-center rounded-full border-[1.5px] border-purple-200/80 bg-white text-[var(--teal)] shadow-[0_6px_28px_-4px_rgba(139,92,246,0.18),0_2px_8px_rgba(0,0,0,0.03)] transition-all duration-200 hover:border-purple-300 hover:shadow-[0_8px_32px_-4px_rgba(139,92,246,0.24)] active:scale-[0.97] disabled:opacity-75 sm:h-[128px] sm:w-[128px]"
        >
          {isListening ? (
            <div className="flex flex-col items-center gap-1.5">
              <svg
                aria-hidden="true"
                viewBox="0 0 64 40"
                className="h-8 w-12"
                xmlns="http://www.w3.org/2000/svg"
              >
                <g stroke="#7C3AED" strokeWidth="5" strokeLinecap="round">
                  <line x1="16" y1="10" x2="16" y2="30" className="orb-bar-1" />
                  <line x1="32" y1="4" x2="32" y2="36" className="orb-bar-2" />
                  <line x1="48" y1="10" x2="48" y2="30" className="orb-bar-3" />
                </g>
              </svg>
              <Square aria-hidden="true" className="h-3 w-3 fill-[#7C3AED] text-[#7C3AED]" />
            </div>
          ) : (
            <div className="relative flex items-center justify-center">
              <Mic aria-hidden="true" className="h-10 w-10 text-[var(--teal)] stroke-[2]" />
              <Sparkles
                aria-hidden="true"
                className="absolute -top-1 -right-2 h-4 w-4 text-purple-400"
              />
            </div>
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
        <span className="text-[0.875rem] font-medium text-[var(--ink-muted)]">{label}</span>
      </div>
    </div>
  );
}
