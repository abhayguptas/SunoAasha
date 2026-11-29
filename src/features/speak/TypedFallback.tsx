import { SendHorizontal } from 'lucide-react';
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
      className="sheet-enter civic-card w-full p-2.5 text-start"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit(value, 'text');
      }}
    >
      <label htmlFor="visit-transcript-input" className="sr-only">
        {copy.speechInputLabel}
      </label>
      <div className="flex items-end gap-2">
        <textarea
          id="visit-transcript-input"
          rows={2}
          maxLength={MAX_TRANSCRIPT_CHARS}
          value={value}
          onChange={(e) => {
            onChange(e.target.value);
          }}
          placeholder={copy.transcriptPlaceholder}
          className="min-h-[52px] flex-1 resize-none rounded-[10px] border border-[var(--line)] bg-[var(--paper)] px-3.5 py-2.5 text-[0.9375rem] text-[var(--ink)] placeholder:text-[var(--ink-muted)] transition-colors duration-150 focus:border-[var(--teal)] focus:bg-[var(--surface)] focus:outline-none"
        />
        <button
          type="submit"
          disabled={!value.trim()}
          aria-label={copy.submitText}
          className="touch-target inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-[12px] bg-[var(--teal)] text-[var(--teal-ink)] transition-colors duration-150 hover:bg-[var(--teal-hover)] disabled:opacity-40"
        >
          <SendHorizontal aria-hidden="true" strokeWidth={1.75} className="h-5 w-5" />
        </button>
      </div>
    </form>
  );
}
