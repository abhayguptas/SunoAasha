import { AlertTriangle, CalendarClock, HelpCircle, Pencil, Sparkles } from 'lucide-react';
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

const SAMPLE_STYLES = [
  { icon: Sparkles, color: 'text-[var(--teal)]' },
  { icon: CalendarClock, color: 'text-[var(--ok)]' },
  { icon: HelpCircle, color: 'text-[var(--peach)]' },
  { icon: AlertTriangle, color: 'text-[var(--alert)]' },
] as const;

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

      <div className="space-y-1.5 text-center">
        <h1 className="text-[1.75rem] font-bold sm:text-[2.125rem]">
          {copy.aiGreetPrefix} <span className="text-[var(--teal)]">{copy.aiName}</span>{' '}
          {copy.aiGreetSuffix}
        </h1>
        <p className="mx-auto text-[1rem] text-[var(--ink-muted)]">{copy.aiSubtitle}</p>
      </div>

      <div className="flex w-full max-w-[420px] flex-col gap-2.5 sm:flex-row">
        <Button
          variant="primary"
          className="flex-1 rounded-full"
          icon={<Sparkles aria-hidden="true" className="h-4 w-4" />}
          onClick={() => {
            runDemoSample(DEMO_UTTERANCES[0], true);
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

      <div className="w-full max-w-[440px] space-y-2 pt-1">
        <p className="text-[0.8125rem] font-semibold text-[var(--ink-muted)]">
          {copy.demoSamplesLabel}
        </p>
        <div className="flex flex-col items-center gap-2">
          {DEMO_UTTERANCES.map((sample, index) => {
            const cfg = SAMPLE_STYLES[index] ?? SAMPLE_STYLES[0];
            const Icon = cfg.icon;
            return (
              <button
                key={index}
                type="button"
                onClick={() => {
                  runDemoSample(sample, index === 0);
                }}
                className="touch-target inline-flex w-full max-w-[340px] items-center justify-center gap-2 rounded-full border border-[var(--line)] bg-[var(--surface)] px-4 py-2.5 text-[0.9375rem] font-semibold text-[var(--ink)] shadow-xs transition-colors hover:border-[var(--teal)]"
              >
                <Icon aria-hidden="true" className={`h-4 w-4 shrink-0 ${cfg.color}`} />
                <span>{copy.demoLabels[index]}</span>
              </button>
            );
          })}
        </div>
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
