import { SPEECH_SILENCE_MS } from '../../lib/constants';

const SPEECH_THRESHOLD_RMS = 0.014;
const INITIAL_NO_SPEECH_MS = 8500;
const POLL_INTERVAL_MS = 120;

/**
 * Monitors microphone RMS energy to stop recording cleanly after ~2.2s of
 * post-speech silence, or after ~8.5s if no voice activity was detected at all.
 */
export function attachSilenceDetector(stream: MediaStream, onSilence: () => void): () => void {
  if (typeof window === 'undefined' || !('AudioContext' in window)) {
    return () => {};
  }

  let closed = false;
  let audioCtx: AudioContext | null = null;
  let timerId: number | null = null;

  try {
    audioCtx = new AudioContext();
    const source = audioCtx.createMediaStreamSource(stream);
    const analyser = audioCtx.createAnalyser();
    analyser.fftSize = 512;
    source.connect(analyser);

    const buffer = new Float32Array(analyser.fftSize);
    const startedAt = Date.now();
    let hasSpoken = false;
    let lastSpeechAt = startedAt;

    timerId = window.setInterval(() => {
      if (closed) return;
      analyser.getFloatTimeDomainData(buffer);
      let sumSquares = 0;
      for (const sample of buffer) {
        sumSquares += sample * sample;
      }
      const rms = Math.sqrt(sumSquares / buffer.length);
      const now = Date.now();

      if (rms >= SPEECH_THRESHOLD_RMS) {
        hasSpoken = true;
        lastSpeechAt = now;
        return;
      }

      if (hasSpoken && now - lastSpeechAt >= SPEECH_SILENCE_MS) {
        cleanup();
        onSilence();
      } else if (!hasSpoken && now - startedAt >= INITIAL_NO_SPEECH_MS) {
        cleanup();
        onSilence();
      }
    }, POLL_INTERVAL_MS);
  } catch {
    return () => {};
  }

  function cleanup(): void {
    if (closed) return;
    closed = true;
    if (timerId !== null) {
      window.clearInterval(timerId);
      timerId = null;
    }
    if (audioCtx) {
      void audioCtx.close().catch(() => undefined);
      audioCtx = null;
    }
  }

  return cleanup;
}
