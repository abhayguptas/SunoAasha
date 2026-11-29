import { useState, type ReactNode } from 'react';
import { AlertTriangle, Check, Pencil, X } from 'lucide-react';
import { t } from '../../lib/i18n';
import { useAppState } from '../../state/context';

interface RecordRowProps {
  id: string;
  label: string;
  displayValue: string;
  flagged?: boolean;
  renderEditor: (onDone: () => void) => ReactNode;
}

export function RecordRow({
  id,
  label,
  displayValue,
  flagged = false,
  renderEditor,
}: RecordRowProps) {
  const { state } = useAppState();
  const copy = t(state.lang);
  const [editing, setEditing] = useState(false);

  return (
    <div className="py-3.5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5 text-[0.875rem] font-semibold text-[var(--ink-muted)]">
            <span>{label}</span>
            {flagged && (
              <span className="inline-flex items-center gap-1 text-[var(--alert)]">
                <AlertTriangle aria-hidden="true" strokeWidth={1.75} className="h-4 w-4" />
                <span>{copy.pleaseCheck}</span>
              </span>
            )}
          </div>
          {!editing && (
            <p
              className={`tabular-nums mt-0.5 text-[1.0625rem] font-semibold break-words ${
                flagged ? 'text-[var(--alert)]' : 'text-[var(--ink)]'
              }`}
            >
              {displayValue}
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={() => {
            setEditing((prev) => !prev);
          }}
          aria-expanded={editing}
          aria-controls={`${id}-editor`}
          aria-label={`${copy.editLabel} ${label}`}
          className="touch-target inline-flex shrink-0 items-center gap-1.5 rounded-[10px] px-3 py-2 text-[0.9375rem] font-semibold text-[var(--teal)] transition-colors duration-150 hover:bg-[var(--mist)]"
        >
          {editing ? (
            <>
              <X aria-hidden="true" strokeWidth={1.75} className="h-4 w-4" />
              <span>{copy.cancelEdit}</span>
            </>
          ) : (
            <>
              <Pencil aria-hidden="true" strokeWidth={1.75} className="h-4 w-4" />
              <span>{copy.editLabel}</span>
            </>
          )}
        </button>
      </div>

      {editing && (
        <div id={`${id}-editor`} className="mt-2.5 flex flex-col gap-2">
          {renderEditor(() => {
            setEditing(false);
          })}
        </div>
      )}
    </div>
  );
}

interface InlineEditActionsProps {
  onSave: () => void;
}

export function InlineEditSave({ onSave }: InlineEditActionsProps) {
  const { state } = useAppState();
  const copy = t(state.lang);

  return (
    <button
      type="button"
      onClick={onSave}
      className="touch-target inline-flex items-center justify-center gap-1.5 self-start rounded-[12px] bg-[var(--teal)] px-4 py-2 text-[0.9375rem] font-semibold text-[var(--teal-ink)] transition-colors duration-150 hover:bg-[var(--teal-hover)]"
    >
      <Check aria-hidden="true" strokeWidth={1.75} className="h-4 w-4" />
      <span>{copy.saveField}</span>
    </button>
  );
}
