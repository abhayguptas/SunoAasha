import { useState } from 'react';
import { AlertTriangle, CalendarClock, Check } from 'lucide-react';
import { formatDisplayDate } from '../../lib/dates';
import { t } from '../../lib/i18n';
import { useAppState } from '../../state/context';
import type { FollowUp, FollowUpGroup } from '../../types';

interface FollowUpListProps {
  groups: Record<FollowUpGroup, FollowUp[]>;
  doneItems: FollowUp[];
  onMarkDone: (id: string) => void;
}

type FilterKey = 'all' | FollowUpGroup | 'done';

const CARD_STYLE: Record<
  FollowUpGroup | 'done',
  {
    cardBg: string;
    dotBg: string;
    badgeText: string;
    tickActive: string;
    filledTicks: number;
  }
> = {
  overdue: {
    cardBg: 'bg-[var(--alert-bg)]',
    dotBg: 'bg-[var(--alert)]',
    badgeText: 'text-[var(--alert)]',
    tickActive: 'bg-[var(--alert)]',
    filledTicks: 16,
  },
  this_week: {
    cardBg: 'bg-[var(--peach-bg)]',
    dotBg: 'bg-[var(--peach)]',
    badgeText: 'text-[var(--peach)]',
    tickActive: 'bg-[var(--peach)]',
    filledTicks: 12,
  },
  later: {
    cardBg: 'bg-[var(--teal-soft)]',
    dotBg: 'bg-[var(--teal)]',
    badgeText: 'text-[var(--teal)]',
    tickActive: 'bg-[var(--teal)]',
    filledTicks: 6,
  },
  done: {
    cardBg: 'bg-[var(--ok-bg)]',
    dotBg: 'bg-[var(--ok)]',
    badgeText: 'text-[var(--ok)]',
    tickActive: 'bg-[var(--ok)]',
    filledTicks: 18,
  },
};

const TICK_INDICES = Array.from({ length: 18 }, (_, i) => i);

export function FollowUpList({ groups, doneItems, onMarkDone }: FollowUpListProps) {
  const { state } = useAppState();
  const copy = t(state.lang);
  const [filter, setFilter] = useState<FilterKey>('all');

  const labels: Record<FollowUpGroup | 'done', string> = {
    overdue: copy.overdue,
    this_week: copy.thisWeek,
    later: copy.later,
    done: copy.doneBadge,
  };

  const renderGroup = (key: FollowUpGroup | 'done', items: FollowUp[]) => {
    if (items.length === 0) return null;
    const style = CARD_STYLE[key];
    const GroupIcon = key === 'overdue' ? AlertTriangle : key === 'done' ? Check : CalendarClock;

    return (
      <section key={key} aria-labelledby={`group-${key}`} className="space-y-3">
        <h2
          id={`group-${key}`}
          className={`flex items-center gap-2 text-[1.0625rem] font-bold ${style.badgeText}`}
        >
          <GroupIcon aria-hidden="true" className="h-5 w-5 shrink-0" />
          <span>{labels[key]}</span>
          <span className="tabular-nums rounded-full border border-[var(--line)] bg-[var(--surface)] px-2.5 py-0.5 text-[0.8125rem] text-[var(--ink)]">
            {items.length}
          </span>
        </h2>

        <ul className="space-y-3">
          {items.map((item) => (
            <li
              key={item.id}
              className={`rounded-2xl border border-slate-200/80 p-4 shadow-[0_2px_8px_rgba(0,0,0,0.02)] ${style.cardBg}`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1 space-y-1">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full bg-[var(--surface)] px-2.5 py-0.5 text-[0.75rem] font-bold ${style.badgeText}`}
                  >
                    <span aria-hidden="true" className={`h-2 w-2 rounded-full ${style.dotBg}`} />
                    <span>{labels[key]}</span>
                  </span>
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
                    className="touch-target inline-flex shrink-0 items-center gap-1.5 rounded-full border border-purple-200/80 bg-white px-3.5 py-1.5 text-[0.875rem] font-semibold text-[var(--teal)] shadow-2xs hover:bg-purple-50 transition-colors"
                  >
                    <Check aria-hidden="true" className="h-4 w-4" />
                    <span>{copy.markDone}</span>
                  </button>
                )}
              </div>

              <div className="mt-3 flex items-center justify-between gap-3 pt-1">
                <div aria-hidden="true" className="flex items-center gap-1">
                  {TICK_INDICES.map((idx) => (
                    <span
                      key={idx}
                      className={`h-3.5 w-1 rounded-full ${
                        idx < style.filledTicks ? style.tickActive : 'bg-[var(--ink)]/15'
                      }`}
                    />
                  ))}
                </div>
                <span className="tabular-nums text-[0.875rem] font-semibold text-[var(--ink)]">
                  {formatDisplayDate(item.dueDate, state.lang)}
                </span>
              </div>
            </li>
          ))}
        </ul>
      </section>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          aria-pressed={filter === 'all'}
          onClick={() => {
            setFilter('all');
          }}
          className={`min-h-[40px] rounded-full border px-3.5 py-1 text-[0.875rem] font-semibold ${
            filter === 'all'
              ? 'border-[var(--teal)] bg-[var(--teal)] text-[var(--teal-ink)]'
              : 'border-[var(--line)] bg-[var(--surface)] text-[var(--ink)]'
          }`}
        >
          {copy.allFilter}
        </button>

        {(['overdue', 'this_week', 'later', 'done'] as const).map((key) => {
          const count = key === 'done' ? doneItems.length : groups[key].length;
          const style = CARD_STYLE[key];
          return (
            <button
              key={key}
              type="button"
              aria-pressed={filter === key}
              onClick={() => {
                setFilter(key);
              }}
              className={`tabular-nums inline-flex min-h-[40px] items-center gap-2 rounded-full border px-3.5 py-1 text-[0.875rem] font-semibold ${
                filter === key
                  ? 'border-[var(--teal)] bg-[var(--teal-soft)] text-[var(--teal)]'
                  : 'border-[var(--line)] bg-[var(--surface)] text-[var(--ink)]'
              }`}
            >
              <span aria-hidden="true" className={`h-2 w-2 rounded-full ${style.dotBg}`} />
              <span>{labels[key]}</span>
              <span className="text-[var(--ink-muted)]">{count}</span>
            </button>
          );
        })}
      </div>

      {(filter === 'all' || filter === 'overdue') && renderGroup('overdue', groups.overdue)}
      {(filter === 'all' || filter === 'this_week') && renderGroup('this_week', groups.this_week)}
      {(filter === 'all' || filter === 'later') && renderGroup('later', groups.later)}
      {filter === 'done' && renderGroup('done', doneItems)}
    </div>
  );
}
