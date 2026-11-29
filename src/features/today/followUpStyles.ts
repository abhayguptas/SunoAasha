import type { FollowUpGroup } from '../../types';

export const GROUP_STYLE: Record<
  FollowUpGroup | 'done',
  { borderLeft: string; pillBg: string; pillText: string; dotBg: string }
> = {
  overdue: {
    borderLeft: 'border-l-[var(--alert)]',
    pillBg: 'bg-[var(--alert-bg)]',
    pillText: 'text-[var(--alert)]',
    dotBg: 'bg-[var(--alert)]',
  },
  this_week: {
    borderLeft: 'border-l-[var(--voice)]',
    pillBg: 'bg-[var(--voice-soft)]',
    pillText: 'text-[var(--voice)]',
    dotBg: 'bg-[var(--voice)]',
  },
  later: {
    borderLeft: 'border-l-[var(--teal)]',
    pillBg: 'bg-[var(--teal-soft)]',
    pillText: 'text-[var(--teal)]',
    dotBg: 'bg-[var(--teal)]',
  },
  done: {
    borderLeft: 'border-l-[var(--ok)]',
    pillBg: 'bg-[var(--ok-bg)]',
    pillText: 'text-[var(--ok)]',
    dotBg: 'bg-[var(--ok)]',
  },
};
