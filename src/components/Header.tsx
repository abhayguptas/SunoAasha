import { CalendarClock, Info, Mic } from 'lucide-react';
import { t } from '../lib/i18n';
import { useAppState } from '../state/context';
import type { ActiveTab } from '../types';
import { InstallBanner } from './InstallBanner';
import { LangToggle } from './LangToggle';
import { Logo } from './Logo';
import { OfflineChip } from './OfflineChip';

const NAV_ITEMS: {
  id: ActiveTab;
  icon: typeof Mic;
  labelKey: 'navSpeak' | 'navToday' | 'navAbout';
}[] = [
  { id: 'speak', icon: Mic, labelKey: 'navSpeak' },
  { id: 'today', icon: CalendarClock, labelKey: 'navToday' },
  { id: 'about', icon: Info, labelKey: 'navAbout' },
];

export function Header() {
  const { state, dispatch } = useAppState();
  const copy = t(state.lang);

  return (
    <header className="border-b border-[var(--line)] bg-[var(--paper)]">
      <div className="mx-auto flex max-w-[1120px] items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <Logo lang={state.lang} />
        <nav aria-label={copy.headerNavLabel} className="hidden items-center gap-2 lg:flex">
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
                className={`touch-target inline-flex items-center gap-2 rounded-[var(--radius-btn)] px-4 py-2 text-[1rem] font-semibold ${
                  active
                    ? 'bg-[var(--mist)] text-[var(--teal)]'
                    : 'text-[var(--ink-muted)] hover:bg-[var(--mist)]'
                }`}
              >
                <Icon aria-hidden="true" className="h-4 w-4" />
                <span>{copy[labelKey]}</span>
              </button>
            );
          })}
        </nav>
        <LangToggle />
      </div>
      {(state.isOffline || (state.healthChecked && !state.aiAvailable)) && (
        <div className="mx-auto flex max-w-[1120px] flex-wrap items-center gap-2 px-4 pb-3 sm:px-6">
          <OfflineChip />
          {state.healthChecked && !state.aiAvailable && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--line)] bg-[var(--mist)] px-3 py-1 text-[0.875rem] text-[var(--ink-muted)]">
              <Info aria-hidden="true" className="h-3.5 w-3.5 text-[var(--teal)]" />
              <span>{copy.basicModeChip}</span>
            </span>
          )}
        </div>
      )}
      <div className="mx-auto max-w-[1120px] px-4 pb-2 empty:hidden sm:px-6">
        <InstallBanner />
      </div>
    </header>
  );
}
