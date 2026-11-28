# AI Tutor & Grounding Verification (`WORK-010`, `WORK-007`)

- **WORK-010 (Multi-Turn Conversation History):** `AppStateContext.runGroundedInference()` passes the last 6 non-demo `tutorMessages` (`user` / `assistant`) as `conversationHistory` to `HybridAIService.execute()`, which includes `Recent Conversation History` in `groundedPrompt` and hashes `historyDigest` into the LRU cache key.
- **WORK-007 (Grounding, Tag Sanitization & Plural Retrieval):**
  - `aiService.ts` strips any echoed `<source_context>` / `</source_context>` tags from responses and marks `cached: true/false`.
  - `S10TutorPage.tsx` displays accurate message provenance (`Sample Reference Turn`, `Cloud AI`, `On-Device AI`, `Retrieval-Only`, `Policy / Error`) and shows up to 8 sources in `Active Scope` so newly imported documents are always selectable.
  - `retrievalEngine.ts` normalizes ASCII English plurals (`stacks` -> `stack`, `queues` -> `queue`) via `normalizeAsciiEnglishToken()` without altering Tamil, Japanese, or other non-ASCII Unicode tokens.
