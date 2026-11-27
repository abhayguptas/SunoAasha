# AGENTS.md — SunoASHA (सुनो आशा)

Read `idea-details.md` (`idea-details.txt`) completely first; it is the single source of truth.

## Hard Rules (Sections 17 & 18)
1. **No medical advice or diagnosis**: restate worker's words verbatim and show official schedules only.
2. **Store nothing**: memory only (React context + reducer); no DB, cookies, analytics, or remote fonts.
3. **Safety & privacy**: synthetic demo data only; stateless server, no transcript logs, zod-validated inputs.
4. **Input checks**: flag implausible values with "Please double-check"; never block saving.
5. **TypeScript & structure**: strict TS, no `any`, small pure functions, components <150 lines, named exports.
6. **Clean boundaries**: text in `src/lib/i18n.ts` (hi/en), numbers in `src/lib/constants.ts`, rules in `src/domain/asha`.
7. **Styling & state**: Tailwind + CSS variable tokens only; no CSS-in-JS, UI kits, or extra state libraries.
8. **Resilience & hygiene**: root ErrorBoundary, async loading/error/timeout handling, conventional commits, lint+test+build.
