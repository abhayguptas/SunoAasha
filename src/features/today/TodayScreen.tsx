import { CalendarClock, Mic, Sun, Sunrise, Sunset } from 'lucide-react';
import { Button } from '../../components/Button';
import { groupFollowUps } from '../../domain/asha/followups';
import { MS_PER_SECOND } from '../../lib/constants';
import { getTodayIso } from '../../lib/dates';
import { t } from '../../lib/i18n';
import { useAppState } from '../../state/context';
import { FollowUpList } from './FollowUpList';
import { SessionQueueCard } from './SessionQueueCard';
import { TodayMetricsGrid } from './TodayMetricsGrid';

export function TodayScreen() {
  const { state, dispatch } = useAppState();
  const copy = t(state.lang);
  const todayIso = getTodayIso();

  const hour = new Date().getHours();
  const greetingText =
    hour < 12 ? copy.greetingMorning : hour < 17 ? copy.greetingAfternoon : copy.greetingEvening;
  const GreetingIcon = hour < 12 ? Sunrise : hour < 17 ? Sun : Sunset;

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
  const doneItems = state.followUps.filter((item) => item.done);
  const upcomingCount = groups.this_week.length + groups.later.length;
  const pendingCount = groups.overdue.length + upcomingCount;
  const hasAnyData = state.records.length > 0 || state.followUps.length > 0;

  const handleLoadDemo = () => {
    void import('../../data/demo').then(({ createDemoSeed }) => {
      const seeded = createDemoSeed(todayIso, state.lang);
      dispatch({ type: 'SEED_DEMO', records: seeded.records, followUps: seeded.followUps });
    });
  };

  return (
    <section className="mx-auto max-w-[760px] space-y-6">
      <div className="space-y-1">
        <p className="inline-flex items-center gap-1.5 text-[0.9375rem] font-semibold text-[var(--teal)]">
          <GreetingIcon aria-hidden="true" strokeWidth={1.75} className="h-4 w-4" />
          <span>{greetingText}</span>
        </p>
        <h1 className="text-[1.625rem] font-bold text-[var(--ink)] sm:text-[1.875rem]">
          {copy.todayTitle}
        </h1>
      </div>

      <TodayMetricsGrid
        lang={state.lang}
        overdueCount={groups.overdue.length}
        visitsCount={state.records.length}
        upcomingCount={upcomingCount}
        avgSeconds={avgSeconds}
      />

      <SessionQueueCard records={state.records} followUps={state.followUps} todayIso={todayIso} />

      {!hasAnyData ? (
        <div className="civic-card space-y-4 p-6 text-center">
          <CalendarClock
            aria-hidden="true"
            strokeWidth={1.75}
            className="mx-auto h-9 w-9 text-[var(--teal)]"
          />
          <p className="mx-auto text-[1.0625rem] font-semibold text-[var(--ink)]">
            {copy.emptyToday}
          </p>
          <div className="flex flex-col justify-center gap-2.5 sm:flex-row">
            <Button
              variant="primary"
              icon={<Mic aria-hidden="true" strokeWidth={1.75} className="h-4 w-4" />}
              onClick={() => {
                dispatch({ type: 'SET_TAB', tab: 'speak' });
              }}
            >
              {copy.goToSpeak}
            </Button>
            <Button variant="secondary" onClick={handleLoadDemo}>
              {copy.loadDemoToday}
            </Button>
          </div>
        </div>
      ) : pendingCount === 0 && doneItems.length === 0 ? (
        <div className="civic-card p-6 text-center">
          <p className="font-semibold text-[var(--ok)]">{copy.allCaughtUp}</p>
        </div>
      ) : (
        <FollowUpList
          groups={groups}
          doneItems={doneItems}
          onMarkDone={(id) => {
            dispatch({ type: 'MARK_FOLLOWUP_DONE', id });
          }}
        />
      )}

      <p className="text-[0.875rem] text-[var(--ink-muted)]">{copy.scheduleNotice}</p>
    </section>
  );
}
