# Security Remediation Log

| Date | Action | Target | Outcome |
| --- | --- | --- | --- |
| 2026-11-28 | Hardened `.gitignore` | `.gitignore` | Added `*.pem`, `*.key`, `*.p12`, `*.pfx`, `serviceAccountKey.json`, `service-account*.json`, `firebase-adminsdk*.json`, `.firebase/`, `*-debug.log*` |
| 2026-11-28 | Scanned full Git history (`git rev-list --all`) | All commits | Verified 0 private keys, 0 Admin/service-account credentials, 0 debug token UUIDs |
| 2026-11-28 | Scanned production `dist/assets/*.js` | `dist/` | Verified `DIST_SECRET_HITS=0` (`FIREBASE_APPCHECK_DEBUG_TOKEN` absent) |
| Pending (Owner) | Restrict browser API key & enable GitHub Push Protection | Google Cloud Console & GitHub | Add HTTP referrer & API restrictions; enable GitHub Secret Scanning / Dependabot |
