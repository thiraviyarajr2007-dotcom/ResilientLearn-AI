# Security Model

1. **Authentication & Ownership:** `firestore.rules` requires `request.auth != null && request.auth.token.firebase.sign_in_provider != 'anonymous'` and `request.auth.uid == userId` on all subcollections, with default deny-all catch-all.
2. **Bounded Queries & Timestamps:** `allow list` enforces `request.query.limit <= 100`; `isValidTimestamp` validates historical timestamps while `isValidFutureTimestamp` validates `dueAt` and `nextRetryAt`.
3. **Private Mode (Fail-Closed):** `HybridAIService` blocks cloud AI dispatch whenever `zeroEgressActive` is enabled; `analyticsService` suppresses `logEvent` when Private Mode is active.
4. **Account Isolation:** `persistence.ts` isolates `localStorage` keys per `uid`; `signOutAndReset()` clears user-scoped AI cache and aborts in-flight requests on logout.
