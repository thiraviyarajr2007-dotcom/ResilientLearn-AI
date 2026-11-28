# Firestore Data Model

All user documents are strictly partitioned under `/users/{uid}` and enforced by `firestore.rules`:
- `users/{uid}`: Root profile (`uid`, `displayName`, `email`, `photoURL`, `emailVerified`, `updatedAt`) initialized idempotently via `ensureUserProfile()`.
- `users/{uid}/subjects/{subjectId}`: Subject metadata and progress.
- `users/{uid}/sources/{sourceId}`: Authorized source metadata (raw private files stay in local IndexedDB/OPFS unless explicitly synced).
- `users/{uid}/quizzes/{quizId}` & `users/{uid}/attempts/{attemptId}`: Quiz definitions and scored attempts.
- `users/{uid}/reviews/{cardId}`: FSRS flashcard review schedules (`dueAt` validated via `isValidFutureTimestamp`).
- `users/{uid}/syncOps/{opId}`: Bounded sync metadata (`nextRetryAt` validated via `isValidFutureTimestamp`).
