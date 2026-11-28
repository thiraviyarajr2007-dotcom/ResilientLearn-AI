# Cloud Infrastructure Audit (`resilientlearn-ai`)

## Local CLI Verification Status
- `firebase` CLI: **Not installed** in this environment.
- `gcloud` CLI: **Not installed** in this environment.
- Local `.env.local` & `.firebaserc`: Configured for `resilientlearn-ai` (`1:457007601218:web:176f9cd4a5eba073d23fdb`, Measurement ID `G-L51VDKMS7S`).

## Required Project APIs (Checklist for Owner in Google Cloud / Firebase Console)
| API | Purpose | Status |
| --- | --- | --- |
| `identitytoolkit.googleapis.com` | Firebase Authentication | Required (verify enabled) |
| `securetoken.googleapis.com` | Firebase Auth token refresh | Required (verify enabled) |
| `firestore.googleapis.com` | Cloud Firestore | Required (verify enabled) |
| `firebasevertexai.googleapis.com` | Firebase AI Logic | Required for Gemini 2.5 Flash |
| `firebaseappcheck.googleapis.com` | App Check attestation | Required when App Check enforced |
| `firebaseinstallations.googleapis.com` | Firebase Installations / Analytics | Required for Analytics |
| `generativelanguage.googleapis.com` | Raw Gemini Developer API | **Do not expose on unrestricted browser keys** |
