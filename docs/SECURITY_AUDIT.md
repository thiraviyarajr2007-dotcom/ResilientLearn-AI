# Security Audit (Operation Million Scale)

## Hardened Controls
- **Zero-Egress Enforcement (`src/services/aiService.ts`):** `decision.location === 'on-device'` now strictly executes via `window.ai.languageModel` or fails closed—never falling through to cloud `GoogleAIBackend`.
- **Prompt Injection Defense (`src/services/aiService.ts`):** Escapes `</source_context>` tags inside untrusted RAG excerpts.
- **KaTeX Hardening (`src/components/ui/LaTeXBlock.tsx`):** Enforces `trust: false` and `maxExpand: 1000`.
- **Firestore Isolation (`firestore.rules`):** Strict `/users/{userId}` ownership, non-anonymous auth check, immutable fields, and default deny-all.

## Remaining Open Items
- `DEF-012`: `firestore.rules` future-timestamp validation for `dueAt`/`nextRetryAt` and `request.query.limit <= 100` on `list`.
- Production Firebase App Check (`VITE_RECAPTCHA_SITE_KEY`) must be configured and enforced in Firebase Console before public launch.
- `signOutAccount()` should purge local IndexedDB/cache state on shared devices.
