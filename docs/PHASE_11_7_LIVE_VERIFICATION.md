# Phase 11.7 — Live Verification Report (`resilientlearn-ai`)

- **Firebase Project ID:** `resilientlearn-ai`
- **Web App ID:** `1:457007601218:web:176f9cd4a5eba073d23fdb`
- **Local App URL:** `http://localhost:5173/` (Vite v7.3.8 running)

## Verification Matrix

| Item | Classification | Evidence / Exact Blocker |
| --- | --- | --- |
| App Check initialization order (`getFirebaseAppCheck()` before `getAI`) | **PASS** (Code) | Updated `getFirebaseAi()` in `src/services/firebaseClient.ts` |
| `.env.local` Firebase Web App config | **PASS** | 7 `VITE_FIREBASE_*` keys configured (`resilientlearn-ai`) |
| `VITE_RECAPTCHA_SITE_KEY` & `VITE_APPCHECK_DEBUG` in `.env.local` | **BLOCKED** | Not present in `.env.local`; `initializeAppCheck` requires a site key (never invented) |
| Live AI Smoke Test (`"Explain binary search in three simple sentences."`) | **BLOCKED** | `browser` subagent could not connect to Chrome (`DevToolsActivePort` ENOENT); plus `VITE_RECAPTCHA_SITE_KEY` missing in `.env.local` |
| Official Hybrid SDK (`InferenceMode` / `InferenceSource`) | **PASS** (Unit Test) | `tests/phase11_6.test.ts` (mocked `firebase/ai`); live browser Chrome 139+ not run |
| Model Migration Compatibility (`gemini-2.5-flash` / `gemini-3.5-flash-lite`) | **PASS** (Unit Test) | `src/services/modelConfig.ts`, `tests/phase11_5.test.ts` |
| Auth Error Mapping & Config | **PASS** (Unit Test) | `tests/phase11.test.ts`, `tests/phase11_4.test.ts`; live OAuth/Email requires browser |
| Firestore Rules Emulator Tests | **BLOCKED** | `firebase` CLI / Emulator Suite not installed locally |
| Automated Quality Gates (`vitest`, `typecheck`, `lint`, `build`) | **PASS** | See latest Phase 11.7 gate output |

## Exact Owner Actions Required for Live Smoke Test
1. Enable Chrome remote debugging at `chrome://inspect/#remote-debugging` (if you want the agent's browser subagent to drive your local Chrome session) **or** open `http://localhost:5173/tutor` directly in your local Chrome profile.
2. Register your Web App in Firebase Console → App Check to obtain `VITE_RECAPTCHA_SITE_KEY` and add `VITE_RECAPTCHA_SITE_KEY=<your-site-key>` and `VITE_APPCHECK_DEBUG=true` to `.env.local`.
3. Deploy `firestore.rules` with `npx firebase-tools deploy --only firestore:rules --project resilientlearn-ai` after review.
