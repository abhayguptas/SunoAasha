import { AlertTriangle, CalendarClock, Check } from 'lucide-react';
import { formatDisplayDate } from '../../lib/dates';
import { t } from '../../lib/i18n';
import { useAppState } from '../../state/context';
import type { FollowUp, FollowUpGroup } from '../../types';

interface FollowUpListProps {
  groups: Record<FollowUpGroup, FollowUp[]>;
  onMarkDone: (id: string) => void;
}

const GROUP_CONFIG: {
  key: FollowUpGroup;
  borderClass: string;
  dotClass: string;
  accentClass: string;
  icon: typeof AlertTriangle;
}[] = [
  {
    key: 'overdue',
    borderClass: 'border-s-[var(--alert)]',
    dotClass: 'bg-[var(--alert)]',
    accentClass: 'text-[var(--alert)]',
    icon: AlertTriangle,
  },
  {
    key: 'this_week',
    borderClass: 'border-s-[var(--voice)]',
    dotClass: 'bg-[var(--voice)]',
    accentClass: 'text-[var(--ink)]',
    icon: CalendarClock,
  },
  {
    key: 'later',
    borderClass: 'border-s-[var(--teal)]',
    dotClass: 'bg-[var(--teal)]',
    accentClass: 'text-[var(--teal)]',
    icon: CalendarClock,
  },
];

export function FollowUpList({ groups, onMarkDone }: FollowUpListProps) {
  const { state } = useAppState();
  const copy = t(state.lang);

  const groupLabels: Record<FollowUpGroup, string> = {
    overdue: copy.overdue,
    this_week: copy.thisWeek,
    later: copy.later,
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        {GROUP_CONFIG.map(({ key, dotClass }) => (
          <span
            key={key}
            className="tabular-nums inline-flex items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--surface)] px-3 py-1 text-[0.875rem] font-semibold text-[var(--ink)]"
          >
            <span aria-hidden="true" className={`h-2 w-2 rounded-full ${dotClass}`} />
            <span>{groupLabels[key]}</span>
            <span className="text-[var(--ink-muted)]">{groups[key].length}</span>
          </span>
        ))}
      </div>

      {GROUP_CONFIG.map(({ key, borderClass, accentClass, icon: GroupIcon }) => {
        const items = groups[key];
        if (items.length === 0) return null;

        return (
          <section key={key} aria-labelledby={`group-${key}`} className="space-y-2.5">
            <h2
              id={`group-${key}`}
              className={`flex items-center gap-2 text-[1.0625rem] font-bold ${accentClass}`}
            >
              <GroupIcon aria-hidden="true" className="h-5 w-5 shrink-0" />
              <span>{groupLabels[key]}</span>
              <span className="tabular-nums rounded-full border border-[var(--line)] bg-[var(--surface)] px-2.5 py-0.5 text-[0.8125rem] text-[var(--ink)]">
                {items.length}
              </span>
            </h2>

            <ul className="divide-y divide-[var(--line)] overflow-hidden rounded-[var(--radius-input)] border border-[var(--line)] bg-[var(--surface)] shadow-xs">
              {items.map((item) => (
                <li
                  key={item.id}
                  className={`flex items-center justify-between gap-3 border-s-4 px-4 py-3.5 ${borderClass}`}
                >
                  <div className="min-w-0 flex-1">
                    <p className="font-bold text-[var(--ink)]">{item.personName}</p>
                    <p className="text-[0.9375rem] text-[var(--ink)]">{item.label}</p>
                    <p className="tabular-nums mt-0.5 text-[0.875rem] text-[var(--ink-muted)]">
                      {formatDisplayDate(item.dueDate, state.lang)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onMarkDone(item.id);
                    }}
                    aria-label={`${copy.markDone}: ${item.personName} ${item.label}`}
                    className="touch-target inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[var(--line)] bg-[var(--paper)] px-3.5 py-2 text-[0.9375rem] font-semibold text-[var(--teal)] hover:border-[var(--teal)]"
                  >
                    <Check aria-hidden="true" className="h-4 w-4" />
                    <span>{copy.markDone}</span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
