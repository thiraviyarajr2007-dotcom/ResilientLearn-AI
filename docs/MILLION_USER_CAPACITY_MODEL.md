# Million-User Capacity Model (Analytical Architecture Model)

> [!NOTE]
> The figures below are **analytical capacity projections** based on ResilientLearn AI's local-first architecture, Firebase Firestore limits, and client-side hybrid AI offloading—not measured cloud load tests.

## Workload Assumptions per Active Learner
- **Static Asset Delivery:** Cached via Service Worker / CDN after initial load (`327.60 kB` main chunk, `101.05 kB` gzip).
- **Local-First Offloading:** BM25 RAG retrieval, FSRS scheduling, Knowledge Graph traversal, and Quiz scoring execute 100% client-side (`0` backend compute).
- **Hybrid AI Offloading:** Target 60–75% of routine explanations handled on-device (when Chrome Prompt API / WebGPU SLM is ready) or served from `BoundedLRUCache` (`64` entries/session); remaining 25–40% routed to Gemini 2.5 Flash via `HybridAIService` with `TokenBucketRateLimiter` (`20` burst, `2/s` refill) and `CircuitBreaker` (`5` failures -> `30s` open).
- **Cloud Sync:** Batched writes under `/users/{uid}` (`1` write/sec/doc sustained Firestore guideline).

## Tiered Capacity Projections
| Scale Tier (Concurrent Users) | Est. Cloud AI Req/s (assuming 30% cloud, 0.05 req/s/user) | Est. Firestore Writes/s (assuming 0.1 batched writes/s/user) | Primary Bottleneck | Mitigation |
| ---: | ---: | ---: | --- | --- |
| **1,000** | ~15 req/s | ~100 writes/s | Single-project default Gemini RPM | Client `TokenBucketRateLimiter` + LRU cache |
| **10,000** | ~150 req/s | ~1,000 writes/s | Gemini API TPM/RPM quota | Request quota tier increase + App Check enforcement |
| **100,000** | ~1,500 req/s | ~10,000 writes/s | Firestore `list` scan cost & Gemini quota | Enforce `request.query.limit <= 100` in `firestore.rules`; multi-region CDN |
| **1,000,000** | ~15,000 req/s | ~100,000 writes/s | Regional AI inference quota & aggregate doc write contention | Sharded/batched subject stats, local-only `syncOps`, multi-region Gemini endpoints |
