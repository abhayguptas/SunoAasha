import { OVERDUE_LOOKBACK_DAYS, THIS_WEEK_DAYS, UPCOMING_PREVIEW_LIMIT } from '../../lib/constants';
import { offsetIsoDays } from '../../lib/dates';
import type { FollowUp, FollowUpGroup, Lang, VisitRecord } from '../../types';
import { computeScheduleMilestones } from './schedules';

export function classifyFollowUp(
  dueDate: string,
  done: boolean,
  todayIso: string,
): FollowUpGroup | 'done' {
  if (done) return 'done';
  if (dueDate < todayIso) return 'overdue';
  const weekEnd = offsetIsoDays(todayIso, THIS_WEEK_DAYS);
  if (dueDate <= weekEnd) return 'this_week';
  return 'later';
}

export function generateFollowUpsForRecord(
  record: VisitRecord,
  todayIso: string,
  lang: Lang,
  doneSuffixes: Set<string> = new Set(),
): FollowUp[] {
  if (!record.dob) return [];
  if (record.personType !== 'newborn' && record.personType !== 'child') return [];

  const milestones = computeScheduleMilestones(
    record.dob,
    record.deliveryType ?? 'institutional',
    lang,
  );

  const minOverdueIso = offsetIsoDays(todayIso, -OVERDUE_LOOKBACK_DAYS);
  const allItems: FollowUp[] = milestones.map((m) => ({
    id: `${record.id}-${m.idSuffix}`,
    recordId: record.id,
    personName: record.personName,
    kind: m.kind,
    label: m.label,
    dueDate: m.dueDate,
    done: doneSuffixes.has(m.idSuffix),
  }));

  const overdue = allItems.filter(
    (item) => !item.done && item.dueDate < todayIso && item.dueDate >= minOverdueIso,
  );
  const upcoming = allItems
    .filter((item) => !item.done && item.dueDate >= todayIso)
    .slice(0, UPCOMING_PREVIEW_LIMIT);

  return [...overdue, ...upcoming].sort((a, b) => a.dueDate.localeCompare(b.dueDate));
}

export function getUpcomingPreview(
  followUps: FollowUp[],
  todayIso: string,
  limit = UPCOMING_PREVIEW_LIMIT,
): FollowUp[] {
  return followUps
    .filter((item) => !item.done && item.dueDate >= todayIso)
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
    .slice(0, limit);
}

export function groupFollowUps(
  followUps: FollowUp[],
  todayIso: string,
): Record<FollowUpGroup, FollowUp[]> {
  const groups: Record<FollowUpGroup, FollowUp[]> = {
    overdue: [],
    this_week: [],
    later: [],
  };

  const sorted = [...followUps].sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  for (const item of sorted) {
    const group = classifyFollowUp(item.dueDate, item.done, todayIso);
    if (group !== 'done') {
      groups[group].push(item);
    }
  }

  return groups;
}
