# ResilientLearn AI — DSA Architecture

Every nontrivial algorithm in Phase 03 is selected based on input scale, browser memory constraints, and offline persistence requirements.

| Subsystem | Data Structure / Algorithm | Time Complexity | Space Complexity | Rationale & Edge Cases |
|---|---|---|---|---|
| **ID Lookups** (`src/utils/dsa.ts`) | ES `Map<string, T>` (`indexById`) | $O(N)$ build, $O(1)$ avg lookup | $O(N)$ | Eliminates repeated linear `.find()` scans when rendering subject/source workspaces. |
| **Selection & Flags** (`AppStateContext.tsx`) | ES `Set<string>` | $O(1)$ avg add/delete/has | $O(N)$ | Guarantees duplicate-free source selection and flagged question IDs. |
| **Lexical Retrieval** (`src/services/retrievalEngine.ts`) | Inverted Index (`Map<term, Map<chunkId, tf>>`) + BM25 + Bounded Min-Heap | $O(Q \cdot P + M \log k)$ | $O(V + C)$ | Incremental chunk add/remove; Min-Heap avoids $O(M \log M)$ full sort for top-$k$. |
| **Spaced Repetition** (`src/services/fsrsEngine.ts`) | FSRS-4.5 Deterministic Scheduler + Due-Date Min-Heap | $O(1)$ schedule, $O(\log N)$ heap push/pop | $O(N)$ | Clamps difficulty $[1, 10]$ and handles lapse resets (`rating === 1`). |
| **Knowledge DNA** (`src/services/knowledgeGraphEngine.ts`) | Sparse Adjacency List + BFS Prerequisites + 3-Color DFS Cycle Detection | $O(V + E)$ | $O(V + E)$ | Does not assume curriculum is a pure DAG; detects & reports cycles explicitly. |
| **AI Response Cache** (`src/services/lruCache.ts`) | ES `Map`-backed Bounded LRU Cache | $O(1)$ avg get/set/evict | $O(\text{capacity})$ | Keys include `userId::sourceKey::modelId::configKey` for strict account isolation. |
| **Offline Sync Queue** (`src/services/offlineStorage.ts`) | FIFO Queue + `Set<idempotencyKey>` + Exponential Backoff | $O(1)$ enqueue, $O(B)$ batch flush | $O(Q)$ | Prevents duplicate writes, preserves causal ordering, flags version conflicts. |
| **Workflow Guards** (`src/utils/dsa.ts`) | Finite-State Machines (`QuizWorkflowStatus`, `ImportWorkflowStatus`) | $O(1)$ avg transition check | $O(1)$ | Rejects invalid state jumps (e.g., `idle -> completed`). |
