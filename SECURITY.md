# Security Policy

## Supported Versions
Only the `main` branch and latest production deployment (`https://resilientlearn-ai.web.app`) are supported.

## Reporting a Vulnerability
Please report security issues privately to `thiraviyarajr2007@gmail.com` rather than opening a public GitHub issue.

## Architecture Security Boundaries
- **Public Firebase Web Config:** Client `VITE_FIREBASE_*` keys are public identifiers; access is enforced by Firebase Authentication, App Check (`ReCaptchaEnterpriseProvider`), and UID-isolated `firestore.rules`.
- **Private Mode:** `InferenceMode.ONLY_ON_DEVICE` prevents unauthorized cloud AI transmission.
- **No Server Secrets in Frontend:** Service-account keys, Admin SDK credentials, and App Check debug tokens are never committed or shipped in `dist/`.
