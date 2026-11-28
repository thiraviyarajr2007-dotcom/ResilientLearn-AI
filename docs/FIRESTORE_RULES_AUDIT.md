# Firestore Rules Audit (`firestore.rules`)

- **Default Deny-All:** `match /{document=**} { allow read, write: if false; }`
- **Authentication & Ownership:** `isAuthenticated()` rejects anonymous providers; `isOwner(userId)` enforces `request.auth.uid == userId` across `subjects`, `chapters`, `sources`, `quizzes`, `attempts`, `reviews`, `syncOps`, and `settings`.
- **Bounded Queries:** `allow list` enforces `request.query.limit != null && request.query.limit <= 100`.
- **Timestamp Semantics:** `isValidTimestamp` validates historical timestamps (`<= request.time`), while `isValidFutureTimestamp` validates scheduled future `dueAt` and `nextRetryAt` values.
- **Deployment Command (Requires Owner Approval):**
  ```powershell
  npx firebase-tools deploy --only firestore:rules --project resilientlearn-ai
  ```
