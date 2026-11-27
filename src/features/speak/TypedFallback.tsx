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

export function TypedFallback({ value, onChange, onSubmit }: TypedFallbackProps) {
  const { state } = useAppState();
  const copy = t(state.lang);

  return (
    <form
      className="w-full max-w-[520px] space-y-3 text-start"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit(value, 'text');
      }}
    >
      <label htmlFor="visit-transcript-input" className="block text-[0.9375rem] font-semibold">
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
        className="w-full rounded-[var(--radius-input)] border border-[var(--line)] bg-[var(--mist)] px-4 py-3 text-[1rem] text-[var(--ink)] placeholder:text-[var(--ink-muted)]"
      />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button type="submit" variant="primary" disabled={!value.trim()}>
          {copy.submitText}
        </Button>
      </div>
      <div className="pt-2">
        <p className="mb-2 text-[0.875rem] font-semibold text-[var(--ink-muted)]">
          {copy.demoSamplesLabel}
        </p>
        <div className="flex flex-wrap gap-2">
          {DEMO_UTTERANCES.map((sample, index) => (
            <button
              key={index}
              type="button"
              onClick={() => {
                onChange(sample);
                onSubmit(sample, 'demo');
              }}
              className="touch-target rounded-[var(--radius-btn)] border border-[var(--line)] bg-[var(--paper)] px-3 py-2 text-[0.875rem] font-semibold text-[var(--ink)] hover:border-[var(--teal)]"
            >
              {copy.demoLabels[index]}
            </button>
          ))}
        </div>
      </div>
    </form>
  );
}
