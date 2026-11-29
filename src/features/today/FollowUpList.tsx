import { useState } from 'react';
import { t } from '../../lib/i18n';
import { useAppState } from '../../state/context';
import type { FollowUp, FollowUpGroup } from '../../types';
import { FollowUpGroupSection } from './FollowUpGroupSection';
import { GROUP_STYLE } from './followUpStyles';

interface FollowUpListProps {
  groups: Record<FollowUpGroup, FollowUp[]>;
  doneItems: FollowUp[];
  onMarkDone: (id: string) => void;
}

type FilterKey = 'all' | FollowUpGroup | 'done';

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

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          aria-pressed={filter === 'all'}
          onClick={() => {
            setFilter('all');
          }}
          className={`min-h-[48px] rounded-[10px] border px-3.5 py-2 text-[0.875rem] font-semibold transition-colors duration-150 ${
            filter === 'all'
              ? 'border-[var(--teal)] bg-[var(--teal)] text-[var(--teal-ink)]'
              : 'border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] hover:border-[var(--line-strong)]'
          }`}
        >
          {copy.allFilter}
        </button>

        {(['overdue', 'this_week', 'later', 'done'] as const).map((key) => {
          const count = key === 'done' ? doneItems.length : groups[key].length;
          const style = GROUP_STYLE[key];
          return (
            <button
              key={key}
              type="button"
              aria-pressed={filter === key}
              onClick={() => {
                setFilter(key);
              }}
              className={`tabular-nums inline-flex min-h-[48px] items-center gap-2 rounded-[10px] border px-3.5 py-2 text-[0.875rem] font-semibold transition-colors duration-150 ${
                filter === key
                  ? 'border-[var(--teal)] bg-[var(--teal-soft)] text-[var(--teal)]'
                  : 'border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] hover:border-[var(--line-strong)]'
              }`}
            >
              <span aria-hidden="true" className={`h-2 w-2 rounded-full ${style.dotBg}`} />
              <span>{labels[key]}</span>
              <span className="text-[var(--ink-muted)]">{count}</span>
            </button>
          );
        })}
      </div>

      {(filter === 'all' || filter === 'overdue') && (
        <FollowUpGroupSection
          groupKey="overdue"
          label={labels.overdue}
          items={groups.overdue}
          lang={state.lang}
          onMarkDone={onMarkDone}
        />
      )}
      {(filter === 'all' || filter === 'this_week') && (
        <FollowUpGroupSection
          groupKey="this_week"
          label={labels.this_week}
          items={groups.this_week}
          lang={state.lang}
          onMarkDone={onMarkDone}
        />
      )}
      {(filter === 'all' || filter === 'later') && (
        <FollowUpGroupSection
          groupKey="later"
          label={labels.later}
          items={groups.later}
          lang={state.lang}
          onMarkDone={onMarkDone}
        />
      )}
      {filter === 'done' && (
        <FollowUpGroupSection
          groupKey="done"
          label={labels.done}
          items={doneItems}
          lang={state.lang}
          onMarkDone={onMarkDone}
        />
      )}
    </div>
  );
}
