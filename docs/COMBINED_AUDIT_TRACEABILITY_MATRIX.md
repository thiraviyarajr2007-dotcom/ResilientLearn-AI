# Combined Audit Traceability Matrix (`CW-001`..`CW-013` + `GW-001`..`GW-016`)

*Note: Gemini Markdown report internally lists "ChatGPT Work" as author; owner provenance identifies it as Gemini Work (`GW-*`).*

| Normalized ID | Auditor | Related ID | Severity | Canonical Root Cause & Fix | Implementation Files | Test IDs |
| --- | --- | --- | --- | --- | --- | --- |
| `GW-001` / `CW-001` | Both | `CW-001` | P0 | `userSources`, chunks, summaries, `tutorMessages`, `flashcards`, `quizAttempts`, `userSubjects` persisted per `userId` + IndexedDB hydrated | `persistence.ts`, `AppStateContext.tsx` | `phase12_1_remediation.test.ts`, `playwright-student-journey.mjs` |
| `GW-002` / `CW-010` | Both | `CW-010` | P1 | Multi-turn `conversationHistory` (6 turns), `<source_context>` stripping, `New Chat`, updated consent scope | `aiService.ts`, `AppStateContext.tsx`, `S10TutorPage.tsx` | `phase12_1_remediation.test.ts` |
| `GW-003` / `CW-002` | Both | `CW-002` | P1 | Route-bound Smart Notes reader, summary, concepts, citations & `Regenerate` | `S09SummarizerPage.tsx`, `AppStateContext.tsx` | `playwright-student-journey.mjs` |
| `GW-004` / `CW-009` | Both | `CW-009` | P1 | Canonical quiz length clamping & Question Map across 5/10/15/25 | `S12QuizPlayerPage.tsx`, `AppStateContext.tsx` | `phase12_1_remediation.test.ts`, `playwright-student-journey.mjs` |
| `GW-005` / `CW-003` / `CW-013` | Both | `CW-003`, `CW-013` | P1/P2 | Strict `allowFallback: selectedSourceIds.length === 0` + sentence-aware `extractCompleteSentence()` | `quizEngine.ts`, `AppStateContext.tsx` | `phase12_1_remediation.test.ts` |
| `GW-006` / `CW-005` / `CW-012` | Both | `CW-005`, `CW-012` | P1/P3 | Evidence-based diagnostics, canonical `Question 1..N` numbering, functional `retakeQuiz()` | `S13AssessmentResultsPage.tsx`, `AppStateContext.tsx` | `phase12_1_remediation.test.ts` |
| `GW-007` | Gemini | `CW-005` | P1 | Verified Learner Evidence strip separated from sample topology in Knowledge DNA | `S15KnowledgeDnaPage.tsx` | `playwright-18-screens.mjs` |
| `GW-008` / `CW-006` | Both | `CW-006` | P1 | Source card synthesis, manual card CRUD, FSRS `flashcardSchedule`, completion screen | `S14FlashcardWorkspacePage.tsx`, `AppStateContext.tsx` | `phase12_2_combined.test.ts`, `playwright-student-journey.mjs` |
| `GW-009` | Gemini | — | P1 | Secure `RichAIContent` (`react-markdown`, `remark-gfm`, `remark-math`, `rehype-katex`, safe URLs) | `RichAIContent.tsx`, `S10TutorPage.tsx`, `S09SummarizerPage.tsx` | `task-1959` build |
| `GW-010` | Gemini | — | P1 | Full-text BM25 search across document bodies in Library (`searchLibraryContent`) | `S07LibraryPage.tsx`, `AppStateContext.tsx` | `phase12_2_combined.test.ts` |
| `GW-011` | Gemini | — | P1 | Isolated `userSubjects` & `modulesBySubject` with `Create Subject` & `Add Module` | `S06SubjectWorkspacePage.tsx`, `AppStateContext.tsx` | `phase12_2_combined.test.ts` |
| `GW-012` | Gemini | `CW-007` | P2 | Live `executionEvents` telemetry & `gemini-3.5-flash-lite` badge; sample rows opt-in | `S17ObservabilityPage.tsx` | `playwright-18-screens.mjs` |
| `GW-013` | Gemini | `CW-001` | P2 | Dashboard & subject counts derived from `sources`, `quizAttempts`, `flashcardState.ratings` | `S05DashboardPage.tsx`, `AppStateContext.tsx` | `playwright-18-screens.mjs` |
| `GW-014` | Gemini | `CW-007`, `CW-010` | P2 | Plural BM25 normalization (`stacks`/`queues`), Copy/Cancel/New Chat, honest citation state | `retrievalEngine.ts`, `S10TutorPage.tsx` | `phase12_2_combined.test.ts` |
| `GW-015` | Gemini | `CW-011` | P2 | Fixed `Folder` artwork overlap & router-derived navigation | `S07LibraryPage.tsx`, `AppShell.tsx` | `playwright-18-screens.mjs` |
| `GW-016` | Gemini | — | P3 | Self-hosted `@fontsource/noto-sans-tamil` + student-friendly copy | `main.tsx`, `tokens.css`, `S08/S10/S14/S16` | `task-1959` build |
| `CW-004` | ChatGPT | — | P3 | Removed `CountUp` `0%` flash on first render | `S13AssessmentResultsPage.tsx` | `phase12_1_remediation.test.ts` |
| `CW-008` | ChatGPT | — | P1 | Format-aware TXT/MD/PDF ingestion + `%PDF-` magic header check | `ingestionEngine.ts`, `S08SmartImportPage.tsx` | `phase12_1_remediation.test.ts`, `playwright-student-journey.mjs` |
