import { Languages } from 'lucide-react';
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
      className="touch-target inline-flex items-center gap-1.5 rounded-[var(--radius-btn)] border border-[var(--line)] bg-[var(--mist)] px-3 py-2 text-[0.9375rem] font-semibold text-[var(--ink)]"
    >
      <Languages aria-hidden="true" className="h-4 w-4 text-[var(--teal)]" />
      <span lang="hi" className={state.lang === 'hi' ? 'text-[var(--teal)]' : 'opacity-70'}>
        हिं
      </span>
      <span aria-hidden="true" className="opacity-40">
        /
      </span>
      <span lang="en" className={state.lang === 'en' ? 'text-[var(--teal)]' : 'opacity-70'}>
        EN
      </span>
    </button>
  );
}
