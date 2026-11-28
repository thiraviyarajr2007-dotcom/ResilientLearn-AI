# Cloud Cost Optimization Model

1. **Zero-Cost Local Compute:** Document chunking, SHA-256 hashing, BM25 search, FSRS scheduling, and quiz scoring execute in the browser (`0` Cloud Functions / Cloud Run invocations).
2. **Token & Output Bounding (`src/services/aiService.ts`):** `MAX_PROMPT_CHARS = 8000`, `MAX_GROUNDED_PROMPT_CHARS = 24000`, and `MAX_OUTPUT_TOKENS = 1024` bound worst-case token billing per request.
3. **Firestore Read/Write Bounding:** `firestore.rules` enforces `request.query.limit <= 100` on `list` queries, and `PersistentSyncQueue` batches sync writes.
4. **Owner Billing Guardrails:** Configure Google Cloud **Budget Alerts** (e.g., 50%, 90%, 100% of monthly target) in Billing -> Budgets & alerts (note: alerts notify rather than hard-capping spend).
