# ResilientLearn AI — Security & Privacy Model

## 1. Authentication & Account Isolation
- **Providers:** Firebase Authentication (`signInWithGoogle`, `signInWithEmail`, `signUpWithEmail`, `resetPassword`, `signOutAccount`, `deleteCurrentAccount`) in `src/services/firebaseClient.ts`, plus local-only **Guest Mode** (`uid: 'guest-local'`, `isGuest: true`).
- **Guest Isolation:** Guest data stays local in browser storage (`localStorage` / IndexedDB / OPFS) and is never enqueued to Firestore (`!currentUser.isGuest` check).
- **Firestore Security Rules:** Authored in `firestore.rules` with default deny-all, `request.auth != null && request.auth.uid == userId`, rejection of anonymous auth, strict field allow-lists, and immutable ownership/timestamp checks.

## 2. Application-Level Zero-Egress & App Check
- **Zero-Egress Policy:** Browser sandboxes cannot enforce a physical OS air-gap. Instead, `evaluateArbiterPolicy` enforces application-level zero-egress by failing closed whenever `local-only` or `zeroEgressEnforced` is active.
- **App Check:** Optional `ReCaptchaV3Provider` initialized when `VITE_RECAPTCHA_SITE_KEY` is provided.
- **Cache & Secret Hygiene:** No private credentials are hardcoded; `BoundedLRUCache` keys include `userId` so cached inference results are never shared across accounts.
