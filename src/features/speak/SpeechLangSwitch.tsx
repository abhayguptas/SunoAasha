import { t } from '../../lib/i18n';
import { useAppState } from '../../state/context';

export function SpeechLangSwitch() {
  const { state, dispatch } = useAppState();
  const copy = t(state.lang);

  return (
    <div className="inline-flex items-center rounded-[11px] border border-[var(--line)] bg-[var(--mist)] px-1 text-[0.8125rem]">
      <span className="sr-only">{copy.speechLangToggle}</span>
      {(['hi-IN', 'en-IN'] as const).map((langCode) => {
        const active = state.speechLang === langCode;
        return (
          <button
            key={langCode}
            type="button"
            aria-pressed={active}
            onClick={() => {
              dispatch({ type: 'SET_SPEECH_LANG', speechLang: langCode });
            }}
            className="inline-flex min-h-[48px] items-center px-0.5 py-1.5"
          >
            <span
              className={`inline-flex h-9 items-center rounded-[8px] px-3 font-semibold transition-colors duration-150 ${
                active
                  ? 'bg-[var(--surface)] text-[var(--teal)] shadow-[0_1px_2px_rgba(20,24,22,0.06)]'
                  : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
              }`}
            >
              {langCode === 'hi-IN' ? copy.speakingHi : copy.speakingEn}
            </span>
          </button>
        );
      })}
    </div>
  );
}
