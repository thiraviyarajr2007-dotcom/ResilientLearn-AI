# Persistence Architecture Report (`WORK-001`)

## Root Cause
`sources`, `userChunksBySource`, `sourceSummaries`, `tutorMessages`, `flashcards`, and `quizAttempts` in `src/context/AppStateContext.tsx` were previously initialized in-memory (`useState`) without persisting user-imported records to `PersistedAppState` (`localStorage`) or hydrating `indexedChunksRef` and `BM25RetrievalEngine` from `IndexedDB` (`documents` + `chunks` stores) on startup or account switch.

## Durable Fix Implemented
1. **Schema-Versioned Storage (`src/storage/persistence.ts`):** Added `CURRENT_PERSISTENCE_SCHEMA_VERSION = 2` and account-scoped fields `userSources`, `userChunksBySource`, `sourceSummaries`, `tutorMessages`, `flashcards`, and `processedAttemptIds` keyed per `userId` (`guest-local` or `fbUser.uid`).
2. **IndexedDB Hydration (`src/context/AppStateContext.tsx`, `src/services/offlineStorage.ts`):** Hydrates `documents` and `chunks` owned by the active `userId` into `indexedChunksRef` and `BM25RetrievalEngine` on mount and auth transitions, guarded by `hydratedUidRef` to prevent cross-account contamination or race overwrites.
3. **Non-Destructive Seed Merging:** User-imported sources merge ahead of `INITIAL_SOURCES` without overwriting user records.
