# Defect Register

Canonical machine-readable register: [defects.json](file:///c:/Users/user/OneDrive%20-%20Rathinam%20Group%20Of%20Institutions/Desktop/My%20carrier/projects/ResilientLearn-AI-QA/defect-register/defects.json)

| ID | Severity | File | Summary | Status |
| --- | --- | --- | --- | --- |
| DEF-001 | P2 | `src/services/retrievalEngine.ts` | Empty `sourceIds` `Set()` fell back to searching all sources | Fixed |
| DEF-002 | P3 | `src/services/hybridArbiter.ts` | `ExecutionLedger(maxEvents <= 0)` truncated all events | Fixed |
| DEF-003 | P1 | `src/services/aiService.ts` | `on-device` arbiter decision fell through to Firebase cloud AI | Fixed |
| DEF-004 | P2 | `src/services/aiService.ts` | 80-char prompt prefix cache/dedupe key collision | Fixed |
| DEF-005 | P2 | `src/services/offlineStorage.ts` | `PersistentSyncQueue` lacked IndexedDB boot hydration | Fixed |
| DEF-006 | P2 | `src/pages/mvp/S10TutorPage.tsx` | Missing `try/catch/finally` in `handleSend` & `runGroundedInference` | Fixed |
| DEF-007 | P2 | `src/pages/mvp/S04DeviceSetupPage.tsx` | Uncleaned `setTimeout` in `runProbe` | Fixed |
| DEF-008 | P3 | `src/context/AppStateContext.tsx` | Untracked `pushToast` `setTimeout` timers | Fixed |
| DEF-009 | P3 | `src/components/ui/LaTeXBlock.tsx` | Missing explicit `trust: false` and `maxExpand: 1000` | Fixed |
| DEF-010 | P2 | `src/services/aiService.ts` | Unescaped `</source_context>` in grounded RAG excerpts | Fixed |
| DEF-011 | P3 | `AppStateContext.tsx`, `ThemeContext.tsx` | `react-refresh/only-export-components` ESLint warnings | Open (Deferred) |
| DEF-012 | P2 | `firestore.rules` | Future-timestamp `dueAt`/`nextRetryAt` check & unbounded `list` queries | Open (Firebase Deploy) |
