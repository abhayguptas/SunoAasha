# SunoASHA (सुनो आशा)

Run: `docker compose up --build`, then open `http://localhost:8080`

Voice-first recordkeeping PWA for India's ASHA community health workers. Speak one home-visit update in Hindi, Hinglish, or English; SunoASHA extracts structured fields, asks for missing details by voice, reads back what it heard for confirmation, flags implausible numbers without blocking, and generates three ready-to-use outputs plus official follow-up schedules.

> **This app gives no medical advice.** It restates the worker's own words and shows official NHM/MoHFW schedules only. **No data is saved** — everything lives in memory for the current session.

## What works without API keys

Keyless mode is the default (`Basic mode`). With no `GEMINI_API_KEY` set:

- The app starts immediately on `http://localhost:8080` and displays `"AI enhancement off: key not set. Basic mode."`
- Spoken transcripts (via Chrome Web Speech API), typed text (including Gboard voice or Wispr Flow keyboard dictation), and the one-tap **Try demo** button all run end-to-end through the offline Hindi/Hinglish/English rules parser (`src/lib/parseHindi.ts`).
- Missing-field voice prompts, Hindi read-back (`speechSynthesis`), input error checks, three formatted outputs (App entry, Register line, WhatsApp), and the Today follow-up schedule all work without external API keys or internet.
- `POST /api/extract` returns `501 {"error":"key_not_set"}` when `GEMINI_API_KEY` is empty, and the client automatically uses the deterministic rules parser.

## Environment variables

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `GEMINI_API_KEY` | No | `""` | Optional Google Gemini API key for LLM-enhanced extraction |
| `GEMINI_MODEL` | No | `gemini-2.5-flash` | Gemini model ID used by `/api/extract` |
| `ALLOWED_ORIGIN` | No | Same-origin `Host` | Optional explicit origin allowlist for `POST /api/extract` |
| `PORT` | No | `8080` | HTTP port for Express server |

See `.env.example` for a template. Never commit `.env` or secret keys.

## Local development

```sh
npm install
npm run dev
```

- Vite dev client runs with `/api` proxied to Express on port `8080`.
- Useful commands:
  - `npm run lint` — ESLint (strict TypeScript) + Prettier check
  - `npm test` — Vitest unit tests (`parseHindi`, `checks`, `followups`, `i18n`, `dates`)
  - `npm run build` — Type-checks client + server and builds `dist/` + `dist-server/`
  - `npm start` — Runs production Express server serving `dist/` and `/api/*`

## Why this stack

One repository, one command to run, one deploy artifact, small gzip bundle (< 130 KB JS) for 2–4 GB Android phones, zero database to maintain, and self-hosted Fontsource fonts + Workbox precaching so the shell works offline.

## Problem context (verified facts)

- A 2025 study in Muzaffarpur, Bihar (81 participants; fieldwork Jun–Dec 2023) documented digital fatigue and duplicate reporting across WhatsApp and official portals among frontline health workers.
- A New Lines investigation described an ASHA working until midnight to complete offline and online records tied to task-based incentives across roughly seven apps, WhatsApp groups, spreadsheets, and paper registers.
- Example from NHM incentive guidelines: six newborn home visits (days 3, 7, 14, 21, 28, 42) pay Rs 250; child home visits (3, 6, 9, 12, 15 months) pay Rs 50 per visit.
- Bihar alone had 94,976 ASHAs (NHM-MIS, September 2023).

## Decisions

1. **Express + Docker Compose replaces Vercel serverless (`api/extract.ts`, `vercel.json`)**: Per the Submission Override in `idea-details.md`, a single stateless Node/Express server (`server/index.ts`) serves the built Vite PWA (`dist/`) and `POST /api/extract` so reviewers can run `docker compose up --build` with zero secret keys. Security headers (`X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`, `Permissions-Policy: microphone=(self)`) are applied on every Express response.
2. **High-contrast civic UI & clutter-free UX**: Styled in an institutional, sunlight-legible light palette (`#F7F6F2` Warm Khadi paper, `#FFFFFF` bordered cards with `#E2E0D8` hairlines, `#0F4C45` Deep Civic Forest Teal primary brand/action, `#C85A32` Muted Terracotta active-listening/highlight accent, and `#161918` Charcoal text), paired with `Noto Sans Devanagari` + `Plus Jakarta Sans`, a custom arch-and-book voice emblem, a clean `56px` sticky header with zero LLM/debug jargon, a full-width docked bottom bar on mobile, and stacked 3-output result cards (`App Entry`, `Register Line`, `WhatsApp Report`).
3. **Full P0–P7 completion after core-flow priority**: Core voice capture, missing-field questioning, read-back review, and 3 outputs were built and tested first, followed by Today follow-ups, dark mode (`prefers-color-scheme`), install banner, SEO/OG metadata, and Lighthouse verification.
4. **Keyless health check (`GET /api/health`)**: Added a tiny read-only health endpoint used both for Docker healthchecks and to show the `"Basic mode"` chip upfront without failing an extraction request first.

## Known limits

- Speech recognition is weaker on regional dialects; worker confirmation on the review sheet is mandatory.
- Default browser speech recognition (`Web Speech API`) in Chrome requires an active internet connection; offline mode supports typing, keyboard dictation, demo mode, and the deterministic rules parser.
- No data is persisted between sessions in v1 by design (`React context + useReducer` in memory only).
- The app cannot submit directly into government portals; the ASHA copies or shares the formatted outputs.
- Not field-tested with real ASHAs yet. Planned 1-week pilot metrics: time diary before/after, duplicate entries per visit, and corrections per week.
- Visit and vaccination schedules vary by state; the app displays a reminder to follow local guidance.

## Future

- Encrypted on-device storage with explicit worker consent.
- On-device speech recognition (Bhashini / Sarvam / Whisper providers behind `SpeechInputProvider`).
- Additional Indian languages and reusable domain packs (e.g., Anganwadi workers) by swapping `src/domain/asha`.

## Sources

- [MoHFW National Immunization Schedule](https://www.mohfw.gov.in/sites/default/files/National%20Immunization%20Schedule.pdf)
- [NHM ASHA Incentives Document](https://www.nhm.gov.in/New-Update-2025-26/ASHA-incentive/ASHA%20Incentives.pdf)
