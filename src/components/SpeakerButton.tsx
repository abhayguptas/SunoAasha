import { useState } from 'react';
import { Volume2 } from 'lucide-react';
import { t } from '../lib/i18n';
import { speakText } from '../lib/tts';
import { useAppState } from '../state/context';

interface SpeakerButtonProps {
  text: string;
  label?: string;
  className?: string;
}

export function SpeakerButton({ text, label, className = '' }: SpeakerButtonProps) {
  const { state, dispatch } = useAppState();
  const copy = t(state.lang);
  const [speaking, setSpeaking] = useState(false);

  const handleSpeak = () => {
    setSpeaking(true);
    void speakText(text, state.lang)
      .then((res) => {
        if (res.missingHindiVoice) {
          dispatch({ type: 'SHOW_TOAST', message: copy.noHindiVoice });
        }
      })
      .finally(() => {
        setSpeaking(false);
      });
  };

  return (
    <button
      type="button"
      onClick={handleSpeak}
      aria-label={label ?? copy.readBackLabel}
      aria-busy={speaking}
      className={`touch-target inline-flex items-center justify-center gap-1.5 rounded-[var(--radius-btn)] border border-[var(--line)] bg-[var(--mist)] px-3 py-2 text-[0.9375rem] font-semibold text-[var(--teal)] hover:border-[var(--teal)] ${className}`}
    >
      <Volume2 aria-hidden="true" className="h-5 w-5 shrink-0" />
      {label && <span>{label}</span>}
    </button>
  );
}
