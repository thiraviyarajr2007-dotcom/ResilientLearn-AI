# Final Hackathon Compliance Checklist

- **Official Hybrid AI SDK (`firebase/ai`):** **PASS** (`InferenceMode.ONLY_ON_DEVICE`, `PREFER_ON_DEVICE`, `ONLY_IN_CLOUD`, `InferenceSource` reporting)
- **App Check Enforcement & Production Registration:** **PASS** (`firebaseml.googleapis.com` `ENFORCED`, `recaptchaEnterpriseConfig` registered with `6Lcf2TYuAAAAABnB4xfesQzRUV6xyo3xR5_vz8RD`)
- **Explicit Cloud Consent & Zero-Egress Privacy:** **PASS** (account-scoped, default-off, immediate revocation, verified by unit tests)
- **Firestore Security Rules:** **PASS** (10/10 Emulator tests passing; production rules deployment awaits separate approval)
- **Live Hosting Deployment:** **PASS** (deployed via `firebase deploy --only hosting`)
- **Live Browser AI Smoke Test & TestSprite:** **BLOCKED** (Chrome remote debugging disabled locally; TestSprite MCP/CLI not installed)
