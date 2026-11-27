import { CalendarClock, Info, Mic } from 'lucide-react';
import { t } from '../lib/i18n';
import { useAppState } from '../state/context';

export function BottomNav() {
  const { state, dispatch } = useAppState();
  const copy = t(state.lang);

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center px-4 pb-[calc(0.625rem+env(safe-area-inset-bottom))] lg:hidden">
      <nav
        aria-label={copy.bottomNavLabel}
        className="pointer-events-auto grid h-[var(--nav-height)] w-full max-w-[380px] grid-cols-3 items-center gap-1 rounded-full border border-[var(--line)] bg-[var(--dock-bg)] p-1.5 shadow-sm backdrop-blur-md"
      >
        <button
          type="button"
          aria-current={state.activeTab === 'today' ? 'page' : undefined}
          onClick={() => {
            dispatch({ type: 'SET_TAB', tab: 'today' });
          }}
          className={`touch-target flex flex-col items-center justify-center gap-0.5 rounded-full text-[0.8125rem] font-semibold transition-colors ${
            state.activeTab === 'today'
              ? 'bg-[var(--teal-soft)] text-[var(--teal)]'
              : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
          }`}
        >
          <CalendarClock aria-hidden="true" className="h-[18px] w-[18px]" />
          <span>{copy.navToday}</span>
        </button>

        <button
          type="button"
          aria-current={state.activeTab === 'speak' ? 'page' : undefined}
          onClick={() => {
            dispatch({ type: 'SET_TAB', tab: 'speak' });
          }}
          className={`touch-target flex items-center justify-center gap-1.5 rounded-full text-[0.875rem] font-semibold shadow-xs transition-opacity ${
            state.activeTab === 'speak'
              ? 'bg-[var(--teal)] text-white'
              : 'bg-[var(--teal-soft)] text-[var(--teal)]'
          }`}
        >
          <Mic aria-hidden="true" className="h-[18px] w-[18px]" />
          <span>{copy.navSpeak}</span>
        </button>

        <button
          type="button"
          aria-current={state.activeTab === 'about' ? 'page' : undefined}
          onClick={() => {
            dispatch({ type: 'SET_TAB', tab: 'about' });
          }}
          className={`touch-target flex flex-col items-center justify-center gap-0.5 rounded-full text-[0.8125rem] font-semibold transition-colors ${
            state.activeTab === 'about'
              ? 'bg-[var(--teal-soft)] text-[var(--teal)]'
              : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
          }`}
        >
          <Info aria-hidden="true" className="h-[18px] w-[18px]" />
          <span>{copy.navAbout}</span>
        </button>
      </nav>
    </div>
  );
}
