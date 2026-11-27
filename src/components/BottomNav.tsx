import { CalendarClock, Info, Mic } from 'lucide-react';
import { t } from '../lib/i18n';
import { useAppState } from '../state/context';
import type { ActiveTab } from '../types';

const NAV_ITEMS: {
  id: ActiveTab;
  icon: typeof Mic;
  labelKey: 'navSpeak' | 'navToday' | 'navAbout';
}[] = [
  { id: 'speak', icon: Mic, labelKey: 'navSpeak' },
  { id: 'today', icon: CalendarClock, labelKey: 'navToday' },
  { id: 'about', icon: Info, labelKey: 'navAbout' },
];

export function BottomNav() {
  const { state, dispatch } = useAppState();
  const copy = t(state.lang);

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center px-4 pb-[calc(0.625rem+env(safe-area-inset-bottom))] lg:hidden">
      <nav
        aria-label={copy.bottomNavLabel}
        className="pointer-events-auto grid h-[var(--nav-height)] w-full max-w-[420px] grid-cols-3 items-center gap-1 rounded-full border border-[var(--line)] bg-[var(--dock-bg)] p-1.5 shadow-sm backdrop-blur-md"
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
              className={`touch-target flex flex-col items-center justify-center gap-0.5 rounded-full text-[0.8125rem] font-semibold transition-colors ${
                active
                  ? 'bg-[var(--teal-soft)] text-[var(--teal)]'
                  : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
              }`}
            >
              <Icon aria-hidden="true" className="h-[18px] w-[18px]" />
              <span>{copy[labelKey]}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
