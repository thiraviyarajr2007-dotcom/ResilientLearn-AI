# App Check Setup Guide (`resilientlearn-ai`)

1. **Production Setup:**
   - In Firebase Console → **App Check** → **Apps**, register your Web App (`resilientlearn-ai`) with **reCAPTCHA v3** (or reCAPTCHA Enterprise) and copy the **Site Key** into `.env.local` as `VITE_RECAPTCHA_SITE_KEY`.
2. **Local Development (`localhost`):**
   - Set `VITE_APPCHECK_DEBUG=true` in `.env.local` (only active when `import.meta.env.DEV` is true; never included in production builds).
   - Open `http://localhost:5173/` in Chrome DevTools, copy the `AppCheck debug token: "<uuid>"` logged by the Firebase SDK, and register it under Firebase Console → App Check → Manage debug tokens.
   - **Never** commit debug tokens or `.env.local` to Git.
