# ResilientLearn AI — Real-Time & Event-Driven Architecture

- **Typed Domain-Event Bus (`src/services/domainEvents.ts`):** Supports 19 typed domain events (`UserAuthenticated`, `QuizCompleted`, `MasteryUpdated`, `PrivacyPolicyChanged`, `InferenceStarted`, `InferenceCompleted`, `InferenceFailed`, etc.) with `eventId` deduplication (`Set<string>`) and bounded history (`maxHistory = 150`).
- **Single Source of Truth (`src/context/AppStateContext.tsx`):** Normalizes `subjectsById` and `sourcesById` via `Map`, `selectedSourceIds` and `flaggedIds` via `Set`, and propagates `QuizCompleted` immediately to `quizAttempts`, `notifications`, and `S05DashboardPage` counters.
- **Multi-Tab Consistency (`src/services/multiTabSync.ts`):** Uses `BroadcastChannel('rl_multitab_channel_v1')` with graceful fallback to synchronize `PrivacyPolicyChanged` across open tabs.
- **Privacy Abort (`AbortController`):** Enabling `zeroEgressActive` or `executionMode === 'local-only'` immediately aborts any in-flight cloud `HybridAIService` request.
