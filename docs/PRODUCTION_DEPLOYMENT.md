# Production Deployment Guide (`resilientlearn-ai`)

- **Target Hosting:** Firebase Hosting (`firebase.json` -> `public: "dist"`, SPA rewrites, security headers, `/sw.js` `no-cache`, `/assets/**` immutable).
- **Candidate Hostname:** `https://resilientlearn-ai.web.app` (unverified until deployed).
- **Deploy Commands (Owner Approval Required):**
  ```powershell
  npm run build
  npx firebase-tools login
  npx firebase-tools deploy --only hosting,firestore:rules --project resilientlearn-ai
  ```
- **Post-Deploy Checklist:**
  1. Verify `https://resilientlearn-ai.web.app` loads and deep links (`/tutor`, `/library`) resolve cleanly.
  2. Add `resilientlearn-ai.web.app` to Firebase Authentication → Authorized Domains and Fraud Defense allowed domains (excluding `localhost` from the production key).
