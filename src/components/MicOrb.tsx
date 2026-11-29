import { useEffect, useState } from 'react';
import { Loader2, Mic } from 'lucide-react';
import { MS_PER_SECOND } from '../lib/constants';

interface MicOrbProps {
  mode: 'idle' | 'listening' | 'processing';
  label: string;
  stopLabel?: string;
  onPress: () => void;
  disabled?: boolean;
}

function formatElapsedSeconds(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function MicOrb({ mode, label, stopLabel, onPress, disabled = false }: MicOrbProps) {
  const isListening = mode === 'listening';
  const isProcessing = mode === 'processing';
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  useEffect(() => {
    if (!isListening) {
      setElapsedSeconds(0);
      return;
    }
    const startedAt = Date.now();
    const timer = window.setInterval(() => {
      setElapsedSeconds(Math.floor((Date.now() - startedAt) / MS_PER_SECOND));
    }, MS_PER_SECOND);
    return () => {
      window.clearInterval(timer);
    };
  }, [isListening]);

  const ariaText = isListening && stopLabel ? `${label} — ${stopLabel}` : label;

  return (
    <div className="flex flex-col items-center gap-3">
      <button
        type="button"
        onClick={onPress}
        disabled={disabled || isProcessing}
        aria-pressed={isListening}
        aria-label={ariaText}
        className={`flex h-[88px] w-[88px] items-center justify-center rounded-full border-4 transition-colors duration-200 ease-out active:scale-[0.98] disabled:cursor-wait disabled:opacity-90 ${
          isListening
            ? 'border-[var(--voice-ring)] bg-[var(--voice)] text-[var(--ink-on-voice)] hover:bg-[var(--voice-hover)]'
            : 'border-[var(--teal-soft)] bg-[var(--teal)] text-[var(--teal-ink)] hover:bg-[var(--teal-hover)]'
        }`}
      >
        {isListening ? (
          <span aria-hidden="true" className="flex h-7 items-center gap-[4px]">
            <span className="mic-eq-bar mic-eq-bar-1 h-4 w-[3px] rounded-full bg-white" />
            <span className="mic-eq-bar mic-eq-bar-2 h-7 w-[3px] rounded-full bg-white" />
            <span className="mic-eq-bar mic-eq-bar-3 h-5 w-[3px] rounded-full bg-white" />
            <span className="mic-eq-bar mic-eq-bar-4 h-7 w-[3px] rounded-full bg-white" />
            <span className="mic-eq-bar mic-eq-bar-5 h-3.5 w-[3px] rounded-full bg-white" />
          </span>
        ) : isProcessing ? (
          <Loader2
            aria-hidden="true"
            strokeWidth={1.75}
            className="h-8 w-8 text-white motion-safe:animate-spin"
          />
        ) : (
          <Mic aria-hidden="true" strokeWidth={1.75} className="h-8 w-8 text-white" />
        )}
      </button>

      <div aria-live="polite" className="flex min-h-[1.5rem] items-center gap-2 text-center">
        {isListening ? (
          <>
            <span className="tabular-nums text-[0.9375rem] font-semibold text-[var(--voice)]">
              {formatElapsedSeconds(elapsedSeconds)}
            </span>
            <span className="text-[0.9375rem] font-semibold text-[var(--ink)]">
              {stopLabel ?? label}
            </span>
          </>
        ) : (
          <span className="text-[0.9375rem] font-semibold text-[var(--ink)]">{label}</span>
        )}
      </div>
    </div>
  );
}
