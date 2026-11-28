# Gemini Model Migration Report (`gemini-3.5-flash-lite`)

- **Default Model:** `DEFAULT_CLOUD_AI_MODEL = 'gemini-3.5-flash-lite'` (`src/services/modelConfig.ts`)
- **Environment Alignment:** `.env.example` and `.env.local` set `VITE_FIREBASE_AI_MODEL=gemini-3.5-flash-lite`.
- **SDK Type Verification (`firebase@13.4.0` / `@firebase/ai`):**
  - `ThinkingLevel` (`MINIMAL`, `LOW`, `MEDIUM`, `HIGH`) is used via `thinkingConfig.thinkingLevel` for Gemini 3.x+ models.
  - `thinkingBudget` is omitted on Gemini 3.x+ models and never combined with `thinkingLevel` (preventing API rejection).
  - `buildSafeGenerationConfig()` supports `responseMimeType` and `responseSchema` for structured output.
  - `aiService.ts` uses official `InferenceMode` (`ONLY_ON_DEVICE`, `PREFER_ON_DEVICE`, `ONLY_IN_CLOUD`), `InferenceSource` (`ON_DEVICE`, `IN_CLOUD`), `generateContent`, and `generateContentStream`.
- **Verification Status:**
  - Unit & TypeScript SDK checks: **PASS** (`tests/phase11_5.test.ts`, `tests/phase11_10.test.ts`, `tests/phase11_11_consent.test.ts`).
  - Live browser inference smoke test: **BLOCKED** (Chrome DevTools remote debugging unavailable locally).
