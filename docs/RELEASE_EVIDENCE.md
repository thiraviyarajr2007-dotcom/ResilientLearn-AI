# Release Evidence (`resilientlearn-ai`)

## 1. Live Firebase Hosting Verification (PASS)
- **Production URL:** `https://resilientlearn-ai.web.app`
- **HTTP Checks Executed:**
  - `https://resilientlearn-ai.web.app/` -> **200 OK** (`len=2646`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`)
  - `https://resilientlearn-ai.web.app/tutor` -> **200 OK** (`len=2646`, SPA deep-link rewrite verified)
  - `https://resilientlearn-ai.web.app/sw.js` -> **200 OK** (`len=3076`, Service Worker served)
- **Firebase CLI Auth:** Verified authenticated via `npx --yes firebase-tools projects:list` (`resilientlearn-ai (current)`, project number `457007601218`).

## 2. Automated Local Quality Gates (PASS)
- **`npm test` (`vitest run`):** **15/15 test files, 85/85 tests passed** (0 failed, 0 skipped)
- **`npm run typecheck` (`tsc --noEmit`):** **0 errors**
- **`npm run lint` (`eslint .`):** **0 errors, 0 warnings**
- **`npm run build` (`tsc -b && vite build`):** Succeeded (`2,169` modules transformed; `DEBUG_TOKEN_IN_DIST=0`)

## 3. Remaining External Blockers (BLOCKED)
- **Firestore Emulator Security Tests:** **BLOCKED** — `java` is not installed in this local environment (required by Firebase Emulator Suite).
- **Fraud Defense Site Key (`VITE_FIREBASE_APPCHECK_SITE_KEY`):** **BLOCKED** — `gcloud` CLI not installed & Google Cloud Console reported unavailable.
- **Live Firebase AI Smoke Test:** **BLOCKED** — waiting on `VITE_FIREBASE_APPCHECK_SITE_KEY` in `.env.local` + Chrome remote debugging (`DevToolsActivePort` ENOENT) or manual browser verification.
