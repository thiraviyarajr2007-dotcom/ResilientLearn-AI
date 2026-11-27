# Performance Benchmarks

## Bundle Metrics
- **Main Bundle (`vite build`):** `327.60 kB` (`101.05 kB` gzip) with `manualChunks` (`react-vendor`, `firebase-vendor`, `motion-vendor`, `katex-vendor`).

## Measured Local Load Benchmarks (`../ResilientLearn-AI-QA/performance/load-results.json`)
- **HTTP Dev Server (`http://localhost:5173/`):**
  - 100 concurrent users: `143.80 req/s`, `p50 = 477.60 ms`, `p95 = 658.45 ms`, `0%` errors.
  - 250 concurrent users: `86.42 req/s`, `p50 = 2,281.01 ms`, `p95 = 2,814.74 ms`, `0%` errors.
- **In-Process Domain Engine (Token Bucket + 200-Chunk Retrieval):**
  - 1,000 virtual users: `37,316.91 ops/s`, `p50 = 0.026 ms`, `p99 = 0.039 ms`.
