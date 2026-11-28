# Offline & Real-Time Synchronization Architecture

- **Local Persistence (`src/services/offlineStorage.ts`):** Singleton `IDBDatabase` connection (`rl_offline_db`) storing `documents`, `chunks`, `sync_queue`, and `kv_store`, paired with OPFS file storage (`writeOpfsFile`).
- **Crash-Safe Queue (`PersistentSyncQueue`):** Boot-time `hydrateFromStorage()` restores queued items and resets orphaned `'syncing'` records to `'queued'`. Retries use exponential backoff capped at `MAX_SYNC_RETRIES = 10` with bounded `seenIdempotencyKeys` (`5000`).
- **Cloud Upload (`src/services/firestoreRepository.ts`):** `uploadSyncOperationToFirestore(op)` writes via `writeBatch` to `users/{uid}/...` and returns `{ ok: true }` only after Firestore confirms commit.
