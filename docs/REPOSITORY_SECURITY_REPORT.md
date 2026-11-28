# Repository Security Report (`ResilientLearn-AI`)

## 1. Tracked & Untracked File Hygiene
- `git ls-files` confirms `.env.local` is **not tracked**. Only `.env.example` (safe template) is tracked.
- `.gitignore` hardened with `*.pem`, `*.key`, `*.p12`, `*.pfx`, `serviceAccountKey.json`, `service-account*.json`, `firebase-adminsdk*.json`, `.firebase/`, and `*-debug.log*`.

## 2. Frontend (`VITE_*`) & Production Bundle Security
- All `VITE_*` variables in `.env.example` are public client identifiers (`projectId`, `authDomain`, `appId`, `measurementId`, `apiKey`, `VITE_FIREBASE_APPCHECK_SITE_KEY`).
- `FIREBASE_APPCHECK_DEBUG_TOKEN` is strictly gated inside `import.meta.env.DEV && import.meta.env.VITE_APPCHECK_DEBUG === 'true'` and verified absent (`0` matches) in `dist/assets/*.js`.

## 3. GitHub & Firebase Security Controls
- **GitHub Security Settings (Owner Console Check):** Verify **Secret scanning**, **Push protection**, **Dependabot alerts**, and **Branch protection** on `main` in GitHub Repository → Settings → Code security and analysis (cannot be queried without `gh` CLI).
- **Firebase Security Boundary:**
  - `firestore.rules` enforces UID ownership, non-anonymous auth, bounded `list` (`<= 100`), past vs. future timestamp validation, and default deny-all (pending owner deploy).
  - `HybridAIService` enforces fail-closed Private Mode (`InferenceMode.ONLY_ON_DEVICE`).
