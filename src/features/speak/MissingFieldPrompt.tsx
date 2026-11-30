import { useEffect, useState } from 'react';
import { Mic, RefreshCw, Square } from 'lucide-react';
import { Button } from '../../components/Button';
import { SpeakerButton } from '../../components/SpeakerButton';
import { formatAskField, t } from '../../lib/i18n';
import { speakText, stopSpeaking } from '../../lib/tts';
import { useAppState } from '../../state/context';
import type { MissingFieldKey } from '../../types';
import { useSpeechInput } from './useSpeechInput';

interface MissingFieldPromptProps {
  field: MissingFieldKey;
  onAnswer: (answer: string) => void;
  onSkip?: () => void;
  onRestart: () => void;
}

export function MissingFieldPrompt({
  field,
  onAnswer,
  onSkip,
  onRestart,
}: MissingFieldPromptProps) {
  const { state, dispatch } = useAppState();
  const copy = t(state.lang);
  const question = formatAskField(state.lang, field);
  const [answer, setAnswer] = useState('');

  const speech = useSpeechInput({
    speechLang: state.speechLang,
    preferServerStt: state.sttAvailable,
    onFinalTranscript: (text) => {
      setAnswer(text);
      onAnswer(text);
    },
  });

  useEffect(() => {
    setAnswer('');
    let cancelled = false;
    void speakText(question, state.lang).then((res) => {
      if (!cancelled && res.missingHindiVoice) {
        dispatch({ type: 'SHOW_TOAST', message: copy.noHindiVoice });
      }
    });
    return () => {
      cancelled = true;
      stopSpeaking();
    };
  }, [question, state.lang, dispatch, copy.noHindiVoice]);

  const statusText = speech.isTranscribing
    ? copy.understanding
    : speech.errorCode === 'no_speech'
      ? copy.noSpeechHeard
      : speech.errorCode === 'mic_denied'
        ? copy.micDenied
        : speech.errorCode === 'network'
          ? copy.offline
          : speech.transcript;

  const VoiceIcon = speech.isTranscribing ? RefreshCw : speech.isListening ? Square : Mic;
  const voiceLabel = speech.isTranscribing
    ? copy.understanding
    : speech.isListening
      ? copy.stopListening
      : copy.replyByVoice;

  return (
    <section
      aria-live="polite"
      className="sheet-enter civic-card w-full max-w-[540px] space-y-4 border-l-[3px] border-l-[var(--voice)] p-5 text-start"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <span className="inline-block rounded-[8px] bg-[var(--voice-soft)] px-2.5 py-0.5 text-[0.8125rem] font-semibold text-[var(--voice)]">
            {copy.sakhiAsksPrefix}
          </span>
          <h2 className="text-[1.25rem] font-bold text-[var(--ink)]">{`“${question}”`}</h2>
        </div>
        <SpeakerButton text={question} />
      </div>

      <div className="flex flex-wrap items-center gap-3">
        {speech.isSupported && (
          <button
            type="button"
            disabled={speech.isTranscribing}
            aria-pressed={speech.isListening}
            onClick={() => {
              stopSpeaking();
              if (speech.isListening) speech.stop();
              else speech.start();
            }}
            className={`touch-target inline-flex min-h-[48px] items-center gap-2 rounded-[12px] px-4 py-2.5 text-[0.9375rem] font-semibold text-white transition-colors duration-150 disabled:opacity-75 ${
              speech.isListening
                ? 'bg-[var(--voice)] hover:bg-[var(--voice-hover)]'
                : 'bg-[var(--teal)] hover:bg-[var(--teal-hover)]'
            }`}
          >
            <VoiceIcon
              aria-hidden="true"
              strokeWidth={1.75}
              className={`h-4 w-4 ${speech.isTranscribing ? 'motion-safe:animate-spin' : ''}`}
            />
            <span>{voiceLabel}</span>
          </button>
        )}
        {statusText && !speech.isTranscribing && (
          <span className="text-[0.9375rem] text-[var(--ink-muted)]">{statusText}</span>
        )}
      </div>

      <form
        className="space-y-3"
        onSubmit={(e) => {
          e.preventDefault();
          if (answer.trim()) onAnswer(answer);
        }}
      >
        <label htmlFor="missing-field-input" className="sr-only">
          {question}
        </label>
        <input
          id="missing-field-input"
          type="text"
          value={answer}
          onChange={(e) => {
            setAnswer(e.target.value);
          }}
          placeholder={copy.askFields[field]}
          className="min-h-[48px] w-full rounded-[12px] border border-[var(--line-strong)] bg-[var(--paper)] px-3.5 py-2.5 text-[1rem] text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus:border-[var(--teal)] focus:bg-[var(--surface)] focus:outline-none"
        />
        <div className="flex flex-wrap gap-2.5">
          <Button type="submit" variant="primary" disabled={!answer.trim()}>
            {copy.submitAnswer}
          </Button>
          {onSkip && (
            <Button type="button" variant="secondary" onClick={onSkip}>
              {copy.skipField}
            </Button>
          )}
          <Button type="button" variant="ghost" onClick={onRestart}>
            {copy.speakAgain}
          </Button>
        </div>
      </form>
    </section>
  );
}
