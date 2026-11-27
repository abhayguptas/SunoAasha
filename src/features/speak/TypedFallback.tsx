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
      className="sheet-enter w-full max-w-[500px] rounded-2xl border border-slate-200/80 bg-white p-2.5 text-start shadow-[0_4px_20px_rgba(0,0,0,0.04)]"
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
          className="min-h-[50px] flex-1 resize-none rounded-xl border border-slate-100 bg-slate-50/70 px-3.5 py-2.5 text-[0.9375rem] text-slate-800 placeholder:text-slate-400 focus:border-purple-300 focus:bg-white focus:outline-none transition-colors"
        />
        <button
          type="submit"
          disabled={!value.trim()}
          aria-label={copy.submitText}
          className="touch-target inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--teal)] text-white shadow-2xs transition-all hover:bg-[var(--teal-bright)] disabled:opacity-40"
        >
          <SendHorizontal aria-hidden="true" className="h-4 w-4" />
        </button>
      </div>
    </form>
  );
}
