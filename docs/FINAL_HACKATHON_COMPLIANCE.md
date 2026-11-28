# Final Hackathon Compliance Matrix (`#BuildHybridAI 2026`)

> [!NOTE]
> GitHub `origin/main` is currently at commit `ce2eaa7` (Phase 10). All Phases 11–11.8 compliance fixes are implemented and verified locally, awaiting owner authorization to commit/push and deploy.

| Requirement | Status | Evidence |
| --- | --- | --- |
| Official `firebase/ai` Hybrid SDK (`PREFER_ON_DEVICE`, `ONLY_ON_DEVICE`, `ONLY_IN_CLOUD`) | **PASS** (Unit Test) | `src/services/aiService.ts`, `tests/phase11_6.test.ts` |
| Actual `result.response.inferenceSource` Provenance | **PASS** (Unit Test) | `src/services/aiService.ts`, `tests/phase11_6.test.ts` |
| Model Transition Compatibility (`gemini-2.5-flash` / `gemini-3.5-flash-lite`) | **PASS** (Unit Test) | `src/services/modelConfig.ts`, `tests/phase11_5.test.ts` |
| Real Firebase Auth (`Google`, `Email/Password`, Reset, Verification, Guest) | **PASS** (Code + Error Map) | `src/pages/mvp/S02AuthPage.tsx`, `src/services/firebaseClient.ts` |
| Account-Scoped Storage & Logout Cache Clear | **PASS** (Unit Test) | `src/storage/persistence.ts`, `src/context/AppStateContext.tsx`, `tests/phase10.test.ts` |
| Standardized `VITE_FIREBASE_APPCHECK_SITE_KEY` + `ReCaptchaEnterpriseProvider` | **PASS** (Unit + Bundle Check) | `src/services/firebaseClient.ts`, `tests/phase11_8.test.ts`, `DEBUG_TOKEN_IN_DIST=0` |
| PDF.js Extraction, SHA-256, Unicode BM25, Dynamic Quiz, FSRS | **PASS** (Unit Tests) | `tests/phase03.test.ts`, `tests/phase10.test.ts` |
| Live Firebase AI Smoke Test | **BLOCKED** | Missing `VITE_FIREBASE_APPCHECK_SITE_KEY` in `.env.local` + Chrome `DevToolsActivePort` ENOENT |
| Live Firebase Hosting & `firestore.rules` Deploy | **BLOCKED** | Requires owner `npx firebase-tools login` & deploy command |
| Firestore Emulator Rules Tests | **BLOCKED** | Requires `firebase login` & local Emulator Suite runtime |
