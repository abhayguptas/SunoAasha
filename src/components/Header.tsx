import { CalendarClock, Info, Mic, WifiOff } from 'lucide-react';
import { t } from '../lib/i18n';
import { useAppState } from '../state/context';
import type { ActiveTab } from '../types';
import { LangToggle } from './LangToggle';
import { Logo } from './Logo';

const NAV_ITEMS: {
  id: ActiveTab;
  icon: typeof Mic;
  labelKey: 'navSpeak' | 'navToday' | 'navAbout';
}[] = [
  { id: 'today', icon: CalendarClock, labelKey: 'navToday' },
  { id: 'speak', icon: Mic, labelKey: 'navSpeak' },
  { id: 'about', icon: Info, labelKey: 'navAbout' },
];

export function Header() {
  const { state, dispatch } = useAppState();
  const copy = t(state.lang);

  return (
    <header className="sticky top-0 z-30 border-b border-[var(--line)] bg-[var(--paper)]/95 backdrop-blur-sm">
      <div className="mx-auto flex min-h-[56px] max-w-[1120px] items-center justify-between gap-2 px-3 py-1 sm:px-6">
        <Logo subtitle={state.lang === 'en' ? 'सुनो आशा' : undefined} />

        <nav aria-label={copy.headerNavLabel} className="hidden items-center gap-1 lg:flex">
          {NAV_ITEMS.map(({ id, icon: Icon, labelKey }) => {
            const active = state.activeTab === id;
            return (
              <button
                key={id}
                type="button"
                aria-current={active ? 'page' : undefined}
                onClick={() => {
                  dispatch({ type: 'SET_TAB', tab: id });
                }}
                className={`touch-target relative inline-flex items-center gap-2 rounded-[10px] px-4 py-2 text-[0.9375rem] font-semibold transition-colors duration-150 ${
                  active
                    ? 'bg-[var(--surface)] text-[var(--teal)] shadow-2xs ring-1 ring-[var(--line)]'
                    : 'text-[var(--ink-muted)] hover:bg-[var(--mist)]/70 hover:text-[var(--ink)]'
                }`}
              >
                <Icon aria-hidden="true" strokeWidth={1.75} className="h-4 w-4" />
                <span>{copy[labelKey]}</span>
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <div
            role="status"
            aria-label={
              state.isOffline
                ? copy.statusOffline
                : state.healthChecked && !state.aiAvailable
                  ? copy.statusBasic
                  : copy.statusReady
            }
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[0.8125rem] font-semibold ${
              state.isOffline
                ? 'bg-[var(--alert-bg)] text-[var(--alert)]'
                : state.healthChecked && !state.aiAvailable
                  ? 'bg-[var(--mist)] text-[var(--ink-muted)]'
                  : 'bg-[var(--ok-bg)] text-[var(--ok)]'
            }`}
          >
            {state.isOffline ? (
              <WifiOff aria-hidden="true" strokeWidth={1.75} className="h-3.5 w-3.5 shrink-0" />
            ) : (
              <span
                aria-hidden="true"
                className={`h-2 w-2 shrink-0 rounded-full ${
                  state.healthChecked && !state.aiAvailable
                    ? 'bg-[var(--ink-muted)]'
                    : 'bg-[var(--ok)]'
                }`}
              />
            )}
            <span>
              {state.isOffline
                ? copy.statusOffline
                : state.healthChecked && !state.aiAvailable
                  ? copy.statusBasic
                  : copy.statusReady}
            </span>
          </div>

          <LangToggle />
        </div>
      </div>
    </header>
  );
}
