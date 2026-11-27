import { useCallback, useEffect, useState } from 'react';
import { AlertTriangle, Check, Pencil } from 'lucide-react';
import { Button } from '../../components/Button';
import { MicOrb } from '../../components/MicOrb';
import { MAX_TRANSCRIPT_CHARS } from '../../lib/constants';
import { t } from '../../lib/i18n';
import { useAppState } from '../../state/context';
import { DEMO_UTTERANCES } from '../../data/demo';
import { TypedFallback } from './TypedFallback';
import { useSpeechInput } from './useSpeechInput';

interface SpeakScreenProps {
  onTranscriptReady?: (transcript: string, mode: 'speech' | 'text' | 'demo') => void;
}

export function SpeakScreen({ onTranscriptReady }: SpeakScreenProps) {
  const { state, dispatch } = useAppState();
  const copy = t(state.lang);

  const [showTextBox, setShowTextBox] = useState(false);
  const [draftText, setDraftText] = useState('');
  const [processing, setProcessing] = useState(false);
  const [previewText, setPreviewText] = useState('');

  const submitTranscript = useCallback(
    (raw: string, source: 'speech' | 'text' | 'demo') => {
      const cleaned = raw.trim().slice(0, MAX_TRANSCRIPT_CHARS);
      if (!cleaned) return;
      setPreviewText(cleaned);
      if (onTranscriptReady) {
        setProcessing(true);
        onTranscriptReady(cleaned, source);
        setProcessing(false);
      }
    },
    [onTranscriptReady],
  );

  const speech = useSpeechInput({
    speechLang: state.speechLang,
    onFinalTranscript: (text) => {
      setDraftText(text);
      submitTranscript(text, 'speech');
    },
  });

  useEffect(() => {
    if (speech.errorCode === 'mic_denied' || speech.errorCode === 'unsupported') {
      setShowTextBox(true);
    }
  }, [speech.errorCode]);

  const toggleMic = useCallback(() => {
    if (speech.isListening) speech.stop();
    else speech.start();
  }, [speech]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.code !== 'Space' || event.repeat) return;
      const target = event.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || tag === 'BUTTON') return;
      if (target?.isContentEditable) return;
      event.preventDefault();
      toggleMic();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [toggleMic]);

  const orbMode = processing ? 'processing' : speech.isListening ? 'listening' : 'idle';
  const orbLabel = processing
    ? copy.understanding
    : speech.isListening
      ? copy.listening
      : copy.tapToSpeak;

  const speechErrorMessage =
    speech.errorCode === 'mic_denied'
      ? copy.micDenied
      : speech.errorCode === 'unsupported'
        ? copy.micUnsupported
        : speech.errorCode === 'no_speech'
          ? copy.noSpeechHeard
          : speech.errorCode === 'network'
            ? copy.offline
            : null;

  return (
    <div className="mx-auto max-w-[720px] space-y-10">
      <section className="flex flex-col items-center gap-6 pt-2 text-center">
        <h1 className="text-[1.625rem] font-bold sm:text-[2rem]">{copy.tagline}</h1>

        <div className="inline-flex items-center gap-1 rounded-full border border-[var(--line)] bg-[var(--mist)] p-1 text-[0.875rem]">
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
                className={`min-h-[40px] rounded-full px-3.5 py-1.5 font-semibold ${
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

        <MicOrb mode={orbMode} label={orbLabel} onPress={toggleMic} />

        <div className="flex w-full max-w-[440px] flex-col gap-3 sm:flex-row">
          <Button
            variant="primary"
            className="flex-1"
            onClick={() => {
              const firstDemo = DEMO_UTTERANCES[0];
              setDraftText(firstDemo);
              submitTranscript(firstDemo, 'demo');
            }}
          >
            {copy.tryDemo}
          </Button>
          <Button
            variant="secondary"
            className="flex-1"
            icon={<Pencil aria-hidden="true" className="h-4 w-4" />}
            onClick={() => {
              setShowTextBox((prev) => !prev);
            }}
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

        {(speech.transcript || previewText) && (
          <div
            aria-live="polite"
            className="w-full max-w-[520px] rounded-[var(--radius-input)] border border-[var(--line)] bg-[var(--mist)] px-4 py-3 text-start text-[1rem]"
          >
            {speech.transcript || previewText}
          </div>
        )}

        {showTextBox && (
          <TypedFallback value={draftText} onChange={setDraftText} onSubmit={submitTranscript} />
        )}
      </section>

      <section
        aria-labelledby="how-it-works-heading"
        className="rounded-[var(--radius-sheet)] border border-[var(--line)] bg-[var(--mist)] p-5"
      >
        <h2 id="how-it-works-heading" className="text-[1.125rem] font-bold">
          {copy.howItWorksTitle}
        </h2>
        <ol className="mt-3 space-y-2 text-[1rem]">
          {copy.howItWorksSteps.map((step, index) => (
            <li key={index} className="flex items-start gap-2.5">
              <Check aria-hidden="true" className="mt-1 h-4 w-4 shrink-0 text-[var(--teal)]" />
              <span>{step}</span>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
