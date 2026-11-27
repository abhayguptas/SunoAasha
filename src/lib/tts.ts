import type { Lang } from '../types';

export interface TtsResult {
  spoken: boolean;
  missingHindiVoice: boolean;
}

export function isTtsSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function stopSpeaking(): void {
  if (!isTtsSupported()) return;
  window.speechSynthesis.cancel();
}

function findVoice(voices: SpeechSynthesisVoice[], lang: Lang): SpeechSynthesisVoice | null {
  if (lang === 'hi') {
    return (
      voices.find((v) => v.lang.toLowerCase() === 'hi-in') ??
      voices.find((v) => v.lang.toLowerCase().startsWith('hi')) ??
      null
    );
  }
  return (
    voices.find((v) => v.lang.toLowerCase() === 'en-in') ??
    voices.find((v) => v.lang.toLowerCase().startsWith('en')) ??
    null
  );
}

function loadVoices(): Promise<SpeechSynthesisVoice[]> {
  const synth = window.speechSynthesis;
  const immediate = synth.getVoices();
  if (immediate.length > 0) return Promise.resolve(immediate);

  return new Promise((resolve) => {
    const timer = window.setTimeout(() => {
      resolve(synth.getVoices());
    }, 350);

    const handleChange = () => {
      window.clearTimeout(timer);
      synth.removeEventListener('voiceschanged', handleChange);
      resolve(synth.getVoices());
    };
    synth.addEventListener('voiceschanged', handleChange);
  });
}

export async function speakText(text: string, lang: Lang): Promise<TtsResult> {
  if (!isTtsSupported() || !text.trim()) {
    return { spoken: false, missingHindiVoice: lang === 'hi' };
  }

  const voices = await loadVoices();
  const voice = findVoice(voices, lang);
  if (lang === 'hi' && !voice) {
    return { spoken: false, missingHindiVoice: true };
  }

  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = lang === 'hi' ? 'hi-IN' : 'en-IN';
  if (voice) {
    utterance.voice = voice;
  }
  utterance.rate = 0.95;

  window.speechSynthesis.speak(utterance);
  return { spoken: true, missingHindiVoice: false };
}
