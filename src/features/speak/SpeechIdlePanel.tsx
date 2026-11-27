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

      <div className="space-y-1.5 text-center">
        <h1 className="text-[1.875rem] font-bold text-slate-900 sm:text-[2.25rem]">
          {copy.aiGreetPrefix} <span className="text-[var(--teal)]">{copy.aiName}</span>{' '}
          {copy.aiGreetSuffix}
        </h1>
        <p className="mx-auto max-w-md text-[0.9375rem] text-slate-600 font-normal">
          {copy.aiSubtitle}
        </p>
      </div>

      <div className="w-full max-w-[440px] rounded-xl border border-slate-200 bg-white p-3 text-start shadow-xs">
        <span className="text-[0.75rem] font-bold uppercase tracking-wider text-slate-400">
          {state.lang === 'hi' ? 'बोलने का सीधा तरीका:' : 'Direct speech format:'}
        </span>
        <p className="mt-0.5 text-[0.875rem] font-medium text-slate-700 italic">
          {state.lang === 'hi'
            ? '“सुनीता देवी, 5 दिन का बच्चा, 2.9 किलो, दूध पी रहा है, माँ ठीक हैं”'
            : '“Sunita Devi, 5-day infant, 2.9 kg, breastfeeding well, mother healthy”'}
        </p>
      </div>

      <div className="flex w-full max-w-[340px] items-center justify-center gap-2">
        <button
          type="button"
          onClick={() => {
            runDemoSample(DEMO_UTTERANCES[0], true);
          }}
          className="touch-target inline-flex items-center gap-2 rounded-lg border border-teal-200 bg-teal-50/70 px-4 py-2 text-[0.875rem] font-semibold text-[var(--teal)] transition-all hover:bg-teal-100/70 active:scale-[0.98]"
        >
          <Play aria-hidden="true" className="h-3.5 w-3.5 fill-current text-[var(--teal)]" />
          <span>{copy.tryDemo}</span>
        </button>
        <button
          type="button"
          onClick={onToggleTextBox}
          className="touch-target inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-[0.875rem] font-medium text-slate-700 transition-all hover:border-slate-300 hover:text-slate-900 active:scale-[0.98]"
        >
          <Pencil aria-hidden="true" className="h-3.5 w-3.5 text-slate-500" />
          <span>{copy.typeInstead}</span>
        </button>
      </div>

      <div className="w-full max-w-[440px] space-y-2 pt-2 text-start">
        <p className="text-[0.75rem] font-bold uppercase tracking-wider text-slate-500 px-1">
          {copy.demoSamplesLabel}
        </p>
        <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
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
                className="flex w-full items-center justify-between gap-3 p-3 text-start transition-colors hover:bg-slate-50 active:bg-slate-100"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <span
                    className={`mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${cfg.bg} ${cfg.color}`}
                  >
                    <Icon aria-hidden="true" className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[0.875rem] font-semibold text-slate-900 truncate">
                      {copy.demoLabels[index]}
                    </p>
                    <p className="text-[0.8125rem] text-slate-500 truncate font-normal">{sample}</p>
                  </div>
                </div>
                <span className="shrink-0 rounded-md border border-slate-200 px-2 py-1 text-[0.75rem] font-medium text-slate-600 hover:text-slate-900">
                  {state.lang === 'hi' ? 'जाँचें' : 'Test'}
                </span>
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
