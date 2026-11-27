# ResilientLearn AI — Firebase Integration Guide

- **SDK Modules (`src/services/firebaseClient.ts`):** `firebase/app`, `firebase/auth`, `firebase/firestore`, `firebase/app-check`, `firebase/ai`.
- **Authentication:** Google OAuth (`signInWithPopup`), Email/Password (`signInWithEmailAndPassword`), Signup (`createUserWithEmailAndPassword`), Password Reset (`sendPasswordResetEmail`), Logout (`signOut`), Account Deletion (`deleteUser`), and local-only Guest Mode (`isGuest: true`).
- **Firestore Offline Persistence:** Configured with `persistentLocalCache({ tabManager: persistentMultipleTabManager() })`.
- **Firebase AI Logic:** Initialized via `getAI(app, { backend: new GoogleAIBackend() })` and invoked via `getGenerativeModel(ai, { model: 'gemini-2.5-flash' })` with both `generateContent` and `generateContentStream`.
- **Environment Variables Required for Live Cloud Services:**
  - `VITE_FIREBASE_API_KEY`
  - `VITE_FIREBASE_AUTH_DOMAIN`
  - `VITE_FIREBASE_PROJECT_ID`
  - `VITE_FIREBASE_APP_ID`
  - `VITE_RECAPTCHA_SITE_KEY` (optional, for App Check)
