# ResilientLearn AI

An offline-first, local-first hybrid AI learning platform built with React 19, TypeScript, Tailwind CSS v4, Vite, Firebase AI Logic Hybrid Inference SDK, PDF.js, and deterministic DSA engines.

- **Public Repository:** https://github.com/thiraviyarajr2007-dotcom/ResilientLearn-AI
- **Live Demo URL:** Pending Firebase Hosting deploy (`https://resilientlearn-ai.web.app` candidate)
- **Demo Video (YouTube):** Pending final recording (`<= 3` minutes; script in [FINAL_DEMO_SCRIPT.md](docs/FINAL_DEMO_SCRIPT.md))

## Architecture Overview

```
Browser (React 19 + Vite + IndexedDB/OPFS + PDF.js + BM25 + FSRS)
   │
   ├── Private Mode / Local-Only ──▶ InferenceMode.ONLY_ON_DEVICE (Chrome Prompt API)
   │                                 [Zero cloud fallback; local BM25 + Quiz + FSRS remain active]
   └── Hybrid Auto / Cloud       ──▶ Firebase AI Logic Hybrid SDK (InferenceMode.PREFER_ON_DEVICE)
                                        ├── On-device model available ──▶ Local (inferenceSource: on_device)
                                        └── Fallback / Cloud mode     ──▶ Gemini 2.5 Flash (App Check + CircuitBreaker)
```

## Actual Implemented Features (S01–S18 Active vs S19–S30 Roadmap)
- **Active MVP Screens (`S01`–`S18`):**
  - **Authentication (`S02`):** Firebase Google Sign-In (popup + redirect fallback), Email/Password sign-up/sign-in, email verification, password reset, and Guest local-only mode.
  - **Real Document Ingestion (`S08`, `S07`):** Worker-based PDF.js per-page extraction, Markdown/Text support, SHA-256 deduplication, IndexedDB/OPFS persistence, and Unicode-aware BM25 indexing (`O(T)` reverse-index deletion).
  - **Hybrid AI Tutor & Smart Notes (`S10`, `S09`):** `firebase/ai` Hybrid SDK (`InferenceMode.PREFER_ON_DEVICE`, `ONLY_ON_DEVICE`, `ONLY_IN_CLOUD`), `result.response.inferenceSource` provenance, `CircuitBreaker`, `TokenBucketRateLimiter`, and `BoundedLRUCache`.
  - **Adaptive Quizzes & Flashcards (`S11`–`S14`):** Source-grounded quiz generation, persisted `deadlineAt` countdown timer, deterministic scoring, and FSRS spaced repetition.
- **Future Roadmap Previews (`S19`–`S30`):** Preserved at their routes with explicit preview banners; not counted as production-complete.

## Environment Variables (`.env.local`)
Copy `.env.example` to `.env.local` (never commit `.env.local` or debug tokens):
- `VITE_FIREBASE_API_KEY`
- `VITE_FIREBASE_AUTH_DOMAIN` (`resilientlearn-ai.firebaseapp.com`)
- `VITE_FIREBASE_PROJECT_ID` (`resilientlearn-ai`)
- `VITE_FIREBASE_STORAGE_BUCKET` (`resilientlearn-ai.firebasestorage.app`)
- `VITE_FIREBASE_MESSAGING_SENDER_ID` (`457007601218`)
- `VITE_FIREBASE_APP_ID`
- `VITE_FIREBASE_MEASUREMENT_ID` (`G-L51VDKMS7S`)
- `VITE_FIREBASE_AI_MODEL` (default `gemini-2.5-flash`)
- `VITE_APPCHECK_PROVIDER` (`enterprise` for Fraud Defense / `ReCaptchaEnterpriseProvider`, or `v3`)
- `VITE_FIREBASE_APPCHECK_SITE_KEY` (public reCAPTCHA site key)
- `VITE_APPCHECK_DEBUG` (`true` only in local dev; excluded from `dist/` production builds)

## Local Development & Verification
```bash
npm install
npm run dev       # Starts Vite at http://localhost:5173/
npm test          # Runs Vitest suite (15 files, 85 tests)
npm run typecheck # Runs tsc --noEmit
npm run lint      # Runs ESLint (0 errors, 0 warnings)
npm run build     # Produces dist/ production bundle
```

## Browser Compatibility, Offline & Privacy Guarantees
- **Offline:** Document library, BM25 search, adaptive quizzes, and FSRS flashcards work offline via IndexedDB, OPFS, and Service Worker (`public/sw.js`).
- **On-Device Hybrid AI:** Requires Chrome Desktop 139+ with built-in Gemini Nano / Prompt API enabled; otherwise `PREFER_ON_DEVICE` falls back to cloud Gemini when cloud consent is granted, or fails closed in Private Mode (`ONLY_ON_DEVICE`).
- **Known Limitations:** Live Firestore rules deployment, Fraud Defense site key registration, and live browser E2E verification remain pending owner Firebase Console/CLI actions.

## License
MIT License — see [LICENSE](LICENSE).
