# Scalability & Cloud Cost Model (`resilientlearn-ai`)

> [!NOTE]
> These figures are **analytical workload projections** combining local-first offloading with standard Firebase/Gemini architecture—not live cloud load test measurements.

## Workload Assumptions
- **Local-First Offloading:** 100% of BM25 retrieval, FSRS scheduling, quiz scoring, and PDF extraction run client-side (`$0` server compute).
- **Caching & Rate Limits:** `BoundedLRUCache` (`64` entries), `TokenBucketRateLimiter` (`20` burst, `2/s`), `MAX_PROMPT_CHARS = 8000`, `MAX_OUTPUT_TOKENS = 1024`.
- **Cloud Cost Drivers:** Gemini 2.5 Flash input/output tokens, Firestore document reads/writes (bounded via `request.query.limit <= 100` in `firestore.rules`), and optional App Check.

| Concurrent Users | Est. Cloud AI Req/min (30% cloud, 1 req/min/user) | Est. Firestore Ops/s (batched) | Primary Safeguard |
| ---: | ---: | ---: | --- |
| **1,000** | ~300 req/min | ~100 ops/s | Client rate limiter + LRU cache |
| **10,000** | ~3,000 req/min | ~1,000 ops/s | App Check + Gemini quota tier |
| **100,000** | ~30,000 req/min | ~10,000 ops/s | Bounded `list` queries + budget alerts |
| **1,000,000** | ~300,000 req/min | ~100,000 ops/s | Server-enforced admission & regional sharding |
