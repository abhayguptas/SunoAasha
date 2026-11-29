export const APP_VERSION = '1.0.0';
export const DEFAULT_LANG = 'hi' as const;

export const MAX_TRANSCRIPT_CHARS = 1200;
export const EXTRACT_TIMEOUT_MS = 8000;
export const TRANSCRIBE_TIMEOUT_MS = 20000;
export const HEALTH_TIMEOUT_MS = 2500;
export const SPEECH_SILENCE_MS = 2200;
export const SPEECH_MAX_DURATION_MS = 60000;
export const SPEECH_CHUNK_TIMESLICE_MS = 250;
export const AUDIO_MIN_BYTES = 800;
export const SILENCE_THRESHOLD_RMS = 0.014;
export const INITIAL_NO_SPEECH_MS = 8500;
export const SILENCE_POLL_INTERVAL_MS = 120;
export const TOAST_DURATION_MS = 2800;
export const TTS_VOICE_LOAD_TIMEOUT_MS = 350;
export const TTS_CANCEL_SETTLE_MS = 40;
export const TTS_SPEECH_RATE = 0.95;
export const LLM_TEMPERATURE = 0;

export const UPSTREAM_USER_AGENT = 'Mozilla/5.0 (compatible; SunoASHA/1.0)';

export const RATE_LIMIT_WINDOW_MS = 60000;
export const RATE_LIMIT_MAX_REQUESTS = 30;
export const DEFAULT_SERVER_PORT = 8080;

export const MIN_WEIGHT_KG = 0.5;
export const MAX_WEIGHT_KG = 25;
export const MAX_CHILD_AGE_YEARS = 5;

export const OVERDUE_LOOKBACK_DAYS = 180;
export const THIS_WEEK_DAYS = 7;
export const UPCOMING_PREVIEW_LIMIT = 3;

export const HBNC_INSTITUTIONAL_DAYS = [3, 7, 14, 21, 28, 42] as const;
export const HBNC_HOME_DAYS = [1, 3, 7, 14, 21, 28, 42] as const;
export const HBYC_MONTHS = [3, 6, 9, 12, 15] as const;

export const NEWBORN_MAX_DAYS = 42;
export const DAYS_PER_WEEK = 7;
export const MS_PER_SECOND = 1000;
