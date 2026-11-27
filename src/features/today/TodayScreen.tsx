import {
  AlertTriangle,
  CalendarClock,
  Check,
  Clock,
  Mic,
  Sun,
  Sunrise,
  Sunset,
} from 'lucide-react';
import { Button } from '../../components/Button';
import { groupFollowUps } from '../../domain/asha/followups';
import { MS_PER_SECOND } from '../../lib/constants';
import { getTodayIso } from '../../lib/dates';
import { t } from '../../lib/i18n';
import { useAppState } from '../../state/context';
import { FollowUpList } from './FollowUpList';
import { SessionQueueCard } from './SessionQueueCard';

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
          <GreetingIcon aria-hidden="true" className="h-4 w-4" />
          <span>{greetingText}</span>
        </p>
        <h1 className="text-[1.75rem] font-bold sm:text-[2rem]">{copy.todayTitle}</h1>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_2px_8px_rgba(0,0,0,0.02)]">
          <div className="flex items-center gap-2 text-[0.875rem] font-medium text-slate-500">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-rose-50 text-rose-600">
              <AlertTriangle aria-hidden="true" className="h-4 w-4" />
            </span>
            <span>{copy.overdue}</span>
          </div>
          <p className="tabular-nums mt-2 text-[1.875rem] font-bold text-slate-900">
            {String(groups.overdue.length).padStart(2, '0')}
          </p>
          <p className="text-[0.8125rem] text-slate-500">{copy.needsAttentionSub}</p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_2px_8px_rgba(0,0,0,0.02)]">
          <div className="flex items-center gap-2 text-[0.875rem] font-medium text-slate-500">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
              <Check aria-hidden="true" className="h-4 w-4" />
            </span>
            <span>{copy.visitsDone}</span>
          </div>
          <p className="tabular-nums mt-2 text-[1.875rem] font-bold text-slate-900">
            {String(state.records.length).padStart(2, '0')}
          </p>
          <p className="text-[0.8125rem] text-slate-500">{copy.loggedSessionSub}</p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_2px_8px_rgba(0,0,0,0.02)]">
          <div className="flex items-center gap-2 text-[0.875rem] font-medium text-slate-500">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-purple-50 text-purple-600">
              <CalendarClock aria-hidden="true" className="h-4 w-4" />
            </span>
            <span>{copy.pendingQueueLabel}</span>
          </div>
          <p className="tabular-nums mt-2 text-[1.875rem] font-bold text-slate-900">
            {String(upcomingCount).padStart(2, '0')}
          </p>
          <p className="text-[0.8125rem] text-slate-500">{copy.upcomingSub}</p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_2px_8px_rgba(0,0,0,0.02)]">
          <div className="flex items-center gap-2 text-[0.875rem] font-medium text-slate-500">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-amber-50 text-amber-600">
              <Clock aria-hidden="true" className="h-4 w-4" />
            </span>
            <span>{copy.avgTime}</span>
          </div>
          <p className="tabular-nums mt-2 text-[1.875rem] font-bold text-slate-900">
            {avgSeconds !== null ? `${avgSeconds} ${copy.secondsShort}` : '—'}
          </p>
          <p className="text-[0.8125rem] text-slate-500">{copy.zeroRetypingSub}</p>
        </div>
      </div>

      <SessionQueueCard records={state.records} followUps={state.followUps} todayIso={todayIso} />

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
      ) : pendingCount === 0 && doneItems.length === 0 ? (
        <div className="rounded-[var(--radius-sheet)] border border-[var(--line)] bg-[var(--surface)] p-6 text-center shadow-xs">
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
