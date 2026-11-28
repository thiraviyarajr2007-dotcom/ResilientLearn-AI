# Hackathon Compliance Matrix (`#BuildHybridAI 2026`)

| Requirement | Status | Evidence |
| --- | --- | --- |
| Firebase AI Logic Hybrid Inference SDK (`InferenceMode.PREFER_ON_DEVICE`) | **PASS** (SDK + Unit Test) | `src/services/aiService.ts`, `tests/phase11_6.test.ts` |
| Strict Private Mode (`InferenceMode.ONLY_ON_DEVICE`) | **PASS** (SDK + Unit Test) | `src/services/aiService.ts`, `tests/phase11_6.test.ts` |
| Model Transition Readiness (`gemini-2.5-flash` / `gemini-3.5-flash-lite`) | **PASS** (Unit Test) | `src/services/modelConfig.ts`, `tests/phase11_5.test.ts` |
| Open-Source Repository & License | **PASS** | `LICENSE`, `README.md`, GitHub repo |
| Live App Check & Firestore Rules Deployment | **BLOCKED** (Owner Console/CLI) | Requires `VITE_RECAPTCHA_SITE_KEY` + `firebase deploy --only firestore:rules` |
| Live Browser E2E / Video Demo (<3 min) | **BLOCKED** (Requires Owner Browser) | Script ready in `docs/DEMO_SCRIPT.md` |
