# WORK Round 01 — Defect Traceability Matrix (`WORK-001` through `WORK-013`)

| Defect ID | Severity | Root Cause | Fix Implemented | Unit / Integration Test | Browser E2E |
| --- | --- | --- | --- | --- | --- |
| `WORK-001` | P0 | `userSources`, chunks, summaries, `tutorMessages`, `flashcards`, `quizAttempts` not persisted/hydrated | Persisted in `persistence.ts` v2 + IndexedDB hydration in `AppStateContext.tsx` | `phase12_1_remediation.test.ts` | `playwright-student-journey.mjs` |
| `WORK-002` | P1 | `S09SummarizerPage.tsx` used static Vaswani text & Phase 02 toast | Bound reader, summary, concepts, citations & `Regenerate` to `getSourceChunks` & `regenerateSourceSummary` | `phase12_1_remediation.test.ts` | `playwright-student-journey.mjs` |
| `WORK-003` | P1 | `startGeneratedQuiz` always passed `INITIAL_QUIZ_QUESTIONS` fallback | Set `allowFallback: selectedSourceIds.length === 0` in `AppStateContext.tsx` & `quizEngine.ts` | `phase12_1_remediation.test.ts` | `playwright-student-journey.mjs` |
| `WORK-004` | P3 | `CountUp` animated score badge from `0%` on first render | Rendered `{accuracy}%` directly in `S13AssessmentResultsPage.tsx` | `phase12_1_remediation.test.ts` | `playwright-student-journey.mjs` |
| `WORK-005` | P1 | Hardcoded `"Misconception Detected: Softmax Temperature Scaling"` | Evidence-based diagnostics (insufficient evidence on 0 answers, verified mastery on 100%, actual incorrect topics) | `phase12_1_remediation.test.ts` | `playwright-student-journey.mjs` |
| `WORK-006` | P1 | `S14FlashcardWorkspacePage.tsx` showed Phase 02 prototype toast | Implemented `synthesizeFlashcardsFromSources()` with FSRS & persistence | `AppStateContext.tsx` | `playwright-student-journey.mjs` |
| `WORK-007` | P2 | `S10TutorPage` labeled all turns `"Sample Reference Turn"`; BM25 missed plurals | Accurate provenance badges, `<source_context>` tag stripping, ASCII English plural normalization in `retrievalEngine.ts` | `phase12_1_remediation.test.ts` | `playwright-student-journey.mjs` |
| `WORK-008` | P1 | `S08SmartImportPage` & `ingestionEngine` misrouted `.txt` or lacked `%PDF-` header check | Format-aware MIME/extension detection, UTF-8 BOM decoding, `%PDF-` magic check | `phase12_1_remediation.test.ts` | `playwright-student-journey.mjs` |
| `WORK-009` | P1 | `setQuizIndex` and `S12QuizPlayerPage` clamped to `INITIAL_QUIZ_QUESTIONS.length` (5) | Clamped and rendered using `questions.length` | `phase12_1_remediation.test.ts` | `playwright-student-journey.mjs` |
| `WORK-010` | P1 | `HybridAIService.execute` did not receive prior `tutorMessages` | Passed `conversationHistory` (last 6 turns) & included in prompt + cache key | `aiService.ts` | Live `gemini-3.5-flash-lite` |
| `WORK-011` | P2 | `Folder` scaled SVG overlapped text in `S07LibraryPage.tsx` | Wrapped `Folder` in `w-20 h-16 shrink-0` container with `flex-1 min-w-0` text | `S07LibraryPage.tsx` | `playwright-18-screens.mjs` |
| `WORK-012` | P3 | `S13AssessmentResultsPage` rendered `Question 0{q.index + 1}` (`02`, `010`, `011`) | Derived 1-based `Question ${displayNum}` from ordered `questionsToGrade` | `phase12_1_remediation.test.ts` | `playwright-student-journey.mjs` |
| `WORK-013` | P2 | `chunk.text.slice(0, 140)` truncated options mid-word | Added sentence/word-boundary `extractCompleteSentence()` in `quizEngine.ts` | `phase12_1_remediation.test.ts` | `playwright-student-journey.mjs` |
