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
    <nav
      aria-label={copy.bottomNavLabel}
      className="fixed inset-x-0 bottom-0 z-40 border-t border-[var(--line)] bg-[var(--paper)] pb-[env(safe-area-inset-bottom)] lg:hidden"
    >
      <div className="mx-auto grid h-[var(--nav-height)] max-w-[720px] grid-cols-3">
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
              className={`touch-target flex flex-col items-center justify-center gap-0.5 text-[0.875rem] font-semibold ${
                active ? 'text-[var(--teal)]' : 'text-[var(--ink-muted)]'
              }`}
            >
              <Icon aria-hidden="true" className="h-5 w-5" />
              <span>{copy[labelKey]}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
