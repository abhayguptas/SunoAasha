import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  SmartSpeechProvider,
  type SpeechErrorCode,
  type SpeechInputProvider,
  type SpeechLang,
} from './speechAdapter';

interface UseSpeechInputOptions {
  speechLang: SpeechLang;
  preferServerStt?: boolean;
  onFinalTranscript: (text: string) => void;
  provider?: SpeechInputProvider;
}

export function useSpeechInput({
  speechLang,
  preferServerStt = false,
  onFinalTranscript,
  provider,
}: UseSpeechInputOptions) {
  const speechProvider = useMemo(() => provider ?? new SmartSpeechProvider(), [provider]);

  useEffect(() => {
    if (!provider && speechProvider instanceof SmartSpeechProvider) {
      speechProvider.setPreferServer(preferServerStt);
    }
  }, [preferServerStt, provider, speechProvider]);
  const [isListening, setIsListening] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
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
    setIsTranscribing(false);
    latestInterimRef.current = '';
    setIsListening(true);

    let receivedFinal = false;
    let hadError = false;
    speechProvider.start(speechLang, {
      onInterim: (text) => {
        latestInterimRef.current = text;
        setTranscript(text);
      },
      onTranscribing: () => {
        setIsListening(false);
        setIsTranscribing(true);
      },
      onFinal: (text) => {
        receivedFinal = true;
        setIsTranscribing(false);
        setTranscript(text);
        finalCallbackRef.current(text);
      },
      onError: (code) => {
        hadError = true;
        setErrorCode(code);
        setIsListening(false);
        setIsTranscribing(false);
      },
      onEnd: () => {
        setIsListening(false);
        setIsTranscribing(false);
        if (!receivedFinal && !hadError && latestInterimRef.current.trim()) {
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
    isTranscribing,
    transcript,
    errorCode,
    start,
    stop,
    clearError,
    setTranscript,
  };
}
