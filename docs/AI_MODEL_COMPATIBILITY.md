# AI Model Compatibility (`firebase/ai`)

- **Default Cloud Model:** `gemini-2.5-flash` (configurable via `VITE_FIREBASE_AI_MODEL` and validated by `validateAiModelId()`).
- **Official Thinking Parameter Note:** Per official Firebase AI Logic documentation (`https://firebase.google.com/docs/ai-logic/thinking`), Gemini 2.5 models use `thinkingBudget` (whereas newer Gemini 3.x+ models use `thinkingLevel`), and Google may transition older model aliases over time.
- **Generation Bounds (`src/services/aiService.ts`):** `MAX_PROMPT_CHARS = 8000`, `MAX_GROUNDED_PROMPT_CHARS = 24000`, `MAX_OUTPUT_TOKENS = 1024`, `temperature: req.temperature ?? 0.2`.
- **Local On-Device Probe:** `probeCapabilitiesAsync()` checks Chrome Prompt API `availability()` / `capabilities()` and never routes `on-device` / Private Mode requests to cloud AI.
