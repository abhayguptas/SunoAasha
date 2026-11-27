import { AlertTriangle, Check, Pencil } from 'lucide-react';
import { Button } from '../../components/Button';
import { MicOrb } from '../../components/MicOrb';
import { DEMO_UTTERANCES } from '../../data/demoUtterances';
import { getTodayIso } from '../../lib/dates';
import { t } from '../../lib/i18n';
import { useAppState } from '../../state/context';
import type { SpeechErrorCode } from './speechAdapter';
import { TypedFallback } from './TypedFallback';

interface SpeechIdlePanelProps {
  mode: 'idle' | 'listening' | 'processing';
  transcript: string;
  errorCode: SpeechErrorCode | null;
  showTextBox: boolean;
  draftText: string;
  onToggleMic: () => void;
  onToggleTextBox: () => void;
  onChangeDraft: (next: string) => void;
  onSubmitTranscript: (text: string) => void;
}

export function SpeechIdlePanel({
  mode,
  transcript,
  errorCode,
  showTextBox,
  draftText,
  onToggleMic,
  onToggleTextBox,
  onChangeDraft,
  onSubmitTranscript,
}: SpeechIdlePanelProps) {
  const { state, dispatch } = useAppState();
  const copy = t(state.lang);

  const orbLabel =
    mode === 'processing'
      ? copy.understanding
      : mode === 'listening'
        ? copy.listening
        : copy.tapToSpeak;

  const speechErrorMessage =
    errorCode === 'mic_denied'
      ? copy.micDenied
      : errorCode === 'unsupported'
        ? copy.micUnsupported
        : errorCode === 'no_speech'
          ? copy.noSpeechHeard
          : errorCode === 'network'
            ? copy.offline
            : null;

  return (
    <>
      <div className="inline-flex items-center gap-1 rounded-full border border-[var(--line)] bg-[var(--surface)] p-1 text-[0.875rem] shadow-xs">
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
              className={`min-h-[40px] rounded-full px-3.5 py-1.5 font-semibold transition-colors ${
                active
                  ? 'bg-[var(--teal)] text-[var(--teal-ink)]'
                  : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
              }`}
            >
              {langCode === 'hi-IN' ? copy.speakingHi : copy.speakingEn}
            </button>
          );
        })}
      </div>

      <MicOrb mode={mode} label={orbLabel} onPress={onToggleMic} disabled={mode === 'processing'} />

      <div className="flex w-full max-w-[440px] flex-col gap-3 sm:flex-row">
        <Button
          variant="primary"
          className="flex-1 rounded-full"
          icon={<Check aria-hidden="true" className="h-4 w-4" />}
          onClick={() => {
            const firstDemo = DEMO_UTTERANCES[0];
            onChangeDraft(firstDemo);
            onSubmitTranscript(firstDemo);
            void import('../../data/demo').then(({ createDemoSeed }) => {
              const seeded = createDemoSeed(getTodayIso(), state.lang);
              dispatch({
                type: 'SEED_DEMO',
                records: seeded.records,
                followUps: seeded.followUps,
              });
            });
          }}
        >
          {copy.tryDemo}
        </Button>
        <Button
          variant="secondary"
          className="flex-1 rounded-full"
          icon={<Pencil aria-hidden="true" className="h-4 w-4 text-[var(--teal)]" />}
          onClick={onToggleTextBox}
        >
          {copy.typeInstead}
        </Button>
      </div>

      {speechErrorMessage && (
        <div
          role="status"
          className="flex w-full max-w-[520px] items-start gap-2.5 rounded-[var(--radius-input)] border border-[var(--alert)] bg-[var(--alert-bg)] px-4 py-3 text-start text-[0.9375rem] text-[var(--alert)]"
        >
          <AlertTriangle aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0" />
          <span>{speechErrorMessage}</span>
        </div>
      )}

      {transcript && (
        <div
          aria-live="polite"
          className="w-full max-w-[520px] rounded-[20px] border border-[var(--line)] bg-[var(--surface)] px-4 py-3.5 text-start text-[1rem] shadow-xs"
        >
          {transcript}
        </div>
      )}

      {showTextBox && (
        <TypedFallback
          value={draftText}
          onChange={onChangeDraft}
          onSubmit={(text) => {
            onSubmitTranscript(text);
          }}
        />
      )}
    </>
  );
}
