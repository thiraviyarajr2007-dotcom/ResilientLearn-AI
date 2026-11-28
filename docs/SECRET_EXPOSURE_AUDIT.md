# Secret Exposure Audit (`resilientlearn-ai`)

## 1. Scan Scope & Methodology
- **Tools:** `gitleaks` and `trufflehog` were not installed locally; executed full `git rev-list --all` + `git grep` history scan, `git ls-files` tracked-file audit, and `dist/assets/*.js` production bundle scan.
- **Target Patterns:** `BEGIN PRIVATE KEY`, `firebase-adminsdk`, `service_account`, `sk-*`, `gsk_*`, `ghp_*`, `github_pat_`, `AIza*`, `FIREBASE_APPCHECK_DEBUG_TOKEN`.

## 2. Findings Table
| Severity | Affected File | Commit Ref | Credential Classification | Redacted Evidence | Exposure Status | Remediation Status | Required Owner Action |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **INFORMATIONAL** | `.env.example` | `b17c3e4` | Public config template | Empty placeholders + `resilientlearn-ai` IDs | Public (Intended) | Safe | None |
| **INFORMATIONAL** | `.env.local` (untracked) | N/A (Local only) | Public Firebase Web App config (`VITE_FIREBASE_*`) | Excluded by `.gitignore` (`*.local`, `.env.*`) | Not in Git | Verified untracked | Keep `.env.local` out of Git |
| **INFORMATIONAL** | `src/services/firebaseClient.ts` | `b17c3e4` | Dev-only App Check boolean flag | `FIREBASE_APPCHECK_DEBUG_TOKEN = true` inside `import.meta.env.DEV` | No token value in Git | Verified `DIST_SECRET_HITS=0` | Register private debug token only in Firebase Console |
| **LOW** | `.gitignore` | `b17c3e4` | Key/service-account ignore rules | Missing `*.pem`, `*.key`, `serviceAccountKey.json`, `firebase-debug.log*` | Preventive gap | **Fixed** in local `.gitignore` | Commit hardened `.gitignore` |
| **INFORMATIONAL** | Google Cloud API Key restrictions | N/A | Public `VITE_FIREBASE_API_KEY` | Embedded in `dist/` (expected for Firebase Web SDK) | Public client identifier | Pending Console restriction | Restrict HTTP referrers & exclude `generativelanguage.googleapis.com` in Google Cloud Console |

## 3. Conclusion
**Zero privileged credentials, private keys, service-account JSONs, Admin SDK secrets, or App Check debug token UUIDs were found in Git history, tracked files, or `dist/` production bundles.**
