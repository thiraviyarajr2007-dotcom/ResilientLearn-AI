# ResilientLearn AI — Hybrid AI Integration

## 1. Official Firebase AI Logic Architecture

- **SDK:** `firebase/ai` (`getAI(app, { backend: new GoogleAIBackend() })`, `getGenerativeModel(ai, { model: 'gemini-2.5-flash' })`).
- **Configuration:** Driven strictly via `import.meta.env.VITE_FIREBASE_*` (`VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_APP_ID`, optional `VITE_RECAPTCHA_SITE_KEY`).
- **Honest Fallback:** When `VITE_FIREBASE_*` keys are absent, `getFirebaseConfigStatus().configured` returns `false` and `HybridAIService` returns `status: 'setup_required'` alongside real locally retrieved BM25 citations without fabricating AI answers.

## 2. Hybrid Intelligence Arbiter (`src/services/hybridArbiter.ts`)

1. **Fail-Closed Local-Only Mode:** When `executionMode === 'local-only'` or `zeroEgressEnforced === true`, cloud calls are unconditionally blocked.
2. **No Speculative Hardware Claims:** `navigator.gpu` (`hasWebGPU`) is probed independently from `localModelReady` (`window.ai.languageModel`). WebGPU presence never implies a local SLM is installed.
3. **Explicit Cloud Consent:** Cloud execution requires `cloudConsentGranted === true`, `connectivity !== 'offline'`, and `cloudConfigured === true`.
4. **Prompt Injection Defense:** Retrieved local document excerpts are wrapped in `<source_context>` delimiters and treated strictly as untrusted reference data.
5. **Bounded Concurrency & Observability:** `InferenceConcurrencyGuard` caps concurrent requests (`maxConcurrent = 2`) and deduplicates identical in-flight keys; `ExecutionLedger` records up to 200 real `ExecutionEvent` entries without fabricating VRAM, NPU, or token-speed numbers.
