# ResilientLearn AI

An offline-first, local-first hybrid AI learning platform built with React 19, TypeScript, Tailwind CSS v4, Vite, Firebase, PDF.js, and deterministic DSA engines.

## Key Capabilities
- **Local-First Document Ingestion (`src/services/ingestionEngine.ts`):** Worker-based PDF.js per-page text extraction, UTF-8 Markdown/Text support, SHA-256 deduplication, and IndexedDB/OPFS persistence.
- **Multilingual BM25 Retrieval (`src/services/retrievalEngine.ts`):** Unicode-aware tokenization (`Intl.Segmenter` + NFC normalization) supporting English, Tamil, Japanese, and mixed-language corpora, with `O(T)` reverse-index chunk deletion and bounded Min-Heap top-k selection.
- **Hybrid AI Arbiter & Resilience (`src/services/aiService.ts`, `src/services/resilience.ts`):** Strict zero-egress enforcement for on-device inference, collision-resistant prompt digest caching, `CircuitBreaker`, `TokenBucketRateLimiter`, `InferenceConcurrencyGuard`, and `withTimeout`.
- **Adaptive Quiz & Spaced Repetition (`src/services/quizEngine.ts`, `src/services/fsrsEngine.ts`):** Grounded quiz generation from indexed sources, persisted absolute countdown deadlines (`startedAt` / `deadlineAt`), deterministic scoring, and FSRS scheduling.
- **Offline Sync & Service Worker (`src/services/offlineStorage.ts`, `public/sw.js`):** Singleton IndexedDB connection, boot-time crash recovery for orphaned `syncing` operations, bounded retries, and app-scoped versioned Service Worker caching.

## Installation & Local Development
```bash
npm install
npm run dev
```

## Verification Scripts
```bash
npm test          # Vitest unit & integration suite
npm run typecheck # TypeScript strict check
npm run lint      # ESLint check
npm run build     # Production Vite bundle
```

## Environment Variables (Optional Cloud Sync & Gemini AI)
Configure `.env.local` with your Firebase project credentials when enabling cloud Auth, Firestore, App Check, and Firebase AI Logic (`gemini-2.5-flash`):
- `VITE_FIREBASE_API_KEY`
- `VITE_FIREBASE_AUTH_DOMAIN`
- `VITE_FIREBASE_PROJECT_ID`
- `VITE_FIREBASE_STORAGE_BUCKET`
- `VITE_FIREBASE_MESSAGING_SENDER_ID`
- `VITE_FIREBASE_APP_ID`
- `VITE_RECAPTCHA_SITE_KEY` (App Check)

Without Firebase keys, the platform runs in local-first offline/guest mode with deterministic BM25 retrieval, local quizzes, and FSRS flashcards.

## License
See [LICENSE](LICENSE).
