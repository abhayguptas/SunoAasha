import { MS_PER_SECOND, SPEECH_MAX_DURATION_MS, SPEECH_SILENCE_MS } from '../../lib/constants';

export type SpeechLang = 'hi-IN' | 'en-IN';
export type SpeechErrorCode = 'mic_denied' | 'no_speech' | 'unsupported' | 'network' | 'aborted';

export interface SpeechCallbacks {
  onInterim: (text: string) => void;
  onFinal: (text: string) => void;
  onError: (code: SpeechErrorCode) => void;
  onEnd: () => void;
}

export interface SpeechInputProvider {
  isSupported: () => boolean;
  start: (lang: SpeechLang, callbacks: SpeechCallbacks) => void;
  stop: () => void;
}

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  0: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionErrorEventLike {
  error: string;
}

interface SpeechRecognitionInstance {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  processLocally?: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionInstance;

function getSpeechCtor(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return win.SpeechRecognition ?? win.webkitSpeechRecognition ?? null;
}

export class WebSpeechProvider implements SpeechInputProvider {
  private recognition: SpeechRecognitionInstance | null = null;
  private active = false;
  private finalText = '';
  private silenceTimer: number | null = null;
  private maxTimer: number | null = null;

  isSupported(): boolean {
    return getSpeechCtor() !== null;
  }

  start(lang: SpeechLang, callbacks: SpeechCallbacks): void {
    const Ctor = getSpeechCtor();
    if (!Ctor) {
      callbacks.onError('unsupported');
      callbacks.onEnd();
      return;
    }

    this.cleanupTimers();
    this.active = true;
    this.finalText = '';

    // In modern browsers, request mic permission first so the browser displays
    // its native permission prompt if not yet granted, and catches denials explicitly.
    const hasMedia =
      typeof navigator !== 'undefined' && typeof navigator.mediaDevices.getUserMedia === 'function';

    if (hasMedia) {
      navigator.mediaDevices
        .getUserMedia({ audio: true })
        .then((stream) => {
          stream.getTracks().forEach((track) => {
            track.stop();
          });
          if (!this.active) return;
          this.startInstance(Ctor, lang, callbacks);
        })
        .catch((err: unknown) => {
          this.active = false;
          this.cleanupTimers();
          const errorName =
            typeof err === 'object' && err !== null && 'name' in err ? String(err.name) : '';
          if (errorName === 'NotAllowedError' || errorName === 'PermissionDeniedError') {
            callbacks.onError('mic_denied');
          } else {
            callbacks.onError('network');
          }
          callbacks.onEnd();
        });
      return;
    }

    this.startInstance(Ctor, lang, callbacks);
  }

  stop(): void {
    this.active = false;
    this.cleanupTimers();
    try {
      this.recognition?.stop();
    } catch {
      // Ignore stop errors if recognition already ended.
    }
  }

  private startInstance(
    Ctor: SpeechRecognitionCtor,
    lang: SpeechLang,
    callbacks: SpeechCallbacks,
  ): void {
    const instance = new Ctor();
    this.recognition = instance;
    instance.lang = lang;
    instance.continuous = false;
    instance.interimResults = true;
    instance.maxAlternatives = 1;

    const startedAt = Date.now();
    this.maxTimer = window.setTimeout(() => {
      this.stop();
    }, SPEECH_MAX_DURATION_MS);

    instance.onresult = (event) => {
      let interim = '';
      let finalized = '';
      for (let i = 0; i < event.results.length; i += 1) {
        const res = event.results[i];
        if (!res) continue;
        const chunk = res[0].transcript;
        if (res.isFinal) {
          finalized += `${chunk} `;
        } else {
          interim += chunk;
        }
      }
      this.finalText = finalized.trim();
      const combined = [this.finalText, interim.trim()].filter(Boolean).join(' ');
      if (combined) {
        callbacks.onInterim(combined);
        this.resetSilenceTimer();
      }
    };

    instance.onerror = (event) => {
      this.active = false;
      this.cleanupTimers();
      if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
        callbacks.onError('mic_denied');
      } else if (event.error === 'no-speech') {
        callbacks.onError('no_speech');
      } else if (event.error === 'network') {
        callbacks.onError('network');
      } else if (event.error !== 'aborted') {
        callbacks.onError('no_speech');
      }
    };

    instance.onend = () => {
      const elapsedSec = (Date.now() - startedAt) / MS_PER_SECOND;
      if (this.active && !this.finalText && elapsedSec < 1.5) {
        this.active = false;
        this.cleanupTimers();
        callbacks.onError('no_speech');
        callbacks.onEnd();
        return;
      }
      this.active = false;
      this.cleanupTimers();
      if (this.finalText) {
        callbacks.onFinal(this.finalText);
      }
      callbacks.onEnd();
    };

    try {
      instance.start();
    } catch {
      this.active = false;
      this.cleanupTimers();
      callbacks.onError('unsupported');
      callbacks.onEnd();
    }
  }

  private resetSilenceTimer(): void {
    if (this.silenceTimer !== null) {
      window.clearTimeout(this.silenceTimer);
    }
    this.silenceTimer = window.setTimeout(() => {
      this.stop();
    }, SPEECH_SILENCE_MS);
  }

  private cleanupTimers(): void {
    if (this.silenceTimer !== null) {
      window.clearTimeout(this.silenceTimer);
      this.silenceTimer = null;
    }
    if (this.maxTimer !== null) {
      window.clearTimeout(this.maxTimer);
      this.maxTimer = null;
    }
  }
}
