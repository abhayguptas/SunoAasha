import { t } from '../lib/i18n';
import { useAppState } from '../state/context';

export function LangToggle() {
  const { state, dispatch } = useAppState();
  const copy = t(state.lang);

  const toggle = () => {
    const nextLang = state.lang === 'hi' ? 'en' : 'hi';
    dispatch({ type: 'SET_LANG', lang: nextLang });
    dispatch({ type: 'SET_SPEECH_LANG', speechLang: nextLang === 'hi' ? 'hi-IN' : 'en-IN' });
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={copy.langToggleAria}
      className="touch-target inline-flex h-12 items-center justify-center rounded-[12px] py-1.5"
    >
      <span className="inline-flex h-9 items-center rounded-[10px] border border-[var(--line)] bg-[var(--mist)] p-0.5 text-[0.8125rem] font-semibold transition-colors duration-150 hover:border-[var(--line-strong)]">
        <span
          lang="hi"
          className={`inline-flex h-full items-center rounded-[7px] px-2.5 transition-all duration-150 ${
            state.lang === 'hi'
              ? 'bg-[var(--surface)] text-[var(--ink)] shadow-[0_1px_2px_rgba(20,24,22,0.08)]'
              : 'text-[var(--ink-muted)]'
          }`}
        >
          हिं
        </span>
        <span
          lang="en"
          className={`inline-flex h-full items-center rounded-[7px] px-2.5 transition-all duration-150 ${
            state.lang === 'en'
              ? 'bg-[var(--surface)] text-[var(--ink)] shadow-[0_1px_2px_rgba(20,24,22,0.08)]'
              : 'text-[var(--ink-muted)]'
          }`}
        >
          EN
        </span>
      </span>
    </button>
  );
}
