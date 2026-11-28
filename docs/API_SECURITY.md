# API Security & Key Restrictions

## Browser API Key Hygiene
- Firebase Web API keys (`VITE_FIREBASE_API_KEY`) are client-visible project identifiers, **not** server secrets.
- **Owner Action (Google Cloud Console -> APIs & Services -> Credentials):**
  1. Restrict the browser key with **HTTP referrers** (`http://localhost:5173/*`, `https://<your-vercel-domain>/*`).
  2. Restrict **API targets** strictly to Firebase client APIs (`Identity Toolkit`, `Token Service`, `Cloud Firestore`, `Firebase Installations`, `Firebase App Check`, `Firebase AI Logic`).
  3. **Exclude** `generativelanguage.googleapis.com` from the public browser key unless explicitly required by your Firebase AI Logic setup, and enable **App Check** (`VITE_RECAPTCHA_SITE_KEY`) before public launch.
- **Client-Side Abuse Controls (`src/services/aiService.ts`):** `MAX_PROMPT_CHARS = 8000`, `MAX_OUTPUT_TOKENS = 1024`, `TokenBucketRateLimiter` (`20` burst, `2/s` refill), `CircuitBreaker` (`5` failures -> `30s` open), and `InferenceConcurrencyGuard` (`2` concurrent).
