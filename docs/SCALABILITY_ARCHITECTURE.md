# Scalability Architecture

## Core Scaling Principles
1. **Compute-to-Edge (Local-First):** BM25 (`BM25RetrievalEngine`), FSRS (`DueDateMinHeap`), Knowledge Graph (`KnowledgeGraphEngine`), and Quiz scoring (`scoreQuizAttempt`) run in the user's browser with zero server round-trips.
2. **Per-User Partitioned Cloud State:** Firestore rules (`firestore.rules`) partition all data under `/users/{userId}` with zero cross-tenant hot documents.
3. **Resilience & Backpressure (`src/services/resilience.ts`):**
   - `TokenBucketRateLimiter`: Bounded LRU bucket map (`maxKeys = 1000`) prevents per-user burst flooding and unbounded memory growth.
   - `CircuitBreaker`: Trips `open` after 5 consecutive upstream failures for 30s, failing fast instead of piling up hung requests.
   - `InferenceConcurrencyGuard`: Caps in-flight inference at 2 and deduplicates identical `(task, prompt, temperature)` hashes.
   - `withTimeout`: 25s hard timeout prevents leaked concurrency slots.
4. **Crash-Safe Offline Sync (`src/services/offlineStorage.ts`):**
   - `PersistentSyncQueue.hydrateFromStorage()` restores queued IndexedDB operations on boot and resets orphaned `'syncing'` records to `'queued'`.
   - `MAX_SYNC_RETRIES = 10` prevents infinite retry storms; `compactCompleted()` bounds memory growth.
