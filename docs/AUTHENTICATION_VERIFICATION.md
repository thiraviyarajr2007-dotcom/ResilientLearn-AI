# Authentication Verification Status (`resilientlearn-ai`)

- **Configured Sender:** `noreply@resilientlearn-ai.firebaseapp.com` (`ResilientLearn AI`)
- **Action Handler:** `https://resilientlearn-ai.firebaseapp.com/__/auth/action`
- **Automated Unit Verification (`tests/phase11.test.ts`, `tests/phase11_4.test.ts`):** Verified `mapAuthError()` coverage for `invalid-credential`, `user-not-found`, `wrong-password`, `operation-not-allowed`, `popup-blocked`, `popup-closed-by-user`, `unauthorized-domain`, and `network-request-failed`.
- **Interactive Browser Verification:** Requires interactive Google account selection / Email verification link click at `http://localhost:5173/auth` (blocked in headless CLI environment).
