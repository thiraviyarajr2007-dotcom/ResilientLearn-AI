# Google Cloud Activation Report — `resilientlearn-ai`

- **Google Cloud SDK:** `594.0.1` (`Google.CloudSDK` via `winget`)
- **Authenticated Account:** `thiraviyarajr2007@gmail.com`
- **Project:** `resilientlearn-ai` (Project Number `457007601218`, `lifecycleState: ACTIVE`)
- **Billing Check:** `gcloud billing projects describe resilientlearn-ai` -> `billingAccountName: ''`, `billingEnabled: false` (Spark plan preserved)

## Fraud Defense / reCAPTCHA Enterprise Activation
- **Required API Identified:** `recaptchaenterprise.googleapis.com` (reCAPTCHA Enterprise API)
- **Billing Implication:** No-cost **Essentials** tier (up to 10,000 assessments/month free; does not activate Cloud Billing).
- **Inventory Check:** `gcloud recaptcha keys list --project=resilientlearn-ai` -> `Listed 0 items`.
- **Created Production Website Key:**
  - **Site Key:** `6Lcf2TYuAAAAABnB4xfesQzRUV6xyo3xR5_vz8RD`
  - **Display Name:** `ResilientLearn AI Production`
  - **Integration Type:** `SCORE`
  - **Allowed Domains:** `["resilientlearn-ai.web.app"]` (`allowAllDomains: false`, `localhost` excluded)

## Firebase App Check Registration
- **Endpoint:** `https://firebaseappcheck.googleapis.com/v1/projects/457007601218/apps/1:457007601218:web:176f9cd4a5eba073d23fdb/recaptchaEnterpriseConfig`
- **Registered Site Key:** `6Lcf2TYuAAAAABnB4xfesQzRUV6xyo3xR5_vz8RD`
- **Token TTL:** `3600s`
- **Min Valid Score:** `0.5`
- **Service Enforcement:** `firebaseml.googleapis.com` (`ENFORCED`)
