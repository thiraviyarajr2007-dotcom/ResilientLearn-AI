# Analytics Consent Architecture (`G-L51VDKMS7S`, Property `566142762`)

- **Opt-In Basic Consent Mode:** `getAnalyticsConsent()` defaults to `false` (`rl_analytics_consent_v1` in `localStorage`).
- **Pre-Consent Isolation:** `trackLearningEvent()` returns `false` without calling `getFirebaseAnalytics()` whenever consent is `false` or `zeroEgressActive` is `true`.
- **Withdrawal:** Calling `setAnalyticsConsent(false)` updates `localStorage` and invokes `setAnalyticsCollectionEnabled(analytics, false)`.
- **PII Scrubbing:** `sanitizeAnalyticsParams()` strips `email`, `password`, `otp`, `token`, `prompt`, `content`, `excerpt`, and `documentText`.
