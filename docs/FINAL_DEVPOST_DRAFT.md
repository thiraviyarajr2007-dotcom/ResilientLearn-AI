# Final Devpost Submission Draft (`#BuildHybridAI 2026`)

## Inspiration
Students studying across unreliable campus, transit, and rural networks need an AI learning companion that never stalls offline and never leaks private study notes.

## What It Does
ResilientLearn AI pairs local-first PDF.js extraction, multilingual BM25 retrieval (English, Tamil, Japanese), adaptive quizzes, and FSRS spaced repetition with **Firebase AI Logic Hybrid Inference** (`InferenceMode.PREFER_ON_DEVICE`, `ONLY_ON_DEVICE`, `ONLY_IN_CLOUD`).

## How We Built It
- **Hybrid AI:** `firebase/ai` `getGenerativeModel` with `HybridParams`, `result.response.inferenceSource` provenance, `modelConfig.ts` (Gemini 2.5 & 3.5 compatible), `CircuitBreaker`, and `TokenBucketRateLimiter`.
- **Auth & Security:** Firebase Google & Email/Password Auth, UID-isolated `firestore.rules`, App Check (`ReCaptchaEnterpriseProvider` via `VITE_FIREBASE_APPCHECK_SITE_KEY`), and opt-in consent-gated Analytics.
- **Local Engines:** PDF.js worker per-page extraction, Unicode `Intl.Segmenter` BM25 with `O(T)` reverse-index deletion, FSRS scheduler, and crash-recoverable IndexedDB/OPFS sync queue.

## Challenges & Accomplishments
Refactored prototype UI paths into real persisted workflows, resolved all TypeScript/ESLint warnings, and verified 85/85 automated unit/integration tests across 15 Vitest suites.
