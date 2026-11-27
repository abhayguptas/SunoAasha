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
      className="sheet-enter w-full max-w-[540px] rounded-[22px] border border-[var(--line)] bg-[var(--surface)] p-3 text-start shadow-sm"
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
          className="min-h-[52px] flex-1 resize-none rounded-[14px] bg-[var(--paper)] px-3.5 py-2.5 text-[1rem] text-[var(--ink)] placeholder:text-[var(--ink-muted)]"
        />
        <button
          type="submit"
          disabled={!value.trim()}
          aria-label={copy.submitText}
          className="touch-target orb-gradient inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-white shadow-xs transition-opacity disabled:opacity-45"
        >
          <SendHorizontal aria-hidden="true" className="h-5 w-5" />
        </button>
      </div>
    </form>
  );
}
