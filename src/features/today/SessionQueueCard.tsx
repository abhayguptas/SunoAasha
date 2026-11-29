import { Copy, FileText } from 'lucide-react';
import { formatPersonSummary } from '../../domain/asha/fields';
import { copyText } from '../../lib/clipboard';
import { t } from '../../lib/i18n';
import { useAppState } from '../../state/context';
import type { FollowUp, VisitRecord } from '../../types';
import { buildWhatsAppMessage } from '../outputs/templates';

interface SessionQueueCardProps {
  records: VisitRecord[];
  followUps: FollowUp[];
  todayIso: string;
}

export function SessionQueueCard({ records, followUps, todayIso }: SessionQueueCardProps) {
  const { state, dispatch } = useAppState();
  const copy = t(state.lang);

  if (records.length === 0) return null;

  const handleQuickCopy = (record: VisitRecord) => {
    const nextItem = followUps.find((f) => f.recordId === record.id && !f.done);
    const message = buildWhatsAppMessage(record, nextItem, todayIso, state.lang);
    void copyText(message).then((ok) => {
      dispatch({ type: 'SHOW_TOAST', message: ok ? copy.copied : copy.copyFailed });
    });
  };

  return (
    <div className="civic-card space-y-3 p-4 sm:p-5">
      <h2 className="text-[1.0625rem] font-bold text-[var(--ink)]">{copy.sessionQueueTitle}</h2>
      <ul className="divide-y divide-[var(--line)]">
        {records.slice(0, 4).map((record) => (
          <li
            key={record.id}
            className="flex items-center justify-between gap-3 py-3 first:pt-1 last:pb-1"
          >
            <div className="flex min-w-0 items-center gap-3">
              <span
                aria-hidden="true"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-[var(--teal-soft)] text-[var(--teal)]"
              >
                <FileText strokeWidth={1.75} className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <p className="truncate font-bold text-[var(--ink)]">{record.householdName}</p>
                <p className="tabular-nums truncate text-[0.875rem] text-[var(--ink-muted)]">
                  {formatPersonSummary(record, todayIso, state.lang)}
                  {typeof record.weightKg === 'number'
                    ? ` · ${record.weightKg} ${copy.kgUnit}`
                    : ''}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                handleQuickCopy(record);
              }}
              aria-label={`${copy.copyWhatsappShort}: ${record.householdName}`}
              className="touch-target inline-flex min-h-[48px] shrink-0 items-center gap-1.5 rounded-[10px] border border-[var(--line-strong)] bg-[var(--surface)] px-3.5 py-2 text-[0.875rem] font-semibold text-[var(--teal)] transition-colors duration-150 hover:border-[var(--teal)]"
            >
              <Copy aria-hidden="true" strokeWidth={1.75} className="h-4 w-4" />
              <span>{copy.copy}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
