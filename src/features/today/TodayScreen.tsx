import { CalendarClock, Check, Mic } from 'lucide-react';
import { Button } from '../../components/Button';
import { groupFollowUps } from '../../domain/asha/followups';
import { MS_PER_SECOND } from '../../lib/constants';
import { getTodayIso } from '../../lib/dates';
import { t } from '../../lib/i18n';
import { useAppState } from '../../state/context';
import { FollowUpList } from './FollowUpList';

export function TodayScreen() {
  const { state, dispatch } = useAppState();
  const copy = t(state.lang);
  const todayIso = getTodayIso();

  const confirmedDurations = state.records
    .filter((r) => typeof r.confirmedAt === 'number' && typeof r.startedAt === 'number')
    .map((r) =>
      Math.max(1, Math.round(((r.confirmedAt ?? 0) - (r.startedAt ?? 0)) / MS_PER_SECOND)),
    );

  const avgSeconds =
    confirmedDurations.length > 0
      ? Math.round(confirmedDurations.reduce((a, b) => a + b, 0) / confirmedDurations.length)
      : null;

  const groups = groupFollowUps(state.followUps, todayIso);
  const pendingCount = groups.overdue.length + groups.this_week.length + groups.later.length;
  const hasAnyData = state.records.length > 0 || state.followUps.length > 0;

  const handleLoadDemo = () => {
    void import('../../data/demo').then(({ createDemoSeed }) => {
      const seeded = createDemoSeed(todayIso, state.lang);
      dispatch({ type: 'SEED_DEMO', records: seeded.records, followUps: seeded.followUps });
    });
  };

  return (
    <section className="mx-auto max-w-[720px] space-y-6">
      <h1 className="text-[1.625rem] font-bold sm:text-[2rem]">{copy.todayTitle}</h1>

      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-[20px] border border-[var(--line)] bg-[var(--surface)] p-4 shadow-xs">
          <div className="flex items-center gap-2 text-[0.875rem] font-medium text-[var(--ink-muted)]">
            <Check aria-hidden="true" className="h-4 w-4 text-[var(--teal)]" />
            <span>{copy.visitsDone}</span>
          </div>
          <p className="tabular-nums mt-2 text-[1.75rem] font-bold text-[var(--ink)]">
            {state.records.length}
          </p>
        </div>

        <div className="rounded-[20px] border border-[var(--line)] bg-[var(--surface)] p-4 shadow-xs">
          <div className="flex items-center gap-2 text-[0.875rem] font-medium text-[var(--ink-muted)]">
            <CalendarClock aria-hidden="true" className="h-4 w-4 text-[var(--teal)]" />
            <span>{copy.avgTime}</span>
          </div>
          <p className="tabular-nums mt-2 text-[1.75rem] font-bold text-[var(--ink)]">
            {avgSeconds !== null ? `${avgSeconds} ${copy.secondsShort}` : '—'}
          </p>
        </div>
      </div>

      {!hasAnyData ? (
        <div className="space-y-4 rounded-[var(--radius-sheet)] border border-[var(--line)] bg-[var(--surface)] p-6 text-center shadow-xs">
          <CalendarClock aria-hidden="true" className="mx-auto h-10 w-10 text-[var(--teal)]" />
          <p className="mx-auto text-[1.125rem] font-semibold">{copy.emptyToday}</p>
          <div className="flex flex-col justify-center gap-3 sm:flex-row">
            <Button
              variant="primary"
              className="rounded-full"
              icon={<Mic aria-hidden="true" className="h-4 w-4" />}
              onClick={() => {
                dispatch({ type: 'SET_TAB', tab: 'speak' });
              }}
            >
              {copy.goToSpeak}
            </Button>
            <Button variant="secondary" className="rounded-full" onClick={handleLoadDemo}>
              {copy.loadDemoToday}
            </Button>
          </div>
        </div>
      ) : pendingCount === 0 ? (
        <div className="rounded-[var(--radius-sheet)] border border-[var(--line)] bg-[var(--surface)] p-6 text-center shadow-xs">
          <p className="font-semibold text-[var(--ok)]">{copy.allCaughtUp}</p>
        </div>
      ) : (
        <FollowUpList
          groups={groups}
          onMarkDone={(id) => {
            dispatch({ type: 'MARK_FOLLOWUP_DONE', id });
          }}
        />
      )}

      <p className="text-[0.875rem] text-[var(--ink-muted)]">{copy.scheduleNotice}</p>
    </section>
  );
}
