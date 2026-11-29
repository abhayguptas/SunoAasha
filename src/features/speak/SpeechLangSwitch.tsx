import { t } from '../../lib/i18n';
import { useAppState } from '../../state/context';

export function SpeechLangSwitch() {
  const { state, dispatch } = useAppState();
  const copy = t(state.lang);

  return (
    <div className="inline-flex items-center rounded-[12px] border border-[var(--line)] bg-[var(--mist)] p-1 text-[0.875rem]">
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
            className={`min-h-[48px] rounded-[8px] px-3.5 py-2 font-semibold transition-colors duration-150 ${
              active
                ? 'bg-[var(--surface)] text-[var(--teal)] shadow-2xs'
                : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
            }`}
          >
            {langCode === 'hi-IN' ? copy.speakingHi : copy.speakingEn}
          </button>
        );
      })}
    </div>
  );
}
