import { Activity, CalendarClock, Info, Mic } from 'lucide-react';
import { t } from '../lib/i18n';
import { useAppState } from '../state/context';
import type { ActiveTab } from '../types';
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
    <header className="sticky top-0 z-30 border-b border-[var(--line)] bg-[var(--surface)]/85 backdrop-blur-md">
      <div className="mx-auto flex min-h-[68px] max-w-[1120px] items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <Logo />

        <nav
          aria-label={copy.headerNavLabel}
          className="hidden items-center gap-1 rounded-full border border-[var(--line)] bg-[var(--paper)] p-1 lg:flex"
        >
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
                className={`touch-target inline-flex items-center gap-2 rounded-full px-4 py-2 text-[0.9375rem] font-semibold transition-colors ${
                  active
                    ? 'bg-[var(--teal-soft)] text-[var(--teal)]'
                    : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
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

      <div className="border-t border-[var(--line)] bg-[var(--surface)]">
        <div className="mx-auto flex min-h-[34px] max-w-[1120px] flex-wrap items-center justify-between gap-2 px-4 py-1 text-[0.8125rem] text-[var(--ink-muted)] sm:px-6">
          <div className="flex items-center gap-3">
            <OfflineChip />
            <span className="inline-flex items-center gap-1.5 font-medium">
              <Activity aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-[var(--teal)]" />
              <span>
                {copy.aiName} ({state.modelName})
              </span>
            </span>
          </div>
          <span className="inline-flex items-center gap-1.5 font-medium">
            <span
              aria-hidden="true"
              className={`h-2 w-2 rounded-full ${state.aiAvailable ? 'bg-[var(--ok)]' : 'bg-[var(--teal)]'}`}
            />
            <span>{state.aiAvailable ? copy.aiModeChip : copy.basicModeChip}</span>
          </span>
        </div>
      </div>
    </header>
  );
}
