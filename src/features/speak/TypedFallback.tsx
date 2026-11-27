import { AlertTriangle, CalendarClock, Check, Mic } from 'lucide-react';
import { Button } from '../../components/Button';
import { DEMO_UTTERANCES } from '../../data/demoUtterances';
import { MAX_TRANSCRIPT_CHARS } from '../../lib/constants';
import { t } from '../../lib/i18n';
import { useAppState } from '../../state/context';

interface TypedFallbackProps {
  value: string;
  onChange: (next: string) => void;
  onSubmit: (text: string, source: 'text' | 'demo') => void;
}

const SAMPLE_ICONS = [Mic, CalendarClock, Mic, AlertTriangle] as const;

export function TypedFallback({ value, onChange, onSubmit }: TypedFallbackProps) {
  const { state } = useAppState();
  const copy = t(state.lang);

  return (
    <form
      className="sheet-enter w-full max-w-[540px] space-y-3 rounded-[20px] border border-[var(--line)] bg-[var(--surface)] p-4 text-start shadow-xs"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit(value, 'text');
      }}
    >
      <label htmlFor="visit-transcript-input" className="block text-[0.875rem] font-semibold">
        {copy.speechInputLabel}
      </label>
      <textarea
        id="visit-transcript-input"
        rows={3}
        maxLength={MAX_TRANSCRIPT_CHARS}
        value={value}
        onChange={(e) => {
          onChange(e.target.value);
        }}
        placeholder={copy.transcriptPlaceholder}
        className="w-full rounded-[var(--radius-input)] border border-[var(--line)] bg-[var(--paper)] px-4 py-3 text-[1rem] text-[var(--ink)] placeholder:text-[var(--ink-muted)]"
      />
      <div className="flex items-center justify-end">
        <Button
          type="submit"
          variant="primary"
          className="rounded-full px-5"
          icon={<Check aria-hidden="true" className="h-4 w-4" />}
          disabled={!value.trim()}
        >
          {copy.submitText}
        </Button>
      </div>
      <div className="border-t border-[var(--line)] pt-3">
        <p className="mb-2 text-[0.8125rem] font-semibold text-[var(--ink-muted)]">
          {copy.demoSamplesLabel}
        </p>
        <div className="flex flex-wrap gap-2">
          {DEMO_UTTERANCES.map((sample, index) => {
            const Icon = SAMPLE_ICONS[index] ?? Mic;
            return (
              <button
                key={index}
                type="button"
                onClick={() => {
                  onChange(sample);
                  onSubmit(sample, 'demo');
                }}
                className="touch-target inline-flex items-center gap-1.5 rounded-full border border-[var(--line)] bg-[var(--paper)] px-3.5 py-2 text-[0.875rem] font-semibold text-[var(--ink)] shadow-xs hover:border-[var(--teal)]"
              >
                <Icon
                  aria-hidden="true"
                  className={`h-3.5 w-3.5 ${index === 3 ? 'text-[var(--alert)]' : 'text-[var(--teal)]'}`}
                />
                <span>{copy.demoLabels[index]}</span>
              </button>
            );
          })}
        </div>
      </div>
    </form>
  );
}
