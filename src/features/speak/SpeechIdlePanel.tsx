import { AlertTriangle, Pencil, Play } from 'lucide-react';
import { MicOrb } from '../../components/MicOrb';
import { DEMO_UTTERANCES } from '../../data/demoUtterances';
import { getTodayIso } from '../../lib/dates';
import { t } from '../../lib/i18n';
import { useAppState } from '../../state/context';
import { QuickScenariosGrid } from './QuickScenariosGrid';
import type { SpeechErrorCode } from './speechAdapter';
import { SpeechLangSwitch } from './SpeechLangSwitch';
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

  const errorMap: Partial<Record<SpeechErrorCode, string>> = {
    mic_denied: copy.micDenied,
    unsupported: copy.micUnsupported,
    no_speech: copy.noSpeechHeard,
    network: copy.offline,
  };
  const speechErrorMessage = errorCode ? (errorMap[errorCode] ?? null) : null;

  const runDemoSample = (sample: string, seedToday: boolean) => {
    onChangeDraft(sample);
    onSubmitTranscript(sample);
    if (seedToday) {
      void import('../../data/demo').then(({ createDemoSeed }) => {
        const seeded = createDemoSeed(getTodayIso(), state.lang);
        dispatch({ type: 'SEED_DEMO', records: seeded.records, followUps: seeded.followUps });
      });
    }
  };

  return (
    <div className="flex w-full max-w-[520px] flex-col items-center gap-5 sm:gap-6">
      <SpeechLangSwitch />

      <div className="space-y-1 text-center">
        <h1 className="text-[1.625rem] font-bold tracking-tight text-[var(--ink)] sm:text-[1.875rem]">
          {copy.aiGreetPrefix}{' '}
          <span className="border-b-2 border-[var(--teal)] px-0.5 text-[var(--teal)]">
            {copy.aiName}
          </span>{' '}
          {copy.aiGreetSuffix}
        </h1>
        <p className="mx-auto max-w-[40ch] text-[0.9375rem] text-[var(--ink-muted)]">
          {copy.aiSubtitle}
        </p>
      </div>

      <div className="py-1">
        <MicOrb
          mode={mode}
          label={orbLabel}
          stopLabel={copy.stopListening}
          onPress={onToggleMic}
          disabled={mode === 'processing'}
        />
      </div>

      <div className="grid w-full max-w-[380px] grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={() => {
            runDemoSample(DEMO_UTTERANCES[0], true);
          }}
          className="touch-target inline-flex min-h-[48px] items-center justify-center gap-2 rounded-[12px] border border-[var(--line-strong)] bg-[var(--surface)] px-3.5 py-2 text-[0.9375rem] font-semibold text-[var(--ink)] transition-colors duration-150 hover:border-[var(--teal)] hover:text-[var(--teal)]"
        >
          <Play
            aria-hidden="true"
            strokeWidth={1.75}
            className="h-4 w-4 shrink-0 text-[var(--teal)]"
          />
          <span className="truncate">{copy.tryDemo}</span>
        </button>
        <button
          type="button"
          onClick={onToggleTextBox}
          aria-expanded={showTextBox}
          className="touch-target inline-flex min-h-[48px] items-center justify-center gap-2 rounded-[12px] border border-[var(--line-strong)] bg-[var(--surface)] px-3.5 py-2 text-[0.9375rem] font-semibold text-[var(--ink)] transition-colors duration-150 hover:border-[var(--teal)] hover:text-[var(--teal)]"
        >
          <Pencil
            aria-hidden="true"
            strokeWidth={1.75}
            className="h-4 w-4 shrink-0 text-[var(--teal)]"
          />
          <span className="truncate">{copy.typeInstead}</span>
        </button>
      </div>

      {speechErrorMessage && (
        <div
          role="status"
          className="flex w-full items-start gap-2.5 rounded-[12px] border border-[var(--alert)] bg-[var(--alert-bg)] px-4 py-3 text-start text-[0.9375rem] text-[var(--alert)]"
        >
          <AlertTriangle
            aria-hidden="true"
            strokeWidth={1.75}
            className="mt-0.5 h-5 w-5 shrink-0"
          />
          <div className="flex-1">
            <p>{speechErrorMessage}</p>
            {!showTextBox && (
              <button
                type="button"
                onClick={onToggleTextBox}
                className="mt-1 inline-flex min-h-[48px] items-center gap-1.5 font-semibold text-[var(--teal)] underline"
              >
                <Pencil aria-hidden="true" strokeWidth={1.75} className="h-4 w-4" />
                <span>{copy.typeInstead}</span>
              </button>
            )}
          </div>
        </div>
      )}

      {transcript && (
        <div aria-live="polite" className="civic-card w-full px-4 py-3 text-start text-[1rem]">
          {transcript}
        </div>
      )}

      {showTextBox && (
        <TypedFallback value={draftText} onChange={onChangeDraft} onSubmit={onSubmitTranscript} />
      )}

      <QuickScenariosGrid onSelectSample={runDemoSample} />
    </div>
  );
}
