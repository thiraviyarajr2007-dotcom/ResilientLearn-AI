# Firebase Live Verification Status (`resilientlearn-ai`)

| Capability | Status | Notes |
| --- | --- | --- |
| `.env.local` Web App Config | Verified Configured | Matches `resilientlearn-ai` (`1:457007601218:web:176f9cd4a5eba073d23fdb`) |
| Google & Email/Password Auth | Requires Interactive Browser Test | Enabled in Console; sign-in requires browser interaction |
| Firestore Rules (`firestore.rules`) | Ready — Pending Owner Deploy | Live DB currently denies all client reads/writes until deployed |
| App Check (`VITE_RECAPTCHA_SITE_KEY`) | Requires Site Key + Debug Token | Basic enforcement active on AI Logic; add `VITE_RECAPTCHA_SITE_KEY` to `.env.local` |
| Firebase AI Logic (`gemini-2.5-flash`) | Ready — Gated by App Check | Verified against official SDK `getAI` / `getGenerativeModel` |
