# Email OTP Implementation Plan (Future Phase)

> [!IMPORTANT]
> Numeric 6-digit Email OTP is **not** exposed in the UI until a verified backend delivery pipeline is configured. Never generate or validate OTP codes on the client.

## Planned Architecture
1. **Cloud Function (`requestEmailOtp`):** Generate a cryptographically random 6-digit code, store its salted SHA-256 hash + 10-minute TTL + attempt counter in a server-only Firestore collection (`_authOtps`), and send via transactional SMTP/SendGrid/Resend.
2. **Cloud Function (`verifyEmailOtp`):** Enforce max 5 attempts, constant-time hash comparison, single-use invalidation, and mint a Firebase Custom Auth Token (`admin.auth().createCustomToken(uid)`).
3. **Client Integration:** Call `signInWithCustomToken(auth, token)` once backend endpoints are deployed and verified.
