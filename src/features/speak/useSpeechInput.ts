import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  SmartSpeechProvider,
  type SpeechErrorCode,
  type SpeechInputProvider,
  type SpeechLang,
} from './speechAdapter';

interface UseSpeechInputOptions {
  speechLang: SpeechLang;
  onFinalTranscript: (text: string) => void;
  provider?: SpeechInputProvider;
}

export function useSpeechInput({ speechLang, onFinalTranscript, provider }: UseSpeechInputOptions) {
  const speechProvider = useMemo(() => provider ?? new SmartSpeechProvider(), [provider]);
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [errorCode, setErrorCode] = useState<SpeechErrorCode | null>(null);
  const finalCallbackRef = useRef(onFinalTranscript);
  const latestInterimRef = useRef('');

  useEffect(() => {
    finalCallbackRef.current = onFinalTranscript;
  }, [onFinalTranscript]);

  useEffect(() => {
    return () => {
      speechProvider.stop();
    };
  }, [speechProvider]);

  const start = useCallback(() => {
    if (!speechProvider.isSupported()) {
      setErrorCode('unsupported');
      return;
    }
    setErrorCode(null);
    setTranscript('');
    latestInterimRef.current = '';
    setIsListening(true);

    let receivedFinal = false;
    speechProvider.start(speechLang, {
      onInterim: (text) => {
        latestInterimRef.current = text;
        setTranscript(text);
      },
      onFinal: (text) => {
        receivedFinal = true;
        setTranscript(text);
        finalCallbackRef.current(text);
      },
      onError: (code) => {
        setErrorCode(code);
        setIsListening(false);
      },
      onEnd: () => {
        setIsListening(false);
        if (!receivedFinal && latestInterimRef.current.trim()) {
          finalCallbackRef.current(latestInterimRef.current.trim());
        }
      },
    });
  }, [speechLang, speechProvider]);

  const stop = useCallback(() => {
    speechProvider.stop();
    setIsListening(false);
  }, [speechProvider]);

  const clearError = useCallback(() => {
    setErrorCode(null);
  }, []);

  return {
    isSupported: speechProvider.isSupported(),
    isListening,
    transcript,
    errorCode,
    start,
    stop,
    clearError,
    setTranscript,
  };
}
