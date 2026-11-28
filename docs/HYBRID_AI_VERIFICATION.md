# Hybrid AI Verification Report

- **SDK Integration:** `firebase/ai` (`getAI`, `GoogleAIBackend`, `getGenerativeModel`, `InferenceMode`, `InferenceSource`).
- **Configured Cloud Model:** `gemini-3.5-flash-lite` via `https://firebasevertexai.googleapis.com`.
- **App Check Enforcement (Empirical):**
  - Request without `X-Firebase-AppCheck`: **HTTP 401 `UNAUTHENTICATED`** (`"Firebase App Check token is invalid."`).
  - Request with Fraud Defense (`6Lcf2TYuAAAAABnB4xfesQzRUV6xyo3xR5_vz8RD`) `exchangeRecaptchaEnterpriseToken`: **HTTP 200** (`2026-11-28T14:22:01.905Z`).
- **Genuine Production Cloud Response (`gemini-3.5-flash-lite`):**
  > "Binary search is an efficient algorithm used to find a specific item in a sorted list by repeatedly dividing the search interval in half. It compares your target value to the middle element, eliminating half of the remaining possibilities with each step. This process continues quickly until the target..."
- **Policy Enforcement Verified Live:**
  - Strict Private Mode (`Zero-Egress Local Fence`): **0** cloud requests.
  - Hybrid Mode without Explicit Consent: **0** cloud requests.
  - Consent Revocation: **0** cloud requests.
- **On-Device Inference:** **NOT TESTED** (headless Chromium lacks Chrome Built-in AI Gemini Nano weights).
