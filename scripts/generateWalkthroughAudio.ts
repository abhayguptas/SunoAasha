import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import {
  WT_FPS,
  WT_S2_READBACK_SPEAK_GLOBAL,
  WT_S2_TAP_CONFIRM_GLOBAL,
  WT_S2_TAP_COPY_GLOBAL,
  WT_S2_TAP_MIC_GLOBAL,
  WT_S3_ASK_WEIGHT_GLOBAL,
  WT_S3_FIXED_CHIME_GLOBAL,
  WT_S3_REPLY_18KG_GLOBAL,
  WT_S3_REPLY_28KG_GLOBAL,
  WT_S3_TAP_DEMO1_GLOBAL,
  WT_S3_TAP_FIX_GLOBAL,
  WT_S3_WARN_ALERT_GLOBAL,
  WT_S4_TAP_LANG_GLOBAL,
  WT_S4_TAP_TODAY_GLOBAL,
  WT_S5_LOCKUP_GLOBAL,
  WT_SCENE2_START,
  WT_SCENE3_START,
  WT_SCENE4_START,
  WT_SCENE5_START,
  WT_TOTAL_FRAMES,
} from '../video/walkthrough/constants.js';

const SAMPLE_RATE = 44100;
const DURATION_SEC = WT_TOTAL_FRAMES / WT_FPS; // 115.000 s
const NUM_SAMPLES = Math.round(SAMPLE_RATE * DURATION_SEC);
const BPM = 108;
const BEAT_SEC = 60 / BPM;
const SIXTEENTH_SEC = BEAT_SEC / 4;

// -18 dB linear gain target for ambient marimba/kalimba underscore
const BG_TARGET_PEAK = Math.pow(10, -18 / 20); // ~0.1259

interface ChordDef {
  bassHz: number;
  notes: readonly number[];
}

// Warm calm civic-health palette: Cmaj9 -> Am9 -> Fmaj7 -> G6 -> Dm9 -> Am7 -> Fmaj7 -> G6sus4
const PROGRESSION: readonly ChordDef[] = [
  { bassHz: 65.41, notes: [261.63, 329.63, 392.0, 493.88, 587.33] },
  { bassHz: 55.0, notes: [220.0, 293.66, 329.63, 493.88, 659.25] },
  { bassHz: 87.31, notes: [174.61, 261.63, 329.63, 440.0, 523.25] },
  { bassHz: 98.0, notes: [196.0, 293.66, 329.63, 493.88, 587.33] },
  { bassHz: 73.42, notes: [293.66, 349.23, 440.0, 523.25, 659.25] },
  { bassHz: 55.0, notes: [220.0, 261.63, 329.63, 440.0, 587.33] },
  { bassHz: 87.31, notes: [174.61, 261.63, 349.23, 440.0, 523.25] },
  { bassHz: 98.0, notes: [196.0, 261.63, 293.66, 440.0, 587.33] },
];

interface VoiceClipSpec {
  id: string;
  voice: 'Rishi' | 'Lekha';
  rate: number;
  startSec: number;
  gain: number;
  text: string;
}

const VOICE_CLIPS: readonly VoiceClipSpec[] = [
  {
    id: 's1a',
    voice: 'Rishi',
    rate: 205,
    startSec: 0.45,
    gain: 0.72,
    text: 'In Bihar alone, ninety four thousand Asha workers juggle seven apps every night. One Hindi voice note solves it.',
  },
  {
    id: 's1b',
    voice: 'Rishi',
    rate: 205,
    startSec: 8.15,
    gain: 0.72,
    text: 'Start with docker compose up. No keys needed. Keyless offline P W A, under 130 kilobytes.',
  },
  {
    id: 's2_hi_in',
    voice: 'Lekha',
    rate: 165,
    startSec: (WT_S2_TAP_MIC_GLOBAL + 12) / WT_FPS, // 17.4s
    gain: 0.76,
    text: 'रमेश की बेटी आरुषि, 5 माह, वज़न 6.4 किलो, टीका पूरा',
  },
  {
    id: 's2_hi_rb',
    voice: 'Lekha',
    rate: 165,
    startSec: WT_S2_READBACK_SPEAK_GLOBAL / WT_FPS, // 24.5s
    gain: 0.76,
    text: 'सुना गया: आरुषि, उम्र 5 माह, वज़न 6.4 किलो, टीकाकरण पूर्ण।',
  },
  {
    id: 's2_en',
    voice: 'Rishi',
    rate: 200,
    startSec: (WT_S2_TAP_CONFIRM_GLOBAL + 20) / WT_FPS, // 31.67s
    gain: 0.72,
    text: 'Deterministic Hindi rules extract structured fields, read them back aloud, and create three copy ready outputs with zero duplicate typing.',
  },
  {
    id: 's3_hi_q',
    voice: 'Lekha',
    rate: 170,
    startSec: WT_S3_ASK_WEIGHT_GLOBAL / WT_FPS, // 52.0s
    gain: 0.76,
    text: 'बच्चे का वज़न कितना है?',
  },
  {
    id: 's3_hi_a',
    voice: 'Lekha',
    rate: 175,
    startSec: WT_S3_REPLY_18KG_GLOBAL / WT_FPS, // 56.5s
    gain: 0.76,
    text: '18 किलो',
  },
  {
    id: 's3_en',
    voice: 'Rishi',
    rate: 198,
    startSec: (WT_S3_WARN_ALERT_GLOBAL + 28) / WT_FPS, // 59.43s
    gain: 0.72,
    text: 'Missing details trigger one spoken follow up, while an implausible eighteen kilogram newborn weight shows a non blocking check.',
  },
  {
    id: 's3_hi_fix',
    voice: 'Lekha',
    rate: 170,
    startSec: WT_S3_REPLY_28KG_GLOBAL / WT_FPS, // 68.0s
    gain: 0.76,
    text: '2.8 किलो',
  },
  {
    id: 's4_en1',
    voice: 'Rishi',
    rate: 198,
    startSec: (WT_S4_TAP_TODAY_GLOBAL + 20) / WT_FPS, // 77.17s
    gain: 0.72,
    text: 'In the Today tab, Suno Asha generates N H M home visit milestones and immunization due dates automatically.',
  },
  {
    id: 's4_en2',
    voice: 'Rishi',
    rate: 198,
    startSec: (WT_S4_TAP_LANG_GLOBAL + 18) / WT_FPS, // 89.6s
    gain: 0.72,
    text: 'One tap switches seamlessly to English, running completely offline with strict in memory privacy.',
  },
  {
    id: 's5_en1',
    voice: 'Rishi',
    rate: 198,
    startSec: (WT_SCENE5_START + 22) / WT_FPS, // 100.73s
    gain: 0.72,
    text: 'Stateless by design: voice input, offline first extraction, and zero database persistence.',
  },
  {
    id: 's5_en2',
    voice: 'Rishi',
    rate: 188,
    startSec: (WT_S5_LOCKUP_GLOBAL + 20) / WT_FPS, // 108.67s
    gain: 0.74,
    text: 'Suno Asha. Voice first recordkeeping for India’s Asha workers.',
  },
];

function createRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(1664525, s) + 1013904223) >>> 0;
    return (s / 0x100000000) * 2 - 1;
  };
}

function addStereoSample(
  left: Float32Array,
  right: Float32Array,
  idx: number,
  mono: number,
  pan: number,
): void {
  if (idx < 0 || idx >= left.length) return;
  const clampedPan = Math.max(-1, Math.min(1, pan));
  const lGain = Math.sqrt(0.5 * (1 - clampedPan));
  const rGain = Math.sqrt(0.5 * (1 + clampedPan));
  left[idx] = (left[idx] ?? 0) + mono * lGain;
  right[idx] = (right[idx] ?? 0) + mono * rGain;
}

function mixSoftKick(
  left: Float32Array,
  right: Float32Array,
  startTime: number,
  gain: number,
): void {
  const startIdx = Math.floor(startTime * SAMPLE_RATE);
  const durSamples = Math.floor(0.2 * SAMPLE_RATE);
  let phase = 0;

  for (let i = 0; i < durSamples; i++) {
    const t = i / SAMPLE_RATE;
    const freq = 46 + 68 * Math.exp(-t / 0.032);
    phase += (2 * Math.PI * freq) / SAMPLE_RATE;
    const attack = Math.min(1, t / 0.004);
    const bodyEnv = Math.exp(-t / 0.068);
    const sample = Math.sin(phase) * bodyEnv * attack * gain;
    addStereoSample(left, right, startIdx + i, sample, 0);
  }
}

function mixBrushTick(
  left: Float32Array,
  right: Float32Array,
  startTime: number,
  gain: number,
  rng: () => number,
  pan = 0.14,
): void {
  const startIdx = Math.floor(startTime * SAMPLE_RATE);
  const durSamples = Math.floor(0.035 * SAMPLE_RATE);
  let prev = 0;

  for (let i = 0; i < durSamples; i++) {
    const t = i / SAMPLE_RATE;
    const n = rng();
    const hp = n - prev * 0.92;
    prev = n;
    const env = Math.exp(-t / 0.008) * Math.min(1, t / 0.001);
    addStereoSample(left, right, startIdx + i, hp * env * gain, pan);
  }
}

function mixKalimbaPluck(
  left: Float32Array,
  right: Float32Array,
  startTime: number,
  freq: number,
  gain: number,
  pan: number,
  decaySec = 0.28,
): void {
  const startIdx = Math.floor(startTime * SAMPLE_RATE);
  const durSamples = Math.floor(decaySec * 3.8 * SAMPLE_RATE);

  for (let i = 0; i < durSamples; i++) {
    const t = i / SAMPLE_RATE;
    const attack = Math.min(1, t / 0.0035);
    const body =
      Math.sin(2 * Math.PI * freq * t) * Math.exp(-t / decaySec) +
      Math.sin(2 * Math.PI * freq * 2 * t) * Math.exp(-t / (decaySec * 0.35)) * 0.22 +
      Math.sin(2 * Math.PI * freq * 4 * t) * Math.exp(-t / 0.015) * 0.14;
    addStereoSample(left, right, startIdx + i, body * attack * gain, pan);
  }
}

function mixWarmPad(
  left: Float32Array,
  right: Float32Array,
  startTime: number,
  durationSec: number,
  bassHz: number,
  fifthHz: number,
  gain: number,
): void {
  const startIdx = Math.floor(startTime * SAMPLE_RATE);
  const durSamples = Math.floor(durationSec * SAMPLE_RATE);

  for (let i = 0; i < durSamples; i++) {
    const t = i / SAMPLE_RATE;
    const fadeIn = Math.min(1, t / 0.35);
    const fadeOut = Math.min(1, (durationSec - t) / 0.45);
    const env = fadeIn * fadeOut;
    const lfo = 1 + 0.0012 * Math.sin(2 * Math.PI * 0.45 * t);
    const sub = Math.sin(2 * Math.PI * bassHz * 2 * t * lfo) * 0.65;
    const warmFifth = Math.sin(2 * Math.PI * fifthHz * t) * 0.25;
    addStereoSample(left, right, startIdx + i, (sub + warmFifth) * env * gain, -0.06);
  }
}

function mixWhoosh(
  left: Float32Array,
  right: Float32Array,
  centerTime: number,
  durationSec: number,
  gain: number,
  rng: () => number,
): void {
  const halfSamples = Math.floor((durationSec * 0.5) * SAMPLE_RATE);
  const centerIdx = Math.floor(centerTime * SAMPLE_RATE);
  let low = 0;

  for (let i = -halfSamples; i <= halfSamples; i++) {
    const norm = i / halfSamples;
    const env = Math.cos(norm * Math.PI * 0.5) ** 2;
    const noise = rng();
    low = low * 0.88 + noise * 0.12;
    const sample = low * env * gain;
    addStereoSample(left, right, centerIdx + i, sample, norm * 0.35);
  }
}

function mixTapClick(
  left: Float32Array,
  right: Float32Array,
  startTime: number,
  gain: number,
): void {
  const startIdx = Math.floor(startTime * SAMPLE_RATE);
  const durSamples = Math.floor(0.05 * SAMPLE_RATE);
  let phase = 0;

  for (let i = 0; i < durSamples; i++) {
    const t = i / SAMPLE_RATE;
    const freq = 1050 + 1900 * Math.exp(-t / 0.004);
    phase += (2 * Math.PI * freq) / SAMPLE_RATE;
    const sample = Math.sin(phase) * Math.exp(-t / 0.0085) * gain;
    addStereoSample(left, right, startIdx + i, sample, 0.06);
  }
}

function mixListeningChime(
  left: Float32Array,
  right: Float32Array,
  startTime: number,
  gain: number,
): void {
  mixKalimbaPluck(left, right, startTime, 587.33, gain, -0.08, 0.16);
  mixKalimbaPluck(left, right, startTime + 0.09, 880.0, gain * 1.05, 0.08, 0.24);
}

function mixPlausibilityAlert(
  left: Float32Array,
  right: Float32Array,
  startTime: number,
  gain: number,
): void {
  // Gentle two-note amber/terracotta curiosity interval (not harsh buzzer)
  mixKalimbaPluck(left, right, startTime, 659.25, gain, -0.06, 0.18);
  mixKalimbaPluck(left, right, startTime + 0.14, 523.25, gain * 0.92, 0.06, 0.28);
}

function mixResolveChord(
  left: Float32Array,
  right: Float32Array,
  startTime: number,
  gain: number,
): void {
  const chord = [523.25, 659.25, 783.99, 1046.5];
  for (let i = 0; i < chord.length; i++) {
    const f = chord[i] ?? 523.25;
    mixKalimbaPluck(left, right, startTime + i * 0.055, f, gain * 0.34, -0.18 + i * 0.12, 0.6);
  }
}

function hasMacSay(): boolean {
  if (process.platform !== 'darwin') return false;
  try {
    execFileSync('which', ['say'], { stdio: 'ignore' });
    execFileSync('which', ['afconvert'], { stdio: 'ignore' });
    return true;
  } catch {
    return false;
  }
}

/**
 * Parses a mono/stereo 16-bit LE PCM WAV produced by afconvert by scanning RIFF subchunks.
 */
function decodePcm16WavMono(filePath: string): Float32Array {
  const buf = readFileSync(filePath);
  if (buf.toString('ascii', 0, 4) !== 'RIFF' || buf.toString('ascii', 8, 12) !== 'WAVE') {
    throw new Error(`Invalid WAV container: ${filePath}`);
  }

  let channels = 1;
  let offset = 12;
  let dataStart = -1;
  let dataSize = 0;

  while (offset + 8 <= buf.length) {
    const chunkId = buf.toString('ascii', offset, offset + 4);
    const chunkSize = buf.readUInt32LE(offset + 4);
    const bodyStart = offset + 8;

    if (chunkId === 'fmt ' && chunkSize >= 16) {
      channels = buf.readUInt16LE(bodyStart + 2);
    } else if (chunkId === 'data') {
      dataStart = bodyStart;
      dataSize = Math.min(chunkSize, buf.length - bodyStart);
      break;
    }

    offset = bodyStart + chunkSize + (chunkSize % 2);
  }

  if (dataStart < 0 || dataSize <= 0) {
    throw new Error(`Missing data chunk in WAV: ${filePath}`);
  }

  const frameSize = 2 * Math.max(1, channels);
  const totalFrames = Math.floor(dataSize / frameSize);
  const mono = new Float32Array(totalFrames);

  for (let i = 0; i < totalFrames; i++) {
    let acc = 0;
    for (let ch = 0; ch < channels; ch++) {
      acc += buf.readInt16LE(dataStart + i * frameSize + ch * 2) / 32768;
    }
    mono[i] = acc / channels;
  }
  return mono;
}

function synthesizeVoiceClips(): Array<{
  startSample: number;
  endSample: number;
  samples: Float32Array;
  gain: number;
}> {
  if (!hasMacSay()) {
    console.log('TTS info: macOS `say` / `afconvert` unavailable; rendering music + UI SFX track.');
    return [];
  }

  const cacheDir = path.resolve(process.cwd(), 'node_modules/.cache/wt-vo');
  mkdirSync(cacheDir, { recursive: true });
  const results: Array<{
    startSample: number;
    endSample: number;
    samples: Float32Array;
    gain: number;
  }> = [];

  try {
    for (const clip of VOICE_CLIPS) {
      const aiffPath = path.join(cacheDir, `${clip.id}.aiff`);
      const wavPath = path.join(cacheDir, `${clip.id}.wav`);
      execFileSync('say', ['-v', clip.voice, '-r', String(clip.rate), '-o', aiffPath, clip.text], {
        stdio: 'ignore',
      });
      execFileSync('afconvert', ['-f', 'WAVE', '-d', 'LEI16@44100', '-c', '1', aiffPath, wavPath], {
        stdio: 'ignore',
      });
      const samples = decodePcm16WavMono(wavPath);

      // Gentle 15ms edge taper + normalize peak gently so spoken Hindi/English sit uniformly
      const fadeSamples = Math.floor(0.015 * SAMPLE_RATE);
      let clipPeak = 0.01;
      for (let i = 0; i < samples.length; i++) {
        const abs = Math.abs(samples[i] ?? 0);
        if (abs > clipPeak) clipPeak = abs;
      }
      const norm = 0.9 / clipPeak;
      for (let i = 0; i < samples.length; i++) {
        const taperIn = i < fadeSamples ? i / fadeSamples : 1;
        const taperOut = i > samples.length - fadeSamples ? (samples.length - i) / fadeSamples : 1;
        samples[i] = (samples[i] ?? 0) * norm * taperIn * taperOut;
      }

      const startSample = Math.floor(clip.startSec * SAMPLE_RATE);
      const endSample = Math.min(NUM_SAMPLES - 1, startSample + samples.length);
      results.push({ startSample, endSample, samples, gain: clip.gain });
    }
    console.log(`Synthesized ${results.length} voiceover & Hindi read-back clips via macOS say.`);
  } catch (err) {
    console.warn('TTS fallback: continuing with music + SFX only:', err);
    return [];
  } finally {
    rmSync(cacheDir, { recursive: true, force: true });
  }

  return results;
}

function buildDuckingEnvelope(
  clips: ReadonlyArray<{ startSample: number; endSample: number }>,
): Float32Array {
  const duckTarget = new Float32Array(NUM_SAMPLES);
  duckTarget.fill(1);

  const prePad = Math.floor(0.12 * SAMPLE_RATE);
  const postPad = Math.floor(0.18 * SAMPLE_RATE);

  for (const clip of clips) {
    const s = Math.max(0, clip.startSample - prePad);
    const e = Math.min(NUM_SAMPLES - 1, clip.endSample + postPad);
    for (let i = s; i <= e; i++) {
      duckTarget[i] = 0.48; // duck ~-6.4 dB under voiceover
    }
  }

  // Smooth attack/release one-pole filter
  const smoothed = new Float32Array(NUM_SAMPLES);
  let state = 1;
  const alpha = 1 / (0.08 * SAMPLE_RATE);
  for (let i = 0; i < NUM_SAMPLES; i++) {
    const target = duckTarget[i] ?? 1;
    state += (target - state) * alpha;
    smoothed[i] = state;
  }
  return smoothed;
}

function encodeStereoWav(left: Float32Array, right: Float32Array): Buffer {
  const bytesPerSample = 2;
  const channels = 2;
  const dataSize = NUM_SAMPLES * channels * bytesPerSample;
  const buffer = Buffer.alloc(44 + dataSize);

  buffer.write('RIFF', 0);
  buffer.writeUInt32LE(36 + dataSize, 4);
  buffer.write('WAVE', 8);
  buffer.write('fmt ', 12);
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20);
  buffer.writeUInt16LE(channels, 22);
  buffer.writeUInt32LE(SAMPLE_RATE, 24);
  buffer.writeUInt32LE(SAMPLE_RATE * channels * bytesPerSample, 28);
  buffer.writeUInt16LE(channels * bytesPerSample, 32);
  buffer.writeUInt16LE(16, 34);
  buffer.write('data', 36);
  buffer.writeUInt32LE(dataSize, 40);

  let offset = 44;
  for (let i = 0; i < NUM_SAMPLES; i++) {
    const l = Math.max(-1, Math.min(1, left[i] ?? 0));
    const r = Math.max(-1, Math.min(1, right[i] ?? 0));
    buffer.writeInt16LE(Math.round(l * 32767), offset);
    buffer.writeInt16LE(Math.round(r * 32767), offset + 2);
    offset += 4;
  }
  return buffer;
}

function generateWalkthroughAudio(): void {
  const bgLeft = new Float32Array(NUM_SAMPLES);
  const bgRight = new Float32Array(NUM_SAMPLES);
  const sfxLeft = new Float32Array(NUM_SAMPLES);
  const sfxRight = new Float32Array(NUM_SAMPLES);
  const rng = createRng(91024);

  // 1. Calm, warm 108 BPM marimba/kalimba groove across 115s
  const totalBeats = Math.floor(DURATION_SEC / BEAT_SEC);
  for (let beat = 0; beat < totalBeats; beat++) {
    const beatTime = beat * BEAT_SEC;
    if (beatTime >= DURATION_SEC - 2.0) break;

    const barIndex = Math.floor(beat / 4);
    const beatInBar = beat % 4;
    const phraseFlip = Math.floor(barIndex / 4) % 2;
    const chord = PROGRESSION[barIndex % PROGRESSION.length] ?? PROGRESSION[0];
    if (!chord) continue;

    // Gentle intro ramp & Scene 5 resolution soften
    const fadeInMul = beat < 4 ? (beat + 1) / 4 : 1;
    const grooveScale = (beatTime >= 106.5 ? 0.45 : 1) * fadeInMul;

    if (beatInBar === 0) {
      mixWarmPad(
        bgLeft,
        bgRight,
        beatTime,
        Math.min(BEAT_SEC * 4, DURATION_SEC - beatTime - 0.5),
        chord.bassHz,
        chord.notes[2] ?? 392.0,
        0.16 * grooveScale,
      );
      mixSoftKick(bgLeft, bgRight, beatTime, 0.3 * grooveScale);
    } else if (beatInBar === 2) {
      mixSoftKick(bgLeft, bgRight, beatTime, 0.24 * grooveScale);
    }

    // Light brushed 8th notes
    mixBrushTick(bgLeft, bgRight, beatTime + SIXTEENTH_SEC * 2, 0.1 * grooveScale, rng, -0.18);
    if (beatInBar === 1 || beatInBar === 3) {
      mixBrushTick(bgLeft, bgRight, beatTime, 0.14 * grooveScale, rng, 0.18);
    }

    // Varied marimba/kalimba melodic pattern per 4-bar phrase so 115s stays fresh
    const n0 = chord.notes[0] ?? 261.63;
    const n1 = chord.notes[1] ?? 329.63;
    const n2 = chord.notes[2] ?? 392.0;
    const n3 = chord.notes[3] ?? 493.88;
    const n4 = chord.notes[4] ?? 587.33;

    if (beatInBar === 0) {
      mixKalimbaPluck(bgLeft, bgRight, beatTime, n0, 0.24 * grooveScale, -0.22);
      mixKalimbaPluck(
        bgLeft,
        bgRight,
        beatTime + SIXTEENTH_SEC * 2,
        phraseFlip === 0 ? n2 : n3,
        0.18 * grooveScale,
        0.16,
      );
    } else if (beatInBar === 1) {
      mixKalimbaPluck(bgLeft, bgRight, beatTime + SIXTEENTH_SEC, n1, 0.16 * grooveScale, 0.22);
      mixKalimbaPluck(
        bgLeft,
        bgRight,
        beatTime + SIXTEENTH_SEC * 3,
        n3,
        0.15 * grooveScale,
        -0.14,
      );
    } else if (beatInBar === 2) {
      mixKalimbaPluck(bgLeft, bgRight, beatTime, phraseFlip === 0 ? n4 : n2, 0.2 * grooveScale, 0.1);
      mixKalimbaPluck(bgLeft, bgRight, beatTime + SIXTEENTH_SEC * 2, n2, 0.15 * grooveScale, -0.2);
    } else {
      mixKalimbaPluck(bgLeft, bgRight, beatTime + SIXTEENTH_SEC * 2, n3, 0.16 * grooveScale, 0.15);
    }
  }

  // Scale background music strictly to -18 dB peak
  let bgPeak = 0.001;
  for (let i = 0; i < NUM_SAMPLES; i++) {
    const abs = Math.max(Math.abs(bgLeft[i] ?? 0), Math.abs(bgRight[i] ?? 0));
    if (abs > bgPeak) bgPeak = abs;
  }
  const bgGain = BG_TARGET_PEAK / bgPeak;

  // 2. Frame-accurate UI sound effects & scene transitions
  mixWhoosh(sfxLeft, sfxRight, WT_SCENE2_START / WT_FPS, 0.34, 0.24, rng);
  mixWhoosh(sfxLeft, sfxRight, WT_SCENE3_START / WT_FPS, 0.34, 0.24, rng);
  mixWhoosh(sfxLeft, sfxRight, WT_SCENE4_START / WT_FPS, 0.3, 0.22, rng);
  mixWhoosh(sfxLeft, sfxRight, WT_SCENE5_START / WT_FPS, 0.34, 0.24, rng);

  // Mic start & Sakhi question chime
  mixTapClick(sfxLeft, sfxRight, WT_S2_TAP_MIC_GLOBAL / WT_FPS, 0.34);
  mixListeningChime(sfxLeft, sfxRight, (WT_S2_TAP_MIC_GLOBAL + 2) / WT_FPS, 0.32);

  // Scene 2 Confirm & Copy + resolve chord
  mixTapClick(sfxLeft, sfxRight, WT_S2_TAP_CONFIRM_GLOBAL / WT_FPS, 0.38);
  mixTapClick(sfxLeft, sfxRight, WT_S2_TAP_COPY_GLOBAL / WT_FPS, 0.38);
  mixResolveChord(sfxLeft, sfxRight, (WT_S2_TAP_COPY_GLOBAL + 2) / WT_FPS, 0.34);

  // Scene 3 Demo tap, Sakhi chime, 18 kg plausibility alert, Fix click & resolve chord
  mixTapClick(sfxLeft, sfxRight, WT_S3_TAP_DEMO1_GLOBAL / WT_FPS, 0.38);
  mixListeningChime(sfxLeft, sfxRight, (WT_S3_ASK_WEIGHT_GLOBAL - 10) / WT_FPS, 0.26);
  mixPlausibilityAlert(sfxLeft, sfxRight, WT_S3_WARN_ALERT_GLOBAL / WT_FPS, 0.36);
  mixTapClick(sfxLeft, sfxRight, WT_S3_TAP_FIX_GLOBAL / WT_FPS, 0.38);
  mixResolveChord(sfxLeft, sfxRight, WT_S3_FIXED_CHIME_GLOBAL / WT_FPS, 0.32);

  // Scene 4 Today tab tap & Bilingual flip
  mixTapClick(sfxLeft, sfxRight, WT_S4_TAP_TODAY_GLOBAL / WT_FPS, 0.38);
  mixTapClick(sfxLeft, sfxRight, WT_S4_TAP_LANG_GLOBAL / WT_FPS, 0.38);
  mixListeningChime(sfxLeft, sfxRight, (WT_S4_TAP_LANG_GLOBAL + 2) / WT_FPS, 0.24);

  // Scene 5 Closing lockup resolve chord
  mixResolveChord(sfxLeft, sfxRight, WT_S5_LOCKUP_GLOBAL / WT_FPS, 0.42);

  // 3. Optional macOS TTS Narration / Hindi prompts + ducking envelope
  const voClips = synthesizeVoiceClips();
  const duckEnv = buildDuckingEnvelope(voClips);

  const outLeft = new Float32Array(NUM_SAMPLES);
  const outRight = new Float32Array(NUM_SAMPLES);

  for (let i = 0; i < NUM_SAMPLES; i++) {
    const duck = duckEnv[i] ?? 1;
    outLeft[i] = (bgLeft[i] ?? 0) * bgGain * duck + (sfxLeft[i] ?? 0);
    outRight[i] = (bgRight[i] ?? 0) * bgGain * duck + (sfxRight[i] ?? 0);
  }

  for (const clip of voClips) {
    for (let j = 0; j < clip.samples.length; j++) {
      const idx = clip.startSample + j;
      if (idx >= NUM_SAMPLES) break;
      const sample = (clip.samples[j] ?? 0) * clip.gain;
      outLeft[idx] = (outLeft[idx] ?? 0) + sample;
      outRight[idx] = (outRight[idx] ?? 0) + sample;
    }
  }

  // Smooth fade-out at tail + soft limiter only if sum exceeds 0.94 (preserves -18 dB groove floor)
  const fadeOutSamples = Math.floor(0.25 * SAMPLE_RATE);
  for (let i = 0; i < NUM_SAMPLES; i++) {
    const endEnvelope =
      i >= NUM_SAMPLES - fadeOutSamples ? (NUM_SAMPLES - i) / fadeOutSamples : 1;
    outLeft[i] = Math.tanh((outLeft[i] ?? 0) * endEnvelope);
    outRight[i] = Math.tanh((outRight[i] ?? 0) * endEnvelope);
  }

  const outDir = path.resolve(process.cwd(), 'public');
  mkdirSync(outDir, { recursive: true });
  const outPath = path.join(outDir, 'walkthrough-audio.wav');
  writeFileSync(outPath, encodeStereoWav(outLeft, outRight));
  console.log(`Generated ${outPath} (${DURATION_SEC.toFixed(2)}s stereo @ ${SAMPLE_RATE}Hz)`);
}

generateWalkthroughAudio();
