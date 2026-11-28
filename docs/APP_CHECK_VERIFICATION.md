# App Check Verification (`resilientlearn-ai`)

- **SDK Provider:** `ReCaptchaEnterpriseProvider` (default in `getAppCheckProviderType()`) with `isTokenAutoRefreshEnabled: true` via `VITE_FIREBASE_APPCHECK_SITE_KEY`.
- **Development Debug Provider:** Strictly gated behind `import.meta.env.DEV && import.meta.env.VITE_APPCHECK_DEBUG === 'true'` and verified absent from production `dist/assets/*.js` bundles.
- **Verification Status:**
  - Production bundle exclusion of `FIREBASE_APPCHECK_DEBUG_TOKEN`: **PASS** (verified against `dist/`).
  - Live token acquisition: **BLOCKED** pending `VITE_FIREBASE_APPCHECK_SITE_KEY` in `.env.local` and HTTPS deployment.
