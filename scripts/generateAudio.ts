import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import {
  CLICK_SCENE1_FRAME,
  CLICK_SCENE4_FRAME,
  CLICK_SCENE5_FRAME,
  COUNTER_END_FRAME,
  COUNTER_START_FRAME,
  REEL_FPS,
  REEL_TOTAL_FRAMES,
  SCENE2_START,
  SCENE3_START,
  SCENE4_START,
  SCENE5_START,
  SCENE6_LOCKUP_FRAME,
  SCENE6_START,
  VERIFY_CHIME_FRAME,
} from '../video/constants.js';

const SAMPLE_RATE = 44100;
const DURATION_SEC = REEL_TOTAL_FRAMES / REEL_FPS; // 32.000 s
const NUM_SAMPLES = Math.round(SAMPLE_RATE * DURATION_SEC);
const BPM = 118;
const BEAT_SEC = 60 / BPM;
const SIXTEENTH_SEC = BEAT_SEC / 4;

interface ChordDef {
  bassHz: number;
  notes: readonly number[];
}

// Cmaj9 -> Am7 -> Fmaj7 -> G6
const PROGRESSION: readonly ChordDef[] = [
  { bassHz: 65.41, notes: [261.63, 329.63, 392.0, 493.88, 587.33] },
  { bassHz: 55.0, notes: [220.0, 329.63, 392.0, 523.25, 659.25] },
  { bassHz: 87.31, notes: [174.61, 261.63, 329.63, 440.0, 523.25] },
  { bassHz: 98.0, notes: [196.0, 293.66, 329.63, 493.88, 587.33] },
];

// Seeded deterministic PRNG for clean repeatable hi-hats and air whooshes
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

function mixKick(left: Float32Array, right: Float32Array, startTime: number, gain: number): void {
  const startIdx = Math.floor(startTime * SAMPLE_RATE);
  const durSamples = Math.floor(0.24 * SAMPLE_RATE);
  let phase = 0;

  for (let i = 0; i < durSamples; i++) {
    const t = i / SAMPLE_RATE;
    const freq = 44 + 86 * Math.exp(-t / 0.028);
    phase += (2 * Math.PI * freq) / SAMPLE_RATE;
    const attack = Math.min(1, t / 0.0025);
    const bodyEnv = Math.exp(-t / 0.075);
    const click = Math.sin(2 * Math.PI * 240 * t) * Math.exp(-t / 0.006) * 0.28;
    const sample = Math.tanh((Math.sin(phase) * bodyEnv + click) * 1.15) * attack * gain;
    addStereoSample(left, right, startIdx + i, sample, 0);
  }
}

function mixSnapRim(
  left: Float32Array,
  right: Float32Array,
  startTime: number,
  gain: number,
  rng: () => number,
): void {
  const startIdx = Math.floor(startTime * SAMPLE_RATE);
  const durSamples = Math.floor(0.08 * SAMPLE_RATE);
  let prevNoise = 0;
  let hpNoise = 0;

  for (let i = 0; i < durSamples; i++) {
    const t = i / SAMPLE_RATE;
    const white = rng();
    // Simple high-pass character for crisp snap tail
    hpNoise = 0.72 * (hpNoise + white - prevNoise);
    prevNoise = white;

    const rimBody =
      (Math.sin(2 * Math.PI * 820 * t) * 0.65 + Math.sin(2 * Math.PI * 1640 * t) * 0.35) *
      Math.exp(-t / 0.014);
    const tail = hpNoise * Math.exp(-t / 0.024) * 0.45;
    const attack = Math.min(1, t / 0.001);
    const sample = (rimBody + tail) * attack * gain;
    addStereoSample(left, right, startIdx + i, sample, 0.08);
  }
}

function mixHiHat(
  left: Float32Array,
  right: Float32Array,
  startTime: number,
  gain: number,
  pan: number,
  rng: () => number,
): void {
  const startIdx = Math.floor(startTime * SAMPLE_RATE);
  const durSamples = Math.floor(0.045 * SAMPLE_RATE);
  let prev = 0;

  for (let i = 0; i < durSamples; i++) {
    const t = i / SAMPLE_RATE;
    const white = rng();
    const diff = white - prev;
    prev = white;
    const env = Math.exp(-t / 0.011) * Math.min(1, t / 0.001);
    addStereoSample(left, right, startIdx + i, diff * env * gain, pan);
  }
}

function mixMarimbaPluck(
  left: Float32Array,
  right: Float32Array,
  startTime: number,
  freq: number,
  gain: number,
  pan: number,
  decaySec = 0.24,
): void {
  const startIdx = Math.floor(startTime * SAMPLE_RATE);
  const durSamples = Math.floor((decaySec * 4 + 0.05) * SAMPLE_RATE);

  for (let i = 0; i < durSamples; i++) {
    const t = i / SAMPLE_RATE;
    const attack = Math.min(1, t / 0.003);
    const fundamental = Math.sin(2 * Math.PI * freq * t) * Math.exp(-t / decaySec);
    // Marimba bar 4th harmonic transient + subtle 2nd harmonic warmth
    const barStrike = Math.sin(2 * Math.PI * (freq * 4) * t) * Math.exp(-t / 0.018) * 0.14;
    const warmth = Math.sin(2 * Math.PI * (freq * 2) * t) * Math.exp(-t / (decaySec * 0.45)) * 0.16;
    const sample = (fundamental + warmth + barStrike) * attack * gain;
    addStereoSample(left, right, startIdx + i, sample, pan);
  }
}

function mixBassNote(
  left: Float32Array,
  right: Float32Array,
  startTime: number,
  freq: number,
  durSec: number,
  gain: number,
): void {
  const startIdx = Math.floor(startTime * SAMPLE_RATE);
  const durSamples = Math.floor(durSec * SAMPLE_RATE);

  for (let i = 0; i < durSamples; i++) {
    const t = i / SAMPLE_RATE;
    const attack = Math.min(1, t / 0.008);
    const release = i > durSamples - 800 ? (durSamples - i) / 800 : 1;
    const env = Math.exp(-t / 0.42) * attack * release;
    const wave =
      Math.sin(2 * Math.PI * freq * t) * 0.8 + Math.sin(2 * Math.PI * freq * 2 * t) * 0.2;
    addStereoSample(left, right, startIdx + i, wave * env * gain, 0);
  }
}

function mixWhoosh(
  left: Float32Array,
  right: Float32Array,
  centerTime: number,
  durSec: number,
  gain: number,
  rng: () => number,
): void {
  const half = durSec * 0.5;
  const startIdx = Math.floor((centerTime - half) * SAMPLE_RATE);
  const totalSamples = Math.floor(durSec * SAMPLE_RATE);
  let lp = 0;
  let lp2 = 0;

  for (let i = 0; i < totalSamples; i++) {
    const progress = i / totalSamples;
    const bell = Math.sin(Math.PI * progress);
    const env = bell * bell;
    const cutoffHz = 220 + 1300 * bell;
    const alpha = Math.min(0.65, (2 * Math.PI * cutoffHz) / SAMPLE_RATE);
    const noise = rng();
    lp += alpha * (noise - lp);
    lp2 += alpha * (lp - lp2);
    const pan = (progress - 0.5) * 0.7;
    addStereoSample(left, right, startIdx + i, lp2 * env * gain, pan);
  }
}

function mixTapClick(
  left: Float32Array,
  right: Float32Array,
  timeSec: number,
  gain: number,
): void {
  const startIdx = Math.floor(timeSec * SAMPLE_RATE);
  const durSamples = Math.floor(0.03 * SAMPLE_RATE);
  let phase = 0;

  for (let i = 0; i < durSamples; i++) {
    const t = i / SAMPLE_RATE;
    const freq = 460 + 950 * Math.exp(-t / 0.003);
    phase += (2 * Math.PI * freq) / SAMPLE_RATE;
    const env = Math.exp(-t / 0.0055);
    addStereoSample(left, right, startIdx + i, Math.sin(phase) * env * gain, 0);
  }
}

function mixChimeCascade(
  left: Float32Array,
  right: Float32Array,
  timeSec: number,
  gain: number,
): void {
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((hz, idx) => {
    mixMarimbaPluck(left, right, timeSec + idx * 0.045, hz, gain, -0.25 + idx * 0.16, 0.55);
  });
}

function mixResolveChord(
  left: Float32Array,
  right: Float32Array,
  timeSec: number,
  gain: number,
): void {
  const startIdx = Math.floor(timeSec * SAMPLE_RATE);
  const durSec = Math.max(1.2, DURATION_SEC - timeSec - 0.08);
  const totalSamples = Math.floor(durSec * SAMPLE_RATE);
  const freqs = [130.81, 261.63, 329.63, 392.0, 493.88, 587.33];

  freqs.forEach((hz, idx) => {
    const pan = -0.35 + (idx / (freqs.length - 1)) * 0.7;
    for (let i = 0; i < totalSamples; i++) {
      const t = i / SAMPLE_RATE;
      const attack = Math.min(1, t / 0.05);
      const decay = Math.exp(-t / 1.15);
      const endFade = i > totalSamples - 4000 ? (totalSamples - i) / 4000 : 1;
      const sample =
        (Math.sin(2 * Math.PI * hz * t) * 0.8 + Math.sin(2 * Math.PI * hz * 2 * t) * 0.12) *
        attack *
        decay *
        endFade *
        (gain / freqs.length);
      addStereoSample(left, right, startIdx + i, sample, pan);
    }
  });

  // Gentle harmonic shimmer bell on resolve
  mixMarimbaPluck(left, right, timeSec, 587.33, gain * 0.35, -0.2, 0.75);
  mixMarimbaPluck(left, right, timeSec + 0.06, 783.99, gain * 0.3, 0.2, 0.85);
}

function encodeStereoWav(left: Float32Array, right: Float32Array): Buffer {
  const numChannels = 2;
  const bitsPerSample = 16;
  const blockAlign = (numChannels * bitsPerSample) / 8;
  const byteRate = SAMPLE_RATE * blockAlign;
  const dataSize = left.length * blockAlign;
  const buffer = Buffer.alloc(44 + dataSize);

  buffer.write('RIFF', 0);
  buffer.writeUInt32LE(36 + dataSize, 4);
  buffer.write('WAVE', 8);
  buffer.write('fmt ', 12);
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20);
  buffer.writeUInt16LE(numChannels, 22);
  buffer.writeUInt32LE(SAMPLE_RATE, 24);
  buffer.writeUInt32LE(byteRate, 28);
  buffer.writeUInt16LE(blockAlign, 32);
  buffer.writeUInt16LE(bitsPerSample, 34);
  buffer.write('data', 36);
  buffer.writeUInt32LE(dataSize, 40);

  let offset = 44;
  for (let i = 0; i < left.length; i++) {
    const l = Math.max(-1, Math.min(1, left[i] ?? 0));
    const r = Math.max(-1, Math.min(1, right[i] ?? 0));
    buffer.writeInt16LE(Math.round(l * 32767), offset);
    buffer.writeInt16LE(Math.round(r * 32767), offset + 2);
    offset += 4;
  }
  return buffer;
}

function generateLaunchAudio(): void {
  const left = new Float32Array(NUM_SAMPLES);
  const right = new Float32Array(NUM_SAMPLES);
  const rng = createRng(20261129);
  const grooveEndSec = SCENE6_LOCKUP_FRAME / REEL_FPS;

  // 1. 118 BPM Percussive Groove + Marimba/Kalimba Pentatonic Progression
  const totalBeats = Math.floor(grooveEndSec / BEAT_SEC);
  for (let beat = 0; beat <= totalBeats; beat++) {
    const beatTime = beat * BEAT_SEC;
    const barIdx = Math.floor(beat / 4) % PROGRESSION.length;
    const chord = PROGRESSION[barIdx] ?? PROGRESSION[0];
    const beatInBar = beat % 4;

    if (!chord) continue;

    // Fade groove down gently just before final logo lockup
    const grooveScale = beatTime > SCENE6_START / REEL_FPS ? 0.65 : 1.0;

    // Warm kick on beats 1 & 3 (plus subtle upbeat syncopation on bar 4)
    if (beatInBar === 0 || beatInBar === 2) {
      mixKick(left, right, beatTime, 0.56 * grooveScale);
    }

    // Crisp snap/rimshot on beats 2 & 4
    if (beatInBar === 1 || beatInBar === 3) {
      mixSnapRim(left, right, beatTime, 0.38 * grooveScale, rng);
    }

    // Subtle 8th & 16th hi-hat pocket
    mixHiHat(left, right, beatTime + SIXTEENTH_SEC * 2, 0.1 * grooveScale, -0.18, rng);
    if (beatInBar % 2 === 1) {
      mixHiHat(left, right, beatTime + SIXTEENTH_SEC * 3, 0.06 * grooveScale, 0.18, rng);
    }

    // Warm bass root on beat 1 and beat 3
    if (beatInBar === 0) {
      mixBassNote(left, right, beatTime, chord.bassHz, BEAT_SEC * 1.9, 0.28 * grooveScale);
    } else if (beatInBar === 2) {
      mixBassNote(left, right, beatTime, chord.bassHz, BEAT_SEC * 1.5, 0.22 * grooveScale);
    }

    // Kalimba/marimba plucks forming a warm modern ostinato
    const n0 = chord.notes[0] ?? 261.63;
    const n1 = chord.notes[1] ?? 329.63;
    const n2 = chord.notes[2] ?? 392.0;
    const n3 = chord.notes[3] ?? 493.88;
    const n4 = chord.notes[4] ?? 587.33;

    if (beatInBar === 0) {
      mixMarimbaPluck(left, right, beatTime, n0, 0.2 * grooveScale, -0.22);
      mixMarimbaPluck(left, right, beatTime + SIXTEENTH_SEC * 1.5, n2, 0.15 * grooveScale, 0.18);
      mixMarimbaPluck(left, right, beatTime + SIXTEENTH_SEC * 3, n3, 0.16 * grooveScale, -0.1);
    } else if (beatInBar === 1) {
      mixMarimbaPluck(left, right, beatTime + SIXTEENTH_SEC * 2, n1, 0.17 * grooveScale, 0.25);
    } else if (beatInBar === 2) {
      mixMarimbaPluck(left, right, beatTime, n4, 0.18 * grooveScale, 0.12);
      mixMarimbaPluck(left, right, beatTime + SIXTEENTH_SEC * 2, n2, 0.14 * grooveScale, -0.2);
    } else {
      mixMarimbaPluck(left, right, beatTime + SIXTEENTH_SEC * 2, n3, 0.15 * grooveScale, 0.15);
    }
  }

  // 2. Frame-accurate transition whooshes
  mixWhoosh(left, right, SCENE2_START / REEL_FPS, 0.34, 0.26, rng);
  mixWhoosh(left, right, SCENE3_START / REEL_FPS, 0.36, 0.28, rng);
  mixWhoosh(left, right, SCENE4_START / REEL_FPS, 0.3, 0.22, rng);
  mixWhoosh(left, right, SCENE5_START / REEL_FPS, 0.28, 0.2, rng);
  mixWhoosh(left, right, SCENE6_START / REEL_FPS, 0.3, 0.22, rng);

  // 3. Subtle fast ascending counter ticks during Scene 3 extraction fill
  const tickCount = 12;
  for (let k = 0; k < tickCount; k++) {
    const f = COUNTER_START_FRAME + ((COUNTER_END_FRAME - COUNTER_START_FRAME) * k) / tickCount;
    const hz = 520 + k * 42;
    mixMarimbaPluck(left, right, f / REEL_FPS, hz, 0.08, -0.1 + (k % 2) * 0.2, 0.06);
  }

  // 4. Crisp mechanical cursor clicks (Scenes 1, 4, 5)
  mixTapClick(left, right, CLICK_SCENE1_FRAME / REEL_FPS, 0.42);
  mixTapClick(left, right, CLICK_SCENE4_FRAME / REEL_FPS, 0.42);
  mixTapClick(left, right, CLICK_SCENE5_FRAME / REEL_FPS, 0.45);

  // 5. Verified chime at Frame 810 & Warm Resolve Chord at Frame 1770
  mixChimeCascade(left, right, VERIFY_CHIME_FRAME / REEL_FPS, 0.28);
  mixResolveChord(left, right, SCENE6_LOCKUP_FRAME / REEL_FPS, 0.52);

  // 6. Soft-knee saturation & clean -1 dBFS normalization (zero clipping)
  let peak = 0.001;
  for (let i = 0; i < NUM_SAMPLES; i++) {
    const ls = Math.tanh((left[i] ?? 0) * 1.45);
    const rs = Math.tanh((right[i] ?? 0) * 1.45);
    left[i] = ls;
    right[i] = rs;
    const abs = Math.max(Math.abs(ls), Math.abs(rs));
    if (abs > peak) peak = abs;
  }
  const masterScale = 0.89 / peak;
  const fadeOutSamples = Math.floor(0.08 * SAMPLE_RATE);

  for (let i = 0; i < NUM_SAMPLES; i++) {
    const endEnvelope =
      i >= NUM_SAMPLES - fadeOutSamples ? (NUM_SAMPLES - i) / fadeOutSamples : 1;
    left[i] = (left[i] ?? 0) * masterScale * endEnvelope;
    right[i] = (right[i] ?? 0) * masterScale * endEnvelope;
  }

  const outDir = path.resolve(process.cwd(), 'public');
  mkdirSync(outDir, { recursive: true });
  const outPath = path.join(outDir, 'launch-audio.wav');
  writeFileSync(outPath, encodeStereoWav(left, right));
  console.log(`Generated ${outPath} (${DURATION_SEC.toFixed(2)}s stereo @ ${SAMPLE_RATE}Hz)`);
}

generateLaunchAudio();
