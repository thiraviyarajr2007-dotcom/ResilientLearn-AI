# Phase 11.4 Report — Live Firebase Activation, App Check & Model Compatibility

## Implemented Changes
- **Configurable AI Model Layer (`src/services/firebaseClient.ts`, `src/services/aiService.ts`):**
  - Added `VITE_FIREBASE_AI_MODEL` (default `gemini-2.5-flash`) with `validateAiModelId()` and unsupported-model guard before calling `getGenerativeModel()`.
- **App Check Development & Production Readiness (`src/services/firebaseClient.ts`, `.env.example`):**
  - Added `import.meta.env.DEV && import.meta.env.VITE_APPCHECK_DEBUG === 'true'` debug-provider support (`FIREBASE_APPCHECK_DEBUG_TOKEN = true`), excluded from production builds (`import.meta.env.PROD`).
  - Preserved `ReCaptchaV3Provider` with `isTokenAutoRefreshEnabled: true` when `VITE_RECAPTCHA_SITE_KEY` is configured.
- **Production Error Mapping (`src/services/firebaseClient.ts`, `src/services/aiService.ts`):**
  - Added `auth/operation-not-allowed`, `auth/popup-blocked`, and `mapServiceError()` covering `permission-denied`, `resource-exhausted`, App Check failures, quota limits, timeouts, and unsupported models.

## Remaining Owner Actions (Required Before Live End-to-End Cloud Verification)
1. **Deploy Reviewed `firestore.rules`:**
   ```powershell
   npx firebase-tools login
   npx firebase-tools deploy --only firestore:rules --project resilientlearn-ai
   ```
2. **App Check Web Registration (`VITE_RECAPTCHA_SITE_KEY`):**
   - Register the Web App with reCAPTCHA v3 / Enterprise in Firebase Console → App Check and add `VITE_RECAPTCHA_SITE_KEY` to `.env.local` (plus register the localhost debug token for local AI Logic testing while Basic enforcement is enabled).
3. **Interactive Browser Verification:**
   - Sign in with Google / Email at `http://localhost:5173/auth` and verify live AI generation and Firestore sync.
