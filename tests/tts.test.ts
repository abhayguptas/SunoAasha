import { afterEach, describe, expect, it, vi } from 'vitest';
import { speakText, stopSpeaking } from '../src/lib/tts';

describe('tts playback cancellation', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('cancels stale StrictMode-style async speak calls so prompt speaks only once', async () => {
    const speak = vi.fn();
    const cancel = vi.fn();
    const getVoices = vi.fn(() => [{ lang: 'hi-IN', name: 'Lekha' }]);

    vi.stubGlobal('window', {
      speechSynthesis: {
        speak,
        cancel,
        getVoices,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        speaking: false,
        pending: false,
      },
      setTimeout: globalThis.setTimeout.bind(globalThis),
      clearTimeout: globalThis.clearTimeout.bind(globalThis),
    });

    vi.stubGlobal(
      'SpeechSynthesisUtterance',
      class MockUtterance {
        text: string;
        lang = '';
        voice: unknown = null;
        rate = 1;
        constructor(text: string) {
          this.text = text;
        }
      },
    );

    const first = speakText('विज़िट की तारीख़ बताइए', 'hi');
    stopSpeaking();
    const second = speakText('विज़िट की तारीख़ बताइए', 'hi');

    const [res1, res2] = await Promise.all([first, second]);

    expect(res1.spoken).toBe(false);
    expect(res2.spoken).toBe(true);
    expect(speak).toHaveBeenCalledTimes(1);
  });
});
