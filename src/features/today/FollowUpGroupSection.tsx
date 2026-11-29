import { AlertTriangle, CalendarClock, Check } from 'lucide-react';
import { formatDisplayDate } from '../../lib/dates';
import { t } from '../../lib/i18n';
import type { FollowUp, FollowUpGroup, Lang } from '../../types';
import { GROUP_STYLE } from './followUpStyles';

export function FollowUpGroupSection({
  groupKey,
  label,
  items,
  lang,
  onMarkDone,
}: {
  groupKey: FollowUpGroup | 'done';
  label: string;
  items: FollowUp[];
  lang: Lang;
  onMarkDone: (id: string) => void;
}) {
  if (items.length === 0) return null;
  const copy = t(lang);
  const style = GROUP_STYLE[groupKey];
  const GroupIcon =
    groupKey === 'overdue' ? AlertTriangle : groupKey === 'done' ? Check : CalendarClock;

  return (
    <section aria-labelledby={`group-${groupKey}`} className="space-y-3">
      <h2
        id={`group-${groupKey}`}
        className={`flex items-center gap-2 text-[1.0625rem] font-bold ${style.pillText}`}
      >
        <GroupIcon aria-hidden="true" strokeWidth={1.75} className="h-5 w-5 shrink-0" />
        <span>{label}</span>
        <span className="tabular-nums rounded-[8px] border border-[var(--line)] bg-[var(--surface)] px-2 py-0.5 text-[0.8125rem] text-[var(--ink)]">
          {items.length}
        </span>
      </h2>
      <ul className="space-y-2.5">
        {items.map((item) => (
          <li key={item.id} className={`civic-card border-l-[3px] p-4 ${style.borderLeft}`}>
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-[8px] px-2.5 py-0.5 text-[0.75rem] font-semibold ${style.pillBg} ${style.pillText}`}
                  >
                    <span
                      aria-hidden="true"
                      className={`h-1.5 w-1.5 rounded-full ${style.dotBg}`}
                    />
                    <span>{label}</span>
                  </span>
                  <span className="tabular-nums text-[0.8125rem] font-semibold text-[var(--ink-muted)]">
                    {formatDisplayDate(item.dueDate, lang)}
                  </span>
                </div>
                <p className="pt-0.5 text-[1.0625rem] font-bold text-[var(--ink)]">
                  {item.personName}
                </p>
                <p className="text-[0.9375rem] text-[var(--ink-muted)]">{item.label}</p>
              </div>
              {!item.done && (
                <button
                  type="button"
                  onClick={() => {
                    onMarkDone(item.id);
                  }}
                  aria-label={`${copy.markDone}: ${item.personName} ${item.label}`}
                  className="touch-target inline-flex min-h-[48px] shrink-0 items-center gap-1.5 rounded-[10px] border border-[var(--line-strong)] bg-[var(--surface)] px-3.5 py-2 text-[0.875rem] font-semibold text-[var(--teal)] transition-colors duration-150 hover:border-[var(--teal)] hover:bg-[var(--teal-soft)]/50"
                >
                  <Check aria-hidden="true" strokeWidth={1.75} className="h-4 w-4" />
                  <span>{copy.markDone}</span>
                </button>
              )}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
