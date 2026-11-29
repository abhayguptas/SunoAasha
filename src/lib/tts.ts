import { TTS_CANCEL_SETTLE_MS, TTS_SPEECH_RATE, TTS_VOICE_LOAD_TIMEOUT_MS } from './constants';
import type { Lang } from '../types';

export interface TtsResult {
  spoken: boolean;
  missingHindiVoice: boolean;
}

let activeSpeechToken = 0;

export function isTtsSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function stopSpeaking(): void {
  activeSpeechToken += 1;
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
    const handleChange = () => {
      window.clearTimeout(timer);
      synth.removeEventListener('voiceschanged', handleChange);
      resolve(synth.getVoices());
    };
    const timer = window.setTimeout(() => {
      synth.removeEventListener('voiceschanged', handleChange);
      resolve(synth.getVoices());
    }, TTS_VOICE_LOAD_TIMEOUT_MS);
    synth.addEventListener('voiceschanged', handleChange);
  });
}

function waitMs(ms: number): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

export async function speakText(text: string, lang: Lang): Promise<TtsResult> {
  if (!isTtsSupported() || !text.trim()) {
    return { spoken: false, missingHindiVoice: lang === 'hi' };
  }

  activeSpeechToken += 1;
  const token = activeSpeechToken;
  const synth = window.speechSynthesis;

  const voices = await loadVoices();
  if (token !== activeSpeechToken) {
    return { spoken: false, missingHindiVoice: false };
  }

  const voice = findVoice(voices, lang);
  if (lang === 'hi' && !voice) {
    return { spoken: false, missingHindiVoice: true };
  }

  // Cancel any in-flight utterance cleanly and let the native queue settle before speaking again.
  if (synth.speaking || synth.pending) {
    synth.cancel();
    await waitMs(TTS_CANCEL_SETTLE_MS);
    if (token !== activeSpeechToken) {
      return { spoken: false, missingHindiVoice: false };
    }
  }

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = lang === 'hi' ? 'hi-IN' : 'en-IN';
  if (voice) {
    utterance.voice = voice;
  }
  utterance.rate = TTS_SPEECH_RATE;

  synth.speak(utterance);
  return { spoken: true, missingHindiVoice: false };
}
