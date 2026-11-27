import {
  AlertTriangle,
  Baby,
  CalendarCheck,
  ClipboardCheck,
  Pencil,
  Play,
  Scale,
} from 'lucide-react';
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
  { icon: Baby, color: 'text-purple-600', bg: 'bg-purple-50' },
  { icon: CalendarCheck, color: 'text-emerald-600', bg: 'bg-emerald-50' },
  { icon: Scale, color: 'text-amber-600', bg: 'bg-amber-50' },
  { icon: ClipboardCheck, color: 'text-rose-600', bg: 'bg-rose-50' },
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

      <div className="space-y-1 text-center">
        <h1 className="text-[1.875rem] font-medium tracking-tight text-slate-800 sm:text-[2.25rem]">
          {copy.aiGreetPrefix}{' '}
          <span className="font-semibold text-[var(--teal)]">{copy.aiName}</span>{' '}
          {copy.aiGreetSuffix}
        </h1>
        <p className="mx-auto max-w-sm text-[0.9375rem] font-normal text-slate-500">
          {copy.aiSubtitle}
        </p>
      </div>

      <div className="flex w-full max-w-[340px] items-center justify-center gap-2">
        <button
          type="button"
          onClick={() => {
            runDemoSample(DEMO_UTTERANCES[0], true);
          }}
          className="touch-target inline-flex items-center gap-1.5 rounded-full border border-purple-200/80 bg-purple-50/70 px-4 py-2 text-[0.875rem] font-semibold text-[var(--teal)] shadow-2xs transition-all hover:bg-purple-100/70 active:scale-[0.98]"
        >
          <Play aria-hidden="true" className="h-3.5 w-3.5 fill-current text-[var(--teal)]" />
          <span>{copy.tryDemo}</span>
        </button>
        <button
          type="button"
          onClick={onToggleTextBox}
          className="touch-target inline-flex items-center gap-1.5 rounded-full border border-slate-200/80 bg-white px-4 py-2 text-[0.875rem] font-medium text-slate-600 shadow-2xs transition-all hover:border-purple-200 hover:text-slate-900 active:scale-[0.98]"
        >
          <Pencil aria-hidden="true" className="h-3.5 w-3.5 text-slate-400" />
          <span>{copy.typeInstead}</span>
        </button>
      </div>

      <div className="w-full max-w-[320px] space-y-2 pt-1 text-center">
        <p className="text-[0.75rem] font-medium tracking-wide uppercase text-slate-400">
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
                className="touch-target inline-flex w-full max-w-[280px] sm:max-w-[300px] items-center justify-start gap-2.5 rounded-full border border-slate-200/80 bg-white/95 px-3.5 py-2 text-[0.875rem] font-medium text-slate-700 shadow-[0_2px_8px_rgba(0,0,0,0.02)] transition-all duration-200 hover:border-purple-300 hover:text-slate-900 hover:shadow-xs active:scale-[0.98]"
              >
                <span
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${cfg.bg}`}
                >
                  <Icon aria-hidden="true" className={`h-3.5 w-3.5 ${cfg.color}`} />
                </span>
                <span className="truncate">{copy.demoLabels[index]}</span>
              </button>
            );
          })}
        </div>
      </div>

      {speechErrorMessage && (
        <div
          role="status"
          className="flex w-full max-w-[520px] flex-col gap-2 rounded-[var(--radius-input)] border border-[var(--alert)] bg-[var(--alert-bg)] px-4 py-3 text-start text-[0.9375rem] text-[var(--alert)] shadow-xs"
        >
          <div className="flex items-start gap-2.5">
            <AlertTriangle aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0" />
            <div className="flex-1 leading-relaxed">
              <span>{speechErrorMessage}</span>
              {!showTextBox && (
                <button
                  type="button"
                  onClick={onToggleTextBox}
                  className="mt-1.5 inline-flex items-center gap-1.5 font-semibold text-[var(--teal)] underline hover:opacity-85"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  <span>{copy.typeInstead}</span>
                </button>
              )}
            </div>
          </div>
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
