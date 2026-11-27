# Load Test Report (Measured Local Benchmarks)

- **Harness:** `../ResilientLearn-AI-QA/performance/load-harness.mjs`
- **Raw Output:** `../ResilientLearn-AI-QA/performance/load-results.json`
- **Executed At:** `2026-11-27T13:48:50.886Z`
- **HTTP Target:** `http://localhost:5173/` (Local Vite Dev Server)

## 1. HTTP Concurrency Stages (Vite Dev Server)
| Virtual Users | OK | Errors | Error Rate | Total Time (ms) | Throughput (req/s) | p50 (ms) | p95 (ms) | p99 (ms) |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 10 | 10 | 0 | 0% | 487.30 | 20.52 | 333.22 | 407.99 | 407.99 |
| 50 | 50 | 0 | 0% | 813.97 | 61.43 | 563.21 | 785.06 | 796.04 |
| 100 | 100 | 0 | 0% | 695.41 | 143.80 | 477.60 | 658.45 | 674.77 |
| 250 | 250 | 0 | 0% | 2,892.94 | 86.42 | 2,281.01 | 2,814.74 | 2,833.03 |

## 2. In-Process Engine Throughput Stages (Token Bucket + 200-Chunk Retrieval Scan)
| Virtual Users | Allowed | Throttled | Total Time (ms) | Throughput (ops/s) | p50 (ms) | p95 (ms) | p99 (ms) |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 10 | 10 | 0 | 1.37 | 7,311.01 | 0.119 | 0.225 | 0.225 |
| 50 | 50 | 0 | 2.78 | 17,979.14 | 0.040 | 0.064 | 0.141 |
| 100 | 100 | 0 | 6.10 | 16,380.28 | 0.038 | 0.072 | 1.864 |
| 250 | 250 | 0 | 12.66 | 19,743.02 | 0.039 | 0.057 | 0.164 |
| 500 | 500 | 0 | 15.31 | 32,667.57 | 0.027 | 0.039 | 0.066 |
| 1,000 | 1,000 | 0 | 26.80 | 37,316.91 | 0.026 | 0.030 | 0.039 |

## Scope Note
These benchmarks measure **local single-machine HTTP dev-server serving and in-process JS engine execution**. Production CDN static hosting and live Firebase/Gemini cloud quotas are modeled separately in [MILLION_USER_CAPACITY_MODEL.md](file:///c:/Users/user/OneDrive%20-%20Rathinam%20Group%20Of%20Institutions/Desktop/My%20carrier/projects/ResilientLearn-AI/docs/MILLION_USER_CAPACITY_MODEL.md).
