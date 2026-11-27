# ResilientLearn AI — Offline & Synchronization Architecture

- **PWA Application Shell:** `public/manifest.webmanifest` + `public/sw.js` (registered in `src/main.tsx` for production builds).
- **Storage Layers (`src/services/offlineStorage.ts`):**
  - **IndexedDB (`rl_offline_db`):** Stores `documents`, `chunks`, `sync_queue`, and `kv_store`.
  - **OPFS (`navigator.storage.getDirectory`):** Used for local file persistence with graceful fallback when unsupported.
  - **Lightweight Preferences (`src/storage/persistence.ts`):** Stores active subject, selected source IDs, quiz answers, and flashcard ratings in `localStorage` (large document blobs are never stored in `localStorage`).
- **Durable FIFO Sync Queue (`PersistentSyncQueue`):**
  - Deduplicates operations via `Set<idempotencyKey>`.
  - Enforces FIFO batch flushing with version conflict detection (`status: 'conflict'`) and exponential backoff (`1s * 2^retryCount`, capped at `60s`).
  - Guest mode (`isGuest: true`) never enqueues data to Firestore.
