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
    <div className="space-y-3 rounded-[22px] border border-[var(--line)] bg-[var(--surface)] p-4 shadow-xs">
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
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[var(--teal-soft)] text-[var(--teal)]"
              >
                <FileText className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <p className="truncate font-bold text-[var(--ink)]">{record.householdName}</p>
                <p className="truncate text-[0.875rem] text-[var(--ink-muted)]">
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
              className="touch-target inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[var(--line)] bg-[var(--paper)] px-3 py-1.5 text-[0.8125rem] font-semibold text-[var(--teal)] hover:border-[var(--teal)]"
            >
              <Copy aria-hidden="true" className="h-3.5 w-3.5" />
              <span>{copy.copy}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
