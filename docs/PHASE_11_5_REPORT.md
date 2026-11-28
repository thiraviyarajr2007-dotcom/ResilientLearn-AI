# Phase 11.5 Report — App Check Activation, Model Migration & Analytics Consent

## Implemented Code Changes
- **Gemini Model Transition Layer (`src/services/modelConfig.ts`, `src/services/aiService.ts`):**
  - Scanned `src/` and confirmed zero `thinkingBudget`, `thinkingConfig`, or `thinkingLevel` hardcodes exist.
  - Added `getModelCapabilities()` and `buildSafeGenerationConfig()` so `gemini-3.5-flash-lite` (and 3.x+ models) automatically omit `thinkingBudget` while `gemini-2.5-flash` remains fully supported.
- **App Check Provider Flexibility (`src/services/firebaseClient.ts`, `.env.example`):**
  - Added support for both `ReCaptchaEnterpriseProvider` and `ReCaptchaV3Provider` via `VITE_APPCHECK_PROVIDER=enterprise|v3`.
  - Preserved strict `import.meta.env.DEV` gating for `FIREBASE_APPCHECK_DEBUG_TOKEN = true`.
- **Opt-In Analytics Consent (`src/services/analyticsService.ts`):**
  - Analytics defaults to `false` (declined) until explicitly granted via `setAnalyticsConsent(true)` and never initializes `getFirebaseAnalytics()` before consent or when Private Mode (`zeroEgressActive`) is enabled.

## Remaining Owner Console Actions
1. **App Check Registration:** Register the Web App (`1:457007601218:web:176f9cd4a5eba073d23fdb`) in Firebase Console → App Check with reCAPTCHA v3 or Enterprise, set `VITE_RECAPTCHA_SITE_KEY` + `VITE_APPCHECK_DEBUG=true` in `.env.local`, and register the DevTools debug token.
2. **Firestore Rules Deployment:** Approve and run `npx firebase-tools deploy --only firestore:rules --project resilientlearn-ai`.
3. **Production Hostname:** No `vercel.json` or live production URL is configured yet; once deployed to Vercel/Firebase Hosting, provide the HTTPS hostname for App Check domain allowlisting and Firebase Authorized Domains.
