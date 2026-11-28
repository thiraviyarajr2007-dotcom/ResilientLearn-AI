# Hybrid AI Verification (`src/services/aiService.ts`)

- **SDK API:** `getGenerativeModel(ai, { mode: InferenceMode.*, inCloudParams })` from `firebase/ai` (`firebase@^13.4.0`).
- **Modes Mapped:**
  - `auto` + cloud consent -> `InferenceMode.PREFER_ON_DEVICE`
  - `local-only` or `zeroEgressEnforced` -> `InferenceMode.ONLY_ON_DEVICE` (`inCloudParams: undefined`)
  - `cloud` + cloud consent -> `InferenceMode.ONLY_IN_CLOUD`
- **Provenance:** Reads `result.inferenceSource` (`InferenceSource.ON_DEVICE` vs `InferenceSource.IN_CLOUD`) rather than guessing execution location.
- **Automated Test:** `tests/phase11_6.test.ts` (mocked `firebase/ai` SDK verification). Live Chrome 139+ on-device + cloud fallback requires manual browser run with App Check configured.
