![SunoASHA Banner](./docs/readme-banner.svg)

After a home visit, an ASHA worker speaks one update in Hindi, Hinglish, or English. SunoASHA extracts structured visit details, asks for missing fields by voice, reads back the record for confirmation, flags implausible values without blocking, and produces three ready-to-use outputs alongside official NHM follow-up schedules.

> **Privacy & Clinical Safety:** Gives no medical advice—only restates the worker's words and official NHM/MoHFW schedules. **Zero data is saved**; all session state stays strictly in memory.

<p align="center">
  <a href="./out/sunoasha-launch-reel.mp4" title="Watch the 32s 1080p 60fps Launch Reel with audio">
    <img src="./docs/launch-reel.gif" alt="SunoASHA 32s Product Launch Reel" width="320" />
  </a>
  <br />
  <sub>
    <a href="./out/sunoasha-launch-reel.mp4">▶ Watch 32s Launch Reel (1080×1920 @ 60fps with audio)</a>
  </sub>
</p>

## Quickstart

Run locally with a single command (zero API keys required):

```bash
docker compose up --build
# Open http://localhost:8080
```

For local development and verification:

- `npm install` — Install dependencies
- `npm run dev` — Run Vite client (`http://localhost:5173`) proxied to the Express server (`http://localhost:8080`)
- `npm test` — Run Vitest unit tests (`parseHindi`, `checks`, `followups`, `i18n`, `dates`, `tts`)
- `npm run lint` — Run strict ESLint and Prettier formatting checks
- `npm run build` — Type-check client and server and build `dist/` and `dist-server/`
- `npm start` — Serve the production build and `/api/*` endpoints from Node

## Core Workflow

| Step | Worker Experience | System Behavior |
| --- | --- | --- |
| 1. **Speak or Dictate** | One-tap Hindi, Hinglish, or English voice capture, keyboard dictation (Gboard / Wispr Flow), or one-tap demo scenarios. | Captures microphone audio or text input behind the `SpeechInputProvider` adapter without blocking typing fallback. |
| 2. **Guided Gap-Check & Read-Back** | Voice prompts for missing details, non-blocking plausibility warnings (`Please double-check`), and Hindi read-back (`speechSynthesis`). | Validates extracted JSON via Zod, asks one missing field at a time, and flags out-of-range numbers without locking saving. |
| 3. **Three Outputs + Follow-Up Plan** | One-tap copy or share for **App Entry**, **Register Line**, and **WhatsApp Supervisor Message**, plus upcoming visit dates. | Computes HBNC, HBYC, and immunization milestones purely in memory from MoHFW/NHM rules (`src/domain/asha`). |

## Keyless Basic Mode vs. Optional AI Enhancement

`GEMINI_API_KEY` and `GROQ_API_KEY` are optional. SunoASHA starts and finishes the full recording flow without external credentials.

| Mode | Configuration | Behavior |
| --- | --- | --- |
| **Basic Mode (Default)** | No API key configured | Shows `Key not set` (`बेसिक मोड`) in the header; deterministic rules parser (`src/lib/parseHindi.ts`), browser Web Speech API, Hindi TTS read-back, input checks, all 3 outputs, and NHM schedules run locally (`POST /api/extract` and `POST /api/transcribe` return `501 {"error":"key_not_set"}` and fall back cleanly). |
| **AI-Enhanced Mode** | `GEMINI_API_KEY` (or `GROQ_API_KEY`) set | Enables Zod-validated LLM semantic extraction via `gemini-2.5-flash` (or open-weight Groq models configured via env) for natural, multi-sentence speech, plus server-side audio transcription when `GROQ_API_KEY` is provided. |

## Field Context

- **Digital duplication:** A 2025 study in Muzaffarpur, Bihar (81 participants; fieldwork June–December 2023) documented digital fatigue and duplicate reporting across WhatsApp groups and government portals.
- **Late-night paperwork:** A New Lines investigation described an ASHA working until midnight to complete online and paper records across roughly seven apps, spreadsheets, WhatsApp threads, and physical registers.
- **Pay linked to records:** Under NHM incentive guidelines, six newborn home visits (days 3, 7, 14, 21, 28, 42) pay Rs 250, and five child home visits (months 3, 6, 9, 12, 15) pay Rs 50 per visit.
- **Workforce scale:** Bihar alone had 94,976 ASHAs recorded in NHM-MIS (September 2023).

## Architecture & Design Principles

- **Single-Container Stateless Stack:** A lightweight Express server (`server/index.ts`) serves both the Workbox Vite PWA (`dist/`) and stateless `/api/*` routes with hardened headers (`X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`, `Permissions-Policy: microphone=(self)`) and zero transcript logging.
- **Built for Entry-Level Android:** Production main JS bundle stays compact (~`101 KB` gzip), paired with self-hosted Fontsource fonts and offline Workbox precaching for 2–4 GB RAM handsets on weak connectivity.
- **Sunlight-Legible Civic UI:** Warm Khadi (`#F7F6F2`) paper canvas, `#FFFFFF` hairline-bordered cards (`#E2E0D8`), Deep Civic Forest Teal (`#0F4C45`) primary controls, Muted Terracotta (`#C85A32`) active-recording accent, custom arch-and-wave vector emblem ([logo.svg](./public/logo.svg)), and `Noto Sans Devanagari` + `Plus Jakarta Sans` typography with `48px` minimum touch targets.

## Environment Variables

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `GEMINI_API_KEY` | No | `""` | Optional Google Gemini API key for LLM-enhanced extraction |
| `GEMINI_MODEL` | No | `gemini-2.5-flash` | Gemini model ID used by `/api/extract` |
| `ALLOWED_ORIGIN` | No | Same-origin `Host` | Optional explicit origin allowlist for `POST /api/extract` |
| `PORT` | No | `8080` | HTTP port for the Express server |

Optional Groq speech/extraction variables (`GROQ_API_KEY`, `GROQ_EXTRACT_MODEL`, `GROQ_WHISPER_MODEL`) and custom endpoint/prompt overrides are documented in [.env.example](./.env.example).

## Known Limitations, Roadmap & Official Sources

### Known Limitations (v1)

- Speech recognition accuracy drops on strong regional dialects; review and read-back confirmation remain mandatory before generating records.
- Live voice recognition requires internet connectivity; offline mode supports typing, keyboard dictation, demo scenarios, and the deterministic Hindi/Hinglish/English parser.
- Session records remain strictly in memory (`React context + useReducer`) and clear when closed.
- Outputs are formatted for one-tap copy and WhatsApp sharing rather than automated submission into government portals.
- Field testing with real ASHAs is planned next via a 1-week pilot tracking time diaries before/after, duplicate entries per visit, and weekly corrections.
- Schedules vary slightly by state; always follow local NHM/block guidance.

### Roadmap

- Encrypted on-device storage with explicit worker consent.
- On-device speech recognition behind the existing `SpeechInputProvider` interface (Bhashini, Sarvam, or local Whisper).
- Additional regional languages and swappable frontline domain packs (such as Anganwadi workers) inside `src/domain/`.

### Official Sources

- [MoHFW National Immunization Schedule](https://www.mohfw.gov.in/sites/default/files/National%20Immunization%20Schedule.pdf)
- [NHM ASHA Incentives Document](https://www.nhm.gov.in/New-Update-2025-26/ASHA-incentive/ASHA%20Incentives.pdf)
