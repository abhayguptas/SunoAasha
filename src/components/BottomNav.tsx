import { CalendarClock, Info, Mic } from 'lucide-react';
import { t } from '../lib/i18n';
import { useAppState } from '../state/context';

export function BottomNav() {
  const { state, dispatch } = useAppState();
  const copy = t(state.lang);

  const isToday = state.activeTab === 'today';
  const isSpeak = state.activeTab === 'speak';
  const isAbout = state.activeTab === 'about';

  return (
    <nav
      aria-label={copy.bottomNavLabel}
      className="fixed inset-x-0 bottom-0 z-40 border-t border-[var(--line)] bg-[var(--surface)] pb-[env(safe-area-inset-bottom)] lg:hidden"
    >
      <div className="mx-auto grid h-[var(--nav-height)] max-w-[520px] grid-cols-3 items-center gap-2 px-3">
        <button
          type="button"
          aria-current={isToday ? 'page' : undefined}
          onClick={() => {
            dispatch({ type: 'SET_TAB', tab: 'today' });
          }}
          className={`touch-target relative flex flex-col items-center justify-center gap-0.5 rounded-[10px] text-[0.8125rem] font-semibold transition-colors duration-150 ${
            isToday
              ? 'text-[var(--teal)] after:absolute after:bottom-0 after:h-[2.5px] after:w-8 after:rounded-full after:bg-[var(--teal)]'
              : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
          }`}
        >
          <CalendarClock aria-hidden="true" strokeWidth={1.75} className="h-[19px] w-[19px]" />
          <span>{copy.navToday}</span>
        </button>

        <button
          type="button"
          aria-current={isSpeak ? 'page' : undefined}
          onClick={() => {
            dispatch({ type: 'SET_TAB', tab: 'speak' });
          }}
          className={`touch-target mx-auto flex h-12 w-full max-w-[136px] items-center justify-center gap-1.5 rounded-[12px] px-3 text-[0.9375rem] font-semibold transition-colors duration-150 ${
            isSpeak
              ? 'bg-[var(--teal)] text-[var(--teal-ink)] ring-2 ring-[var(--teal-soft)]'
              : 'bg-[var(--teal)] text-[var(--teal-ink)] hover:bg-[var(--teal-hover)]'
          }`}
        >
          <Mic aria-hidden="true" strokeWidth={1.75} className="h-[18px] w-[18px]" />
          <span>{copy.navSpeak}</span>
        </button>

        <button
          type="button"
          aria-current={isAbout ? 'page' : undefined}
          onClick={() => {
            dispatch({ type: 'SET_TAB', tab: 'about' });
          }}
          className={`touch-target relative flex flex-col items-center justify-center gap-0.5 rounded-[10px] text-[0.8125rem] font-semibold transition-colors duration-150 ${
            isAbout
              ? 'text-[var(--teal)] after:absolute after:bottom-0 after:h-[2.5px] after:w-8 after:rounded-full after:bg-[var(--teal)]'
              : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
          }`}
        >
          <Info aria-hidden="true" strokeWidth={1.75} className="h-[19px] w-[19px]" />
          <span>{copy.navAbout}</span>
        </button>
      </div>
    </nav>
  );
}
