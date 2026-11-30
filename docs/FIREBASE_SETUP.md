# Firebase Setup Guide (`resilientlearn-ai`)

1. Open [Firebase Console](https://console.firebase.google.com/u/1/project/resilientlearn-ai/overview) for project **`resilientlearn-ai`**.
2. In Project settings → General → Your apps, copy the Firebase **Web app** configuration. For local development, copy `.env.example` to `.env.local` and fill the required client settings:
   - `VITE_FIREBASE_API_KEY`
   - `VITE_FIREBASE_AUTH_DOMAIN` (the repo's documented project domain is `resilientlearn-ai.firebaseapp.com`)
   - `VITE_FIREBASE_PROJECT_ID` (must be `resilientlearn-ai`)
   - `VITE_FIREBASE_APP_ID`
3. Add those same four variables to the Vercel project's Production environment, then redeploy the app. `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, and `VITE_FIREBASE_MEASUREMENT_ID` are optional for Authentication itself. The App Check site key is a separate public client setting; use `VITE_FIREBASE_APPCHECK_SITE_KEY` only when App Check is configured. Never put service-account credentials or OAuth client secrets in `VITE_*` variables, source files, or chat.
4. In Authentication → Sign-in method, enable **Email/Password** and **Google**. In Authentication → Settings → Authorized domains, add `resilientlearnai.vercel.app` and retain the Firebase auth domain. Add `localhost` only for local development.
5. In Google Cloud Console → APIs & Services → Credentials, verify the OAuth web client used by Firebase includes `https://resilientlearnai.vercel.app` as an authorized JavaScript origin and `https://resilientlearn-ai.firebaseapp.com/__/auth/handler` as an authorized redirect URI. Use the actual Firebase-managed client for this project; do not create or substitute guessed IDs.
6. Deploy `firestore.rules` to the `resilientlearn-ai` project before enabling cloud sync. The rules restrict all user records to the matching authenticated `uid` and deny all unmatched paths.

Configuration values in this file are sourced from the repository setup files. The Firebase console settings and Vercel environment must still be checked directly after applying them; the repository alone cannot confirm those remote settings.
