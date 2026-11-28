# Firebase Setup Guide (`resilientlearn-ai`)

1. Open [Firebase Console](https://console.firebase.google.com/u/1/project/resilientlearn-ai/overview) for project **`resilientlearn-ai`**.
2. Copy `.env.example` to `.env.local` and populate:
   - `VITE_FIREBASE_API_KEY`
   - `VITE_FIREBASE_AUTH_DOMAIN=resilientlearn-ai.firebaseapp.com`
   - `VITE_FIREBASE_PROJECT_ID=resilientlearn-ai`
   - `VITE_FIREBASE_STORAGE_BUCKET=resilientlearn-ai.firebasestorage.app`
   - `VITE_FIREBASE_MESSAGING_SENDER_ID=457007601218`
   - `VITE_FIREBASE_APP_ID`
   - `VITE_RECAPTCHA_SITE_KEY` (optional App Check)
3. Enable **Google** and **Email/Password** providers under Authentication → Sign-in method, and ensure `localhost` is listed under Authorized Domains.
4. Deploy `firestore.rules` before enabling cloud sync in production.
