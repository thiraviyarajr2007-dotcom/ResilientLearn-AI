# Firebase Integration Report

| Service | Module | Status | Notes |
| --- | --- | --- | --- |
| Firebase App | `getFirebaseApp()` | Configured | Singleton `getApps().length > 0 ? getApp() : initializeApp(...)` |
| Authentication | `getFirebaseAuth()` | Configured | Google popup + redirect fallback, Email/Password, verification, password reset |
| Cloud Firestore | `getFirebaseDb()` | Configured | Multi-tab `persistentLocalCache` + `firestoreRepository.ts` |
| Firebase AI Logic | `getFirebaseAi()` | Configured | `GoogleAIBackend` + `gemini-2.5-flash` with CircuitBreaker & RateLimiter |
| Firebase Analytics | `getFirebaseAnalytics()` | Configured | Lazy `isSupported()` + Private Mode & PII scrubbing (`G-L51VDKMS7S`) |
| App Check | `getFirebaseAppCheck()` | Optional | Activates when `VITE_RECAPTCHA_SITE_KEY` is provided |
