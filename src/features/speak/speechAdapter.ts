import {
  AUDIO_MIN_BYTES,
  MS_PER_SECOND,
  SPEECH_CHUNK_TIMESLICE_MS,
  SPEECH_MAX_DURATION_MS,
  SPEECH_SILENCE_MS,
} from '../../lib/constants';
import { attachSilenceDetector } from './silenceDetector';

export type SpeechLang = 'hi-IN' | 'en-IN';
export type SpeechErrorCode = 'mic_denied' | 'no_speech' | 'unsupported' | 'network' | 'aborted';

export interface SpeechCallbacks {
  onInterim: (text: string) => void;
  onTranscribing?: () => void;
  onFinal: (text: string) => void;
  onError: (code: SpeechErrorCode) => void;
  onEnd: () => void;
}

export interface SpeechInputProvider {
  isSupported: () => boolean;
  start: (lang: SpeechLang, callbacks: SpeechCallbacks) => void;
  stop: () => void;
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const res = reader.result;
      if (typeof res === 'string') {
        const commaIdx = res.indexOf(',');
        resolve(commaIdx >= 0 ? res.slice(commaIdx + 1) : res);
      } else {
        reject(new Error('Failed to convert audio blob to base64'));
      }
    };
    reader.onerror = () => {
      reject(new Error('FileReader error on audio blob'));
    };
    reader.readAsDataURL(blob);
  });
}

export class ServerWhisperProvider implements SpeechInputProvider {
  private mediaRecorder: MediaRecorder | null = null;
  private mediaStream: MediaStream | null = null;
  private audioChunks: Blob[] = [];
  private active = false;
  private lang: SpeechLang = 'hi-IN';
  private callbacks: SpeechCallbacks | null = null;
  private maxTimer: number | null = null;
  private cleanupSilence: (() => void) | null = null;

  isSupported(): boolean {
    if (typeof window === 'undefined') return false;
    return (
      'MediaRecorder' in window &&
      'mediaDevices' in navigator &&
      typeof navigator.mediaDevices.getUserMedia === 'function'
    );
  }

  start(lang: SpeechLang, callbacks: SpeechCallbacks): void {
    if (!this.isSupported()) {
      callbacks.onError('unsupported');
      callbacks.onEnd();
      return;
    }

    this.lang = lang;
    this.callbacks = callbacks;
    this.audioChunks = [];
    this.active = true;

    navigator.mediaDevices
      .getUserMedia({ audio: true })
      .then((stream) => {
        if (!this.active) {
          stream.getTracks().forEach((track) => {
            track.stop();
          });
          return;
        }
        this.mediaStream = stream;
        const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
          ? 'audio/webm;codecs=opus'
          : MediaRecorder.isTypeSupported('audio/webm')
            ? 'audio/webm'
            : MediaRecorder.isTypeSupported('audio/mp4')
              ? 'audio/mp4'
              : '';

        const recorder = mimeType
          ? new MediaRecorder(stream, { mimeType })
          : new MediaRecorder(stream);
        this.mediaRecorder = recorder;

        recorder.ondataavailable = (e) => {
          if (e.data.size > 0) {
            this.audioChunks.push(e.data);
          }
        };

        recorder.onerror = () => {
          this.active = false;
          this.cleanupRecordingResources();
          callbacks.onError('network');
          callbacks.onEnd();
        };

        recorder.onstop = () => {
          void this.handleRecordingStop();
        };

        recorder.start(SPEECH_CHUNK_TIMESLICE_MS);
        this.cleanupSilence = attachSilenceDetector(stream, () => {
          this.stop();
        });

        this.maxTimer = window.setTimeout(() => {
          this.stop();
        }, SPEECH_MAX_DURATION_MS);
      })
      .catch((err: unknown) => {
        this.active = false;
        this.cleanupRecordingResources();
        const errName =
          typeof err === 'object' && err !== null && 'name' in err ? String(err.name) : '';
        if (errName === 'NotAllowedError' || errName === 'PermissionDeniedError') {
          callbacks.onError('mic_denied');
        } else {
          callbacks.onError('unsupported');
        }
        callbacks.onEnd();
      });
  }

  stop(): void {
    if (!this.active) return;
    this.active = false;
    this.cleanupRecordingResources();

    if (this.mediaRecorder && this.mediaRecorder.state !== 'inactive') {
      try {
        this.mediaRecorder.stop();
      } catch {
        // ignore stop errors when already inactive
      }
    }
  }

  private cleanupRecordingResources(): void {
    if (this.maxTimer !== null) {
      window.clearTimeout(this.maxTimer);
      this.maxTimer = null;
    }
    if (this.cleanupSilence) {
      this.cleanupSilence();
      this.cleanupSilence = null;
    }
    if (this.mediaStream) {
      this.mediaStream.getTracks().forEach((t) => {
        t.stop();
      });
      this.mediaStream = null;
    }
  }

  private async handleRecordingStop(): Promise<void> {
    const callbacks = this.callbacks;
    if (!callbacks) return;

    if (this.audioChunks.length === 0) {
      callbacks.onError('no_speech');
      callbacks.onEnd();
      return;
    }

    const mimeType = this.mediaRecorder?.mimeType || 'audio/webm';
    const audioBlob = new Blob(this.audioChunks, { type: mimeType });
    if (audioBlob.size < AUDIO_MIN_BYTES) {
      callbacks.onError('no_speech');
      callbacks.onEnd();
      return;
    }

    callbacks.onTranscribing?.();

    try {
      const base64 = await blobToBase64(audioBlob);
      const res = await fetch('/api/transcribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          audioBase64: base64,
          mimeType,
          lang: this.lang,
        }),
      });

      if (!res.ok) {
        callbacks.onError(res.status === 501 ? 'unsupported' : 'network');
        callbacks.onEnd();
        return;
      }

      const data = (await res.json()) as { ok?: boolean; transcript?: string };
      const transcript = (data.transcript ?? '').trim();
      if (!transcript) {
        callbacks.onError('no_speech');
        callbacks.onEnd();
        return;
      }

      callbacks.onFinal(transcript);
      callbacks.onEnd();
    } catch {
      callbacks.onError('network');
      callbacks.onEnd();
    }
  }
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
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort?: () => void;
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
    if (this.recognition) {
      try {
        if (typeof this.recognition.abort === 'function') {
          this.recognition.abort();
        } else {
          this.recognition.stop();
        }
      } catch {
        // Ignore abort errors on previous instance
      }
      this.recognition = null;
    }
    this.active = true;
    this.finalText = '';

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
    instance.continuous = true;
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

export class SmartSpeechProvider implements SpeechInputProvider {
  private serverProvider = new ServerWhisperProvider();
  private webSpeechProvider = new WebSpeechProvider();
  private preferServer = false;

  constructor(preferServer = false) {
    this.preferServer = preferServer;
  }

  setPreferServer(preferServer: boolean): void {
    this.preferServer = preferServer;
  }

  isSupported(): boolean {
    if (this.preferServer) {
      return this.serverProvider.isSupported() || this.webSpeechProvider.isSupported();
    }
    return this.webSpeechProvider.isSupported() || this.serverProvider.isSupported();
  }

  start(lang: SpeechLang, callbacks: SpeechCallbacks): void {
    if (this.preferServer && this.serverProvider.isSupported()) {
      this.serverProvider.start(lang, callbacks);
    } else if (this.webSpeechProvider.isSupported()) {
      this.webSpeechProvider.start(lang, callbacks);
    } else if (this.serverProvider.isSupported()) {
      this.serverProvider.start(lang, callbacks);
    } else {
      callbacks.onError('unsupported');
      callbacks.onEnd();
    }
  }

  stop(): void {
    this.serverProvider.stop();
    this.webSpeechProvider.stop();
  }
}
