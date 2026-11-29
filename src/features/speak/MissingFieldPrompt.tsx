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
    onFinalTranscript: (text) => {
      setAnswer(text);
      onAnswer(text);
    },
  });

  useEffect(() => {
    setAnswer('');
    void speakText(question, state.lang).then((res) => {
      if (res.missingHindiVoice) {
        dispatch({ type: 'SHOW_TOAST', message: copy.noHindiVoice });
      }
    });
    return () => {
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

  return (
    <section
      aria-live="polite"
      className="sheet-enter w-full max-w-[560px] space-y-5 rounded-[var(--radius-sheet)] border border-[var(--line)] bg-[var(--surface)] p-5 text-start shadow-xs"
    >
      <div className="flex items-start justify-between gap-3">
        <h2 className="text-[1.375rem] font-bold text-[var(--ink)]">{question}</h2>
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
            className="touch-target inline-flex items-center gap-2 rounded-[var(--radius-btn)] bg-[var(--voice)] px-4 py-3 font-semibold text-[var(--ink-on-voice)] disabled:opacity-75"
          >
            {speech.isTranscribing ? (
              <>
                <RefreshCw aria-hidden="true" className="h-4 w-4 motion-safe:animate-spin" />
                <span>{copy.understanding}</span>
              </>
            ) : speech.isListening ? (
              <>
                <Square aria-hidden="true" className="h-4 w-4 fill-current" />
                <span>{copy.stopListening}</span>
              </>
            ) : (
              <>
                <Mic aria-hidden="true" className="h-5 w-5" />
                <span>{copy.tapToSpeak}</span>
              </>
            )}
          </button>
        )}
        {statusText && !speech.isTranscribing && (
          <span className="text-[1rem] text-[var(--ink-muted)]">{statusText}</span>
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
          className="w-full rounded-[var(--radius-input)] border border-[var(--line)] bg-[var(--paper)] px-4 py-3 text-[1rem] text-[var(--ink)]"
        />
        <div className="flex flex-wrap gap-3">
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
